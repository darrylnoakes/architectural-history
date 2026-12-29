import { P, cisternHead, citrusTree, donkey, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, archFlats, archFrame, bx, domedRoof, flats, flight, floors, hand, holes, jar, lampNiche, maybe, onFace, onPlane, oneOf, patches, paving, room, shelter, shuttered, size, stoneSkin, trait, vaultSection, vaultWebs, washing, waterTank, yardWall } from './shared';

/** About 1270: two cross-vaulted rooms on a walled yard, each a low dome in the terrace. */
export const vaultedHouse: BuildingDef = {
  id: 'vaulted-house',
  name: 'Vaulted courtyard house',
  style: 'Mamluk and Ottoman Palestine',
  date: 'about 1270',
  summary:
    'The house of the old Arab towns of Palestine, built with hardly any wood. Walls of rubble nearly a metre thick carry one cross vault over each square room, and on the terrace every vault shows as a low plastered dome. A blank wall with an arched door shuts the yard from the lane, and an outside stair climbs to the roof. ' +
    'Several generations shared such a yard and built on as sons married. ' +
    'Whole quarters of them stood in Lod, Ramla, Jaffa, Nablus and Hebron, mostly of the eighteenth and nineteenth centuries. Few can be dated before 1500, and this early date rests on vaulted houses in Jerusalem.',
  materials: ['limestone rubble', 'dressed limestone', 'lime plaster'],
  lookFor: [
    { label: 'Low domes', note: 'The backs of the vaults, plastered with lime so that rain runs off to the cistern. One dome, one room.', at: [3.0, 4.9, -5.6] },
    { label: 'Cross vault', note: 'Two tunnels of stone crossing. The weight comes down in the four corners, so the walls between can be hollowed into niches.', at: [3.0, 3.3, -5.4] },
    { label: 'Bedding niches', note: 'Mattresses were folded away here in the morning, and the one room was sitting room, dining room and bedroom.', at: [1.9, 1.5, -6.9] },
    { label: 'Arched door', note: 'The only opening to the lane. It is set so that nobody passing can see into the yard.', at: [-2.6, 1.9, 7.7] },
    { label: 'Cistern', note: 'Each yard had one, filled off the roofs in winter to last the summer.', at: [-0.6, 0.8, 1.2] },
  ],
  modelledOn: 'Generic, from the standing houses of old Lod, Ramla, Jaffa and Nablus, simplified to one yard.',
  revisions: [
    { year: 1750, note: 'By about 1750 a room has been built on the terrace, with a pair of arched windows to catch the sea breeze. It is called the illiyeh, the upper room.' },
    { year: 1875, note: 'By about 1875 there is glass in the windows, there are louvred shutters painted blue, and a tin pipe takes the rain down.' },
    { year: 1950, note: 'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, this family among them, were expelled eastwards. In 1949 the state let the house, room by room, to immigrant families from Bulgaria and North Africa. By 1950 there is a tin-roofed kitchen in the yard, a water tank on the terrace and an electric wire.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, t = 0.9, zb = -7.8, zf = -1.9, zc = (zb + zf) / 2, X = 5.95;
    const stone = oneOf(b, 'stone', [P.mizziLimestone, mix(P.mizziLimestone, P.kurkarSandstone, 0.35), tint(P.mizziLimestone, -0.03)]), joint = tint(stone, -0.05), dressed = tint(P.melekeLimestone, -0.02), roof = P.vaultPlaster;
    const wash = oneOf(b, 'wash', [P.limePlasterLevant, mix(P.limePlasterLevant, P.shutterBlueLevant, 0.12), tint(P.limePlasterLevant, -0.05)]);
    const H = size(b, 'h', 4.3, 4.7, 4.5), par = 0.35, lay = { stone: 1.2, course: 0.52, rough: 0.7 }, swell = size(b, 'swell', 0.55, 0.85, 0.7);

    paving(b, -5.7, 5.7, zf, 7.4, 0.03, mix(stone, P.nariChalk, 0.3), 1.6);

    // ---- the two rooms side by side at the back
    const wall = { lean: 0.008, foot: 0.02, stone, all: true, lay, parapet: par, uneven: 0.04, dip: 0.02 };
    const A = room(b, -s * X, 0, zb, zf, H, joint, { ...wall, show: ['+z', '-z'], floor: tint(roof, -0.03), key: 'A' });
    if (!cut) {
      const B = room(b, 0, s * X, zb, zf, H, joint, { ...wall, show: ['+z', '-z'], floor: tint(roof, -0.03), key: 'B' });
      domedRoof(b, s * 0.35, s * (X - 0.3), zb + 0.3, zf - 0.3, B.roof + 0.01, swell, roof);
    } else {
      // cut through the middle of its vault: the back half stands, the front is down to its lowest stones
      const a = X / 2 - t, c = (s * X) / 2, y = H - par, sp = 1.75, rise = 2.0;
      bx(b, s * 0.1, s * X, 0, H, zb, zb + t, joint);
      bx(b, s * (X - t), s * X, 0, H, zb + t, zc - 0.01, joint);
      bx(b, s * 0.0, s * t, 0, y, zb + t, zc - 0.01, joint);
      onPlane(b, '-z', zb, (u) => stoneSkin(b, Math.min(u(0), u(s * X)), Math.max(u(0), u(s * X)), 0.02, H - 0.15, stone, { ...lay, key: 'Bb' }));
      vaultWebs(b, c, zc, a, sp, rise, wash, true, 5);
      const k = (x: number) => { const q = Math.min(1, Math.abs(x) / (X / 2 - 0.45)); return y + swell * Math.pow(1 - q * q, 0.8); };
      vaultSection(b, c, zc, a, X / 2 - 0.02, sp, rise, k, tint(stone, 0.06), 6);
      domedRoof(b, s * 0.1, s * (X - 0.1), zb + 0.3, zf + 0.1, y, swell, roof, true);
      floors(b, [[c - a, c + a, zb + t, zf - t]], 0.05, tint(stone, 0.03));
      onPlane(b, '+z', zb + t, (u) => {
        flats(b, [[u(c), 0.05, a * 2, 3.0]], wash, 0.01);
        archFlats(b, [[u(c) - 1.05, 0.75, 1.15, 1.55], [u(c) + 0.75, 0.75, 1.15, 1.55]], tint(wash, -0.18), 'round', 0.03);
        flats(b, [[u(c) - 1.05, 0.78, 1.0, 0.25], [u(c) + 0.75, 0.78, 1.0, 0.25]], 0x8c3a34, 0.04);
        flats(b, [[u(c) - 1.05, 1.03, 0.95, 0.22], [u(c) + 0.75, 1.03, 0.95, 0.2]], P.shutterBlueLevant, 0.04);
      });
      for (const q of [[s * (X - t), s * X, zc, zf], [0, s * t, zc, zf], [s * t, c - s * 0.55, zf - t, zf], [c + s * 0.55, s * (X - t), zf - t, zf]]) bx(b, q[0], q[1], 0, 0.55, q[2], q[3], joint);
      floors(b, [[c - 1.2, c + 1.2, -4.4, -3.2]], 0.07, 0x8c3a34);
    }

    // ---- a store by the lane, with its own small vault
    const fx = s * size(b, 'store', 0.2, 1.4, 0.7), fz = size(b, 'fz', 3.0, 3.9, 3.5), fh = size(b, 'fh', 3.5, 4.0, 3.75);
    const F = room(b, fx, s * X, fz, 7.8, fh, joint, { ...wall, show: ['+z', '-z'], floor: tint(roof, -0.03), key: 'F' });
    domedRoof(b, fx + s * 0.35, s * (X - 0.3), fz + 0.3, 7.5, F.roof + 0.01, swell * 0.7, roof);
    onFace(b, F, '-z', (u) => { archFlats(b, [[u(fx + s * 1.7), 0, 1.0, 2.0]], SHADE, 'pointed'); archFrame(b, u(fx + s * 1.7), 0, 1.0, 2.0, dressed, 'pointed', 0.2, 0.08); });

    // ---- the wall to the lane and its door
    const gy = size(b, 'gy', 3.1, 3.7, 3.35), dx = (fx - s * X) / 2 + s * 0.15, lo = Math.min(-s * 5.75, fx), hi = Math.max(-s * 5.75, fx);
    yardWall(b, hi, 7.5, lo, 7.5, gy, joint, { t: 0.55, stone, show: 1, all: true, lay, key: 'lane' });
    yardWall(b, -s * 5.74, 7.7, -s * 5.74, zf, gy, joint, { stone, key: 'side' });
    yardWall(b, s * 5.74, fz + 0.1, s * 5.74, zf, gy, joint, { stone, key: 'side2' });
    onPlane(b, '+z', 7.775, () => {
      archFlats(b, [[dx, 0, 1.3, 2.35]], P.cedarBeam, 'pointed', 0.05);
      flats(b, [[dx, 0.05, 0.04, 2.1], [dx, 0.7, 1.2, 0.07], [dx, 1.45, 1.2, 0.07]], tint(P.cedarBeam, -0.1), 0.06);
      archFrame(b, dx, 0, 1.3, 2.35, dressed, 'pointed', 0.3, 0.12);
      lampNiche(b, dx + s * 1.3, 1.5);
    });
    onPlane(b, '-z', 7.225, (u) => archFlats(b, [[u(dx), 0, 1.3, 2.35]], P.cedarBeam, 'pointed', 0.05));
    onFace(b, F, '+z', () => patches(b, [[fx + s * 1.5, 0.5, 2.0, 0.9]], tint(joint, 0.04), 0.06));

    // ---- the room doors and windows, the outside stair
    onFace(b, A, '+z', () => { archFlats(b, [[-s * 2.5, 0, 1.05, 2.15]], P.cedarBeam, 'pointed'); archFrame(b, -s * 2.5, 0, 1.05, 2.15, dressed, 'pointed', 0.22, 0.09); });
    const front = (fn: (u: (w: number) => number) => void) => { if (!cut) onPlane(b, '+z', zf - 0.01, fn); };
    front(() => { archFlats(b, [[s * 3.0, 0, 1.05, 2.15]], SHADE, 'pointed', 0.06); archFrame(b, s * 3.0, 0, 1.05, 2.15, dressed, 'pointed', 0.22, 0.09); });
    onFace(b, A, '-z', (u) => holes(b, [[u(-s * 3), 2.6, 0.45, 0.6]], dressed));
    flight(b, 1.05, A.roof + 0.05, 5.6, 13, stone, [-s * 4.95, 0.03, zf + 5.5]);

    // ---- the yard
    const oven = maybe(b, 'oven', 0.7);
    cisternHead(b, [-s * 0.6, 0.04, 1.2], 0, { r: 0.45, h: 0.6, color: dressed, square: maybe(b, 'square', 0.4, false), trough: false });
    if (oven) { tabun(b, [s * 4.8, 0.05, -0.9], -s * 0.8, { r: 0.55, color: tint(P.mudBrickCanaan, 0.02), lit: true }); b.light([s * 4.4, 0, -0.4], 2.2, 0xff8a3c); }
    if (!b.since(1950)) for (let i = 0; i < 2; i++) jar(b, [-s * (1.1 - i * 0.55), 0.04, zf + 0.45], 0.24, i ? P.terracotta : 0x8f8a7c, 1.3);
    const green = oneOf(b, 'green', ['lemon', 'vine', 'lemon', 'none', 'vine']);
    if (green === 'lemon') citrusTree(b, 3.4, [s * 3.1, 0, 1.6], { fruit: false });
    if (green === 'vine') shelter(b, s * 1.4, s * 4.6, 0.2, 2.9, 0.04, 2.5, P.vineLeaf, true);
    if (maybe(b, 'beast', 0.2, false) && !b.since(1950)) donkey(b, [-s * 2.6, 0.04, 5.2], s * 0.9);

    // ---- the terrace: a dome, or from about 1750 an upper room over half of it
    const uz = -3.7, blue = oneOf(b, 'blue', [P.shutterBlueLevant, P.shutterBlueLevant, P.doorGreenLevant]);
    if (!b.since(1750)) {
      domedRoof(b, -s * (X - 0.3), -s * 0.35, zb + 0.3, zf - 0.3, A.roof + 0.01, swell, roof);
    } else {
      const U = room(b, -s * (X - 0.03), -s * 0.4, zb + 0.03, uz, 3.0, joint, { ...wall, y0: A.roof, lay: { ...lay, stone: 1.4, course: 0.62 }, show: ['+z'], parapet: 0.25, floor: tint(roof, -0.03), key: 'U' });
      domedRoof(b, -s * (X - 0.3), -s * 0.7, zb + 0.3, uz - 0.3, U.roof + 0.01, 0.4, roof);
      const glass = b.since(1875), W = [-s * 2.7, -s * 1.7];
      onFace(b, U, '+z', () => {
        archFlats(b, [[-s * 4.6, 0.05, 0.9, 1.9]], glass ? blue : P.cedarBeam, 'round', 0.06);
        for (const u of W) archFrame(b, u, 0.8, 0.62, 1.35, dressed, 'round', 0.16, 0.08);
        archFlats(b, W.map((u) => [u, 0.8, 0.62, 1.35]), glass ? P.windowDark : SHADE, 'round', 0.055);
        if (glass) { flats(b, W.map((u) => [u, 0.8, 0.05, 1.3]), P.white, 0.065); for (const e of [W[0] - s * 0.62, W[1] + s * 0.62]) { flats(b, [[e, 0.8, 0.42, 1.15]], blue, 0.09); flats(b, [[e, 0.9, 0.3, 0.42], [e, 1.42, 0.3, 0.42]], tint(blue, -0.07), 0.1); } }
      });
      onFace(b, U, '-z', (u) => { if (glass) shuttered(b, [[u(-s * 3), 1.0, 0.7, 1.1]], blue, dressed); else holes(b, [[u(-s * 3), 1.1, 0.6, 0.8]], dressed); });
      if (glass) {
        onFace(b, F, '+z', () => shuttered(b, [[fx + s * 3.6, 1.7, 0.75, 1.1]], blue, dressed, { shut: [0] }));
        front(() => shuttered(b, [[s * 4.7, 1.2, 0.65, 1.0]], blue, dressed));
        bx(b, -s * 0.36, -s * 0.24, 0.3, A.roof + 0.2, zf, zf + 0.12, P.tinSheet);
        bx(b, -s * 0.36, -s * 0.24, 0.3, 0.42, zf + 0.12, zf + 0.4, P.tinSheet);
      }
      if (b.since(1950)) {
        const kx = -s * 3.55, kz = 6.1;
        bx(b, kx - 1.0, kx + 0.75, 0.03, 2.1, kz - 0.9, kz + 1.05, P.shikunPlaster);
        b.box(2.2, 0.06, 2.3, P.tinSheet, { at: [kx - 0.12, 2.16, kz + 0.05], rot: [-0.07, 0, 0], ...Q });
        onPlane(b, '-z', kz - 0.9, (u) => { flats(b, [[u(kx) - 0.35, 0.03, 0.7, 1.75]], P.doorGreenLevant, 0.02); flats(b, [[u(kx) + 0.5, 1.0, 0.5, 0.55]], P.windowDark, 0.02); });
        bx(b, kx - 0.7, kx - 0.55, 2.1, 3.0, kz + 0.5, kz + 0.65, P.tinSheet);
        waterTank(b, [-s * 1.2, U.roof + 0.25, -5.0], tint(P.tinSheet, 0.05));
        washing(b, [-s * 0.5, H + 1.7, -2.4], [-s * 5.4, H + 1.7, -2.4], [0xe8e4da, 0x3c5a80, 0xb04a3a, 0xe0c46a, 0x7d8f6a].slice(0, 4), 'line', 1.95);
        bx(b, s * 5.3, s * 5.4, F.roof, F.roof + 2.6, 7.1, 7.2, P.cedarBeam);
        b.beam([s * 5.35, F.roof + 2.5, 7.15], [-s * 0.5, H + 2.3, uz + 0.05], 0.025, 0.025, P.black, Q);
      }
    }

    b.collider(6, 5.9, { at: [-s * 3, 0, zc] });
    if (!cut) b.collider(6, 5.9, { at: [s * 3, 0, zc] });
    b.collider(Math.abs(s * X - fx), 7.8 - fz, { at: [(s * X + fx) / 2, 0, (7.8 + fz) / 2] });
    b.collider(1.1, 5.5, { at: [-s * 4.95, 0, zf + 2.75] });
    b.collider(hi - lo, 0.55, { at: [(hi + lo) / 2, 0, 7.5] });
    b.collider(0.5, 9.5, { at: [-s * 5.74, 0, 2.8] });
  },
};
