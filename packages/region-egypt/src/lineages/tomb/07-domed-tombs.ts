import { P, mudDomeHeight, tint, type Builder, type BuildingDef, type MudDomeOpts } from '@ah/kit';
import { Bag, archBand, archFlat, block, boxes, oilLamp, roundGrave, type Bx } from './shared';

const TAN = Math.PI / 2;

/** A domed cube open on three sides, with the prayer niche in the wall at -z. */
function domed(b: Builder, x: number, z: number, w: number, h: number, color: number, o: MudDomeOpts, jitter = true): void {
  const ow = w * 0.42, oh = h * 0.72, j = { jitter };
  b.mudDome(w, h, color, { at: [x, 0, z], zone: 'horns', opening: { through: true, shape: 'keel', w: ow, h: oh }, ...o, ...j });
  // the closed side, set just inside the wall, with the niche on its inner face and a plain back
  const zb = z - w / 2;
  b.box(ow + 0.5, oh + 0.2, 0.3, tint(color, -0.03), { at: [x, 0, zb + 0.24], ...j });
  const N = new Bag(), B = new Bag(), f = (u: number, y: number, v: number): [number, number, number] => [x + u, y, zb + 0.4 + v];
  archFlat(N, f, 0, 0.1, ow * 0.5, oh * 0.78, 0.02);
  archBand(B, f, 0, 0.1, ow * 0.5, oh * 0.78, 0.12, 0.08);
  N.put(b, tint(color, -0.2), j);
  B.put(b, tint(color, 0.03), j);
  b.box(w - 0.4, 0.06, w - 0.4, tint(P.mudPlasterNile, -0.04), { at: [x, 0, z], ...j });
}

export const domedTombs: BuildingDef = {
  id: 'domed-tombs',
  name: 'Muslim cemetery with domed tombs',
  style: 'Fatimid, Upper Egyptian',
  date: 'c. 1050 to 1200',
  summary:
    'The town is on the pilgrim road to Mecca, and more and more of its people are Muslims. They bury their dead lying on the side and facing Mecca, under low brick graves with a slab at the head. ' +
    'Over a few, holy men, officials, members of rich families, stands a cube with a dome, open on three sides so that passers-by can say a prayer; the fourth has a niche towards Mecca. ' +
    'The brickwork carries on what the Christian builders of the valley knew, but the drum with its horned corners is a thing of the Muslim south.',
  materials: ['mud brick', 'some fired brick', 'mud and lime plaster', 'marble or sandstone for headstones'],
  modelledOn:
    'The cemetery of Aswan, some 200 km upstream, where some fifty or sixty domed tombs, most of them of the eleventh and twelfth centuries, have been recorded. Ugo Monneret de Villard surveyed them in the 1920s. After a heavy rainstorm in 1887 hundreds of inscribed gravestones had been taken to Cairo without a record of which tomb each came from, so few of the domes can be dated.',
  revisions: [
    { year: 1700, note: 'One of the old domes is now visited as the tomb of a holy man, though nobody is sure of his name. It is whitewashed again every year for his feast and flies a green flag.' },
    { year: 1950, note: 'By the middle of the twentieth century families are building walled vaults of concrete and cement block among the old graves, and a wall has been put round part of the cemetery.' },
  ],
  lookFor: [
    { label: 'Horned drum', note: 'The eight sides under the dome are hollow, and their corners run up into points. It is typical of tombs and mosques of this date in Upper Egypt.', at: [-6.6, 4.8, 4.75] },
    { label: 'Three open arches', note: 'The tomb is a canopy and not a room. Strict opinion held that a grave should have no building over it, and an open one was less open to blame.', at: [-6.2, 1.9, 5.0] },
    { label: 'Prayer niche (mihrab)', note: 'The closed wall has a niche to show the way to Mecca.', at: [-6.6, 1.7, -0.1] },
    { label: 'Ribbed dome', note: 'Shallow flutes stiffen the shell and give it a pattern of shadow, as on small domes in Cairo of the same time.', at: [8.4, 4.4, 6.25] },
    { label: 'Graves with headstones', note: 'The dead lie across the direction of prayer, on the right side, facing Mecca. The slab at the head gave name and date.', at: [-7.2, 0.5, -9.3] },
  ],
  build(b) {
    const saint = b.since(1700), modern = b.since(1950);
    const wash = tint(P.limewashNile, -0.06), mud = P.mudPlasterNile;

    // ---- the ribbed one, and the double tomb with its court
    domed(b, 8.6, 5.0, 3.8, 3.0, mud, { profile: 'pointed', ribs: 12 });
    domed(b, 3.0, -8.2, 4.0, 3.2, tint(mud, 0.05), { profile: 'hemisphere', rise: 1.05 });
    domed(b, 7.0, -8.2, 4.0, 3.2, tint(mud, 0.05), { profile: 'hemisphere', rise: 1.05 });
    const C = new Bag();
    const court: [number, number, number, number][] = [[0.9, 1.35, -6.2, -1.2], [8.65, 9.1, -6.2, -1.2], [0.9, 4.2, -1.2, -0.75], [5.8, 9.1, -1.2, -0.75]];
    for (const r of court) block(C, r, 0, 1.7, [0.02, 0.02, 0.02, 0.02]);
    C.put(b, tint(mud, 0.03));

    // ---- the graves: low brick benches with a rounded back, across the line of prayer, a slab at the head
    const G = new Bag(), W = new Bag(), S: Bx[] = [], T: Bx[] = [];
    const grave = (x: number, z: number, k: number, i: number) => {
      T.push([x, 0, z, 2.2 * k, 0.26, 1.0]);
      roundGrave(i % 3 ? G : W, [x, z], 0.66, 1.9 * k, 0.62, TAN);
      S.push([x - 1.0 * k, 0.2, z, 0.12, 0.8, 0.46]);
    };
    let n = 0;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
      const x = -13.6 + i * 3.1 + (r % 2) * 0.7, z = -14.6 + r * 2.6;
      if (b.rand() < 0.16) continue;
      grave(x + b.range(-0.15, 0.15), z, b.range(0.8, 1), n++);
    }
    for (const [x, z] of [[-12.4, 8.6], [-9.2, 9.0], [-12.8, 11.4], [-1.2, 3.4], [2.2, 3.0], [-0.6, 6.0], [2.6, 6.2], [-9.0, 13.6], [12.8, -13.6], [13.4, -10.6], [13.2, -7.2], [13.6, -3.8], [-13.4, -2.6]]) grave(x, z, 0.92, n++);
    // graves under the domes and in the court
    for (const [x, z] of [[-6.6, 2.2], [8.6, 5.1], [3.0, -8.1], [7.0, -8.1], [3.2, -3.2], [6.6, -3.4]]) grave(x, z, 0.75, n++);
    boxes(b, T, tint(P.mudBrickEgypt, 0.08));
    G.put(b, mud);
    W.put(b, tint(P.limewashNile, -0.04));
    boxes(b, S, P.marble);
    b.loose(() => b.lathe([[0.12, 0], [0.32, 0.45], [0.27, 0.8], [0.16, 0.9]], P.terracotta, { at: [-3.6, 0, 5.0], segs: 8 }));

    // ---- the great one, last, because its whitewash changes
    const A: MudDomeOpts = { profile: 'hemisphere', rise: 1.12, finial: true }, w = 5.0, h = 3.8;
    const col = saint ? P.whitewash : wash;
    domed(b, -6.6, 2.2, w, h, col, A, false);
    oilLamp(b, [-5.0, 0.02, 5.0], 3.0);
    b.sym((s) => b.sym((k) => b.collider(1.45, 1.45, { at: [-6.6 + s * 1.78, 0, 2.2 + k * 1.78] })));
    b.collider(3, 0.5, { at: [-6.6, 0, -0.1] });
    b.collider(3.8, 3.8, { at: [8.6, 0, 5.0] });
    b.collider(8, 4, { at: [5, 0, -8.2] });
    for (const [x0, x1, z0, z1] of court) b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });

    if (saint) {
      const o = { jitter: false } as const, y = mudDomeHeight(w, h, { ...A, zone: 'horns' });
      b.loose(() => {
        b.cyl(0.05, 2.6, P.palmLog, { at: [-6.6, y - 0.05, 2.2], segs: 5, ...o });
        b.box(1.3, 0.75, 0.04, P.islamicGreen, { at: [-5.95, y + 1.7, 2.2], ...o });
        b.box(1.6, 0.85, 0.72, P.islamicGreen, { at: [-6.6, 0.05, 2.2], ...o }); // the cloth over the grave
      });
      b.box(1.7, 0.42, 0.5, P.whitewash, { at: [-10.0, 0, 3.6], ...o });
    }
    if (modern) {
      const o = { jitter: false } as const, c = P.concreteRaw;
      const vault = (x: number, z: number, vw: number, vd: number, door: number) => {
        boxes(b, [[x, 0, z, vw, 1.15, vd]], P.concrete, o);
        boxes(b, [[x, 1.15, z, vw + 0.3, 0.14, vd + 0.3]], c, o);
        b.box(0.8, 0.8, 0.05, door, { at: [x, 0.08, z + vd / 2], ...o });
        b.collider(vw, vd, { at: [x, 0, z] });
      };
      vault(12.4, 12.2, 3.0, 2.2, P.doorTurquoise);
      vault(8.0, 12.6, 2.8, 2.0, P.iron);
      vault(3.4, 11.4, 2.8, 2.0, P.doorGreen);
      vault(-3.2, 11.8, 2.6, 1.9, P.iron);
      // a yard with an iron gate round two of them, and the wall along the back and one side
      const L: Bx[] = [[10.3, 0, 9.6, 8.4, 1.5, 0.2], [14.6, 0, 12.6, 0.2, 1.5, 6.2], [6.0, 0, 12.6, 0.2, 1.5, 6.2], [7.2, 0, 15.7, 2.6, 1.5, 0.2], [12.4, 0, 15.7, 4.6, 1.5, 0.2],
        [0, 0, -17.2, 32, 1.9, 0.25], [-15.9, 0, -4.2, 0.25, 1.9, 25.8]];
      boxes(b, L.slice(0, 5), P.concrete, o);
      boxes(b, L.slice(5), P.redBrickInfill, o);
      boxes(b, [[0, 1.9, -17.2, 32, 0.1, 0.35], [-15.9, 1.9, -4.2, 0.35, 0.1, 25.8]], c, o);
      b.lattice(1.5, 1.6, P.iron, { at: [9.3, 0, 15.7], pattern: 'bars', backing: null, ...o });
      for (const [x, , z, lw, , ld] of L) b.collider(lw, ld, { at: [x, 0, z] });
    }
  },
};
