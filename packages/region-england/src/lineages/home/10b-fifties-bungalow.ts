import { P, car, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { flatWindow, stack } from '../../detail';
import { paling } from './shared';

export const fiftiesBungalow: BuildingDef = {
  id: 'fifties-bungalow',
  name: 'Bungalow',
  style: 'Post-war suburban',
  date: 'c. 1955',
  summary:
    'For nearly ten years after the war most new houses were built by councils: materials were short, and a private house could ' +
    'only be built under a licence that was hard to get. When building licences were abolished in November 1954 builders went back ' +
    'to building for sale, and many buyers, older couples above all, wanted a bungalow, with every room on one floor and no stairs. ' +
    'It is a plain, economical house: brick to the window sills and roughcast above, a low hipped roof of machine-made concrete tiles, ' +
    'steel windows and a concrete canopy over the door. The mock-Tudor of the 1930s semi has gone, and the garage arrived on a lorry in sections.',
  materials: ['common brick', 'roughcast render', 'concrete roof tiles', 'galvanised steel windows', 'precast concrete panels', 'asbestos-cement sheeting'],
  lookFor: [
    {
      label: 'Hipped roof of concrete tiles',
      note: 'A low roof sloping down on all four sides, covered in machine-made concrete tiles, larger and cheaper than clay ones.',
      at: [0.4, 3.35, 1.4],
    },
    {
      label: 'Square bay window',
      note: 'The front sitting room has a square bay under its own little roof: the curved bow of the 1930s made plain.',
      at: [-4.1, 1.5, 3.37],
    },
    {
      label: 'Steel windows',
      note: 'Slim galvanised steel casements with horizontal glazing bars, a factory-made window that every builder used.',
      at: [1.4, 1.6, 2.5],
    },
    {
      label: 'Concrete canopy',
      note: 'A thin flat slab of reinforced concrete over the front door, a small modern touch on a traditional-looking house.',
      at: [-0.5, 2.38, 3.3],
    },
    {
      label: 'Prefabricated garage',
      note: 'Precast concrete panels bolted together on a concrete base, with a roof of corrugated asbestos-cement sheets.',
      at: [4.95, 1.6, -0.53],
    },
  ],
  build(b) {
    const W = 9.2;
    const D = 7.6;
    const x0 = -1.9;
    const zf = 2.4;
    const zb = zf - D;
    const zc = zf - D / 2;
    const H = 2.55; // wall plate
    const sill = 0.85; // top of the brick, where the roughcast begins
    const rise = 2.6;
    const ov = 0.45;
    const drop = (ov * rise) / (D / 2 + ov);
    const brick = b.pick([P.brickRed, P.brickOrange, tint(P.brickRed, -0.05)]);
    const rough = b.pick([P.pebbledash, P.cream, tint(P.pebbledash, 0.05)]);
    const tile = b.pick([mix(P.tileBrown, P.slate, 0.3), tint(P.tileRed, -0.12), mix(P.tileBrown, P.concreteDark, 0.45)]);
    const frame = b.pick([P.white, P.cream]);
    const door = b.pick([P.doorGreen, P.doorBlue, P.cladYellow, P.doorRed]);
    const glass = P.windowDark;

    // the house: brick to the sills, roughcast above, a brick-on-edge course between
    b.box(W, sill, D, brick, { at: [x0, 0, zc] });
    b.box(W, H - sill, D, rough, { at: [x0, sill, zc] });
    b.box(W + 0.05, 0.07, D + 0.05, tint(brick, -0.08), { at: [x0, sill - 0.04, zc] });
    b.hip(W, D, rise, tile, { at: [x0, H, zc], overhang: ov });
    // white fascia boards round the eaves
    const fy = H - drop - 0.17;
    b.box(W + ov * 2 + 0.04, 0.18, 0.04, P.white, { at: [x0, fy, zf + ov] });
    b.box(W + ov * 2 + 0.04, 0.18, 0.04, P.white, { at: [x0, fy, zb - ov] });
    b.sym((s) => b.box(0.04, 0.18, D + ov * 2, P.white, { at: [x0 + s * (W / 2 + ov), fy, zc] }));
    // one chimney for the sitting-room fire, with the television aerial strapped to it
    const chx = x0 - 1.2;
    const chz = zc - 0.6;
    stack(b, 0.62, 1.95, 0.5, brick, { at: [chx, H + 1.3, chz], pots: 1 });
    const top = H + 3.25;
    b.box(0.04, 1.5, 0.04, P.aluminium, { at: [chx + 0.36, top - 0.6, chz] });
    b.box(0.04, 0.04, 1.1, P.aluminium, { at: [chx + 0.36, top + 0.8, chz] });
    for (const z of [-0.5, 0.5]) b.box(0.03, 1.2, 0.03, P.aluminium, { at: [chx + 0.36, top + 0.22, chz + z] });

    // square bay to the sitting room, under its own little hipped roof
    const bx = x0 - 2.2;
    const bw = 2.6;
    const bd = 0.9;
    const Hb = H - 0.35;
    b.box(bw, sill, bd, brick, { at: [bx, 0, zf + bd / 2] });
    b.box(bw, Hb - sill, bd, rough, { at: [bx, sill, zf + bd / 2] });
    b.box(bw + 0.05, 0.07, bd + 0.03, tint(brick, -0.08), { at: [bx, sill - 0.04, zf + bd / 2] });
    b.hip(bw + 0.2, bd * 2, H - Hb, tile, { at: [bx, Hb, zf], overhang: 0.15 });
    flatWindow(b, bw - 0.2, 1.25, { at: [bx, sill + 0.05, zf + bd], facing: '+z', frame, glass, bars: [3, 3], border: 0.06 });
    b.sym((s) => flatWindow(b, 0.6, 1.25, { at: [bx + s * (bw / 2), sill + 0.05, zf + bd / 2], facing: s > 0 ? '+x' : '-x', frame, glass, bars: [1, 3], border: 0.06 }));

    // front door with a flat concrete canopy and a step
    const dx = x0 + 1.4;
    b.panel(0.85, 2.0, door, { at: [dx, 0.15, zf], facing: '+z' });
    flatWindow(b, 0.45, 0.9, { at: [dx, 0.95, zf + 0.06], facing: '+z', frame: door, glass, bars: [1, 3], border: 0.05 });
    flatWindow(b, 0.3, 1.7, { at: [dx + 0.65, 0.3, zf], facing: '+z', frame, glass, bars: [1, 4], border: 0.05 }); // side light
    b.box(1.7, 0.1, 0.95, P.concreteWhite, { at: [dx + 0.1, 2.25, zf + 0.47] });
    b.box(1.3, 0.15, 0.55, P.concrete, { at: [dx, 0, zf + 0.27] });
    // window to the front bedroom
    flatWindow(b, 1.8, 1.25, { at: [x0 + 3.3, sill + 0.05, zf], facing: '+z', frame, glass, bars: [3, 3], border: 0.06 });

    // back: kitchen and bedroom windows, back door under a small canopy
    flatWindow(b, 1.2, 0.95, { at: [x0 + 1.4, 1.15, zb], facing: '-z', frame, glass, bars: [2, 3], border: 0.06 });
    b.panel(0.8, 2.0, P.cream, { at: [x0 + 2.75, 0.1, zb], facing: '-z' });
    flatWindow(b, 0.4, 0.8, { at: [x0 + 2.75, 1.05, zb - 0.06], facing: '-z', frame: P.cream, glass, border: 0.04 });
    b.box(1.2, 0.08, 0.7, P.concreteWhite, { at: [x0 + 2.75, 2.2, zb - 0.35] });
    for (const x of [x0 - 2.6, x0 - 0.3]) flatWindow(b, 1.6, 1.25, { at: [x, sill + 0.05, zb], facing: '-z', frame, glass, bars: [2, 3], border: 0.06 });
    // sides: a bedroom window on the left, bathroom and larder on the right
    flatWindow(b, 1.4, 1.25, { at: [x0 - W / 2, sill + 0.05, zc - 1.0], facing: '-x', frame, glass, bars: [2, 3], border: 0.06 });
    flatWindow(b, 0.6, 0.8, { at: [x0 + W / 2, 1.3, zc - 1.6], facing: '+x', frame, glass: tint(P.glass, 0.1), bars: [1, 2], border: 0.05 });
    flatWindow(b, 0.6, 0.6, { at: [x0 + W / 2, 1.4, zc + 0.8], facing: '+x', frame, glass, border: 0.05 });

    // the prefabricated concrete garage, set back beside the house
    const gw = 2.7;
    const gd = 5.2;
    const gx = 4.95;
    const gzf = -0.6;
    const gzc = gzf - gd / 2;
    const gh = 2.15;
    b.box(gw + 0.3, 0.1, gd + 0.3, P.concrete, { at: [gx, 0, gzc], jitter: false });
    b.box(gw, gh, gd, P.concreteWhite, { at: [gx, 0.1, gzc] });
    // the joints between the panels, ribs on the outside
    for (const z of spread(5, gzc - gd / 2 + 0.05, gzc + gd / 2 - 0.05)) {
      b.sym((s) => b.box(0.08, gh, 0.1, tint(P.concreteWhite, -0.06), { at: [gx + s * (gw / 2 + 0.02), 0.1, z] }));
    }
    for (const x of spread(3, gx - gw / 2 + 0.05, gx + gw / 2 - 0.05)) b.box(0.1, gh, 0.08, tint(P.concreteWhite, -0.06), { at: [x, 0.1, gzc - gd / 2 - 0.02] });
    // shallow roof of corrugated sheets, gable to the drive
    const sheet = mix(P.concrete, P.zinc, 0.3);
    b.gable(gw, gd, 0.3, sheet, { at: [gx, gh + 0.1, gzc], ridge: 'z', overhang: 0.15, thick: 0.06, wall: P.concreteWhite });
    for (const x of spread(9, -gw / 2 - 0.05, gw / 2 + 0.05)) {
      const y = gh + 0.1 + 0.3 * (1 - Math.abs(x) / (gw / 2)) + 0.03;
      b.box(0.04, 0.03, gd + 0.3, tint(sheet, -0.08), { at: [gx + x, y, gzc] });
    }
    // a pair of side-hung timber doors
    b.panel(gw - 0.3, 2.0, door, { at: [gx, 0.1, gzf], facing: '+z' });
    b.panel(0.04, 2.0, tint(door, -0.15), { at: [gx, 0.1, gzf + 0.05], facing: '+z' });
    flatWindow(b, 1.0, 0.6, { at: [gx + gw / 2, 1.1, gzc - 0.8], facing: '+x', frame: P.white, glass, bars: [2, 1], border: 0.05, glow: false });

    // drive of two concrete strips, then the front garden: path, lawn, rose bed, low wall and privet
    const fz = 8.7;
    b.sym((s) => b.box(0.7, 0.04, fz - gzf, P.concrete, { at: [gx + s * 0.75, 0, (fz + gzf) / 2], jitter: false }));
    b.box(0.95, 0.04, fz - zf - 0.15, P.paving, { at: [dx, 0, (fz + zf + 0.15) / 2], jitter: false });
    b.box(W + 0.4, 0.03, fz - zf - 0.5, P.grass, { at: [x0 - 0.2, 0, (fz + zf) / 2 + 0.05], jitter: false });
    b.box(3.4, 0.06, 0.8, P.soil, { at: [x0 - 2.6, 0, zf + bd + 0.9], jitter: false });
    for (const x of spread(4, x0 - 3.8, x0 - 1.4)) b.tree(0.6, { at: [x, 0, zf + bd + 0.9], kind: 'bush', color: b.pick([P.leafDark, P.hedge]) });
    const wallL = [-6.9, dx - 0.55];
    const wallR = [dx + 0.55, gx - gw / 2 - 0.15];
    for (const [a, c] of [wallL, wallR]) {
      b.box(c - a, 0.55, 0.23, brick, { at: [(a + c) / 2, 0, fz] });
      b.box(c - a + 0.04, 0.07, 0.3, tint(brick, -0.1), { at: [(a + c) / 2, 0.55, fz] });
      b.box(c - a - 0.1, 1.15, 0.6, P.hedge, { at: [(a + c) / 2, 0, fz - 0.45] });
    }
    // a low wrought-iron gate, standing open
    b.group({ at: [dx - 0.47, 0, fz], rotY: 1.1 }, () => {
      b.box(0.04, 0.85, 0.04, P.castIron, { at: [0, 0, 0] });
      b.box(0.9, 0.04, 0.03, P.castIron, { at: [0.45, 0.8, 0] });
      b.box(0.9, 0.04, 0.03, P.castIron, { at: [0.45, 0.15, 0] });
      for (const x of spread(6, 0.1, 0.85)) b.box(0.02, 0.65, 0.02, P.castIron, { at: [x, 0.15, 0] });
    });
    car(b, 'sixties', b.pick([0x9fb8c8, 0xd9cfa8, 0x6e8a6a, P.cream]), [gx, 0, 2.6], 0);

    // back garden: chestnut paling, a path, a washing line between two posts, a fruit tree
    paling(b, -6.8, zb, -6.8, -8.8, 1.2, P.oakSilver, 0.16);
    paling(b, -6.8, -8.8, 6.8, -8.8, 1.2, P.oakSilver, 0.16);
    paling(b, 6.8, gzf - gd, 6.8, -8.8, 1.2, P.oakSilver, 0.16);
    b.box(0.8, 0.04, 3.2, P.paving, { at: [x0 + 2.75, 0, zb - 1.6], jitter: false });
    for (const x of [-5.6, -1.0]) {
      b.box(0.08, 2.0, 0.08, P.oakSilver, { at: [x, 0, -7.6] });
      b.box(0.6, 0.06, 0.06, P.oakSilver, { at: [x, 1.95, -7.6] });
    }
    b.box(4.6, 0.015, 0.015, P.white, { at: [-3.3, 1.97, -7.6], jitter: false });
    b.tree(b.range(3.5, 4.5), { at: [3.6, 0, -7.1] });
  },
};
