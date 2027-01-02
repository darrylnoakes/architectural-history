import { P, car, spread, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { NJ, ground } from './shared';

const BRACED = 1998;

/** A fire engine about 6.5 m long, nose toward local +Z. */
function engine(b: Builder, ladderOn: boolean) {
  return b.loose(() => {
    const red = P.vendingRed;
    b.box(2.1, 0.3, 6.4, P.black, { at: [0, 0.45, 0] });
    b.box(2.2, 1.7, 2.1, red, { at: [0, 0.7, 2.1] });
    b.box(2.2, 1.5, 4.1, red, { at: [0, 0.7, -1.05] });
    b.box(2.24, 0.14, 6.3, P.white, { at: [0, 1.1, 0] });
    b.panel(1.9, 0.75, P.windowDark, { at: [0, 1.45, 3.15], facing: '+z', glow: false });
    b.sym((s) => {
      b.panel(1.2, 0.7, P.windowDark, { at: [s * 1.1, 1.45, 2.2], facing: s > 0 ? '+x' : '-x', glow: false });
      b.panel(3.4, 0.85, P.aluminium, { at: [s * 1.1, 1.28, -1.05], facing: s > 0 ? '+x' : '-x' });
      b.sphere(0.16, P.cream, { at: [s * 0.75, 0.95, 3.15], segs: 6 });
      for (const z of [-1.9, 1.95]) b.log(0.46, 0.28, 0x1d1d1f, { at: [s * 0.98, 0, z], segs: 10 });
    });
    b.box(2.2, 0.12, 0.12, P.aluminium, { at: [0, 0.5, 3.25] });
    b.cyl(0.13, 0.22, P.neonRed, { at: [-0.6, 2.4, 2.4], segs: 7, ...NJ });
    b.cyl(0.13, 0.22, P.neonRed, { at: [0.6, 2.4, 2.4], segs: 7, ...NJ });
    if (ladderOn) {
      b.sym((s) => b.box(0.08, 0.12, 5.4, P.aluminium, { at: [s * 0.35, 2.5, -0.4] }));
      for (let i = 0; i < 9; i++) b.box(0.7, 0.05, 0.06, P.aluminium, { at: [0, 2.54, -2.8 + i * 0.6] });
    }
  });
}

export const fireStation: BuildingDef = {
  id: 'fire-station',
  name: 'Fire station and police box',
  style: 'Post-war concrete',
  date: '1965',
  summary:
    'Since 1948 fire-fighting has been a service of the town itself, separate from the police, and in the 1960s professional crews moved into stations like this one. ' +
    'It is a plain frame of reinforced concrete: three red doors at street level, offices and dormitories above, and a slim tower for drying hoses, practising rescues and carrying the siren. ' +
    'Nobody looks for smoke from the tower any more. Calls now come by telephone, on the number 119, and ambulances soon go out more often than the engines. ' +
    'The volunteer brigade goes on beside it, as it does in most Japanese towns.',
  materials: ['reinforced concrete, painted', 'steel sashes, later aluminium', 'steel roller shutters', 'mosaic tile'],
  modelledOn: 'The type, common to towns of this size; no single station is followed. The steel braces stand for the strengthening of older public buildings that followed the Kobe earthquake of January 1995.',
  revisions: [{ year: BRACED, note: 'After the Kobe earthquake of 1995 the frame, designed before the new earthquake rules of 1981, was checked and strengthened: braces of steel are fixed across the front and back of the upper floors.' }],
  lookFor: [
    { label: 'Engine doors', note: 'Three bays opening straight on to a clear forecourt, so that an engine can leave within a minute or so of a call.', at: [-6.9, 3.4, 3.3] },
    { label: 'Hose and training tower', note: 'Wet hoses hang the height of the tower to dry; the openings and balconies on its face are for rescue practice with ropes and ladders.', at: [10.2, 13.0, -1.1] },
    { label: 'Concrete frame', note: 'Posts and beams left to show on the front, with bands of window between them.', at: [-12.6, 7.4, 3.4] },
    { label: 'Siren and radio mast', note: 'The siren still sounds for a large fire or a flood, to call the volunteers.', at: [10.2, 18.6, -3.2] },
    { label: 'Police box (koban)', note: 'A glazed box at the kerb with a red lamp, staffed day and night, where people ask the way as often as they report a crime.', at: [12.3, 3.1, 10.9] },
  ],
  build(b) {
    const conc = P.concrete;
    const wall = P.danchiCream;
    ground(b, -15.8, 15.8, -12.8, 12.9, P.concreteDark, 0.05);
    ground(b, -13, 3, 3.4, 12.9, P.concrete, 0.07);
    for (const x of [-12.7, -7.6, -2.5, 2.6]) b.box(0.14, 0.02, 9.2, P.white, { at: [x, 0.07, 8.0], ...NJ });

    // ---- the block: three bays for engines and an office end; two floors above
    const x0 = -13, x1 = 8, zb = -8, zf = 3;
    const W = x1 - x0, D = zf - zb, xc = (x0 + x1) / 2, zc = (zf + zb) / 2;
    const h1 = 4.3, hu = 3.3;
    const bays = [-10.3, -5.2, -0.1];
    b.box(W, 2 * hu + 0.1, D - 0.5, wall, { at: [xc, h1, zc] });
    b.box(W, h1, 0.3, wall, { at: [xc, 0, zb + 0.4] });
    b.box(0.3, h1, D - 0.5, wall, { at: [x0 + 0.3, 0, zc] });
    b.box(x1 - 2.4, h1, D - 0.5, wall, { at: [(x1 + 2.4) / 2, 0, zc] });
    b.box(15.2, 0.05, D - 1, P.concreteDark, { at: [-5.4, 0.05, zc] });
    // the frame: columns on the front and back, a beam and a slim slab at each floor
    const cols = [x0 + 0.3, -7.75, -2.65, 2.45, x1 - 0.3];
    for (const z of [zf - 0.25, zb + 0.25]) {
      for (const x of cols) b.box(0.6, h1 + 2 * hu, 0.6, conc, { at: [x, 0, z] });
      for (let i = 0; i < 3; i++) b.box(W, 0.55, 0.5, conc, { at: [xc, h1 - 0.45 + i * hu, z] });
    }
    b.sym((s) => { for (let i = 0; i < 3; i++) b.box(0.3, 0.45, D, conc, { at: [xc + s * (W / 2 - 0.05), h1 - 0.4 + i * hu, zc] }); });
    b.box(W + 0.5, 0.25, D + 0.5, conc, { at: [xc, h1 + 2 * hu + 0.1, zc] });
    b.box(W + 0.1, 0.7, 0.2, conc, { at: [xc, h1 + 2 * hu + 0.35, zf + 0.02] });
    b.box(W + 0.1, 0.7, 0.2, conc, { at: [xc, h1 + 2 * hu + 0.35, zb - 0.02] });
    b.sym((s) => b.box(0.2, 0.7, D, conc, { at: [xc + s * (W / 2 - 0.05), h1 + 2 * hu + 0.35, zc] }));
    b.box(3.4, 2.2, 3.2, wall, { at: [4.4, h1 + 2 * hu + 0.35, zc - 1.5] });
    b.box(1.8, 1.4, 1.8, P.steel, { at: [-9.5, h1 + 2 * hu + 0.35, zc - 1.5] });

    // the doors: two half raised with an engine behind, one down
    bays.forEach((x, i) => {
      const w = 4.4;
      const drop = i === 2 ? 3.75 : 0.7;
      b.box(w, drop, 0.12, P.vendingRed, { at: [x, 3.8 - drop, zf - 0.35] });
      for (let k = 1; k < Math.round(drop / 0.42); k++) b.box(w, 0.04, 0.16, tint(P.vendingRed, -0.08), { at: [x, 3.8 - k * 0.42, zf - 0.35], ...NJ });
      if (i === 2) b.box(2.6, 0.5, 0.17, P.windowDark, { at: [x, 1.6, zf - 0.35] });
      else b.group({ at: [x, 0.08, -0.8] }, () => engine(b, i === 1));
      b.box(1.2, 0.5, 0.06, P.white, { at: [x, 3.98, zf + 0.06], ...NJ });
    });
    // the office end: glazed door and window under a canopy
    b.box(5.2, 0.2, 1.5, conc, { at: [5.3, 3.0, zf + 0.5] });
    b.panel(2.0, 2.4, P.windowDark, { at: [4.2, 0.1, zf - 0.25], facing: '+z' });
    for (const x of [3.2, 4.2, 5.2]) b.box(0.08, 2.4, 0.08, P.aluminium, { at: [x, 0.1, zf - 0.16] });
    b.window(1.9, 1.4, { at: [6.55, 1.0, zf - 0.25], facing: '+z', bars: [2, 1], frame: P.aluminium });
    b.sphere(0.2, P.neonRed, { at: [2.45, 3.4, zf + 0.35], segs: 8, ...NJ });
    b.light([2.45, 0, zf + 1.0], 3, 0xff6048);
    // bands of window on the upper floors, sills tiled
    for (let f = 0; f < 2; f++) {
      const y = h1 + f * hu;
      for (let i = 0; i < 4; i++) {
        const a = cols[i] + 0.3, c = cols[i + 1] - 0.3;
        b.box(c - a, 0.9, 0.12, P.tileMosaic, { at: [(a + c) / 2, y + 0.1, zf - 0.22] });
        b.window(c - a - 0.1, 1.75, { at: [(a + c) / 2, y + 1.02, zf - 0.25], facing: '+z', bars: [4, 1], frame: P.aluminium, border: 0.07 });
        b.window(c - a - 1.0, 1.4, { at: [(a + c) / 2, y + 1.1, zb + 0.25], facing: '-z', bars: [3, 1], frame: P.aluminium, border: 0.07 });
      }
      for (const z of [-5, 0]) b.window(1.5, 1.4, { at: [x0, y + 1.1, z], facing: '-x', bars: [2, 1], frame: P.aluminium });
      b.window(1.5, 1.4, { at: [x1, y + 1.1, 1.2], facing: '+x', bars: [2, 1], frame: P.aluminium });
    }
    for (const x of [-10.3, -5.2, -0.1]) b.window(1.6, 0.9, { at: [x, 2.3, zb + 0.25], facing: '-z', bars: [2, 1], frame: P.aluminium });
    b.panel(1.0, 2.1, P.cladGrey, { at: [5.2, 0.05, zb + 0.25], facing: '-z' });
    // the blank badge over the middle bay
    b.panel(0.9, 0.9, P.gold, { at: [-5.2, h1 + 2 * hu + 0.12, zf + 0.26], facing: '+z', shape: 'circle' });
    b.collider(W, D, { at: [xc, 0, zc] });

    // ---- the tower
    b.group({ at: [10.2, 0, -3.2] }, () => {
      const w = 3.6, h = 17.2;
      b.sym((s) => b.box(0.35, h, w, conc, { at: [s * (w / 2 - 0.17), 0, 0] }));
      b.box(w, h, 0.3, conc, { at: [0, 0, -w / 2 + 0.15] });
      for (let i = 0; i < 5; i++) {
        const y = i * 3.35;
        b.box(w, 1.25, 0.25, wall, { at: [0, y + (i ? 0.1 : 0), w / 2 - 0.13] });
        b.box(w - 0.6, 2.05, 0.05, P.windowDark, { at: [0, y + 1.3, w / 2 - 0.6], glow: false });
        if (i) {
          b.box(w - 0.4, 0.14, 1.0, conc, { at: [0, y, w / 2 + 0.45] });
          b.box(w - 0.4, 0.06, 0.06, P.vendingRed, { at: [0, y + 1.0, w / 2 + 0.9] });
          b.sym((s) => b.box(0.06, 1.0, 0.06, P.vendingRed, { at: [s * (w / 2 - 0.25), y + 0.1, w / 2 + 0.9] }));
        }
        for (const s of [-1, 1] as const) b.panel(0.7, 1.4, P.cladGrey, { at: [s * w / 2, y + 1.3, 0], facing: s > 0 ? '+x' : '-x' });
      }
      b.box(w + 0.4, 0.25, w + 0.4, conc, { at: [0, h - 0.1, 0] });
      // hoses hanging down the open side
      b.loose(() => { for (const x of [-0.9, -0.5, 0.5, 0.9]) b.box(0.13, 8.5, 0.05, P.cream, { at: [x, 8.0, w / 2 + 0.08] }); });
      // horn siren and mast
      b.sym((s) => b.sym((t) => b.box(0.08, 1.7, 0.08, P.steel, { at: [s * 1.2, h + 0.15, t * 1.2] })));
      b.box(2.6, 0.08, 2.6, P.steel, { at: [0, h + 1.8, 0] });
      b.cyl(0.45, 0.6, P.vendingRed, { at: [0, h + 0.7, 0], segs: 10 });
      b.cyl(0.62, 0.12, P.vendingRed, { at: [0, h + 1.3, 0], segs: 10 });
      b.cyl(0.06, 5.0, P.steel, { at: [1.1, h + 1.85, -1.1], segs: 5 });
      for (const y of [2.6, 3.6, 4.5]) b.box(1.0, 0.04, 0.04, P.steel, { at: [1.1, h + 1.85 + y, -1.1] });
    });
    b.collider(3.8, 3.8, { at: [10.2, 0, -3.2] });

    // ---- the police box on the corner, with its red lamp
    b.group({ at: [12.3, 0, 8.4] }, () => {
      const w = 4.6, d = 3.8;
      b.box(w, 2.9, 0.2, wall, { at: [0, 0, -d / 2 + 0.1] });
      b.box(0.2, 2.9, d, wall, { at: [w / 2 - 0.1, 0, 0] });
      b.box(1.7, 2.9, d, wall, { at: [w / 2 - 0.85, 0, 0] });
      b.box(2.8, 0.7, 0.14, P.tileMosaic, { at: [-w / 2 + 1.4, 0, d / 2 - 0.1] });
      b.box(2.8, 2.0, 0.06, P.windowDark, { at: [-w / 2 + 1.4, 0.7, d / 2 - 0.1] });
      b.box(0.06, 2.6, d - 0.2, P.windowDark, { at: [-w / 2 + 0.05, 0.1, 0] });
      for (const x of [-2.2, -1.3, -0.4, 0.45]) b.box(0.08, 2.75, 0.1, P.aluminium, { at: [x, 0, d / 2 - 0.08] });
      b.box(1.0, 0.04, 0.06, P.aluminium, { at: [-0.85, 0.75, d / 2 - 0.04] });
      b.box(w + 0.9, 0.3, d + 0.9, conc, { at: [0, 2.9, 0.15] });
      b.box(1.2, 0.05, 0.5, P.aluminium, { at: [1.4, 1.0, d / 2 + 0.03] });
      b.panel(1.1, 1.1, P.cream, { at: [1.45, 1.15, d / 2], facing: '+z' });
      b.box(0.1, 0.3, 0.1, P.steel, { at: [0, 2.6, d / 2 + 0.35] });
      b.sphere(0.2, P.neonRed, { at: [0, 2.6, d / 2 + 0.4], segs: 8, ...NJ });
      b.light([0, 0, d / 2 + 0.7], 3, 0xff6048);
    });
    b.collider(4.6, 3.8, { at: [12.3, 0, 8.4] });

    // ---- the yard behind: a wall, a drill hydrant, cars, a pole
    b.box(31.4, 1.5, 0.16, P.concrete, { at: [0, 0, -12.7] });
    b.box(0.16, 1.5, 19, P.concrete, { at: [-15.7, 0, -3.3] });
    b.box(0.16, 1.5, 17, P.concrete, { at: [15.7, 0, -4.3] });
    car(b, 'sixties', P.white, [-11.5, 0.05, -10.4], Math.PI / 2);
    car(b, 'sixties', P.vendingRed, [-5.8, 0.05, -10.4], Math.PI / 2);
    for (const x of spread(6, 0, 7)) b.box(0.08, 1.1, 1.4, P.steel, { at: [x, 0.05, -11.4] });
    b.cyl(0.13, 0.7, P.vendingRed, { at: [7.6, 0.05, 9.8], segs: 7 });
    b.sphere(0.15, P.vendingRed, { at: [7.6, 0.8, 9.8], segs: 7 });
    utilityPole(b, 'concrete', [-15.2, 0, 11.6], Math.PI / 2, { h: 10, transformer: true, wires: 0, lamp: true });
    b.tree(4.5, { at: [14.4, 0, -10.6], kind: 'round' });
    for (let i = 0; i < 5; i++) b.blob(0.55, P.hedge, { at: [15.0, 0.4, -7.8 + i * 1.1], stretch: [0.8, 0.9, 1.1], detail: 0 });
    b.collider(31.4, 0.3, { at: [0, 0, -12.7] });

    // ---- last: the braces of 1998, a K of steel in alternate bays with its own thin frame
    if (b.since(BRACED)) {
      const steel = P.cladGreen;
      for (const [z, f] of [[zf + 0.16, 1], [zb - 0.16, -1]] as const) for (const i of [0, 2, 3]) for (let k = 0; k < 2; k++) {
        const a = cols[i] + 0.2, c = cols[i + 1] - 0.2;
        const y0 = h1 + 0.02 + k * hu, y1 = y0 + hu - 0.3, m = (a + c) / 2;
        for (const y of [y0, y1]) b.box(c - a, 0.22, 0.24, steel, { at: [m, y - 0.11, z + f * 0.02], ...NJ });
        b.beam([a, y0, z], [m, y1, z], 0.24, 0.24, steel, NJ);
        b.beam([c, y0, z], [m, y1, z], 0.24, 0.24, steel, NJ);
      }
    }
  },
};
