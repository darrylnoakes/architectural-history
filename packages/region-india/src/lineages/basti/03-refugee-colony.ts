import { P, charpoy, cycleRickshaw, handPump, neem, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BRICK, Batch, SHADE, batch, brickwork, dish, door, oneOf, paintOf, pole, scooter, tank, trait, washing, win } from './shared';

/*
 * Stands alone, 46 x 34, the road along +Z. In front, left: five shops with a flat over each. Behind:
 * two rows of quarters facing the road, nine to a row, each a veranda, a room and a walled yard at the
 * back. Row A at the front, row B behind it across a lane. A cross street runs up between them.
 *
 * One quarter in local terms: x across its width W, the veranda front at z = 0, the room from -VD to
 * -VD - RD, the yard behind that to -DEEP. Owners add to it in 1968 and again in 1998.
 */
const W = 4.2;
const VD = 1.8;
const RD = 3.8;
const DEEP = 9.6;
const H = 3.0;
const FH = 2.9;
const PL = 0.3;
const BR = tint(BRICK, 0.02);
const UNITS: { x: number; z: number }[] = [];
for (const z of [7.4, -6.4]) for (const x of [-20, -15.8, -11.6, -7.4, -3.2, 5.8, 10, 14.2, 18.4]) UNITS.push({ x, z });
const SHOPX = [-20, -15.6, -11.2, -6.8, -2.4];
const SW = 4.4;
const SF = 15.4; // shop fronts
const SB = 10.8;

/** What a run of quarters shares: plinth, walls, roof of stone slabs, the walls round the yards. */
function run(m: Batch, x0: number, x1: number, z: number): void {
  const [zr, zb] = [z - VD, z - VD - RD];
  m.box(x0, x1, 0, PL, zb, z, tint(P.kotaStone, 0.03));
  m.shell(x0, x1, zb, zr, PL, H + 0.14, H + 0.45, 0.16, BR, P.buffSandstone);
  m.box(x0, x1, H, H + 0.14, zr, z + 0.3, P.buffSandstone, { under: true });
  m.floor(x0, x1, z - DEEP, zb, 0.03, tint(P.dungFloor, 0.04));
  m.box(x0, x1, 0, 1.75, z - DEEP, z - DEEP + 0.14, BR);
  for (const x of [x0 + 0.07, x1 - 0.07]) m.divide(x, 0.14, 0, 1.75, z - DEEP + 0.14, zb, BR);
  brickwork(m, '+x', x1, zb, zr, PL, H, BR, 0.8, 6);
}

/** One quarter as it was handed over in 1950: a room behind a veranda, or in some a second small room at the end of it. */
function quarter(b: Builder, m: Batch, k: string, first: boolean, last: boolean): void {
  const two = trait(b, k + 'two') < 0.3;
  const a = -W / 2, d = W / 2;
  const zr = -VD, zb = -VD - RD;
  const paint = oneOf(b, k + 'door', [P.doorGreen, P.oak, P.doorBlue]);
  m.box(a, a + 0.24, PL, H, -0.3, 0, BR, { top: false });
  if (last) m.box(d - 0.24, d, PL, H, -0.3, 0, BR, { top: false });
  if (two) {
    m.box(0.3, d, PL, H, zr, -0.02, BR, { top: false });
    win(m, '+z', -0.02, 1.25, 1.25, 0.7, 0.9, paint, 3);
    door(m, '+z', zr, -1.0, PL, 0.85, 1.95, paint, P.limewashOld);
  } else {
    m.box(-0.12, 0.12, PL, H, -0.27, -0.03, BR, { top: false });
    door(m, '+z', zr, -0.95, PL, 0.85, 1.95, trait(b, k + 'open') < 0.3 ? SHADE : paint, P.limewashOld);
    win(m, '+z', zr, 1.0, 1.2, 0.8, 0.95, paint, 3);
  }
  if (!first) {
    m.divide(a, 0.14, H + 0.14, H + 0.45, zb + 0.16, zr - 0.16, BR);
    m.divide(a, 0.14, 0, 1.75, -DEEP + 0.14, zb, BR);
  }
  // in the yard, a kitchen shed under a slab, and the back door on the lane
  door(m, '-z', -DEEP, 0.9, 0, 0.75, 1.6, P.giSheet);
  m.pane('-z', zb, -1.0, -0.2, PL, PL + 1.9, paint, 0.03);
  m.box(a + 0.14, a + 1.7, 0, 2.0, -DEEP + 0.14, -DEEP + 1.9, BR, { top: false });
  m.floor(a + 0.05, a + 1.8, -DEEP + 0.05, -DEEP + 2.0, 2.0, P.buffSandstone);
}

/** What the owner has made of it by 1968: level 0 nothing, 1 a room on the roof, 2 a whole floor, 3 a floor and the front built out. */
const level68 = (b: Builder, i: number): number => (b.variant === 0 ? [2, 0, 3, 1, 2, 3, 1, 0, 2, 1, 2, 0, 3, 1, 2, 0, 2, 1][i] : Math.floor(trait(b, `l${i}`) * 4));

function grown(b: Builder, m: Batch, i: number, lv: number): void {
  const k = `q${i}`;
  const c = paintOf(b, k + 'c');
  const a = -W / 2, d = W / 2, zr = -VD, zb = -VD - RD;
  const y = H + 0.14;
  if (lv === 0) {
    // only a coat of wash on the front
    if (trait(b, k + 'w') < 0.6) m.pane('+z', zr, a, d, PL, H, c, 0.008);
    return;
  }
  const s = trait(b, k + 's') < 0.5 ? 1 : -1;
  const slab = P.rccGrey;
  if (lv === 1) {
    const [x0, x1] = s > 0 ? [0.0, d] : [a, 0.0];
    m.box(x0, x1, y, y + 2.6, zb + 0.02, zr - 0.6, c);
    m.box(x0 - 0.15, x1 + 0.0, y + 2.6, y + 2.72, zb, zr - 0.2, slab, { under: true });
    door(m, '+z', zr - 0.6, (x0 + x1) / 2, y, 0.8, 1.9, P.oak);
    return;
  }
  const zf = lv === 3 ? 0.9 : zr;
  m.shell(a + 0.02, d - 0.02, zb + 0.02, zf, y, y + FH, y + FH + 0.65, 0.12, BR, P.rccGrey);
  m.pane('+z', zf, a + 0.02, d - 0.02, y, y + FH + 0.65, c, 0.012);
  if (lv === 3) m.floor(a, d, 0.3, 0.9, y - 0.01, slab);
  m.box(a, d, y + FH - 0.1, y + FH + 0.02, zf, zf + 0.35, slab, { under: true });
  const f = oneOf(b, k + 'f', [P.doorGreen, P.doorBlue, P.oak]);
  if (lv === 2) {
    // a balcony on the veranda's roof
    door(m, '+z', zf, s * 1.0, y, 0.85, 1.95, f);
    m.box(a, d, y, y + 0.85, 0.18, 0.28, s > 0 ? c : P.concreteWhite);
    win(m, '+z', zf, -s * 0.9, y + 0.8, 1.0, 1.1, f, 5);
  } else for (const x of [-1.0, 1.0]) win(m, '+z', zf, x, y + 0.8, 1.05, 1.15, f, 5);
  m.box(a + 0.3, d - 0.3, y + 2.15, y + 2.23, zf, zf + 0.5, slab, { under: true });
  win(m, '-z', zb + 0.02, 0.8, y + 1.0, 0.7, 0.9, f, 4);
  // the stair out of the yard to the roof
  const sx = s > 0 ? d - 0.95 : a + 0.15;
  m.steps(sx, sx + 0.8, 0, y, zb - 3.4, zb, 5, P.cementPatch);
}

/** 1998: another floor on some, a tank and an aerial on most. */
function later(b: Builder, m: Batch, i: number, lv: number): void {
  const k = `q${i}`;
  const a = -W / 2, d = W / 2, zr = -VD, zb = -VD - RD;
  const up = lv >= 2 && (b.variant === 0 ? i === 2 || i === 8 || i === 12 : trait(b, k + 'u') < 0.4);
  let y = H + 0.15 + (lv >= 2 ? FH : 0);
  if (up) {
    const c = paintOf(b, k + 'd');
    const zf = lv === 3 ? 0.9 : zr;
    m.box(a + 0.02, d - 0.02, y + 0.65, y + FH, zb + 0.02, zf, tint(BRICK, 0.03), { top: false });
    m.pane('+z', zf, a + 0.02, d - 0.02, y + 0.65, y + FH, c, 0.012);
    win(m, '+z', zf, 0, y + 0.95, 2.2, 1.2, P.aluminium, 4);
    win(m, '-z', zb + 0.02, 0.5, y + 1.0, 0.8, 0.9, P.aluminium, 2);
    m.box(a, d, y + FH, y + FH + 0.14, zb, zf + 0.6, P.rccGrey, { under: true });
    y += FH + 0.14;
  }
  if (trait(b, k + 't') < 0.4) tank(m, trait(b, k + 'tx') < 0.5 ? -1.2 : 1.2, y, zb + 1.0, 0.48, 0.35);
  if (trait(b, k + 'a') < 0.35) dish(m, 0.4, y, zr - 0.9);
}

export const refugeeColony: BuildingDef = {
  id: 'refugee-colony',
  name: 'Refugee colony',
  style: 'Government rehabilitation housing',
  date: 'c. 1950',
  summary:
    'In August 1947 British India was divided into India and Pakistan, and millions of people crossed the new borders in both directions. The census of 1951 counted 12,299 displaced persons in the district of Mathura, 73.5 per cent of whom had come in 1947. ' +
    'These quarters are for such families, from West Punjab, Sind and the North-West Frontier. Each has one room or two, a veranda and a walled yard, in plain brick on straight streets, and shops with a flat above stand on the road so that traders can start again. Until the quarters were ready families lived in camps and tents, and one tent is still up. ' +
    'It is the first housing on this plot laid out as a grid by an office. In time many of the families became owners, and they began to build upward.',
  materials: ['plain brick', 'stone roofing slabs', 'lime and cement mortar'],
  lookFor: [
    { label: 'One room and a veranda', note: 'Eighteen quarters to nearly the same plan. The small differences to begin with are a second room at the end of the veranda.', at: [10, 1.9, 7.6] },
    { label: 'Walled yard', note: 'Cooking, washing and sleeping in summer went on here, behind a wall high enough for privacy.', at: [5.8, 1.9, -0.6] },
    { label: 'Shop with a flat over it', note: 'The gazetteer calls them shops-cum-flats: a trade below and a home above, on the road.', at: [-15.6, 3.2, 15.6] },
    { label: 'Slab roof', note: 'Slabs of stone laid flat from wall to wall. It is cool to sleep on in summer, and it is a floor waiting for another room.', at: [14.2, 3.3, 3.8] },
    { label: 'Hand pump', note: 'One for the whole lane at first.', at: [3.4, 1.5, 11.2] },
  ],
  modelledOn:
    'Generic. The district gazetteer of 1968 records what was built here: the Shri Krishna co-operative housing society at Mathura was lent Rs 610,000 and built 171 quarters. Between 1949 and 1953, 19 shops-cum-flats and 91 shops were put up as well, and 16 tenements at the refugee colony in Vrindavan.',
  revisions: [
    { year: 1968, note: 'After twenty years no two quarters are alike. As each family found the money it added a room on the roof, a whole upper floor or a new front, and painted it. The last tent went long ago.' },
    { year: 1998, note: 'The road has become a main shopping street. One shop has been pulled down for a four-storey showroom in mirror glass, and water tanks, dish aerials and third floors stand on the quarters behind.' },
  ],
  build(b) {
    const y68 = b.since(1968), y98 = b.since(1998);
    // ---- the grid of streets
    batch(b, (m) => {
      m.floor(-22.9, 22.9, -16.9, 16.9, 0.012, tint(P.dungFloor, 0.03));
      m.floor(-22.9, 22.9, 8.2, 10.4, 0.022, tint(P.dungFloor, 0.09));
      m.floor(-22.9, 22.9, -5.8, -2.6, 0.022, tint(P.dungFloor, 0.09));
      m.floor(-0.4, 3.0, -16.9, 16.9, 0.026, tint(P.dungFloor, 0.09));
      for (const z of [7.75, -6.05]) for (const [x0, x1] of [[-22.1, -1.1], [3.7, 20.5]]) m.floor(x0, x1, z - 0.12, z + 0.12, 0.034, 0x3f3f36);
    });
    // ---- the two rows
    batch(b, (m) => {
      for (const z of [7.4, -6.4]) for (const [x0, x1] of [[-22.1, -1.1], [3.7, 20.5]]) run(m, x0, x1, z);
    });
    batch(b, (m) => UNITS.forEach((u, i) => m.at(u.x, 0, u.z, () => quarter(b, m, `q${i}`, i % 9 === 0 || i % 9 === 5, i % 9 === 4 || i % 9 === 8))));

    // ---- the shops with flats over them; the last one makes way for the showroom
    const shop = (m: Batch, i: number) => m.at(SHOPX[i], 0, 0, () => {
      const a = -SW / 2, d = SW / 2;
      const brick = tint(BRICK, 0.03);
      m.box(a, d, 0, 0.3, SB, SF + 0.7, P.kotaStone);
      m.shell(a, d, SB, SF, 0.3, 6.35, 6.95, 0.16, brick, P.buffSandstone);
      m.pane('+z', SF, a + 0.3, d - 0.3, 0.3, 2.6, SHADE, 0.02);
      const sh = oneOf(b, `sh${i}`, [P.doorGreen, P.oak, P.doorBlue]);
      for (const s of [-1, 1]) m.box(s > 0 ? d - 0.75 : a + 0.05, s > 0 ? d - 0.05 : a + 0.75, 0.3, 2.6, SF, SF + 0.09, sh);
      m.loose(() => {
        m.box(-1.2, 1.2, 0.3, 0.95, SF + 0.03, SF + 0.4, i % 2 ? P.oak : P.rushMat); // the goods
        for (const x of [-0.7, 0, 0.7]) m.box(x - 0.25, x + 0.25, 0.95, 1.2, SF + 0.06, SF + 0.36, [P.saffron, P.cladRed, P.marigold, P.distemperBlue, P.white][(i * 2 + Math.round(x * 2) + 5) % 5]);
      });
      m.box(a + 0.1, d - 0.1, 2.75, 3.15, SF, SF + 0.07, oneOf(b, `bd${i}`, [P.hoardingYellow, P.cladBlue, P.hoardingRed, P.cream])); // a painted board
      // the flat: a balcony, a door and a window
      m.box(a, d, 3.3, 3.42, SF, SF + 1.1, P.buffSandstone, { under: true });
      m.box(a, d, 4.2, 4.27, SF + 1.0, SF + 1.07, P.oak);
      for (let j = 0; j <= 6; j++) m.pane('+z', SF + 1.03, a + 0.03 + (j * (SW - 0.12)) / 6, a + 0.09 + (j * (SW - 0.12)) / 6, 3.42, 4.2, P.oak, 0);
      door(m, '+z', SF, -0.9, 3.42, 0.85, 1.95, sh, P.limewashOld);
      win(m, '+z', SF, 0.9, 4.2, 0.95, 1.1, sh, 4);
      m.box(a, d, 6.3, 6.42, SF, SF + 0.6, P.buffSandstone, { under: true });
      door(m, '-z', SB, -1.2, 0, 0.85, 1.9, sh);
      win(m, '-z', SB, 1.0, 1.5, 0.7, 0.8, sh, 4);
      win(m, '-z', SB, 0.0, 4.2, 0.9, 1.0, sh, 4);
      if (i === 0) brickwork(m, '-x', a, SB, SF, 0.3, 6.3, brick, 0.8, 3);
    });
    for (let i = 0; i < 5; i++) if (i < 4 || !y98) batch(b, (m) => shop(m, i));

    // ---- the lane's life
    handPump(b, [3.4, 0, 11.2], 0.5);
    neem(b, 7.5, [8.4, 0, 12.6], { seed: b.seed });
    if (!y98) charpoy(b, [11.4, 0, 12.6], 0.3);
    batch(b, (m) => {
      const k = Math.floor(trait(b, 'wash') * 8);
      for (const i of [1, 5, 8, 10, 14, 17]) if (trait(b, `wa${i}`) < 0.6) m.at(UNITS[i].x, 0, UNITS[i].z, () => washing(m, [-1.9, 1.95, -7.6], [1.9, 1.95, -6.6], 4, k + i));
      m.box(3.1, 4.7, 0.0, 0.5, 14.6, 15.1, P.cementPatch); // the trough by the road
    });
    b.light([-15.6, 0, 16], 2.6, 0xffd890);
    b.light([-6.8, 0, 16], 2.6, 0xffd890);
    if (!y98) cycleRickshaw(b, [-0.2, 0, 14.0], 0.25);
    if (!y68)
      batch(b, (m) => {
        m.loose(() => {
          // the last tent, and the ropes that hold it
          const [x0, x1, z0, z1] = [16.2, 20.2, 10.8, 14.4];
          const c = mix(P.cream, P.dungFloor, 0.25);
          m.box(x0, x1, 0, 0.9, z0, z1, c, { top: false });
          m.roof(x0, x1, z0, z1, 0.9, 1.5, c, { ov: 0.25, verge: 0.1, t: 0.04, wall: c });
          m.pane('+x', x1, 12.2, 13.0, 0, 1.6, SHADE, 0.02);
          for (const x of [x0, (x0 + x1) / 2, x1]) for (const s of [-1, 1]) m.rod([x, 0.75, 12.6 + s * 2.0], [x, 0, 12.6 + s * 3.1], 0.03, P.rushMat);
          m.box(13.6, 14.6, 0, 0.55, 14.2, 14.9, P.oakDark); // a tin trunk and a bedding roll
          m.box(13.7, 14.5, 0.55, 0.85, 14.3, 14.8, P.distemperBlue);
        });
      });

    // ---- 1968 and after
    if (y68) {
      UNITS.forEach((u, i) => batch(b, (m) => m.at(u.x, 0, u.z, () => grown(b, m, i, level68(b, i)))));
      batch(b, (m) => {
        const pz = [9.9, 9.9, 9.9], px = [-22.3, -0.6, 22.3];
        px.forEach((x, i) => pole(m, x, pz[i], 7.6));
        for (let i = 0; i < 2; i++) for (const s of [-0.5, 0, 0.5]) m.wire([px[i], 7.3, 9.9 + s * 0.3], [px[i + 1], 7.3, 9.9 + s * 0.3], 0.5);
        for (const i of [1, 3, 5, 7]) m.wire([px[i < 5 ? 1 : 2], 6.7, 9.9], [UNITS[i].x, 3.2, 7.6], 0.2, 0.025);
        m.box(-0.75, -0.45, 6.0, 6.12, 9.3, 9.9, P.windowLit, { under: true });
      });
      b.light([-0.6, 0, 9.4], 4.5, 0xe8f2ff);
      scooter(b, [-8.4, 0, 16.4], 1.9, oneOf(b, 'sc', [P.doorGreen, P.distemperBlue, P.cream]));
    }
    if (y98) {
      batch(b, (m) => UNITS.forEach((u, i) => m.at(u.x, 0, u.z, () => later(b, m, i, level68(b, i)))));
      // the showroom: concrete frame, mirror glass, a panel of light
      batch(b, (m) => {
        const [x0, x1] = [SHOPX[4] - SW / 2 + 0.03, SHOPX[4] + SW / 2 + 0.03];
        const T = 13.4, clad = oneOf(b, 'clad', [P.acpSilver, P.claddingRed, P.cladBlue]);
        m.box(x0, x1, 0, T, SB - 0.6, SF + 0.6, P.rccGrey);
        for (let i = 0; i < 4; i++) {
          const y = 0.35 + i * 3.3;
          m.pane('+z', SF + 0.6, x0 + 0.3, x1 - 0.3, y, y + 2.75, i ? P.mirrorGlass : P.glassDark, 0.03, i ? { mat: 'glass' } : {});
          m.pane('+x', x1, SF - 1.6, SF + 0.5, y, y + 2.75, P.mirrorGlass, 0.03, { mat: 'glass' });
          win(m, '-z', SB - 0.6, -2.4, y + 0.8, 1.6, 1.2, P.aluminium, 3);
        }
        m.box(x0 - 0.02, x1 + 0.1, 3.0, 3.85, SF + 0.6, SF + 0.95, clad, { under: true });
        m.pane('+z', SF + 0.95, x0 + 0.4, x1 - 0.4, 3.2, 3.65, P.windowLit, 0.02);
        m.box(x0, x0 + 0.35, 3.85, T + 0.9, SF + 0.6, SF + 0.9, clad);
        m.box(x1 - 0.35, x1 + 0.1, 3.85, T + 0.9, SF + 0.6, SF + 0.9, clad);
        m.box(x0, x1 + 0.1, T, T + 0.9, SF + 0.6, SF + 0.9, clad);
        m.box(x0 + 0.4, x0 + 2.6, T, T + 2.3, SB - 0.4, SB + 2.2, P.cementPatch);
        for (const x of [-1.0]) tank(m, x, T, SB + 0.6, 0.6, 0.5);
      });
      b.light([-2.4, 0, 17], 4, 0xe8f2ff);
      scooter(b, [-10.2, 0, 16.5], 1.6, P.cladRed);
    }

    for (const z of [7.4, -6.4]) {
      b.collider(5 * W, RD, { at: [-11.6, 0, z - VD - RD / 2] });
      b.collider(4 * W, RD, { at: [12.1, 0, z - VD - RD / 2] });
      b.collider(5 * W, 0.4, { at: [-11.6, 0, z - DEEP] });
      b.collider(4 * W, 0.4, { at: [12.1, 0, z - DEEP] });
    }
    b.collider(5 * SW, SF - SB, { at: [-11.2, 0, (SF + SB) / 2] });
  },
};
