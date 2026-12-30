import {journeys} from './journeys.js';
import {createCoastline} from './coast.js';
import {
  BoxGeometry,
  DodecahedronGeometry,
  SphereGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  CylinderGeometry,
  Vector3,
  MeshBasicMaterial,
  BufferAttribute,
  CanvasTexture,
  SRGBColorSpace,
  PlaneGeometry,
  DoubleSide,
  InstancedMesh,
  Color,
  BufferGeometry,
  Float32BufferAttribute,
  DataTexture,
  LinearFilter,
  RepeatWrapping,
  WebGLRenderTarget,
  ConeGeometry,
  AdditiveBlending,
  Scene,
  DirectionalLight,
  HemisphereLight,
  TextureLoader,
  TorusGeometry,
  Shape,
  ShapeGeometry,
  OrthographicCamera,
  Raycaster,
  IcosahedronGeometry,
  ExtrudeGeometry,
  ShadowMaterial,
  Plane,
  Box3,
  RingGeometry,
  Vector2,
  PCFSoftShadowMap,
  TubeGeometry,
  CatmullRomCurve3,
  ShaderMaterial,
  CircleGeometry,
  CubicBezierCurve3,
  Object3D,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { photos, lite } from "./assets.json";
import { projectURL, projects } from "./projects.js";
import { showLetter } from "./originals.js";
import { createBay } from "./bay.js";
var TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  clamp01 = (i) => Math.max(0, Math.min(1, i)),
  smoothStep = (i) => clamp01(i) ** 2 * (3 - 2 * clamp01(i)),
  seed = 718,
  random = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  materials = {},
  unitBox = new BoxGeometry(1, 1, 1),
  unitDodecahedron = new DodecahedronGeometry(1),
  unitSphere = new SphereGeometry(1, 9, 6);
function group(i, e = 0, t = 0, n = 0) {
  let s = new Group();
  return (s.position.set(e, t, n), i?.add(s), s);
}
function mesh(i, e, t, n, s, r) {
  let o = new Mesh(
    e,
    t.isMaterial
      ? t
      : (materials[t] ??
          (materials[t] = new MeshStandardMaterial({
            color: t,
            roughness: 0.81,
          }))),
  );
  return (
    o.position.set(n, s, r),
    (o.castShadow = o.receiveShadow =
      !o.material.isMeshBasicMaterial && !o.material.transparent),
    i.add(o),
    o
  );
}
function box(i, e, t, n, s, r, o, a, l = 0) {
  let c = mesh(
    i,
    l ? new RoundedBoxGeometry(r, o, a, 1, l) : unitBox,
    e,
    t,
    n,
    s,
  );
  return (l || c.scale.set(r, o, a), c);
}
function ellipsoid(i, e, t, n, s, r, o = r, a = r, l = !1) {
  let c = mesh(i, l ? unitDodecahedron : unitSphere, e, t, n, s);
  return (c.scale.set(r, o, a), c);
}
function cylinder(i, e, t, n, s, r, o, a = r, l = 12) {
  return mesh(i, new CylinderGeometry(a, r, o, l), e, t, n, s);
}
function rod(i, e, t, n, s, r = s, o = 7) {
  let a = new Vector3(...t),
    l = new Vector3(...n),
    c = l.clone().sub(a),
    h = a.lerp(l, 0.5),
    u = cylinder(i, e, h.x, h.y, h.z, s, c.length(), r, o);
  return (
    u.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), c.normalize()),
    u
  );
}
function unlit(i, e = {}) {
  return new MeshBasicMaterial({ color: i, ...e });
}
var jx = new MeshStandardMaterial({ vertexColors: !0, roughness: 0.85 });
function combineStaticGeometry(i) {
  let e = new Map();
  for (let t of [...i.children]) {
    if (
      !t.isMesh ||
      t.userData.dynamic ||
      t.material.map ||
      t.material.transparent
    )
      continue;
    t.updateMatrix();
    let n = t.geometry.index ? t.geometry.toNonIndexed() : t.geometry.clone();
    n.applyMatrix4(t.matrix);
    let s = t.material;
    if (
      s.isMeshStandardMaterial &&
      !s.vertexColors &&
      s.emissiveIntensity === 1 &&
      s.emissive.getHex() === 0
    ) {
      let r = new Float32Array(n.attributes.position.count * 3);
      for (let o = 0; o < r.length; o += 3) s.color.toArray(r, o);
      (n.setAttribute("color", new BufferAttribute(r, 3)), (s = jx));
    }
    (e.has(s) || e.set(s, []), e.get(s).push(n), i.remove(t));
  }
  for (let [t, n] of e) {
    let s = mesh(i, mergeGeometries(n), t, 0, 0, 0);
    s.userData.dynamic = !0;
  }
  return i;
}
function paintSurface(i, e, t, n, s, r, o, a = 640) {
  let l = document.createElement("canvas");
  ((l.width = a), (l.height = Math.ceil((a * r) / s)));
  let c = l.getContext("2d"),
    h = new CanvasTexture(l);
  ((h.colorSpace = SRGBColorSpace), (h.anisotropy = 4));
  let u = mesh(
    i,
    new PlaneGeometry(s, r),
    unlit(16777215, { map: h, transparent: !0, side: DoubleSide }),
    e,
    t,
    n,
  );
  return (
    (u.repaint = (d) => {
      (c.clearRect(0, 0, l.width, l.height),
        d(c, l.width, l.height),
        (h.needsUpdate = !0));
    }),
    u.repaint(o),
    u
  );
}
function sign(i, e, t, n, s, r, o, a = "#123737", l = "#fffadc") {
  return paintSurface(
    i,
    e,
    t,
    n,
    s,
    r,
    (c, h, u) => {
      ((c.fillStyle = a),
        c.beginPath(),
        c.roundRect(0, 0, h, u, u * 0.18),
        c.fill(),
        (c.fillStyle = l),
        (c.textAlign = "center"),
        (c.textBaseline = "middle"),
        (c.font =
          "bold " + Math.min(u * 0.72, (1.45 * h) / o.length) + "px Gab,Arial"),
        c.fillText(o, h / 2, u * 0.55, h * 0.91));
    },
    512,
  );
}
function contactShadow(i, e, t, n, s, r, o = 0.34) {
  let a = paintSurface(
    i,
    e,
    t,
    n,
    s,
    r,
    (l, c, h) => {
      l.scale(c, h);
      let u = l.createRadialGradient(0.5, 0.5, 0.06, 0.5, 0.5, 0.5);
      (u.addColorStop(0, "rgba(12,30,32," + o + ")"),
        u.addColorStop(1, "rgba(12,30,32,0)"),
        (l.fillStyle = u),
        l.fillRect(0, 0, 1, 1));
    },
    64,
  );
  return ((a.rotation.x = -Math.PI / 2), (a.material.depthWrite = !1), a);
}
function createZed(i) {
  let e = group(i),
    t = 16774359,
    n = 14253616,
    s = 2694170,
    r = group(e, 0, 0.31, 0),
    o = group(r, 0, 0.21, 0.28),
    a = [];
  (ellipsoid(r, n, 0, 0, 0, 0.235, 0.227, 0.43),
    ellipsoid(r, t, 0, -0.025, 0.206, 0.22, 0.22, 0.24),
    ellipsoid(o, n, 0, 0.07, 0, 0.31, 0.286, 0.25),
    ellipsoid(o, t, 0, 0.04, 0.188, 0.066, 0.225, 0.069));
  for (let c of [-1, 1]) {
    let h = cylinder(o, n, c * 0.202, 0.293, 0, 0.136, 0.332, 0.035, 9);
    ((h.rotation.z = -c * 0.36),
      (ellipsoid(
        o,
        16034434,
        c * 0.215,
        0.32,
        0.065,
        0.067,
        0.118,
        0.037,
      ).rotation.z = -c * 0.36),
      ellipsoid(o, s, c * 0.144, 0.087, 0.225, 0.038, 0.049, 0.024),
      ellipsoid(o, t, c * 0.144 + 0.008, 0.101, 0.246, 0.012),
      ellipsoid(o, t, c * 0.107, -0.033, 0.173, 0.17, 0.115, 0.12));
    for (let u of [-1, 1]) {
      let d = group(r, c * 0.129, -0.068, u * 0.248);
      (a.push(d),
        cylinder(d, n, 0, -0.064, 0, 0.063, 0.181, 0.078),
        ellipsoid(d, t, 0, -0.172, 0.027, 0.077, 0.061, 0.089),
        combineStaticGeometry(d));
    }
  }
  (rod(o, 8601897, [-0.173, 0.022, 0.281], [-0.119, -0.014, 0.292], 0.009),
    ellipsoid(o, s, 0, 0.004, 0.293, 0.054, 0.036, 0.035),
    ellipsoid(o, 15431013, 0, -0.114, 0.256, 0.048, 0.064, 0.033),
    cylinder(r, 624485, 0, 0.074, 0.214, 0.226, 0.069),
    ellipsoid(r, 16759335, 0, 0.036, 0.443, 0.048));
  let l = group(r, 0, 0.039, -0.315);
  return (
    ellipsoid(l, n, 0, 0.06, -0.09, 0.085, 0.095, 0.176),
    ellipsoid(l, t, 0, 0.103, -0.192, 0.083),
    combineStaticGeometry(l),
    combineStaticGeometry(o),
    combineStaticGeometry(r),
    contactShadow(e, 0, 0.008, 0, 0.84, 1.24),
    (e.pose = (c, h, u) => {
      ((l.rotation.y = 0.86 * sin(c * (u ? 26 : 10))),
        (o.rotation.z = u ? -0.33 + 0.14 * sin(c * 12) : 0.09 * sin(c * 1.7)),
        (o.rotation.x = u ? -0.31 : 0.09 * sin(c * 3)),
        (r.position.y =
          0.313 +
          (u
            ? 0.178 * Math.abs(sin(c * 7))
            : h
              ? 0.041 * Math.abs(sin(c * 12))
              : 0.008 * sin(c * 2))),
        a.forEach(
          (d, f) =>
            (d.rotation.x = h
              ? 0.81 * sin(c * 15) * (f === 1 || f === 2 ? 1 : -1)
              : 0),
        ));
    }),
    e
  );
}
function localLight() {
  let i = (new Date().getUTCHours() + 8) % 24;
  return i < 5 || i >= 19 ? 3 : i < 11 ? 0 : i < 17 ? 1 : 2;
}
function batchPieces(parent, shadow, finish) {
  const parts = [];
  for (const mesh of [...parent.children]) {
    const mat = mesh.material;
    if (
      !mesh.isMesh ||
      !mat?.isMeshStandardMaterial ||
      mat.map ||
      mat.transparent ||
      mat.vertexColors ||
      mat.emissive.getHex() !== 0 ||
      mesh.isInstancedMesh
    )
      continue;
    mesh.updateMatrix();
    const surface = mesh.geometry;
    const geo = surface.index ? surface.toNonIndexed() : surface.clone();
    geo.applyMatrix4(mesh.matrix);
    for (const name in geo.attributes)
      if (name !== "position" && name !== "normal") geo.deleteAttribute(name);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const color = new Float32Array(geo.attributes.position.count * 3);
    for (let j = 0; j < color.length; j += 3) mat.color.toArray(color, j);
    geo.setAttribute("color", new BufferAttribute(color, 3));
    parts.push(geo);
    parent.remove(mesh);
  }
  if (parts.length) {
    const mesh = new Mesh(
      parts.length === 1 ? parts[0] : mergeGeometries(parts),
      finish,
    );
    mesh.castShadow = mesh.receiveShadow = shadow;
    parent.add(mesh);
  }
}
// Collect repeated moving parts under one parent in world space. Their original joints still drive the animation.
function animatedSets(parent) {
  const pools = new Map();
  function take(node, key) {
    let list = pools.get(key);
    if (!list) pools.set(key, (list = []));
    list.push(node);
  }
  function build() {
    const jobs = [];
    for (const group of pools.values()) {
      if (group.length < 2) continue;
      const item = group[0];
      const inst = new InstancedMesh(
        item.geometry,
        item.material,
        group.length,
      );
      inst.castShadow = item.castShadow;
      inst.receiveShadow = item.receiveShadow;
      inst.frustumCulled = false;
      inst.instanceMatrix.setUsage(35048);
      for (const piece of group) piece.visible = false;
      parent.add(inst);
      jobs.push([inst, group]);
    }
    return () => {
      parent.updateMatrixWorld(true);
      for (const [inst, group] of jobs) {
        let count = 0;
        for (const piece of group) {
          let pivot = piece.parent;
          while (pivot && pivot !== parent && pivot.visible)
            pivot = pivot.parent;
          if (pivot !== parent) continue;
          inst.setMatrixAt(count++, piece.matrixWorld);
        }
        inst.count = count;
        inst.instanceMatrix.needsUpdate = count !== 0;
      }
    };
  }
  return { take, build };
}
function createCoast(i, e, t, n, s, r, o, hiddenInWater) {
  let a = group(i),
    l = [],
    c = 512,
    h = (K) => {
      let Y = cos(K),
        Q = sin(K),
        H = Math.pow(
          (Math.abs(Y) / 9.59) ** 5 + (Math.abs(Q) / 5.13) ** 5,
          -0.2,
        ),
        q =
          0.61 +
          0.27 * sin(K * 7 + 0.64) +
          0.15 * sin(17 * K + 0.25) +
          0.05 * cos(41 * K) +
          Math.max(0, -Q) * 0.7 +
          Math.pow(Math.abs(Y), 16) * 1.37;
      return [H, q * (1 - 0.87 * Math.pow(Math.max(0, Q), 52))];
    },
    u = new Uint8Array(c * 4),
    d = [],
    f = [],
    x = [];
  for (let K = 0; K <= c; K++) {
    let Y = (TAU * K) / c,
      [Q, H] = h(Y);
    ((u[4 * K] = Math.round(((Q + H) / 14) * 255)), (u[4 * K + 3] = 255));
    let q = [
      [0, 0.143, 10598515],
      [Q * 0.963, 0.143, 9613408],
      [Q, 0.11, 9484391],
      [Q + 0.11 * H, 0.044, 13291901],
      [Q + 0.18 * H, 0.021, 16176278],
      [Q + H * 0.82, -0.164, 16768940],
      [Q + H, -0.302, 15056513],
      [Q + H + 0.11, -0.37, 16242070],
    ];
    for (let [oe, [ne, xe, Pe]] of q.entries()) {
      let Ce = d.length / 3;
      (d.push(cos(Y) * ne, xe, sin(Y) * ne),
        f.push(
          ...new Color(Pe).multiplyScalar(0.96 + 0.072 * random()).toArray(),
        ),
        K && oe && x.push(Ce - 9, Ce - 1, Ce, Ce - 9, Ce, Ce - 8));
    }
  }
  let M = new BufferGeometry();
  (M.setAttribute("position", new Float32BufferAttribute(d, 3)),
    M.setAttribute("color", new Float32BufferAttribute(f, 3)),
    M.setIndex(x),
    M.computeVertexNormals());
  let m = mesh(
    a,
    M,
    new MeshStandardMaterial({
      vertexColors: !0,
      side: DoubleSide,
      roughness: 1,
    }),
    0,
    0,
    0,
  );
  m.userData.dynamic = !0;
  let p = new DataTexture(u, c, 1);
  ((p.magFilter = p.minFilter = LinearFilter),
    (p.wrapS = RepeatWrapping),
    (p.needsUpdate = !0));
  let S = new WebGLRenderTarget(
      innerWidth < 780 ? 320 : 432,
      innerWidth < 780 ? 256 : 288,
    ),
    _ = t.clone(),
    b = new Vector3(),
    C = s.material;
  (Object.assign(C.uniforms, {
    rim: { value: p },
    reflection: { value: S.texture },
    hue: { value: new Vector3() },
    reflectionOn: { value: 0 },
    evening: { value: 0 },
    dusk: { value: 0 },
    overview: { value: 0 },
  }),
    (C.vertexShader = C.vertexShader
      .replace("varying vec2 sea;", "varying vec2 sea; varying vec4 clipPos;")
      .replace("viewMatrix*v;", "viewMatrix*v;clipPos=gl_Position;")),
    (C.fragmentShader =
      C.fragmentShader
        .split(" float swash=")[0]
        .replace(
          "varying vec2 sea;",
          "varying vec4 clipPos;varying vec2 sea;uniform sampler2D rim,reflection;uniform float reflectionOn,evening,dusk,overview;uniform vec3 hue;",
        ) +
      `
 vec2 uv=clipPos.xy/clipPos.w*.5+.5;
 float dist=length(sea)-texture2D(rim,vec2(atan(sea.y,sea.x)/6.283185+.0013,.5)).x*14.;
 dist=min(dist,length((sea-vec2(9.28,5.25))*vec2(1.,1.1))-1.35);
 vec2 west=(sea-vec2(-20.,-.4))/vec2(7.1,7.15);
 vec2 east=(sea-vec2(21.,-.4))/vec2(7.4,6.9);
 vec2 bay=(sea-vec2(7.72,-13.42))/vec2(8.45,5.05);
 dist=min(dist,(pow(dot(west*west,west*west),.25)-1.)*7.);
 dist=min(dist,(pow(dot(east*east,east*east),.25)-1.)*7.);
 dist=min(dist,(pow(dot(bay*bay,bay*bay),.25)-1.)*6.);
 dist=min(dist,(length((sea-vec2(-8.,-16.8))/vec2(11.1,8.16))-1.)*9.);
 dist=min(dist,(length((sea-vec2(-11.52,11.37))/vec2(4.48,2.26))-1.)*3.);
 dist=min(dist,(length((sea-vec2(15.9,12.63))/vec2(2.57,1.87))-1.)*2.);
 float shallow=1.-smoothstep(.1,3.7,dist+.54*chop);
 float foam=1.-smoothstep(.0,.12,abs(dist-.15-.12*sin(2.*t+sea.y*4.+m)-.22*chop));
 float foam2=1.-smoothstep(0.,.065,abs(dist-.65-.21*sin(1.7*t+sea.x*2.)-.35*chop));
 vec3 c=mix(vec3(.018,.238,.425),vec3(.034,.58,.706),clamp(.39+.48*swell+.088*sin(.56*sea.x+.48*sea.y+chop*3.),0.,1.));
 c=mix(c,vec3(.014,.104,.301),smoothstep(1.,14.,dist)*.63);
 c=mix(c,vec3(.12,.886,.875),shallow*.75);
 c+=.034*(l-.50)+.019*sin(2.5*q.y+t+chop*5.);
 c=c*hue;float f=light*.39+foam*(.52+.44*l)+foam2*shallow*.35*l;
 c=mix(c,mix(vec3(.95,1.,.981),vec3(.24,.84,1.),evening),min(f,1.)*(1.-.48*evening));
 vec4 ref=texture2D(reflection,vec2(uv.x,1.-uv.y)+vec2((m-.5)*.012,(l-.5)*.029));
 c+=vec3(.002,.47,.58)*evening*shallow*(.23+.18*swell+.21*foam);
 c=mix(c,pow(max(ref.rgb,vec3(0.)),vec3(.455)),min(ref.a*.53, .70)*reflectionOn*(.72+.46*m));
 float shine=1.-smoothstep(.01,.21,abs(uv.x-.34+(chop-.5)*.14));
 c+=vec3(1.,.62,.22)*shine*pow(l,4.)*dusk*.74;
 float haze=max(overview*smoothstep(.64,1.005,uv.y),smoothstep(27.,78.,clipPos.w));
 c=mix(c,mix(mix(vec3(.79,.964,.947),vec3(1.,.765,.599),dusk),vec3(.041,.096,.21),evening),haze*.92);
 gl_FragColor=vec4(c,.97);
 }`));
  let P = -10,
    E = 0;
  let lastSpan = -1,
    lastPitch = -1,
    lastX = -99,
    lastZ = -99;
  function w(K, Y, Q) {
    if (
      !e ||
      !K.wide ||
      !(
        Q ||
        Math.abs(Y - E) > 0.002 ||
        Math.abs(lastSpan - t.right) > 0.02 ||
        Math.abs(lastPitch - t.position.y) > 0.026 ||
        Math.abs(lastX - t.position.x) > 0.042 ||
        Math.abs(lastZ - t.position.z) > 0.042 ||
        K.t - P > (K.busy ? 0.22 : 0.118) ||
        K.t < P
      )
    )
      return;
    lastSpan = t.right;
    lastPitch = t.position.y;
    lastX = t.position.x;
    lastZ = t.position.z;
    ((E = Y),
      (P = K.t),
      _.copy(t),
      (_.top = -t.bottom),
      (_.bottom = -t.top),
      _.updateProjectionMatrix(),
      t.getWorldDirection(b),
      b.add(t.position),
      (b.y = -0.614 - b.y),
      (_.position.y = -0.614 - t.position.y),
      _.lookAt(b),
      _.updateMatrixWorld());
    let q = [s, o, L, ...hiddenInWater],
      oe = q.map((xe) => xe.visible);
    q.forEach((xe) => (xe.visible = !1));
    let ne = e.getRenderTarget();
    (e.setRenderTarget(S),
      e.render(i, _),
      e.setRenderTarget(ne),
      q.forEach((xe, Pe) => (xe.visible = oe[Pe])),
      (C.uniforms.reflectionOn.value = 1));
  }
  let y = unlit(16765048),
    g = group(i);
  for (let K = 0; K < 210; K++) {
    let Y = random() * TAU,
      [Q, H] = h(Y),
      q = 0.086 + random() ** 2 * 0.29;
    if (Math.abs(sin(6 * Y + 0.65)) < 0.5 || sin(Y) > 0.97) continue;
    let oe = Q + H * (0.84 + random() * 0.43);
    ellipsoid(
      a,
      [8493193, 10727328, 6647656, 5861998, 4414805][K % 5],
      cos(Y) * oe,
      -0.281,
      sin(Y) * oe,
      q,
      q * (random() + 0.52),
      q * 0.91,
      !0,
    ).rotation.set(Y, 0.2 * K, 2 * Y);
  }
  for (let K = 0; K < 190; K++) {
    let Y = random() * TAU,
      [Q, H] = h(Y),
      q = 0.048 + random() * 0.13;
    sin(Y) > 0.972 ||
      Math.abs(sin(Y)) < 0.29 ||
      ellipsoid(
        a,
        [6523448, 3766094, 9481544, 13914420][K % 4],
        cos(Y) * Q,
        0.097,
        sin(Y) * Q,
        q * 1.35,
        q,
        q,
        !0,
      );
  }
  function v(K, Y, Q) {
    let H = random() * 0.57 - 0.34,
      q = 1.98 * Q;
    for (let ne = 0; ne < 10; ne++)
      rod(
        a,
        ne % 3 ? 9657143 : 12155721,
        [K + H * (ne / 10) ** 2, 0.12 + (q * ne) / 10, Y],
        [K + H * ((ne + 1) / 10) ** 2, 0.13 + (q * (ne + 1)) / 10, Y],
        (0.08 - 0.003 * ne) * Q,
        (0.076 - 0.003 * ne) * Q,
      );
    let oe = group(i, K + H, q + 0.12, Y);
    (oe.scale.setScalar(Q), l.push(oe));
    for (let ne = 0; ne < 10; ne++) {
      let xe = ne * 2.4,
        Pe = 0.77 + random() * 0.28,
        Ce = 0.15 + random() * 0.45,
        $e = (Le, de = 0) => [
          Pe * Le * cos(xe) + de * sin(xe),
          Ce * sin(Math.PI * Le) - Le * Le * 0.24 + Math.abs(de) * -0.4,
          Le * Pe * sin(xe) - de * cos(xe),
        ],
        ue = [],
        me = [];
      for (let Le = 0; Le <= 10; Le++) {
        let de = Le / 10,
          Te = 0.145 * sin(Math.PI * de) ** 0.66;
        if ((ue.push(...$e(de, -Te), ...$e(de), ...$e(de, Te)), Le))
          for (let ge = 0; ge < 2; ge++) {
            let Ge = Le * 3 + ge;
            me.push(
              Ge - 3,
              Ge,
              Ge + 1,
              Ge - 3,
              Ge + 1,
              Ge - 2,
              Ge - 3,
              Ge + 1,
              Ge,
              Ge - 3,
              Ge - 2,
              Ge + 1,
            );
          }
      }
      let U = new BufferGeometry();
      (U.setAttribute("position", new Float32BufferAttribute(ue, 3)),
        U.setIndex(me.filter((Le, de) => de % 12 < 6)),
        U.computeVertexNormals(),
        U.setAttribute(
          "uv",
          new Float32BufferAttribute(new Float32Array(66), 2),
        ),
        mesh(oe, U, [2652241, 6661180, 3243583, 8764731][ne % 4], 0, 0, 0),
        ne % 3 === 0 &&
          ellipsoid(
            oe,
            11897401,
            cos(xe) * 0.09,
            -0.04,
            sin(xe) * 0.09,
            0.103,
          ));
    }
    (combineStaticGeometry(oe),
      oe.children.forEach((ne) => {
        ((ne.material = ne.material.clone()), (ne.material.side = DoubleSide));
      }));
  }
  for (let [K, Y, Q] of [
    [-8.62, 3.97, 0.82],
    [-7.02, 4.96, 0.69],
    [-10.42, -1.53, 1.04],
    [-9.1, -3.52, 1.18],
    [-9.51, -2, 0.81],
    [-3.24, -4.93, 0.95],
    [-1.52, -5.02, 1.19],
    [1.14, -5.03, 0.75],
    [7.76, -4.33, 1.1],
    [9.04, -3.75, 0.84],
    [9.34, -1.67, 0.89],
    [8.89, 3.73, 1.13],
    [7.88, 4.56, 0.74],
    [3.11, 4.95, 0.61],
    [-5.37, -4.96, 0.71],
    [5.88, -4.94, 0.92],
  ])
    v(K, Y, Q);
  let F = 9721140,
    D = 2376518,
    z = 16772564;
  function B(K, Y, Q, H, q) {
    let oe = group(a, K, 0.16, Y);
    (oe.scale.setScalar(Q), box(oe, z, 0, 0.75, 0, 1.75, 1.5, 1.65, 0.05));
    for (let ne = 0; ne < 12; ne++)
      box(oe, 14988162, 0, 0.14 + ne * 0.11, 0.832, 1.75, 0.024, 0.016);
    for (let ne of [-1, 1]) {
      box(oe, H, 0.55 * ne, 1.78, 0, 1.32, 0.12, 2.09, 0.028).rotation.z =
        -0.52 * ne;
      for (let xe = -4; xe <= 4; xe++)
        box(
          oe,
          H,
          0.55 * ne,
          1.845,
          xe * 0.226,
          1.32,
          0.038,
          0.047,
        ).rotation.z = -0.52 * ne;
      (box(oe, D, 0.54 * ne, 0.78, 0.86, 0.43, 0.61, 0.05),
        box(oe, D, 0.88 * ne, 0.81, 0, 0.05, 0.67, 0.89),
        box(oe, F, 0.76 * ne, 0.6, 1.21, 0.075, 1.18, 0.075));
      for (let xe of [-1, 1])
        box(
          g,
          y,
          K + (0.54 * ne + 0.095 * xe) * Q,
          0.16 + 0.78 * Q,
          Y + 0.894 * Q,
          0.147 * Q,
          0.48 * Q,
          0.01,
        );
    }
    (box(oe, 2519397, 0, 0.536, 0.863, 0.46, 1.07, 0.075),
      (box(oe, H, 0, 1.24, 1.04, 1.93, 0.077, 0.74).rotation.x = 0.235),
      box(oe, F, 0, 0.04, 1.05, 1.91, 0.116, 0.71),
      box(oe, 13737056, 0, 0.01, 1.52, 1.47, 0.124, 0.26),
      sign(oe, 0, 1.51, 0.96, 1.63, 0.37, q),
      combineStaticGeometry(oe));
  }
  (B(-10.2, -0.34, 0.95, 14181433, "GAB'S HOUSE"),
    B(10.15, -0.24, 0.78, 1281145, "KAPE"));
  for (let K of [-1, 1]) {
    for (let Y = 0; Y < 8; Y++)
      box(
        a,
        Y % 2 ? 10048568 : 12746312,
        K * (7.81 + Y * 0.318),
        0.196,
        0.89,
        0.31,
        0.104,
        0.66,
      );
    for (let Y = 0; Y < 2; Y++) {
      let Q = 9.66 + Y * 0.64;
      (cylinder(a, z, Q, 0.41, 1.48, 0.239, 0.058),
        cylinder(a, F, Q, 0.267, 1.48, 0.035, 0.28));
    }
  }
  for (let K = 0; K < 16; K++) {
    let Y = 7.13 + K * 0.132;
    box(
      a,
      K % 3 ? 11105092 : 13407579,
      Y,
      0.202,
      3.67 + K * 0.098,
      0.155,
      0.102,
      0.82,
    ).rotation.y = -0.65;
  }
  for (let K = 0; K < 30; K++) {
    let Y = (K * TAU) / 30;
    ellipsoid(
      a,
      2444864,
      9.28 + 1.1 * cos(Y),
      -0.146,
      5.25 + 0.94 * sin(Y),
      0.31,
      0.32,
      0.31,
      !0,
    );
  }
  for (let [K, Y, Q, H, q] of [
    [0, 0, 16.72, 1.055, 0.266],
    [0, 0, 1.15, 7.77, 0.268],
    [-0.13, 5.72, 1.19, 1.43, 0.252],
  ]) {
    let oe = paintSurface(
      a,
      K,
      q,
      Y,
      Q,
      H,
      (ne, xe, Pe) => {
        for (let Ce = 0; Ce < Math.min(21e3, (xe * Pe) / 17); Ce++)
          ((ne.fillStyle = Ce % 2 ? "#241c1545" : "#ffffe943"),
            ne.fillRect(
              random() * xe,
              random() * Pe,
              Y ? 2 + random() * 48 : 2,
              1.3,
            ));
      },
      Q < 1.17 ? 160 : 960,
    );
    ((oe.rotation.x = -Math.PI / 2), (oe.material.depthWrite = !1));
  }
  for (let K = 0; K < 3; K++)
    box(
      a,
      9981479,
      -1.13,
      0.424 + K * 0.038,
      3.51 + K * 0.085,
      1.036,
      0.06,
      0.088,
    );
  box(a, 13006138, -1.13, 0.653, 3.47, 1.036, 0.31, 0.07);
  for (let K of [-1, 1])
    box(a, D, -1.13 + K * 0.41, 0.378, 3.58, 0.055, 0.33, 0.24);
  for (let [K, Y, Q, H, q] of [
    [-6.17, -2.42, 7, 1.8, 1.67],
    [-3.66, -2.31, 5, 1.52, 1.78],
  ])
    for (let oe = 0; oe < Q; oe++)
      for (let ne = -2; ne <= 2; ne++)
        (random() < 0.56 &&
          box(
            g,
            y,
            K + ne * H * 0.18 + 0.115,
            0.598 + oe * 0.425,
            Y + q / 2 + 0.022,
            0.19,
            0.21,
            0.017,
          ),
          random() < 0.48 &&
            box(
              g,
              y,
              K + H / 2 + 0.016,
              0.59 + oe * 0.425,
              Y + ne * q * 0.193,
              0.018,
              0.23,
              0.184,
            ));
  for (let [K, Y, Q] of [
    [-5.98, 2.89, 2.7],
    [-3.14, 2.91, 1.37],
    [4.06, 3.23, 2.85],
  ])
    for (let H of [-1, 1])
      box(g, y, K + H * Q * 0.292, 0.75, Y, 0.19 * Q, 0.66, 0.017);
  for (let K of [-7.98, -1.12, 0.96, 7.82])
    for (let Y of [-0.63, 0.63]) {
      (ellipsoid(g, y, K + 0.103, 1.025, Y, 0.079),
        contactShadow(a, K, 0.274, Y, 0.52, 0.37, 0.45));
      let Q = paintSurface(
        g,
        K,
        0.282,
        Y,
        1.55,
        1.55,
        (H, q, oe) => {
          let ne = H.createRadialGradient(q / 2, q / 2, 0, q / 2, q / 2, q / 2);
          (ne.addColorStop(0, "#ffdf878b"),
            ne.addColorStop(1, "#ffbe5800"),
            (H.fillStyle = ne),
            H.fillRect(0, 0, q, oe));
        },
        64,
      );
      Q.rotation.x = -Math.PI / 2;
    }
  let L = group(g, 9.28, 3.066, 5.25),
    G = mesh(
      L,
      new ConeGeometry(0.87, 9, 26, 1, !0),
      unlit(16771997, {
        opacity: 0.22,
        transparent: !0,
        depthWrite: !1,
        blending: AdditiveBlending,
      }),
      0,
      -0.8,
      4.4,
    );
  G.rotation.x = -1.39;
  let N = ellipsoid(L, unlit(16775629), 0, 0, 0, 0.43, 0.29, 0.43);
  (combineStaticGeometry(a), combineStaticGeometry(g));
  let re = -1;
  return (K, Y, Q, H) => {
    let q = Y === 3,
      oe = Y === 2;
    if (Y !== re) {
      re = Y;
      let [ne, xe, Pe] = n;
      (xe.position.set(
        ...[
          [-9, 9, 7],
          [-6, 13, 7],
          [10, 5, 6],
          [-4, 11, 8],
        ][re],
      ),
        xe.position.multiplyScalar(4),
        xe.color.setHex([16765603, 16773848, 16750937, 10733055][re]),
        (xe.intensity = [2.2, 2.13, 2.69, 1.29][re]),
        ne.color.setHex([16775150, 16775149, 16766154, 9219321][re]),
        (ne.intensity = [1.83, 1.84, 1.47, 0.96][re]),
        ne.groundColor.setHex(q ? 4673424 : 12767720),
        (Pe.intensity = q ? 0.79 : 0.63),
        Pe.color.setHex(q ? 10934527 : 16774367),
        (g.visible = q || oe),
        y.color.setHex(q ? 16768640 : 16766110),
        (C.uniforms.evening.value = +q),
        (C.uniforms.dusk.value = +oe),
        C.uniforms.hue.value.set(
          ...[
            [1.22, 1.01, 0.95],
            [1, 1, 1],
            [1.45, 0.828, 0.77],
            [0.32, 0.325, 0.62],
          ][re],
        ),
        (H = !0));
    }
    ((L.visible = K.wide),
      (L.rotation.y = K.t * 0.81),
      l.forEach((ne, xe) => {
        ((ne.rotation.z = 0.072 * sin(K.t * 1.87 + xe)),
          (ne.rotation.x = 0.059 * cos(K.t * 1.76 + 0.67 * xe)));
      }),
      (C.uniforms.overview.value = K.perspective ? 0 : K.p === 1 ? .84 : K.land),
      (C.uniforms.reflectionOn.value=K.perspective ? 0 : K.busy ? .43 : 1),
      !K.perspective &&
        (H || K.t === P || K.t - P >= (K.busy ? .24 : K.phone ? .074 : .042)) &&
        w(K, Q, H));
  };
}
var Lr = 1518647,
  Gd = 2135214,
  ds = 14760231,
  Eh = 1149028,
  Yi = 16773851,
  Fo = 16432190;
// Ceramic housings and exposed servos. The luminous inserts share the same
// vertex batch as their housing, including on the instanced street robots.
const shell = 0xf0f8ff,
  joint = 0x142037,
  visor = 0x031128,
  signal = 0x43fffc;
const robotFinish = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.31,
  metalness: 0.17,
});
robotFinish.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <emissivemap_fragment>",
    `#include <emissivemap_fragment>
    if (vColor.g > 0.98 && vColor.r < 0.1) totalEmissiveRadiance += vColor.rgb * 1.4;`,
  );
};
function sealRobot(node) {
  combineStaticGeometry(node);
  for (const part of node.children)
    if (part.isMesh && part.material === jx) part.material = robotFinish;
  return node;
}
function streetBot(parent, stripe, antenna = false) {
  const body = group(parent);
  box(body, joint, 0, 0.24, 0, 0.123, 0.187, 0.098);
  box(body, stripe, 0, 0.257, 0, 0.164, 0.121, 0.133);
  box(body, signal, 0, 0.268, 0.068, 0.079, 0.026, 0.012);
  box(body, shell, 0, 0.425, 0, 0.26, 0.185, 0.185, 0.052);
  box(body, visor, 0, 0.424, 0.085, 0.229, 0.122, 0.04, 0.019);
  box(body, joint, 0, 0.434, -0.093, 0.171, 0.05, 0.013);
  box(body, signal, 0, 0.434, -0.102, 0.124, 0.019, 0.012);
  if (antenna) {
    box(body, joint, 0.073, 0.549, 0, 0.013, 0.074, 0.013);
    box(body, signal, 0.073, 0.588, 0, 0.034, 0.033, 0.034);
  }
  const limbs = [];
  for (const side of [-1, 1]) {
    box(body, signal, side * 0.052, 0.43, 0.108, 0.029, 0.059, 0.014);
    box(body, stripe, side * 0.131, 0.425, 0, 0.035, 0.093, 0.074);
    const leg = group(body, side * 0.043, 0.177);
    box(leg, joint, 0, -0.072, 0, 0.048, 0.146, 0.049);
    box(leg, shell, 0, -0.105, 0, 0.064, 0.069, 0.072);
    box(leg, joint, 0, -0.158, 0.01, 0.078, 0.04, 0.104);
    const arm = group(body, side * 0.102, 0.296);
    box(arm, joint, 0, -0.065, 0, 0.039, 0.151, 0.046);
    box(arm, shell, 0, -0.043, 0, 0.054, 0.095, 0.071);
    box(arm, stripe, 0, -0.107, 0, 0.055, 0.03, 0.071);
    limbs.push(sealRobot(arm), sealRobot(leg));
  }
  body.walk = (time, stride = 1) => {
    const swing = sin(time * 11) * stride * 0.66;
    limbs.forEach((limb, i) => {
      limb.rotation.x = i === 0 || i === 3 ? swing : -swing;
    });
  };
  return sealRobot(body);
}

// A separate articulated guide keeps the human on the landing page intact.
function guideBot() {
  const base = group(),
    torso = group(base, 0, 1.44),
    head = group(torso, 0, 1.91);
  const legs = [],
    arms = [],
    trim = 0xff7532;
  cylinder(torso, joint, 0, 0.59, 0, 0.397, 1.57, 0.35, 16);
  box(torso, shell, 0, 0.66, 0, 1.19, 1.03, 0.88, 0.29);
  box(torso, visor, 0, 0.76, 0.432, 0.63, 0.35, 0.107, 0.052);
  box(torso, signal, 0, 0.76, 0.491, 0.38, 0.089, 0.02, 0.009);
  box(torso, joint, 0, 0.68, -0.481, 0.78, 0.83, 0.25, 0.085);
  for (let i = 0; i < 3; i++) box(torso, signal, 0, 0.84 - i * 0.173, -0.61, 0.448, 0.077, 0.02);
  box(head, shell, 0, 0, 0, 2.08, 1.43, 1.47, 0.493);
  box(head, joint, 0, -0.026, 0.493, 1.985, 1.208, 0.73, 0.36);
  box(head, visor, 0, -0.026, 0.628, 1.849, 1.06, 0.52, 0.253);
  box(head, joint, 0, 0, -0.623, 1.68, 0.48, 0.265, 0.119);
  box(head, signal, 0, 0, -0.763, 1.15, 0.114, 0.027, 0.012);
  cylinder(head, joint, 0.62, 0.802, -0.13, 0.04, 0.475);
  ellipsoid(head, signal, 0.62, 1.078, -0.13, 0.103);
  for (const side of [-1, 1]) {
    box(head, signal, side * 0.407, 0.01, 0.89, 0.172, 0.461, 0.106, 0.052);
    box(head, trim, side * 0.608, -0.238, 0.864, 0.167, 0.053, 0.028);
    for (const [offset, radius, depth, col] of [
      [1.013, 0.392, 0.166, joint],
      [1.101, 0.311, 0.13, trim],
      [1.177, 0.193, 0.057, signal],
    ])
      cylinder(head, col, side * offset, -0.033, 0, radius, depth, radius, 18).rotation.z = Math.PI / 2;
    const hip = group(base, side * 0.302, 1.32);
    cylinder(hip, joint, 0, -0.51, 0, 0.154, 1.17);
    box(hip, shell, 0, -0.263, 0, 0.418, 0.446, 0.496, 0.129);
    box(hip, shell, 0, -0.877, 0, 0.497, 0.46, 0.559, 0.143);
    box(hip, joint, 0, -1.178, 0.082, 0.547, 0.28, 0.799, 0.11);
    box(hip, trim, 0, -1.125, 0.303, 0.565, 0.124, 0.372, 0.061);
    legs.push(sealRobot(hip));
    const shoulder = group(torso, side * 0.73, 0.968);
    const elbow = group(shoulder, 0, -0.55);
    cylinder(shoulder, joint, 0, -0.256, 0, 0.128, 0.728);
    box(shoulder, trim, 0, -0.079, 0, 0.386, 0.474, 0.532, 0.176);
    ellipsoid(elbow, joint, 0, 0, 0, 0.177);
    box(elbow, shell, 0, -0.289, 0, 0.387, 0.459, 0.467, 0.106);
    cylinder(elbow, joint, 0, -0.546, 0, 0.156, 0.185);
    for (const finger of [-1, 1])
      box(elbow, joint, finger * 0.128, -0.72, 0.048, 0.101, 0.228, 0.255, 0.041);
    arms.push([sealRobot(shoulder), sealRobot(elbow)]);
  }
  return { base, torso: sealRobot(torso), head: sealRobot(head), legs, arms };
}
function createActors(i, e, t, n, s) {
  let r = group(i);
  const actors = animatedSets(r);
  function resident(base, color, cap = false) {
    const person = streetBot(base, color, cap);
    for (const node of person.children) {
      if (node.isMesh) actors.take(node, "body" + color + "-" + cap);
      else
        for (const mesh of node.children)
          if (mesh.isMesh)
            actors.take(mesh, node.position.y > 0.25 ? "arm" + color : "leg");
    }
    return person;
  }
  let o = [],
    a = [],
    l = [],
    c = [],
    h = [],
    u = [],
    d = createZed(i);
  (d.scale.setScalar(0.75), d.position.set(0.32, 0.31, 5.6));
  for (let E = 0; E < 9; E++) {
    let w = resident(r, [Fo, ds, Eh, Gd, Yi][E % 5]);
    o.push(w);
  }
  let f = group(r);
  for (let E = 0; E < 4; E++) {
    let w = (E % 2 ? 1 : -1) * 4.08,
      y = (E < 2 ? -1 : 1) * 4.39,
      g = Math.sign(y);
    (box(f, 9924693, w, 0.241, y + g * 0.431, 1.71, 0.18, 0.265),
      box(f, 1852988, w, 0.385, y + g * 0.55, 0.11, 0.68, 0.08),
      box(f, Fo, w, 0.77, y + g * 0.55, 0.445, 0.2, 0.067, 0.035));
    let v = resident(r, E % 2 ? Fo : ds);
    (v.position.set(w, 0.334, y + g * 0.471), u.push(v));
  }
  combineStaticGeometry(f);
  for (let [E, w] of e.entries()) {
    let y = group(w);
    for (let g of [-1, 1]) {
      for (let v of [-1, 1]) {
        let F = group(w, 0, 0.337, 0.282 * g);
        (box(F, E ? Eh : ds, 0, 0, 0, 0.142, 0.531, 0.019),
          box(F, 8503752, 0, 0.09, 0.014 * g, 0.104, 0.212, 0.019),
          combineStaticGeometry(F),
          h.push([F, v]));
      }
      for (let v of [-1, 1])
        ellipsoid(
          y,
          v < 0 ? signal : shell,
          0.331 * v,
          0.397,
          0.237 * g,
          0.059,
          0.094,
          0.039,
        );
    }
    combineStaticGeometry(y);
  }
  let x = paintSurface(r, 4.83, 0.574, -2.18, 3.39, 1.86, (E, w, y) => {
    ((E.fillStyle = "#208454"), E.fillRect(0, 0, w, y));
    for (let g = 0; g < 12; g += 2)
      ((E.fillStyle = "#339c57"), E.fillRect((g * w) / 12, 0, w / 12, y));
    ((E.fillStyle = "#d39a55"),
      E.beginPath(),
      E.moveTo(320, 323),
      E.arc(320, 323, 295, -2.36, -0.78),
      E.fill(),
      (E.strokeStyle = "#ffead1"),
      (E.lineWidth = 4),
      E.stroke(),
      (E.fillStyle = "#4b9657"),
      E.beginPath(),
      E.moveTo(320, 293),
      E.lineTo(220, 193),
      E.lineTo(320, 93),
      E.lineTo(420, 193),
      E.closePath(),
      E.fill());
    for (let [g, v] of [
      [320, 310],
      [206, 194],
      [320, 75],
      [434, 194],
    ])
      ((E.fillStyle = "#fff"), E.fillRect(g - 8, v - 8, 16, 16));
    ((E.fillStyle = "#db9e58"),
      E.beginPath(),
      E.arc(320, 196, 19, 0, TAU),
      E.fill());
  });
  x.rotation.x = -Math.PI / 2;
  for (let E = 0; E < 5; E++) {
    let w = resident(r, E === 1 ? Yi : ds, !0);
    (w.scale.setScalar(0.78), a.push(w));
  }
  let M = ellipsoid(r, Yi, 0, 0, 0, 0.056);
  for (let E = 0; E < 7; E++) {
    let w = group(r);
    (ellipsoid(w, Yi, 0, 0, 0, 0.036, 0.037, 0.114),
      (w.wings = [-1, 1].map((y) => {
        let g = group(w);
        return (
          rod(g, Yi, [0, 0, 0], [y * 0.163, 0.039, 0.014], 0.034, 0.017),
          rod(
            g,
            Yi,
            [y * 0.163, 0.039, 0.014],
            [y * 0.322, -0.044, -0.068],
            0.027,
            0.002,
          ),
          combineStaticGeometry(g),
          g
        );
      })),
      l.push(w));
  }
  for (let E = 0; E < 14; E++) {
    let w = group(r),
      y = unlit(E % 4 ? 1074024 : 16750921, { transparent: !0, opacity: 0.72 });
    (ellipsoid(w, y, 0, 0, 0, 0.041, 0.022, 0.147),
      (cylinder(w, y, 0, 0, -0.117, 0.054, 0.107, 0.009, 3).rotation.x = 1.57),
      c.push(w));
  }
  let m = [];
  for (let E = 0; E < 2; E++) {
    let w = group(r);
    (m.push(w), box(w, E ? ds : Fo, 0, 0.152, 0, 0.486, 0.167, 0.14, 0.03));
    for (let g of [-0.184, 0.184])
      cylinder(w, Lr, g, 0.084, 0, 0.087, 0.067).rotation.x = 1.571;
    box(w, Lr, -0.016, 0.219, 0, 0.22, 0.05, 0.15);
    let y = streetBot(w, E ? Gd : ds, !0);
    if (((y.rotation.y = 1.571), (y.position.y = 0.101), E))
      (box(w, 14588227, -0.21, 0.312, 0, 0.23, 0.204, 0.241),
        box(w, Yi, -0.21, 0.411, 0, 0.055, 0.018, 0.254));
    else {
      (box(w, Eh, -0.049, 0.18, 0.23, 0.41, 0.217, 0.271, 0.034),
        box(w, Lr, -0.03, 0.493, 0.22, 0.477, 0.047, 0.34, 0.021),
        (cylinder(w, Lr, -0.079, 0.079, 0.37, 0.077, 0.067).rotation.x = 1.57));
      for (let g of [-0.21, 0.154])
        rod(w, Yi, [g, 0.24, 0.33], [g, 0.486, 0.33], 0.015);
    }
    combineStaticGeometry(w);
  }
  let p = paintSurface(
      i,
      0,
      0,
      0,
      0.5,
      0.5,
      (E, w, y) => {
        ((E.fillStyle = "#ff4a48"),
          (E.font = "bold 540px Arial"),
          (E.textAlign = "center"),
          E.fillText("\u2665", 320, 507));
      },
      640,
    ),
    S = -6,
    _ = 0,
    b = 0;
  for (const [idx, fish] of c.entries()) {
    fish.children.forEach((member, j) =>
      actors.take(member, "fish" + j + "-" + (idx % 4 === 0)),
    );
  }
  for (const bird of l) {
    for (const part of bird.children) {
      if (part.isMesh) actors.take(part, "bird");
      else if (part.children[0])
        actors.take(part.children[0], "wing" + bird.wings.indexOf(part));
    }
  }
  const moveActors = actors.build();
  function C(E) {
    S = E;
  }
  function P(E, w, y, g, v, F) {
    let { t: D, p: z, dt: B, camera: L } = E,
      G = z === 1;
    o.forEach((Y, Q) => {
      let H = D * 0.33 + Q * 3.67,
        q = sin(H) * 3.09 + (Q % 2 ? 4.47 : -4.47);
      (Y.position.set(
        Q === 0 ? -0.655 : q,
        0.322,
        Q === 0 ? sin(H) * 3.54 : Q % 3 ? -0.674 : 3.67,
      ),
        (Y.rotation.y =
          (Q === 0 ? 0 : Math.PI * 0.5) + (cos(H) < 0 ? Math.PI : 0)),
        Y.walk(D + Q));
    });
    let N =
      Math.abs(o[0].position.z) < 0.72 || Math.abs(s.walker.position.z) < 0.62;
    ((b += (D - _) * (N ? 0 : 1)),
      (_ = D),
      [...t, ...m].forEach((Y, Q) => {
        let H = Q % 2 ? -1 : 1;
        if (Q >= 4) {
          let q = (D * 0.101 + 0.3 + Q * 0.325) % 1;
          (Y.position.set(-H * 0.277, 0.267, H * (q * 7.25 - 3.625)),
            Y.scale.setScalar(clamp01(9 * sin(Math.PI * q))),
            (Y.rotation.y = (-H * Math.PI) / 2));
        } else {
          let q = (b * 0.049 + Q * 0.271) % 1;
          ((Y.position.x = H * (q * 15.98 - 7.99)),
            Y.scale.setScalar(clamp01(12 * sin(Math.PI * q))));
        }
      }),
      a.forEach((Y, Q) => {
        (Y.position.set(
          4.83 +
            [0, 0, -0.63, 0.63, 0.02][Q] +
            (Q > 1 ? 0.078 * sin(D * 3 + Q) : 0),
          0.581,
          [-2.14, -1.46, -2.33, -2.33, -2.9][Q],
        ),
          (Y.rotation.y = Q === 1 ? 3.141 : 0),
          Y.walk(D + Q, Q < 2 ? 1.6 : 0.61));
      }));
    let re = 0.5 - 0.5 * cos(D * 3.2);
    (M.position.set(4.83, 0.917 + 0.25 * sin(re * 3.14), -2.14 + re * 0.68),
      l.forEach((Y, Q) => {
        let H = D * 0.186 + Q * 0.35,
          q = Q === 0 ? 1 - smoothStep((cos(D * 0.36) + 0.21) * 2.4) : 0;
        (Y.position.set(
          cos(H) * 12.16 * (1 - q) - q * 5.68,
          (3.43 + sin(D * 0.81 + Q) * 0.394) * (1 - q) + q * 3.46,
          sin(H) * 6.87 * (1 - q) - q * 2.17,
        ),
          (Y.rotation.y = -H),
          Y.wings.forEach(
            (oe, ne) =>
              (oe.rotation.z =
                (ne ? 1 : -1) * (q ? -1.19 : sin(D * 7 + Q) * 0.53)),
          ));
      }),
      c.forEach((Y, Q) => {
        let H = D * 0.64 + Q * 0.71;
        (Y.position.set(
          -2.66 + cos(H) * 1.47,
          -0.303,
          6.89 + sin(H) * 0.58 + (Q % 3) * 0.198,
        ),
          (Y.rotation.y = -H + sin(D * 9 + Q) * 0.25));
      }),
      h.forEach(([Y, Q]) => (Y.position.x = Q * (0.071 + 0.141 * w))),
      u.forEach((Y, Q) => {
        let H = Q === y ? w : 0;
        ((Y.position.z = Math.sign(Y.position.z) * (4.861 - H * 0.358)),
          (Y.visible = H < 0.94),
          Y.walk(E.t, H),
          (Y.rotation.y = Q < 2 ? 0 : Math.PI));
      }));
    let se = s.walker,
      K = D - S < 1.72;
    if (G && g) {
      let Y = e[0],
        Q = smoothStep(F / 0.71);
      (se.position.lerp(Y.position, Q),
        (se.position.y += 0.209 * Q + 0.16 * sin(Math.PI * Q)),
        se.scale.setScalar(0.274 - 0.179 * Q),
        (se.rotation.y = Y.rotation.y),
        (se.position.x += Q * 0.284 * sin(Y.rotation.y)),
        (se.position.z += Q * 0.284 * cos(Y.rotation.y)),
        (se.position.y += Q * (0.55 - 0.348 - 0.209)));
    }
    if (((d.visible = G), (p.visible = K && G), G)) {
      let Y = se.position,
        Q = Y.x + 0.452 - d.position.x,
        H = Y.z + 0.17 - d.position.z,
        q = 1 - Math.exp(-B * 5.6);
      ((d.position.x += Q * q),
        (d.position.z += H * q),
        (d.position.y = g && F > 0.55 ? 0.56 : 0.325),
        d.scale.setScalar(g && F > 0.55 ? 0.39 : 0.78),
        Math.hypot(Q, H) > 0.115
          ? (d.rotation.y = Math.atan2(Q, H))
          : (d.rotation.y = v),
        d.pose(D, Math.hypot(Q, H) > 0.115, K),
        p.position.copy(d.position),
        (p.position.y += 1.04 + (D - S) * 0.29),
        p.quaternion.copy(L.quaternion),
        K && (se.rotation.y = 1.26));
    }
  }
  return { tick: P, pet: C, puppy: d, crowd: r, moveActors };
}
var fs = 1074263,
  Zx = 7317878,
  hn = 1387574,
  Dr = 16758589,
  Bo = 14371629,
  qs = 12085816,
  Ah = 14721640,
  Bn = 16772552,
  Gl = 16775403,
  Hl = 1794176;
function createInterior(i, { src: e, pier: t, projects: n }) {
  let s = new Scene(),
    r = group(s),
    o = group(r),
    a = [],
    l = [],
    c = [],
    h = [0x15567b, 0x146c73, 0xd1592b, 0x135299, 0x273956, 0x12677c][i],
    u = new DirectionalLight(0xe7f8ff, 2.63);
  u.position.set(-3, 8, 5);
  let d = new DirectionalLight(0x89ecff, 1.84);
  (d.position.set(4, 4, -4),
    s.add(u, d, new HemisphereLight(16775918, 14989454, 1.63)));
  let f = (w, y) => (a.push({ m: w, key: y }), w),
    x = (...w) => sign(o, ...w),
    M = [];
  function m(w, y, g, v, F, D, z = o) {
    let B = unlit(16777215),
      L = mesh(z, new PlaneGeometry(v, F), B, w, y, g);
    return (
      B.color.setHex(1586755),
      (L.show = (G) => {
        G !== L.index &&
          ((L.index = G),
          M[G] ||
            (M[G] = new TextureLoader().load(e[G], (N) => {
              ((N.colorSpace = SRGBColorSpace), (N.anisotropy = 4));
              let re = N.image.width / N.image.height;
              (N.repeat.set(Math.min(1, v / F / re), Math.min(1, (F / v) * re)),
                N.offset.set((1 - N.repeat.x) / 2, 1 - N.repeat.y));
            })),
          B.color.setHex(16777215),
          (B.map = M[G]),
          (B.needsUpdate = !0));
      }),
      L.show(D),
      L
    );
  }
  function p(w, y, g, v) {
    let F = group(o, w, y, g);
    (F.scale.setScalar(v),
      cylinder(F, 15376997, 0, 0.266, 0, 0.289, 0.51, 0.35),
      cylinder(F, Bn, 0, 0.49, 0, 0.377, 0.114),
      cylinder(F, 6308913, 0, 0.55, 0, 0.321, 0.034));
    for (let D = 0; D < 13; D++) {
      let z = D * 2.4,
        B = 0.46 + random() * 0.77,
        L = 0.2 + random() * 0.3;
      rod(F, fs, [0, 0.56, 0], [L * cos(z), 0.56 + B, L * sin(z)], 0.017);
      let G = ellipsoid(
        F,
        [Zx, fs, 9088070, 4231255][D % 4],
        L * cos(z),
        0.52 + B,
        L * sin(z),
        0.166,
        0.383,
        0.099,
      );
      ((G.rotation.order = "YXZ"),
        (G.rotation.y = -z),
        (G.rotation.z = -L * 1.66));
    }
    (combineStaticGeometry(F),
      contactShadow(o, w, 0.06, g, v * 1.29, v * 1.19));
  }
  function S(w, y, g) {
    (cylinder(o, Bn, w, y + 0.158, g, 0.126, 0.311, 0.153),
      cylinder(o, 6765867, w, y + 0.316, g, 0.129, 0.01),
      mesh(
        o,
        new TorusGeometry(0.092, 0.023, 6, 12),
        Bn,
        w + 0.142,
        y + 0.168,
        g,
      ));
  }
  function _(w, y, g, v) {
    box(o, qs, w, y, g, v, 0.102, 0.58, 0.025);
    for (let F = 0; F < 6; F++) {
      let D = 0.36 + 0.21 * random();
      box(
        o,
        [Bo, Hl, Bn, Dr, fs, Bn][F],
        w - v * 0.413 + F * 0.179,
        y + 0.05 + D * 0.5,
        g,
        0.148,
        D,
        0.327,
        0.014,
      );
    }
  }
  function b(w, y, g, v, F, D, z) {
    (box(o, hn, w, y, g, v + 0.155, F + 0.16, 0.162, 0.07),
      box(o, 3556691, w, y - F * 0.52, g - 0.14, 0.185, 0.67, 0.128, 0.04),
      box(o, 5269355, w, y - F * 0.5 - 0.316, g, 0.985, 0.086, 0.519, 0.025));
    let B = m(w, y, g + 0.088, v, F, D);
    return (z !== void 0 && f(B, z), B);
  }
  if (i !== 5) {
    (box(o, h, 0, -0.29, 0, 7.9, 0.49, 5.69, 0.125),
      box(o, joint, 0, -0.083, 0, 7.98, 0.09, 5.73, 0.042));
    for (let g = 0; g < 18; g++) {
      box(
        o,
        [0x7292af,0x6488a4,0x5b7e98,0x60819a][g % 4],
        0,
        0,
        (g - 8.5) * 0.311,
        7.89,
        0.1,
        0.303,
        0.012,
      );
      for (let v = 0; v < 4; v++)
        box(
          o,
          0x547895,
          random() * 7 - 3.5,
          0.051,
          (g - 8.5) * 0.311 + random() * 0.16 - 0.08,
          0.44,
          0.003,
          0.011,
        );
    }
    const railLight = unlit(0x77fffc);
    box(o,railLight,0,3.808,-2.58,7.74,.055,.084);
    box(o,railLight,0,-.125,2.86,7.79,.051,.042);
    box(o,railLight,3.933,1.943,-2.59,.049,3.79,.053);
    box(o,railLight,-3.716,1.99,1.381,.052,3.874,.07);
    (box(o, 0x7096ac, 0, 1.945, -2.69, 7.9, 3.95, 0.173, 0.06),
      box(o, 0x537088, -3.865, 1.946, -0.68, 0.164, 3.95, 4.09, 0.047),
      box(o, h, -3.85, 3.96, -0.64, 0.227, 0.18, 4.24, 0.04),
      box(o, h, 0, 3.96, -2.68, 7.94, 0.18, 0.24, 0.048),
      box(o, h, -3.84, 1.92, 1.37, 0.233, 4, 0.21, 0.04));
    for (let g = 0; g < 40; g++)
      box(
        o,
        g % 2 ? h : joint,
        (g - 19.5) * 0.195,
        0.578,
        -2.546,
        0.185,
        1.08,
        0.081,
      );
    box(o, railLight, 0, 1.12, -2.51, 7.83, 0.104, 0.15);
    let w = paintSurface(o, -3.766, 2.33, -0.731, 3.3, 2.49, (g, v, F) => {
      let D = g.createLinearGradient(0, 0, 0, F);
      (D.addColorStop(0, "#68cbea"),
        D.addColorStop(0.65, "#fff2ce"),
        D.addColorStop(0.66, "#70ddca"),
        D.addColorStop(1, "#2f98ac"),
        (g.fillStyle = D),
        g.fillRect(0, 0, v, F),
        (g.fillStyle = "#fffae7"),
        g.beginPath(),
        g.arc(436, 141, 49, 0, TAU),
        g.fill());
      for (let z = 0; z < 112; z++)
        g.fillRect(
          random() * 640,
          F * (0.678 + 0.31 * random()),
          random() * 32,
          2,
        );
    });
    w.rotation.y = Math.PI / 2;
    for (let g = 0; g <= 3; g++)
      box(o, joint, -3.724, 2.33, -2.355 + g * 1.084, 0.056, 2.5, 0.075);
    for (let g = 0; g <= 2; g++)
      box(o, joint, -3.724, 1.12 + g * 1.2, -0.734, 0.07, 0.08, 3.35);
    box(o, qs, -3.639, 1.056, -0.731, 0.347, 0.106, 3.45);
    for (let g = 0; g < 4; g++)
      box(o, joint, -3.63, 3.51 - g * 0.114, -0.731, 0.249, 0.072, 3.33, 0.013);
    for (let g of [-2.61, 2.71])
      (rod(o, hn, [g, 4.13, -2.34], [g, 3.68, -2.34], 0.022),
        cylinder(o, h, g, 3.64, -2.34, 0.34, 0.291, 0.08),
        cylinder(o, unlit(16772001), g, 3.477, -2.34, 0.285, 0.054));
    let y = paintSurface(o, 0.38, 0.061, 1.33, 4.87, 2.28, (g, v, F) => {
      ((g.fillStyle = ["#183b52", "#125565", "#ac4a2c", "#1a4464", "#24405a"][
        i
      ]),
        g.fillRect(0, 0, v, F),
        (g.lineWidth = 3),
        (g.strokeStyle = "#7cf5ff"),
        g.strokeRect(14, 14, v - 28, F - 28),
        g.strokeRect(20, 20, v - 40, F - 40));
      for (let D = 0; D < 12; D++)
        (g.beginPath(),
          g.moveTo(D * 48 + 36, 33),
          g.lineTo(D * 48 + 52, 44),
          g.lineTo(D * 48 + 68, 33),
          g.stroke());
    });
    ((y.rotation.x = -Math.PI / 2),
      p(-3.13, 0.064, 0.92, 0.977),
      p(3.17, 0.06, -1.84, 0.884),
      contactShadow(o, 0.1, 0.073, -0.21, 7.93, 3.51, 0.49));
  }
  function C(w, y, g) {
    box(o, 10311219, w, 0.684, y, g, 1.26, 1.016, 0.077);
    for (let v = 0; v < Math.round(g * 5); v++)
      box(
        o,
        v % 2 ? Ah : 13535051,
        w - g / 2 + 0.12 + 0.194 * v,
        0.692,
        y + 0.52,
        0.165,
        1.11,
        0.115,
        0.026,
      );
    (box(o, Bn, w, 1.32, y, g + 0.19, 0.14, 1.229, 0.044),
      box(o, qs, w, 0.193, y + 0.553, g + 0.018, 0.126, 0.085));
  }
  let P = t.walker.clone(!0);
  (r.add(P),
    P.rotation.set(0, 0.51, 0),
    (P.visible = !0),
    P.scale.setScalar(0.449),
    P.position.set(-2.07, 0.07, 1.737),
    contactShadow(o, -2.07, 0.079, 1.73, 1.674, 1.27, 0.53),
    c.push((w, y) => {
      ((P.rotation.y = 0.56 + 0.14 * sin(w * 1.45)),
        (P.position.y = 0.081 + 0.017 * sin(w * 3.6)));
    }));
  function E(w, y) {
    let g = cylinder(o, hn, w, 2.59, y, 0.431, 0.086, 0.431, 32);
    ((g.rotation.x = 1.571),
      (g = cylinder(o, Bn, w, 2.59, y + 0.05, 0.38, 0.044, 0.38, 32)),
      (g.rotation.x = 1.571));
    for (let v = 0; v < 12; v++)
      ellipsoid(
        o,
        hn,
        w + 0.328 * sin((TAU * v) / 12),
        2.59 + 0.328 * cos((TAU * v) / 12),
        y + 0.08,
        0.014,
      );
    (rod(o, hn, [w, 2.59, y + 0.09], [w + 0.192, 2.712, y + 0.09], 0.017),
      rod(o, hn, [w, 2.59, y + 0.09], [w - 0.23, 2.74, y + 0.09], 0.022));
  }
  if (i === 0) {
    (x(0, 3.48, -2.54, 3.83, 0.577, "OPERATIONS HQ"), C(0.33, -0.091, 4.81));
    let w = paintSurface(o, 0.38, 2.351, -0.09, 3.34, 1.68, () => {}, 864);
    (box(o, hn, 0.38, 2.35, -0.164, 3.516, 1.84, 0.125, 0.067),
      box(o, hn, 0.38, 1.479, -0.18, 0.545, 0.19, 0.176),
      f(w, 0),
      box(o, hn, 0.31, 1.428, 0.313, 1.36, 0.047, 0.442, 0.013));
    for (let g = 0; g < 3; g++)
      for (let v = 0; v < 12; v++)
        box(
          o,
          10863806,
          -0.279 + v * 0.106,
          1.455,
          0.181 + g * 0.12,
          0.08,
          0.013,
          0.079,
        );
    (E(-2.67, -2.43), S(2.44, 1.41, 0.19));
    for (let g = 0; g < 3; g++) {
      box(o, hn, 3.23, 0.47 + g * 0.66, 0.64, 0.91, 0.63, 1.02, 0.062);
      for (let v = 0; v < 5; v++)
        box(
          o,
          7243657,
          3.15,
          0.328 + g * 0.66 + 0.076 * v,
          1.154,
          0.56,
          0.028,
          0.015,
        );
      ellipsoid(o, unlit(12582790), 3.523, 0.47 + g * 0.66, 1.16, 0.037);
    }
    let y = "";
    c.push((g, v) => {
      let F = v.inbox ? "mail-" + v.choice + "-" + v.qty : v.index + "-" + v.step;
      y !== F &&
        ((y = F),
        w.repaint((D, z, B) => {
          ((D.fillStyle = "#0f303e"),
            D.fillRect(0, 0, z, B),
            (D.textAlign = "center"),
            (D.fillStyle = "#a4ffd4"),
            (D.font = "bold 33px Gab,Arial"),
            D.fillText(v.inbox ? "LIVEHOWYOUWANT" : "SUPREME CLUB TOURS", 432, 64),
            (D.fillStyle = "white"),
            (D.font = "bold 52px Gab,Arial"),
            D.fillText(v.inbox ? (v.choice ? "Tour question" : "Affiliate sign-up") : v.route, 432, 143));
          if (v.inbox) {
            D.fillStyle = "#ffedbf";
            D.font = "bold 40px Gab,Arial";
            const labels = v.choice
              ? ["Gmail", "No CRM changes"]
              : ["Gmail", "Subject matched", "Details extracted", "Contact updated"];
            D.fillText(labels[v.qty], 432, 335);
            const width = 650 / labels.length;
            for (let step = 0; step < labels.length; step++) {
              D.fillStyle = step <= v.qty ? "#79cbb0" : "#39586a";
              D.fillRect(107 + step * width, 210, width - 12, 36);
            }
            return;
          }
          for (let L = 0; L < 6; L++) {
            let G = 93 + 136 * L;
            ((D.fillStyle =
              L === v.index && v.step >= 2 ? "#ffbe5c" : "#39586a"),
              D.fillRect(G - 36, 210, 72, 62),
              D.fillRect(G - 2, 182, 5, 28),
              D.fillRect(G - 2, 272, 5, 26));
          }
          ((D.fillStyle = "#79cbb0"),
            D.fillRect(91, 178, 685, 5),
            D.fillRect(91, 298, 685, 5),
            (D.fillStyle = "#ffedbf"),
            (D.font = "bold 38px Gab,Arial"),
            D.fillText(
              [
                "Run a sample booking",
                "Booking received",
                "Route selected",
                "Contact updated",
                "Confirmation ready",
              ][v.step],
              432,
              382,
            ));
        }));
    });
  }
  if (i === 1) {
    (x(0, 3.497, -2.545, 4.058, 0.587, "COMMERCE STREET"), C(0.24, 0.32, 5.28));
    let w = b(0.04, 2.299, -1.97, 3.466, 1.56, 1, 3),
      y = [];
    for (let g = 0; g < 3; g++) {
      let v = group(r, 0.22 + 1.202 * (g - 1), 1.421, 0.426);
      cylinder(v, Bn, 0, 0.033, 0, 0.516, 0.09);
      let F = [];
      for (let D = 0; D < 3; D++) {
        let z = group(v);
        if ((F.push(z), f(z, g), D === 0)) {
          let B = [hn, 1598655, Bo][g];
          (cylinder(z, B, 0, 0.493, 0, 0.378, 0.742, 0.337, 22),
            cylinder(z, hn, 0, 0.835, 0, 0.356, 0.085),
            cylinder(z, hn, 0, 0.157, 0, 0.39, 0.092),
            sign(z, 0, 0.54, 0.36, 0.589, 0.195, "KITTED", "#102c37"),
            box(z, hn, 0.336, 0.398, 0.04, 0.133, 0.38, 0.35, 0.056));
        }
        (D === 1 &&
          (box(
            z,
            [15172761, 16757704, 14710939][g],
            0,
            0.534,
            0,
            0.857,
            0.848,
            0.343,
            0.076,
          ),
          sign(z, 0, 0.539, 0.185, 0.714, 0.409, "KEMP", "#ffdae3", "#481e31")),
          D === 2 &&
            (cylinder(z, 8014133, 0, 0.565, 0, 0.29, 0.9, 0.27),
            cylinder(z, 2305842, 0, 1.047, 0, 0.29, 0.14),
            cylinder(z, Bn, 0, 0.56, 0, 0.297, 0.556),
            sign(z, 0, 0.562, 0.303, 0.433, 0.294, "THH", "#075744")),
          combineStaticGeometry(z));
      }
      y.push(F);
    }
    (_(-2.638, 2.17, -2.236, 1.46),
      c.push((g, v) => {
        (w.show(n[[2, 6, 10][v.index]][0]),
          y.forEach((F, D) =>
            F.forEach((z, B) => {
              ((z.visible = B === v.index),
                (z.position.y = D < v.qty ? 0.104 + 0.054 * sin(g * 3 + D) : 0),
                (z.rotation.y = 0.24 * sin(g * 1.67 + D)));
            }),
          ));
      }));
  }
  if (i === 2) {
    x(0, 3.49, -2.49, 4.28, 0.586, "BATANGAS  \u2022  POST");
    for (let y = -3; y <= 3; y++)
      for (let g = 0; g < 3; g++)
        (box(
          o,
          7750449,
          y * 0.758,
          1.47 + g * 0.613,
          -2.304,
          0.741,
          0.594,
          0.481,
          0.033,
        ),
          box(
            o,
            (y + g) % 3 ? 11428928 : 13271892,
            y * 0.758,
            1.47 + g * 0.613,
            -2.045,
            0.681,
            0.537,
            0.061,
            0.015,
          ),
          box(o, Bn, y * 0.758, 1.54 + g * 0.613, -2.01, 0.364, 0.104, 0.022),
          box(o, Dr, y * 0.758, 1.414 + g * 0.613, -1.97, 0.153, 0.064, 0.077));
    C(0.183, 0.027, 5.52);
    let w = [];
    (["KITTED", "KEMP", "TRIUNE"].forEach((y, g) => {
      let v = group(r, (g - 1) * 1.658 + 0.21, 2.04, 0.171);
      box(v, [fs, 14052481, 6637706][g], 0, 0, 0, 1.45, 1.064, 0.084, 0.058);
      let F = group(v, 0, 0.479, 0.051),
        D = new Shape();
      (D.moveTo(-0.684, 0),
        D.lineTo(0.684, 0),
        D.lineTo(0, -0.569),
        D.closePath(),
        mesh(
          F,
          new ShapeGeometry(D),
          unlit(16771266, { side: DoubleSide }),
          0,
          0,
          0,
        ),
        sign(
          v,
          0,
          -0.257,
          0.056,
          1.21,
          0.29,
          y,
          ["#0e634f", "#b74667", "#62417e"][g],
        ),
        box(v, 16766622, 0.477, 0.319, 0.085, 0.23, 0.259, 0.018),
        ellipsoid(v, Bo, 0.477, 0.328, 0.107, 0.062, 0.076, 0.012),
        w.push([v, F]),
        f(v, g));
    }),
      c.push((y, g) =>
        w.forEach(([v, F], D) => {
          let z = g.open && g.index === D;
          ((v.position.y = 1.982 + (z ? 0.378 : 0) + 0.048 * sin(2 * y + D)),
            (v.rotation.y = 0.18),
            (F.rotation.x += ((z ? -2.68 : 0) - F.rotation.x) * 0.21));
        }),
      ));
    for (let y = 0; y < 3; y++) {
      let g = 2.49 + ((0.532 * y) % 1),
        v = 1.01 + y * 0.572;
      (box(o, Ah, g, 0.411, v, 0.944, 0.721, 0.681, 0.038),
        box(o, 16767126, g, 0.42, v, 0.188, 0.752, 0.693),
        box(o, Gl, g + 0.22, 0.49, v + 0.354, 0.218, 0.183, 0.024));
    }
  }
  if (i === 3) {
    (x(-0.052, 3.51, -2.53, 3.84, 0.604, "WEB STUDIO"), C(0.22, -0.444, 5.22));
    let w = b(0.04, 2.66, -0.56, 3.19, 1.666, 0, 3),
      y = group(r, 2.24, 2.116, -0.193);
    box(y, hn, 0, 0, 0, 0.726, 1.401, 0.098, 0.075);
    let g = m(0, 0, 0.052, 0.641, 1.217, 0, y);
    f(y, 3);
    for (let v = 0; v < 3; v++)
      (box(
        o,
        [Hl, fs, Dr][v],
        -1.95,
        1.502 + 0.149 * v,
        -0.43,
        0.565,
        0.126,
        0.7,
      ),
        box(o, Bn, -1.935, 1.5 + v * 0.149, -0.415, 0.534, 0.082, 0.7));
    (box(o, Gl, 0, 1.421, -0.053, 1.36, 0.066, 0.454, 0.026),
      S(1.216, 1.388, -0.123),
      _(-2.659, 2.35, -2.24, 1.54),
      E(2.45, -2.44),
      c.push((v, F) => {
        let D = n[[0, 4, 8][F.index]][0];
        (w.show(D),
          g.show(D),
          (y.rotation.y = 0.24 + 0.11 * sin(v * 1.67)),
          (g.material.map.offset.x =
            0.5 * (1 - g.material.map.repeat.x) * (1 + sin(v * 0.59))));
      }));
  }
  if (i === 4) {
    x(-0.21, 3.475, -2.55, 3.144, 0.563, "GAB\u2019S HOUSE");
    for (let g = 0; g < 2; g++) _(-2.191, 1.95 + g * 0.718, -2.175, 1.868);
    (box(o, qs, 0.21, 2.21, -2.402, 1.85, 2.02, 0.14, 0.038),
      m(0.21, 2.21, -2.32, 1.686, 1.85, 11),
      E(2.21, -2.411),
      box(o, 1467992, 0.149, 0.54, -1.076, 4.72, 0.969, 1.751, 0.24),
      box(o, 2258536, 0.149, 1.186, -1.685, 4.72, 1.365, 0.49, 0.21));
    for (let g of [-1, 1])
      (box(
        o,
        5351302,
        0.149 + g * 0.94,
        0.97,
        -0.879,
        1.81,
        0.38,
        1.306,
        0.127,
      ),
        box(o, fs, 0.149 + g * 2.11, 0.952, -1.047, 0.461, 1.08, 1.83, 0.17),
        (box(
          o,
          g < 0 ? Bn : Dr,
          0.21 + g * 1.368,
          1.503,
          -1.141,
          0.797,
          0.709,
          0.381,
          0.155,
        ).rotation.z = -0.22 * g));
    let w = createZed(r);
    (w.position.set(0.127, 0.08, 1.324),
      w.scale.setScalar(1.644),
      (w.rotation.y = 0.61),
      f(w, 0));
    let y = paintSurface(r, 0.33, 2.25, 1.339, 0.732, 0.732, (g, v, F) => {
      ((g.font = "520px Arial"),
        (g.fillStyle = "#f13938"),
        g.fillText("\u2665", 106, 490));
    });
    ((y.rotation.y = 0.46),
      c.push((g, v) => {
        (w.pose(g, !1, g < v.pet),
          (y.visible = g < v.pet),
          (y.position.y = 2.237 + 0.14 * sin(g * 5)));
      }),
      cylinder(o, qs, 2.433, 0.707, 0.995, 0.871, 0.125),
      cylinder(o, 7688247, 2.433, 0.408, 0.995, 0.178, 0.718),
      S(2.121, 0.784, 0.99));
  }
  if (i === 5) {
    (P.position.set(-1.51, 0.106, 0.49),
      P.scale.setScalar(0.53),
      cylinder(o, Bo, 0, -0.73, 0, 3.33, 1.02, 3.49, 40),
      cylinder(o, Bn, 0, -0.131, 0, 3.766, 0.378, 3.766, 44),
      cylinder(o, 10972226, 0, 0.048, 0, 3.532, 0.088, 3.532, 44));
    for (let y = 0; y < 30; y++) {
      let g = (y * TAU) / 30;
      if (y < 4 || y > 24) continue;
      let v = (F, D) => [3.47 * sin(F), D, 3.47 * cos(F)];
      rod(o, hn, v(g, 0.07), v(g, 1.31), 0.034);
      for (let F of [0.7, 1.31])
        rod(o, F > 0.8 ? Dr : hn, v(g, F), v(g + TAU / 30, F), 0.042);
    }
    let w = group(r, 1.05, 1.946, 0.487);
    for (let y of [-1, 0, 1])
      rod(
        o,
        qs,
        [1.05 + y * 0.733, 0.09, y ? 0.917 : -0.36],
        [1.05, 1.936, 0.487],
        0.072,
      );
    rod(w, Dr, [0, 0, -0.97], [0, 0, 0.91], 0.347, 0.222, 24);
    for (let y of [-0.871, 0.744])
      rod(w, hn, [0, 0, y], [0, 0, y + 0.132], 0.384, 0.384, 22);
    (ellipsoid(w, Hl, 0, 0, 0.884, 0.293, 0.293, 0.044),
      f(w, 0),
      c.push((y) => {
        ((w.rotation.y = -0.51 + 0.33 * sin(y * 0.59)), (w.rotation.x = -0.22));
      }),
      x(0, -0.646, 3.482, 3.026, 0.622, "BATANGAS BAY"));
  }
  return (
    combineStaticGeometry(o),
    {
      scene: s,
      root: r,
      buttons: a,
      run(w, y, g) {
        (c.forEach((v) => v(w, y)),
          (u.intensity = g === 3 ? 1.6 : 2.46),
          d.color.setHex(g === 3 ? 16763258 : 16768416));
      },
    }
  );
}
var bookingTypes = [
    "Miami yacht",
    "Miami sunset",
    "Vegas evening",
    "Vegas weekend",
    "Miami weekend",
    "Vegas group",
  ],
  postOffice = [
    [
      "KITTED",
      "Baseball + softball: the season setup",
      "kitted/season-setup",
      "kitted/december/1",
    ],
    ["Kemp Beauty", "Your four. Your Pink Power.", "kemp/bf-1", "kemp/bfcm/1"],
    ["TRIUNE", "A little closer this Christmas.", "triune", "triune/welcome/1"],
  ],
  stores = ["KITTED", "Kemp Beauty", "The Healthy Hand"],
  sites = ["Cordelia ARC", "Sell Ready AI", "STEER Hub"],
  storeIds = [2, 6, 10],
  siteIds = [0, 4, 8],
  bookingSteps = [
    ["Booking received", "A sample reservation enters Modern Events Calendar."],
    [
      "Zapier selects a path",
      "The event determines which of the six paths runs.",
    ],
    [
      "CRM updated",
      "The date is formatted and the contact is updated in GoHighLevel.",
    ],
    ["Confirmation preview", "A sample confirmation appears here."],
  ];
function roomController(i) {
  let { q: e, gl: t, reduce: n, projects: s } = i,
    r = e("#lodge"),
    o = new OrthographicCamera(-10, 10, 10, -10, 0.01, 100),
    a = new Raycaster(),
    l = [],
    c = -1,
    h = null,
    u = 0,
    d,
    f = 0,
    x = -1,
    M = () =>
      h
        ? {
            index: h.index,
            qty: h.qty,
            step: h.step,
            open: h.open,
            choice: h.choice,
            inbox: h.inbox,
            turn: u,
          }
        : null;
  function m(B, L) {
    ((c = B),
      (h = {
        index: 0,
        qty: 0,
        step: 0,
        open: !1,
        choice: 0,
        pet: -1,
        ...(L || {}),
      }),
      (h.route = bookingTypes[h.index]),
      (u = L?.turn || 0),
      t && (d = l[B] ?? (l[B] = createInterior(B, i))),
      (x = -1),
      y(),
      r.setAttribute("aria-label", r.querySelector("h2").textContent));
  }
  function p() {
    ((c = -1), (x = -1), (d = null), (h = null), r.replaceChildren());
  }
  let S = (B, L, G = "primary") =>
      '<button class="' + G + '" data-act="' + L + '">' + B + "</button>",
    _ = (B, L) => '<a href="' + L + '">' + B + "</a>",
    b = (B) => "<footer>" + B + "</footer>",
    C = (B, L = h.index, G = "tab") =>
      '<div class="row">' +
      B.map(
        (N, re) =>
          '<button data-act="' +
          G +
          re +
          '" aria-pressed="' +
          (re === L) +
          '">' +
          N +
          "</button>",
      ).join("") +
      "</div>",
    P = (B, L) => '<div class="lead">' + B + "</div><h2>" + L + "</h2>",
    E = (B, L, G) => b(_("Case study", projectURL(B)) + _(G, "/work/" + L)),
    w = (B, L) =>
      "<label>" +
      B +
      '<select id="choice">' +
      L.map(
        (G, N) =>
          '<option value="' +
          N +
          '" ' +
          (N === h.index ? "selected" : "") +
          ">" +
          G +
          "</option>",
      ).join("") +
      "</select></label>";
  function y(B = "") {
    let L = "",
      G = h.index,
      N = h.qty;
    if (
      (c === 0 &&
        ((L =
          P("Operations HQ \xB7 Supreme Club Tours", "Route a booking.") +
          w("Sample tour", bookingTypes)),
        (L += S(
          h.step === 4 ? "Run again" : h.step ? "Finish demo" : "Run booking",
          "run",
        )),
        (L +=
          '<div class="steps" aria-live="polite">' +
          bookingSteps
            .map(
              ([se], K) =>
                '<div class="' +
                (K < h.step ? "done" : "") +
                '">' +
                (K === 1 && h.step >= 2
                  ? "Zapier \xB7 " + bookingTypes[G]
                  : se) +
                "</div>",
            )
            .join("") +
          "</div>"),
        (L +=
          '<p class="reply" aria-live="polite">' +
          (h.step === 4
            ? "\u201CYou\u2019re booked for " +
              bookingTypes[G] +
              ". See you on Saturday!\u201D"
            : h.step
              ? bookingSteps[h.step - 1][1]
              : "Try a reservation for Alex. Watch the event determine the CRM update.") +
          "</p>"),
        (L +=
          '<p class="example">Simulation with sample tour names and a sample email. Nothing is sent.</p>' +
          E(9, "systems", "All operations work"))),
      c === 1 &&
        ((L =
          P(
            "Commerce Street",
            ["Build a three-pack.", "Pick your four.", "Try a cart."][G],
          ) + C(stores)),
        G === 0 &&
          (L +=
            "<p>Choose three Kommand Cuffs to unlock the free weight pack. Tap a cuff on the counter to change the quantity.</p>" +
            C(["One cuff", "Two cuffs", "Three cuffs"], N - 1, "quantity") +
            '<div class="reply" aria-live="polite">' +
            (N === 3
              ? "Three cuffs selected. Dual Weight Pack included."
              : N
                ? N +
                  " selected. Choose " +
                  (3 - N) +
                  " more to unlock the gift."
                : "Your pack is empty.") +
            "</div>"),
        G === 1 &&
          (L +=
            "<p>The Pink Power kit starts with four lash boxes. Fill each slot to complete the bundle.</p>" +
            S(N === 4 ? "Start over" : "Add a lash box", "add") +
            '<div class="reply" aria-live="polite">' +
            (N === 4
              ? "Kit ready \xB7 four boxes, tools and a case"
              : N + " of 4 lash boxes selected") +
            "</div>"),
        G === 2 &&
          (L +=
            "<p>The Thanksgiving email linked to prefilled carts. Try the 30% discount at the $120 order threshold.</p>" +
            C(["$90", "$120", "$150"], N - 1, "quantity") +
            '<div class="reply" aria-live="polite">' +
            [
              "Choose a sample cart.",
              "$90 \xB7 $30 below the minimum.",
              "$84 after the $36 discount.",
              "$105 after the $45 discount.",
            ][N] +
            "</div>"),
        (L +=
          '<p class="example">Store demo \xB7 no checkout</p>' +
          E(storeIds[G], "shopify", "All stores"))),
      c === 2 &&
        ((L =
          P("Post Office", "Open a letter.") +
          C(postOffice.map((se) => se[0]))),
        (L += "<p>" + postOffice[G][1] + "</p>"),
        G === 1 && !h.open &&
          (L += C(["Subscriber", "Unsubscribed"], h.choice, "list") +
            '<p class="example" role="status">' +
            (h.choice ? "Suppressed. This sample contact would be skipped." :
            "Eligible for this sample campaign. Preview only.") + "</p>"),
        h.open
          ? (L +=
              '<div class="print" tabindex="0" aria-label="Scroll through the email"></div><a class="primary" href="/work/email-marketing#' +
              postOffice[G][3] +
              '">Read full size</a>')
          : (L += S(G === 1 ? "Preview email" : "Open envelope", "read")),
        (L += b(
          _("All emails", "/work/email-marketing") + _("Design work", "/work"),
        ))),
      c === 3 &&
        ((L = P("Web Studio", "Explore the build.") + C(sites)),
        G === 0 &&
          (L +=
            "<p>Try a sample referral from the Cordelia ARC public site through to the staff portal.</p>" +
            S(
              ["Submit referral", "Assign to intake", "Reset demo"][h.step],
              "demo",
            ) +
            '<div class="reply" aria-live="polite">' +
            [
              "Intake queue empty",
              "Referral C-0104 received",
              "C-0104 assigned to the intake team",
            ][h.step] +
            "</div>"),
        G === 1 &&
          (L +=
            '<p>Try the podcast archive search with sample titles.</p><label>Search the archive<input id="pod" type="search" placeholder="Try valuation"></label><div id="found" aria-live="polite"></div>'),
        G === 2 &&
          (L +=
            "<p>Change the project status and watch the dashboard totals update.</p>" +
            S("Update research record", "demo") +
            '<div class="reply" aria-live="polite">' +
            (7 - h.step) +
            " ongoing projects \xB7 " +
            (1 + h.step) +
            " completed</div>"),
        (L +=
          '<p class="example">Interactive examples use sample records.</p>' +
          E(siteIds[G], "web", "All web work"))),
      c === 4 &&
        ((L =
          P("Gab\u2019s House", "Life in Batangas.") +
          C(["Home", "Background", "Work"])),
        (L +=
          "<p>" +
          [
            "I\u2019m Gab. I build websites, connect the tools behind them and keep daily operations running. That\u2019s Zed, my corgi. He likes to follow me around the waterfront.",
            "I studied computer science at Batangas State University. I worked on the front end of the university\u2019s STEER Hub, a portal for research and technology.",
            "At LiveHowYouWant, I managed CRM records and Bubble workflows for a festival travel community. These days my work also covers custom apps, Shopify and email.",
          ][G] +
          "</p>" +
          S("Pet Zed", "zed") +
          '<span class="reply" id="dogSays" role="status"></span>' +
          b(_("About Gab", "/about") + _("See the work", "/work")))),
      c === 5)
    ) {
      L =
        P("Lighthouse \xB7 Batangas Bay", "Let\u2019s talk.") +
        "<p>What would you like to build together?</p>" +
        C(["Website", "Operations", "Shopify", "Emails"]);
      let se = [
        "Website project",
        "Operations and automation",
        "Shopify project",
        "Email design",
      ][G];
      L +=
        '<p class="reply">gabb.alisasis@gmail.com</p><a class="primary" href="mailto:gabb.alisasis@gmail.com?subject=' +
        encodeURIComponent(se) +
        '">Write to Gab</a>' +
        b(_("Contact page", "/contact") + S("Turn telescope", "turn", "under"));
    }
    if (c === 0 && h.inbox) {
      const match = h.choice === 0;
      const result = match
        ? [
            "A sample sign-up arrives in Gmail.",
            "Zapier finds “Affiliate” in the subject.",
            "AI by Zapier extracts the affiliate details.",
            "LeadConnector creates or updates the matching contact.",
          ]
        : ["A sample question arrives in Gmail.", "The subject doesn’t contain “Affiliate”. No CRM record changes."];
      L = P("Operations HQ · LiveHowYouWant", "Route an email.") +
        C(["Affiliate sign-up", "Tour question"], h.choice, "mail") +
        '<p class="reply" aria-live="polite">' + result[N] + "</p>" +
        S(N === result.length - 1 ? "Try again" : ["Check subject", "Extract details", "Update CRM"][N], "route") +
        '<p class="example">Sample messages only. No live records change.</p>' +
        S("Try a tour booking", "inbox", "switch-demo") +
        E(3, "systems", "All operations work");
    } else if (c === 0) {
      L = L.replace("<footer>", (h.step === 4 ? S("Follow the shuttle", "tour-shuttle") : "") +
        S("Try inbox routing", "inbox", "switch-demo") + "<footer>");
    }
    if (c === 1 && G === 0 && N === 3)
      L = L.replace("<footer>", S("Track sample delivery", "tour-delivery") + "<footer>");
    if (c === 4 && G === 0)
      L = L.replace("<footer>", S("Play fetch", "tour-fetch", "switch-demo") + "<footer>");
    if (c === 5)
      L = L.replace("<footer>", S("Look over the bay", "tour-lookout", "switch-demo") + "<footer>");
    let re = r.scrollTop;
    if (
      ((r.innerHTML = L),
      (r.scrollTop = re),
      e("#choice") &&
        (e("#choice").onchange = (se) => {
          (g(+se.target.value), e("#choice").focus({ preventScroll: !0 }));
        }),
      e("#pod"))
    ) {
      let se = () => {
        let K = [
          "Business valuation",
          "Preparing for a buyer",
          "Owner readiness",
        ].filter((Y) =>
          Y.toLowerCase().includes(e("#pod").value.trim().toLowerCase()),
        );
        e("#found").textContent = K.join(" \xB7 ") || "No episodes match.";
      };
      ((e("#pod").oninput = se), se());
    }
    (e("#lodge .print") && showLetter(postOffice[G][2], e("#lodge .print")),
      B &&
        r
          .querySelector('[data-act="' + B + '"]')
          ?.focus({ preventScroll: !0 }));
  }
  function g(B) {
    ((h.index = B),
      (h.choice = 0),
      (h.route = bookingTypes[B]),
      (h.qty = h.step = 0),
      (x = -1),
      (h.open = !1),
      y("tab" + B));
  }
  function v(B) {
    if (h) {
      if (B.startsWith("tour-")) return i.tour(B.slice(5));
      if (B === "inbox") {
        h.inbox = !h.inbox;
        h.step = h.qty = h.choice = 0;
        x = -1;
        y();
        r.scrollTop = 0;
        return;
      }
      if (B.startsWith("list")) h.choice = +B.slice(4);
      if (B.startsWith("mail")) {
        h.choice = +B.slice(4);
        h.qty = 0;
      }
      if (B === "route") h.qty = (h.qty + 1) % (h.choice ? 2 : 4);
      if (B.startsWith("tab")) {
        g(+B.slice(3));
        return;
      }
      if (
        (B.startsWith("quantity") && (h.qty = +B.slice(-1) + 1),
        B === "run" &&
          (h.step === 0 || h.step === 4
            ? ((x = -2), (h.step = n() ? 4 : 1))
            : ((h.step = 4), (x = -1))),
        B === "read" && (h.open = !0),
        B === "zed")
      ) {
        ((h.pet = f + 2.1), (e("#dogSays").textContent = " Good boy, Zed!"));
        return;
      }
      if (
        (B === "add" && (h.qty = (h.qty + 1) % 5),
        B === "demo" && (h.step = (h.step + 1) % 3),
        B === "turn")
      ) {
        u = u < 0 ? 0.42 : -0.61;
        return;
      }
      y(B);
    }
  }
  r.onclick = (B) => {
    let L = B.target.closest("button");
    L && v(L.dataset.act);
  };
  function F(B) {
    B !== -1 &&
      (c === 0 && v(h.inbox ? "route" : "run"),
      c === 1 &&
        (B === 3
          ? g((h.index + 1) % 3)
          : v(h.index === 1 ? "add" : "quantity" + B)),
      c === 2 && ((h.index = B), v("read")),
      c === 3 && g((h.index + 1) % 3),
      c === 4 && v("zed"),
      c === 5 && v("turn"));
  }
  function D(B) {
    if (!d) return -1;
    a.setFromCamera(B, o);
    let L = 1e5,
      G = -1;
    for (let { m: N, key: re } of d.buttons)
      if (N.visible) {
        let se = a.intersectObject(N, !0);
        se.length && se[0].distance < L && ((L = se[0].distance), (G = re));
      }
    return G;
  }
  function z(B, L) {
    let { w: G, h: N, t: re, phone: se, dt: K } = B;
    if (((f = re), x === -2 && (x = f), x >= 0 && h.step < 4 && c === 0)) {
      let Ce = Math.min(4, 1 + Math.floor((f - x) / 0.73));
      Ce !== h.step &&
        ((h.step = Ce), y(document.activeElement?.dataset.act || ""));
    }
    if (!d) return;
    let Y = G / N,
      Q = c === 5,
      H = Q ? 0.23 : 0.418,
      q = se ? Math.max(11.15, Y * 22.7) : Math.max(16.79, Y * 10.71),
      oe = q / Y,
      ne = se ? 0 : 0.195 * q,
      xe = se ? -0.198 * oe : 0;
    ((o.left = -q / 2 + ne),
      (o.right = q / 2 + ne),
      (o.top = oe / 2 + xe),
      (o.bottom = -oe / 2 + xe),
      o.position.set(Math.sin(H) * 21, Q ? 8 : 12, Math.cos(H) * 21),
      o.lookAt(0, Q ? 0.78 : 1.58, 0),
      o.updateProjectionMatrix(),
      o.updateMatrixWorld(),
      (d.root.rotation.y +=
        (u + 0.024 * Math.sin(re * 0.61) - d.root.rotation.y) *
        (n() ? 1 : 1 - Math.exp(-K * 7))),
      d.run(re, h, L));
    let Pe = t.autoClear;
    (Q && ((t.autoClear = !1), t.clearDepth()),
      t.render(d.scene, o),
      (t.autoClear = Pe));
  }
  return {
    open: m,
    close: p,
    draw: z,
    state: M,
    playing: () => c === 0 && h && h.step > 0 && h.step < 4 && !h.inbox,
    click: F,
    hit: D,
    rotate: (B) => (u = Math.min(0.57, Math.max(-0.92, u + 3 * B))),
  };
}
function createDistrict(i) {
  let {
      q: e,
      scene: t,
      render: n,
      gl: s,
      projects: r,
      src: o,
      cvs: a,
      reduce: l,
      openProject: c,
      clamp: h,
    } = i,
    u = new OrthographicCamera(-10, 10, 8, -8, 0.1, 150),
    d = 4,
    f = () => ((d = (1664525 * d + 1013904223) >>> 0), d / 4294967296),
    x = Math.PI,
    M = x * 2,
    m = 0xe9f9ff,
    p = 0xc1dceb,
    S = 0xff642b,
    _ = 0x7c9db2,
    b = 0x25354d,
    C = 0x0b2032,
    P = 0x126087,
    E = 0x23c9ce,
    w = 0x1d5b83,
    y = 9229145,
    g = 16759330,
    v = new Group();
  t.add(v);
  let F = v,
    D = {},
    z = (I) =>
      D[I] ?? (D[I] = new MeshStandardMaterial({ color: I, roughness: 0.84 }));
  function B(I, Z, ie, we, Se, Je = 0, ze = 0, tt = 0) {
    let Ze = new Mesh(I, typeof Z == "number" ? z(Z) : Z);
    return (
      Ze.position.set(ie, we, Se),
      Ze.rotation.set(Je, ze, tt),
      (Ze.castShadow = Ze.receiveShadow = !0),
      F.add(Ze),
      Ze
    );
  }
  let L = new BoxGeometry(),
    G = new IcosahedronGeometry(1, 1);
  function N(I, Z, ie, we, Se, Je, ze, tt = 0, Ze = 0) {
    if (tt)
      return B(new RoundedBoxGeometry(we, Se, Je, 1, tt), ze, I, Z, ie, 0, Ze);
    let ft = B(L, ze, I, Z, ie, 0, Ze);
    return (ft.scale.set(we, Se, Je), ft);
  }
  function re(I, Z, ie, we, Se, Je = 1) {
    let ze = B(G, Se, I, Z, ie);
    return (ze.scale.set(we, we * Je, we), ze);
  }
  function se(I, Z, ie, we, Se, Je, ze = 18, tt = 1) {
    return B(new CylinderGeometry(we * tt, we, Se, ze), Je, I, Z, ie);
  }
  function K(I = 0, Z = 0, ie = 0) {
    let we = new Group();
    return (we.position.set(I, Z, ie), t.add(we), we);
  }
  let Y = new HemisphereLight(16775404, 12774143, 1.89),
    Q = new DirectionalLight(16773337, 2.15);
  (Q.position.set(-6, 13, 7),
    Object.assign(Q.shadow.camera, {
      left: -34,
      right: 34,
      top: 34,
      bottom: -34,
      near: 0.3,
      far: 100,
    }),
    Q.shadow.mapSize.setScalar(innerWidth < 820 ? 1024 : 2048),
    (Q.shadow.normalBias = 0.017),
    (Q.shadow.bias = -15e-5),
    (Q.shadow.radius = 3),
    (Q.castShadow = !0),
    t.add(Y, Q));
  let H = new DirectionalLight(16775930, 0.55);
  (H.position.set(6, 4, -5), t.add(H));
  function q(I, Z, ie, we, Se, Je, ze, tt = "#fff") {
    let Ze = document.createElement("canvas");
    ((Ze.width = 768), (Ze.height = Math.ceil((768 * Je) / Se)));
    let ft = Ze.getContext("2d");
    ((ft.fillStyle = ze),
      ft.fillRect(0, 0, Ze.width, Ze.height),
      (ft.fillStyle = tt),
      (ft.font =
        "bold " +
        Math.min(Ze.height * 0.84, 1100 / I.length) +
        "px Gab, Arial"),
      (ft.textBaseline = "middle"),
      (ft.textAlign = "center"),
      ft.fillText(I, 384, Ze.height * 0.55));
    let It = new CanvasTexture(Ze);
    It.colorSpace = SRGBColorSpace;
    let wn = B(
      new PlaneGeometry(Se, Je),
      new MeshBasicMaterial({ map: It }),
      Z,
      ie,
      we,
    );
    wn.castShadow = !1;
  }
  N(0, 0.145, 0, 16.62, 0.145, 7.86, 0x8aa5bf, 0.07);
  function oe(I, Z, ie = 1, we = 0, Se = 0.2) {
    let Je = ie * (0.75 + f() * 0.35);
    se(I, Se + Je * 0.36, Z, Je * 0.068, Je * 0.72, 8539441, 7);
    let ze = [2993523, 3710303, 6207558, 9095492, 2263397][Math.floor(f() * 5)];
    we
      ? (se(I, Se + Je * 0.93, Z, Je * 0.42, Je * 1.24, ze, 9, 0.02),
        se(I, Se + Je * 1.31, Z, Je * 0.31, Je * 0.85, ze, 9, 0.02))
      : (re(I, Se + Je * 0.87, Z, Je * 0.375, ze, 1.22),
        re(I + 0.15 * ie, Se + Je * 0.85, Z + 0.08, 0.245 * Je, ze));
  }
  let ne = [];
  function xe(I, Z) {
    (se(I, 0.64, Z, 0.019, 0.84, C, 7),
      N(I, 1.066, Z, 0.24, 0.039, 0.048, C),
      N(I + 0.1, 1.04, Z, 0.11, 0.05, 0.057, m));
  }
  (N(0, 0.235, 0, 16.74, 0.057, 1.07, b), N(0, 0.236, 0, 1.18, 0.06, 7.87, b));
  for (let I = -20; I <= 20; I++)
    Math.abs(I) < 2 ||
      (N(I * 0.39, 0.27, 0, 0.203, 0.012, 0.028, m),
      Math.abs(I) < 10 && N(0, 0.27, I * 0.39, 0.028, 0.012, 0.205, m));
  for (let I of [-1, 1])
    for (let Z = -3; Z <= 3; Z++)
      (N(0.795 * I, 0.27, Z * 0.135, 0.3, 0.014, 0.071, m),
        N(Z * 0.139, 0.27, 0.76 * I, 0.073, 0.014, 0.27, m));
  for (let I of [-4.47, 4.47])
    for (let Z of [-2.23, 2.23])
      (N(I, 0.24, Z, 7.51, 0.15, 3.16, m, 0.07),
        N(
          I,
          0.308,
          Z,
          7.24,
          0.09,
          2.96,
          I < 0 && Z > 0 ? 0x7095a1 : 0x9ab7c6,
          0.043,
        ),
        xe(I - 3.51, Math.sign(Z) * 0.63),
        xe(I + 3.35, Math.sign(Z) * 0.65));
  function Pe(I, Z, ie, we, Se, Je, ze) {
    let tt = 0.39 + Se * 0.425;
    (N(I, 0.38, Z, ie + 0.24, 0.16, we + 0.24, _, 0.06),
      N(I, 0.39 + (tt - 0.39) / 2, Z, ie, tt - 0.39, we, Je, 0.055));
    for (let Ze = 0; Ze <= Se; Ze++) {
      let ft = 0.39 + Ze * 0.425;
      if ((N(I, ft, Z, ie + 0.108, 0.073, we + 0.108, ze, 0.034), Ze < Se)) {
        for (let It = -2; It <= 2; It++)
          N(
            I + It * ie * 0.18,
            ft + 0.19,
            Z + we * 0.5 + 0.009,
            0.028,
            0.4,
            0.022,
            ze,
          );
        for (let It = -1; It <= 1; It++)
          N(
            I + ie * 0.5 + 0.006,
            ft + 0.19,
            Z + It * we * 0.25,
            0.025,
            0.4,
            0.034,
            ze,
          );
      }
    }
    (N(I, tt + 0.065, Z, ie * 0.86, 0.07, we * 0.88, _),
      N(I - 0.12, tt + 0.19, Z, ie * 0.57, 0.28, we * 0.55, m, 0.04));
    for (let Ze = 0; Ze < 2; Ze++)
      se(I - 0.3 + Ze * 0.35, tt + 0.34, Z, 0.127, 0.044, b);
    (se(I + 0.095, tt + 0.67, Z - 0.14, 0.029, 0.71, C),
      re(I + 0.095, tt + 1.03, Z - 0.14, 0.058, S));
  }
  (Pe(-6.17, -2.42, 1.8, 1.67, 7, 0x144774, m),
    Pe(-3.66, -2.31, 1.52, 1.78, 5, 0x77c0dc, w),
    N(-4.88, 0.65, -1.33, 3.57, 0.45, 0.57, C, 0.045),
    N(-4.88, 0.934, -1.33, 3.77, 0.133, 0.67, 0x63ede3, 0.042),
    q("C R M   O P S", -4.88, 0.675, -1.035, 2.18, 0.35, "#112d39", "#8affc5"));
  for (let I = 0; I < 4; I++) oe(-7.56, -3.08 + I * 0.64, 0.61, 1, 0.33);
  let Ce = 4.83,
    $e = -2.18;
  N(Ce, 0.42, $e, 4.55, 0.15, 2.75, 3837266, 0.065);
  for (let I = -4; I < 5; I++)
    N(Ce + I * 0.41, 0.51, $e, 0.41, 0.032, 1.91, I % 2 ? 7454537 : 5025373);
  for (let I of [-1, 1]) {
    (N(Ce, 0.536, $e + I * 0.865, 3.47, 0.018, 0.032, m),
      N(Ce + I * 1.72, 0.536, $e, 0.03, 0.018, 1.75, m),
      (N(Ce + I * 1.72, 0.47, $e, 0.05, 0.05, 0.67, m).position.y = 0.44));
    for (let Z of [-1, 1])
      N(Ce + I * 1.72, 0.411, $e + Z * 0.31, 0.04, 0.29, 0.037, m);
    for (let Z = 0; Z < 3; Z++)
      N(
        Ce + I * (1.91 + Z * 0.11),
        0.53 + Z * 0.13,
        $e,
        0.142,
        0.21,
        1.93,
        Z === 1 ? m : S,
      );
    for (let Z of [-1, 1]) {
      let ie = Ce + I * 2.1,
        we = $e + Z * 1.086;
      (se(ie, 1.07, we, 0.033, 1.25, C, 9),
        N(ie, 1.69, we, 0.45, 0.25, 0.076, C));
      for (let Se = -1; Se <= 1; Se++)
        for (let Je = 0; Je < 2; Je++)
          N(
            ie + Se * 0.13,
            1.643 + Je * 0.1,
            we + 0.047,
            0.098,
            0.083,
            0.03,
            m,
          );
    }
  }
  (N(Ce, 0.5, $e, 0.03, 0.026, 1.76, m),
    B(new TorusGeometry(0.33, 0.017, 6, 30), m, Ce, 0.508, $e, x * 0.5));
  for (let I = 0; I < 3; I++)
    N(
      Ce,
      0.53 + 0.132 * I,
      $e - 0.986 - I * 0.136,
      3.9,
      0.17,
      0.145,
      I === 1 ? m : S,
    );
  N(Ce, 1.21, $e - 1.18, 4.01, 0.084, 0.75, S, 0.03);
  for (let I of [-1, 1]) N(Ce + I * 1.8, 0.89, $e - 1.3, 0.052, 0.65, 0.054, m);
  (N(Ce, 0.637, $e + 1.1, 4.17, 0.3, 0.18, C),
    q("K I T T E D", Ce, 0.647, $e + 1.2, 2.8, 0.28, "#112635"));
  function ue(I, Z, ie, we, Se, Je, ze, tt) {
    N(I, 0.35 + Se / 2, Z, ie, Se, we, ze, 0.065);
    let Ze = Z + we * 0.5;
    (N(I, 0.365 + Se, Z, ie + 0.18, 0.14, we + 0.2, Je, 0.053),
      N(I, 0.48 + Se, Z, ie - 0.26, 0.15, we - 0.2, p, 0.043));
    for (let ft = -1; ft <= 1; ft++)
      (N(I + ft * ie * 0.292, 0.76, Ze, ie * 0.236, 0.78, 0.06, 2445418),
        N(I + ft * ie * 0.292, 0.74, Ze + 0.04, 0.028, 0.8, 0.049, m));
    for (let ft = 0; ft < 11; ft++) {
      let It = N(
        I + (ft - 5) * ie * 0.087,
        1.24,
        Ze + 0.135,
        ie * 0.09,
        0.125,
        0.43,
        ft % 2 === 0 ? Je : m,
        0.02,
      );
      It.rotation.x = 0.32;
    }
    for (let ft = -1; ft <= 1; ft++)
      N(
        I + ie * 0.5,
        0.85,
        Z + ft * we * 0.25,
        0.055,
        0.63,
        we * 0.173,
        2377054,
      );
    (N(I, Se + 0.71, Z, ie * 0.82, 0.55, 0.21, Je, 0.05),
      q(tt, I, Se + 0.717, Z + 0.112, ie * 0.74, 0.433, "#ffeac1", "#1d2732"));
  }
  (ue(-5.98, 1.97, 2.7, 1.72, 1.18, S, 0x416489, "POST"),
    ue(-3.14, 2.09, 1.37, 1.51, 1.9, E, 0x468498, "MAIL"),
    N(-6.75, 0.527, 3.38, 1.27, 0.33, 0.28, S, 0.06));
  for (let I = 0; I < 3; I++)
    N(-7.16 + I * 0.37, 0.56, 3.526, 0.2, 0.055, 0.02, C);
  ue(4.06, 2.16, 2.85, 2.02, 1.24, P, 0x7198b6, "STUDIO");
  let me = new TextureLoader().load(o[4]);
  ((me.colorSpace = SRGBColorSpace),
    (me.anisotropy = 4),
    N(4.05, 2.37, 2.37, 2.92, 1.82, 0.18, C, 0.064),
    B(
      new PlaneGeometry(2.74, 1.66),
      new MeshBasicMaterial({ map: me }),
      4.05,
      2.37,
      2.47,
    ));
  for (let I = 0; I < 2; I++) oe(6.21 + I * 0.78, 2.9, 0.73, 0, 0.35);
  for (let I of [-7.91, -2.09, 7.94])
    for (let Z of [-3.36, 3.38]) oe(I, Z, 0.72 + f() * 0.28, f() > 0.45, 0.35);
  for (let I = 0; I < 21; I++)
    oe(-7.96 + I * 0.8, -3.55, 0.37 + f() * 0.36, I % 2, 0.3);
  for (let I of [-3, -2, -1, 1]) oe(7.84, I, 0.54, 0, 0.31);

  for (const side of [-1, 1]) {
    for (const row of [-1, 1]) {
      const lawn = side * 1.55;
      N(lawn, 0.364, row * 2.21, 1.06, 0.042, 2.58, 0x398571, 0.018);
      for (const pz of [1.25, 1.56, 1.87, 2.18, 2.49, 2.8, 3.11])
        N(side * 1.02, 0.383, row * pz, 0.323, 0.026, 0.275, 0xd3dfed, 0.012);
      for (const pz of [1.38, 2.99]) {
        N(side * 1.69, 0.405, row * pz, 0.58, 0.094, 0.57, 0xe7f0f5, 0.041);
        N(side * 1.69, 0.453, row * pz, 0.49, 0.019, 0.48, 0x739853);
        oe(side * 1.69, row * pz, pz === 1.38 ? 0.78 : 0.99, 0, 0.46);
      }
      for (let j = 0; j < 3; j++)
        N(
          side * (1.64 + j * 0.081),
          0.537,
          row * 2.17,
          0.067,
          0.045,
          0.745,
          0x4c6f83,
          0.009,
        );
      N(side * 1.86, 0.638, row * 2.17, 0.046, 0.214, 0.745, 0x2f455b, 0.014);
      for (const end of [-1, 1])
        N(side * 1.74, 0.443, row * 2.17 + end * 0.265, 0.24, 0.143, 0.047, C);
      for (let j = 0; j < 3; j++)
        re(
          side * (1.94 - 0.07 * (j % 2)),
          0.482,
          row * (2.03 + j * 0.139),
          0.104,
          0x518c48,
          0.95,
        );
    }
  }
  for (const [tx, tz, th] of [
    [-7.66, 2.23, 0.97],
    [-7.68, 1.22, 0.65],
    [-4.2, 1.25, 0.49],
    [-2.38, -2.55, 1.13],
    [2.29, -2.46, 0.85],
    [2.25, 1.78, 0.77],
    [5.97, 1.45, 0.58],
    [6.26, 2.22, 0.7],
  ])
    oe(tx, tz, th, 0, 0.354);
  let U = K(6.97, 2.78, 1.59);
  (se(6.97, 1.54, 1.43, 0.124, 2.55, m, 14, 0.55),
    re(6.97, 2.78, 1.49, 0.132, S),
    (F = U));
  for (let I = 0; I < 3; I++) {
    let Z = (I * M) / 3,
      ie = se(
        -Math.sin(Z) * 0.55,
        Math.cos(Z) * 0.55,
        0,
        0.115,
        1.07,
        m,
        4,
        0.13,
      );
    ie.rotation.z = Z;
  }
  (re(0, 0, 0.022, 0.122, S), (F = v));
  let Le = 8.81,
    de = 4.39,
    Te = 1.42,
    ge = 2 * (Le - Te),
    Ge = 2 * (de - Te),
    De = x * Te * 0.5,
    R = 2 * ge + 2 * Ge + 4 * De;
  function T(I) {
    let Z = (I + R * 4) % R;
    for (let ie = 0; ie < 4; ie++) {
      let we = ie % 2 ? Ge : ge,
        Se = ie * x * 0.5,
        Je = [Le - Te, Le - Te, -Le + Te, -Le + Te][ie],
        ze = [-de + Te, de - Te, de - Te, -de + Te][ie];
      if (Z <= we)
        return [
          Je + Te * Math.sin(Se) - (we - Z) * Math.cos(Se),
          ze - Te * Math.cos(Se) - (we - Z) * Math.sin(Se),
          Se,
        ];
      if (((Z -= we), Z <= De)) {
        let tt = Se + Z / Te;
        return [Je + Te * Math.sin(tt), ze - Te * Math.cos(tt), tt];
      }
      Z -= De;
    }
  }
  for (let I = 0; I < 292; I++) {
    let [Z, ie, we] = T((R * I) / 292);
    N(Z, 0.247, ie, (R / 292) * 0.55, 0.066, 0.53, 0x1d4160, 0, -we);
    for (let Se of [-1, 1])
      N(
        Z - Math.sin(we) * 0.18 * Se,
        0.298,
        ie + Math.cos(we) * 0.18 * Se,
        (R / 292) * 1.08,
        0.055,
        0.052,
        0x5faeba,
        0,
        -we,
      );
  }
  let J = [];
  for (let I = 0; I < 4; I++) {
    let Z = K();
    (J.push(Z),
      (F = Z),
      N(0, 0.19, 0, 1.16, 0.34, 0.52, I === 0 ? S : m, 0.085),
      N(0, 0.45, 0, 1.13, 0.4, 0.532, C, 0.083),
      N(0, 0.68, 0, 1.16, 0.131, 0.55, I === 0 ? S : E, 0.06),
      N(0, 0.78, 0, 0.59, 0.085, 0.31, _, 0.027));
    for (let ie = -1; ie <= 1; ie++)
      N(ie * 0.35, 0.453, 0, 0.058, 0.394, 0.544, I === 0 ? S : m);
    for (let ie of [-1, 1])
      (N(0, 0.23, ie * 0.265, 1.06, 0.08, 0.015, S),
        I || re(0.575, 0.32, ie * 0.16, 0.058, m));
  }
  let le = [];
  for (let I = 0; I < 4; I++) {
    let Z = K();
    (le.push(Z), (F = Z));
    let ie = [g, P, S, m][I];
    (N(0, 0.15, 0, 0.61, 0.18, 0.31, ie, 0.05),
      N(0, 0.263, 0, 0.37, 0.145, 0.3, C, 0.04),
      N(0, 0.341, 0, 0.34, 0.04, 0.31, ie));
    for (let we of [-1, 1]) {
      let Se = se(we * 0.19, 0.076, 0, 0.068, 0.33, C, 9);
      Se.rotation.x = x * 0.5;
    }
  }
  F = v;
  let pe = [];
  for (let I = 0; I < 4; I++) {
    let Z = K();
    (pe.push(Z),
      (F = Z),
      N(0, 0, 0, 1.24, 0.24, 0.49, m, 0.11),
      N(0, -0.081, 0, 1.2, 0.12, 0.47, S, 0.05),
      se(0, 0.59, 0, 0.021, 1.1, C, 7));
    let ie = new Shape();
    (ie.moveTo(0.04, 0.18),
      ie.lineTo(0.04, 1.31),
      ie.lineTo(0.53, 0.18),
      ie.closePath(),
      B(
        new ExtrudeGeometry(ie, { depth: 0.026, bevelEnabled: !1 }),
        I % 2 ? g : m,
        0,
        0,
        0,
      ),
      B(
        new ExtrudeGeometry(ie, { depth: 0.026, bevelEnabled: !1 }),
        I % 2 ? m : S,
        -0.01,
        0,
        0,
      ).scale.set(-0.85, 0.78, 1));
  }
  F = v;
  for (let I = 0; I < 0; I++) {
    let Z = f() * 33 - 16.5,
      ie = f() * 26 - 13;
    if (Math.abs(Z) > 7.82 || Math.abs(ie) > 5.48) {
      let we = N(
        Z,
        -0.52,
        ie,
        0.07 + f() * 0.4,
        0.008,
        0.012 + f() * 0.04,
        15335423,
      );
      we.castShadow = !1;
    }
  }
  let he = new Mesh(
    new PlaneGeometry(70, 60),
    new ShadowMaterial({ opacity: 0.195, color: 1004631 }),
  );
  ((he.position.y = -0.51),
    (he.rotation.x = -x / 2),
    (he.receiveShadow = !0),
    t.add(he));
  const cityFinish = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.12,
    roughness: 0.4,
  });
  function We(I) {
    batchPieces(I, true, cityFinish);
  }
  (We(v), J.forEach(We), le.forEach(We), pe.forEach(We));
  let ve = e("#district"),
    Ne = e(".route"),
    rt = e("#reset"),
    fe = e("#lodge"),
    ke = e(".pins"),
    Ye = [
      "Operations HQ",
      "Commerce Street",
      "Post Office",
      "Web Studio",
      "Gab\u2019s House",
      "Lighthouse",
    ],
    ot = [
      [-5.03, 1.97, -2.2, 4.86, 3.36, 2.46],
      [4.8, 0.92, -2.12, 4.58, 1.48, 2.96],
      [-4.88, 1.31, 2.23, 4.99, 2.2, 2.14],
      [4.46, 1.73, 2.18, 4.39, 2.85, 2.16],
      [-10.2, 1.1, -0.35, 1.83, 2.01, 2.17],
      [9.28, 1.38, 5.25, 1.75, 4, 1.85],
    ],
    Oe = new Raycaster(),
    gt = new Plane(new Vector3(0, 1, 0), -0.3),
    at = new Vector3(),
    At = ot.map((I) => {
      let [Z, ie, we, Se, Je, ze] = I;
      return new Box3().setFromCenterAndSize(
        new Vector3(Z, ie, we),
        new Vector3(Se, Je, ze),
      );
    }),
    V = group(t),
    _e = [],
    ae = unlit(16770180, { transparent: !0, depthWrite: !1, opacity: 0 }),
    ce = new Mesh(new RingGeometry(0.18, 0.222, 36), ae);
  ((ce.rotation.x = -x / 2), t.add(ce));
  let Re = createActors(t, J, le, pe, i.pier),
    Be = createCoast(t, s, u, [Y, Q, H], i.pier.ocean, v, he, [
      Re.crowd,
      Re.puppy,
      V,
      ce,
      i.pier.walker,
      ...le,
    ]),
    Ke = roomController({ ...i, tour(mode) {
      He(-1);
      tours.start(mode);
    }}),
    Rt;
  if (!s) {
    try {
      Rt = lite;
    } catch {}
    if (Rt) {
      let I = () => {
        let Z = innerWidth / innerHeight < 0.91;
        ((a.style.backgroundImage =
          qe >= 0
            ? "url(" + Rt["r" + qe] + ")"
            : qe === -1 && Z && document.body.dataset.map === "yes"
              ? "url(/district/lite/bay.webp)"
              : ""),
          (a.style.backgroundSize =
            qe >= 0 ? (Z ? "155% auto" : "contain") : ""),
          (a.style.backgroundPosition = qe >= 0 && Z ? "left 11%" : "center"));
      };
      (addEventListener("resize", I), (window.updateFallback = I));
    }
  }
  let qt = [
    ["OPS HQ", -6.22, 3.73, -1.51, 1.81, "#133946"],
    ["SHOP", 4.83, 1.56, -3.04, 1.98, "#b93d23"],
    ["POST", -6.04, 2.01, 2.18, 2.09, "#b43827"],
    ["WEB", 4.08, 3.57, 2.4, 1.61, "#0c616d"],
    ["GAB", -10.2, 2.35, -0.06, 1.34, "#9c3b24"],
    ["CONTACT", 9.28, 1.06, 5.94, 1.96, "#103854"],
  ];
  for (let [I, Z, ie, we, Se, Je] of qt) {
    let ze = group(V, Z, ie, we);
    (box(ze, 16772549, 0, 0, 0, Se + 0.066, 0.522, 0.085, 0.044),
      sign(ze, 0, 0, 0.049, Se, 0.459, I, Je));
    for (let tt of [-1, 1])
      box(ze, 4083271, tt * Se * 0.29, -0.298, 0, 0.044, 0.36, 0.05);
    We(ze);
    _e.push(ze);
  }
  let qe = -1,
    zt = 0.313,
    Yt = zt,
    pi = 1,
    un = 1,
    dn = 0.585,
    Yn = 0.585,
    Mn = !0,
    $t = R * 0.617,
    Lt = 0,
    mi = -1,
    jn = !0,
    oi = -9,
    ps = -1,
    kn = null,
    Cn = !1,
    Si = 0,
    kt = -1,
    Gt = -1,
    A = 0,
    W = 0,
    te = 0,
    ee = 0,
    X = 0,
    ye = 0,
    Ee = 0,
    Ve = null,
    Qe = 1,
    it = 0,
    je = [
      ge * 0.5 - 4.08,
      ge * 0.5 + 4.08,
      ge + 2 * De + Ge + ge * 0.5 + 4.08,
      ge + 2 * De + Ge + ge * 0.5 - 4.08,
    ];
  let coast;
  let subject, viewCamera, focusHeight = 1;
  const tours=journeys({
    gl:s, scene:t, canvas:a, visit:He, reduced:l, sites:Ye,
    origin:()=>[viewX,viewZ],
    transition(){
      if (!s || l() || i.hasCover() || !lastScene || lastScene.busy) return;
      s.shadowMap.enabled = true;
      s.shadowMap.autoUpdate = false;
      n(viewCamera || u);
      s.shadowMap.enabled = false;
      i.holdFrame("tour");
    },
    focus(x,z,span,height){
      const flat = !s;
      Yt=.313+Math.round((zt-.313)/M)*M;
      dn=.585;
      const portrait=innerWidth/innerHeight<=10/11;
      const width=projection?.width || (portrait?44.5:65);
      const target=flat && tours.riding()?width:Math.max(span,innerWidth/innerHeight*span*.74);
      un=limitZoom(width/target);
      panX=flat ? (x*.951-(z+3)*.308) : x;
      panZ=flat ? (.308*x+.951*(z+3))*.595 : z+3;
      if(flat && tours.riding()){panX=0;panZ=0}
      focusHeight=height;
    },
    reset(){recenter();focusHeight=1}
  });
  let pt;
  function syncDaylight() {
    const light = s ? localLight() : 1;
    if (pt === light) return;
    pt = light;
    document.body.dataset.light = String(light);
    jn = Mn = true;
  }
  syncDaylight();
  setInterval(syncDaylight, 30000);

  const limitZoom = (value) => Math.min(8.5, Math.max(0.6, value));
  let panX = 0, panZ = 0;
  let viewX = 0, viewZ = 0;
  let projection;
  function Dt() {
    if (document.body.dataset.map === "yes")
      try {
        sessionStorage.setItem(
          "gab-quay",
          JSON.stringify({
            angle: Yt,
            tilt: dn,
            zoom: tours.active() ? 1 : un,
            site: qe,
            panX: tours.active() ? 0 : panX, panZ: tours.active() ? 0 : panZ,
            sub: Ke.state(),
          }),
        );
      } catch {}
  }
  function k() {
    try {
      let I = JSON.parse(sessionStorage.getItem("gab-quay"));
      if (!I) return;
      Number.isFinite(I.angle) &&
        ((zt = Yt = I.angle),
        (dn = Yn = I.tilt),
        (pi = un = Number.isFinite(I.zoom) ? limitZoom(I.zoom) : 1),
        (viewX = panX = Number.isFinite(I.panX) ? I.panX : 0),
        (viewZ = panZ = Number.isFinite(I.panZ) ? I.panZ : 0),
        I.site >= 0 && (He(I.site, I.sub), (Ee = 1), (X = 1)));
    } catch {}
  }
  (window.addEventListener("pagehide", Dt),
    document.addEventListener(
      "click",
      (I) => {
        I.target.closest("a[href]") && Dt();
      },
      !0,
    ));
  function j(I) {
    mi !== I &&
      ((mi = I),
      $.forEach((Z, ie) => Z.classList.toggle("hot", ie === I)),
      (a.style.cursor = I !== -1 ? "pointer" : ""));
  }
  let $ = Ye.map((I, Z) => {
      let ie = document.createElement("button");
      return (
        (ie.textContent = I),
        (ie.dataset.site = Z),
        (ie.onclick = () => He(Z)),
        (ie.onpointerenter = ie.onfocus = () => j(Z)),
        (ie.onpointerleave = ie.onblur = () => j(-1)),
        ke.append(ie),
        ie
      );
    }),
    Ie = -1,
    be = !1;
  function st() {
    return je.reduce(
      (I, Z, ie) => ((Z - $t + R) % R < (je[I] - $t + R) % R ? ie : I),
      0,
    );
  }
  let xt = 0;
  function Xe(I) {
    (clearTimeout(xt),
      (e("#note").hidden = !1),
      (e("#note").textContent = I),
      (xt = setTimeout(() => (e("#note").hidden = !0), 2700)));
  }
  function nt() {
    (Re.pet(ye), Xe("Zed loves that."));
  }
  e("#pet").onclick = nt;
  function He(I, Z) {
    if(tours.active() || tours.open()) tours.exit(true);
    if (
      I === -1 &&
      qe >= 0 &&
      !l() &&
      s &&
      document.body.classList.contains("interior") &&
      lastScene &&
      !i.hasCover()
    ) {
      Ke.draw(lastScene, pt);
      i.holdFrame("leave");
    }
    (qe >= 0 && Ke.close(),
      qe === -2 && I !== -2 && i.pier.stepOff(kt >= 0 ? kt : 3),
      (qe = I),
      (Ee = 0),
      j(-1),
      (jn = !0),
      ve.classList.toggle("riding", I !== -1),
      ve.classList.toggle("indoors", I >= 0),
      document.body.classList.remove("interior"),
      (e("#note").hidden = !0),
      (e("#trainline").hidden = I !== -2),
      (fe.hidden = I < 0),
      (rt.hidden = I === -1),
      (Ne.textContent = I === -2 ? "End ride" : "Ride the train"),
      Ne.setAttribute("aria-pressed", I === -2),
      I >= 0 &&
        (Ke.open(I, Z),
        (fe.scrollTop = 0),
        i.pier.visit(I),
        (!s || l()) && (Ee = 1)),
      I === -2 &&
        (e("#trainline")
          .querySelectorAll("button")
          .forEach((ie) => ie.removeAttribute("aria-pressed")),
        (it = 0),
        (Gt = -1),
        (be = !0),
        (Ie = kt >= 0 ? kt : st()),
        kt >= 0 && (A = Math.max(3.6, A)),
        i.pier.walk(Ie % 2 ? 4.08 : -4.08, Ie < 2 ? -3.71 : 3.71),
        Xe("Boarding at " + Ye[Ie])),
      I === -1 && i.pier.visit(-1),
      s || window.updateFallback?.(),
      I === -1 &&
        ve.contains(document.activeElement) &&
        document.activeElement.offsetParent === null &&
        $[0].focus({ preventScroll: !0 }));
  }
  ((e("#trainline").innerHTML =
    "<span>Island line</span>" +
    [0, 1, 3, 2]
      .map(
        (I) =>
          '<button data-stop="' +
          I +
          '">' +
          ["Operations", "Commerce", "Studio mail", "Web Studio"][I].replace(
            "Studio mail",
            "Post Office",
          ) +
          "</button>",
      )
      .join("")),
    (e("#trainline").onclick = (I) => {
      let Z = I.target.closest("button");
      if (Z) {
        if (
          ((Gt = +Z.dataset.stop),
          e("#trainline")
            .querySelectorAll("button")
            .forEach((ie) => ie.setAttribute("aria-pressed", String(ie === Z))),
          l())
        ) {
          He(Gt);
          return;
        }
        (Xe("Next stop \xB7 " + Ye[Gt]), A && kt === Gt && !be && (A = 0.64));
      }
    }),
    (Ne.onclick = () => He(qe === -2 ? -1 : -2)),
    (rt.onclick = () => He(-1)));
  // Project screen distances onto the ground plane, including the current orbit.
  // Flat browsers use the same calculation with an unrotated, top-down projection.
  function shiftMap(dx, dy, startX = panX, startZ = panZ, scale = un) {
    if (!projection) return;
    const { width, tilt, cos, sin } = projection;
    const right = dx * width / innerWidth;
    const down = dy * width / (innerWidth * tilt);
    const reach = Math.min(1, scale);
    const x = startX + right * cos + down * sin;
    const z = startZ + down * cos - right * sin;
    panX = Math.max(-29 * reach, Math.min(29 * reach, x));
    panZ = Math.max((s ? -22 : -15) * reach, Math.min((s ? 18 : 15) * reach, z));
  }
  function panBy(dx, dy) {
    if (tours.panoramic()) {
      tours.drag(-dx / innerWidth, -dy / innerHeight);
      return;
    }
    shiftMap(dx / un, dy / un);
  }
  function zoomTo(value, from, to = from) {
    if (tours.panoramic()) {
      tours.zoom(value / un);
      return;
    }
    const next = limitZoom(value);
    if (projection && from) {
      // The world point under the cursor (or the center of the fingers) stays there.
      const cx = innerWidth * (0.5 - projection.shift);
      const cy = innerHeight * (0.5 + projection.lift);
      const start = from.zoom ?? un;
      shiftMap(
        (from.x - cx) / start - (to.x - cx) / next,
        (from.y - cy) / start - (to.y - cy) / next,
        from.panX, from.panZ, next,
      );
    } else if (projection) shiftMap(0, 0, panX, panZ, next);
    un = next;
  }
  function recenter() {
    Yt = 0.313 + Math.round((zt - 0.313) / M) * M;
    dn = 0.585;
    panX = panZ = 0;
    zoomTo(1);
  }
  let yt = () =>
    document.body.dataset.map === "yes" &&
    !tours.open() &&
    e("#menu-toggle").getAttribute("aria-expanded") !== "true" &&
    !document.body.classList.contains("sailing") &&
    e("#chat").hidden;
  function St(I) {
    let Z = new Vector2(
      (I.clientX / innerWidth) * 2 - 1,
      1 - (I.clientY / innerHeight) * 2,
    );
    if (qe >= 0) return Ke.hit(Z);
    Oe.setFromCamera(Z, u);
    let ie = -1,
      we = 1e6,
      Se = (ze, tt) => {
        if (Oe.ray.intersectBox(ze, at)) {
          let Ze = at.distanceTo(Oe.ray.origin);
          Ze < we && ((ie = tt), (we = Ze));
        }
      };
    for (let ze = 0; ze < At.length; ze++)
      (Se(At[ze], ze), Se(new Box3().setFromObject(_e[ze]), ze));
    let Je = Re.puppy.position.clone();
    ((Je.y += 0.38),
      Se(
        new Box3().setFromCenterAndSize(Je, new Vector3(0.94, 1.02, 1.08)),
        6,
      ));
    for (let ze of J)
      Se(
        new Box3().setFromCenterAndSize(
          ze.position.clone().add(new Vector3(0, 0.4, 0)),
          new Vector3(1.15, 0.8, 0.78),
        ),
        7,
      );
    return (
      Se(
        new Box3().setFromCenterAndSize(
          new Vector3(10.15, 1, -0.24),
          new Vector3(1.5, 1.6, 1.7),
        ),
        8,
      ),
      ie
    );
  }
  const Et = new Map();
  let pinchStart = null;
  function pinch() {
    const [[x1, y1], [x2, y2]] = Et.values();
    return {
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2,
      distance: Math.hypot(x1 - x2, y1 - y2),
      angle: Math.atan2(y2 - y1, x2 - x1),
    };
  }
  function beginPinch() {
    pinchStart = { ...pinch(), zoom: un, panX, panZ, yaw: Yt };
    Cn = true;
  }
  function releasePointers() {
    Et.clear();
    pinchStart = null;
    kn = null;
    Cn = false;
  }
  window.addEventListener("blur", releasePointers);
  window.addEventListener("resize", releasePointers);
  a.addEventListener("pointerdown", (event) => {
    if (!yt() || (!s && qe !== -1) || event.button !== 0) return;
    kn = [event.clientX, event.clientY];
    Et.set(event.pointerId, kn);
    a.setPointerCapture(event.pointerId);
    Cn = Et.size > 1;
    if (Et.size === 2) beginPinch();
  });
  a.addEventListener("pointermove", (event) => {
    if (!yt()) return;
    if (coast && event.pointerType === "mouse") {
      const cursor = coast.pointer;
      cursor.x = 2 * event.clientX / innerWidth - 1;
      cursor.y = 1 - 2 * event.clientY / innerHeight;
      cursor.active = true;
    }
    if (!kn) {
      if (s && !tours.active() && event.pointerType === "mouse") j(St(event));
      return;
    }
    const old = Et.get(event.pointerId);
    if (!old) return;
    const { clientX: x, clientY: y } = event;
    Et.set(event.pointerId, [x, y]);
    if (Et.size > 1) {
      if (Et.size !== 2 || qe !== -1) return;
      const end = pinch();
      if (!pinchStart || pinchStart.distance < 4 || end.distance < 4) return beginPinch();
      const ratio = end.distance / pinchStart.distance;
      if (tours.panoramic()) {
        tours.zoom(ratio);
        beginPinch();
      } else {
        zoomTo(pinchStart.zoom * ratio, pinchStart, end);
        if (s) {
          // Small changes of hand angle during a pinch should not spin the island.
          const diff = end.angle - pinchStart.angle;
          const turn = Math.atan2(Math.sin(diff), Math.cos(diff));
          Yt = pinchStart.yaw + Math.sign(turn) * Math.max(0, Math.abs(turn) - 0.13);
        }
        if (un !== pinchStart.zoom * ratio) beginPinch();
      }
      return;
    }
    if (Math.hypot(x - kn[0], y - kn[1]) > 5) Cn = true;
    if (!Cn) return;
    if (tours.panoramic()) {
      tours.drag((x-old[0])/innerWidth,(y-old[1])/innerHeight);
    } else if (qe === -1 && (event.pointerType === "touch" || event.shiftKey || !s)) {
      panBy(old[0] - x, old[1] - y);
    } else if (qe >= 0) {
      Ke.rotate((x - old[0]) / innerWidth);
    } else {
      Yt -= (x - old[0]) * 4.7 / innerWidth;
      dn = Math.max(0.36, Math.min(1.16, dn + (y - old[1]) * 1.9 / innerHeight));
    }
  });
  function ht(I) {
    if (!Et.delete(I.pointerId)) return;
    pinchStart = null;
    if (Et.size) {
      // Continue the drag with the finger that remains, without triggering a tap.
      kn = Et.values().next().value;
      Cn = true;
      if (Et.size === 2) beginPinch();
      return;
    }
    if (!yt() || !kn || Cn || I.type !== "pointerup" || tours.active()) {
      kn = null;
      return;
    }
    kn = null;
    if (!s) {
      if(qe!==-1)return;
      const w=parseFloat(a.style.backgroundSize)||innerWidth;
      const right=(I.clientX-innerWidth/2)*75/w+viewX;
      const down=((I.clientY-innerHeight/2)*75/w+viewZ)/.595;
      const x=.951*right+.308*down,z=.951*down-.308*right-3;
      const spot=tours.location(x,z);
      if(spot)tours.start(spot);
      else {
        const index=ot.findIndex(([cx,cy,cz,w,h,d])=>Math.abs(x-cx)<w/2+1&&Math.abs(z-cz+1)<d/2+2);
        if(index>=0)He(index);
      }
      return;
    }
    let Z = St(I);
    if (qe >= 0) {
      Ke.click(Z);
      return;
    }
    if (Z === 6) nt();
    else if (Z === 7) He(qe === -2 ? -1 : -2);
    else if (Z === 8) tours.start("cafe");
    else if (Z >= 0) He(Z);
    else if(qe===-1 && Oe.ray.intersectPlane(gt,at) && tours.location(at.x,at.z))
      tours.start(tours.location(at.x,at.z));
    else if (
      qe === -1 &&
      Oe.ray.intersectPlane(gt, at) &&
      Math.abs(at.x) < 10.76 &&
      Math.abs(at.z) < 5.3
    ) {
      let ie = i.pier.walk(at.x, at.z);
      (ce.position.set(ie[0], 0.39, ie[1]), (oi = ye));
    }
  }
  a.addEventListener("pointerup", ht);
  a.addEventListener("pointercancel", ht);
  a.addEventListener("lostpointercapture", ht);
  a.addEventListener("pointerleave", () => {
    if (coast) coast.pointer.active = false;
    j(-1);
  });

  // Listen on the surface only. Native scroll containers above it own their input.
  let safariScale = 0;
  a.addEventListener("wheel", (event) => {
    if (!yt() || qe !== -1) return;
    event.preventDefault();
    if (safariScale || Et.size > 1) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    if (event.ctrlKey || event.metaKey) {
      // A trackpad pinch arrives as small Ctrl+wheel deltas in Chrome and Firefox.
      // Bound larger mouse-wheel steps to keep a single notch from jumping several levels.
      const amount = Math.sign(dy) * Math.min(0.22, Math.log1p(Math.abs(dy) / 12) / 10);
      zoomTo(un * Math.exp(-amount), { x: event.clientX, y: event.clientY });
    } else {
      const horizontal = event.shiftKey && !dx;
      const factor = Math.min(1, Math.min(innerWidth, innerHeight) * 0.21 / Math.max(1, Math.hypot(dx, dy)));
      panBy((horizontal ? dy : dx) * factor, (horizontal ? 0 : dy) * factor);
    }
  }, { passive: false });
  // Safari on macOS exposes trackpad pinch as GestureEvents. Touchscreen pinches
  // already have pointer contacts, so never apply both streams to one gesture.
  a.addEventListener("gesturestart", (event) => {
    if (!yt() || qe !== -1) return;
    event.preventDefault();
    if (!Et.size) safariScale = event.scale || 1;
  }, { passive: false });
  a.addEventListener("gesturechange", (event) => {
    if (!safariScale || !yt() || qe !== -1 || Et.size || !(event.scale > 0)) return;
    event.preventDefault();
    zoomTo(un * event.scale / safariScale, {
      x: event.clientX ?? innerWidth / 2,
      y: event.clientY ?? innerHeight / 2,
    });
    safariScale = event.scale;
  }, { passive: false });
  const endGesture = () => { safariScale = 0; };
  window.addEventListener("gestureend", endGesture, true);
  window.addEventListener("blur", endGesture);
  function jt(I) {
    let Z = qe === -2,
      ie = Z && be,
      we = Z && Gt >= 0 && !be,
      Se = ie ? Ie : we ? Gt : st();
    if (A > 0) {
      if (ie) {
        let ze = i.pier.walker.position;
        (Math.abs(ze.x - (Ie % 2 ? 4.08 : -4.08)) < 0.24 &&
          Math.abs(ze.z - (Ie < 2 ? -3.71 : 3.71)) < 0.22 &&
          (it += I),
          (A = 1.29),
          it >= 0.71 && ((be = !1), (A = 0.55)));
      }
      if (
        ((A = Math.max(0, A - I)), (W = Math.min(1, W + I * 4, A * 4)), Je())
      ) {
        let ze = Gt;
        ((Gt = -1), He(ze));
        return;
      }
      A || (($t = ($t + 0.002) % R), (kt = -1));
    } else {
      let ze = (je[Se] - $t + R) % R;
      Qe = Math.min(
        we || ie ? 6.4 : Z ? 3.36 : 1.72,
        Qe + I * 5.8,
        Math.sqrt(11 * ze) + 0.15,
      );
      let tt = I * Qe;
      tt >= ze && I > 0
        ? (($t = je[Se]), (Qe = 0), (A = we ? 1.25 : 1.65), (kt = Se))
        : ($t = ($t + tt) % R);
    }
    function Je() {
      return we && kt === Gt && A <= 0.44;
    }
    if (
      (J.forEach((ze, tt) => {
        let [Ze, ft, It] = T($t - tt * 1.24);
        (ze.position.set(Ze, 0.348, ft), (ze.rotation.y = -It));
      }),
      Z)
    ) {
      be || (it += I);
      let ze = be ? "Boarding \xB7 " + Ye[Ie] : kt < 0 ? "Island line" : Ye[kt];
      e("#trainline span").textContent !== ze &&
        (e("#trainline span").textContent = ze);
    }
  }
  function prepareCoast(low) {
    if(!s || coast)return;
    coast=createCoastline(t,{sign,person:streetBot,animatedSets,low});
    coast.root.visible=false;
  }
  let lastScene = null;
  function en(I) {
    lastScene = I;
    let {
      w: Z,
      h: ie,
      dt: we,
      t: Se,
      x: Je,
      y: ze,
      f: tt,
      phone: Ze,
      ride: ft = 1,
      wide: It = !1,
    } = I;
    ye = Se;
    if (s && (It || I.p>0) && !coast) prepareCoast(Ze);
    tours.tick(we);
    if (coast) coast.root.visible = It && I.sea > 0.35;
    let wn = Z / ie,
      Xl = l() && qe !== -2 ? 0 : Math.min(we, 0.105);
    const entering = Ee < 1 && qe >= 0 && !l() && !!s;
    (jt(Xl),
      (U.rotation.z = Se * 0.76),
      (Ee = qe >= 0 ? Math.min(1, Ee + (l() ? 1 : we * 1.24)) : 0));
    let Ys = Ee >= 1 && qe >= 0 && !entering;
    if (
      (document.body.classList.toggle("interior", Ys), Ys && (qe !== 5 || !s))
    ) {
      Ke.draw(I, pt);
      return;
    }
    pe.forEach((Tn, tn) => {
      let In = [-10.58, -6.54, 10.83, 12.3][tn],
        fn = [-6.44, 8.5, 7.8, -5.7][tn];
      ((Tn.visible = tt > 0.24 || tn === 1),
        Tn.position.set(
          In + bt(Se * 0.27 + tn) * 1.16,
          -0.258 + 0.033 * Math.sin(Se * 2 + tn),
          fn + 0.48 * Math.cos(Se * 0.31 + tn),
        ),
        Tn.rotation.set(
          0.077 * Math.sin(Se * 1.67 + tn),
          tn * 1.4 + 0.12 * Math.sin(Se),
          0,
        ));
    });
    const dampRate = kn && Cn ? 36 : 14;
    let ji = l() ? 1 : 1 - Math.exp(-we * dampRate);
    const cameraFollow = l() ? 1 : 1 - Math.exp(-we * 6.3);
    ((zt += (Yt - zt) * ji), (Yn += (dn - Yn) * ji), (pi += (un - pi) * ji));
    // The visible span is proportional to 1 / zoom. Match its easing so the
    // pinch or wheel target stays put throughout the move, including at 4x.
    const panFollow = ji * un / pi;
    viewX += (panX - viewX) * panFollow;
    viewZ += (panZ - viewZ) * panFollow;
    let gi = Ys && qe === 5,
      Zi = qe === -2,
      On = qe >= 0 && !gi ? ot[qe] : null;
    const zoomTarget = Zi ? 0.79 : On ? 1 : 0;
    X += (zoomTarget - X) * cameraFollow;
    if (Math.abs(zoomTarget - X) < 0.0002) X = zoomTarget;
    // Entering a building or riding the train uses its own camera framing.
    const freeView = Math.max(0, 1 - X / 0.79);
    const coastSpan = Ze ? 44.5 : Math.max(65, wn * (33.2 + 3.5 * Math.abs(Math.sin(zt))));
    let Rn = zt * tt + 0.326 * (1 - tt) + Je * 0.056,
      js = Math.cos(Rn),
      Zs = Math.sin(Rn),
      Ti =
        (0.294 + ze * 0.028) * (1 - tt) +
        (Yn + (Ze ? 0.226 : 0.052) - 0.144 * X) * tt,
      Sn =
        (Ze ? 31.7 : Math.max(37.4, wn * 21.44)) * (1 - tt) +
        (tt *
          ((1 - X) *
            coastSpan +
            X * Math.max(Ze ? 21.26 : 24.81, wn * (Ze ? 23.7 : 17.34))) *
          (1 - 0.52 * X)) /
          (1 + (pi - 1) * freeView),
      Ei = Sn / wn,
      ms = Zi
        ? be
          ? new Vector3(Ie % 2 ? 4.08 : -4.08, 0.33, Ie < 2 ? -3.89 : 3.89)
          : J[0].position
        : On
          ? new Vector3(On[0], 0, On[2])
          : new Vector3(),
      Ur = Ze || tours.active()
        ? 0
        : On
          ? Sn * 0.17
          : Zi
            ? -Sn * 0.045
            : -Sn * .013,
      Nr = ms.x + Ur * js + viewX * freeView,
      Go = ms.z - Ur * Zs + (viewZ - 3) * freeView;
    if (qe === -1 && tt === 1 && X < 0.01) {
      projection = {
        width: Sn * pi, shift: Ur / Sn, lift: Ze ? -0.068 : 0,
        tilt: Math.sin(Ti), cos: js, sin: Zs,
      };
      if (!s) {
        // The static fallback uses a contained image instead of a 3D camera.
        const aspect = 1.875;
        const width = Math.min(Z*(Ze?1.26:1.08), ie*aspect*1.08);
        const pixels = width * pi / 75;
        projection = {width: 75 * Z / width, shift: 0, lift: 0, tilt: 1, cos: 1, sin: 0};
        const size = `${width * pi}px ${width * pi / aspect}px`;
        const position = `calc(50% - ${viewX * pixels}px) calc(50% - ${viewZ * pixels}px)`;
        if (a.style.backgroundSize !== size) a.style.backgroundSize = a.style.maskSize = size;
        if (a.style.backgroundPosition !== position) a.style.backgroundPosition = a.style.maskPosition = position;
      }
    }
    !It || I.p < 1 || Ve === null || l() || (qe === -1 && X === 0)
      ? ((te = Nr), (ee = Go))
      : ((te += (Nr - te) * cameraFollow), (ee += (Go - ee) * cameraFollow));
    let Zn = new Vector3(te * tt, tours.active()?focusHeight:Ze ? 0.04 : 1.06, ee * tt);
    let shoulder = 1;
    if (It && I.sea < 1) {
      const boat = i.pier.boat,
        phase = I.sea;
      const launch = smoothStep((phase - 0.045) / 0.285);
      const arrival = smoothStep((phase - 0.198) / 0.802);
      const keep = 1 - arrival;
      const overShoulder = 1 - launch;
      const face = boat.rotation.y - (1.1 + 0.03 * Math.sin(Se * 2));
      const yaw = face * overShoulder + (0.99 - 0.38 * phase) * launch;
      Rn = Rn * arrival + yaw * keep;
      Ti =
        Ti * arrival +
        (0.27 * overShoulder + (0.238 + 0.11 * phase) * launch) * keep;
      js = Math.cos(Rn);
      Zs = Math.sin(Rn);
      const matchingSpan = (Ze ? 17.65 : 13.9) * 0.322 * wn;
      const movingSpan = Ze ? 6.02 : Math.max(9.12, wn * 5.4);
      Sn =
        Sn * arrival +
        (matchingSpan * overShoulder + movingSpan * launch) * keep;
      Ei = Sn / wn;
      const side = (0.5 - (Ze ? 0.538 : 0.577)) * Sn * overShoulder;
      const above = ((Ze ? 0.76 : 0.747) - 0.5) * Ei * overShoulder;
      const forward = 1.52 * launch * (1 - phase);
      const reach = above * Math.sin(Ti);
      Zn.x =
        Zn.x * arrival +
        keep *
          (boat.position.x +
            js * side -
            Zs * reach -
            Math.sin(boat.rotation.y) * forward);
      Zn.z =
        Zn.z * arrival +
        keep *
          (boat.position.z -
            Zs * side -
            js * reach -
            Math.cos(boat.rotation.y) * forward);
      Zn.y =
        Zn.y * arrival +
        keep *
          ((boat.position.y + 0.044) * overShoulder +
            above * Math.cos(Ti) +
            0.76 * launch);
      shoulder = launch;
    }
    (gi &&
      ((Sn = Ze ? 26.5 : Math.max(35, wn * 20)),
      (Ei = Sn / wn),
      Zn.set(3.92, Ze ? -1 : -3, 4.2),
      (Ti = 0.39),
      (Rn = 0.163),
      (js = Math.cos(Rn)),
      (Zs = Math.sin(Rn))),
      (Ve = tt));
    let Fr =
        Ei *
          ((Ze ? -0.068 : 0) + (Ze ? 0.095 * X * (Zi ? 0 : 1) : 0)) *
          tt *
          shoulder +
        Ei * (Ze ? 0.141 : wn < 1.25 ? 0.141 : 0.151) * (1 - tt),
      Ks = Sn * (Ze ? 0.11 : wn < 1.25 ? 0.016 : -0.012) * (1 - tt);
    // On tall screens the water at the bottom can cross the near plane.
    // Back up the orthographic camera without changing the apparent scale.
    const distance = Math.max(32, 2 + (Ei / 2 - Fr) / Math.tan(Ti));
    u.far = Math.max(150, distance + (Ei / 2 + Fr) / Math.tan(Ti) + 12);
    (u.position
      .set(distance * Zs * Math.cos(Ti), distance * Math.sin(Ti), distance * js * Math.cos(Ti))
      .add(Zn),
      u.lookAt(Zn),
      (u.left = -Sn / 2 + Ks),
      (u.right = Sn / 2 + Ks),
      (u.bottom = -Ei / 2 + Fr),
      (u.top = Ei / 2 + Fr),
      u.updateProjectionMatrix(),
      u.updateMatrixWorld(),
      (V.visible = It && I.sea > 0.815 && !gi && !tours.active()),
      _e.forEach((Tn, tn) => {
        ((Tn.rotation.y = Rn),
          (Tn.rotation.x = -Ti * 0.31),
          (Tn.userData.lift =
            (Tn.userData.lift || 0) +
            ((mi === tn ? 1 : 0) - (Tn.userData.lift || 0)) *
              (l() ? 1 : 1 - Math.exp(-we * 17))),
          Tn.scale.setScalar(
            (1 + 0.28 * Tn.userData.lift) *
              (Ze ? 1.36 : 1.04) *
              (l() ? 1 : smoothStep((I.sea - 0.815) / 0.145)),
          ),
          (Tn.position.y = qt[tn][2] + 0.21 * Tn.userData.lift));
      }),
      s && Re.tick(I, W, kt, Zi, Rn, it),
      (i.pier.walker.userData.touring = ["walk","fetch"].includes(tours.state.mode)),
      (i.pier.walker.userData.stride = tours.state.moving),
      (subject=coast?.root.visible && coast.update(Se, we, pt, tours.state, i.pier.walker, Re.puppy, l(), u)),
      (viewCamera=tours.view(subject,I,pt)),
      (I.perspective=!!viewCamera),
      s && Re.moveActors(),
      gi && ((i.pier.walker.visible = !1), (Re.puppy.visible = !1)),
      (i.pier.beacon.visible = !gi && It),
      (i.pier.port.visible = I.sea < 0.49 && It),
      (ae.opacity = 0.89 * clamp01(1 - (Se - oi) * 0.69)),
      ce.scale.setScalar(0.66 + clamp01(Se - oi) * 1.42),
      s &&
        (Be(I, pt, zt, jn),
        (jn = !1),
        (s.shadowMap.enabled = !0),
        (s.shadowMap.type = PCFSoftShadowMap),
        (s.shadowMap.autoUpdate = !1),
        (s.shadowMap.needsUpdate =
          Mn || Math.abs(Se - Lt) > (I.busy ? 0.28 : It && !Ze ? 0.112 : 0.17)),
        s.shadowMap.needsUpdate && ((Mn = !1), (Lt = Se)),
        n(viewCamera || u),
        entering && Ee >= 1 && i.holdFrame("room"),
        (s.shadowMap.enabled = !1),
        Ys && qe === 5 && Ke.draw(I, pt)));
  }
  function bt(I) {
    return Math.sin(I);
  }
  return {
    draw: en,
    prepareCoast,
    visit: He,
    state: () => qe,
    dynamic: () => qe === -2 || Ke.playing() || tours.dynamic() ||
      Math.abs(pi - un) + Math.abs(panX - viewX) + Math.abs(panZ - viewZ) > .0002,
    camera: u,
    recall: k,
    save: Dt,
    room: Ke,
    onTrack: () =>
      J.some(
        (I) =>
          I.position.z > 3.85 && I.position.x > -0.99 && I.position.x < 2.12,
      ),
    reset: () => {
      He(-1);
      recenter();
      zt = Yt = 0.313;
      viewX = viewZ = 0;
      pi = 1;
      Mn = true;
    },
    key: (I, shift) => {
      if (I === "Escape" && qe !== -1) He(-1);
      else if (qe === -1 && shift && s && I === "ArrowLeft") Yt -= 0.5;
      else if (qe === -1 && shift && s && I === "ArrowRight") Yt += 0.5;
      else if (qe === -1 && I === "ArrowLeft") panBy(-64, 0);
      else if (qe === -1 && I === "ArrowRight") panBy(64, 0);
      else if (qe === -1 && I === "ArrowUp") panBy(0, -64);
      else if (qe === -1 && I === "ArrowDown") panBy(0, 64);
      else if (qe === -1 && (I === "+" || I === "=")) zoomTo(un + 0.2);
      else if (qe === -1 && I === "-") zoomTo(un - 0.2);
      else if (qe === -1 && I === "0") recenter();
      else return !1;
      return !0;
    },
  };
}
function createPier(i) {
  let e = new Scene(),
    t = new OrthographicCamera(-10, 10, 5, -5, 0.02, 180),
    n = Math.PI,
    s = n * 2,
    r = {},
    o = new SphereGeometry(1, 16, 12);
  function a(k, j = 0, $ = 0, Ie = 0) {
    let be = new Group();
    return (k.add(be), be.position.set(j, $, Ie), be);
  }
  function l(k, j, $, Ie, be, st, xt = 0) {
    let Xe =
        typeof $ == "number"
          ? (r[$] ??
            (r[$] = new MeshStandardMaterial({ color: $, roughness: 0.72 })))
          : $,
      nt = new Mesh(j, Xe);
    return (k.add(nt), nt.position.set(Ie, be, st), (nt.rotation.z = xt), nt);
  }
  function c(k, j, $, Ie, be, st, xt, Xe, nt = 0.03, He = 0) {
    return l(
      k,
      nt
        ? new RoundedBoxGeometry(st, xt, Xe, nt < 0.13 ? 1 : 2, nt)
        : new BoxGeometry(st, xt, Xe),
      j,
      $,
      Ie,
      be,
      He,
    );
  }
  function h(k, j, $, Ie, be, st, xt, Xe, nt = 0) {
    let He = l(k, o, j, $, Ie, be, nt);
    return (He.scale.set(st, xt, Xe), He);
  }
  function u(k, j, $, Ie, be = !1) {
    return l(
      k,
      new TubeGeometry(
        new CatmullRomCurve3(
          $.map((st) => new Vector3(...st)),
          be,
        ),
        $.length * 4,
        Ie,
        7,
        be,
      ),
      j,
      0,
      0,
      0,
    );
  }
  const pierFinish = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
  });
  function d(k) {
    batchPieces(k, false, pierFinish);
  }
  let f = new DirectionalLight(16773854, 2.06);
  f.position.set(-4, 8, 5);
  let x = new DirectionalLight(16768669, 2.35);
  (x.position.set(4, 4, -4),
    e.add(f, x, new HemisphereLight(16775667, 13031135, 1.9)));
  let M = a(e),
    m = a(M),
    p = a(m, 0, 1.44, 0),
    S = a(p, 0, 1.31, 0),
    _ = a(S, 0, 0.79, 0),
    b = 15313792,
    C = 13927269,
    P = 2169888,
    E = 1185570,
    w = 2041651,
    y = 1317157,
    g = 3159622,
    v = 5882689,
    F = 16774108,
    D = 12041410;
  (c(S, P, 0, 1.16, -0.16, 2.3, 2.07, 1.99, 0.77),
    c(S, b, 0, 0.985, 0.038, 2.12, 1.925, 1.865, 0.735),
    c(p, b, 0, 1.245, 0.025, 0.59, 0.46, 0.56, 0.16));
  let z = [];
  for (let k of [-1, 1]) {
    (h(S, b, 1.044 * k, 0.697, 0.01, 0.237, 0.29, 0.216),
      h(S, C, 1.125 * k, 0.689, 0.183, 0.115, 0.157, 0.05),
      (h(S, 14060398, 0.635 * k, 0.55, 0.903, 0.105, 0.026, 0.017).rotation.y =
        k * 0.4));
    let j = a(_, 0.466 * k, 0, 0.926);
    ((j.rotation.y = k * 0.188), h(j, 16775401, 0, 0, 0, 0.16, 0.203, 0.061));
    let $ = a(j, 0, 0, 0.018);
    (z.push($),
      h($, 4400670, 0, 0, 0, 0.123, 0.173, 0.076),
      h($, 1512219, 0, 0.022, 0.052, 0.112, 0.145, 0.049),
      h($, 16777215, -0.043, 0.083, 0.096, 0.037, 0.042, 0.016),
      h($, 16773075, 0.046, -0.036, 0.095, 0.016, 0.015, 0.009),
      u(
        S,
        P,
        [
          [k * 0.269, 1.125, 0.984],
          [k * 0.488, 1.195, 0.967],
          [k * 0.682, 1.15, 0.875],
        ],
        0.047,
      ));
    let Ie = [];
    for (let be = 0; be < 36; be++) {
      let st = (s * be) / 36,
        xt = (nt) => Math.sign(nt) * Math.pow(Math.abs(nt), 0.72),
        Xe = xt(Math.cos(st));
      Ie.push([
        k * (0.494 + Xe * 0.411),
        0.805 + 0.321 * xt(Math.sin(st)),
        1.064 - 0.09 * Xe,
      ]);
    }
    (u(S, 4866107, Ie, 0.022, !0),
      u(
        S,
        5321779,
        [
          [k * 0.9, 0.883, 0.971],
          [k * 1.014, 0.902, 0.76],
          [k * 1.08, 0.896, 0.228],
          [k * 1.08, 0.77, 0.01],
        ],
        0.027,
      ),
      c(S, 12231564, k * 0.921, 0.886, 0.99, 0.062, 0.049, 0.041, 0.021));
  }
  (u(
    S,
    5060916,
    [
      [-0.087, 0.866, 1.144],
      [0, 0.905, 1.153],
      [0.087, 0.866, 1.144],
    ],
    0.025,
  ),
    h(S, 15047276, 0, 0.626, 0.984, 0.073, 0.064, 0.075));
  let B = a(S, 0, 0.407, 0.926);
  u(
    B,
    7025189,
    [
      [-0.17, 0.033, -0.017],
      [-0.095, -0.014, 0],
      [0, -0.033, 0.01],
      [0.107, -0.007, 0],
      [0.169, 0.046, -0.017],
    ],
    0.022,
  );
  let L = h(B, 7286825, 0, 0, 0.012, 0.126, 0.065, 0.016);
  L.visible = !1;
  let G = a(S);
  function N(k, j, $, Ie) {
    let be = new CatmullRomCurve3(j.map((nt) => new Vector3(...nt))),
      st = new BufferGeometry(),
      xt = [],
      Xe = [];
    for (let nt = 0; nt < 17; nt++) {
      let He = nt / 16,
        ct = be.getPoint(He),
        yt = be.getTangent(He),
        St = new Vector3(-yt.y, yt.x, 0).normalize(),
        Et = yt.clone().cross(St).normalize(),
        Qt =
          0.026 +
          Math.pow(Math.sin((He * 0.83 + 0.17) * n), 0.72) * (1.14 - 0.44 * He);
      for (let ht = 0; ht < 12; ht++) {
        let jt = (s * ht) / 12,
          en = ct
            .clone()
            .addScaledVector(St, Math.cos(jt) * $ * Qt)
            .addScaledVector(Et, Math.sin(jt) * Ie * Qt);
        xt.push(en.x, en.y, en.z);
        let bt = nt * 12 + ht,
          I = nt * 12 + ((ht + 1) % 12);
        nt && Xe.push(bt - 12, I - 12, bt, I - 12, I, bt);
      }
    }
    (st.setAttribute("position", new Float32BufferAttribute(xt, 3)),
      st.setIndex(Xe),
      st.computeVertexNormals(),
      l(G, st, k, 0, 0, 0));
  }
  let re = 2235938,
    se = 3024424,
    K = 2695718;
  (N(
    re,
    [
      [-0.15, 2.06, 0.21],
      [-0.78, 1.98, 0.32],
      [-1.17, 1.42, 0.21],
      [-1.08, 0.748, 0.35],
    ],
    0.344,
    0.436,
  ),
    N(
      K,
      [
        [0.02, 2.05, 0.22],
        [0.739, 2.01, 0.36],
        [1.1, 1.55, 0.45],
        [1.08, 0.839, 0.36],
      ],
      0.35,
      0.41,
    ),
    N(
      se,
      [
        [-0.24, 2.011, 0.523],
        [0.21, 2.096, 0.781],
        [0.797, 1.902, 0.778],
        [1.261, 1.294, 0.543],
      ],
      0.319,
      0.258,
    ),
    N(
      re,
      [
        [-0.212, 1.983, 0.651],
        [0.131, 1.802, 1],
        [0.62, 1.6, 1.016],
        [1.003, 1.177, 0.793],
      ],
      0.265,
      0.184,
    ),
    N(
      K,
      [
        [-0.246, 1.97, 0.766],
        [-0.107, 1.686, 1.105],
        [0.209, 1.432, 1.123],
        [0.347, 1.241, 1.04],
      ],
      0.177,
      0.104,
    ),
    N(
      re,
      [
        [-0.286, 2.024, 0.676],
        [-0.616, 1.942, 0.902],
        [-0.877, 1.6, 0.901],
        [-0.953, 1.038, 0.643],
      ],
      0.286,
      0.226,
    ),
    N(
      se,
      [
        [-0.314, 1.976, 0.866],
        [-0.635, 1.751, 1.047],
        [-0.657, 1.383, 1.05],
        [-0.493, 1.285, 1.023],
      ],
      0.146,
      0.108,
    ),
    N(
      K,
      [
        [-0.226, 1.937, 0.825],
        [-0.468, 1.711, 1.017],
        [-0.366, 1.465, 1.074],
        [-0.389, 1.337, 1.02],
      ],
      0.121,
      0.107,
    ),
    N(
      K,
      [
        [-0.171, 2.05, 0.366],
        [-0.469, 2.238, 0.453],
        [-0.931, 2.046, 0.483],
        [-1.289, 1.754, 0.401],
      ],
      0.154,
      0.227,
    ),
    N(
      re,
      [
        [-0.189, 2.121, 0.281],
        [0.194, 2.3, 0.494],
        [0.64, 2.19, 0.28],
        [0.818, 2.227, 0.104],
      ],
      0.125,
      0.132,
    ),
    N(
      re,
      [
        [-0.294, 2.157, 0.47],
        [-0.265, 2.32, 0.5],
        [-0.098, 2.474, 0.43],
        [0.015, 2.484, 0.387],
      ],
      0.083,
      0.096,
    ),
    c(p, w, 0, 0.596, 0.003, 1.241, 1.225, 0.813, 0.294),
    c(p, E, 0, 0.61, 0.252, 0.692, 1.16, 0.372, 0.133),
    c(p, y, 0, 0.077, 0.009, 1.245, 0.154, 0.823, 0.072));
  for (let k of [-1, 1])
    (c(p, w, k * 0.413, 0.579, 0.29, 0.443, 1.092, 0.38, 0.13, k * -0.045),
      u(
        p,
        D,
        [
          [k * 0.206, 0.068, 0.483],
          [k * 0.194, 0.61, 0.486],
          [k * 0.256, 1.1, 0.467],
          [k * 0.315, 1.233, 0.304],
        ],
        0.013,
      ),
      c(
        p,
        2962497,
        k * 0.4,
        1.147,
        0.241,
        0.315,
        0.272,
        0.419,
        0.07,
        -0.44 * k,
      ),
      c(p, y, k * 0.473, 0.308, 0.481, 0.23, 0.043, 0.036, 0.017, k * 0.92));
  (c(p, 15199466, 0.401, 0.885, 0.489, 0.15, 0.058, 0.015, 0.006),
    c(p, v, 0.522, 0.885, 0.487, 0.057, 0.057, 0.015, 0.006),
    c(p, D, -0.225, 0.942, 0.517, 0.045, 0.119, 0.043, 0.015),
    c(m, g, 0, 1.35, 0, 1.081, 0.426, 0.655, 0.15));
  let Y = [],
    Q = [];
  for (let k of [-1, 1]) {
    let j = a(p, k * 0.619, 0.994, 0),
      $ = a(j, 0, -0.542, 0.006);
    (Y.push([j, $]),
      c(j, w, 0, -0.207, 0, 0.46, 0.813, 0.587, 0.21),
      c($, w, 0, -0.201, 0.019, 0.422, 0.64, 0.516, 0.179),
      c($, y, 0, -0.434, 0.041, 0.411, 0.182, 0.467, 0.075),
      k === 1 &&
        (c($, 2433322, 0, -0.533, 0.029, 0.395, 0.096, 0.401, 0.039),
        c($, 1317156, 0.02, -0.532, 0.241, 0.24, 0.178, 0.079, 0.04)),
      c($, b, 0, -0.661, 0.043, 0.37, 0.385, 0.402, 0.148),
      h($, b, -k * 0.144, -0.603, 0.154, 0.088, 0.135, 0.095, -k * 0.25));
    let Ie = a(m, k * 0.274, 1.32, 0);
    (Q.push(Ie),
      (Ie.rotation.z = k * 0.079),
      (Ie.rotation.y = k * 0.17),
      c(Ie, g, 0, -0.49, 0, 0.541, 1.18, 0.634, 0.157),
      c(Ie, 2305078, 0, -0.905, 0, 0.559, 0.195, 0.634, 0.072));
    let be = a(Ie, 0, -1.316, 0.094);
    ((be.rotation.z = -k * 0.079),
      c(be, F, 0, 0.102, 0.044, 0.606, 0.201, 0.91, 0.091),
      c(be, 3571784, 0, 0.061, 0.048, 0.608, 0.086, 0.907, 0.041),
      c(be, v, 0, 0.239, 0.088, 0.596, 0.283, 0.885, 0.113),
      c(be, 3703626, 0, 0.316, -0.021, 0.573, 0.227, 0.557, 0.077),
      c(be, F, 0, 0.212, 0.423, 0.538, 0.152, 0.233, 0.075));
    for (let st = 0; st < 3; st++)
      c(
        be,
        16318439,
        0,
        0.385 - st * 0.014,
        0.124 + st * 0.089,
        0.316,
        0.033,
        0.034,
        0.013,
      );
    c(be, F, k * 0.294, 0.245, -0.04, 0.023, 0.111, 0.276, 0.01).rotation.x =
      -0.42;
  }
  let H = a(M, 0, -0.02, 0);
  H.rotation.y = -0.14;
  let q = 410,
    oe = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 15; k++) {
    let j = -1.61 + k * 0.74;
    c(
      H,
      [11627323, 12088642, 13073474, 13272138, 13601616][k % 5],
      1.63,
      -0.101,
      j,
      10.13,
      0.2,
      0.724,
      0.042,
    );
    for (let $ = 0; $ < 10; $++)
      c(
        H,
        $ % 2 ? 13866841 : 10904892,
        oe() * 8.6 - 2.56,
        0.001,
        j + oe() * 0.6 - 0.3,
        0.185 + oe() * 0.96,
        0.003,
        0.013 + oe() * 0.019,
        0,
      );
    for (let $ of [-3.15, -2.99, 2.23, 2.39])
      l(H, new CylinderGeometry(0.032, 0.031, 0.013, 8), 5522995, $, 0, j);
  }
  for (let k of [-3.3, 3.3, 6.36]) {
    (l(
      H,
      new CylinderGeometry(0.207, 0.237, 2.4, 11),
      8405799,
      k,
      -0.15,
      -1.664,
    ),
      l(
        H,
        new CylinderGeometry(0.2, 0.207, 0.076, 11),
        14325329,
        k,
        1.056,
        -1.664,
      ));
    for (let j = 0; j < 3; j++)
      l(
        H,
        new TorusGeometry(0.216, 0.044, 8, 18),
        16242324,
        k,
        0.723 + j * 0.077,
        -1.664,
      ).rotation.x = n / 2;
  }
  for (let k of [-3.3, 0, 3.3])
    u(
      H,
      16768153,
      [
        [k, 0.773, -1.679],
        [k + 1.65, 0.344, -1.687],
        [k + 3.31, 0.784, -1.663],
      ],
      0.043,
    );
  function ne(k, j, $, Ie, be) {
    let st = new ShaderMaterial({
        depthWrite: !1,
        transparent: !0,
        vertexShader:
          "varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec2 p;void main(){vec2 v=p-.5;gl_FragColor=vec4(.108,.056,.049," +
          be +
          "*smoothstep(0.,.22,.24-dot(v,v)));}",
      }),
      xt = l(M, new PlaneGeometry($, Ie), st, k, 0.006, j);
    xt.rotation.x = -n / 2;
  }
  (ne(0.24, 0, 3.27, 1.64, 0.28), ne(0.76, -0.25, 3.18, 1.13, 0.17));
  for (let k of [-1, 1]) ne(k * 0.39, 0.095, 1.13, 1.35, 0.5);
  [H, m, S, _, p, G, ...Q, ...Q.flatMap((k) => k.children), ...Y.flat()]
    .filter((k) => k.isGroup)
    .forEach(d);
  let xe = a(M),
    Pe = a(xe),
    Ce = a(xe),
    $e = 35173,
    ue = 20048,
    me = 16774358,
    U = 16736808,
    Le = 11427894;
  function de(k, j, $, Ie, be) {
    let st = [
        [-3.42, 0.048],
        [-2.62, 0.68],
        [-1.65, 1.12],
        [-0.4, 1.31],
        [1.91, 1.24],
        [2.65, 0.96],
      ],
      xt = new BufferGeometry(),
      Xe = [],
      nt = [];
    for (let [He, ct] of st) {
      let yt = Math.pow(Math.max(0, -He / 3.42), 4) * 0.49;
      Xe.push(
        -ct * Ie,
        j + yt,
        He,
        ct * Ie,
        j + yt,
        He,
        ct * be,
        $ + yt,
        He,
        -ct * be,
        $ + yt,
        He,
      );
    }
    for (let He = 0; He < 5; He++)
      for (let ct = 0; ct < 4; ct++) {
        let yt = He * 4 + ct,
          St = He * 4 + ((ct + 1) % 4);
        nt.push(yt, St, St + 4, yt, St + 4, yt + 4);
      }
    (nt.push(0, 2, 1, 0, 3, 2, 20, 21, 22, 20, 22, 23),
      xt.setAttribute("position", new Float32BufferAttribute(Xe, 3)),
      xt.setIndex(nt),
      xt.setAttribute(
        "uv",
        new Float32BufferAttribute(new Float32Array((Xe.length * 2) / 3), 2),
      ),
      xt.computeVertexNormals(),
      l(Pe, xt.toNonIndexed(), k, 0, 0, 0));
  }
  (de(ue, -1.26, -0.866, 0.58, 0.79),
    de($e, -0.866, -0.25, 0.79, 0.966),
    de(me, -0.25, -0.084, 0.97, 1.012),
    de(U, -0.084, 0.074, 1.012, 1.038),
    de(15047511, 0.073, 0.102, 0.942, 0.944));
  for (let k = 0; k < 11; k++) {
    let j = -2.16 + k * 0.425;
    c(Pe, Le, 0, 0.104, j, j < -1.5 ? 1.38 : 2, 0.009, 0.024, 0.002);
  }
  for (let k of [-1, 1]) {
    (u(
      Pe,
      me,
      [
        [k * 0.04, 0.67, -3.41],
        [k * 0.68, 0.395, -2.61],
        [k * 1.15, 0.24, -1.65],
        [k * 1.32, 0.238, -0.42],
        [k * 1.26, 0.258, 1.87],
        [k * 0.99, 0.31, 2.61],
      ],
      0.105,
    ),
      u(
        Pe,
        15646314,
        [
          [k * 2.06, -0.77, -2.72],
          [k * 2.2, -1.075, -2.28],
          [k * 2.24, -1.17, -1.42],
          [k * 2.24, -1.17, 1.85],
          [k * 2.2, -0.91, 2.38],
        ],
        0.112,
      ));
    for (let j of [-1.51, 1.44])
      (u(
        Pe,
        me,
        [
          [k * 0.81, 0.155, j],
          [k * 1.57, 0.24, j],
          [k * 2.14, -0.064, j],
          [k * 2.24, -1.11, j],
        ],
        0.093,
      ),
        c(Pe, $e, k * 2.24, -1.105, j, 0.305, 0.25, 0.38, 0.062));
  }
  (c(Pe, me, 0, 0.16, 2.64, 1.94, 0.24, 0.14, 0.055),
    c(Pe, ue, 0, -0.39, 2.73, 0.65, 1.08, 0.495, 0.111),
    c(Pe, 2177085, 0, 0.17, 2.84, 0.716, 0.596, 0.663, 0.122),
    c(Pe, 16755266, 0, 0.166, 3.176, 0.46, 0.065, 0.03, 0.012));
  let Te = l(Pe, new TorusGeometry(0.32, 0.112, 8, 32), U, 0.737, 0.127, 1.74);
  Te.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 4; k++) {
    let j = k * 1.571;
    c(
      Pe,
      me,
      0.737 + 0.32 * Math.cos(j),
      0.138,
      1.74 + 0.32 * Math.sin(j),
      0.21,
      0.223,
      0.119,
      0.04,
    ).rotation.y = -j;
  }
  (c(Pe, 4735794, 1.02, 1.21, 1.925, 0.065, 2.211, 0.065, 0.03),
    h(Pe, 16760643, 1.02, 2.315, 1.925, 0.082, 0.082, 0.082));
  let ge = a(xe, 1.02, 2.19, 1.927),
    Ge = new BufferGeometry();
  (Ge.setAttribute(
    "position",
    new Float32BufferAttribute([0, 0, 0, 0.23, -0.23, 1, 0, -0.51, 0], 3),
  ),
    Ge.computeVertexNormals(),
    l(ge, Ge, new MeshBasicMaterial({ color: U, side: DoubleSide }), 0, 0, 0));
  let De = new MeshBasicMaterial({
      color: 16056308,
      transparent: !0,
      opacity: 0.94,
      depthWrite: !1,
    }),
    R = new MeshBasicMaterial({
      color: 9566425,
      transparent: !0,
      opacity: 0.72,
      depthWrite: !1,
    }),
    T = [];
  for (let k = 0; k < 56; k++) {
    let j = l(Ce, new SphereGeometry(1, 6, 4), k % 4 === 0 ? R : De, 0, 0, 0);
    T.push(j);
  }
  for (let k of [-1, 1])
    for (let j = 0; j < 3; j++)
      u(
        Ce,
        j === 0 ? De : R,
        [
          [k * (0.6 + j * 0.14), -1.198, -1.76],
          [k * (1.27 + 0.13 * j), -1.2, 0.62],
          [k * (1.81 + 0.33 * j), -1.2, 2.68],
          [k * (2.95 + 0.55 * j), -1.206, 6.22 - j * 0.6],
          [k * (4.38 + 0.65 * j), -1.19, 10.56 - j],
        ],
        0.068 + j * 0.016,
      );
  let J = l(
    xe,
    new CircleGeometry(1, 32),
    new MeshBasicMaterial({
      color: 280408,
      transparent: !0,
      opacity: 0.29,
      depthWrite: !1,
    }),
    0,
    -1.267,
    0.24,
  );
  ((J.rotation.x = -n / 2), J.scale.set(1.91, 3.275, 1), d(Pe));
  let le = a(new Group()),
    pe = [10442282, 13073476, 14391904];
  for (let k = 0; k < 10; k++)
    c(le, pe[k % 3], -0.13, 0.2, 5.12 + 0.145 * k, 1.22, 0.101, 0.138, 0.012);
  for (let k = 0; k < 3; k++)
    for (let j of [-1, 1]) {
      let $ = 5.12 + k * 0.634;
      (c(le, Le, -0.13 + j * 0.564, -0.019, $, 0.114, 1.044, 0.118, 0.023),
        c(le, me, -0.13 + j * 0.564, 0.448, $, 0.125, 0.067, 0.125, 0.02));
    }
  d(le);
  let he = Pe.clone(),
    We = ge.clone(),
    ve = a(le, -0.13, 0.037, 7.358);
  (ve.scale.setScalar(0.322), ve.add(he, We), (ve.visible = !1));
  let Ne = a(M);
  for (let k of [...M.children]) k !== xe && k !== m && k !== Ne && Ne.add(k);
  let rt = (k) => ((k = Math.min(1, Math.max(0, k))), k * k * (3 - 2 * k)),
    fe = (k, j, $) => k + (j - k) * $,
    ke = a(le),
    Ye = new Vector3(17, 0.037, 18.85),
    ot = new Vector3(-0.13, 0.037, 7.358),
    Oe = new CubicBezierCurve3(
      Ye,
      new Vector3(10, 0.037, 17.8),
      new Vector3(-0.13, 0.037, 14.29),
      ot,
    ),
    gt = { value: 0 },
    at = new ShaderMaterial({
      uniforms: { clock: gt },
      transparent: !0,
      depthWrite: !1,
      vertexShader:
        "varying vec2 sea; void main(){vec4 v=modelMatrix*vec4(position,1.); sea=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}",
      fragmentShader: `varying vec2 sea; uniform float clock;
 float h(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 a){vec2 x=floor(a),f=fract(a); f=f*f*(3.-2.*f);return mix(mix(h(x),h(x+vec2(1,0)),f.x),mix(h(x+vec2(0,1)),h(x+1.),f.x),f.y);}
 void main(){
 vec2 q=mat2(.892,.452,-.452,.892)*sea;
 float t=clock;
 float chop=noise(q*vec2(.96,2.15)+vec2(t*.19,-t*.23));
 float l=noise(q*vec2(2.8,8.9)+vec2(.24*t,.62*t)+chop*1.66);
 float m=noise(q*vec2(1.54,5.1)-vec2(.36*t,.31*t)-chop);
 float swell= .62*chop+.22*m+.16*l;
 float light=smoothstep(.69,.81,l*.76+m*.24)*smoothstep(.36,.62,chop);
 float swash=length(max(abs(sea)-vec2(7.,4.75),0.));
 float shoal=1.-smoothstep(.45,2.2,swash+chop*.37);
 vec3 c=mix(vec3(.012,.378,.521),vec3(.182,.842,.773),swell);
 c=mix(c,vec3(.37,.93,.83),shoal*.71);
 c+=.067*(l-.50)+.048*sin(2.5*q.y+t+chop*5.);
 c=mix(c,vec3(.96,1.,.98),light*.65);
 float a=mix(.16,.69,smoothstep(4.,15.,q.y));
 gl_FragColor=vec4(c,a+light*.18);
 }`,
    }),
    At = l(ke, new PlaneGeometry(540, 540), at, 0, -0.307, 0);
  ((At.rotation.x = -n / 2), (At.renderOrder = -10));
  let V = (k, j, $, Ie, be, st, xt = 0.28, Xe = 20052) => {
      let nt = l(
        k,
        new CircleGeometry(1, 40),
        new MeshBasicMaterial({
          color: Xe,
          transparent: !0,
          opacity: xt,
          depthWrite: !1,
        }),
        j,
        $,
        Ie,
      );
      return (
        (nt.rotation.x = -n / 2),
        nt.scale.set(be, st, 1),
        (nt.renderOrder = -3),
        nt
      );
    },
    _e = a(ke, Ye.x, 0, Ye.z);
  _e.rotation.y = -0.12;
  for (let k = 0; k < 28; k++) {
    let j = 1.06 + k * 0.293;
    c(_e, pe[k % 3], j, 0.187, 0, 0.285, 0.186, 2.67, 0.021);
    for (let $ of [-1, 1])
      c(_e, 7555367, j, 0.281, $ * 1.16, 0.04, 0.012, 0.034, 0);
  }
  for (let k = 0; k < 4; k++)
    for (let j of [-1, 1]) {
      let $ = 1.14 + k * 2.36;
      (c(_e, 7684135, $, -0.011, j * 1.21, 0.22, 1.41, 0.22, 0.026),
        c(_e, me, $, 0.644, j * 1.21, 0.23, 0.123, 0.23),
        k < 3 &&
          u(
            _e,
            14270341,
            [
              [$, 0.52, j * 1.21],
              [$ + 1.18, 0.314, j * 1.21],
              [$ + 2.36, 0.52, j * 1.21],
            ],
            0.032,
          ));
    }
  for (let k = 0; k < 3; k++) {
    let j = l(
      _e,
      new TorusGeometry(0.19, 0.063, 8, 23),
      2505533,
      1.58 + 2.32 * k,
      0.08,
      1.357,
    );
  }
  c(_e, 11958592, 3.5, 0.684, -0.44, 0.87, 0.808, 0.83, 0.021);
  for (let k of [-1, 1])
    c(_e, 16041076, 3.5 + k * 0.288, 0.68, -0.44, 0.07, 0.841, 0.846, 0.01);
  (V(_e, 4.74, -0.298, 0.14, 4.44, 1.64), d(_e));
  let ae = [];
  for (let [k, j] of [
    [13.2, 14.1],
    [10.1, 19.27],
    [7.36, 11.97],
    [2.53, 16.55],
    [-1.96, 12],
    [1.44, 8.59],
    [-1.8, 8.59],
  ]) {
    let $ = a(ke, k, -0.256, j);
    (l($, new CylinderGeometry(0.18, 0.216, 0.29, 16), U, 0, 0.069, 0),
      l($, new CylinderGeometry(0.114, 0.174, 0.17, 16), me, 0, 0.28, 0),
      l($, new CylinderGeometry(0.059, 0.116, 0.24, 16), U, 0, 0.49, 0),
      l($, new TorusGeometry(0.062, 0.015, 7, 16), ue, 0, 0.652, 0),
      V($, 0, -0.035, 0, 0.32, 0.29),
      d($),
      ae.push($));
  }
  let ce = a(ke, 9.28, 0, 5.25);
  (V(ce, 0.1, -0.29, 0.03, 2.64, 1.94, 0.32, 8646094),
    V(ce, 0.14, -0.28, 0.16, 1.79, 1.51, 0.31));
  for (let k = 0; k < 17; k++) {
    let j = (s * k) / 17,
      $ = 0.31 + oe() * 0.37,
      Ie = l(
        ce,
        new DodecahedronGeometry($),
        [5599348, 7244164, 4020318][k % 3],
        Math.cos(j) * 1.08,
        -0.17,
        Math.sin(j) * 0.85,
      );
    Ie.rotation.x = k * 8.423;
  }
  l(ce, new CylinderGeometry(1.01, 1.22, 0.62, 16), 6977905, 0, 0.026, 0);
  for (let k = 0; k < 5; k++)
    l(
      ce,
      new CylinderGeometry(0.66 - 0.055 * k, 0.715 - 0.055 * k, 0.479, 20),
      k % 2 ? 14897973 : me,
      0,
      0.544 + k * 0.475,
      0,
    );
  for (let k = 0; k < 3; k++)
    c(ce, ue, 0, 0.549 + 0.756 * k, 0.698 - 0.09 * k, 0.18, 0.268, 0.054);
  (l(ce, new CylinderGeometry(0.608, 0.506, 0.117, 24), ue, 0, 2.746, 0),
    l(
      ce,
      new CylinderGeometry(0.341, 0.341, 0.521, 12),
      new MeshBasicMaterial({ color: 16774834 }),
      0,
      3.063,
      0,
    ));
  for (let k = 0; k < 8; k++)
    c(
      ce,
      ue,
      0.364 * Math.cos((k * n) / 4),
      3.04,
      0.364 * Math.sin((k * n) / 4),
      0.044,
      0.55,
      0.049,
    );
  (l(ce, new CylinderGeometry(0.071, 0.52, 0.363, 12), 13841187, 0, 3.473, 0),
    h(ce, 16760663, 0, 3.677, 0, 0.066, 0.066, 0.066),
    d(ce));
  let Re = new InstancedMesh(
    new SphereGeometry(1, 6, 4),
    new MeshBasicMaterial({
      color: 16056311,
      transparent: !0,
      opacity: 0.92,
      depthWrite: !1,
    }),
    310,
  );
  ((Re.frustumCulled = !1), (Re.renderOrder = 2), ke.add(Re));
  let Be = Array.from({ length: Re.count }, (k, j) => [
      oe(),
      oe(),
      oe(),
      j % 2 ? 1 : -1,
    ]),
    Ke = new Object3D(),
    Rt = new Vector3(),
    qt = new Vector3(),
    qe = (k) => ((k = Math.min(1, Math.max(0, k))), k * k * (3 - 2 * k)),
    samples = 300,
    pathSamples = Array.from({ length: samples + 1 }, (_, idx) =>
      Oe.getPointAt(qe(idx / samples)),
    ),
    tangentSamples = Array.from({ length: samples + 1 }, (_, idx) =>
      Oe.getTangentAt(qe(idx / samples)),
    ),
    pathAt = (list, k, j) => {
      const p = clamp01(k) * samples,
        n = Math.min(samples - 1, Math.floor(p));
      return j.copy(list[n]).lerp(list[n + 1], p - n);
    },
    zt = (k, j) => pathAt(pathSamples, k, j),
    Yt = (k, j) => pathAt(tangentSamples, k, j).normalize();
  function pi(k) {
    let { t: j, p: $, sea: Ie, land: be, boarding: st, phone: xt } = k;
    if (((ke.visible = k.wide), (ve.visible = k.wide), !k.wide)) return;
    ((_e.position.x = Ye.x),
      (gt.value = j),
      ae.forEach((bt, I) => {
        ((bt.position.y = -0.254 + 0.034 * Math.sin(j * 3.1 + I * 7)),
          (bt.rotation.z = 0.12 * Math.sin(j * 2.31 + I * 4)));
      }));
    let Xe = Math.sin(n * Ie),
      nt = Ie * 1.5 + be * 0.36,
      He = Yt(Ie, new Vector3()),
      ct = Math.atan2(-He.x, -He.z),
      yt = zt(Ie, new Vector3()),
      St = Math.sin(14 * Ie) * 0.056 * Xe + 0.023 * Math.sin(j * 3.68),
      Et = 0.073 * Xe + 0.027 * Math.sin(j * 5.82);
    (ve.position.copy(yt),
      (ve.position.y += 0.062 + 0.017 * Math.sin(j * 5.42) + 0.031 * Xe),
      ve.rotation.set(Et, ct, St, "YXZ"),
      (We.rotation.y = 0.23 + 0.36 * Math.sin(j * 15)));
    let Qt = Xe;
    un.scale.set(2.09 + Qt * 0.38, 3.34 + 0.68 * Qt, 1);
    let ht = 0;
    if (be < 1)
      for (let [bt, I, Z, ie] of Be) {
        let we = (bt + j * 0.69) % 1,
          Se = (nt - we * 0.88) / 1.5;
        if (Se <= 0 || Se >= 1) continue;
        let Je = zt(Se, Rt),
          ze = Yt(Se, qt),
          tt = Math.sin(n * Se),
          Ze =
            ie *
            (0.327 + 0.212 * Z + (1.37 + 0.57 * I) * we * tt) *
            (I > 0.27 ? 1 : I * 0.76),
          ft = 0.173 + we * 0.36 * I;
        Ke.position.set(
          Je.x - ze.z * Ze - ze.x * ft,
          -0.254 + 0.115 * Z * Math.sin(n * Math.min(we * 5, 1)) * Xe,
          Je.z + ze.x * Ze - ze.z * ft,
        );
        let It =
          (1 - we) *
          (0.047 + 0.056 * I) *
          Math.sqrt(tt) *
          Math.min(1, (1 - be) * 2.32);
        (Ke.scale.set(It, 0.59 * It, It * (1.26 + 3.4 * Z)),
          (Ke.rotation.y = Math.atan2(ze.x, ze.z) + ie * 0.145),
          Ke.updateMatrix(),
          Re.setMatrixAt(ht++, Ke.matrix));
      }
    if (((Re.count = ht), (Re.instanceMatrix.needsUpdate = ht > 0), $ >= 1))
      return;
    Lt.visible = !0;
    let jt = Math.sin(n * be),
      en = qe(be);
    (Lt.scale.setScalar(0.326 - en * 0.039),
      Lt.position.copy(ve.position),
      (Lt.position.y = fe(ve.position.y + 0.04, 0.28, en) + 0.48 * jt),
      (Lt.position.z = fe(ve.position.z, 5.97, en)),
      Lt.rotation.set(Et * 0.7, -n + ct, St * 0.72, "YXZ"),
      (Cn.rotation.x = 0.095 * Xe + 0.132 * jt),
      (Si.rotation.y = 0.28 * Math.sin(Ie * n * 2)),
      (Si.rotation.x = -0.09));
    for (let bt = 0; bt < 2; bt++) {
      let I = bt ? 1 : -1;
      ps[bt].rotation.x = I * 0.73 * jt;
      let [Z, ie] = kn[bt];
      ((Z.rotation.z = I * (0.28 + 0.38 * jt + 0.17 * Xe)),
        (Z.rotation.x = -0.4 + I * 0.3 * jt),
        (ie.rotation.x = -0.14));
    }
  }
  let un = V(ve, 0, -1.163, 0.05, 2.1, 3.5, 0.34);
  function dn(k) {
    let {
        w: j,
        h: $,
        t: Ie,
        x: be,
        y: st,
        p: xt,
        phone: Xe,
        compact: nt,
        chatOpen: He,
        camera: ct,
        journey: yt,
        boarding: St,
        sea: Et,
        land: Qt,
      } = k,
      ht = Xe ? Math.max(13.65, 6.56 / (j / $)) : nt ? 10.4 : 9.13,
      jt = Xe ? 0.716 : nt ? 0.755 : 0.766,
      en = Xe ? 0.906 : 0.894,
      bt = St,
      I = Et,
      Z = Qt,
      ie = rt((bt - 0.44) / 0.56),
      we = rt(bt),
      Se = rt(I),
      Je = Math.sin(Math.PI * rt((bt - 0.38) / 0.62)),
      ze = Math.sin(Math.PI * Z),
      tt = 0,
      Ze = Math.sin(n * I),
      ft = Math.min(1, Math.sin(n * I) * 3.45),
      It = rt((bt - 0.06) / 0.51),
      wn =
        ct.position.x === 0
          ? 0
          : Math.atan2(ct.matrixWorld.elements[8], ct.matrixWorld.elements[10]),
      Xl = Math.asin(ct.matrixWorld.elements[9]),
      Ys = fe(ht, Xe ? 17.65 : 13.9, we) + 0,
      ji = (ct.top - ct.bottom) / 0.26,
      gi = 1 / fe(1 / Ys, 1 / ji, tt),
      Zi = (gi * j) / $,
      On = fe(0.167, 0.27, we) + Ze * 0.124;
    On = fe(On, Xl, tt);
    let Rn = { x: 0, y: 0 },
      js = fe(
        fe(jt, Xe ? 0.538 : 0.577, we) - 0.123 * Math.sin(I * n * 1.25),
        0.5 + 0.5 * Rn.x,
        tt,
      ),
      Zs = fe(fe(en, Xe ? 0.76 : 0.747, we) - 0.026 * Ze, 0.5 - 0.5 * Rn.y, tt),
      Ti = (0.5 - js) * Zi + be * 0.203 * (1 - we),
      Sn = (Zs - 0.5) * gi,
      Ei = new Vector3(Ti, Sn * Math.cos(On), -Sn * Math.sin(On));
    (t.position.set(0, 39 * Math.sin(On), 39 * Math.cos(On)).add(Ei),
      t.lookAt(Ei),
      (t.left = -Zi / 2),
      (t.right = Zi / 2),
      (t.bottom = -gi / 2),
      (t.top = gi / 2),
      t.updateProjectionMatrix());
    let ms = 1.1 + 0.03 * Math.sin(Ie * 2);
    ms = fe(ms, -wn, tt);
    let Ur = 0.069 * Math.sin(Ie * 5.4) * ft,
      Nr = 3.075 * rt(bt / 0.685) + 2.7 * ie;
    (Ne.position.set(Nr + Se * 20, 0.93 * ie, Se * 15),
      (Ne.visible = I < 0.4),
      (xe.visible = !0),
      xe.rotation.set(
        0.022 * Math.sin(Ie * 6.8) * ft,
        ms,
        0.059 * Math.cos(2 * n * I) * ft,
        "YXZ",
      ),
      xe.position.set(
        Nr - 5.775,
        -0.82 * (1 - ie) + Ur - 2.08 * (1 - rt(bt / 0.6)),
        0,
      ),
      (ge.rotation.y = 0.35 + 0.265 * Math.sin(Ie * 11)),
      (Ce.visible = I > 0 && I < 1),
      (De.opacity = 0.95 * ft),
      (R.opacity = 0.58 * ft),
      Ce.visible &&
        T.forEach((fn, xi) => {
          let Ai = xi % 2 ? -1 : 1,
            ai = (Ie * 1.64 + xi * 0.618) % 1,
            ql = (xi * 7.33) % 1;
          (fn.position.set(
            Ai * (1.15 + ai * (2.35 + ql * 2.3)),
            -1.178 + Math.sin(ai * 3.14) * 0.222 * (1 - ai),
            -1.16 + ai * 10.1,
          ),
            fn.scale.set(0.04 + ql * 0.12, 0.035, 0.14 + ql * 0.48),
            (fn.rotation.y = Ai * 0.33));
        }));
    let Go = (0.253 - 0.037) / 0.26,
      Zn = (7.358 - 5.97) / 0.26,
      Fr = Math.sin(13.4 * bt) * (1 - ie) * rt(bt * 4);
    m.position.set(
      Math.sin(wn) * Zn * Z,
      0.137 * ie * (1 - Z) +
        1.03 * Je +
        1.94 * ze +
        Go * Z +
        Ur +
        0.109 * Math.abs(Fr),
      -Math.cos(wn) * Zn * Z,
    );
    let Ks = Fr * 0.74 + Je * 0.65 + ze * 0.58;
    ((Q[0].rotation.x = Ks), (Q[1].rotation.x = -Ks));
    let Tn = -0.245 + 0.032 * Math.sin(Ie * 1.74) + be * 0.2,
      tn = -n + ms;
    ((m.rotation.y = fe(fe(Tn, -1.525, It), tn, rt((bt - 0.48) / 0.51))),
      (p.rotation.z = fe(p.rotation.z, 0.075 * Math.sin(n * 2 * I), It)),
      (p.rotation.x = 0.083 * Ze + 0.126 * Je + 0.119 * ze),
      (S.rotation.y = fe(S.rotation.y, 0.27 - 0.57 * Math.sin(I * n * 2), It)),
      (S.rotation.x = fe(S.rotation.x, -0.09, It)));
    let In = rt(bt / 0.26);
    for (let fn = 0; fn < 2; fn++) {
      let xi = fn ? 1 : -1,
        [Ai, ai] = Y[fn];
      ((Ai.rotation.x = fe(Ai.rotation.x, -0.18 + xi * Ks - 0.24 * ft, In)),
        (Ai.rotation.z = fe(
          Ai.rotation.z,
          xi * (0.2 + 0.58 * Je + 0.12 * Ze + 0.51 * ze),
          In,
        )),
        (ai.rotation.z = fe(ai.rotation.z, 0.063 * xi, In)),
        (ai.rotation.x = fe(ai.rotation.x, -0.23 - 0.33 * Ze, In)));
    }
  }
  let Yn = -10,
    Mn = -10,
    $t = 0,
    { base: Lt, legs: ps, arms: kn, torso: Cn, head: Si } = guideBot(),
    kt = -0.13,
    Gt = 5.97,
    A = [],
    W = 0,
    te = -10,
    ee = -99,
    X = null,
    ye = -1,
    Ee = !1,
    Ue = 0,
    Ve = -3,
    Qe = a(Cn, -0.446, 0.628, 0.845);
  Qe.visible = false;
  (c(Qe, 1911096, 0, 0, 0, 0.41, 0.714, 0.082, 0.045),
    c(Qe, 9692159, 0, 0, -0.043, 0.354, 0.644, 0.026, 0.018));
  let it = (k) => {
    ((X = null), (ye = k), (ee = -99), (Ee = !1), (Ue = 0), (Qe.visible = !1));
  };
  function je(k, j) {
    let $ = j < -2.13 ? -3.78 : j < 1.66 ? Math.sign(j || 0.001) * 0.64 : 3.7;
    return (
      Math.abs(k) < 0.94 && ($ = j),
      (X = [
        Math.max(-7.85, Math.min(7.84, k)),
        Math.max(-3.77, Math.min(3.78, $)),
      ]),
      (ee = -99),
      (Ee = !1),
      (Ue = 0),
      X
    );
  }
  function dt(k) {
    ((kt = k % 2 ? 4.08 : -4.08), (Gt = k < 2 ? -3.73 : 3.74), (ee = -99));
  }
  function pt(k, j, $, Ie, be, st, xt) {
    if (!st) {
      ((Qe.visible = !1),
        (Lt.visible = !1),
        (ee = -99),
        (W = -n),
        (Lt.rotation.y = -n),
        (kt = -0.13),
        (Gt = 5.97));
      return;
    }
    ((Lt.visible = !0),
      (Cn.rotation.x = 0),
      (Si.rotation.y = 0),
      (Lt.rotation.x = Lt.rotation.z = 0),
      Ue || (Ue = $ + 10),
      $ > Ue &&
        !Ee &&
        k === -1 &&
        !A.length &&
        !be &&
        (je(-1.11, 3.74), (Ee = !0)));
    let Xe = X ||
      [
        [-2.95, -0.693],
        [3.26, -0.662],
        [-5.45, 3.645],
        [4.07, 3.624],
        [-8.16, 0.76],
        [7.36, 3.7],
      ][k] || [-0.13, 2.83];
    if (ee !== k) {
      ee = k;
      let ht = kt < 0 ? -0.655 : 0.685;
      ((A =
        Gt > 5.45
          ? [[kt, 3.73], [ht, 3.73], [ht, Xe[1]], Xe]
          : [[ht, Gt], [ht, Xe[1]], Xe]),
        (te = -10));
    }
    let nt = k !== -2 && Gt > 5.3 && xt && !be,
      He = A.length > 0 && !nt;
    if (
      (be && ((W = 0.36), (kt = Xe[0]), (Gt = Xe[1]), (A = []), (He = !1)), He)
    ) {
      let ht = j * (k >= 0 ? 5.2 : 3.65);
      for (; A.length && ht > 0;) {
        let [jt, en] = A[0],
          bt = jt - kt,
          I = en - Gt,
          Z = Math.hypot(bt, I);
        (Z > 0.02 && (W = Math.atan2(bt, I)),
          ht >= Z
            ? ((kt = jt), (Gt = en), (ht -= Z), A.shift(), A.length || (te = $))
            : ((kt += (bt * ht) / Z), (Gt += (I * ht) / Z), (ht = 0)));
      }
    } else W = nt ? -n : 0.318 + 0.12 * Math.sin($ * 0.97);
    if (Lt.userData.touring) {
      He = !!Lt.userData.stride;
      Ee = false;
      Qe.visible = false;
    }
    let ct = He ? Math.sin($ * 16) : 0;
    (Lt.position.set(kt, 0.313 + Math.abs(ct) * 0.034, Gt),
      Lt.scale.setScalar(
        (k < 0 ? 0.287 : 0.262) * Math.min(1, Math.max(0, (Ie - 0.75) * 4)),
      ),
      (Lt.rotation.y +=
        Math.atan2(Math.sin(W - Lt.rotation.y), Math.cos(W - Lt.rotation.y)) *
        (be ? 1 : 1 - Math.exp(-j * 14))),
      (Cn.position.y = 1.44 + 0.034 * Math.sin($ * 2.41)),
      (Si.rotation.y = He ? 0.05 * ct : 0.26 * Math.sin($ * 1.1)),
      (Si.rotation.x = -0.19),
      (Si.rotation.z = 0.036 * Math.sin($ * 2.2)));
    let yt = Ee && !nt && !He;
    yt && ((Lt.rotation.y = 0.27), (Lt.position.y = 0.215));
    let St = yt && $ % 10 < 5;
    ((Qe.visible = St), St && (Si.rotation.x = 0.37));
    let Et = (!He && k >= 0 && $ - te < 1.6) || $ < Ve,
      Qt = !yt && !nt && !He && ($ - te < 1.8 || $ % 7.6 < 1.5);
    for (let ht = 0; ht < 2; ht++) {
      let jt = ht ? 1 : -1;
      ps[ht].rotation.x = jt * ct * 0.49;
      let [en, bt] = kn[ht];
      ((en.rotation.z = jt * 0.16 - (Qt && !ht ? 1.17 : 0)),
        (en.rotation.x = -jt * ct * 0.6),
        (bt.rotation.z =
          Qt && !ht ? -1.33 - 0.31 * Math.sin($ * 13) : -0.11 * jt),
        (bt.rotation.x = -0.21),
        yt && (ps[ht].rotation.x = -1.22),
        ((Et && ht === 1) || (St && ht === 0)) &&
          ((en.rotation.x = -1.14),
          (bt.rotation.x = St ? -0.34 : -0.22),
          (bt.rotation.z = 0),
          (en.rotation.z = Et ? 0.48 : 0)));
    }
  }
  function Dt(k) {
    let { t: j, x: $, y: Ie, chatOpen: be } = k;
    if ((($t = j), !i || k.wide)) return;
    let st = j - Yn < 2.22 ? j - Yn : (j + 0.19) % 8.8,
      xt = st < 2.21 ? Math.min(1, st * 3.7, (2.21 - st) * 3.7) : 0,
      Xe = 0.5 - 0.5 * Math.cos(Math.max(0, xt) * n),
      nt = Math.sin(j * 2.4);
    ((m.rotation.y = -0.245 + 0.032 * Math.sin(j * 1.74) + $ * 0.2),
      (p.position.y = 1.436 + 0.017 * nt),
      (p.rotation.z = -0.023 + 0.021 * Math.cos(j * 1.61) + 0.022 * Xe),
      (S.rotation.y =
        0.092 + 0.39 * $ + 0.063 * Math.sin(j * 1.47) - (be ? 0.12 : 0)),
      (S.rotation.z = 0.031 + 0.039 * Math.sin(j * 1.54) + Xe * 0.042),
      (S.rotation.x =
        -0.076 +
        Ie * 0.234 +
        0.027 * Math.sin(j * 2.53) +
        (j - Mn < 1.8 ? 0.033 * Math.sin((j - Mn) * 10) : 0)),
      (G.rotation.x = Math.sin(j * 2.3) * 0.006),
      (_.scale.y =
        0.058 + 0.942 * Math.min(1, Math.abs(((j + 1.7) % 3.24) - 2.54) * 9)));
    for (let He of z) He.position.x = 0.048 * $;
    ((L.visible = j - Mn < 2.6),
      (L.scale.y = 0.043 + 0.051 * (0.5 + 0.5 * Math.sin((j - Mn) * 18))),
      (Y[0][0].rotation.z = -0.19 - 0.034 * nt - Xe * 1.26),
      (Y[0][0].rotation.x = -0.056 - Xe * 0.42),
      (Y[0][1].rotation.z = -0.058 - Xe * (1.18 + 0.32 * Math.sin(11 * st))),
      (Y[0][1].rotation.x = -0.18 - 0.7 * Xe),
      (Y[1][0].rotation.z = 0.198 + 0.02 * nt),
      (Y[1][1].rotation.x = -0.223),
      (Y[1][1].rotation.z = -0.105),
      j < Ve &&
        k.p === 0 &&
        ((Y[0][0].rotation.z = -1.51),
        (Y[0][1].rotation.z = 0.17),
        (S.rotation.y = -0.34)),
      dn(k),
      (i.autoClear = !1),
      i.clearDepth(),
      i.render(e, t),
      (i.autoClear = !0),
      ($t = j));
  }
  return {
    draw: Dt,
    track: pi,
    walker: Lt,
    stroll: pt,
    wharf: le,
    walk: je,
    visit: it,
    stepOff: dt,
    ocean: At,
    boat: ve,
    beacon: ce,
    port: _e,
    point() {
      Ve = $t + 2.8;
    },
    wave() {
      ((Yn = $t), (Mn = $t));
    },
    talk() {
      Mn = $t;
    },
  };
}
function mountGuide({ q: i, projects: e, pier: t, openProject: n, enter: s }) {
  let r = i("#chat"),
    o = i("#conversation"),
    a = i("#askForm"),
    l = i("#prompt"),
    c = i("#suggest"),
    h = -1,
    u = (w) => {
      (P(!1), i("nav [data-view=" + w + "]").click());
    },
    d = ["CRM & automation", "Shopify", "Email", "Web & apps"];
  function f(w, y) {
    let g = document.createElement("button");
    ((g.textContent = w), (g.onclick = y), c.append(g));
  }
  function x(w) {
    f(w, () => C(w));
  }
  function M(w) {
    f("View " + e[w][1], () => {
      (P(!1), n(w));
    });
  }
  function m(w) {
    (t.point(), f("Visit " + d[w], () => s(!0, w)));
  }
  function p(w, y = "gab") {
    let g = document.createElement("p");
    ((g.className = y),
      (g.textContent = w),
      o.append(g),
      (o.scrollTop = o.scrollHeight));
  }
  function S() {
    ((h = -1),
      c.replaceChildren(),
      [
        "Web & apps",
        "Operations",
        "Automation",
        "Shopify",
        "Email design",
        "Contact Gab",
      ].forEach(x));
  }
  function _(w) {
    (p(w), c.replaceChildren(), t.talk());
  }
  function b(w, y) {
    ((h = w), _(e[w][5]), M(w), m(y), x("More topics"));
  }
  function C(w) {
    let y = w.trim();
    if (!y) return;
    (p(y, "you"), (l.value = ""));
    let g = y
        .toLowerCase()
        .replace(/[^a-z0-9@]+/g, " ")
        .trim(),
      v = (D) => D.test(g);
    if (v(/more topics|start over|show menu|other work|what else/)) {
      (_("What would you like to explore next?"), S());
      return;
    }
    if (
      v(
        /contact|reach|hire|available|availability|e mail address|email address|your email|his email|email gab|message gab|meeting|book a call|linkedin|\brate\b|price|cost|salary|per hour|how much|budget|freelance|work with|paano/,
      )
    ) {
      (_(
        "You can reach Gab at gabb.alisasis@gmail.com. Tell him about the project, your timing and what you need help with. He can confirm his availability and rate directly.",
      ),
        f("Contact Gab", () => u("contact")),
        x("More topics"));
      return;
    }
    if (
      v(/where|located|based|time zone|timezone|philippines|batangas|location/)
    ) {
      (_(
        "Gab is based in Batangas, Philippines, on Philippine time (UTC+8). That\u2019s the inspiration for this little waterfront.",
      ),
        f("About Gab", () => u("about")),
        f("Contact Gab", () => u("contact")),
        x("More topics"));
      return;
    }
    if (
      v(
        /who (is|are)|about gab|background|studied|degree|education|college|tell me about yourself|resume|experience do you have/,
      )
    ) {
      (_(
        "I\u2019m Mini Gab, your guide. Gab studied computer science at Batangas State University. He builds websites, sets up CRM workflows and handles daily operations for online businesses.",
      ),
        f("Meet Gab", () => u("about")),
        x("Operations"),
        x("Show me websites"));
      return;
    }
    if (v(/train|ride|tour\b|map|district|town|explore|pier|navigate/)) {
      (_(
        "The train circles the whole district. Tap a building to see the projects inside, or drag the map to look around.",
      ),
        f("Open district", () => s(!0)),
        document.body.classList.contains("basic") ||
          f("Ride the train", () => s(!0, -2)),
        x("More topics"));
      return;
    }
    if (v(/zed|dog|corgi/)) {
      (_(
        "That\u2019s Zed, my corgi. You can pet him in the district or come see him at home.",
      ),
        f("Meet Zed", () => s(!0, 4)),
        x("More topics"));
      return;
    }
    if (v(/demo|try a booking|see it working/)) {
      (_(
        "Try a sample booking at Operations HQ. Pick a tour and watch how it reaches the CRM.",
      ),
        m(0),
        x("More topics"));
      return;
    }
    let F = [
      [/cordelia|care platform|referral|staff portal|supabase/, 0, 3],
      [/livehow|live how|community|bubble/, 1, 0],
      [/kitted|sport|kommand/, 2, 1],
      [/sell ready|sellready|podcast/, 4, 3],
      [/inbox|rout(e|ing)|ai automation|artificial intelligence|\bai\b/, 3, 0],
      [/supreme|club tours|lead capture|leads?|follow up/, 5, 0],
      [/kemp|beauty|lash/, 6, 2],
      [/orange|digital store/, 7, 3],
      [/steer|bsu|university|research/, 8, 3],
      [/venue|booking|appointments?/, 9, 0],
      [/healthy hand|thh/, 10, 2],
    ];
    for (let [D, z, B] of F) if (v(D)) return b(z, B);
    if (
      h >= 0 &&
      v(
        /tell me more|more detail|open it|case study|that one|show me more|that project|show it/,
      )
    ) {
      let D = h;
      (_(e[D][5]), M(D), x("More topics"));
      return;
    }
    if (
      ((h = -1),
      v(
        /tool|stack|skill|software|python|code|platforms|tech(nolog| stack)|programming|javascript|react|html|css|firebase|tailwind|next js/,
      ))
    ) {
      (_(
        "Gab works with React and Supabase on custom apps, Shopify on stores, and GoHighLevel, Zapier and Bubble for CRM and operations. His email work includes Klaviyo and custom HTML.",
      ),
        M(0),
        M(9),
        x("More topics"));
      return;
    }
    if (
      v(
        /operations?|\bops\b|assistant|manage|support|admin|day to day|data entry|systems|backend|back office/,
      )
    ) {
      ((h = 1),
        _(
          "At LiveHowYouWant, Gab managed CRM records and Bubble workflows. For Cordelia ARC he built one place for staff to manage referrals, compliance and billing.",
        ),
        M(1),
        M(0),
        m(0),
        x("More topics"));
      return;
    }
    if (
      v(
        /automat|crm|zapier|high ?level|ghl|workflows?|integrat|sync|trigger|pipeline|make com|repetitive/,
      )
    ) {
      ((h = 9),
        _(
          "One venue booking can go down six different paths. Gab built a Zapier workflow that picks the right venue and sends the contact to GoHighLevel. He\u2019s also automated inbox routing and lead follow-up.",
        ),
        M(9),
        M(3),
        m(0),
        x("More topics"));
      return;
    }
    if (
      v(
        /shopify|e ?commerce|store|online shop|retail|checkout|product page|selling|cart|bundle/,
      )
    ) {
      ((h = 2),
        _(
          "Gab rebuilt Kitted\u2019s Shopify store around three sports and made a custom pack builder. For Kemp Beauty, he worked on both storefront pages and the flows that follow a purchase.",
        ),
        M(2),
        M(6),
        m(1),
        x("More topics"));
      return;
    }
    if (
      v(/e ?mail|newsletter|campaign|flow|klaviyo|sms|retention|postscript/)
    ) {
      ((h = 6),
        _(
          "For Kemp Beauty, Gab built 11 flows with 32 automated emails. Browse the emails or see the work behind them.",
        ),
        f("Browse emails", () => u("emails")),
        M(6),
        M(10),
        m(2),
        x("More topics"));
      return;
    }
    if (
      v(
        /web|app|front ?end|landing page|development|build a site|coding|developer|site design|saas/,
      )
    ) {
      ((h = 0),
        _(
          "Cordelia ARC is a good place to start. Gab brought the public website, staff portal and back office together in one React and Supabase app. The Sell Ready AI project shows his landing page work.",
        ),
        M(0),
        M(4),
        m(3),
        x("More topics"));
      return;
    }
    if (
      v(
        /brand|client|project|portfolio|case stud|examples|your work|all work|your best|results|^work/,
      )
    ) {
      (_(
        "Start with Cordelia ARC for custom development, Kitted for ecommerce, or LiveHowYouWant for operations. You can also filter all the projects by service.",
      ),
        f("Browse all work", () => u("work")),
        M(0),
        M(2),
        M(1));
      return;
    }
    if (v(/thank|salamat/)) {
      (_(
        "You\u2019re welcome! I can show you another stop or help you get in touch.",
      ),
        x("Open the map"),
        f("Contact Gab", () => u("contact")));
      return;
    }
    (_(
      v(
        /\b(hey|hello|hi|kumusta|kamusta|help|start|services?|what do|what can|what does|hiring)\b/,
      )
        ? "I can show you Gab\u2019s websites, stores, email designs and the systems he runs behind the scenes. What are you looking for?"
        : "I only know what\u2019s in Gab\u2019s portfolio. Try a project name, a tool like Zapier, or one of these topics.",
    ),
      S());
  }
  function P(w = !0) {
    ((r.hidden = !0),
      i("#ask").setAttribute("aria-expanded", "false"),
      document.body.classList.remove("talking"),
      w && i("#ask").focus({ preventScroll: !0 }));
  }
  function E() {
    if (!r.hidden) {
      P();
      return;
    }
    (document.body.classList.add("talking"),
      (r.hidden = !1),
      i("#ask").setAttribute("aria-expanded", "true"),
      o.children.length ||
        (p(
          "Hey, I\u2019m Mini Gab. What do you need help with? I\u2019ll take you to a project that fits.",
        ),
        S()),
      (o.scrollTop = o.scrollHeight),
      t.wave(),
      innerWidth > 760
        ? l.focus({ preventScroll: !0 })
        : i("#endchat").focus({ preventScroll: !0 }));
  }
  return (
    (i("#meet").onclick = i("#ask").onclick = E),
    (i("#endchat").onclick = () => P()),
    (a.onsubmit = (w) => {
      (w.preventDefault(), C(l.value));
    }),
    document.addEventListener("pointerdown", (w) => {
      !r.hidden &&
        !r.contains(w.target) &&
        !w.target.closest("#ask,#meet,dialog") &&
        P(!1);
    }),
    { close: P, open: E, reply: C }
  );
}
var select = (i) => document.querySelector(i),
  selectAll = (i) => Array.from(document.querySelectorAll(i)),
  artwork = photos,
  motionPreference = matchMedia("(prefers-reduced-motion: reduce)"),
  reducedMotion = () => motionPreference.matches,
  clamp = (i) => Math.max(0, Math.min(1, i)),
  requestedPage = new URLSearchParams(location.search).get("page");
startDistrict();
function startDistrict() {
  let i = select("#render"),
    e;
  try {
    e = new WebGLRenderer({
      canvas: i,
      alpha: !0,
      antialias: !0,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    document.body.classList.add("basic");
  }
  let t,
    n,
    s,
    r,
    o = 0,
    a = 0,
    l = 0,
    c = 0,
    h = 0,
    u = 0,
    d = !1,
    f = 0,
    x = (L) => {
      (_.save(), (location.href = projectURL(L)));
    },
    M = new Scene(),
    p = {
      q: select,
      all: selectAll,
      clamp: clamp,
      reduce: reducedMotion,
      projects: projects,
      openProject: x,
      src: artwork,
      scene: M,
      render: (L) => {
        e && e.render(M, L);
      },
      cvs: i,
      gl: e,
    },
    S = createPier(e),
    _ = createDistrict({ ...p, pier: S, holdFrame, hasCover: () => !!cover }),
    b = createBay(select("#bay"));
  M.add(S.walker, S.wharf);
  const background = select("#bay");
  let cover = null,
    coverKind = "",
    coverTime = 0;
  function clearFrame() {
    if (!cover) return;
    cover.remove();
    cover.width = cover.height = 1;
    cover = null;
    coverKind = "";
  }
  function holdFrame(kind) {
    if (!e || reducedMotion() || cover) return;
    const layer = document.createElement("canvas");
    const factor = Math.min(1, Math.sqrt(1600000 / (i.width * i.height)));
    layer.width = Math.round(i.width * factor);
    layer.height = Math.round(i.height * factor);
    const brush = layer.getContext("2d", { alpha: false });
    if (!brush || !layer.width || !layer.height) return;
    layer.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1";
    layer.setAttribute("aria-hidden", "true");
    if (kind === "boat" || kind === "room" || kind === "leave") {
      const tone = +document.body.dataset.light;
      if (tone === 3) brush.filter = "brightness(.74) hue-rotate(12deg)";
      if (tone === 2) brush.filter = "saturate(1.23)";
    }
    brush.drawImage(background, 0, 0, layer.width, layer.height);
    brush.filter = "none";
    brush.drawImage(i, 0, 0, layer.width, layer.height);
    coverKind = kind;
    cover = layer;
    coverTime = 0;
    i.after(cover);
  }

  function blendFrame(dt) {
    if (!cover) return;
    if (reducedMotion()) {
      clearFrame();
      return;
    }
    if (coverKind === "room" && !document.body.classList.contains("interior")) {
      if (_.state() < 0) clearFrame();
      return;
    }
    if (coverKind === "boat" && !d) {
      clearFrame();
      return;
    }
    coverTime += dt;
    const fade =
      coverKind === "tour" ? 0.22 : coverKind === "boat" ? 0.177 : coverKind === "room" ? 0.245 : 0.26;
    if (coverTime >= fade) clearFrame();
    else cover.style.opacity = String(1 - smoothStep(coverTime / fade));
  }
  let pace = 1,
    slowSeconds = 0,
    fastSeconds = 0,
    firstPaint = true;
  let pixelScale = 1,
    pixelMax = 1;
  function applyScale() {
    if (!e) return;
    const goal = pixelMax * pace;
    const next = Math.min(pixelMax, Math.max(goal, Math.min(.75, pixelMax)));
    if (
      i.width === Math.floor(t * next) &&
      i.height === Math.floor(n * next) &&
      pixelScale === next
    )
      return;
    pixelScale = next;
    e.setDrawingBufferSize(t, n, pixelScale);
  }
  function adapt(seconds) {
    if (!e || seconds <= 0 || document.hidden) return;
    seconds = Math.min(.12, seconds);
    slowSeconds =
      seconds > 0.024
        ? slowSeconds + seconds
        : Math.max(0, slowSeconds - seconds * 0.62);
    fastSeconds =
      seconds < 0.019
        ? fastSeconds + seconds
        : Math.max(0, fastSeconds - seconds * 3);
    if ((f > 0 && f < 1) || cover) return;
    const next =
      slowSeconds > .65
        ? Math.max(0.58, pace - 0.14)
        : fastSeconds > 5.5
          ? Math.min(1, pace + 0.1)
          : pace;
    if (next !== pace) {
      pace = next;
      slowSeconds = fastSeconds = 0;
      applyScale();
    }
  }
  // Prepare shaders after the first visible frame. Avoid work for hidden tabs and reduced motion.
  function prepare() {
    if (
      !e ||
      reducedMotion() ||
      document.hidden ||
      d ||
      f !== 0 ||
      !e.extensions.has("KHR_parallel_shader_compile")
    )
      return;
    _.prepareCoast(s);
    const enabled = e.shadowMap.enabled;
    try {
      e.shadowMap.enabled = true;
      e.compileAsync(M, _.camera).catch(() => {});
    } finally {
      e.shadowMap.enabled = enabled;
    }
  }
  let C = -1,
    P = 2.45;
  function E(L, G = -1) {
    invalidate();
    if (L !== d && cover) clearFrame();
    if (!L && e && !reducedMotion() && f === 1 && !cover) {
      g(0, 0);
      holdFrame("leave");
    }
    (!L && f > 0 && (f = 0),
      L !== d &&
        history.replaceState(
          null,
          "",
          location.pathname + location.search + (L ? "#district" : "#pier"),
        ),
      (d = L),
      (C = G),
      (document.body.dataset.map = d ? "yes" : "no"),
      w.close(!1),
      d && f === 1 && (_.visit(G), (C = -1)),
      d && f < 1 && _.visit(-1),
      document.body.classList.toggle(
        "sailing",
        !!e && !reducedMotion() && ((d && f < 1) || (!d && f > 0)),
      ),
      L || _.reset(),
      (select("#mapnav").textContent = d ? "Home" : "District"));
  }
  let w = mountGuide({ ...p, pier: S, enter: E });
  ((select("#explore").onclick = () => E(!0)),
    (select("#mapnav").onclick = () => E(!d)),
    (select("#brand").onclick = (L) => {
      !L.ctrlKey && !L.metaKey && (L.preventDefault(), E(!1));
    }),
    (select("#pier").onclick = () => E(!1)));
  function y() {
    ((t = innerWidth), (n = innerHeight));
    let L = t / n;
    ((s = L <= 10 / 11), (r = !s && L < 1.25));
    let G = s ? Math.max(13.65, 6.56 / L) : r ? 10.4 : 9.13,
      N = s ? 0.716 : r ? 0.755 : 0.766,
      re = s ? 0.906 : 0.894,
      se = document.documentElement.style;
    (se.setProperty("--gx", N * 100 + "%"),
      se.setProperty("--gt", (re - 5.29 / G) * 100 - 3.8 + "%"),
      se.setProperty("--gh", 523 / G + "%"),
      se.setProperty("--gw", 260 / G / L + "%"),
      clearFrame());
    if (e) {
      pixelMax = Math.min(
        devicePixelRatio,
        s ? 2 : 1.65,
        Math.sqrt(3700000 / Math.max(1, t * n)),
      );
      applyScale();
    }
  }
  let roomBackdrop = "";
  function g(L, G = L) {
    const instant = reducedMotion() || !e;
    const previous = f;
    let N = instant ? 1 : G / P;
    ((f = clamp(f + (d ? 1 : -1) * N)),
      f > 0.999999 && (f = 1),
      f < 1e-6 && (f = 0));
    let re = clamp((f * P) / 0.59),
      se = clamp((f * P - 0.59) / 1.5),
      K = clamp((f * P - 2.09) / 0.36),
      Y = se > 0,
      Q = Y ? 1 : 0,
      H = se * se * (3 - 2 * se),
      q = 0;
    (f === 1 && C !== -1 && (_.visit(C), (C = -1)),
      document.body.classList.toggle("sailing", f > 0 && f < 1));
    // Draw the final boarding pose in the foreground camera once, then follow the real boat.
    if (!instant && d && previous * P < 0.59 && f * P >= 0.59) {
      Y = false;
      Q = 0;
    }
    let oe = {
      busy: pace < 0.95,
      w: t,
      h: n,
      phone: s,
      compact: r,
      t: u,
      x: l * (1 - f),
      y: c * (1 - f),
      p: f,
      f: Q,
      rise: q,
      wide: Y,
      ride: H,
      dt: L,
      boarding: re,
      sea: se,
      land: K,
      camera: _.camera,
      chatOpen: !select("#chat").hidden,
    };
    const backdrop = _.state() >= 0 ? t + "/" + n + "/" + _.state() : "";
    if (f < 1 || (backdrop && roomBackdrop !== backdrop))
      b(backdrop ? { ...oe, f: 0, t: 0, x: 0 } : oe);
    roomBackdrop = backdrop;
    (e && S.stroll(_.state(), L, u, Q, reducedMotion(), f === 1, _.onTrack()),
      e && S.track(oe),
      _.draw(oe),
      S.draw(oe));
    if (!instant && !Y && d && re === 1) holdFrame("boat");
    else blendFrame(L);
  }
  // Keep input and the browser clock live while skipping identical static frames.
  let redraw = 3, lastRender = 0;
  const invalidate = () => { redraw = 3; };
  for (const event of ["resize", "pointerdown", "pointerup", "wheel", "keydown", "keyup",
    "click", "input", "change", "pageshow", "visibilitychange", "gesturechange"])
    window.addEventListener(event, invalidate, { capture: true, passive: true });
  window.addEventListener("pointermove", (event) => {
    if (event.buttons || event.pointerType === "touch" || (d && e)) invalidate();
  }, { capture: true, passive: true });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", invalidate);
  function v(L) {
    const elapsed = h ? Math.max(0, (L - h) / 1000) : 0;
    h = L;
    if (!document.hidden) {
      // Follow the refresh clock, but never jump half a second after a stalled frame.
      const dt = Math.min(0.05, elapsed);
      const still = reducedMotion() || (!e && d);
      if (still && !firstPaint && !redraw && !cover && !_.dynamic() && f === +d && C < 0 &&
          L - lastRender < 30000) {
        requestAnimationFrame(v);
        return;
      }
      lastRender = L;
      if (redraw) redraw--;
      if (!reducedMotion()) adapt(elapsed);
      if (!reducedMotion()) {
        u += dt;
        const damping = 1 - Math.exp(-dt * 6);
        l += (o - l) * damping;
        c += (a - c) * damping;
      }
      g(dt, dt);
      if (firstPaint) {
        firstPaint = false;
        if (e && !reducedMotion() && !d) {
          if ("requestIdleCallback" in window)
            requestIdleCallback(prepare, { timeout: 950 });
          else setTimeout(prepare, 380);
        }
      }
    }
    requestAnimationFrame(v);
  }
  let F = 0;
  window.addEventListener(
    "wheel",
    (L) => {
      if (
        document.body.classList.contains("sailing") ||
        select("#menu-toggle").getAttribute("aria-expanded") === "true" ||
        !select("#chat").hidden ||
        select("#district").classList.contains("riding") ||
        d || L.ctrlKey || L.metaKey || L.shiftKey ||
        Math.abs(L.deltaY) < 4
      )
        return;
      let G = performance.now(),
        N = !F || G - F > 310;
      ((F = G), N && L.deltaY > 0 && !d && E(!d));
    },
    { passive: !0 },
  );
  let D = 0,
    z = 0;
  (i.addEventListener(
    "touchstart",
    (L) => {
      ((D = L.touches[0].clientY), (z = L.touches[0].clientX));
    },
    { passive: !0 },
  ),
    i.addEventListener(
      "touchend",
      (L) => {
        if (
          select("#district").classList.contains("riding") ||
          !select("#chat").hidden
        )
          return;
        let G = D - L.changedTouches[0].clientY,
          N = z - L.changedTouches[0].clientX;
        Math.abs(N) < Math.abs(G) * 0.6 && !d && G > 50 && E(!d);
      },
      { passive: !0 },
    ),
    (window.onkeydown = (L) => {
      if (!(L.altKey || L.ctrlKey || L.metaKey)) {
        if (!select("#chat").hidden) {
          L.key === "Escape" && w.close();
          return;
        }
        if (!L.target.closest("select,input,textarea")) {
          if (
            L.key === "Escape" &&
            d &&
            !select("#district").classList.contains("riding")
          )
            E(!1);
          else if (
            select("#menu-toggle").getAttribute("aria-expanded") === "true" ||
            !select("#chart").hidden ||
            (L.key !== "Escape" && (d && _.state() !== -1 ||
              L.target.closest("#lodge, #chart, #activity, #trainline")))
          ) return;
          else if (!d && (L.key === "PageDown" || L.key === "ArrowDown")) E(!0);
          else if (d && L.key === "PageUp") E(!1);
          else if (!d || !_.key(L.key, L.shiftKey)) return;
          L.preventDefault();
        }
      }
    }),
    document.addEventListener("visibilitychange", () => {
      h = 0;
    }),
    window.addEventListener("resize", y),
    window.addEventListener("pointermove", (L) => {
      L.pointerType !== "touch" &&
        ((o = L.clientX / t - 0.5), (a = L.clientY / n - 0.5));
    }));
  let B = () =>
    (select(".clock").textContent = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Manila",
    }).format(new Date()));
  (B(),
    setInterval(B, 3e4),
    (location.hash === "#district" ||
      (requestedPage === "district" && location.hash !== "#pier")) &&
      ((f = 1), E(!0), _.recall()),
    y(),
    requestAnimationFrame(v));
}
