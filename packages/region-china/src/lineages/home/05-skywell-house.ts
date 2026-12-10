import { P, bays, spread, tint, type BuildingDef } from '@ah/kit';
import { flatLattice, hebu, jar, laneSide, pave, wideHouse } from './shared';

type R = [number, number, number, number];

const FRONT = 15.0; // the street wall
const HF = 12.6; // the front hall: front and back
const HB = 6.0;
const RF = 1.4; // the rear range
const RB = -6.6;
const YB = -14.9; // the back wall of the yard, on the canal

export const skywellHouse: BuildingDef = {
  id: 'skywell-house',
  name: 'Ming house round a skywell',
  style: 'Ming, Jiangnan',
  date: 'c. 1450',
  summary:
    'The Ming code fixed what a commoner might build: three bays, no bracket sets, no painted colour. So the Jiangnan house turns inward behind blank whitewashed walls, entered by one plain doorway with a black-lacquered door. ' +
    'Inside, a single-storey front hall faces a small forecourt, and behind it a two-storey rear range for the family stands round a skywell (tianjing), a court so small and deep that it is mostly a shaft for light, air and rainwater. ' +
    'The walls are now of grey brick washed white, the gables flush, the roofs of small dark tiles, the timber oiled dark, and the windows lattice backed with paper or panes of oyster shell. Unlike the timber houses before it, a house of this kind can last: Ming houses still stand in the villages of Lake Tai.',
  materials: ['grey brick, lime-washed', 'small dark grey tiles', 'fir frame oiled dark', 'granite door frame and steps', 'paper and oyster-shell lattice'],
  modelledOn:
    'Late Ming houses of the Dongshan peninsula on Lake Tai, such as those of Yangwan village, which include halls of the late Ming and early Qing (the Mingshan Hall among them), in their plain form. The better-known Ming houses of Huizhou, with horse-head gables and carved galleries, are a different tradition and are not the model.',
  influences: ['sumptuary-law'],
  lookFor: [
    { label: 'Blank street wall', note: 'Hardly a window to the street: the family lives facing inward, and its wealth is not on show.', at: [3.0, 3.0, FRONT + 0.25] },
    { label: 'Black-lacquered door', note: 'A plain doorway framed in granite with double doors lacquered black, the only opening in the front.', at: [-1.3, 1.4, FRONT + 0.3] },
    { label: 'Skywell (tianjing)', note: 'The small court between the front hall and the rear range, open to the sky, where the rain from the roofs falls in.', at: [-1.3, 0.4, (HB + RF) / 2] },
    { label: 'Flush gables', note: 'The end walls rise only just through the tiles; the stepped fire gables come later.', at: [4.3, 7.4, (RF + RB) / 2] },
    { label: 'Oyster-shell windows', note: 'Thin polished shell set in the lattice instead of paper lets in a soft light; glass is centuries away.', at: [-1.3, 4.6, RF - 0.4] },
  ],
  build(b) {
    const s = laneSide(b);
    const wide = wideHouse(b);
    const hx = bays(wide ? [3.8, 4.6, 3.8] : [3.4, 4.2, 3.4]);
    const W = hx[3] - hx[0];
    const xc = wide ? -s * 0.6 : -s * 1.3; // the house against one party wall, a side yard on the other
    const X = (x: number) => xc + x;
    const wood = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.04), tint(P.lacquerBrown, 0.04)]);
    const white = b.pick([P.whitewash, tint(P.whitewash, -0.03), P.whitewashAged]);
    const tile = P.greyTile;
    const ming = { sag: 0.38, upturn: 0.15, overhang: 0.6, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, ridgeH: 0.38, wall: white };
    const sideX = s * 6.8; // the boundary wall of the side yard

    // ---- the street wall: blank, washed white, a granite plinth, one doorway
    const fwH = 5.0;
    b.box(13.7, fwH, 0.34, white, { at: [0, 0, FRONT] });
    b.box(13.74, 0.5, 0.38, P.jinshanGranite, { at: [0, 0, FRONT] });
    b.coping(13.7, 0.34, tile, { at: [0, fwH, FRONT], ridge: P.greyTileLight, curl: false });
    const dx = X(0);
    b.panel(2.0, 3.0, P.jinshanGranite, { at: [dx, 0, FRONT + 0.17], facing: '+z', depth: 0.06 });
    b.panel(1.6, 2.7, P.lacquerBlack, { at: [dx, 0.1, FRONT + 0.17], facing: '+z', depth: 0.1 });
    b.panel(0.03, 2.6, 0x161312, { at: [dx, 0.12, FRONT + 0.17], facing: '+z', depth: 0.12 });
    b.box(2.4, 0.16, 0.9, P.jinshanGranite, { at: [dx, 0, FRONT + 0.6] });
    b.eaveSkirt(2.6, 0.3, 0.55, 0.35, tile, { at: [dx, 3.35, FRONT + 0.02], only: ['+z'], sag: 0.3 });

    // ---- the forecourt, and the front hall facing it: three bays, lattice doors, single storey
    pave(b, W - 0.4, FRONT - HF - 0.2, P.qingLimestone, [X(0), 0, (FRONT + HF) / 2]);
    const hc = (HF + HB) / 2;
    const hd = HF - HB;
    const colH = 4.0;
    b.terrace(W, hd, 0.3, P.jinshanGranite, { at: [X(0), 0, hc], stairs: [{ side: '+z', w: 2.0 }] });
    b.box(W, colH, hd - 1.0, white, { at: [X(0), 0.3, hc - 0.5] }); // the walls, the front set back under the eave
    b.pillars(hx.map(X), [HF - 0.15], 0.15, colH, wood, { at: [0, 0.3, 0], baseH: 0.14, segs: 6 });
    b.box(W, 0.28, 0.24, wood, { at: [X(0), 0.3 + colH - 0.28, HF - 0.15] });
    const dz = HF - 1.0;
    // the lattice is drawn flat (`flatLattice`): it is seen from above or across a narrow court
    const lw = (hx[2] - hx[1] - 0.2) / 6;
    flatLattice(b, spread(6, hx[1], hx[2]).map((x) => [X(x), 0.3, lw - 0.03, 2.8] as R), [0, 0, dz], '+z', wood, { cells: [3, 9], lower: 0.35 });
    const hallWins: R[] = [];
    for (const k of [0, 2]) {
      const a = hx[k];
      const c = hx[k + 1];
      b.box(c - a - 0.3, 1.0, 0.1, tint(wood, -0.04), { at: [X((a + c) / 2), 0.3, dz + 0.02] });
      for (const x of spread(2, a + 0.2, c - 0.2)) hallWins.push([X(x), 1.3, (c - a - 0.5) / 2 - 0.03, 1.6]);
    }
    flatLattice(b, hallWins, [0, 0, dz], '+z', wood, { cells: [3, 5] });
    b.curvedRoof(W, hd, 2.1, tile, { at: [X(0), 0.3 + colH, hc], form: 'yingshan', ...ming });
    // its back wall on the skywell: a door through the middle
    b.panel(1.3, 2.3, tint(wood, -0.08), { at: [X(0), 0.3, HB], facing: '-z', depth: 0.05 });

    // ---- the skywell: paved in stone, a rain jar, covered ways down both sides
    const sw = HB - RF;
    pave(b, W - 0.2, sw, P.jinshanGranite, [X(0), 0, (HB + RF) / 2]);
    jar(b, [X(-hx[3] + 1.6), 0, (HB + RF) / 2 + 0.6], 0.42, tint(P.greyBrickDark, 0.05));
    b.box(0.7, 0.4, 0.7, P.taihuStone, { at: [X(hx[3] - 1.4), 0, (HB + RF) / 2] });
    b.blob(0.5, P.leafDark, { at: [X(hx[3] - 1.4), 0.9, (HB + RF) / 2], stretch: [1, 0.8, 1] });
    for (const k of [-1, 1]) {
      const x = X(k * (W / 2 - 0.15));
      b.box(0.3, 3.4, sw, white, { at: [x, 0, (HB + RF) / 2] });
      b.eaveSkirt(0.3, sw, 1.1, 0.55, tile, { at: [x, 2.85, (HB + RF) / 2], only: [k > 0 ? '-x' : '+x'], sag: 0.25 });
      b.box(0.12, 2.85, 0.12, wood, { at: [x - k * 1.05, 0, RF + 0.3] });
      b.box(0.12, 2.85, 0.12, wood, { at: [x - k * 1.05, 0, HB - 0.3] });
    }

    // ---- the rear range: two storeys, doors below and shell windows above, facing the skywell
    const rc = (RF + RB) / 2;
    const rd = RF - RB;
    const f1 = 3.4;
    const eave = 6.4;
    b.box(W, 0.3, rd, P.jinshanGranite, { at: [X(0), 0, rc] });
    b.box(W, eave - 0.3, rd - 0.6, white, { at: [X(0), 0.3, rc - 0.3] });
    const rz = RF - 0.6;
    b.pillars(hx.map(X), [RF - 0.15], 0.14, eave - 0.3, wood, { at: [0, 0.3, 0], baseH: 0.14, segs: 6 });
    b.box(W, 0.24, 0.6, wood, { at: [X(0), f1, RF - 0.3] }); // the floor beam
    b.box(W, 0.2, 0.24, wood, { at: [X(0), eave - 0.2, RF - 0.15] });
    const rlw = (hx[2] - hx[1] - 0.2) / 4;
    flatLattice(b, spread(4, hx[1], hx[2]).map((x) => [X(x), 0.3, rlw - 0.03, 2.7] as R), [0, 0, rz], '+z', wood, { cells: [3, 8], lower: 0.35 });
    const rearWins: R[] = [];
    for (const k of [0, 2]) {
      const a = hx[k];
      const c = hx[k + 1];
      b.box(c - a - 0.3, 1.0, 0.1, tint(wood, -0.04), { at: [X((a + c) / 2), 0.3, rz + 0.02] });
      rearWins.push([X((a + c) / 2), 1.4, c - a - 0.5, 1.5]);
    }
    flatLattice(b, rearWins, [0, 0, rz], '+z', wood, { cells: [6, 5] });
    // upstairs: a run of shell-paned windows over a boarded apron
    b.box(W - 0.3, 0.9, 0.1, tint(wood, 0.04), { at: [X(0), f1 + 0.24, rz + 0.02] });
    for (let k = 0; k < 3; k++) {
      const up: R[] = spread(2, hx[k] + 0.15, hx[k + 1] - 0.15).map((x) => [X(x), f1 + 1.14, (hx[k + 1] - hx[k] - 0.4) / 2 - 0.03, 1.6]);
      flatLattice(b, up, [0, 0, rz], '+z', wood, { cells: k === 1 ? [5, 7] : [3, 6], backing: P.shellWindow });
    }
    b.curvedRoof(W, rd, 2.4, tile, { at: [X(0), eave, rc], form: 'yingshan', ...ming });
    // the back of the rear range: a small window up and down, a back door to the yard
    flatLattice(b, [[-X(-hx[3] + 1.8), 4.4, 0.9, 0.9]], [0, 0, RB], '-z', wood, { cells: [3, 3] }); // the wall frame's x runs west
    b.panel(1.1, 2.1, P.lacquerBlack, { at: [X(1.2), 0.3, RB], facing: '-z', depth: 0.06 });

    // ---- the side yard along one party wall: a narrow paved strip with a well
    if (!wide) {
      const yx = (X(s * W / 2) + sideX) / 2;
      const yw = Math.abs(sideX - X(s * W / 2));
      pave(b, yw, FRONT - RB, tint(P.greyBrick, 0.05), [yx, 0, (FRONT + RB) / 2]);
      b.box(0.9, 0.55, 0.9, P.jinshanGranite, { at: [yx, 0, -2.0] });
      b.box(0.5, 0.02, 0.5, P.windowDark, { at: [yx, 0.55, -2.0], jitter: false, glow: false });
    }
    // the boundary walls of the side yard and the back yard, capped with tiles
    const bwH = 3.4;
    const wallZ = (z0: number, z1: number, x: number, h: number) => {
      b.box(0.3, h, z1 - z0, white, { at: [x, 0, (z0 + z1) / 2] });
      b.coping(z1 - z0, 0.3, tile, { at: [x, h, (z0 + z1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    };
    wallZ(RB, FRONT - 0.17, sideX, bwH);
    wallZ(YB, RB, sideX, 2.8);
    wallZ(YB, RB, -sideX, 2.8);
    if (wide) wallZ(RB, FRONT - 0.17, -sideX, bwH);

    // ---- the back yard and its water gate to the canal
    const gx = X(-s * 2.0);
    pave(b, 1.8, RB - YB, P.qingLimestone, [gx, 0, (RB + YB) / 2]);
    for (const [a, c] of [[-6.8, gx - 0.8], [gx + 0.8, 6.8]] as [number, number][]) {
      b.box(c - a, 2.8, 0.3, white, { at: [(a + c) / 2, 0, YB] });
      b.coping(c - a, 0.3, tile, { at: [(a + c) / 2, 2.8, YB], ridge: P.greyTileLight, curl: false });
    }
    b.box(1.6, 0.4, 0.34, P.jinshanGranite, { at: [gx, 2.3, YB] });
    b.box(1.4, 2.25, 0.08, P.lacquerBlack, { at: [gx, 0, YB] });
    b.tree(b.range(4.5, 5.5), { at: [X(s * 2.8), 0, -10.6], kind: 'round', color: P.leafDark });
    for (let i = 0; i < 3; i++) jar(b, [X(-s * (W / 2 - 0.8)) , 0, -8.2 - i * 0.9], 0.36, tint(P.greyBrickDark, 0.04 * i));
    hebu(b, gx, -16, { boat: b.chance(0.6), dir: s > 0 ? 1 : -1 });
  },
};
