import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, STRAW, bench, door, doorSide, drying, flats, flight, floors, jar, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oven, patches, quern, sagLines, shelter, silo, slits, stalks, trait, washing, type Rect } from './shared';

/** c. 600 BC: three floors on a filled platform. */
export const towerHouse: BuildingDef = {
  id: 'tower-house',
  name: 'Tower house on a platform',
  style: 'Late Period and Ptolemaic vernacular',
  date: 'about 600 BC',
  summary:
    'The town is full and land on the mound is dear, so the house goes up. It stands on a platform of thick brick walls set in a grid, the cells between them filled with earth and rubble, which spreads the weight and lifts the door above dirt and damp. ' +
    'Three floors, one or two rooms to each, are joined by a stair inside. Windows are small, high and barred. ' +
    'Later Greek papyri from Egypt call such a house a pyrgos, a tower. Mostly only the platforms survive, and most of those are in the Delta; few are known in Upper Egypt, among them houses at Elephantine.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs', 'wooden window grilles'],
  lookFor: [
    { label: 'Platform', note: 'Brick cells filled with earth. Archaeologists call this a casemate foundation, and it is often all that is left of the house.', at: [-3.2, 0.7, 7.0] },
    { label: 'Raised door', note: 'A stair along the front climbs to the door, more than a metre above the lane.', at: [1.6, 2.6, 6.7] },
    { label: 'Sagging courses', note: 'The rows of brick are laid in a hollow curve, lower in the middle than at the corners. It is usually explained as a way to stop cracks as the wall dries and settles on soft ground.', at: [-1.2, 5.2, 6.6] },
    { label: 'Barred windows', note: 'Pottery and stone models of houses show small openings high in the wall with a grille of wood.', at: [1.7, 6.0, 6.5] },
    { label: 'Roof terrace', note: 'A parapet, a stair hut and a shelter of mats: the airiest place in the house, and used for sleeping in summer.', at: [0, 11.0, 2.4] },
  ],
  modelledOn:
    'Generic: from the platforms of tower houses at Tell el-Dab’a and other towns of the Delta and at Elephantine, and from small house models of stone and clay. The number of floors here follows the models; the ruins do not tell.',
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, tint(P.mudPlasterNile, -0.04), mix(P.mudPlasterNile, P.mudBrickEgypt, 0.55), P.mudBrickPale, P.limewashNile]);
    const n = oneOf(b, 'floors', [3, 3, 2, 3, 4]);
    const X = b.variant ? 3.55 + trait(b, 'width') * 0.75 : 3.9;
    const fh = 2.75, py = 1.25, h = n * fh + 0.75;
    const zb = -2, zt = 6.5;

    // ---- the platform and the tower
    const pc = mix(mud, P.mudBrickEgypt, 0.75);
    const p = mudBlock(b, -X - 0.4, X + 0.4, zb - 0.3, zt + 0.35, py, pc, { parapet: 0, lean: 0.05, dip: 0, key: 'p' });
    for (const f of ['+z', '-z', '+x', '-x'] as const)
      onFace(b, p, f, (u) => {
        const [a, c] = f === '+z' || f === '-z' ? [-X, X] : [zb, zt];
        const m = [0.12, 0.37, 0.63, 0.88].map((t): Rect => [u(a + (c - a) * t), 0.05, 0.06, py - 0.25]); // the ends of the cross walls
        m.push([u((a + c) / 2), 0.55, c - a, 0.03]);
        flats(b, m, tint(pc, -0.08), 0.012);
      });
    const t = mudBlock(b, -X, X, zb, zt, h, mud, { y0: py, lean: 0.03, parapet: 0.75, dip: 0.32, uneven: 0.05, key: 't' });
    const lines = Array.from({ length: n * 2 }, (_, i) => 1.25 + i * fh * 0.5).filter((y) => y < h - 0.4);
    const joint = tint(mud, -0.045);
    for (const f of ['+z', '-z', '+x', '-x'] as const)
      onFace(b, t, f, (u) => {
        const wide = f === '+z' || f === '-z';
        const half = wide ? X - 0.3 : (zt - zb) / 2 - 0.3, mid = wide ? 0 : u((zt + zb) / 2);
        sagLines(b, mid - half, mid + half, lines, 0.3, joint, 0.05);
        if (!wide) {
          // the party walls: one window at the very top, above most neighbours
          slits(b, [[u(1.2), h - 1.75, 0.4, 0.42]], 2);
          patches(b, [[u(4.2), 1.6, 2.2, 1.3], [u(0.2), h * 0.52, 2.3, 1.2]], tint(mud, -0.04));
          return;
        }
        const w: Rect[] = [];
        for (let i = 0; i < n; i++)
          for (const x of i === n - 1 ? [-0.62, 0, 0.62] : [-0.55, 0.45]) {
            if (f === '+z' && i === 0 && x * s > 0) continue;
            w.push([x * X, i * fh + 1.6 - (Math.abs(x) < 0.1 ? 0.12 : 0), 0.44, 0.52]);
          }
        slits(b, w, 2);
        if (f === '+z') {
          door(b, s * 1.6, 0, 0.95, 1.9, { leaf: tint(P.palmLog, -0.06), jamb: P.palmLog, lintel: P.cedarMast, jw: 0.17 });
          flats(b, [[s * 0.62, 1.2, 0.26, 0.3]], SHADE, 0.035);
          flats(b, [[s * 0.62, 1.24, 0.08, 0.12]], P.windowLit, 0.05);
        } else patches(b, [[1.4, 0.4, 2.0, 1.1]], tint(mud, -0.05));
        logEnds(b, -X + 0.6, X - 0.6, h - 1.0, 1.15, 0.16);
      });

    // ---- the stair along the front, and the landing
    const lx = s * 1.6;
    bench(b, lx - 0.75, lx + 0.75, zt - 0.1, 7.9, py, tint(mud, -0.02));
    flight(b, 1.05, py, 2.0, 6, tint(mud, -0.03), [lx - s * 2.74, 0, 7.36], (-s * Math.PI) / 2);
    b.light([lx - s * 0.6, py, 7.2], 1.8, 0xff9a48);
    jar(b, [lx + s * 1.5, 0, 7.35], 0.26, P.terracotta, 1.25);

    // ---- the roof: stair hut, shelter or washing, jars, crops
    const r = t.roof;
    const hut = mudBlock(b, s > 0 ? -X + 0.5 : X - 2.6, s > 0 ? -X + 2.6 : X - 0.5, zb + 0.5, zb + 3.1, 2.05, tint(mud, 0.01), { y0: r, parapet: 0.12, dip: 0.02, key: 'h' });
    onFace(b, hut, '+z', () => flats(b, [[(hut.x0 + hut.x1) / 2, 0.02, 0.75, 1.6]], SHADE));
    const up = oneOf(b, 'roof', ['shelter', 'crops', 'both', 'washing']);
    if (up === 'shelter' || up === 'both') shelter(b, s > 0 ? -0.3 : -X + 0.85, s > 0 ? X - 0.85 : 0.3, zb + 0.7, zb + 3.3, r, 1.95);
    if (up !== 'shelter') drying(b, 0, 3.6, r, 3, 2, oneOf(b, 'crop', [0x7a3f28, P.wheatStubble, P.reliefYellow]));
    if (up === 'washing') washing(b, [-X + 0.6, r + 1.7, 5.4], [X - 0.6, r + 1.7, 5.4], [P.linenSail, P.white, P.linenSail], 'cloth', 1.7);
    for (let i = 0, k = b.variant ? Math.floor(trait(b, 'rjars') * 4) : 3; i < k; i++) jar(b, [-s * (X - 0.75 - i * 0.55), r, 5.7], 0.2 + (i % 2) * 0.05, i % 2 ? P.terracotta : P.mudBrickPale, 1.2);
    if (maybe(b, 'fuel', 0.5)) stalks(b, [s * (X - 1.9), r, 4.4], 2.0, 3, STRAW, 0.1);

    // ---- the yard behind
    floors(b, [[-4.4, 4.4, -7.9, zb]], 0.02, tint(P.desertSand, -0.13));
    const yh = 2.0;
    mudWall(b, 4.32, -7.8, 4.32, zb, yh, pc);
    mudWall(b, -4.32, zb, -4.32, -7.8, yh, pc);
    mudWall(b, 4.4, -7.75, -4.4, -7.75, yh, pc);
    b.group({ at: [0, 0, -7.92], rotY: Math.PI }, () => door(b, -s * 2.3, 0, 0.9, 1.7, { leaf: P.palmLog, jamb: tint(pc, 0.05), lintel: P.palmLog }));
    b.group({ at: [0, 0, -7.58] }, () => flats(b, [[s * 2.3, 0, 0.9, 1.7]], SHADE, 0.02));
    oven(b, [-s * 3.3, 0, -6.6], 0.55, s * 0.9, tint(P.mudBrickEgypt, -0.05), true);
    if (maybe(b, 'silo', 0.5)) silo(b, [s * 3.1, 0, -3.5], 0.85, 1.9, -s * 1.9, tint(mud, 0.01));
    quern(b, [-s * 1.9, 0, -6.6]);
    if (maybe(b, 'byre', 0.6)) shelter(b, -s * 4.2 < 0 ? -4.15 : 1.6, -s * 4.2 < 0 ? -1.6 : 4.15, -5.2, -2.6, 0, 2.0, P.reedMat);
    if (maybe(b, 'ass', 0.55)) donkey(b, [-s * 2.9, 0, -3.9], s * 1.5);
    else jar(b, [-s * 2.6, 0, -3.2], 0.3, P.mudBrickPale, 1.2);
    // the back door, up its own steps
    flight(b, 0.9, py, 1.3, 5, tint(mud, -0.03), [s * 0.5, 0, zb - 1.6], Math.PI);
    onFace(b, t, '-z', (u) => door(b, u(s * 0.5), 0, 0.8, 1.75, { jamb: P.palmLog }));

    b.collider(X * 2 + 0.8, zt - zb + 0.65, { at: [0, 0, (zt + zb) / 2] });
    b.collider(3.6, 1.2, { at: [lx - s * 1.0, 0, 7.3] });
    b.sym((k) => b.collider(0.4, 5.9, { at: [k * 4.3, 0, -4.9] }));
    b.collider(9, 0.4, { at: [0, 0, -7.75] });
  },
};
