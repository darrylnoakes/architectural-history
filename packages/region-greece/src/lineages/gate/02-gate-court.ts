import { P, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HALF, Mesh, Q, SHADE, blocks, bx, clear, leaf, merlons, pierced, ring, road, solid, torch, wallStair, type Arch } from './shared';

// the curtain, 3 m thick; the two towers; the outer and the inner cross wall of the court
const Z0 = -0.5, Z1 = 2.5, SOCLE = 2, WALK = 6.2, TOP = 7.1;
const TX0 = 4, TX1 = 11, TZ0 = 2.5, TZ1 = 9.5;
const OUT0 = 7.9, OUT1 = 9.5, IN0 = -2.7, IN1 = -1.1;

/** Four walls of an upper tower room with windows, some of them left out. */
function room(b: Builder, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color: number, o: { win: number; wh: number; sill: number; skip: string[]; shutter: number }): void {
  const t = 0.7, M = new Mesh(), D = new Mesh(), S = new Mesh();
  const put = (side: string, len: number, box: (a: number, c: number, y: number, yy: number) => void, pane: (a: number, c: number, y: number, yy: number, m: Mesh) => void) => {
    if (o.skip.includes(side)) return;
    const n = 2, ys = y0 + o.sill, ye = ys + o.wh, step = len / n;
    box(0, len, y0, ys);
    box(0, len, ye, y1);
    for (let i = 0; i <= n; i++) box(i ? (i - 0.5) * step + o.win / 2 : 0, i < n ? (i + 0.5) * step - o.win / 2 : len, ys, ye);
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * step;
      pane(c - o.win / 2, c + o.win / 2, ys, ye, D);
      pane(c - o.win / 2 - 0.02, c + o.win / 2 + 0.02, ye - 0.02, ye + 0.02, S);
    }
  };
  put('+z', x1 - x0, (a, c, y, yy) => M.box(x0 + a, x0 + c, y, yy, z1 - t, z1), (a, c, y, yy, m) => m.quad([x0 + a, y, z1 - 0.4], [x0 + c, y, z1 - 0.4], [x0 + c, yy, z1 - 0.4], [x0 + a, yy, z1 - 0.4]));
  put('-z', x1 - x0, (a, c, y, yy) => M.box(x0 + a, x0 + c, y, yy, z0, z0 + t), (a, c, y, yy, m) => m.quad([x0 + c, y, z0 + 0.4], [x0 + a, y, z0 + 0.4], [x0 + a, yy, z0 + 0.4], [x0 + c, yy, z0 + 0.4]));
  put('+x', z1 - z0 - 2 * t, (a, c, y, yy) => M.box(x1 - t, x1, y, yy, z0 + t + a, z0 + t + c), (a, c, y, yy, m) => m.quad([x1 - 0.4, y, z0 + t + c], [x1 - 0.4, y, z0 + t + a], [x1 - 0.4, yy, z0 + t + a], [x1 - 0.4, yy, z0 + t + c]));
  put('-x', z1 - z0 - 2 * t, (a, c, y, yy) => M.box(x0, x0 + t, y, yy, z0 + t + a, z0 + t + c), (a, c, y, yy, m) => m.quad([x0 + 0.4, y, z0 + t + a], [x0 + 0.4, y, z0 + t + c], [x0 + 0.4, yy, z0 + t + c], [x0 + 0.4, yy, z0 + t + a]));
  M.add(b, color);
  D.add(b, o.shutter);
}

/** An arrow-shooting catapult on its stand, aimed along +Z. */
function catapult(b: Builder, x: number, y: number, z: number): void {
  const w = P.oak;
  b.beam([x - 0.6, y, z - 0.5], [x, y + 1, z], 0.12, 0.12, w, Q);
  b.beam([x + 0.6, y, z - 0.5], [x, y + 1, z], 0.12, 0.12, w, Q);
  b.beam([x, y, z + 0.6], [x, y + 1, z], 0.12, 0.12, w, Q);
  b.beam([x, y + 0.9, z - 1.4], [x, y + 1.2, z + 0.9], 0.2, 0.16, w, Q);
  b.box(1.1, 0.6, 0.25, P.oakDark, { at: [x, y + 0.95, z + 0.7], ...Q });
  for (const s of [-1, 1]) {
    b.beam([x + s * 0.45, y + 1.25, z + 0.7], [x + s * 1.2, y + 1.25, z + 0.35], 0.09, 0.09, w, Q);
    b.beam([x + s * 1.2, y + 1.25, z + 0.35], [x, y + 1.15, z - 0.7], 0.03, 0.03, P.linenSail, Q);
  }
}

export const gateCourt: BuildingDef = {
  id: 'gate-court',
  name: 'Gate with a court',
  style: 'Classical',
  date: 'about 400 BC',
  summary:
    'In the fourth century BC some ten kilometres of wall stand round the lower town, and two more walls run down to the harbour at Lechaion. No other city of mainland Greece is thought to enclose so much ground. ' +
    'The way in is a trap. Whoever breaks through the first opening stands in a narrow court with defenders on the wall above on every side, and the real doors are still in front of him. ' +
    'Only the lower part of the walls was of stone. Above it they were of sun-dried brick, which rain has since washed away. ' +
    'Our gate is simpler than the one it follows, which had two round towers outside and two square ones within. The brick is known from other stretches of the same wall; the height, the roofs and the battlements are restored.',
  materials: ['poros limestone blocks', 'rubble and earth', 'sun-dried mud brick', 'mud plaster', 'fired clay tiles', 'oak and iron'],
  modelledOn:
    'The walls of Corinth, published by Rhys Carpenter, Arthur Parsons and others in 1936 (Corinth III.2), and above all the Isthmian Gate in the east long wall, of the middle of the fifth century BC. It had a passage a little over 3 metres wide, a court up to 12 by 13.5 metres, and walls up to 4 metres thick. Parsons found no trace of doors in its outer passage. Sun-dried bricks 45 centimetres square and 9 thick were found in place in the north-east wall, standing 1.6 metres high behind a facing of poros.',
  influences: [],
  revisions: [
    {
      year: -300,
      note: 'The outer passage is given a round arch of wedge-shaped stones, one of the early ones in Greece. At Corinth this was done about 300 BC, perhaps for Demetrius the Besieger, who took the city in 303. The towers are raised and given wide windows for catapults. That part is assumed from other cities of the time.',
    },
  ],
  lookFor: [
    { label: 'Outer opening', note: 'It has no doors. The enemy is meant to come in.', at: [0, 4.6, OUT1 + 0.1] },
    { label: 'Court', note: 'Nine metres deep and overlooked on all sides from the wall walk.', at: [0, 1.4, 3.4] },
    { label: 'Inner doors', note: 'Two leaves of oak with iron bands. This is the gate that is shut at night.', at: [0, 3.4, IN1 + 0.1] },
    { label: 'Stone below, brick above', note: 'Large poros blocks two metres high carry a wall of sun-dried brick under plaster. A cornice of poros throws the rain clear of it.', at: [-16, 2.1, Z1 + 0.1] },
    { label: 'Cart ruts', note: 'Two grooves worn by wheels in the rock of the entrance, as at the Isthmian Gate. The court behind has a floor of hard gravel, where the excavators saw no ruts.', at: [0.73, 0.1, 10.2] },
  ],
  build(b) {
    const open = b.cutaway, late = b.since(-300);
    const stone = P.porosStone, mortarless = tint(stone, -0.05), plaster = mix(P.mudPlaster, P.stucco, 0.35), brick = P.mudbrick, trim = tint(stone, 0.04), floor = tint(P.wadiGravel, -0.05);
    const cut = open ? 15 : HALF;
    // hard gravel in the court and behind; in the entrance bare rock, worn into two ruts by wheels
    road(b, IN0 - 3.6, OUT0, 3.3, floor);
    const rock = tint(P.porosStone, -0.1);
    bx(b, -1.65, 1.65, 0, 0.03, OUT0, 11, tint(rock, -0.16));
    for (const [x0, x1] of [[-1.65, -0.84], [-0.62, 0.62], [0.84, 1.65]]) bx(b, x0, x1, 0, 0.09, OUT0, 11, rock);
    bx(b, -TX0, TX0, 0, 0.045, IN1, OUT0, floor);
    road(b, -11, IN0 - 3.6, 3.3, floor);

    // ---- the curtain: stone foot, plastered brick, cornice, battlements
    b.sym((s) => {
      const e = s < 0 ? HALF : cut, x0 = s < 0 ? -e : TX0, x1 = s < 0 ? -TX0 : e;
      bx(b, x0, x1, 0, SOCLE, Z0, Z1, mortarless);
      bx(b, x0, x1, SOCLE, WALK, Z0 + 0.08, Z1 - 0.08, plaster);
      const f0 = s < 0 ? -e : TX1, f1 = s < 0 ? -TX1 : e;
      blocks(b, f0, f1, 0, SOCLE, Z1, stone, { course: 0.5, stone: 1.35, seed: 4 + s });
      b.group({ rotY: Math.PI }, () => blocks(b, -x1, -x0, 0, SOCLE, -Z0, stone, { course: 0.5, stone: 1.35, seed: 8 + s }));
      bx(b, f0, f1, WALK - 0.1, WALK + 0.1, Z1 - 0.3, Z1 + 0.18, trim);
      bx(b, x0, x1, WALK - 0.02, WALK + 0.06, Z0 - 0.05, Z1 - 0.3, tint(stone, -0.02));
      bx(b, f0, f1, WALK + 0.1, TOP, Z1 - 0.55, Z1 - 0.05, plaster);
      merlons(b, f0, f1, TOP, Z1 - 0.05, plaster, { w: 1.3, gap: 0.9, h: 0.9 });
      merlons(b, f0 - 0.06, f1 + 0.06, TOP + 0.9, Z1 + 0.05, P.corinthTile, { w: 1.42, gap: 0.78, h: 0.1, t: 0.7 });
      solid(b, s < 0 ? -HALF : TX0, s < 0 ? -TX0 : HALF, Z0, Z1);
    });
    b.deck(HALF * 2, 2.3, WALK + 0.06, { at: [0, 0, 0.75] });
    if (open) {
      // the wall taken down in steps: brick, then two stone faces with rubble between
      bx(b, 15, 16.6, 0, SOCLE, Z0, Z1, mortarless);
      blocks(b, 15, HALF, 0, SOCLE, Z1, stone, { course: 0.5, stone: 1.35, seed: 5 });
      for (const [a, c, y] of [[15, 15.8, 4.7], [15.8, 16.6, 3.2]]) { bx(b, a, c, SOCLE, y, Z0 + 0.08, Z1 - 0.08, tint(brick, -0.05)); blocks(b, a, c, SOCLE, y, Z1 - 0.08, brick, { course: 0.18, stone: 0.46, seed: y * 3 }); }
      bx(b, 16.6, HALF, 0, SOCLE, Z1 - 0.7, Z1, stone);
      bx(b, 16.6, HALF, 0, SOCLE, Z0, Z0 + 0.7, stone);
      b.group({ rotY: Math.PI }, () => blocks(b, -HALF, -15, 0, SOCLE, -Z0, stone, { course: 0.5, stone: 1.35, seed: 6 }));
      bx(b, 16.6, HALF, 0, 1.45, Z0 + 0.7, Z1 - 0.7, tint(P.terraRossa, 0.1));
      for (let i = 0; i < 26; i++) b.box(b.range(0.25, 0.55), 0.3, b.range(0.25, 0.5), tint(P.rubble, b.range(-0.05, 0.05)), { at: [b.range(16.9, 21.7), 1.3, b.range(Z0 + 1, Z1 - 1)], rotY: b.range(0, 3), ...Q });
    }

    // ---- the outer passage, without doors; the inner one with them
    const outer: Arch = late ? { x: 0, w: 3.3, h: 4.5 } : { x: 0, w: 3.3, h: 4, flat: true };
    const inner: Arch = { x: 0, w: 3, h: 3.4, flat: true };
    const head = (w: Arch, z: number, faces: number[], deep: number) => {
      for (const f of faces) b.group({ rotY: f > 0 ? 0 : Math.PI }, () => {
        const zf = f > 0 ? z : -z + deep;
        blocks(b, -TX0, TX0, 0, WALK - 0.1, zf, stone, { seed: 21 + f, gaps: clear(w, 0, w.flat ? 0.5 : 0.6) });
        if (w.flat) { bx(b, -w.w / 2 - 0.6, w.w / 2 + 0.6, w.h, w.h + 0.5, zf - 0.2, zf + 0.05, trim); b.sym((s) => bx(b, s > 0 ? w.w / 2 : -w.w / 2 - 0.5, s > 0 ? w.w / 2 + 0.5 : -w.w / 2, 0, w.h, zf - 0.2, zf + 0.04, tint(stone, 0.02))); }
        else { ring(b, w.w, w.h - w.w / 2, zf, 0.6, trim, 13); b.sym((s) => bx(b, s > 0 ? w.w / 2 : -w.w / 2 - 0.6, s > 0 ? w.w / 2 + 0.6 : -w.w / 2, 0, w.h - w.w / 2, zf - 0.2, zf + 0.03, tint(stone, 0.02))); }
      });
    };
    pierced(b, -TX0, TX0, 0, WALK, OUT0, OUT1, [outer], mortarless);
    head(outer, OUT1, [1, -1], OUT1 - OUT0);
    pierced(b, -TX0, TX0, 0, WALK, IN0, IN1, [inner], mortarless);
    head(inner, IN1, [1, -1], IN1 - IN0);
    // the lateral walls between the curtain and the inner gate
    b.sym((s) => {
      const x0 = s > 0 ? TX0 : -TX0 - 3, x1 = x0 + 3;
      bx(b, x0, x1, 0, WALK, IN0, Z0, mortarless);
      b.group({ rotY: Math.PI }, () => blocks(b, -x1, -x0, 0, WALK - 0.1, -IN0, stone, { seed: 31 + s }));
      b.group({ at: [s * TX0, 0, (IN1 + OUT0) / 2], rotY: (-s * Math.PI) / 2 }, () => blocks(b, -(OUT0 - IN1) / 2, (OUT0 - IN1) / 2, 0, WALK - 0.1, 0, stone, { seed: 41 + s }));
      b.group({ at: [s * (TX0 + 3), 0, (IN0 + Z0) / 2], rotY: (s * Math.PI) / 2 }, () => blocks(b, -1.1, 1.1, 0, WALK - 0.1, 0, stone, { seed: 51 + s }));
      solid(b, x0, x1, IN0, Z0);
      solid(b, s > 0 ? 1.65 : -TX0, s > 0 ? TX0 : -1.65, OUT0, OUT1);
      solid(b, s > 0 ? 1.5 : -TX0, s > 0 ? TX0 : -1.5, IN0, IN1);
      leaf(b, s * 1.46, 0.06, IN0 - 0.1, 1.42, 3.3, s > 0 ? -1 : 1, 1.8, P.oak);
      torch(b, [s * 2.6, 2.7, OUT1 + 0.22], [s * 1.8, 0.06, OUT1 + 0.7]);
    });
    torch(b, [-TX0 + 0.2, 2.7, 1], [-2.8, 0.06, 1], 4);
    // walks over the two passages
    const rail = (z: number, f: number) => { bx(b, -TX0, TX0, WALK, WALK + 0.9, Math.min(z, z - f * 0.5), Math.max(z, z - f * 0.5), plaster); };
    rail(OUT1 - 0.05, 1);
    b.group({ rotY: 0 }, () => merlons(b, -TX0 + 0.1, TX0 - 0.1, WALK + 0.9, OUT1 - 0.05, plaster, { w: 1.3, gap: 0.9, h: 0.9 }));
    bx(b, -TX0, TX0, WALK - 0.1, WALK + 0.1, OUT1 - 0.2, OUT1 + 0.18, trim);
    bx(b, -TX0 - 3, TX0 + 3, WALK - 0.1, WALK + 0.08, IN0 - 0.12, IN1 + 0.05, trim);
    b.sym((s) => bx(b, s > 0 ? TX0 - 0.05 : -TX0 - 3.05, s > 0 ? TX0 + 3.05 : -TX0 + 0.05, WALK - 0.1, WALK + 0.07, IN1, Z0, trim));
    b.deck(8, 1.5, WALK + 0.08, { at: [0, 0, 8.6] });
    b.deck(14, 1.6, WALK + 0.08, { at: [0, 0, -1.9] });

    // ---- the towers, faced with stone to the level of the walk
    const roomTop = late ? 12.6 : 9.6;
    b.sym((s) => {
      const x0 = s > 0 ? TX0 : -TX1, x1 = x0 + 7, cx = s * 7.5, cz = 6, cutTower = open && s > 0;
      bx(b, x0, x1, 0, WALK, TZ0, TZ1, mortarless);
      blocks(b, x0, x1, 0, WALK - 0.1, TZ1, stone, { seed: 61 + s });
      b.group({ at: [s * TX1, 0, cz], rotY: (s * Math.PI) / 2 }, () => blocks(b, -3.5, 3.5, 0, WALK - 0.1, 0, stone, { seed: 71 + s }));
      bx(b, x0 - 0.16, x1 + 0.16, WALK - 0.1, WALK + 0.12, TZ0 - 0.1, TZ1 + 0.18, trim);
      const y0 = WALK + 0.12;
      const skip = cutTower ? ['+z', '+x'] : [];
      if (late) {
        // a solid lower stage, and over it a high room for the engines
        room(b, x0, x1, TZ0, TZ1, y0, 9.2, plaster, { win: 0.35, wh: 1.2, sill: 1, skip, shutter: SHADE });
        bx(b, x0 - 0.12, x1 + 0.12, 9.2, 9.4, TZ0 - 0.12, TZ1 + 0.12, trim);
        room(b, x0, x1, TZ0, TZ1, 9.4, roomTop, plaster, { win: 1.35, wh: 1.5, sill: 0.75, skip, shutter: tint(P.oakDark, -0.02) });
        if (cutTower) { catapult(b, 6.1, 9.4, 7); catapult(b, 8.9, 9.4, 7); }
        else for (const wx of [cx - 1.75, cx + 1.75]) b.beam([wx - 0.68, 11.65, TZ1], [wx - 0.68, 12, TZ1 + 0.75], 0.08, 0.08, P.oakDark, Q).box(1.4, 0.07, 0.95, P.oak, { at: [wx, 11.72, TZ1 + 0.4], rot: [0.42, 0, 0], ...Q });
      } else room(b, x0, x1, TZ0, TZ1, y0, roomTop, plaster, { win: 0.5, wh: 1.2, sill: 1.1, skip, shutter: SHADE });
      if (cutTower) {
        for (const f of late ? [y0, 9.4] : [y0]) { bx(b, x0 + 0.7, x1, f, f + 0.02, TZ0 + 0.7, TZ1, P.oak); bx(b, x1 - 0.7, x1, f, f + 0.45, TZ0 + 0.7, TZ1, tint(brick, -0.04)); bx(b, x0, x1 - 0.7, f, f + 0.45, TZ1 - 0.7, TZ1, tint(brick, -0.04)); }
        b.log(0.12, 6.4, P.oakDark, { at: [cx, roomTop - 0.3, 4.6], axis: 'x', segs: 5, ...Q });
        for (let i = 0; i < 5; i++) b.box(0.5, 0.5, 0.5, P.terracotta, { at: [5.3 + i * 0.6, y0 + 0.02, 3.6], ...Q });
      } else b.tileRoof(7, 7, 1.8, P.corinthTile, { at: [cx, roomTop, cz], form: 'hip', overhang: 0.4, pitch: 0.8, rows: 60, ...Q });
      solid(b, x0, x1, TZ0, TZ1);
    });

    // ---- behind: a stair to the walk, and small things
    wallStair(b, -19.6, -12.4, WALK, Z0 - 1.4, Z0, tint(stone, -0.01));
    solid(b, -19.6, -12.4, Z0 - 1.4, Z0);
    b.box(1.6, 0.45, 0.5, stone, { at: [6, 0, -3.4], ...Q });
    for (let i = 0; i < 4; i++) b.lathe([[0.1, 0], [0.26, 0.4], [0.24, 0.65], [0.08, 0.85], [0.1, 1]], P.terracotta, { at: [7.6 + (i % 2) * 0.5, 0, -3.5 - Math.floor(i / 2) * 0.5], segs: 7, ...Q });
    donkey(b, [-1, 0.05, -6.6], 0.1, { panniers: P.oakSilver });
  },
};
