import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HZ, boxes, patch, quad, soup, strokes, wallBoxes, wallRects, washing, windows, type BoxSpec, type Rect, type WallBox } from './shared';

/*
 * A lane of shikumen houses: a row of two-storey brick houses built for rent, each behind a high
 * court wall with a stone-framed door under a moulded pediment, the main house with a dormer in its
 * roof, and behind it the kitchen with the pavilion room (tingzijian) and its drying terrace on top.
 * At the east end the lane's mouth: an arch with the lane's name, a room bridging it above.
 */

const XL = -12.72; // west end of the row
const XR = 7.7; // east end of the row, on the lane
const LX0 = 7.7; // the lane running back from the arch
const LX1 = 11.5;
const ZW = 7.2; // court walls on the front lane
const ZH = 5.0; // front of the main houses
const ZK = -1.6; // back of the main houses, front of the kitchens
const ZT = -4.8; // back walls on the rear alley
const WALL = 4.0; // court wall
const G = 3.5; // ground storey
const EH = 6.6; // eave of the main houses
const RISE = 2.0;
const KT = 5.6; // top of the pavilion room (the drying terrace)

/** Horizontal bands of red brick across a grey brick wall from y0 to y1, as flat strips. */
function bands(b: Builder, len: number, y0: number, y1: number, red: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', u = 0): void {
  const list: Rect[] = [];
  for (let y = y0 + 0.35; y < y1 - 0.15; y += 0.62) list.push([u, y, len, 0.13]);
  wallRects(b, list, red, at, facing, 0.015);
}

export const shikumenLane: BuildingDef = {
  id: 'shikumen-lane',
  name: 'Shikumen lane houses',
  style: 'Republican, Shanghai lane (lilong)',
  date: 'c. 1922',
  summary:
    'From about the 1870s Shanghai developers built rows of brick houses for rent in lanes (lilong) off the main streets, fitting the plan of the Jiangnan house into the terrace of the treaty port. ' +
    'Each house has a small court (tianjing) behind a high wall, entered through a stone-framed door (shikumen, “stone-framed gate”) under a moulded pediment; then the hall with bedrooms above; and behind, the kitchen with a little pavilion room (tingzijian) over it and a drying terrace on top. ' +
    'Landlords let them house by house, and tenants sublet the rooms, the pavilion room above all, to clerks, students and writers. In the 1920s and 1930s Suzhou and the other Jiangnan towns built a smaller number of lanes of the same kind, in grey brick banded with red.',
  materials: ['grey and red brick', 'granite door frames', 'black-lacquered doors', 'small grey tiles', 'timber casements with glass', 'lime plaster mouldings'],
  lookFor: [
    { label: 'Stone-framed door (shikumen)', note: 'A frame of dressed stone round a pair of black-lacquered leaves with ring knockers: the door that gives the house its name.', at: [-10.8, 1.4, ZW + 0.2] },
    { label: 'Moulded pediment', note: 'Over each door a pediment in plaster or brick, borrowed from Western building, often with a four-character motto cut in a panel beneath.', at: [-6.7, 3.6, ZW + 0.25] },
    { label: 'Court behind a high wall (tianjing)', note: 'The small open court behind the door kept the old Jiangnan idea of the skywell: light and air within the family’s own walls.', at: [-2.6, WALL + 0.6, (ZW + ZH) / 2] },
    { label: 'Pavilion room and drying terrace', note: 'The low room over the kitchen (tingzijian), the cheapest in the house to rent, with the flat terrace above it where washing was hung out on bamboo poles.', at: [-6.7, KT - 1.2, ZT - 0.2] },
    { label: 'Lane arch with its name', note: 'The lane is entered under an arch with the lane’s name and the year carved on a plaque, here drawn as abstract strokes; a room bridges the lane above it.', at: [(LX0 + LX1) / 2, 4.0, ZW + 0.3] },
  ],
  modelledOn:
    'The Shanghai shikumen lanes of the 1910s and 1920s, reduced to one row and its lane mouth; a typical row, not a particular one',
  influences: ['treaty-ports'],
  build(b) {
    const n = b.variant === 0 ? 5 : b.pick([4, 5, 5, 6]);
    const u = (XR - XL) / n;
    const xs = Array.from({ length: n + 1 }, (_, i) => XL + i * u);
    const mids = xs.slice(0, n).map((x) => x + u / 2);
    const W = XR - XL;
    const cx = (XL + XR) / 2;
    const grey = b.pick([P.greyBrick, tint(P.greyBrick, 0.04), mix(P.greyBrick, P.shanghaiPlaster, 0.3)]);
    const red = b.pick([P.brickShikumenRed, tint(P.brickShikumenRed, -0.04), P.brickRed]);
    const stone = P.jinshanGranite;
    const mould = mix(P.shanghaiPlaster, P.whitewash, 0.3);
    const frame = b.pick([P.lacquerBrown, mix(P.lacquerBrown, P.doorGreen, 0.3), P.oak]);
    const pedForm = b.variant === 0 ? 'scroll' : b.pick(['triangle', 'arch', 'scroll'] as const);

    // ---- the ground: the front lane, the lane running back from the arch, the rear alley
    patch(b, 25.8, 9 - ZW - 0.05, tint(P.cobble, 0.06), [0, (ZW + 9) / 2], 0.04);
    patch(b, LX1 - LX0, ZW - ZT, tint(P.cobble, 0.03), [(LX0 + LX1) / 2, (ZW + ZT) / 2], 0.04);
    patch(b, 25.8, ZT + HZ - 0.05, tint(P.cobble, -0.02), [0, (ZT - HZ) / 2], 0.04);
    patch(b, 25.6, 0.3, tint(P.concreteDark, -0.1), [0, ZT - 1.6], 0.06); // the alley gutter

    // ---- the main houses: one long brick block, the court walls in front, the kitchens behind
    const HD = ZH - ZK;
    b.box(W, EH, HD, grey, { at: [cx, 0, (ZH + ZK) / 2] });
    b.gable(W, HD, RISE, P.greyTile, { at: [cx, EH, (ZH + ZK) / 2], overhang: 0.26, wall: grey, thick: 0.14 });
    b.box(W, 0.12, 0.42, mould, { at: [cx, EH - 0.12, ZH + 0.18] }); // the eave cornice
    // the party walls stand up through the roof
    for (const x of xs.slice(1, -1)) {
      b.extrude([[-HD / 2 - 0.25, EH - 0.05], [0, EH + RISE + 0.28], [HD / 2 + 0.25, EH - 0.05]], 0.26, tint(grey, -0.03), { at: [x, 0, (ZH + ZK) / 2], rotY: Math.PI / 2 });
    }
    // a dormer (a "tiger window") in the front slope of each house
    for (const c of mids) {
      const dz = ZH - 1.6;
      const dy = EH + (RISE * 1.6) / (HD / 2) - 0.6;
      b.box(1.4, 1.2, 1.2, grey, { at: [c, dy, dz] });
      b.gable(1.4, 1.2, 0.45, P.greyTile, { at: [c, dy + 1.2, dz], ridge: 'z', overhang: 0.12, wall: grey, thick: 0.1 });
    }
    windows(b, [0, 0, ZH - 1.0], '+z', mids.map((c): Rect => [c, EH + (RISE * 1.6) / (HD / 2) - 0.45, 0.9, 0.85]), { frame, bars: [2, 2], border: 0.07, push: 0.02 });

    // the court walls and the walls between the courts
    b.box(W, WALL, 0.3, grey, { at: [cx, 0, ZW - 0.15] });
    b.box(W + 0.04, 0.16, 0.4, mould, { at: [cx, WALL, ZW - 0.15] });
    boxes(b, xs.map((x): BoxSpec => [Math.min(XR - 0.12, Math.max(XL + 0.12, x)), 0, (ZW + ZH) / 2 - 0.15, 0.24, WALL, ZW - ZH - 0.3]), grey);
    patch(b, W, ZW - ZH - 0.3, tint(P.qingLimestone, 0.08), [cx, (ZW + ZH) / 2 - 0.15], 0.06);
    bands(b, W, 0, WALL, red, [cx, 0, ZW], '+z');
    bands(b, W, G + 0.4, EH, red, [cx, 0, ZH], '+z');

    // ---- the shikumen doors: stone frames, black leaves, pediments, a motto panel
    const doorW = 1.3;
    const doorH = 2.55;
    const fr: WallBox[] = [];
    const leaves: Rect[] = [];
    const seams: Rect[] = [];
    for (const c of mids) {
      fr.push([c - doorW / 2 - 0.14, 0, 0.28, doorH + 0.28, 0.1]);
      fr.push([c + doorW / 2 + 0.14, 0, 0.28, doorH + 0.28, 0.1]);
      fr.push([c, doorH, doorW + 0.56, 0.3, 0.12]);
      fr.push([c, 0, doorW + 0.7, 0.14, 0.3]);
      leaves.push([c, 0.14, doorW, doorH - 0.14]);
      seams.push([c, 0.16, 0.03, doorH - 0.2]);
    }
    wallBoxes(b, fr, stone, [0, 0, ZW], '+z');
    wallRects(b, leaves, P.lacquerBlack, [0, 0, ZW], '+z', 0.03);
    wallRects(b, seams, tint(P.lacquerBlack, 0.12), [0, 0, ZW], '+z', 0.045);
    boxes(b, mids.flatMap((c): BoxSpec[] => [[c - 0.18, 1.25, ZW + 0.06, 0.1, 0.1, 0.06], [c + 0.18, 1.25, ZW + 0.06, 0.1, 0.1, 0.06]]), P.gold);
    for (const c of mids) {
      const y = doorH + 0.3;
      wallRects(b, [[c, y, 1.5, 0.5]], mould, [0, 0, ZW], '+z', 0.08);
      strokes(b, 1.3, 0.38, tint(P.greyBrickDark, -0.1), { at: [c, y + 0.06, ZW], facing: '+z', n: 4, push: 0.1 });
      const py = y + 0.5;
      const pw = doorW + 1.0;
      const pts: [number, number][] =
        pedForm === 'triangle'
          ? [[-pw / 2, 0], [pw / 2, 0], [pw / 2, 0.14], [0, 0.75], [-pw / 2, 0.14]]
          : pedForm === 'arch'
            ? [[-pw / 2, 0], [pw / 2, 0], [pw / 2, 0.2], [pw * 0.36, 0.5], [pw * 0.16, 0.66], [0, 0.7], [-pw * 0.16, 0.66], [-pw * 0.36, 0.5], [-pw / 2, 0.2]]
            : [[-pw / 2, 0], [pw / 2, 0], [pw / 2, 0.3], [pw * 0.34, 0.3], [pw * 0.28, 0.62], [pw * 0.1, 0.82], [0, 0.98], [-pw * 0.1, 0.82], [-pw * 0.28, 0.62], [-pw * 0.34, 0.3], [-pw / 2, 0.3]];
      b.extrude(pts, 0.2, mould, { at: [c, py, ZW + 0.08] });
    }
    // the main houses' upper windows, seen over the court walls; glazed doors behind the walls
    const up: Rect[] = [];
    const low: Rect[] = [];
    for (const c of mids) {
      up.push([c - u * 0.22, G + 0.75, 1.05, 1.65]);
      up.push([c + u * 0.22, G + 0.75, 1.05, 1.65]);
      low.push([c, 0.3, u - 1.0, 2.6]);
    }
    windows(b, [0, 0, ZH], '+z', up, { frame, bars: [2, 3], border: 0.08, sill: stone, head: red });
    windows(b, [0, 0, ZH], '+z', low, { frame, bars: [6, 2], border: 0.1 });

    // ---- behind: the kitchens with the pavilion rooms over them, the drying terraces on top
    const KD = ZK - ZT;
    b.box(W, KT, KD, grey, { at: [cx, 0, (ZK + ZT) / 2] });
    b.box(W + 0.04, 0.14, KD + 0.04, mould, { at: [cx, KT - 0.14, (ZK + ZT) / 2] });
    bands(b, W, 0, KT, red, [cx, 0, ZT], '-z');
    const rail: BoxSpec[] = [];
    rail.push([cx, KT, ZT + 0.06, W, 0.95, 0.12]);
    for (const x of xs) rail.push([Math.min(XR - 0.06, Math.max(XL + 0.06, x)), KT, (ZK + ZT) / 2, 0.12, 0.95, KD]);
    boxes(b, rail, tint(grey, 0.03));
    boxes(b, [[cx, KT + 0.95, ZT + 0.06, W + 0.1, 0.08, 0.22]], mould);
    // back doors, kitchen windows, pavilion-room windows, chimneys
    const kd: Rect[] = [];
    const kw: Rect[] = [];
    const tw: Rect[] = [];
    for (const c of mids) {
      kd.push([-c + u * 0.25, 0.1, 0.95, 2.1]);
      kw.push([-c - u * 0.2, 1.2, 1.0, 1.0]);
      tw.push([-c, 3.6, 1.5, 1.2]);
    }
    wallRects(b, kd, tint(frame, -0.1), [0, 0, ZT], '-z', 0.04);
    windows(b, [0, 0, ZT], '-z', kw, { frame, bars: [2, 2], border: 0.07, sill: stone });
    windows(b, [0, 0, ZT], '-z', tw, { frame, bars: [3, 2], border: 0.08, sill: stone });
    boxes(b, mids.map((c): BoxSpec => [c + u * 0.3, KT, ZK - 0.4, 0.5, 1.7, 0.5]), tint(grey, -0.05));
    // the main houses' back windows over the kitchens
    windows(b, [0, 0, ZK], '-z', mids.map((c): Rect => [-c, KT + 0.25, 1.1, 0.7]), { frame, bars: [2, 1], border: 0.07 });
    // washing on bamboo poles out over the alley from the terraces
    for (const [i, c] of mids.entries()) {
      if (i % 2 === 1 && b.variant === 0) continue;
      washing(b, [c - 0.4, KT + 1.05, ZT + 0.1], [c - 0.2, KT + 1.6, ZT - 2.4], 3);
    }

    // ---- the west end: the gable of the row's last house, blank but banded
    bands(b, ZH - ZT, 0, EH, red, [XL, 0, (ZH + ZT) / 2], '-x');
    bands(b, ZW - ZH, 0, WALL, red, [XL, 0, (ZW + ZH) / 2], '-x');
    // the east end on the lane: a few windows on the end house
    windows(b, [XR, 0, (ZH + ZK) / 2], '+x', [[-1.2, G + 0.75, 0.9, 1.5], [1.2, G + 0.75, 0.9, 1.5]], { frame, bars: [2, 3], border: 0.07, sill: stone });
    bands(b, ZW - ZT, 0, WALL, red, [XR, 0, (ZW + ZT) / 2], '+x');

    // ---- the lane mouth: an arch with the lane's name, a room bridging the lane above
    const ax = (LX0 + LX1) / 2;
    const AW = 12.88 - LX0; // the room over the arch, from the row's end to the next row
    const afx = LX0 + AW / 2;
    const AH = 4.5;
    const GT = 7.6; // top of the bridging room
    const GD = 3.2; // its depth
    b.archWall(LX1 - LX0, AH, 0.5, grey, { at: [ax, 0, ZW - 0.25], openings: 1, openW: 2.8, openH: 3.55, shape: 'round' });
    // east of the arch the keeper's room, and behind it the next row's blank gable along the lane
    const ex = (LX1 + 12.88) / 2;
    const ew = 12.88 - LX1;
    b.box(ew, EH, ZW - 0.02 - ZT, grey, { at: [ex, 0, (ZW - 0.02 + ZT) / 2] });
    b.gable(ew, ZW - GD - ZT, 1.4, P.greyTile, { at: [ex, EH, (ZW - GD + ZT) / 2], ridge: 'x', overhang: 0.08, wall: grey, thick: 0.12 });
    bands(b, ZW - GD - ZT, 0, EH, red, [LX1, 0, (ZW - GD + ZT) / 2], '-x');
    b.panel(0.9, 2.0, tint(frame, -0.1), { at: [LX1, 0.05, ZW - GD - 1.0], facing: '-x', depth: 0.05 });
    // the room bridging the lane, with a parapet and a pediment
    b.box(AW, GT - AH, GD, grey, { at: [afx, AH, ZW - GD / 2] });
    b.box(AW + 0.06, 0.18, GD + 0.06, mould, { at: [afx, AH - 0.05, ZW - GD / 2] });
    b.box(AW + 0.1, 0.2, GD + 0.1, mould, { at: [afx, GT, ZW - GD / 2] });
    b.box(AW, 0.65, 0.24, grey, { at: [afx, GT + 0.2, ZW - 0.12] });
    b.box(AW + 0.1, 0.12, 0.34, mould, { at: [afx, GT + 0.85, ZW - 0.12] });
    b.extrude([[-1.6, 0], [1.6, 0], [1.6, 0.3], [0.9, 0.3], [0.7, 0.75], [0, 1.15], [-0.7, 0.75], [-0.9, 0.3], [-1.6, 0.3]], 0.3, mould, { at: [afx, GT + 0.97, ZW - 0.12] });
    // the name plaque over the arch
    b.box(2.2, 0.62, 0.1, stone, { at: [ax, 3.72, ZW + 0.05] });
    strokes(b, 1.9, 0.48, P.lacquerBlack, { at: [ax, 3.79, ZW + 0.1], facing: '+z', n: 3, push: 0.02 });
    bands(b, ew, 0, AH - 0.2, red, [ex, 0, ZW - 0.02], '+z');
    windows(b, [afx, 0, ZW], '+z', [[-0.8, AH + 0.6, 1.0, 1.55], [0.8, AH + 0.6, 1.0, 1.55]], { frame, bars: [2, 3], border: 0.08, sill: stone, head: red });
    windows(b, [ax, 0, ZW - GD], '-z', [[0, AH + 0.6, 1.2, 1.5]], { frame, bars: [2, 3], border: 0.08 });
    // an electric lamp under the arch
    b.box(0.08, 0.5, 0.08, P.castIron, { at: [ax, 3.05, ZW - 0.6] });
    b.sphere(0.13, P.windowLit, { at: [ax, 2.95, ZW - 0.6], segs: 6 });
    b.light([ax, 0, ZW - 0.6], 4.5, 0xffd89a);

    // drain covers along the front lane: cast iron grates at the court doors
    const grates: number[] = [];
    for (const c of mids) quad(grates, [c - 0.25, 0.06, ZW + 1.1], [c + 0.25, 0.06, ZW + 1.1], [c + 0.25, 0.06, ZW + 0.8], [c - 0.25, 0.06, ZW + 0.8]);
    soup(b, grates, P.castIron);

    b.collider(W, ZW - ZT, { at: [cx, 0, (ZW + ZT) / 2] });
    b.collider(13 - LX1, ZW - ZT, { at: [(LX1 + 13) / 2, 0, (ZW + ZT) / 2] });
  },
};
