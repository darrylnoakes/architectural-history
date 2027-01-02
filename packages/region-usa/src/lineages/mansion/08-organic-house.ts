import { P, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { onFace, patches, quads } from './shared';

// The stream runs along X across the plot: a shallow reach upstream (west), then the falls under
// the house at x = FALLS, then a deeper pool downstream.
const FALLS = 3.0;
const S0 = 1.0; // the stream's banks, z
const S1 = 7.0;
const UP = 1.4; // depth upstream
const DOWN = 3.4; // depth below the falls

/**
 * A cantilevered tray: a concrete slab with a parapet round the edges listed, its coping rounded,
 * the parapet's ends rounded off where it stops. x0..x1 by z0..z1, the slab's top at y.
 */
function tray(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, buff: number, edges: ('+z' | '-z' | '+x' | '-x')[], ph = 1.05): void {
  const t = 0.3;
  b.box(x1 - x0, 0.45, z1 - z0, buff, { at: [(x0 + x1) / 2, y - 0.45, (z0 + z1) / 2] });
  const shade = tint(buff, -0.06);
  for (const e of edges) {
    const alongX = e === '+z' || e === '-z';
    const len = alongX ? x1 - x0 : z1 - z0;
    const cx = alongX ? (x0 + x1) / 2 : e === '+x' ? x1 - t / 2 : x0 + t / 2;
    const cz = alongX ? (e === '+z' ? z1 - t / 2 : z0 + t / 2) : (z0 + z1) / 2;
    b.box(alongX ? len : t, ph + 0.45, alongX ? t : len, buff, { at: [cx, y - 0.45, cz] });
    b.log(t * 0.62, len, buff, { at: [cx, y + ph - t * 0.62, cz], axis: alongX ? 'x' : 'z', segs: 8 });
    // a faint shadow line under the coping
    b.box(alongX ? len + 0.02 : t + 0.02, 0.05, alongX ? t + 0.02 : len + 0.02, shade, { at: [cx, y + ph - t * 0.95, cz] });
  }
}

/** A band of glass with closely spaced red steel mullions, in the local face frame from x0 to x1. */
function glassBand(b: Builder, x0: number, x1: number, y0: number, y1: number, red: number, step = 0.75): void {
  quads(b, [[x0, y0, x1, y1]], 0.0, P.glassDark, { mat: 'glass' });
  const r: [number, number, number, number][] = [];
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    r.push([x - 0.05, y0, x + 0.05, y1]);
  }
  r.push([x0, y0, x1, y0 + 0.1], [x0, y1 - 0.1, x1, y1], [x0, y0 + (y1 - y0) * 0.72 - 0.04, x1, y0 + (y1 - y0) * 0.72 + 0.04]);
  quads(b, r, 0.03, red);
}

export const organicHouse: BuildingDef = {
  id: 'organic-house',
  name: 'Organic house over a stream',
  style: 'Organic architecture (Frank Lloyd Wright)',
  date: 'c. 1937',
  summary:
    'In the Depression the richest families stop building palaces in town and commission weekend houses in the country instead, from architects who reject the historical styles altogether. ' +
    'Frank Lloyd Wright called his architecture organic: a house should grow from its site. This one is anchored to a core of rough local stone and throws trays of reinforced concrete out over a stream and its falls, with nothing propping their ends. ' +
    'Between the trays the walls are bands of glass in thin red steel frames, so the rooms open to the woods and the sound of the water; there is no attic and no cellar. The horizontal trays and the stone core are a long way from the 1914 house’s colonial dress.',
  materials: ['reinforced concrete, painted light ochre', 'local sandstone laid rough', 'steel window frames painted red', 'plate glass'],
  modelledOn:
    'Fallingwater, Mill Run, Pennsylvania (Frank Lloyd Wright for Edgar J. Kaufmann, designed 1935, main house built 1936 to 1937, guest wing 1939), over Bear Run: the stone core and chimney, the cantilevered trays crossing at right angles, the ochre concrete, the red steel window frames, the hanging stair to the water and the bridge on the drive. Much reduced and rearranged to fit the plot',
  lookFor: [
    { label: 'Cantilevered trays', note: 'Concrete terraces reach far out over the stream with no posts under their ends, held by the weight of the house behind them.', at: [7.0, 2.5, 4.0] },
    { label: 'Stone core and chimney', note: 'Walls of roughly laid local sandstone rise through the house like the rock ledges of the stream.', at: [-4.0, 11.0, -2.3] },
    { label: 'Bands of glass', note: 'Continuous windows in thin red steel frames, even turning the corners, so the walls seem to dissolve.', at: [-1.0, 3.4, 2.5] },
    { label: 'The falls', note: 'The stream drops over a ledge under the house; it was dug out of the plot here, as the real stream cuts its own valley.', at: [3.4, -2.0, 6.2] },
    { label: 'Hanging stair', note: 'Steps hang from the living room down to the water, so the family could step straight into the stream.', at: [-2.6, 0.2, 4.6] },
  ],
  build(b) {
    const buff = b.pick([mix(P.ochreWash, P.cream, 0.6), mix(P.ochreWash, P.cream, 0.5), mix(P.limestoneWarm, P.cream, 0.4)]);
    const red = mix(P.cladRed, P.tinRoofRed, 0.45);
    const stone = b.pick([P.sandstone, tint(P.sandstone, -0.04), P.fieldstoneWarm]);
    const rock = tint(P.gritstone, 0.04);

    // ---- the stream: dug out of the ground, a shallow reach, the falls, a deeper pool
    const bed = mix(P.gravel, P.gritstone, 0.5);
    b.dig([[-12.6, S0], [FALLS, S0], [FALLS, S1], [-12.6, S1]], UP, { slope: 1.5, color: bed, open: [1] });
    b.dig([[FALLS, S0 - 0.5], [12.6, S0 - 0.5], [12.6, S1 + 0.5], [FALLS, S1 + 0.5]], DOWN, { slope: 1.5, color: bed, open: [3] });
    // water surfaces and the sheet of the falls
    b.box(FALLS + 12.6 - 2.4, 0.06, S1 - S0 - 2.6, P.water, { at: [(FALLS - 12.6 + 1.2) / 2, -UP + 0.3, (S0 + S1) / 2], mat: 'glass', jitter: false });
    b.box(12.6 - FALLS - 1.4, 0.06, S1 - S0 - 1.6, P.water, { at: [(12.6 + FALLS - 1.2) / 2 + 0.1, -DOWN + 0.35, (S0 + S1) / 2], mat: 'glass', jitter: false });
    b.box(0.25, DOWN - UP + 0.05, S1 - S0 - 2.6, mix(P.water, P.white, 0.6), { at: [FALLS + 0.15, -DOWN + 0.35, (S0 + S1) / 2], mat: 'glass', jitter: false });
    // the rock ledge the water falls over, and boulders
    b.box(1.2, DOWN - UP, S1 - S0 - 1.2, rock, { at: [FALLS - 0.5, -DOWN, (S0 + S1) / 2] });
    for (const [x, z, r] of [[3.4, 2.4, 0.7], [5.6, 5.8, 0.9], [-6.0, 2.6, 0.5], [9.0, 3.6, 0.8], [-10.0, 5.4, 0.6], [2.6, 5.9, 0.6]]) {
      b.blob(r, b.pick([rock, P.gritstone, tint(rock, -0.05)]), { at: [x, (x > FALLS ? -DOWN : -UP) + r * 0.45, z], stretch: [1.3, 0.7, 1.0], detail: 0 });
    }

    const yA = 1.8; // the living room floor, a step above the bank
    // ---- the stone core, bearing walls and chimney, on the north bank
    const core = (x: number, z: number, w: number, d: number, y0: number, h: number) => {
      b.box(w, h, d, stone, { at: [x, y0, z] });
      for (const f of ['+z', '-z', '+x', '-x'] as const) {
        const at: [number, number, number] = f === '+z' ? [x, 0, z + d / 2] : f === '-z' ? [x, 0, z - d / 2] : f === '+x' ? [x + w / 2, 0, z] : [x - w / 2, 0, z];
        onFace(b, f, at, () => patches(b, f === '+z' || f === '-z' ? w : d, h, y0, stone, Math.round(h * 2.2)));
      }
    };
    core(-4.0, -4.2, 3.2, 3.6, 0, 12.0);
    core(-7.9, -3.0, 0.9, 6.0, 0, 4.6);
    core(2.8, -5.2, 0.9, 3.6, 0, 7.8);
    // stone piers carrying the living room down to the ledge and the stream bed
    for (const [x, z, y0] of [[-3.0, S0 + 1.6, -UP], [-0.6, S0 + 1.2, -UP], [2.2, S0 + 1.8, -UP]] as [number, number, number][]) {
      core(x, z, 0.8, 1.2, y0, yA - 0.45 - y0);
    }

    // ---- tray A, the living room, reaching out over the stream and the falls
    tray(b, -8.4, 7.4, -6.6, 5.8, yA, buff, ['+z', '+x']);
    // the stone base of the living room on the bank, and steps up from the drive
    b.box(15.0, yA - 0.45, S0 + 6.2, stone, { at: [-1.0, 0, (S0 - 6.4) / 2] });
    onFace(b, '+z', [-1.0, 0, S0 - 0.2], () => patches(b, 15.0, yA - 0.45, 0, stone, 10));
    b.stairs(1.6, yA - 0.45, 1.8, 6, stone, { at: [-9.3, 0, -3.0], rotY: -Math.PI / 2 });
    // the living room under tray B: glass on the south and east, stone at the back
    const lx0 = -7.4;
    const lx1 = 2.2;
    const lz0 = -6.0;
    const lz1 = 2.4;
    const yB = 5.2;
    b.box(lx1 - lx0, 0.1, lz1 - lz0, tint(stone, -0.1), { at: [(lx0 + lx1) / 2, yA, (lz0 + lz1) / 2] });
    onFace(b, '+z', [(lx0 + lx1) / 2, 0, lz1], () => glassBand(b, -(lx1 - lx0) / 2, (lx1 - lx0) / 2, yA, yB - 0.45, red));
    onFace(b, '+x', [lx1, 0, (lz0 + lz1) / 2], () => glassBand(b, -(lz1 - lz0) / 2, (lz1 - lz0) / 2, yA, yB - 0.45, red));
    onFace(b, '-x', [lx0, 0, (lz0 + lz1) / 2 + 2.5], () => glassBand(b, -1.6, 1.6, yA, yB - 0.45, red));
    b.box(lx1 - lx0, yB - yA, 0.3, stone, { at: [(lx0 + lx1) / 2, yA, lz0 + 0.15] });
    // the hanging stair: a glazed hatch in the floor and steps down to just above the water
    const hx = -2.6;
    b.box(1.6, 0.6, 1.6, P.glassDark, { at: [hx, yA, lz1 + 0.9], mat: 'glass' });
    for (const s of [-1, 1]) b.box(0.08, 0.7, 1.7, red, { at: [hx + s * 0.8, yA, lz1 + 0.9] });
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const y = yA - 0.45 - (i + 1) * ((yA - 0.45 + UP - 0.4) / steps);
      b.box(1.1, 0.08, 0.36, buff, { at: [hx, y, lz1 + 1.9 + i * 0.32] });
    }
    for (const s of [-1, 1]) b.beam([hx + s * 0.6, yA - 0.45, lz1 + 1.8], [hx + s * 0.6, -UP + 0.45, lz1 + 3.9], 0.06, 0.06, P.steel, { jitter: false });

    // ---- tray B, the bedroom floor, crossing tray A at right angles and running out south
    tray(b, -2.2, 4.2, -6.6, 7.4, yB, buff, ['+z', '+x', '-x']);
    const ux0 = -1.6;
    const ux1 = 3.4;
    const uz0 = -6.0;
    const uz1 = 1.0;
    const yC = 8.4;
    onFace(b, '+z', [(ux0 + ux1) / 2, 0, uz1], () => glassBand(b, -(ux1 - ux0) / 2, (ux1 - ux0) / 2, yB, yC - 0.45, red));
    onFace(b, '+x', [ux1, 0, (uz0 + uz1) / 2], () => glassBand(b, -(uz1 - uz0) / 2, (uz1 - uz0) / 2 - 1.0, yB, yC - 0.45, red));
    onFace(b, '-x', [ux0, 0, (uz0 + uz1) / 2 + 1.5], () => glassBand(b, -2.0, 2.0, yB, yC - 0.45, red));
    // a smaller west terrace off the bedroom floor, over the living room
    tray(b, -7.8, -2.2, -2.2, 2.0, yB, buff, ['+z', '-x'], 0.9);
    // ---- tray C, the top floor: one room and its terrace beside the chimney
    tray(b, -6.6, 1.6, -6.6, -0.4, yC, buff, ['+z', '-x'], 0.9);
    onFace(b, '+z', [-1.0, 0, -2.0], () => glassBand(b, -2.2, 2.2, yC, yC + 2.6, red));
    onFace(b, '-x', [-3.2, 0, -4.0], () => glassBand(b, -1.6, 1.6, yC, yC + 2.6, red));
    b.box(5.0, 0.4, 5.2, buff, { at: [-0.8, yC + 2.6, -4.4] });

    // ---- the drive: a bridge over the upstream reach, and a trellis of concrete beams at the entrance
    const bx = -10.4;
    b.box(3.2, 0.4, S1 - S0 + 3.2, buff, { at: [bx, -0.35, (S0 + S1) / 2] });
    for (const s of [-1, 1]) {
      b.box(0.3, 0.8, S1 - S0 + 3.2, buff, { at: [bx + s * 1.5, 0.05, (S0 + S1) / 2] });
      b.log(0.19, S1 - S0 + 3.2, buff, { at: [bx + s * 1.5, 0.7, (S0 + S1) / 2], axis: 'z', segs: 8 });
    }
    b.box(3.2, UP - 0.2, 1.0, stone, { at: [bx, -UP, (S0 + S1) / 2] });
    b.deck(3.0, S1 - S0 + 3.2, 0.05, { at: [bx, 0, (S0 + S1) / 2] });
    b.box(3.0, 0.05, 14 - S1 - 1.6, P.gravel, { at: [bx, 0, (14 + S1 + 1.6) / 2] });
    b.box(3.0, 0.05, S0 - 1.6 + 8.0, P.gravel, { at: [bx, 0, (S0 - 1.6 - 8.0) / 2] });
    for (const z of linspace(5, -7.6, -3.2)) b.box(4.6, 0.3, 0.25, buff, { at: [-9.4, 3.2, z] });
    b.box(0.3, 3.2, 0.3, stone, { at: [-12.0, 0, -5.4] });
    b.box(0.25, 0.3, 4.6, buff, { at: [-12.0, 3.2, -5.4] });

    // ---- the woods round it: hemlocks and rhododendron on the banks
    for (const [x, z, h, k] of [
      [-10.6, -10.4, 11, 'conifer'],
      [-5.0, -10.8, 12, 'conifer'],
      [4.0, -10.0, 9, 'round'],
      [10.2, -8.0, 11, 'conifer'],
      [10.6, -2.4, 8, 'conifer'],
      [-11.0, 11.0, 8, 'conifer'],
    ] as [number, number, number, 'conifer' | 'round'][]) shadeTree(b, h, { at: [x, 0, z], kind: k, color: k === 'conifer' ? P.leafDark : P.leaf });
    for (const [x, z] of [[8.8, -0.6], [-11.6, 0.0], [11.0, 10.4], [6.0, -9.0]]) shadeTree(b, 2.0, { at: [x, 0, z], kind: 'bush', color: P.hedge });

    b.collider(16, 7.2, { at: [-1, 0, -3.0] });
  },
};
