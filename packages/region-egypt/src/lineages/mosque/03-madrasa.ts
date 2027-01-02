import { P, donkey, tint, type BuildingDef } from '@ah/kit';
import { STILL, archRow, arched, crescent, crest, crestRound, flat, hangingLamp, pulpit, rect, ribbedDome, rim, slab, strokes, type Pt } from './shared';

/*
 * A law school with its founder's tomb, 26 x 32 m, standing by itself on a street corner: the street
 * runs along +Z and a lane along +X. The court is open, with a vaulted hall on each side of it; the
 * blocks between the halls hold the students' cells on two floors.
 */

const H = 7, FH = 8.2; // roof of the cells, height of the street front
const CX = 5.5, C0 = -5, C1 = 7; // the court
const TX = 9.3, TZ = 12.5; // the tomb
const PX = -7; // the portal

export const madrasa: BuildingDef = {
  id: 'madrasa',
  name: 'Madrasa with founder’s tomb',
  style: 'Bahri Mamluk, provincial',
  date: 'c. 1310',
  summary:
    'A school of Islamic law, built and endowed by a rich man of the port, who will be buried in it. The income of shops and fields pays the teachers and feeds the students. ' +
    'Four vaulted halls (iwans) open on a small court, the deepest on the side of Mecca; the students live in cells on two floors in the corners. ' +
    'The passage from the street turns a corner, so nobody sees in, and the founder’s dome stands at the street corner, where people passing would say a prayer for him.',
  materials: ['limestone', 'fired brick, plastered', 'red and cream striped masonry', 'carved stucco', 'turned wood', 'bronze'],
  modelledOn:
    'Qus is said to have had sixteen places of teaching in the early fourteenth century (after Jean-Claude Garcin’s study of the town, 1976); none stands. The form comes from Cairo, at a provincial size: four halls on a court, as in the school of the sultan al-Nasir Muhammad (about 1303), and a ribbed dome like that over the tomb of the Sufi sheikh Zayn al-Din Yusuf (1298). The number of cells is a guess.',
  influences: ['madrasa-syria', 'mamluk-jerusalem'],
  lookFor: [
    { label: 'Iwan', note: 'A vaulted hall closed on three sides and open to the court on the fourth. Classes sat on mats in its shade; the largest, facing Mecca, is also the prayer hall.', at: [0, 5.4, C0 + 0.5] },
    { label: 'Stalactite portal', note: 'A tall, shallow recess whose head is filled with tiers of small hanging niches, with a stone bench on each side of the door.', at: [PX, 8.0, 16.2] },
    { label: 'Founder’s tomb', note: 'A square room on the street corner under a ribbed plaster dome. Its windows are low, so that people in the street can hear the reading inside.', at: [TX, 13.6, TZ + 2.9] },
    { label: 'Students’ cells', note: 'Small rooms, one door and one window each, fill the corners between the halls on two floors.', at: [-CX + 0.15, 4.9, -3.2] },
    { label: 'Striped masonry', note: 'Courses of red and cream (ablaq in Arabic), here partly painted on plaster. It is kept for the street front and the arches.', at: [-0.8, 3.4, 16.15] },
  ],
  revisions: [{ year: 1420, note: 'After the plague and the loss of the Red Sea trade the endowment no longer pays. The students’ cells are empty and two of the halls are walled up with mud brick; the hall towards Mecca still serves the neighbours as a prayer room. This is what is recorded of many such schools, not of one in particular.' }],
  build(b) {
    const st = P.cairoLimestone, red = P.ablaqRed, cream = P.ablaqCream, pl = P.stuccoIvory, outer = P.mudPlasterNile, dark = tint(outer, -0.4), wood = P.cedarMast;
    slab(b, -13, 13, -16, 16, 0, 0.08, tint(st, -0.03));
    // ---- the solid blocks that hold the cells, and their flat roofs
    const block = (x0: number, x1: number, z0: number, z1: number, h: number, sides: string, c: number) => {
      slab(b, x0, x1, z0, z1, 0, h, c, { solid: true });
      if (sides) rim(b, x0, x1, z0, z1, h, 0.55, c, sides);
    };
    b.sym((s) => {
      const L = (a: number, c: number): Pt => (s > 0 ? [a, c] : [-c, -a]);
      const io = s > 0 ? 'e' : 'w', inn = s > 0 ? 'w' : 'e';
      block(...L(3.6, 13), -16, C0, H, 'ns' + io, outer);
      block(...L(CX, 13), C0, -1.8, H, io + inn, outer);
      block(...L(CX, 13), 3.8, C1, H, io + inn, outer);
    });
    slab(b, -3.6, 3.6, -16, -15.5, 0, 8.6, outer, { solid: true });
    block(-13, -9.8, C1, 16, FH, 'wn', outer);
    block(-9.8, -2.6, C1, 12.9, H, 'n', outer);
    block(-4.2, 2.6, 11.5, 16, FH, '', outer);
    block(2.6, 5.8, C1, 16, FH, 'n', outer);
    block(5.8, 13, C1, 9, FH, 'ne', outer);

    // ---- the four halls: pointed barrel vaults, each with a striped arch towards the court
    const hall = (x: number, z: number, rotY: number, w: number, len: number, wall: number, rise: number, top: number) => b.group({ at: [x, 0.08, z], rotY }, () => {
      b.brickVault(w, len, rise, pl, { walls: wall, profile: 'pointed', t: 0.5, front: 'open', back: 'wall', low: true, at: [0, 0, -len / 2] });
      archRow(b, w, 1, pl, { at: [0, 0, 0.05], spring: wall, rise: rise - 0.6, top, pier: 1.1, t: 0.5, shape: 'pointed', vous: [red, cream] });
      b.sym((s) => b.box(0.55, wall, 0.5, pl, { at: [s * (w / 2 - 0.275), 0, 0.05] }));
      crest(b, w, 0.6, pl, { at: [0, top, 0.05], pitch: 0.95 });
      b.box(w - 1.2, 0.05, len - 1, P.reedMat, { at: [0, 0, -len / 2 + 0.1] });
    });
    hall(0, C0, 0, 7.2, 10.5, 4.6, 3.3, 8.5);
    hall(0, C1, Math.PI, 5.2, 4.5, 4.1, 2.5, 7.4);
    hall(CX, 1, -Math.PI / 2, 5.6, 7.1, 4.1, 2.6, 7.5);
    hall(-CX, 1, Math.PI / 2, 5.6, 7.1, 4.1, 2.6, 7.5);
    b.sym((s) => {
      b.collider(0.5, 10.5, { at: [s * 3.35, 0, -10.2] });
      slab(b, s > 0 ? 12.6 : -13, s > 0 ? 13 : -12.6, -1.8, 3.8, 0, H, outer, { solid: true });
    });

    // ---- cells: doors and small windows to the court, slits to the outside
    const doors: Pt[][] = [], wins: Pt[][] = [];
    for (const y of [0.1, 3.5]) for (const u of [2.3, 4.3, -4.9, -6.2]) (u === 4.3 || u === -6.2 ? wins : doors).push(u === 4.3 || u === -6.2 ? arched(u, y + 1.0, 0.55, 0.9) : arched(u, y, 0.85, 1.9));
    const mir = (o: Pt[][]) => o.map((p) => p.map(([x, y]): Pt => [-x, y]));
    // on the west side of the court (facing +x) u runs towards -z, on the east side towards +z
    flat(b, doors, wood, { at: [-CX, 0, 0], facing: '+x' });
    flat(b, wins, dark, { at: [-CX, 0, 0], facing: '+x' });
    flat(b, mir(doors), wood, { at: [CX, 0, 0], facing: '-x' });
    flat(b, mir(wins), dark, { at: [CX, 0, 0], facing: '-x' });
    flat(b, [-4.5, 4.5].flatMap((x) => [0.1, 3.5].map((y) => arched(x, y, 0.85, 1.9))), wood, { at: [0, 0, C0] });
    flat(b, [-4.1, 4.1].flatMap((x) => [0.1, 3.5].map((y) => arched(x, y, 0.9, y < 1 ? 2.2 : 1.9))), wood, { at: [0, 0, C1], facing: '-z' });
    // a boarded walk along the upper doors
    b.sym((s) => {
      for (const [z0, z1] of [[C0, -1.9], [3.9, C1]]) {
        slab(b, s > 0 ? CX - 1 : -CX, s > 0 ? CX : -CX + 1, z0, z1, 3.38, 3.5, P.mashrabiyaWood);
        b.box(0.07, 0.8, z1 - z0, P.mashrabiyaWood, { at: [s * (CX - 0.97), 3.5, (z0 + z1) / 2] });
      }
    });
    const slits = (us: number[]) => us.flatMap((u) => [rect(u, 1.7, 0.45, 0.8), rect(u, 4.9, 0.45, 0.8)]);
    flat(b, slits([14.3, 11.8, 9.3, 6.8, 3.8, -5, -7.9]), dark, { at: [13, 0, 0], facing: '+x' });
    flat(b, slits([-14.3, -11.8, -9.3, -6.8, -3.8, 5, 8.2, 11.4]), dark, { at: [-13, 0, 0], facing: '-x' });
    flat(b, slits([-11.6, -8.9, -6, 6, 8.9, 11.6]), dark, { at: [0, 0, -16], facing: '-z' });
    flat(b, [arched(0, 5.7, 1, 1.6)], P.windowDark, { at: [0, 0, -16], facing: '-z' });

    // ---- the street front: stripes, tall recesses with grilled windows, stepped cresting
    b.ablaq(6.8, FH, st, red, { at: [-0.8, 0, 16.0], course: 0.45 });
    b.ablaq(3.2, FH, st, red, { at: [4.2, 0, 16.0], course: 0.45 });
    b.ablaq(3.2, FH, st, red, { at: [-11.4, 0, 16.0], course: 0.45 });
    const bays = [-11.4, -2.5, 0.9, 4.2];
    flat(b, bays.map((x) => arched(x, 1.2, 1.7, 6.1)), cream, { at: [0, 0, 16], z: 0.09 });
    flat(b, bays.flatMap((x) => [rect(x, 1.6, 1.1, 1.9), arched(x, 5.0, 0.9, 1.5)]), P.windowDark, { at: [0, 0, 16], z: 0.12 });
    flat(b, bays.flatMap((x) => [-0.36, 0, 0.36].map((d) => rect(x + d, 1.6, 0.07, 1.9)).concat([rect(x, 2.2, 1.1, 0.07), rect(x, 2.85, 1.1, 0.07)])), P.bronze, { at: [0, 0, 16], z: 0.14 });
    b.sym((s) => crest(b, s > 0 ? 10 : 3.2, 0.8, st, { at: [s > 0 ? 0.8 : -11.4, FH, 15.85], pitch: 1.05 }));
    // portal
    b.pishtaq(5.6, 10.4, 3.6, st, { at: [PX, 0, 14.6], recessForm: 'stalactite', tiers: 3, open: 2.9, openH: 8.4, recess: 1.4, stripes: red, course: 0.45, benches: P.marble, door: { w: 1.4, h: 2.7, color: P.bronze } });
    crestRound(b, PX - 2.8, PX + 2.8, 12.8, 16.4, 10.4, 0.8, st, 'nsew', 1.05);
    b.collider(5.6, 2.4, { at: [PX, 0, 14] });
    b.box(3.4, 0.16, 0.8, P.greyGranite, { at: [PX, 0, 16.7] });

    // ---- the tomb: a striped cube, corners cut back, an eight-sided drum, the ribbed dome
    b.ablaq(7, 8.6, st, red, { at: [TX, 0, TZ], d: 7, course: 0.45 });
    b.collider(7, 7, { at: [TX, 0, TZ] });
    crestRound(b, TX - 3.5, TX + 3.5, TZ - 3.5, TZ + 3.5, 8.6, 0.75, st, 'nsew', 1.0);
    b.cyl(3.75, 0.7, st, { at: [TX, 8.6, TZ], rTop: 3.55, segs: 8, rotY: Math.PI / 8 });
    b.cyl(3.4, 1.8, pl, { at: [TX, 9.3, TZ], rTop: 3.3, segs: 8, rotY: Math.PI / 8 });
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = 3.36 * Math.cos(Math.PI / 8); flat(b, [arched(0, 0.35, 0.75, 1.2, 'keel')], dark, { at: [TX + Math.sin(a) * r, 9.3, TZ + Math.cos(a) * r], facing: a, z: 0.02 }); }
    ribbedDome(b, 3.1, 3.75, [TX, 11.1, TZ], pl, 16);
    crescent(b, [TX, 14.75, TZ], 1.7);
    for (const [facing, at] of [['+z', [TX, 0, TZ + 3.5]], ['+x', [TX + 3.5, 0, TZ]]] as const) {
      flat(b, [arched(0, 1.0, 2.6, 6.6)], cream, { at: [...at], facing, z: 0.05 });
      flat(b, [rect(0, 1.3, 1.6, 2.2), arched(-0.55, 5.2, 0.8, 1.5), arched(0.55, 5.2, 0.8, 1.5)], P.windowDark, { at: [...at], facing, z: 0.07 });
      flat(b, [-0.6, -0.2, 0.2, 0.6].map((d) => rect(d, 1.3, 0.07, 2.2)).concat([1.9, 2.5, 3.1].map((y) => rect(0, y, 1.6, 0.07))), P.bronze, { at: [...at], facing, z: 0.09 });
      flat(b, [rect(0, 4.1, 2.4, 0.5)], P.reliefGreen, { at: [...at], facing, z: 0.07 });
      flat(b, strokes(0, 4.1, 2.3, 0.5), cream, { at: [...at], facing, z: 0.09 });
    }

    // ---- the prayer niche, a low pulpit, lamps; a pool in the court
    b.archway(2.6, 3.9, cream, { at: [0, 0.1, -15.2], t: 0.35, open: 1.3, openH: 2.8, shape: 'pointed', blind: tint(red, -0.03), surround: cream, surround2: red });
    pulpit(b, [2.1, 0.1, -14.9], wood);
    hangingLamp(b, [0, 3.6, -9.5], 3.8);
    hangingLamp(b, [0, 3.4, 9], 3);
    b.sym((s) => hangingLamp(b, [s * 8.5, 3.4, 1], 3));
    b.lathe([[1.5, 0], [1.5, 0.55], [1.2, 0.55], [1.2, 0.3]], P.marble, { at: [0, 0.08, 1], segs: 8 });
    b.cyl(1.22, 0.03, P.water, { at: [0, 0.4, 1], segs: 8, mat: 'glass' });
    b.collider(2.6, 2.6, { at: [0, 0, 1] });
    // stair heads and mats on the terraces
    slab(b, -12.4, -10, -9, -6, H, H + 2.1, outer);
    flat(b, [rect(0, H, 0.85, 1.75)], wood, { at: [-10, 0, -7.4], facing: '+x' });
    b.loose(() => b.box(2, 0.05, 1.4, P.reedMat, { at: [9, H, -11] }));
    b.loose(() => b.box(1.6, 0.05, 2, P.reedMat, { at: [-7, H, -12.5] }));
    donkey(b, [-2.2, 0, 17.4], 1.5, { panniers: true });

    // ---- 1420: two halls walled up, the upper cells blocked
    if (b.since(1420)) {
      b.sym((s) => {
        b.box(0.35, 4.6, 4.5, P.mudBrickEgypt, { at: [s * (CX + 0.05), 0.08, 1], ...STILL });
        flat(b, [rect(0, 0.08, 1.0, 1.9)], wood, { at: [s * (CX - 0.13), 0, 1], facing: s > 0 ? '-x' : '+x' });
        flat(b, [2.3, -4.9].map((u) => arched(s > 0 ? -u : u, 3.5, 0.95, 2.0)), P.mudBrickEgypt, { at: [s * CX, 0, 0], facing: s > 0 ? '-x' : '+x', z: 0.05 });
      });
      flat(b, [rect(-0.9, 0, 3.4, 1.1), rect(4.3, 0, 1.9, 0.8)], P.romanBrickEgypt, { at: [0, 0, 16], z: 0.16 });
    }
  },
};
