import { P, cisternHead, citrusTree, donkey, mix, tabun, tint, vineRow, waterJars, type BuildingDef, type Builder } from '@ah/kit';
import { altar, arch, doorWall, lamp, pane, skin, wallX, wallZ, type Pt } from './shared';

const Q = { jitter: false as const };
const PLASTER = P.limePlasterLevant, STONE = mix(P.fieldStone, P.nariChalk, 0.3), WOOD = P.cedarBeam;
/** Size of a cell from wall-middle to wall-middle, the depth of a range, the height of a storey. */
const CELL = 4.7, DEEP = 5.4, H = 3.7;

/** A row of n vaulted cells along x, its doors to the front (+z), its floor at y. `open` takes off the vaults to show the rooms. */
function cells(b: Builder, n: number, y: number, open: boolean, top: boolean, color: number) {
  const L = n * CELL, x = (i: number) => (i - (n - 1) / 2) * CELL, zf = DEEP / 2;
  if (open) {
    b.box(L, 0.15, DEEP, tint(PLASTER, -0.1), { at: [0, y, 0], ...Q });
    b.box(L, H, 0.6, color, { at: [0, y, -zf + 0.3], ...Q });
    for (let i = 0; i <= n; i++) b.box(0.5, H, DEEP - 0.6, tint(color, 0.03), { at: [(i - n / 2) * CELL + (i === 0 ? 0.25 : i === n ? -0.25 : 0), y, 0.3], ...Q });
    wallX(b, [[-L / 2, y], ...Array.from({ length: n }, (_, i) => [[x(i) - 0.45, y], [x(i) - 0.45, y + 1.95], [x(i) + 0.45, y + 1.95], [x(i) + 0.45, y]] as Pt[]).flat(), [L / 2, y], [L / 2, y + H], [-L / 2, y + H]], zf - 0.3, 0.6, color);
    for (let i = 0; i < n; i++) {
      // a plank bed, a chest and a niche
      b.loose(() => {
        b.box(0.9, 0.42, 2, WOOD, { at: [x(i) - 1.5, y + 0.15, -1.2], ...Q }).box(0.8, 0.12, 1.9, i % 2 ? 0xd8cdb6 : 0x8a6f52, { at: [x(i) - 1.5, y + 0.57, -1.2], ...Q });
        b.box(1, 0.5, 0.5, tint(WOOD, -0.06), { at: [x(i) + 1.2, y + 0.15, -1.8], ...Q });
      });
    }
  } else b.box(L, H, DEEP, color, { at: [0, y, 0], ...Q });
  for (let i = 0; i < n; i++) {
    pane(b, 0.9, 1.95, tint(WOOD, i % 2 ? -0.04 : 0.02), [x(i), y + 0.02, zf + 0.02], 0, true);
    b.box(0.45, 0.45, 0.05, i % 3 === 1 ? P.windowLit : P.windowDark, { at: [x(i) + 1.35, y + 1.7, zf + 0.01], ...Q });
    b.box(0.35, 0.5, 0.05, P.windowDark, { at: [x(i), y + 2, -zf - 0.01], ...Q });
    if (top && !open) b.lathe([[2.05, 0], [1.75, 0.38], [1, 0.75], [0, 0.9]], tint(PLASTER, 0.02), { at: [x(i), y + H, 0], segs: 8, ...Q });
  }
  if (top) {
    for (const z of [-zf + 0.2, zf - 0.2]) b.box(L, 0.4, 0.4, color, { at: [0, y + H, z], ...Q });
    for (const s of [1, -1]) b.box(0.4, 0.4, DEEP - 0.8, color, { at: [s * (L / 2 - 0.2), y + H, 0], ...Q });
  }
}

/** The covered walk in front of n cells: pointed arches on square pillars, with a terrace on top. */
function walk(b: Builder, n: number, y: number, color: number, rail: boolean) {
  const L = n * CELL, z = DEEP / 2 + 2.4, pts: Pt[] = [[-L / 2, y]];
  for (let i = 0; i < n; i++) pts.push(...arch((i - (n - 1) / 2) * CELL, y, CELL - 1, 3, 1.4, 4));
  pts.push([L / 2, y], [L / 2, y + H], [-L / 2, y + H]);
  wallX(b, pts, z - 0.25, 0.5, color);
  b.box(L, 0.3, 2.4, tint(PLASTER, -0.08), { at: [0, y + H - 0.3, z - 1.2 - 0.25], ...Q });
  if (rail) b.box(L, 0.85, 0.25, tint(PLASTER, -0.03), { at: [0, y + H, z - 0.13], ...Q });
}

export const friarsHospice: BuildingDef = {
  id: 'friars-hospice',
  name: 'The Franciscan hospice at Ramla',
  style: 'Walled friary with vaulted cells',
  date: 'about AD 1400',
  summary:
    'Pilgrims from Europe landed at Jaffa and slept a night or more at Ramla on the way to Jerusalem. The Franciscans trace a house here to 1296, and a convent to the 1390s; a treaty of 1403 with the Mamluk sultan let the Knights of Rhodes keep a consul at Ramla to help travellers, and the knights’ own hospice in the town passed to the friars in 1514. ' +
    'Behind a high wall were cells round a garden, a kitchen, a cistern and a chapel that hardly showed from the street. Pilgrims of the 15th to 17th centuries wrote their names on the walls. ' +
    'Napoleon slept here at the beginning of March 1799, on his way to Jaffa. A tradition of the late Middle Ages, not history, puts the house of Joseph of Arimathea on this spot.',
  materials: ['rubble and field stone', 'lime plaster', 'stone vaults', 'wood and iron for the door'],
  modelledOn: 'The Franciscan house at Ramla, rebuilt about 1900 on the same ground. Its older plan is known only in part, from travellers and an 18th-century drawing; the ranges here follow other khans and friaries of the country.',
  revisions: [
    { year: 1547, note: 'The earthquake of 14 January 1546 damaged Jerusalem, Nablus and Ramla. No record of harm to this house was found: the repair, with its new buttresses and fresh plaster on the street wall, is supposed.' },
    { year: 1750, note: 'A second row of cells has been built over the back range, with a stair to it from the garden. The date is a guess.' },
  ],
  lookFor: [
    { label: 'Iron-bound door', note: 'Low and narrow, so that nobody could ride in, and the only opening in the outer wall.', at: [-4, 1.8, 17.2] },
    { label: 'Cells', note: 'Small vaulted rooms with a bed and a chest. Each has a low dome on the roof.', at: [-13.8, 5.6, -2.2] },
    { label: 'Covered walk', note: 'Pointed arches shade the doors of the lower cells and carry a terrace for the upper ones.', at: [-11.2, 2.9, 2.6] },
    { label: 'Chapel', note: 'From outside only a plain wall and a low dome. There was no bell and no cross in public view.', at: [9.7, 5, -10.6] },
    { label: 'Cistern', note: 'Winter rain from the roofs, stored underground and drawn up by a pulley.', at: [-1.2, 2.5, 3] },
  ],
  build(b) {
    const cut = b.cutaway, wall = STONE, pl = mix(PLASTER, STONE, 0.35);
    const X0 = -19.4, X1 = 19.4, Z0 = -17.4, Z1 = 17.2, t = 0.7, hw = 4.3;
    b.box(X1 - X0 - 1, 0.06, Z1 - Z0 - 1, mix(P.hamraSoil, P.nariChalk, 0.6), { at: [0, 0, 0], ...Q });
    // ---- the outer wall, with one door
    const dx = -4;
    wallX(b, doorWall(X0, X1, hw, [arch(dx, 0, 1.15, 1.9, 0.57, 3)]), Z1 - t / 2, t, wall);
    skin(b, dx - 1 - X0, hw, [(X0 + dx - 1) / 2, 0, Z1], 0, wall, { stones: 60, course: 0.42, seed: 2 });
    skin(b, X1 - dx - 1, hw, [(X1 + dx + 1) / 2, 0, Z1], 0, wall, { stones: 90, course: 0.42, seed: 3 });
    wallX(b, [...doorWall(dx - 0.95, dx + 0.95, 2.6, [arch(dx, 0, 1.15, 1.9, 0.57, 3)])], Z1 + 0.05, 0.12, tint(P.melekeLimestone, 0.02));
    b.box(X1 - X0, 0.18, t + 0.15, tint(pl, 0.03), { at: [0, hw, Z1 - t / 2], ...Q });
    b.box(t, hw, Z1 - Z0, wall, { at: [X1 - t / 2, 0, (Z0 + Z1) / 2], ...Q });
    skin(b, Z1 - Z0, hw, [X1, 0, (Z0 + Z1) / 2], Math.PI / 2, wall, { stones: 90, course: 0.42, seed: 5 });
    b.box(X1 - X0, hw, t, wall, { at: [0, 0, Z0 + t / 2], ...Q });
    b.box(t, hw, Z1 - Z0, wall, { at: [X0 + t / 2, 0, (Z0 + Z1) / 2], ...Q });
    // the door itself
    pane(b, 1.15, 1.9, WOOD, [dx, 0, Z1 - 0.3], 0, true);
    for (const y of [0.35, 0.95, 1.5]) b.box(1.1, 0.1, 0.05, P.iron, { at: [dx, y, Z1 - 0.27], ...Q });
    b.box(0.22, 0.32, 0.22, P.windowLit, { at: [dx + 1.25, 2.2, Z1 + 0.2], ...Q });
    b.light([dx, 1.4, Z1 + 1.2], 3.2, 0xffbe78);
    // ---- the west range, two storeys from the start; the back range, one storey and later two
    const L1 = 6 * CELL, n2 = 5, more = b.since(1750);
    b.group({ at: [X0 + DEEP / 2 + 0.1, 0, Z0 + 0.6 + L1 / 2], rotY: Math.PI / 2 }, () => {
      cells(b, 6, 0, false, false, pl);
      cells(b, 6, H, cut, true, pl);
      walk(b, 6, 0, tint(pl, 0.03), true);
    });
    const bx = X0 + DEEP + 2.4 + (n2 * CELL) / 2;
    b.group({ at: [bx, 0, Z0 + DEEP / 2 + 0.1] }, () => {
      cells(b, n2, 0, cut && !more, !more, tint(pl, -0.03));
      if (more) cells(b, n2, H, cut, true, tint(pl, 0.02));
      walk(b, n2, 0, tint(pl, 0.03), more);
    });
    // stair to the terrace, along the front of the west range's south end
    b.stairs(1.4, H, 5.2, 14, tint(wall, 0.05), { at: [X0 + DEEP + 3.4, 0, 9.2], ...Q });
    b.box(1.9, 0.3, 1.5, tint(PLASTER, -0.08), { at: [X0 + DEEP + 3.2, H - 0.3, 6], ...Q });
    // ---- the chapel: a plain box with a low dome
    const cx = 14, cz = -10.6, cw = 8.4, cd = 12.6, ch = 6.2;
    if (cut) {
      b.box(0.7, ch, cd, pl, { at: [cx - cw / 2 + 0.35, 0, cz], ...Q }).box(cw, ch, 0.7, pl, { at: [cx, 0, cz - cd / 2 + 0.35], ...Q }).box(0.7, 1.4, cd, pl, { at: [cx + cw / 2 - 0.35, 0, cz], ...Q });
      wallX(b, doorWall(cx - cw / 2, cx + cw / 2, 3.4, [arch(cx, 0, 1.3, 2.4, 0.75, 4)]), cz + cd / 2 - 0.35, 0.7, pl);
      b.box(cw - 1.2, 0.14, cd - 1.2, tint(P.mizziLimestone, 0.03), { at: [cx, 0, cz], ...Q });
      altar(b, cx, cz - cd / 2 + 1.4, 2, 0.14);
      b.panel(1.5, 2, P.oakDark, { at: [cx, 1.9, cz - cd / 2 + 0.7], facing: '+z' }).panel(1.2, 1.7, P.frescoRed, { at: [cx, 2.05, cz - cd / 2 + 0.74], facing: '+z' });
      for (let i = 0; i < 4; i++) b.box(4.4, 0.45, 0.4, WOOD, { at: [cx, 0.14, cz - 1 + i * 1.5], ...Q });
      wallZ(b, [[cz - 2.7, 4.2], ...arch(cz, 4.2, 5, 1.7, 1.7, 4), [cz + 2.7, 4.2], [cz + 2.7, 6.1], [cz - 2.7, 6.1]], cx - cw / 2 + 0.95, 0.5, tint(PLASTER, 0.02));
      lamp(b, [cx, 3, cz - 3.6], 2.2);
    } else {
      b.box(cw, ch, cd, pl, { at: [cx, 0, cz], ...Q });
      b.box(cw + 0.1, 0.35, cd + 0.1, PLASTER, { at: [cx, ch - 0.1, cz], ...Q });
      b.lathe([[2.9, 0], [2.9, 0.5], [2.65, 1.25], [1.9, 2.05], [0.9, 2.5], [0, 2.62]], tint(PLASTER, 0.02), { at: [cx, ch + 0.2, cz], segs: 14, ...Q });
      pane(b, 1.3, 2.4, WOOD, [cx, 0, cz + cd / 2 + 0.03]);
    }
    if (!cut) b.box(0.45, 1.1, 0.08, P.windowDark, { at: [cx, 3.6, cz + cd / 2 + 0.01], ...Q });
    // ---- kitchen with its chimney, and a stable by the door
    const kx = 16.2, kz = 4;
    b.box(5, 3.3, 6, pl, { at: [kx, 0, kz], ...Q });
    b.mudRoof(5, 6, PLASTER, { at: [kx, 3.3, kz], parapet: 0.3 });
    b.box(0.9, 2.1, 0.9, pl, { at: [kx + 1.5, 3.4, kz - 1.8], ...Q }).box(1.1, 0.2, 1.1, tint(pl, 0.04), { at: [kx + 1.5, 5.5, kz - 1.8], ...Q });
    b.panel(1, 2, WOOD, { at: [kx - 2.5, 0, kz + 1], facing: '-x' }).panel(0.6, 0.6, P.windowLit, { at: [kx - 2.5, 1.4, kz - 1.2], facing: '-x' });
    tabun(b, [12.4, 0.06, 7.4], 0.4);
    waterJars(b, [12.9, 0.06, 1.6], Math.PI / 2, { n: 3 });
    const sx = 13, sz = Z1 - t - 2.1;
    b.box(11, 3, 4.2, tint(pl, -0.03), { at: [sx, 0, sz], ...Q });
    b.mudRoof(11, 4.2, PLASTER, { at: [sx, 3, sz], parapet: 0.25 });
    for (const x of [-3, 0.4, 3.8]) pane(b, 1.8, 2.3, DARK, [sx + x, 0, sz - 2.13], Math.PI);
    donkey(b, [6, 0.06, 11.4], -0.8, { saddle: 0x7a3b2a });
    // ---- the garden: beds, lemon trees, the cistern with its pulley
    b.box(1.6, 0.06, 13, tint(P.mizziLimestone, -0.04), { at: [dx, 0.04, 9.6], ...Q });
    for (const [x, z] of [[2.6, -4.6], [6.4, -4.6], [2.6, -0.8], [6.4, -0.8], [6.4, 3], [2.6, 7.4]] as const) {
      b.box(2, 0.12, 2, P.hamraSoil, { at: [x, 0.03, z], ...Q });
      citrusTree(b, 2.7 + ((x * z) % 3) * 0.12, [x, 0.12, z], { seed: Math.round(x * 3 + z + 20), fruit: true });
    }
    cisternHead(b, [-1.2, 0.06, 3], 0, { r: 0.7, h: 0.8 });
    for (const x of [-0.85, 0.85]) b.box(0.22, 2.5, 0.22, WOOD, { at: [-1.2 + x, 0.06, 3], ...Q });
    b.box(2.1, 0.2, 0.22, WOOD, { at: [-1.2, 2.5, 3], ...Q });
    b.cyl(0.2, 0.12, P.iron, { at: [-1.2, 2.25, 2.94], rot: [Math.PI / 2, 0, 0], segs: 8, ...Q });
    b.box(0.03, 1.5, 0.03, 0xb59a6a, { at: [-1.02, 0.8, 3], ...Q });
    vineRow(b, 7.5, [-6.2, 0.06, -5.6], 0, { trellis: true, h: 2.4, seed: 3 });
    // ---- changes
    if (b.since(1547)) {
      for (const x of [-15, -9, 4]) {
        b.box(1.4, 2.6, 0.7, tint(wall, 0.05), { at: [x, 0, Z1 + 0.35], ...Q });
        b.shed(1.4, 0.7, 1, tint(wall, 0.08), { at: [x, 2.6, Z1 + 0.35], high: '-z', ...Q });
      }
      b.box(5.2, 1.7, 0.06, PLASTER, { at: [12, 2.4, Z1 + 0.05], ...Q });
    }
    if (more) {
      b.stairs(1.4, H, 5.2, 14, tint(wall, 0.05), { at: [bx + (n2 * CELL) / 2 - 0.8, 0, Z0 + DEEP + 5.2], ...Q });
    }
    // ---- colliders, one for each solid block
    for (const [w, d, x, z] of [
      [DEEP + 0.4, L1, X0 + DEEP / 2 + 0.1, Z0 + 0.6 + L1 / 2], [n2 * CELL, DEEP, bx, Z0 + DEEP / 2 + 0.1], [cw, cd, cx, cz], [5, 6, kx, kz], [11, 4.2, sx, sz],
      [dx - 0.6 - X0, t, (X0 + dx - 0.6) / 2, Z1 - t / 2], [X1 - dx - 0.6, t, (X1 + dx + 0.6) / 2, Z1 - t / 2], [t, Z1 - Z0, X1 - t / 2, 0], [t, Z1 - Z0, X0 + t / 2, 0], [X1 - X0, t, 0, Z0 + t / 2],
    ]) b.collider(w, d, { at: [x, 0, z] });
  },
};
const DARK = 0x3a332b;
