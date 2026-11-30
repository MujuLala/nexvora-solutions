/**
 * Pure shape generators for the scroll-morphing dot field.
 * Each returns N xyz points (Float32Array length N*3) centred on the origin, radius ~1.6.
 * Points are shuffled with a seeded permutation so the "yellow" particles (lowest indices)
 * land evenly across every shape — except where a shape deliberately uses them (logo core).
 */
export type ShapeName =
  | "sphere"
  | "cube"
  | "galaxy"
  | "funnel"
  | "helix"
  | "rings"
  | "wave"
  | "planet"
  | "dust"
  | "logo";

export const YELLOW_RATIO = 0.015;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr: Float32Array, n: number, seed: number, keep = 0) {
  const r = rng(seed);
  for (let i = n - 1; i > keep; i--) {
    const j = keep + Math.floor(r() * (i - keep + 1));
    for (let k = 0; k < 3; k++) {
      const t = arr[i * 3 + k]!;
      arr[i * 3 + k] = arr[j * 3 + k]!;
      arr[j * 3 + k] = t;
    }
  }
  return arr;
}

const TAU = Math.PI * 2;

export function makeShape(name: ShapeName, n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const r = rng(name.length * 7919 + n);
  const set = (i: number, x: number, y: number, z: number) => {
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  };

  switch (name) {
    case "sphere": {
      // Fibonacci globe with a few latitude bands left denser
      const R = 1.65;
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2;
        const rad = Math.sqrt(1 - y * y);
        const th = golden * i;
        set(i, Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R);
      }
      return shuffle(out, n, 11);
    }
    case "cube": {
      // Cube edges + face grid — "structure / build"
      const S = 1.15;
      for (let i = 0; i < n; i++) {
        const face = Math.floor(r() * 6);
        const g = 14;
        let u = (Math.floor(r() * (g + 1)) / g) * 2 - 1;
        let v = r() * 2 - 1;
        if (r() < 0.5) [u, v] = [v, u];
        const p: [number, number, number] =
          face === 0 ? [S, u * S, v * S] :
          face === 1 ? [-S, u * S, v * S] :
          face === 2 ? [u * S, S, v * S] :
          face === 3 ? [u * S, -S, v * S] :
          face === 4 ? [u * S, v * S, S] : [u * S, v * S, -S];
        set(i, p[0], p[1], p[2]);
      }
      return out;
    }
    case "galaxy": {
      // Flat spiral disc — wide ambient field behind the work gallery
      for (let i = 0; i < n; i++) {
        const arm = i % 3;
        const d = Math.pow(r(), 0.7) * 3.4;
        const a = arm * (TAU / 3) + d * 1.25 + (r() - 0.5) * 0.5;
        set(i, Math.cos(a) * d, (r() - 0.5) * 0.18, Math.sin(a) * d);
      }
      return shuffle(out, n, 23);
    }
    case "funnel": {
      // Conversion funnel: stacked rings, narrowing downward
      const levels = 9;
      for (let i = 0; i < n; i++) {
        const l = Math.floor(r() * levels);
        const t = l / (levels - 1);
        const rad = 1.75 * (1 - t) + 0.28;
        const a = r() * TAU;
        const y = 1.6 - t * 3.2;
        set(i, Math.cos(a) * rad, y + (r() - 0.5) * 0.04, Math.sin(a) * rad);
      }
      return shuffle(out, n, 31);
    }
    case "helix": {
      // Double helix with rungs — code / technology DNA
      for (let i = 0; i < n; i++) {
        const t = r();
        const y = (t - 0.5) * 4;
        const a = t * TAU * 2.4;
        const strand = r();
        if (strand < 0.8) {
          const s = strand < 0.4 ? 0 : Math.PI;
          const jitter = (r() - 0.5) * 0.08;
          set(i, Math.cos(a + s) * (0.95 + jitter), y, Math.sin(a + s) * (0.95 + jitter));
        } else {
          const k = Math.round(t * 34) / 34;
          const yy = (k - 0.5) * 4;
          const aa = k * TAU * 2.4;
          const m = r() * 2 - 1;
          set(i, Math.cos(aa) * 0.95 * m, yy, Math.sin(aa) * 0.95 * m);
        }
      }
      return shuffle(out, n, 41);
    }
    case "rings": {
      // Two interlocking rings — partnership
      for (let i = 0; i < n; i++) {
        const which = i % 2;
        const a = r() * TAU;
        const tube = r() * TAU;
        const R = 1.15;
        const rt = 0.12 * Math.sqrt(r());
        const x = (R + rt * Math.cos(tube)) * Math.cos(a);
        const y = (R + rt * Math.cos(tube)) * Math.sin(a);
        const z = rt * Math.sin(tube);
        if (which === 0) set(i, x - 0.6, y, z);
        else set(i, x + 0.6, z, y);
      }
      return shuffle(out, n, 53);
    }
    case "wave": {
      // Undulating plane — process / flow
      const cols = Math.ceil(Math.sqrt(n * 2.4));
      for (let i = 0; i < n; i++) {
        const cx = (i % cols) / cols;
        const cz = Math.floor(i / cols) / Math.ceil(n / cols);
        const x = (cx - 0.5) * 7;
        const z = (cz - 0.5) * 2.6;
        const y = Math.sin(x * 1.1) * 0.35 + Math.cos(z * 2.2 + x * 0.5) * 0.18;
        set(i, x, y, z);
      }
      return shuffle(out, n, 61);
    }
    case "planet": {
      // Small planet + orbit ring — the tech stack system
      for (let i = 0; i < n; i++) {
        if (r() < 0.55) {
          const u = r() * 2 - 1;
          const a = r() * TAU;
          const s = Math.sqrt(1 - u * u) * 0.85;
          set(i, Math.cos(a) * s, u * 0.85, Math.sin(a) * s);
        } else {
          const a = r() * TAU;
          const R = 1.6 + r() * 0.5;
          set(i, Math.cos(a) * R, (r() - 0.5) * 0.04, Math.sin(a) * R);
        }
      }
      return shuffle(out, n, 71);
    }
    case "dust": {
      for (let i = 0; i < n; i++) {
        set(i, (r() - 0.5) * 8, (r() - 0.5) * 5, (r() - 0.5) * 4);
      }
      return out;
    }
    case "logo": {
      // The "o" of nexvora: thick ring, with the yellow particles forming the dot
      const yellow = Math.floor(n * YELLOW_RATIO);
      for (let i = 0; i < n; i++) {
        if (i < yellow) {
          const a = r() * TAU;
          const d = Math.sqrt(r()) * 0.5;
          set(i, Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 0.25);
        } else {
          const a = r() * TAU;
          const d = 1.25 + r() * 0.5;
          set(i, Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 0.3);
        }
      }
      return out;
    }
  }
}

/** Hold the shape while a section is on screen; morph only around the boundary. */
export function holdEase(t: number, start = 0.22, end = 0.78) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

/** Given section-centre offsets (px from viewport centre, document order) → [index, t]. */
export function scrollProgress(offsets: number[]): [number, number] {
  if (offsets.length === 0) return [0, 0];
  if (offsets[0]! >= 0) return [0, 0];
  for (let i = 0; i < offsets.length - 1; i++) {
    const a = offsets[i]!;
    const b = offsets[i + 1]!;
    if (a <= 0 && b > 0) return [i, -a / (b - a)];
  }
  return [offsets.length - 1, 0];
}
