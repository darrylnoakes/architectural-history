import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bulb, leafy, maybe, oneOf, oven, pole, pot, trait, washing, win, type Batch } from './shared';

/*
 * Stands alone, 40 x 36. The company's lane runs back from the road at +Z between two rows of six
 * houses, a narrow-gauge track down its middle and trees on both sides. Each house has a walled yard
 * and a privy behind it. In front, on the road, stand two bungalows for the engineers.
 */
const N = 6;
const W = 4.3;
const D = 5.6;
const YD = 4.4;
const FX = 4.6; // the house fronts, either side of the lane
const ZC = -4.7; // middle of the rows
const EAVE = 3.1;

export const companyRows: BuildingDef = {
  id: 'company-rows',
  name: 'Sugar company’s rows',
  style: 'Industrial housing in fired brick',
  date: '1896 to about 1930',
  summary:
    'The sugar factory brought in more people than the villages round it could house: fitters, boilermen, clerks, and engineers from Europe. The company built for them beside its own railway, in fired brick, to a single drawing. ' +
    'A worker’s family has two rooms and a walled yard with its own privy, which is more than an ezba gives. An engineer has a bungalow with a veranda on the road. ' +
    'Most of the men who cut and carried the cane had neither: they came for the season and slept in huts or in their villages. The plan here is typical of company housing of the time, not copied from a survey.',
  materials: ['fired red brick', 'corrugated iron', 'timber verandas and shutters', 'steel rails'],
  lookFor: [
    { label: 'Segmental arches', note: 'Shallow brick arches span the doors and windows. Fired brick was still rare in the villages, where houses were of mud.', at: [4.4, 2.7, 1.8] },
    { label: 'Yard and privy', note: 'Each house has its own small yard, and a privy that can be emptied from the path behind.', at: [14.2, 2.4, -2.0] },
    { label: 'Light railway', note: 'Narrow track, easily laid and moved, brings cane from the fields to the crushers.', at: [0, 1.7, 3.6] },
    { label: 'Engineers’ bungalow', note: 'Detached, raised off the ground and shaded on two sides.', at: [-11, 3.1, 17.0] },
    { label: 'Lebbek trees', note: 'Albizia lebbeck, a quick-growing shade tree much planted along roads and avenues in Egypt in the 1800s.', at: [-2.9, 5.6, -1.4] },
  ],
  modelledOn:
    'Generic. The occasion is the sugar factory at Nag Hammadi, built in 1895 to 1897 by the French firms Cail and Fives-Lille, but no plan of its housing has been consulted, and the arrangement shown is not a record of it.',
  revisions: [
    { year: 1960, note: 'By about 1960 the brick has been limewashed and electric wires run down the lane. In the 1950s the state took over the sugar company, and the bungalows passed to Egyptian engineers.' },
  ],
  build(b) {
    const late = b.since(1960);
    const brick = oneOf(b, 'brick', [P.redBrickInfill, tint(P.romanBrickEgypt, 0.02), mix(P.redBrickInfill, P.brickYellow, 0.25)]);
    const pale = mix(brick, P.stuccoIvory, 0.45);
    const flat = !maybe(b, 'tin', 0.5);
    const sheet = oneOf(b, 'sheet', [mix(P.zinc, P.rust, 0.12), P.zinc, mix(P.zinc, P.rust, 0.35)]);
    const wood = oneOf(b, 'wood', [P.shutterGreenNile, P.doorTurquoise, P.cedarMast]);
    const lime = oneOf(b, 'lime', [mix(P.stuccoIvory, P.khedivalOchre, 0.25), P.limewashNile, mix(P.limewashNile, P.hajjBlue, 0.2)]);
    const L = N * W;
    const sides = [[1, -Math.PI / 2], [-1, Math.PI / 2]] as const;

    batch(b, (m) => {
      m.floor(-17.6, 17.6, -17.9, 17.9, 0.012, tint(P.mudPlasterNile, -0.07));
      m.floor(-2.0, 2.0, -17.9, 17.9, 0.022, P.gravel);
      for (const s of [-1, 1]) m.box(s * 0.3 - 0.035, s * 0.3 + 0.035, 0.05, 0.16, -17.9, 17.9, P.steel);
      for (let z = -17.4; z < 17.8; z += 1.4) m.box(-0.62, 0.62, 0.02, 0.07, z - 0.1, z + 0.1, P.iron);
      // the yards: walls, privies, and what the families keep there
      for (const [s, rot] of sides) m.at(s * FX, 0, ZC, () => {
        const [y0, y1] = [-D - YD, -D];
        m.box(-L / 2, L / 2, 0, 1.9, y0, y0 + 0.24, brick);
        for (let i = 0; i <= N; i++) {
          const x = -L / 2 + i * W;
          m.box(Math.max(-L / 2, x - 0.11), Math.min(L / 2, x + 0.11), 0, 1.9, y0 + 0.24, y1, brick);
        }
        for (let i = 0; i < N; i++) {
          const x = -L / 2 + i * W, k = `${s}${i}`, q = i % 2 ? 1 : -1, px = x + W / 2 - q * (W / 2 - 0.72);
          m.box(px - 0.58, px + 0.58, 0, 2.15, y0 + 0.02, y0 + 1.25, tint(brick, -0.02));
          m.slope(px - 0.66, px + 0.66, y0 + 1.35, 2.15, y0 - 0.06, 2.32, sheet, 0.05);
          m.pane('+z', y0 + 1.25, px - 0.32, px + 0.32, 0.05, 1.8, wood, 0.02);
          m.pane('-z', y0, px - 0.22, px + 0.22, 0.05, 0.45, SHADE, 0.02);
          m.pane('-z', y0, px + q * 1.75 - 0.4, px + q * 1.75 + 0.4, 0, 1.7, wood, 0.02);
          const t = trait(b, k + 'yard');
          if (t < 0.45) oven(b, m, px + q * 2.6, 0, y0 + 0.95, 0.42, i === 1 && t < 0.4);
          else if (t < 0.75) washing(m, [x + 0.15, 1.85, y0 + 2.6], [x + W - 0.15, 1.85, y0 + 2.6], 4, i);
          else m.box(px + q * 2.0, px + q * 2.9, 0, 0.8, y0 + 0.3, y0 + 0.95, P.palmLog);
          pot(m, x + W / 2 + q * 1.4, 0, y1 - 0.45, 0.24, i % 2 ? P.terracotta : P.mudBrickPale);
        }
      }, rot);
      // the shade trees, a little uneven
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
        const k = trait(b, `t${s}${i}`);
        if (b.variant && k < 0.12) continue;
        leafy(m, s * 2.95, 0, -14.6 + i * 6.4 + k * 0.9, 5.2 + k * 1.5, mix(P.leaf, 0x7d8457, 0.45), k * 6, 1.0);
      }
      // a cane truck on the track
      m.loose(() => {
        m.at(0, 0, 3.6, () => {
          m.box(-0.7, 0.7, 0.45, 0.6, -1.5, 1.5, P.iron, { under: true });
          for (const z of [-1, 1]) for (const x of [-0.36, 0.3]) m.at(x, 0.32, z, () => m.turn([[0, -0.03], [0.26, -0.03], [0.26, 0.03], [0, 0.03]], 7, 0, 0, 0, P.castIron));
          for (const z of [-1.45, 1.45]) for (const x of [-0.65, 0.65]) m.box(x - 0.04, x + 0.04, 0.6, 1.6, z - 0.04, z + 0.04, P.iron);
          for (let i = 0; i < 3; i++) m.taper(-0.62, 0.62, 0.6 + i * 0.3, 0.9 + i * 0.3, -1.4 - (i % 2) * 0.2, 1.4 + (i % 2) * 0.1, 0.05, tint(P.caneGreen, -0.04 + i * 0.04));
        });
      });
    });

    // ---- the two bungalows
    batch(b, (m) => {
      for (const s of [-1, 1]) m.at(s * 11, 0, 11.9, () => {
        const [x, z] = [5.0, 3.0], fl = 0.55, h = 4.1;
        m.box(-x - 1.9, x + 0.1, 0, fl, -z - 0.1, z + 2.1, tint(brick, -0.05));
        m.box(-x, x, fl, h, -z, z, lime, { top: false });
        m.box(-x - 0.04, x + 0.04, h - 0.3, h, -z - 0.04, z + 0.04, pale);
        m.roof(-x, x, -z, z, h, 2.0, sheet, { ov: 0.45, hip: 3.0 });
        // verandas in front and on the side of the lane: posts, rail, a low roof
        m.slope(-x - 1.95, x + 0.2, z, 3.35, z + 2.2, 2.8, tint(sheet, -0.03));
        m.at(-x, 0, 0, () => m.slope(-z - 0.2, z, 0, 3.35, 1.95, 2.8, tint(sheet, -0.03)), -Math.PI / 2);
        for (const u of [-x - 1.75, -3.2, -0.6, 2.2, x - 0.1]) m.box(u - 0.07, u + 0.07, fl, 2.86, z + 1.9, z + 2.04, wood);
        for (const w of [-z, 0]) m.box(-x - 1.82, -x - 1.68, fl, 2.86, w - 0.07 + 0.1, w + 0.17, wood);
        const rail = (u0: number, u1: number) => { m.box(u0, u1, fl + 0.85, fl + 0.93, z + 1.93, z + 2.01, wood, { under: true }); m.box(u0, u1, fl + 0.35, fl + 0.41, z + 1.95, z + 1.99, wood, { under: true }); };
        rail(-x - 1.75, -0.6);
        rail(2.2, x - 0.1);
        m.box(-0.5, 2.1, 0, 0.36, z + 2.1, z + 2.55, P.concrete);
        // shuttered windows and the door
        const shut = (f: '+z' | '-z' | '+x' | '-x', p: number, u: number) => {
          m.pane(f, p, u - 0.5, u + 0.5, fl + 0.75, fl + 2.35, P.windowDark, 0.03);
          for (const q of [-1, 1]) m.pane(f, p, u + q * 0.78 - 0.27, u + q * 0.78 + 0.27, fl + 0.7, fl + 2.4, wood, 0.05);
        };
        for (const u of [-3.4, 3.4]) { shut('+z', z, u); shut('-z', -z, u); }
        shut('-z', -z, 0);
        shut('+x', x, -1.1);
        shut('+x', x, 1.3);
        shut('-x', -x, 0.9);
        m.pane('+z', z, 0.15, 1.45, fl, fl + 2.5, pale, 0.02);
        m.pane('+z', z, 0.3, 1.3, fl, fl + 2.3, wood, 0.035);
        m.box(0.7, 0.9, 2.55, 2.75, z + 1.0, z + 1.2, P.windowLit, { under: true });
        // a little planting
        for (const u of [-4.8, -2.6, 3.6]) m.turn([[0.6, 0], [0.75, 0.4], [0, 1.0]], 6, u, 0, z + 2.4, u < -4 ? 0xb5527a : P.leafDark);
      });
      for (const s of [-1, 1]) leafy(m, s * 17.0, 0, 16.0, 4.8, P.leafDark, s + 2, 1.0);
    });
    b.sym((s) => b.light([s * 11 + 0.8, 0, 16.2], 2.6, 0xffd890));

    if (maybe(b, 'donkey', 0.5)) donkey(b, [1.7, 0, 9.2], 2.8, { panniers: P.caneGreen, saddle: 0x7a5a48 });

    // ---- the houses themselves come last: in 1960 their brick is limewashed
    batch(b, (m) => {
      const wall = late ? lime : brick, trim = late ? tint(lime, 0.03) : pale;
      for (const [s, rot] of sides) m.at(s * FX, 0, ZC, () => {
        const row = (m2: Batch) => {
          m2.box(-L / 2 - 0.05, L / 2 + 0.05, 0, 0.32, -D - 0.05, 0.05, tint(brick, -0.07));
          if (flat) m2.shell(-L / 2, L / 2, -D, 0, 0.3, 3.3, 3.75, 0.26, wall, tint(P.mudPlasterNile, -0.02));
          else {
            m2.box(-L / 2, L / 2, 0.3, EAVE, -D, 0, wall, { top: false });
            m2.roof(-L / 2, L / 2, -D, 0, EAVE, 1.45, sheet, { ov: 0.35, verge: 0.25, wall, ribs: 1.05 });
          }
          m2.pane('+z', 0, -L / 2, L / 2, EAVE - 0.42, EAVE - 0.27, trim, 0.03);
          for (let i = 0; i <= N; i++) {
            const x = Math.max(-L / 2 + 0.17, Math.min(L / 2 - 0.17, -L / 2 + i * W));
            for (const f of ['+z', '-z'] as const) m2.pane(f, f === '+z' ? 0 : -D, x - 0.17, x + 0.17, 0.3, EAVE - 0.27, tint(wall, -0.035), 0.05);
          }
          for (let i = 0; i < N; i++) {
            const x = -L / 2 + (i + 0.5) * W, q = i % 2 ? 1 : -1, k = `${s}${i}`;
            // a door and a window under shallow brick arches, seen from the lane
            m2.arch(0, x - q * 0.85, 1.3, 0.3, 1.95, 0.3, trim, 0.03, 4);
            m2.arch(0, x - q * 0.85, 0.95, 0.3, 1.92, 0.18, trait(b, k + 'o') < 0.25 ? SHADE : wood, 0.045, 4);
            m2.arch(0, x + q * 0.95, 1.35, 1.05, 1.25, 0.28, trim, 0.03, 4);
            m2.arch(0, x + q * 0.95, 0.95, 1.15, 1.12, 0.17, P.windowDark, 0.045, 4);
            m2.pane('+z', 0, x + q * 0.95 - 0.02, x + q * 0.95 + 0.02, 1.15, 2.4, wood, 0.06);
            m2.box(x - q * 0.85 - 0.6, x - q * 0.85 + 0.6, 0, 0.18, 0, 0.42, P.concrete);
            m2.pane('-z', -D, x - q * 0.6 - 0.42, x - q * 0.6 + 0.42, 0.3, 2.2, wood, 0.03);
            win(m2, '-z', -D, x + q * 1.0, 1.35, 0.6, 0.8, trim);
            if (flat && trait(b, k + 'r') < 0.5) m2.box(x - 0.9, x + 0.6, 3.3, 3.75, -4.2, -3.2, P.caneGreen);
          }
          for (const f of ['+x', '-x'] as const) m2.pane(f, f === '+x' ? L / 2 : -L / 2, -D / 2 - 0.3, -D / 2 + 0.3, 3.35, 3.85, SHADE, 0.02);
        };
        row(m);
      }, rot);
      if (late) {
        for (const z of [15.5, 3.2, -9.1]) pole(m, -4.05, z, 6.8);
        for (const o of [-0.5, 0.5]) for (const y of [6.52, 5.97]) { m.wire([-4.05 + o, y, 15.5], [-4.05 + o, y, 3.2], 0.45); m.wire([-4.05 + o, y, 3.2], [-4.05 + o, y, -9.1], 0.45); }
        for (const [z, s] of [[3.2, 1], [-9.1, 1], [-9.1, -1], [3.2, -1]]) m.wire([-4.05, 5.9, z], [s * FX, 3.0, z - 1.5], 0.3);
        for (const z of [3.2, -9.1]) { m.rod([-4.05, 5.2, z], [-3.2, 5.3, z], 0.07, P.steel); bulb(b, m, -3.2, 5.08, z, 4.5); }
      }
    });
    if (!late) b.sym((s) => b.light([s * 3.9, 0, 1.8], 1.4, 0xffb060));
    b.sym((s) => {
      b.collider(D, L, { at: [s * (FX + D / 2), 0, ZC] });
      b.collider(0.3, L, { at: [s * (FX + D + YD - 0.1), 0, ZC] });
      b.collider(10, 6, { at: [s * 11, 0, 11.9] });
    });
  },
};
