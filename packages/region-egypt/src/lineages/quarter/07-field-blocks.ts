import { P, buffalo, mix, tint, tukTuk, type Builder, type BuildingDef } from '@ah/kit';
import { PAINTS, SHADE, batch, bulb, dish, oneOf, pole, pot, rebar, stalks, tank, trait, washing, type Batch } from './shared';

/*
 * Stands alone, 40 x 40. Three old field strips run back from the road at +Z. On each stand two
 * blocks, one behind the other; between the strips are lanes 3 m wide, and beside one lane a strip of
 * clover is still a field. All six fronts face +Z.
 */
const FH = 3.0;
const G = 0.25;
interface Block { x0: number; x1: number; z0: number; z1: number; n: number; paint: number; more: number }
const STRIPS = [[-19.9, -10.3], [-7.3, 2.5], [10.1, 19.9]];
const DEEP = [[2.9, 18.6], [-17.6, -0.1]];

/** The height of each block, and which one gains two floors in 2011. */
function blocks(b: Builder): Block[] {
  const hero = [5, 4, 3, 4, 6, 4];
  const list = hero.map((h, i): Block => {
    const n = b.variant === 0 ? h : 3 + Math.floor(trait(b, `n${i}`) * 3.99);
    return { x0: STRIPS[i % 3][0], x1: STRIPS[i % 3][1], z0: DEEP[i < 3 ? 0 : 1][0], z1: DEEP[i < 3 ? 0 : 1][1], n, paint: 0, more: 0 };
  });
  const low = list.reduce((a, h, i) => (h.n < list[a].n ? i : a), 0);
  list[low].more = 2;
  list[1].paint = 1;
  return list;
}

export const fieldBlocks: BuildingDef = {
  id: 'field-blocks',
  name: 'Houses on the field strips',
  style: 'Self-built concrete frame and red brick',
  date: 'from about 1975, shown about 1990',
  summary:
    'Once the High Dam had ended the flood, a house could stand on a field, and a field sold for building was worth many times what it earned as clover. The strips were cut into plots and the plots built on edge to edge, so the lanes run where the irrigation ditches ran and are no wider than they need to be. ' +
    'Each block belongs to one family and goes up a floor at a time, as sons marry and money comes, much of it from years of work in the Gulf or in Libya. ' +
    'Building on farmland has long been restricted by law, and since 1983 forbidden with few exceptions, but it did not stop. Nobody planned these streets, yet far more Egyptians live in places like this than in flats built by the state.',
  materials: ['reinforced concrete frame', 'hollow and solid red brick', 'cement render on the front only', 'steel shutters'],
  lookFor: [
    { label: 'Frame and infill', note: 'Grey concrete carries the building. The red brick only fills the gaps, and is left bare where no visitor will see it.', at: [-10.2, 7.2, 11] },
    { label: 'Painted front', note: 'Render and paint are for the street side, once the family can afford them.', at: [-2.4, 8.4, 19.7] },
    { label: 'Rods for the next floor', note: 'Steel left standing out of the columns, so that another storey can be tied to it.', at: [19.7, 10.9, 18.2] },
    { label: 'Lane three metres wide', note: 'As narrow as the ditch it replaced. The sun reaches the ground for an hour or so a day.', at: [-8.8, 0.4, 19.0] },
    { label: 'Last strip of clover', note: 'Still watered and cut for a buffalo, until its owner sells.', at: [4.6, 0.7, 6] },
  ],
  modelledOn: 'Generic: the edge of any town on this bend of the Nile, such as Qena, Qus or Nag Hammadi.',
  influences: ['gulf-money'],
  revisions: [
    { year: 2011, note: 'In the year of the revolution the local authorities stopped enforcing the rules, and building on fields went ahead at great speed all over the country. Here the lowest block has gained two floors in a few months. Dishes and water tanks stand on every roof.' },
  ],
  build(b) {
    const late = b.since(2011);
    const list = blocks(b);
    const conc = P.concreteRaw;

    /** One storey of a block: a brick box, its slab and columns, and the openings. */
    const storey = (m: Batch, h: Block, i: number, s: number): void => {
      const y = G + s * FH, y1 = y + FH, k = `b${i}`;
      const { x0, x1, z0, z1 } = h;
      const brick = tint(oneOf(b, k + 'br', [P.redBrickInfill, mix(P.redBrickInfill, P.brickBuff, 0.25), tint(P.redBrickInfill, -0.03), mix(P.redBrickInfill, P.brickOrange, 0.4)]), (trait(b, k + s) - 0.5) * 0.04);
      m.box(x0, x1, y, y1, z0, z1, brick, { top: false });
      m.box(x0 - 0.04, x1 + 0.04, y1 - 0.24, y1, z0 - 0.04, z1 + 0.04, conc, { top: false });
      const paint = h.paint ? oneOf(b, 'paint', PAINTS) : 0, rendered = h.paint || (s === 0 && trait(b, k + 'rn') < 0.6);
      const face = h.paint ? (s % 2 ? tint(paint, -0.03) : paint) : tint(P.concrete, 0.02);
      if (rendered) m.pane('+z', z1, x0, x1, y, y1 - 0.24, face, 0.05);
      else for (const x of [x0, (x0 + x1) / 2 - 0.15, x1 - 0.3]) m.pane('+z', z1, x, x + 0.3, y, y1 - 0.24, conc, 0.04);
      for (const f of ['+x', '-x'] as const) for (const z of [z0, (z0 + z1) / 2 - 0.15, z1 - 0.3]) m.pane(f, f === '+x' ? x1 : x0, z, z + 0.3, y, y1 - 0.24, conc, 0.04);
      for (const x of [x0, x1 - 0.3]) m.pane('-z', z0, x, x + 0.3, y, y1 - 0.24, conc, 0.04);
      const w = x1 - x0, xm = (x0 + x1) / 2, zf = z1 + (rendered ? 0.05 : 0);
      if (s === 0) {
        // on the road the ground floor is shops; behind, a door and grilled windows
        if (i < 3) for (const u of [-1, 0, 1]) {
          const x = xm + u * w * 0.32, open = trait(b, k + 'sh' + u) < 0.35;
          if (u === 0) { m.pane('+z', zf, x - 0.6, x + 0.6, 0.1, 2.45, P.iron, 0.03); continue; }
          m.pane('+z', zf, x - 1.25, x + 1.25, 0.1, 2.35, open ? SHADE : [P.steel, P.doorTurquoise, P.shutterGreenNile][(i + u + 3) % 3], 0.03);
          if (open) m.pane('+z', zf, x - 1.1, x + 1.1, 0.15, 0.9, [P.reliefYellow, P.berseemGreen, P.reliefRed][(i + u + 3) % 3], 0.05);
          m.box(x - 1.35, x + 1.35, 2.4, 2.75, zf, zf + 0.1, [P.cladBlue, P.reliefRed, P.reliefYellow][(i * 2 + u + 3) % 3]);
        } else { m.pane('+z', zf, xm - 0.7, xm + 0.7, 0.1, 2.4, P.iron, 0.03); for (const u of [-1, 1]) m.pane('+z', zf, xm + u * 2.9 - 0.6, xm + u * 2.9 + 0.6, y + 1.1, y + 2.2, P.windowDark, 0.03); }
      } else {
        const bare = !h.paint && s === h.n - 1 && trait(b, k + 'un') < 0.5; // the top floor not yet glazed
        for (const u of [-1, 1]) {
          const x = xm + u * w * 0.24;
          m.pane('+z', zf, x - 1.0, x + 0.9, y + 0.05, y + 2.3, bare ? SHADE : P.windowDark, 0.03);
          if (!bare && trait(b, k + s + u) < 0.55) m.pane('+z', zf, x - 1.0, x - 0.1, y + 0.05, y + 2.3, [P.shutterGreenNile, 0x8a6a48][i % 2], 0.045);
          if (bare) continue;
          const [a, d, e, g] = [x - 1.9, x + 1.8, z1, z1 + 1.0], c = h.paint ? tint(paint, 0.04) : conc;
          m.box(a, d, y - 0.15, y, e, g, conc, { under: true });
          for (const f of ['+z', '-z'] as const) m.pane(f, g, a, d, y, y + 0.9, c, 0);
          m.pane('+x', d, e, g, y, y + 0.9, c, 0);
          m.pane('-x', a, e, g, y, y + 0.9, c, 0);
        }
      }
      // small windows on the lane side and at the back; the party walls stay blank
      if (s > 0 || i > 2) {
        const f = x0 > 5 ? '-x' : x1 < -5 ? '+x' : i % 2 ? '+x' : '-x', p = f === '+x' ? x1 : x0;
        for (const t of [0.3, 0.72]) if (trait(b, k + s + 'w' + t) < 0.75) m.pane(f, p, z0 + (z1 - z0) * t - 0.45, z0 + (z1 - z0) * t + 0.45, y + 1.1, y + 2.1, P.windowDark, 0.03);
      }
      for (const u of [-2.4, 2.4]) m.pane('-z', z0, xm + u - 0.5, xm + u + 0.5, y + 1.1, y + 2.1, P.windowDark, 0.03);
    };

    /** The roof: rods, a stair cabin, a pigeon loft, fuel, washing, tanks. */
    const roof = (m: Batch, h: Block, i: number, n: number): void => {
      const y = G + n * FH, k = `r${i}`, { x0, x1, z0, z1 } = h, xm = (x0 + x1) / 2, s = trait(b, k) < 0.5 ? 1 : -1;
      m.floor(x0 - 0.04, x1 + 0.04, z0 - 0.04, z1 + 0.04, y, tint(conc, -0.03));
      const wallUp = h.paint || trait(b, k + 'p') < 0.4;
      if (wallUp) {
        for (const z of [z0 + 0.08, z1 - 0.08]) m.divide('x', z, 0.16, y, y + 0.9, x0, x1, h.paint ? P.stuccoIvory : P.redBrickInfill);
        for (const x of [x0 + 0.08, x1 - 0.08]) m.divide('z', x, 0.16, y, y + 0.9, z0 + 0.16, z1 - 0.16, P.redBrickInfill);
      }
      if (!h.paint) for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) rebar(m, x, y + (wallUp ? 0.9 : 0), z, 1.0 + trait(b, k + x + z) * 0.3);
      const zc = (z0 + z1) / 2 - 1.5;
      m.box(xm + s * 2.4 - 1.3, xm + s * 2.4 + 1.3, y, y + 2.3, zc - 2, zc + 1.4, P.redBrickInfill, { top: false });
      m.box(xm + s * 2.4 - 1.4, xm + s * 2.4 + 1.4, y + 2.3, y + 2.42, zc - 2.1, zc + 1.6, conc, { under: true });
      m.pane('+z', zc + 1.4, xm + s * 2.4 - 0.4, xm + s * 2.4 + 0.4, y, y + 1.95, P.iron, 0.02);
      const t = trait(b, k + 't');
      if (t < 0.35) {
        // a pigeon loft of scrap boards on legs
        const x = xm - s * 2.4;
        m.loose(() => {
          for (const q of [-0.8, 0.8]) m.box(x + q - 0.05, x + q + 0.05, y, y + 0.9, zc - 0.1, zc + 0.1, 0x8a6a48);
        });
        m.loose(() => m.box(x - 1, x + 1, y + 0.9, y + 2.0, zc - 0.6, zc + 0.6, tint(0x8a6a48, 0.05), { under: true }));
        m.loose(() => {
          for (const q of [-0.6, 0, 0.6]) m.pane('+z', zc + 0.6, x + q - 0.14, x + q + 0.14, y + 1.2, y + 1.6, SHADE, 0.02);
        });
      } else if (t < 0.7) stalks(m, xm - s * 2.2, y, zc, 3, 5, 0xa88f62, 0.2);
      else washing(m, [x0 + 0.8, y + 1.8, z1 - 3], [x1 - 0.8, y + 1.8, z1 - 3.4], 6, i);
      if (late || trait(b, k + 'k') < 0.4) tank(m, xm - s * 3.2, y, z0 + 2.2, 0.6, i % 3 ? P.sintexBlack : P.cladBlue);
      if (late) for (const q of [0, 1, 2]) if (trait(b, k + 'd' + q) < 0.75) dish(m, x0 + 1.4 + q * 2.6, y, z1 - 1.0 - (q % 2) * 0.6, Math.PI + 0.5, 0.5);
    };

    batch(b, (m) => {
      const dirt = tint(P.mudPlasterNile, -0.08);
      m.floor(-19.95, 19.95, -19.9, 19.9, 0.012, dirt);
      for (const [x0, x1] of [[-10.3, -7.3], [7.1, 10.1]]) m.floor(x0 + 0.3, x1 - 0.3, -19.9, 19.9, 0.022, tint(dirt, -0.03));
      // the strip that is still a field, its ditch, and what grows on it
      m.lasting(() => m.box(2.9, 6.5, 0, 0.32, -13.5, 18.8, P.berseemGreen));
      for (let i = 0; i < 5; i++) m.box(2.9, 6.5, 0, 0.4, -7.2 + i * 6.4 - 0.12, -7.2 + i * 6.4 + 0.12, P.floodSilt);
      m.floor(6.55, 7.0, -13.5, 18.8, 0.03, P.nileWater);
      m.box(2.9, 6.5, 0, 0.12, -19.6, -13.9, mix(P.floodSilt, P.mudPlasterNile, 0.55));
      for (const h of list) m.box(h.x0, h.x1, 0, G, h.z0, h.z1, conc, { top: false });
      // rubble, sand and bricks for the next piece of work
      m.loose(() => m.turn([[1.1, 0], [0.6, 0.5], [0, 0.85]], 7, 8.9, 0, -18.2, P.desertSand));
      m.loose(() => m.box(-9.9, -8.9, 0, 0.8, -19.6, -18.2, P.redBrickInfill));
      pot(m, -7.0, 0, 1.2, 0.26);
      for (const z of [18.9, 1.2, -16]) pole(m, 7.6, z, 7.6);
      for (const o of [-0.5, 0.5]) { m.wire([7.6 + o, 7.3, 18.9], [7.6 + o, 7.3, 1.2], 0.5); m.wire([7.6 + o, 7.3, 1.2], [7.6 + o, 7.3, -16], 0.5); }
      for (const [x, z] of [[2.5, 1.8], [10.1, 4.5], [2.5, 10]]) m.wire([7.6, 6.7, 1.2], [x, 5.6, z], 0.35);
      for (const z of [18.9, 1.2]) { m.rod([7.6, 6.1, z], [8.5, 6.3, z], 0.07, P.steel); bulb(b, m, 8.5, 6.08, z, 5, 0xe8f2ff); }
    });
    // the blocks, a storey to a batch, so that a floor added later changes nothing below it
    list.forEach((h, i) => { for (let s = 0; s < h.n; s++) batch(b, (m) => storey(m, h, i, s)); });
    b.light([-15, 0, 19.6], 3, 0xe8f2ff);
    buffalo(b, [4.6, 0.32, 13.2], 2.6);
    list.forEach((h, i) => {
      const n = h.n + (late ? h.more : 0);
      for (let s = h.n; s < n; s++) batch(b, (m) => storey(m, { ...h, n }, i, s));
      batch(b, (m) => roof(m, h, i, n));
    });
    if (late) tukTuk(b, [-8.7, 0, 18.2], 0.15);
    for (const h of list) b.collider(h.x1 - h.x0, h.z1 - h.z0, { at: [(h.x0 + h.x1) / 2, 0, (h.z0 + h.z1) / 2] });
  },
};
