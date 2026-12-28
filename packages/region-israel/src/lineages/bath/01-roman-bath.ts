import * as THREE from 'three';
import { P, donkey, mix, oliveTree, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, barrel, bx, flats, floors, heap, oilLamp, pool, post, rounds, shell, solid, stones, wall } from './shared';

/*
 * Plan, with the street at +Z. Along the back a row of four rooms, left to right: hall, cold, warm, hot,
 * with the furnace at the right-hand end. In front of the row the yard with columns on three sides, and
 * down the right side the stokers' yard. The warm and hot floors stand 0.95 m above the ground on
 * pillars, so that nothing has to be dug. Cut open, the vaults are cut back to a strip along the
 * rear wall, the front wall of the heated rooms is cut down, and part of the hot floor is up.
 */
const X = [-13.6, -8.1, -2.4, 2.4, 8.4]; // outer faces and the middles of the walls between
const ZB = -12.3, ZF = -3.5, T = 0.8, H = 4.4, FL = 0.95;
const mid = (i: number) => (X[i] + X[i + 1]) / 2;
const KEEP = ZB + 2.6; // how much vault stays when cut open
const DOOR = -5.6; // the doors from room to room, in line

export const romanBath: BuildingDef = {
  id: 'roman-bath',
  name: 'Roman public bath',
  style: 'Roman provincial',
  date: 'about 230',
  summary:
    'When a town in Syria Palaestina, as the province was called, became a Roman city, it wanted a bath. This one is a single row of rooms, each hotter than the last, so that one fire at the end of the row could heat them all. ' +
    'Steam rots timber, so the roofs are vaults of stone and mortar with a small round light in the crown. The heated floors stand on little pillars, and the hot smoke passes under them and up hollow tiles in the walls. ' +
    'People came in the afternoon to exercise, wash and talk. Jews used such baths too: the Mishnah, put together about 200, has rules about it. Before Rome, most people here washed at home or at the spring.',
  materials: ['limestone blocks', 'mortared rubble (vaults)', 'fired brick and hollow tile', 'waterproof plaster', 'roof tiles (porticoes)'],
  influences: ['roman-city'],
  modelledOn:
    'The bath at Emmaus-Nicopolis, on the Jerusalem road, built in the third century and dug by Mordechai Gichon from 1977. Four rooms in a row still stand there to their vaults, half buried. The building was later honoured as the tomb of a Muslim holy man, Sheikh Ubayd, which may be why it was spared. The row, the stone and the round lights follow it. The measurements, the yard and the stokers’ yard are supplied from other baths of the province.',
  revisions: [
    { year: 500, note: 'An earthquake, usually dated to 498, damaged the bath at Emmaus, and it was mended. The model supposes that it was made smaller: the entrance hall has lost its vault and is walled off. Bathers now go straight from the yard into the cold room.' },
  ],
  lookFor: [
    { label: 'Raised floor (hypocaust)', note: 'The floor of the hot room lies on rows of brick pillars, and hot smoke is drawn between them. Part of it is lifted here to show them.', at: [5.4, 1.1, -5.2] },
    { label: 'Hollow wall tiles', note: 'Square clay pipes set side by side behind the plaster carry the smoke up inside the wall, so that the wall is warm as well.', at: [2.95, 2.6, -9.6] },
    { label: 'Furnace and boiler', note: 'One fire heats the space under the floors and the water in the metal boiler above it. Stokers feed it from their own yard.', at: [10.7, 1.4, -8] },
    { label: 'Dome with a round light', note: 'A low dome of mortared stone covers the cold room. A hole at the top lets in light and lets out damp air, and a lid could close it.', at: [-5.25, 7.4, -7.9] },
    { label: 'Half-round recess (apse)', note: 'The hot room ends in a bay under half a dome, where a basin of cooler water stood.', at: [5.4, 4.5, -14.2] },
    { label: 'Exercise yard (palaestra)', note: 'A small court with columns on three sides, for ball games, wrestling and waiting for friends.', at: [0.5, 0.5, 6.5] },
  ],
  build(b) {
    const cut = b.cutaway, late = b.since(500);
    const stone = P.mizziLimestone, fine = P.melekeLimestone, vault = mix(P.vaultPlaster, P.fieldStone, 0.45);
    const plaster = tint(P.cisternPlaster, 0.08), brick = mix(P.terracotta, P.cisternPlaster, 0.35), pave = tint(P.melekeLimestone, -0.05);
    const low = cut ? 1.5 : H; // the front wall of the heated rooms
    const dn = { at: mid(0), w: 1.4, h: 2.5 }, dc = { at: mid(1), w: 1.2, h: 2.3 };

    // ---- the shell of the row
    wall(b, 'x', ZB + T / 2, X[0], X[3], H, T, stone);
    wall(b, 'x', ZF - T / 2, X[0], X[2], H, T, stone, [dn, dc]);
    wall(b, 'x', ZF - T / 2, X[2], X[4], low, T, stone);
    wall(b, 'z', X[0] + T / 2, ZB + T, ZF - T, H, T, stone);
    for (const i of [1, 2, 3]) wall(b, 'z', X[i], ZB + T, ZF - T, H, T, stone, [{ at: DOOR, w: 1.1, h: i > 1 ? 3 : 2.3 }]);
    wall(b, 'z', X[4] - T / 2, ZB + T, ZF - T, H, T, stone);
    // the rear wall of the hot room opens into the apse under an arch
    const ax = mid(3), ar = 2;
    const arc = Array.from({ length: 9 }, (_, i): [number, number] => [ax - Math.cos((i / 8) * Math.PI) * ar, 2.35 + Math.sin((i / 8) * Math.PI) * ar * 0.9]);
    b.extrude([[X[3], 0], [ax - ar, 0], ...arc, [ax + ar, 0], [X[4], 0], [X[4], H], [X[3], H]], T, stone, { at: [0, 0, ZB + T / 2], ...Q });
    solid(b, X[3], X[4], ZB - 2, ZB + T);
    b.lathe([[ar + 0.7, 0], [ar + 0.7, 2.9], [ar, 2.9], [ar, 0]], stone, { at: [ax, 0, ZB], segs: 9, start: Math.PI / 2, sweep: Math.PI, ...Q });
    shell(b, [ax, 2.9, ZB], ar + 0.62, 0.72, vault, { start: Math.PI / 2, sweep: Math.PI, segs: 9 });
    // the courses of big blocks on the faces that show
    const wL = X[2] - X[0], wR = X[4] - X[2], zc = (ZB + ZF) / 2;
    const at = (h: { at: number; w: number; h: number }) => ({ x: h.at - (X[0] + X[2]) / 2, w: h.w, h: h.h });
    stones(b, wL, H, stone, [(X[0] + X[2]) / 2, 0, ZF], '+z', 95, [at(dn), at(dc)]);
    stones(b, wR, low, stone, [(X[2] + X[4]) / 2, 0, ZF], '+z', cut ? 36 : 85, [], 5);
    stones(b, ZF - ZB, H, stone, [X[0], 0, zc], '-x', 65, [], 6);
    stones(b, X[3] - X[0], H, stone, [(X[0] + X[3]) / 2, 0, ZB], '-z', 105, [], 7);
    // door frames, and what fills the doors: before the repair the cold room has no door to the yard
    const frame = (h: { at: number; w: number; h: number }) => {
      b.sym((s) => bx(b, h.at + s * (h.w / 2 + 0.14) - 0.14, h.at + s * (h.w / 2 + 0.14) + 0.14, 0, h.h, ZF - 0.05, ZF + 0.1, fine));
      bx(b, h.at - h.w / 2 - 0.36, h.at + h.w / 2 + 0.36, h.h, h.h + 0.32, ZF - 0.05, ZF + 0.14, fine);
    };
    frame(dn);
    const fill = (h: { at: number; w: number; h: number }, c: number) => bx(b, h.at - h.w / 2, h.at + h.w / 2, 0, h.h, ZF - 0.6, ZF - 0.06, c);
    if (late) { fill(dn, P.fieldStone); frame(dc); solid(b, dn.at - 0.7, dn.at + 0.7, ZF - 0.7, ZF); } else { fill(dc, stone); solid(b, dc.at - 0.6, dc.at + 0.6, ZF - 0.7, ZF); }
    if (late) bx(b, X[1] - 0.2, X[1] + 0.2, 0, 2.3, DOOR - 0.55, DOOR + 0.55, P.fieldStone);

    // ---- floors
    floors(b, [[X[0] + T, X[2], ZB + T, ZF - 0.02]], 0.13, late ? tint(pave, -0.03) : pave);
    bx(b, X[2] + T / 2, X[3] - T / 2, FL - 0.2, FL, ZB + T, ZF - T, pave);
    const hx = X[3] + T / 2, hr = X[4] - T, hz = -7.4;
    bx(b, hx, hr, FL - 0.2, FL, ZB + T, cut ? hz : ZF - T, pave);
    b.cyl(ar, 0.2, pave, { at: [ax, FL - 0.2, ZB + 0.3], segs: 14, ...Q });
    if (cut) {
      floors(b, [[hx, hr, hz, ZF - T]], 0.06, P.mosaicBlack);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) b.box(0.27, FL - 0.2, 0.27, brick, { at: [hx + 0.42 + i * 0.725, 0.02, hz + 0.35 + j * 0.78], ...Q });
      // a course of big floor tiles bridging the first pillars
      bx(b, hx, hx + 1.5, FL - 0.18, FL - 0.08, hz, hz + 1.6, brick);
    }
    b.stairs(1.1, FL - 0.13, 1.2, 4, pave, { at: [X[2] - T / 2 - 0.6, 0.13, DOOR], rotY: -Math.PI / 2 });

    // ---- the vaults
    const span = (i: number): [number, number] => [mid(i), X[i + 1] - X[i]];
    const rise = [2.3, 0, 1.85, 2.6];
    for (const i of [0, 2, 3]) {
      if (i === 0 && late) continue;
      const [x, w] = span(i);
      barrel(b, x, ZB, KEEP, H, w, rise[i], vault);
      if (!cut) barrel(b, x, KEEP, ZF, H, w, rise[i], vault);
      for (const z of cut ? [ZB] : [ZB, ZF]) barrel(b, x, z === ZB ? ZB + 0.04 : z - 0.4, z === ZB ? ZB + 0.4 : z - 0.04, H, w - 0.2, rise[i] - 0.1, stone, { lid: true });
      // the round light, a clay collar in the crown
      const ez = cut ? ZB + 1.6 : zc;
      if (!cut) {
        b.cyl(0.5, 0.45, brick, { at: [x, H + rise[i] - 0.12, ez], segs: 10, ...Q });
        b.cyl(0.34, 0.03, SHADE, { at: [x, H + rise[i] + 0.33, ez], segs: 10, ...Q });
      }
    }
    if (late) {
      // what is left of the hall's vault along its walls
      for (const [z, l, h] of [[-10.6, 2.4, 0.8], [-7.6, 1.6, 0.45]]) bx(b, X[0], X[0] + 0.6, H, H + h, z - l / 2, z + l / 2, vault);
      heap(b, [-11.6, 0.1, -10.2], 1.4, 0.9, P.fieldStone);
      heap(b, [-9.6, 0.1, -8.4], 0.9, 0.5, tint(P.fieldStone, -0.04));
    }
    // the cold room: a flat square, an eight-sided drum and a low dome
    const cx = mid(1), rd = 2.55, ov = 0.3;
    const back = { start: Math.PI / 2, sweep: Math.PI }, fore = { start: -Math.PI / 2, sweep: Math.PI };
    for (const part of cut ? [back] : [back, fore]) {
      const f = part === fore;
      bx(b, X[1], X[2], H, H + 0.25, f ? zc + rd : ZB, f ? ZF : zc - rd, vault);
      b.lathe([[rd + 0.35, 0], [rd + 0.35, 0.8], [rd, 0.92]], stone, { at: [cx, H, zc], segs: 4, ...part, ...Q });
      shell(b, [cx, H + 0.85, zc], rd, 0.72, vault, { ...part, eye: 0.45, segs: 8 });
    }
    b.lathe([[0.58, -0.05], [0.58, ov], [0.42, ov], [0.42, -0.05]], brick, { at: [cx, H + 0.85 + rd * 0.7, zc], segs: 10, ...(cut ? back : {}), ...Q });
    // small windows high in the rear and side walls
    rounds(b, [[-8, 2.9, 0.6, 0.9], [-1, 2.9, 0.6, 0.9]], 'arch', P.windowDark, [mid(1) - 3, 0, ZB], '-z', 0.09);
    rounds(b, [[0, 2.9, 0.7, 1]], 'arch', P.windowDark, [X[0], 0, zc], '-x', 0.09);
    rounds(b, [[-2.6, 2.9, 0.6, 0.9]], 'arch', P.windowDark, [X[4], 0, zc], '+x', 0.03);
    // flues from the hollow walls, let out along the eaves
    for (const x of [X[2], X[3], X[4] - 0.45]) for (const z of [-11, -5]) if (!cut || z < -9) bx(b, x - 0.2, x + 0.2, H, H + 0.95, z - 0.2, z + 0.2, brick);

    // ---- inside, seen only when it is cut open
    if (cut) {
      pool(b, X[1] + T / 2, X[2] - T / 2, ZB + T, ZB + 3.5, 0.13, 0.75, plaster);
      b.stairs(1.4, 0.5, 0.6, 3, plaster, { at: [cx, 0.13, ZB + 3.8] });
      if (!late) for (const s of [0, 1]) bx(b, s ? X[1] - 1 : X[0] + T, s ? X[1] - 0.4 : X[0] + T + 0.6, 0.13, 0.6, ZB + 1.6, -6.4, plaster);
      bx(b, X[2] + T / 2, X[3] - T / 2, FL, FL + 0.45, ZB + T, ZB + 1.5, plaster);
      // hollow tiles left bare on the wall between warm and hot
      flats(b, [[-2, FL, 3.2, 2.5]], brick, [hx, 0, DOOR - 2.1], '+x', 0.05);
      flats(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [-3.4 + i * 0.35, FL, 0.06, 2.5]), tint(brick, -0.16), [hx, 0, DOOR - 2.1], '+x', 0.07);
      flats(b, [0.6, 1.2, 1.8].map((y): [number, number, number, number] => [-2, FL + y, 3.2, 0.05]), tint(brick, -0.16), [hx, 0, DOOR - 2.1], '+x', 0.07);
      // the hot tub against the furnace, and the basin in the apse
      pool(b, hr - 1.9, hr, ZB + T + 0.1, hz - 0.2, FL, 0.75, plaster);
      b.lathe([[0.3, 0], [0.18, 0.2], [0.2, 0.6], [0.8, 0.85], [0.6, 0.8], [0, 0.78]], fine, { at: [ax, FL, ZB - 0.5], segs: 10, ...Q });
    }
    oilLamp(b, [dn.at + 1.35, 2.2, ZF + 0.16], 2.4, 0.05);
    yard(b, stone, fine);
    stokers(b, stone, brick, plaster);
  },
};

/** The exercise yard: a wall round it and low tiled walks on three sides. */
function yard(b: Builder, stone: number, fine: number) {
  const x0 = X[0], x1 = 8.4, z1 = 15.6, t = 0.5, h = 3.4, d = 2.7, gate = -3;
  floors(b, [[x0 + t, x1, ZF, z1]], 0.04, tint(P.sand, -0.03));
  floors(b, [[x0 + t, x0 + d + 0.2, ZF, z1 - t], [x1 - d - 0.2, x1 - t, ZF, z1 - t], [x0 + d + 0.2, x1 - d - 0.2, z1 - d - 0.2, z1 - t]], 0.1, tint(P.paving, 0.01));
  wall(b, 'z', x0 + t / 2, ZF, z1 - t, h, t, stone);
  wall(b, 'z', x1 - t / 2, ZF, z1 - t, h, t, stone);
  wall(b, 'x', z1 - t / 2, x0, x1, h, t, stone, [{ at: gate, w: 2, h: 2.7 }]);
  stones(b, x1 - x0, h, stone, [(x0 + x1) / 2, 0, z1], '+z', 95, [{ x: gate - (x0 + x1) / 2, w: 2, h: 2.7 }], 11);
  // the gate: a frame and a small gable
  b.sym((s) => bx(b, gate + s * 1.25 - 0.25, gate + s * 1.25 + 0.25, 0, 2.9, z1 - 0.1, z1 + 0.18, fine));
  bx(b, gate - 1.8, gate + 1.8, 2.9, 3.35, z1 - 0.5, z1 + 0.24, fine);
  b.extrude([[-1.9, 0], [1.9, 0], [0, 0.85]], 0.74, fine, { at: [gate, 3.35, z1 - 0.13], ...Q });
  // columns, their beam, and lean-to roofs of tile
  const X0 = x0 + d, X1 = x1 - d, Z1 = z1 - d, ch = 2.75, tile = P.romanTile;
  const zs = [Z1, Z1 - 3.4, Z1 - 6.8, Z1 - 10.2], xs = [X0 + 3.35, X0 + 6.7, X1 - 3.35];
  for (const z of zs) for (const x of [X0, X1]) post(b, 0.2, ch, [x, 0.08, z], fine);
  for (const x of xs) post(b, 0.2, ch, [x, 0.08, Z1], fine);
  for (const x of [X0, X1]) bx(b, x - 0.2, x + 0.2, ch + 0.08, ch + 0.4, ZF + 0.02, Z1 + 0.2, fine);
  bx(b, X0 + 0.2, X1 - 0.2, ch + 0.08, ch + 0.4, Z1 - 0.2, Z1 + 0.2, fine);
  // each roof is a slope from the outer wall to the beam, mitred at the corners
  const y0 = ch + 0.4, y1 = h + 0.75, e = 0.35;
  b.sym((s) => {
    const wx = s > 0 ? x1 : x0, ix = s > 0 ? X1 - e : X0 + e;
    slope(b, [[wx, y1, ZF], [wx, y1, z1], [ix, y0, Z1 - e], [ix, y0, ZF]], tile);
    bx(b, Math.min(wx, wx - s * 0.12), Math.max(wx, wx - s * 0.12), h, y1 - 0.17, ZF, z1, stone);
  });
  slope(b, [[x0, y1, z1], [x1, y1, z1], [X1 - e, y0, Z1 - e], [X0 + e, y0, Z1 - e]], tile);
  bx(b, x0 + 0.12, x1 - 0.12, h, y1 - 0.17, z1 - 0.12, z1, stone);
  // a bench, and an olive in the corner by the rooms
  bx(b, -1, 3.4, 0.04, 0.5, ZF + 0.5, ZF + 1.05, fine);
  oliveTree(b, 3.6, [-2.4, 0, 1.8], { seed: 4 });
  b.sym((s) => oilLamp(b, [gate + s * 1.75, 2.1, z1 + 0.14], 2.2));
}

/** A tiled slope from its top edge p to q and its eave r to s (r under q), with rows of cover tiles running straight down it. */
function slope(b: Builder, [p, q, r, s]: [number, number, number][], color: number) {
  const pos: number[] = [], quad = (...v: number[][]) => pos.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]);
  const dn = (v: number[]) => [v[0], v[1] - 0.14, v[2]];
  quad(p, q, r, s); quad(dn(p), dn(q), dn(r), dn(s)); quad(s, r, dn(r), dn(s)); quad(p, s, dn(s), dn(p)); quad(q, r, dn(r), dn(q));
  soup(b, pos, color);
  const L = Math.hypot(q[0] - p[0], q[2] - p[2]), dx = (q[0] - p[0]) / L, dz = (q[2] - p[2]) / L, n = Math.round(L / 1.15);
  const along = (v: number[]) => (v[0] - p[0]) * dx + (v[2] - p[2]) * dz, a = along(s), c = along(r);
  const fall = [s[0] - p[0] - a * dx, s[1] - p[1], s[2] - p[2] - a * dz];
  for (let i = 1; i < n; i++) {
    const u = (i / n) * L, k = u < a ? u / a : u > c ? (L - u) / (L - c) : 1, e = [p[0] + dx * u, p[1] + 0.04, p[2] + dz * u] as [number, number, number];
    if (k > 0.25) b.beam(e, [e[0] + fall[0] * k, e[1] + fall[1] * k, e[2] + fall[2] * k], 0.16, 0.09, tint(color, -0.05), Q);
  }
}
function soup(b: Builder, pos: number[], color: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, Q);
}

/** The stokers' yard: furnace and boiler, the water tank, the wood. */
function stokers(b: Builder, stone: number, brick: number, plaster: number) {
  const x0 = X[4], x1 = 13.6, z1 = 15.6, earth = tint(P.rendzinaSoil, -0.04);
  floors(b, [[x0, x1 - 0.2, -15.6, z1 - 0.2]], 0.03, earth);
  // the furnace: a brick-lined arch in a stone block, the boiler set over it
  const copper = mix(P.bronze, P.terracotta, 0.45);
  const fz0 = -10, fz1 = -6, fx = 10.5;
  bx(b, x0, fx, 0, 2.1, fz0, fz1, tint(stone, -0.06));
  solid(b, x0, fx, fz0, fz1);
  rounds(b, [[0, 0, 1.7, 1.55]], 'arch', brick, [fx, 0, -8], '+x', 0.03);
  rounds(b, [[0, 0.1, 1.15, 1.2]], 'arch', P.black, [fx, 0, -8], '+x', 0.05);
  b.cone(0.38, 0.7, 0xe58a3c, { at: [fx + 0.15, 0.08, -8], segs: 6, glow: true, ...Q });
  b.light([fx + 1.2, 0.04, -8], 3.4, 0xff9440);
  b.cyl(0.72, 1.7, copper, { at: [9.45, 2.1, -8.7], segs: 12, ...Q });
  b.cyl(0.78, 0.12, tint(copper, -0.08), { at: [9.45, 3.8, -8.7], segs: 12, ...Q });
  b.box(1.1, 0.8, 1.2, P.lead, { at: [9.4, 2.1, -6.8], ...Q });
  b.beam([9.45, 3.5, -9.3], [9.6, 3.15, -11.9], 0.14, 0.14, P.lead, Q);
  // the tank, filled by a conduit, higher than the rooms need
  const tz = -15.4;
  bx(b, 9.2, 13.2, 0, 3, tz, -11.9, stone);
  stones(b, 4, 3, stone, [11.2, 0, -11.9], '+z', 22, [], 13);
  stones(b, 3.5, 3, stone, [13.2, 0, (tz - 11.9) / 2], '+x', 20, [], 14);
  pool(b, 9.1, 13.3, tz - 0.1, -11.8, 3, 0.4, plaster);
  solid(b, 9.2, 13.2, tz, -11.9);
  // the wood under a lean-to of poles and brush
  const wz = 1.2;
  for (const z of [-2.6, wz, 5]) b.cyl(0.09, 2.3, P.cedarBeam, { at: [11, 0, z], segs: 6, ...Q });
  b.beam([12.2, 2.5, -2.9], [12.2, 2.5, 5.3], 2.9, 0.14, P.thatch, Q);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) b.log(0.23, 3.3, (r + i) % 3 ? P.bark : P.cedarBeam, { at: [11.5 + (r % 2) * 0.22 + i * 0.46, r * 0.4, -0.7], axis: 'z', segs: 6, ...Q });
  bx(b, 11.4, 13, 0, 1.2, 1.6, 4.6, tint(P.bark, 0.08));
  bx(b, 11.6, 12.9, 1.2, 1.7, 1.9, 4.3, tint(P.bark, 0.13));
  solid(b, 11.2, 13.1, -2.5, 4.8);
  heap(b, [9.6, 0, -3.6], 0.8, 0.45, P.concreteDark);
  donkey(b, [10.4, 0, 8.4], 0.3, { panniers: P.bark });
  // the wall round it, with a gate to the street
  const h = 2.6, w = tint(stone, -0.02);
  wall(b, 'z', x1 - 0.2, -15.8, z1 - 0.4, h, 0.4, w);
  wall(b, 'x', z1 - 0.2, x0, x1, h, 0.4, w, [{ at: 11, w: 2.2, h: 2.6 }]);
  wall(b, 'x', -15.6, x0 - 0.6, x1 - 0.4, h, 0.4, w);
  bx(b, 9.95, 12.05, 0.1, 2.3, z1 - 0.26, z1 - 0.14, P.cedarBeam);
  solid(b, 9.9, 12.1, z1 - 0.4, z1);
}
