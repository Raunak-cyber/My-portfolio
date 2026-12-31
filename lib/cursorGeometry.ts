import * as THREE from "three";

/**
 * The cursor is sculpted, not extruded from a preset: the classic pointer outline is
 * turned into a distance field, inflated into a solid with rounded bevels, and meshed
 * with surface nets. Normals come from the field itself, which is what makes the
 * chrome reflections flow without facets.
 *
 * Result: one unit long, tip at +Y, front face towards +Z.
 */
const OUTLINE: [number, number][] = [
  [0, 0], [0, -16], [3.75, -12.6], [6.3, -18.8], [9.3, -17.55], [6.75, -11.45], [11.35, -11.35],
];
const TILT = -Math.PI / 8;
const LENGTH = 19.8;
const pts = OUTLINE.map(([x, y]) => {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return [(x * c - y * s) / LENGTH, (x * s + y * c) / LENGTH + 0.5] as const;
});

/** Signed distance to the outline, positive inside. */
function inside(px: number, py: number) {
  let d = Infinity, sign = 1;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    const ex = xj - xi, ey = yj - yi, wx = px - xi, wy = py - yi;
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    const a = py >= yi, b = py < yj, c = ex * wy > ey * wx;
    if ((a && b && c) || (!a && !b && !c)) sign = -sign;
  }
  return -sign * Math.sqrt(d);
}

function blur(src: Float32Array, w: number, h: number, sigma: number) {
  const r = Math.ceil(sigma * 2.5), kernel: number[] = [];
  let sum = 0;
  for (let i = -r; i <= r; i++) sum += kernel[i + r] = Math.exp((-i * i) / (2 * sigma * sigma));
  const pass = (a: Float32Array, dx: number, dy: number) => {
    const out = new Float32Array(a.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let i = -r; i <= r; i++) {
          const X = Math.min(w - 1, Math.max(0, x + i * dx)), Y = Math.min(h - 1, Math.max(0, y + i * dy));
          v += a[Y * w + X] * kernel[i + r];
        }
        out[y * w + x] = v / sum;
      }
    return out;
  };
  return pass(pass(src, 1, 0), 0, 1);
}

const HALF = 0.108; // half thickness
const BEVEL = 0.17; // how far the rounded bevel reaches in from the rim

export function createCursorGeometry(cells: number) {
  const step = 1 / cells;
  const ox = -0.46, oy = -0.58, oz = -(Math.ceil((HALF * 1.2) / step) + 0.5) * step;
  const nx = Math.ceil(0.92 / step), ny = Math.ceil(1.16 / step), nz = Math.round((-2 * oz) / step) + 1;

  let field = new Float32Array(nx * ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) field[y * nx + x] = inside(ox + x * step, oy + y * step) + 0.012;
  field = blur(field, nx, ny, 0.02 / step);

  const profile = (t: number) => (t > 0 ? 1 - (1 - Math.min(t / BEVEL, 1)) ** 2.3 : (t / BEVEL) * 2.3);
  const sample = (x: number, y: number) => {
    const fx = Math.min(nx - 1.001, Math.max(0, (x - ox) / step)), fy = Math.min(ny - 1.001, Math.max(0, (y - oy) / step));
    const ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy, i = iy * nx + ix;
    return (field[i] * (1 - u) + field[i + 1] * u) * (1 - v) + (field[i + nx] * (1 - u) + field[i + nx + 1] * u) * v;
  };
  const G = (x: number, y: number, z: number) => (z / HALF) ** 2 - profile(sample(x, y));
  const grad = (x: number, y: number, z: number, e = step * 1.25) =>
    [
      (G(x + e, y, z) - G(x - e, y, z)) / (2 * e),
      (G(x, y + e, z) - G(x, y - e, z)) / (2 * e),
      (2 * z) / HALF ** 2,
    ] as const;

  const vol = new Float32Array(nx * ny * nz);
  for (let z = 0, i = 0; z < nz; z++) {
    const zz = ((oz + z * step) / HALF) ** 2;
    for (let j = 0; j < nx * ny; j++, i++) vol[i] = zz - profile(field[j]);
  }

  // Surface nets
  const pos: number[] = [], nor: number[] = [], index: number[] = [];
  const id = new Int32Array(nx * ny * nz).fill(-1);
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const corner = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = vol[at(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))];
          if (corner[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of EDGES) {
          if (corner[a] < 0 === corner[b] < 0) continue;
          const t = corner[a] / (corner[a] - corner[b]);
          sx += (a & 1) + ((b & 1) - (a & 1)) * t;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          n++;
        }
        let X = ox + (x + sx / n) * step, Y = oy + (y + sy / n) * step, Z = oz + (z + sz / n) * step;
        for (let k = 0; k < 2; k++) {
          const g = grad(X, Y, Z), l = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1;
          const m = THREE.MathUtils.clamp(G(X, Y, Z) / l, -step, step);
          X -= g[0] * m; Y -= g[1] * m; Z -= g[2] * m;
        }
        const g = grad(X, Y, Z), l = Math.hypot(...g) || 1;
        id[at(x, y, z)] = pos.length / 3;
        pos.push(X, Y, Z);
        nor.push(g[0] / l, g[1] / l, g[2] / l);
      }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) =>
    flip ? index.push(a, c, b, b, c, d) : index.push(a, b, c, b, d, c);
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const s = vol[at(x, y, z)] < 0;
        if (s !== vol[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y - 1, z)], id[at(x, y, z)], !s);
        if (s !== vol[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], s);
        if (s !== vol[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x - 1, y, z)], id[at(x, y, z)], !s);
      }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Soft silhouette of the same outline, used for the cast shadow. Covers a 2 x 2 area. */
export function createShadowTexture(size = 96) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const t = inside((x / (size - 1)) * 2 - 1, (y / (size - 1)) * 2 - 1);
      const a = THREE.MathUtils.smoothstep(t, -0.22, 0.1);
      data[(y * size + x) * 4 + 3] = a * a * 255;
    }
  const tex = new THREE.DataTexture(data, size, size);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
