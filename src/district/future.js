import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  TorusGeometry,
  Vector3,
  CanvasTexture,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const { sin, cos, PI } = Math,
  TAU = PI * 2;
const ceramic = 0xe1f3fe,
  steel = 0x6d90ab,
  dark = 0x112440,
  carbon = 0x06112a,
  cyan = 0x38faff,
  amber = 0xff983c,
  ice = 0xe3ffff,
  coral = 0xff572b;

// Assemble the hard surfaces once. Each finished set has one opaque draw
// and one illuminated draw, irrespective of the number of inlaid strips.
function assembly(parent, enamel, light) {
  const rigid = [],
    led = [];
  const axis = new Vector3(0, 1, 0);
  const placement = new Object3D();
  function place(geometry, c, x, y, z, rx = 0, ry = 0, rz = 0, dir = null) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    placement.position.set(x, y, z);
    placement.rotation.set(rx, ry, rz, "YXZ");
    if (dir) placement.quaternion.setFromUnitVectors(axis, dir);
    placement.updateMatrix();
    g.applyMatrix4(placement.matrix);
    const color = new Color(c);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    g.setAttribute("color", new BufferAttribute(colors, 3));
    (c === cyan || c === amber || c === ice ? led : rigid).push(g);
  }
  const block = (c, x, y, z, w, h, d, r = 0, yaw = 0) =>
    place(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d), c, x, y, z, 0, yaw);
  const drum = (c, x, y, z, r, h, top = r, n = 18) =>
    place(new CylinderGeometry(top, r, h, n), c, x, y, z);
  const link = (c, p, q, r, top = r, n = 6) => {
    const a = new Vector3(...p),
      b = new Vector3(...q);
    const v = b.clone().sub(a);
    a.lerp(b, 0.5);
    place(new CylinderGeometry(top, r, v.length(), n), c, a.x, a.y, a.z, 0, 0, 0, v.normalize());
  };
  const hoop = (c, x, y, z, r, w, tilt = 0, roll = 0, arc = TAU, yaw = 0) =>
    place(
      new TorusGeometry(r, w, 5, Math.ceil((48 * arc) / TAU), arc),
      c,
      x,
      y,
      z,
      PI / 2 + tilt,
      yaw,
      roll,
    );
  function finish() {
    for (const [parts, material] of [
      [rigid, enamel],
      [led, light],
    ]) {
      if (!parts.length) continue;
      const mesh = new Mesh(mergeGeometries(parts), material);
      mesh.castShadow = mesh.receiveShadow = parts === rigid;
      parent.add(mesh);
      parts.length = 0;
    }
  }
  return { block, drum, link, hoop, place, finish };
}

// A cylindrical facade with view-dependent sky reflections, narrow mullions,
// and individually lit offices. One surface replaces hundreds of window boxes.
function curtainWall(night) {
  const glass = new MeshStandardMaterial({ vertexColors: true, roughness: 0.21, metalness: 0.32 });
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.night = night;
    shader.vertexShader =
      "varying vec2 facade;\n" +
      shader.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n facade=uv;");
    shader.fragmentShader =
      "varying vec2 facade;uniform float night;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
      vec2 pane=facade*vec2(32.,1.);
      vec2 cell=floor(pane);
      float key=fract(sin(dot(cell,vec2(11.3,72.73)))*4375.6);
      vec2 f=abs(fract(pane)-.5);
      float mask=(1.-smoothstep(.39,.48,f.x))*(1.-smoothstep(.31,.46,f.y));
      float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
      vec3 sky=vec3(.06,.47,.67)*(.25+rim)*mix(1.,.32,night);
      vec3 office=mix(vec3(.21,.91,1.),vec3(1.,.55,.24),step(.895,key));
      totalEmissiveRadiance+=mask*(sky*(.16+.84*key)+office*night*step(.72,key)*.81);
      diffuseColor.rgb*=.48+.52*mask;`,
      );
  };
  return glass;
}

function skyline(parent, surface, light, night) {
  const { block, drum, link, hoop, finish } = assembly(parent, surface, light);
  const walls = assembly(parent, curtainWall(night), light);
  function tower(x, z, floors, r, flare, accent) {
    const h = floors * 0.51,
      roof = 0.31 + h;
    const skin = new CylinderGeometry(r * flare, r, h, 32, 1, true);
    const uv = skin.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setY(j, uv.getY(j) * floors);
    walls.place(skin, 0x145171, x, 0.31 + h * 0.5, z);
    drum(dark, x, 0.43, z, r + 0.15, 0.26);
    for (let i = 0; i <= floors; i += 2) {
      const w = r * (1 + ((flare - 1) * i) / floors);
      drum(i % 6 === 0 ? ceramic : steel, x, 0.32 + i * 0.51, z, w + 0.063, 0.068, w + 0.063, 24);
      if (i % 6 === 0) drum(accent, x, 0.39 + i * 0.51, z, w + 0.041, 0.061, w + 0.041, 24);
    }
    for (let i = 0; i < 4; i++) {
      const a = PI * 0.5 * i + 0.61;
      const point = (f, extra) => [
        x + sin(a) * (r * (1 + (flare - 1) * f) + extra),
        0.32 + h * f,
        z + cos(a) * (r * (1 + (flare - 1) * f) + extra),
      ];
      link(ceramic, point(0, 0), point(1, 0), 0.131, 0.069);
      link(accent, point(0.12, 0.115), point(0.96, 0.081), 0.027);
    }
    drum(steel, x, roof - 0.1, z, r * flare, 0.27, r * flare + 0.16, 24);
    drum(ceramic, x, roof + 0.06, z, r * flare + 0.17, 0.13, r * flare + 0.17, 24);
    drum(dark, x, roof + 0.15, z, r * flare + 0.09, 0.084, r * flare + 0.09, 24);
    hoop(accent, x, roof + 0.19, z, r * flare, 0.053);
    if (floors === 15) return;
    drum(ceramic, x, roof + 0.23, z, r * flare * 0.61, 0.24, r * flare * 0.47);
    drum(carbon, x, roof + 0.38, z, r * flare * 0.44, 0.08);
    drum(accent, x, roof + 0.425, z, r * flare * 0.3, 0.035);
    if (floors > 8) link(steel, [x, roof + 0.41, z], [x, roof + 1.78, z], 0.083, 0.019);
  }
  for (let j = 0; j < 5; j++) {
    const x = 2.43 + 2.64 * j;
    tower(
      x,
      -15.28,
      [9, 13, 15, 11, 8][j],
      1.066,
      [0.78, 0.94, 1.02, 0.72, 0.91][j],
      j % 2 ? amber : cyan,
    );
    if (j % 2 === 0) tower(x, -11.6, [4, 6, 7, 4, 5][j], 0.97, 0.86, j === 4 ? amber : cyan);
  }
  // A split mast behind the rooftop garden leaves the lookout camera clear.
  for (const s of [-1, 1]) {
    link(ceramic, [7.71 + s * 2.46, 0.33, -16.74], [7.71 + s * 0.31, 10.51, -17.05], 0.35, 0.089, 8);
    link(cyan, [7.71 + s * 2.45, 0.63, -16.44], [7.71 + s * 0.31, 10.46, -16.94], 0.059, 0.033);
    block(steel, 7.71 + s * 1.32, 4.17, -15.28, 1.22, 0.49, 0.71);
    block(cyan, 7.71 + s * 1.32, 4.22, -14.91, 1.22, 0.079, 0.04);
  }
  drum(dark, 7.71, 10.35, -17, 0.64, 0.46, 0.29);
  drum(cyan, 7.71, 10.36, -17, 0.55, 0.088);
  drum(steel, 7.71, 11.17, -17, 0.106, 1.7, 0.023);
  hoop(steel, 7.71, 10.35, -16.99, 3.05, 0.131, -0.17, 0.16);
  hoop(cyan, 7.71, 10.35, -16.99, 3.165, 0.061, -0.17, 0.16);
  hoop(amber, 7.71, 10.69, -16.99, 2.52, 0.05, 0.29, 0.12, PI * 1.615, 1.53);
  // Clipped observation decks on the western ridge and the cargo breakwater.
  for (const [x, z, level] of [
    [-17.03, -5.49, 1.4],
    [20.8, -5.42, 0.3],
  ]) {
    drum(steel, x, level + 1.4, z, 0.71, 2.9, 0.31);
    drum(cyan, x, level + 2.72, z, 0.44, 0.17);
    drum(ceramic, x, level + 3.17, z, 0.53, 0.68, 1.96, 24);
    drum(dark, x, level + 3.8, z, 1.96, 0.61, 1.8, 24);
    drum(ceramic, x, level + 4.16, z, 1.99, 0.14, 1.62, 24);
    hoop(cyan, x, level + 3.56, z, 1.985, 0.074);
    drum(steel, x, level + 4.26, z, 1.43, 0.12);
    hoop(amber, x, level + 4.33, z, 1.064, 0.063);
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12;
      link(
        ceramic,
        [x + 1.96 * sin(a), level + 3.5, z + 1.96 * cos(a)],
        [x + 1.82 * sin(a), level + 4.11, z + 1.82 * cos(a)],
        0.054,
      );
    }
  }
  finish();
  walls.finish();
}

// Elevated line, suspended bridges, and insets around the existing stops.
function infrastructure(root, surface, light, road, rail) {
  const { block, link, hoop, drum, finish } = assembly(root, surface, light);
  function edge(route, count, off, dy, paint) {
    for (const s of [-1, 1]) {
      let last = null;
      for (let i = 0; i <= count; i++) {
        const p = route.getPointAt(i / count),
          v = route.getTangentAt(i / count);
        const next = [p.x + s * off * v.z, p.y + dy, p.z - s * off * v.x];
        if (last) link(paint, last, next, 0.028, 0.028, 4);
        last = next;
      }
    }
  }
  edge(rail, 55, 0.389, -0.015, cyan);
  edge(road, 80, 0.421, 0.046, cyan);
  for (const s of [-1, 1]) {
    const x = s * 12.18,
      z = s < 0 ? 2 : 1.5;
    for (const side of [-1, 1]) {
      link(cyan, [x, 0.86, z + side * 0.785], [x, 4.26, z + side * 0.323], 0.041);
      link(ice, [x, 4.25, z + side * 0.24], [x + s * 2.37, 0.63, z + side * 0.72], 0.025);
    }
    block(steel, x, 4.25, z, 0.26, 0.18, 0.82);
    block(amber, x, 4.36, z, 0.19, 0.102, 0.71);
    for (const dir of [-1, 1]) {
      block(cyan, 0.95 * s, 0.35, dir * 2.15, 0.035, 0.04, 2.38);
      block(ice, 4.53 * s, 0.323, dir * 3.79, 7.36, 0.038, 0.042);
    }
  }
  function trim(x, y, z, w, d, c) {
    for (const s of [-1, 1]) {
      block(c, x, y, z + s * d * 0.5, w, 0.06, 0.05);
      block(c, x + s * w * 0.5, y, z, 0.05, 0.06, d);
    }
  }
  for (const [x, y, z, w, d, c] of [
    [-5.98, 1.49, 1.97, 2.83, 1.86, amber],
    [-3.14, 2.21, 2.09, 1.52, 1.66, cyan],
    [4.06, 1.55, 2.16, 2.97, 2.16, cyan],
    [-6.17, 3.37, -2.42, 1.93, 1.79, cyan],
    [-3.66, 2.53, -2.31, 1.65, 1.91, ice],
    [4.83, 0.482, -2.18, 4.55, 2.75, amber],
    [-16.5, 0.342, 4.07, 3.74, 2.16, amber],
    [5.1, 2.305, -9.8, 4.39, 1.06, cyan],
  ])
    trim(x, y, z, w, d, c);
  for (const x of [-6.17, -3.66]) {
    const high = x === -6.17,
      y = high ? 3.37 : 2.53,
      z = high ? -2.42 : -2.31;
    for (const s of [-1, 1]) {
      const xx = x + s * (high ? 0.93 : 0.78);
      block(ceramic, xx, (y + 0.46) * 0.5, z, 0.22, y - 0.42, 0.28);
      block(cyan, xx + 0.113 * s, (y + 0.46) * 0.5, z, 0.026, y - 0.56, 0.068);
    }
    hoop(cyan, x, y + 0.44, z, high ? 0.82 : 0.65, 0.039);
  }
  // Extend the existing contact beacon without covering the sign or beam.
  for (const h of [2.56, 3.41]) hoop(cyan, 9.28, h, 5.25, 0.77, 0.045);
  for (let s of [-1, 1]) {
    block(cyan, 4.05 + 1.48 * s, 2.4, 2.38, 0.036, 1.58, 0.079);
    block(amber, 24.66 + s * 1.2, 4.36, 5.4, 0.091, 0.05, 8.19);
  }
  for (let j = 0; j < 5; j++) {
    const x = -24.1 + j * 2.01,
      z = -0.41;
    const h = j % 2 ? 0.9 : 1.62;
    block(j % 2 ? amber : cyan, x, 0.26 + h, z + 0.928, 1.7, 0.073, 0.041);
    block(ice, x, 0.26 + h - 0.06, z - 0.927, 1.7, 0.051, 0.039);
  }
  for (let i = 0; i < 3; i++) {
    const x = 23.3 + i * 1.51;
    hoop(amber, x, 2.59, -3.6, 0.688, 0.046);
    hoop(cyan, x, 1.12, -3.6, 0.688, 0.035);
  }
  for (const x of [17.6, 20.86]) {
    block(ice, x, 1.634, 4.868, 2.96, 0.049, 0.041);
    block(cyan, x, 2.168, 3.74, 3.21, 0.094, 0.18);
  }
  // Radar platform on the western hillside.
  drum(dark, -17.03, 5.82, -5.49, 0.59, 0.33);
  hoop(cyan, -17.03, 6.01, -5.49, 0.48, 0.037);
  finish();
}

function droneModel(surface, light, small = false) {
  const pod = new Group();
  const { block, link, drum, hoop, finish } = assembly(pod, surface, light);
  block(ceramic, 0, 0, 0, 1.97, 1.38, 1.49, 0.52);
  block(dark, 0, 0.005, 0.391, 1.963, 1.18, 0.934, 0.443);
  block(carbon, 0, 0.014, 0.569, 1.839, 1.067, 0.65, 0.321);
  block(dark, 0, 0.035, -0.689, 1.32, 0.48, 0.175, 0.081);
  block(cyan, 0, 0.035, -0.78, 0.96, 0.09, 0.03);
  drum(dark, 0, -0.688, 0, 0.405, 0.24, 0.681);
  drum(cyan, 0, -0.826, 0, 0.338, 0.068, 0.414);
  for (const s of [-1, 1]) {
    block(small ? amber : cyan, s * 0.36, 0.054, 0.9, 0.177, 0.435, 0.108, 0.051);
    block(coral, s * 0.58, -0.216, 0.868, 0.162, 0.059, 0.062, 0.028);
    link(steel, [s * 0.718, 0.49, -0.134], [s * 0.824, 0.923, -0.264], 0.046, 0.029);
    block(amber, s * 0.824, 0.934, -0.264, 0.102, 0.12, 0.098, 0.046);
    link(dark, [s * 0.835, 0.014, 0], [s * 1.142, 0.014, 0], 0.418, 0.32, 12);
    link(coral, [s * 1.089, 0.014, 0], [s * 1.21, 0.014, 0], 0.344, 0.279, 12);
    link(ice, [s * 1.205, 0.014, 0], [s * 1.23, 0.014, 0], 0.219, 0.195, 12);
    link(steel, [s * 0.66, -0.27, 0], [s * 1.62, -0.44, -0.23], 0.152, 0.11);
    drum(ceramic, s * 1.55, -0.453, -0.215, 0.339, 0.36, 0.481, 12);
    drum(dark, s * 1.55, -0.236, -0.215, 0.437, 0.09, 0.36, 12);
    drum(cyan, s * 1.55, -0.647, -0.215, 0.246, 0.103, 0.34, 12);
    if (!small) hoop(cyan, s * 1.55, -0.193, -0.215, 0.317, 0.036);
  }
  finish();
  return pod;
}

// Downwash and beacon halos use a single small gradient texture. No scene
// copy or full-screen bloom pass is needed on a mobile GPU.
function glowMap() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const pen = c.getContext("2d"),
    g = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [d, a] of [
    [0, 1],
    [0.16, 0.65],
    [0.46, 0.21],
    [1, 0],
  ])
    g.addColorStop(d, "rgba(255,255,255," + a + ")");
  pen.fillStyle = g;
  pen.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function createFuture(root, road, rail, low) {
  const surface = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.24 });
  const light = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const night = { value: 0 },
    time = { value: 0 };
  // Moving guide lights travel the length of the viaduct and coastal road.
  // Their phase runs on the same clock as traffic, including reduced motion.
  light.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader =
      "varying vec3 world;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n world=(modelMatrix*vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      "varying vec3 world; uniform float time;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      if(world.y < 1.45 && (abs(world.z)<2.65 || abs(world.z+9.1)<.61)){
        float trace=fract((world.x+world.z*.13)*.128 - time*.51);
        float wave=smoothstep(.75,.99,trace);
        diffuseColor.rgb=mix(diffuseColor.rgb*.61,vec3(.9,1.,1.),wave);
      }`,
      );
  };
  skyline(root, surface, light, night);
  infrastructure(root, surface, light, road, rail);
  const guide = droneModel(surface, light);
  root.add(guide);
  guide.scale.setScalar(1.29);
  const courier = droneModel(surface, light, true);
  const fleet = Array.from({ length: low ? 2 : 4 }, (_, i) => {
    const unit = i ? courier.clone() : courier;
    unit.scale.setScalar(i === 0 ? 0.48 : 0.34);
    root.add(unit);
    return unit;
  });
  const glow = new MeshBasicMaterial({
    map: glowMap(),
    color: cyan,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const disc = new PlaneGeometry(1, 1);
  function halo(x, y, z, size, flat = false) {
    const node = new Mesh(disc, glow);
    node.position.set(x, y, z);
    node.scale.setScalar(size);
    if (flat) node.rotation.x = -PI / 2;
    root.add(node);
    return node;
  }
  const tip = halo(7.71, 12.02, -17, 2.25);
  const hover = halo(0, -0.282, 0, 5.94, true);
  const engine = halo(0, 0, 0, 2.16);
  const ripple = new Mesh(
    new RingGeometry(0.96, 1, 48),
    new MeshBasicMaterial({
      color: cyan,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  ripple.rotation.x = -PI / 2;
  root.add(ripple);
  const orbit = new Group();
  orbit.position.set(7.71, 10.35, -16.99);
  orbit.rotation.x = -0.17;
  root.add(orbit);
  const track = assembly(orbit, surface, light);
  for (const sign of [-1, 1]) {
    track.block(ice, 3.18 * sign, 0, 0, 0.265, 0.214, 0.783, 0.103);
    track.block(amber, 3.18 * sign, 0.148, 0, 0.145, 0.085, 0.472);
  }
  track.finish();
  const screen = new Vector3();
  const pointer = { x: 0, y: 0, active: false };
  let gaze = 0,
    nod = 0;
  const routes = [
    [-17, 1, 5, 5.07],
    [19, 1, 8, 6.94],
    [5, -6.6, 6, 5.49],
    [-3, -3, 6, 5.04],
  ];
  function update(t, dt, level, camera, mode, reduce) {
    if (reduce) t = 0;
    night.value = [0.22, 0.1, 0.61, 1][level];
    time.value = t;
    const pulse = 0.5 + 0.5 * sin(t * 2.54);
    light.color.setScalar(0.91 + 0.33 * night.value + 0.11 * pulse);
    glow.opacity = 0.51 + night.value * 0.47;
    tip.quaternion.copy(camera.quaternion);
    tip.scale.setScalar(2.11 + 1.18 * pulse);
    orbit.rotation.y = t * 0.38;
    // Patrol above open water. The stabilised face follows the map view
    // and tracks a nearby pointer without taking any of its input events.
    const p = guide.position;
    p.set(4 + 2.85 * sin(0.29 * t), 2.53 + 0.19 * sin(2 * t), 14.36 + 0.72 * sin(0.43 * t));
    // Leave clearance above the skiff's chase camera.
    if (mode === "banca") p.y += 3.9;
    screen.copy(p).project(camera);
    const dx = pointer.x - screen.x,
      dy = pointer.y - screen.y;
    const interest = pointer.active && !mode && !reduce ? Math.max(0, 1 - Math.hypot(dx, dy)) : 0;
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 6);
    gaze += ease * (interest * dx * 2.48 - gaze);
    nod += ease * (interest * (0.31 - dy * 1.2) - nod);
    const yaw = Math.atan2(camera.matrixWorld.elements[8], camera.matrixWorld.elements[10]);
    guide.rotation.set(
      -0.34 + nod + 0.049 * sin(2 * t),
      yaw + gaze + 0.22 * sin(t * 0.94),
      -0.085 * cos(0.87 * t),
      "YXZ",
    );
    engine.position.copy(p);
    engine.position.y -= 1.18;
    engine.quaternion.copy(camera.quaternion);
    hover.position.set(p.x, -0.275, p.z);
    const wave = (t * 0.69 + 0.26) % 1;
    ripple.position.set(p.x, -0.263, p.z);
    ripple.scale.setScalar(0.86 + 1.89 * wave);
    ripple.material.opacity = (1 - wave) * 0.68;
    fleet.forEach((unit, j) => {
      const a = t * (0.27 + 0.03 * j) + j * 2.25;
      const [x, z, r, y] = routes[j];
      unit.position.set(x + r * sin(a), y + 0.34 * cos(3 * a), z + 2.41 * cos(a));
      unit.rotation.set(0.09, Math.atan2(r * cos(a), -2.41 * sin(a)), -0.15 * sin(a), "YXZ");
    });
  }
  return { pointer, update };
}
