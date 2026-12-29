import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, fence, patch, trough } from './shared';

const H = 18, R = 3, TX = -1.5, TZ = -2;

export const colonyTower: BuildingDef = {
  id: 'colony-tower',
  name: 'Colony water tower',
  style: 'Reinforced concrete engineering',
  date: 'about 1925',
  summary:
    'An electric or oil-driven pump lifts water from a deep well into a concrete tank eighteen metres up, and from there it falls through pipes to a tap in every house. The tower was usually the tallest thing in a colony, and its landmark. ' +
    'Water had decided whether a colony lived. At Rishon LeZion the settlers of 1882 bought it by the barrel until their well struck water in February 1883. A water tower with stone pillars went up beside it in 1898, paid for by Baron Edmond de Rothschild. ' +
    'From the 1920s reinforced concrete took over, and many colonies and farms built a drum on legs like this one.',
  materials: ['reinforced concrete', 'steel pipe and ladder', 'silicate brick', 'Marseilles tiles'],
  modelledOn: 'A general example of the concrete towers of the 1920s to 1940s. Rishon LeZion’s own tower of 1898 is lower, about 11 m: a metal tank on four pillars of dressed sandstone.',
  influences: ['rothschild'],
  revisions: [
    { year: 1936, note: 'During the Arab revolt of 1936 to 1939 some colonies kept a lookout on the water tower. This one has a ring of sandbags on the roof and a signalling lamp.' },
    { year: 1995, note: 'The national network and stronger pumps made the tank needless. By the 1990s it stood dry. The town cleaned and painted it, and lights it at night as a monument of its early years.' },
  ],
  lookFor: [
    { label: 'Tank', note: 'About 100 cubic metres. The height gives the pressure: ten metres of water press about as hard as the air does.', at: [TX, 15.4, TZ + 3.2] },
    { label: 'Legs and ring beams', note: 'Eight legs lean slightly inwards and are tied by rings of concrete. The marks of the boards they were cast in still show on many towers.', at: [TX + 2.3, 7.6, TZ + 1.1] },
    { label: 'Caged ladder', note: 'Someone climbed it to read the level and to clean the tank. The hoops were a later rule on many towers.', at: [TX, 9, TZ + 3.5] },
    { label: 'Pump house', note: 'The well is inside, with the engine. Before 1923 or so engines burned oil; then electric power spread from Tel Aviv and later from the Jordan.', at: [5.6, 2.2, -2.8] },
    { label: 'Tap and trough', note: 'Carts filled their barrels here, and horses drank.', at: [2.6, 0.9, 4.8] },
  ],
  build(b) {
    const lookout = b.since(1936) && !b.since(1995), now = b.since(1995);
    const conc = now ? P.whiteCityCream : mix(P.concrete, P.concreteWhite, 0.35);
    patch(b, -9.4, 9.4, -9.4, 9.4, 0.04, now ? P.paving : mix(P.hamraSoil, P.rendzinaSoil, 0.6));
    b.cyl(4.1, 0.25, P.concrete, { at: [TX, 0, TZ], segs: 16 });
    b.waterTower(H, conc, { at: [TX, 0, TZ], form: 'legs', r: R, legs: 8, trim: now ? P.shutterBlueLevant : tint(conc, 0.04) });
    // the cage of the ladder, from head height up
    {
      const C = new Bag(), z = TZ + R + 0.1, r = 0.4, n = 6, p = (i: number): [number, number] => [TX - Math.cos((i / n) * Math.PI) * r, z + Math.sin((i / n) * Math.PI) * r * 1.6];
      for (let y = 2.8; y < H; y += 1.5) for (let i = 0; i < n; i++) { const [a, c] = p(i), [d, e] = p(i + 1); C.quad([a, y, c], [d, y, e], [d, y + 0.07, e], [a, y + 0.07, c]); }
      for (const i of [1, 3, 5]) { const [a, c] = p(i); C.box([a, 2.8, c, 0.04, H - 2.8 + 0.6, 0.04]); }
      C.put(b, P.iron, J);
      for (const y of [4.5, 9]) b.beam([TX, y, z], [TX, y, TZ + 2.4], 0.07, 0.07, P.iron, J);
    }
    // the rail of the roof
    {
      const T = new Bag(), n = 16, p = (i: number): [number, number] => [TX + Math.sin((i / n) * Math.PI * 2) * 2.95, TZ + Math.cos((i / n) * Math.PI * 2) * 2.95];
      for (let i = 0; i < n; i++) {
        const [a, c] = p(i), [d, e] = p(i + 1);
        T.box([a, H, c, 0.05, 0.95, 0.05]);
        for (const y of [H + 0.45, H + 0.9]) T.quad([a, y, c], [d, y, e], [d, y + 0.06, e], [a, y + 0.06, c]);
      }
      T.put(b, P.iron, J);
    }

    // ---- the pump house over the well, and its pipe
    const br = now ? P.whitewash : P.silicateBrick;
    b.box(4.4, 3.1, 5.2, br, { at: [6.2, 0, -5.4] });
    b.box(4.5, 0.4, 5.3, tint(P.concrete, -0.03), { at: [6.2, 0, -5.4] });
    b.gable(4.4, 5.2, 1.4, P.marseillesTile, { at: [6.2, 3.1, -5.4], ridge: 'z', overhang: 0.4, wall: br });
    b.panel(1.3, 2.2, P.doorGreenLevant, { at: [5.5, 0.1, -2.8] });
    b.window(0.8, 0.9, { at: [7.3, 1.2, -2.8], bars: [2, 2], frame: P.white });
    for (const z of [-6.8, -4.2]) { b.window(0.9, 1, { at: [8.4, 1.3, z], facing: '+x', bars: [2, 2] }); b.window(0.9, 1, { at: [4.0, 1.3, z], facing: '-x', bars: [2, 2] }); }
    b.window(0.9, 1, { at: [6.2, 1.3, -8], facing: '-z', bars: [2, 2] });
    b.panel(0.5, 0.5, P.iron, { at: [6.2, 3.45, -2.8], shape: 'circle' });
    b.log(0.12, 5.6, P.rust, { at: [1.3, 0.3, -5.0], segs: 7, ...J });
    b.beam([-1.5, 0.42, -5.0], [TX, 0.42, TZ], 0.2, 0.2, P.rust, J);
    if (!now) b.cyl(0.09, 2.7, P.rust, { at: [7.6, 3.2, -7.2], segs: 6, ...J });
    b.sphere(0.12, P.windowLit, { at: [5.5, 2.75, -2.62], segs: 6, ...J });
    b.light([5.5, 0, -1.8], 3.4);

    // ---- the tap and trough at the roadside
    b.box(0.6, 1.25, 0.5, P.concrete, { at: [2.6, 0, 4.0], ...J });
    b.beam([2.6, 0.95, 4.2], [2.6, 0.95, 4.6], 0.08, 0.08, P.bronze, J);
    trough(b, 3.4, [2.6, 0, 4.9], P.concrete, 'x', 0.62, 0.9);
    if (!now) b.cyl(0.36, 0.95, P.oak, { at: [5.0, 0, 5.2], segs: 9 });
    for (const [x, z, h] of [[-8, -7.8, 8.5], [-8.1, -4.6, 7.6], [-8, 5.8, 8], [-8, 8.2, 7], [8.2, 7.8, 7.4]] as const) b.tree(now ? h * 1.25 : h, { kind: 'cypress', at: [x, 0, z] });
    fence(b, [[1.2, 9.2], [9.2, 9.2], [9.2, -9.2], [-9.2, -9.2], [-9.2, 9.2], [-1.6, 9.2]], 1.2, now ? P.shutterBlueLevant : P.stockadeTimber, { step: 2.3, rails: 3, post: 0.1 });

    // ================= what the revisions change
    if (lookout) {
      const S = new Bag(), n = 14;
      for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) {
        const a = ((i + (k % 2) / 2) / n) * Math.PI * 2;
        if (k > 1 && i % 7 === 3) continue;
        S.box([TX + Math.sin(a) * 2.45, H + 0.05 + k * 0.24, TZ + Math.cos(a) * 2.45, 1.02, 0.23, 0.42], a);
      }
      S.put(b, P.khakiCanvas, J);
      boxes(b, [[TX + 0.9, H + 1.0, TZ + 0.6, 0.12, 1.5, 0.12]], P.iron);
      b.cyl(0.36, 0.4, P.iron, { at: [TX + 0.9, H + 2.45, TZ + 0.65], rot: [Math.PI / 2 - 0.1, 0, 0], segs: 10, ...J });
      b.cyl(0.31, 0.05, P.windowLit, { at: [TX + 0.9, H + 2.42, TZ + 1.04], rot: [Math.PI / 2 - 0.1, 0, 0], segs: 10, ...J });
    }
    if (now) {
      for (const [x, z] of [[-5.6, 2.2], [2.6, 1.6], [-5.6, -6.4]] as const) { b.box(0.45, 0.3, 0.35, P.iron, { at: [x, 0.04, z], ...J }); b.box(0.36, 0.05, 0.26, P.windowLit, { at: [x, 0.34, z], ...J }); b.light([x, 0, z], 4.5, 0xffe9c0); }
      b.lathe([[R + 0.05, 0], [R + 0.05, 0.5]], P.shutterBlueLevant, { at: [TX, H - 1.6, TZ], start: Math.PI / 10, sweep: Math.PI * 1.8, segs: 18, ...J }); // open where the ladder is
      b.box(1.8, 0.45, 0.5, P.stoneCladding, { at: [-3.8, 0, 6.6] });
      b.box(1.2, 1.1, 0.12, P.iron, { at: [-0.9, 0.5, 7.8], ...J });
    }

    b.collider(6.4, 6.4, { at: [TX, 0, TZ] });
    b.collider(4.4, 5.2, { at: [6.2, 0, -5.4] });
    b.collider(3.4, 1.4, { at: [2.6, 0, 4.7] });
  },
};
