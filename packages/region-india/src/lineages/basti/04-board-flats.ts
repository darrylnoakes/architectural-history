import { P, charpoy, neem, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Batch, batch, bicycle, dish, door, oneOf, paintOf, pole, scooter, tank, trait, washing, win, type Side } from './shared';

/*
 * Stands alone, 54 x 40, the road along +Z. Two middle-income blocks of three storeys stand one
 * behind the other on the left (each two stairs, four flats to a floor); the low-income block of two
 * storeys, one room and a kitchen to a flat, is at the back on the right, with the park and the water
 * tower in front of it.
 */
const FH = 3.0;
const PL = 0.35;
const FW = 6.0; // a middle-income flat along the front
const ST = 2.6; // the stair between two flats
const D = 8.4;
const L = 4 * FW + 2 * ST;
const MIG = [{ z: 9.6, n: 'A' }, { z: -10.6, n: 'B' }] as const;
const MX = -11.2; // middle of both blocks
const LIG = { x: 16, z: -11.4, w: 18, d: 6.4 };
const FLATS = [-L / 2 + FW / 2, -L / 2 + FW * 1.5 + ST, -L / 2 + FW * 2.5 + ST, -L / 2 + FW * 3.5 + ST * 2];
const STAIRS = [-L / 2 + FW + ST / 2, -L / 2 + FW * 3 + ST * 1.5];

/** A block letter from plain strokes, 1.6 m high, as such blocks are really marked. */
function letter(m: Batch, n: string, f: Side, p: number, u: number, y: number, c: number): void {
  const flip = f === '-x' ? 1 : -1;
  const r = (a: number, d: number, e: number, g: number) => m.pane(f, p, u + flip * (a < d ? a : d) + (flip < 0 ? -Math.abs(d - a) : 0), u + flip * (a < d ? a : d) + (flip < 0 ? 0 : Math.abs(d - a)), y + e, y + g, c, 0.02);
  if (n === 'C') { r(0, 0.25, 0, 1.6); r(0.25, 0.9, 0, 0.25); r(0.25, 0.9, 1.35, 1.6); return; }
  r(0, 0.25, 0, 1.6);
  r(0.25, n === 'B' ? 0.8 : 0.75, 1.35, 1.6);
  r(0.25, 0.75, 0.7, 0.95);
  if (n === 'B') { r(0.25, 0.8, 0, 0.25); r(0.75, 1.0, 0.2, 0.75); r(0.75, 1.0, 0.9, 1.4); }
  else r(0.75, 1.0, 0, 1.6);
}

interface Look { brick: number; band: number; paint: number; frame: number }

/** A middle-income block as built, centred on x = 0, its front at z = D / 2. */
function mig(b: Builder, m: Batch, c: Look, n: string): void {
  const zf = D / 2, zb = -D / 2, top = PL + 3 * FH;
  m.box(-L / 2, L / 2, 0, PL, zb, zf, P.rccGrey, { top: false });
  m.shell(-L / 2, L / 2, zb, zf, PL, top + 0.05, top + 0.85, 0.18, c.brick, P.cementPatch);
  // the concrete bands at each floor, right round
  for (let i = 1; i <= 3; i++) m.box(-L / 2 - 0.06, L / 2 + 0.06, PL + i * FH - 0.3, PL + i * FH + 0.02, zb - 0.06, zf + 0.06, c.band, { top: i < 3 });
  const cols = [-L / 2, -L / 2 + FW, -L / 2 + FW + ST, 0, L / 2 - FW - ST, L / 2 - FW, L / 2];
  for (const x of cols) for (const [f, p] of [['+z', zf], ['-z', zb]] as const) m.pane(f, p, Math.max(-L / 2, x - 0.15), Math.min(L / 2, x + 0.15), PL, top, c.band, 0.04);
  FLATS.forEach((x, i) => {
    const s = i % 2 ? -1 : 1; // mirrored about the stair
    for (let k = 0; k < 3; k++) {
      const y = PL + k * FH;
      // a balcony with a solid front, the door to it, and the bedroom window under a concrete hood
      m.pane('+z', zf, x + s * 1.35 - 1.2, x + s * 1.35 + 1.2, y + 0.1, y + 2.55, c.paint, 0.02);
      m.pane('+z', zf, x + s * 1.35 - 0.95, x + s * 1.35 - 0.1, y + 0.1, y + 2.1, c.frame, 0.04);
      m.pane('+z', zf, x + s * 1.35 + 0.1, x + s * 1.35 + 0.95, y + 0.9, y + 2.1, P.windowDark, 0.04);
      if (k > 0) m.box(x + s * 1.35 - 1.35, x + s * 1.35 + 1.35, y - 0.18, y + 0.9, zf, zf + 1.15, c.band, { under: true });
      win(m, '+z', zf, x - s * 1.5, y + 0.85, 1.3, 1.25, c.frame, 3);
      m.box(x - s * 1.5 - 0.85, x - s * 1.5 + 0.85, y + 2.18, y + 2.26, zf, zf + 0.5, c.band, { under: true });
      // the back: kitchen and bathroom
      win(m, '-z', zb, x - s * 1.4, y + 1.0, 1.2, 1.1, c.frame, 3);
      m.pane('-z', zb, x + s * 1.5 - 0.3, x + s * 1.5 + 0.3, y + 1.7, y + 2.2, P.windowDark, 0.03);
    }
    for (const u of [0.95, 1.15]) m.box(x + s * u - 0.05, x + s * u + 0.05, 0, top + 0.4, zb - 0.16, zb - 0.06, u > 1 ? P.terracotta : P.concreteDark, { top: false });
  });
  // the stairs: open brickwork from the first landing to the roof, a doorway below, a tank room above
  for (const x of STAIRS) {
    m.box(x - ST / 2 + 0.15, x + ST / 2 - 0.15, PL, top + 2.5, zf - 0.2, zf + 0.35, tint(c.brick, -0.02));
    m.pane('+z', zf + 0.35, x - 0.75, x + 0.75, PL, PL + 2.2, 0x453a31, 0.02);
    for (let j = 0; j < 11; j++) for (let i = 0; i < 4; i++) m.pane('+z', zf + 0.35, x - 0.8 + i * 0.43 + (j % 2) * 0.06, x - 0.55 + i * 0.43 + (j % 2) * 0.06, PL + 3.1 + j * 0.62, PL + 3.45 + j * 0.62, 0x453a31, 0.02);
    m.box(x - 0.95, x + 0.95, 2.62, 2.74, zf + 0.35, zf + 1.3, c.band, { under: true });
    m.box(x - 0.9, x + 0.9, 0, 0.18, zf + 0.35, zf + 1.0, P.rccGrey);
    m.box(x - 1.15, x + 1.15, top + 0.05, top + 2.5, zf - 3.2, zf - 0.2, tint(c.brick, 0.02));
    m.box(x - 1.3, x + 1.3, top + 2.5, top + 2.62, zf - 3.4, zf + 0.5, c.band, { under: true });
    m.box(x - 0.9, x + 0.9, top + 2.62, top + 3.7, zf - 3.0, zf - 1.2, c.band); // a tank cast in concrete
  }
  for (const f of ['+x', '-x'] as const) letter(m, n, f, f === '+x' ? L / 2 : -L / 2, f === '+x' ? 0.5 : -0.5, PL + 2 * FH + 0.6, P.white);
}

/** What people had made of the flats by 1994. */
function lived(b: Builder, m: Batch, n: string, c: Look): void {
  const zf = D / 2, zb = -D / 2, top = PL + 3 * FH;
  FLATS.forEach((x, i) => {
    const s = i % 2 ? -1 : 1, bx = x + s * 1.35;
    for (let k = 0; k < 3; k++) {
      const y = PL + k * FH, key = `${n}${i}${k}`, r = trait(b, key);
      if (k === 0) {
        // an extra room on the common ground, with a sheet roof
        if (r > 0.6) continue;
        const pc = paintOf(b, key + 'c');
        m.box(x - 2.4, x + 2.4, 0, 2.55, zf + 0.06, zf + 2.6, pc);
        m.box(x - 2.55, x + 2.55, 2.55, 2.63, zf + 0.06, zf + 2.9, r < 0.3 ? P.giSheet : P.rccGrey, { under: true });
        door(m, '+z', zf + 2.6, x - s * 1.3, 0.05, 0.85, 1.95, P.giSheetRust);
        win(m, '+z', zf + 2.6, x + s * 0.9, 1.0, 1.2, 1.0, P.white, 4);
      } else if (r < 0.62) {
        // the balcony shut in: a grille, or glass in a steel frame, under a painted band
        const g = oneOf(b, key + 'g', [P.white, P.doorGreen, P.distemperBlue, P.sindoor]);
        const zo = zf + 1.15;
        if (r < 0.3) {
          m.box(bx - 1.35, bx + 1.35, y + 0.9, y + 2.7, zf + 0.06, zo, g, { top: false });
          m.pane('+z', zo, bx - 1.2, bx + 1.2, y + 1.05, y + 2.45, P.windowDark, 0.02);
          for (const u of [-0.4, 0.4]) m.pane('+z', zo, bx + u - 0.04, bx + u + 0.04, y + 1.05, y + 2.45, g, 0.035);
        } else {
          for (let j = 0; j <= 8; j++) m.pane('+z', zo - 0.05, bx - 1.35 + j * 0.325, bx - 1.35 + j * 0.325 + 0.05, y + 0.9, y + 2.7, g, 0);
          for (const h of [1.35, 1.8, 2.25, 2.65]) m.pane('+z', zo - 0.05, bx - 1.35, bx + 1.35, y + h, y + h + 0.05, g, 0.01);
        }
        m.pane('+z', zo, bx - 1.35, bx + 1.35, y - 0.18, y + 0.9, oneOf(b, key + 'p', [tint(c.paint, 0.04), P.distemperPink, P.distemperGreen, P.cream]), 0.02);
      } else washing(m, [bx - 1.2, y + 1.9, zf + 1.25], [bx + 1.2, y + 1.9, zf + 1.25], 3, i + k * 3);
      // a desert cooler hung at the window
      if (trait(b, key + 'k') < 0.35) {
        const wx = x - s * 1.5;
        m.box(wx - 0.4, wx + 0.4, y + 0.8, y + 1.55, zf + 0.04, zf + 0.75, P.giSheet, { under: true });
        m.pane('+z', zf + 0.75, wx - 0.3, wx + 0.3, y + 0.9, y + 1.45, 0xb9a26a, 0.02);
      }
    }
    // black tanks in a row on the roof, and streaks down the wall under them
    if (trait(b, `${n}t${i}`) < 0.7) tank(m, x - 0.9, top + 0.05, zb + 1.1, 0.52, 0.3);
    if (trait(b, `${n}a${i}`) < 0.5) dish(m, x + 0.8, top + 0.05, zf - 1.2);
    for (const u of [-2.2, 0.4]) m.pane('-z', zb, x + u, x + u + 0.5, PL + 1.2 + trait(b, `${n}s${i}${u}`) * 3, top + 0.8, tint(c.brick, -0.09), 0.012);
  });
  for (const f of ['+x', '-x'] as const) for (const u of [-3.2, -1.2, 2.4]) m.pane(f, f === '+x' ? L / 2 : -L / 2, u, u + 0.45, PL + 3, top + 0.8, tint(c.brick, -0.08), 0.012);
}

export const boardFlats: BuildingDef = {
  id: 'board-flats',
  name: 'Housing board flats',
  style: 'Public housing in brick and concrete',
  date: 'c. 1976',
  summary:
    'Walk-up flats put up by the state housing board, the Avas Evam Vikas Parishad, which was set up under an act of 1965. The board sorts families by income: these are flats for the middle income group (MIG), two rooms and a balcony each in blocks of three storeys, and one lower block for the low income group (LIG), with a single room and a kitchen opening off a shared gallery. ' +
    'Concrete frames, brick panels left bare to save plaster, and stairs lit through open brickwork are cheap and need no lift. ' +
    'It is the first housing on these plots with a bathroom, a kitchen and a tap in every home, and the first in which the ground belongs to nobody in particular.',
  materials: ['reinforced concrete frame', 'exposed brick', 'brick jali', 'steel windows', 'cement distemper'],
  lookFor: [
    { label: 'Concrete bands', note: 'Each floor slab shows as a pale band with a panel of bare brick between.', at: [-13.6, 3.3, 14.1] },
    { label: 'Open brick stair', note: 'Bricks laid with gaps (a brick jali) light and air the stair without a window.', at: [-18.9, 5.4, 14.4] },
    { label: 'Balcony', note: 'One to a flat, with a solid front so that the washing and the bedding do not show.', at: [-21.4, 4.4, 15.1] },
    { label: 'Low income block', note: 'Two storeys, one room each, and the front doors on an open gallery.', at: [16, 3.7, -7.0] },
    { label: 'Water tower', note: 'Water is pumped to a height once or twice a day and falls to the flats by its own weight.', at: [22.6, 14.3, 4.6] },
  ],
  modelledOn: 'Generic. The board built estates of this kind in many towns of Uttar Pradesh; no single one has been measured for this model.',
  revisions: [
    { year: 1994, note: 'The families have finished the design. Balconies are shut in with grilles or glass to make another room, ground-floor flats have built out on to the common land without asking, coolers hang at the windows, and black plastic tanks make up for a supply that comes on for a few hours a day. The concrete was never painted again.' },
  ],
  build(b) {
    const c: Look = {
      brick: oneOf(b, 'brick', [tint(P.rajBrick, 0.03), P.brickOrange, mix(P.rajBrick, P.brickBuff, 0.35)]),
      band: oneOf(b, 'band', [P.concreteWhite, P.rccGrey, mix(P.cream, P.rccGrey, 0.4)]),
      paint: paintOf(b, 'paint'),
      frame: oneOf(b, 'frame', [P.doorGreen, P.steel, P.doorBlue]),
    };
    // ---- the ground: roads of cement, the park of bare earth
    batch(b, (m) => {
      m.floor(-26.9, 26.9, -19.9, 19.9, 0.012, tint(P.dungFloor, 0.04));
      m.floor(-26.9, 6.4, -2.2, 1.6, 0.025, P.cementPatch);
      m.floor(3.6, 6.4, -19.9, 19.9, 0.03, P.cementPatch);
      m.floor(6.4, 26.9, 14.6, 17.4, 0.025, P.cementPatch);
      for (const s of STAIRS) for (const b2 of MIG) m.floor(MX + s - 0.7, MX + s + 0.7, b2.z + D / 2 + 1, b2.z + D / 2 + (b2.n === 'A' ? 5.0 : 5.2), 0.028, P.cementPatch);
      // the boundary wall on the road, and its gate posts
      for (const [x0, x1] of [[-26.9, 2.8], [7.2, 26.9]]) m.box(x0, x1, 0, 1.1, 19.6, 19.8, c.brick);
      for (const x of [3.0, 7.0]) m.box(x - 0.25, x + 0.25, 0, 2.2, 19.45, 19.95, c.band);
    });
    for (const k of MIG) batch(b, (m) => m.at(MX, 0, k.z, () => mig(b, m, c, k.n)));

    // ---- the low-income block: a gallery on each floor, eight doors to it
    batch(b, (m) => m.at(LIG.x, 0, LIG.z, () => {
      const { w, d } = LIG, zf = d / 2, h = 2.8;
      m.box(-w / 2, w / 2, 0, PL, -zf, zf + 1.4, P.rccGrey);
      m.shell(-w / 2, w / 2, -zf, zf, PL, PL + 2 * h + 0.1, PL + 2 * h + 0.6, 0.16, c.brick, P.cementPatch);
      for (const i of [1, 2]) m.box(-w / 2 - 0.05, w / 2 + 0.05, PL + i * h - 0.1, PL + i * h + 0.08, -zf - 0.05, zf + 1.4, c.band, { under: true, top: i < 2 });
      m.box(-w / 2, w / 2, PL + 2 * h + 0.08, PL + 2 * h + 0.1, zf, zf + 1.4, P.cementPatch);
      m.box(-w / 2 + 2.2, w / 2, PL + h + 0.08, PL + h + 0.95, zf + 1.28, zf + 1.4, c.band);
      for (let i = 0; i <= 4; i++) m.box(-w / 2 + (i * (w - 0.25)) / 4, -w / 2 + (i * (w - 0.25)) / 4 + 0.25, PL, PL + 2 * h, zf + 1.1, zf + 1.35, c.band, { top: false });
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 4; i++) {
          const x = -w / 2 + ((i + 0.5) * w) / 4, y = PL + k * h + (k ? 0.08 : 0);
          m.pane('+z', zf, x - 2.1, x + 2.1, y, y + h - 0.3, c.paint, 0.01);
          door(m, '+z', zf, x - 1.3, y, 0.85, 2.0, c.frame);
          win(m, '+z', zf, x + 0.6, y + 0.95, 1.1, 1.1, c.frame, 3);
          win(m, '-z', -zf, x + 0.8, y + 1.1, 0.9, 0.9, c.frame, 3);
          m.pane('-z', -zf, x - 1.2, x - 0.7, y + 1.7, y + 2.15, P.windowDark, 0.03);
        }
      // the one stair, open, at the end of the gallery
      m.steps(-w / 2 + 0.3, -w / 2 + 1.5, 0, PL + h, zf + 5.0, zf + 1.4, 9, P.rccGrey);
      for (const f of ['+x', '-x'] as const) letter(m, 'C', f, f === '+x' ? w / 2 : -w / 2, f === '+x' ? 0.5 : -0.5, PL + h + 0.5, P.white);
    }));

    // ---- the water tower: a drum on six legs
    batch(b, (m) => m.at(22.6, 0, 4.6, () => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        m.rod([Math.sin(a) * 2.0, 0, Math.cos(a) * 2.0], [Math.sin(a) * 1.7, 11, Math.cos(a) * 1.7], 0.5, P.rccGrey);
      }
      for (const y of [3.6, 7.2]) m.turn([[1.95, 0], [1.95, 0.35], [1.6, 0.35], [1.6, 0], [1.95, 0]], 6, 0, y, 0, tint(P.rccGrey, -0.03));
      m.turn([[0.3, 0], [0.3, 11]], 6, 0, 0, 0, P.steel);
      m.turn([[0, 10.7], [1.6, 10.8], [3.0, 12.0], [3.1, 14.2], [0, 15.3]], 12, 0, 0, 0, c.band);
      m.turn([[3.13, 12.0], [3.2, 12.0], [3.22, 12.25], [3.1, 12.25]], 12, 0, 0, 0, P.rccGrey);
    }));

    // ---- the park: bare earth, a slide, a ring of bricks round each tree
    batch(b, (m) => {
      m.floor(8.2, 18.6, -1.5, 12.5, 0.02, tint(P.dungFloor, 0.1));
      for (const [x0, x1, z0, z1] of [[8, 18.8, 12.5, 12.65], [8, 18.8, -1.65, -1.5], [8, 8.15, -1.5, 12.5], [18.65, 18.8, -1.5, 9.5]]) m.box(x0, x1, 0, 0.4, z0, z1, c.brick);
      const [x, z] = [12.6, 5.6];
      for (const s of [-0.35, 0.35]) {
        m.rod([x + s, 0, z - 1.5], [x + s, 2.1, z - 0.8], 0.07, P.steel);
        m.rod([x + s, 0, z - 0.1], [x + s, 2.0, z - 0.4], 0.07, P.steel);
      }
      for (let i = 1; i < 6; i++) m.rod([x - 0.35, i * 0.35, z - 1.5 + i * 0.115], [x + 0.35, i * 0.35, z - 1.5 + i * 0.115], 0.05, P.steel);
      m.slope(x - 0.35, x + 0.35, z - 0.5, 2.0, z + 2.2, 0.25, P.cladBlue, { t: 0.06 });
      m.box(x - 0.4, x + 0.4, 1.95, 2.05, z - 0.95, z - 0.4, P.cladRed, { under: true });
      for (const [tx, tz] of [[10, 10.4], [16.6, 0.8]]) m.turn([[0.8, 0], [0.8, 0.4], [0.65, 0.4], [0.65, 0]], 8, tx, 0, tz, c.brick);
      for (const [px, pz] of [[7.2, 2.6], [7.2, 18.2], [-25.4, 2.4]]) {
        pole(m, px, pz, 7.5);
        m.box(px - 1.1, px - 0.3, 6.45, 6.55, pz - 0.1, pz + 0.1, P.windowLit, { under: true });
      }
      m.wire([7.2, 7.1, 2.6], [7.2, 7.1, 18.2], 0.5);
      m.wire([7.2, 7.1, 2.6], [-25.4, 7.1, 2.4], 0.8);
    });
    for (const p of [[6.5, 0, 2.6], [6.5, 0, 18.2], [-26.1, 0, 2.4]] as const) b.light([p[0], p[1], p[2]], 4.5, 0xe8f2ff);
    neem(b, 6.2, [10, 0, 10.4], { detail: 0, seed: b.seed });
    neem(b, 5.2, [16.6, 0, 0.8], { detail: 0, seed: b.seed + 3 });
    scooter(b, [MX + STAIRS[0] + 2.2, 0, 15.6], 2.8, oneOf(b, 'sc', [P.distemperBlue, P.cream, P.doorGreen]));
    if (trait(b, 'by') < 0.7) bicycle(b, [MX + STAIRS[1] - 2, 0, 15.8], 0.6);
    if (trait(b, 'bd') < 0.5) charpoy(b, [18, 0, -5.6], 0.2);

    if (b.since(1994)) {
      for (const k of MIG) batch(b, (m) => m.at(MX, 0, k.z, () => lived(b, m, k.n, c)));
      batch(b, (m) => m.at(LIG.x, 0, LIG.z, () => {
        const top = PL + 5.7;
        for (let i = 0; i < 4; i++) if (trait(b, `lt${i}`) < 0.6) tank(m, -7 + i * 4.4, top, -2, 0.48, 0.3);
        washing(m, [-4, PL + 2.8 + 2.1, 4.65], [4, PL + 2.8 + 2.1, 4.65], 5, 2);
        // one room added on the roof
        if (trait(b, 'lr') < 0.7) {
          m.box(3.6, 8.9, top, top + 2.5, -3.1, 1.4, paintOf(b, 'lrc'));
          m.box(3.4, 9.0, top + 2.5, top + 2.6, -3.2, 1.8, P.giSheet, { under: true });
          door(m, '+z', 1.4, 5, top, 0.85, 1.95, P.oak);
        }
      }));
      scooter(b, [5.8, 0, 9.4], 0.2, P.cladRed);
    }
    for (const k of MIG) b.collider(L, D, { at: [MX, 0, k.z] });
    b.collider(LIG.w, LIG.d, { at: [LIG.x, 0, LIG.z] });
    b.collider(4.2, 4.2, { at: [22.6, 0, 4.6] });
    b.collider(29.7, 0.3, { at: [-12.05, 0, 19.7] });
    b.collider(19.7, 0.3, { at: [17.05, 0, 19.7] });
  },
};
