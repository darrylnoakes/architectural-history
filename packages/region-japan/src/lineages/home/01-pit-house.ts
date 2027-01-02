import { P, tint, type BuildingDef } from '@ah/kit';
import { Geo, firewood, jar, look, stove, type V3 } from './shared';

const Z = 3.6; // the middle of the house on the plot
const FLOOR = -0.58;

export const pitHouse: BuildingDef = {
  id: 'pit-house',
  name: 'Pit house',
  style: 'Yayoi',
  date: 'c. 300 BC',
  summary:
    'A family of rice farmers lives in one round room, about 6 m across, with its floor dug some 0.6 m into the ground (tateana jukyo). ' +
    'Four posts carry a square of beams, poles lean on it from the ground all round, and reeds from the lake shore cover the whole down to the earth. The sunken floor is warm in winter, and the hearth in the middle lets its smoke out under the ridge. ' +
    'Only the floor, the post-holes and the hearth survive in the ground: everything above them is reconstruction, as it is in the rebuilt houses at Toro in Shizuoka, where the ground was so wet that the floors were laid at ground level inside a bank of earth.',
  materials: ['reed thatch', 'chestnut or oak posts, set in the ground', 'poles tied with rope', 'earth'],
  influences: ['wet-rice'],
  revisions: [
    {
      year: 450,
      note: 'By the fifth century houses are square, and a clay stove (kamado) against the back wall takes the place of the open hearth. A flue carries its smoke out through the foot of the roof. The idea came from the Korean peninsula, with settlers who also brought a hard grey pottery, and it saved fuel and cleared the air.',
    },
  ],
  lookFor: [
    { label: 'Thatch to the ground', note: 'There are no outside walls: the roof of reeds starts at the earth, with soil heaped round its foot to keep out rainwater.', at: [-1.7, 1.6, Z + 1.75] },
    { label: 'Four posts and a ring beam', note: 'The frame is known from its post-holes. The beams on the posts carry the long poles of the roof, so the edge of the floor stays clear.', at: [1.35, 1.75, Z + 1.35] },
    { label: 'Sunken floor', note: 'The trodden floor lies about 0.6 m below the ground, lined at its edge with boards or wattle, and is reached by a notched log.', at: [2.2, -0.1, Z + 0.9] },
    { label: 'Smoke hole', note: 'A small gable left open at each end of the ridge lets out the smoke. No evidence for it survives; it is a sensible guess.', at: [1.15, 4.35, Z] },
    { label: 'Drying rack', note: 'Sheaves of rice hang to dry on rails before they are stored.', at: [0, 1.3, -4.4] },
  ],
  build(b) {
    const L = look(b);
    const square = b.since(450);
    const cut = b.cutaway;
    const thatch = b.pick([P.kayaThatchOld, tint(P.kayaThatchOld, 0.05), tint(P.kayaThatchOld, -0.03)]);
    const pole = tint(P.bark, 0.06);
    const H = 4.3;
    const A = 3.65; // half-width at the foot
    const N = 24;
    // the plan: a circle, or a square with rounded corners
    const plan = (i: number): [number, number] => {
      const a = (i / N) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      if (!square) return [c, s];
      const k = 1 / Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), 1 / 5);
      return [c * k * 0.97, s * k * 0.97];
    };
    /** A point of the roof: i round the plan, u from the foot (0) to the ridge (1), `off` inside the surface. */
    const pt = (i: number, u: number, off = 0): V3 => {
      const [c, s] = plan(i);
      const r = (A - off) * (1 - u);
      const rx = 0.75 * u, rz = 0.2 * u;
      return [c * r + Math.max(-1, Math.min(1, c * 1.6)) * rx, (H - off * 0.8) * u, s * r + Math.max(-1, Math.min(1, s * 1.6)) * rz];
    };
    // ---- the hollow: the floor, its lining, and the slope of the ground hidden under the thatch
    const R = square ? 3.1 : 3.0;
    b.group({ at: [0, 0, Z] }, () => {
      const out: [number, number][] = [];
      for (let i = 0; i < 16; i++) {
        const [c, s] = plan((i * N) / 16);
        out.push([c * 3.45, s * 3.45]);
      }
      b.dig(out, 0.62, { slope: 0.6, color: P.earth });

      // ---- the thatch, left off over one quarter to show the frame
      const skip = (i: number) => cut && (i < 4 || i >= N - 1);
      const T = [new Geo(), new Geo()];
      const D = new Geo();
      const rows = [0, 0.25, 0.5, 0.75, 1];
      for (let i = 0; i < N; i++) {
        if (skip(i)) continue;
        for (let j = 0; j < 4; j++) {
          // each course of reeds stands a little proud of the one below its foot
          const [u0, u1] = [rows[j], rows[j + 1]];
          const lo = (k: number): V3 => {
            const p = pt(k, u0);
            const [c, s] = plan(k);
            return j ? [p[0] + c * 0.09, p[1] - 0.03, p[2] + s * 0.09] : p;
          };
          T[(i * 7 + j * 3) % 5 < 3 ? 0 : 1].quad(lo(i), lo(i + 1), pt(i + 1, u1), pt(i, u1));
          if (j) T[1].quad(pt(i, u0), pt(i + 1, u0), lo(i + 1), lo(i));
        }
        T[1].quad(pt(i, 0.02, 0.35), pt(i + 1, 0.02, 0.35), pt(i + 1, 1, 0.35), pt(i, 1, 0.35));
      }
      // the cut edges
      for (const i of cut ? [4, N - 1] : []) for (let j = 0; j < 4; j++) D.quad(pt(i, rows[j]), pt(i, rows[j + 1]), pt(i, rows[j + 1], 0.35), pt(i, rows[j], 0.35));
      T[0].put(b, thatch);
      T[1].put(b, tint(thatch, -0.025));
      D.put(b, P.kayaThatch);
      // ---- the smoke cap riding on the ridge, open at both ends
      const cap = new Geo();
      for (const e of [1, -1]) cap.quad([-1.3, H + 0.5, 0], [1.3, H + 0.5, 0], [1.2, H - 0.3, e * 0.72], [-1.2, H - 0.3, e * 0.72]).quad([-1.3, H + 0.33, 0], [1.3, H + 0.33, 0], [1.2, H - 0.45, e * 0.6], [-1.2, H - 0.45, e * 0.6]).quad([1.3, H + 0.5, 0], [1.3, H + 0.33, 0], [1.2, H - 0.45, e * 0.6], [1.2, H - 0.3, e * 0.72]).quad([-1.3, H + 0.5, 0], [-1.3, H + 0.33, 0], [-1.2, H - 0.45, e * 0.6], [-1.2, H - 0.3, e * 0.72]).quad([-1.2, H - 0.3, e * 0.72], [1.2, H - 0.3, e * 0.72], [1.2, H - 0.45, e * 0.6], [-1.2, H - 0.45, e * 0.6]);
      cap.put(b, tint(thatch, 0.03));
      const dark = new Geo();
      for (const e of [1, -1]) dark.tri([e * 1.0, H - 0.4, 0.55], [e * 1.0, H - 0.4, -0.55], [e * 1.0, H + 0.33, 0]);
      dark.put(b, P.black);
      const tie = new Geo();
      for (const x of [-0.8, 0, 0.8]) for (const e of [1, -1]) tie.quad([x - 0.04, H + 0.54, 0], [x + 0.04, H + 0.54, 0], [x + 0.04, H - 0.28, e * 0.75], [x - 0.04, H - 0.28, e * 0.75]);
      tie.box(-1.35, 1.35, H + 0.49, H + 0.58, -0.05, 0.05, true);
      tie.put(b, P.bamboo);
      // ---- earth heaped round the foot
      const E = new Geo();
      for (let i = 0; i < N; i++) {
        if (i === 5 || i === 6 || skip(i)) continue;
        const ring = (k: number, r: number, y: number): V3 => {
          const [c, s] = plan(k);
          return [c * r, y, s * r];
        };
        E.quad(ring(i, 3.95, 0), ring(i + 1, 3.95, 0), ring(i + 1, 3.72, 0.26), ring(i, 3.72, 0.26));
        E.quad(ring(i, 3.72, 0.26), ring(i + 1, 3.72, 0.26), ring(i + 1, 3.35, 0.34), ring(i, 3.35, 0.34));
      }
      E.put(b, P.earth);

      // ---- the low entrance, under a hood of thatch
      const zf = 4.05, zi = 1.9, dw = 0.62, dh = 1.3;
      const hood = new Geo();
      for (const e of [1, -1]) {
        hood.quad([0, dh + 0.72, zf + 0.15], [e * (dw + 0.45), dh - 0.3, zf], [e * (dw + 0.45), dh - 0.3, zi], [0, dh + 0.72, zi - 0.4]);
        hood.quad([0, dh + 0.48, zf + 0.15], [e * (dw + 0.27), dh - 0.36, zf], [e * (dw + 0.27), dh - 0.36, zi], [0, dh + 0.48, zi - 0.4]);
        hood.quad([0, dh + 0.72, zf + 0.15], [e * (dw + 0.45), dh - 0.3, zf], [e * (dw + 0.27), dh - 0.36, zf], [0, dh + 0.48, zf + 0.15]);
        hood.quad([e * (dw + 0.45), dh - 0.3, zf], [e * (dw + 0.45), dh - 0.3, zi], [e * (dw + 0.27), dh - 0.36, zi], [e * (dw + 0.27), dh - 0.36, zf]);
        hood.box(e * dw - 0.05, e * dw + 0.05, 0, dh, zi + 0.4, zf - 0.35);
      }
      hood.put(b, tint(thatch, 0.02));
      const F = new Geo();
      for (const e of [1, -1]) F.box(e * dw - 0.06, e * dw + 0.06, 0, dh + 0.05, zf - 0.32, zf - 0.2);
      F.box(-dw - 0.05, dw + 0.05, dh - 0.06, dh + 0.05, zf - 0.32, zf - 0.2, true);
      F.put(b, pole);
      const K = new Geo().quad([-dw, -0.3, zf - 0.55], [dw, -0.3, zf - 0.55], [dw, dh, zf - 0.55], [-dw, dh, zf - 0.55]).tri([-dw - 0.1, dh, zf - 0.55], [dw + 0.1, dh, zf - 0.55], [0, dh + 0.45, zf - 0.55]);
      K.put(b, P.black);
      // a mat rolled up over the door
      b.loose(() => { b.log(0.08, 1.1, P.kayaThatch, { at: [0, dh - 0.12, zf - 0.2], segs: 6, jitter: false }); });

      // ---- the flue of the later stove, showing at the foot of the roof behind
      if (square) {
        b.cyl(0.2, 0.75, P.tsuchikabe, { at: [0, 0, -3.75], segs: 7, rTop: 0.15, jitter: false });
        b.cyl(0.1, 0.02, P.black, { at: [0, 0.75, -3.75], segs: 7, jitter: false });
      }

      if (!cut) return;
      // ---- the inside, seen only where the roof is off
      const G = new Geo();
      const W = new Geo();
      for (let i = 0; i < N; i++) {
        const p = (r: number, y: number, k: number): V3 => {
          const [c, s] = plan(k);
          return [c * r, y, s * r];
        };
        G.tri([0, FLOOR, 0], p(R, FLOOR, i), p(R, FLOOR, i + 1));
        W.quad(p(R, FLOOR, i), p(R, FLOOR, i + 1), p(R, 0.05, i + 1), p(R, 0.05, i));
        G.quad(p(R, 0.05, i), p(R, 0.05, i + 1), p(3.6, 0.05, i + 1), p(3.6, 0.05, i));
      }
      G.put(b, tint(P.earth, -0.03));
      W.put(b, P.sugiBoard);
      // four posts, the beams on them, the leaning poles and their ties
      const q = 1.35, by = 1.95;
      const S = new Geo();
      for (const x of [-q, q]) for (const z of [-q, q]) S.box(x - 0.1, x + 0.1, FLOOR, by, z - 0.1, z + 0.1);
      for (const e of [-q, q]) S.box(-q - 0.2, q + 0.2, by, by + 0.17, e - 0.09, e + 0.09, true).box(e - 0.09, e + 0.09, by + 0.15, by + 0.31, -q - 0.2, q + 0.2, true);
      S.put(b, pole);
      for (let i = 0; i < N; i += 1) if (i < 5 || i >= N - 1 || i % 3 === 0) b.beam(pt(i, 0.02, 0.2), pt(i, 0.985, 0.2), 0.08, 0.08, tint(pole, 0.05), { jitter: false });
      for (const u of [0.22, 0.42, 0.62, 0.8]) for (let i = -1; i < 4; i++) b.beam(pt((i + N) % N, u, 0.13), pt(i + 1, u, 0.13), 0.05, 0.05, P.bamboo, { jitter: false });
      b.beam([-0.85, H - 0.35, 0], [0.85, H - 0.35, 0], 0.12, 0.12, pole, { jitter: false });
      // the notched log down to the floor
      b.beam([0, 0.05, 3.0], [0, FLOOR, 2.35], 0.24, 0.12, P.bark, { jitter: false });
      // a sleeping place of mats, jars and a basket
      b.loose(() => { b.box(1.5, 0.07, 2.3, P.kayaThatch, { at: [-2.0, FLOOR, 0.1], jitter: false }); });
      for (const [x, z, r] of [[1.9, -1.5, 0.24], [2.3, -0.9, 0.2], [1.45, -2.1, 0.28]]) jar(b, [x, FLOOR, z], r);
      if (square) {
        // the stove: a clay hood against the back wall, with a pot let into its top
        b.group({ at: [0, FLOOR, -2.45] }, () => {
          stove(b, [0, 0, 0], '+z', 1, P.tsuchikabe);
          b.box(0.34, 0.75, 0.5, P.tsuchikabe, { at: [0, 0, -0.55], jitter: false });
        });
        b.beam([0, 0.1, -2.95], [0, 0.45, -3.75], 0.3, 0.26, P.tsuchikabe, { jitter: false });
      } else {
        // the open hearth: a shallow hollow ringed with a rim of clay, a pot in the embers
        b.cyl(0.42, 0.05, P.black, { at: [0, FLOOR, 0], segs: 9, jitter: false });
        const C = new Geo();
        for (let i = 0; i < 9; i++) C.lump(Math.cos(i * 0.698) * 0.45, FLOOR + 0.02, Math.sin(i * 0.698) * 0.45, 0.13, 0.12, i);
        C.put(b, P.ishigaki);
        b.loose(() => { b.cyl(0.2, 0.04, P.windowLit, { at: [0.05, FLOOR + 0.05, 0.05], segs: 6, jitter: false }); });
        jar(b, [0, FLOOR + 0.07, 0], 0.18, tint(P.haniwa, -0.12));
      }
      b.light([0, FLOOR, square ? -1.6 : 0], 2.2, 0xff9a50);
    });

    // ---- the yard: a storage pit under a woven lid, a rack of drying rice, firewood, a mortar
    const s = L.s;
    b.cyl(0.85, 0.16, P.earth, { at: [-s * 2.2, 0, -2.2], segs: 10, rTop: 0.7, jitter: false });
    b.cone(0.68, 0.34, P.kayaThatch, { at: [-s * 2.2, 0.15, -2.2], segs: 10, jitter: false });
    const RK = new Geo();
    const rice = [new Geo(), new Geo()];
    const racks = L.style === 1 ? [-4.4, -6.3] : [-4.4, -6.3, -8.2];
    for (const z of racks) {
      for (const x of [-2.6, 0, 2.6]) RK.box(x - 0.05, x + 0.05, 0, 1.7, z - 0.05, z + 0.05);
      for (const y of [0.95, 1.6]) RK.box(-2.9, 2.9, y, y + 0.07, z - 0.035, z + 0.035, true);
      for (const y of [0.95, 1.6]) for (let i = 0; i < 14; i++) {
        const x = -2.7 + i * 0.415;
        const w = 0.17 + L.rnd() * 0.05;
        const G = rice[i % 2];
        // a sheaf split over the rail, its ears hanging
        G.quad([x - w * 0.5, y + 0.1, z], [x + w * 0.5, y + 0.1, z], [x + w, y - 0.52, z + 0.17], [x - w, y - 0.52, z + 0.17]);
        G.quad([x - w * 0.5, y + 0.1, z], [x + w * 0.5, y + 0.1, z], [x + w, y - 0.52, z - 0.17], [x - w, y - 0.52, z - 0.17]);
      }
    }
    b.loose(() => {
      RK.put(b, pole);
      rice[0].put(b, P.paddyStubble);
      rice[1].put(b, tint(P.paddyStubble, -0.07));
    });
    firewood(b, [s * 2.6, 0, -1.5], 1.5, 0.7, s * 0.4);
    // a wooden mortar and its long pestle, for hulling rice
    b.loose(() => {
      b.lathe([[0.26, 0], [0.16, 0.3], [0.28, 0.62], [0.2, 0.62], [0.05, 0.4]], P.keyaki, { at: [s * 1.2, 0, 9.3], segs: 8 });
      b.beam([s * 1.2, 0.45, 9.3], [s * 1.65, 1.5, 9.5], 0.07, 0.07, P.hinokiAged);
    });
    jar(b, [s * 2.0, 0, 9.0], 0.24);
    jar(b, [s * 2.45, 0, 9.35], 0.2, tint(P.haniwa, -0.06));
    b.collider(7.4, 7.4, { at: [0, 0, Z] });
  },
};
