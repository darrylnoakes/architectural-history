import { P, datePalm, goat, mix, oliveTree, pricklyPear, tint, vineRow, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { AX, FL, H1, OLD, PZ, R2, S1, S2, STONE, T, WI, WO, XS, ZA, ZC, aisleBay, altar, apseFloor, apseInside, apseOutside, apseWall, arcadeBay, buttress, crypt, doorWall, eastFloor, lamp, pier, rect, skin, wallX, wallZ, type Pt } from './shared';

const Q = { jitter: false as const };
/** The chapel in the middle apse: inner half-width and its west wall. */
const CX = 4.4, ZD = -15;

/** Stones lying about: length, height, depth, place, turn. */
function stones(b: Builder, l: [number, number, number, Vec3, number][], color: number) {
  l.forEach(([w, h, d, at, rotY], i) => b.box(w, h, d, tint(color, ((i % 3) - 1) * 0.05), { at, rotY, ...Q }));
}

export const tombChapel: BuildingDef = {
  id: 'tomb-chapel',
  name: 'The chapel in the ruin',
  style: 'Ruin with a small Greek Orthodox chapel',
  date: 'about AD 1290',
  summary:
    'After 1191 most of the cathedral lay open to the sky. Two apses, two piers and one arch still stood at the east end, and in the middle apse Greek priests kept a low walled chapel over the tomb. ' +
    'Christian pilgrims went on coming, and Muslims honoured Saint George too, as al-Khidr. ' +
    'The west end is gone. A congregational mosque was built against it, and stones and part of the walls of the church went into it; its inscription names the Mamluk sultan Baybars and the year 1269, though some scholars doubt that date. It stands on the next plot.',
  materials: ['the limestone of the ruined cathedral', 'rubble in mud mortar', 'a flat roof of poles, brushwood and lime plaster', 'wood'],
  modelledOn:
    'What is left of the cathedral at Lydda, as surveyed in 1873 to 1874, and views drawn before the rebuilding by travellers such as Cornelis de Bruijn and David Roberts. The friar Felix Fabri, who came in the 1480s, saw the choir walled off and in Christian hands and the west part serving as the court of the mosque. The size and look of the chapel itself are supposed.',
  revisions: [{ year: 1700, note: 'A lean-to for the priest has been added beside the chapel, and a vine trained over a trellis. Prickly pear, an American plant, has taken root in the ruin.' }],
  lookFor: [
    { label: 'Half-dome', note: 'The vault of the middle apse, still whole. The dressed blocks show the slanting tool marks of the Crusaders’ masons.', at: [0.4, 9.6, -24.4] },
    { label: 'Standing arch', note: 'One arch of the arcade between nave and north aisle, kept up by the pier and the wall at its two ends.', at: [-5.6, 7.7, -16.9] },
    { label: 'Clustered pier', note: 'The first stones of the lost arches can be seen above its capitals.', at: [5.6, 7.4, -13.4] },
    { label: 'Stair to the crypt', note: 'One of the two old stairs still goes down to the tomb. The other is filled with rubble.', at: [3.05, 0.3, -11.8] },
    { label: 'Low chapel', note: 'A flat roof, a wooden door and one small window with a lamp behind it. There is no bell and no cross outside: under Mamluk and Ottoman rule neither was usual.', at: [-1.9, 2.6, -14.6] },
  ],
  build(b) {
    const cut = b.cutaway, st = STONE, rag = mix(STONE, OLD, 0.6), core = tint(OLD, -0.08);
    crypt(b, true);
    // ---- the two apses that stand, the same stones as in the cathedral
    for (const w of [0, -1] as const) {
      apseInside(b, w, P.limePlasterLevant);
      apseOutside(b, w, st);
    }
    apseWall(b, 0, rag, [[AX, 8.1], [4.2, 9.8], [2.6, 11.4], [0.6, 11.9], [-2, 11.5], [-3.8, 12.5], [-AX, 11.8]]);
    apseWall(b, -1, rag, [[-AX, 8.2], [-7.6, 7.5], [-9.8, 8.1], [-12, 7.3], [-WO, 7.9]]);
    b.box(T, H1 - 0.6, 1.4, st, { at: [-(WI + T / 2), 0, ZA - 0.2], ...Q });
    pier(b, -AX, PZ[1], st);
    pier(b, AX, PZ[1], st);
    arcadeBay(b, -1, 0, st);
    aisleBay(b, -1, 0, st);
    buttress(b, -WO, ZC - 0.35, -1, H1 - 0.9, st);
    for (const s of [1, -1]) b.box(1, S2 - FL, 0.5, st, { at: [s * AX, FL, ZC + 0.2], ...Q });
    // broken masonry on the tops
    wallZ(b, [[PZ[0], S2 + 0.2], [PZ[1] + 0.4, S2 + 0.2], [PZ[1] + 0.3, 9.4], [PZ[1] - 1, 10.4], [-16.4, 9.2], [-18.6, 9.6], [PZ[0], 11.2]], -AX, 0.95, core);
    wallZ(b, [[PZ[0], H1], [PZ[1], H1], [PZ[1] - 0.6, 9], [-16, 8.8], [-18, 9.5], [PZ[0], 9]], -(WI + T / 2), T * 0.9, core);
    // the springing of the lost arches on the south pier
    wallZ(b, [[PZ[1] - 1.3, 5.9], [PZ[1] - 0.8, S1], [PZ[1] + 0.8, S1], [PZ[1] + 1.2, 5.6], [PZ[1] + 0.7, 7], [PZ[1] + 0.8, S2 + 0.3], [PZ[1] - 0.7, S2 + 0.7], [PZ[1] - 0.8, 7.1]], AX, 0.98, rag);
    wallZ(b, [[ZC, S1], [ZC + 0.8, S1], [ZC + 1.5, 6.2], [ZC + 0.8, 8], [ZC, 8.4]], AX, 0.98, rag);
    // ---- stumps of the south apse and of the side walls
    b.lathe([[R2, 0], [R2, 1.1], [R2 + 0.6, 1.5], [R2 + 1.25, 0.9], [R2 + 1.25, 0]], rag, { at: [XS, 0, ZA], start: Math.PI / 2 + 0.5, sweep: Math.PI - 0.5, segs: 6, ...Q });
    wallZ(b, [[-21.6, 0], [-8.5, 0], [-9.4, 0.7], [-11.5, 0.9], [-13.2, 2.1], [-15.8, 1.6], [-18, 3], [-20.4, 2.4], [-21.6, 3.3]], WI + T / 2, T * 0.95, rag);
    wallZ(b, [[PZ[1], 0], [-1.2, 0], [-2, 0.9], [-4.4, 1.3], [-6.2, 3.1], [-8.4, 2.7], [-10.6, 5.2], [-12.2, 4.8], [PZ[1], 6.9]], -(WI + T / 2), T * 0.95, rag);
    // the footings beyond, a line of stones in the grass
    stones(b, [
      [1.5, 0.25, 2.8, [-12.8, 0, 2.6], 0.02], [1.4, 0.18, 2.2, [-12.7, 0, 7.4], -0.03], [1.3, 0.2, 1.9, [12.8, 0, -4.6], 0.05], [1.5, 0.15, 2.6, [12.7, 0, 1.4], 0],
      [1.9, 0.3, 1.9, [-AX, 0, PZ[2]], 0], [1.9, 0.2, 1.9, [AX, 0, PZ[2]], 0.04], [1.9, 0.16, 1.9, [-AX, 0, PZ[4]], 0],
    ], core);
    // ---- the paving that is left, over the crypt
    const pave = tint(OLD, 0.02);
    eastFloor(b, -9, pave, cut);
    apseFloor(b, 0, pave);
    apseFloor(b, -1, pave);
    b.box(1.5, 0.35, 3.9, core, { at: [-3.05, 0.02, -13], rotY: 0.02, ...Q });
    stones(b, [[0.7, 0.5, 0.6, [-3.2, 0.3, -12.1], 0.4], [0.6, 0.45, 0.7, [-2.9, 0.3, -13.6], 0.9], [0.5, 0.4, 0.5, [-3.4, 0.3, -14.2], 0.1]], rag);
    // ---- the chapel
    const w = 0.65, h = 3.2, wall = mix(P.limePlasterLevant, OLD, 0.4);
    for (const s of [1, -1]) {
      wallZ(b, rect(ZC, ZD + 0.3, 0, cut && s > 0 ? 1.2 : h), s * (CX + w / 2), w, wall);
      if (!cut || s < 0) skin(b, ZD + 0.3 - ZC, h, [s * (CX + w), 0, (ZC + ZD + 0.3) / 2], (s * Math.PI) / 2, wall, { stones: 18, course: 0.36, seed: 4 });
    }
    wallX(b, doorWall(-CX - w, CX + w, h, [[[-0.55, 0], [-0.55, 2], [0.55, 2], [0.55, 0]]]), ZD, 0.6, wall, [rect(1.9, 2.4, 1.4, 1.95)]);
    skin(b, CX * 2 + w * 2, h, [0, 0, ZD + 0.3], 0, wall, { stones: 40, course: 0.36, seed: 8, gaps: [{ x: 0, sill: 0, w: 1.3, h: 2.2 }, { x: 2.15, sill: 1.35, w: 0.6, h: 0.65 }] });
    b.box(1.5, 0.22, 0.7, P.cedarBeam, { at: [0, 2, ZD], ...Q });
    b.box(1.1, 1.82, 0.08, P.cedarBeam, { at: [0, FL, ZD + 0.1], ...Q });
    for (const y of [0.55, 1.5]) b.box(1.1, 0.09, 0.03, P.iron, { at: [0, y, ZD + 0.16], ...Q });
    b.box(0.5, 0.55, 0.05, P.windowLit, { at: [2.15, 1.4, ZD - 0.1], ...Q });
    b.light([2.15, 1.7, ZD + 0.8], 2.6, 0xffb870);
    if (!cut) b.mudRoof(CX * 2 + w * 2, ZD + 0.3 - ZC, P.limePlasterLevant, { at: [0, h, (ZC + ZD + 0.3) / 2], parapet: 0.25 });
    else {
      altar(b, 0, ZA - 0.4, 1.5);
      // a low wooden screen with three pictures
      b.box(CX * 2, 1.7, 0.1, P.cedarBeam, { at: [0, FL, ZC + 0.5], ...Q });
      for (const x of [-2.9, -1.6, 1.6, 2.9]) b.box(0.6, 0.85, 0.04, x === -1.6 ? P.frescoRed : P.gold, { at: [x, FL + 0.65, ZC + 0.57], ...Q });
      lamp(b, [0, 1.9, -17.4], 1.1);
      b.box(1.6, 0.4, 0.4, P.cedarBeam, { at: [-3.3, FL, -17], ...Q });
    }
    // ---- fallen stones, drums and grass
    for (const [x, z, r, a] of [[8.2, -8.4, 0.42, 0.5], [9.6, -6.9, 0.42, 1.9], [-1.8, -4.6, 0.36, 1.1], [3.4, 1.2, 0.4, 0.2], [-7.9, 6.5, 0.42, 2.4]] as const)
      b.cyl(r, 1.2, tint(P.marble, -0.08), { at: [x + Math.sin(a) * 0.6, r * 0.9, z + Math.cos(a) * 0.6], rot: [Math.PI / 2, 0, a], segs: 8, ...Q });
    stones(b, [
      [0.9, 0.6, 0.7, [7.6, 0, -16.4], 0.4], [0.8, 0.5, 0.6, [9.2, 0, -14.8], 1.1], [0.7, 0.55, 0.6, [10.6, 0, -17.2], 0.7], [0.9, 0.4, 0.6, [8.8, 0, -19.2], 0.2], [0.6, 0.4, 0.6, [6.9, 0, -11.2], 0.9],
      [0.8, 0.5, 0.6, [-9.4, 0, -8.8], 0.3], [0.9, 0.55, 0.6, [-8.1, 0, -10.2], 1.3], [0.7, 0.4, 0.5, [-10.6, 0, -6.4], 0.8], [0.8, 0.45, 0.6, [1.2, 0, -5.8], 0.5], [0.7, 0.4, 0.6, [6.2, 0, 8.4], 0.2], [0.8, 0.45, 0.6, [-3.4, 0, 12.2], 1.2],
    ], rag);
    for (const [x, z, k] of [[7.4, -13.2, 1.1], [10.2, -11, 1.3], [-8.6, -14.6, 1], [-10.4, -11.8, 1.2], [4.6, -4, 1.2], [-4.2, 0.5, 1.4], [8.6, 4.6, 1.3], [-9.8, 11, 1.2], [1.6, 7.2, 1]] as const) b.tree(0.7 * k, { kind: 'bush', at: [x, 0, z], color: k > 1.15 ? P.summerGrass : P.winterGrass });
    for (const [x, y, z] of [[-3.7, 12.3, -20.8], [-12.6, 9.2, -18.2], [1.2, 11.35, -23.2]] as const) b.tree(0.8, { kind: 'bush', at: [x, y, z], color: P.oliveLeaf });
    datePalm(b, 8.5, [10.6, 0, 9.4], { seed: 3 });
    oliveTree(b, 4.6, [-8.4, 0, 17.6], { seed: 5 });
    oliveTree(b, 4.2, [7.2, 0, 20.4], { seed: 8 });
    goat(b, [2.6, 0, 10.4], 0.6, { grazing: true });
    goat(b, [4.1, 0, 11.6], 2.2, { color: 0x8c7355 });
    // a trodden path to the door
    b.box(1.4, 0.05, 20, mix(P.rendzinaSoil, P.summerGrass, 0.45), { at: [0.2, 0, 1.6], rotY: 0.03, ...Q });
    if (b.since(1700)) {
      const x0 = CX + w, zl = -17.8, lw = 2.6, ld = 4;
      b.box(0.3, 2.1, ld, wall, { at: [x0 + lw - 0.15, 0, zl], ...Q });
      b.box(lw, 2.1, 0.3, wall, { at: [x0 + lw / 2, 0, zl - ld / 2 + 0.15], ...Q });
      wallX(b, [...doorWall(x0, x0 + lw, 0, [[[x0 + 0.8, 0], [x0 + 0.8, 1.8], [x0 + 1.6, 1.8], [x0 + 1.6, 0]] as Pt[]]).slice(0, -2), [x0 + lw, 2.1], [x0, 2.8]], zl + ld / 2 - 0.15, 0.3, wall);
      b.box(0.8, 1.8, 0.06, P.cedarBeam, { at: [x0 + 1.2, 0, zl + ld / 2 - 0.2], ...Q });
      b.shed(lw + 0.3, ld + 0.3, 0.75, tint(P.cedarBeam, 0.12), { at: [x0 + lw / 2 + 0.05, 2.1, zl], high: '-x', ...Q });
      vineRow(b, 4.2, [-2.6, FL, ZD + 1.5], 0, { trellis: true, h: 2.3, seed: 4 });
      pricklyPear(b, 2, [11, 0, -6.8], { w: 2.6, seed: 2 });
      pricklyPear(b, 1.7, [-10.8, 0, 3.4], { w: 2.2, seed: 6 });
    }
    b.collider(CX * 2 + 2, 10.6, { at: [0, 0, -20.6] });
    b.collider(9, 6, { at: [-9.6, 0, -23] });
    b.collider(T, 20, { at: [-(WI + T / 2), 0, -11.5] }).collider(T, 13, { at: [WI + T / 2, 0, -15] });
    for (const s of [1, -1]) b.collider(1.9, 1.9, { at: [s * AX, 0, PZ[1]] });
    b.collider(1.4, 3.8, { at: [3.05, 0, -13] });
  },
};
