import { P, bays, bracketBandHeight, mix, stoneLantern, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { SIDES, Tri, onSide, pagoda, pagodaLevels, pagodaTop, plankDoors, posts, ringPts, shitomi, stepStones, sugi, type PagodaOpts } from './shared';

const W = 19.0, D = 16.8, HZ = -14.2, HX = -3.4;
const FL = 1.15, H = 3.75;
const br = { size: 0.34, tiers: 1 as const };
const ROOF_Y = FL + H + bracketBandHeight(br) + 0.1;
const PAG_AT: Vec3 = [16.6, 0, 2.5];

const WOOD = mix(P.hinokiAged, P.sugiBoard, 0.35);
const PAGODA: PagodaOpts = {
  w: [4.6, 4.15, 3.7],
  wall: [2.75, 1.7, 1.65],
  over: [2.3, 2.2, 2.15],
  base: 0.95,
  size: 0.34,
  tiers: 2,
  setsPer: 0.5,
  fall: 1.15,
  rise: 2.3,
  finial: 6.2,
  roof: P.hiwada,
  ridge: P.ibushiTileOld,
  bark: true,
  wood: WOOD,
  wallColor: P.shikkuiAged,
  soffit: WOOD,
  windows: 'plain',
  upturn: 0.14,
};
const LV = pagodaLevels(PAGODA);

export const wayoHall: BuildingDef = {
  id: 'wayo-hall',
  name: 'Main hall in the Japanese manner',
  style: 'Kamakura, wayo',
  date: 'c. 1250',
  summary:
    'The two halls of a century before are now one. Under a single great bark roof the images have their sanctuary at the back and the worshippers a wide board floor in front, and a lattice screen divides them. ' +
    'What makes this possible is the hidden roof: the visible slopes are low and gentle, and a second, steeper frame above the ceilings carries the bark and throws off the rain. ' +
    'Columns, straight tie-rails and plain brackets keep to the manner now called Japanese (wayo), while new styles from Song China were being tried at Nara and Kamakura. ' +
    'Such halls belonged to large hill temples of the Tendai school with estates, monks’ lodgings and armed men; Omi keeps more of them than almost any other province.',
  materials: ['cypress, unpainted', 'cypress bark roofing', 'white plaster', 'bronze finial', 'field stones'],
  modelledOn:
    'Saimyo-ji at Kora: the main hall was built with five bays early in the Kamakura period and enlarged to seven soon after; its three-storey pagoda, roofed in cypress bark and about 20 m high, is late Kamakura. The seven-bay hall of Kongorin-ji at Aisho is a near relative: a fitting of its altar is dated 1288, but the hall is now thought to be of the fourteenth century.',
  lookFor: [
    { label: 'One great hip-and-gable roof (irimoya)', note: 'Low, wide and covered with cypress bark; a hidden roof above the ceilings does the work of shedding water.', at: [HX, ROOF_Y + 3.4, HZ + 5.2] },
    { label: 'Swinging lattice shutters (shitomi)', note: 'Seven bays of black lattice close the front at night; by day the upper halves are hooked up under the eave.', at: [HX + 2.9, FL + 1.9, HZ + D / 2 + 1.0] },
    { label: 'Tie-rails (nageshi)', note: 'Straight timbers nailed to the outside of the round columns and binding them together: the quickest sign of the Japanese manner.', at: [HX - W / 2 - 0.2, FL + 2.65, HZ + 3] },
    { label: 'Three-storey pagoda', note: 'Slimmer and less tapering than the pagodas of the seventh century, with bark roofs, deep eaves and a low veranda in place of a stone platform.', at: [PAG_AT[0], LV[1].y0 + 0.9, PAG_AT[2] + 2.3] },
    { label: 'Bronze finial (sorin)', note: 'Nine rings on a mast that runs down inside the tower.', at: [PAG_AT[0] + 0.5, pagodaTop(PAGODA) - 3.5, PAG_AT[2]] },
  ],
  influences: ['wayo'],
  build(b) {
    const wood = WOOD;
    const dark = tint(P.yakisugi, 0.06);
    const white = P.shikkuiAged;
    const rock = P.ishigaki;

    // ---- the main hall
    b.group({ at: [HX, 0, HZ] }, () => {
      const xs = bays([2.6, 2.7, 2.8, 2.8, 2.8, 2.7, 2.6]), zs = bays([2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4]);
      b.box(W + 3.4, 0.22, D + 3.4, rock);
      b.veranda(W, D, 1.5, wood, { only: SIDES, h: FL - 0.05, spacing: 2.6, stones: null, steps: [{ side: '+z', w: 6, kind: 'timber' }] });
      b.box(W - 0.2, FL - 0.2, D - 0.2, tint(P.sugiBoard, -0.18), { at: [0, 0.1, 0] });
      b.box(W, H, D, white, { at: [0, FL, 0] });
      posts(b, ringPts(xs, zs), 0.2, FL, H, wood, 6);
      for (const [y, t] of [[FL, 0.24], [FL + 2.55, 0.22], [FL + H - 0.26, 0.26]]) b.box(W + 0.34, t, D + 0.34, wood, { at: [0, y, 0] });
      for (const s of SIDES) {
        onSide(b, s, W, D, () => {
          const c = (s === '+z' || s === '-z' ? xs : zs).slice(0, -1).map((v, i, a) => (v + (a[i + 1] ?? -a[0])) / 2);
          if (s === '+z') c.forEach((x, i) => shitomi(b, x, FL + 0.26, 2.3, 2.27, dark, i >= 2 && i <= 4));
          else if (s === '-z') {
            plankDoors(b, 0, FL + 0.2, 2.3, 2.3, tint(wood, -0.06), wood);
          } else {
            // the front three bays belong to the worshippers: shutters; the sanctuary behind is walled, with one door
            const order = s === '+x' ? c : [...c].reverse();
            order.forEach((x, i) => {
              if (i < 2) shitomi(b, x, FL + 0.26, 1.95, 2.27, dark);
              else if (i === 2 || i === 5) plankDoors(b, x, FL + 0.2, 1.9, 2.3, tint(wood, -0.06), wood);
            });
          }
        });
      }
      b.bracketBand(W, D, wood, { at: [0, FL + H, 0], ...br, xs, zs: [zs[0], zs[2], zs[5], zs[7]], perBay: 0 });
      b.box(W - 0.1, 0.5, D - 0.1, white, { at: [0, FL + H, 0] });
      b.curvedRoof(W, D, 5.9, P.hiwada, {
        at: [0, ROOF_Y, 0], edge: 0.34, overhang: 2.3, drop: 0.6, sag: 0.3, upturn: 0.16, sweep: 1, gableAt: 0.36, verge: 1.0, hips: false, segs: 4,
        ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.55, ridgeW: 0.42, ridgeColor: P.ibushiTileOld, soffit: wood, barge: wood, bargeH: 0.42, gableGrid: wood, wall: white,
      });
    });
    b.collider(W, D, { at: [HX, 0, HZ] });
    // the warm light of an altar lamp on the veranda by night
    b.light([HX, FL, HZ + D / 2 + 1], 4, 0xffa850);

    // ---- the pagoda, on a little rise of stones to the right of the path
    b.box(8.2, 0.16, 8.2, rock, { at: PAG_AT });
    pagoda(b, PAG_AT, PAGODA);
    b.collider(4.8, 4.8, { at: PAG_AT });

    // ---- the monks' cells: a long low range under a board roof, left of the path
    b.group({ at: [-18.6, 0, 9], rotY: Math.PI / 2 }, () => {
      const w = 16, d = 5.2, h = 2.5, f = 0.55;
      b.box(w, f, d, tint(P.sugiBoard, -0.16));
      b.box(w, h, d, white, { at: [0, f, 0] });
      const xs = bays([4, 4, 4, 4]);
      posts(b, ringPts(xs, [-d / 2, 0, d / 2]), 0.1, 0, f + h, wood, 4);
      b.box(w, 0.1, 1.1, wood, { at: [0, f - 0.12, d / 2 + 0.55] });
      for (const y of [f, f + 1.9, f + h - 0.16]) b.box(w + 0.16, 0.14, d + 0.16, wood, { at: [0, y, 0] });
      for (let i = 0; i < 4; i++) {
        const c = -6 + i * 4;
        b.group({ at: [0, 0, d / 2] }, () => {
          plankDoors(b, c - 0.95, f + 0.12, 1.5, 1.75, tint(wood, -0.05), wood);
          b.lattice(1.5, 1.0, dark, { at: [c + 0.95, f + 0.75, 0], facing: '+z', pattern: 'grid', cells: [5, 3], backing: P.shojiPaper });
        });
      }
      b.gable(w, d, 1.75, P.kokera, { at: [0, f + h, 0], ridge: 'x', overhang: 0.95, thick: 0.12, wall: white });
      b.box(w + 1.9, 0.16, 0.5, P.sugiBoard, { at: [0, f + h + 1.82, 0] });
    });
    b.collider(5.2, 16, { at: [-18.6, 0, 9] });

    // ---- the gate at the head of the path: four posts and a bark roof
    b.group({ at: [0, 0, 26.5] }, () => {
      posts(b, [[-1.7, 0], [1.7, 0]], 0.2, 0, 3.5, wood, 8);
      posts(b, [[-1.7, -1.4], [1.7, -1.4], [-1.7, 1.4], [1.7, 1.4]], 0.13, 0, 3.1, wood, 4);
      b.box(4.4, 0.3, 0.26, wood, { at: [0, 3.2, 0] });
      b.sym((s) => b.box(0.2, 0.22, 3.4, wood, { at: [s * 1.7, 3.0, 0] }));
      b.sym((s) => b.box(0.09, 2.7, 1.45, tint(wood, -0.05), { at: [s * 1.42, 0.12, -0.8] }));
      b.box(3.4, 0.14, 0.5, rock);
      b.curvedRoof(3.8, 3.0, 1.5, P.hiwada, { at: [0, 3.5, 0], form: 'xuanshan', ridge: 'x', edge: 0.22, overhang: 0.9, drop: 0.3, verge: 0.75, sag: 0.25, segs: 2, hips: false, ridgeEnds: 'oni', ridgeH: 0.3, ridgeColor: P.ibushiTileOld, soffit: wood, barge: wood, wall: white });
    });
    // low boundary banks of stone each side of the gate
    b.sym((s) => b.box(17.5, 0.55, 0.9, P.ishigakiMoss, { at: [s * 11.4, 0, 26.5] }));
    b.sym((s) => b.collider(17.5, 0.9, { at: [s * 11.4, 0, 26.5] }));

    // ---- the stone path, moss either side, lanterns, and the cedars of the hill
    const P1: Vec3[] = [];
    for (let i = 0; i < 20; i++) {
      const t = i / 19;
      P1.push([HX * t + (i % 2 ? 0.14 : -0.14), 0, 24.4 - 26.2 * t]);
    }
    stepStones(b, P1, 0.88, rock);
    stepStones(b, [[2, 0, 6.5], [4.2, 0, 7.3], [6.4, 0, 7.9], [8.6, 0, 8], [10.8, 0, 7.8], [13, 0, 7.6], [15, 0, 7.4]], 0.55, rock);
    const M = new Tri();
    for (const [x, z, r] of [[7.5, 16, 5], [-8.5, 14.5, 4.2], [8, 0.5, 4.2]]) {
      const N = 11;
      const p = (j: number): Vec3 => [x + Math.sin((j / N) * 6.283) * r * (0.85 + ((j * 5) % 4) * 0.08), 0.05, z + Math.cos((j / N) * 6.283) * r * 0.8];
      for (let j = 0; j < N; j++) M.tri(p(j), p(j + 1), [x, 0.16, z]);
    }
    M.put(b, P.moss);
    for (const s of [1, -1]) stoneLantern(b, 'kasuga', [HX + s * 4.6, 0, -1.8], { h: 2.1, lit: true });
    const trees: [number, number, number][] = [[-21, -28.5, 16], [-13.5, -29.5, 15], [-4, -29.8, 17], [6, -29, 15], [14, -26, 17], [21, -29, 15], [20.5, -18.5, 16], [13.8, -12, 14], [-21.5, -20, 15], [-21, -9, 14], [21.8, 14.5, 14], [21.5, 28.5, 12], [-10, 21.5, 12]];
    for (const [x, z, h] of trees) sugi(b, [x, 0, z], h * b.range(0.93, 1.07));
    for (const [x, z] of [[8.5, 14.5], [-9.2, 5]]) {
      b.cyl(0.12, 2.4, P.bark, { at: [x, 0, z], segs: 5 });
      b.blob(1.7, P.leafAutumn, { at: [x, 3.1, z], stretch: [1.3, 0.75, 1.2] });
    }
  },
};
