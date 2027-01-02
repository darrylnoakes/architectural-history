import { P, datePalm, donkey, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { DARK, EARTH, boxes, jars, mat, mudBlock, mudStair, mudWall, oven, panes, posts, torch, yard, type Bx } from './shared';

/*
 * The hall lies at the back on the left with its long side running to the front. In 1550 BC its front half is
 * pulled down and four silos stand there and over the yard before it; the back half keeps its place.
 */
const X = 19.2, Z = 21;
const HX0 = -15.6, HX1 = -5.2; // the hall over its walls: 9 m clear
const HZ0 = -19.6, HZ1 = -6.2; // 12 m clear
const HH = 5.4;
const CX = (HX0 + HX1) / 2;
const SILOS: [number, number][] = [[-13.8, -6.4], [-6.2, -6.4], [-13.8, 1.6], [-6.2, 1.6]];
const HM = -11.6; // where the shortened hall ends

export const mayorsHall: BuildingDef = {
  id: 'mayors-hall',
  name: 'Mayor’s hall',
  style: 'Middle and early New Kingdom',
  date: 'c. 1800 BC',
  summary:
    'The kings of the Middle Kingdom have taken the great provincial families in hand. The town now has a mayor (haty-a), who answers to the king’s vizier for its taxes, its labour and its grain. ' +
    'He sits on a low platform in a hall of sixteen slender wooden columns, lit from openings under the roof. Around it scribes open boxes, letters and sacks, break the clay seals, count, and seal them again. ' +
    'The seals they threw away are how we know what went on here. Everything is of mud brick, wood and plaster: stone is kept for the temple.',
  materials: ['sun-dried mud brick', 'mud plaster, whitewashed in the hall', 'eight-sided wooden columns on stone bases', 'palm-log roofs'],
  lookFor: [
    { label: 'Eight-sided columns', note: 'Marks left on the stone bases in the hall at Edfu show that the columns were eight-sided and most likely of wood. The same plain shaft is cut in stone in the rock tombs of the time.', at: [-9.2, 4.2, -12.4] },
    { label: 'Light from above', note: 'A row of small openings under the roof lets in light and lets out hot air, and leaves the walls closed to the street.', at: [HX1 + 0.1, 4.7, -14.4] },
    { label: 'The mayor’s platform', note: 'A step up at the end of the hall, with a chair. Tomb paintings show officials seated so, with scribes on the floor before them.', at: [CX, 1.6, HZ0 + 2.2] },
    { label: 'Counting bench', note: 'Low benches of brick where sacks and boxes are opened and closed under the eyes of the scribes.', at: [-1.6, 0.9, 8.6] },
    { label: 'The mayor’s house', note: 'House and office belong together. The upper floor and its light loggia are drawn from the pottery house models of the period.', at: [13, 6.2, -9.2] },
  ],
  modelledOn:
    'Tell Edfu, about 160 km up the river, dug by Nadine Moeller and Gregory Marouard: a hall of about 9 by 12 m with at least sixteen wooden columns, part of what was probably the governor’s residence of about 1800 to 1700 BC, and over it a court of at least seven round silos, 5.5 to 6.5 m across. The house and yard round it are generic',
  revisions: [
    { year: -1550, note: 'By about 1550 BC the front of the hall has been pulled down and four great round silos stand over it, each about 6 m across, filled from the top by a stair and emptied by a hatch at the foot. At Edfu such a court of silos probably held the grain of the whole province: stored tax, which is also the town’s wages and its bank.' },
  ],
  build(b) {
    const mud = P.mudPlasterNile, white = P.limewashNile, late = b.since(-1550);
    yard(b, -X, X, -Z, Z - 0.4, EARTH);

    // ---- the outer wall and its gate, with a whitewashed frame
    mudWall(b, -X, -Z, X, -Z, 3.2, 0.9, mud);
    mudWall(b, -X, -Z, -X, Z, 3.2, 0.9, mud);
    mudWall(b, X, -Z, X, Z, 3.2, 0.9, mud);
    mudWall(b, -X, Z, -1.6, Z, 3.2, 0.9, mud);
    mudWall(b, 2.8, Z, X, Z, 3.2, 0.9, mud);
    b.sym((s) => { b.batterWall(1.2, 3.7, 1.5, white, { at: [0.6 + s * 1.9, 0, Z], batter: 0.03, jitter: false }); });
    b.box(4.6, 0.4, 1.3, P.thebanLimestone, { at: [0.6, 3.6, Z], jitter: false });
    b.box(1.35, 2.7, 0.12, P.cedarMast, { at: [-0.55, 0, Z - 1.3], rotY: Math.PI / 2 - 0.35 });
    for (const s of [-1, 1]) boxes(b, [[0.6 + s * 4.1, 0, Z - 0.75, 2.6, 0.45, 0.6]], tint(mud, 0.03));

    // ---- the house and offices on the right: a two-storey house behind, a range of rooms before it
    mudBlock(b, 7.6, X - 0.6, -19.8, -9.4, 3.3, mud, { parapet: 0.35 });
    b.group({ at: [0, 3.5, 0] }, () => mudBlock(b, 11.4, X - 1.0, -19.2, -11.2, 2.8, white, { solid: false }));
    // the loggia of the upper floor, open to the north
    boxes(b, [[13.0, 6.1, -10.4, 7.4, 0.26, 2.4]], mud);
    posts(b, [9.7, 11.9, 14.1, 16.3].map((x) => ({ at: [x, 3.6, -9.8] as Vec3, r: 0.13, h: 2.55 })), P.reliefRed, 6, 0.95);
    panes(b, [{ x: 13.2, y: 3.62, z: -11.2, w: 0.95, h: 1.9, f: '+z' }, { x: 16.6, y: 5.0, z: -11.26, w: 0.6, h: 0.5, f: '+z' }, { x: X - 1.05, y: 5.0, z: -15, w: 0.6, h: 0.5, f: '+x' }, { x: 13.4, y: 5.0, z: -19.15, w: 0.6, h: 0.5, f: '-z' }, { x: 17, y: 5.0, z: -19.15, w: 0.6, h: 0.5, f: '-z' }], DARK, { out: 0.05 });
    panes(b, [{ x: 13.4, y: 0, z: -9.4, w: 1.5, h: 2.35, f: '+z' }], P.thebanLimestone, { out: 0.04 });
    panes(b, [{ x: 13.4, y: 0, z: -9.4, w: 1.05, h: 2.1, f: '+z' }], P.cedarMast, { out: 0.08 });
    panes(b, [9.4, 17].map((x) => ({ x, y: 2.0, z: -9.45, w: 0.6, h: 0.45, f: '+z' as const })), DARK, { out: 0.04 });
    mudStair(b, [7.0, 0, -13.4], 0, 1.2, 3.6, 5.4, tint(mud, -0.03));
    b.malqaf(1.5, 1.0, white, { at: [15.4, 6.55, -15.2], kind: 'vent', facing: '+z' });
    jars(b, [[8.6, 3.55, -17.8], [9.3, 3.55, -18.2], [8.7, 3.55, -18.7]], { r: 0.22, h: 0.65 });
    mat(b, [9.6, 3.54, -13.6], 1.6, 2.4, P.reedMat);
    // the scribes' rooms, one door each to the yard, under a reed shade
    mudBlock(b, 12.6, X - 0.6, -5.6, 14.2, 2.8, mud, { logs: false });
    const dz = [-3.2, 0.8, 4.8, 8.8, 12.2];
    panes(b, dz.map((z) => ({ x: 12.6, y: 0, z, w: 0.95, h: 1.9, f: '-x' as const })), P.cedarMast, { out: 0.06 });
    b.loose(() => boxes(b, [[11.4, 2.45, 4.3, 2.8, 0.13, 19]], P.reedMat));
    b.loose(() => posts(b, [-4.6, 0, 4.4, 8.8, 13.2].map((z) => ({ at: [10.2, 0, z] as Vec3, r: 0.1, h: 2.45 })), P.palmLog, 5));
    jars(b, [[13.6, 3.05, 11.6], [14.4, 3.05, 12.2]], { r: 0.24, h: 0.7 });
    mat(b, [16, 3.05, 2], 3.2, 4.4, P.wheatStubble, 0.06);

    // ---- counting benches, with sacks, boxes and scales
    for (const z of [6.4, 10.4]) {
      boxes(b, [[-1.6, 0, z, 5.4, 0.5, 0.9]], tint(mud, 0.04));
      b.collider(5.4, 0.9, { at: [-1.6, 0, z] });
      b.loose(() => {
        for (let i = 0; i < 4; i++) b.blob(0.32, tint(P.linenSail, -0.08), { at: [-3.6 + i * 0.75, 0.7, z], stretch: [1, 0.9, 0.9], detail: 0, jitter: false });
      });
      b.loose(() => boxes(b, [[0.1, 0.5, z, 0.7, 0.4, 0.45], [0.8, 0.5, z, 0.4, 0.3, 0.4]], P.cedarMast));
      b.loose(() => boxes(b, [[-2.6, 0, z + 1.2, 1.1, 0.04, 0.9], [-0.6, 0, z + 1.2, 1.1, 0.04, 0.9]], P.reedMat));
    }
    donkey(b, [5.2, 0, 13.4], 2.6, { panniers: true });
    donkey(b, [6.6, 0, 11.6], 2.2, { panniers: true });
    datePalm(b, 8, [-7.8, 0, 16.4], { seed: 2 });
    datePalm(b, 6.6, [7.4, 0, 17.8], { seed: 6 });
    // a row of vaulted stores along the west wall, their doors tied and sealed
    b.brickVault(3.6, 5.4, 1.6, P.mudBrickEgypt, { at: [-15.8, 0, 13.4], axis: 'x', n: 3, walls: 1.5, rings: 3, wallColor: mud, front: 'wall', back: 'wall', jitter: false });
    b.collider(5.4, 10.8, { at: [-15.8, 0, 13.4] });
    const sd = [9.8, 13.4, 17.0];
    panes(b, sd.map((z) => ({ x: -13.1, y: 0, z, w: 0.9, h: 1.65, f: '+x' as const })), P.cedarMast, { out: 0.06 });
    boxes(b, sd.map((z): Bx => [-13.0, 0.85, z, 0.16, 0.24, 0.3]), P.nileMud);
    oven(b, [3.4, 0, -17.6], 0, 0.6);
    oven(b, [5.0, 0, -18.0], 0, 0.6);
    jars(b, [[-1.6, 0, -19], [-0.7, 0, -19], [0.2, 0, -19], [-1.2, 0, -18.1]], { r: 0.36, h: 1.05 });
    torch(b, [-1.4, 0, 18.6]);
    torch(b, [4.4, 0, -5.4]);

    // ---- the hall: closed walls, openings under the roof, sixteen columns; the roof off when studied
    const zf = late ? HM : HZ1, cut = b.cutaway;
    mudBlock(b, HX0, HX1, HZ0, zf, HH, mud, cut ? { open: { t: 0.7, inner: white, floor: tint(mud, 0.04) }, parapet: 0.35 } : { parapet: 0.4 });
    const cols: Bx[] = [], zs = [-17.6, -14.4, -11.4, -8.2].filter((z) => z < zf - 1), xs = [CX - 3.3, CX - 1.1, CX + 1.1, CX + 3.3];
    if (cut) {
      for (const x of xs) for (const z of zs) {
        b.cyl(0.4, 0.14, P.thebanLimestone, { at: [x, 0.05, z], segs: 8 });
        b.egyptColumn(0.16, HH - 0.3, P.reliefRed, { at: [x, 0.18, z], form: 'polygonal', sides: 8, base: false, jitter: false });
      }
      for (const z of zs) cols.push([CX, HH - 0.12, z, HX1 - HX0 - 1.4, 0.24, 0.26]);
      boxes(b, cols, P.palmLog);
      b.box(3.2, 0.32, 1.7, white, { at: [CX, 0.05, HZ0 + 1.6], jitter: false });
      b.loose(() => boxes(b, [[CX, 0.37, HZ0 + 1.6, 0.62, 0.45, 0.6], [CX, 0.82, HZ0 + 1.34, 0.62, 0.6, 0.08]], P.cedarMast));
      b.loose(() => {
        if (!late) boxes(b, [[CX - 2.2, 0.06, -12.8, 1.4, 0.04, 1.0], [CX + 2.2, 0.06, -12.8, 1.4, 0.04, 1.0], [CX, 0.06, -10, 1.4, 0.04, 1.0]], P.reedMat);
      });
      panes(b, [{ x: CX, y: 0.06, z: zf - 0.7, w: 1.35, h: 2.6, f: '-z' }], DARK);
    }
    const lean = 0.025 * 4.5;
    const high: { x: number; y: number; z: number; w: number; h: number; f: '+x' | '-x' | '-z' | '+z' }[] = [];
    for (const z of [-17.4, -15.4, -13.4, -11.4, -9.4, -7.6]) if (z < zf - 0.8) high.push({ x: HX1 - lean, y: 4.5, z, w: 0.8, h: 0.5, f: '+x' }, { x: HX0 + lean, y: 4.5, z, w: 0.8, h: 0.5, f: '-x' });
    for (const x of xs) high.push({ x, y: 4.5, z: HZ0 + lean, w: 0.8, h: 0.5, f: '-z' });
    if (!late) for (const x of xs) high.push({ x, y: 4.5, z: zf - lean, w: 0.8, h: 0.5, f: '+z' });
    panes(b, high, DARK, { out: 0.04 });
    // the way in: from the front, later from the side
    const door = (list: [number, number, number, number, number][]) => list.forEach(([w, h, out, c]) => panes(b, [late ? { x: HX1, y: 0, z: -15.6, w, h, f: '+x' } : { x: CX, y: 0, z: zf, w, h, f: '+z' }], c, { out }));
    door([[2.2, 3.0, 0.05, P.thebanLimestone, 0], [1.4, 2.5, 0.1, P.cedarMast, 0]]);

    if (!late) {
      // a porch on two columns, the small bins of the first office and a shade
      boxes(b, [[CX, 3.35, HZ1 + 1.3, 5.4, 0.3, 2.8]], mud);
      for (const s of [-1, 1]) {
        b.cyl(0.4, 0.14, P.thebanLimestone, { at: [CX + s * 2.1, 0, HZ1 + 2.3], segs: 8 });
        b.egyptColumn(0.16, 3.25, P.reliefRed, { at: [CX + s * 2.1, 0.12, HZ1 + 2.3], form: 'polygonal', sides: 8, base: false, jitter: false });
      }
      for (const z of [-1.6, 1.2, 4.0]) { b.silo(1.15, 2.3, P.mudBrickPale, { at: [-16.8, 0, z], rotY: Math.PI / 2, segs: 9 }); b.collider(2.2, 2.2, { at: [-16.8, 0, z] }); }
      mat(b, [-10.4, 0, 2.6], 4.6, 3.6, P.wheatStubble, 0.08);
      jars(b, [[-6.6, 0, -4.4], [-5.8, 0, -4.4], [-6.2, 0, -3.6]], { r: 0.34, h: 1.0 });
    } else {
      // the stump of the old side walls, then the silos with their stairs between them
      for (const x of [HX0 + 0.35, HX1 - 0.35]) mudWall(b, x, HM, x, HM + 1.7, 0.9, 0.7, mud, 0.3);
      const brick = P.mudBrickPale;
      for (const [x, z] of SILOS) {
        b.cyl(3.15, 0.3, tint(brick, -0.04), { at: [x, 0, z], segs: 16, jitter: false });
        b.lathe([[3.0, 0.3], [3.0, 2.7], [2.75, 3.9], [2.05, 5.0], [1.05, 5.7], [0, 5.95]], brick, { at: [x, 0, z], segs: 16, jitter: false });
        b.collider(5.6, 5.6, { at: [x, 0, z] });
        const s = x < CX ? 1 : -1;
        // the hatch at the top beside the stair, the little door at the foot towards the front
        b.box(0.95, 0.12, 0.95, DARK, { at: [x + s * 1.05, 5.62, z], rot: [0, 0, -s * 0.55], jitter: false });
        panes(b, [{ x, y: 0.42, z: z + 3.0, w: 0.75, h: 0.8, f: '+z' }], P.cedarMast, { out: 0.03 });
      }
      for (const z of [-6.4, 1.6]) {
        // a stair between each pair, ending in a landing that serves both
        mudStair(b, [CX + 0.4, 0, z + 4.6], 0, 1.25, 4.9, 4.0, mud);
        boxes(b, [[CX + 0.4, 0, z - 0.1, 1.25, 4.9, 1.4]], mud);
        boxes(b, [[CX + 0.4, 4.9, z - 0.1, 3.4, 0.16, 1.1]], P.palmLog);
        b.collider(1.3, 5.6, { at: [CX + 0.4, 0, z + 1.8] });
      }
      b.loose(() => {
        for (let i = 0; i < 5; i++) b.blob(0.36, tint(P.linenSail, -0.08), { at: [-2.3 + (i % 3) * 0.7, 0.3, 1.0 + Math.floor(i / 3) * 0.7], stretch: [1, 0.95, 0.9], detail: 0, jitter: false });
      });
      b.loose(() => b.lathe([[1.5, 0], [0.7, 0.45], [0, 0.75]], P.wheatRipe, { at: [-10.6, 0, 7.4], segs: 9, jitter: false }));
    }
  },
};
