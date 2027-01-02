import { P, handPump, mix, neem, roofTank, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, bicycles, bx, flag, flats, floors, openShed, solid, tubeLight, wall, type Rect } from './shared';

/*
 * An inter college on the main road (stands alone, 66 x 46). Two long classroom slabs stand at a right
 * angle round the assembly yard: A across the back, B down the left. The road is along the front (+Z).
 * The third block of 1985 goes on the right, where the bicycles stood in the open.
 */
const F = 3.6; // storey height
const PL = 0.45;
const TOP = PL + F * 2;
const TIN = 0x6e7f86;

export const interCollege: BuildingDef = {
  id: 'inter-college',
  name: 'Inter college',
  style: 'Public works concrete',
  date: '1962',
  summary:
    'A school for the last classes before university: the “intermediate” examination at about eighteen, set for the whole state by a board founded in 1921. After independence the number of pupils grew faster than the number of rooms, so a school such as this might run two shifts a day. ' +
    'In the school year 1963 to 1964 the higher secondary schools of Mathura district had some 21,200 boys and 4,000 girls, most of them in colleges run by private committees with a grant from the state. Girls often had a smaller building of their own behind a high wall. ' +
    'The building is the cheapest that would do: a concrete frame filled with brick, one room deep, with an open corridor in place of a passage.',
  materials: ['reinforced concrete frame', 'brick infill', 'yellow distemper', 'pierced brick', 'steel windows'],
  modelledOn: 'A type found in every town of Uttar Pradesh, not one building. The numbers come from the district gazetteer; the Kishori Raman college in Mathura had 2,203 pupils in 1964 to 1965.',
  influences: ['indian-modernism'],
  lookFor: [
    { label: 'Open corridor', note: 'It serves as passage, sunshade and waiting room at once. Rooms open to the air on both sides, so they need no fan as long as there is a wind.', at: [2, 5.6, -10.4] },
    { label: 'Pierced brick stair', note: 'Bricks laid with gaps let light and air into the stair and cost less than a window. It is the old stone screen (jali) in the cheapest material there is.', at: [-20.6, 5.6, -10.0] },
    { label: 'Stage and flagpole', note: 'The whole school stands in rows here for assembly each morning. On 15 August and 26 January the flag is raised and sweets are handed out.', at: [6.5, 1.0, -3.2] },
    { label: 'Yellow distemper', note: 'A limewash coloured with ochre, bought by the drum and brushed on again when a grant arrives. The rains streak it green and black below every ledge.', at: [-23.1, 3.9, 8.4] },
    { label: 'Broken panes', note: 'Steel windows with small panes were meant to be easy to mend. The money for glass seldom came.', at: [8, 6.4, -20.9] },
  ],
  revisions: [
    { year: 1985, note: 'By 1985 a third block was added on the right in concrete that was never plastered or painted, with steel rods left standing on the roof for a floor that might follow. A deep-bore hand pump replaced the old one, and black plastic tanks came soon after.' },
    { year: 2010, note: 'In 2010 a room on the ground floor became the computer room, with a locked steel grille across its door and window. The machines are worth more than anything else in the building.' },
  ],
  build(b) {
    const y1 = mix(P.pwdYellow, P.cream, b.range(0.3, 0.45));
    const y2 = tint(y1, -0.03), dado = mix(P.terracotta, P.bark, 0.3), brick = mix(P.rajBrick, P.brickBuff, 0.2);

    floors(b, [[-32.6, 32.6, -10.5, 22.6]], 0.03, P.riverSand);
    floors(b, [[8.5, 30, 3.4, 20.6]], 0.05, P.grassDry);

    // ---- the two slabs
    b.group({ at: [1.5, 0, -15.6] }, () => slab(b, 40, y1, dado, 11));
    b.collider(40, 9.9, { at: [1.5, 0, -15.6] });
    b.group({ at: [-28, 0, 5.2], rotY: Math.PI / 2 }, () => slab(b, 26, y2, dado, 7));
    b.collider(9.9, 26, { at: [-28, 0, 5.2] });
    stair(b, -21.7, -15.6, brick, y1);

    // ---- the yard: a stage, the flagpole, the peepal on its platform
    bx(b, 1.5, 11.5, 0, 0.9, -7.6, -3.2, P.cementPatch);
    b.collider(10, 4.4, { at: [6.5, 0, -5.4] });
    b.stairs(1.6, 0.9, 1.2, 5, P.cementPatch, { at: [0.8, 0, -5.4], rotY: -Math.PI / 2 });
    b.box(1.5, 0.35, 1.5, P.cementPatch, { at: [6.5, 0, -0.6] });
    b.cyl(0.6, 0.3, P.whitewash, { at: [6.5, 0.35, -0.6], segs: 8 });
    flag(b, [6.5, 0.6, -0.6], 9.4, [P.saffron, P.white, P.leafDark], { w: 2.1 });
    b.cyl(2.5, 0.55, brick, { at: [-12.5, 0, 5.4], segs: 12 });
    b.cyl(2.62, 0.12, P.cementPatch, { at: [-12.5, 0.55, 5.4], segs: 12 });
    neem(b, 12.5, [-12.5, 0.5, 5.4], { detail: 0, seed: 11, color: mix(P.leaf, P.leafDark, 0.15) });
    b.collider(4.6, 4.6, { at: [-12.5, 0, 5.4] });

    // ---- the field: goalposts and a volleyball net
    b.sym((s) => {
      b.box(0.09, 2.2, 0.09, P.white, { at: [27.6 , 0, 12 + s * 1.6] });
      b.box(0.08, 2.5, 0.08, P.bark, { at: [15.5, 0, 12 + s * 4.6] });
    });
    b.box(0.09, 0.09, 3.3, P.white, { at: [27.6, 2.2, 12] });
    b.box(0.02, 0.75, 9.1, tint(P.white, -0.12), { at: [15.5, 1.65, 12] });

    // ---- the front wall, the gate and the watchman's box
    const gx = -4;
    wall(b, -32.8, 22.7, gx - 3, 22.7, 1.9, 0.25, y2, P.cementPatch);
    wall(b, gx + 3, 22.7, 32.8, 22.7, 1.9, 0.25, y2, P.cementPatch);
    b.sym((s) => wall(b, s * 32.8, -22.7, s * 32.8, 22.5, 1.9, 0.25, brick));
    wall(b, -32.6, -22.7, 32.6, -22.7, 1.9, 0.25, brick);
    b.sym((s) => {
      solid(b, gx + s * 3 - 0.4, gx + s * 3 + 0.4, 0, 3.7, 22.3, 23.1, y1);
      // the leaves of the gate, open: a frame of flat bars
      b.box(0.06, 1.7, 2.4, TIN, { at: [gx + s * 2.5, 0.2, 21] });
    });
    bx(b, gx - 3.7, gx + 3.7, 3.7, 4.8, 22.5, 22.9, P.whitewash);
    bx(b, gx - 3.8, gx + 3.8, 4.8, 4.95, 22.4, 23.0, dado);
    solid(b, gx + 4.0, gx + 6.2, 0, 2.5, 20.2, 22.3, y1);
    b.box(2.8, 0.12, 2.8, P.concrete, { at: [gx + 5.1, 2.5, 21.2] });
    flats(b, [[0, 0.05, 0.9, 2.0]], P.doorGreen, [gx + 4.0, 0, 21.2], '-x', 0.03);
    neem(b, 9, [28.6, 0, 18.8], { detail: 0, seed: 3 });

    tubeLight(b, [gx + 3, 3.2, 23.2], true, 4.5);
    tubeLight(b, [-21.6, 3.3, -9.5], true, 4.5);

    // ---- later years
    if (b.since(1985)) {
      rawBlock(b);
      openShed(b, 11, 2.4, 2.1, [15.4, 0, 20.9], 0, P.giSheet, P.steel);
      bicycles(b, 16, [15.4, 0, 20.9], 0, 0.62);
      handPump(b, [-17.6, 0, 14.6], 0.6);
      for (const x of [-6, 9]) roofTank(b, [x, TOP + 0.3, -17.6], { stand: 0.5 });
    } else {
      openShed(b, 14, 2.4, 2.2, [27.8, 0, -4.6], Math.PI / 2, P.giSheet, P.bark);
      bicycles(b, 20, [27.8, 0, -4.6], Math.PI / 2, 0.62);
      shallowPump(b, [-17.6, 0, 14.6]);
    }
    if (b.since(2010)) {
      // the grille over one door and window, a split air conditioner, a dish on the roof
      const at: [number, number, number] = [12.4, 0, -13.1];
      flats(b, [[0, PL, 3.4, 2.9]], tint(P.distemperBlue, 0.02), at, '+z', 0.07);
      flats(b, [...Array.from({ length: 12 }, (_, i): Rect => [-1.6 + i * 0.29, PL + 0.05, 0.05, 2.75]), ...[0.05, 1.0, 1.9, 2.75].map((v): Rect => [0, PL + v, 3.3, 0.06])], P.steel, at, '+z', 0.14);
      flats(b, [[0, PL + 1.15, 0.26, 0.32]], P.bronze, at, '+z', 0.17);
      b.box(0.95, 0.65, 0.35, P.white, { at: [12.4, 2.7, -20.75], ...Q });
      b.cyl(0.55, 0.12, P.white, { at: [14.2, TOP + 0.9, -18.4], rTop: 0.15, segs: 10, rot: [0.9, 0, 0], ...Q });
      b.cyl(0.05, 0.9, P.steel, { at: [14.2, TOP + 0.2, -18.4], segs: 5, ...Q });
      flats(b, [[-3, 3.95, 2.8, 0.6], [3, 3.95, 2.8, 0.6]], P.distemperBlue, [gx, 0, 22.9], '+z', 0.02);
    }
  },
};

/**
 * A classroom slab `len` long, centred on the origin, 9.9 m deep: rooms at the back (z -4.95 to 2.5), the
 * open corridor along +z on both floors, `n` bays of concrete posts. Called inside a group, so the colliders
 * are left to the caller (colliders do not follow a group).
 */
function slab(b: Builder, len: number, wash: number, dado: number, n: number) {
  const zb = -4.95, zr = 2.5, zf = 4.95, bay = len / n, h = len / 2;
  bx(b, -h, h, 0, PL, zb - 0.05, zf + 0.05, P.cementPatch);
  bx(b, -h, h, PL, TOP, zb, zr, wash);
  bx(b, -h - 0.01, h + 0.01, PL, PL + 1.0, zb - 0.02, zr + 0.02, dado);
  // floor, roof and posts, in one frame
  bx(b, -h, h, PL + F - 0.18, PL + F, zr, zf, P.concrete);
  bx(b, -h - 0.5, h + 0.5, TOP, TOP + 0.18, zb - 0.6, zf + 0.6, P.concrete);
  bx(b, -h, h, PL + F - 0.55, PL + F - 0.18, zf - 0.3, zf, wash);
  bx(b, -h, h, TOP - 0.35, TOP, zf - 0.3, zf, wash);
  for (let i = 0; i <= n; i++) b.box(0.3, TOP - PL, 0.3, wash, { at: [-h + 0.15 + (i * (len - 0.3)) / n, PL, zf - 0.15] });
  bx(b, -h, h, PL + F, PL + F + 0.95, zf - 0.2, zf - 0.08, tint(wash, 0.05));
  // holes in the balustrade
  flats(b, Array.from({ length: n * 3 }, (_, i): Rect => [(i - (n * 3 - 1) / 2) * (bay / 3), PL + F + 0.35, 0.5, 0.28]), tint(wash, -0.3), [0, 0, zf - 0.08], '+z', 0.01);
  // each room takes two bays: a door and two windows to the corridor, two big windows at the back
  const doors: Rect[] = [], win: Rect[] = [], board: Rect[] = [], back: Rect[] = [], bars: Rect[] = [], gone: Rect[] = [], shade: Rect[] = [];
  for (const y of [PL, PL + F]) {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * bay;
      if (i % 2 === 0) doors.push([x, y, 1.15, 2.3]);
      else {
        win.push([x, y + 1.0, 1.9, 1.35]);
        board.push([x, y + 1.0 + 0.64, 1.9, 0.07], [x, y + 1.0, 0.07, 1.35]);
      }
      back.push([x, y + 1.0, 2.3, 1.6]);
      bars.push([x, y + 1.0, 0.07, 1.6], [x - 0.6, y + 1.0, 0.05, 1.6], [x + 0.6, y + 1.0, 0.05, 1.6], [x, y + 1.78, 2.3, 0.05]);
      // panes gone, or mended with board
      if (b.chance(0.45)) gone.push([x + b.pick([-0.87, -0.3, 0.3, 0.87]), y + b.pick([1.03, 1.83]), 0.5, 0.72]);
      if (y > 1) shade.push([x, y - 0.75, 1.9, 0.5]);
    }
    b.box(len, 0.1, 0.65, P.concrete, { at: [0, y + 2.75, zb - 0.3] });
  }
  flats(b, doors, P.doorGreen, [0, 0, zr], '+z', 0.04);
  flats(b, win, P.windowDark, [0, 0, zr], '+z', 0.04);
  flats(b, board, TIN, [0, 0, zr], '+z', 0.06);
  flats(b, back, P.windowDark, [0, 0, zb], '-z', 0.04);
  flats(b, bars, TIN, [0, 0, zb], '-z', 0.06);
  flats(b, gone, tint(P.pine, 0.02), [0, 0, zb], '-z', 0.07);
  // the streaks that the rains leave under the ledges
  flats(b, shade, tint(wash, -0.1), [0, 0, zb], '-z', 0.02);
  // the end walls: a blackened drip and a small window
  for (const f of ['+x', '-x'] as const) {
    const at: [number, number, number] = [f === '+x' ? h : -h, 0, (zb + zr) / 2];
    flats(b, [[0, PL + 1.4, 1.2, 1.2], [0, PL + F + 1.4, 1.2, 1.2]], P.windowDark, at, f, 0.03);
    flats(b, [[-2.4, TOP - 2.3, 0.7, 2.3], [1.9, TOP - 1.3, 0.5, 1.3]], tint(wash, -0.1), at, f, 0.02);
  }
}

/** The stair between the slabs, in a tower with a front of pierced brick. */
function stair(b: Builder, x: number, z: number, brick: number, wash: number) {
  const w = 5.2, d = 10.6, top = TOP + 2.5, zf = z + d / 2;
  solid(b, x - w / 2, x + w / 2, 0, top, z - d / 2, zf - 0.35, wash);
  b.box(w + 0.7, 0.18, d + 0.7, P.concrete, { at: [x, top, z] });
  for (const s of [-1, 1]) bx(b, x + s * (w / 2) - 0.25, x + s * (w / 2) + 0.25, 0, top, zf - 0.4, zf + 0.05, wash);
  bx(b, x - w / 2 + 0.25, x + w / 2 - 0.25, PL + 2.5, top, zf - 0.35, zf - 0.2, tint(brick, -0.25));
  b.jali(w - 0.5, top - PL - 2.6, brick, { at: [x, PL + 2.6, zf - 0.12], facing: '+z', pattern: 'brick', cell: 0.62, bar: 0.17, backing: null, border: 0.14 });
  flats(b, [[0, 0.02, 2.4, 2.75]], tint(wash, -0.42), [x, 0, zf - 0.35], '+z', 0.03);
  flats(b, [[0, PL + 1.6, 1.2, 1.2], [0, PL + F + 1.6, 1.2, 1.2]], P.windowDark, [x, 0, z - d / 2], '-z', 0.03);
}

/** The third block: a bare concrete frame with unplastered brick, and rods for a floor that never came. */
function rawBlock(b: Builder) {
  const x0 = 23.6, x1 = 32, z0 = -19.5, z1 = 1.5, n = 6, bay = (z1 - z0) / n, zc = (z0 + z1) / 2;
  const c = P.concrete, brick = mix(P.brickBuff, P.rajBrick, 0.45);
  b.box(x1 - x0 - 2.4, F * 2, z1 - z0 - 0.3, brick, { at: [(x0 + 2.4 + x1) / 2, 0.2, zc], ...Q });
  b.collider(x1 - x0 - 2.2, z1 - z0, { at: [(x0 + 2.2 + x1) / 2, 0, zc] });
  for (const y of [0, F, F * 2]) b.box(x1 - x0 + (y ? 0.5 : 0), 0.22, z1 - z0 + (y ? 0.5 : 0), c, { at: [(x0 + x1) / 2, y, zc], ...Q });
  for (let i = 0; i <= n; i++) {
    const z = z0 + 0.18 + (i * (z1 - z0 - 0.36)) / n;
    b.box(0.32, F * 2, 0.36, c, { at: [x0 + 0.16, 0.2, z], ...Q });
    b.box(0.2, F * 2, 0.36, c, { at: [x1, 0.2, z], ...Q });
    for (const x of [x0 + 0.16, x1 - 0.2]) b.box(0.3, 0.55, 0.3, c, { at: [x, F * 2 + 0.2, z], ...Q });
    flats(b, [-0.09, 0.09].map((u): Rect => [u, 0, 0.035, 1.5]), P.rust, [x0 + 0.16, F * 2 + 0.4, z], '-x', 0);
    flats(b, [-0.09, 0.09].map((u): Rect => [u, 0, 0.035, 1.5]), P.rust, [x1 - 0.2, F * 2 + 0.4, z], '+x', 0);
  }
  for (let k = 0; k < 2; k++) {
    const y = 0.22 + k * F;
    const us = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * bay);
    flats(b, us.filter((_, i) => i % 2 === 0).map((u): Rect => [u, y, 1.15, 2.2]), P.doorBlue, [x0 + 2.4, 0, zc], '-x', 0.04);
    flats(b, us.filter((_, i) => i % 2).map((u): Rect => [u, y + 1, 1.7, 1.2]), P.windowDark, [x0 + 2.4, 0, zc], '-x', 0.04);
    flats(b, us.map((u): Rect => [u, y + 1, 1.7, 1.4]), P.windowDark, [x1 - 0.0, 0, zc], '+x', 0.03);
  }
  b.box(0.1, 0.9, z1 - z0 - 0.4, c, { at: [x0 + 0.2, F + 0.22, zc], ...Q });
  b.box(1.4, 0.05, 1.2, P.cementPatch, { at: [x0 - 0.8, 0.02, zc], ...Q });
}

/** The small cast-iron pump of the years before the deep-bore pump: a barrel, a spout and a curved handle. */
function shallowPump(b: Builder, at: [number, number, number]) {
  b.group({ at, rotY: 0.6 }, () => {
    b.cyl(0.85, 0.1, P.cementPatch, { segs: 10, ...Q });
    b.cyl(0.05, 0.55, P.castIron, { at: [0, 0.1, 0], segs: 6, ...Q });
    b.cyl(0.11, 0.42, P.castIron, { at: [0, 0.6, 0], segs: 8, ...Q });
    b.beam([0, 0.85, 0.1], [0, 0.78, 0.34], 0.07, 0.07, P.castIron, Q);
    b.beam([0, 1.12, 0], [0, 0.72, -0.62], 0.05, 0.05, P.castIron, Q);
  });
}
