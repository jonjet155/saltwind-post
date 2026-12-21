// HALCYON RUN cover — real-time local WebGL, no external library.
// Cream-and-orange floatplane, banked 30 degrees, seen from behind-side-above,
// dawn diffuse + specular + rim lighting, lagoon reflection, green ring torus.
'use strict';
const Cover3D = (() => {
  const cv = document.getElementById('gl');
  const gl = cv.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  const VS = `attribute vec3 p; attribute vec3 n; attribute vec3 c;
    uniform mat4 mvp; uniform mat4 model; varying vec3 N; varying vec3 C; varying vec3 W;
    void main(){ vec4 w = model * vec4(p,1.0); W = w.xyz;
      N = normalize(mat3(model[0].xyz, model[1].xyz, model[2].xyz) * n);
      C = c; gl_Position = mvp * vec4(p,1.0); }`;
  const FS = `precision mediump float; varying vec3 N; varying vec3 C; varying vec3 W;
    uniform vec3 cam; uniform float alpha; uniform float t; uniform float glint; uniform float flatsh;
    void main(){ vec3 n = normalize(N);
      vec3 sun = normalize(vec3(-0.55, 0.75, 0.45));
      vec3 view = normalize(cam - W);
      float diff = max(dot(n, sun), 0.0);
      vec3 hv = normalize(sun + view);
      float spec = pow(max(dot(n, hv), 0.0), 42.0) * 0.35;
      float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0) * 0.22;
      vec3 col = C * (0.58 + 0.62 * diff) + spec * vec3(1.0, 0.9, 0.75)
               + rim * vec3(1.0, 0.72, 0.42);
      if (glint > 0.5) {
        float s = sin(W.x * 7.0 + t * 2.0) * sin(W.z * 9.0 - t * 1.6);
        col += smoothstep(0.86, 1.0, s) * vec3(0.35, 0.32, 0.2);
      }
      if (flatsh > 0.5) col = C + spec * 0.25;
      float fog = clamp((-W.z - 18.0) / 46.0, 0.0, 0.55);
      col = mix(col, vec3(0.72, 0.86, 0.94), fog);
      gl_FragColor = vec4(col, alpha); }`;
  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const A = { p: gl.getAttribLocation(prog, 'p'), n: gl.getAttribLocation(prog, 'n'),
              c: gl.getAttribLocation(prog, 'c') };
  const U = {};
  ['mvp', 'model', 'cam', 'alpha', 't', 'glint', 'flatsh'].forEach(k =>
    U[k] = gl.getUniformLocation(prog, k));

  // --- tiny matrix kit (column-major) ---
  const I = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
  function mul(a, b) { const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r] * b[c*4+k];
    return o; }
  const tr = (x,y,z) => { const m = I(); m[12]=x; m[13]=y; m[14]=z; return m; };
  const sc = (x,y,z) => { const m = I(); m[0]=x; m[5]=y; m[10]=z; return m; };
  const rx = a => { const m=I(),c=Math.cos(a),s=Math.sin(a); m[5]=c;m[6]=s;m[9]=-s;m[10]=c; return m; };
  const ry = a => { const m=I(),c=Math.cos(a),s=Math.sin(a); m[0]=c;m[2]=-s;m[8]=s;m[10]=c; return m; };
  const rz = a => { const m=I(),c=Math.cos(a),s=Math.sin(a); m[0]=c;m[1]=s;m[4]=-s;m[5]=c; return m; };
  function persp(fov, asp, near, far) { const f = 1/Math.tan(fov/2), m = new Array(16).fill(0);
    m[0]=f/asp; m[5]=f; m[10]=(far+near)/(near-far); m[11]=-1;
    m[14]=2*far*near/(near-far); return m; }
  function look(e, c, up) {
    let z = norm(sub(e,c)), x = norm(cross(up,z)), y = cross(z,x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
            -dot(x,e), -dot(y,e), -dot(z,e), 1]; }
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};

  // --- geometry builders: interleaved pos/normal/color, triangle list ---
  function hex(h) { return [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255,
                             parseInt(h.slice(5,7),16)/255]; }
  function mesh(build) {
    const v = [];
    const tri = (a,b,c,col) => { const n = norm(cross(sub(b,a),sub(c,a)));
      [a,b,c].forEach(p => v.push(...p, ...n, ...hex(col))); };
    const quad = (a,b,c,d,col) => { tri(a,b,c,col); tri(a,c,d,col); };
    build(tri, quad);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    return { buf, count: v.length / 9 };
  }
  // tapered tube along Z: profile [[z, radius, yOff], ...], elliptical squash
  const tube = (profile, col, squash=0.86, seg=14) => mesh((tri, quad) => {
    for (let i = 0; i < profile.length - 1; i++) {
      const [z0,r0,y0] = profile[i], [z1,r1,y1] = profile[i+1];
      for (let j = 0; j < seg; j++) {
        const a0 = j/seg*Math.PI*2, a1 = (j+1)/seg*Math.PI*2;
        const P = (z,r,y,a) => [Math.cos(a)*r, y + Math.sin(a)*r*squash, z];
        quad(P(z0,r0,y0,a0), P(z0,r0,y0,a1), P(z1,r1,y1,a1), P(z1,r1,y1,a0), col);
      }
    }
    const cap = (pr, flip) => { const [z,r,y] = pr;
      for (let j = 0; j < seg; j++) { const a0=j/seg*Math.PI*2, a1=(j+1)/seg*Math.PI*2;
        const p0=[Math.cos(a0)*r, y+Math.sin(a0)*r*squash, z];
        const p1=[Math.cos(a1)*r, y+Math.sin(a1)*r*squash, z];
        flip ? tri([0,y,z],p1,p0,col) : tri([0,y,z],p0,p1,col); } };
    cap(profile[0], true); cap(profile[profile.length-1], false);
  });
  // tapered wing slab along X: half-span, root/tip chord, thickness
  const wing = (half, chordR, chordT, thick, col) => mesh((tri, quad) => {
    const R = [[-0.02,thick,chordR/2],[-0.02,thick,-chordR/2],[-0.02,-thick,-chordR/2],[-0.02,-thick,chordR/2]];
    for (const s of [1,-1]) {
      const tip = [[s*half,thick*0.55,chordT/2-0.06],[s*half,thick*0.55,-chordT/2-0.06],
                   [s*half,-thick*0.55,-chordT/2-0.06],[s*half,-thick*0.55,chordT/2-0.06]];
      const root = R.map(p => [s*0.02, p[1], p[2]]);
      for (let i = 0; i < 4; i++) { const j = (i+1)%4;
        if (s > 0) quad(root[i], root[j], tip[j], tip[i], col);
        else quad(root[j], root[i], tip[i], tip[j], col); }
      if (s > 0) quad(tip[0],tip[1],tip[2],tip[3],col);
      else quad(tip[3],tip[2],tip[1],tip[0],col);
    }
  });
  const box = (w,h,d,col) => mesh((tri, quad) => {
    const x=w/2,y=h/2,z=d/2;
    const v=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]];
    const f=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
    f.forEach(q => quad(v[q[0]],v[q[1]],v[q[2]],v[q[3]],col));
  });
  const sphere = (col, seg=12) => mesh((tri, quad) => {
    for (let i = 0; i < seg; i++) { const p0=i/seg*Math.PI, p1=(i+1)/seg*Math.PI;
      for (let j = 0; j < seg*2; j++) { const a0=j/(seg*2)*Math.PI*2, a1=(j+1)/(seg*2)*Math.PI*2;
        const P=(p,a)=>[Math.sin(p)*Math.cos(a), Math.cos(p), Math.sin(p)*Math.sin(a)];
        quad(P(p0,a0),P(p0,a1),P(p1,a1),P(p1,a0),col); } }
  });
  const torus = (R, r, col, seg=40, tseg=12) => mesh((tri, quad) => {
    for (let i = 0; i < seg; i++) { const a0=i/seg*Math.PI*2, a1=(i+1)/seg*Math.PI*2;
      for (let j = 0; j < tseg; j++) { const b0=j/tseg*Math.PI*2, b1=(j+1)/tseg*Math.PI*2;
        const P=(a,b)=>[(R+r*Math.cos(b))*Math.cos(a), (R+r*Math.cos(b))*Math.sin(a), r*Math.sin(b)];
        quad(P(a0,b0),P(a0,b1),P(a1,b1),P(a1,b0),col); } }
  });
  const disc = (col, seg=24) => mesh(tri => {
    for (let j = 0; j < seg; j++) { const a0=j/seg*Math.PI*2, a1=(j+1)/seg*Math.PI*2;
      tri([0,0,0],[Math.cos(a0),0,Math.sin(a0)],[Math.cos(a1),0,Math.sin(a1)],col); }
  });
  const cone = (col, seg=10) => mesh(tri => {
    for (let j = 0; j < seg; j++) { const a0=j/seg*Math.PI*2, a1=(j+1)/seg*Math.PI*2;
      tri([Math.cos(a0),0,Math.sin(a0)],[Math.cos(a1),0,Math.sin(a1)],[0,1,0],col); }
  });

  // --- palette: cream airframe, orange accents (reference aircraft) ---
  const CREAM='#faf3e2', CREAM2='#efe0c4', ORANGE='#f2762e', ORANGE2='#e05a1a',
        DARK='#22384a', TEAL='#1b7f9e';
  const parts = {
    fuselage: tube([[1.85,0.05,0.16],[1.55,0.17,0.13],[1.0,0.30,0.06],[0.2,0.40,0],
                    [-0.7,0.42,0],[-1.35,0.34,0.05],[-1.72,0.20,0.10],[-1.88,0.06,0.13]], CREAM),
    stripe:   tube([[0.95,0.315,0.055],[0.2,0.415,0],[-0.7,0.435,0],[-1.3,0.355,0.05]], ORANGE, 0.86),
    canopy:   sphere('#2c4a63'),
    wingMain: wing(2.55, 0.98, 0.58, 0.055, CREAM),
    wingTip:  wing(0.62, 0.60, 0.50, 0.05, ORANGE),
    tailWing: wing(0.95, 0.55, 0.36, 0.04, ORANGE),
    fin:      box(0.07, 0.85, 0.72, ORANGE),
    finTip:   box(0.075, 0.30, 0.55, CREAM),
    floatL:   tube([[1.25,0.03,0],[0.9,0.15,0],[0.1,0.19,0],[-0.8,0.18,0.02],[-1.35,0.10,0.10],[-1.55,0.03,0.16]], CREAM2, 0.9),
    floatTip: tube([[-0.85,0.185,0.02],[-1.36,0.105,0.10],[-1.56,0.03,0.16]], ORANGE, 0.9),
    strut:    box(0.05, 0.85, 0.09, DARK),
    prop:     box(0.09, 1.5, 0.03, '#3a2c1c'),
    spinner:  sphere(ORANGE2),
    ring:     torus(2.3, 0.14, '#1fa855'),
    ringGlow: torus(2.3, 0.22, '#7fe0a8'),
    sea:      disc('#1d86ad', 40),
    sand:     disc('#f2dfae', 28),
    isle:     cone('#3d9e57', 18),
    palmTop:  cone('#2e8b47', 8),
    trunk:    box(0.09, 1, 0.09, '#7a5230'),
    cloud:    sphere('#ffffff', 10),
    shadow:   disc('#0a4a66', 24),
    rain:     box(0.016, 0.55, 0.016, '#cfe8f2'),
  };

  let VP = I(), camPos = [0, 2.0, 10.5];
  function draw(meshObj, model, alpha=1, glint=0, flatsh=0) {
    gl.bindBuffer(gl.ARRAY_BUFFER, meshObj.buf);
    gl.enableVertexAttribArray(A.p); gl.enableVertexAttribArray(A.n);
    gl.enableVertexAttribArray(A.c);
    gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 36, 0);
    gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 36, 12);
    gl.vertexAttribPointer(A.c, 3, gl.FLOAT, false, 36, 24);
    gl.uniformMatrix4fv(U.model, false, model);
    gl.uniformMatrix4fv(U.mvp, false, mul(VP, model));
    gl.uniform1f(U.alpha, alpha); gl.uniform1f(U.glint, glint); gl.uniform1f(U.flatsh, flatsh);
    gl.drawArrays(gl.TRIANGLES, 0, meshObj.count);
  }
  const M = (...ms) => ms.reduce(mul, I());

  function drawPlane(base, alpha, t, steer) {
    const P = (meshObj, local) => draw(meshObj, M(base, local), alpha);
    P(parts.fuselage, I());
    P(parts.stripe, sc(1.005, 0.20, 1));                      // orange cheatline band
    P(parts.canopy, M(tr(0, 0.34, -0.55), sc(0.30, 0.24, 0.62)));
    P(parts.wingMain, tr(0, 0.42, -0.15));                 // big high wing
    P(parts.wingTip, tr(2.52, 0.42, -0.21));
    P(parts.wingTip, tr(-2.52, 0.42, -0.21));
    P(parts.tailWing, tr(0, 0.30, 1.62));
    P(parts.fin, M(tr(0, 0.55, 1.58), rx(-0.18)));         // orange fin
    P(parts.finTip, M(tr(0, 0.92, 1.66), rx(-0.18)));
    for (const s of [1, -1]) {
      P(parts.floatL, tr(s * 0.62, -0.95, -0.1));          // floats below
      P(parts.floatTip, tr(s * 0.62, -0.95, -0.1));
      P(parts.strut, M(tr(s * 0.45, -0.55, -0.75), rz(s * 0.42)));
      P(parts.strut, M(tr(s * 0.45, -0.55, 0.45), rz(s * 0.42)));
      P(parts.strut, M(tr(s * 0.85, 0.05, -0.15), rz(s * 0.95), sc(1, 1.25, 1)));
    }
    P(parts.prop, M(tr(0, 0.13, -1.95), rz(t * 22 + steer)));
    P(parts.spinner, M(tr(0, 0.13, -1.92), sc(0.13, 0.13, 0.2)));
  }

  function frame(t, steer) {
    const w = cv.width, h = cv.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.55, 0.80, 0.92, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    camPos = [0.4, 2.1, 10.6];
    VP = mul(persp(0.72, w / h, 0.1, 120),
             look(camPos, [0.1, 0.15, -2], [0, 1, 0]));
    gl.uniform3fv(U.cam, camPos); gl.uniform1f(U.t, t);

    // dawn sky bands (far quads via scaled discs turned upright)
    const sky = [['#8fd0ee', 26], ['#bfe6f4', 17], ['#ffe3b0', 9]];
    sky.forEach(([col, y], i) => {
      if (!parts['sky' + i]) parts['sky' + i] = disc(col, 4);
      draw(parts['sky' + i], M(tr(0, y - 6, -62 + i), rx(Math.PI / 2), sc(95, 1, 26)), 1, 0, 1);
    });
    // sea with sun glint
    draw(parts.sea, M(tr(0, -2.35, -16), sc(70, 1, 46)), 1, 1, 1);
    // islands: sand rim + green dome + palms
    const isles = [[-8.5,-15,3.4],[-3.4,-19,2.6],[4.6,-17,3.0],[10.5,-14,2.4],
                   [-13,-11,2.2],[14,-20,3.6],[0.5,-26,4.2],[-7,-27,3.2]];
    isles.forEach(([x, z, r], i) => {
      draw(parts.sand, M(tr(x, -2.28, z), sc(r * 1.25, 1, r * 0.8)), 1, 0, 1);
      draw(parts.isle, M(tr(x, -2.32, z), sc(r, 0.5, r * 0.62)), 1, 0, 1);
      for (let k = 0; k < 3; k++) {
        const px = x + Math.sin(i * 7 + k * 2.4) * r * 0.45;
        const pz = z + Math.cos(i * 5 + k * 2.1) * r * 0.25;
        draw(parts.trunk, M(tr(px, -1.55, pz), rz(0.16), sc(1, 1.5, 1)));
        draw(parts.palmTop, M(tr(px + 0.22, -0.72, pz), rx(Math.PI), sc(0.55, 0.4, 0.55)));
      }
    });
    // clouds
    [[-10,5.6,-26,2.4],[8,6.2,-29,2.8],[-2,7.0,-32,3.2],[14,4.8,-24,2.0],[-16,4.4,-22,1.9]]
      .forEach(([x,y,z,s], i) => {
        const dx = Math.sin(t * 0.07 + i * 2) * 0.5;
        draw(parts.cloud, M(tr(x + dx, y, z), sc(s, s * 0.32, s * 0.55)), 1, 0, 1);
        draw(parts.cloud, M(tr(x + dx + s * 0.55, y - 0.25, z), sc(s * 0.7, s * 0.26, s * 0.5)), 1, 0, 1);
      });
    // squall rain shaft, far left
    for (let i = 0; i < 42; i++) {
      const x = -13.5 + (i % 7) * 0.85, y = 1.6 - ((i * 1.37 + t * 2.2) % 4.4);
      draw(parts.rain, M(tr(x, y, -13 - (i % 5)), rz(0.32)), 0.55);
    }
    // green ring behind the aircraft, gentle pulse
    const pulse = 1 + Math.sin(t * 2.2) * 0.02;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    draw(parts.ringGlow, M(tr(2.35, 0.72, -4.4), ry(-0.22), sc(pulse, pulse, 1)), 0.30);
    gl.disable(gl.BLEND);
    draw(parts.ring, M(tr(2.35, 0.72, -4.4), ry(-0.22), sc(pulse, pulse, 1)), 1, 0, 1);

    // aircraft: small in frame, banked 30 degrees, rear-side-above view.
    // Wing spans the centre only — no HUD panel is covered.
    const bob = Math.sin(t * 1.7) * 0.07;
    const bank = -0.52 + steer * 0.35;                     // ~30 degrees
    const base = M(tr(-0.38 + steer * 0.7, 0.74 + bob, 0.4),
                   ry(0.42), rz(bank), rx(0.06), sc(0.86, 0.86, 0.86));
    // soft shadow + mirrored reflection on the lagoon
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    draw(parts.shadow, M(tr(-0.5, -2.30, -0.6), sc(3.1, 1, 1.15)), 0.38);
    const refl = M(tr(0, -4.7, 0), sc(1, -1, 1), base);
    drawPlane(refl, 0.20, t, steer);
    gl.depthMask(true); gl.disable(gl.BLEND);
    drawPlane(base, 1, t, steer);
  }
  return { frame };
})();
