import { P, tint, type BuildingDef } from '@ah/kit';
import { PLAN, bamboo, broadTree, hall, paving, pavilion, peak, pine, plainHall, pond, rock, slabPath, wallX, wallZ, willow, type Pt } from './shared';

const AX = 10.5;
const DIV = 2.6;
const WALL_H = 3.8;

/** The mound in the middle of the garden and the water that runs round it on three sides. */
const MOUND: Pt = [-9.0, -1.0];
function ring(): Pt[] {
  const [cx, cz] = MOUND;
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (35 + i * 29) * (Math.PI / 180);
    const wob = 1 + 0.08 * Math.sin(i * 2.3);
    outer.push([cx + Math.cos(a) * 10.0 * wob, cz + Math.sin(a) * 11.6 * wob]);
    inner.push([cx + Math.cos(a) * 6.2, cz + Math.sin(a) * 7.0]);
  }
  return [...outer, ...inner.reverse()];
}

export const scholarRetreat: BuildingDef = {
  id: 'scholar-retreat',
  name: 'Song scholar’s retreat',
  style: 'Northern Song',
  date: 'c. 1045',
  summary:
    'A scholar-official out of favour retires to the south and makes a small house and a garden to think in. The hall has three bays of lattice doors and a steeper roof whose corners now sweep up. ' +
    'In the garden water runs round a mound planted with bamboo, and on top stands an open pavilion for looking out. The garden, not the house, is the work of art: the idea that a few rocks and a pond can hold a whole landscape is taking shape.',
  materials: ['timber frame', 'lattice doors with paper', 'lime plaster', 'grey clay tiles', 'earth mound', 'stone'],
  modelledOn:
    'The Canglang Pavilion garden in Suzhou, made in the mid-1040s by the poet Su Shunqin after he was dismissed from office (sources give 1044 or 1045). He named it from an old song about washing in the waters of the Canglang. What stands there now is a Qing rebuilding of the 1690s and the 1870s; the Song house and garden here are a reconstruction from descriptions',
  influences: [],
  lookFor: [
    { label: 'Pavilion on the mound', note: 'An open pavilion on a planted mound in the middle of the water, for looking out: the Canglang Pavilion still stands on its hill, though the present one is Qing.', at: [-9.0, 5.8, -1.0] },
    { label: 'Lattice doors', note: 'Three bays of tall doors with paper behind the lattice, opened in summer to make the hall a pavilion.', at: [AX, 2.4, 3.0] },
    { label: 'Upswept corners', note: 'The roof is steeper than before, and its corners sweep up. Song builders set out the curve by rule.', at: [AX + 6.6, 5.0, 3.4] },
    { label: 'Water round a mound', note: 'Water on three sides of a small hill: a landscape in a few metres.', at: [-17.6, 0.2, -1.0] },
  ],
  build(b) {
    const { X0, X1, Z0, Z1 } = PLAN;
    const timber = P.lacquerBrown;
    const curve = { sag: 0.35, upturn: 0.55, ridgeEnds: 'none' as const };
    // ---- the outer wall and the gate
    wallX(b, X0, AX - 3.2, Z1, WALL_H);
    wallX(b, AX + 3.2, X1, Z1, WALL_H);
    wallX(b, X0, X1, Z0, WALL_H);
    wallZ(b, Z0, Z1, X0, WALL_H);
    wallZ(b, Z0, Z1, X1, WALL_H);
    b.collider(X1 - X0, 0.4, { at: [0, 0, Z1] });
    b.collider(X1 - X0, 0.4, { at: [0, 0, Z0] });
    b.collider(0.4, Z1 - Z0, { at: [X0, 0, 0] });
    b.collider(0.4, Z1 - Z0, { at: [X1, 0, 0] });
    plainHall(b, { at: [AX, Z1 - 1.8], w: 6.4, d: 3.4, h: 3.4, base: 0.3, posts: 2, rise: 1.9, overhang: 0.9, ...curve });

    // ---- the house: a small court, the three-bay hall, a side room, a study at the back
    hall(b, {
      at: [AX, -0.4],
      bays: [3.4, 4.2, 3.4],
      depth: 7.0,
      base: 0.6,
      colH: 3.9,
      veranda: 1.4,
      roof: { form: 'xuanshan', rise: 3.6, overhang: 1.2, sag: 0.5, upturn: 0.6, segs: 3 },
      front: 'doors',
      back: 'door',
      leaves: [4, 4],
      cells: [2, 4],
      pattern: 'grid',
      timber,
    });
    plainHall(b, { at: [17.0, 10.4], rotY: -Math.PI / 2, w: 8.0, d: 4.0, h: 3.2, base: 0.4, veranda: 1.2, posts: 4, rise: 2.2, windows: 1, ...curve });
    plainHall(b, { at: [AX, -15.6], w: 9.0, d: 4.6, h: 3.2, base: 0.4, veranda: 1.4, posts: 4, rise: 2.4, windows: 2, ...curve });
    paving(b, DIV + 0.3, 14.6, 5.4, 18.6, P.greyBrick);
    wallX(b, DIV, X1, 19.6, WALL_H);
    b.box(2.0, 2.6, 0.5, P.windowDark, { at: [AX, 0, 19.6], jitter: false });
    wallX(b, DIV, X1, -9.6, WALL_H);
    b.box(1.6, 2.4, 0.5, P.windowDark, { at: [AX, 0, -9.6], jitter: false });
    wallZ(b, Z0, Z1, DIV, WALL_H);
    b.box(0.5, 2.4, 1.6, P.windowDark, { at: [DIV, 0, 12.0], jitter: false });
    b.box(0.5, 2.4, 1.6, P.windowDark, { at: [DIV, 0, -15.0], jitter: false });
    b.collider(0.4, Z1 - Z0, { at: [DIV, 0, 0] });
    broadTree(b, 6.4, 0, 14.6, 5.0, P.leafDark);
    bamboo(b, 16.6, -21.6, 2.6, 1.4, 8, 1046, 5.0);

    // ---- the garden: water on three sides of a mound, an open pavilion on top, bamboo, rocks
    pond(b, ring(), { depth: 1.0, water: -0.4, rocks: 2.6, rockSize: 0.9, seed: 1045 });
    const [mx, mz] = MOUND;
    b.solid(() => { b.blob(5.7, tint(P.grass, -0.04), { at: [mx, -0.5, mz], stretch: [1.0, 0.5, 1.12], detail: 2 }); });
    b.deck(4.6, 4.6, 2.3, { at: [mx, 0, mz] });
    pavilion(b, { at: [mx, 2.0, mz], w: 3.0, colH: 2.7, rise: 1.7, upturn: 0.8, timber, seats: true, open: '+x', floor: 0.3 });
    rock(b, [mx + 3.6, 0.6, mz - 2.2], 1.1, [1.3, 0.8, 1.0], 0.4);
    rock(b, [mx - 2.6, 1.1, mz + 3.4], 0.9, [1.2, 0.9, 1.0], 1.9);
    rock(b, [mx + 1.8, 0.9, mz + 4.0], 0.8, [1.3, 0.8, 1.0], 2.8);
    bamboo(b, mx - 3.4, mz - 2.6, 1.6, 2.2, 10, 1047, 5.0);
    pine(b, mx + 2.6, 1.2, mz - 3.6, 5.0, 1048);
    b.solid(() => { for (let i = 0; i < 5; i++) b.box(1.0, 0.25, 0.7, P.jinshanGranite, { at: [mx + 4.8 - i * 0.6, i * 0.42, mz], jitter: false }); });
    // a slab bridge over the water from the house side, and paths
    b.box(1.3, 0.16, 4.6, P.jinshanGranite, { at: [mx + 2.0, -0.04, mz + 9.0] });
    b.deck(1.3, 4.6, 0.12, { at: [mx + 2.0, 0, mz + 9.0] });
    slabPath(b, [DIV - 0.6, 12.0], [mx + 2.6, mz + 12.0]);
    slabPath(b, [DIV - 0.6, -15.0], [-4.0, -14.8]);
    willow(b, -18.6, 13.4, 6.0);
    bamboo(b, -17.4, -19.4, 3.0, 2.4, 12, 1049, 5.8);
    broadTree(b, -2.8, 0, -19.6, 5.6, tint(P.leaf, 0.02));
    peak(b, -1.2, 17.6, 2.6, 1050);
    // dim lamps
    b.light([AX, 2.6, Z1 + 0.4], 4, 0xffc070);
    b.light([AX, 2.6, 4.0], 5, 0xffc070);
  },
};
