import { P, bays, bracketBandHeight, mix, pine, stoneLantern, tint, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { SIDES, Tri, fanRafters, katomado, onSide, panelDoors, posts, ringPts, shoji, sugi } from './shared';

const BX = -7.2, BZ = 4.6; // the Buddha hall
const HX = 4.6, HZ = -12.6; // the abbot's quarters
const PLAT = 0.55;
const CW = 6.4; // the core of the hall
const PW = 9.8; // the pent aisle all round it

export const zenTemple: BuildingDef = {
  id: 'zen-temple',
  name: 'Zen temple',
  style: 'Muromachi, zenshuyo',
  date: 'c. 1400',
  summary:
    'A small Zen monastery at the foot of the hills, founded by a warrior family for a monk trained in China or by a master who had been. ' +
    'Its Buddha hall is in the new manner that came with the sect from the monasteries round Hangzhou: a floor of stone tiles instead of boards, panelled doors on pivots, cusped windows, and brackets packed between the columns as well as on them. ' +
    'Beside it the monks’ own manner is taking shape: the abbot’s quarters (hojo), a quiet hall with a raised floor and sliding screens, looking on a garden of raked gravel and rocks. ' +
    'In the capital the great Zen houses ran schools, trade and printing; a country house like this had perhaps a dozen monks and some rice land.',
  materials: ['cypress and zelkova, unpainted', 'thin shingles', 'stone floor tiles', 'white plaster and paper', 'earth walls', 'gravel and rocks'],
  modelledOn:
    'For the place, Eigen-ji at Higashiomi, founded in 1361 for the monk Jakushitsu Genko, who had studied in China; its present buildings are all later. No hall of this kind and date stands in Omi: the form is that of small Zen halls elsewhere, such as the Buddha hall of Kozan-ji at Shimonoseki (1320).',
  lookFor: [
    { label: 'Cusped window (katomado)', note: 'A bell-shaped opening with an ogee point, brought from Song China with Zen and later used in castles, shrines and houses too.', at: [BX + 3.25, PLAT + 1.8, BZ + PW / 2 + 0.2] },
    { label: 'Pent roof (mokoshi)', note: 'The lower roof covers an aisle round the hall, so that one tall room looks like two storeys.', at: [BX - 2.2, 3.9, BZ + PW / 2 + 0.6] },
    { label: 'Brackets between the columns (tsumegumi)', note: 'In the Japanese manner sets stand on the columns only; here they run in a close row, and above them the rafters open like a fan.', at: [BX, 6.0, BZ + CW / 2 + 0.7] },
    { label: 'Dry garden (karesansui)', note: 'Rocks and raked gravel in a walled court, for looking at from the veranda and not for walking in. Such gardens are best known from the later fifteenth century.', at: [5.2, 0.7, -2.4] },
    { label: 'Abbot’s quarters (hojo)', note: 'A low hall of six rooms with a veranda, one of the sources of the formal Japanese house.', at: [HX + 3.5, 2.1, HZ + 5.2] },
  ],
  influences: ['zen-style'],
  revisions: [
    {
      year: 1650,
      note: 'The abbot’s quarters have been rebuilt under a deep roof of lake reed. The wars of the sixteenth century ruined many temples in Omi, and they recovered slowly in the seventeenth and eighteenth. Eigen-ji, burnt in 1492 and 1563, was revived from 1643 with help from the court and the lords of Hikone.',
    },
  ],
  build(b) {
    const reed = b.since(1650);
    const wood = mix(P.hinokiAged, P.keyaki, 0.45);
    const white = P.shikkui;
    const stone = P.ishigaki;
    const shingle = P.kokera;

    // ---- the Buddha hall: stone platform, an aisle with a pent roof, a tall core with a steep roof
    b.group({ at: [BX, 0, BZ] }, () => {
      b.terrace(PW + 1.9, PW + 1.9, PLAT, stone, { stairs: ['+z', '-z'], stairW: 2.6, top: tint(stone, 0.05) });
      const xs = bays([2.7, 4.4, 2.7]);
      const h1 = 2.9;
      b.box(PW, h1, PW, white, { at: [0, PLAT, 0] });
      const ring = ringPts([xs[0], xs[1], xs[2], xs[3]], [xs[0], xs[1], xs[2], xs[3]]);
      // slender columns, each on a turned stone (soban)
      posts(b, ring, 0.24, PLAT, 0.22, tint(stone, -0.05), 7);
      posts(b, ring, 0.15, PLAT + 0.22, h1 - 0.22, wood, 6);
      for (const y of [PLAT + 0.05, PLAT + h1 - 0.62, PLAT + h1 - 0.24]) b.box(PW + 0.22, 0.17, PW + 0.22, wood, { at: [0, y, 0] });
      for (const s of SIDES) {
        onSide(b, s, PW, PW, () => {
          if (s === '-z' || s === '+z') panelDoors(b, 0, PLAT + 0.22, 3.9, 2.05, wood);
          else katomado(b, 0, PLAT + 0.8, 1.15, 1.35, tint(wood, -0.12));
          if (s !== '-z') for (const x of [-3.35, 3.35]) katomado(b, x, PLAT + 0.8, 1.15, 1.35, tint(wood, -0.12));
        });
      }
      // the wave-shaped transom under the beam (yumi-ranma): a row of slanting bars
      const Y = new Tri();
      for (let i = 0; i < 22; i++) {
        const x = -PW / 2 + 0.3 + (i / 21) * (PW - 0.6), z = PW / 2 + 0.08, y = PLAT + h1 - 0.44;
        Y.quad([x - 0.05, y, z], [x + 0.03, y, z], [x + 0.09, y + 0.19, z], [x + 0.01, y + 0.19, z]);
      }
      Y.put(b, wood);
      const curve = { sag: 0.3, upturn: 0.3, sweep: 1, reach: 0.35, edge: 0.2, hips: false, soffit: wood };
      b.eaveSkirt(CW, CW, (PW - CW) / 2 + 1.35, 1.5, shingle, { at: [0, PLAT + h1 - 0.25, 0], ...curve, segs: 3 });
      // the core
      const y2 = PLAT + h1 + 1.0, h2 = 1.15;
      b.box(CW, h2 + 0.5, CW, white, { at: [0, y2, 0] });
      const cx = bays([1.75, 2.9, 1.75]);
      posts(b, ringPts(cx, cx), 0.15, y2, h2, wood, 6);
      b.box(CW + 0.3, 0.24, CW + 0.3, wood, { at: [0, y2 + h2 - 0.24, 0] });
      const br = { size: 0.27, tiers: 2 as const, spacing: 1.07 };
      b.bracketBand(CW, CW, wood, { at: [0, y2 + h2, 0], ...br });
      const y3 = y2 + h2 + bracketBandHeight(br) + 0.15;
      const roof: CurvedRoofOpts = { form: 'xieshan', ridge: 'x', overhang: 2.0, drop: 0.42, gableAt: 0.3, verge: 0.75, ...curve, sag: 0.36, upturn: 0.42 };
      b.curvedRoof(CW, CW, 4.1, shingle, { at: [0, y3, 0], ...roof, segs: 4, edge: 0.26, ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.5, ridgeColor: P.ibushiTileOld, barge: wood, bargeH: 0.32, wall: white, gableGrid: wood });
      fanRafters(b, CW, CW, 4.1, roof, y3, 0.02, 15, tint(wood, 0.06));
    });
    b.collider(PW, PW, { at: [BX, 0, BZ] });

    // ---- the earth walls: round the precinct, and round the dry garden
    const mud = P.tsuchikabe;
    const wallOpts = { color: mud, t: 0.42, cap: 'tile' as const, capColor: P.ibushiTileOld, footing: 0.4 };
    b.plasterWall(35, 1.75, { at: [0, 0, 20.4], ...wallOpts, gate: { w: 2.5, at: BX, h: 2.6, leaves: false, color: wood } });
    b.plasterWall(35, 1.75, { at: [0, 0, -20.6], ...wallOpts });
    b.sym((s) => b.plasterWall(40.6, 1.75, { at: [s * 17.3, 0, -0.1], ...wallOpts, facing: s > 0 ? '+x' : '-x' }));
    b.collider(35 / 2 + BX - 1.3, 0.5, { at: [(-17.5 + BX - 1.3) / 2, 0, 20.4] });
    b.collider(17.5 - BX - 1.3, 0.5, { at: [(17.5 + BX + 1.3) / 2, 0, 20.4] });
    b.collider(35, 0.5, { at: [0, 0, -20.6] });
    b.sym((s) => b.collider(0.5, 41, { at: [s * 17.3, 0, 0] }));

    // ---- the dry garden in front of the abbot's quarters
    const gx0 = -1.2, gx1 = 14.6, gz0 = -7.2, gz1 = 1.2;
    b.box(gx1 - gx0, 0.07, gz1 - gz0, P.rakedGravel, { at: [(gx0 + gx1) / 2, 0, (gz0 + gz1) / 2], jitter: false });
    const K = new Tri();
    for (let i = 0; i < 13; i++) {
      const z = gz0 + 0.45 + i * 0.6;
      K.quad([gx0 + 0.2, 0.085, z + 0.07], [gx1 - 0.2, 0.085, z + 0.07], [gx1 - 0.2, 0.085, z - 0.07], [gx0 + 0.2, 0.085, z - 0.07]);
    }
    K.put(b, tint(P.rakedGravel, -0.09), { jitter: false });
    b.plasterWall(gx1 - gx0 + 0.5, 1.45, { at: [(gx0 + gx1) / 2, 0, gz1 + 0.25], ...wallOpts });
    b.plasterWall(gz1 - gz0, 1.45, { at: [gx1 + 0.25, 0, (gz0 + gz1) / 2], ...wallOpts, facing: '+x' });
    b.collider(gx1 - gx0 + 0.5, 0.5, { at: [(gx0 + gx1) / 2, 0, gz1 + 0.25] });
    b.collider(0.5, gz1 - gz0, { at: [gx1 + 0.25, 0, (gz0 + gz1) / 2] });
    const isles: [number, number, number][] = [[2.0, -1.8, 1.5], [6.6, -3.4, 1.2], [11.4, -1.9, 1.7]];
    for (const [x, z, r] of isles) {
      b.cyl(r, 0.13, P.moss, { at: [x, 0.03, z], segs: 9, rTop: r * 0.86 });
      b.blob(r * 0.48, stone, { at: [x - r * 0.15, 0.42, z], stretch: [0.8, 1.35, 0.7], detail: 0 });
      b.blob(r * 0.34, tint(stone, -0.05), { at: [x + r * 0.42, 0.2, z + r * 0.2], stretch: [1.2, 0.7, 0.9], detail: 0 });
    }

    // ---- trees: pines by the gate, cedars at the back
    pine(b, 5.2, [-13.4, 0, 14.5], { seed: 3 });
    pine(b, 4.2, [3.2, 0, 13.5], { seed: 5, rotY: 2 });
    pine(b, 5.6, [12.8, 0, 9.5], { seed: 8, rotY: 1 });
    for (const [x, z, h] of [[-15, -17.5, 12], [-9.5, -18.6, 13], [-15.2, -9, 11], [15.2, -18.6, 11]]) sugi(b, [x, 0, z], h);
    // the flagged way from the gate, and on round the hall to the abbot's door
    const F = new Tri();
    for (let i = 0; i < 9; i++) F.box(BX - 0.85, BX + 0.85, 0, 0.07, 11.9 + i * 0.98, 12.8 + i * 0.98);
    for (let i = 0; i < 8; i++) F.box(-9.6 + i * 0.98, -8.7 + i * 0.98, 0, 0.07, -11.8, -10.6);
    for (let i = 0; i < 9; i++) F.box(BX - 0.6, BX + 0.6, 0, 0.07, -10.4 + i * 0.98, -9.5 + i * 0.98);
    F.put(b, tint(stone, 0.06));
    stoneLantern(b, 'kasuga', [BX + 2.6, 0, 13.2], { h: 1.9, lit: true });

    // ---- the abbot's quarters: a raised floor, a veranda, sliding screens in front
    b.group({ at: [HX, 0, HZ] }, () => {
      const w = 14.4, d = 8.6, f = 0.65, h = 2.75;
      const xs = bays([2.4, 2.4, 2.4, 2.4, 2.4, 2.4]);
      b.box(w - 0.2, f - 0.1, d - 0.2, tint(P.sugiBoard, -0.18), { at: [0, 0, 0] });
      b.veranda(w, d, 1.25, P.hinokiAged, { only: ['+z', '+x'], h: f - 0.05, spacing: 2.4, stones: null, steps: [{ side: '+z', at: 0, w: 1.6, kind: 'stone' }] });
      b.box(w, h, d, white, { at: [0, f, 0] });
      posts(b, ringPts(xs, [-d / 2, 0, d / 2]), 0.1, 0.1, f + h - 0.1, P.hinokiAged, 4);
      for (const y of [f, f + 1.85, f + h - 0.2]) b.box(w + 0.18, 0.15, d + 0.18, P.hinokiAged, { at: [0, y, 0] });
      onSide(b, '+z', w, d, () => {
        for (let i = 0; i < 6; i++) {
          const c = (xs[i] + xs[i + 1]) / 2;
          for (const s of [-1, 1]) shoji(b, c + s * 0.55, f + 0.14, 1.08, 1.7, P.hinokiAged, s > 0 ? 0.07 : 0.04);
        }
      });
      onSide(b, '+x', w, d, () => {
        for (const x of [-3.15, -1.05, 1.05, 3.15]) shoji(b, x, f + 0.14, 1.95, 1.7, P.hinokiAged, 0.04, 0.3, [5, 4]);
      });
      onSide(b, '-x', w, d, () => panelDoors(b, 2.1, f + 0.12, 1.9, 1.75, P.hinokiAged));
      onSide(b, '-z', w, d, () => {
        for (const x of [-4.8, 0, 4.8]) shoji(b, x, f + 0.75, 1.7, 0.95, P.hinokiAged, 0.04, 0, [4, 3]);
      });
      b.stairs(1.6, f - 0.05, 0.9, 2, stone, { at: [-w / 2 - 0.5, 0, 2.1], rotY: -Math.PI / 2 });
      if (reed) {
        b.thatchRoof(w, d, 5.0, P.kayaThatchOld, { at: [0, f + h, 0], form: 'irimoya', thick: 0.75, overhang: 1.6, gableAt: 0.6, ridge: 'boards', ridgeColor: P.ibushiTileOld, wall: P.sugiBoard, jitter: false });
      } else {
        b.curvedRoof(w, d, 3.1, shingle, { at: [0, f + h + 0.05, 0], edge: 0.18, overhang: 1.85, drop: 0.5, sag: 0.25, upturn: 0.1, sweep: 1, gableAt: 0.3, verge: 0.8, hips: false, segs: 3, ridgeEnds: 'oni', ridgeH: 0.36, ridgeColor: P.ibushiTileOld, soffit: P.hinokiAged, barge: P.hinokiAged, wall: white, jitter: false });
      }
    });
    b.collider(14.4, 8.6, { at: [HX, 0, HZ] });
    b.deck(16.9, 1.3, 0.6, { at: [HX, 0, HZ + 4.95] });
  },
};
