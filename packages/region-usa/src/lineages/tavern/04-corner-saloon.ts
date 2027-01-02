import { P, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { barrel, fence, ground, neon, picnicTable, prism, railing, sash, stringLights } from './shared';

// The saloon stands on the corner of two streets: the main street in front (+Z), a side street to the right (+X).
export const X0 = -2.6; // party wall towards the yard
export const X1 = 10.4; // side-street wall
export const ZF = 10.0; // main-street front
export const ZB = -6.0;
export const CH = 2.4; // the cut-off corner
export const G = 4.3; // the barroom storey
export const F = 3.2; // rooms above
export const TOP = 0.15 + G + 2 * F;
export const RX = 3.6; // the front of the barroom is set back for this stretch (the brewhouse window of 2013)
export const RD = 1.6;
const TC: [number, number] = [X1 - CH / 2 + 0.28, ZF - CH / 2 + 0.28]; // turret centre
const TR = 1.5;

/** A six-pointed brewer's star (two interlaced triangles), the old sign of the brewing trade, on a face facing ±X. */
function brewersStar(b: Builder, at: [number, number, number], r: number, color: number): void {
  b.group({ at, rotY: Math.PI / 2 }, () => {
    for (const a of [0, Math.PI]) {
      const pts: [number, number][] = [0, 1, 2].map((k) => [Math.sin(a + (k * 2 * Math.PI) / 3) * r, Math.cos(a + (k * 2 * Math.PI) / 3) * r]);
      b.extrude(pts, 0.14, color, { jitter: false });
    }
  });
}

/** A stainless fermenting tank on short legs: a cylinder with a domed top and a coned bottom. */
function tank(b: Builder, at: [number, number, number], r: number, h: number): void {
  b.group({ at }, () => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      b.box(0.07, 0.6, 0.07, P.steel, { at: [Math.sin(a) * r * 0.8, 0, Math.cos(a) * r * 0.8], jitter: false });
    }
    b.cone(r, 0.45, P.stainless, { at: [0, 0.4, 0], rot: [Math.PI, 0, 0], segs: 10, jitter: false });
    b.cyl(r, h, P.stainless, { at: [0, 0.4, 0], segs: 10, mat: 'glass', jitter: false });
    b.dome(r, P.stainless, { at: [0, 0.4 + h, 0], squash: 0.35, segs: 10, mat: 'glass', jitter: false });
    b.cyl(0.05, 0.4, P.steel, { at: [0, 0.4 + h + r * 0.3, 0], segs: 5, jitter: false });
  });
}

/**
 * The corner saloon of 1895. `restored` gives it as the brewpub of 2013: the brick cleaned, steel brewing
 * tanks behind the opened-up front windows, a grain silo and a beer garden in the old yard. Everything
 * else is built by the same code, so in the town only those parts change.
 */
export function buildSaloon(b: Builder, restored: boolean): void {
  const brick0 = b.pick([P.brickRed, P.brickDark, tint(P.brickRed, -0.04)]);
  const brick = restored ? tint(brick0, 0.04) : brick0;
  const trim = b.pick([P.cream, tint(P.indianaLimestone, -0.02)]);
  const iron = b.pick([P.doorGreen, P.castIron, tint(P.doorRed, -0.08)]);
  const cornice = b.pick([tint(P.zinc, -0.08), P.cream, tint(P.doorGreen, 0.05)]);
  const wood = 0x5a3524;
  const D = ZF - ZB;

  // ---------------- sidewalks on both streets, the yard to the west
  ground(b, 23.8, 11.9 - ZF, P.paving, [0, (11.9 + ZF) / 2], 0.12);
  ground(b, 11.9 - X1, ZF - (-11.9), P.paving, [(11.9 + X1) / 2, (ZF - 11.9) / 2], 0.12);
  for (const x of linspace(9, -11.6, 11.6)) ground(b, 0.04, 11.9 - ZF, tint(P.paving, -0.12), [x, (11.9 + ZF) / 2], 0.13);

  // ---------------- the building: ground storey (its front set back for one stretch), two floors above
  const ground1: [number, number][] = [[X0, ZB], [X1, ZB], [X1, ZF - CH], [X1 - CH, ZF], [RX, ZF], [RX, ZF - RD], [X0, ZF - RD]];
  const upper: [number, number][] = [[X0, ZB], [X1, ZB], [X1, ZF - CH], [X1 - CH, ZF], [X0, ZF]];
  prism(b, [[X0 - 0.05, ZB - 0.05], [X1 + 0.05, ZB - 0.05], [X1 + 0.05, ZF - CH], [X1 - CH, ZF + 0.05], [X0 - 0.05, ZF + 0.05]], 0.15, P.brownstone);
  prism(b, ground1, G, brick, 0.15);
  prism(b, upper, 2 * F, brick, 0.15 + G);
  b.box(RX - X0, 0.04, RD, tint(P.oak, -0.1), { at: [(X0 + RX) / 2, 0.15, ZF - RD / 2], jitter: false }); // the floor of the recess
  // a string course at each floor and the pressed-metal cornice with brackets
  for (const y of [0.15 + G, 0.15 + G + F]) prism(b, upper.map(([x, z]) => [x + (x > 5 ? 0.06 : -0.06), z + (z > 0 ? 0.06 : -0.06)] as [number, number]), 0.16, trim, y - 0.08);
  const big = upper.map(([x, z]) => [x + (x > 5 ? 0.45 : -0.05), z + (z > 0 ? 0.45 : -0.05)] as [number, number]);
  big[3] = [X1 - CH + 0.19, ZF + 0.45];
  big[2] = [X1 + 0.45, ZF - CH + 0.19];
  prism(b, big, 0.35, cornice, TOP - 0.1);
  prism(b, upper.map(([x, z]) => [x + (x > 5 ? 0.2 : -0.02), z + (z > 0 ? 0.2 : -0.02)] as [number, number]), 0.55, cornice, TOP - 0.65);
  prism(b, upper.map(([x, z]) => [x + (x > 5 ? -0.3 : 0.3), z + (z > 0 ? -0.3 : 0.3)] as [number, number]), 0.03, P.tarmac, TOP + 0.25);
  for (const x of linspace(9, X0 + 0.4, X1 - CH - 0.3)) b.box(0.18, 0.55, 0.42, cornice, { at: [x, TOP - 0.65, ZF + 0.2], jitter: false });
  for (const z of linspace(10, ZB + 0.4, ZF - CH - 0.3)) b.box(0.42, 0.55, 0.18, cornice, { at: [X1 + 0.2, TOP - 0.65, z], jitter: false });
  // a parapet with a raised panel over the front
  b.box(X1 - CH - X0, 0.7, 0.3, brick, { at: [(X0 + X1 - CH) / 2, TOP + 0.25, ZF - 0.15] });
  b.box(0.3, 0.7, D - CH, brick, { at: [X1 - 0.15, TOP + 0.25, (ZB + ZF - CH) / 2] });
  b.box(4.4, 0.7, 0.3, brick, { at: [2.6, TOP + 0.95, ZF - 0.15] });
  b.extrude([[-2.2, 0], [2.2, 0], [0, 0.6]], 0.34, cornice, { at: [2.6, TOP + 1.65, ZF - 0.15] });
  b.box(D, 0.15, 0.4, cornice, { at: [X0 - 0.05, TOP + 0.25, (ZB + ZF) / 2], rotY: Math.PI / 2 }); // coping on the party wall
  // chimneys
  for (const z of [ZB + 3, 2.5]) b.chimney(0.8, 1.6, 0.6, brick, { at: [X0 + 0.5, TOP + 0.2, z] });

  // ---------------- the rooms above: one-over-one sashes with stone sills and segmental brick heads
  const fx = spread(4, X0, X1 - CH - 0.4);
  const sz = spread(6, ZB, ZF - CH - 0.3);
  for (let k = 0; k < 2; k++) {
    const y = 0.15 + G + 0.55 + k * F;
    for (const x of fx) {
      b.panel(1.25, 0.32, tint(brick, -0.1), { at: [x, y + 1.95, ZF], facing: '+z', shape: 'segmental', depth: 0.04 });
      sash(b, 1.0, 1.95, { at: [x, y, ZF], facing: '+z', bars: [1, 2], frame: trim, border: 0.08 });
      b.panel(1.2, 0.1, trim, { at: [x, y - 0.1, ZF], facing: '+z', depth: 0.1 });
    }
    for (const z of sz) {
      b.panel(1.25, 0.32, tint(brick, -0.1), { at: [X1, y + 1.95, z], facing: '+x', shape: 'segmental', depth: 0.04 });
      sash(b, 1.0, 1.95, { at: [X1, y, z], facing: '+x', bars: [1, 2], frame: trim, border: 0.08 });
      b.panel(1.2, 0.1, trim, { at: [X1, y - 0.1, z], facing: '+x', depth: 0.1 });
    }
    for (const x of spread(3, X0, X1)) sash(b, 0.9, 1.8, { at: [x, y, ZB], facing: '-z', bars: [1, 2], frame: trim, border: 0.08 });
  }

  // ---------------- the turret over the corner door: corbelled out at the first floor, a slate cone on top
  b.group({ at: [TC[0], 0, TC[1]] }, () => {
    b.cyl(TR, 0.9, trim, { at: [0, G - 0.55, 0], rTop: TR, segs: 12 });
    b.cone(TR, 1.1, trim, { at: [0, G - 0.55, 0], rot: [Math.PI, 0, 0], segs: 12 });
    b.cyl(TR, TOP - G + 0.3, brick, { at: [0, G + 0.35, 0], segs: 12 });
    b.cyl(TR + 0.15, 0.35, cornice, { at: [0, TOP + 0.3, 0], segs: 12 });
    b.cone(TR + 0.3, 3.6, P.slate, { at: [0, TOP + 0.65, 0], segs: 12 });
    b.cyl(0.05, 1.0, P.copperGreen, { at: [0, TOP + 4.1, 0], segs: 5 });
    b.sphere(0.13, P.copperGreen, { at: [0, TOP + 4.6, 0], segs: 6 });
    for (let k = 0; k < 2; k++) {
      for (const a of [Math.PI / 4 - 0.75, Math.PI / 4, Math.PI / 4 + 0.75]) {
        sash(b, 0.75, 1.8, { at: [Math.sin(a) * TR, 0.15 + G + 0.6 + k * F, Math.cos(a) * TR], facing: a, bars: [1, 2], frame: trim, border: 0.07 });
      }
    }
  });
  // the corner door and the iron column that carries the turret
  const dc: [number, number] = [X1 - CH / 2, ZF - CH / 2];
  b.panel(1.4, 2.7, wood, { at: [dc[0], 0.15, dc[1]], facing: Math.PI / 4, depth: 0.08 });
  b.panel(1.0, 1.2, P.windowDark, { at: [dc[0], 1.4, dc[1]], facing: Math.PI / 4, depth: 0.1, mat: 'glass' });
  b.panel(1.4, 0.6, P.windowDark, { at: [dc[0], 3.0, dc[1]], facing: Math.PI / 4, depth: 0.08, mat: 'glass' });
  b.column(0.14, G - 0.55, iron, { at: [TC[0] + 0.55, 0.15, TC[1] + 0.55], order: 'tuscan' });
  b.stairs(1.4, 0.15, 0.4, 1, P.indianaLimestone, { at: [dc[0] + 0.25, 0, dc[1] + 0.25], rotY: Math.PI / 4 });

  // ---------------- the barroom front: iron pilasters, stall risers, big plate-glass windows, a fascia
  const SF = 0.15; // floor level
  const WT = G - 1.05; // top of the window openings
  b.box(X1 - CH - X0, 0.9, 0.24, iron, { at: [(X0 + X1 - CH) / 2, G - 0.9, ZF + 0.02] }); // fascia, front
  b.box(0.24, 0.9, ZF - CH - ZB, iron, { at: [X1 + 0.02, G - 0.9, (ZB + ZF - CH) / 2] }); // fascia, side
  const pil = [X0 + 0.2, RX, 6.0, X1 - CH - 0.2];
  for (const x of pil) b.box(0.4, G - 0.9, 0.3, iron, { at: [x, 0, ZF - 0.1] });
  b.box(0.4, G - 0.9, RD, iron, { at: [X0 + 0.2, 0, ZF - RD / 2] });
  // the recessed stretch: stall riser, mullions and transom bar at the street line
  const rw = RX - X0 - 0.6;
  const rx = (X0 + RX) / 2;
  b.box(rw, 0.55, 0.2, iron, { at: [rx, SF, ZF - 0.1] });
  b.box(rw, 0.12, 0.14, iron, { at: [rx, WT - 0.85, ZF - 0.07] });
  b.box(rw, 0.14, 0.18, iron, { at: [rx, WT, ZF - 0.09] });
  for (const x of [rx - rw / 6, rx + rw / 6]) b.box(0.1, WT - SF - 0.55, 0.12, iron, { at: [x, SF + 0.55, ZF - 0.06] });
  // the other front windows, set in the wall plane
  const shop = (cx: number, cz: number, w: number, f: '+z' | '+x') => {
    const at = (dy: number): [number, number, number] => [cx, dy, cz];
    b.panel(w, 0.55, iron, { at: at(SF), facing: f, depth: 0.14 });
    b.panel(w, WT - SF - 0.55, iron, { at: at(SF + 0.55), facing: f, depth: 0.05 });
    b.panel(w - 0.2, WT - SF - 0.75, P.windowDark, { at: at(SF + 0.65), facing: f, depth: 0.08, mat: 'glass' });
    b.panel(w - 0.2, 0.08, iron, { at: at(WT - 0.85), facing: f, depth: 0.1 });
  };
  shop(4.8, ZF, 1.9, '+z');
  shop(7.0, ZF, 1.5, '+z');
  shop(X1, 5.6, 2.6, '+x');
  // the ladies' entrance on the side street, with its own door, transom and a small hood
  const LZ = 2.2;
  b.panel(1.5, 3.1, iron, { at: [X1, SF, LZ], facing: '+x', depth: 0.05 });
  b.panel(1.1, 2.3, wood, { at: [X1, SF, LZ], facing: '+x', depth: 0.09 });
  b.panel(0.6, 0.9, P.windowDark, { at: [X1, SF + 1.1, LZ], facing: '+x', depth: 0.11 });
  b.panel(1.1, 0.5, P.windowDark, { at: [X1, SF + 2.45, LZ], facing: '+x', depth: 0.09, mat: 'glass' });
  b.box(0.9, 0.12, 2.0, iron, { at: [X1 + 0.45, SF + 3.2, LZ] });
  b.sym((s) => b.beam([X1, SF + 2.7, LZ + s * 0.9], [X1 + 0.85, SF + 3.2, LZ + s * 0.9], 0.05, 0.05, iron));
  // further back: small high windows to the back room and the cellar hatch for the beer
  for (const z of [-1.4, -4.2]) sash(b, 1.0, 1.2, { at: [X1, 2.0, z], facing: '+x', bars: [1, 1], frame: trim, border: 0.08 });
  b.box(1.4, 0.18, 1.2, iron, { at: [X1 + 0.7, 0.12, -2.8], jitter: false });
  // back door to the yard
  b.panel(1.0, 2.2, wood, { at: [X0, SF, -3.0], facing: '-x', depth: 0.08 });
  b.panel(1.0, 2.2, wood, { at: [4.0, SF, ZB], facing: '-z', depth: 0.08 });

  b.collider(X1 - X0, D, { at: [(X0 + X1) / 2, 0, (ZB + ZF) / 2] });
  // the ice house in the yard, kept in 2013 as the brewery's store
  b.box(4.0, 2.8, 3.4, P.clapboardGrey, { at: [-9.0, 0, -9.0] });
  b.shed(4.2, 3.6, 0.6, P.tinRoof, { at: [-9.0, 2.8, -9.0], high: '-z' });
  b.panel(1.2, 2.1, P.oakDark, { at: [-9.0, 0, -7.3], facing: '+z' });
  b.collider(4.0, 3.4, { at: [-9.0, 0, -9.0] });

  // ================================================================ what differs between 1895 and 2013
  const glassRecess = () => b.panel(rw, WT - SF - 0.55, P.windowDark, { at: [rx, SF + 0.55, ZF - 0.12], facing: '+z', depth: 0.04, mat: 'glass', jitter: false });
  const yardX0 = -11.9;
  const yw = X0 - yardX0;
  const yx = (X0 + yardX0) / 2;
  if (!restored) {
    glassRecess();
    // the yard: a board fence on the street, an ice house, the privy, empty kegs waiting for the brewery dray
    ground(b, yw, ZF + 11.9, tint(P.gravel, -0.05), [yx, (ZF - 11.9) / 2], 0.03);
    for (const x of spread(14, yardX0, X0)) b.box(yw / 14 - 0.03, 2.0, 0.06, tint(P.oak, b.range(-0.04, 0.04)), { at: [x, 0, ZF - 0.05] });
    b.box(yw, 0.12, 0.12, P.oak, { at: [yx, 1.7, ZF - 0.14] });
    fence(b, [yardX0 + 0.05, ZF], [yardX0 + 0.05, -11.8], 2.0, P.oak, 3);
    b.box(1.3, 2.2, 1.3, P.clapboardGrey, { at: [-4.6, 0, -10.6] });
    b.shed(1.5, 1.5, 0.35, P.tinRoof, { at: [-4.6, 2.2, -10.6] });
    for (const [x, z] of [[-4.2, -4.0], [-4.9, -4.0], [-4.55, -3.4], [-4.2, -2.8]] as const) barrel(b, [x, 0.03, z], P.oak, 0.7);
    barrel(b, [-4.55, 0.73, -3.7], P.oak, 0.7);
    b.collider(1.3, 1.3, { at: [-4.6, 0, -10.6] });
    b.collider(yw, 0.2, { at: [yx, 0, ZF - 0.05] });

    // ---------------- revisions: the brewery's signs (1895), Prohibition (1920), Repeal (1933)
    const blinds = b.since(1920) && !b.since(1933);
    if (!b.since(1920)) {
      // the brewery's name in gilt letters on the fascia and its star on a sign over the corner
      for (const x of spread(16, X0 + 0.6, X1 - CH - 0.6)) b.panel(0.26, 0.42, P.gold, { at: [x, G - 0.68, ZF + 0.14], facing: '+z', depth: 0.03, jitter: false });
      for (const z of spread(14, ZB + 1.0, ZF - CH - 0.6)) b.panel(0.26, 0.42, P.gold, { at: [X1 + 0.14, G - 0.68, z], facing: '+x', depth: 0.03, jitter: false });
      b.box(0.08, 0.08, 1.3, iron, { at: [X1 + 0.65, G - 0.1, 0.3], rotY: Math.PI / 2, jitter: false });
      b.loose(() => {
        b.box(0.12, 1.3, 1.3, P.doorBlue, { at: [X1 + 1.0, G - 1.6, 0.3], jitter: false });
        brewersStar(b, [X1 + 1.0, G - 0.95, 0.3], 0.5, P.gold);
      });
    }
    if (blinds) {
      b.loose(() => {
        // the blinds stay drawn: buff roller blinds down over every window of the barroom
        b.panel(rw - 0.1, WT - SF - 0.9, P.clapboardBuff, { at: [rx, SF + 0.9, ZF - 0.06], facing: '+z', depth: 0.03, jitter: false });
        b.panel(1.6, WT - SF - 1.0, P.clapboardBuff, { at: [4.8, SF + 0.9, ZF], facing: '+z', depth: 0.11, jitter: false });
        b.panel(1.2, WT - SF - 1.0, P.clapboardBuff, { at: [7.0, SF + 0.9, ZF], facing: '+z', depth: 0.11, jitter: false });
        b.panel(2.3, WT - SF - 1.0, P.clapboardBuff, { at: [X1, SF + 0.9, 5.6], facing: '+x', depth: 0.11, jitter: false });
      });
    }
    if (b.since(1933)) {
      // a neon beer sign hung in the big window: a red ring round a blue bar
      const ring: [number, number][] = [];
      for (let i = 0; i < 14; i++) ring.push([Math.cos((i / 14) * Math.PI * 2) * 0.75, Math.sin((i / 14) * Math.PI * 2) * 0.75]);
      neon(b, ring, P.neonRed, { at: [rx, SF + 1.9, ZF - 0.12], facing: '+z', out: 0.08, closed: true, t: 0.1 });
      neon(b, [[-1.0, 0], [1.0, 0]], P.neonBlue, { at: [rx, SF + 1.9, ZF - 0.12], facing: '+z', out: 0.12, t: 0.16 });
      neon(b, [[-0.5, -1.0], [0.5, -1.0]], P.neonRed, { at: [rx, SF + 1.9, ZF - 0.12], facing: '+z', out: 0.08, t: 0.1 });
      neon(b, [[-0.5, 0], [0.5, 0], [0.5, 0.5], [-0.5, 0.5]], P.neonBlue, { at: [4.8, SF + 1.5, ZF + 0.02], facing: '+z', out: 0.08, closed: true });
    }
  } else {
    // ---------------- the brewpub: the recessed window opened up on to the brewhouse
    for (const [x, z] of [[-1.5, ZF - 0.85], [0.3, ZF - 0.85], [2.3, ZF - 0.9]] as const) tank(b, [x, SF, z], 0.62, 2.0);
    b.box(rw, WT - SF - 0.2, 0.06, tint(P.brickRed, -0.1), { at: [rx, SF, ZF - RD + 0.04], jitter: false }); // the back of the brewhouse
    // the old yard as a beer garden: pavers, a low iron railing on the street, picnic tables, festoon lights
    ground(b, yw, ZF + 11.9, tint(P.paving, -0.05), [yx, (ZF - 11.9) / 2], 0.05);
    railing(b, [yardX0 + 0.1, 0.05, ZF - 0.1], [X0 - 0.1, 0.05, ZF - 0.1], 1.0, P.castIron, 0.35, 0.04);
    railing(b, [yardX0 + 0.1, 0.05, ZF - 0.1], [yardX0 + 0.1, 0.05, -11.8], 1.0, P.castIron, 0.5, 0.04);
    for (const [x, z, r] of [[-9.6, 6.4, 0], [-5.6, 6.4, 0], [-9.6, 2.0, 0], [-5.6, 2.0, 0], [-9.6, -2.4, Math.PI / 2], [-6.4, -2.4, Math.PI / 2]] as const) picnicTable(b, [x, 0.05, z], r, P.cedar);
    for (const [x, z] of [[-11.2, 9.2], [-11.2, -4.8], [-3.4, -4.8]] as const) {
      b.cyl(0.06, 4.0, P.castIron, { at: [x, 0.05, z], segs: 5 });
    }
    stringLights(b, [X0, 4.0, 8.6], [-11.2, 4.0, 9.2], 0.4);
    stringLights(b, [X0, 4.0, 4.2], [-11.2, 4.0, 9.2], 0.5);
    stringLights(b, [X0, 4.0, 0.0], [-11.2, 4.0, -4.8], 0.5);
    stringLights(b, [-11.2, 4.0, 9.2], [-11.2, 4.0, -4.8], 0.6);
    stringLights(b, [-3.4, 4.0, -4.8], [-11.2, 4.0, -4.8], 0.5);
    b.tree(6.5, { at: [-7.6, 0.05, 4.2], kind: 'round' });
    // the grain silo
    b.group({ at: [-4.6, 0.05, -9.8] }, () => {
      for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]] as const) b.box(0.12, 2.4, 0.12, P.steel, { at: [x, 0, z] });
      b.cone(1.0, 1.0, P.aluminium, { at: [0, 1.4, 0], rot: [Math.PI, 0, 0], segs: 10 });
      b.cyl(1.0, 4.2, P.aluminium, { at: [0, 2.4, 0], segs: 10 });
      b.cone(1.0, 0.5, P.aluminium, { at: [0, 6.6, 0], segs: 10 });
      b.beam([0.9, 3.5, 0], [3.0, 2.2, 1.2], 0.18, 0.18, P.steel);
    });
    b.collider(2.0, 2.0, { at: [-4.6, 0, -9.8] });
    // a new painted sign on the party wall over the garden: the brewer's star again, and a projecting sign
    b.panel(6.0, 2.4, P.cream, { at: [X0, 0.15 + G + 0.3, 2.0], facing: '-x', depth: 0.02, jitter: false });
    b.panel(5.6, 2.0, P.doorGreen, { at: [X0, 0.15 + G + 0.5, 2.0], facing: '-x', depth: 0.03, jitter: false });
    b.group({ at: [X0 - 0.06, 0.15 + G + 1.5, 2.0], rotY: Math.PI }, () => brewersStar(b, [0, 0, 0], 0.75, P.gold));
    b.box(0.08, 0.08, 1.3, P.castIron, { at: [X1 + 0.65, G - 0.1, 0.3], rotY: Math.PI / 2, jitter: false });
    b.loose(() => {
      b.box(0.12, 1.3, 1.3, P.doorGreen, { at: [X1 + 1.0, G - 1.6, 0.3], jitter: false });
      brewersStar(b, [X1 + 1.0, G - 0.95, 0.3], 0.5, P.gold);
    });
  }
}

export const cornerSaloon: BuildingDef = {
  id: 'corner-saloon',
  name: 'Corner saloon',
  style: 'Late Victorian commercial',
  date: 'c. 1895',
  summary:
    'The steel works fill the town with immigrant workers, and every corner seems to have a saloon. Most were tied to a brewery, which owned or financed the building, fitted out the bar and sold only its own beer there: the German-American lager brewers of Pennsylvania competed for corners as hard as for customers. ' +
    'Three storeys of red brick with a pressed-metal cornice, it puts its door on the cut-off corner under a slate-capped turret so that it can be seen down both streets. Inside are a long mahogany bar, a brass foot rail and a pressed-tin ceiling; the owner or a tenant lives in the rooms above. ' +
    'A separate side door, the “ladies’ entrance”, led to a back room where women and families could be served without passing through the barroom.',
  materials: ['red brick', 'cast iron', 'plate glass', 'pressed sheet metal', 'slate'],
  lookFor: [
    { label: 'Corner door', note: 'Set in the cut-off corner so it faces both streets and catches trade from each.', at: [X1 - CH / 2 + 0.3, 1.6, ZF - CH / 2 + 0.3] },
    { label: 'Turret', note: 'A round tower corbelled out over the door, capped by a slate cone: the saloon’s advertisement in brick.', at: [TC[0] + 1.0, TOP + 1.4, TC[1] + 1.0] },
    { label: 'Ladies’ entrance', note: 'A separate door on the side street into a back room, so that women need not walk through the bar.', at: [X1 + 0.5, 2.6, 2.2] },
    { label: 'Pressed-metal cornice', note: 'Bought from a catalogue and bolted on: a heavy cornice with brackets in sheet metal, painted to look like stone.', at: [2.0, TOP, ZF + 0.5] },
    { label: 'Plate-glass windows', note: 'Big panes of factory-made glass in a cast-iron front, the barroom lit and on show to the street.', at: [5.0, 2.0, ZF + 0.25] },
  ],
  revisions: [
    {
      year: 1920,
      note: 'Prohibition. From January 1920 the sale of alcohol was illegal across the United States. The saloon took down its signs and kept its blinds drawn; behind them it sold soft drinks, “near beer” and, to people it knew, whatever it could get.',
    },
    {
      year: 1933,
      note: 'Repeal. Beer came back in April 1933 and Prohibition ended that December. The laws that followed would no longer let a brewery own the bar it supplied, so it reopened as an independent tavern, the blinds up and a neon beer sign in the window.',
    },
  ],
  build(b) {
    buildSaloon(b, false);
  },
};
