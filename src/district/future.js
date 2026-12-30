import { surveyor } from "./mobility.js";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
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
const ceramic = 0xb9c5c7,
  steel = 0x667784,
  ink = 0x111c24,
  carbon = 0x06112a,
  cyan = 0x73cbdd,
  amber = 0xff984e,
  ice = 0xc4ecff;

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
  return { block, link, hoop, finish };
}

// Glass uses metres rather than UVs per building. Adjacent floors share the same
// pitch across short shopfronts and tall towers, even on tapered faces.
function curtainWall(night, time) {
  const glass = new MeshStandardMaterial({ roughness: 0.22, metalness: 0.31, vertexColors: true });
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.night = night;
    shader.uniforms.time = time;
    shader.vertexShader =
      "varying vec3 panel;varying vec3 site;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
  panel=vec3(uv,position.y);site=position;`,
      );
    shader.fragmentShader =
      "varying vec3 panel; varying vec3 site; uniform float night,time;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
   vec2 unit=panel.xy;
   vec2 cell=floor(unit);
   vec2 v=abs(fract(unit)-.5);
   vec2 aa=min(vec2(.25),fwidth(unit)*.36);
   vec2 interior=1.-smoothstep(vec2(.446,.373)-aa,vec2(.486,.466)+aa,v);
   float pane=interior.x*interior.y;
   float sort=fract(sin(dot(cell,vec2(31.43,9.718)))*4594.53);
   float batch=fract(sin(dot(floor(cell/vec2(3.,1.)),vec2(14.27,73.63)))*3523.007);
   float shade=.18+.38*sort+.44*batch;
   vec3 incident=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
   vec3 reflected=inverseTransformDirection(reflect(-incident,normal),viewMatrix);
   float fresnel=pow(1.-abs(dot(normal,incident)),3.);
   float horizon=smoothstep(-.4,.26,reflected.y+.06*sin(site.x*3.1+site.z*.51));
   float reflection=.18+.42*horizon+.21*fresnel+.15*sin(site.y*.42+reflected.x*5.);
   vec3 blue=mix(vec3(.033,.083,.125),vec3(.32,.5,.59),horizon);
   vec3 shine=blue*reflection*(.24+.43*shade)*(1.-.73*night);
   float office=step(.76,batch*.72+sort*.28+.038*sin(time*.31+cell.y));
   vec3 warm=mix(vec3(1.,.584,.274),vec3(.51,.799,1.),step(.591,sort));
   float floorLight=smoothstep(.28,.395,fract(unit.y))*(1.-smoothstep(.71,.81,fract(unit.y)));
   totalEmissiveRadiance+=pane*(shine + office*warm*(.14+1.34*night)*(.26+.65*floorLight));
   diffuseColor.rgb*=.15+.85*pane;
   `,
      );
  };
  return glass;
}

// Thin curtain walls wrap a stack of chamfered floor plates. Their offsets form
// setbacks, cantilevers and full-height external structural fins.
function skyline(parent, surface, light, night, time) {
  const { block, link, hoop, finish } = assembly(parent, surface, light);
  const bronze = 0x92755d,
    pearl = 0xb9c1c4,
    basalt = 0x26333b;
  const positions = [],
    normals = [],
    uv = [],
    colors = [];
  const vec = (x, y, z) => new Vector3(x, y, z);
  function pane(p, q, r, s, col, seed) {
    const normal = q.clone().sub(p).cross(s.clone().sub(p)).normalize(),
      c = new Color(col);
    const columns = Math.max(1, Math.round(p.distanceTo(q) / 0.185));
    const rows = Math.max(1, Math.round((s.y - p.y) / 0.285));
    for (const [point, u, v] of [
      [p, 0, 0],
      [q, 1, 0],
      [r, 1, 1],
      [p, 0, 0],
      [r, 1, 1],
      [s, 0, 1],
    ]) {
      positions.push(...point.toArray());
      normals.push(...normal.toArray());
      colors.push(...c.toArray());
      uv.push(seed + columns * u, rows * v);
    }
  }
  function tower(x, z, y, w, d, h, style = 0, lean = 0, ratio = 1, roof = true) {
    const rib = [steel, pearl, bronze, steel][style],
      trim = [ice, cyan, amber, ice][style];
    const glass = [0x203644, 0x223c47, 0x393734, 0x23303c][style];
    const polygon = [
      [-0.36, 0.5],
      [0.36, 0.5],
      [0.5, 0.34],
      [0.5, -0.34],
      [0.36, -0.5],
      [-0.36, -0.5],
      [-0.5, -0.34],
      [-0.5, 0.34],
    ];
    function perimeter(i, t) {
      const [a, b] = polygon[i % 8],
        r = 1 + (ratio - 1) * t;
      return vec(x + a * w * r + lean * t, y + t * h, z + b * d * r);
    }
    const high = h > 3;
    for (let i = 0; i < 8; i++) {
      const a = perimeter(i, 0),
        b = perimeter(i + 1, 0),
        c = perimeter(i + 1, 1),
        e = perimeter(i, 1);
      pane(a, b, c, e, glass, Math.floor(x * 71 + z * 17) + i * 23);
      if (high || i % 2 === 0)
        link(rib, a.toArray(), e.toArray(), high ? 0.042 : 0.022, high ? 0.028 : 0.022, 4);
      if (i % 2 === 0 && high) {
        const strips = style === 3 ? 5 : style === 1 ? 2 : 0;
        for (let j = 0; j < strips; j++) {
          const t = (j + 1) / (strips + 1);
          link(rib, a.clone().lerp(b, t).toArray(), e.clone().lerp(c, t).toArray(), 0.019, 0.02, 4);
        }
        if (i === 0 || i === 2)
          link(trim, a.clone().lerp(e, 0.36).toArray(), e.toArray(), 0.024, 0.024, 4);
      }
    }
    const cx = x + lean,
      H = y + h,
      W = w * ratio,
      D = d * ratio;
    block(basalt, x, y + 0.064, z, w + 0.035, 0.13, d + 0.035);
    block(rib, cx, H, z, W + 0.043, 0.063, D + 0.045);
    block(carbon, cx, H + 0.038, z, W * 0.93, 0.035, D * 0.94);
    if (high) {
      for (let j = 1; j < h / 1.61; j++) {
        const f = (j * 1.61) / h;
        if (f > 0.93) continue;
        const r = 1 + (ratio - 1) * f;
        block(
          style === 2 ? bronze : basalt,
          x + lean * f,
          y + h * f,
          z,
          w * r + 0.033,
          0.065,
          d * r + 0.033,
        );
      }
      for (const side of [-1, 1]) {
        const xx = cx + side * W * 0.438;
        block(rib, xx, H - 0.04, z, 0.057, 0.24, D * 0.94);
        block(trim, xx, H + 0.088, z, 0.038, 0.025, D * 0.61);
      }
      block(ink, cx, H - 0.18, z, W + 0.026, 0.13, D + 0.024);
      block(trim, cx, H - 0.15, z + D * 0.513, W * 0.71, 0.022, 0.03);
    }
    if (roof) {
      block(basalt, cx - W * 0.09, H + 0.13, z, W * 0.43, 0.178, D * 0.45);
      for (let j = 0; j < 4; j++)
        block(rib, cx - W * 0.09, H + 0.24, z + D * (j - 1.5) * 0.089, W * 0.4, 0.049, D * 0.047);
      if (h > 3.5) {
        const xx = cx + W * 0.26;
        link(rib, [xx, H, z], [xx, H + h * 0.162, z], 0.053, 0.012);
        block(amber, xx, H + h * 0.162, z, 0.048, 0.042, 0.048);
        block(steel, xx - 0.1, H + 0.163, z, 0.08, 0.29, 0.23);
      }
    }
  }
  // The north shore. The roof garden has an unobstructed view to the south.
  for (const spec of [
    [1.68, -14.86, 0.32, 1.64, 1.51, 5.11, 3, 0.31, 0.81],
    [3.78, -14.69, 0.32, 1.76, 1.86, 7.89, 2, 0.48, 0.85],
    [5.54, -15.74, 0.32, 1.36, 2.34, 9.1, 0, 0.43, 0.58],
    [7.71, -15.28, 0.32, 2.32, 2.12, 7.79, 1, 0, 1, false],
    [9.77, -15.6, 0.32, 1.54, 1.81, 8.42, 3, -0.24, 0.8],
    [11.78, -14.92, 0.32, 1.78, 2.05, 6.27, 2, 0.41, 0.91],
    [13.97, -14.36, 0.32, 1.38, 1.38, 4.65, 1, -0.13, 0.85],
    [2.29, -11.91, 0.31, 1.68, 1.59, 2.32, 1],
    [4.61, -11.91, 0.31, 2.15, 1.6, 3.66, 0, -0.21, 0.92],
    [7.49, -11.98, 0.31, 2.27, 1.49, 3.24, 3],
    [10.24, -11.86, 0.31, 1.82, 1.64, 4.29, 1, 0.19, 0.74],
    [12.85, -11.91, 0.31, 2.1, 1.68, 2.67, 2],
    [6.44, -17.24, 0.25, 1.45, 1.42, 10.48, 1, 0.29, 0.72],
    [8.22, -17.3, 0.25, 1.71, 1.36, 11.12, 0, -0.35, 0.76],
    [9.6, -17.03, 0.21, 0.67, 1.28, 7.6, 2],
    [4.4, -16.71, 0.23, 1.21, 1.16, 4.47, 1],
    [11.54, -16.72, 0.2, 1.36, 0.73, 5.13, 3],
  ])
    tower(...spec);
  // Cantilevered observation ring with a suspended, slowly orbiting signal array.
  for (const s of [-1, 1]) {
    link(steel, [7.71 + s * 1.52, 7.95, -16.95], [7.71 + s * 2.91, 10.35, -16.99], 0.102, 0.047);
    block(steel, 7.71 + s * 2.38, 5.8, -15.17, 3.15, 0.49, 0.51);
    block(ice, 7.71 + s * 2.38, 5.66, -14.9, 3.15, 0.023, 0.021);
  }
  hoop(steel, 7.71, 10.35, -16.99, 3.05, 0.09, -0.17);
  hoop(ice, 7.71, 10.35, -16.99, 3.13, 0.023, -0.17);
  hoop(steel, 7.71, 10.18, -16.99, 3.06, 0.036, -0.17);
  link(steel, [7.71, 10.55, -17], [7.71, 12.42, -17], 0.139, 0.024);
  // The western slopes contain a terraced residential district, arranged around a civic spire.
  for (let i = 0; i < 5; i++) {
    const x = -24.65 + 1.85 * i;
    tower(x, -3.83, 1.56, 1.58, 1.53, [3.84, 2.37, 5.64, 4.4, 2.96][i], i % 4, 0.16, 0.91);
    tower(
      x + 0.27,
      -5.47,
      1.24,
      1.29,
      1.27,
      [1.99, 4.15, 7.41, 5.17, 3.35][i],
      (i + 1) % 4,
      -0.21,
      0.78,
    );
    tower(-24.1 + i * 2.01, -0.41, 0.27, 1.82, 1.79, [1.51, 2.09, 1.21, 2.38, 1.76][i], i % 4);
  }
  for (let i = 0; i < 4; i++) tower(-24 + 1.49 * i, 3.86, 0.26, 1.34, 1.3, i % 2 ? 1.76 : 1.21, i % 3);
  tower(-14.94, -0.1, 0.26, 1.51, 1.59, 1.66, 2);
  tower(-25.46, -1.89, 0.3, 0.81, 0.99, 3.29, 3, -0.14, 0.83);
  tower(-15.77, -3.47, 1.22, 1.22, 1.48, 3.37, 1);
  block(steel, -20.29, 4.72, -4.61, 4.28, 0.42, 0.55);
  block(amber, -20.29, 4.61, -4.33, 4.23, 0.038, 0.015);
  // Logistics campus behind the working cargo yard.
  for (let j = 0; j < 5; j++) {
    tower(
      17.72 + j * 1.31,
      -4.94,
      0.31,
      1.16,
      1.11,
      [1.88, 4.19, 5.62, 6.81, 3.28][j],
      j % 4,
      -0.13,
      0.88,
    );
  }
  tower(24.58, -1.37, 0.31, 2.46, 1.42, 3.13, 0);
  tower(22.66, -0.65, 0.31, 0.96, 1.14, 2.46, 2);
  tower(26.54, -1.21, 0.31, 0.8, 1.11, 2.17, 1);
  // Research outpost, tide stations and the pier. Leave the center of each activity free.
  tower(-10.94, -10.85, 1.1, 1.48, 1.19, 1.59, 0);
  tower(-10.18, 11.33, 0.15, 1.76, 1.22, 1.06, 2);
  tower(-11.66, 11.28, 0.15, 0.99, 1.04, 0.78, 1);
  tower(16.59, 12.2, 0.16, 0.9, 0.87, 1.36, 0);
  tower(15.46, 12.17, 0.15, 0.67, 0.69, 0.77, 2);
  // Harbor command and mail hub, set back from street signs and entrances.
  tower(-6.16, -2.54, 3.38, 1.7, 1.49, 2.34, 1, 0.18, 0.81);
  tower(-3.69, -2.43, 2.55, 1.47, 1.44, 1.42, 2);
  tower(-4.98, -2.91, 0.33, 0.59, 1.25, 4.83, 3);
  tower(-5.82, 1.66, 1.69, 2.31, 1.02, 0.76, 0);
  tower(-3.14, 1.78, 2.41, 1.14, 0.95, 0.58, 2);
  tower(4.01, 1.78, 1.74, 2.52, 0.97, 1.04, 3);
  // Stadium ribs follow the bowl without closing its roof.
  for (const side of [-1, 1]) {
    const x = 4.83 + side * 2.19;
    for (let j = 0; j <= 10; j++) {
      const z = -3.32 + j * 0.229;
      link(
        steel,
        [x, 0.479, z],
        [x - side * 0.327, 1.12 + 0.27 * sin((j * PI) / 10), z],
        0.022,
        0.027,
        4,
      );
    }
    block(steel, x - side * 0.18, 0.68, -2.17, 0.21, 0.57, 2.49);
    link(ice, [x - side * 0.33, 1.1, -3.32], [x - side * 0.33, 1.1, -1.03], 0.019);
  }
  // Floating service pontoons with vented decks in protected water.
  for (const [x, z, w] of [
    [-20, 6.8, 6.6],
    [4.35, 6.41, 4.12],
    [21.5, 5.93, 7.7],
    [-5.3, 6.14, 3.62],
    [19, 10.95, 2.51],
  ]) {
    block(basalt, x, -0.139, z, w, 0.48, 0.65);
    block(steel, x, 0.122, z, w + 0.05, 0.049, 0.68);
    block(ink, x, 0.162, z, w * 0.95, 0.039, 0.47);
    for (let i = 0; i < Math.floor(5 * w); i++) {
      const a = x - w * 0.45 + i * 0.184;
      block(i % 9 === 0 ? amber : steel, a, 0.194, z, 0.026, 0.022, 0.402);
    }
  }
  const facade = new BufferGeometry();
  for (const [key, data, channels] of [
    ["position", positions, 3],
    ["normal", normals, 3],
    ["uv", uv, 2],
    ["color", colors, 3],
  ])
    facade.setAttribute(key, new Float32BufferAttribute(data, channels));
  const envelope = new Mesh(facade, curtainWall(night, time));
  envelope.castShadow = envelope.receiveShadow = true;
  parent.add(envelope);
  finish();
}

function infrastructure(root, surface, light, road) {
  const { block, link, hoop, finish } = assembly(root, surface, light);
  function edge(route, count, off, dy, paint) {
    for (const s of [-1, 1]) {
      let last = null;
      for (let i = 0; i <= count; i++) {
        const p = route.getPointAt(i / count),
          v = route.getTangentAt(i / count);
        const next = [p.x + s * off * v.z, p.y + dy, p.z - s * off * v.x];
        if (last) link(paint, last, next, 0.012, 0.012, 4);
        last = next;
      }
    }
  }
  edge(road, 80, 0.494, 0.049, ice);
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
    [5.1, 2.71, -9.9, 4.72, 1.1, cyan],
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
  for (let i = 0; i < 3; i++) {
    const x = 23.3 + i * 1.51;
    hoop(amber, x, 2.59, -3.6, 0.688, 0.046);
    hoop(cyan, x, 1.12, -3.6, 0.688, 0.035);
  }
  for (const x of [17.6, 20.86]) {
    block(ice, x, 1.634, 4.868, 2.96, 0.049, 0.041);
    block(cyan, x, 2.168, 3.74, 3.21, 0.094, 0.18);
  }
  finish();
}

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

export function createFuture(root, road, low) {
  const surface = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.24 });
  const light = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const night = { value: 0 },
    time = { value: 0 };
  // Moving guide lights travel the length of the coastal road.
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
      if(world.y < 1.45 && (abs(world.z)<2.65)){
        float trace=fract((world.x+world.z*.13)*.128 - time*.51);
        float wave=smoothstep(.75,.99,trace);
        diffuseColor.rgb=mix(diffuseColor.rgb*.61,vec3(.9,1.,1.),wave);
      }`,
      );
  };
  skyline(root, surface, light, night, time);
  infrastructure(root, surface, light, road);
  const guide = surveyor();
  root.add(guide);
  guide.scale.setScalar(0.94);
  const courier = surveyor();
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
  const tip = halo(7.71, 12.42, -17, 2.25);
  const hover = halo(0, -0.282, 0, 4.16, true);
  const engine = halo(0, 0, 0, 1.17);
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
    light.color.setScalar(0.75 + 0.54 * night.value + 0.11 * pulse);
    glow.opacity = 0.36 + night.value * 0.35;
    tip.quaternion.copy(camera.quaternion);
    tip.scale.setScalar(2.11 + 1.18 * pulse);
    orbit.rotation.y = t * 0.38;
    // Patrol above open water. The survey craft banks with the map view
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
      0.07 + nod * 0.5 + 0.049 * sin(2 * t),
      yaw + gaze - 0.65 + 0.63 * sin(t * 0.34),
      -0.085 * cos(0.87 * t),
      "YXZ",
    );
    engine.position.copy(p);
    engine.position.y -= 0.33;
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
