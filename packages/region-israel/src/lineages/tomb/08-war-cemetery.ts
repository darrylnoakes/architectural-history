import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, type Bx } from './shared';

/* 60 x 44 m, entrance in the wall at +Z. Ten stones to a row, four rows abreast, in two fields. */
const COLS = [-21.8, -9.8, 9.8, 21.8], STEP = 1.14;
const OLD = [9.6, 6.2, 2.8, -0.6, -4.0, -7.4], NEW = [-13.2, -16.6];

/** Upright headstones 0.8 m high with a slightly rounded top: 12 triangles each, blank. */
function headstones(T: Bag, x: number, z: number): void {
  const X = 0.19, Z = 0.045, h = 0.76, t = 0.82;
  T.quad([x - X, 0, z + Z], [x + X, 0, z + Z], [x + X, h, z + Z], [x - X, h, z + Z]);
  T.tri([x - X, h, z + Z], [x + X, h, z + Z], [x, t, z + Z]);
  T.quad([x + X, 0, z - Z], [x - X, 0, z - Z], [x - X, h, z - Z], [x + X, h, z - Z]);
  T.tri([x + X, h, z - Z], [x - X, h, z - Z], [x, t, z - Z]);
  T.quad([x - X, h, z + Z], [x, t, z + Z], [x, t, z - Z], [x - X, h, z - Z]);
  T.quad([x, t, z + Z], [x + X, h, z + Z], [x + X, h, z - Z], [x, t, z - Z]);
  T.quad([x + X, 0, z + Z], [x + X, 0, z - Z], [x + X, h, z - Z], [x + X, h, z + Z]);
  T.quad([x - X, 0, z - Z], [x - X, 0, z + Z], [x - X, h, z + Z], [x - X, h, z - Z]);
}

export const warCemetery: BuildingDef = {
  id: 'war-cemetery',
  name: 'British war cemetery',
  style: 'Imperial War Graves Commission',
  date: '1917 to the 1920s, and from the 1940s',
  summary:
    'Soldiers of the British Empire who died in the hospitals and battles around the town from December 1917 lie here, some of them moved from other burial places, and beside them the dead of the Second World War. ' +
    'Every grave has the same stone, for a private or a general, and nobody was sent home: the Commission held that all had an equal claim. ' +
    'On the real stones a cross, a star of David, a crescent or another sign was carved according to the faith of the dead, or none; here they are left blank. Families could add a line of their own, and those lines are what is known of the hopes of the living.',
  materials: ['white headstones', 'limestone for the walls and monuments', 'bronze', 'mown grass, flowers and cypress'],
  modelledOn:
    'Ramleh War Cemetery, begun when medical units reached Ramla in December 1917. It holds about 3,300 Commonwealth burials of the First World War, 964 of them unnamed, almost 1,200 of the Second, about 890 from other countries and some 500 not of the wars. The model shows about one Commonwealth war grave in fourteen, and its layout is simplified.',
  revisions: [{ year: 1941, note: 'A second field of graves is laid out beyond the first for the dead of the Second World War. The year stands for the war; the cemetery was remodelled in the 1950s.' }],
  lookFor: [
    { label: 'Rows of equal stones', note: 'All 0.8 m high, set at the same distance and facing the same way. Name, rank, unit and date are cut on each one; those nobody could name say so.', at: [9.8, 0.9, 2.8] },
    { label: 'Cross of Sacrifice', note: 'A tall stone cross on an eight-sided base with a bronze sword on its face. Reginald Blomfield designed it for war cemeteries all over the world.', at: [0, 5.6, 8.4] },
    { label: 'Stone of Remembrance', note: 'A long plain block on three steps, by Edwin Lutyens. It was made without the sign of any religion, so that it could speak for all.', at: [0, 1.4, -10.2] },
    { label: 'Shelter and tool house', note: 'A small stone building with an arch, for the register of names and the gardeners’ tools.', at: [16.5, 2.6, 18.6] },
    { label: 'Flower beds', note: 'Narrow borders at the foot of the stones, planted to look like a garden and tended all year.', at: [-9.8, 0.3, 6.6] },
  ],
  build(b) {
    const st = P.melekeLimestone, wall = P.mizziLimestone, field2 = b.since(1941);
    b.box(58.6, 0.06, 42.6, P.turf, { at: [0, -0.01, 0], jitter: false });
    // ---- low wall all round, open at the entrance
    const w: Bx[] = [[0, 0, -21.4, 59, 0.85, 0.5], [-29.25, 0, 0, 0.5, 0.85, 42.4], [29.25, 0, 0, 0.5, 0.85, 42.4], [-15.8, 0, 21.4, 27.4, 0.85, 0.5], [15.8, 0, 21.4, 27.4, 0.85, 0.5]];
    boxes(b, w, wall);
    boxes(b, w.map(([x, , z, a, , d]): Bx => [x, 0.85, z, a + 0.1, 0.12, d + 0.1]), tint(wall, 0.05));
    for (const [x, , z, a, , d] of w) b.collider(a, d, { at: [x, 0, z] });
    for (const s of [1, -1]) boxes(b, [[s * 1.9, 0, 21.4, 0.8, 1.9, 0.8], [s * 1.9, 1.9, 21.4, 1.0, 0.16, 1.0]], st);
    boxes(b, [[-0.75, 0.15, 21.4, 1.4, 1.0, 0.05], [0.75, 0.15, 21.4, 1.4, 1.0, 0.05]], P.iron);
    // ---- paths of grass a shade lighter, and stone by the gate
    b.box(4.2, 0.03, 8.2, tint(wall, 0.02), { at: [0, 0.05, 17.0], jitter: false });
    b.box(5.4, 0.02, 32, tint(P.turf, 0.035), { at: [0, 0.05, -3.2], jitter: false });

    // ---- the graves: beds first, then stones, then low flowers
    const S = new Bag(), B: Bx[] = [], F = [new Bag(), new Bag(), new Bag()];
    [...OLD, ...(field2 ? NEW : [])].forEach((z, r) => COLS.forEach((cx, k) => {
      B.push([cx, 0.03, z + 0.12, STEP * 10 + 0.1, 0.07, 0.62]);
      for (let i = 0; i < 10; i++) {
        const x = cx + (i - 4.5) * STEP;
        headstones(S, x, z);
        if (i % 2 === 0) F[(i / 2 + r + k) % 3].turn([[0.26, 0.08], [0.18, 0.28 + ((i + r) % 3) * 0.04], [0, 0.36]], 4, [x + STEP / 2, 0, z + 0.12]);
      }
    }));
    boxes(b, B, tint(P.rendzinaSoil, -0.06), { jitter: false });
    b.lasting(() => {
      S.put(b, P.portland, { jitter: false });
      F[0].put(b, P.olive);
      F[1].put(b, tint(P.frescoRed, 0.06));
      F[2].put(b, 0xd9c9d6);
    });

    // ---- the tall cross on its eight-sided base
    b.group({ at: [0, 0.05, 8.4] }, () => {
      const T = new Bag(), r8: [number, number, number][] = [[2.3, 0, 0.28], [1.8, 0.28, 0.28], [1.3, 0.56, 0.9]];
      for (const [r, y, h] of r8) T.turn([[r, y], [r, y + h], [0, y + h]], 8, [0, 0, 0]);
      T.turn([[0.75, 1.46], [0.55, 1.8], [0, 1.8]], 8, [0, 0, 0]);
      T.turn([[0.34, 1.8], [0.22, 7.0], [0, 7.0]], 8, [0, 0, 0]);
      T.put(b, st);
      b.box(2.3, 0.42, 0.4, st, { at: [0, 5.4, 0] });
      boxes(b, [[0, 3.3, 0.33, 0.1, 2.5, 0.05], [0, 5.35, 0.3, 0.62, 0.09, 0.07], [0, 5.44, 0.28, 0.08, 0.42, 0.07]], P.bronze);
    });
    b.collider(3.6, 3.6, { at: [0, 0, 8.4] });
    // ---- the stone of remembrance on three steps
    boxes(b, [[0, 0.04, -10.2, 6.4, 0.2, 3.2], [0, 0.24, -10.2, 5.5, 0.2, 2.5], [0, 0.44, -10.2, 4.6, 0.2, 1.8]], tint(st, -0.03));
    b.box(3.66, 0.95, 0.9, P.portland, { at: [0, 0.64, -10.2] });
    b.collider(4.6, 1.8, { at: [0, 0, -10.2] });
    // ---- shelter and tool house beside the gate
    b.group({ at: [16.5, 0.05, 17.6] }, () => {
      b.ashlar(5.4, 2.9, 3.4, wall, { stones: 90, seed: 3, openings: [{ w: 2.0, h: 2.3, x: -0.9, shape: 'round', color: tint(wall, -0.35), reveal: 1.1 }, { side: '-z', x: 0.9, w: 2.0, h: 2.3, shape: 'round', color: tint(wall, -0.35), reveal: 1.1 }, { side: '+x', w: 0.9, h: 2.0, color: P.leafDark }, { side: '-x', sill: 1.1, w: 0.8, h: 0.9 }] });
      b.box(5.9, 0.22, 3.9, st, { at: [0, 2.9, 0] });
      const R = new Bag();
      R.quad([-2.8, 3.12, 1.8], [2.8, 3.12, 1.8], [1.3, 4.0, 0], [-1.3, 4.0, 0]);
      R.quad([2.8, 3.12, -1.8], [-2.8, 3.12, -1.8], [-1.3, 4.0, 0], [1.3, 4.0, 0]);
      R.tri([2.8, 3.12, 1.8], [2.8, 3.12, -1.8], [1.3, 4.0, 0]);
      R.tri([-2.8, 3.12, -1.8], [-2.8, 3.12, 1.8], [-1.3, 4.0, 0]);
      R.put(b, tint(st, -0.05));
    });
    b.collider(5.4, 3.4, { at: [16.5, 0, 17.6] });
    b.light([0, 1.6, 20], 6, 0xffe0b0);
    // ---- cypresses in pairs along the walk and at the corners
    for (const [x, z, h] of [[-4.4, 14.8, 7], [4.4, 14.8, 7.2], [-27, 18.6, 8], [27, 18.6, 7.6], [-27, -18.8, 8.2], [27, -18.8, 8], [-5.2, -19.2, 7.4], [5.2, -19.2, 7.6], [-15.8, -19.4, 7], [15.8, -19.4, 7.2], [-15.8, 18.6, 7.4]]) b.tree(h, { at: [x, 0, z], kind: 'cypress' });
  },
};
