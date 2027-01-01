import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, deckRing, digRect, floor, pot, sheet, turned, type Bx, type Rect } from './shared';

/*
 * Water: the two wells stand at y = -2.5 (the shafts end at -3.0), the pond at -0.75 (its floor at -1.6).
 * The ground is dug 3.2 m under the wells and 1.8 m under the pond, all beneath the yard's floor.
 */
const TOP = 0.14; // the clay floor of the yard
const YARD: Rect = [-13, 13, -12, 12];
const POND: Rect = [2.2, 10.2, 2.2, 9.4];
/** The cattle ramp goes out through the front edge of the pond. */
const RAMP: Rect = [4.4, 7.8, 9.4, 12];
const WELLS: [number, number, number][] = [[-7.2, 3.4, 0.46], [-1.6, -1.6, 0.4], [7.6, -3.2, 0.36]];

export const ringWells: BuildingDef = {
  id: 'ring-wells',
  name: 'Yard of ring wells',
  style: 'Mauryan town',
  date: 'c. 250 BC',
  summary:
    'A yard where a quarter of the town fetches its water. The soil of the river bank is soft, so a shaft dug in it falls in unless it is lined: here a potter has fired hoops of clay, and they are stacked one on another from the bottom to the top. ' +
    'What each ring well was for is argued over: some gave water, while others, above all those close to houses, are read as soak-pits that took dirty water away. Both uses are shown here. ' +
    'Beside them is a pond edged with fired brick, still a costly material, with a ramp for the cattle.',
  materials: ['fired clay rings', 'clay and dung floor', 'large fired bricks', 'bamboo', 'mud and thatch'],
  modelledOn:
    'A general reconstruction. Ring wells are among the usual finds in the towns of the Ganges and Yamuna plains in the last centuries BC, Mathura among them. The rings are what survives; the sweep, the fence and the shelter are supplied from later village practice.',
  lookFor: [
    { label: 'Well rings', note: 'Hoops of fired clay between 0.7 and 1 m across, stacked to line the shaft. The top ring stands out of the floor so that dirty water does not run back in.', at: [-7.2, 0.95, 3.4] },
    { label: 'Sweep', note: 'A long bamboo on a forked post with a lump of clay on its short end. The weight does the lifting, and the drawer only pulls the rope down.', at: [-9.7, 3.3, 1.2] },
    { label: 'Soak-pit', note: 'The same rings used the other way round: a drain leads waste water into the shaft, where it sinks into the sand.', at: [7.6, 0.7, -3.2] },
    { label: 'Cattle ramp', note: 'A slope paved with brick lets the animals walk down to drink without breaking the pond’s edge.', at: [6.1, 0.1, 10.6] },
    { label: 'Spare rings', note: 'Rings waiting to be let down into the next shaft, one on top of another.', at: [3.4, 1.3, -6.6] },
  ],
  build(b) {
    const clay = P.terracotta, brick = P.kushanBrick;
    // ---- the ground: dug under the wells and the pond, floored over with clay
    for (const [x, z] of WELLS) digRect(b, [x - 2.2, x + 2.2, z - 2.2, z + 2.2], 3.2);
    digRect(b, [POND[0] - 2, POND[1] + 2, POND[2] - 2, 11.8], 1.8);
    // the clay floor, in pieces round the pond and its ramp
    const hole = WELLS.map(([x, z, r]) => [x, z, r + 0.06] as [number, number, number]);
    const pieces: [Rect, typeof hole][] = [
      [[-13, POND[0], -12, 12], hole.slice(0, 2)], [[POND[0], POND[1], -12, POND[2]], hole.slice(2)], [[POND[1], 13, -12, 12], []],
      [[POND[0], RAMP[0], POND[3], 12], []], [[RAMP[1], POND[1], POND[3], 12], []],
    ];
    for (const [r, h] of pieces) floor(b, r, TOP, 0.4, P.dungFloor, [], h, false);
    deckRing(b, YARD, [POND[0], POND[1], POND[2], 12], TOP);
    b.deck(POND[1] - RAMP[1], 2.6, TOP, { at: [(POND[1] + RAMP[1]) / 2, 0, 10.7] });
    b.deck(RAMP[0] - POND[0], 2.6, TOP, { at: [(POND[0] + RAMP[0]) / 2, 0, 10.7] });

    // ---- the pond: brick walls, a kerb, the ramp down its front, water
    const W = new Bag();
    const [x0, x1, z0, z1] = [POND[0] + 0.03, POND[1] - 0.03, POND[2] + 0.03, POND[3] - 0.03], dn = -2.0;
    W.quad([x0, dn, z0], [x1, dn, z0], [x1, TOP, z0], [x0, TOP, z0]);
    W.quad([x0, dn, z0], [x0, dn, z1], [x0, TOP, z1], [x0, TOP, z0]);
    W.quad([x1, dn, z0], [x1, dn, z1], [x1, TOP, z1], [x1, TOP, z0]);
    W.quad([x0, dn, z1], [RAMP[0], dn, z1], [RAMP[0], TOP, z1], [x0, TOP, z1]);
    W.quad([RAMP[1], dn, z1], [x1, dn, z1], [x1, TOP, z1], [RAMP[1], TOP, z1]);
    for (const x of [RAMP[0] + 0.03, RAMP[1] - 0.03]) W.quad([x, dn, z1], [x, dn, 12], [x, TOP, 12], [x, TOP, z1]);
    W.put(b, brick);
    b.box(x1 - x0, 0.1, z1 - z0, P.mud, { at: [(x0 + x1) / 2, -1.7, (z0 + z1) / 2] });
    sheet(b, POND, -0.75, mix(P.water, P.algaeGreen, 0.4));
    // the ramp, from the front edge down into the pond
    const rw = RAMP[1] - RAMP[0], rx = (RAMP[0] + RAMP[1]) / 2;
    b.beam([rx, TOP - 0.12, 12.05], [rx, -1.72, 5.2], rw, 0.2, tint(brick, 0.05));
    b.deck(rw, 6.85, -0.7, { at: [rx, 0, 8.6] });
    boxes(b, [
      [(x0 + x1) / 2, TOP, z0 - 0.2, x1 - x0 + 0.8, 0.12, 0.4],
      [x0 - 0.2, TOP, (z0 + z1) / 2, 0.4, 0.12, z1 - z0], [x1 + 0.2, TOP, (z0 + z1) / 2, 0.4, 0.12, z1 - z0],
      [(x0 + RAMP[0]) / 2 - 0.2, TOP, z1 + 0.2, RAMP[0] - x0 + 0.4, 0.12, 0.4], [(x1 + RAMP[1]) / 2 + 0.2, TOP, z1 + 0.2, x1 - RAMP[1] + 0.4, 0.12, 0.4],
      [RAMP[0] - 0.13, TOP, 10.7, 0.34, 0.12, 2.6], [RAMP[1] + 0.13, TOP, 10.7, 0.34, 0.12, 2.6],
    ], tint(brick, 0.04));

    // ---- the wells: every ring has a thickened lip, so the stack reads from above
    WELLS.forEach(([x, z, r], i) => {
      const h = i === 2 ? 0.26 : 0.58; // how far the lining stands out of the floor
      const pr: [number, number][] = [];
      for (let y = -3; y < TOP + h - 0.05; y += 0.3) pr.push([r + 0.05, y], [r, y + 0.3]);
      const yt = pr[pr.length - 1][1];
      b.lathe(pr, tint(clay, -0.04), { at: [x, 0, z], segs: 12 });
      b.lathe([[r + 0.13, TOP - 0.05], [r + 0.13, yt - 0.14], [r + 0.17, yt - 0.1], [r + 0.17, yt], [r, yt]], clay, { at: [x, 0, z], segs: 12 });
      b.cyl(r + 0.05, 0.05, i === 2 ? P.mud : P.water, { at: [x, i === 2 ? -2.95 : -2.55, z], segs: 12, mat: i === 2 ? 'matte' : 'glass', jitter: false });
      // a trodden, clay-smeared apron
      if (i < 2) b.lathe([[r + 1.15, TOP - 0.02], [r + 1.05, TOP + 0.06], [r + 0.12, TOP + 0.1]], tint(P.gobarPlaster, 0.03), { at: [x, 0, z], segs: 12 });
    });

    // ---- the sweep over the first well
    const [wx, wz] = WELLS[0], px = -9.7, pz = 1.2;
    const dx = wx - px, dz = wz - pz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    b.cyl(0.11, 3.0, P.oak, { at: [px, 0, pz], rTop: 0.08, segs: 6 });
    for (const s of [-1, 1]) b.beam([px, 2.6, pz], [px + s * uz * 0.22, 3.25, pz - s * ux * 0.22], 0.1, 0.1, P.oak);
    b.beam([px - ux * 2.2, 2.15, pz - uz * 2.2], [wx, 4.05, wz], 0.1, 0.1, P.bamboo);
    b.blob(0.36, P.gobarPlaster, { at: [px - ux * 2.2, 2.1, pz - uz * 2.2], detail: 0 });
    b.beam([wx, 4.05, wz], [wx, 1.35, wz], 0.03, 0.03, P.rushMat);
    pot(b, 0.17, [wx, 1.05, wz]);

    // ---- a drain of split pots into the soak-pit
    const D = new Bag(), f = turned(Math.PI / 2, 0, -3.2);
    D.box([0, TOP, 10.4, 0.42, 0.06, 4.6], f);
    D.box([-0.2, TOP, 10.4, 0.1, 0.18, 4.6], f);
    D.box([0.2, TOP, 10.4, 0.1, 0.18, 4.6], f);
    D.put(b, tint(clay, -0.06));

    // ---- jars, spare rings, a shelter where the water carrier sits
    for (const [x, z, r] of [[-5.4, 4.6, 0.26], [-5.0, 3.9, 0.22], [-5.7, 5.3, 0.24], [-0.2, -0.6, 0.26], [0.35, -1.1, 0.22], [0.1, -2.0, 0.24], [-3.2, -0.4, 0.2]] as const) pot(b, r, [x, TOP, z], b.pick([P.terracotta, tint(P.terracotta, -0.08), P.greyBrickDark]));
    b.loose(() => {
      for (const [x, z, n] of [[3.4, -6.6, 4], [4.9, -7.2, 2]] as const)
        for (let i = 0; i < n; i++) b.lathe([[0.42, 0], [0.5, 0.03], [0.5, 0.24], [0.42, 0.27]], b.pick([clay, tint(clay, 0.04), tint(clay, -0.04)]), { at: [x + (i % 2) * 0.05, TOP + i * 0.28, z], segs: 12 });
    });
    const hx = -7.6, hz = -7.4;
    b.box(6.4, 0.35, 5, P.mudWall, { at: [hx, TOP, hz] });
    boxes(b, [[hx, 0.45, hz - 2.05, 5.6, 2.1, 0.32], [hx - 2.65, 0.45, hz - 0.3, 0.32, 2.1, 3.3], [hx + 2.65, 0.45, hz - 0.9, 0.32, 2.1, 2.1]], P.gobarPlaster);
    boxes(b, [-2.6, 0, 2.6].map((x) => [hx + x, 0.45, hz + 2.0, 0.16, 2.1, 0.16] as Bx), P.oak);
    b.box(5.6, 0.16, 0.18, P.oak, { at: [hx, 2.55, hz + 2.0] });
    b.gable(5.7, 4.3, 1.9, P.thatchOld, { at: [hx, 2.62, hz], overhang: 0.55, thick: 0.36, wall: P.gobarPlaster });
    pot(b, 0.3, [hx + 1.4, 0.49, hz + 1.2]);
    pot(b, 0.24, [hx + 0.7, 0.49, hz + 1.4]);

    // ---- a low fence of reed and mud on three sides, open to the lane
    const F: Bx[] = [], R: Bx[] = [];
    F.push([0, 0, -12, 26, 0.75, 0.36], [-13, 0, 0, 0.36, 0.75, 24], [13, 0, -1, 0.36, 0.75, 22]);
    for (let i = 0; i <= 13; i++) { R.push([-13 + i * 2, 0, -12, 0.12, 1.55, 0.12]); if (i < 13) { R.push([-13, 0, -12 + i * 2, 0.12, 1.55, 0.12]); if (i < 12) R.push([13, 0, -12 + i * 2, 0.12, 1.55, 0.12]); } }
    boxes(b, F, P.mudWall);
    boxes(b, [[0, 0.75, -12, 26, 0.65, 0.07], [-13, 0.75, 0, 0.07, 0.65, 24], [13, 0.75, -1, 0.07, 0.65, 22]], P.reed);
    boxes(b, R, P.bamboo);
    neem(b, 8.5, [10.6, 0, -9.2], { seed: 3 });
    cow(b, [5.4, -0.5, 9.3], Math.PI, { color: 0xc8b8a0 });
    cow(b, [7.2, 0, 14.0], Math.PI + 0.3, { color: 0xe6e1d6 });

    // ---- a hearth's worth of light: one lamp in the shelter
    b.sphere(0.07, P.windowLit, { at: [hx + 2.0, 0.62, hz + 1.6], segs: 5, jitter: false });
    b.light([hx + 2.0, TOP, hz + 2.0], 3, 0xffa850);

    b.collider(5.6, 4.2, { at: [hx, 0, hz] });
    for (const [x, z, r] of WELLS) b.collider(r * 2 + 0.3, r * 2 + 0.3, { at: [x, 0, z] });
    b.collider(26, 0.4, { at: [0, 0, -12] });
    b.sym((s) => b.collider(0.4, 22, { at: [s * 13, 0, -1] }));
  },
};
