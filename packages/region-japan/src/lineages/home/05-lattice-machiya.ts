import { P, tint, type BuildingDef } from '@ah/kit';
import {
  FRONT, Geo, backFence, bench, boardRoof, doorway, firewood, jar, kura, look, machiyaInside, pent, plate, posts, privy, shrub, sideWall, sign, slipGate, tileRoof, vegBed, well,
  type Shell,
} from './shared';

const DEPTH = 14;
const ZB = FRONT - DEPTH;

export const latticeMachiya: BuildingDef = {
  id: 'lattice-machiya',
  name: 'Early Edo town house (machiya)',
  style: 'Early Edo, castle town',
  date: 'c. 1640',
  summary:
    'The new castle town is laid out in plots about 7 m wide and four times as deep, and this is what a merchant or craftsman builds on one: a deep house with its eaves to the street, touching or nearly touching its neighbours. ' +
    'Above the shop is a low storey (tsushi-nikai) for stores and servants, lit by slots in the plaster. A fixed lattice lets the household see the street without being seen, and the walls are of earth, thick enough to slow a fire a little. ' +
    'The roof is still of boards under stones. Tile was heavy, dear and thought above a townsman’s station: at most a storehouse had it, and the grey town of later pictures did not exist yet.',
  materials: ['cedar and cypress posts on stones', 'split boards, bamboo and stones', 'earth plaster', 'white lime plaster round the upper windows'],
  influences: ['castle-town'],
  revisions: [
    { year: 1760, note: 'The roof is stripped of its stones and boards and covered with grey pantiles (sangawara), lighter and cheaper than the old temple tile, with a bamboo gutter along the eave. In 1720 the shogunate began to encourage tiled roofs in Edo to check fire, and over the following generations they spread through the streets of other towns too.' },
    { year: 1962, note: 'A shop front of the high-growth years: a flat screen of cement mortar hides the eaves and the upper windows and carries the name, and a wide window framed in aluminium replaces the lattice. Behind it the old house is still there, and its roof can be seen from the back.' },
  ],
  lookFor: [
    { label: 'Low upper storey (tsushi-nikai)', note: 'A loft barely high enough to stand in, used for goods and for apprentices to sleep. It is often said that townsmen were not to look down on samurai in the street, but a written rule is hard to find.', at: [-0.6, 3.4, FRONT + 0.15] },
    { label: 'Slotted window (mushiko-mado)', note: 'Named after an insect cage: upright bars coated in plaster, which let in air and keep out sparks and thieves.', at: [-2.1, 3.1, FRONT + 0.1] },
    { label: 'Fixed lattice (koshi)', note: 'Closely spaced bars across the front room. By day it is easy to see out and hard to see in.', at: [-1.9, 1.5, FRONT + 0.15] },
    { label: 'Folding bench (battari shogi)', note: 'A plank hinged to the front that is let down for displaying goods or sitting out in the evening.', at: [0.75, 0.55, FRONT + 0.5] },
    { label: 'Roof of the time', note: 'Boards, bamboo and stones when the house was built; pantiles after 1760. The timbers underneath are the same.', at: [-1.6, 5.7, FRONT - 4.2] },
  ],
  build(b) {
    const L = look(b);
    const { s, W, xc } = L;
    const cut = b.cutaway;
    const tiled = b.since(1760);
    const boxed = b.since(1962);
    const wood = b.pick([P.sugiBoard, tint(P.sugiBoard, -0.08), P.keyaki]);
    const earth = b.pick([P.tsuchikabe, P.jurakuWall, tint(P.tsuchikabe, -0.05)]);
    const LW = 1.8;
    const room = W - LW;
    const X = (u: number) => xc + s * (u - W / 2);
    const mm = (u0: number, u1: number): [number, number] => [Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1))];
    const o: Shell = { zf: FRONT, zb: ZB, eave: 3.75, h: 2.45, ovF: 0.75, ovB: 0.6, thick: 0.1 };
    // ---- sides and back
    sideWall(b, o, X(0.07), -s as 1 | -1, earth, P.sugiBoard);
    sideWall(b, o, X(W - 0.07), s, earth, P.sugiBoard, cut);
    plate(b, X(0), X(room), 0, o.eave, ZB + 0.12, earth);
    plate(b, X(room), X(W), 1.95, o.eave, ZB + 0.12, earth);
    b.box(LW - 0.2, 1.95, 0.04, P.black, { at: [X(W - LW / 2), 0, ZB + 0.15], jitter: false });
    posts(b, [X(0.08), X(room / 2), X(room), X(W - 0.08)], 0, o.eave, ZB, wood, 0.14, 0.06);
    // the back room opens on the yard with paper screens and a step of boards
    for (const e of [0, 1]) b.lattice(1.05, 1.7, wood, { at: [X(room / 2 + 0.65 + e * 1.02), 0.45, ZB - e * 0.04], facing: '-z', preset: 'shoji', lower: 0.2, cells: [3, 5] });
    b.box(room - 0.2, 0.08, 0.8, P.hinokiAged, { at: [X(room / 2), 0.36, ZB - 0.42], jitter: false });
    // darkness behind the shop front, so that the street is not seen through its joints
    if (!cut) new Geo().quad([xc - W / 2 + 0.1, 0, FRONT - 0.3], [xc + W / 2 - 0.1, 0, FRONT - 0.3], [xc + W / 2 - 0.1, 2.3, FRONT - 0.3], [xc - W / 2 + 0.1, 2.3, FRONT - 0.3]).put(b, P.black);
    // ---- the front: posts and rails, plaster above with its slots
    posts(b, [X(0.09), X(room), X(W - 0.09)], 0, 2.45, FRONT, wood, 0.17);
    plate(b, X(0), X(W), 2.3, o.eave, FRONT, boxed ? P.shikkuiAged : P.shikkui, 0.14);
    new Geo().box(...mm(0, W), 2.02, 2.18, FRONT - 0.14, FRONT + 0.06, true).put(b, wood);
    if (!boxed) {
      const slots = L.style === 1 ? [W * 0.3, W * 0.72] : [W * 0.2, W * 0.5, W * 0.8];
      for (const u of slots) b.lattice(L.style === 1 ? 1.9 : 1.25, 0.52, P.shikkui, { at: [X(u), 2.98, FRONT], facing: '+z', preset: 'mushiko' });
      // the lattice, and beside it a narrower one or a boarded front over the bench
      const lw = room * 0.55;
      plate(b, X(0.12), X(room - 0.08), 0, 0.5, FRONT - 0.01, tint(wood, -0.03), 0.08);
      b.lattice(lw, 1.52, wood, { at: [X(0.18 + lw / 2), 0.5, FRONT + 0.02], facing: '+z', preset: 'koshi', cells: [L.style === 2 ? 11 : 17, 1] });
      const rw = room - lw - 0.36;
      const rx = X(room - 0.1 - rw / 2);
      b.lattice(rw, 1.52, wood, { at: [rx, 0.5, FRONT - 0.03], facing: '+z', pattern: 'bars', cells: [Math.round(rw / 0.17), 1], backing: P.shojiPaper });
      bench(b, rx, FRONT + 0.02, rw, P.hinokiAged);
      const dx = X(W - LW / 2);
      doorway(b, dx, FRONT, LW - 0.3, 2.0, wood, { side: s });
      b.loose(() => b.noren(LW - 0.32, 0.72, [P.norenIndigo, P.norenBrown, P.norenIndigo][L.style], { at: [dx, 1.28, FRONT + 0.04], facing: '+z', crest: (['bars', 'ring', 'diamond'] as const)[L.style] }));
    }
    // ---- the roofs: boards and stones, or tiles
    const c = room - 1.2;
    const parts: [number, number][] = cut ? [mm(-0.15, c)] : [mm(-0.15, c), mm(c, W + 0.15)];
    for (const [x0, x1] of parts) {
      if (tiled) tileRoof(b, o, x0, x1, { n: 1, roll: 0.6, color: P.ibushiTileOld, ridge: tint(P.ibushiTileOld, -0.06), ends: cut ? [s > 0, s < 0] : [Math.abs(x0 - mm(-0.15, W + 0.15)[0]) < 0.01, Math.abs(x1 - mm(-0.15, W + 0.15)[1]) < 0.01] });
      else boardRoof(b, o, x0, x1, b.seed, { stones: 1.3 });
    }
    if (!boxed) {
      pent(b, ...mm(-0.05, W + 0.05), FRONT, 2.75, FRONT + 0.95, 2.36, tiled ? 'tile' : 'board', tiled ? P.ibushiTileOld : P.kokera, { stones: 1.2 });
      if (tiled) {
        // the bamboo gutter
        new Geo().box(...mm(-0.1, W + 0.1), 2.3, 2.38, FRONT + 0.95, FRONT + 1.05, true).put(b, P.bamboo);
      }
    }
    // ---- inside
    if (cut) machiyaInside(b, L, X, o, { W, LW, front: FRONT, rooms: [8.2, 4.6, 1.4, ZB + 0.15], uCut: c, upper: 2.45, wood, stove: P.tsuchikabe, stoveZ: 3.8, n: 3 });

    // ---- the shop front of 1962
    if (boxed) {
      const [x0, x1] = mm(-0.02, W + 0.02);
      const m = b.seed % 2 ? P.mortarGrey : P.danchiCream;
      const zf = FRONT + 0.9;
      new Geo().box(x0, x1, 2.45, 5.35, FRONT - 0.02, zf, true).put(b, m);
      new Geo().box(x0 - 0.04, x1 + 0.04, 5.35, 5.45, FRONT - 0.06, zf + 0.04, true).put(b, tint(m, -0.12));
      sign(b, xc, 4.05, zf, W * 0.78, 0.85, P.white, [P.cladRed, P.shinkansenBlue, P.doorGreen][L.style]);
      b.panel(W * 0.9, 0.05, tint(m, -0.1), { at: [xc, 3.75, zf], depth: 0.02 });
      // a striped awning
      const A = [new Geo(), new Geo()];
      const n = 12;
      for (let i = 0; i < n; i++) {
        const xa = x0 + ((x1 - x0) * i) / n, xb = x0 + ((x1 - x0) * (i + 1)) / n;
        A[i % 2].quad([xa, 2.75, zf], [xb, 2.75, zf], [xb, 2.42, zf + 0.38], [xa, 2.42, zf + 0.38]).quad([xa, 2.42, zf + 0.38], [xb, 2.42, zf + 0.38], [xb, 2.27, zf + 0.38], [xa, 2.27, zf + 0.38]);
      }
      b.loose(() => {
        A[0].put(b, [P.cladGreen, P.cladRed, P.totanBlue][L.style]);
        A[1].put(b, P.white);
      });
      // tiled foot, wide shop window, sliding aluminium doors
      plate(b, X(0.12), X(room - 0.08), 0, 0.55, FRONT + 0.02, P.tileWhite, 0.1);
      b.window(room - 0.3, 1.42, { at: [X(room / 2), 0.57, FRONT], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1] });
      b.window(LW - 0.3, 1.96, { at: [X(W - LW / 2), 0.03, FRONT], facing: '+z', frame: P.aluminium, border: 0.05, bars: [2, 1] });
      b.box(W * 0.6, 0.06, 0.1, P.windowLit, { at: [xc, 2.38, FRONT + 0.4], jitter: false });
      b.light([xc, 0, FRONT + 1.0], 3.2, 0xf4ecd8);
      // crates set out under the awning
      b.loose(() => {
        for (let i = 0; i < 3; i++) {
          b.box(0.62, 0.5, 0.42, P.hinoki, { at: [X(0.6 + i * 0.75), 0, FRONT + 0.42], jitter: false });
          b.box(0.54, 0.07, 0.34, [P.leaf, P.brickOrange, P.cladRed][(i + L.style) % 3], { at: [X(0.6 + i * 0.75), 0.48, FRONT + 0.42], jitter: false });
        }
      });
    }

    // ---- the slip, the yard, a storehouse or a store shed, the garden and its fence
    slipGate(b, L, ZB);
    well(b, [s * 2.0, 0, -3.4], { hood: true });
    privy(b, [-s * 2.9, 0, -3.3], '+z', 1.6, 1.4, tiled ? P.ibushiTileOld : P.kokera);
    firewood(b, [s * 3.3, 0, -5.3], 1.6, 0.9, -s * Math.PI / 2);
    jar(b, [s * 0.7, 0, ZB - 0.7], 0.3, tint(P.bengara, -0.04));
    if (L.kura) {
      kura(b, s * 1.6, -9.0, 3.7, 4.0, { boards: P.sugiBoard, tile: P.ibushiTileOld });
      vegBed(b, 2.2, 4.4, [-s * 2.4, 0, -8.2], L.rnd);
    } else vegBed(b, 5.6, 5.4, [0, 0, -9.4], L.rnd);
    shrub(b, [-s * 2.6, 0, -12.2], 3.6, P.leaf);
    backFence(b, ZB - 1.2, 1.6, 'bamboo', L.rnd);
    b.collider(W, DEPTH, { at: [xc, 0, (FRONT + ZB) / 2] });
    if (L.kura) b.collider(3.7, 4, { at: [s * 1.6, 0, -11] });
    b.collider(7.8, 0.3, { at: [0, 0, -13.6] });
  },
};
