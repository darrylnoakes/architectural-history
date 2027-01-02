import { P, camel, donkey, linspace, mix, tint, type BuildingDef } from '@ah/kit';
import { drying, flat, flight, oilLamp, pointed, pots, rect, slab, solid, waterStand, type Rect, type Side } from './shared';

export const merchantHouse: BuildingDef = {
  id: 'merchant-house',
  name: 'Spice merchant’s house',
  style: 'Mamluk',
  date: 'c. 1340',
  summary:
    'Pepper, ginger and cloth from India and Yemen cross the desert from the Red Sea by camel and go down the Nile by boat. The great dealers, the Karimi merchants, have houses and agents all along the way. ' +
    'This one is a warehouse and a home at once: goods are kept behind stone walls on the ground floor, and the family lives above them, out of sight. ' +
    'The luxury is one tall room, the reception hall (qa’a), with a sunk floor and a small fountain under a wooden lantern. An open loggia faces north across the court, and a wind catcher on the roof takes the same breeze down into the hall. ' +
    'No house of this date is known to stand in Upper Egypt.',
  materials: ['limestone in red and cream courses', 'plastered brick above', 'marble paving', 'turned wood screens', 'palm logs and planks', 'reused columns'],
  modelledOn:
    'Reception halls in Cairo, above all that of Muhibb al-Din, about 1350, a tall narrow room with two raised ends and a sunk centre. Its size is reduced here and its stone partly changed to brick and plaster, as seems likely in the south. The town houses of the Karimi at Qus are known only from written sources.',
  influences: ['venice-trade'],
  lookFor: [
    { label: 'Lantern over the hall', note: 'An eight-sided timber lantern stands over the middle of the reception hall. Hot air rises and leaves through its windows, which draws cool air in.', at: [7.5, 13.9, 0.9] },
    { label: 'Wind catcher (malqaf)', note: 'A shaft with a sloping lid, open to the north. The wind falls down it into the northern end of the hall.', at: [7.5, 10.9, 7.6] },
    { label: 'Reception hall (qa’a)', note: 'Two raised ends for sitting face each other across a lower paved floor with a fountain. In the open view the side wall is taken away to show it.', at: [11.6, 2.4, -1.0] },
    { label: 'North loggia (maq’ad)', note: 'The owner’s summer sitting room is on the upper floor, open to the north through three arches, above the dust and the smell of the court.', at: [-1.9, 6.6, -1.8] },
    { label: 'Trefoil portal', note: 'The one show of wealth on the street: a tall recess with a three-lobed head and stone benches. The passage inside turns a corner, so that nobody can see in.', at: [-8.0, 5.4, 16.75] },
    { label: 'Striped stone (ablaq)', note: 'Courses of red and cream stone alternate. Here only the lower walls are stone; the rest is brick and plaster, the usual materials of the south.', at: [2.2, 2.2, 16.2] },
    { label: 'Lattice box (mashrabiya)', note: 'A bay of turned wood lets the household see out and the air come in without being seen. The name is often linked with the water jars cooled there.', at: [-1.6, 6.4, 17.2] },
  ],
  build(b) {
    const plaster = b.pick([mix(P.stuccoIvory, P.mudPlasterNile, 0.35), mix(P.limewashNile, P.mudPlasterNile, 0.45), mix(P.stuccoIvory, P.mudPlasterNile, 0.55)]);
    const red = P.ablaqRed, cream = P.ablaqCream, wood = P.mashrabiyaWood, stone = mix(P.cairoLimestone, P.cliffLimestone, 0.4);
    const roof = mix(P.mudPlasterNile, P.mudBrickEgypt, 0.35);
    const X = 12.5, zF = 16, zB = -17, base = 4.2;
    const mid = (r: Rect, y = 0): [number, number, number] => [(r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2];
    const mass = (r: Rect, y: number, h: number, c: number, rail = 0.8) => {
      slab(b, r, y, h, c);
      if (rail <= 0) return;
      slab(b, rect(r.x0 + 0.3, r.x1 - 0.3, r.z0 + 0.3, r.z1 - 0.3), y + h, 0.05, roof);
      for (const q of [rect(r.x0, r.x1, r.z0, r.z0 + 0.3), rect(r.x0, r.x1, r.z1 - 0.3, r.z1), rect(r.x0, r.x0 + 0.3, r.z0 + 0.3, r.z1 - 0.3), rect(r.x1 - 0.3, r.x1, r.z0 + 0.3, r.z1 - 0.3)]) slab(b, q, y + h, rail, c);
    };
    const storeDoor = (at: [number, number, number], facing: Side, w = 1.5, h = 2.5) => {
      flat(b, pointed(w + 0.5, h + 0.35), at, facing, cream, 0.05);
      flat(b, pointed(w, h), at, facing, P.oakDark, 0.1);
    };

    slab(b, rect(-X + 0.2, X - 0.2, zB + 0.2, zF - 0.4), 0, 0.08, mix(stone, P.desertSand, 0.4));

    // ---- the street range: striped stone below, plaster on corbels above
    const front = rect(-X, X, 10, zF);
    b.ablaq(X * 2, base, cream, red, { at: mid(front), d: 6 });
    solid(b, front);
    mass(rect(-X, X, 10, zF + 0.5), base, 3.9, plaster);
    for (let i = 0; i < 17; i++) {
      const x = -X + 0.4 + (i * (X * 2 - 0.8)) / 16;
      if (Math.abs(x + 8) > 2.2) b.box(0.3, 0.45, 0.55, stone, { at: [x, base - 0.45, zF + 0.2], jitter: false });
    }
    b.pishtaq(4.0, 6.6, 1.0, stone, { at: [-8, 0, zF + 0.32], recessForm: 'trefoil', open: 2.1, openH: 5.3, recess: 0.75, stripes: red, benches: P.marble, door: { w: 1.15, h: 2.3, color: P.bronze }, window: false });
    b.kangura(4.0, 0.6, stone, { at: [-8, 6.6, zF + 0.32], d: 1.0, only: ['+z'], form: 'stepped', spacing: 0.62 });
    for (const x of [-2.8, 2.2, 7.2, 10.8]) {
      b.panel(0.7, 0.8, P.windowDark, { at: [x, 2.6, zF], depth: 0.04, jitter: false });
      b.lattice(0.7, 0.8, P.iron, { at: [x, 2.6, zF + 0.02], backing: null, cells: [2, 3] });
    }
    b.mashrabiya(2.6, 2.5, 0.95, wood, { at: [-1.6, 5.0, zF + 0.5], pattern: 'diagonal', cell: 0.36, jar: true });
    b.mashrabiya(2.0, 2.2, 0.7, wood, { at: [7.0, 5.1, zF + 0.5], pattern: 'diagonal', cell: 0.4 });
    for (const x of [-11, 2.7, 10.7]) {
      b.panel(1.0, 1.3, P.windowDark, { at: [x, 5.7, zF + 0.5], depth: 0.04, jitter: false });
      b.lattice(1.0, 1.3, wood, { at: [x, 5.7, zF + 0.52], backing: null, pattern: 'diamond', cells: [3, 4] });
    }
    // the passage comes out into the court well to one side of the street door
    storeDoor([-4.6, 0.08, 10], '-z', 1.6, 2.7);
    storeDoor([-0.6, 0.08, 10], '-z');
    for (const x of [-5.4, -2.2, 1]) b.panel(0.9, 1.3, P.windowDark, { at: [x, 5.5, 10], facing: '-z', depth: 0.06, jitter: false });

    // ---- the west side of the court: stores below, rooms above
    const west = rect(-X, -7, -2, 10);
    slab(b, west, 0, 3.8, stone);
    solid(b, west);
    mass(west, 3.8, 3.7, plaster);
    for (const z of [5.4, 8.4]) storeDoor([-7, 0.08, z], '+x');
    for (const z of [1, 4.4, 7.8]) b.panel(0.9, 1.3, P.windowDark, { at: [-7, 5.1, z], facing: '+x', depth: 0.06, jitter: false });
    flight(b, [-6.35, 0.08, 4.0], '-z', 1.2, 4.0, 6.0, stone, 16);

    // ---- the loggia on the south side of the court, over more stores: open to the north
    const lz = -2, ly = 4.0;
    slab(b, rect(-X, 2.5, -9, lz), 0, ly, stone);
    solid(b, rect(-X, 2.5, -9, lz));
    for (const x of [-3.9, -1.2, 1.4]) storeDoor([x, 0.08, lz], '+z', 1.4, 2.5);
    b.arcade(9.4, 4.0, 3, plaster, { at: [-2.2, ly, lz - 0.25], piers: 'round', pierColor: P.marble, t: 0.45, shape: 'pointed', surround: tint(red, 0.02) });
    b.lattice(5.8, 0.75, wood, { at: [-0.65, ly, lz - 0.1], backing: null, pattern: 'diamond', cells: [10, 1] });
    slab(b, rect(-6.9, 2.5, -8.9, -8.6), ly, 4.0, plaster);
    slab(b, rect(-6.9, 2.5, -8.6, lz - 0.1), ly, 0.08, P.marble);
    b.box(8.2, 0.4, 0.9, tint(red, -0.03), { at: [-2.2, ly + 0.08, -8.1] }); // the cushioned bench
    b.box(8.2, 0.6, 0.25, P.reliefGreen, { at: [-2.2, ly + 0.48, -8.45] });
    b.panel(8.4, 0.25, P.egyptianBlue, { at: [-2.2, ly + 2.6, -8.6], jitter: false });
    slab(b, rect(-6.9, 2.5, -9, lz + 0.05), ly + 3.95, 0.35, wood);
    mass(rect(-6.9, 2.5, -9, lz + 0.05), ly + 4.3, 0.1, plaster, 0.6);
    b.chhajja(9.4, 0.9, wood, { at: [-2.2, ly + 4.1, lz + 0.05], spacing: 2.2, bracketForm: 'strut' });
    mass(rect(-X, -6.9, -9, lz), ly, 5.6, plaster);
    b.panel(0.9, 1.3, P.windowDark, { at: [-9.7, 8.0, lz], depth: 0.06, jitter: false });

    // ---- the family's rooms at the back, three floors, with lattice over the lane behind
    const back = rect(-X, 2.5, zB, -9);
    slab(b, back, 0, 3.8, stone);
    solid(b, back);
    mass(back, 3.8, 6.8, plaster);
    b.mashrabiya(2.2, 2.3, 0.7, wood, { at: [-8.4, 5.0, zB], facing: '-z', pattern: 'diagonal', cell: 0.42 });
    b.lattice(1.5, 1.6, wood, { at: [-1.2, 5.3, zB], facing: '-z', pattern: 'diamond', cells: [4, 4], backing: P.windowDark });
    for (const x of [-9.6, -5, -0.4]) b.panel(0.8, 1.1, P.windowDark, { at: [x, 8.6, zB], facing: '-z', depth: 0.06, jitter: false });
    for (const z of [-15, -11.5, 1, 5]) for (const y of [5.4, 8.6]) if (z < -9 || y < 6) b.panel(0.6, 0.9, P.windowDark, { at: [-X, y, z], facing: '-x', depth: 0.06, jitter: false });
    for (const x of [-10, -5.6, -1.2]) b.panel(0.7, 0.5, P.windowDark, { at: [x, 2.6, zB], facing: '-z', depth: 0.05, glow: false, jitter: false });

    // ---- kitchen yard in the corner
    const kit = rect(2.5, X, zB, -12);
    slab(b, kit, 0, 3.4, stone);
    solid(b, kit);
    mass(kit, 3.4, 0.2, plaster, 0.6);
    b.panel(1.0, 2.0, P.oakDark, { at: [9.6, 0, zB], facing: '-z', jitter: false });
    b.chimney(0.8, 1.6, 0.8, plaster, { at: [4.2, 3.6, -15.4] });
    drying(b, [8.6, 3.66, -14.6], 3.4, 2.2, mix(P.reliefRed, P.mudBrickEgypt, 0.35));
    pots(b, [11, 3.66, -13.4], 2);

    // ---- the reception hall: two raised ends, a higher middle, and the lantern
    const q = { x0: 2.5, x1: X, z0: -12, z1: 10 }, t = 0.7, low = 8.9, high = 11.4, za = -4.6, zb = 3.0, cx = (q.x0 + q.x1) / 2;
    slab(b, rect(q.x0, q.x0 + t, q.z0, q.z1), 0, base, stone);
    slab(b, rect(q.x0, q.x0 + t, q.z0, q.z1), base, low - base, plaster);
    solid(b, rect(q.x0, q.x1, q.z0, q.z1));
    slab(b, rect(q.x0 + t, q.x1, q.z0, q.z0 + t), 0, low, plaster);
    slab(b, rect(q.x0 + t, q.x1, q.z1 - t, q.z1), 0, low, plaster);
    // roofs of the two ends, and the tall box between them
    const ends = [rect(q.x0, q.x1, q.z0, za), rect(q.x0, q.x1, zb, q.z1)];
    for (const r of ends) mass(r, low - 0.35, 0.4, plaster, 0.5);
    slab(b, rect(q.x0, q.x1, za, za + t), low - 0.35, high - low + 0.35, plaster);
    slab(b, rect(q.x0, q.x1, zb - t, zb), low - 0.35, high - low + 0.35, plaster);
    b.sym((s) => slab(b, s > 0 ? rect(q.x1 - t, q.x1, za + t, zb - t) : rect(q.x0, q.x0 + t, za + t, zb - t), low - 0.35, high - low + 0.35, plaster));
    mass(rect(q.x0, q.x1, za, zb), high, 0.25, plaster, 0.45);
    for (const x of linspace(3, 5, 10)) {
      flat(b, pointed(0.85, 1.3), [x, 9.8, zb], '+z', P.windowDark, 0.05);
      flat(b, pointed(0.85, 1.3), [x, 9.8, za], '-z', P.windowDark, 0.05);
    }
    for (const z of [-2.4, 0.8]) for (const [x, f] of [[q.x1, '+x'], [q.x0, '-x']] as const) flat(b, pointed(0.85, 1.3), [x, 9.8, z], f, P.windowDark, 0.05);
    const lh = high + 0.25, cz = (za + zb) / 2, o = { segs: 8, rotY: Math.PI / 8 };
    b.cyl(2.45, 0.35, wood, { at: [cx, lh, cz], ...o });
    b.cyl(2.15, 1.9, tint(wood, 0.08), { at: [cx, lh + 0.3, cz], ...o });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, rr = 2.15 * Math.cos(Math.PI / 8);
      b.panel(1.1, 1.2, P.windowDark, { at: [cx + Math.sin(a) * rr, lh + 0.7, cz + Math.cos(a) * rr], facing: a, depth: 0.05, jitter: false });
      b.panel(0.08, 1.2, wood, { at: [cx + Math.sin(a) * rr, lh + 0.7, cz + Math.cos(a) * rr], facing: a, depth: 0.08, jitter: false });
    }
    b.cyl(2.6, 0.18, wood, { at: [cx, lh + 2.15, cz], ...o });
    b.cyl(2.3, 0.55, mix(plaster, P.lead, 0.25), { at: [cx, lh + 2.3, cz], rTop: 0.25, ...o });
    b.malqaf(2.4, 2.5, plaster, { at: [cx, low + 0.1, 7.4], facing: '+z', d: 2.4, bars: wood });
    // east wall: whole in the town, taken down to a man's knee in the open view
    const east = (y0: number, y1: number, c: number) => slab(b, rect(q.x1 - t, q.x1, q.z0 + t, q.z1 - t), y0, y1 - y0, c);
    if (!b.cutaway) {
      east(0, base, stone);
      east(base, low - 0.3, plaster);
      for (const z of [-8.6, -0.8, 6.6]) b.panel(0.8, 1.0, P.windowDark, { at: [q.x1, 6.4, z], facing: '+x', depth: 0.05, jitter: false });
    } else {
      east(0, 0.5, stone);
      const ix = q.x0 + t, xr = q.x1 - t, w = xr - ix, mx = (ix + xr) / 2;
      for (const r of [rect(ix, xr, q.z0 + t, za + t), rect(ix, xr, zb - t, q.z1 - t)]) slab(b, r, 0.08, 0.5, P.marble);
      slab(b, rect(ix, xr, za + t, zb - t), 0.08, 0.08, cream);
      for (const [r, c] of [[2.4, red], [1.9, P.marble]] as const) b.box(r * 2, 0.03, r * 2, c, { at: [mx, r > 2 ? 0.15 : 0.17, cz], jitter: false });
      b.lathe([[1.0, 0], [1.05, 0.45], [0.8, 0.45], [0.78, 0.3], [0, 0.3]], P.marble, { at: [mx, 0.18, cz], ...o });
      b.cyl(0.78, 0.02, P.faienceBlue, { at: [mx, 0.5, cz], segs: 8, jitter: false });
      b.cyl(0.06, 0.5, P.bronze, { at: [mx, 0.45, cz], segs: 5 });
      // the great arches between the middle and the two ends
      for (const [z, f] of [[za + t / 2, '+z'], [zb - t / 2, '-z']] as const) b.archway(w, low - 0.93, plaster, { at: [mx, 0.58, z], facing: f, t: 0.6, open: w - 1.5, openH: low - 2.1, shape: 'pointed', surround: cream, surround2: red });
      // the long wall: marble panels, a painted band, lattice windows for the women above
      for (let i = 0; i < 12; i++) {
        const z = q.z0 + t + 0.95 + i * 1.7;
        b.panel(1.45, 1.9, [P.marble, tint(red, 0.05), P.marble, tint(P.egyptianBlue, 0.12)][i % 4], { at: [ix, 0.65, z], facing: '+x', jitter: false });
      }
      b.panel(q.z1 - q.z0 - 2 * t, 0.35, P.egyptianBlue, { at: [ix, 2.65, -1], facing: '+x', jitter: false });
      b.panel(q.z1 - q.z0 - 2 * t, 0.12, P.gold, { at: [ix, 3.02, -1], facing: '+x', jitter: false });
      for (const z of [-2.2, 0.6]) b.lattice(1.5, 1.7, wood, { at: [ix, 5.3, z], facing: '+x', pattern: 'diamond', cells: [4, 5], backing: P.windowDark });
      for (const [z, f, za2] of [[q.z0 + t, '+z', -10.9], [q.z1 - t, '-z', 8.9]] as const) {
        b.panel(w, 1.9, P.marble, { at: [mx, 0.6, z], facing: f, jitter: false });
        b.panel(w, 0.35, P.egyptianBlue, { at: [mx, 2.65, z], facing: f, jitter: false });
        b.box(w - 0.4, 0.35, 0.9, tint(P.reliefRed, -0.02), { at: [mx, 0.58, za2 + (za2 > 0 ? 0 : 0.1)] });
      }
      b.loose(() => {
        for (const z of [-7.6, 6.0]) b.box(3.4, 0.04, 2.4, tint(P.reliefRed, -0.06), { at: [mx, 0.58, z], jitter: false });
      });
      // glass lamps hung in the middle
      b.loose(() => {
        for (const [x, y] of [[-1.5, 4.6], [1.5, 4.6], [0, 5.2]]) {
          b.cyl(0.02, high - 0.4 - y, P.iron, { at: [mx + x, y + 0.4, cz], segs: 3 });
          b.cyl(0.13, 0.4, P.windowLit, { at: [mx + x, y, cz], rTop: 0.24, segs: 6, jitter: false });
        }
      });
    }

    // ---- the court at work: a camel, sacks of pepper, a jar stand; and life on the roofs
    camel(b, [-1.2, 0.08, 4.6], 0.5, { kneeling: true, load: P.linenSail });
    donkey(b, [-4.4, 0.08, 7.6], 2.4, { panniers: true });
    b.loose(() => {
      for (const [x, y, z] of [[1.4, 0.08, 7.6], [1.4, 0.08, 6.7], [0.6, 0.08, 7.7], [1.3, 0.62, 7.2]]) b.blob(0.46, tint(P.linenSail, b.range(-0.1, 0)), { at: [x, y + 0.28, z], stretch: [1, 0.65, 0.85], detail: 0 });
    });
    waterStand(b, [1.6, 0.08, -1.0], 0);
    b.loose(() => {
      for (const x of [-10.6, -7.6]) for (const z of [-15, -12]) b.box(0.1, 2, 0.1, P.palmLog, { at: [x, 10.6, z] });
      b.box(3.6, 0.1, 3.6, P.reedMat, { at: [-9.1, 12.6, -13.5] });
    });
    b.box(1.9, 2.1, 2.2, plaster, { at: [0.9, 10.6, -14.8] });
    b.panel(0.8, 1.75, P.oakDark, { at: [0.9, 10.65, -13.7], jitter: false });
    pots(b, [-4.4, 10.66, -12], 3);
    drying(b, [2.6, 8.16, 13], 3, 2, P.reliefYellow);

    oilLamp(b, [-6.4, 2.6, zF + 1.0], 3.2);
    oilLamp(b, [-3.6, 3.0, 9.7], 3.4, 0.08);
    b.light([-2, ly + 0.1, -5], 3.4, 0xffa850);
    b.light([mid(rect(q.x0, q.x1, za, zb))[0], 0.2, cz], 3.6, 0xffa850);
  },
};
