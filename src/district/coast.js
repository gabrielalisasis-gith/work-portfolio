import {
  BoxGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  SphereGeometry,
  PlaneGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  Group,
  MeshStandardMaterial,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Vector3,
  Object3D,
  Color,
  DoubleSide,
  CanvasTexture,
  RepeatWrapping,
  CatmullRomCurve3,
  Points,
  PointsMaterial,
  BufferAttribute,
} from "three";

const tau = Math.PI * 2;
const { sin, cos, abs, max, min, sqrt, atan2 } = Math;
const V = (x, y, z) => new Vector3(x, y, z);
const lerp = (a, b, f) => a + (b - a) * f;
const colors = [0xc65434, 0x97724a, 0xd58442, 0x397478, 0x49606b, 0xb54d36];
const cream = 0xffedcb,
  white = 0xfaf5e8,
  ink = 0x223843,
  glass = 0x32637a,
  iron = 0x425561;
const sand = 0xf1cf91,
  grass = 0x699144,
  gold = 0xf8ac31,
  red = 0xd84832,
  blue = 0x317797;
const path = (items, loop = false) =>
  new CatmullRomCurve3(
    items.map((p) => V(...p)),
    loop,
  );
export const road = path([
  [-25, 0.32, 2],
  [-19, 0.32, 2],
  [-15, 0.32, 2],
  [-12, 0.83, 2],
  [-10, 0.54, 2],
  [-8, 0.285, 0.28],
  [-6, 0.285, 0],
  [0, 0.285, 0],
  [6, 0.285, 0],
  [8, 0.29, 0.19],
  [10, 0.49, 1.48],
  [12, 0.95, 1.5],
  [15, 0.4, 1.5],
  [17, 0.33, 1.5],
  [21, 0.33, 1.5],
  [26, 0.33, 1.5],
]);
export const coastRoute = path(
  [
    [2.4, -0.3, 10.5],
    [-5, -0.3, 9.45],
    [-12, -0.3, 7.85],
    [-19, -0.3, 7.8],
    [-26, -0.3, 6.5],
    [-30, -0.3, 1],
    [-30, -0.3, -6],
    [-25, -0.3, -10],
    [-20, -0.3, -10],
    [-17.8, -0.3, -8.1],
    [-14.2, -0.3, -7.4],
    [-12.2, -0.3, -6],
    [-12.18, -0.3, -2],
    [-12.18, -0.3, 4.1],
    [-10.5, -0.3, 7.42],
    [-6.8, -0.3, 8.3],
    [-3.95, -0.3, 10.3],
    [-2.9, -0.3, 13.6],
    [5, -0.3, 14.3],
    [13, -0.3, 9],
    [21, -0.3, 10],
    [29, -0.3, 7],
    [31, -0.3, 1],
    [29, -0.3, -8],
    [23, -0.3, -10],
    [16, -0.3, -8.5],
    [13, -0.3, -4],
    [12.18, -0.3, 1],
    [12, -0.3, 5.5],
    [8.8, -0.3, 9.4],
  ],
  true,
);
export const bayRail = path([
  [0, 0.31, -3.82],
  [0, 0.77, -6.28],
  [0.15, 1.16, -8.29],
  [1.85, 1.34, -9.11],
  [8.8, 1.34, -9.11],
  [14, 1.34, -9.11],
  [16.7, 1.12, -7.3],
  [17.25, 0.48, -4.9],
]);
export const walkRoute = path([
  [-25, 0.33, 2.46],
  [-20, 0.33, 2.46],
  [-17, 0.33, 2.46],
  [-15, 0.33, 2.46],
  [-12, 0.83, 2.46],
  [-10, 0.54, 2.46],
  [-8, 0.33, 0.84],
  [-6, 0.33, 0.62],
  [0, 0.33, 0.62],
  [6, 0.33, 0.62],
  [8, 0.33, 0.79],
  [10, 0.5, 1.99],
  [12, 0.95, 2.03],
  [15, 0.41, 2.03],
  [17, 0.34, 2.03],
  [24, 0.34, 2.03],
  [26, 0.34, 2.03],
]);

// Static details share geometry, material and a draw call per surface type.
function modelKit(low) {
  const block = new BoxGeometry(),
    rock = new DodecahedronGeometry(1),
    tube = new CylinderGeometry(1, 1, 1, low ? 6 : 9);
  const dome = new SphereGeometry(1, low ? 8 : 12, low ? 5 : 7),
    cone = new CylinderGeometry(0.03, 1, 1, 10);
  const light = new MeshBasicMaterial({ color: 0xffdaa1 });
  const panes = new MeshStandardMaterial({ roughness: 0.25, metalness: 0.24 });
  const solid = new MeshLambertMaterial();
  const ground = new MeshStandardMaterial({ roughness: 0.99, vertexColors: true, side: DoubleSide });
  const grain = document.createElement("canvas");
  grain.width = grain.height = 128;
  const ctx = grain.getContext("2d"),
    data = ctx.createImageData(128, 128);
  for (let j = 0; j < data.data.length; j += 4) {
    const val = 177 + Math.random() * 78;
    data.data.set([val, val, val, 255], j);
  }
  ctx.putImageData(data, 0, 0);
  const texture = new CanvasTexture(grain);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  ground.map = texture;
  const shade = document.createElement("canvas");
  shade.width = shade.height = 64;
  const pen = shade.getContext("2d"),
    gradient = pen.createRadialGradient(32, 32, 1, 32, 32, 32);
  gradient.addColorStop(0, "#0b211f9f");
  gradient.addColorStop(0.52, "#0b211f62");
  gradient.addColorStop(1, "#0b211f00");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 64, 64);
  const shadowMat = new MeshBasicMaterial({
    map: new CanvasTexture(shade),
    transparent: true,
    depthWrite: false,
  });
  const flat = new PlaneGeometry();
  const up = V(0, 1, 0),
    obj = new Object3D();
  function kit(parent, partition = false) {
    const entries = new Map();
    function add(geo, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, mat = solid, dir = null) {
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.rotation.set(rx, ry, rz, "YXZ");
      if (dir) obj.quaternion.setFromUnitVectors(up, dir);
      obj.updateMatrix();
      // Partition static scenery by area so a close view culls other islands.
      const cell = partition ? (x < -12 ? "west" : x > 13 ? "port" : z < -8 ? "north" : "bay") : "";
      const key = geo.uuid + mat.uuid + cell;
      if (!entries.has(key)) entries.set(key, { geo, mat, parts: [] });
      entries.get(key).parts.push([obj.matrix.clone(), c]);
    }
    const box = (c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) =>
      add(block, c, x, y, z, w, h, d, rx, ry, rz);
    const windowPane = (c, x, y, z, w, h, d, on = false) =>
      add(block, c, x, y, z, w, h, d, 0, 0, 0, on ? light : panes);
    const pole = (c, x, y, z, r, h) => add(tube, c, x, y, z, r, h, r);
    const beam = (c, a, b, r) => {
      const dir = V(...b).sub(V(...a));
      const p = V(...a).lerp(V(...b), 0.5);
      add(tube, c, p.x, p.y, p.z, r, dir.length(), r, 0, 0, 0, solid, dir.normalize());
    };
    const blob = (c, x, y, z, r, h = r, d = r) => add(dome, c, x, y, z, r, h, d);
    const stone = (c, x, y, z, r, h = r, d = r) => add(rock, c, x, y, z, r, h, d, 0.1, x * 3, z * 0.2);
    const peak = (c, x, y, z, r, h) => add(cone, c, x, y, z, r, h, r);
    const shadeAt = (x, y, z, w, d) =>
      add(flat, 0xffffff, x, y + 0.009, z, w, d, 1, -Math.PI / 2, 0, 0, shadowMat);
    function finish() {
      for (const { geo, mat, parts } of entries.values()) {
        const batch = new InstancedMesh(geo, mat, parts.length);
        parts.forEach(([matrix, c], i) => {
          batch.setMatrixAt(i, matrix);
          batch.setColorAt(i, new Color(c));
        });
        batch.receiveShadow = batch.castShadow = mat === solid || mat === panes;
        batch.computeBoundingSphere();
        parent.add(batch);
      }
      entries.clear();
      return parent;
    }
    return { box, windowPane, pole, beam, blob, stone, peak, shadeAt, finish };
  }
  return { kit, ground, light };
}
export function createCoastline(scene, { sign, person, animatedSets, low }) {
  const root = new Group();
  scene.add(root);
  const { kit, ground, light } = modelKit(low);
  let seed = 18441;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const group = () => {
    const g = new Group();
    root.add(g);
    return g;
  };
  const staticGeometry = group();
  const { box, windowPane, pole, beam, blob, stone, peak, shadeAt, finish } = kit(staticGeometry, true);
  const fronds = [0x2e632d, 0x508d36, 0x92a338, 0x216348, 0x638b2e];
  const tile = [0xb3462a, 0xcf602f, 0x963e26, 0x42646a, 0x853f34];
  const walls = [0xf7cc87, 0xffedcb, 0xf6dbb7, 0x91c6b6, 0xe4a383, 0xf4f3d9];
  const grey = [0x6a6859, 0x535957, 0x927e66, 0xa69273, 0x706456];
  // Irregular rings give each island a beach, fluted stone cliff and ridgeline.
  function terrain(x, z, rx, rz, rings, rough = 0.05, exponent = 1, phase = 0) {
    const points = [],
      uv = [],
      rgb = [],
      indices = [],
      N = 80;
    rings.forEach(([scale, y, color, relief = 0], r) => {
      for (let j = 0; j < N; j++) {
        const a = (j * tau) / N;
        const w =
          scale *
          (1 +
            rough *
              (0.48 * sin(3 * a + phase) +
                0.34 * sin(7 * a) +
                0.23 * sin(13 * a + 0.3) +
                0.13 * cos(27 * a)));
        const lobes = (q) => Math.sign(q) * abs(q) ** exponent;
        const px = x + rx * w * lobes(cos(a)),
          pz = z + rz * w * lobes(sin(a));
        const h =
          y +
          relief * (0.55 * cos(a * 4 + phase) + 0.25 * sin(a * 7) + 0.15 * cos(19 * a) + 0.05 * rnd());
        points.push(px, h, pz);
        uv.push(px * 0.42 + h * 0.19, pz * 0.42 + h * 0.38);
        rgb.push(...new Color(color).multiplyScalar(0.81 + 0.32 * rnd() + 0.13 * sin(a * 5)).toArray());
        if (r) {
          const i = r * N + j,
            next = r * N + ((j + 1) % N);
          indices.push(i - N, i, next, next, next - N, i - N);
        }
      }
    });
    const geo = new BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute("position", new Float32BufferAttribute(points, 3));
    geo.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const island = new Mesh(geo, ground);
    island.receiveShadow = island.castShadow = true;
    root.add(island);
  }
  function island(x, z, w, d, h = 0.25) {
    terrain(
      x,
      z,
      w,
      d,
      [
        [1.07, -0.62, 0xc58c44],
        [1.01, -0.25, sand],
        [0.975, -0.17, 0xffeda9],
        [0.927, 0.02, sand],
        [0.91, h - 0.1, 0x9a9250],
        [0.88, h, 0xa3bc50],
        [0.6, h, grass],
        [0, h, 0x7f9952],
      ],
      0.066,
      0.55,
      x,
    );
    for (let n = 0; n < 55; n++) {
      const a = rnd() * tau,
        rr = 0.94 + 0.11 * rnd(),
        r = 0.08 + rnd() * 0.27;
      const f = (v) => Math.sign(v) * abs(v) ** 0.55;
      stone(pick(grey), x + rr * w * f(cos(a)), -0.184, z + rr * d * f(sin(a)), r, r * 0.94, r * 0.78);
    }
  }
  function tree(x, y, z, h = 1) {
    pole(0x634d31, x, y + h * 0.26, z, 0.047 * h, 0.56 * h);
    shadeAt(x, y, z, h * 1.38, h * 1.28);
    for (let i = 0; i < 4; i++) {
      const a = i * 2.38,
        r = i === 3 ? 0 : 0.17 * h;
      stone(
        pick(fronds),
        x + r * cos(a),
        y + h * (0.54 + 0.1 * i),
        z + r * sin(a),
        0.28 * h,
        0.31 * h,
        0.27 * h,
      );
    }
  }
  function palm(x, y, z, h = 1.7) {
    const bend = 0.18 * h * sin(x * 7);
    beam(0x98693c, [x, y, z], [x + bend, y + h, z], 0.036 * h);
    shadeAt(x, y, z, h * 0.72, h * 0.94);
    for (let j = 0; j < 8; j++) {
      const a = j * 2.39 + x,
        k = 0.44 * h * (0.8 + 0.24 * rnd()),
        drop = h * (0.04 + 0.2 * rnd());
      const p = [x + bend, y + h, z],
        q = [p[0] + k * 0.49 * cos(a), p[1] + 0.09 * h, z + k * 0.49 * sin(a)];
      beam(pick(fronds), p, q, 0.046 * h);
      const dx = k * 0.55 * cos(a),
        dz = k * 0.55 * sin(a);
      box(
        pick(fronds),
        q[0] + dx * 0.5,
        q[1] - drop * 0.5,
        q[2] + dz * 0.5,
        0.108 * h,
        0.024 * h,
        Math.hypot(k * 0.55, drop),
        Math.PI / 2 - a,
        atan2(drop, k * 0.55),
      );
    }
  }
  function lamp(x, z, y = 0.32) {
    pole(iron, x, y + 0.52, z, 0.022, 1.04);
    pole(ink, x, y + 1.04, z, 0.113, 0.05);
    windowPane(0xffe4a8, x, y + 0.97, z, 0.13, 0.11, 0.13, true);
  }
  function cottage(x, z, width, depth, h, y = 0.29, shop = false) {
    const c = pick(walls),
      roof = pick(tile),
      f = z + depth * 0.5;
    shadeAt(x, y, z, width * 1.9, depth * 1.84);
    box(0x8d7f69, x, y + 0.08, z, width + 0.14, 0.16, depth + 0.17);
    box(c, x, y + h * 0.5, z, width, h, depth);
    const floors = max(1, Math.round(h / 0.85));
    for (let j = 0; j < floors; j++) {
      const Y = y + (h / floors) * (j + 0.55);
      for (let side of [-1, 1]) {
        windowPane(glass, x + side * width * 0.27, Y, f, 0.28 * width, 0.35, 0.035, rnd() < 0.34);
        box(cream, x + side * width * 0.27, Y - 0.203, f, 0.32 * width, 0.045, 0.12);
        windowPane(glass, x + side * width * 0.5, Y, z, 0.04, 0.34, 0.44 * depth, rnd() < 0.3);
      }
      if (j > 0) {
        box(cream, x, Y - 0.37, f + 0.085, width + 0.07, 0.074, 0.33);
        box(ink, x, Y - 0.13, f + 0.235, width, 0.029, 0.032);
        for (let i = -3; i <= 3; i++)
          box(iron, x + (width * i) / 6, Y - 0.247, f + 0.23, 0.025, 0.24, 0.025);
      }
    }
    box(0x673522, x, y + 0.29, f, 0.27, 0.58, 0.04);
    for (let side of [-1, 1]) {
      box(
        roof,
        x,
        y + h + 0.15,
        z + side * depth * 0.27,
        width + 0.32,
        0.09,
        depth * 0.61 + 0.12,
        0,
        side * 0.37,
      );
      for (let j = -4; j <= 4; j++)
        box(
          0xeb9258,
          x + (width * j) / 8,
          y + h + 0.2,
          z + side * depth * 0.27,
          0.027,
          0.022,
          depth * 0.61 + 0.1,
          0,
          side * 0.37,
        );
    }
    box(roof, x, y + h + 0.17 + depth * 0.112, z, width + 0.34, 0.12, 0.13);
    if (shop)
      for (let j = 0; j < 9; j++)
        box(
          j % 2 ? cream : 0xba4429,
          x + ((j - 4) * width) / 9,
          y + 0.76,
          f + 0.16,
          width / 9,
          0.055,
          0.45,
          0,
          0.21,
        );
  }
  function highrise(x, z, w, d, n, col) {
    const y = 0.31,
      h = 0.51 * n;
    shadeAt(x, y, z, w * 1.95, d * 2);
    box(col, x, y + h / 2, z, w, h, d);
    for (let j = 0; j < n; j++) {
      const H = y + j * 0.51;
      box(0xc7d4cd, x, H, z, w + 0.09, 0.08, d + 0.09);
      for (let side of [-1, 1]) {
        for (let k = -2; k <= 2; k++) {
          const c = pick([0x25566c, 0x457b8e, 0x51869a, 0x77a9af]);
          windowPane(
            c,
            x + w * 0.183 * k,
            H + 0.255,
            z + d * 0.5 * side,
            w * 0.158,
            0.32,
            0.02,
            rnd() < 0.28,
          );
        }
        for (let k = -1; k <= 1; k++)
          windowPane(
            glass,
            x + side * w * 0.5,
            H + 0.255,
            z + k * d * 0.3,
            0.02,
            0.32,
            d * 0.24,
            rnd() < 0.31,
          );
      }
    }
    box(cream, x, y + h, z, w + 0.17, 0.11, d + 0.17);
    box(0x737e7d, x, y + h + 0.08, z, w * 0.85, 0.06, d * 0.87);
    box(0xdfdace, x, y + h + 0.24, z, w * 0.46, 0.34, d * 0.42);
    for (let j = 0; j < 3; j++) pole(ink, x + w * 0.32, y + h + 0.19, z + (j - 1) * 0.25, 0.106, 0.18);
    pole(iron, x - 0.25, y + h + 0.62, z, 0.024, 1.14);
    windowPane(0xff6152, x - 0.25, y + h + 1.2, z, 0.09, 0.1, 0.09, true);
  }
  function deck(route, n, width, paint, rail = false) {
    const l = route.getLength() / n;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) / n,
        p = route.getPointAt(u),
        v = route.getTangentAt(u);
      const yaw = atan2(v.x, v.z),
        pitch = -Math.asin(v.y);
      const piece = (x, dy, w, h, d, c) =>
        box(c, p.x + v.z * x, p.y + dy, p.z - v.x * x, w, h, d, yaw, pitch);
      piece(0, -0.09, width, 0.18, l + 0.05, paint);
      if (rail) {
        for (let s of [-1, 1]) piece(s * 0.19, 0.055, 0.045, 0.05, l + 0.035, iron);
        piece(0, 0.016, 0.66, 0.055, 0.13, 0x715442);
      } else {
        piece(0, 0.008, 0.033, 0.012, l * 0.62, cream);
        for (let s of [-1, 1]) {
          piece(s * (width / 2 - 0.1), 0.024, 0.2, 0.05, l + 0.03, 0xc8c3ae);
          piece(s * (width / 2 - 0.22), 0.012, 0.024, 0.02, l + 0.04, white);
        }
      }
    }
  }
  // Occasional clouds moving across the uplands, visible at street level.
  const skyLayer = group(),
    cloudKit = kit(skyLayer);
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4,
      r = 43 + rnd() * 18;
    const x = r * cos(a),
      y = 5 + rnd() * 8,
      z = r * sin(a);
    for (let j = 0; j < 5; j++)
      cloudKit.blob(0xfffdf5, x + j * 1.8, y + rnd() * 0.48, z, 2.68, 0.5 + rnd() * 1.16, 1.4);
  }
  cloudKit.finish();
  skyLayer.children.forEach((node) => {
    node.receiveShadow = node.castShadow = false;
  });
  // The west shore, bell tower and barangay court.
  island(-20, -0.4, 7.1, 7.15);
  terrain(
    -21,
    -4,
    6,
    3.5,
    [
      [1, 0.19, grass],
      [0.91, 0.53, 0x879c48],
      [0.75, 1.2, 0x718944],
      [0.74, 1.37, 0xb4c350],
      [0.5, 1.58, 0x8eac50],
      [0, 1.58, grass],
    ],
    0.03,
    0.5,
  );
  for (let i = 0; i < 5; i++) cottage(-24.65 + i * 1.85, -3.91, 1.54, 1.48, i % 2 ? 1.72 : 0.94, 1.58);
  for (let i = 0; i < 5; i++)
    cottage(-24.1 + i * 2.01, -0.41, 1.84, 1.73, i % 2 ? 0.9 : 1.62, 0.26, true);
  cottage(-14.94, -0.1, 1.52, 1.62, 1.67, 0.26, true);
  for (let i = 0; i < 4; i++) cottage(-24 + i * 1.49, 3.86, 1.32, 1.37, 0.92, 0.26);
  for (let i = 0; i < 14; i++)
    box(0xc1ae8b, -20.02, 0.27 + i * 0.099, -1.17 - i * 0.17, 0.62, 0.12, 0.21);
  for (let i = 0; i < 27; i++) tree(-25 + 10 * rnd(), 1.27, -4.92 - rnd() * 1.7, 1.42 + rnd() * 1.3);
  for (let i = 0; i < 11; i++) palm(-25.9 + rnd() * 6.8, 0.22, 4.99 + 0.52 * rnd(), 1.3 + rnd() * 0.75);
  for (let i = 0; i < 4; i++) {
    box(0xe8c598, -24.27, 2.08 + i * 0.81, -4, 1.24 - i * 0.089, 0.86, 1.17 - i * 0.08);
    box(cream, -24.27, 2.49 + i * 0.81, -4, 1.31 - i * 0.089, 0.09, 1.24 - i * 0.08);
    box(0x49372d, -24.27, 2.11 + i * 0.81, -3.41 - i * 0.04, 0.34, 0.46, 0.04);
  }
  peak(0x397673, -24.27, 5.43, -4, 0.79, 1.14);
  pole(iron, -24.27, 6.12, -4, 0.024, 0.63);
  box(iron, -24.27, 6.29, -4, 0.34, 0.049, 0.045);
  blob(cream, -24.27, 3.73, -3.49, 0.292, 0.292, 0.05);
  box(ink, -24.27, 3.82, -3.434, 0.024, 0.174, 0.02);
  box(ink, -24.19, 3.73, -3.434, 0.16, 0.024, 0.02);
  const courtX = -16.5,
    courtZ = 4.07;
  box(0xb65c34, courtX, 0.277, courtZ, 3.67, 0.082, 2.11);
  for (let side of [-1, 1]) {
    box(0x396e7a, courtX + side * 1.36, 0.322, courtZ, 0.86, 0.015, 0.77);
    box(white, courtX + side * 1.73, 0.336, courtZ, 0.033, 0.014, 1.99);
    box(white, courtX, 0.336, courtZ + side * 0.977, 3.48, 0.016, 0.025);
    pole(ink, courtX + side * 1.75, 0.82, courtZ, 0.03, 1);
    box(white, courtX + side * 1.65, 1.22, courtZ, 0.04, 0.4, 0.62);
    pole(red, courtX + side * 1.51, 1.101, courtZ, 0.13, 0.04);
  }
  box(white, courtX, 0.336, courtZ, 0.022, 0.014, 1.95);
  for (let i = 0; i < 22; i++)
    box(
      white,
      courtX + 0.33 * cos((i * tau) / 22),
      0.336,
      courtZ + 0.33 * sin((i * tau) / 22),
      0.025,
      0.01,
      0.104,
      (-i * tau) / 22,
    );
  // A stepped volcanic caldera, lakeside trails and a cascade.
  terrain(
    -8,
    -16.8,
    11.1,
    8.16,
    [
      [1.08, -0.58, 0x7e755a],
      [1.01, -0.25, sand],
      [0.98, 0.05, 0xdde692],
      [0.9, 0.45, grass, 0.26],
      [0.78, 1.16, 0x427137, 0.71],
      [0.7, 1.98, 0x426035, 0.6],
      [0.65, 2.55, 0x99a642, 0.51],
      [0.54, 3.08, 0x51702e, 0.67],
      [0.435, 4.16, 0x30582d, 1.04],
      [0.37, 4.78, 0x827b47, 0.73],
      [0.32, 4.21, 0x5d5f44, 0.4],
      [0.28, 3.46, 0x306c5b, 0.23],
      [0.267, 3.51, 0x119194],
      [0, 3.5, 0x125877],
    ],
    0.135,
    1,
    3,
  );
  for (let j = 0; j < 150; j++) {
    const a = tau * rnd(),
      r = 0.53 + rnd() * 0.39;
    const x = -8 + r * 10.58 * cos(a),
      z = -16.8 + r * 8 * sin(a);
    if (abs(x + 6) < 1.08 && z > -15) continue;
    tree(x, 0.04 + (1 - r) * 5.36, z, 0.81 + rnd() * 1.12);
  }
  for (let i = 0; i < 26; i++) {
    let v = i / 26,
      x = -6.25 + 0.4 * sin(v * 6),
      y = 3.81 - v * 3.92,
      z = -13.85 + v * 5.69;
    box(i % 3 ? 0x65cad1 : 0xadebd8, x, y, z, 0.9, 0.24, 0.36, 0, 0.62);
    for (let s of [-1, 1])
      stone(pick(grey), x + s * (0.5 + 0.2 * rnd()), y - 0.02, z, 0.25, 0.26, 0.27);
  }
  for (let i = 0; i < 12; i++)
    blob(0xcff6e6, -6.6 + rnd() * 1.18, -0.23, -8.27 + rnd() * 0.55, 0.21, 0.12, 0.23);
  cottage(-11, -10.74, 1.54, 1.22, 1.27, 1.08);
  const lake = object((k) => {
    k.blob(0x228c9e, -8, 3.566, -16.8, 3.21, 0.071, 2.32);
    for (let j = 0; j < 45; j++) {
      const a = 2.4 * j,
        rr = 2.44 * rnd();
      k.blob(
        j % 2 ? 0x7ebbae : 0x69a6af,
        -8 + rr * cos(a),
        3.625,
        -16.8 + rr * 0.68 * sin(a),
        0.08 + rnd() * 0.16,
        0.009,
        0.052,
      );
    }
  });
  // The north business district and cross-bay elevated line.
  island(7.72, -13.42, 8.45, 5.05);
  box(0xc5c1a6, 7.64, 0.25, -13.65, 13.5, 0.107, 7.24);
  for (let i = 0; i < 5; i++) {
    const x = 2.43 + i * 2.64;
    highrise(x, -15.28, 2.12, 2.09, [7, 11, 15, 9, 6][i], i % 2 ? 0x4c666b : 0xbbc5bf);
    if (i !== 1 && i !== 3) highrise(x, -11.6, 1.96, 1.88, [5, 3, 7, 4, 4][i], 0x697c7a);
    else cottage(x, -11.75, 1.86, 1.45, 0.88, 0.31, true);
  }
  box(iron, 7.6, 0.318, -13.3, 13.7, 0.033, 1.24);
  for (let i = 0; i < 21; i++) {
    box(white, 1.42 + i * 0.62, 0.34, -13.3, 0.27, 0.025, 0.032);
    if (i % 3 === 0) lamp(1.42 + i * 0.62, -12.62);
    if (i % 2 === 0) tree(1.6 + i * 0.62, 0.31, -10.24, 0.92 + 1.17 * rnd());
  }
  const viaduct = bayRail;
  deck(viaduct, 84, 0.78, 0xc0c4b7, true);
  for (let i = 1; i < 17; i++) {
    let p = viaduct.getPointAt(i / 17);
    pole(0xb3afa1, p.x, (p.y - 0.62) * 0.5, p.z, 0.125, p.y + 0.47);
    box(cream, p.x, p.y - 0.23, p.z, 0.79, 0.104, 0.37);
  }
  box(0x657d7b, 5.1, 1.28, -9.79, 4.23, 0.24, 0.73);
  for (let k = 0; k < 5; k++) pole(ink, 3.15 + k * 0.96, 1.81, -9.8, 0.043, 1.01);
  box(0x27756d, 5.1, 2.31, -9.8, 4.36, 0.109, 1.02);
  // Cargo quay, ribbed containers, customs sheds and a working gantry.
  island(21, -0.4, 7.4, 6.9);
  box(0x827f75, 21, -0.094, 0.24, 12.16, 0.73, 10.77);
  box(0xb6b19e, 21, 0.262, 0.24, 12.32, 0.083, 10.91);
  function container(k, x, y, z, c, ribs = 7) {
    k.box(c, x, y + 0.31, z, 1.51, 0.62, 0.72);
    for (let j = 0; j < ribs; j++)
      k.box(c, x - 0.68 + (1.36 * j) / (ribs - 1), y + 0.31, z + 0.37, 0.042, 0.57, 0.04);
    k.box(cream, x - 0.56, y + 0.47, z + 0.387, 0.19, 0.093, 0.014);
    for (const side of [-1, 1]) k.box(iron, x + 0.76, y + 0.31, z + side * 0.2, 0.021, 0.54, 0.03);
  }
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 4; i++) {
      const x = 16.6 + i * 1.62,
        z = -3.22 + r * 1.04;
      for (let j = 0; j < 1 + Math.floor(rnd() * 2.4); j++)
        container({ box }, x, 0.31 + 0.62 * j, z, pick(colors));
    }
  for (let i = 0; i < 3; i++) {
    const x = 23.3 + i * 1.51;
    pole(white, x, 1.5, -3.6, 0.687, 2.41);
    pole(red, x, 2.43, -3.6, 0.694, 0.25);
    pole(iron, x, 2.75, -3.6, 0.36, 0.15);
    pole(cream, x, 2.89, -3.6, 0.07, 0.18);
  }
  for (let i = 0; i < 2; i++) {
    const x = 17.6 + 3.26 * i;
    box(cream, x, 1, 3.74, 3.01, 1.41, 2.14);
    for (let s of [-1, 1])
      box(i ? 0x265364 : 0xc65b34, x, 1.9, 3.74 + s * 0.54, 3.21, 0.12, 1.23, 0, s * 0.33);
    for (let s = -1; s < 2; s++) box(iron, x + 0.89 * s, 0.84, 4.82, 0.75, 1.03, 0.04);
    shadeAt(x, 0.31, 3.7, 4.3, 3.28);
  }
  for (let j = 0; j < 14; j++) {
    box(ink, 15.4 + j * 0.849, 0.225, 5.73, 0.23, 0.52, 0.14);
    box(gold, 15.4 + j * 0.849, 0.37, 5.65, 0.55, 0.056, 0.14);
  }
  for (const x of [23.46, 25.86]) {
    for (const z of [2.78, 5.09]) {
      beam(gold, [x, 0.33, z], [x, 4.13, 4.18], 0.121);
      box(iron, x, 0.46, z, 0.34, 0.27, 0.76);
    }
    box(gold, x, 4.22, 5.4, 0.21, 0.252, 8.19);
    beam(iron, [x, 4.27, 1.68], [x, 5.79, 3.95], 0.042);
    beam(iron, [x, 5.79, 3.95], [x, 4.27, 9.25], 0.042);
    pole(gold, x, 4.88, 3.95, 0.079, 1.93);
    for (let i = 0; i < 13; i++)
      beam(gold, [x, 4.04, 1.55 + i * 0.59], [x, 4.39, 1.86 + i * 0.59], 0.035);
    box(gold, x, 5.79, 3.95, 0.14, 0.14, 0.21);
  }
  box(gold, 24.66, 4.22, 4, 2.62, 0.3, 0.46);
  box(cream, 23.58, 3.73, 4.65, 0.62, 0.86, 0.81);
  box(glass, 23.58, 3.86, 4.66, 0.629, 0.43, 0.825);
  for (let i = 0; i < 4; i++) tree(26.22, 0.313, -2 + i * 0.86, 1.4);
  // Bridges use the same centerline as the drivable road.
  deck(road, 156, 1.26, 0x505860);
  for (const side of [-1, 1]) {
    // Leave the center of both spans open for the banca.
    for (const j of [0, 1, 4, 5]) {
      const x = side * (10.02 + j * 0.87),
        z = side < 0 ? 2 : 1.5;
      pole(0xa7a092, x, 0.04, z, 0.139, 1.38);
      if (j % 2 === 0) lamp(x, z - 0.55, 0.73);
    }
    const x = 12.18 * side,
      z = side < 0 ? 2 : 1.5;
    for (const s of [-1, 1]) {
      const bz = z + s * 0.72;
      beam(white, [x, 0.69, bz], [x, 4.25, z + s * 0.24], 0.089);
      for (let q = -4; q <= 4; q++)
        if (q)
          beam(
            cream,
            [x, 4.23 - abs(q) * 0.18, z + s * 0.24],
            [x + q * 0.62, 0.946 - 0.054 * q * q * 0.63, bz],
            0.021,
          );
    }
  }
  // Sandbar, fishing jetty and the headland.
  island(-11.52, 11.37, 4.48, 2.26, 0.14);
  for (let j = 0; j < 8; j++) palm(-14 + rnd() * 4.05, 0.14, 10.65 + rnd() * 0.78, 1.4 + rnd() * 0.98);
  cottage(-10.16, 11.43, 1.54, 1.17, 0.93, 0.14, true);
  for (let i = 0; i < 13; i++) box(0xa56639, -8.69 + 0.24 * i, 0.17, 11.8, 0.223, 0.16, 0.81);
  for (let j = 0; j < 4; j++) pole(0x6f482e, -8.69 + 0.94 * j, -0.01, 12.1, 0.063, 0.82);
  island(15.9, 12.63, 2.57, 1.87, 0.14);
  palm(15.69, 0.14, 12.67, 2.06);
  palm(14.9, 0.14, 12.25, 1.55);
  for (let i = 0; i < 10; i++)
    stone(pick(grey), 16 + rnd() * 1.17, 0.28, 12 + (rnd() - 0.5) * 1.19, 0.47, 0.79, 0.48);
  for (let j = 0; j < 6; j++) {
    const x = j % 2 ? 26 : -25;
    lamp(x + (j % 2 ? -1 : 1) * Math.floor(j / 2) * 3, j % 2 ? 0.83 : 1.3);
  }
  finish();

  sign(root, -14.94, 1.42, 0.76, 1.29, 0.36, "BARAKO", "#693e24");
  sign(root, 17.6, 1.56, 4.85, 2.72, 0.37, "BATANGAS PORT", "#12455b");
  sign(root, 5.14, 2.12, -9.39, 2.58, 0.34, "BAY TERMINAL", "#0d5053");
  sign(root, -10.16, 1.01, 12.13, 1.51, 0.33, "PANGINGISDA", "#1c716c");
  function object(build) {
    const g = group(),
      k = kit(g);
    build(k);
    return k.finish();
  }
  const car = (color, truck = false) =>
    object((k) => {
      k.box(ink, 0, 0.14, 0, 0.45, 0.12, 1.18);
      k.box(color, 0, 0.245, 0, 0.47, 0.22, 1.24);
      k.box(glass, 0, 0.419, -0.112, 0.417, 0.24, 0.93);
      k.box(cream, 0, 0.56, -0.112, 0.493, 0.066, 0.99);
      k.box(iron, 0, 0.257, 0.633, 0.23, 0.134, 0.044);
      k.box(white, 0, 0.157, 0.655, 0.514, 0.061, 0.06);
      for (const a of [-1, 1]) {
        k.box(0xffe8aa, a * 0.181, 0.275, 0.63, 0.079, 0.061, 0.041);
        k.box(red, a * 0.162, 0.261, -0.627, 0.09, 0.052, 0.04);
        for (const b of [-1, 1]) {
          k.beam(ink, [a * 0.18, 0.128, b * 0.392], [a * 0.27, 0.128, b * 0.392], 0.129);
          k.beam(0x9ca4a3, [a * 0.27, 0.128, b * 0.392], [a * 0.282, 0.128, b * 0.392], 0.067);
        }
        for (let i = 0; i < 5; i++)
          k.box(color, a * 0.209, 0.423, 0.311 - i * 0.216, 0.033, 0.244, 0.031);
        k.box(0xf9b92c, a * 0.234, 0.246, -0.061, 0.021, 0.063, 1.07);
      }
      if (truck) k.box(0xf0dfb6, 0, 0.489, -0.246, 0.526, 0.536, 0.855);
      k.shadeAt(0, 0.009, 0, 0.84, 1.6);
    });
  const jeep = car(0xe44522),
    shuttle = car(blue),
    delivery = car(red, true),
    bus = car(0x218a74);
  const tram = Array.from({ length: 3 }, () =>
    object((k) => {
      k.box(red, 0, 0.34, 0, 0.622, 0.564, 1.46);
      k.box(cream, 0, 0.59, 0, 0.63, 0.13, 1.47);
      k.box(glass, 0, 0.42, 0, 0.632, 0.225, 1.475);
      k.box(0xb7c1be, 0, 0.69, 0, 0.48, 0.093, 1.22);
      for (let j = -2; j <= 2; j++) k.box(cream, 0, 0.43, j * 0.289, 0.654, 0.247, 0.048);
      k.box(ink, 0, 0.092, 0, 0.485, 0.092, 1.4);
    }),
  );
  const ship = object((k) => {
    k.box(red, 0, 0.026, 0, 5.93, 0.33, 1.42);
    k.box(ink, 0, 0.36, 0, 6.09, 0.49, 1.48);
    k.box(white, 0, 0.612, 0, 6.15, 0.06, 1.52);
    k.box(white, -2.37, 1.18, 0, 0.88, 1.14, 1.26);
    k.box(glass, -2.37, 1.52, 0, 0.91, 0.26, 1.32);
    k.box(cream, -2.37, 1.74, 0, 1.09, 0.103, 1.45);
    k.pole(red, -2.52, 2, 0, 0.12, 0.58);
    for (let i = 0; i < 3; i++)
      for (const side of [-1, 1])
        if (i !== 2 || side < 0) container(k, -1.11 + i * 1.52, 0.65, 0.355 * side, pick(colors), 5);
  });
  const cargo = object((k) => container(k, 0, 0, 0, red));
  const hoist = object((k) => {
    k.box(gold, 0, 0, 0, 1.6, 0.084, 0.81);
    for (const x of [-0.6, 0.6]) for (const z of [-0.32, 0.32]) k.pole(ink, x, 0.51, z, 0.016, 1);
  });
  const banca = object((k) => {
    k.blob(0xe97832, 0, 0.113, 0, 0.43, 0.239, 1.58);
    k.blob(cream, 0, 0.247, 0, 0.398, 0.162, 1.419);
    k.box(0x875133, 0, 0.366, 0.077, 0.604, 0.096, 1.95);
    k.blob(0xd28e5a, 0, 0.72, -0.27, 0.11, 0.135, 0.12);
    k.blob(ink, 0, 0.793, -0.27, 0.124, 0.071, 0.125);
    k.pole(0x175f5f, 0, 0.521, -0.27, 0.113, 0.261);
    k.box(blue, 0, 0.98, -0.04, 0.88, 0.071, 1.41);
    for (const a of [-1, 1]) {
      k.blob(white, a * 0.956, 0.07, 0, 0.06, 0.067, 1.43);
      for (const b of [-1, 1]) {
        k.beam(cream, [0, 0.34, 0.69 * b], [a * 0.956, 0.09, 0.79 * b], 0.036);
        k.pole(iron, a * 0.36, 0.68, b * 0.62, 0.026, 0.62);
      }
    }
  });
  banca.scale.setScalar(0.78);
  const wake = object((k) => {
    for (let j = 0; j < 26; j++)
      k.blob(
        0xc3ede0,
        (j % 2 ? 1 : -1) * (0.33 + j * 0.044),
        0.027,
        -0.7 - j * 0.148,
        0.093,
        0.017,
        0.106,
      );
  });
  const toy = object((k) => {
    k.blob(0xffbf28, 0, 0, 0, 0.29, 0.18, 0.18);
    for (let a of [-1, 1]) k.pole(cream, a * 0.13, 0, 0, 0.084, 0.35);
  });
  toy.position.set(15.72, 0.31, 13.27);
  const pedestrians = group(),
    pool = animatedSets(pedestrians);
  const people = Array.from({ length: low ? 4 : 8 }, (_, j) => {
    const shade = colors[j % 3];
    const p = person(pedestrians, shade, j % 3 === 1);
    for (const limb of p.children) {
      if (limb.isMesh) pool.take(limb, "body" + shade);
      else
        for (const mesh of limb.children)
          if (mesh.isMesh) pool.take(mesh, limb.position.y > 0.25 ? "arm" + shade : "leg");
    }
    p.scale.setScalar(1.12);
    return p;
  });
  const movePeople = pool.build();
  const miniBall = (color, r) => object((k) => k.blob(color, 0, 0, 0, r));
  const garden = object((k) => {
    for (let a of [-1, 1]) {
      k.box(0x527845, a * 0.93, 0, 0, 0.19, 0.1, 1.83);
      for (let d = -3; d <= 3; d++) k.stone(0x619544, a * 0.93, 0.125, d * 0.26, 0.16, 0.21, 0.17);
    }
  });
  garden.position.set(7.71, 8.19, -15.28);
  const orange = miniBall(0xec5d15, 0.107),
    ball = miniBall(0xedbb19, 0.095);
  const line = object((k) => k.pole(0xf0ffff, 0, -0.5, 0, 0.012, 1));
  const fish = object((k) => {
    k.blob(0xff9c26, 0, 0, 0, 0.26, 0.126, 0.092);
    k.peak(0xf47840, -0.212, 0, 0, 0.096, 0.156);
  });
  const lights = object((k) => {
    for (let i of [-1, 1]) {
      k.pole(ink, i * 1.01, 0.84, i * 0.67, 0.031, 1.32);
      k.box(ink, i * 1.01, 1.38, i * 0.67, 0.22, 0.48, 0.18);
    }
  });
  const signal = object((k) => {
    for (let i of [-1, 1]) k.windowPane(0xffffff, i * 1.01, 0, i * 0.67, 0.24, 0.14, 0.2, true);
  });
  const redLamp = new MeshBasicMaterial({ color: 0xed3d27 }),
    greenLamp = new MeshBasicMaterial({ color: 0x58ff8b });
  const drops = new Float32Array((low ? 190 : 450) * 3);
  for (let k = 0; k < drops.length; k += 3) {
    drops[k] = rnd() * 60 - 30;
    drops[k + 1] = rnd() * 18;
    drops[k + 2] = rnd() * 43 - 25;
  }
  const rainGeo = new BufferGeometry(),
    rainAttr = new BufferAttribute(drops, 3);
  rainGeo.setAttribute("position", rainAttr);
  const rain = new Points(
    rainGeo,
    new PointsMaterial({
      color: 0xc9f1ff,
      size: 1.4,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.74,
    }),
  );
  root.add(rain);
  const sparks = new Float32Array(270 * 3),
    hues = new Float32Array(sparks.length);
  for (let i = 0; i < 270; i++)
    new Color([0xffd778, 0x4affbd, 0xff8d73][Math.floor(i / 90)]).toArray(hues, i * 3);
  const fg = new BufferGeometry(),
    fireAttr = new BufferAttribute(sparks, 3);
  fg.setAttribute("position", fireAttr);
  fg.setAttribute("color", new BufferAttribute(hues, 3));
  const fires = new Points(
    fg,
    new PointsMaterial({ vertexColors: true, size: 3.6, sizeAttenuation: false }),
  );
  root.add(fires);
  fires.frustumCulled = false;
  const foam = new Float32Array(240);
  const cascadeGeo = new BufferGeometry(),
    cascadeAttr = new BufferAttribute(foam, 3);
  cascadeGeo.setAttribute("position", cascadeAttr);
  const cascade = new Points(
    cascadeGeo,
    new PointsMaterial({ color: 0xedffff, size: 2.2, sizeAttenuation: false }),
  );
  root.add(cascade);
  staticGeometry.traverse((child) => {
    child.updateMatrix();
    child.matrixAutoUpdate = false;
  });
  let previousLight = -1;
  const point = V(),
    tangent = V();
  function along(node, curve, u, dir = 1, offset = 0) {
    const p = curve.getPointAt(u, point),
      v = curve.getTangentAt(u, tangent);
    node.position.set(p.x + v.z * offset, p.y + 0.017, p.z - v.x * offset);
    node.rotation.set(-Math.asin(v.y * dir), atan2(v.x * dir, v.z * dir), 0, "YXZ");
  }
  function update(t, dt, level, state, walker, puppy, reduce) {
    if (level !== previousLight) {
      light.color.set(level === 3 ? 0xffce74 : level === 2 ? 0xffce8c : 0x7192a1);
      previousLight = level;
    }
    const { mode, progress, heading, elapsed } = state;
    skyLayer.visible = [
      "walk",
      "drive",
      "shuttle",
      "delivery",
      "banca",
      "rail",
      "ridge",
      "roof",
      "lookout",
    ].includes(mode);
    skyLayer.rotation.y = t * 0.0031;
    toy.visible = mode === "islet" && state.stage === 1;
    toy.position.y = 0.53 + 0.15 * sin(t * 2.3);
    const sail = mode === "banca" ? progress : (0.62 + t * 0.012) % 1;
    along(banca, coastRoute, sail, mode === "banca" ? heading : 1);
    banca.position.y += sin(t * 2) * 0.047;
    banca.rotation.z = sin(t * 1.8) * 0.045;
    wake.position.copy(banca.position);
    wake.position.y = -0.29;
    wake.rotation.y = banca.rotation.y;
    wake.visible = mode !== "banca" || state.moving;
    const redTime = t % 13 < 3.9;
    signal.children[0].material = redTime ? redLamp : greenLamp;
    signal.position.y = redTime ? 1.48 : 1.28;
    const phase = (t - 3.9 * Math.floor(t / 13) - min(t % 13, 3.9)) / 9.1;
    const trip = (f) => (1 - cos(f * tau)) * 0.5;
    const signAt = (f) => (sin(f * tau) < 0 ? -1 : 1);
    const flow = phase * 0.5 + 0.25 - 0.012 * signAt(phase * 0.5 + 0.25);
    along(
      jeep,
      road,
      mode === "drive" ? progress : trip(flow),
      mode === "drive" ? heading : signAt(flow),
      -0.306,
    );
    along(
      shuttle,
      road,
      mode === "shuttle" ? min(1, elapsed / 12) : trip(t / 30 + 0.26),
      mode === "shuttle" ? 1 : signAt(t / 30 + 0.26),
      0.306,
    );
    // Keep the delivery van on the quay while the jeepney uses the eastbound lane.
    jeep.visible = mode !== "delivery";
    if (mode === "delivery") {
      along(delivery, road, 0.58 + 0.289 * min(1, elapsed / 7), 1, -0.306);
    } else {
      delivery.position.set(16.85 + 7.8 * trip(t / 18), 0.318, 0.06);
      delivery.rotation.set(0, signAt(t / 18) * Math.PI * 0.5, 0);
    }
    const trainPhase = mode === "rail" ? 0.158 + state.elapsed / 35 : t / 32,
      railSpeed = trip(trainPhase);
    tram.forEach((car, i) => along(car, viaduct, 0.025 + railSpeed * 0.797 + i * 0.075));
    const busProgress = trip(t / 16);
    bus.position.set(1.32 + 12.59 * busProgress, 0.34, -13.3);
    bus.rotation.y = (signAt(t / 16) * Math.PI) / 2;
    people.forEach((p, i) => {
      const x = i % 3 === 0 ? 17 : i % 3 === 1 ? -24 : 2;
      p.position.set(
        x + trip(t / 14 + i * 0.16) * 7,
        0.34,
        i % 3 === 0 ? 2.043 : i % 3 === 1 ? 1.46 : -12.55,
      );
      p.rotation.y = signAt(t / 14 + i * 0.16) * Math.PI * 0.5;
      p.walk(t + i);
    });
    movePeople();
    ship.position.set(22.73, -0.302 + 0.018 * sin(t * 2.13), 7.32);
    const action = mode === "crane" ? state.stage : 0;
    const tx = action === 2 || action === 3 ? 7.68 : 3.87;
    const ty = action === 1 || action === 2 ? 2.67 : action === 3 ? 0.39 : 0.31;
    cargo.position.x = 24.66;
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 4.2);
    if (!cargo.position.z) cargo.position.set(24.66, ty, tx);
    cargo.position.z += ease * (tx - cargo.position.z);
    cargo.position.y += ease * (ty - cargo.position.y);
    hoist.position.copy(cargo.position);
    hoist.position.y += 0.67;
    hoist.scale.y = 4.18 - hoist.position.y;
    orange.visible = mode !== "fetch";
    const shot = mode === "court" && state.stage ? min(1, state.anim / 1.07) : 0;
    orange.position.set(
      -17.5 + 2.52 * shot,
      0.68 + 0.43 * shot + 1.31 * sin(Math.PI * shot),
      4.07 + (state.success ? 0 : shot * 0.48),
    );
    const reel = mode === "fish" && state.stage === 2 ? min(1, state.anim) : 0;
    fish.visible = reel > 0;
    fish.position.set(-5.12 - reel, -0.25 + 1.4 * sin(reel * Math.PI) + 0.56 * reel, 11.85);
    line.visible = mode === "fish" && state.stage === 1;
    line.position.set(-5.87, 0.64, 11.89);
    line.rotation.z = 0.6;
    ball.visible = mode === "fetch";
    if (mode === "fetch") {
      walker.rotation.y = Math.PI * 0.5;
      walker.rotation.x = walker.rotation.z = 0;
      const f = min(1, state.anim / 1.2),
        g = min(1, state.anim / 2.54),
        d = sin(g * Math.PI);
      walker.position.set(-18.06, 0.34, 3.6);
      walker.scale.setScalar(0.18);
      puppy.scale.setScalar(0.55);
      puppy.position.set(-17.59 + 2.36 * d, 0.34, 3.66);
      puppy.rotation.y = g < 0.5 ? 1.57 : -1.57;
      puppy.pose(t, g < 1, g === 1);
      ball.position.set(
        g < 0.5 ? -17.86 + 2.63 * f : puppy.position.x - 0.27,
        0.564 + sin(f * Math.PI) * 1.41,
        3.65,
      );
    }
    if (mode === "walk") {
      along(walker, walkRoute, progress, heading);
      walker.scale.setScalar(0.178);
      walker.position.y += state.moving ? 0.031 * abs(sin(state.elapsed * 15)) : 0;
      puppy.scale.setScalar(0.55);
      along(puppy, walkRoute, max(0, min(1, progress - heading * 0.014)), heading, 0.13);
      puppy.pose(t, state.moving, false);
    }
    for (let i = 0; i < 80; i++) {
      let v = (i * 0.618 + t * 0.46) % 1;
      foam[i * 3] = -6.25 + 0.4 * sin(v * 6) + 0.79 * ((i % 9) / 9 - 0.5);
      foam[i * 3 + 1] = 3.99 - 3.92 * v;
      foam[i * 3 + 2] = -13.81 + v * 5.69;
    }
    cascadeAttr.needsUpdate = true;
    rain.visible = !reduce && t % 193 > 179;
    if (rain.visible) {
      for (let j = 1; j < drops.length; j += 3) drops[j] = (drops[j] + 18 - dt * 9) % 18;
      rainAttr.needsUpdate = true;
    }
    fires.visible = mode === "fireworks" && elapsed < 9;
    if (fires.visible) {
      for (let j = 0; j < 270; j++) {
        const c = Math.floor(j / 90),
          f = (elapsed * 0.51 + c * 0.313) % 1;
        const a = j * 2.4,
          r = 4 * f * sqrt(1 - ((j % 90) / 45 - 1) ** 2);
        sparks[3 * j] = (c - 1) * 8 + cos(a) * r;
        sparks[3 * j + 1] = 7 + c + sin(a) * r - f * f * 4;
        sparks[3 * j + 2] = -4 + 4 * f * ((j % 90) / 45 - 1);
      }
      fireAttr.needsUpdate = true;
    }
    if (mode === "walk") return walker;
    if (mode === "drive") return jeep;
    if (mode === "banca") return banca;
    if (mode === "delivery") return delivery;
    if (mode === "shuttle") return shuttle;
    if (mode === "rail") return tram[1];
  }
  return { root, update };
}
