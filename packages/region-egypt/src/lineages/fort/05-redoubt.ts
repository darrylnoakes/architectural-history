import { P, camel, datePalm, donkey, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, block, clutter, fr, gun, lineWall, offsetLine, ridgeTent, torch, wallStair, type Pt } from './shared';

/**
 * The crest of the bank, from one side of the gate (+Z) round by the river side (-Z) to the other.
 * The two bastions are the points at (±15.4, -13.4); two smaller salients cover the gate.
 */
const HALF: Pt[] = [[2.2, 9.6], [7, 9.6], [14.4, 13], [11.6, 5], [11.6, -4.2], [14.6, -5.6], [15.4, -13.4], [7, -12.4], [5.8, -9.4]];
const LINE: Pt[] = [...HALF, ...HALF.slice().reverse().map(([x, z]): Pt => [-x, z])];

function build(b: Builder) {
  const earth = mix(P.nileMud, P.mudBrickEgypt, 0.45), mud = P.mudPlasterNile;

  // ---- the bank: a steep outer face of mud brick, a parapet of earth, a step behind it for the men to fire from
  const Face = new Bag(), Bank = new Bag(), Glacis = new Bag(), Ditch = new Bag();
  lineWall(Face, LINE, [[0.95, 0], [0.35, 1.75], [0, 1.8]]);
  lineWall(Bank, LINE, [[0.35, 1.75], [0, 2.35], [-1.1, 2.5], [-1.35, 1.35], [-2.3, 1.3], [-3.5, 0]]);
  // ---- beyond the ditch the ground is banked up in a long slope, so that shot flies over
  const out = LINE.map(([x, z]): Pt => [x, z]);
  lineWall(Ditch, out, [[0.95, 0.03], [2.7, 0.03]]);
  lineWall(Glacis, out, [[2.7, 0], [3.1, 0.95], [5, 0.02]]);
  b.solid(() => {
    Face.add(b, P.mudBrickEgypt);
    Bank.add(b, earth);
  });
  Ditch.add(b, tint(P.floodSilt, 0.06));
  Glacis.add(b, tint(P.desertGravel, -0.02));

  // ---- the gate: palm logs, two leaves, and a bridge of planks over the ditch
  b.sym((s) => {
    b.cyl(0.24, 3.5, P.palmLog, { at: [s * 1.75, 0, 9.7], segs: 7 });
    for (let i = 0; i < 4; i++) b.cyl(0.13, 2.5 - 0.12 * i, P.palmLog, { at: [s * (2.05 + i * 0.27), 0, 10.2], segs: 5 });
    b.group({ at: [s * 1.6, 0, 9.6], rotY: s * 1.15 }, () => b.box(1.55, 2.4, 0.12, tint(P.palmLog, -0.07), { at: [-s * 0.78, 0.1, 0] }));
  });
  b.log(0.2, 4.1, P.palmLog, { at: [0, 3.1, 9.7], segs: 6 });
  b.box(2.9, 0.14, 5, tint(P.palmLog, 0.05), { at: [0, 0.1, 12.6] });

  // ---- four guns, two to each bastion, raised on platforms to fire over the parapet
  b.sym((s) => {
    const T = new Bag();
    T.box(fr([s * 11.3, 0, -9.3]), -2.6, 2.6, 0, 1.25, -2.3, 2.3);
    wallStair(T, fr([s * 11.3, 0, -4.4], Math.PI / 2), 2.6, 1.25, 1.6, 4);
    T.add(b, earth);
    b.box(4.8, 0.08, 4.2, P.palmLog, { at: [s * 11.3, 1.25, -9.4] });
    gun(b, [s * 12.6, 1.33, -9.6], Math.PI - s * 0.38);
    gun(b, [s * 9.9, 1.33, -9.6], Math.PI + s * 0.12);
    // gabions: baskets of earth
    b.loose(() => {
      for (const [x, z] of [[8.5, -11.3], [11.2, -11.6], [13.9, -11.9]] as const) b.cyl(0.42, 1.05, P.reedMat, { at: [s * x, 2.2, z], segs: 7 });
    });
    b.loose(() => b.box(0.8, 0.5, 0.8, tint(P.iron, 0.05), { at: [s * 8.4, 0, -5.4] }));
    b.collider(5.2, 4.6, { at: [s * 11.3, 0, -9.3] });
  });

  // ---- a sheikh's house, older than the bank, now the officers' quarters
  block(b, 7, 6, 5.6, mud, { at: [-5, 0, -4.4], doors: [0.8], windows: [[-2, 3.9], [0.4, 3.9], [2.4, 3.9]], lean: 0.03 });
  b.panel(1.5, 2.2, P.limewashNile, { at: [-4.2, 0, -1.66], depth: 0.02 });
  b.panel(1, 1.85, tint(P.palmLog, -0.2), { at: [-4.2, 0, -1.64], depth: 0.06 });
  block(b, 4, 3, 5.6, mud, { at: [0.45, 0, -4.4], doors: [0], windows: [], lean: 0.03 });
  clutter(b, [-5.4, 6.03, -4.4], 0.3);
  const St = new Bag();
  wallStair(St, fr([2.6, 0, -7.25], Math.PI), 4, 3, 0.9, 7);
  St.add(b, mud);

  // ---- the soldiers' tents, the flag, the water, the animals
  for (const [x, z] of [[5.6, 5.4], [5.6, 2], [5.6, -1.4], [-6.4, 5.4], [-6.4, 2]] as const) ridgeTent(b, 2.9, 3.6, 2.1, [x, 0, z], x > 0 ? -Math.PI / 2 : Math.PI / 2, tint(P.linenSail, x > 0 ? 0 : 0.03));
  b.loose(() => b.cyl(0.1, 9.5, P.cedarMast, { at: [0, 0, 1.6], rTop: 0.05, segs: 6 }));
  b.loose(() => [P.doorBlue, P.white, P.postRed].forEach((c, i) => b.box(0.8, 1.5, 0.04, c, { at: [0.46 + i * 0.8, 7.7, 1.6], jitter: false })));
  waterJars(b, [-2.4, 0, 6.6], 0.5, { kind: 'ballas', n: 8 });
  donkey(b, [2, 0, 5.4], 2.6, { panniers: true });
  camel(b, [-9, 0, -0.4], 0.4, { kneeling: true, load: true });
  datePalm(b, 8.5, [-0.6, 0, -8.2], { seed: 3 });
  // a cooking fire
  b.loose(() => b.cyl(0.5, 0.12, P.basaltBlack, { at: [1.6, 0, -0.4], segs: 7 }));
  b.loose(() => b.cone(0.24, 0.45, tint(P.brickOrange, 0.02), { at: [1.6, 0.1, -0.4], segs: 5, glow: true }));
  b.light([1.6, 0, -0.4], 5, 0xff9040);
  torch(b, [-2.6, 0, 8], 1.9, 4);
  b.light([-4.2, 0, -0.8], 2.6, 0xffb060);

  // ---- the bank as a walker meets it: one block to each length
  const mid = offsetLine(LINE, -0.6);
  for (let i = 0; i + 1 < mid.length; i++) {
    const [x0, z0] = mid[i], [x1, z1] = mid[i + 1];
    b.collider(Math.hypot(x1 - x0, z1 - z0), 2.4, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(-(z1 - z0), x1 - x0) });
  }
  b.collider(7, 5.6, { at: [-5, 0, -4.4] });
  b.collider(4, 5.6, { at: [0.45, 0, -4.4] });
}

export const redoubt: BuildingDef = {
  id: 'redoubt',
  name: 'French redoubt',
  style: 'European field fortification',
  date: '1799',
  summary:
    'A fort made in weeks, of what the ground gives: earth, mud brick and palm logs. ' +
    'In January 1799 a French division under General Desaix, sent up the Nile by Bonaparte, reached this reach of the river, and for a little over a year small garrisons held a very long valley. ' +
    'The banks are low and slanting, for the enemy may have cannon, and are laid out in points so that every stretch is covered from another. The French also rebuilt the fort at Quseir on the Red Sea, more or less in the European manner. What their works at Qena itself looked like could not be established, so this is a typical field work of the time and not a portrait.',
  materials: ['rammed earth and river mud', 'mud brick', 'palm logs', 'canvas', 'woven baskets filled with earth'],
  lookFor: [
    { label: 'Pointed bastions', note: 'Two arrowheads towards the river let the guns fire along the foot of the bank as well as over the water.', at: [14.2, 2.6, -11.6] },
    { label: 'Dry ditch', note: 'The earth for the bank was dug from here. Beyond it a long gentle slope, the glacis, hides the foot of the bank from cannon.', at: [0, 0.4, -11.6] },
    { label: 'Guns on platforms', note: 'Four field guns stand high enough to fire over the parapet, so there is no need of openings.', at: [12.4, 2.6, -9.6] },
    { label: 'Gate of palm logs', note: 'There is little timber in Egypt. Split palm trunks make the gate and the bridge.', at: [0, 3.4, 9.9] },
    { label: 'Older house', note: 'The officers live in a sheikh’s house of mud brick that was there before.', at: [-5, 4.6, -1.5] },
    { label: 'Tricolour', note: 'The flag of the French Republic, blue, white and red since 1794.', at: [1.3, 8.4, 1.7] },
  ],
  modelledOn: 'Generic, after European field fortification of the period; no plan or description of a French work at Qena was found. The ditch is shown shallow, between the bank and the slope beyond it; in life it was dug deeper.',
  build,
};
