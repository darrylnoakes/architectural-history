import { P, car, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { arc, bicycle, lantern, nobori, prism, stander } from './shared';

/*
 * A provincial picture house of the 1930s: a concrete front in cream tile with one rounded corner and a
 * tall fin of neon, and behind it a plain timber hall for 500 under a sheet-metal roof. A yard at the left
 * takes a second, smaller screen in 1958. Signs are neon lines, discs and bars, never writing.
 */

const XL = -6.2; // left end of the front block
const XR = 11.4; // right end
const ZF = 11.0; // street front
const ZH = 5.0; // back of the front block, where the hall begins
const ZB = -13.4; // back of the hall
const R = 4.6; // the rounded corner
const FH = 8.6; // height of the front
const HX0 = -5.8;
const HX1 = 11.0;
const HH = 6.6; // eaves of the hall
const CAN = 3.35; // underside of the canopy

/** The plan of the front block, or a skin `o` proud of it, along the street and round the corner. */
const front = (o: number): [number, number][] => arc(XR - R, ZF - R, R + o, Math.PI / 2, 0, 9);

export const cinema: BuildingDef = {
  id: 'cinema',
  name: 'Streamlined cinema',
  style: 'Interwar modern (streamlined)',
  date: '1936',
  summary:
    'A picture house built after sound had arrived and put the benshi out of work. The street front is reinforced concrete in cream tile, with a corner rounded like a ship, bands of window and a fin of neon that can be seen from the station: modern life, for the price of a ticket. ' +
    'Behind it is a cheap timber hall for about 500, because nobody looks at the back of a cinema. ' +
    'Cinema-going in Japan reached its height in 1958, when over 1,100 million tickets were sold, about twelve for every person in the country; five years later television had more than halved it.',
  materials: ['reinforced concrete', 'cream and brown tile', 'steel windows', 'neon tube', 'timber hall in cement render', 'sheet metal'],
  modelledOn: 'No single building: the front follows the manner of small-town cinemas of the 1930s all over Japan. The changes of 1958, 1984 and 2010 are typical ones, not the record of a real cinema.',
  revisions: [
    {
      year: 1958,
      note: 'The peak year. A second screen has been built in the yard for a rival studio’s films, a big new sign of neon and light bulbs stands on the roof, and the hall takes three full houses on a Sunday.',
    },
    {
      year: 1984,
      note: 'One screen left. The small hall is shuttered and the rooftop sign has been taken down as unsafe; the tubes on the fin no longer light. Video recorders are spreading into homes.',
    },
    {
      year: 2010,
      note: 'Closed by its owner and reopened by a volunteer group, who sell the tickets, sweep the floor and choose the films. The fin is lit again, the small hall is a café, and a ramp leads to the door.',
    },
  ],
  lookFor: [
    { label: 'Rounded corner', note: 'Tile and window bands sweep round the corner without a break, the mark of the streamlined style borrowed from ships, trains and aircraft.', at: [10.6, 6.0, 10.2] },
    { label: 'Neon fin', note: 'A blade of concrete stands out from the wall to be read from up and down the street; neon came to Japanese shop fronts in the later 1920s.', at: [-4.6, 10.6, 12.9] },
    { label: 'Canopy', note: 'A thin concrete slab carried on nothing visible, with lamps beneath, shelters the queue.', at: [3.0, 3.8, 12.9] },
    { label: 'Poster cases', note: 'Coloured posters, changed with the programme, showed the stars as the black-and-white films could not.', at: [6.0, 1.7, 11.2] },
    { label: 'Timber hall', note: 'The auditorium is a rendered timber shed with a sheet-metal roof and no windows, hidden from the street by the front.', at: [11.2, 5.4, -4.0] },
  ],
  build(b) {
    const cream = b.pick([P.danchiCream, tint(P.danchiCream, 0.03), P.faience]);
    const base = b.pick([P.tileBrownMansion, P.brickDark]);
    const trim = P.concreteWhite;
    const render = b.pick([P.mortarGrey, P.cementRender]);
    const steel = P.steel;

    // ================================================= the hall behind
    const hx = (HX0 + HX1) / 2;
    const hw = HX1 - HX0;
    const hz = (ZH + ZB) / 2;
    const hd = ZH - ZB;
    b.box(hw + 0.2, 0.4, hd + 0.1, P.concrete, { at: [hx, 0, hz] });
    b.box(hw, HH, hd, render, { at: [hx, 0, hz] });
    b.gable(hw, hd, 3.0, P.totanRust, { at: [hx, HH, hz], ridge: 'z', overhang: 0.4, thick: 0.1, wall: render });
    for (let i = 0; i <= 8; i++) b.sym((s) => {
      const z = ZB + 0.6 + (i * (hd - 1.4)) / 8;
      b.beam([hx, HH + 3.16, z], [hx + s * (hw / 2 + 0.36), HH + 0.02, z], 0.07, 0.07, tint(P.totanRust, -0.06), { jitter: false });
    });
    for (const z of [-9, -3]) b.cyl(0.42, 0.9, P.zinc, { at: [hx, HH + 3.0, z], segs: 8 });
    for (const s of [1, -1] as const) {
      const f = s > 0 ? '+x' : '-x';
      const wx = s > 0 ? HX1 : HX0;
      for (const z of [-10.6, -7.2, -3.8, -0.4, 3.0]) b.box(0.16, HH, 0.3, tint(render, -0.06), { at: [wx + s * 0.06, 0, z] });
      for (const z of [-9, 1.4]) b.panel(1.5, 2.1, P.doorGreen, { at: [wx, 0.4, z], facing: f });
      for (const z of [-9, 1.4]) b.panel(0.6, 0.22, P.glazeGreen, { at: [wx, 2.65, z], facing: f, glow: true });
      for (const z of [-5.5, -2.1]) b.window(1.2, 0.6, { at: [wx, 5.2, z], facing: f, frame: steel, glass: P.black });
    }
    // the back: the screen wall blind, a lean-to for coal and lavatories, a ladder
    b.panel(1.2, 2.0, P.doorGreen, { at: [7.6, 0.4, ZB], facing: '-z' });
    b.box(5.2, 2.5, 1.1, render, { at: [-2.4, 0, ZB - 0.55] });
    b.shed(5.4, 1.3, 0.4, P.totanRust, { at: [-2.4, 2.5, ZB - 0.6], high: '+z' });
    for (const x of [-4, -2.4, -0.8]) b.window(0.6, 0.5, { at: [x, 1.6, ZB - 1.1], facing: '-z', frame: steel });
    for (const x of [2.6, 7.0]) b.box(0.3, HH, 0.16, tint(render, -0.06), { at: [x, 0, ZB - 0.06] });

    // ================================================= the front block, its corner rounded
    const plan: [number, number][] = [[XL, ZH], [XL, ZF], ...front(0), [XR, ZH]];
    prism(b, plan, 0, FH, cream, { jitter: false });
    const ring = (o: number, y: number, h: number, c: number, x0 = XL, g?: boolean) =>
      prism(b, [[x0, ZF - 0.4], [x0, ZF + o], ...front(o), [XR + o, ZH + 0.1], [XR - 0.3, ZH + 0.1], ...front(-0.3).reverse()], y, h, c, { jitter: false, glow: g });
    ring(0.05, 0, 0.9, base);
    ring(0.16, FH - 0.25, 0.4, trim);
    prism(b, [[XL + 0.4, ZH + 0.4], [XL + 0.4, ZF - 0.4], ...front(-0.4), [XR - 0.4, ZH + 0.4]], FH + 0.0, 0.05, P.asphalt, { jitter: false });
    for (const y of [4.55, 6.5]) {
      ring(0.09, y - 0.18, 0.18, trim, -3.2);
      ring(0.09, y + 1.05, 0.18, trim, -3.2);
      // the band of windows, pane by pane so that some are lit
      for (let i = 0; i < 6; i++) b.box(1.45, 1.05, 0.1, P.windowDark, { at: [-2.4 + i * 1.56, y, ZF + 0.01], jitter: false });
      const pts = front(0.02);
      for (let i = 0; i < 9; i++) {
        const [xa, za] = pts[i];
        const [xb, zb] = pts[i + 1];
        const len = Math.hypot(xb - xa, zb - za);
        const ang = -Math.atan2(zb - za, xb - xa);
        b.box(len - 0.1, 1.05, 0.1, P.windowDark, { at: [(xa + xb) / 2, y, (za + zb) / 2], rotY: ang, jitter: false });
      }
    }
    b.box(3.2, 1.6, 2.6, tint(cream, -0.04), { at: [6.0, FH, 7.0] }); // the projection box and stair head
    b.window(1.0, 0.9, { at: [6.0, FH + 0.4, 8.3], facing: '+z', frame: steel });
    b.cyl(0.25, 1.4, P.zinc, { at: [3.6, FH, 6.4], segs: 7 });
    for (const x of [XL]) for (const y of [1.6, 4.8, 6.7]) b.window(1.0, 1.0, { at: [x, y, 8.0], facing: '-x', frame: steel });

    // the entrance: glazed doors in a tiled recess, the ticket window, poster cases round the corner
    b.box(8.0, 2.6, 0.1, P.timberBlack, { at: [0.6, 0.2, ZF + 0.02], jitter: false });
    for (let i = 0; i < 4; i++) {
      const x = -1.5 + i * 1.4;
      b.window(1.25, 2.35, { at: [x, 0.25, ZF + 0.05], facing: '+z', frame: P.keyaki, border: 0.12, glass: P.windowDark, bars: [1, 2] });
    }
    b.box(9.0, 0.22, 1.3, base, { at: [0.4, 0, ZF + 0.6] });
    b.window(1.0, 0.9, { at: [4.0, 1.15, ZF + 0.05], facing: '+z', frame: P.gold, glass: P.windowLit, border: 0.1 });

    // the canopy, following the curve
    const canopy = (o: number, y: number, h: number, c: number) =>
      prism(b, [[-3.0, ZF], [-3.0, ZF + o], ...front(o), [XR + o, 5.4], [XR, 5.4], ...front(0).reverse()], y, h, c, { jitter: false });
    canopy(1.9, CAN, 0.3, trim);
    canopy(1.96, CAN + 0.1, 0.1, P.cladRed);
    for (const x of [-1.6, 1.0, 3.6, 6.2]) {
      b.cyl(0.2, 0.08, P.windowLit, { at: [x, CAN - 0.08, ZF + 1.0], segs: 8, jitter: false });
      b.light([x, 0, ZF + 1.1], 3.2, 0xffe2b0);
    }
    b.cyl(0.2, 0.08, P.windowLit, { at: [10.7, CAN - 0.08, 10.3], segs: 8, jitter: false });

    // the fin
    b.box(0.6, 13.4, 2.5, cream, { at: [-4.6, 0, ZF + 0.55], jitter: false });
    b.box(0.72, 0.9, 2.62, base, { at: [-4.6, 0, ZF + 0.55] });
    b.box(0.7, 0.2, 2.6, trim, { at: [-4.6, 13.4, ZF + 0.55] });
    b.cyl(0.05, 2.2, steel, { at: [-4.6, 13.6, ZF + 0.2], segs: 4 });

    // ================================================= the yard and street
    b.box(29.4, 0.06, 3.9, P.paving, { at: [0, 0, 12.85], jitter: false });
    b.collider(hw, hd, { at: [hx, 0, hz] });
    b.collider(XR - XL, ZF - ZH, { at: [(XL + XR) / 2, 0, (ZF + ZH) / 2] });
    b.box(8.6, 0.05, 25.6, P.gravel, { at: [-10.1, 0, -1.9], jitter: false });
    b.box(0.12, 1.7, 26.6, P.sugiBoard, { at: [-14.3, 0, -0.2] });
    b.box(20, 1.7, 0.12, P.sugiBoard, { at: [-4.4, 0, -14.8] });

    signs(b, cream, trim);
  },
};

/** Everything that changes with the revisions: the fin's tubes, posters, the yard, the second hall. Built last. */
function signs(b: Builder, cream: number, trim: number): void {
  const J = { jitter: false as const };
  const boom = b.since(1958) && !b.since(1984);
  const slump = b.since(1984) && !b.since(2010);
  const saved = b.since(2010);
  const lit = !slump;

  // the tubes on both faces of the fin: a column of discs between two lines, and an arrow of bars to the door
  const dead = { glow: false, ...J };
  const tube = (w: number, h: number, d: number, c: number, at: [number, number, number]) => b.box(w, h, d, lit ? c : P.concreteDark, { at, ...(lit ? J : dead) });
  b.sym((s) => {
    const x = -4.6 + s * 0.33;
    for (const z of [ZF - 0.3, ZF + 1.5]) tube(0.06, 8.6, 0.08, P.neonBlue, [x, 4.2, z]);
    tube(0.06, 0.08, 1.88, P.neonBlue, [x, 12.8, ZF + 0.6]);
    for (let i = 0; i < 5; i++) {
      const y = 11.8 - i * 1.55;
      b.cyl(0.52, 0.07, lit ? (i % 2 ? P.windowLit : P.neonRed) : P.concreteDark, { at: [-4.6 + s * 0.3, y, ZF + 0.6], rot: [0, 0, (-s * Math.PI) / 2], segs: 12, ...(lit ? J : dead) });
      b.cyl(0.3, 0.09, cream, { at: [-4.6 + s * 0.3, y, ZF + 0.6], rot: [0, 0, (-s * Math.PI) / 2], segs: 10, ...J });
    }
  });
  for (let i = 0; i < 4; i++) tube(0.34, 0.1, 0.06, P.neonRed, [-4.6, 5.0 + i * 2.2, ZF + 1.83]);
  if (lit) b.light([-4.6, 0, ZF + 1.8], 4.5, 0xff9a8a);
  // a line of tube along the canopy's edge
  if (lit) prism(b, [[-3.0, ZF + 1.8], [-3.0, ZF + 1.92], ...front(1.92), [XR + 1.92, 5.4], [XR + 1.8, 5.4], ...front(1.8).reverse()], CAN + 0.31, 0.07, P.neonRed, J);

  // posters: panels of plain colour with a face and a disc
  const sets = saved
    ? [P.giyofuBlue, P.shikkui, P.moss, P.sidingGrey]
    : slump
      ? [tint(P.bengara, 0.15), P.sidingGrey, tint(P.cladBlue, 0.1), P.mortarGrey]
      : [P.cladRed, P.cladYellow, P.cladBlue, P.glazeGreen];
  const poster = (x: number, y: number, z: number, w: number, h: number, c: number, rotY = 0) => {
    b.group({ at: [x, y, z], rotY }, () => {
      b.box(w + 0.16, h + 0.16, 0.08, P.keyaki, { at: [0, -0.08, 0.02], ...J });
      b.box(w, h, 0.1, c, { at: [0, 0, 0.03], ...J });
      b.panel(w * 0.52, w * 0.52, tint(P.pinkWash, 0.05), { at: [-w * 0.1, h * 0.42, 0.08], shape: 'circle', depth: 0.02, ...J });
      b.box(w * 0.66, h * 0.3, 0.02, mix(c, P.black, 0.55), { at: [-w * 0.08, h * 0.06, 0.09], ...J });
      b.box(w * 0.13, h * 0.8, 0.02, P.shikkui, { at: [w * 0.36, h * 0.1, 0.09], ...J });
    });
  };
  poster(5.6, 1.0, ZF + 0.04, 1.2, 1.75, sets[0]);
  const pts = arc(XR - R, ZF - R, R + 0.05, Math.PI / 2 - 0.35, 0.25, 2);
  pts.forEach(([x, z], i) => poster(x, 1.0, z, 1.2, 1.75, sets[i + 1], Math.atan2(x - (XR - R), z - (ZF - R))));
  // the big painted board over the canopy: this week's film
  if (!saved) {
    b.box(4.4, 2.1, 0.12, P.timberBlack, { at: [0.6, 4.35, ZF + 1.7], ...J });
    b.box(4.2, 1.9, 0.14, sets[2], { at: [0.6, 4.45, ZF + 1.72], ...J });
    for (const [x, c] of [[-0.6, P.cladYellow], [1.5, P.cladRed]] as const) {
      b.panel(0.95, 0.95, tint(P.pinkWash, 0.04), { at: [x, 5.1, ZF + 1.79], shape: 'circle', depth: 0.03, ...J });
      b.box(1.3, 0.62, 0.05, slump ? tint(c, -0.1) : c, { at: [x, 4.47, ZF + 1.81], ...J });
      b.box(0.8, 0.22, 0.04, P.black, { at: [x, 5.86, ZF + 1.82], ...J });
    }
    b.sym((s) => b.box(0.08, 0.9, 0.08, P.steel, { at: [0.6 + s * 1.9, 3.6, ZF + 1.6], ...J }));
  }

  if (!b.since(1958)) {
    // the yard: bicycles in a lean-to, a hoarding of handbills, a willow
    b.box(5.6, 0.1, 1.8, P.totanRust, { at: [-10.6, 2.1, -2.0], rot: [0.12, 0, 0], ...J });
    for (const x of [-13.2, -10.6, -8.0]) for (const z of [-2.7, -1.3]) b.box(0.1, 2.1, 0.1, P.sugiBoard, { at: [x, 0, z], ...J });
    for (let i = 0; i < 6; i++) bicycle(b, [-12.6 + i * 0.85, 0.05, -1.7], Math.PI / 2 + 0.1, i % 3 ? P.black : P.doorGreen);
    b.box(6.6, 1.7, 0.12, P.sugiBoard, { at: [-10.8, 0, ZF - 0.4], ...J });
    for (let i = 0; i < 4; i++) poster(-13.0 + i * 1.45, 0.45, ZF - 0.34, 0.85, 1.1, sets[(i + 1) % 4]);
    b.tree(6, { at: [-11.6, 0, 4.6], color: P.leaf });
    for (const [x, z] of [[-1.2, 13.2], [0.4, 13.6], [2.2, 13.0]] as const) stander(b, [x, 0.05, z], P.norenIndigo);
    return;
  }

  // ---- 1958: the second screen, a concrete-fronted box in the yard
  const ax = -10.4;
  b.box(7.0, 6.2, 20, P.mortarGrey, { at: [ax, 0, 0.6], ...J });
  b.box(7.2, 0.25, 20.2, tint(P.asphalt, 0.05), { at: [ax, 6.2, 0.6], ...J });
  b.box(7.0, 7.0, 0.5, tint(P.giyofuBlue, -0.02), { at: [ax, 0, 10.8], ...J });
  for (let i = 0; i < 7; i++) b.box(0.12, 3.0, 0.14, trim, { at: [ax - 3 + i, 3.7, 11.1], ...J });
  b.box(6.4, 0.24, 1.7, trim, { at: [ax, 3.1, 11.8], ...J });
  b.panel(1.2, 2.0, P.doorGreen, { at: [ax - 3.5, 0, -6.0], facing: '-x', ...J });
  b.panel(1.2, 2.0, P.doorGreen, { at: [ax, 0, -9.4], facing: '-z', ...J });
  b.collider(7.0, 20.6, { at: [ax, 0, 0.8] });

  if (boom) {
    for (const x of [-1.5, 0, 1.5]) b.window(1.3, 2.3, { at: [ax + x, 0.1, 11.05], facing: '+z', frame: P.steel, glass: P.windowDark, ...J });
    b.box(6.5, 0.08, 0.08, P.neonBlue, { at: [ax, 3.4, 12.66], ...J });
    for (let i = 0; i < 3; i++) poster(ax - 2.0 + i * 2.0, 4.1, 11.14, 1.5, 2.2, sets[(i + 3) % 4]);
    b.light([ax, 0, 12.6], 4.5, 0xffe2b0);
    // the sign on the roof: a steel frame, a burst of tubes, rows of bulbs
    b.group({ at: [1.4, FH + 0.1, 9.6] }, () => {
      for (const x of [-4.4, -1.5, 1.5, 4.4]) {
        b.box(0.12, 4.6, 0.12, P.iron, { at: [x, 0, 0], ...J });
        b.beam([x, 0, -1.8], [x, 3.4, 0], 0.09, 0.09, P.iron, J);
      }
      for (const y of [0.9, 2.6, 4.4]) b.box(9.0, 0.1, 0.1, P.iron, { at: [0, y, 0], ...J });
      b.box(9.2, 3.0, 0.14, tint(P.norenIndigo, -0.08), { at: [0, 1.2, 0.1], ...J });
      for (const [r, c] of [[1.3, P.neonRed], [0.95, P.windowLit], [0.55, P.neonBlue]] as const) b.cyl(r, 0.08 + (1.3 - r) * 0.12, c, { at: [-2.9, 2.7, 0.18], rot: [Math.PI / 2, 0, 0], segs: 16, ...J });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        b.beam([-2.9 + Math.cos(a) * 1.45, 2.7 + Math.sin(a) * 1.45, 0.22], [-2.9 + Math.cos(a) * 1.95, 2.7 + Math.sin(a) * 1.95, 0.22], 0.07, 0.07, i % 2 ? P.neonRed : P.windowLit, J);
      }
      for (let i = 0; i < 4; i++) b.box(5.0 - i * 0.9, 0.16, 0.08, [P.neonBlue, P.windowLit, P.neonRed, P.windowLit][i], { at: [1.7 - i * 0.45, 3.6 - i * 0.62, 0.22], ...J });
      for (const y of [1.2, 4.16]) for (let i = 0; i < 16; i++) b.box(0.13, 0.13, 0.1, P.windowLit, { at: [-4.4 + (i * 8.8) / 15, y, 0.2], ...J });
    });
    car(b, 'thirties', P.doorBlack, [7.6, 0.06, 13.9], Math.PI / 2);
    for (const [x, z, c] of [[-1.4, 13.0, P.norenIndigo], [-0.2, 13.5, P.cladRed], [1.0, 13.1, P.sidingGrey], [2.2, 13.6, P.norenBrown], [3.4, 13.1, P.cladBlue], [ax + 1, 13.6, P.norenIndigo], [ax - 0.6, 13.2, P.cladYellow]] as const) stander(b, [x, 0.05, z], c);
    return;
  }
  if (slump) {
    // shutters down on the small hall, bare frames where the sign stood, one man reading the poster
    b.box(5.0, 2.7, 0.08, P.zinc, { at: [ax, 0.1, 11.08], ...J });
    for (let i = 0; i < 8; i++) b.box(5.0, 0.04, 0.12, P.steel, { at: [ax, 0.35 + i * 0.32, 11.08], ...J });
    for (const x of [-1.5, 1.5]) b.box(0.12, 1.4, 0.12, P.rust, { at: [1.4 + x, FH + 0.1, 9.6], ...J });
    stander(b, [5.4, 0.05, 12.6], P.sidingGrey);
    bicycle(b, [-2.2, 0.06, 13.6], 0.1, P.steel);
    return;
  }
  // ---- 2010: a café in the small hall, planters, a ramp, paper lanterns, bicycles again
  b.box(5.6, 2.6, 0.08, P.windowDark, { at: [ax, 0.3, 11.06], ...J });
  for (let i = 0; i < 6; i++) b.box(0.1, 2.7, 0.14, P.keyaki, { at: [ax - 2.8 + i * 1.12, 0.25, 11.1], ...J });
  b.box(5.7, 0.5, 0.16, P.keyaki, { at: [ax, 0, 11.1], ...J });
  b.loose(() => b.noren(2.2, 0.7, P.norenIndigo, { at: [ax + 1.1, 2.2, 11.25], facing: '+z', ...J }));
  b.lasting(() => {
    for (let i = 0; i < 3; i++) b.box(0.9, 0.42, 0.5, P.terracotta, { at: [ax - 2.2 + i * 1.3, 0, 12.6], ...J });
    for (let i = 0; i < 3; i++) b.blob(0.42, P.leaf, { at: [ax - 2.2 + i * 1.3, 0.7, 12.6], detail: 0, ...J });
  });
  for (let i = 0; i < 6; i++) lantern(b, [-2.2 + i * 1.7, CAN - 0.75, ZF + 1.65], 0.16, {});
  b.box(1.4, 0.12, 2.0, P.steel, { at: [3.4, 0.03, ZF + 1.6], rot: [0.09, 0, 0], ...J });
  b.box(4.2, 1.5, 0.08, P.shikkui, { at: [0.6, 4.2, ZF + 1.72], ...J });
  b.box(4.2, 0.3, 0.1, P.moss, { at: [0.6, 4.2, ZF + 1.72], ...J });
  b.panel(0.7, 0.7, P.cladRed, { at: [-0.8, 4.75, ZF + 1.77], shape: 'circle', depth: 0.03, ...J });
  b.box(2.0, 0.12, 0.04, P.black, { at: [1.2, 5.05, ZF + 1.78], ...J });
  b.light([ax, 0, 12.8], 4, 0xffe2b0);
  for (const x of [6.2, 7.2, 8.2]) bicycle(b, [x, 0.06, 13.8], Math.PI / 2, [P.cladBlue, P.steel, P.cladRed][Math.round(x - 6.2)]);
  nobori(b, [-6.4, 0, 12.6], 3.2, P.moss, { w: 0.6 });
  stander(b, [0.8, 0.05, 13.4], P.glazeGreen);
}
