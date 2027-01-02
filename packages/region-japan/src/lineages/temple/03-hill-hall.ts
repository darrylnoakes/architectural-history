import { P, bays, bracketBandHeight, mix, stoneLantern, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { SIDES, Tri, onSide, plankDoors, posts, ringPts, shitomi, stepStones, sugi, type Side } from './shared';

/** Height of the bank the hall stands on: flat ground in front, a steep slope from z = 0, a shelf 3.4 m up behind. */
const TOP = 3.4;
const ss = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};
const bank = (x: number, z: number) => TOP * ss((-0.5 - z) / 8.5) * ss((23.4 - Math.abs(x)) / 5.5) * ss((z + 31.6) / 4.6);

const F = 4.3; // floor level of both halls
const SW = 14.4, SD = 8.8, SZ = -14.6; // the sanctuary
const WW = 14.4, WD = 7.6, WZ = -4.2; // the worshippers' hall
const VER = 1.35;

export const hillHall: BuildingDef = {
  id: 'hill-hall',
  name: 'Mountain temple hall',
  style: 'Heian, esoteric Buddhism',
  date: 'c. 1096',
  summary:
    'Most temples of the plain are gone, and the new ones, of the esoteric schools of Mount Hiei and Mount Koya, stand among trees and rocks on the hills. ' +
    'Nothing is levelled into a courtyard: the sanctuary sits on a shelf in the slope and a second hall for worshippers stands before it, its floor carried out over the drop on tall posts. ' +
    'Almost everything continental has been made over. The floor is boarded and raised, a veranda runs round it, the timber is bare, lattice shutters take the place of doors, and the roof is of cypress bark. ' +
    'People came here from the capital on pilgrimage and stayed the night; ladies of the court describe such visits to Ishiyama in their diaries.',
  materials: ['cypress, unpainted', 'cypress bark roofing', 'white plaster', 'field stones and living rock'],
  modelledOn:
    'The sanctuary follows the main hall of Ishiyama-dera, Otsu, rebuilt in 1096 after a fire of 1078 and the oldest building in the prefecture: a broad hipped hall under cypress bark among outcrops of rock. Its front hall on posts was renewed in 1602, so ours is drawn freely in the manner of the late Heian period, as a separate hall in front (narabi-do), and the whole is much reduced.',
  lookFor: [
    { label: 'Floor over the drop (kake-zukuri)', note: 'Tall posts tied by rails run down to stones on the slope and carry the front hall out level with the sanctuary behind.', at: [4.8, 2.2, WZ + WD / 2 + 1.3] },
    { label: 'Cypress-bark roof (hiwadabuki)', note: 'Thin strips of bark laid in hundreds of courses and held with bamboo pegs, with a thick rounded edge; it lasts thirty or forty years.', at: [3, F + 6.2, WZ + 1.6] },
    { label: 'Lattice shutters (shitomi)', note: 'Heavy lattice boards in two halves: the upper is swung up and hooked under the eave, the lower lifted out.', at: [0, F + 2.0, WZ + WD / 2 + 0.7] },
    { label: 'Two halls under two roofs', note: 'The images have the back hall, the worshippers the front one; later the two were put under a single great roof.', at: [7.6, F + 3.5, (SZ + WZ) / 2 + 0.2] },
    { label: 'Abbot’s hut', note: 'A small house of posts and boards with a roof of split boards: the clergy lived much more simply than the images.', at: [17.6, TOP + 2.0, -17.6] },
  ],
  influences: ['wayo'],
  build(b) {
    const wood = b.pick([P.hinokiAged, tint(P.hinokiAged, -0.04)]);
    const dark = tint(P.sugiBoard, -0.05);
    const bark = P.hiwada;
    const white = P.shikkuiAged;

    // ---- the bank, and the rocks that break out of it
    const rock = P.ishigaki;
    b.solid(() => {
      const G = new Tri();
      const nx = 18, nz = 12;
      const gx = (i: number) => -23.6 + (47.2 * i) / nx, gz = (j: number) => -31.8 + (32.4 * j) / nz;
      const at = (i: number, j: number): Vec3 => [gx(i), bank(gx(i), gz(j)) + 0.02, gz(j)];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) G.quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j));
      G.put(b, mix(P.moss, P.grass, 0.2));
      for (const [x, z, r] of [[-11, -4.6, 1.9], [-13.6, -6.6, 1.5], [-9.6, -2.2, 1.1], [10.6, -7.4, 1.6], [-5.4, -5.6, 1.4], [2.4, -5.2, 1.3], [-17, -9.6, 1.6], [6.6, -3.6, 0.9]]) {
        b.blob(r, tint(rock, ((x * 7) % 5) * 0.012 - 0.03), { at: [x, bank(x, z) + r * 0.15, z], stretch: [1.2, 0.9, 0.9], detail: 0, rotY: x });
      }
    });

    const roof = { form: 'hip' as const, edge: 0.3, sag: 0.3, upturn: 0.14, sweep: 1, hips: false, segs: 3, ridgeEnds: 'oni' as const, ridgeForm: 'noshi' as const, ridgeH: 0.42, ridgeColor: P.ibushiTileOld, soffit: wood };

    // ---- the sanctuary, on low posts on the shelf: five bays by four, doors in front, walls behind
    const sx = bays([2.8, 2.9, 3.0, 2.9, 2.8]), sz = bays([2.2, 2.2, 2.2, 2.2]);
    const sH = 3.9;
    b.group({ at: [0, 0, SZ] }, () => {
      posts(b, ringPts(sx, sz), 0.2, TOP - 0.6, F + sH - TOP + 0.6, wood, 6);
      b.box(SW + 2.1, 0.16, SD + 2.1, wood, { at: [0, F - 0.16, 0] });
      b.box(SW - 0.1, F - TOP + 0.3, SD - 0.1, dark, { at: [0, TOP - 0.3, 0] });
      b.box(SW, sH, SD, white, { at: [0, F, 0] });
      for (const y of [F, F + 2.5, F + sH - 0.24]) b.box(SW + 0.32, y === F + 2.5 ? 0.18 : 0.24, SD + 0.32, wood, { at: [0, y, 0] });
      for (const s of SIDES) {
        onSide(b, s, SW, SD, () => {
          if (s === '+z') for (const x of [-5.75, -2.95, 0, 2.95, 5.75]) shitomi(b, x, F + 0.24, 2.4, 2.24, dark);
          else if (s === '-z') plankDoors(b, 0, F + 0.2, 2.3, 2.3, tint(wood, -0.06), wood);
          else {
            const k = s === '+x' ? -1 : 1;
            plankDoors(b, k * 3.3, F + 0.2, 1.7, 2.3, tint(wood, -0.06), wood);
          }
        });
      }
      const br = { size: 0.32, tiers: 1 as const, xs: sx, zs: [sz[0], 0, sz[4]], perBay: 0 };
      b.bracketBand(SW, SD, wood, { at: [0, F + sH, 0], ...br, only: ['+z', '+x', '-x'] });
      b.curvedRoof(SW, SD, 3.9, bark, { at: [0, F + sH + bracketBandHeight(br) + 0.1, 0], ...roof, overhang: 2.1, drop: 0.55, ridgeLen: 7.6 });
    });
    b.collider(SW, SD, { at: [0, 0, SZ] });

    // ---- the link between the two halls
    const zf = WZ - WD / 2, zb = SZ + SD / 2;
    b.box(WW, 0.16, zf - zb + 0.3, wood, { at: [0, F - 0.16, (zf + zb) / 2] });

    // ---- the worshippers' hall on its posts: open front and sides behind swung-up shutters
    const wx = bays([2.8, 2.9, 3.0, 2.9, 2.8]), wz = bays([2.5, 2.6, 2.5]);
    const wH = 2.9;
    b.group({ at: [0, 0, WZ] }, () => {
      posts(b, ringPts(wx, wz), 0.17, F, wH, wood, 6);
      b.box(WW + 2 * VER, 0.18, WD + 2 * VER, wood, { at: [0, F - 0.18, 0] });
      // the space inside, seen as shadow behind the raised shutters
      b.box(WW - 0.3, wH, WD - 0.3, tint(P.sugiBoard, -0.2), { at: [0, F, 0] });
      for (const y of [F, F + 2.2, F + wH - 0.22]) b.box(WW + 0.26, y === F + 2.2 ? 0.16 : 0.2, WD + 0.26, wood, { at: [0, y, 0] });
      const high = new Tri();
      for (const s of [1, -1]) {
        high.box(-WW / 2, WW / 2, F + 2.3, F + wH, s * (WD / 2) - 0.05, s * (WD / 2) + 0.05, false);
        high.box(s * (WW / 2) - 0.05, s * (WW / 2) + 0.05, F + 2.3, F + wH, -WD / 2, WD / 2, false);
      }
      high.put(b, white);
      onSide(b, '+z', WW, WD, () => [-5.75, -2.95, 0, 2.95, 5.75].forEach((x, i) => shitomi(b, x, F + 0.2, 2.5, 2.0, dark, i > 0 && i < 4)));
      for (const s of ['+x', '-x'] as Side[]) onSide(b, s, WW, WD, () => [-2.55, 0, 2.55].forEach((x, i) => shitomi(b, x, F + 0.2, 2.2, 2.0, dark, i === 1)));
      // the substructure: tall posts on stones, tied by rails run through them
      const px = [-WW / 2 - VER + 0.25, ...wx.slice(1, -1), WW / 2 + VER - 0.25];
      const pz = [WD / 2 + VER - 0.25, 1.2, -2.4];
      const S = new Tri();
      const foot = (x: number, z: number) => Math.max(0, bank(x, z + WZ) - 0.25);
      for (const z of pz) for (const x of px) {
        const y = foot(x, z);
        S.box(x - 0.15, x + 0.15, y, F - 0.18, z - 0.15, z + 0.15, false);
      }
      for (const y of [1.15, 2.5, F - 0.42]) S.box(px[0] - 0.35, px[5] + 0.35, y, y + 0.2, pz[0] - 0.08, pz[0] + 0.08);
      for (const y of [2.5, F - 0.42]) for (const x of px) S.box(x - 0.08, x + 0.08, y, y + 0.2, pz[2], pz[0] + 0.45);
      S.put(b, wood);
      const st = new Tri();
      for (const x of px) st.box(x - 0.36, x + 0.36, -0.1, 0.16, pz[0] - 0.36, pz[0] + 0.36);
      st.put(b, rock);
      // the railing of the veranda, open at the back corner on the right where the steps arrive
      const R = new Tri();
      const ex = WW / 2 + VER - 0.08, ez = WD / 2 + VER - 0.08;
      for (const [y0, y1] of [[0.12, 0.18], [0.42, 0.47], [0.72, 0.8]]) {
        R.box(-ex - 0.2, ex + 0.2, F + y0, F + y1, ez - 0.04, ez + 0.04);
        R.box(-ex - 0.04, -ex + 0.04, F + y0, F + y1, -ez, ez + 0.2);
        R.box(ex - 0.04, ex + 0.04, F + y0, F + y1, -ez + 2.3, ez + 0.2);
      }
      for (const x of [-ex, -5.1, -1.7, 1.7, 5.1, ex]) R.box(x - 0.05, x + 0.05, F, F + 0.8, ez - 0.05, ez + 0.05);
      for (const z of [-1.4, 1.6]) for (const s of [1, -1]) R.box(s * ex - 0.05, s * ex + 0.05, F, F + 0.8, z - 0.05, z + 0.05);
      R.put(b, wood);
      b.curvedRoof(WW, WD, 3.1, bark, { at: [0, F + wH + 0.1, 0], ...roof, overhang: 1.95, drop: 0.5, ridgeLen: 8.2 });
    });
    b.deck(WW + 2 * VER, WD + 2 * VER, F, { at: [0, 0, WZ] });

    // ---- the way up: stones across the level ground, then steps up the bank to the right end of the veranda
    const path: Vec3[] = [];
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const x = 1.0 + 11.5 * ss(t * 1.15), z = 30 - 29.5 * t;
      path.push([x + (i % 2 ? 0.25 : -0.25), 0, z]);
    }
    stepStones(b, path, 0.62, rock);
    const n = 9;
    const S = new Tri();
    for (let i = 0; i < n; i++) {
      const z = -0.4 - i * 0.85, y = (TOP * (i + 1)) / n;
      S.box(11.6, 14.0, y - 0.6, y, z - 0.95, z);
      b.deck(2.4, 0.95, y, { at: [12.8, 0, z - 0.45] });
    }
    S.put(b, rock);
    b.stairs(2.0, F - TOP, 1.2, 3, wood, { at: [9.1, TOP - 0.02, -7.7], rotY: Math.PI / 2 });
    b.deck(4.4, 5.5, TOP, { at: [12.2, 0, -10] });
    // the bank is too steep to walk up elsewhere
    b.collider(11.2, 14, { at: [18.6, 0, -9 - 2] });
    b.collider(15, 18, { at: [-16.3, 0, -12] });

    // ---- the abbot's hut on the shelf, under split boards held down with poles
    b.group({ at: [17.6, TOP, -19.5] }, () => {
      const w = 5.2, d = 3.8, h = 2.1;
      b.raisedFloor(w, d, 0.45, wood, { square: true, r: 0.07, xs: [-w / 2 + 0.1, 0, w / 2 - 0.1], zs: [-d / 2 + 0.1, d / 2 - 0.1] });
      b.box(w - 0.1, h, d - 0.1, P.sugiBoard, { at: [0, 0.45, 0] });
      b.lattice(1.5, 1.25, dark, { at: [-1.2, 0.75, d / 2 - 0.05], facing: '+z', pattern: 'grid', cells: [5, 4], backing: P.shojiPaper });
      b.panel(1.0, 1.7, dark, { at: [1.1, 0.45, d / 2 - 0.05], facing: '+z' });
      b.box(w, 0.1, 0.9, wood, { at: [0, 0.35, d / 2 + 0.45] });
      b.gable(w, d, 1.35, P.kokera, { at: [0, 0.45 + h, 0], ridge: 'x', overhang: 0.75, thick: 0.08, wall: P.sugiBoard });
      for (const s of [1, -1]) for (const k of [0.35, 0.9]) {
        const z = s * k * (d / 2 + 0.4), y = 0.45 + h + 1.35 * (1 - Math.abs(z) / (d / 2)) + 0.12;
        b.box(w + 1.4, 0.07, 0.07, dark, { at: [0, y, z] });
      }
    });

    // ---- at the foot: a well-kept level with a lantern, a basin fed from the rock, and the wood
    stoneLantern(b, 'kasuga', [-2.4, 0, 8.5], { h: 1.9, lit: true });
    b.box(1.5, 0.6, 0.9, rock, { at: [6.4, 0, 13] });
    b.box(1.2, 0.02, 0.6, P.water, { at: [6.4, 0.6, 13] });
    const trees: [number, number, number][] = [[-20.5, -14, 13], [-17, -20.5, 15], [-20, -26, 14], [-11, -25.5, 15], [12.5, -26, 14], [21, -26.5, 13], [21.2, -11, 12], [-15.5, 3, 13], [-20.5, 9, 14], [-18, 20, 12], [19.5, 3.5, 13], [20.5, 14, 14], [20.5, 26, 12], [-12, 27.5, 11]];
    for (const [x, z, h] of trees) sugi(b, [x, bank(x, z) - 0.1, z], h * b.range(0.92, 1.08));
    // a few maples among the cedars
    for (const [x, z, h] of [[-13.5, 12, 5.5], [13.5, 19, 5]]) b.blob(h * 0.34, P.leaf, { at: [x, h * 0.62, z], stretch: [1.3, 0.75, 1.2], detail: 1 }), b.cyl(0.13, h * 0.5, P.bark, { at: [x, 0, z], segs: 5 });
  },
};
