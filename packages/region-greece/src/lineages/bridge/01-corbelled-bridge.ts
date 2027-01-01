import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, WAY, across, band, boulders, boxSoup, decks, filling, oleander, reeds, soup, steps, strip, through, torrent, type ZY } from './shared';

const T = 1.35; // the roadway, level over the bridge
const L = 11; // half its length
const B0 = -1.35; // where the boulders begin
const f = through([[-17.6, 0], [-L, T], [L, T], [17.6, 0]]);
const [OW, OH] = [2, 2.05]; // the opening, and the height of its point above B0

/** A light chariot and pair, heading for -Z: the box, two spoked wheels, the pole and the horses. */
function chariot(b: Builder, x: number, y: number, z: number): void {
  b.loose(() => {
    b.group({ at: [x, y, z], rotY: Math.PI }, () => {
      const hide = tint(P.terracotta, -0.2);
      const [W, R]: number[][] = [[], []];
      boxSoup(R, -0.5, 0.5, 0.5, 0.58, -0.42, 0.42, true);
      boxSoup(R, -0.5, 0.5, 0.58, 1.25, 0.36, 0.42, true);
      for (const s of [-1, 1]) boxSoup(R, s * 0.5 - 0.03, s * 0.5 + 0.03, 0.58, 1.15, -0.1, 0.42, true);
      soup(b, R, P.frescoRed);
      for (const s of [-1, 1]) {
        const at = (k: number, r: number) => [s * 0.68, 0.47 + Math.sin((k * Math.PI) / 5) * r, -0.1 + Math.cos((k * Math.PI) / 5) * r] as const;
        for (let k = 0; k < 10; k++) for (const e of [-0.03, 0.03]) W.push(s * 0.68 + e, at(k, 0.47)[1], at(k, 0.47)[2], s * 0.68 + e, at(k + 1, 0.47)[1], at(k + 1, 0.47)[2], s * 0.68 + e, at(k + 1, 0.38)[1], at(k + 1, 0.38)[2], s * 0.68 + e, at(k, 0.47)[1], at(k, 0.47)[2], s * 0.68 + e, at(k + 1, 0.38)[1], at(k + 1, 0.38)[2], s * 0.68 + e, at(k, 0.38)[1], at(k, 0.38)[2]);
        boxSoup(W, s * 0.68 - 0.03, s * 0.68 + 0.03, 0.07, 0.87, -0.13, -0.07);
        boxSoup(W, s * 0.68 - 0.03, s * 0.68 + 0.03, 0.44, 0.5, -0.5, 0.3);
      }
      boxSoup(W, -0.7, 0.7, 0.43, 0.51, -0.14, -0.06, true);
      soup(b, W, P.oakDark);
      b.beam([0, 0.5, 0.4], [0, 1.05, 2.5], 0.07, 0.07, P.oakDark, { jitter: false });
      b.beam([-0.6, 1.17, 2.45], [0.6, 1.17, 2.45], 0.07, 0.07, P.oakDark, { jitter: false });
      for (const s of [-1, 1]) {
        const c = tint(hide, s * 0.03), hx = s * 0.42;
        b.blob(0.3, c, { at: [hx, 0.98, 2.05], stretch: [0.72, 0.85, 2.3], detail: 1, jitter: false });
        b.beam([hx, 1.05, 2.55], [hx, 1.6, 2.92], 0.17, 0.26, c, { jitter: false });
        b.beam([hx, 1.62, 2.85], [hx, 1.38, 3.27], 0.14, 0.17, c, { jitter: false });
        b.beam([hx, 1.1, 1.45], [hx, 0.55, 1.28], 0.07, 0.07, P.bark, { jitter: false });
        for (const [dx, dz] of [[-0.12, 1.55], [0.12, 1.62], [-0.12, 2.55], [0.12, 2.48]]) b.beam([hx + dx, 0, dz], [hx + dx, 0.85, dz], 0.075, 0.09, c, { jitter: false });
      }
      // the driver, a plain figure
      b.cyl(0.2, 1.05, P.limewash, { at: [0, 0.58, 0], rTop: 0.15, segs: 7, jitter: false });
      b.blob(0.12, tint(P.terracotta, -0.05), { at: [0, 1.76, 0], detail: 0, jitter: false });
      b.beam([0.12, 1.45, 0.05], [0.14, 1.2, 0.5], 0.07, 0.07, tint(P.terracotta, -0.05), { jitter: false });
    });
  });
}

export const corbelledBridge: BuildingDef = {
  id: 'corbelled-bridge',
  name: 'Bridge for chariots',
  style: 'Mycenaean',
  date: 'about 1250 BC',
  summary:
    'In the thirteenth century BC built roads join the strongholds of the Argolid, and small bridges like this carry them over the torrents. ' +
    'It is a bank of unworked limestone boulders, laid without mortar, with one narrow opening near the middle. ' +
    'The opening is not a true arch: its sides lean in course by course until one stone can close the gap. ' +
    'Low kerbs edge the roadway. Chariots are known from paintings and palace records, and the width, the kerbs and the easy line suggest that this road was made for them. ' +
    'Four such bridges are known near Arkadiko, on a road usually traced from Mycenae and Tiryns to Epidauros.',
  materials: ['unworked limestone boulders', 'small stones as wedges', 'earth and stone filling'],
  modelledOn:
    'The bridge at Arkadiko, also called Kazarma, about 1300 to 1190 BC: 22 m long, 5.6 m wide at the foot, 4 m high, with a roadway about 2.5 m wide. It still stands and is still used. The model keeps the length and the widths. The opening is widened from about 1 m to 2 m to suit this bed, and about a third of the height is hidden below the gravel',
  lookFor: [
    { label: 'Cyclopean masonry', note: 'Rough boulders fitted by eye, with small stones wedged between. Later Greeks thought that only the giants called Cyclopes could have moved such stones.', at: [2.75, 0.3, 4.2] },
    { label: 'Corbelled opening', note: 'Each course juts out a little past the one below until the sides meet. There are no wedge-shaped stones and no keystone.', at: [2.75, 0.55, 0] },
    { label: 'Kerbs', note: 'A line of stones along each edge keeps wheels from going over.', at: [1.6, 1.7, -4] },
    { label: 'Roadway', note: 'About 2.5 m between the kerbs, wide enough for one chariot and pair. The surface of earth and small stones is assumed.', at: [0, 1.4, -8.5] },
  ],
  influences: ['hittite-gates'],
  build(b) {
    b.noCollide();
    const st = P.citadelStone;
    const open = b.cutaway;
    const cz = 5.2;
    torrent(b, { X: 8, toe: 4.4, trickle: (x) => Math.sin(x * 0.6) * 0.35 });
    decks(b, 2.6, f, -17.6, 17.6, 22);

    // the mass inside, with the opening left through it
    const hole = (z: number): ZY[] => {
      const n = 5, a = OW / 2 + 0.12, ys = B0 + OH * 0.36, side: ZY[] = [[a, FOOT], [a, ys]];
      for (let i = 1; i <= n; i++) side.push([a * (1 - i / n), ys + ((OH * 0.64 + 0.12) * i) / n]);
      return [...side.map(([u, y]) => [z - u, y] as ZY), ...side.slice(0, -1).reverse().map(([u, y]) => [z + u, y] as ZY)];
    };
    const mass = mix(P.earth, st, 0.5);
    const e = open ? cz : L;
    across(b, [[-L, FOOT], ...hole(0), [e, FOOT], [e, T - 0.02], [-L, T - 0.02]], 4.5, mass);
    if (open) {
      across(b, [[cz, -0.3], [L, -0.3], [L, T - 0.02], [cz, T - 0.02]], 2.25, mass, -1.125);
      const cols = [P.rubble, st, tint(st, 0.07), P.fieldStone];
      filling(b, 'x', 0.02, cz + 0.1, L - 0.1, () => 0.03, () => T - 0.1, 0.55, cols);
      filling(b, 'z', cz + 0.02, 0.08, 2.2, () => 0.03, () => T - 0.1, 0.55, cols);
    }
    b.corbelVault(OW, 5.1, OH, st, { at: [0, B0, 0], rotY: Math.PI / 2, body: false, spring: OH * 0.36, floor: false, seed: 4, jitter: false });

    // the two faces, leaning back a little, in three lengths
    const lean = Math.atan2(0.42, T - B0);
    for (const k of [-1, 1]) for (const [z0, z1, seed] of [[-L, -cz, 3], [-cz, cz, 8], [cz, L, 5]]) {
      if (open && k > 0 && z0 === cz) continue;
      b.group({ at: [k * 2.62, B0, (z0 + z1) / 2], rotY: (k * Math.PI) / 2 }, () =>
        b.group({ rot: [-lean, 0, 0] }, () =>
          b.cyclopean(z1 - z0, T - B0, 0, st, { seed: seed + k, stones: z1 === cz ? 52 : 26, stone: 1.1, course: 0.75, joint: tint(st, -0.1), jitter: false, openings: z1 === cz ? [{ w: OW, h: OH, shape: 'corbel', color: null }] : [] })));
    }

    // the ramps at each end: earth between rough edges
    for (const s of [-1, 1]) {
      const zs = [L, 17.6];
      const half = open && s > 0 ? 1.0 : 2.0;
      across(b, [[s * L, -0.3], [s * 17.6, -0.3], [s * 17.6, 0], [s * L, T - 0.02]].map((p) => p as ZY), half * 2 > 3 ? 4 : 2, tint(WAY, -0.05), half * 2 > 3 ? 0 : -1);
      for (const k of [-1, 1]) {
        if (open && s > 0 && k > 0) continue;
        for (let i = 0; i < 7; i++) {
          const z = s * (L + 0.5 + i * 0.95), h = f(z);
          b.blob(0.52, tint(st, (i % 3) * 0.04 - 0.03), { at: [k * 2.0, Math.max(0.1, h * 0.45), z], stretch: [0.7, Math.max(0.35, h * 0.95 + 0.1), 1.05], detail: 0, jitter: false });
        }
      }
      if (open && s > 0) filling(b, 'x', 0.02, zs[0] + 0.1, zs[1] - 1.6, () => 0.03, (z) => f(z) - 0.08, 0.5, [P.rubble, tint(st, 0.05), P.fieldStone]);
    }

    // the roadway and the kerbs
    const road = tint(mix(WAY, P.wadiGravel, 0.45), 0.02);
    const zs = steps(4, -17.6, cz);
    strip(b, -1.35, 1.35, [...zs.filter((z) => Math.abs(z + L) > 2.5 && z < cz), -L, cz].sort((p, q) => p - q), (z) => f(z) + 0.03, road);
    strip(b, -1.35, open ? 0 : 1.35, [cz, L, 17.6], (z) => f(z) + 0.03, road);
    for (const u of [-0.68, 0.68]) if (!(open && u > 0)) strip(b, u - 0.12, u + 0.12, [cz, L, 17.6], (z) => f(z) + 0.045, tint(road, -0.05));
    for (const u of [-0.68, 0.68]) strip(b, u - 0.12, u + 0.12, [-17.6, -L, cz], (z) => f(z) + 0.045, tint(road, -0.05));
    for (const k of [-1, 1]) {
      let z = -L + 0.1, i = 0;
      while (z < L - 0.4) {
        const len = 0.8 + ((i * 7 + (k > 0 ? 3 : 0)) % 5) * 0.14, h = 0.24 + ((i * 3) % 4) * 0.045;
        if (!(open && k > 0 && z + len > cz)) band(b, k * 1.72, 0.66, z, Math.min(L, z + len - 0.05), () => T - 0.12, () => T + h, tint(st, ((i * 5) % 4) * 0.025 - 0.01), 1);
        z += len; i++;
      }
    }

    boulders(b, [[6.2, 1.9, 0.5], [5.0, -2.2, 0.38], [-5.4, 2.1, 0.45], [-6.6, -1.9, 0.6], [-4.4, -3.2, 0.35], [7.0, -4.2, 0.5], [4.3, 4.6, 0.4], [-7.0, 4.7, 0.42]], 4.4);
    oleander(b, 6.4, 7.6, 1.7);
    oleander(b, -6.2, -8.2, 2.0);
    reeds(b, 6.6, -0.8, 6);
    reeds(b, -6.4, 0.7, 6);
    for (const [x, z, h] of [[-5.6, 13.6, 0.9], [5.4, -13.8, 1.0], [6.6, 14.8, 0.7], [-6.8, -14.6, 0.8]]) b.blob(h * 0.6, tint(GROUND, -0.08), { at: [x, h * 0.2, z], stretch: [1.2, 0.7, 1.1], detail: 0 });
    chariot(b, 0, T + 0.05, 1.2);
  },
};
