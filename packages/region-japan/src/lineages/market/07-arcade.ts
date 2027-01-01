import { P, keiTruck, tint, utilityPole, vendingMachine, type Builder, type BuildingDef } from '@ah/kit';
import { FRONT, MARKS, bicycle, shopMark, strokes, type Mark } from './shared';

/*
 * The shopping street. The row of fireproof blocks stands on the old front line (FRONT); the arcade roof
 * covers the pavement in front of it and reaches BEYOND the plot: its posts stand at z = 14.6 and its edge
 * is at z = 15.0, two metres past the plot's front edge (z = 13). It runs the full 26 m, so the roofs of
 * neighbouring plots join. Everything the years change is built last, without jitter.
 */

const ZF = FRONT;
const ZB = 0.6; // the back of the blocks
const G = 3.9;
const F = 3.0;
const TOP = G + 2 * F; // 9.9
const POST = 14.6;
const EDGE = 15.0;
const TUBE = 0xe9f1ff; // the white of a fluorescent lamp
const j = { jitter: false as const };

type Trade = 'greens' | 'clothes' | 'shoes' | 'radio' | 'books' | 'cafe' | 'cycles' | 'chemist' | 'store';

/** A roller shutter pulled down across a shop, ribbed; `art` paints a view of hills, sun and water on it. */
function shutter(b: Builder, x: number, w: number, color: number, art: number): void {
  b.box(w, 2.7, 0.06, color, { at: [x, 0.14, ZF + 0.02], ...j });
  if (art) {
    const z = ZF + 0.055;
    b.box(w - 0.1, 0.8, 0.02, P.totanBlue, { at: [x, 0.2, z], ...j });
    b.extrude([[-w / 2 + 0.05, 0], [w / 2 - 0.05, 0], [w / 2 - 0.05, 0.5], [w * 0.2, 1.1 + (art % 2) * 0.3], [0, 0.6], [-w * 0.24, 1.35 - (art % 2) * 0.3], [-w / 2 + 0.05, 0.35]], 0.02, art % 2 ? P.cladGreen : P.moss, { at: [x, 1.0, z], ...j });
    b.cyl(0.33, 0.02, art % 2 ? P.cladRed : P.doorYellow, { at: [x + w * (art % 2 ? 0.02 : 0.3), 2.3, z - 0.01], rot: [Math.PI / 2, 0, 0], segs: 12, ...j });
    b.box(w * 0.4, 0.07, 0.03, P.white, { at: [x - w * 0.1, 0.62, z + 0.01], ...j });
    b.box(w * 0.3, 0.07, 0.03, P.white, { at: [x + w * 0.15, 0.42, z + 0.01], ...j });
  }
  for (let k = 0; k < 7; k++) b.box(w, 0.025, 0.02, tint(color, -0.14), { at: [x, 0.45 + k * 0.36, ZF + 0.075], ...j });
}

/** What stands in the open front of a shop. The room behind is a dark recess with its lamps on. */
function trade(b: Builder, kind: Trade, x: number, w: number, c: number): void {
  const zi = ZF - 1.6;
  const crate = (cx: number, y: number, z: number, fill: number) => {
    b.box(0.55, 0.22, 0.42, P.pine, { at: [cx, y, z], ...j });
    b.box(0.47, 0.08, 0.34, fill, { at: [cx, y + 0.2, z], ...j });
  };
  if (kind === 'greens') {
    b.loose(() => {
      b.box(w - 0.7, 0.45, 0.95, P.sugiBoard, { at: [x, 0.12, ZF + 0.4], ...j });
      b.box(w - 0.7, 0.75, 0.5, P.sugiBoard, { at: [x, 0.12, ZF - 0.35], ...j });
      const f = [P.cladRed, P.leaf, P.doorYellow, P.brickOrange, P.white, P.leafDark, P.cladGreen, P.lacquerRed];
      const n = Math.floor((w - 0.8) / 0.62);
      for (let i = 0; i < n; i++) {
        crate(x - ((n - 1) * 0.62) / 2 + i * 0.62, 0.57, ZF + 0.6, f[i % 8]);
        crate(x - ((n - 1) * 0.62) / 2 + i * 0.62, 0.87, ZF - 0.35, f[(i + 3) % 8]);
      }
    });
  } else if (kind === 'clothes') {
    b.loose(() => {
      for (const s of [-1, 1]) {
        b.box(1.5, 0.05, 0.05, P.steel, { at: [x + s * 1.05, 1.6, ZF + 0.45], ...j });
        for (const k of [-1, 1]) b.box(0.05, 1.5, 0.05, P.steel, { at: [x + s * 1.05 + k * 0.72, 0.12, ZF + 0.45], ...j });
        for (let i = 0; i < 7; i++) b.box(0.13, 0.85, 0.42, [P.cladRed, P.cream, P.cladBlue, P.doorYellow, P.white, P.doorGreen, P.lacquerRed][i], { at: [x + s * 1.05 - 0.6 + i * 0.2, 0.72, ZF + 0.45], ...j });
      }
      for (let i = 0; i < 4; i++) b.box(0.6, 1.0, 0.05, [P.cladBlue, P.cream, P.cladRed, P.doorYellow][i], { at: [x - 1.2 + i * 0.8, 1.2, zi + 0.1], ...j });
    });
  } else if (kind === 'shoes') {
    b.loose(() => {
      for (let r = 0; r < 3; r++) {
        b.box(w - 0.9, 0.06, 0.45, P.pine, { at: [x, 0.5 + r * 0.4, ZF + 0.5 - r * 0.42], ...j });
        for (let i = 0; i < 6; i++) b.box(0.3, 0.13, 0.28, [P.black, P.bark, P.cladRed, P.white, P.oak, P.black][(i + r) % 6], { at: [x - (w - 1.4) / 2 + (i * (w - 1.4)) / 5, 0.56 + r * 0.4, ZF + 0.5 - r * 0.42], ...j });
      }
      for (const k of [-1, 1]) b.box(0.06, 1.35, 1.3, P.pine, { at: [x + k * (w / 2 - 0.45), 0.12, ZF + 0.1], ...j });
      for (let i = 0; i < 4; i++) b.box(0.42, 0.36, 0.18, [P.bark, P.black, P.cladRed, P.oak][i], { at: [x - 1.2 + i * 0.8, 2.0, ZF - 0.5], ...j });
    });
  } else if (kind === 'radio') {
    b.loose(() => {
      for (let i = 0; i < 3; i++) {
        b.box(0.85, 0.65, 0.5, i === 1 ? P.white : P.keyaki, { at: [x - 1.15 + i * 1.15, 0.85, ZF - 0.2], ...j });
        b.box(0.5, 0.42, 0.03, i === 1 ? P.windowDark : P.neonBlue, { at: [x - 1.22 + i * 1.15, 0.97, ZF + 0.07], ...j });
      }
      b.box(w - 0.8, 0.73, 0.7, P.white, { at: [x, 0.12, ZF - 0.2], ...j });
      b.box(0.75, 1.45, 0.65, P.white, { at: [x - w / 2 + 0.85, 0.12, ZF + 0.5], ...j });
      b.box(0.72, 0.9, 0.62, P.voletBleu, { at: [x + w / 2 - 0.8, 0.12, ZF + 0.5], ...j });
    });
  } else if (kind === 'books' || kind === 'chemist') {
    b.loose(() => {
      const cs = kind === 'books' ? [P.cladRed, P.cream, P.cladBlue, P.doorYellow, P.white, P.doorGreen] : [P.white, P.cladGreen, P.white, P.cladRed, P.white, P.cladBlue];
      for (const s of [-1, 1]) {
        b.box(1.8, 0.75, 0.7, P.white, { at: [x + s * 1.35, 0.12, ZF + 0.35], ...j });
        for (let i = 0; i < 5; i++) b.box(0.28, 0.14, 0.5, cs[(i + (s > 0 ? 2 : 0)) % 6], { at: [x + s * 1.35 - 0.68 + i * 0.34, 0.87, ZF + 0.35], ...j });
      }
      b.box(w - 0.7, 1.9, 0.3, P.pine, { at: [x, 0.12, zi + 0.2], ...j });
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) b.box(0.9, 0.32, 0.05, cs[(i * 2 + r) % 6], { at: [x - 1.7 + i * 1.13, 0.25 + r * 0.45, zi + 0.36], ...j });
    });
  } else if (kind === 'cafe') {
    // a timber front with glass, a bench, a curtain and a board
    b.box(w - 0.3, 2.65, 0.1, P.hinoki, { at: [x, 0.12, ZF - 0.02], ...j });
    for (const s of [-1, 1]) b.panel(1.7, 1.45, P.windowLit, { at: [x + s * 1.65, 0.95, ZF + 0.03], facing: '+z', depth: 0.03 });
    b.panel(1.1, 2.1, P.windowDark, { at: [x, 0.16, ZF + 0.03], facing: '+z', depth: 0.03 });
    b.loose(() => b.noren(1.4, 0.6, c, { at: [x, 1.75, ZF + 0.12], facing: '+z', crest: 'dot', panels: 3 }));
    b.loose(() => {
      b.box(1.7, 0.42, 0.45, P.pine, { at: [x - 1.7, 0.12, ZF + 0.55], ...j });
      b.box(0.6, 0.95, 0.06, P.black, { at: [x + 1.3, 0.12, ZF + 0.85], rot: [-0.18, 0, 0], ...j });
    });
    b.box(0.8, 0.45, 0.4, P.hinoki, { at: [x + 2.2, 0.12, ZF + 0.5], ...j });
    b.lasting(() => { b.blob(0.42, P.leaf, { at: [x + 2.2, 0.8, ZF + 0.5], ...j }); });
  } else if (kind === 'cycles') {
    for (let i = 0; i < 4; i++) bicycle(b, [x - 1.5 + i * 0.85, 0.12, ZF + 0.55 + (i % 2) * 0.12], Math.PI / 2 - 0.12, [P.cladBlue, P.black, P.cladRed, P.white][i]);
    bicycle(b, [x, 1.25, ZF - 0.7], 0, P.cladGreen);
    b.loose(() => { b.box(w - 1, 0.9, 0.5, P.cladRed, { at: [x, 0.12, zi + 0.35], ...j }); });
  } else {
    // a convenience store: a wall of glass lit white, a rack of papers, a stripe above
    b.box(w - 0.3, 2.6, 0.05, TUBE, { at: [x, 0.14, ZF - 0.3], ...j, glow: true });
    b.loose(() => { for (let i = 0; i < 5; i++) b.box(0.75, 1.15, 0.05, [P.cladRed, P.white, P.cladBlue, P.doorYellow, P.cladGreen][i], { at: [x - 2.2 + i * 0.85, 0.3, ZF - 0.2], ...j }); });
    for (let i = 0; i <= 5; i++) b.box(0.07, 2.65, 0.08, P.aluminium, { at: [x - (w - 0.35) / 2 + (i * (w - 0.35)) / 5, 0.12, ZF + 0.02], ...j });
    b.box(w - 0.3, 0.08, 0.08, P.aluminium, { at: [x, 1.0, ZF + 0.02], ...j });
    b.light([x, 0.1, ZF + 1.2], 5.5, 0xdfe9ff);
  }
}

export const arcade: BuildingDef = {
  id: 'arcade',
  name: 'Shopping street with an arcade',
  style: 'High Growth Showa',
  date: '1961',
  summary:
    'From 1961 the shopkeepers of the street pulled down their timber shops together and rebuilt them as one row of fireproof concrete, with a shop below and the family above in each, under a national scheme meant to keep fires from running through town centres. ' +
    'The blocks share walls and one roof line, but every owner chose his own colour, windows and sign. ' +
    'Over the pavement went a roof of steel and corrugated plastic with fluorescent lamps, plastic flowers and loudspeakers, so that people could shop in the rain. A shopping street of this kind is called a shotengai, and for thirty years it was the middle of the town.',
  materials: ['reinforced concrete', 'mosaic tile', 'aluminium and steel windows', 'steel posts', 'corrugated plastic', 'roller shutters'],
  modelledOn: 'The Ginza street of Hikone, widened and rebuilt from 1961 to 1973 as a district of fire-resistant blocks. The row, its fronts and the arcade roof are generic, taken from many such streets.',
  revisions: [
    { year: 1998, note: 'The roof over the pavement was renewed with curved clear panels on white steel and the pavement relaid. Two years earlier a shopping centre had opened on the bypass; the first shutters stayed down, and schoolchildren painted one.' },
    { year: 2012, note: 'Two of the five shutters in this row no longer go up, and the rooms above them are empty. New uses fill some gaps: drinks machines and a shop for daily needs on the corner, a bicycle repairer, a cafe run by volunteers.' },
  ],
  lookFor: [
    { label: 'Arcade roof', note: 'Steel posts at the kerb and a light roof across the pavement, paid for by the shopkeepers’ association out of monthly dues.', at: [-3.2, 4.9, 14.8] },
    { label: 'Row of fireproof blocks', note: 'One concrete frame three storeys high, divided by party walls, so that a fire in one shop stays there. The timber shops it replaced could burn a street at a time.', at: [0, 10.8, 11.8] },
    { label: 'Home over the shop', note: 'The owner’s family lived on the two upper floors, with washing and pot plants on the balconies at the back.', at: [-4, 7.4, 0.0] },
    { label: 'Blade signs', note: 'Lit signs stand out edge-on above the roof, one to a shop, each in its own colour. The strokes here are not real writing.', at: [-7.0, 8.0, 12.5] },
    { label: 'Roller shutters', note: 'Every front closes with a steel shutter. A street where they stay down by day is called a “shutter street”.', at: [-4.8, 3.2, 11.9] },
  ],
  influences: ['convenience-store'],
  build(b) {
    // ---- the choices of this row: widths, colours, trades, marks
    const v = b.variant;
    const widths = [[6.0, 4.4, 5.2, 4.4, 6.0], [5.0, 5.2, 4.6, 5.2, 6.0], [5.6, 4.6, 4.6, 5.4, 5.8]][v % 3];
    const skins = [P.tileWhite, P.kawaraBrown, P.danchiCream, P.voletBleu, P.tileMosaic, P.pinkWash, P.shanghaiPlaster, P.tileBrownMansion, P.voletVert, P.sidingBeige];
    const so = v === 0 ? 0 : Math.floor(b.rand() * skins.length);
    const signs = [P.cladRed, P.doorYellow, P.cladBlue, P.cladGreen, P.white, P.brickOrange];
    const go = v === 0 ? 0 : Math.floor(b.rand() * signs.length);
    const first: Trade[] = v % 2 ? ['clothes', 'greens', 'radio', 'shoes', 'books'] : ['greens', 'clothes', 'shoes', 'radio', 'books'];
    const seed = Math.floor(b.rand() * 90);
    const xs: number[] = [];
    let run = -13;
    for (const w of widths) {
      xs.push(run + w / 2);
      run += w;
    }
    const late98 = b.since(1998);
    const late12 = b.since(2012);
    const shut = (i: number) => (i === 1 && late98) || (i === 3 && late12);

    // ---- the blocks: side walls, floors and back; each front its own skin
    const grey = P.mortarGrey;
    b.box(25.9, 0.12, 24.4, tint(P.concrete, -0.03), { at: [0, 0, -0.7], ...j });
    b.box(25.96, TOP - G, ZF - ZB - 0.2, grey, { at: [0, G, (ZF + ZB) / 2 - 0.1] });
    b.box(25.96, G, ZF - ZB - 1.7, grey, { at: [0, 0, (ZF - 1.7 + ZB) / 2] });
    b.box(25.96, 0.08, ZF - ZB - 0.3, P.concreteDark, { at: [0, TOP, (ZF + ZB) / 2] });
    b.box(25.96, 0.6, 0.2, grey, { at: [0, TOP, ZB + 0.1] });
    b.sym((s) => b.box(0.2, 0.6, ZF - ZB, grey, { at: [s * 12.88, TOP, (ZF + ZB) / 2] }));
    let edge = -13;
    widths.forEach((w, i) => {
      const x = xs[i];
      const skin = skins[(so + [0, 3, 6, 9, 5][i]) % skins.length];
      const par = [1.15, 0.8, 1.3, 0.95, 1.1][i];
      b.box(w - 0.04, TOP - G + par, 0.24, skin, { at: [x, G, ZF - 0.02] });
      b.box(w - 0.04, 0.1, 0.4, tint(skin, 0.05), { at: [x, TOP + par, ZF - 0.02] });
      // the party wall between shops, down to the ground
      if (i) b.box(0.3, G, 1.75, P.concrete, { at: [edge, 0, ZF - 0.85] });
      edge += w;
      // the two upper floors, windows of five makes
      for (let f = 0; f < 2; f++) {
        const y = G + f * F + 1.05;
        const z = ZF + 0.1;
        if (i === 0) for (const k of [-1, 0, 1]) b.window(1.5, 1.35, { at: [x + k * 1.75, y, z], frame: P.steel, bars: [2, 1], border: 0.06 });
        else if (i === 1) {
          b.window(w - 0.9, 1.3, { at: [x, y, z], frame: P.aluminium, bars: [4, 1], border: 0.06 });
          b.box(w - 0.5, 0.12, 0.5, tint(skin, 0.06), { at: [x, y - 0.16, ZF + 0.3] });
        } else if (i === 2) {
          for (const k of [-1, 1]) b.window(1.55, 1.7, { at: [x + k * 1.15, y - 0.25, z], frame: P.white, bars: [2, 1], border: 0.07 });
          b.box(0.34, F + 0.02, 0.36, tint(skin, -0.08), { at: [x, G + f * F, ZF + 0.18] });
        } else if (i === 3) b.window(w - 1.2, 1.55, { at: [x, y - 0.1, z], frame: P.steel, bars: [3, 1], border: 0.06 });
        else {
          b.window(3.6, 1.35, { at: [x - 0.75, y, z], frame: P.aluminium, bars: [4, 1], border: 0.06 });
          b.window(0.9, 0.9, { at: [x + 2.0, y + 0.25, z], frame: P.aluminium, border: 0.06 });
        }
      }
      // upright fins of precast concrete screen on one front
      if (i === 3) for (let k = 0; k < 7; k++) b.box(0.07, 2 * F - 0.4, 0.3, P.white, { at: [x - w / 2 + 0.5 + (k * (w - 1)) / 6, G + 0.35, ZF + 0.24] });
      // the shop room: dark, with a floor and a lit ceiling when open
      b.box(w - 0.3, 0.14, 1.7, P.concreteWhite, { at: [x, 0, ZF - 0.85], ...j });
      b.box(w - 0.04, G - 2.86, 0.22, tint(skin, -0.06), { at: [x, 2.86, ZF - 0.03] });
    });

    // ---- the back: galleries along the upper floors, doors, washing, the outside stair, sheds, tanks
    for (let f = 0; f < 2; f++) {
      const y = G + f * F;
      b.box(25.6, 0.14, 1.2, P.concrete, { at: [0, y, ZB - 0.6] });
      b.box(25.6, 0.06, 0.06, P.steel, { at: [0, y + 1.1, ZB - 1.15] });
      b.box(25.6, 0.7, 0.05, tint(P.totanBlue, 0.12), { at: [0, y + 0.3, ZB - 1.15] });
      xs.forEach((x, i) => {
        b.panel(0.85, 1.95, [P.totanBlue, P.steel, P.totanRed, P.steel, P.voletVert][i], { at: [x - 1.2, y + 0.14, ZB], facing: '-z' });
        b.window(1.9, 1.75, { at: [x + 0.7, y + 0.3, ZB], facing: '-z', frame: P.aluminium, bars: [2, 1], border: 0.06 });
        if ((i + f) % 2 === 0) {
          b.box(2.4, 0.04, 0.04, P.bamboo, { at: [x + 0.4, y + 2.0, ZB - 0.95] });
          b.loose(() => { for (let k = 0; k < 4; k++) b.box(0.46, 0.7 + (k % 2) * 0.2, 0.03, [P.white, P.voletBleu, P.pinkWash, P.cream][k], { at: [x - 0.45 + k * 0.56, y + 1.1, ZB - 0.95] }); });
        }
      });
    }
    for (const x of [-12.7, -6.4, 0, 6.4, 12.7]) b.box(0.2, G + F, 0.2, P.concrete, { at: [x, 0, ZB - 1.05] });
    for (let f = 0; f < 2; f++) b.beam([f ? 9.2 : 12.2, f ? G + 0.1 : 0.1, ZB - 1.75], [f ? 12.2 : 9.2, G + f * F, ZB - 1.75], 0.95, 0.16, P.steel);
    b.box(4.0, 0.12, 1.0, P.steel, { at: [10.8, G + F, ZB - 1.7] });
    b.box(1.4, 0.12, 1.0, P.steel, { at: [8.6, G, ZB - 1.7] });
    xs.forEach((x, i) => {
      if (i < 4) {
        b.box(widths[i] - 0.8, 2.6, 4.0, [P.mortarGrey, P.totanRust, P.sidingBeige, P.totanBlue][i], { at: [x, 0, ZB - 3.3 - (i % 2) * 0.4] });
        b.shed(widths[i] - 0.4, 4.4, 0.7, [P.totanRust, P.totanBlue, P.ibushiTileOld, P.totanRed][i], { at: [x, 2.6, ZB - 3.3 - (i % 2) * 0.4], high: '+z' });
        b.panel(0.9, 1.9, P.steel, { at: [x - 0.8, 0.12, ZB - 5.3 - (i % 2) * 0.4], facing: '-z' });
        b.window(1.1, 0.9, { at: [x + 0.7, 1.1, ZB - 5.3 - (i % 2) * 0.4], facing: '-z', frame: P.aluminium });
      }
      b.cyl(0.75, 1.25, i % 2 ? P.voletBleu : P.cream, { at: [x, TOP + 0.55, 4.2], segs: 8 });
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5]] as const) b.box(0.08, 0.5, 0.08, P.steel, { at: [x + dx, TOP + 0.08, 4.2 + dz] });
      b.box(1.9, 2.1, 2.2, grey, { at: [x + (i % 2 ? 0.8 : -0.8), TOP + 0.08, 7.6] });
      // a television aerial
      b.box(0.05, 2.4, 0.05, P.steel, { at: [x - 1.4, TOP + 0.1, 2.0] });
      for (let k = 0; k < 2; k++) b.box(0.9 - k * 0.25, 0.03, 0.03, P.steel, { at: [x - 1.4, TOP + 2.0 + k * 0.25, 2.0] });
    });
    // the yard behind: a lane, a van, gas bottles, a block wall
    b.box(25.6, 1.4, 0.15, P.concreteDark, { at: [0, 0.12, -12.7] });
    keiTruck(b, P.white, [-7.5, 0.12, -9.6], Math.PI / 2, { load: P.pine });
    b.loose(() => { for (const x of [-10.6, 1.2]) for (const k of [0, 1]) b.cyl(0.16, 1.05, P.steel, { at: [x + k * 0.38, 0.12, ZB - 1.4], segs: 7 }); });
    b.loose(() => { for (let i = 0; i < 3; i++) b.box(0.6, 0.35, 0.45, P.doorYellow, { at: [2.6, 0.12 + i * 0.35, -6.6] }); });
    utilityPole(b, 'concrete', [0.4, 0, -12.0], Math.PI / 2, { transformer: true });

    // ================================================================ what the years change
    // ---- shops open and shut, their names over the front, their blade signs above the roof
    xs.forEach((x, i) => {
      const w = widths[i];
      const c = signs[(go + i) % signs.length];
      const mark: Mark = MARKS[(go + i) % MARKS.length];
      const closed = shut(i);
      const now: Trade = late12 ? (i === 0 ? 'cafe' : i === 2 ? 'cycles' : i === 4 ? (v % 3 === 0 ? 'store' : 'chemist') : first[i]) : first[i];
      const cw = w - 0.36;
      b.box(cw, 0.22, 0.3, P.steel, { at: [x, 2.72, ZF + 0.02], ...j }); // the shutter's box
      if (closed) {
        shutter(b, x, cw, i === 1 ? P.voletBleu : P.sidingGrey, i === 1 ? 1 : 0);
      } else {
        if (now !== 'cafe' && now !== 'store') {
          b.box(cw, 2.6, 0.05, tint(P.cream, -0.06), { at: [x, 0.14, ZF - 1.64], ...j, glow: true });
          for (const k of [-1, 1]) b.box(1.3, 0.05, 0.12, TUBE, { at: [x + k * 1.05, 2.72, ZF - 0.9], ...j, glow: true });
        }
        trade(b, now, x, w, c);
      }
      // the name board, a lit box; a dead shop keeps its board unlit
      const store = now === 'store';
      const board = store ? P.white : closed && late12 ? tint(c, 0.12) : c;
      const ink = board === P.white || c === P.doorYellow ? P.doorBlue : P.white;
      b.box(w - 0.5, 0.72, 0.14, board, { at: [x, 3.02, ZF + 0.14], ...j, glow: closed ? false : true });
      if (store) {
        b.box(w - 0.5, 0.17, 0.03, P.cladBlue, { at: [x, 3.1, ZF + 0.22], ...j, glow: true });
        b.box(w - 0.5, 0.17, 0.03, P.doorYellow, { at: [x, 3.5, ZF + 0.22], ...j, glow: true });
      } else {
        shopMark(b, mark, 0.46, ink, { at: [x - w / 2 + 0.75, 3.38, ZF + 0.22] });
        strokes(b, w - 2.2, 0.5, ink, seed + i, { at: [x + 0.4, 3.13, ZF + 0.22], n: Math.round(w - 1.5) });
      }
      // the blade sign, above the arcade roof
      const bx = x - w / 2 + 0.34;
      if (!(late12 && i === 3)) {
        const bh = [3.3, 2.5, 3.8, 2.8, 3.3][i];
        const by = 6.1 + (i % 2) * 0.35;
        const bc = store ? P.white : c;
        b.box(0.24, bh, 0.95, bc, { at: [bx, by, ZF + 0.68], ...j, glow: !closed });
        for (const yy of [by + 0.3, by + bh - 0.4]) b.box(0.06, 0.06, 0.3, P.steel, { at: [bx, yy, ZF + 0.18], ...j });
        for (const f of ['+x', '-x'] as const) strokes(b, 0.8, bh * 0.86, bc === P.white || bc === P.doorYellow ? P.doorBlue : P.white, seed + i + 20, { at: [bx + (f === '+x' ? 0.12 : -0.12), by + bh * 0.07, ZF + 0.68], facing: f, n: Math.round(bh / 0.8), vertical: true });
        // neon tubes round the edge of the old signs
        if (!late98 && i % 2 === 0) for (const k of [-1, 1]) b.box(0.05, bh, 0.05, i === 2 ? P.neonBlue : P.neonRed, { at: [bx, by, ZF + 0.68 + k * 0.5], ...j });
      }
    });

    // ---- the roof over the pavement
    b.box(26, 0.13, EDGE - ZF - 0.1, late98 ? P.brickBuff : P.concrete, { at: [0, 0, (ZF + EDGE) / 2 - 0.05], ...j });
    if (late98) {
      for (let k = 0; k < 13; k++) b.box(0.9, 0.012, 0.9, k % 2 ? P.brickRed : P.voletBleu, { at: [-12 + k * 2, 0.13, 13.4], rotY: Math.PI / 4, ...j });
    } else for (let k = 0; k < 13; k++) b.box(0.03, 0.01, EDGE - ZF - 0.1, P.concreteDark, { at: [-12 + k * 2, 0.13, (ZF + EDGE) / 2 - 0.05], ...j });
    b.box(26, 0.16, 0.18, P.granite, { at: [0, 0, EDGE - 0.09], ...j });
    const posts = [-9.75, -3.25, 3.25, 9.75];
    if (!late98) {
      const steel = P.totanBlue;
      for (const x of posts) {
        b.cyl(0.08, 4.35, steel, { at: [x, 0.1, POST], segs: 7, ...j });
        b.beam([x, 4.4, POST + 0.3], [x, 4.95, ZF + 0.1], 0.1, 0.16, steel, j);
        b.beam([x, 3.5, POST], [x, 4.42, POST - 1.1], 0.06, 0.06, steel, j);
        // a loudspeaker, and a spray of plastic flowers on a bracket
        b.cone(0.17, 0.3, P.sidingGrey, { at: [x, 3.55, POST - 0.2], rot: [Math.PI / 2.4, 0, 0], segs: 7, ...j });
        b.loose(() => { for (let k = 0; k < 6; k++) b.box(0.17, 0.17, 0.17, [P.pinkWash, P.cladRed, P.doorYellow][k % 3], { at: [x + Math.sin(k * 1.05) * 0.3, 2.65 + Math.cos(k * 1.05) * 0.26, POST - 0.1], rot: [k, k, 0], ...j }); });
      }
      for (const x of [-13 + 0.05, 13 - 0.05, -6.5, 0, 6.5]) b.beam([x, 4.4, POST + 0.3], [x, 4.95, ZF + 0.1], 0.07, 0.12, steel, j);
      // corrugated plastic in sheets of two tints, yellowed; the ribs run down the slope
      const slope = Math.atan2(0.55, POST + 0.3 - ZF - 0.1);
      const L = Math.hypot(0.55, POST + 0.3 - ZF - 0.1) + 0.2;
      for (let k = 0; k < 8; k++) b.box(3.22, 0.04, L, k % 2 ? 0xc4d9cd : 0xd8dcc0, { at: [-13 + 3.25 * (k + 0.5), 4.76, (ZF + POST) / 2 + 0.18], rot: [slope, 0, 0], ...j });
      for (let k = 0; k <= 24; k++) b.box(0.08, 0.05, L, 0xb4c7ba, { at: [-12.9 + k * 1.075, 4.79, (ZF + POST) / 2 + 0.18], rot: [slope, 0, 0], ...j });
      // the fascia along the kerb with painted diamonds and the name of the street in lights
      b.box(26, 0.42, 0.08, P.cream, { at: [0, 4.12, EDGE - 0.06], ...j });
      b.loose(() => { for (let k = 0; k < 16; k++) b.box(0.26, 0.26, 0.02, k % 2 ? P.cladRed : P.doorYellow, { at: [-12.19 + k * 1.625, 4.16, EDGE - 0.015], rot: [0, 0, Math.PI / 4], ...j }); });
      b.box(5.0, 0.95, 0.12, P.doorBlue, { at: [0, 4.6, EDGE - 0.06], ...j });
      strokes(b, 4.4, 0.75, P.neonRed, 7, { at: [0, 4.7, EDGE + 0.01], n: 5, weight: 0.15 });
      for (const y of [4.62, 5.48]) b.box(4.9, 0.05, 0.04, P.neonBlue, { at: [0, y, EDGE + 0.01], ...j });
    } else {
      const steel = P.white;
      const n = 6;
      const arc = (t: number): [number, number] => [ZF + 0.1 + (EDGE - ZF - 0.1) * Math.sin((t * Math.PI) / 2), 4.35 + 1.05 * Math.cos((t * Math.PI) / 2)];
      for (const x of posts) {
        b.cyl(0.11, 4.4, steel, { at: [x, 0.1, POST], segs: 8, ...j });
        b.cyl(0.2, 0.5, P.cladBlue, { at: [x, 0.1, POST], segs: 8, ...j });
        b.beam([x, 4.0, POST], [x, 4.95, ZF + 0.15], 0.07, 0.07, steel, j);
        b.box(0.05, 1.5, 0.55, P.cladBlue, { at: [x + 0.35, 2.7, POST], ...j });
        b.box(0.055, 0.3, 0.4, P.white, { at: [x + 0.35, 3.3, POST], ...j });
        b.box(0.5, 0.05, 0.05, steel, { at: [x + 0.2, 4.2, POST], ...j });
      }
      for (let k = 0; k <= 8; k++) {
        const x = -12.95 + k * 3.2375;
        for (let t = 0; t < n; t++) {
          const [z0, y0] = arc(t / n);
          const [z1, y1] = arc((t + 1) / n);
          b.beam([x, y0, z0], [x, y1, z1], 0.08, 0.12, steel, j);
        }
      }
      for (let t = 0; t < n; t++) {
        const [z0, y0] = arc(t / n);
        const [z1, y1] = arc((t + 1) / n);
        b.beam([0, y0 + 0.07, z0], [0, y1 + 0.07, z1], 26, 0.03, t % 2 ? 0xd3e4ea : 0xc6dce5, j);
      }
      b.box(26, 0.3, 0.1, steel, { at: [0, 4.2, EDGE - 0.05], ...j });
      b.box(26, 0.08, 0.02, P.cladBlue, { at: [0, 4.3, EDGE + 0.01], ...j });
    }
    // lamps under the roof: pairs of white tubes, and their light on the pavement
    for (let k = 0; k < 8; k++) {
      const dead = late12 && (k === 2 || k === 5);
      b.box(1.35, 0.07, 0.2, dead ? P.sidingGrey : TUBE, { at: [-13 + 3.25 * (k + 0.5), late98 ? 4.62 : 4.42, 13.5], ...j, glow: !dead });
      if (k % 2 === 0) b.light([-13 + 3.25 * (k + 1), 0.1, 13.6], 5, 0xcfdcf0);
    }
    // ---- on the pavement
    if (late12) {
      vendingMachine(b, P.vendingRed, [xs[4] + widths[4] / 2 - 0.75, 0.13, ZF + 0.62], 0);
      vendingMachine(b, P.white, [xs[3] - 0.6, 0.13, ZF + 0.5], 0);
      vendingMachine(b, P.totanBlue, [xs[3] + 0.5, 0.13, ZF + 0.5], 0);
    } else {
      for (const x of [xs[1] + 2.0, xs[3] + 2.0]) bicycle(b, [x, 0.13, 14.0], 0.15, x < 0 ? P.black : P.cladRed);
      b.box(0.7, 1.2, 0.05, P.white, { at: [xs[2] + 1.9, 0.13, 13.5], rot: [-0.15, 0.4, 0], ...j });
    }

    b.collider(26, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(21, 4.6, { at: [-2.6, 0, ZB - 3.5] });
  },
};
