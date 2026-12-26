import { P, datePalm, donkey, car, lamp, linspace, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { crest, flat, flight, oblong, pointed, rect, slab, solid, type Side, type V3 } from './shared';

/** The outline of a horseshoe arch: straight sides and more than half a circle above them. */
function horseshoe(w: number, h: number, dy = 0): [number, number][] {
  const r = w * 0.58, cy = h - r, a = Math.asin(Math.min(1, w / 2 / r)), n = 9;
  const pts: [number, number][] = [[w / 2, dy]];
  for (let i = 0; i <= n; i++) {
    const t = Math.PI - a - ((Math.PI * 2 - a * 2) * i) / n; // from the right foot of the curve, over the top
    pts.push([Math.sin(t) * r, cy + Math.cos(t) * r]);
  }
  pts.push([-w / 2, dy]);
  return pts;
}

function horseshoeWindow(b: Builder, at: V3, facing: Side, w: number, h: number, frame: number) {
  flat(b, horseshoe(w + 0.36, h + 0.2, -0.12), at, facing, frame, 0.04);
  flat(b, horseshoe(w, h), at, facing, P.windowDark, 0.08);
  flat(b, oblong(0.07, h), at, facing, frame, 0.11);
  flat(b, oblong(w, 0.07, h * 0.52), at, facing, frame, 0.11);
}

export const palace: BuildingDef = {
  id: 'palace',
  name: 'Prince’s country palace',
  style: 'Italian-built neo-Islamic',
  date: '1908',
  summary:
    'A prince of the ruling family puts up a country seat beside the river, with thousands of feddans of sugar cane behind it to pay for it. The body of the house is Italian: a stucco box on a basement, with a double stair and a regular plan. ' +
    'The dress is taken from the mosques and houses of old Cairo and from Moorish Spain: horseshoe and pointed windows, a carved wooden gallery, a stepped crest. ' +
    'The old order survives in the layout. Men’s business and guests have the main pavilion (salamlik); the women of the family have a separate low house (haramlik). For the first time the great house looks outward, over a garden to the water.',
  materials: ['brick with cream stucco', 'cast ornament in plaster and cement', 'carved and turned wood', 'marble steps', 'iron railings', 'window glass'],
  modelledOn:
    'The complex of Prince Youssef Kamal at Nag Hammadi, begun in 1908 and credited to the Italian architect Antonio Lasciac: separate houses for men and women, a dining hall, a kitchen, an estate office and a public fountain on about ten feddans (4 hectares). This is a free version on a twentieth of the ground, and details of its fronts are invented.',
  influences: ['italian-builders', 'neo-mamluk'],
  lookFor: [
    { label: 'Double stair', note: 'Two flights rise to one landing, an entrance from the villas of Italy. It lifts the main floor above the damp and the flood.', at: [-1.6, 1.7, 7.0] },
    { label: 'Triple arch', note: 'Three tall arches on thin columns open the hall to the north and the river, as a loggia did in the great houses of earlier centuries.', at: [2, 5.4, 4.5] },
    { label: 'Horseshoe windows', note: 'Arches that curve in again at the foot belong to Morocco and Spain more than to Egypt. Architects of the time drew freely on the whole Islamic world.', at: [9.0, 5.3, 2.3] },
    { label: 'Wooden gallery', note: 'A closed balcony of carved and turned wood hangs over the entrance, a large version of the old lattice box.', at: [2, 8.4, 5.7] },
    { label: 'Women’s house (haramlik)', note: 'A separate, lower building with its own lattice windows and its own door, away from the visitors.', at: [-15.5, 4.8, -9.9] },
    { label: 'River gate', note: 'The family and its guests came by steam yacht or houseboat, and entered through the garden.', at: [2, 5.0, 24.2] },
    { label: 'Public fountain (sabil)', note: 'Set in the wall on the road side, so that passers-by could drink. Giving water is an old form of charity.', at: [-6, 3.4, -24.9] },
  ],
  revisions: [
    { year: 1953, note: 'In November 1953 the revolutionary government orders the confiscation of all the property of the former ruling family. At Nag Hammadi parts of the complex later went to government offices. In the model the arches are walled up to make rooms and most of the garden is cut down.' },
    { year: 2019, note: 'After years of neglect the Ministry of Antiquities restores the main buildings, and they open to visitors about 2019. In the model the arches are open again and the garden is replanted.' },
  ],
  build(b) {
    const stucco = b.pick([P.stuccoIvory, mix(P.stuccoIvory, P.khedivalOchre, 0.12), tint(P.stuccoIvory, -0.02)]);
    const white = P.gypsumWhite, base = mix(P.cairoLimestone, P.khedivalOchre, 0.15), wood = P.mashrabiyaWood, line = mix(P.ablaqRed, stucco, 0.35);
    const cx = 2, W = 20, zN = 2, zS = -12, D = zN - zS, cz = (zN + zS) / 2;
    const y0 = 1.5, y1 = 6.2, y2 = 10.6;
    const X0 = -22.6, X1 = 22.6, Z0 = -24.6, Z1 = 24.2;
    const same = { jitter: false };

    // ---- the salamlik: basement, two floors, string courses, a stepped crest
    b.box(W + 0.4, y0, D + 0.4, base, { at: [cx, 0, cz] });
    b.box(W, y2 - y0, D, stucco, { at: [cx, y0, cz] });
    solid(b, rect(cx - W / 2, cx + W / 2, zS, zN));
    for (const [y, h] of [[y0, 0.16], [y1, 0.3], [y2 - 0.1, 0.36]]) b.box(W + 0.36, h, D + 0.36, white, { at: [cx, y, cz] });
    for (const y of [2.4, 3.3, 4.2, 5.1]) b.box(W + 0.06, 0.3, D + 0.06, line, { at: [cx, y, cz], ...same }); // painted courses, after the striped stone of Cairo
    crest(b, rect(cx - W / 2 - 0.1, cx + W / 2 + 0.1, zS - 0.1, zN + 0.1), y2 + 0.26, 0.85, 1.6, stucco);
    slab(b, rect(cx - W / 2 + 0.3, cx + W / 2 - 0.3, zS + 0.3, zN - 0.3), y2 + 0.24, 0.06, P.concreteDark);

    // the middle of the garden front stands forward: a triple arch below, the gallery above
    const mw = 8.4, mz = 4.2;
    b.box(mw + 0.3, y0, mz - zN, base, { at: [cx, 0, (mz + zN) / 2 + 0.1] });
    b.sym((s) => b.box(0.5, y1 - y0, mz - zN, stucco, { at: [cx + s * (mw / 2 - 0.25), y0, (mz + zN) / 2] }));
    b.arcade(mw, y1 - y0, 3, stucco, { at: [cx, y0, mz - 0.2], piers: 'round', pierColor: P.marble, t: 0.4, shape: 'stilted', openH: 4.0, surround: white, surround2: line });
    b.panel(mw - 1, 4.4, tint(stucco, -0.1), { at: [cx, y0, zN], jitter: false });
    b.collider(mw, 0.6, { at: [cx, 0, zN + 0.2] });
    for (const x of [-2.5, 0, 2.5]) flat(b, pointed(1.3, 2.9), [cx + x, y0, zN], '+z', P.windowDark, 0.08);
    b.box(mw, y2 + 0.9 - y1, mz - zN, stucco, { at: [cx, y1, (mz + zN) / 2] });
    b.box(mw + 0.3, 0.3, mz - zN + 0.2, white, { at: [cx, y1, (mz + zN) / 2 + 0.1] });
    b.box(mw + 0.3, 0.3, mz - zN + 0.2, white, { at: [cx, y2 + 0.7, (mz + zN) / 2 + 0.1] });
    crest(b, rect(cx - mw / 2 - 0.05, cx + mw / 2 + 0.05, zN, mz + 0.1), y2 + 1.0, 0.9, 1.4, stucco);
    b.mashrabiya(5.4, 3.0, 1.2, wood, { at: [cx, y1 + 0.55, mz], pattern: 'diagonal', cell: 0.62 });
    b.sym((s) => b.panel(0.7, 1.9, P.windowDark, { at: [cx + s * 3.5, y1 + 1.1, mz], shape: 'pointed', depth: 0.07, jitter: false }));

    // the double stair: two flights along the front to one landing
    slab(b, rect(cx - 2.1, cx + 2.1, mz + 0.1, 6.6), 0, y0 - 0.02, base);
    slab(b, rect(cx - 2.2, cx + 2.2, mz + 0.1, 6.7), y0 - 0.02, 0.08, P.marble);
    b.sym((s) => {
      flight(b, [cx + s * 5.2, 0.02, 5.7], s > 0 ? '-x' : '+x', 1.7, y0 - 0.02, 3.1, P.marble, 8);
      b.beam([cx + s * 5.2, 0.85, 6.6], [cx + s * 2.1, y0 + 0.85, 6.6], 0.16, 0.14, white);
      for (const k of [0.02, 0.27, 0.52, 0.77, 1]) b.box(0.14, 0.86, 0.14, white, { at: [cx + s * (5.2 - 3.1 * k), Math.max(0, y0 * k - 0.05), 6.6] });
    });
    b.box(4.3, 0.14, 0.16, white, { at: [cx, y0 + 0.82, 6.6] });
    for (const x of linspace(9, -2, 2)) b.box(0.12, 0.8, 0.12, white, { at: [cx + x, y0 + 0.04, 6.6] });
    b.panel(1.4, 1.1, P.nileMud, { at: [cx, 0.05, 6.62], shape: 'round', depth: 0.05, jitter: false });
    b.deck(4.3, 2.4, y0 + 0.06, { at: [cx, 0, 5.4] });

    // windows: horseshoes on the main floor, pointed pairs above
    const upper = (x: number, z: number, f: Side) => {
      const side = f.endsWith('z');
      flat(b, oblong(2.05, 2.7), [x, y1 + 0.85, z], f, white, 0.04);
      for (const k of [-0.48, 0.48]) flat(b, pointed(0.76, 2.3), [x + (side ? k : 0), y1 + 1.0, z + (side ? 0 : k)], f, P.windowDark, 0.08);
    };
    const L = cx - W / 2, R = cx + W / 2;
    const all: [number, number, Side][] = [[cx - 7, zN, '+z'], [cx + 7, zN, '+z']];
    for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) all.push([cx + x, zS, '-z']);
    for (const z of [-9, -5, -1]) all.push([L, z, '-x'], [R, z, '+x']);
    for (const [x, z, f] of all) {
      upper(x, z, f);
      if (x === cx && f === '-z') continue;
      horseshoeWindow(b, [x + (f === '+x' ? 0.03 : f === '-x' ? -0.03 : 0), y0 + 0.9, z + (f === '+z' ? 0.03 : f === '-z' ? -0.03 : 0)], f, 1.35, 2.7, white);
      flat(b, oblong(0.9, 0.5), [x + (f === '+x' ? 0.2 : f === '-x' ? -0.2 : 0), 0.6, z + (f === '+z' ? 0.2 : f === '-z' ? -0.2 : 0)], f, P.nileMud, 0.03);
    }
    // the road door at the back, under a striped arch
    b.box(3.4, y0, 1.6, base, { at: [cx, 0, zS - 0.8] });
    flight(b, [cx, 0, zS - 3.8], '+z', 2.6, y0, 2.2, P.marble, 8);
    b.archway(2.8, 4.1, white, { at: [cx, y0, zS - 0.16], facing: '-z', t: 0.24, open: 1.6, openH: 3.2, shape: 'pointed', back: P.oakDark, surround: stucco, surround2: line });
    // on the roof: the head of the stair and a water tank of iron
    b.box(3.2, 2.4, 3.4, stucco, { at: [cx + 4, y2 + 0.28, -7.4] });
    b.box(3.5, 0.2, 3.7, white, { at: [cx + 4, y2 + 2.68, -7.4] });
    b.panel(0.9, 1.9, P.shutterGreenNile, { at: [cx + 4, y2 + 0.3, -5.7], jitter: false });
    b.cyl(0.9, 1.5, P.tinRoof, { at: [cx - 5, y2 + 0.8, -8], segs: 10 });
    b.sym((s) => b.box(0.2, 0.6, 1.7, P.iron, { at: [cx - 5 + s * 0.5, y2 + 0.28, -8] }));

    // ---- the haramlik: one floor on a low base, lattice bays, its own door
    const h = rect(-21.4, -11.6, -20.6, -10.4), hh = 5.0, hx = -16.5;
    slab(b, rect(h.x0 - 0.15, h.x1 + 0.15, h.z0 - 0.15, h.z1 + 0.15), 0, 0.7, base);
    slab(b, h, 0.7, hh - 0.7, stucco);
    solid(b, h);
    slab(b, rect(h.x0 - 0.2, h.x1 + 0.2, h.z0 - 0.2, h.z1 + 0.2), hh, 0.28, white);
    crest(b, rect(h.x0 - 0.05, h.x1 + 0.05, h.z0 - 0.05, h.z1 + 0.05), hh + 0.28, 0.7, 1.7, stucco);
    slab(b, rect(h.x0 + 0.3, h.x1 - 0.3, h.z0 + 0.3, h.z1 - 0.3), hh + 0.27, 0.05, P.concreteDark);
    b.mashrabiya(2.6, 2.4, 0.8, wood, { at: [hx - 2.6, 1.6, h.z1], pattern: 'diagonal', cell: 0.5, bracketH: 0.4 });
    b.archway(1.9, 3.1, white, { at: [hx + 2.4, 0.7, h.z1 + 0.12], t: 0.2, open: 1.15, openH: 2.5, shape: 'pointed', back: P.shutterGreenNile });
    flight(b, [hx + 2.4, 0, h.z1 + 1.7], '-z', 1.7, 0.7, 1.5, P.marble, 4);
    for (const [x, z, f] of [[h.x1, -13, '+x'], [h.x1, -18, '+x'], [h.x0, -13, '-x'], [h.x0, -18, '-x'], [hx - 2.6, h.z0, '-z'], [hx + 2.6, h.z0, '-z']] as [number, number, Side][]) {
      b.panel(1.5, 2.5, white, { at: [x, 1.55, z], facing: f, depth: 0.05, jitter: false });
      b.lattice(1.25, 2.2, wood, { at: [x, 1.7, z], facing: f, pattern: 'diamond', cells: [2, 4], backing: P.windowDark });
    }

    // ---- kitchen and dining hall on the other side, with a covered way between
    const k = rect(14.6, 21.6, -21, -10.6);
    slab(b, k, 0, 4.4, stucco);
    solid(b, k);
    slab(b, rect(k.x0 - 0.2, k.x1 + 0.2, k.z0 - 0.2, k.z1 + 0.2), 4.4, 0.26, white);
    slab(b, rect(k.x0 + 0.1, k.x1 - 0.1, k.z0 + 0.1, k.z1 - 0.1), 4.66, 0.4, stucco);
    b.chimney(1.1, 2.6, 0.9, stucco, { at: [20, 5, -19] });
    b.archway(2.2, 3.4, white, { at: [18.1, 0, k.z1 + 0.12], t: 0.2, open: 1.4, openH: 2.8, shape: 'pointed', back: P.shutterGreenNile });
    for (const [x, z, f] of [[k.x1, -13, '+x'], [k.x1, -16, '+x'], [k.x1, -19, '+x'], [k.x0, -17.5, '-x'], [16.4, k.z0, '-z'], [19.8, k.z0, '-z'], [15.9, k.z1, '+z'], [20.4, k.z1, '+z']] as [number, number, Side][]) {
      flat(b, pointed(1.4, 2.35, -0.12), [x, 1.2, z], f, white, 0.04);
      flat(b, pointed(1.1, 2.1), [x, 1.2, z], f, P.windowDark, 0.08);
    }

    // ---- the walls: solid on the road, with the public fountain; railings to the sides and the river
    const wall = (r: [number, number, number, number], hgt: number) => { slab(b, rect(...r), 0, hgt, stucco); solid(b, rect(...r)); slab(b, rect(r[0] - 0.06, r[1] + 0.06, r[2] - 0.06, r[3] + 0.06), hgt, 0.14, white); };
    wall([X0, 6.6, Z0 - 0.2, Z0 + 0.2], 2.7);
    wall([10.4, X1, Z0 - 0.2, Z0 + 0.2], 2.7);
    b.sym((s) => {
      b.box(0.9, 3.7, 0.9, stucco, { at: [8.5 + s * 2.1, 0, Z0] });
      b.cone(0.62, 0.6, white, { at: [8.5 + s * 2.1, 3.7, Z0], segs: 4, rotY: Math.PI / 4 });
      b.box(1.55, 2.4, 0.08, P.iron, { at: [8.5 + s * 0.82, 0.1, Z0] });
      slab(b, s > 0 ? rect(X1 - 0.3, X1, Z0 + 0.2, Z1) : rect(X0, X0 + 0.3, Z0 + 0.2, Z1), 0, 0.8, stucco);
      b.collider(0.3, Z1 - Z0, { at: [s > 0 ? X1 - 0.15 : X0 + 0.15, 0, (Z0 + Z1) / 2] });
      const rx = s > 0 ? X1 - 0.15 : X0 + 0.15;
      for (const y of [1.0, 2.1]) b.box(0.06, 0.06, Z1 - Z0 - 0.4, P.iron, { at: [rx, y, (Z0 + Z1) / 2 + 0.1] });
      for (let i = 0; i < 14; i++) b.box(0.05, 1.5, 0.05, P.iron, { at: [rx, 0.8, Z0 + 1.4 + i * 3.5], ...same });
      slab(b, s > 0 ? rect(cx + 3, X1, Z1 - 0.3, Z1) : rect(X0, cx - 3, Z1 - 0.3, Z1), 0, 0.8, stucco);
      b.collider(s > 0 ? X1 - cx - 3 : cx - 3 - X0, 0.3, { at: [s > 0 ? (X1 + cx + 3) / 2 : (X0 + cx - 3) / 2, 0, Z1 - 0.15] });
      const a = s > 0 ? cx + 3 : X0, e = s > 0 ? X1 : cx - 3;
      for (const y of [1.0, 2.1]) b.box(e - a, 0.06, 0.06, P.iron, { at: [(a + e) / 2, y, Z1 - 0.15] });
      for (let i = 0; i < 6; i++) b.box(0.05, 1.5, 0.05, P.iron, { at: [a + ((i + 0.5) * (e - a)) / 6, 0.8, Z1 - 0.15], ...same });
    });
    // the river gate: a pointed arch between piers, with a stepped crest
    b.archway(6, 4.7, stucco, { at: [cx, 0, Z1 - 0.3], t: 0.8, open: 3, openH: 3.9, shape: 'pointed', surround: white, surround2: line });
    b.box(6.3, 0.2, 1.0, white, { at: [cx, 4.7, Z1 - 0.3] });
    crest(b, rect(cx - 3, cx + 3, Z1 - 0.65, Z1 + 0.05), 4.9, 0.6, 1.0, stucco, ['+x', '-x']);
    b.sym((s) => b.collider(1.5, 0.8, { at: [cx + s * 2.25, 0, Z1 - 0.3] }));
    // the public fountain, on the road
    b.box(4.2, 3.9, 1.2, stucco, { at: [-6, 0, Z0 + 0.2] });
    b.archway(2.9, 3.1, white, { at: [-6, 0.4, Z0 - 0.53], facing: '-z', t: 0.2, open: 1.9, openH: 2.6, shape: 'pointed', back: P.faienceBlue, surround: stucco, surround2: line });
    b.box(2.6, 0.75, 0.6, P.marble, { at: [-6, 0, Z0 - 0.75] });
    b.sym((s) => b.box(0.1, 0.1, 0.3, P.bronze, { at: [-6 + s * 0.5, 1.15, Z0 - 0.7] }));
    b.chhajja(4.4, 0.8, wood, { at: [-6, 3.8, Z0 - 0.4], facing: '-z', spacing: 1.4 });
    donkey(b, [-10.4, 0, Z0 + 3.2], 1.4);

    // ---- drives and paths
    const gravel = mix(P.gravel, P.desertSand, 0.5);
    slab(b, rect(7, 10, Z0 + 0.2, zS - 3.8), 0, 0.05, gravel);
    slab(b, rect(-10.8, 14, -16.4, -13.6), 0.01, 0.05, gravel);
    slab(b, rect(-10.8, -8.6, -13.6, 7), 0.01, 0.05, gravel);
    slab(b, rect(-20, 20, 7.2, 9.4), 0.01, 0.05, gravel);
    slab(b, rect(cx - 1.6, cx + 1.6, 9.4, Z1 - 0.7), 0.01, 0.05, gravel);
    b.cyl(3.7, 0.06, gravel, { at: [cx, 0.01, 15.6], segs: 20 });

    // the fountain, a wide basin with a bowl on a stem
    b.lathe([[2.3, 0], [2.4, 0.55], [2.1, 0.6], [2.05, 0.3], [0, 0.3]], P.marble, { at: [cx, 0.05, 15.6], segs: 16 });
    b.lathe([[0.35, 0.3], [0.2, 0.9], [0.25, 1.4], [0.95, 1.65], [0.9, 1.72], [0, 1.6]], P.marble, { at: [cx, 0.05, 15.6], segs: 10 });
    b.collider(4.6, 4.6, { at: [cx, 0, 15.6] });
    b.sym((s) => lamp(b, 'gas', [cx + s * 3.4, 0, 22.6], 0));
    b.light([cx, y0 + 0.1, 3.4], 5, 0xffd9a0);

    // ---- what the revisions touch: the garden, the water and the arches
    const cut = b.since(1953) && !b.since(2019), restored = b.since(2019);
    const beds = [rect(-19.6, -1.6, 10.2, 22.6), rect(5.6, 20, 10.2, 22.6)];
    for (const [i, r] of beds.entries()) {
      slab(b, r, 0, 0.06, cut ? mix(P.earth, P.desertSand, 0.55) : tint(P.grass, restored ? 0.02 : -0.02), same);
      if (cut) continue;
      for (const q of [rect(r.x0, r.x1, r.z0, r.z0 + 0.45), rect(r.x0, r.x1, r.z1 - 0.45, r.z1), rect(i ? r.x1 - 0.45 : r.x0, i ? r.x1 : r.x0 + 0.45, r.z0, r.z1)]) slab(b, q, 0.05, 0.6, P.hedge, same);
    }
    const spots: [number, number, number][] = [[-17, 12.6, 3], [-11, 12.6, 5], [-5, 12.4, 8], [-14, 20, 4], [-7, 20, 6], [9.4, 12.6, 7], [16.6, 12.6, 2], [11.8, 20, 9], [17.6, 20, 1]];
    b.cyl(1.98, 0.02, cut ? P.earth : P.nileWater, { at: [cx, cut ? 0.38 : 0.52, 15.6], segs: 16, ...same });
    for (const [i, [x, z, seed]] of spots.entries()) {
      if (cut && i !== 0 && i !== 6) {
        if (i % 2 === 0) b.cyl(0.24, 0.35, P.palmLog, { at: [x, 0.05, z], segs: 7, ...same });
        continue;
      }
      const old = i === 0 || i === 6;
      datePalm(b, restored && !old ? 4.6 + (i % 3) * 0.6 : 8.6 + (i % 3) * 0.9, [x, 0.05, z], { seed, fronds: 8 });
    }
    if (cut) {
      // a government office: arches walled up, a flat board without lettering, a shed on the lawn, cars
      for (const x of [-2.72, 0, 2.72]) {
        b.box(2.0, 3.6, 0.2, tint(stucco, -0.06), { at: [cx + x, y0, mz - 0.42], ...same });
        b.panel(1.1, 1.3, P.windowDark, { at: [cx + x, y0 + 1.1, mz - 0.32], ...same });
      }
      b.box(4.0, 0.7, 0.1, P.shutterGreenNile, { at: [cx, 4.05, Z1 + 0.2], ...same });
      b.box(7, 2.9, 4.2, P.whitewashAged, { at: [14.5, 0, 16.6], ...same });
      b.box(7.5, 0.18, 4.7, P.concreteRaw, { at: [14.5, 2.9, 16.6], ...same });
      for (const x of [12.4, 16.6]) b.panel(1.2, 1.1, P.windowDark, { at: [x, 1.1, 18.7], ...same });
      b.panel(0.95, 2.05, P.doorBlue, { at: [14.5, 0, 18.7], ...same });
      car(b, 'sixties', P.doorBlue, [-5.4, 0.06, 16.4], 0.3);
    }
    if (restored) {
      b.box(1.8, 1.1, 0.1, P.white, { at: [-0.6, 0.9, 21.4], ...same }); // the board for visitors, left blank
      b.sym((s) => b.box(0.08, 0.95, 0.08, P.steel, { at: [-0.6 + s * 0.8, 0, 21.4], ...same }));
      b.sym((s) => b.box(0.3, 0.2, 0.3, P.windowLit, { at: [cx + s * 6.4, 0.05, 6.4], ...same }));
      b.sym((s) => b.light([cx + s * 6.4, 0.08, 5.2], 5, 0xffe2b0));
    }
  },
};
