// Real-time 3D scene for HALCYON RUN: a small WebGL renderer written for this game.
// Lit meshes (diffuse + specular + rim + distance fog), a specular lagoon, a mirrored
// reflection pass, soft blob shadows, volumetric-feeling clouds and a squall wall.
const VS = `attribute vec3 p; attribute vec3 n; attribute vec3 c;
uniform mat4 mvp; uniform mat4 model;
varying vec3 wp; varying vec3 wn; varying vec3 vc;
void main(){ vec4 w = model * vec4(p,1.0); wp = w.xyz;
  wn = normalize(mat3(model) * n); vc = c; gl_Position = mvp * vec4(p,1.0); }`;
const FS = `precision mediump float;
varying vec3 wp; varying vec3 wn; varying vec3 vc;
uniform vec3 cam; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 amb;
uniform float spec; uniform float shin; uniform float alpha; uniform float emis;
uniform vec3 fogCol; uniform float fogNear; uniform float fogFar; uniform float water;
uniform float time;
float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7))) * 43758.5453); }
void main(){
  vec3 N = normalize(wn); vec3 V = normalize(cam - wp); vec3 L = normalize(sunDir);
  if (water > 0.5) {
    float w1 = sin(wp.x*1.7 + time*1.3) * cos(wp.z*1.9 - time*1.1);
    float w2 = sin(wp.x*4.3 - time*2.0 + wp.z*3.1);
    N = normalize(vec3(w1*0.055 + w2*0.03, 1.0, w1*0.045 - w2*0.025));
  }
  float dif = max(dot(N,L), 0.0);
  float wrap = pow(max(dot(N,L)*0.5+0.5, 0.0), 1.6);
  vec3 H = normalize(L+V);
  float sp = pow(max(dot(N,H),0.0), shin) * spec;
  float rim = pow(1.0 - max(dot(N,V),0.0), 3.0) * 0.55;
  vec3 col = vc * (amb + sunCol * (dif*0.85 + wrap*0.35)) + sunCol * sp
           + vec3(1.0,0.78,0.5) * rim + vc * emis;
  if (water > 0.5) {
    float sparkle = step(0.978, hash(floor(wp.xz*11.0) + floor(time*2.0)));
    col += vec3(1.0,0.85,0.6) * sparkle * 0.22;
    col = mix(col, vec3(0.35,0.75,0.78), 0.18);
  }
  float d = length(cam - wp);
  float f = smoothstep(fogNear, fogFar, d);
  col = mix(col, fogCol, f);
  gl_FragColor = vec4(col, alpha);
}`;
const SKY_VS = `attribute vec2 p; varying vec2 q; void main(){ q=p; gl_Position=vec4(p,0.999,1.0); }`;
const SKY_FS = `precision mediump float; varying vec2 q; uniform float time;
void main(){
  float h = q.y*0.5+0.5;
  vec3 top = vec3(0.16,0.42,0.72); vec3 mid = vec3(0.45,0.72,0.88);
  vec3 hor = vec3(1.0,0.78,0.52); vec3 low = vec3(0.98,0.62,0.42);
  vec3 col = h>0.55 ? mix(mid, top, smoothstep(0.55,1.0,h))
                    : mix(hor, mid, smoothstep(0.34,0.55,h));
  col = mix(low, col, smoothstep(0.16,0.36,h));
  vec2 sun = vec2(0.62,0.30);
  float sd = length((q-sun)*vec2(1.4,1.0));
  col += vec3(1.0,0.72,0.38) * pow(max(1.0-sd,0.0), 6.0) * 0.85;
  col += vec3(1.0,0.9,0.7) * smoothstep(0.055,0.03,sd) * 0.9;
  gl_FragColor = vec4(col,1.0);
}`;

// ---- tiny mat4 helpers (column major) ----
const M = {
  id: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a,b){ const o=new Array(16).fill(0);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k]; return o; },
  persp(fov,asp,n,f){ const t=1/Math.tan(fov/2), o=new Array(16).fill(0);
    o[0]=t/asp; o[5]=t; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f); return o; },
  look(e,c,up){ const z=norm(sub(e,c)), x=norm(cross(up,z)), y=cross(z,x);
    return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
      -dot(x,e),-dot(y,e),-dot(z,e),1]; },
  trs(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    const cx=Math.cos(rx),sx2=Math.sin(rx),cy=Math.cos(ry),sy2=Math.sin(ry),cz=Math.cos(rz),sz2=Math.sin(rz);
    const Rx=[1,0,0,0, 0,cx,sx2,0, 0,-sx2,cx,0, 0,0,0,1];
    const Ry=[cy,0,-sy2,0, 0,1,0,0, sy2,0,cy,0, 0,0,0,1];
    const Rz=[cz,sz2,0,0, -sz2,cz,0,0, 0,0,1,0, 0,0,0,1];
    const S=[sx,0,0,0, 0,sy,0,0, 0,0,sz,0, 0,0,0,1];
    const T=[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
    return M.mul(T,M.mul(Ry,M.mul(Rx,M.mul(Rz,S)))); },
};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
export const hex = h => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];

// ---- mesh builder: positions + normals + vertex colours, flat or smooth ----
class Builder {
  constructor(){ this.p=[]; this.n=[]; this.c=[]; }
  tri(a,b,c,col){ const n=norm(cross(sub(b,a),sub(c,a)));
    for(const v of [a,b,c]){ this.p.push(...v); this.n.push(...n); this.c.push(...col); } }
  quad(a,b,c,d,col){ this.tri(a,b,c,col); this.tri(a,c,d,col); }
  // smooth lathe around X axis; profile = [[x,r],...]; colour fn(x, angle, y, z)
  lathe(profile, seg, colFn, capStart=true, capEnd=true){
    const ring=(x,r)=>Array.from({length:seg},(_,i)=>{const a=i/seg*Math.PI*2;
      return {v:[x,Math.cos(a)*r,Math.sin(a)*r],a};});
    const rings=profile.map(([x,r])=>ring(x,r));
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){
      const j2=(j+1)%seg, A=rings[i][j],B=rings[i][j2],C=rings[i+1][j2],D=rings[i+1][j];
      const col=colFn(profile[i][0],A.a,A.v[1],A.v[2]);
      // smooth normals from radial direction
      const push=(P)=>{ this.p.push(...P.v);
        this.n.push(0,Math.cos(P.a),Math.sin(P.a)); this.c.push(...colFn(P.v[0],P.a,P.v[1],P.v[2])); };
      push(A);push(B);push(C); push(A);push(C);push(D); void col;
    }
    const cap=(r,dir)=>{ const [x,rad]=profile[r]; const c=[x,0,0];
      for(let j=0;j<seg;j++){const j2=(j+1)%seg;
        const A=rings[r][j].v,B=rings[r][j2].v;
        if(dir>0)this.tri(c,B,A,colFn(x,0,0,0)); else this.tri(c,A,B,colFn(x,0,0,0));} void rad; };
    if(capStart)cap(0,-1); if(capEnd)cap(profile.length-1,1);
  }
  sphere(cx,cy,cz,rx,ry,rz,col,seg=14,rings=10,colFn=null){
    const pt=(i,j)=>{ const th=j/rings*Math.PI, ph=i/seg*Math.PI*2;
      return [cx+Math.sin(th)*Math.cos(ph)*rx, cy+Math.cos(th)*ry, cz+Math.sin(th)*Math.sin(ph)*rz]; };
    for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
      const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
      const cc=colFn?colFn(a):col;
      const push=v=>{ this.p.push(...v);
        const n=norm([(v[0]-cx)/rx,(v[1]-cy)/ry,(v[2]-cz)/rz]);
        this.n.push(...n); this.c.push(...(colFn?colFn(v):cc)); };
      push(a);push(c);push(b); push(a);push(d);push(c);
    }
  }
  box(cx,cy,cz,sx,sy,sz,col,ry=0){
    const h=[sx/2,sy/2,sz/2], cs=Math.cos(ry), sn=Math.sin(ry);
    const v=(x,y,z)=>[cx+x*cs+z*sn, cy+y, cz-x*sn+z*cs];
    const F=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
      [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],
      [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]];
    for(const f of F) this.quad(...f.map(q=>v(q[0]*h[0],q[1]*h[1],q[2]*h[2])),col);
  }
  cylinder(a,b,r,col,seg=8,colFn=null){
    const axis=norm(sub(b,a));
    const u=norm(cross(axis,[0,1,0]).some(v=>Math.abs(v)>0.01)?cross(axis,[0,1,0]):cross(axis,[1,0,0]));
    const w=cross(axis,u);
    const ring=p=>Array.from({length:seg},(_,i)=>{const t=i/seg*Math.PI*2;
      const off=[u[0]*Math.cos(t)+w[0]*Math.sin(t),u[1]*Math.cos(t)+w[1]*Math.sin(t),u[2]*Math.cos(t)+w[2]*Math.sin(t)];
      return {v:[p[0]+off[0]*r,p[1]+off[1]*r,p[2]+off[2]*r],n:off};});
    const A=ring(a),B=ring(b);
    for(let i=0;i<seg;i++){const j=(i+1)%seg;
      const push=(P,t)=>{this.p.push(...P.v);this.n.push(...P.n);this.c.push(...(colFn?colFn(t):col));};
      push(A[i],0);push(B[i],1);push(B[j],1); push(A[i],0);push(B[j],1);push(A[j],0);}
  }
  torus(cx,cy,cz,R,r,col,seg=42,tube=12,colFn=null){
    const pt=(i,j)=>{ const u=i/seg*Math.PI*2, v=j/tube*Math.PI*2;
      const ringC=[cx, cy+Math.cos(u)*R, cz+Math.sin(u)*R];
      const n=[Math.sin(v), Math.cos(u)*Math.cos(v), Math.sin(u)*Math.cos(v)];
      return {v:[ringC[0]+n[0]*r, ringC[1]+n[1]*r, ringC[2]+n[2]*r], n, u}; };
    for(let i=0;i<seg;i++)for(let j=0;j<tube;j++){
      const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
      const push=P=>{this.p.push(...P.v);this.n.push(...P.n);this.c.push(...(colFn?colFn(P.u):col));};
      push(a);push(b);push(c); push(a);push(c);push(d);
    }
  }
  // airfoil wing: span along Z, chord along X, stations [z, chord, xOff, yOff]
  wing(stations, thick, colFn){
    const prof=[]; const N=9;
    for(let i=0;i<=N;i++){const t=i/N; prof.push([t, thick*2.4*(Math.sqrt(t)-t)*1.6]);}
    for(let i=N;i>=0;i--){const t=i/N; prof.push([t, -thick*1.1*(Math.sqrt(t)-t)*1.6]);}
    const surf=st=>prof.map(([t,y])=>[st[2]+(0.32-t)*st[1], st[3]+y*st[1], st[0]]);
    const S=stations.map(surf);
    for(let s=0;s<S.length-1;s++)for(let i=0;i<prof.length-1;i++){
      const a=S[s][i],b=S[s][i+1],c=S[s+1][i+1],d=S[s+1][i];
      this.quad(a,b,c,d,colFn(stations[s][0],prof[i][0],prof[i][1]>0));
    }
    // tip caps
    for(const s of [0,S.length-1]){
      const c=[stations[s][2],stations[s][3],stations[s][0]];
      for(let i=0;i<prof.length-1;i++)
        this.tri(c,S[s][i],S[s][i+1],colFn(stations[s][0],0.5,true));
    }
  }
  disc(cx,cy,cz,r,col,seg=28){ // facing +X
    for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2;
      this.tri([cx,cy,cz],[cx,cy+Math.cos(a)*r,cz+Math.sin(a)*r],
        [cx,cy+Math.cos(b)*r,cz+Math.sin(b)*r],col);}
  }
  build(gl){
    const mk=arr=>{const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return buf;};
    return {p:mk(this.p),n:mk(this.n),c:mk(this.c),count:this.p.length/3};
  }
}

const CREAM=hex('#f4e8cf'), CREAM2=hex('#e8d9b8'), TEAL=hex('#0e6e6e'), TEAL2=hex('#0a4f57'),
  CORAL=hex('#e4572e'), AMBER=hex('#f2a007'), DARK=hex('#22303a'), GLASS=hex('#7fc4d8'),
  GOLD=hex('#f6b81e'), SAND=hex('#ecd9a8'), LEAF=hex('#2e8b57'), LEAF2=hex('#1f6b43'),
  TRUNK=hex('#7a5230'), WHITE=hex('#ffffff'), STORM=hex('#46586e'), STORM2=hex('#2f3f55');

// ---- the floatplane, nose +X, span Z. Returns draw groups. ----
function buildPlane(gl){
  const body=new Builder(), glass=new Builder(), dark=new Builder(), glow=new Builder();
  const stripe=(x,a,y,z)=>{ // cream fuselage, teal cheatline, coral pinstripe, panel shading
    const side=Math.abs(Math.sin(a));
    if (y>0.12&&y<0.34&&side>0.55) return TEAL;
    if (y>0.02&&y<0.12&&side>0.55) return CORAL;
    if (x>2.55) return TEAL2;                       // cowling
    const panel=(Math.abs(((x+4)%1.1))<0.035)?0.88:1; // panel lines
    const base=y<-0.25?CREAM2:CREAM;
    return base.map(v=>v*panel);
  };
  body.lathe([[-4.6,0.06],[-4.3,0.30],[-3.6,0.52],[-2.6,0.72],[-1.4,0.88],[-0.2,0.95],
    [0.9,0.93],[1.9,0.84],[2.6,0.78],[3.2,0.72],[3.65,0.58],[3.85,0.30]],26,stripe);
  // glasshouse: scaled sphere, cut by sitting into the fuselage
  glass.sphere(0.55,0.78,0,1.55,0.62,0.66,GLASS,20,12,
    v=> v[1]>1.05?hex('#bfe6f2'):GLASS);
  for(const z of [-0.62,0,0.62]) dark.box(0.55,0.92,z,2.5,0.09,0.07,DARK);   // canopy frames
  dark.box(1.95,0.86,0,0.09,0.62,1.15,DARK); dark.box(-0.85,0.86,0,0.09,0.58,1.1,DARK);
  // main wing with taper, dihedral, teal tips, coral stripe, ailerons
  const wingCol=(z,t,top)=>{ const az=Math.abs(z);
    if(az>4.55)return TEAL; if(t>0.70&&t<0.79)return CORAL;
    if(!top)return CREAM2; return az>3.4?hex('#efe0c2'):CREAM; };
  const st=[]; for(let i=-4;i<=4;i++){const z=i*1.35,az=Math.abs(z);
    st.push([z, 2.35-az*0.16, 0.55-az*0.05, 1.02+az*0.085]);}
  body.wing(st,0.085,wingCol);
  for(const s of [-1,1]){ // ailerons, one deflected
    const a=new Builder();
    a.wing([[s*3.1,0.55,-0.78,1.30],[s*5.25,0.42,-0.70,1.47]],0.05,()=>TEAL);
    body.p.push(...a.p);body.n.push(...a.n);body.c.push(...a.c);
    body.box(0.4,1.06,s*0.95,1.7,0.16,0.5,TEAL2); // wing root fairing / strut cabane
    body.cylinder([0.9,0.1,s*0.55],[0.75,1.02,s*2.3],0.055,TEAL2,8);
    body.cylinder([-0.3,0.05,s*0.55],[-0.15,1.0,s*2.3],0.055,TEAL2,8);
  }
  // tail: stabiliser + fin + rudder
  body.wing([[-1.9,1.05,-4.15,0.42],[0,1.25,-4.2,0.46],[1.9,1.05,-4.15,0.42]],0.07,
    (z,t)=>Math.abs(z)>1.55?TEAL:CREAM);
  const fin=new Builder();
  const finPts=[[-4.75,0.35],[-4.55,1.75],[-3.95,1.95],[-3.35,0.55]];
  for(const zz of [-0.07,0.07]) for(let i=1;i<finPts.length-1;i++)
    fin.tri([finPts[0][0],finPts[0][1],zz],[finPts[i][0],finPts[i][1],zz],
      [finPts[i+1][0],finPts[i+1][1],zz], zz>0?TEAL:TEAL2);
  for(let i=0;i<finPts.length;i++){const a=finPts[i],b=finPts[(i+1)%finPts.length];
    fin.quad([a[0],a[1],-0.07],[b[0],b[1],-0.07],[b[0],b[1],0.07],[a[0],a[1],0.07],TEAL2);}
  fin.box(-4.02,1.45,0,0.75,0.34,0.17,CORAL); // fin flash
  body.p.push(...fin.p);body.n.push(...fin.n);body.c.push(...fin.c);
  // floats with step, struts — the borrowed strut is amber, donor LAYANG-2
  for(const s of [-1,1]){
    const f=new Builder();
    f.lathe([[-3.1,0.05],[-2.8,0.30],[-1.6,0.40],[-0.2,0.44],[0.35,0.40],[0.55,0.33],
      [1.6,0.38],[2.7,0.30],[3.35,0.10]],16,(x,a,y)=>{
        if(y>0.24)return CREAM; if(y>0.06)return TEAL; if(y>-0.02)return CORAL; return CREAM2;});
    for(let i=0;i<f.p.length;i+=3){ f.p[i]+=0.1; f.p[i+1]+=-2.05; f.p[i+2]+=s*1.55; }
    body.p.push(...f.p); body.n.push(...f.n); body.c.push(...f.c);
    body.cylinder([1.7,-0.55,s*0.5],[1.9,-1.75,s*1.55],0.07,TEAL2,8);
    body.cylinder([-0.9,-0.6,s*0.5],[-0.7,-1.78,s*1.55],0.07, s<0?AMBER:TEAL2,8); // borrowed
    body.cylinder([0.4,-0.75,s*0.45],[0.5,-1.8,s*1.55],0.055,TEAL2,8);
    body.cylinder([1.9,-1.8,s*1.55],[-0.7,-1.85,-s*1.55],0.04,DARK,6); // cross brace
  }
  // prop: spinner, three blades, translucent blur disc
  dark.cylinder([3.8,0,0],[4.35,0,0],0.20,CORAL,12);
  dark.sphere(4.38,0,0,0.22,0.20,0.20,CORAL,12,8);
  for(let i=0;i<3;i++){ const a=i*Math.PI*2/3+0.5;
    dark.box(4.02,Math.cos(a)*0.95,Math.sin(a)*0.95,0.07,1.55,0.30,DARK);
  }
  glow.disc(4.06,0,0,1.72,hex('#dfe9ec'),36);
  glow.sphere(0.55,1.62,5.42,0.13,0.13,0.13,hex('#37e08b'),10,8);  // starboard light
  glow.sphere(0.55,1.62,-5.42,0.13,0.13,0.13,hex('#ff4b3e'),10,8); // port light
  glow.sphere(-4.05,2.02,0,0.11,0.11,0.11,hex('#ffb02e'),10,8);     // beacon
  dark.cylinder([-1.2,0.85,0],[-1.7,1.55,0],0.03,DARK,6);           // antenna mast
  dark.cylinder([-1.7,1.55,0],[-3.9,1.9,0],0.012,DARK,4);           // aerial wire
  dark.cylinder([2.9,-0.55,0.45],[3.3,-0.8,0.6],0.09,hex('#5a4632'),8); // exhaust
  return { body: body.build(gl), glass: glass.build(gl),
           dark: dark.build(gl), glow: glow.build(gl) };
}

function palm(b,x,y,z,h,lean,seed){
  let px=x,pz=z;
  for(let i=0;i<4;i++){ const nx=px+lean*0.22, nz=pz+lean*0.1;
    b.cylinder([px,y+i*h/4,pz],[nx,y+(i+1)*h/4,nz],0.14-i*0.02,TRUNK,7); px=nx;pz=nz; }
  const top=[px,y+h,pz];
  for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+seed;
    const tip=[top[0]+Math.cos(a)*1.7, top[1]-0.55-Math.abs(Math.sin(a))*0.3, top[2]+Math.sin(a)*1.7];
    const mid=[top[0]+Math.cos(a)*0.9, top[1]+0.42, top[2]+Math.sin(a)*0.9];
    b.cylinder(top,mid,0.10,i%2?LEAF:LEAF2,5);
    b.cylinder(mid,tip,0.055,i%2?LEAF2:LEAF,5);
  }
  b.sphere(top[0],top[1]-0.15,top[2],0.24,0.2,0.24,hex('#8a6a35'),8,6); // coconuts
}
function island(b,x,z,r,seed,huts=2){
  b.sphere(x,-r*0.30,z,r,r*0.42,r*0.8,SAND,20,10);
  b.sphere(x,-r*0.16,z,r*0.82,r*0.40,r*0.64,LEAF2,20,10,
    v=> v[1]>r*0.12?LEAF:LEAF2);
  let s=seed; const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
  for(let i=0;i<Math.round(r*1.1);i++){
    const a=rnd()*Math.PI*2, d=rnd()*r*0.62;
    palm(b,x+Math.cos(a)*d, r*0.16, z+Math.sin(a)*d*0.7, 1.8+rnd()*1.6, (rnd()-0.5)*1.6, rnd()*6);
  }
  for(let i=0;i<huts;i++){
    const hx=x+(rnd()-0.5)*r*0.9, hz=z+(rnd()-0.5)*r*0.6, hy=r*0.20;
    b.box(hx,hy,hz,1.5,0.8,1.1,hex('#e8dcc0'),rnd());
    b.box(hx,hy+0.62,hz,1.8,0.28,1.4,hex('#9a5b33'),rnd()); // thatch roof slab
  }
}
function cloud(b,x,y,z,s,tint){
  const puffs=[[0,0,0,1],[1.1,-0.12,0.2,0.75],[-1.05,-0.1,-0.15,0.8],[0.45,0.34,-0.3,0.66],
    [-0.5,0.3,0.3,0.6],[1.8,-0.28,0,0.5],[-1.8,-0.3,0.1,0.52]];
  for(const [dx,dy,dz,r] of puffs)
    b.sphere(x+dx*s,y+dy*s,z+dz*s,r*s,r*s*0.62,r*s*0.8,tint,14,10,
      v=>{ const t=Math.max(0,Math.min(1,(v[1]-(y-0.5*s))/(1.1*s)));
        return tint.map((c,i)=>c*(0.72+0.38*t)+ (i===0?0.05*t:0)); });
}

function buildWorld(gl){
  const land=new Builder(), clouds=new Builder(), storm=new Builder(), ring=new Builder();
  island(land,-19,-21,8,12345,3); island(land,23,-27,10,777,3);
  island(land,-30,-52,11,31337,2); island(land,34,-58,12,999,3);
  island(land,2,-78,16,4242,2); island(land,-52,-30,8,5150,1);
  island(land,52,-26,7,6161,2);
  // home cay with water runway: dock, lamps, windsock
  island(land,14,10,6,2024,3);
  land.box(8.5,0.25,6.5,7,0.3,1.1,hex('#8a6a45'));                 // dock
  for(let i=0;i<6;i++){ land.cylinder([5.6+i*1.15,0.3,6.0],[5.6+i*1.15,1.15,6.0],0.05,DARK,6);
    land.sphere(5.6+i*1.15,1.25,6.0,0.13,0.13,0.13,hex('#ffd97a'),8,6); }
  land.cylinder([16,1.2,12],[16,4.6,12],0.07,DARK,6);
  land.cylinder([16,4.5,12],[17.6,4.25,12],0.30,CORAL,8,t=>t>0.5?WHITE:CORAL); // windsock
  // lagoon water
  const water=new Builder();
  const W=260, seg=48;
  for(let i=0;i<seg;i++)for(let j=0;j<seg;j++){
    const x0=-W/2+W*i/seg,x1=-W/2+W*(i+1)/seg,z0=-W/2+W*j/seg,z1=-W/2+W*(j+1)/seg;
    const depth=Math.max(0,1-Math.hypot((x0+x1)/2,(z0+z1)/2)/95);
    const col=hex('#176e86').map((c,k)=>c*(0.75+depth*0.55)+(k===1?depth*0.10:0));
    water.quad([x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0],col);
  }
  for(let i=0;i<9;i++)for(const bx of [9.8,18.2]){
    land.sphere(bx,0.22,12-i*5.2,0.42,0.34,0.42,i%2?CORAL:GOLD,10,8);
    land.cylinder([bx,0.4,12-i*5.2],[bx,1.05,12-i*5.2],0.05,DARK,6);
    land.sphere(bx,1.18,12-i*5.2,0.16,0.16,0.16,hex('#ffd97a'),8,6);
  }
  // reef shallows: pale sand patches under the surface tint
  for(const [x,z,r] of [[-10,-14,7],[12,-20,9],[-24,-6,6],[26,-8,7],[0,-44,12]])
    land.sphere(x,-0.55,z,r,0.75,r*0.7,hex('#7fd4c9'),16,8);
  cloud(clouds,-26,17,-58,5.2,WHITE); cloud(clouds,24,20,-70,6.4,WHITE);
  cloud(clouds,-6,24,-88,7.5,hex('#fdf3e6')); cloud(clouds,44,15,-44,4.2,WHITE);
  cloud(clouds,-44,14,-40,4.6,hex('#f6e8da')); cloud(clouds,10,27,-60,4.8,WHITE);
  // squall wall, far left: stacked storm towers + rain curtain + lightning
  for(let i=0;i<9;i++){
    const x=-16+i*2.9, y=8+((i*37)%5), z=-46-((i*53)%10);
    cloud(storm,x,y,z,4.6+((i*29)%3), i%2?STORM:STORM2);
    cloud(storm,x+1.5,y+5.5,z-3,3.6,STORM2);
  }
  const rain=new Builder();
  for(let i=0;i<26;i++){ const x=-60+i*1.35;
    rain.quad([x+32,0,-42-(i%5)],[x+32.55,0,-42-(i%5)],[x+34.6,12,-44-(i%5)],[x+34.05,12,-44-(i%5)],
      hex('#9fc6d8')); }
  const bolt=new Builder();
  const boltPts=[[-8,16,-44],[-9.6,11,-44],[-8.4,10.7,-44],[-10.4,6,-44],[-9,6.3,-44],[-10.8,0.5,-44]];
  for(let i=0;i<boltPts.length-1;i++)
    bolt.cylinder(boltPts[i],boltPts[i+1],0.17,hex('#fff3b0'),5);
  const bolt2=[[-22,13,-48],[-23.2,9,-48],[-22.2,8.7,-48],[-23.8,4,-48],[-24.6,0.5,-48]];
  for(let i=0;i<bolt2.length-1;i++)
    bolt.cylinder(bolt2[i],bolt2[i+1],0.13,hex('#ffe98a'),5);
  // the gate ring: thick gold torus with chevron studs and a pale inner glow ring
  ring.torus(0,0,0,3.55,0.30,GOLD,48,14,u=> (Math.floor(u/(Math.PI/6))%2? GOLD: hex('#ffb02e')));
  ring.torus(0,0,0,3.18,0.07,hex('#ffe9a8'),48,8);
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2;
    ring.box(0,Math.cos(a)*3.55,Math.sin(a)*3.55,0.42,0.34,0.34, i%2?CORAL:WHITE); }
  const shadow=new Builder();
  shadow.sphere(0,0,0,4.6,0.06,3.4,hex('#0a3d4a'),20,6);
  return { land:land.build(gl), water:water.build(gl), clouds:clouds.build(gl),
    storm:storm.build(gl), rain:rain.build(gl), bolt:bolt.build(gl),
    ring:ring.build(gl), shadow:shadow.build(gl) };
}

export class Scene {
  constructor(canvas){
    this.gl = canvas.getContext('webgl', { antialias:true, alpha:false })
           || canvas.getContext('experimental-webgl');
    const gl=this.gl;
    const prog=(vs,fs)=>{ const sh=(t,src)=>{const s=gl.createShader(t);
        gl.shaderSource(s,src); gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        return s;};
      const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));
      gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(p); return p; };
    this.prog=prog(VS,FS); this.sky=prog(SKY_VS,SKY_FS);
    const quad=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    this.quad=quad;
    this.plane=buildPlane(gl); this.world=buildWorld(gl);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  }
  drawMesh(mesh,model,viewProj,cam,opts={}){
    const gl=this.gl,p=this.prog;
    gl.useProgram(p);
    const loc=n=>gl.getUniformLocation(p,n);
    gl.uniformMatrix4fv(loc('model'),false,model);
    gl.uniformMatrix4fv(loc('mvp'),false,M.mul(viewProj,model));
    gl.uniform3fv(loc('cam'),cam);
    gl.uniform3fv(loc('sunDir'),norm([0.55,0.62,0.45]));
    gl.uniform3fv(loc('sunCol'),[1.05,0.88,0.68]);
    gl.uniform3fv(loc('amb'),[0.34,0.40,0.48]);
    gl.uniform1f(loc('spec'),opts.spec??0.35);
    gl.uniform1f(loc('shin'),opts.shin??28);
    gl.uniform1f(loc('alpha'),opts.alpha??1);
    gl.uniform1f(loc('emis'),opts.emis??0);
    gl.uniform1f(loc('water'),opts.water?1:0);
    gl.uniform1f(loc('time'),opts.time||0);
    gl.uniform3fv(loc('fogCol'),hex('#bcd9e4'));
    gl.uniform1f(loc('fogNear'),55); gl.uniform1f(loc('fogFar'),150);
    const bind=(name,buf)=>{const l=gl.getAttribLocation(p,name);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);};
    bind('p',mesh.p); bind('n',mesh.n); bind('c',mesh.c);
    if(opts.noDepth) gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    if(opts.noDepth) gl.depthMask(true);
  }
  // state: {camPos, camLook, plane:{x,y,z,roll,pitch,yaw}, ring:{x,y,z}, time, mode}
  render(w,h,st){
    const gl=this.gl;
    gl.viewport(0,0,w,h);
    gl.clearColor(0.62,0.78,0.88,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    // sky
    gl.useProgram(this.sky); gl.depthMask(false);
    const l=gl.getAttribLocation(this.sky,'p');
    gl.bindBuffer(gl.ARRAY_BUFFER,this.quad); gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    gl.uniform1f(gl.getUniformLocation(this.sky,'time'),st.time);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4); gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const view=M.look(st.camPos,st.camLook,[0,1,0]);
    const vp=M.mul(M.persp(0.92,w/h,0.1,320),view);
    const W=this.world, P=this.plane, t=st.time;
    this.drawMesh(W.water,M.id(),vp,st.camPos,{water:true,spec:0.9,shin:90,time:t});
    this.drawMesh(W.land,M.id(),vp,st.camPos,{spec:0.08,shin:10});
    // soft shadow of the plane on the water
    this.drawMesh(W.shadow,M.trs(st.plane.x+2.2,0.06,st.plane.z-1.4,0,st.plane.yaw||0,0),
      vp,st.camPos,{alpha:0.34,noDepth:true,spec:0});
    // reflection: mirrored plane, dimmed, under the surface sheen
    const pm=M.trs(st.plane.x,st.plane.y,st.plane.z,
      st.plane.pitch||0,st.plane.yaw||0,st.plane.roll||0);
    const mirror=M.mul(M.trs(0,0,0,0,0,0,1,-1,1),pm);
    gl.disable(gl.CULL_FACE);
    this.drawMesh(P.body,mirror,vp,st.camPos,{alpha:0.20,noDepth:true,spec:0.2});
    this.drawMesh(P.dark,mirror,vp,st.camPos,{alpha:0.18,noDepth:true});
    // the aircraft
    this.drawMesh(P.body,pm,vp,st.camPos,{spec:0.55,shin:42});
    this.drawMesh(P.dark,pm,vp,st.camPos,{spec:0.4,shin:30});
    this.drawMesh(P.glass,pm,vp,st.camPos,{spec:1.4,shin:90,alpha:0.92});
    this.drawMesh(P.glow,pm,vp,st.camPos,{alpha:0.30,emis:0.9,noDepth:true,spec:0});
    // gate ring ahead of the nose, slowly turning studs feel via bob
    if(st.ring) this.drawMesh(W.ring,
      M.trs(st.ring.x,st.ring.y+Math.sin(t*1.4)*0.12,st.ring.z,0,st.ring.yaw||0,Math.sin(t*0.7)*0.03),
      vp,st.camPos,{spec:0.8,shin:55,emis:0.16});
    this.drawMesh(W.clouds,M.trs(Math.sin(t*0.05)*1.6,0,0),vp,st.camPos,{spec:0.05,shin:6,emis:0.30});
    this.drawMesh(W.storm,M.id(),vp,st.camPos,{spec:0.03,shin:5});
    this.drawMesh(W.rain,M.id(),vp,st.camPos,{alpha:0.20,noDepth:true,spec:0,emis:0.25});
    const flash=(Math.sin(t*7.3)>0.93||st.flash)?1:0.55;
    this.drawMesh(W.bolt,M.id(),vp,st.camPos,{emis:1.6*flash,spec:0});
  }
}
