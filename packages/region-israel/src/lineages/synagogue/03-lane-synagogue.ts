import { P, cisternHead, mix, roofRoller, tint, waterJars, type BuildingDef } from '@ah/kit';
import { ark, hangingLamp } from './shared';

/*
 * One block, 13.4 x 15.6. Back: the hall (9 x 8 inside) with the women's room to its right.
 * Front: the court (6 x 5) between a store and the stair to the roof.
 */
const XL = -6.7, XR = 6.7, ZB = -8.2, ZF = 7.4, T = 0.6, H = 3.9, HF = 3.2;
const HX0 = XL + T, HX1 = HX0 + 9, HZ0 = ZB + T, HZ1 = HZ0 + 8; // hall, inside
const HC = (HX0 + HX1) / 2, HZ = (HZ0 + HZ1) / 2, C = 1.55; // its middle, and the columns round it
const CZ0 = HZ1 + T, CX0 = -3.3, CX1 = 2.9, CC = (CX0 + CX1) / 2; // court

export const laneSynagogue: BuildingDef = {
  id: 'lane-synagogue',
  name: 'Synagogue in a lane',
  style: 'Early Islamic town building',
  date: 'about 1030',
  summary:
    'From the lane this is a house: a plain wall and a low door. Under Muslim rule Jews and Christians kept their own worship and courts and paid a poll tax, and their buildings were expected not to stand out. ' +
    'No synagogue of this age has been found in the district, and this one is an invention. What is known comes from letters kept in the store-room, or Geniza, of a synagogue in Old Cairo. ' +
    'They speak of Rabbanite Jews at Ramla, who followed the rites of Palestine or of Babylonia, and of Karaites, who did not accept the authority of the Talmud; one head of the academy wrote that he led the prayers of Rabbanites and Karaites there on different days. ' +
    'Another letter describes the earthquake of December 1033, after which people slept out of doors.',
  materials: ['limestone rubble', 'lime plaster', 'reused columns', 'timber beams and rolled earth', 'wood, for the ark and platform', 'reed mats'],
  modelledOn: 'No building. The house plan, with rooms round a small court over a cistern, follows houses excavated in early Islamic Ramla in a general way; the hall, the ark and the platform are worked out from what a congregation needed and from later synagogues in the East.',
  revisions: [{ year: 1034, note: 'The front corner fell in the earthquake of December 1033. It has been rebuilt in fresh stone and shored with timber. A letter by Solomon ben Semah of Ramla describes the ruin of the town; this repair is invented.' }],
  lookFor: [
    { label: 'Plain street wall', note: 'Nothing outside says what the building is. The lane has risen over the years, so two steps lead down from the door.', at: [-4.6, 2, ZF + 0.1] },
    { label: 'Court and cistern', note: 'Light and air come from a small court. Rain from the roofs is kept in a cistern under it, for washing the hands and for drinking.', at: [CC + 0.5, 0.7, 4.1] },
    { label: 'Dome on four columns', note: 'A small plastered dome over the middle of the hall, on columns taken from an older building. The dome is a guess; it would have lit the reader.', at: [HC, 5.5, HZ + 0.6] },
    { label: 'Ark and platform', note: 'The scrolls stand in a wooden cupboard on the wall towards Jerusalem and are read from a raised platform in the middle.', at: [HC - 0.4, 2, HZ0 + 0.8] },
    { label: 'Women’s room', note: 'A side room looks into the hall through a wooden lattice. Letters of the time mention women’s places in Old Cairo; here it is an inference.', at: [4.7, 1.4, HZ + 0.5] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.mizziLimestone, pl = P.limePlasterLevant, coat = mix(P.limePlasterLevant, P.mudPlasterLevant, 0.45), mud = P.mudPlasterLevant;
    const solid = { jitter: false as const };
    const W = XR - XL, zc = (ZB + ZF) / 2;

    // ---- outer walls: rubble showing at the foot, plaster above
    const rub = { manner: 'rubble' as const, upper: { from: 0.8, color: coat }, stones: 70, jitter: false };
    b.ashlar(W, H, T, stone, { at: [0, 0, ZB + T / 2], ...rub, only: ['-z'], openings: [{ side: '-z', x: 3.8, sill: 2.7, w: 0.45, h: 0.5 }, { side: '-z', x: -1.4, sill: 2.7, w: 0.45, h: 0.5 }] });
    b.ashlar(T, H, HZ1 - HZ0, stone, { at: [XL + T / 2, 0, HZ], ...rub, only: ['-x'], openings: [-2.4, 2.4].map((x) => ({ side: '-x' as const, x, sill: 2.7, w: 0.45, h: 0.5 })) });
    b.ashlar(T, HF, ZF - T - HZ1, stone, { at: [XL + T / 2, 0, (HZ1 + ZF - T) / 2], ...rub, only: ['-x'] });
    b.ashlar(T, cut ? 1.3 : H, HZ1 - HZ0, stone, { at: [XR - T / 2, 0, HZ], ...rub, only: ['+x'], openings: cut ? [] : [{ side: '+x', x: 0, sill: 2.6, w: 0.45, h: 0.5 }] });
    b.ashlar(T, HF, ZF - T - HZ1, stone, { at: [XR - T / 2, 0, (HZ1 + ZF - T) / 2], ...rub, only: ['+x'] });
    b.ashlar(W, HF, T, stone, { at: [0, 0, ZF - T / 2], ...rub, only: ['+z'], openings: [{ x: CC, sill: 0.36, w: 0.95, h: 1.62, through: true, color: null, surround: P.melekeLimestone }, { x: -5.2, sill: 2.1, w: 0.4, h: 0.45 }] });
    // the leaf of the door, standing open inwards; the raised lane before it, steps down behind it
    b.box(1.3, 0.08, T + 0.02, tint(stone, -0.02), { at: [HC, 0, HZ1 + T / 2], ...solid });
    b.box(0.07, 1.6, 0.9, P.cedarBeam, { at: [CC - 0.5, 0.37, ZF - T - 0.45], ...solid });
    b.box(4.4, 0.36, 1.1, mix(stone, P.earth, 0.35), { at: [CC, 0, ZF + 0.55], ...solid });
    for (const s of [1, -1]) b.shed(1.4, 1.1, 0.36, mix(stone, P.earth, 0.35), { at: [CC + s * 2.9, 0, ZF + 0.55], high: s > 0 ? '-x' : '+x', ...solid });
    b.box(1.1, 0.36, T, tint(stone, 0.03), { at: [CC, 0, ZF - T / 2], ...solid });
    b.box(1.1, 0.2, 0.36, tint(stone, 0.03), { at: [CC + 0.05, 0, ZF - T - 0.18], ...solid });

    // ---- the wall between court and hall, and the hall's side wall with the lattice in it
    b.archWall(9 + T, H, T, coat, { at: [HC + T / 2, 0, HZ1 + T / 2], openings: 1, openW: 1.3, openH: 2.3, shape: 'pointed', ...solid });
    b.box(XR - T - HX1 - T, H, T, coat, { at: [(XR - T + HX1 + T) / 2, 0, HZ1 + T / 2], ...solid });
    b.box(T * 0.6, 1.0, 8, pl, { at: [HX1 + 0.18, 0, HZ], ...solid });
    b.box(T * 0.6, H - 2.3, 8, pl, { at: [HX1 + 0.18, 2.3, HZ], ...solid });
    for (const z of [HZ0 + 0.7, HZ1 - 0.7]) b.box(T * 0.6, 1.3, 1.4, pl, { at: [HX1 + 0.18, 1, z], ...solid });
    b.lattice(5.2, 1.3, P.cedarBeam, { at: [HX1 + 0.2, 1, HZ], facing: '+x', pattern: 'diamond', cells: [12, 3], backing: null });
    b.panel(8, H - 0.2, pl, { at: [HX0, 0.1, HZ], facing: '+x', depth: 0.03 });
    b.panel(9, H - 0.2, pl, { at: [HC, 0.1, HZ0], facing: '+z', depth: 0.03 });

    // ---- the hall: floor, mats, four odd columns, arches between them and the dome
    b.box(XR - XL - T * 2, 0.08, 8, tint(stone, -0.05), { at: [0, 0, HZ], ...solid });
    b.loose(() => { for (const [x, z, w, d] of [[-3.1, 0, 1.9, 6.2], [3.1, 0, 1.9, 6.2], [0, 3, 3.6, 1.4]] as const) b.box(w, 0.03, d, P.reedMat, { at: [HC + x, 0.08, HZ + z] }); });
    let k = 0;
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const base = [0.16, 0.34, 0.24, 0.16][k];
      b.box(0.66, base, 0.66, P.melekeLimestone, { at: [HC + sx * C, 0.08, HZ + sz * C], ...solid });
      b.column(0.22, 2.42 - base, [P.marble, P.aswanGranite, P.melekeLimestone, P.greyGranite][k++], { at: [HC + sx * C, 0.08 + base, HZ + sz * C], order: 'corinthian', segs: 8 });
    }
    const S = C * 2 + 0.5;
    for (const s of [1, -1]) {
      b.archWall(S, 1.62, 0.5, pl, { at: [HC, 2.5, HZ + s * C], openings: 1, openW: S - 1, openH: 1.3, shape: 'pointed', ...solid });
      b.archWall(S - 1, 1.62, 0.5, pl, { at: [HC + s * C, 2.5, HZ], facing: '+x', openings: 1, openW: S - 1.02, openH: 1.3, shape: 'pointed', ...solid });
    }
    b.cyl(S / 2 - 0.05, 0.55, P.vaultPlaster, { at: [HC, 4.12, HZ], segs: 8, rotY: Math.PI / 8, ...solid });
    for (const a of [0, 1, 2, 3]) b.panel(0.4, 0.4, P.windowDark, { at: [HC + Math.sin(a * Math.PI / 2) * (S / 2 - 0.19), 4.2, HZ + Math.cos(a * Math.PI / 2) * (S / 2 - 0.19)], facing: (a * Math.PI) / 2, shape: 'round' });
    b.dome(S / 2 - 0.12, P.vaultPlaster, { at: [HC, 4.67, HZ], squash: 0.8, segs: 14, ...solid });

    // ---- the ark on the back wall, the platform under the dome, lamps
    ark(b, 1.5, 2.1, [HC, 0.3, HZ0 + 0.04], P.cedarBeam, P.frescoRed);
    b.box(2.3, 0.22, 1.2, tint(stone, 0.02), { at: [HC, 0.08, HZ0 + 0.6], ...solid });
    b.box(1.9, 0.5, 1.7, P.cedarBeam, { at: [HC, 0.08, HZ], ...solid });
    b.sym((s) => b.box(0.08, 0.75, 1.7, tint(P.cedarBeam, 0.06), { at: [HC + s * 0.91, 0.58, HZ], ...solid }));
    b.box(1.0, 0.8, 0.45, tint(P.cedarBeam, 0.05), { at: [HC, 0.58, HZ - 0.55], ...solid });
    for (const x of [-3.1, 3.1]) hangingLamp(b, HC + x, 2.4, HZ - 1, H, 0.2);
    hangingLamp(b, HC, 2.6, HZ0 + 1.5, H, 0.2);
    // beams that the roof lies on
    for (const s of [1, -1]) for (const z of [-1, 1]) b.box(4.5 - C, 0.2, 0.2, P.cedarBeam, { at: [HC + s * (4.5 + C) / 2, H - 0.22, HZ + z * C], ...solid });
    b.box(9, 0.2, 0.2, P.cedarBeam, { at: [HC, H - 0.22, HZ0 + 1.5], ...solid });

    // ---- the flat roofs round the dome
    const roof = (x0: number, x1: number, z0: number, z1: number, y: number) => b.box(x1 - x0, 0.26, z1 - z0, mud, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], ...solid });
    const ring = S / 2;
    roof(XL, HC - ring, ZB, HZ1 + T, H);
    if (cut) roof(HC - ring, XR, ZB, ZB + 0.3, H);
    else {
      roof(HC + ring, XR, ZB, HZ1 + T, H);
      roof(HC - ring, HC + ring, ZB, HZ - ring, H);
      roof(HC - ring, HC + ring, HZ + ring, HZ1 + T, H);
      b.box(W, 0.4, 0.3, coat, { at: [0, H + 0.26, HZ1 + T - 0.15], ...solid });
      b.box(0.3, 0.4, HZ1 + T - ZB - 0.6, coat, { at: [XR - 0.15, H + 0.26, (ZB + HZ1 + T) / 2], ...solid });
      roofRoller(b, [4.6, H + 0.26, -3], 0.4);
      b.box(1.6, 0.04, 1.1, P.wheatRipe, { at: [4.4, H + 0.26, -5.8] });
    }
    b.box(W, 0.4, 0.3, coat, { at: [0, H + 0.26, ZB + 0.15], ...solid });
    b.box(0.3, 0.4, HZ1 + T - ZB - 0.6, coat, { at: [XL + 0.15, H + 0.26, (ZB + HZ1 + T) / 2], ...solid });

    // ---- round the court: a store on the left, the stair to the roof on the right
    b.box(0.4, HF, ZF - T - CZ0, coat, { at: [CX0 - 0.2, 0, (ZF - T + CZ0) / 2], ...solid });
    b.box(0.4, HF, ZF - T - CZ0, coat, { at: [CX1 + 0.2, 0, (ZF - T + CZ0) / 2], ...solid });
    b.panel(0.9, 1.8, P.cedarBeam, { at: [CX0, 0.08, CZ0 + 1.5], facing: '+x' });
    b.panel(0.9, 1.8, P.cedarBeam, { at: [CX1, 0.08, CZ0 + 1.1], facing: '-x' });
    b.box(CX1 - CX0, 0.08, ZF - T - CZ0, tint(P.mizziLimestone, -0.02), { at: [CC, 0, (ZF - T + CZ0) / 2], ...solid });
    roof(XL, CX0, CZ0, ZF, HF);
    roof(CX1, XR, CZ0, ZF, HF);
    b.box(CX0 - XL, 0.35, 0.3, coat, { at: [(XL + CX0) / 2, HF + 0.26, ZF - 0.15], ...solid });
    b.box(XR - CX1, 0.35, 0.3, coat, { at: [(XR + CX1) / 2, HF + 0.26, ZF - 0.15], ...solid });
    b.box(CX1 - CX0, 0.12, T + 0.06, tint(mud, 0.03), { at: [CC, HF, ZF - T / 2], ...solid });
    b.stairs(0.9, HF + 0.26, 4.2, 13, tint(stone, 0.02), { at: [CX1 - 0.45, 0, CZ0 + 2.75], rotY: Math.PI });
    cisternHead(b, [CC + 0.5, 0.08, 4.1], 0, { r: 0.42, trough: false });
    waterJars(b, [CX0 + 0.7, 0.08, 5.6], Math.PI / 2, { kind: 'zir', n: 2 });
    b.box(0.22, 0.24, 0.16, P.windowLit, { at: [CC + 1, 1.7, ZF - T - 0.09], ...solid });
    b.light([CC + 0.8, 0.1, ZF - T - 0.6], 2.6, 0xffa850);

    // ---- after the earthquake: a corner in new stone, with props against it
    if (b.since(1034)) {
      const fresh = tint(P.melekeLimestone, 0.03);
      for (let i = 0; i < 7; i++) {
        const l = [2.5, 2.1, 2.7, 2.2, 1.8, 1.4, 1.0][i];
        b.box(l, 0.43, 0.14, fresh, { at: [XR + 0.08 - l / 2, i * 0.455 + 0.02, ZF + 0.03], ...solid });
        b.box(0.14, 0.43, l * 0.9, fresh, { at: [XR + 0.03, i * 0.455 + 0.02, ZF + 0.1 - (l * 0.9) / 2], ...solid });
      }
      for (const x of [4.6, 5.9]) b.beam([x, 0, ZF + 1.7], [x, 2.7, ZF + 0.12], 0.2, 0.2, P.cedarBeam, { jitter: false });
      b.beam([4.2, 2.68, ZF + 0.18], [6.4, 2.68, ZF + 0.18], 0.16, 0.24, P.cedarBeam, { jitter: false });
      b.beam([XR + 1.6, 0, 5.6], [XR + 0.12, 2.7, 5.6], 0.2, 0.2, P.cedarBeam, { jitter: false });
    }

    b.collider(W, T, { at: [0, 0, ZB + T / 2] });
    b.collider(T, ZF - ZB, { at: [XL + T / 2, 0, zc] });
    b.collider(T, ZF - ZB, { at: [XR - T / 2, 0, zc] });
    b.collider(CC - 0.5 - XL, T, { at: [(XL + CC - 0.5) / 2, 0, ZF - T / 2] });
    b.collider(XR - CC - 0.5, T, { at: [(XR + CC + 0.5) / 2, 0, ZF - T / 2] });
    b.collider(CX0 - XL, ZF - CZ0, { at: [(XL + CX0) / 2, 0, (CZ0 + ZF) / 2] });
    b.collider(XR - CX1 + 0.9, ZF - CZ0, { at: [(XR + CX1 - 0.9) / 2, 0, (CZ0 + ZF) / 2] });
    b.collider(HC - 0.65 - XL, T, { at: [(XL + HC - 0.65) / 2, 0, HZ1 + T / 2] });
    b.collider(XR - HC - 0.65, T, { at: [(XR + HC + 0.65) / 2, 0, HZ1 + T / 2] });
    b.collider(T, 8, { at: [HX1 + 0.2, 0, HZ] });
    b.collider(1.9, 1.7, { at: [HC, 0, HZ] });
  },
};
