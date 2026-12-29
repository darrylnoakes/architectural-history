import { P, cisternHead, mix, tabun, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, archFlats, archFrame, beamEnds, bx, door, drying, flats, flight, floors, hand, holes, jar, ladder, lampNiche, maybe, onFace, onPlane, oneOf, room, shelter, size, stoneSkin, trait, yardWall, type Pt, type Side } from './shared';

/** The slightly pointed curve of the vault, from the springing on one side over the crown to the other: half-width a, `rise` high. */
function pointed(a: number, spring: number, rise: number, n = 8): Pt[] {
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = -1 + (2 * i) / n, q = (1 - Math.abs(t)) * (Math.PI / 2) * 0.86;
    return [Math.sign(t) * a * Math.cos(q) - Math.sign(t) * a * Math.cos((Math.PI / 2) * 0.86) * (1 - Math.abs(t)), spring + (rise * Math.sin(q)) / Math.sin((Math.PI / 2) * 0.86)];
  });
}

/** What is left standing of a vaulted ground floor cut across at z1: side walls, vault, and the cut face. x from xa to xb. */
function cutVault(b: Builder, xa: number, xb: number, z0: number, z1: number, wall: number, spring: number, rise: number, top: number, face: number, inside: number): void {
  const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), c = (x0 + x1) / 2, a = (x1 - x0) / 2 - wall, V = new Mesh(), F = new Mesh(), O = new Mesh(), L = pointed(a, spring, rise), zi = z0 + 0.9;
  for (let i = 0; i + 1 < L.length; i++) {
    const [p, q] = [L[i], L[i + 1]];
    V.quad([c + p[0], p[1], z1], [c + q[0], q[1], z1], [c + q[0], q[1], zi], [c + p[0], p[1], zi]);
    F.quad([c + p[0], p[1], z1], [c + q[0], q[1], z1], [c + q[0], top, z1], [c + p[0], top, z1]);
    F.tri([c, 0, zi], [c + q[0], q[1], zi], [c + p[0], p[1], zi]);
  }
  for (const s of [1, -1]) {
    const i = c + s * a, o = s > 0 ? x1 : x0, q = (m: Mesh, u: number, v: number, w: number, k: number) => (s > 0 ? m.quad([v, w, z1], [u, w, z1], [u, k, z1], [v, k, z1]) : m.quad([u, w, z1], [v, w, z1], [v, k, z1], [u, k, z1]));
    q(F, o, i, 0, top);
    if (s > 0) { V.quad([i, 0, z1], [i, spring, z1], [i, spring, zi], [i, 0, zi]); O.quad([o, 0, z1], [o, 0, z0], [o, top, z0], [o, top, z1]); }
    else { V.quad([i, 0, zi], [i, spring, zi], [i, spring, z1], [i, 0, z1]); O.quad([o, 0, z0], [o, 0, z1], [o, top, z1], [o, top, z0]); }
  }
  F.tri([c, 0, zi], [c + a, 0, zi], [c + a, spring, zi]).tri([c, 0, zi], [c - a, spring, zi], [c - a, 0, zi]);
  O.quad([x1, 0, z0], [x0, 0, z0], [x0, top, z0], [x1, top, z0]);
  V.add(b, inside);
  F.add(b, face);
  O.add(b, tint(face, -0.05));
}

/** About 1120: two narrow vaulted houses side by side, their short ends to the street and their yards behind. */
export const burgessHouse: BuildingDef = {
  id: 'burgess-house',
  name: 'Burgess’s vaulted house',
  style: 'Kingdom of Jerusalem',
  date: 'about 1120',
  summary:
    'Two houses share this plot and the wall between them. Each turns a narrow end to the street and runs back under one stone vault, with a workshop or store below and the living rooms above. In the twelfth century settlers from western Europe lived in whole streets of such houses. ' +
    'Free settlers who were not nobles were called burgesses. Lydda had a burgess court, so some lived here, but how many is not known. Eastern Christians very likely lived in the town too, and probably Muslims; none of their houses has been identified. ' +
    'No Frankish house has been identified at Lod, where only the church is clearly of this age. The model follows the planned villages north of Jerusalem.',
  materials: ['squared limestone', 'limestone rubble', 'lime mortar and plaster', 'timber'],
  lookFor: [
    { label: 'Narrow front', note: 'The short side faces the street, so that many houses fit along it. Those dug at al-Kurum, now in Jerusalem, average about 4 by 10 m inside on the ground floor.', at: [-3.0, 5.7, 6.9] },
    { label: 'Barrel vault', note: 'One long tunnel of stone over the whole ground floor. The slight point given to it here is assumed. It pushes outwards, so the long walls are the thick ones.', at: [3.0, 3.0, 0.9] },
    { label: 'Shared wall', note: 'Here the neighbours build against each other, and one wall carries two vaults.', at: [0, 3.6, 0.9] },
    { label: 'Street stair', note: 'How people reached the upper floor is assumed. This house has stone steps on the street front; its neighbour, once it has an upper floor, has a ladder inside.', at: [-2.4, 2.0, 7.6] },
    { label: 'Yard and cistern', note: 'Rain from the roofs is kept under the yard. The yard and its oven are assumed.', at: [-1.6, 0.6, -6.4] },
  ],
  modelledOn:
    'Generic, from al-Qubeiba (Parva Mahomeria), dug by Bellarmino Bagatti in the 1940s, al-Bira (Magna Mahomeria) and al-Kurum, dug by Alexander Onn in 1992 and Adrian Boas in 1994. The sizes are those of al-Kurum. At Khirbet er-Ram, another Frankish village near Jerusalem, the excavators infer an upper floor from the thickness of the walls. The upper rooms and flat roofs here are inferred too.',
  revisions: [
    { year: 1150, note: 'By about 1150 the lower house has been given an upper floor as well, and a wine press stands under its vault: a plastered floor for treading and a vat for the juice. Presses were found in several houses at al-Qubeiba and al-Kurum. The date of these changes is assumed. In 1156 ninety-two burgesses of al-Bira swore loyalty to its landlord, the church of the Holy Sepulchre; the tradesmen recorded there include a goldsmith, three smiths and three carpenters.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(1150), X = 5.95, zb = -4.9, zf = 6.75, zc = 0.7;
    const stone = oneOf(b, 'stone', [mix(P.mizziLimestone, P.melekeLimestone, 0.4), mix(P.mizziLimestone, P.kurkarSandstone, 0.3), tint(P.mizziLimestone, 0.02)]), joint = tint(stone, -0.05), dressed = tint(P.melekeLimestone, 0.0), terrace = tint(P.vaultPlaster, -0.05);
    const lay = { stone: 1.0, course: 0.48, rough: 0.3 }, f = 3.45, spring = 1.15, rise = 1.95, tw = 1.0;
    const hA = size(b, 'hA', 2.75, 3.3, 3.05), hB = size(b, 'hB', 2.6, 3.1, 2.75), tall = late || maybe(b, 'tall', 0.4, false);

    floors(b, [[-5.7, 5.7, -7.7, zb]], 0.03, mix(P.hamraSoil, P.rendzinaSoil, 0.7));
    floors(b, [[-5.9, 5.9, zf, 7.9]], 0.03, tint(stone, -0.07));

    // ---- the first house, whole: its stair climbs the street front
    const show: Side[] = ['+z', '-z'], wall = { lean: 0.004, foot: 0.02, stone, all: true, lay, uneven: 0.02, dip: 0 };
    const A = room(b, -s * X, 0, zb, zf, f + hA, joint, { ...wall, show, parapet: 0.45, floor: terrace, key: 'A' });
    onFace(b, A, '+z', () => {
      archFlats(b, [[-s * 5.1, 0, 1.0, 2.1]], P.cedarBeam, 'round', 0.055);
      archFrame(b, -s * 5.1, 0, 1.0, 2.1, dressed, 'round', 0.2, 0.1);
      door(b, -s * 0.62, f, 0.82, 1.85, { leaf: P.cedarBeam, jamb: dressed, lintel: dressed, jw: 0.16 });
      archFlats(b, [[-s * 2.7, f + 0.85, 0.5, 1.15], [-s * 3.35, f + 0.85, 0.5, 1.15]], SHADE, 'round', 0.055);
      flats(b, [[-s * 3.02, f + 0.72, 1.4, 0.13]], dressed, 0.07);
      lampNiche(b, -s * 4.2, 1.5);
    });
    flight(b, 0.95, f, 3.1, 13, stone, [-s * 4.2, 0.02, zf + 0.5], s * -Math.PI / 2);
    bx(b, -s * 1.11, -s * 0.06, 0, f, zf, zf + 0.97, stone);
    onFace(b, A, '-z', (u) => { archFlats(b, [[u(-s * 2.6), 0, 0.95, 1.95]], P.cedarBeam, 'round', 0.055); archFrame(b, u(-s * 2.6), 0, 0.95, 1.95, dressed, 'round', 0.18, 0.08); holes(b, [[u(-s * 4.4), 1.9, 0.35, 0.6], [u(-s * 2.2), f + 1.0, 0.45, 0.7]], dressed); });
    // a hearth on the upper floor, its flue in the back wall
    bx(b, -s * 4.6, -s * 3.9, f + hA - 0.3, f + hA + 0.75, zb + 0.03, zb + 0.6, tint(stone, -0.03));
    bx(b, -s * 4.45, -s * 4.05, f + hA + 0.75, f + hA + 0.79, zb + 0.15, zb + 0.48, SHADE);

    // ---- the second house: opened, it is cut across to show the vault
    const topB = tall ? f + hB : f + 0.45;
    const front = () => {
      archFlats(b, [[s * 3.6, 0, 1.9, 2.3]], SHADE, 'round', 0.055);
      archFrame(b, s * 3.6, 0, 1.9, 2.3, dressed, 'round', 0.22, 0.1);
      holes(b, [[s * 1.4, 1.75, 0.35, 0.65]], dressed);
      if (tall) { archFlats(b, [[s * 2.2, f + 0.8, 0.6, 1.2], [s * 4.2, f + 0.8, 0.6, 1.2]], SHADE, 'round', 0.055); flats(b, [[s * 2.2, f + 0.68, 0.95, 0.12], [s * 4.2, f + 0.68, 0.95, 0.12]], dressed, 0.07); }
    };
    if (!cut) {
      const B = room(b, 0.0, s * X, zb + 0.02, zf - 0.02, topB, tint(joint, -0.015), { ...wall, show, parapet: 0.45, floor: terrace, key: 'B' });
      onFace(b, B, '+z', front);
      if (maybe(b, 'crop', 0.5)) drying(b, s * 3, 3.4, B.roof, 2.6, 2.6, oneOf(b, 'crop', [0x5b2b3c, P.barleyField, P.mosaicOchre]));
      if (maybe(b, 'mat', 0.4, false)) shelter(b, s * 1.0, s * 4.6, -3.9, -1.1, B.roof, 1.7);
    } else {
      const inside = tint(P.limePlasterLevant, -0.03), section = tint(stone, 0.05), a = X / 2 - tw, c = (s * X) / 2;
      cutVault(b, s * 0.02, s * X, zb + 0.02, zc, tw, spring, rise, f, section, inside);
      onPlane(b, '-z', zb + 0.02, (u) => stoneSkin(b, Math.min(u(s * 0.1), u(s * 5.9)), Math.max(u(s * 0.1), u(s * 5.9)), 0.02, topB - 0.1, stone, { ...lay, key: 'Bb' }));
      floors(b, [[c - a, c + a, zb + 0.9, zf - 0.8]], 0.05, tint(P.nariChalk, -0.05));
      if (tall) {
        // the room above, under its beams
        const w = 0.55, y1 = topB - 0.45;
        bx(b, s * 0.02, s * X, f, topB, zb + 0.02, zb + w, joint);
        bx(b, s * (X - w), s * X, f, topB, zb + w, zc, joint);
        bx(b, s * 0.02, s * w, f, topB, zb + w, zc, joint);
        bx(b, s * w, s * (X - w), y1 - 0.25, y1, zb + w, zc, terrace);
        for (const z of [-3.6, -2.3, -1.0, 0.3]) bx(b, s * w, s * (X - w), y1 - 0.45, y1 - 0.25, z - 0.09, z + 0.09, P.cedarBeam);
        floors(b, [[s * w, s * (X - w), zb + w, zc]], f + 0.02, tint(inside, -0.05));
        onPlane(b, '+z', zb + w, (u) => { flats(b, [[u(c), f + 0.02, X - w * 2, y1 - f - 0.27]], inside, 0.01); flats(b, [[u(c), f + 1.0, 0.5, 0.75]], SHADE, 0.03); });
        bx(b, s * 3.6, s * 5.3, f + 0.02, f + 0.45, -3.9, -1.9, P.cedarBeam);
        bx(b, s * 3.65, s * 5.25, f + 0.45, f + 0.6, -3.85, -1.95, 0x8c3a34);
        ladder(b, [s * 1.55, 0.05, zc + 1.2], [s * 1.3, f + 0.8, zc + 0.05], 0.5, 7);
      } else {
        floors(b, [[s * 0.02, s * X, zb + 0.02, zc]], f + 0.02, terrace);
        bx(b, s * 0.02, s * X, f, topB, zb + 0.02, zb + 0.35, joint);
        bx(b, s * (X - 0.33), s * X, f, topB, zb + 0.35, zc, joint);
      }
      // the front of the house, down to its lowest stones
      for (const q of [[s * 0.02, s * tw, zc, zf], [s * (X - tw), s * X, zc, zf], [s * tw, s * 2.6, zf - 0.8, zf], [s * 4.6, s * (X - tw), zf - 0.8, zf]]) bx(b, q[0], q[1], 0, 0.6, q[2], q[3], section);
      if (late) {
        bx(b, s * 1.9, s * 3.9, 0.05, 0.5, -3.7, -1.9, stone);
        floors(b, [[s * 2.1, s * 3.7, -3.5, -1.9]], 0.515, tint(P.cisternPlaster, 0.03));
        for (const q of [[s * 1.9, s * 3.9, -3.75, -3.55], [s * 1.9, s * 2.1, -3.55, -1.9], [s * 3.7, s * 3.9, -3.55, -1.9]]) bx(b, q[0], q[1], 0.5, 0.85, q[2], q[3], stone);
        bx(b, s * 2.3, s * 3.5, 0.05, 0.42, -1.9, -0.7, stone);
        floors(b, [[s * 2.5, s * 3.3, -1.7, -0.9]], 0.43, 0x5b2b3c);
      }
      for (let i = 0; i < 4; i++) jar(b, [s * (4.55 - (i % 2) * 0.55), 0.05, 1.6 + i * 0.5], 0.25, i % 2 ? tint(P.terracotta, 0.05) : P.terracotta, 1.35);
      bx(b, s * 1.2, s * 1.9, 0.75, 0.85, 3.1, 5.0, P.cedarBeam);
      for (const z of [3.3, 4.8]) bx(b, s * 1.25, s * 1.85, 0.05, 0.75, z - 0.06, z + 0.06, P.cedarBeam);
    }
    if (tall && !cut) onPlane(b, '-z', zb + 0.02, (u) => holes(b, [[u(s * 3), f + 1.0, 0.45, 0.7]], dressed));
    onPlane(b, '-z', zb - 0.02, (u) => { archFlats(b, [[u(s * 3.0), 0, 0.95, 1.95]], P.cedarBeam, 'round', 0.055); archFrame(b, u(s * 3.0), 0, 0.95, 1.95, dressed, 'round', 0.18, 0.08); });
    if (tall) onPlane(b, '-z', zb, (u) => beamEnds(b, u(s * 0.8), u(s * 5.2), topB - 0.75, 1.1));

    // ---- the yards behind
    const gy = 1.9;
    yardWall(b, 5.8, -7.68, -5.8, -7.68, gy, joint, { stone, show: 1, all: true, lay: { ...lay, rough: 0.9 }, key: 'back' });
    for (const x of [5.74, -5.74]) yardWall(b, x, zb, x, -7.8, gy, joint, { stone, key: `s${x}` });
    yardWall(b, 0, zb, 0, -7.6, 1.5, joint, { stone, key: 'mid' });
    cisternHead(b, [-s * 1.6, 0.04, -6.4], 0, { r: 0.42, h: 0.55, color: dressed, square: true, trough: false });
    tabun(b, [-s * 4.8, 0.04, -6.8], -s * 0.6, { r: 0.5, color: tint(P.mudBrickCanaan, 0.02), lit: true });
    b.light([-s * 4.4, 0, -6.3], 2.2, 0xff8a3c);
    if (maybe(b, 'vine', 0.6)) shelter(b, s * 1.0, s * 4.6, -7.2, -5.3, 0.04, 2.3, P.vineLeaf, true);
    const n = Math.floor(trait(b, 'casks') * 3);
    for (let i = 0; i < n; i++) b.cyl(0.27, 0.75, tint(P.cedarBeam, 0.05), { at: [s * (0.55 + i * 0.6), 0.03, zf + 0.42], segs: 7, ...Q });

    b.collider(11.9, zf - zb, { at: [0, 0, (zf + zb) / 2] });
    b.collider(4.2, 1, { at: [-s * 2.1, 0, zf + 0.5] });
    b.collider(11.6, 0.4, { at: [0, 0, -7.68] });
    for (const x of [5.74, 0, -5.74]) b.collider(0.4, 2.9, { at: [x, 0, -6.3] });
  },
};
