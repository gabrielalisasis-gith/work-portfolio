import {
  Group,
  Color,
  BufferGeometry,
  Float32BufferAttribute,
  BoxGeometry,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  MeshBasicMaterial,
  AdditiveBlending,
  DoubleSide,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const ink = 0x09111a,
  glass = 0x122537,
  rim = 0x698494,
  alloy = 0xc1cbcc,
  hot = 0xff7a32,
  ion = 0x88ebff;
const body = new MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.36 });
const lights = new MeshBasicMaterial({ vertexColors: true });
const plume = new MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  side: DoubleSide,
});
plume.forceSinglePass = true;

// Sweep a chamfered hull around the cabin. Stations run from the tail to the nose.
// Each cross section gives distance, beam, floor and crown in local metres.
function craft() {
  const parts = [[], [], []],
    node = new Group();
  function add(geometry, color, x = 0, y = 0, z = 0, roll = 0, pitch = 0, bank = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    g.rotateZ(roll).rotateX(pitch).rotateY(bank).translate(x, y, z);
    const tint = new Color(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let j = 0; j < rgb.length; j += 3) tint.toArray(rgb, j);
    g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    parts[color === hot || color === ion ? 1 : 0].push(g);
  }
  const plate = (color, x, y, z, w, h, d, roll, pitch, bank) =>
    add(new BoxGeometry(w, h, d), color, x, y, z, roll, pitch, bank);
  function sweep(stations, paint, x = 0) {
    const positions = [],
      indices = [];
    for (const [z, r, base, top] of stations) {
      const h = top - base;
      for (const [a, b] of [
        [-1, 0.22],
        [-0.74, 0],
        [0.74, 0],
        [1, 0.22],
        [1, 0.61],
        [0.7, 1],
        [-0.7, 1],
        [-1, 0.61],
      ])
        positions.push(x + a * r, base + h * b, z);
    }
    const end = positions.length / 3 - 8;
    for (let j = 0; j < end; j++) {
      const n = j % 8 === 7 ? j - 7 : j + 1;
      indices.push(j, n, n + 8, j, n + 8, j + 8);
    }
    for (let j = 1; j < 7; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1);
    const g = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    const shell = g.toNonIndexed();
    shell.computeVertexNormals();
    add(shell, paint);
  }
  function thruster(x, y, z, r, length) {
    add(new CylinderGeometry(r * 1.17, r, 0.055, 10), ink, x, y, z);
    add(new CylinderGeometry(r, r * 0.82, 0.023, 10), ion, x, y - 0.035, z);
    const cone = new CylinderGeometry(r * 0.8, r * 1.9, length, 8, 1, true).toNonIndexed();
    cone.deleteAttribute("uv");
    const colors = [];
    for (let i = 0; i < cone.attributes.position.count; i++) {
      const k = cone.attributes.position.getY(i) > 0 ? 0.47 : 0;
      colors.push(k * 0.13, k * 0.8, k);
    }
    cone.setAttribute("color", new Float32BufferAttribute(colors, 3));
    cone.translate(x, y - 0.04 - length / 2, z);
    parts[2].push(cone);
  }
  function finish() {
    for (const [index, material] of [body, lights, plume].entries()) {
      if (!parts[index].length) continue;
      const mesh = new Mesh(mergeGeometries(parts[index]), material);
      mesh.castShadow = mesh.receiveShadow = index === 0;
      node.add(mesh);
    }
    return node;
  }
  return { finish, plate, sweep, thruster, add };
}

export function airCar(end = 0) {
  const { sweep, plate, finish, thruster } = craft();
  const nose = end !== 0;
  const cab = nose ? 0.4 : 0.72;
  sweep(
    [
      [-0.78, 0.302, 0.106, 0.455],
      [-0.64, 0.348, 0.085, 0.493],
      [0.34, 0.348, 0.085, 0.493],
      [nose ? 0.71 : 0.76, nose ? 0.278 : 0.336, 0.116, nose ? 0.36 : 0.485],
      [nose ? 0.99 : 0.78, nose ? 0.152 : 0.301, 0.196, nose ? 0.275 : 0.439],
    ],
    alloy,
  );
  sweep(
    [
      [-0.764, 0.31, 0.317, 0.548],
      [-0.65, 0.356, 0.318, 0.624],
      [cab - 0.2, 0.356, 0.318, 0.624],
      [cab, 0.35, 0.318, 0.59],
      [nose ? 0.8 : 0.775, nose ? 0.214 : 0.3, 0.308, nose ? 0.331 : 0.54],
    ],
    glass,
  );
  sweep(
    [
      [-0.744, 0.24, 0.534, 0.561],
      [-0.58, 0.273, 0.596, 0.645],
      [cab - 0.23, 0.273, 0.596, 0.645],
      [cab, 0.239, 0.552, 0.601],
    ],
    rim,
  );
  sweep(
    [
      [-0.67, 0.228, 0.038, 0.094],
      [0.39, 0.25, 0.032, 0.12],
      [0.692, 0.18, 0.08, 0.162],
    ],
    ink,
  );
  for (const side of [-1, 1]) {
    plate(ink, side * 0.349, 0.266, -0.157, 0.018, 0.067, 1.03);
    plate(ion, side * 0.36, 0.258, -0.157, 0.014, 0.017, 1.04);
    plate(rim, side * 0.346, 0.141, -0.162, 0.026, 0.046, 1.04);
    for (let j = 0; j < (nose ? 5 : 7); j++)
      plate(rim, side * 0.357, 0.395, -0.61 + 0.182 * j, 0.012, 0.157, 0.014);
    for (const z of [-0.494, 0.294]) {
      plate(ink, side * 0.322, 0.116, z, 0.17, 0.117, 0.296);
      plate(rim, side * 0.336, 0.17, z, 0.163, 0.042, 0.278);
      plate(ion, side * 0.41, 0.107, z, 0.009, 0.028, 0.165);
      thruster(side * 0.33, 0.061, z, 0.079, 0.492);
    }
    for (let i = 0; i < 5; i++) plate(ink, side * 0.12, 0.648, -0.493 + 0.049 * i, 0.143, 0.011, 0.019);
  }
  if (nose) {
    plate(ink, 0, 0.235, 0.988, 0.249, 0.051, 0.025);
    plate(end < 0 ? hot : ion, 0, 0.236, 1.003, 0.21, 0.025, 0.012);
  } else plate(ink, 0, 0.316, -0.793, 0.482, 0.382, 0.053);
  const car = finish();
  if (end < 0) car.rotation.y = Math.PI;
  return car;
}

// Polarised canopy, recessed lamps and canted nacelles shared by the street fleet.
export function skimmer(color, cargo = false) {
  const { sweep, plate, thruster, finish } = craft();
  sweep(
    [
      [-0.587, 0.185, 0.112, 0.258],
      [-0.431, 0.24, 0.094, 0.266],
      [0.321, 0.232, 0.105, 0.271],
      [0.631, 0.164, 0.156, 0.208],
    ],
    color,
  );
  sweep(
    [
      [-0.505, 0.184, 0.232, 0.305],
      [-0.309, 0.211, 0.23, 0.436],
      [0.091, 0.203, 0.236, 0.419],
      [0.482, 0.159, 0.212, 0.252],
    ],
    glass,
  );
  plate(rim, 0, 0.432, -0.115, 0.285, 0.018, 0.327);
  for (const side of [-1, 1]) {
    plate(ion, 0.117 * side, 0.195, 0.617, 0.093, 0.022, 0.022);
    plate(hot, 0.112 * side, 0.226, -0.589, 0.124, 0.027, 0.015);
    for (const z of [-0.35, 0.311]) {
      plate(ink, side * 0.213, 0.149, z, 0.091, 0.126, 0.224);
      plate(ion, side * 0.261, 0.167, z, 0.015, 0.015, 0.143);
      thruster(side * 0.208, 0.111, z, 0.053, 0.073);
    }
  }
  if (cargo) {
    plate(0x394758, 0, 0.401, -0.254, 0.475, 0.39, 0.692);
    for (const z of [-0.56, -0.49, 0.004, 0.064]) plate(rim, 0, 0.404, z, 0.489, 0.398, 0.023);
  }
  return finish();
}

// Uncrewed survey aircraft. Recessed sensor bar below a flying wing.
export function surveyor() {
  const { sweep, plate, thruster, add, finish } = craft();
  sweep(
    [
      [-1.03, 0.11, 0.09, 0.17],
      [-0.46, 0.309, -0.1, 0.231],
      [0.39, 0.345, -0.168, 0.22],
      [1.07, 0.113, -0.054, 0.044],
    ],
    rim,
  );
  sweep(
    [
      [-0.81, 0.079, 0.156, 0.188],
      [0.016, 0.192, 0.202, 0.302],
      [0.32, 0.18, 0.19, 0.265],
      [0.848, 0.102, 0.058, 0.082],
    ],
    glass,
  );
  for (const side of [-1, 1]) {
    plate(0x4a5862, 0.87 * side, 0.061, -0.214, 1.48, 0.12, 0.475, -side * 0.085, 0, side * 0.41);
    plate(ink, 1.16 * side, 0.016, -0.39, 0.369, 0.264, 1.05);
    plate(alloy, 1.16 * side, 0.166, -0.42, 0.302, 0.046, 0.871);
    plate(ion, 1.16 * side, 0.03, -0.925, 0.218, 0.078, 0.042);
    plate(ion, 1.16 * side, 0.052, 0.14, 0.245, 0.026, 0.029);
    plate(rim, 1.16 * side, 0.285, -0.74, 0.057, 0.442, 0.253, -side * 0.46, -0.46);
    plate(hot, 1.57 * side, 0.008, -0.51, 0.05, 0.045, 0.204);
    for (const z of [-0.663, -0.116]) thruster(side * 1.159, -0.108, z, 0.137, 0.454);
    for (let i = 0; i < 6; i++) plate(ink, side * 1.163, 0.194, -0.651 + i * 0.057, 0.217, 0.02, 0.018);
  }
  add(new CylinderGeometry(0.157, 0.11, 0.137, 12), ink, 0, -0.181, 0.391);
  plate(ion, 0, -0.192, 0.51, 0.149, 0.032, 0.036);
  return finish();
}
