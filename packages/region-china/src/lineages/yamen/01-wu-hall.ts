import { P, tint, type BuildingDef } from '@ah/kit';
import { Flat, hall, wallRun } from './shared';

/** The enclosure: rammed-earth walls round x -20..20, z -28..26, with a gate in the front. */
const EX = 20;
const EZ0 = -28;
const EZ1 = 26;
const GATE = 2.6;
const WALL_H = 4.2;
const WALL_T = 1.6;
/** The platform and the hall on it. */
const HZ = -9;
const BASE = 3.0;

export const wuHall: BuildingDef = {
  id: 'wu-hall',
  name: 'Hall of the king of Wu',
  style: 'Spring and Autumn, Wu',
  date: 'c. 514 BC',
  summary:
    'By tradition the king of Wu, Helü, had a great walled city built here in 514 BC, and in it his palace: timber halls standing on platforms of earth rammed hard in layers, inside walls of the same earth. ' +
    'Nothing of it stands, and its exact site is argued over, so this is a reconstruction: the platform, the posts set round a hall of plastered wattle, the steep thatched roof with straight slopes and the walled enclosure follow excavated palace sites of the period, most of them in the north. ' +
    'Raising the hall high above the courtyard is the oldest way Chinese builders showed rank, and every later hall on this plot keeps it.',
  materials: ['rammed earth', 'timber posts', 'wattle plastered with mud', 'thatch'],
  lookFor: [
    { label: 'Rammed-earth platform', note: 'Earth packed down in thin layers between boards (hangtu) until it is as hard as soft rock; the hall stands on it, high above the yard.', at: [9.5, 2.2, HZ + 8.6] },
    { label: 'Rammed-earth wall', note: 'The enclosure is built the same way, and the lines of the layers show on its face.', at: [EX + 0.9, 2.6, 10] },
    { label: 'Thatched hip roof', note: 'Four straight slopes of thatch on a timber frame; the curved, tiled Chinese roof lies many centuries ahead.', at: [6, BASE + 7.5, HZ + 3] },
    { label: 'Ring of posts', note: 'Timber posts set round the hall carry the eaves; the walls between them carry nothing.', at: [-8.8, BASE + 1.8, HZ + 6.2] },
    { label: 'Gate', note: 'A gap in the earth wall under a small thatched roof, facing south like the hall.', at: [0, 3.2, EZ1 + 1] },
  ],
  modelledOn:
    'A reconstruction. The Spring and Autumn walled city excavated at Mudu, west of Suzhou, in 2009 and 2010 (with walls, water gates and a smaller inner enclosure) is thought by some archaeologists to be the Wu capital; the hall itself follows excavated palace platforms of the period, mostly in the north',
  influences: ['rammed-earth'],
  build(b) {
    const earth = tint(P.rammedEarth, b.range(-0.02, 0.02));
    const layer = tint(earth, -0.07);
    const timber = tint(P.tungOilWood, -0.08);
    const thatch = b.pick([P.thatch, tint(P.thatch, -0.03)]);
    const f = new Flat(b);

    // ---- the enclosure of rammed earth, capped with thatch against the rain
    const cap = { coping: P.thatchOld, ridge: P.thatchOld };
    wallRun(b, -EX, EZ0, EX, EZ0, WALL_H, WALL_T, earth, cap);
    wallRun(b, -EX, EZ0, -EX, EZ1, WALL_H, WALL_T, earth, cap);
    wallRun(b, EX, EZ0, EX, EZ1, WALL_H, WALL_T, earth, cap);
    wallRun(b, -EX, EZ1, -GATE, EZ1, WALL_H, WALL_T, earth, cap);
    wallRun(b, GATE, EZ1, EX, EZ1, WALL_H, WALL_T, earth, cap);
    // the layers of ramming, on the outer faces
    for (let y = 0.5; y < WALL_H - 0.2; y += 0.55) {
      f.rect(layer, [0, 0, EZ0 - WALL_T / 2], '-z', 0, y, EX * 2, 0.05, 0.01);
      f.rect(layer, [EX + WALL_T / 2, 0, (EZ0 + EZ1) / 2], '+x', 0, y, EZ1 - EZ0, 0.05, 0.01);
      f.rect(layer, [-EX - WALL_T / 2, 0, (EZ0 + EZ1) / 2], '-x', 0, y, EZ1 - EZ0, 0.05, 0.01);
      b.sym((s) => f.rect(layer, [s * (EX + GATE) / 2, 0, EZ1 + WALL_T / 2], '+z', 0, y, EX - GATE, 0.05, 0.01));
    }
    b.collider(EX * 2 + WALL_T, WALL_T, { at: [0, 0, EZ0] });
    b.sym((s) => {
      b.collider(WALL_T, EZ1 - EZ0, { at: [s * EX, 0, (EZ0 + EZ1) / 2] });
      b.collider(EX - GATE, WALL_T, { at: [s * (EX + GATE) / 2, 0, EZ1] });
    });

    // ---- the gate: posts in the gap and a small thatched gable roof over it
    b.sym((s) => {
      for (const z of [EZ1 - 1.1, EZ1 + 1.1]) b.cyl(0.18, 3.4, timber, { at: [s * (GATE - 0.3), 0, z], segs: 7 });
    });
    b.box(GATE * 2, 0.3, 0.3, timber, { at: [0, 3.4, EZ1 + 1.1] });
    b.box(GATE * 2, 0.3, 0.3, timber, { at: [0, 3.4, EZ1 - 1.1] });
    b.curvedRoof(GATE * 2 + 0.4, 3.0, 2.3, thatch, { at: [0, 3.7, EZ1], form: 'hip', sag: 0.05, upturn: 0, overhang: 0.8, thick: 0.35, ridgeEnds: 'none', ridgeColor: P.thatchOld, segs: 3 });

    // ---- the platform and the hall on it
    const H = hall(b, {
      at: [0, 0, HZ],
      bays: [3.2, 3.6, 4.0, 3.6, 3.2],
      depths: [2.2, 3.6, 3.6, 2.2],
      base: BASE,
      margin: 2.6,
      baseColor: earth,
      baseTop: tint(P.earth, 0.04),
      stairs: [{ side: '+z', w: 4.2 }],
      colH: 3.5,
      r: 0.2,
      timber,
      wall: P.mudPlaster,
      front: 'doors',
      doorBays: 1,
      veranda: true,
      pattern: 'bars',
      roofH: 5.2,
      roofColor: thatch,
      roof: { form: 'hip', sag: 0.06, upturn: 0, overhang: 1.4, thick: 0.45, ridgeEnds: 'none', ridgeColor: P.thatchOld, ridgeH: 0.5, ridgeW: 0.5, segs: 3 },
    });
    // layers of ramming on the platform's faces
    const PW = H.W / 2 + 2.6;
    const PD = H.D / 2 + 2.6;
    b.solid(() => {
      const faces = new Flat(b);
      for (let y = 0.45; y < BASE - 0.2; y += 0.45) {
        b.sym((s) => faces.rect(layer, [s * PW, 0, HZ], s > 0 ? '+x' : '-x', 0, y, PD * 2, 0.04, 0.01));
        faces.rect(layer, [0, 0, HZ - PD], '-z', 0, y, PW * 2, 0.04, 0.01);
        b.sym((s) => faces.rect(layer, [s * (PW + 2.1) / 2, 0, HZ + PD], '+z', 0, y, PW - 2.1, 0.04, 0.01));
      }
      faces.flush();
    });

    // ---- two lesser halls at the foot of the platform, east and west, facing the yard
    b.sym((s) => {
      const x = s * 13;
      const z = 9;
      b.box(4.6, 2.5, 9, P.mudPlaster, { at: [x, 0.3, z] });
      b.box(5.2, 0.3, 9.6, earth, { at: [x, 0, z] });
      b.curvedRoof(4.6, 9, 2.4, thatch, { at: [x, 2.8, z], form: 'xuanshan', ridge: 'z', sag: 0.05, upturn: 0, overhang: 0.8, verge: 0.5, thick: 0.4, ridgeEnds: 'none', ridgeColor: P.thatchOld, wall: P.mudPlaster, segs: 3 });
      const face = s > 0 ? '-x' : '+x';
      for (const dz of [-2.6, 2.6]) b.panel(1.0, 2.0, timber, { at: [x - s * 2.3, 0.3, z + dz], facing: face });
      b.collider(5.2, 9.6, { at: [x, 0, z] });
    });

    // ---- a well and a pair of trees in the yard
    b.cyl(0.8, 0.6, earth, { at: [-6, 0, 16], segs: 8 });
    b.cyl(0.55, 0.62, P.windowDark, { at: [-6, 0, 16], segs: 8, glow: false });
    b.tree(7.5, { at: [7, 0, 18] });
    b.tree(6.5, { at: [-15, 0, -20] });
    b.tree(6, { at: [15, 0, -21] });
    f.flush();
  },
};
