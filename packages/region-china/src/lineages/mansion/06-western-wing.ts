import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { MERCHANT, PLAN, broadTree, dividingWall, gardenWalls, merchantFront, mingGarden, paving, theatreCourt, wallX, wallZ } from './shared';

/**
 * The Western house behind the halls: two storeys of red brick with white dressings, a deep veranda
 * of two storeys on arcades across the south front, French windows, cast-iron railings and balconies,
 * a hipped roof of Chinese tiles with brick chimneys.
 */
function westernHouse(b: Builder): void {
  const brick = b.pick([P.brickShikumenRed, tint(P.brickShikumenRed, -0.03), P.brickRed]);
  const trim = P.shanghaiPlaster;
  const iron = P.castIron;
  const x = 11.2;
  const W = 12.4;
  const z0 = -20.6; // back wall
  const z1 = -10.8; // front wall, behind the veranda
  const D = z1 - z0;
  const zc = (z0 + z1) / 2;
  const vd = 2.8; // veranda depth
  const zv = z1 + vd;
  const base = 0.6;
  const g = 4.2; // ground storey
  const f = 3.9; // upper storey
  const H = base + g + f;

  // ---- the plinth, the block, string courses
  b.box(W + 0.3, base, D + vd + 0.3, P.jinshanGranite, { at: [x, 0, zc + vd / 2] });
  b.box(W, H - base, D, brick, { at: [x, base, zc] });
  b.box(W + 0.12, 0.2, D + 0.12, trim, { at: [x, base + g - 0.1, zc] });
  b.box(W + 0.24, 0.3, D + 0.24, trim, { at: [x, H - 0.3, zc] });
  // coloured tiles on the veranda floor, in a chequer of two colours
  b.box(W - 0.4, 0.03, vd - 0.3, mix2(P.terracotta, P.cream), { at: [x, base, z1 + vd / 2] });
  for (let i = 0; i < 6; i++) b.box(0.9, 0.035, vd - 0.9, tint(P.terracotta, -0.08), { at: [x - W / 2 + 1.2 + i * 2.0, base, z1 + vd / 2] });

  // ---- the two-storey veranda across the front: brick arcade below, columns and iron railing above
  b.archWall(W, g, 0.45, brick, { at: [x, base, zv], openings: 5, openW: 1.7, openH: 3.2, shape: 'round' });
  b.box(W + 0.2, 0.25, vd + 0.45, trim, { at: [x, base + g - 0.25, z1 + vd / 2 + 0.1] });
  for (let i = 0; i <= 5; i++) {
    const px = x - W / 2 + 0.25 + (i * (W - 0.5)) / 5;
    b.column(0.18, f - 0.3, trim, { at: [px, base + g, zv], order: 'tuscan' });
  }
  b.box(W + 0.2, 0.06, 0.08, iron, { at: [x, base + g + 1.0, zv] });
  b.box(W, 0.9, 0.03, iron, { at: [x, base + g + 0.1, zv], jitter: false });
  for (let i = 0; i < 24; i++) b.box(0.03, 0.9, 0.06, iron, { at: [x - W / 2 + 0.25 + (i * (W - 0.5)) / 23, base + g + 0.1, zv + 0.04], jitter: false });
  b.box(W + 0.3, 0.3, vd + 0.5, trim, { at: [x, H - 0.3, z1 + vd / 2 + 0.1] });
  b.collider(W + 0.3, D + vd + 0.3, { at: [x, 0, zc + vd / 2] });
  b.deck(W, vd, base, { at: [x, 0, z1 + vd / 2] });

  // ---- tall French windows under the veranda, glazed in small panes
  for (const y of [base, base + g]) {
    for (let i = 0; i < 5; i++) {
      const px = x - W / 2 + 1.24 + (i * (W - 2.48)) / 4;
      b.window(1.3, 2.9, { at: [px, y + 0.1, z1], facing: '+z', frame: P.white, glass: P.windowDark, bars: [2, 4], border: 0.1 });
    }
  }
  // the side and back walls: tall sash windows with segmental heads and white keystones
  const side = (face: '+x' | '-x' | '-z', at: (u: number) => [number, number], n: number, len: number) => {
    for (const y of [base + 0.7, base + g + 0.6]) {
      for (let i = 0; i < n; i++) {
        const u = -len / 2 + ((i + 0.5) * len) / n;
        const [wx, wz] = at(u);
        b.window(1.1, 2.3, { at: [wx, y, wz], facing: face, frame: P.white, glass: P.windowDark, bars: [2, 3], shape: 'segmental' });
        const k = face === '-z' ? [0, -0.05] : face === '+x' ? [0.05, 0] : [-0.05, 0];
        b.box(face === '-z' ? 1.5 : 0.1, 0.22, face === '-z' ? 0.1 : 1.5, trim, { at: [wx + k[0], y + 2.38, wz + k[1]] });
      }
    }
  };
  side('+x', (u) => [x + W / 2, zc + u], 3, D);
  side('-x', (u) => [x - W / 2, zc + u], 3, D);
  side('-z', (u) => [x + u, z0], 4, W);
  // cast-iron balconies on the upper side windows facing the garden and the lane
  for (const sd of [1, -1]) {
    const bx = x + sd * (W / 2 + 0.45);
    b.box(0.9, 0.12, 1.8, trim, { at: [bx, base + g + 0.45, zc] });
    b.box(0.04, 0.9, 1.8, iron, { at: [bx + sd * 0.43, base + g + 0.57, zc], jitter: false });
    b.box(0.86, 0.9, 0.04, iron, { at: [bx, base + g + 0.57, zc - 0.88], jitter: false });
    b.box(0.86, 0.9, 0.04, iron, { at: [bx, base + g + 0.57, zc + 0.88], jitter: false });
  }

  // ---- a hipped roof of Chinese tiles over the house and its veranda, and two chimneys
  b.hip(W + 1.2, D + vd + 1.2, 3.2, P.greyTile, { at: [x, H, zc + vd / 2] });
  b.sym((sd) => b.chimney(0.7, 2.6, 0.7, brick, { at: [x + sd * 3.2, H + 0.8, zc - 1.6] }));
  // steps up to the veranda
  b.stairs(2.4, base, 1.2, 4, P.jinshanGranite, { at: [x, 0, zv + 0.6] });
}

/** A blend of two colours, without importing `mix` into this file twice. */
function mix2(a: number, c: number): number {
  return tint(a === c ? a : a, 0.08);
}

export const westernWing: BuildingDef = {
  id: 'western-wing',
  name: 'Silk magnate’s house with a Western wing',
  style: 'Late Qing, Chinese and Western',
  date: 'c. 1899',
  summary:
    'The fortunes of the late nineteenth century were made in raw silk sold to the foreign firms of Shanghai. A silk magnate keeps the Chinese halls at the front for ceremony and family rites, and behind them builds a house in the Western manner of the Shanghai concessions: two storeys of red brick with white dressings, deep verandas on arcades, tall French windows, cast-iron railings, coloured tiles on the floors. ' +
    'Window glass appears here for the first time in the lineage. ' +
    'Seen from the street nothing has changed: the blank white wall and the black gate still hide everything.',
  materials: ['red brick', 'plaster dressings', 'window glass', 'cast iron', 'coloured floor tiles', 'grey clay tiles', 'whitewashed brick and timber halls'],
  modelledOn:
    'The house of Zhang Shiming (the Yide Tang), Nanxun, built from 1899 to about 1905 for a grandson of the silk and salt merchant Zhang Songxian: Chinese halls in front and Western-style buildings with imported fittings behind. Much reduced; the Western house here is generic',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Two-storey veranda', note: 'A deep veranda on brick arches below and columns above, the colonial house of the treaty ports, built for shade in a hot summer.', at: [11.2, 4.5, -7.9] },
    { label: 'French windows', note: 'Tall glazed doors of small panes opening on the veranda: glass, imported or from Shanghai, is new here.', at: [8.9, 2.2, -10.7] },
    { label: 'Cast-iron balcony', note: 'Railings of cast iron, a material that came with the foreign firms.', at: [17.9, 5.6, -15.7] },
    { label: 'The Chinese halls kept in front', note: 'The gate-room, sedan hall and main hall of the old house still face the street, with the carved brick gate-towers.', at: [11.2, 8.4, 0.6] },
  ],
  build(b) {
    const { DIV, LANE, X1, Z0, HOUSE_H } = PLAN;
    mingGarden(b, { waterPavilion: false, frontPlanting: false, frontWalk: false, belvedere: false });
    gardenWalls(b);
    merchantFront(b);
    theatreCourt(b);
    westernHouse(b);
    // the walls of the rear part: the dividing wall with its leak windows, the lane wall, the back wall
    dividingWall(b, [[Z0, MERCHANT.WALL_B]], [0, 0]);
    wallZ(b, Z0, MERCHANT.WALL_B, LANE, HOUSE_H);
    wallX(b, DIV - 0.18, X1 + 0.18, Z0, HOUSE_H);
    b.collider(0.4, MERCHANT.WALL_B - Z0, { at: [LANE, 0, (Z0 + MERCHANT.WALL_B) / 2] });
    b.collider(X1 - DIV, 0.4, { at: [(X1 + DIV) / 2, 0, Z0] });
    paving(b, DIV + 0.18, LANE - 0.18, -7.6, -5.0, P.jinshanGranite);
    broadTree(b, 6.6, 0, -22.6, 5.5, P.leaf);
    broadTree(b, 16.0, 0, -22.4, 4.8, P.leafDark);
  },
};
