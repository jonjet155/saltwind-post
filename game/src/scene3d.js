/* HALCYON RUN cover scene: real-time Three.js floatplane threading a
   squall ring over a lagoon. The same module renders in the game and in
   the headless cover render, so the screenshot is the game's own code. */
import * as THREE from '../vendor/three.min.js';

const M = (color, rough = .55, metal = .08) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const CREAM = M(0xf6ead2, .42), TEAL = M(0x14707e, .38), DEEP = M(0x0b4250, .5),
  AMBER = M(0xf59b23, .4), RED = M(0xc93b2e, .45), DARK = M(0x22303a, .6),
  GLASS = new THREE.MeshStandardMaterial({ color: 0x9fd8e8, roughness: .12, metalness: .35 }),
  WOOD = M(0x8a5a33, .8), LEAF = M(0x1e7a4a, .85), SAND = M(0xf2d492, .95);

function cylBetween(a, b, r, mat) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true;
  return m;
}
function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function buildFloatplane() {
  const p = new THREE.Group();
  /* fuselage: lathe profile = true tapered volume, nose toward +X */
  const pts = [];
  const profile = [[.02, -3.4], [.3, -3.1], [.52, -2.4], [.72, -1.2], [.82, 0],
    [.84, 1.0], [.78, 1.9], [.62, 2.6], [.42, 3.15], [.16, 3.5], [.02, 3.62]];
  for (const q of profile) pts.push(new THREE.Vector2(q[0], q[1]));
  const fus = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), CREAM);
  fus.rotation.z = -Math.PI / 2; fus.castShadow = true; p.add(fus);
  /* teal belly + cheatline bands hugging the hull */
  const belly = new THREE.Mesh(new THREE.LatheGeometry(
    profile.map(q => new THREE.Vector2(q[0] * 1.005, q[1])), 36, Math.PI * 1.12, Math.PI * .76), TEAL);
  belly.rotation.z = -Math.PI / 2; belly.rotation.y = Math.PI; p.add(belly);
  const stripe = box(4.4, .15, 1.66, AMBER, .05, -.1, 0);
  stripe.scale.set(1, 1, 1); p.add(stripe);
  /* cabin glasshouse */
  const cab = new THREE.Mesh(new THREE.SphereGeometry(.78, 28, 20), GLASS);
  cab.scale.set(1.55, .72, .92); cab.position.set(1.05, .52, 0); cab.castShadow = true; p.add(cab);
  const cabFrame = box(2.0, .1, 1.34, TEAL, 1.0, .3, 0); p.add(cabFrame);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const win = box(.42, .34, .05, GLASS, -.15 - i * .62, .34, s * .8);
    win.rotation.x = s * .18; p.add(win);
  }
  /* high wing with dihedral tips, foreshortened toward camera */
  const wing = new THREE.Group();
  const wingMain = box(1.7, .13, 6.4, CREAM, 0, 0, 0); wing.add(wingMain);
  const wingTop = box(1.74, .05, 6.44, TEAL, 0, .08, 0); wing.add(wingTop);
  for (const s of [-1, 1]) {
    const tip = box(1.5, .11, 1.5, AMBER, -.04, .16, s * 3.85);
    tip.rotation.x = -s * .21; wing.add(tip);
    const ail = box(.5, .05, 2.2, DEEP, -.62, .02, s * 2.2); wing.add(ail);
  }
  wing.position.set(.75, 1.08, 0); p.add(wing);
  for (const s of [-1, 1]) {
    p.add(cylBetween(new THREE.Vector3(.75, .35, s * .55),
      new THREE.Vector3(.75, 1.02, s * 2.1), .045, DEEP));
    p.add(cylBetween(new THREE.Vector3(.2, .3, s * .6),
      new THREE.Vector3(.55, 1.0, s * 2.1), .04, DEEP));
  }
  /* tail: fin + stabilizer with amber tips */
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(1.15, .12); finShape.lineTo(.92, 1.25);
  finShape.quadraticCurveTo(.5, 1.5, .08, 1.28); finShape.lineTo(-.22, .25);
  finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape,
    { depth: .13, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }), TEAL);
  fin.position.set(-3.55, .28, -.07); fin.castShadow = true; p.add(fin);
  const finFlash = box(.78, .3, .2, AMBER, -3.08, 1.22, 0); finFlash.rotation.z = .18; p.add(finFlash);
  const stab = box(1.05, .1, 2.9, CREAM, -3.15, .42, 0); p.add(stab);
  for (const s of [-1, 1]) p.add(box(.95, .12, .5, AMBER, -3.15, .44, s * 1.62));
  /* nose cowling, spinner, blurred prop disc + blades */
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .66, .85, 28), TEAL);
  cowl.rotation.z = Math.PI / 2; cowl.position.set(3.05, 0, 0); cowl.castShadow = true; p.add(cowl);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(.24, .62, 24), AMBER);
  spinner.rotation.z = -Math.PI / 2; spinner.position.set(3.78, 0, 0); p.add(spinner);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.32, 40),
    new THREE.MeshBasicMaterial({ color: 0xdfe9ec, transparent: true, opacity: .2,
      side: THREE.DoubleSide, depthWrite: false }));
  disc.rotation.y = Math.PI / 2; disc.position.set(3.62, 0, 0); p.add(disc);
  const prop = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const blade = box(.05, 1.24, .17, DARK, 0, .62, 0);
    const holder = new THREE.Group(); holder.add(blade);
    holder.rotation.x = i * TAU3; prop.add(holder);
  }
  prop.position.set(3.64, 0, 0); p.add(prop); p.userData.prop = prop;
  /* twin floats on struts; borrowed amber strut = the quirk part */
  for (const s of [-1, 1]) {
    const fl = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 3.6, 6, 14), TEAL);
    hull.rotation.z = Math.PI / 2; hull.castShadow = true; fl.add(hull);
    const deck = box(3.9, .1, .42, CREAM, 0, .26, 0); fl.add(deck);
    const step = box(.5, .34, .52, DEEP, -.5, -.18, 0); fl.add(step);
    fl.position.set(.35, -1.78, s * 1.08); p.add(fl);
    p.add(cylBetween(new THREE.Vector3(1.55, -.55, s * .5),
      new THREE.Vector3(1.7, -1.55, s * 1.08), .055, s < 0 ? AMBER : DEEP));
    p.add(cylBetween(new THREE.Vector3(-.9, -.6, s * .5),
      new THREE.Vector3(-.85, -1.55, s * 1.08), .055, DEEP));
    p.add(cylBetween(new THREE.Vector3(.3, -.72, s * .45),
      new THREE.Vector3(.35, -1.55, s * 1.08), .045, DEEP));
  }
  p.add(cylBetween(new THREE.Vector3(1.7, -1.55, -1.08),
    new THREE.Vector3(1.7, -1.55, 1.08), .04, DEEP));
  return p;
}
const TAU3 = Math.PI * 2 / 3;
function island3D(x, z, s, palms) {
  const g = new THREE.Group();
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(3.4 * s, 4.3 * s, .5, 26), SAND);
  sand.position.y = .05; sand.receiveShadow = true; g.add(sand);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(2.9 * s, 26, 18), LEAF);
  hill.scale.y = .42; hill.position.y = .28; hill.castShadow = true; g.add(hill);
  const hill2 = new THREE.Mesh(new THREE.SphereGeometry(1.7 * s, 22, 16), M(0x2c9957, .85));
  hill2.scale.y = .5; hill2.position.set(1.3 * s, .5, .5 * s); g.add(hill2);
  for (let i = 0; i < palms; i++) {
    const a = i * 2.4, px = Math.cos(a) * 2.1 * s, pz = Math.sin(a) * 1.7 * s;
    const trunk = cylBetween(new THREE.Vector3(px, .5, pz),
      new THREE.Vector3(px + .5, 2.1 * s, pz + .2), .09 * s, WOOD);
    g.add(trunk);
    for (let f = 0; f < 6; f++) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(.16 * s, 1.7 * s, 6), LEAF);
      const fa = f / 6 * Math.PI * 2;
      fr.position.set(px + .5 + Math.cos(fa) * .62 * s, 2.2 * s, pz + .2 + Math.sin(fa) * .62 * s);
      fr.rotation.set(Math.sin(fa) * 1.15, 0, -Math.cos(fa) * 1.15);
      g.add(fr);
    }
  }
  g.position.set(x, 0, z);
  return g;
}
function cloud3D(x, y, z, s, tint) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 1,
    transparent: true, opacity: .94 });
  const puffs = [[0, 0, 0, 1.5], [-1.5, -.25, .2, 1.05], [1.55, -.2, -.15, 1.1],
    [-.6, .55, -.3, 1.0], [.75, .5, .25, .95], [0, -.5, .5, 1.15]];
  for (const q of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(q[3] * s, 20, 14), mat);
    m.position.set(q[0] * s, q[1] * s, q[2] * s); m.scale.y = .58; g.add(m);
  }
  g.position.set(x, y, z);
  return g;
}
export function initCover3D(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(1280, 720, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe4ea, 46, 120);
  const camera = new THREE.PerspectiveCamera(42, 1280 / 720, .1, 300);
  camera.position.set(-3.2, 6.4, 20.5);
  camera.lookAt(1.4, 2.4, 0);
  /* sky dome gradient */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 24, 16),
    new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vP; void main(){ vP=position;' +
        ' gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vP; void main(){ float h=normalize(vP).y*.5+.5;' +
        ' vec3 top=vec3(.16,.45,.72); vec3 mid=vec3(.55,.80,.90);' +
        ' vec3 low=vec3(1.0,.87,.62);' +
        ' vec3 c=h<.52? mix(low,mid,smoothstep(.34,.52,h))' +
        ' : mix(mid,top,smoothstep(.52,.86,h));' +
        ' gl_FragColor=vec4(c,1.0); }' }));
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffe2b0, 3.1);
  sun.position.set(26, 20, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -26; sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -16;
  sun.shadow.camera.far = 90; sun.shadow.bias = -.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xbfe6f5, 0x2c6d7a, 1.15));
  const rim = new THREE.DirectionalLight(0xffb36b, 1.5);
  rim.position.set(18, 6, -16); scene.add(rim);
  /* lagoon: translucent so the mirrored plane shows through as reflection */
  const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 130, 48, 24),
    new THREE.MeshStandardMaterial({ color: 0x0e7d99, roughness: .16,
      metalness: .22, transparent: true, opacity: .9 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0;
  water.receiveShadow = true; scene.add(water);
  scene.add(island3D(-17, -14, 1.25, 6));
  scene.add(island3D(19, -18, 1.5, 7));
  scene.add(island3D(-4, -34, 2.1, 5));
  scene.add(island3D(27, -4, .8, 4));
  scene.add(island3D(-25, -3, .7, 4));
  /* squall wall far left: dark cloud bank + rain curtain */
  scene.add(cloud3D(-24, 11.5, -20, 2.6, 0x5d7d99));
  scene.add(cloud3D(-19, 9.5, -16, 2.0, 0x7494ae));
  const rain = new THREE.Mesh(new THREE.PlaneGeometry(15, 13),
    new THREE.MeshBasicMaterial({ color: 0x8fb8cc, transparent: true,
      opacity: .34, side: THREE.DoubleSide, depthWrite: false }));
  rain.position.set(-21, 4.5, -17); rain.rotation.z = .16; scene.add(rain);
  /* layered clouds for parallax depth */
  const clouds = [cloud3D(-13, 10.5, -26, 1.5, 0xffffff),
    cloud3D(14, 12, -30, 1.8, 0xfff6e8), cloud3D(24, 8.5, -12, 1.15, 0xffffff),
    cloud3D(-16, 7.6, -9, .95, 0xf4fbff), cloud3D(7, 13.5, -38, 2.3, 0xffffff)];
  for (const c of clouds) scene.add(c);
  /* the squall ring: thick torus the plane is threading */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.35, .42, 22, 72),
    new THREE.MeshStandardMaterial({ color: 0xf59b23, roughness: .32, metalness: .25,
      emissive: 0x7a3c00, emissiveIntensity: .35 }));
  ring.position.set(7.6, 4.35, -1.6); ring.rotation.y = .5; ring.castShadow = true;
  scene.add(ring);
  const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(4.35, .5, 18, 64),
    new THREE.MeshBasicMaterial({ color: 0xffd678, transparent: true, opacity: .18,
      depthWrite: false }));
  ringGlow.position.copy(ring.position); ringGlow.rotation.copy(ring.rotation);
  scene.add(ringGlow);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff2c4 }));
    lamp.position.set(7.6 + Math.cos(a) * 4.35 * Math.cos(.5), 4.35 + Math.sin(a) * 4.35,
      -1.6 - Math.cos(a) * 4.35 * Math.sin(.5));
    scene.add(lamp);
  }
  /* hero plane + mirrored reflection under the water */
  const plane = buildFloatplane();
  plane.position.set(-.6, 4.15, 0);
  plane.rotation.set(.1, -.52, .17);
  plane.scale.setScalar(1.28);
  scene.add(plane);
  const refl = buildFloatplane();
  refl.traverse(o => { if (o.isMesh) { o.castShadow = false;
    o.material = o.material.clone(); o.material.transparent = true;
    o.material.opacity = .16; o.material.depthWrite = false; } });
  refl.scale.set(1.28, -1.28, 1.28);
  refl.position.set(-.6, -4.15, 0); refl.rotation.set(-.1, -.52, -.17);
  scene.add(refl);
  /* spray particles trailing the floats */
  const sprayN = 260, sprayPos = new Float32Array(sprayN * 3);
  for (let i = 0; i < sprayN; i++) {
    sprayPos[i * 3] = -3.4 - Math.random() * 6.5;
    sprayPos[i * 3 + 1] = 1.6 + Math.random() * 1.7 - Math.abs(sprayPos[i * 3]) * .05;
    sprayPos[i * 3 + 2] = (Math.random() - .5) * 3.4;
  }
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const spray = new THREE.Points(sprayGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: .11, transparent: true, opacity: .75 }));
  scene.add(spray);
  let ready = false;
  return {
    render(t, lift = 0, bank = 0) {
      const bob = Math.sin(t * 1.7) * .14;
      plane.position.y = 4.15 + bob + lift;
      plane.rotation.z = .17 + Math.sin(t * 1.3) * .035 + bank;
      plane.rotation.x = .06 + Math.sin(t * .9) * .03;
      refl.position.y = -plane.position.y;
      refl.rotation.z = -plane.rotation.z;
      plane.userData.prop.rotation.x = t * 34;
      refl.userData.prop.rotation.x = t * 34;
      ring.rotation.z = Math.sin(t * .8) * .03;
      ringGlow.material.opacity = .13 + .08 * Math.sin(t * 3.1);
      clouds.forEach((c, i) => { c.position.x += Math.sin(t * .12 + i) * .0016; });
      spray.position.x = -((t * 2.6) % 2.2);
      spray.material.opacity = .55 + .25 * Math.sin(t * 2.4);
      camera.position.x = -3.2 + Math.sin(t * .4) * .35;
      camera.lookAt(1.4, 2.4 + lift * .4, 0);
      renderer.render(scene, camera);
      ready = true;
    },
    get ready() { return ready; },
  };
}
