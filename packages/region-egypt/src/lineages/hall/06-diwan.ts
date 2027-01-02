import { P, datePalm, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { DARK, EARTH, boxes, flag, horse, jars, mat, mudBlock, mudStair, mudWall, panes, torch, yard, type Pane } from './shared';

/* A square of two-storey ranges round a court. The audience loggia is on the far side and looks north, to the gate. */
const X = 17.0;
const ZF = 16.5; // street face of the front range
const ZB = -19.6;
const F1 = 3.8; // height of the lower storey
const PL = 1.7; // floor of the loggia

export const diwan: BuildingDef = {
  id: 'diwan',
  name: 'Kashif’s court',
  style: 'Ottoman provincial',
  date: '1620',
  summary:
    'Since 1517 Egypt has been a province of the Ottoman empire, and from 1576 a bey sits at Girga as governor of Upper Egypt. Under him district officers called kashifs keep the dikes, judge disputes and collect the taxes, going from village to village with armed horsemen. ' +
    'In many places the sheikhs of the Hawwara, great tribal landowners, do the same work and live in the same style. ' +
    'Such a man’s house is his office. The street sees a gate and blank walls; inside is a court full of horses and petitioners, and at its far end an open arched hall, raised above them, where he sits in the north wind and gives judgment.',
  materials: ['mud brick, with fired brick round the gate and arches', 'mud and lime plaster', 'palm logs', 'turned wood (mashrabiya)', 'reused stone for steps and thresholds'],
  lookFor: [
    { label: 'Audience loggia (maqad)', note: 'An open upper hall with three pointed arches, facing north for the wind. Everyone in the court can see who is being heard.', at: [-5.6, 5.0, -10.3] },
    { label: 'Mounting block', note: 'A stone step for getting on a horse. Until the 1800s a man’s right to ride one in town said a good deal about his rank.', at: [4.6, 1.3, -1.6] },
    { label: 'Barred treasury', note: 'One strong room with a small iron-barred window. Taxes come in as coin and as grain, and part must go on to Girga and Cairo.', at: [9.9, 2.4, -6.4] },
    { label: 'Lattice window (mashrabiya)', note: 'A box of turned wood on the household’s floor. It lets air and light in, and lets the women of the house look out without being looked at.', at: [9.0, 6.4, 6.0] },
    { label: 'Guards’ benches', note: 'Built-in seats on both sides of the arched gate, where guards and petitioners wait.', at: [-3.1, 1.2, ZF + 1.0] },
  ],
  modelledOn:
    'No single building: no kashif’s house of this date is known to survive on the Qena bend. The plan follows Ottoman houses in Cairo, where the raised loggia on the south side of the court is usual, in the mud brick of the south and with hints from the views of Upper Egyptian towns in the Description de l’Egypte',
  influences: ['ottoman-istanbul'],
  revisions: [
    { year: 1799, note: 'In 1799 French troops under General Desaix hold the towns of the bend. Officers are quartered here, a tricolour flies over the gate, and the roof wall is raised and pierced with loopholes. By 1801 the French have gone.' },
  ],
  build(b) {
    const mud = P.mudPlasterNile, white = P.limewashNile, brick = P.romanBrickEgypt, wood = P.mashrabiyaWood;
    const french = b.since(1799);
    yard(b, -X, X, ZB, 20.6, EARTH);

    // ---- the front range: a gate passage between two blocks, a storey above it
    mudBlock(b, -X, -2.2, 10.4, ZF, 7.0, mud, { batter: 0.018, parapet: 0.6 });
    mudBlock(b, 2.2, X, 10.4, ZF, 7.0, mud, { batter: 0.018, parapet: 0.6 });
    b.box(4.8, 3.0, 5.8, mud, { at: [0, 4.4, (10.4 + ZF) / 2], jitter: false });
    // the gate: a tall whitewashed frame of fired brick with a pointed arch, benches in front
    b.archway(5.2, 8.0, white, { at: [0, 0, ZF + 0.25], t: 1.2, open: 2.7, openH: 4.0, shape: 'pointed', surround: brick, surround2: P.ablaqCream, frame: brick, jitter: false });
    b.archway(4.6, 4.5, mud, { at: [0, 0, 10.5], t: 0.5, open: 2.7, openH: 3.8, shape: 'pointed', jitter: false });
    b.box(5.5, 0.3, 1.5, brick, { at: [0, 8.0, ZF + 0.25], jitter: false });
    b.kangura(5.2, 0.6, white, { at: [0, 8.3, ZF + 0.25], d: 1.2, form: 'stepped', only: ['+z'], jitter: false });
    boxes(b, [[0, 5.35, ZF + 0.87, 1.1, 1.0, 0.06]], brick);
    b.sym((s) => {
      boxes(b, [[s * 3.1, 0, ZF + 1.05, 1.9, 0.75, 1.0]], P.cairoLimestone);
      b.collider(1.9, 1, { at: [s * 3.1, 0, ZF + 1.05] });
      b.box(1.3, 3.0, 0.14, P.cedarMast, { at: [s * 1.45, 0, ZF - 1.0], rotY: Math.PI / 2 + s * 0.15, jitter: false });
    });

    // ---- the west range: stables below, rooms above; the east range: stores and the household
    mudBlock(b, -X, -11.0, -15.4, 10.4, F1, mud, { batter: 0.015, parapet: 0.45 });
    mudBlock(b, 10.6, X, -11.4, 10.4, 7.4, mud, { batter: 0.015, parapet: 0.7 });
    b.arcade(15.6, 3.2, 5, mud, { at: [-10.6, 0, 0.6], facing: '+x', t: 0.5, open: 2.3, openH: 2.6, shape: 'pointed', back: DARK, jitter: false });
    boxes(b, [[-10.2, 3.2, 0.6, 1.4, 0.18, 16.2]], P.palmLog);
    // the house over the stores: a lattice box, small shuttered windows
    b.mashrabiya(3.0, 2.5, 1.0, wood, { at: [10.6 + 0.07, 5.0, 6.0], facing: '-x', pattern: 'diagonal', jar: true });
    panes(b, [{ x: 10.6 + 0.07, y: 4.9, z: 0.8, w: 1.0, h: 1.5, f: '-x' }, { x: 10.6 + 0.07, y: 4.9, z: -2.6, w: 1.0, h: 1.5, f: '-x' }], wood, { out: 0.06 });
    panes(b, [-0.6, 4.4, 8.6].map((z) => ({ x: 10.6, y: 0, z, w: 1.1, h: 2.1, f: '-x' as const })), P.cedarMast, { out: 0.06 });
    // the treasury at the end of that range: iron-bound door and barred window
    panes(b, [{ x: 10.6, y: 1.75, z: -6.4, w: 1.3, h: 1.2, f: '-x' }], P.cairoLimestone, { out: 0.05 });
    panes(b, [{ x: 10.6, y: 1.95, z: -6.4, w: 0.9, h: 0.8, f: '-x' }], DARK, { out: 0.08 });
    boxes(b, [-0.3, -0.1, 0.1, 0.3].map((u) => [10.46, 1.95, -6.4 + u, 0.05, 0.8, 0.05]), P.iron);
    panes(b, [{ x: 10.6, y: 0, z: -9.0, w: 1.0, h: 1.9, f: '-x' }], P.iron, { out: 0.07 });

    // ---- the far side: the loggia on its platform, with a closed room behind and a tower-like room beside it
    mudBlock(b, -X, 3.4, ZB, -15.4, 8.0, mud, { batter: 0.012, parapet: 0.6 });
    mudBlock(b, 3.4, X, ZB, -11.4, 9.6, mud, { batter: 0.015, parapet: 0.7 });
    b.box(14.4, PL, 4.4, tint(mud, -0.03), { at: [-3.8, 0, -13.2], jitter: false });
    b.box(14.6, 0.16, 4.5, P.cairoLimestone, { at: [-3.8, PL - 0.05, -13.2], jitter: false });
    b.arcade(14.4, 5.6, 3, white, { at: [-3.8, PL + 0.1, -11.3], t: 0.55, pier: 0.6, open: 3.7, openH: 4.4, shape: 'pointed', piers: 'round', pierColor: P.cairoLimestone, surround: brick, surround2: P.ablaqCream, jitter: false });
    b.box(0.6, 5.6, 4.3, mud, { at: [-10.7, PL + 0.1, -13.2], jitter: false });
    b.box(14.6, 0.3, 4.8, mud, { at: [-3.8, PL + 5.7, -13.2], jitter: false });
    b.box(14.6, 0.5, 0.35, mud, { at: [-3.8, PL + 6.0, -11.05], jitter: false });
    b.collider(14.4, 4.4, { at: [-3.8, 0, -13.2] });
    // inside: a painted dado, cushions on a raised bench, a rug, a lamp
    panes(b, [{ x: -3.8, y: PL + 0.1, z: -15.4, w: 13.4, h: 1.5, f: '+z' }], P.doorTurquoise, { out: 0.03 });
    boxes(b, [[-3.8, PL + 0.1, -14.8, 9, 0.42, 1.0]], P.reliefRed);
    b.loose(() => boxes(b, [-7.2, -3.8, -0.4].map((x) => [x, PL + 0.52, -15.1, 1.5, 0.5, 0.25]), P.reliefYellow));
    mat(b, [-3.8, PL + 0.1, -12.8], 5.4, 1.9, mix(P.reliefRed, P.hajjBlue, 0.12));
    b.loose(() => b.box(0.3, 0.4, 0.3, P.windowLit, { at: [-3.8, PL + 3.7, -12.9], jitter: false }));
    b.loose(() => b.box(0.03, 1.6, 0.03, P.iron, { at: [-3.8, PL + 4.1, -12.9], jitter: false }));
    b.light([-3.8, PL, -12.4], 4, 0xffb060);
    // steps up to the middle arch
    b.stairs(3.2, PL, 2.8, 7, P.cairoLimestone, { at: [-3.8, 0, -9.6], jitter: false });
    // windows of the high room: a lattice screen looking over the court, shutters to the back
    b.mashrabiya(2.2, 2.0, 0.8, wood, { at: [7.0, 6.0, -11.4 - 0.09], facing: '+z', pattern: 'diagonal' });
    panes(b, [{ x: 7.0, y: 0, z: -11.4, w: 1.1, h: 2.1, f: '+z' }], P.cedarMast, { out: 0.06 });
    b.malqaf(2.0, 1.8, mud, { at: [13.4, 9.8, -16.2], facing: '+z', kind: 'scoop', d: 2.0 });

    // ---- openings to the street, the lanes and the back: few, small and high
    const small: Pane[] = [];
    for (const x of [-14, -10, -6, 6, 10, 14]) small.push({ x, y: 5.0, z: ZF - 0.09, w: 0.8, h: 1.1, f: '+z' });
    for (const x of [-12, -6, 0]) small.push({ x, y: 5.4, z: ZB + 0.06, w: 0.7, h: 0.9, f: '-z' });
    for (const x of [7, 13]) small.push({ x, y: 6.8, z: ZB + 0.1, w: 0.7, h: 0.9, f: '-z' });
    for (const z of [-6, 0, 6]) small.push({ x: X - 0.08, y: 5.2, z, w: 0.7, h: 0.9, f: '+x' });
    for (const z of [-7, -1, 5]) small.push({ x: -X + 0.04, y: 2.6, z, w: 0.6, h: 0.5, f: '-x' });
    for (const x of [-13.4, -8.6]) small.push({ x, y: 4.8, z: 10.4 + 0.09, w: 0.9, h: 1.3, f: '-z' });
    for (const x of [5.4, 8.6]) small.push({ x, y: 4.8, z: 10.4 + 0.09, w: 0.9, h: 1.3, f: '-z' });
    panes(b, small.map((p) => ({ ...p, y: p.y - 0.12, w: p.w + 0.3, h: p.h + 0.24 })), white, { out: 0.03 });
    panes(b, small, wood, { out: 0.06 });
    panes(b, [-8, -5].map((x) => ({ x, y: 0, z: 10.4, w: 1.05, h: 2.0, f: '-z' as const })), P.cedarMast, { out: 0.06 });

    // ---- roofs: a pigeon loft, jars, straw, a stair from the stable roof
    mudStair(b, [-12.4, 4.0, -9.9], 0, 1.1, 3.8, 5.4, mud);
    b.box(2.6, 1.8, 2.2, mud, { at: [13.6, 7.6, -6.6], jitter: false });
    panes(b, [0.4, 0.95].flatMap((y) => [-0.8, 0, 0.8].map((u) => ({ x: 13.6 + u, y: 7.6 + y, z: -5.5, w: 0.25, h: 0.25, f: '+z' as const }))), DARK);
    b.loose(() => b.blob(1.2, P.wheatStubble, { at: [-14.6, 4.3, 6.6], stretch: [1.1, 0.7, 1.6], jitter: false }));
    jars(b, [[14.4, 7.6, 4], [15.2, 7.6, 4.4], [14.6, 7.6, 5]], { r: 0.24, h: 0.7 });
    mat(b, [13.4, 7.62, 0], 2.4, 3.4, P.reedMat);
    mat(b, [-8, 7.22, 13.4], 2.4, 3.2, P.reedMat, 0.1);

    // ---- the court: horses, the mounting block, water, a palm, mats for petitioners
    boxes(b, [[4.6, 0, -1.6, 1.1, 0.45, 0.9], [4.35, 0.45, -1.6, 0.6, 0.4, 0.9]], P.cairoLimestone);
    horse(b, [6.2, 0, -2.4], 0.2, 0xd8cfc0, P.reliefRed);
    horse(b, [-7.4, 0, 2.6], -1.5, 0x5a3a28, P.hajjBlue);
    horse(b, [-7.4, 0, 5.4], -1.7, 0x3b2c25);
    donkey(b, [-7.6, 0, -4.6], -1.4, { panniers: true });
    waterJars(b, [8.6, 0, -8.6], -Math.PI / 2, { kind: 'zir', n: 2, roof: true });
    datePalm(b, 9.5, [3.6, 0, 5.4], { seed: 12 });
    for (const [x, z] of [[-3.4, -4.8], [0.2, -5.6]]) mat(b, [x, 0.03, z], 1.7, 1.2, P.reedMat, 0.2);
    // a lance rack of the horsemen by the gate
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.beam([-5.0 + i * 0.35, 0, 9.4], [-5.0 + i * 0.35, 3.0, 10.1], 0.05, 0.05, P.palmLog, { jitter: false });
    });
    torch(b, [-3.0, 0, 9.0]);
    torch(b, [4.8, 0, ZF + 1.3]);
    torch(b, [-4.8, 0, ZF + 1.3]);

    // ---- a low wall and trees on the open ground before the gate
    mudWall(b, -X, 20.8, -4.4, 20.8, 1.1, 0.6, mud, 0.12);
    mudWall(b, 4.4, 20.8, X, 20.8, 1.1, 0.6, mud, 0.12);
    datePalm(b, 8, [-12.6, 0, 18.8], { seed: 15 });

    // ================ 1799
    if (french) {
      const top = (x0: number, x1: number, z: number, y: number) => {
        b.archWall(x1 - x0, 1.25, 0.45, tint(mud, 0.05), { at: [(x0 + x1) / 2, y, z], openings: Math.round((x1 - x0) / 1.35), openW: 0.24, openH: 0.55, sill: 0.5, shape: 'rect', jitter: false });
      };
      top(-X + 0.15, -2.8, ZF - 0.4, 7.75);
      top(2.8, X - 0.15, ZF - 0.4, 7.75);
      flag(b, [0, 8.3, ZF - 0.7], 6.2, [P.egyptianBlue, P.white, P.reliefRed], { upright: true, w: 2.7, fh: 1.8, pole: P.palmLog });
      // muskets stacked by the gate, a drum
      for (const x of [-5.8, -6.6]) for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28; b.beam([x + Math.sin(a) * 0.4, 0, ZF + 1.8 + Math.cos(a) * 0.4], [x, 1.45, ZF + 1.8], 0.06, 0.06, P.oakDark, { jitter: false }); }
      b.cyl(0.32, 0.45, P.egyptianBlue, { at: [5.6, 0, ZF + 1.9], segs: 9, jitter: false });
      b.box(3.4, 0.9, 0.5, tint(mud, 0.04), { at: [9.6, 0, 19.2], jitter: false });
    }
  },
};
