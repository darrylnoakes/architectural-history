import { P, charpoy, handPump, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Batch, OLD, SHADE, batch, bicycle, donkey, door, kiln, oneOf, pole, pot, trait, washing, well } from './shared';

/*
 * The plot is 28 x 24 with the road along +Z. A lane runs back from the road between the potters'
 * yards; a drain down the right-hand side divides them from the leather workers' two huts.
 */
const LANE = -2.9; // middle of the lane
const DRAIN = 8.1;

/** One household: a yard 7.4 wide and 9.4 deep with its opening on the lane (local +Z). */
function household(b: Builder, key: string, tiled: boolean): void {
  const t = (n: string) => trait(b, key + n);
  const mud = oneOf(b, key + 'mud', [P.mudWall, P.gobarPlaster, tint(P.mudWall, 0.05), mix(P.mudWall, P.ochreWash, 0.3)]);
  const straw = t('straw') < 0.5 ? P.thatch : P.thatchOld;
  const s = t('side') < 0.5 ? 1 : -1;
  batch(b, (m) => m.at(0, 0, 0, () => {
    m.floor(-3.7, 3.7, -4.7, 4.7, 0.03, tint(P.dungFloor, 0.04));
    // the main house across the back of the yard, one room or two
    const two = t('two') < 0.6;
    const x0 = two ? -3.5 : -2.4, x1 = 3.5;
    m.taper(x0, x1, 0, 2.2, -4.5, -1.5, 0.07, mud);
    if (tiled) m.roof(x0, x1, -4.5, -1.5, 2.2, 1.15, P.khaprail, { ov: 0.5, verge: 0.3, t: 0.12, wall: mud, ribs: 0.5, cap: tint(P.khaprail, -0.08) });
    else m.roof(x0, x1, -4.5, -1.5, 2.2, 1.65, straw, { ov: 0.55, t: 0.28, hip: t('hip') < 0.5 ? 1.3 : 0, verge: 0.35, wall: mud, cap: tint(straw, -0.1) });
    for (const x of two ? [-1.8, 1.8] : [0.8]) door(m, '+z', -1.5, x, 0, 0.85, 1.75, x < 0 ? SHADE : P.oak, P.oakDark);
    const nx = two ? 0.05 : 2.1;
    m.pane('+z', -1.5, nx, nx + 0.35, 1.2, 1.55, SHADE, 0.03);
    m.pane('-z', -4.5, x1 - 1.4, x1 - 1.0, 1.4, 1.7, SHADE, 0.03);
    // a platform along the house front
    m.taper(x0 + 0.1, x1 - 0.1, 0, 0.28, -1.5, -0.7, 0.04, tint(mud, 0.03));
    // a second, smaller room beside the opening, or an open shed for the clay
    const room = t('room') < 0.65;
    if (room) {
      const tile2 = tiled && t('r2') < 0.6;
      m.taper(0.9, 3.6, 0, 2.0, 1.6, 4.6, 0.07, mud);
      m.roof(0.9, 3.6, 1.6, 4.6, 2.0, 1.35, tile2 ? P.khaprail : straw, { ov: 0.35, verge: 0.25, t: tile2 ? 0.14 : 0.24, wall: mud, ribs: tile2 ? 0.55 : undefined });
      door(m, '-x', 0.9, 3.0, 0, 0.8, 1.65, P.oak, P.oakDark);
      m.pane('+z', 4.6, 1.9, 2.4, 1.1, 1.4, SHADE, 0.02);
    } else {
      for (const x of [1.2, 3.4]) for (const z of [1.9, 4.3]) m.box(x - 0.06, x + 0.06, 0, z < 2 ? 2.1 : 1.75, z - 0.06, z + 0.06, P.oakDark, { top: false });
      m.slope(0.9, 3.65, 1.5, 2.15, 4.65, 1.7, straw, { t: 0.2 });
    }
    // the yard wall
    const w = tint(mud, 0.02), h = 1.35;
    m.taper(-3.7, -3.38, 0, h, -1.6, 4.7, 0.04, w);
    m.taper(3.4, 3.7, 0, h, -1.6, 1.65, 0.04, w);
    m.taper(-3.7, -1.0, 0, h, 4.38, 4.7, 0.04, w);
    m.loose(() => {
      // dung cakes stuck on it to dry
      if (t('cakes') < 0.6) for (let i = 0; i < 6; i++) for (const y of [0.45, 0.8]) m.pane('+z', 4.7, -3.4 + i * 0.36 + (y > 0.6 ? 0.1 : 0), -3.18 + i * 0.36 + (y > 0.6 ? 0.1 : 0), y, y + 0.22, 0x6b5a3e, 0.02);
    });
    m.loose(() => {
      // the wheel: a heavy disc turned by hand with a stick, clay beside it
      const [wx, wz] = room ? [-0.6, 1.0] : [2.3, 3.1];
      m.turn([[0.12, 0], [0.12, 0.2], [0.5, 0.2], [0.5, 0.3], [0, 0.32]], 9, wx, 0.03, wz, P.buffSandstone);
      m.turn([[0.13, 0], [0.19, 0.14], [0.1, 0.26], [0, 0.24]], 6, wx, 0.34, wz, P.mudWall);
      m.taper(wx + 0.65, wx + 1.3, 0, 0.35, wz - 1.0, wz - 0.3, 0.2, 0x7d6a55);
    });
    // pots set out to dry in rows
    const wet = tint(P.mudWall, -0.04);
    const n = 5 + Math.floor(t('pots') * 5);
    for (let i = 0; i < n; i++) pot(m, -2.9 + (i % 3) * 0.55, 0.03, 0.6 + Math.floor(i / 3) * 0.6, 0.2 + ((i * 7) % 3) * 0.025, i % 5 ? wet : P.terracotta);
    // the hearth and the grain jar
    m.box(-0.5, 0.15, 0.28, 0.5, -1.45, -1.0, tint(mud, -0.08));
    m.loose(() => {
      m.box(-0.3, -0.08, 0.5, 0.54, -1.32, -1.12, P.windowLit);
      m.turn([[0.3, 0], [0.42, 0.45], [0.36, 1.0], [0, 1.2]], 7, 3.0, 0, -0.35, tint(P.gobarPlaster, 0.05));
    });
  }, s));
  b.light([-s * 0.2, 0, -0.6], 1.8, 0xff8a3c);
}

/** One of the leather workers' huts: lower and smaller, the thatch down to the shoulder. */
function poorHut(b: Builder, m: Batch, x0: number, x1: number, z0: number, z1: number, key: string): void {
  const mud = tint(P.mudWall, -0.04 + trait(b, key) * 0.04);
  m.taper(x0, x1, 0, 1.75, z0, z1, 0.08, mud);
  m.roof(x0, x1, z0, z1, 1.72, 1.3, P.thatchOld, { ov: 0.4, t: 0.24, hip: 0.9, cap: tint(P.thatchOld, -0.1) });
  m.pane('-x', x0, (z0 + z1) / 2 - 0.4, (z0 + z1) / 2 + 0.4, 0, 1.5, SHADE, 0.02);
  m.pane('+z', z1, (x0 + x1) / 2 - 0.15, (x0 + x1) / 2 + 0.15, 0.95, 1.2, SHADE, 0.02);
}

export const pottersLane: BuildingDef = {
  id: 'potters-lane',
  name: 'Potters’ lane',
  style: 'Vernacular of the Doab, mud and thatch',
  date: 'c. 1660',
  summary:
    'Artisans’ quarters must have existed in the Kushan city and under the Sultans of Delhi, but they are too poorly known here to model, so this plot begins late. ' +
    'Five potter families live in mud houses round small yards at the edge of the town. Each yard is a workshop as well as a home, with a wheel, pots drying in rows and a donkey to carry clay. ' +
    'Across a drain stand two poorer huts, of leather workers, who skin dead cattle and make shoes and well buckets. Castes treated as untouchable had to live outside the town or village and could not draw water from the others’ well, so these two families have a well of their own.',
  materials: ['mud and chopped straw', 'thatch of grass', 'country tile (khaprail)', 'cow dung plaster', 'fired clay'],
  lookFor: [
    { label: 'Open kiln', note: 'Dried pots are stacked with cakes of cow dung, covered with ash and straw, and left to burn slowly.', at: [4.6, 1.9, 8.4] },
    { label: 'The potters’ well', note: 'Shared by the houses on this side of the drain, and by them only.', at: [0.6, 1.2, 3.6] },
    { label: 'The other well', note: 'The leather workers were forbidden to draw from the potters’ well, and use this one.', at: [11.6, 1.0, 3.2] },
    { label: 'Drain', note: 'The waste water of the lane runs along the line that divides the two quarters.', at: [8.1, 0.3, -2] },
    { label: 'Country tile', note: 'Small clay tiles (khaprail) last longer than thatch and do not catch fire.', at: [-12, 3.6, 7.9] },
  ],
  modelledOn:
    'Generic. No such lane of the seventeenth century survives here. The houses are taken from mud houses of the district in later times. Separate leather workers’ quarters are mentioned in British accounts of the region, such as William Crooke’s of 1896, and a well of their own in G. W. Briggs’s book of 1920.',
  revisions: [
    { year: 1980, note: 'The constitution of 1950 abolished untouchability, and an act of 1955 made it an offence to keep anyone from a well or a tap on that ground. In many places separate wells went on for decades. By about 1980 there is a steel hand pump on each side of the drain and electric wire has reached the lane.' },
  ],
  build(b) {
    // ---- the ground: the lane, the drain between its banks
    batch(b, (m) => {
      m.floor(-13.9, 7.4, -11.9, 11.9, 0.012, P.dungFloor);
      m.floor(8.8, 13.9, -11.9, 11.9, 0.012, tint(P.dungFloor, -0.05));
      m.floor(LANE - 1.3, LANE + 1.3, -11.9, 11.9, 0.022, tint(P.dungFloor, 0.07));
      m.floor(DRAIN - 0.35, DRAIN + 0.35, -11.9, 11.9, 0.03, 0x3c3b30);
      for (const s of [-1, 1]) m.taper(DRAIN + s * 0.55 - 0.25, DRAIN + s * 0.55 + 0.25, 0, 0.22, -11.9, 11.9, 0.12, tint(P.mudWall, -0.06));
      m.box(DRAIN - 1.0, DRAIN + 1.0, 0.22, 0.29, 6.2, 6.6, P.oak, { under: true }); // a plank across it
    });
    // ---- the potters: three yards on the left of the lane, two on the right
    const hero = b.variant === 0;
    [7.9, 0, -7.9].forEach((z, i) => b.group({ at: [-9.2, 0, z], rotY: Math.PI / 2 }, () => household(b, `w${i}`, hero ? i === 0 : trait(b, `wt${i}`) < 0.45)));
    [-1.75, -8.1].forEach((z, i) => b.group({ at: [2.7, 0, z], rotY: -Math.PI / 2, scale: [i ? 0.98 : 0.72, 1, 0.98] }, () => household(b, `e${i}`, hero ? i === 1 : trait(b, `et${i}`) < 0.45)));

    // ---- the open ground with the well and the kiln
    batch(b, (m) => {
      well(m, OLD.well[0], OLD.well[1], 0.85, P.lakhauri, P.ghatStone, true);
      kiln(b, m, OLD.kiln[0], OLD.kiln[1], 1.75);
    });
    b.light([5.7, 0, 10.6], 2.6, 0xff7a30);
    neem(b, 7.4, [OLD.neem[0], 0, OLD.neem[1]], { seed: b.seed });
    batch(b, (m) => {
      // a stack of dung cakes under a skin of mud and straw, as tall as a man
      m.loose(() => m.turn([[0.85, 0], [0.95, 0.7], [0.75, 1.3], [0, 2.0]], 8, 7.0, 0, 5.0, 0x7a6a4c));
      // finished pots stacked for sale
      const by = trait(b, 'stock') < 0.5 ? 3 : 0;
      for (let i = 0; i < 9 + by; i++) pot(m, 0.4 + (i % 4) * 0.47, i > 7 ? 0.36 : 0, 10.9 + (i > 7 ? 0.2 : Math.floor(i / 4) * 0.47), 0.23, tint(P.terracotta, ((i * 5) % 3) * 0.03 - 0.03));
      pot(m, OLD.well[0] - 1.4, 0.2, OLD.well[1] + 0.7, 0.2, P.terracotta);
      if (trait(b, 'wash') < 0.6) washing(m, [-1.0, 1.9, 6.4], [2.0, 1.9, 6.8], 3, Math.floor(trait(b, 'k') * 8));
    });
    // ---- the donkeys, and what else is in the lane
    donkey(b, [LANE + 0.2, 0, trait(b, 'd') * 8 - 3], trait(b, 'dr') < 0.5 ? 0.2 : Math.PI, true);
    donkey(b, [6.2, 0, 2.6], 2.2 + trait(b, 'e'), false, 0x9a9184);
    if (trait(b, 'bed') < 0.6) charpoy(b, [-0.3, 0, 7.6], 0.4);

    // ---- across the drain: two huts, their well, the pits and the hides
    batch(b, (m) => {
      poorHut(b, m, 10.4, 13.3, -4.2, -1.5, 'l0');
      poorHut(b, m, 10.2, 13.4, -10.6, -7.6, 'l1');
      well(m, OLD.otherWell[0], OLD.otherWell[1], 0.65, tint(P.mudWall, 0.02), tint(P.mudWall, -0.06), false);
      for (const [x, z] of [[10.0, 8.0], [11.7, 9.0], [10.3, 10.3]]) {
        m.turn([[0.75, 0], [0.62, 0.16], [0.55, 0.16]], 9, x, 0, z, tint(P.mudWall, -0.05));
        m.turn([[0.56, 0.1], [0, 0.1]], 9, x, 0, z, 0x5b3a26);
      }
      m.loose(() => {
        // hides stretched on frames to dry
        for (const [i, z] of [[0, 6.4], [1, 9.0]]) {
          const x = 13.2;
          for (const k of [-0.8, 0.8]) m.rod([x, 0, z + k], [x, 1.9, z + k], 0.08, P.oakDark);
          m.rod([x, 1.8, z - 0.9], [x, 1.8, z + 0.9], 0.07, P.oakDark);
          for (const f of ['+x', '-x'] as const) {
            m.pane(f, x, z - 0.6, z + 0.6, 0.55, 1.75, i ? 0x9c7650 : 0x7d5a3c, 0.03);
            m.pane(f, x, z - 0.75, z + 0.75, 0.9, 1.45, i ? 0x9c7650 : 0x7d5a3c, 0.025);
          }
        }
      });
      m.loose(() => m.box(9.6, 9.85, 0, 0.3, -3.3, -2.9, P.windowLit));
      m.box(9.5, 9.95, 0, 0.34, -3.42, -3.3, P.mudWall);
      m.box(9.5, 9.95, 0, 0.34, -2.9, -2.78, P.mudWall);
    });
    b.light([9.6, 0, -3.1], 1.6, 0xff8a3c);

    if (b.since(1980)) {
      handPump(b, [6.4, 0, 0.9 + 2.9], -0.6);
      handPump(b, [9.9, 0, 0.4], 0.5);
      bicycle(b, [LANE + 0.6, 0, 10.4], 0.3);
      batch(b, (m) => {
        const px = LANE - 1.15;
        pole(m, px, 11.6, 7, P.oakDark);
        pole(m, px, -11.6, 7, P.oakDark);
        for (const s of [-0.5, 0.5]) m.wire([px + s, 6.7, 11.6], [px + s, 6.7, -11.6], 0.6);
        m.wire([px, 6.2, 11.6], [-11.5, 3.2, 8], 0.3);
        m.box(px, px + 0.95, 5.5, 5.58, 11.56, 11.64, P.steel, { under: true });
        m.box(px + 0.8, px + 1.0, 5.32, 5.5, 11.5, 11.7, P.windowLit, { under: true });
      });
      b.light([LANE - 0.2, 0, 11], 4, 0xffd890);
    }

    // ---- what stops a walker: the houses, not the yards
    for (const z of [7.9, 0, -7.9]) b.collider(3, 7, { at: [-12.2, 0, z] });
    b.collider(3, 5, { at: [5.7, 0, -1.75] });
    b.collider(3, 7, { at: [5.7, 0, -8.1] });
    b.collider(4.2, 4.2, { at: [4.6, 0, 8.4] });
    b.collider(3, 2.7, { at: [11.9, 0, -2.85] });
    b.collider(3.3, 3, { at: [11.85, 0, -9.1] });
    b.collider(2, 2, { at: [0.6, 0, 3.6] });
    b.collider(1.7, 1.7, { at: [11.6, 0, 3.2] });
  },
};
