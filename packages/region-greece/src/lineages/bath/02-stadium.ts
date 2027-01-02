import { P, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, barrel, bx, floors, prism, quads, solid, voussoirs } from './shared';

/*
 * 44 x 200 m, open at +Z and closed by a round end at -Z. The starting line is at z -80, 100 ft marks every 29.65 m, so
 * that 600 ft end at z 98. The tunnel comes through the left-hand bank (-X) 50 m from the line; at Nemea it is 36 m long,
 * here there is room for some seven. Cut open, the near half of the bank over the tunnel is taken away.
 */
const Z0 = -80, FT = 29.65, R0 = 12, TZ = -30; // starting line, 100 ft, half the width there, the tunnel's axis
const half = (z: number) => R0 + 1.5 * Math.min(1, Math.max(0, (z - Z0) / 90)); // the track widens towards the middle
const high = (z: number) => (z < 5 ? 5.2 : 5.2 - (3.9 * (z - 5)) / 93); // the banks fall towards the open end
const TR = 1.05, SP = 1.45, TX = -15.6; // the tunnel: half width, springing, its mouth

export const stadium: BuildingDef = {
  id: 'stadium',
  name: 'The stadium',
  style: 'Early Hellenistic',
  date: 'about 320 BC',
  summary:
    'A stadium is a length before it is a building: 600 feet, run once, by men, on a floor of rolled clay. Thousands watched from banks of earth, and only a few judges and guests had seats of stone. ' +
    'Runners stood upright with their toes in two grooves of a stone sill. A channel along both sides brought drinking water. ' +
    'The new thing is under the bank. Athletes undressed outside and came in through a tunnel roofed with a true arch, a form that Greek builders had only just begun to use.',
  materials: ['earth', 'clay', 'poros limestone', 'timber (posts and stand)'],
  influences: ['macedonian-court'],
  modelledOn:
    'The stadium at Nemea, dug by Stephen Miller of Berkeley from 1974. The line with its thirteen lanes, the water channels, the foot marks and the tunnel are found there and dated to the late fourth century BC. The real tunnel is 36 metres long; there is room here for seven. The undressing court outside it is not shown. Miller thought that Macedonian money and Macedonian builders were behind it, which is likely and not proved.',
  revisions: [
    { year: -270, note: 'By about 270 BC the games of Nemea are held at Argos, and apart from a try by Aratos of Sikyon in 235 BC they stay there. The posts are gone and grass grows on the track.' },
  ],
  lookFor: [
    { label: 'Starting line (balbis)', note: 'Stone slabs with two grooves for the toes. Twelve posts divide the line into thirteen lanes.', at: [4, 0.5, Z0] },
    { label: 'Tunnel with a true arch', note: 'Wedge-shaped stones lock one another in place over the passage. Waiting athletes scratched their names on the walls at Nemea.', at: [TX, 2.8, TZ] },
    { label: 'Water channel', note: 'An open stone gutter with a basin here and there, where the dirt settled and people could drink.', at: [12.9, 0.4, -58] },
    { label: 'Foot mark', note: 'A small pillar beside the track every hundred feet. The foot here was about 29.6 centimetres.', at: [13.5, 0.7, Z0 + FT * 2] },
    { label: 'Judges’ stand', note: 'A platform of planks near the line. The remains at Nemea are of stone blocks, mud brick and traces of timber. The shape is assumed.', at: [15.2, 1.5, Z0 + 32] },
    { label: 'Earth banks', note: 'Most of the crowd sat or stood on the grass. Rough ledges were cut at the closed end. Modern estimates of the crowd run from about 30,000 to 40,000.', at: [0, 4.2, -96] },
  ],
  build(b) {
    const cut = b.cutaway, idle = b.since(-270), poros = P.porosStone;
    const grass = mix(P.summerGrass, P.winterGrass, 0.45), dry = mix(grass, P.rendzinaSoil, 0.35), clay = mix(P.rendzinaSoil, P.gravel, 0.4);
    const list: [Vec3, Vec3, Vec3, Vec3][] = [], top: typeof list = [], out: typeof list = [], ledge: typeof list = [];

    // ---- a section of bank: foot, edge of the crest, crest, outer foot, as distances from the middle line
    const sect = (z: number): [number, number][] => { const h = high(z), f = half(z) + 1.35, t = f + h * 0.92; return [[f, 0.06], [Math.min(t, 19.4), h], [20.4, h], [22, 0]]; };
    const strip = (z0: number, z1: number, s: number) => {
      const A = sect(z0), B = sect(z1), v = (p: [number, number], z: number): Vec3 => [s * p[0], p[1], z];
      const q = (i: number): [Vec3, Vec3, Vec3, Vec3] => s > 0 ? [v(A[i], z0), v(B[i], z1), v(B[i + 1], z1), v(A[i + 1], z0)] : [v(B[i], z1), v(A[i], z0), v(A[i + 1], z0), v(B[i + 1], z1)];
      list.push(q(0)); top.push(q(1)); out.push(q(2));
    };
    const cutFace = (z: number, s: number, toFront: boolean) => {
      const p = sect(z);
      const f = p.map(([x, y]): Vec3 => [s * x, y, z]);
      out.push(toFront === s > 0 ? [f[0], f[3], f[2], f[1]] : [f[0], f[1], f[2], f[3]]);
    };
    const w = 4.4, a0 = TZ - w / 2, a1 = TZ + w / 2; // the gap in the bank for the tunnel
    const R = [Z0, -60, -45, a0, a1, -10, 5, 30, 55, 80, 98];
    for (let i = 0; i < R.length - 1; i++) { strip(R[i], R[i + 1], 1); if (R[i] !== a0) strip(R[i], R[i + 1], -1); }
    for (const s of [1, -1]) cutFace(98, s, true);
    for (const s of [1, -1]) cutFace(Z0, s, false);
    if (cut) cutFace(a1, -1, false);

    // ---- the closed end, with rough ledges
    const n = 12, prof = (a: number): [number, number][] => {
      const o = 20 + 2 * Math.abs(Math.cos(a)), f = half(Z0) + 1.35, p: [number, number][] = [[f, 0.06]];
      for (let i = 0; i < 4; i++) p.push([f + 0.2 + i * 1.25, 0.65 + i * 1.3], [f + 1.45 + i * 1.25, 0.75 + i * 1.3]);
      return [...p.slice(0, 8), [o - 1.4, 5.2], [o, 0]];
    };
    for (let i = 0; i < n; i++) {
      const p = (i / n) * Math.PI, q = ((i + 1) / n) * Math.PI, A = prof(p), B = prof(q);
      const v = (t: [number, number], a: number): Vec3 => [Math.cos(a) * t[0], t[1], Z0 - Math.sin(a) * t[0]];
      for (let k = 0; k < A.length - 1; k++) (k === A.length - 2 ? out : k % 2 ? top : k < 7 ? ledge : list).push([v(A[k], q), v(A[k], p), v(A[k + 1], p), v(A[k + 1], q)].map((x, j, r) => r[[1, 0, 3, 2][j]]) as [Vec3, Vec3, Vec3, Vec3]);
    }
    // the end faces of the ledges, where they meet the straight banks
    b.solid(() => {
      b.sym((s) => b.extrude(prof(0).map(([x, y]): [number, number] => [s * x, y]), 0.06, dry, { at: [0, 0, Z0], ...Q }));
      quads(b, list, grass); quads(b, top, tint(grass, 0.03)); quads(b, out, tint(dry, -0.04)); quads(b, ledge, dry);
    });

    solid(b, 14.5, 22, Z0, 98);
    solid(b, -22, -14.5, Z0, a0 + 0.6);
    solid(b, -22, -14.5, a1 - 0.6, 98);
    solid(b, -22, 22, -102, -93);
    b.sym((s) => solid(b, Math.min(s * 11, s * 21), Math.max(s * 11, s * 21), -93, Z0));

    // ---- the track
    const L: [Vec3, Vec3, Vec3, Vec3][] = [];
    for (const [p, q] of [[Z0, -35], [-35, 10], [10, 98]]) L.push([[-half(p) - 1.4, 0.05, p], [-half(q) - 1.4, 0.05, q], [half(q) + 1.4, 0.05, q], [half(p) + 1.4, 0.05, p]]);
    const track = idle ? mix(clay, grass, 0.6) : clay;
    quads(b, L, track);
    prism(b, [[half(Z0) + 1.4, Z0], ...Array.from({ length: 11 }, (_, i): [number, number] => [Math.cos(((i + 1) / 12) * Math.PI) * 13.4, Z0 - Math.sin(((i + 1) / 12) * Math.PI) * 13.4]), [-half(Z0) - 1.4, Z0]], 0, 0.05, track);
    if (idle) b.lasting(() => { for (const [x, z, r] of [[-5, -60, 0.7], [6, -38, 0.5], [3, 2, 0.8], [-7, 34, 0.6], [8, 60, 0.7], [-2, 82, 0.5]]) b.blob(r, P.bathaScrub, { at: [x, r * 0.4, z], stretch: [1.2, 0.7, 1], ...Q }); });

    // ---- starting line: slabs, two grooves, sockets and posts
    const len = 21.2;
    for (let i = 0; i < 12; i++) b.box(len / 12 - 0.03, 0.12, 0.75, tint(poros, 0.05 + (i % 3) * 0.015), { at: [-len / 2 + ((i + 0.5) * len) / 12, 0, Z0], ...Q });
    floors(b, [[-len / 2, len / 2, Z0 + 0.06, Z0 + 0.12], [-len / 2, len / 2, Z0 - 0.16, Z0 - 0.1]], 0.127, tint(poros, -0.25));
    if (!idle) for (let i = 0; i < 12; i++) b.box(0.09, 1.25, 0.09, P.oak, { at: [(i - 5.5) * 1.63, 0.12, Z0 - 0.13], ...Q });
    b.sym((s) => { b.box(1, 0.45, 0.9, poros, { at: [s * 11.2, 0, Z0], ...Q }); b.box(0.8, 0.35, 0.7, poros, { at: [s * 11.2, 0.45, Z0], ...Q }); });

    // ---- the water channel on both sides, basins and foot marks
    const ch = [Z0, -57, -35, -12, 10, 54, 98];
    b.sym((s) => {
      for (let i = 0; i < ch.length - 1; i++) {
        const x0 = s * (half(ch[i]) + 0.55), x1 = s * (half(ch[i + 1]) + 0.55);
        b.beam([x0, 0.13, ch[i]], [x1, 0.13, ch[i + 1]], 0.55, 0.26, poros, Q);
        b.beam([x0, 0.262, ch[i]], [x1, 0.262, ch[i + 1]], 0.24, 0.015, idle ? tint(poros, -0.2) : P.water, Q);
      }
      for (let i = 1; i <= 5; i++) {
        const z = Z0 + i * FT, x = s * (half(z) + 0.55);
        b.box(0.85, 0.4, 1.1, tint(poros, 0.03), { at: [x, 0, z - 2], ...Q });
        b.box(0.5, 0.02, 0.75, idle ? tint(poros, -0.2) : P.water, { at: [x, 0.4, z - 2], ...Q });
        b.lasting(() => { b.box(0.27, 0.6, 0.27, P.marble, { at: [s * (half(z) + 1), 0, z], ...Q }); });
      }
    });

    // ---- the judges' stand and a row of front seats
    const jx = 15.4, jz = Z0 + 32;
    if (!idle) {
      b.box(2.4, 0.12, 6.5, P.pine, { at: [jx, 1.35, jz], ...Q });
      for (const x of [-1.1, 1.1]) for (const z of [-3, 0, 3]) b.box(0.14, 1.35, 0.14, P.oak, { at: [jx + x, 0, jz + z], ...Q });
      for (const z of [-2, 0, 2]) b.box(0.6, 0.45, 1.2, P.oak, { at: [jx + 0.6, 1.47, jz + z], ...Q });
      for (let i = 0; i < 3; i++) b.box(0.5, 0.4 * (i + 1), 0.9, P.pine, { at: [jx - 1.2 + i * 0.4 - 0.9, 0, jz - 2.6], ...Q });
    }
    for (let i = 0; i < 7; i++) b.box(0.55, 0.45, 1.15, tint(poros, (i % 2) * 0.03), { at: [-half(-10) - 1.5, 0, -14 + i * 1.2], ...Q });

    // ---- the tunnel: a lining of cut stone, faces at both ends, walls that follow the slope down to the track
    const ox = -21.8, L2 = TX - ox, mid = (TX + ox) / 2;
    b.sym((s) => { if (!(cut && s > 0)) bx(b, ox, TX, 0, SP, TZ + (s > 0 ? TR : -TR - 0.45), TZ + (s > 0 ? TR + 0.45 : -TR), tint(poros, -0.03)); });
    b.group({ at: [mid, 0, TZ], rotY: Math.PI / 2 }, () => {
      if (!cut) barrel(b, 0, -L2 / 2, L2 / 2, SP, TR * 2 + 0.9, TR + 0.45, poros, { t: 0.45, n: 9 });
      else {
        // half the vault, its stones seen in section (the far half is at local +x)
        const N = 5, arc = (r: number): [number, number][] => Array.from({ length: N + 1 }, (_, i): [number, number] => [Math.sin((i / N) * Math.PI / 2) * r, Math.cos((i / N) * Math.PI / 2) * r]);
        b.extrude([...arc(TR + 0.45), ...arc(TR).reverse()], L2, poros, { at: [0, SP, 0], ...Q });
      }
    });
    floors(b, [[ox, -13, a0, a1]], 0.07, tint(clay, -0.03));
    // the bank over it
    const p = sect(TZ), over = (z0: number, z1: number) => {
      const yAt = (x: number) => (x <= p[1][0] ? ((x - p[0][0]) / (p[1][0] - p[0][0])) * p[1][1] : p[1][1]);
      const g: typeof list = [], X = -TX;
      g.push([[-X, Math.max(yAt(X), 3.1), z1], [-X, Math.max(yAt(X), 3.1), z0], [-p[1][0], p[1][1], z0], [-p[1][0], p[1][1], z1]]);
      b.solid(() => {
        quads(b, g, grass);
        quads(b, [[[-p[1][0], p[1][1], z1], [-p[1][0], p[1][1], z0], [-22, p[1][1], z0], [-22, p[1][1], z1]]], tint(grass, 0.03));
      });
    };
    over(a0, cut ? TZ : a1);
    if (cut) {
      // the earth seen in section behind the near edge of the vault
      b.solid(() => quads(b, [[[-22, TR + 0.45 + SP, TZ], [TX, TR + 0.45 + SP, TZ], [TX, 3.1, TZ], [-22, 3.1, TZ]], [[-22, 3.1, TZ], [TX, 3.1, TZ], [-p[1][0], p[1][1], TZ], [-22, p[1][1], TZ]]], mix(P.terraRossa, P.rendzinaSoil, 0.6)));
    }
    // the mouth towards the track, and the plain outer face
    const face = (x: number, h: number, f: '+x' | '-x') => {
      const hw = a1 - TZ, arch = Array.from({ length: 9 }, (_, i): [number, number] => [-Math.cos((i / 8) * Math.PI) * TR, SP + Math.sin((i / 8) * Math.PI) * TR]);
      const l = cut ? (f === '+x' ? 1 : -1) : 0; // the half that is left when cut
      if (!l) b.extrude([[-hw, 0], [-TR, 0], ...arch, [TR, 0], [hw, 0], [hw, h], [-hw, h]], 0.35, tint(poros, 0.02), { at: [x, 0, TZ], rotY: f === '+x' ? Math.PI / 2 : -Math.PI / 2, ...Q });
      else {
        const H = arch.slice(4).map(([q, y]): [number, number] => [q, y]);
        b.extrude([[0, SP + TR], ...H.slice(1), [TR, 0], [hw, 0], [hw, h], [0, h]].map(([q, y]): [number, number] => [q * l, y]), 0.35, tint(poros, 0.02), { at: [x, 0, TZ], rotY: f === '+x' ? Math.PI / 2 : -Math.PI / 2, ...Q });
      }
      voussoirs(b, [x, SP, TZ], f, TR, 0.45, 9, tint(poros, 0.07), 0.44, cut ? (l > 0 ? [4, 9] : [0, 5]) : [0, 9]);
    };
    face(TX, 3.4, '+x');
    face(-21.9, 5.2, '-x');
    for (const s of [1, -1]) {
      const z = TZ + s * (a1 - TZ - 0.2), f = half(TZ) + 1.35;
      b.extrude([[-13.5, 0], [-13.5, 0.7], [TX, 3.55], [TX, 0]], 0.4, poros, { at: [0, 0, z], ...Q });
      if (cut && s > 0) b.extrude([[TX, 0], [TX, 0.5], [-22, 0.5], [-22, 0]], 0.4, poros, { at: [0, 0, z], ...Q });
      void f;
    }

    // ---- trees on the banks
    for (const [x, z, h] of [[-20.6, -72, 6.5], [20.8, -64, 7], [-20.7, 22, 6], [20.8, 40, 6.4]]) b.tree(h, { at: [x, high(z) - 0.3, z], kind: 'cypress' });
    b.tree(6, { at: [6, 4.7, -97.4], kind: 'pine' });
    b.tree(5.2, { at: [-9, 4.7, -95.6], kind: 'pine' });
  },
};
