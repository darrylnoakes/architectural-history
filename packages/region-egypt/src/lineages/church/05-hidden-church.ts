import { P, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { cross, smallDome } from './shared';

export const hiddenChurch: BuildingDef = {
  id: 'hidden-church',
  name: 'The church of the Coptic quarter',
  style: 'Ottoman-period Coptic',
  date: 'c. AD 1780',
  summary:
    'From the lane there is only a tall blank wall and a low door. Behind it lie a small court and a square hall on brick piers, roofed with twelve little domes of brick: nine over the congregation and three over the altars at the east end. ' +
    'Many small domes need no timber and no skill beyond that of the local mason, and any one can be repaired by itself. ' +
    'Under Ottoman rule a new church needed official leave, and repairs too were often made quietly; Copts were merchants, scribes and craftsmen in the town and paid for the work themselves. There is no tower and no bell.',
  materials: ['fired brick piers and domes', 'mud brick and mud plaster', 'limewash', 'turned and inlaid wood'],
  modelledOn:
    'The many-domed churches of Naqada, Akhmim and Esna and the monasteries near them, most of which are hard to date because they were rebuilt again and again. The village church of Abu Seifein near Naqada has a wooden screen that a study of 2022 calls the oldest dated one in Upper Egypt. The court and the arrangement of rooms are generic.',
  revisions: [
    { year: 1870, note: 'A small bell-cote has been added over the door. An Ottoman reform decree of 1856 promised Christians equality and set out how churches could be repaired and built, and in time churches put up bells.' },
  ],
  lookFor: [
    { label: 'Blank street wall', note: 'Nothing on the lane says church, except a small cross of brick over the door. Houses of the quarter turned the same blank face to the street.', at: [5.4, 4.2, 13.1] },
    { label: 'Bell-board', note: 'A plank of wood struck with a mallet to call people to prayer. It hangs inside the court, not over the street.', at: [-6.6, 3.1, 8.0] },
    { label: 'Twelve domes', note: 'Each covers one square bay about 5 metres wide. Short pottery tubes in their crowns let in light and air.', at: [-1.7, 8.0, 0.2] },
    { label: 'Sanctuary screen', note: 'Wood inlaid with small pieces in patterns of crosses and stars hides the three altars. Its doors are opened during the service.', at: [-1.7, 2.9, -6.2] },
    { label: 'Women’s gallery', note: 'A loft at the west end behind a lattice, with its own stair from the court.', at: [-1.7, 4.7, 4.1] },
  ],
  build(b) {
    const cut = b.cutaway;
    const mud = P.mudPlasterNile, white = mix(P.limewashNile, P.mudPlasterNile, 0.12), brick = mix(P.romanBrickEgypt, P.mudPlasterNile, 0.25);
    // the church proper: three bays wide and four deep, with a strip of rooms along its +X side
    const CXh = -1.7, bay = 5, W = 16, z0 = -12.7, D = 20.2, zf = z0 + D, h = 5.6, t = 0.7;
    const xs = [-bay, 0, bay].map((x) => CXh + x), zs = [0, 1, 2, 3].map((i) => z0 + 0.35 + bay * (i + 0.48));

    // ---- outer walls
    for (const [w, d, x, z, hh] of [[W, t, CXh, z0 + t / 2, h + 0.7], [t, D, CXh - W / 2 + t / 2, z0 + D / 2, h + 0.7], [t, D, CXh + W / 2 - t / 2, z0 + D / 2, h + 0.7]] as const) b.box(w, hh, d, mud, { at: [x, 0, z], jitter: false });
    // the wall to the court, whitewashed, with the men's door in the middle
    b.archWall(W - 2 * t, h + 0.7, t, white, { at: [CXh, 0, zf - t / 2], openings: 1, openW: 1.7, openH: 2.7, jitter: false });
    b.box(1.7, 2.7, 0.1, P.mashrabiyaWood, { at: [CXh, 0, zf - 0.45], jitter: false });
    for (const s of [1, -1]) b.panel(0.6, 0.9, tint(mud, -0.42), { at: [CXh + s * 4.6, 3.3, zf], shape: 'round', depth: 0.03 });
    // three shallow half-domes of the altars do not show outside, only slits in the back wall
    for (const x of xs) b.panel(0.3, 0.8, tint(mud, -0.42), { at: [x, 3.6, z0], facing: '-z', depth: 0.03 });
    for (const z of zs) b.panel(0.4, 0.5, tint(mud, -0.42), { at: [CXh - W / 2, 4.4, z], facing: '-x', depth: 0.03 });

    // ---- the roof and its domes. Opened, six of the nine over the hall are left off
    const dome = (x: number, z: number, r: number, drum: number) => {
      b.cyl(r * 1.1, drum, white, { at: [x, h + 0.25, z], segs: 8, rotY: Math.PI / 8, jitter: false });
      smallDome(b, r, r * 0.82, white, [x, h + 0.25 + drum, z], 12, 4);
      b.cyl(0.14, 0.26, P.terracotta, { at: [x, h + 0.2 + drum + r * 0.82, z], segs: 5, jitter: false });
    };
    b.box(W - 1.4, 0.25, cut ? bay + 0.3 : D - 1.4, tint(mud, 0.03), { at: [CXh, h, cut ? z0 + 0.7 + bay / 2 + 0.15 : z0 + D / 2], jitter: false });
    xs.forEach((x, i) => zs.forEach((z, j) => {
      if (cut && j > 0) return;
      const mid = i === 1;
      dome(x, z, j === 0 ? (mid ? 2.15 : 1.9) : mid && j === 1 ? 2.2 : 1.95, j === 0 && mid ? 0.95 : mid && j === 1 ? 0.8 : 0.5);
    }));
    cross(b, 0.7, P.cedarMast, [CXh, h + 2.95, zs[0]]);

    if (cut) {
      // ---- the hall: brick piers and round arches both ways, whitened
      const px = [CXh - bay / 2, CXh + bay / 2], pz = [1, 2, 3].map((i) => z0 + 0.35 + bay * (i - 0.02));
      for (const z of pz) b.archWall(W - 2 * t, h, 0.7, white, { at: [CXh, 0, z], openings: 3, openW: 3.9, openH: 4.7, jitter: false });
      for (const x of px) for (const [a, c] of [[pz[0], pz[1]], [pz[1], pz[2]], [pz[2], zf - t]] as const) {
        b.archWall(c - a - 0.35, h, 0.66, white, { at: [x, 0, (a + c) / 2], facing: '+x', openings: 1, openW: 3.7, openH: 4.7, jitter: false });
      }
      for (const x of px) for (const z of pz) b.box(1.02, 1.1, 1.02, brick, { at: [x, 0, z], jitter: false });
      b.box(W - 1.4, 0.05, D - 1.4, tint(P.thebanLimestone, -0.05), { at: [CXh, 0, z0 + D / 2], jitter: false });
      // the screen of the three sanctuaries
      const wood = P.mashrabiyaWood, sz = pz[0] + 0.42;
      for (const x of xs) {
        b.box(3.9, 2.7, 0.14, wood, { at: [x, 0.05, sz], jitter: false });
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
          const u = [-1.55, -0.98, 0.98, 1.55][i];
          b.panel(0.42, 0.95, tint(wood, 0.16), { at: [x + u, 0.35 + j * 1.1, sz + 0.07], depth: 0.02 });
          b.panel(0.2, 0.2, P.stuccoIvory, { at: [x + u, 0.72 + j * 1.1, sz + 0.09], depth: 0.015 });
        }
        b.panel(1.1, 2.0, P.reliefRed, { at: [x, 0.05, sz + 0.07], shape: 'round', depth: 0.02 });
        cross(b, 0.55, tint(wood, -0.05), [x, 2.7, sz]);
        b.box(1.1, 1, 1.1, white, { at: [x, 0, zs[0] - 0.4], jitter: false });
      }
      // the women's gallery over the west bays, behind its lattice
      const gz = pz[2] + 0.2, gd = zf - t - gz;
      b.box(W - 1.4, 0.2, gd, P.palmLog, { at: [CXh, 3, gz + gd / 2], jitter: false });
      for (const x of xs) b.lattice(3.8, 1.35, wood, { at: [x, 3.2, gz - 0.62], facing: '-z', pattern: 'diamond', cells: [9, 3], backing: null });
      // mats, a lectern, hanging lamps
      b.loose(() => b.box(4.2, 0.04, 6.6, P.reedMat, { at: [CXh, 0.05, -2.4], jitter: false }));
      b.loose(() => b.box(0.6, 1.2, 0.5, wood, { at: [CXh + 1.5, 0.05, -5], jitter: false }));
      b.loose(() => {
        for (const x of xs) {
          b.cyl(0.14, 0.24, P.windowLit, { at: [x, 2.9, sz + 0.7], segs: 6, rTop: 0.2, jitter: false });
          b.box(0.03, 2.4, 0.03, wood, { at: [x, 3.1, sz + 0.7], jitter: false });
          b.light([x, 0.1, sz + 1.2], 2.4, 0xffb060);
        }
      });
    }

    // ---- the rooms along the side: baptistery at the east, then the stair to the gallery and the priest's room
    const ax = 8, aw = 3.4;
    b.box(aw, 4.1, 13.5, tint(mud, -0.02), { at: [ax, 0, z0 + 6.75], jitter: false });
    b.mudRoof(aw, 13.4, mud, { at: [ax, 4.1, z0 + 6.75], parapet: 0.45, only: ['+x'], spacing: 0.95 });
    smallDome(b, 1.25, 1, white, [ax, 4.3, z0 + 1.9], 10, 3);
    for (const z of [-9, -4.4, -1]) b.panel(0.4, 0.5, tint(mud, -0.42), { at: [ax + aw / 2, 3, z], facing: '+x', depth: 0.03 });
    b.stairs(1.3, 3.4, 5.4, 12, mud, { at: [ax - 0.5, 0, z0 + 16.2] });
    b.box(1.3, 3.4, 1, mud, { at: [ax - 0.5, 0, z0 + 13.0], jitter: false });
    b.panel(0.85, 1.75, P.mashrabiyaWood, { at: [CXh + W / 2, 3.4, z0 + 13.1], facing: '+x', depth: 0.05 });

    // ---- the court and the wall to the lane
    const zl = 12.7, H = 5.4;
    b.box(19.6, H, 0.7, mud, { at: [0, 0, zl - 0.35], jitter: false });
    b.box(0.6, H - 0.6, zl - zf - 0.3, mud, { at: [-9.4, 0, (zl + zf) / 2 - 0.15], jitter: false });
    b.box(0.6, H - 0.6, zl - z0 - 13.8, mud, { at: [9.45, 0, (zl + z0 + 13.5) / 2 - 0.15], jitter: false });
    b.box(19.7, 0.16, 0.8, tint(mud, 0.05), { at: [0, H, zl - 0.35], jitter: false });
    b.box(18, 0.04, 4.8, tint(mud, -0.05), { at: [0, 0, 9.9], jitter: false });
    const dx = -4.6;
    b.panel(1.7, 2.35, tint(brick, 0.02), { at: [dx, 0, zl], depth: 0.08 });
    b.panel(0.95, 1.7, P.cedarMast, { at: [dx, 0, zl], shape: 'segmental', depth: 0.13 });
    b.panel(0.12, 0.5, tint(brick, -0.1), { at: [dx, 2.62, zl], depth: 0.05 });
    b.panel(0.4, 0.12, tint(brick, -0.1), { at: [dx, 2.84, zl], depth: 0.06 });
    b.box(1.6, 0.42, 0.45, mud, { at: [dx + 2, 0, zl + 0.05], jitter: false });
    b.box(1.4, 0.2, 1, tint(mud, -0.03), { at: [dx, 0, zl - 1.1], jitter: false });
    // two wooden spouts and patches where the plaster has been renewed: the wall is otherwise blank
    b.panel(4.4, 1.5, tint(mud, 0.04), { at: [4.5, 0.6, zl], depth: 0.012 });
    b.panel(2.4, 1.1, tint(mud, -0.035), { at: [0.6, 3.2, zl], depth: 0.012 });
    for (const x of [1.8, 7.6]) b.box(0.16, 0.12, 0.6, P.palmLog, { at: [x, H - 0.3, zl + 0.2], jitter: false });

    // in the court: the bell-board on its frame, a well-head, jars, a vine, a bench
    for (const s of [1, -1]) b.box(0.12, 3, 0.12, P.palmLog, { at: [-6.6 + s * 1.05, 0, 8.1], jitter: false });
    b.box(2.3, 0.12, 0.14, P.palmLog, { at: [-6.6, 3, 8.1], jitter: false });
    b.box(1.7, 0.26, 0.07, P.cedarMast, { at: [-6.6, 2.3, 8.1], jitter: false });
    for (const s of [1, -1]) b.box(0.03, 0.5, 0.03, P.reedMat, { at: [-6.6 + s * 0.6, 2.55, 8.1], jitter: false });
    b.lathe([[0.7, 0], [0.66, 0.65], [0.46, 0.65], [0.45, 0.15]], P.thebanLimestone, { at: [2.6, 0, 10.2], segs: 9, jitter: false });
    waterJars(b, [5, 0, 11.4], Math.PI, { kind: 'zir', n: 2 });
    b.box(4.4, 0.42, 0.5, white, { at: [-6.4, 0, 11.5], jitter: false });
    b.lasting(() => b.cyl(0.08, 2.8, P.bark, { at: [1.2, 0, 8], segs: 5, jitter: false }));
    b.lasting(() => b.blob(1.1, P.leaf, { at: [1.3, 3, 8.3], stretch: [1.7, 0.4, 0.9], jitter: false }));
    b.loose(() => b.box(0.2, 0.26, 0.2, P.windowLit, { at: [CXh + 1.5, 2.2, zf + 0.12], jitter: false }));
    b.loose(() => b.box(0.2, 0.28, 0.2, P.windowLit, { at: [dx + 1.15, 2.3, zl + 0.14], jitter: false }));
    b.light([dx + 0.4, 0.05, zl + 0.9], 2, 0xffa850);
    b.light([CXh + 1.2, 0.06, zf + 1.1], 2.4, 0xffa850);

    if (b.since(1870)) {
      // the bell-cote: one brick arch on the wall over the door
      b.archWall(1.8, 2.1, 0.55, white, { at: [dx, H + 0.16, zl - 0.35], openings: 1, openW: 0.95, openH: 1.55, jitter: false });
      b.gable(2, 0.7, 0.55, white, { at: [dx, H + 2.26, zl - 0.35], ridge: 'z', wall: white, thick: 0.08, jitter: false });
      b.cyl(0.32, 0.45, P.bronze, { at: [dx, H + 0.95, zl - 0.35], rTop: 0.14, segs: 8, jitter: false });
      cross(b, 0.6, P.iron, [dx, H + 2.85, zl - 0.35]);
    }
    b.collider(W, D, { at: [CXh, 0, z0 + D / 2] });
    b.collider(aw, 13.5, { at: [ax, 0, z0 + 6.75] });
    b.collider(12.6, 0.7, { at: [3.5, 0, zl - 0.35] });
    b.collider(4.6, 0.7, { at: [-7.5, 0, zl - 0.35] });
    b.collider(0.6, 5.2, { at: [-9.4, 0, 10.1] });
    b.collider(0.6, 11.9, { at: [9.45, 0, 6.75] });
  },
};
