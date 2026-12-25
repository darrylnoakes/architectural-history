import { P, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, ground, signBars, smoke, worker } from './shared';

/*
 * A rayon works, about 1927 (stands alone, 92 × 62). Two four-storey concrete halls run along the
 * plot, one behind the other; on the right the chemical side: boiler house, two chimneys, acid towers
 * and tanks, joined to the halls by pipes on trestles. In front a lawn with a pond, the gate, the
 * canteen (right) and the playing field (left). The walls are plain boxes with one pane to a bay.
 */

const FL = 3.7;
const HW = 54;
const HD = 14;
const HX = -14;
const HALLS = [2.5, -18.5]; // z of the two halls
const H = FL * 4;
const PARA = 0.9;

function spinningHall(b: Builder, zc: number, inner: 1 | -1, wall: number, frame: number): void {
  b.box(HW, H + PARA, HD, wall, { at: [HX, 0, zc] });
  b.box(HW + 0.3, 0.6, HD + 0.3, tint(frame, -0.1), { at: [HX, 0, zc] });
  b.box(HW - 0.6, 0.05, HD - 0.6, tint(P.asphalt, 0.2), { at: [HX, H + PARA + 0.16, zc], jitter: false });
  b.box(HW + 0.5, 0.3, HD + 0.5, frame, { at: [HX, H + PARA - 0.15, zc] });
  const n = 13;
  const x0 = HX - HW / 2 + 5;
  const x1 = HX + HW / 2 - 1.4;
  const bay = (x1 - x0) / n;
  for (const q of [1, -1]) {
    const z = zc + (q * HD) / 2;
    for (let i = 0; i <= n; i++) b.box(0.45, H + 0.3, 0.3, frame, { at: [x0 + i * bay, 0, z + q * 0.1] });
    for (let f = 0; f < 4; f++) {
      const y = f * FL + 1.0;
      b.box(x1 - x0, 0.4, 0.24, frame, { at: [(x0 + x1) / 2, f * FL + FL - 0.4, z + q * 0.06], jitter: false });
      // the two faces that look at each other across the yard have one long pane to a floor
      if (q === inner) {
        b.panel(x1 - x0 - 0.3, 2.15, P.windowDark, { at: [(x0 + x1) / 2, y, z], facing: q > 0 ? '+z' : '-z', depth: 0.04 });
        continue;
      }
      for (let i = 0; i < n; i++) b.panel(bay - 0.6, 2.15, P.windowDark, { at: [x0 + (i + 0.5) * bay, y, z], facing: q > 0 ? '+z' : '-z', depth: 0.04 });
      // the thin steel bars of the sashes, run through from end to end between the piers
      for (const k of [0.7, 1.4]) b.box(x1 - x0, 0.06, 0.12, tint(P.steel, -0.05), { at: [(x0 + x1) / 2, y + k, z], jitter: false });
    }
    // the stair tower at the left end, with its tall window
    b.panel(1.5, H - 3.4, P.windowDark, { at: [HX - HW / 2 + 2.5, 2.8, z], facing: q > 0 ? '+z' : '-z' });
    b.panel(1.9, 2.3, P.doorGreen, { at: [HX - HW / 2 + 2.5, 0.1, z], facing: q > 0 ? '+z' : '-z' });
  }
  for (const s of [1, -1]) for (let f = 0; f < 4; f++) for (const z of [-3.6, 0, 3.6]) b.panel(2.3, 2.1, P.windowDark, { at: [HX + (s * HW) / 2, f * FL + 1.0, zc + z], facing: s > 0 ? '+x' : '-x', depth: 0.05 });
  // on the roof: the stair head and rows of ventilators that draw the fumes off the spinning
  b.box(5, 3, HD - 5, wall, { at: [HX - HW / 2 + 2.6, H + PARA, zc] });
  b.box(5.4, 0.25, HD - 4.6, frame, { at: [HX - HW / 2 + 2.6, H + PARA + 3, zc] });
  for (const x of linspace(7, x0 + 2.5, x1 - 2.5)) for (const z of [-3, 3]) {
    b.cyl(0.65, 1.6, P.zinc, { at: [x, H + PARA, zc + z], segs: 6 });
    b.cone(0.95, 0.55, tint(P.zinc, -0.08), { at: [x, H + PARA + 1.6, zc + z], segs: 6 });
  }
}

export const rayonWorks: BuildingDef = {
  id: 'rayon-works',
  name: 'Rayon works',
  style: 'Interwar reinforced concrete',
  date: 'c. 1927',
  summary:
    'Artificial silk, made from wood pulp by chemistry, and in quantities that needed the clean water of the lake. Pulp was dissolved with caustic soda and carbon disulphide and squirted through fine holes into acid, where it set as thread. ' +
    'The halls are frames of reinforced concrete with walls of glass, four storeys high; round them stand tanks, pipes and tall chimneys, and you could smell the sulphur across the fields. Carbon disulphide fumes poisoned the nerves and minds of spinning-room workers, as doctors in several countries were learning. ' +
    'By 1937 Japan made more rayon than any other country. On 24 July 1945 a single large bomb, dropped in training for the atomic attacks, hit the rayon works at Otsu and killed sixteen people. After the war such plants went over to nylon and polyester.',
  materials: ['reinforced concrete', 'steel windows', 'lead-lined acid towers', 'steel tanks and pipes', 'brick'],
  modelledOn:
    'In its situation and its history, after the Shiga plant of Toyo Rayon (now Toray) at Ishiyama, Otsu: the company was founded in January 1926, and the first yarn was spun here in August 1927. The buildings are generic for rayon works of the time and not a portrait',
  revisions: [
    { year: 1963, note: 'Rayon has been given up for nylon and other synthetic fibres. The acid towers are gone, silver spheres and tanks have taken their place, and the boilers burn oil: the chimneys show little smoke.' },
  ],
  lookFor: [
    { label: 'Spinning hall', note: 'A concrete frame does the work, so the walls between the piers can be nearly all steel-framed glass.', at: [-10, 9, 9.9] },
    { label: 'Roof ventilators', note: 'Fans and cowls drew off the fumes of the spinning, though never well enough.', at: [-7, 17.5, 6.3] },
    { label: 'Acid towers', note: 'Lead-lined towers in timber frames, where sulphuric acid for the spinning bath was made. They went when rayon did, in the early 1960s.', at: [18, 9, -1.6] },
    { label: 'Chimneys', note: 'Two concrete stacks 40 m high over the power house, which made the works its own steam and electricity.', at: [41.4, 32, -14.3] },
    { label: 'Canteen and playing field', note: 'Large firms housed and fed their hands, thousands of young women among them, and gave them sports days, music and sewing classes.', at: [30, 5.6, 19] },
  ],
  build(b) {
    const wall = b.pick([P.cementRender, tint(P.cementRender, 0.04), P.concrete]);
    const frame = P.concreteWhite;
    const nylon = b.since(1963);
    ground(b, [[-45.6, 30.6], [-45.6, -30.6], [45.6, -30.6], [45.6, 30.6]], tint(P.gravel, -0.06));

    spinningHall(b, HALLS[0], -1, wall, frame);
    spinningHall(b, HALLS[1], 1, wall, frame);
    // bridges between the two halls
    for (const x of [-32, 4]) {
      b.box(3, 3, 7.2, wall, { at: [x, FL * 2 + 0.3, -8] });
      b.sym((s) => b.panel(5.6, 1.3, P.windowDark, { at: [x + s * 1.5, FL * 2 + 1.3, -8], facing: s > 0 ? '+x' : '-x' }));
    }

    // ---- the power house: a tall brick-panelled box with arched steel windows, and its two chimneys
    const px = 31, pz = -21.5, pw = 16, pd = 12, ph = 11.5;
    b.box(pw, ph, pd, P.brickRed, { at: [px, 0, pz] });
    for (const x of linspace(5, -pw / 2 + 0.3, pw / 2 - 0.3)) b.sym((q) => b.box(0.6, ph, 0.3, frame, { at: [px + x, 0, pz + q * (pd / 2 + 0.05)] }));
    b.sym((s) => b.sym((q) => b.box(0.3, ph, 0.6, frame, { at: [px + s * (pw / 2 + 0.05), 0, pz + q * (pd / 2 - 0.3)] })));
    b.box(pw + 0.6, 0.5, pd + 0.6, frame, { at: [px, ph, pz] });
    for (const x of linspace(4, -5.75, 5.75)) for (const q of ['+z', '-z'] as const) {
      const z = pz + (q === '+z' ? 1 : -1) * (pd / 2);
      b.panel(2.4, 7.5, P.windowDark, { at: [px + x, 1.8, z], facing: q });
      for (const y of [3.6, 5.4, 7.2]) b.panel(2.4, 0.08, P.steel, { at: [px + x, y, z], facing: q, depth: 0.08 });
    }
    b.box(8, 1.8, 5, wall, { at: [px, ph + 0.5, pz] });
    for (const z of [-25.4, -15.6]) {
      b.cyl(1.75, 40, tint(P.concrete, 0.03), { at: [41.4, 0, z], rTop: 1.05, segs: 12 });
      b.cyl(1.12, 0.8, P.concreteDark, { at: [41.4, 39.6, z], rTop: 1.2, segs: 12 });
      b.cyl(2.2, 1.2, P.concreteDark, { at: [41.4, 0, z], segs: 12 });
      b.box(1.6, 1.8, 1.4, P.brickRed, { at: [39.4, 2.5, z] });
    }
    b.cone(3.2, 2.2, 0x26262a, { at: [23.2, 0, -26.6], segs: 9 });

    // ---- pipes on trestles from the chemical side to the halls
    const rack = (x0: number, z0: number, x1: number, z1: number): void => {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 5));
      const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        const z = z0 + ((z1 - z0) * i) / n;
        b.sym((s) => b.box(0.18, 4.6, 0.18, P.iron, { at: [x + (along ? 0 : s * 0.8), 0, z + (along ? s * 0.8 : 0)], jitter: false }));
        b.box(along ? 0.18 : 2, 0.18, along ? 2 : 0.18, P.iron, { at: [x, 4.5, z], jitter: false });
      }
      for (const [k, c, r] of [[-0.65, P.steel, 0.2], [-0.1, P.totanRust, 0.14], [0.45, P.aluminium, 0.26]] as [number, number, number][]) {
        b.beam([x0 + (along ? 0 : k), 4.7 + r, z0 + (along ? k : 0)], [x1 + (along ? 0 : k), 4.7 + r, z1 + (along ? k : 0)], r * 1.8, r * 1.8, c);
      }
    };
    rack(13, -8, 42, -8);
    rack(28, -8, 28, -15.5);

    // ---- tanks for caustic soda, viscose and acid
    for (const [x, z, r, h] of [[31.5, 1.5, 2.7, 6], [38.2, 1.5, 2.7, 6], [31.5, -3.6, 1.6, 4.2], [36, -3.8, 1.6, 4.2], [40, -3.8, 1.6, 4.2]] as [number, number, number, number][]) {
      b.cyl(r, h, tint(P.steel, 0.08), { at: [x, 0.25, z], segs: 12 });
      b.cone(r + 0.05, 0.6, P.steel, { at: [x, h + 0.25, z], segs: 12 });
      b.box(r * 2.1, 0.25, r * 2.1, P.concrete, { at: [x, 0, z] });
    }

    // ---- the canteen and club by the lawn: one long room under a tiled roof
    b.box(20, 4.2, 9, P.stucco, { at: [30, 0, 17] });
    b.box(20.2, 0.5, 9.2, P.concreteDark, { at: [30, 0, 17] });
    b.hip(20, 9, 2.6, P.tileRed, { at: [30, 4.2, 17], overhang: 0.6 });
    for (const x of linspace(6, -8, 8)) for (const q of ['+z', '-z'] as const) b.window(2.0, 2.0, { at: [30 + x, 1.3, 17 + (q === '+z' ? 4.5 : -4.5)], facing: q, bars: [2, 2] });
    b.panel(2, 2.5, P.doorGreen, { at: [20, 0.2, 17], facing: '-x' });

    // ---- the gate and gatehouse, the wall and hedge, the office porch on the first hall
    const gx = 4;
    b.sym((s) => {
      b.box(1.3, 3.4, 1.3, frame, { at: [gx + s * 4, 0, 29.6] });
      b.box(1.5, 0.3, 1.5, wall, { at: [gx + s * 4, 3.4, 29.6] });
      b.sphere(0.32, P.windowLit, { at: [gx + s * 4, 4.0, 29.6], segs: 7 });
      b.light([gx + s * 4, 0, 30], 5, 0xffe2b0);
    });
    b.box(0.6, 2.0, 0.08, P.hinoki, { at: [gx - 4, 0.8, 30.3] });
    signBars(b, 0.5, 1.4, P.black, [gx - 4, 1.1, 30.35], '+z', 1);
    b.box(4.4, 3.0, 3.4, P.stucco, { at: [gx + 7.6, 0, 27.6] });
    b.box(5.2, 0.25, 4.2, frame, { at: [gx + 7.6, 3.0, 27.6] });
    b.panel(3, 1.3, P.windowDark, { at: [gx + 7.6, 1.1, 29.3], facing: '+z' });
    b.panel(1.8, 1.3, P.windowDark, { at: [gx + 5.4, 1.1, 27.6], facing: '-x' });
    for (const [x0, x1] of [[-45.4, gx - 4.6], [gx + 4.6, 45.4]]) b.box(x1 - x0, 1.8, 0.3, wall, { at: [(x0 + x1) / 2, 0, 29.8] });
    for (const x of [-45.4, 45.4]) b.box(0.3, 1.8, 60, wall, { at: [x, 0, -0.2] });
    b.box(90.8, 1.8, 0.3, wall, { at: [0, 0, -30.2] });
    b.box(7, 0.04, 20, P.concrete, { at: [gx, 0.03, 19.6], jitter: false });
    b.box(9, 0.35, 4, frame, { at: [gx - 1, 3.6, 11.3] });
    b.sym((s) => b.box(0.5, 3.6, 0.5, frame, { at: [gx - 1 + s * 4, 0, 12.8] }));
    b.panel(5, 3, P.windowDark, { at: [gx - 1, 0.15, 9.5], facing: '+z', depth: 0.45 });

    // ---- the lawn and pond (a stone rim and water a hand's breadth above the ground), pines
    ground(b, [[9, 12], [18.6, 12], [18.6, 25], [9, 25]], P.grass, { y: 0.02 });
    const pond = (k: number): [number, number][] => linspace(14, 0, (Math.PI * 2 * 13) / 14).map((a) => [13.8 + Math.cos(a) * 3.6 * k, 18 + Math.sin(a) * 4.8 * k * (1 + 0.12 * Math.sin(a * 3))]);
    ground(b, pond(1.1), P.ishigaki, { y: 0.03, t: 0.2 });
    b.group({ at: [0, 0.18, 0] }, () => ground(b, pond(0.95), P.water, { y: 0.02 }));
    for (const [x, z, h] of [[10, 13.4, 5], [17.4, 13.6, 6], [42.6, 24.4, 7], [42.8, 11, 6], [-0.8, 26.6, 6]] as [number, number, number][]) b.tree(h, { at: [x, 0, z], kind: 'round' });

    // ---- the playing field: a diamond of clay on grass, a net, a race
    ground(b, [[-43, 13], [-6, 13], [-6, 28.4], [-43, 28.4]], P.grassDry, { y: 0.02 });
    ground(b, [[-38, 27], [-26, 27], [-26, 15], [-32, 14], [-38, 15]].map(([x, z]) => [x, z] as [number, number]), P.sand, { y: 0.05 });
    for (const [x, z] of [[-37, 26], [-29, 26], [-37, 18], [-29, 18]] as [number, number][]) b.box(0.4, 0.06, 0.4, P.white, { at: [x, 0.085, z], jitter: false });
    for (const [x, z, r] of [[-33, 22, 1], [-37.6, 25.2, 0.8], [-27.6, 18.4, 3], [-34, 16.4, 0], [-22, 20, -1.5]] as [number, number, number][]) worker(b, [x, 0.06, z], r, P.white);
    for (const z of [16.5, 25]) b.box(0.08, 1.9, 0.08, P.oak, { at: [-14, 0, z] });
    b.beam([-14, 1.6, 16.5], [-14, 1.6, 25], 0.02, 0.5, P.cream);
    for (const [x, z, r] of [[-17, 20, 1.5], [-11, 22, -1.5], [-17.4, 23, 1.5], [-10.6, 18.6, -1.5]] as [number, number, number][]) worker(b, [x, 0.06, z], r, P.cream);
    for (let i = 0; i < 5; i++) bicycle(b, [-40 + i * 0.8, 0.03, 11.2], Math.PI / 2 + 0.1);

    for (const z of HALLS) b.collider(HW, HD, { at: [HX, 0, z] });
    b.collider(pw, pd, { at: [px, 0, pz] });
    b.collider(4, 14, { at: [41.4, 0, -20.5] });
    b.collider(13, 10, { at: [35, 0, -0.6] });
    b.collider(20, 9, { at: [30, 0, 17] });
    b.collider(4.4, 3.4, { at: [gx + 7.6, 0, 27.6] });
    b.collider(44.8, 0.4, { at: [-23, 0, 29.8] });
    b.collider(36.8, 0.4, { at: [27, 0, 29.8] });

    // ---- rayon's acid towers and coal smoke; or, after 1963, spheres and tanks
    if (!nylon) {
      for (const x of [18, 23]) {
        b.box(3.4, 0.5, 3.4, P.concrete, { at: [x, 0, -3.4], jitter: false });
        b.cyl(1.3, 11.5, P.lead, { at: [x, 0.5, -3.4], segs: 10, jitter: false });
        b.cone(1.35, 0.8, tint(P.lead, -0.08), { at: [x, 12, -3.4], segs: 10, jitter: false });
        b.sym((s) => b.sym((q) => b.box(0.24, 12.2, 0.24, P.oakDark, { at: [x + s * 1.65, 0, -3.4 + q * 1.65], jitter: false })));
        for (const y of [3.5, 7.5, 11.6]) b.sym((s) => {
          b.box(3.5, 0.2, 0.14, P.oakDark, { at: [x, y, -3.4 + s * 1.65], jitter: false });
          b.box(0.14, 0.2, 3.5, P.oakDark, { at: [x + s * 1.65, y, -3.4], jitter: false });
        });
      }
      for (const z of [-25.4, -15.6]) smoke(b, [41.4, 40.4, z], 1.5, 0x8b8884, 5, -1);
    } else {
      for (const x of [18.6, 24.4]) {
        b.sphere(2.3, P.aluminium, { at: [x, 4.2, -3.2], segs: 12, jitter: false });
        for (let i = 0; i < 5; i++) b.box(0.16, 4, 0.16, P.white, { at: [x + Math.cos(i * 1.257) * 2.1, 0, -3.2 + Math.sin(i * 1.257) * 2.1], jitter: false });
      }
      for (const z of [-25.4, -15.6]) for (const y of [30, 35]) b.cyl(1.75 - y * 0.0175 + 0.04, 2.4, P.vendingRed, { at: [41.4, y, z], rTop: 1.75 - (y + 2.4) * 0.0175 + 0.04, segs: 12, jitter: false });
    }
  },
};
