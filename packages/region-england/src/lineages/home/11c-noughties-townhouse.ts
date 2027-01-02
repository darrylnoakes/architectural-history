import { P, car, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { flatWindow } from '../../detail';

type Clad = 'render' | 'board' | 'brick';

export const noughtiesTownhouse: BuildingDef = {
  id: 'noughties-townhouse',
  name: 'Three-storey town house',
  style: 'Early 21st-century urban',
  date: 'c. 2003',
  summary:
    'In 2000 the government’s planning guidance on housing, PPG3, told councils to build first on brownfield land, old yards, depots ' +
    'and factory sites, and to avoid building at fewer than 30 dwellings to the hectare, aiming for 30 to 50. Builders answered with the three-storey ' +
    'town house: narrow, deep and tall, with a garage or a kitchen at street level, the living room on the first floor behind a Juliet ' +
    'balcony and the bedrooms above. The brick is broken up with panels of render and timber boarding so that each house in the row looks ' +
    'a little different, and small gables rise over the fronts of a shallow roof. After twenty years of detached houses on lawns the family ' +
    'home is a terrace again, with no front garden, only paving, a parking space and a store for the bins and bicycles.',
  materials: ['facing brick', 'painted render', 'timber boarding', 'concrete roof tiles', 'uPVC windows', 'steel balustrades'],
  lookFor: [
    {
      label: 'Juliet balcony',
      note: 'French doors to the first-floor living room, with a rail across them in place of a balcony to step out on to.',
      at: [-0.85, 3.85, 4.2],
    },
    {
      label: 'Three storeys on a narrow front',
      note: 'Each house is only four and a half metres wide, so its rooms are stacked up: garage and kitchen, then living room, then bedrooms.',
      at: [5.85, 6.0, 4.08],
    },
    {
      label: 'Render and timber panels',
      note: 'Panels of render and boarding set into the brick break the long front up and give each house a face of its own.',
      at: [-5.35, 4.4, 4.1],
    },
    {
      label: 'Small front gable',
      note: 'The front wall rises into a little gable over the shallow main roof, a traditional touch on a modern block.',
      at: [-0.85, 8.75, 4.1],
    },
    {
      label: 'Bin and cycle store',
      note: 'A timber store by the pavement for the wheelie bins, recycling boxes and bicycles, which have nowhere else to go.',
      at: [5.95, 1.3, 8.8],
    },
  ],
  build(b) {
    const n = 3;
    const hw = 4.5;
    const W = n * hw;
    const D = 8.6;
    const zf = 4.0;
    const zb = zf - D;
    const zc = zf - D / 2;
    const f = 2.7; // storey height
    const He = 3 * f;
    const k = 0.47; // a shallow roof, about 25 degrees
    const rise = (D / 2) * k;
    const brick = b.pick([P.brickBuff, mix(P.brickRed, P.brickBuff, 0.5), P.brickRed]);
    const render = b.pick([P.whiteRender, P.cream, mix(P.whiteRender, P.pebbledash, 0.4)]);
    const board = b.pick([P.cedar, P.weatherboard, mix(P.cladGrey, P.white, 0.45)]);
    const roof = b.pick([P.slate, tint(P.slate, 0.05), mix(P.slate, P.tileBrown, 0.3)]);
    const frame = P.white;
    const glass = P.glassDark;
    const band = tint(brick, -0.12);
    const clads: Clad[] = b.pick([
      ['render', 'board', 'brick'],
      ['board', 'render', 'brick'],
      ['render', 'brick', 'board'],
      ['board', 'brick', 'render'],
    ]);
    const ours = b.pick([P.doorRed, P.doorBlue, P.cladYellow]);
    const store = b.pick([P.larch, tint(P.cedar, 0.06), tint(P.cladGrey, 0.1)]);

    // the terrace under one shallow roof
    b.box(W, He, D, brick, { at: [0, 0, zc] });
    b.gable(W, D, rise, roof, { at: [0, He, zc], overhang: 0.12, thick: 0.12, wall: brick });
    // the front fascia runs between the small gables, which break through the eaves
    for (let i = 0; i <= n; i++) {
      const a = i === 0 ? -W / 2 - 0.12 : (i - 1 - (n - 1) / 2) * hw - 0.85 + 1.42;
      const c = i === n ? W / 2 + 0.12 : (i - (n - 1) / 2) * hw - 0.85 - 1.42;
      if (c > a) b.box(c - a, 0.24, 0.04, P.white, { at: [(a + c) / 2, He - 0.3, zf + 0.12] });
    }
    b.box(W + 0.24, 0.24, 0.04, P.white, { at: [0, He - 0.3, zb - 0.12] });
    // a band of darker brick at first-floor level, front and back
    b.panel(W, 0.22, band, { at: [0, f - 0.15, zf], facing: '+z', depth: 0.03 });
    b.panel(W, 0.22, band, { at: [0, f - 0.15, zb], facing: '-z', depth: 0.03 });
    // downpipes on the party walls
    for (const x of [-hw / 2, hw / 2]) {
      b.box(0.08, He - 0.3, 0.08, P.castIron, { at: [x, 0, zf + 0.06] });
      b.box(0.08, He - 0.3, 0.08, P.castIron, { at: [x, 0, zb - 0.06] });
    }

    for (let i = 0; i < n; i++) {
      const cx = (i - (n - 1) / 2) * hw;
      const isOurs = i === 1;
      const garage = !isOurs;
      const clad = clads[i];
      const lx = cx - 0.85; // the wide column: garage or kitchen, Juliet balcony, gable
      const rx = cx + 1.35; // the narrow column: front door, stair windows
      const cladCol = clad === 'render' ? render : clad === 'board' ? board : brick;
      const lift = clad === 'brick' ? 0 : 0.05;
      const cz = zf + lift;

      // the cladding panel up the wide column, carried into the gable
      if (clad !== 'brick') {
        b.panel(2.6, He - f + 0.05, cladCol, { at: [lx, f + 0.07, zf], facing: '+z', depth: 0.05 });
        if (clad === 'board') {
          for (const x of spread(9, -1.15, 1.15)) b.panel(0.03, He - f + 0.05, tint(board, -0.14), { at: [lx + x, f + 0.07, zf + 0.05], facing: '+z', depth: 0.02 });
        }
      }
      // small front gable over the wide column
      const gr = 1.3 * 0.85;
      const gd = gr / k + 0.3;
      b.gable(2.6, gd, gr, roof, { at: [lx, He, zf - gd / 2], ridge: 'z', overhang: 0.12, thick: 0.1, wall: cladCol });
      b.sym((s) => b.beam([lx + s * 1.42, He - 0.08, zf + 0.13], [lx, He + gr + 0.08, zf + 0.13], 0.05, 0.2, P.white));

      // ground floor: garage door, or the kitchen window
      if (garage) {
        b.panel(2.4, 2.15, P.white, { at: [lx, 0, zf], facing: '+z' });
        for (const y of [0.53, 1.06, 1.6]) b.panel(2.3, 0.03, tint(P.white, -0.12), { at: [lx, y, zf + 0.06], facing: '+z', depth: 0.02 });
      } else {
        flatWindow(b, 1.7, 1.2, { at: [lx, 0.95, zf], facing: '+z', frame, glass, bars: [2, 1], border: 0.07 });
      }
      // front door with a little canopy on brackets
      const door = isOurs ? ours : b.pick([P.doorBlack, P.cladGrey, P.doorGreen, P.white]);
      b.panel(0.95, 2.1, door, { at: [rx, 0.1, zf], facing: '+z' });
      flatWindow(b, 0.25, 1.4, { at: [rx, 0.45, zf + 0.06], facing: '+z', frame: door, glass, border: 0.03 });
      b.gable(1.4, 0.75, 0.3, roof, { at: [rx, 2.45, zf + 0.37], ridge: 'x', thick: 0.06, wall: P.white });
      b.sym((s) => b.beam([rx + s * 0.6, 2.0, zf + 0.02], [rx + s * 0.6, 2.45, zf + 0.65], 0.06, 0.06, P.white));
      b.box(1.3, 0.12, 0.6, P.concrete, { at: [rx, 0, zf + 0.3] });

      // first floor: French doors and Juliet balcony to the living room, a stair window
      flatWindow(b, 1.5, 2.25, { at: [lx, f + 0.12, cz], facing: '+z', frame, glass, bars: [2, 1], border: 0.07 });
      b.box(1.7, 0.05, 0.05, P.castIron, { at: [lx, f + 1.12, zf + 0.2] });
      b.box(1.7, 0.04, 0.04, P.castIron, { at: [lx, f + 0.22, zf + 0.2] });
      for (const x of spread(11, -0.83, 0.83)) b.box(0.025, 0.9, 0.025, P.castIron, { at: [lx + x, f + 0.22, zf + 0.2] });
      b.sym((s) => b.box(0.05, 0.05, 0.2, P.castIron, { at: [lx + s * 0.83, f + 1.12, zf + 0.1] }));
      flatWindow(b, 0.8, 1.4, { at: [rx, f + 0.6, zf], facing: '+z', frame, glass, border: 0.07 });
      // second floor: bedrooms
      flatWindow(b, 1.3, 1.3, { at: [lx, 2 * f + 0.75, cz], facing: '+z', frame, glass, bars: [2, 1], border: 0.07 });
      flatWindow(b, 0.8, 1.3, { at: [rx, 2 * f + 0.75, zf], facing: '+z', frame, glass, border: 0.07 });

      // back: kitchen-diner doors to the garden, windows above
      flatWindow(b, 1.8, 2.1, { at: [cx - 0.6, 0.1, zb], facing: '-z', frame, glass, bars: [2, 1], border: 0.07 });
      flatWindow(b, 0.8, 1.0, { at: [cx + 1.4, 1.0, zb], facing: '-z', frame, glass, border: 0.07 });
      flatWindow(b, 1.6, 1.4, { at: [cx - 0.6, f + 0.6, zb], facing: '-z', frame, glass, bars: [2, 1], border: 0.07 });
      for (const x of [cx - 1.1, cx + 1.2]) flatWindow(b, 1.0, 1.2, { at: [x, 2 * f + 0.8, zb], facing: '-z', frame, glass, border: 0.07 });
      b.box(hw - 0.3, 0.08, 2.0, P.paving, { at: [cx, 0, zb - 1.0], jitter: false });

      // forecourt: a bin and cycle store by the pavement
      b.group({ at: [rx + 0.15, 0, 8.35] }, () => {
        b.box(1.5, 1.2, 0.8, store);
        b.box(1.58, 0.06, 0.88, tint(store, -0.12), { at: [0, 1.2, 0] });
        b.sym((s) => b.panel(0.68, 1.05, tint(store, -0.05), { at: [s * 0.37, 0.08, 0.4], facing: '+z', depth: 0.03 }));
      });
    }
    // end windows on the gable walls
    b.sym((s) => flatWindow(b, 0.7, 1.2, { at: [s * (W / 2), f + 0.7, zc + 1.2], facing: s > 0 ? '+x' : '-x', frame, glass, border: 0.07 }));
    // a satellite dish on the back wall of one house
    const dishX = b.pick([-4.5, 0, 4.5]) + 1.9;
    b.box(0.05, 0.05, 0.3, P.steel, { at: [dishX, 2 * f + 2.1, zb - 0.15] });
    b.group({ at: [dishX, 2 * f + 1.85, zb - 0.32], rot: [0.5, 0, 0] }, () => {
      b.cyl(0.32, 0.05, P.white, { segs: 10, rot: [-Math.PI / 2, 0, 0] });
    });

    // the forecourt: block paving to the pavement, no garden
    const fz = 8.9;
    b.box(W, 0.04, fz - zf, mix(P.paving, P.concreteDark, 0.25), { at: [0, 0, (fz + zf) / 2], jitter: false });
    for (const x of [-hw / 2, hw / 2]) b.box(0.15, 0.06, fz - zf, P.concreteWhite, { at: [x, 0, (fz + zf) / 2], jitter: false });
    car(b, 'modern', b.pick([P.zinc, P.doorBlack, P.cladBlue, P.white]), [-0.85, 0, 6.35], Math.PI);

    // small back gardens behind close-boarded fences
    const fence = tint(P.cedar, -0.05);
    for (const x of [-W / 2 + 0.05, -hw / 2, hw / 2, W / 2 - 0.05]) b.box(0.05, 1.8, -8.8 - zb, fence, { at: [x, 0, (zb - 8.8) / 2] });
    b.box(W, 1.8, 0.05, fence, { at: [0, 0, -8.8] });
    b.tree(b.range(3.0, 4.0), { at: [-5.0, 0, -7.6] });
    b.tree(1.1, { at: [4.0, 0, -8.0], kind: 'bush', color: P.leafDark });
  },
};
