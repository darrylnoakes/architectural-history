import { P, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, dish, oneOf, tank, trait, washing, type Batch } from './shared';

/*
 * Stands alone, 46 x 40. Point blocks of six storeys on one plan, four flats to a floor round a stair,
 * set in sand among kerbs and lamp standards: two by the road at +Z, a third behind from 2016.
 */
const W = 15.2;
const D = 13.6;
const FH = 2.95;
const N = 6;
const G = 0.45;
const SPOTS = [[-12.4, 9.6], [10.6, 9.6], [-12.4, -11.2]] as const;

export const desertTown: BuildingDef = {
  id: 'desert-town',
  name: 'State flats in the desert town',
  style: 'Government standard-plan housing',
  date: 'from about 2005',
  summary:
    'Egypt has little farmland and a great deal of desert, so since the 1970s governments have tried to move new building off the fields. Upper Egypt’s share is a line of new towns on the plateau, laid out at one stroke: roads, kerbs and street lamps first, then the blocks, then, slowly, the people. ' +
    'Each block has six floors and twenty-four flats, sold on instalments or let at low rents to families with small incomes. Much the same block stands in many other new towns. ' +
    'The air is clean and the title is secure, but work, schools and relatives are down in the valley, and a flat bought for a son may stand shuttered for years.',
  materials: ['reinforced concrete frame', 'brick infill and cement render', 'cream and terracotta paint', 'precast kerbs'],
  lookFor: [
    { label: 'Point block', note: 'Free-standing, the same at the back as at the front, with a stair in the middle and four flats to a floor.', at: [-12.4, 19.3, 9.6] },
    { label: 'Closed shutters', note: 'Many flats are bought and left empty, as savings or for a child who has not yet married.', at: [14.9, 9.9, 16.5] },
    { label: 'Watered trees', note: 'Nothing grows here by itself. Every tree stands in a basin and drinks piped or pumped Nile water.', at: [1.9, 3.2, 17.6] },
    { label: 'Kerbs in the sand', note: 'Streets and plots were marked out years before the last blocks were built.', at: [-1.2, 0.4, 0.6] },
  ],
  modelledOn:
    'Generic blocks, set in a place like New Qena, founded by presidential decree in 2000 on the desert plateau east of Qena and some eight kilometres from it. The blocks are simplified and not copied from one estate.',
  revisions: [
    { year: 2016, note: 'A third block, the same as the others, has gone up under the national social housing programme, which was set in law in 2014. Dishes and washing show that more of the flats are now lived in.' },
  ],
  build(b) {
    const late = b.since(2016);
    const cream = oneOf(b, 'cream', [mix(P.stuccoIvory, P.khedivalOchre, 0.18), P.stuccoIvory, mix(P.stuccoIvory, P.distemperPink, 0.3)]);
    const terra = oneOf(b, 'terra', [mix(P.terracotta, P.redBrickInfill, 0.5), mix(P.terracotta, P.khedivalOchre, 0.5), P.ablaqRed]);
    const sand = P.desertSand, shutter = 0x8b735a;

    const block = (m: Batch, k: number): void => {
      const [x, z] = [W / 2, D / 2], top = G + N * FH;
      m.shell(-x, x, -z, z, 0, top, top + 0.9, 0.2, cream, P.concreteRaw);
      m.pane('+z', z, -x, x, 0, G + 0.4, terra, 0.015);
      m.pane('-z', -z, -x, x, 0, G + 0.4, terra, 0.015);
      m.pane('+x', x, -z, z, 0, G + 0.4, terra, 0.015);
      m.pane('-x', -x, -z, z, 0, G + 0.4, terra, 0.015);
      // the stair bay stands forward, front and back, in the second colour and rises over the roof
      for (const s of [1, -1]) m.at(0, 0, 0, () => {
        m.box(-1.5, 1.5, 0, top + 1.3, z - 0.28, z + 0.5, terra);
        if (s > 0) { m.pane('+z', z + 0.5, -0.8, 0.8, 0.1, 2.5, SHADE, 0.02); m.box(-1.6, 1.6, 2.75, 2.92, z + 0.5, z + 1.6, cream, { under: true }); m.box(-1.3, 1.3, 0, 0.16, z + 0.5, z + 1.7, P.concrete); }
        for (let f = 1; f < N; f++) m.pane('+z', z + 0.5, -0.55, 0.55, G + f * FH + 0.3, G + f * FH + 1.7, P.windowDark, 0.02);
      }, s > 0 ? 0 : Math.PI);
      m.box(-1.5, 1.5, top, top + 2.2, -1.6, 1.6, cream);
      m.pane('+z', 1.6, -0.45, 0.45, top, top + 1.95, P.iron, 0.02);
      for (let f = 0; f < N; f++) {
        const y = G + f * FH;
        for (const s of [1, -1]) {
          m.at(0, 0, 0, () => {
            // front and back alike: two flats, each a balcony and a window
            for (const q of [-1, 1]) {
              const key = `${k}${f}${s}${q}`, shut = trait(b, key) < (late ? 0.38 : 0.55);
              const [u0, u1] = q > 0 ? [2.1, 4.7] : [-4.7, -2.1], v = q * 6.1;
              const glass = shut ? shutter : P.windowDark;
              m.pane('+z', z, u0 + 0.35, u1 - 0.35, y + 0.05, y + 2.25, glass, 0.02);
              m.pane('+z', z, v - 0.65, v + 0.65, y + 0.95, y + 2.2, glass, 0.02);
              if (f > 0) {
                const g = z + 1.0;
                m.box(u0, u1, y - 0.15, y, z, g, cream, { under: true });
                for (const w of ['+z', '-z'] as const) m.pane(w, g, u0, u1, y, y + 0.92, terra, 0);
                m.pane('+x', u1, z, g, y, y + 0.92, terra, 0);
                m.pane('-x', u0, z, g, y, y + 0.92, terra, 0);
                if (!shut && trait(b, key + 'w') < (late ? 0.3 : 0.12)) washing(m, [u0, y + 0.95, g + 0.1], [u1, y + 0.95, g + 0.1], 3, f + k);
              }
            }
          }, s > 0 ? 0 : Math.PI);
          m.at(0, 0, 0, () => {
            for (const u of [-4.3, -1.4, 1.4, 4.3]) {
              const small = Math.abs(u) < 2, shut = trait(b, `s${k}${f}${s}${u}`) < (late ? 0.38 : 0.55);
              m.pane('+z', x, u - (small ? 0.35 : 0.6), u + (small ? 0.35 : 0.6), y + (small ? 1.4 : 0.95), y + 2.2, shut && !small ? shutter : P.windowDark, 0.02);
            }
          }, s * Math.PI / 2);
        }
      }
      for (const s of [1, -1]) m.pane(s > 0 ? '+x' : '-x', s * x, -0.75, 0.75, G + 0.4, top + 0.9, terra, 0.015);
      for (let i = 0; i < 4; i++) if (trait(b, `tk${k}${i}`) < 0.7) tank(m, -5.4 + (i % 2) * 1.6, top, -3.4 + Math.floor(i / 2) * 1.6, 0.55, i % 2 ? P.cladBlue : P.white);
    };

    batch(b, (m) => {
      m.floor(-22.9, 22.9, -19.9, 19.9, 0.012, sand);
      // paved strips, kerbs, a parking bay
      const pave = tint(P.paving, -0.02);
      m.floor(-22.9, 22.9, 18.6, 19.9, 0.03, pave);
      m.floor(-2.6, 0.8, -19.9, 18.6, 0.03, P.tarmac);
      for (const x of [-2.75, 0.95]) m.box(x - 0.13, x + 0.13, 0, 0.17, -19.9, 18.5, P.concreteWhite);
      for (const [x0, x1] of [[-22.9, -2.9], [1.1, 22.9]]) m.box(x0, x1, 0, 0.17, 18.45, 18.7, P.concreteWhite);
      for (const [x, z] of SPOTS) {
        m.floor(x - 1.4, x + 1.4, z + D / 2 + 1.0, z + D / 2 + 2.3, 0.032, pave);
        for (const s of [-1, 1]) m.box(x + s * 9.0 - 0.1, x + s * 9.0 + 0.1, 0, 0.16, z - 8.2, z + 8.2, P.concrete);
        m.box(x - 9.1, x + 9.1, 0, 0.16, z - 8.4, z - 8.2, P.concrete);
      }
      // the square between the blocks: laid out, and still waiting for its garden
      for (const [x0, x1, z0, z1] of [[4.6, 18.6, -5.2, -5.0], [4.6, 18.6, -16.2, -16.0], [4.6, 4.8, -16, -5.2], [18.4, 18.6, -16, -5.2]]) m.box(x0, x1, 0, 0.18, z0, z1, P.concreteWhite);
      m.floor(10.8, 12.4, -16, -5.2, 0.028, pave);
      for (const z of [-7.8, -13.4]) { m.box(6.6, 8.8, 0.38, 0.5, z - 0.22, z + 0.22, P.concrete, { under: true }); for (const x of [6.8, 8.6]) m.box(x - 0.1, x + 0.1, 0, 0.38, z - 0.2, z + 0.2, P.concrete); }
      // thin trees, each in its basin
      const trees = [[-21.2, 17.4], [-16.6, 17.8], [-7.4, 17.8], [1.9, 17.6], [5.8, 17.8], [15.2, 17.8], [21.4, 17.4], [6.4, -10.6], [16.6, -8.0], [16.6, -13.6], [1.9, 0.4]];
      m.lasting(() => {
        trees.forEach(([x, z], i) => {
          const k = trait(b, `tr${i}`), h = 2.0 + k * 1.5;
          m.turn([[0.62, 0.1], [0.5, 0.12], [0, 0.03]], 6, x, 0, z, P.floodSilt);
          if (k < 0.1) { m.rod([x, 0, z], [x, h * 0.7, z], 0.06, P.bark); return; }
          m.rod([x, 0, z], [x, h * 0.7, z], 0.07, P.bark);
          m.turn([[0, 0], [0.55, 0.25], [0.62, 0.7], [0, 1.15]], 6, x, h * 0.55, z, tint(0x86915a, (k - 0.5) * 0.08), undefined, k * 3);
        });
      });
      for (const k of [0, 1]) m.at(SPOTS[k][0], 0, SPOTS[k][1], () => block(m, k));
    });
    for (const [x, z, r] of [[-3.3, 12.4, Math.PI / 2], [-3.3, -8.5, Math.PI / 2], [1.5, -0.4, -Math.PI / 2]] as const) lamp(b, 'modern', [x, 0, z], r);
    for (const k of [0, 1]) b.light([SPOTS[k][0], 0, SPOTS[k][1] + D / 2 + 1.6], 3, 0xe8f2ff);
    car(b, 'modern', oneOf(b, 'car', [P.white, P.steel, P.reliefRed]), [-1.6, 0, -13.8], Math.PI);

    if (late) {
      batch(b, (m) => m.at(SPOTS[2][0], 0, SPOTS[2][1], () => block(m, 2)));
      batch(b, (m) => {
        SPOTS.forEach(([x, z], k) => { for (let i = 0; i < 4; i++) if (trait(b, `ds${k}${i}`) < 0.75) dish(m, x + 3.2 + (i % 2) * 2.2, G + N * FH, z - 3.6 + Math.floor(i / 2) * 5.6, Math.PI + 0.5, 0.5); });
      });
      b.light([SPOTS[2][0], 0, SPOTS[2][1] + D / 2 + 1.6], 3, 0xe8f2ff);
      car(b, 'modern', P.cladBlue, [-0.3, 0, 5.4], 0);
    }
    for (const k of late ? [0, 1, 2] : [0, 1]) b.collider(W, D, { at: [SPOTS[k][0], 0, SPOTS[k][1]] });
  },
};
