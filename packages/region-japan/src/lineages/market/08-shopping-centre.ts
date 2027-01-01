import * as THREE from 'three';
import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { simpleCar, strokes } from './shared';

/*
 * The shopping centre on the bypass (stands alone, 120 x 84). The bypass runs along the front (+Z); the
 * shop building stands back behind its parking, with a car park of decks behind it. The 2023 refit (the
 * colours of the panels, the signs, the solar roof) is built last, without jitter.
 */

const j = { jitter: false as const };
const X0 = -46;
const X1 = 36;
const ZF = 4; // front of the building
const ZB = -21; // its back
const TOP = 11.4;
const EN = -6; // the middle of the entrance hall
const WHITE = 0xf1f5ff;

/** A town bus about 10 m long, nose toward local +X. */
function bus(b: Builder, x: number, z: number, rotY: number): void {
  b.group({ at: [x, 0.11, z], rotY }, () => {
    b.box(9.8, 2.5, 2.35, P.white, { at: [0, 0.4, 0] });
    b.box(9.84, 0.5, 2.39, P.cladRed, { at: [0, 0.75, 0], ...j });
    b.box(9.2, 0.9, 2.41, P.windowDark, { at: [-0.1, 1.6, 0], ...j });
    b.box(0.05, 1.2, 2.1, P.windowDark, { at: [4.9, 1.4, 0], ...j });
    for (const wx of [-3.2, 3.2]) b.box(0.9, 0.9, 2.42, P.black, { at: [wx, 0, 0], ...j });
  });
}

export const shoppingCentre: BuildingDef = {
  id: 'shopping-centre',
  name: 'Shopping centre on the bypass',
  style: 'Heisei roadside',
  date: '1996',
  summary:
    'A windowless box in cream and coral panels beside the bypass, with a supermarket and about a hundred shops round an indoor street, a food court, a cinema and room for a couple of thousand cars. ' +
    'It was built by a supermarket chain that had begun in 1957 as a shoe and bag shop in the old shopping street, and it took much of that street’s trade. ' +
    'The large-store law that had let small shopkeepers hold up such plans was eased in the 1990s and replaced in 2000. By now Japan had on average one car to a household, and everything here is arranged for it.',
  materials: ['steel frame', 'precast and metal panels', 'precast concrete decks', 'glass', 'asphalt'],
  modelledOn: 'Viva City in Hikone, opened in April 1996 by the Heiwado chain, for the date, the size and the mix of uses. The building itself is generic, not a copy of that one.',
  revisions: [
    { year: 2023, note: 'Refitted for a town that shops online too: national chains selling household goods, stationery and things for babies, a play space, new fronts in white and timber tones, and, in this model, solar panels on the roof. Chargers for electric cars stand in the car park.' },
  ],
  lookFor: [
    { label: 'Glass entrance with a clock', note: 'The one piece of architecture on the front: a glazed hall that marks the way in and is lit through the evening.', at: [EN, 11.6, 8.2] },
    { label: 'Windowless panels', note: 'Shops prefer artificial light and wall space, so the outside is a skin of panels in pale colours.', at: [-28, 7.0, 4.4] },
    { label: 'Sign on a pole', note: 'High enough to be read from a moving car well before the turning.', at: [-52, 17, 35] },
    { label: 'Car park decks', note: 'Open concrete floors on columns with ramps between them, more floor area than many of the shops.', at: [0, 9.6, -36] },
    { label: 'Cinema box', note: 'A cinema of several screens, stacked over the end of the building, took the place of the picture houses in town.', at: [27, 17.4, -2] },
  ],
  influences: ['convenience-store'],
  build(b) {
    const w = X1 - X0;
    const xc = (X0 + X1) / 2;
    const d = ZF - ZB;
    const zc = (ZF + ZB) / 2;

    // ---- the ground: asphalt, a planted edge to the road, the pavement before the shops
    b.box(120, 0.1, 84, P.tarmac, { at: [0, 0, 0], ...j }); // (thick enough not to flicker against the ground from far off)
    b.box(w + 6, 0.16, 5.4, P.paving, { at: [xc, 0, ZF + 2.7], ...j });
    for (const [x0, x1] of [[-59.5, -39], [-31, 26], [34, 59.5]] as const) {
      b.box(x1 - x0, 0.2, 2.2, P.concrete, { at: [(x0 + x1) / 2, 0, 40.6], ...j });
      b.box(x1 - x0 - 0.5, 0.65, 1.5, P.hedge, { at: [(x0 + x1) / 2, 0.1, 40.6] });
    }
    for (const x of [-56, -46, -26, -14, -2, 10, 21, 39, 50]) b.tree(4.8, { at: [x, 0.2, 40.0], color: x % 4 ? P.leaf : P.leafDark });

    // ---- the front car park: three double rows of bays, painted lines, planted ends, lamps, cars
    const paint: THREE.BufferGeometry[] = [];
    const line = (lx: number, lz: number, len: number, along = false) => {
      const g = new THREE.PlaneGeometry(along ? len : 0.12, along ? 0.12 : len);
      g.rotateX(-Math.PI / 2);
      g.translate(lx, 0.125, lz);
      paint.push(g);
    };
    const cars = [P.white, P.aluminium, P.black, P.cladGrey, P.white, P.cladBlue, P.cladRed, P.sidingBeige];
    const row = (z: number, x0: number, n: number, full: number) => {
      line(x0 + (n * 2.6) / 2, z, n * 2.6, true);
      for (let i = 0; i <= n; i++) line(x0 + i * 2.6, z, 10);
      for (const s of [-1, 1]) {
        for (let i = 0; i < n; i++) {
          if (!b.chance(full)) continue;
          simpleCar(b, [x0 + (i + 0.5) * 2.6, 0.11, z + s * 2.6], b.chance(0.5) ? 0 : Math.PI, b.pick(cars), b.chance(0.4) ? 'van' : 'car');
        }
      }
      for (const ex of [x0 - 1.4, x0 + n * 2.6 + 1.4]) {
        b.box(1.8, 0.22, 9.4, P.concrete, { at: [ex, 0, z], ...j });
        b.box(1.4, 0.5, 8.6, P.leafDark, { at: [ex, 0.12, z] });
      }
    };
    row(17.6, -42, 30, 0.42);
    row(33.0, -29, 25, 0.24);
    for (let i = 0; i < 9; i++) line(47, -18 + i * 2.6, 9, true);
    for (let i = 0; i < 8; i++) if (b.chance(0.4)) simpleCar(b, [44.6 + (i % 2) * 5, 0.11, -16.7 + i * 2.6], Math.PI / 2, b.pick(cars), 'car');
    for (const g of paint) b.add(g, P.white, j);
    // arrows on the lanes
    for (const [x, z, r] of [[-20, 25.2, 1], [12, 25.2, -1], [-35, 36, 0], [30, 36, 2]] as const) b.add(new THREE.ConeGeometry(0.7, 0.02, 3).scale(1, 1, 1.6), P.white, { at: [x, 0.13, z], rotY: (r * Math.PI) / 2, ...j });
    for (const [x, z] of [[-24, 25.3], [4, 25.3], [32, 25.3], [48, 8]] as const) {
      b.cyl(0.12, 8, P.steel, { at: [x, 0, z], rTop: 0.08, segs: 6 });
      b.box(2.6, 0.12, 0.4, P.steel, { at: [x, 8, z] });
      for (const s of [-1, 1]) b.box(0.8, 0.06, 0.34, WHITE, { at: [x + s * 0.95, 7.95, z], ...j, glow: true });
      b.light([x, 0.05, z], 12, 0xd8e2f2);
    }

    // ---- the building: a two-storey box, its services on the roof, loading docks at the end
    b.box(w, TOP, d, P.sidingBeige, { at: [xc, 0, zc], ...j });
    b.box(w - 0.6, 0.1, d - 0.6, P.concreteDark, { at: [xc, TOP, zc], ...j });
    for (const [z, l] of [[ZF - 0.15, w], [ZB + 0.15, w]] as const) b.box(l, 0.9, 0.3, P.sidingBeige, { at: [xc, TOP, z], ...j });
    for (const x of [X0 + 0.15, X1 - 0.15]) b.box(0.3, 0.9, d, P.sidingBeige, { at: [x, TOP, zc], ...j });
    b.box(18.5, 5.6, 21.5, P.sidingBeige, { at: [26.6, TOP, zc + 1.2], ...j }); // the cinema
    b.box(19, 0.4, 22, P.concreteWhite, { at: [26.6, TOP + 5.6, zc + 1.2] });
    for (const x of [-40, -33]) {
      b.box(4.6, 1.9, 3.0, P.steel, { at: [x, TOP + 0.1, -17] });
      b.cyl(1.0, 0.5, P.cladGrey, { at: [x, TOP + 2.0, -17], segs: 9 });
    }
    b.box(5.5, 3.0, 5.0, P.sidingGrey, { at: [10.5, TOP, -16.5] }); // lift and stair head
    // the long skylight over the indoor street
    b.vault(4.6, 38, P.glass, { at: [-18, TOP + 0.05, -9.5], axis: 'x', squash: 0.5, segs: 6, mat: 'glass' });
    // docks at the right-hand end, with a lorry
    for (const z of [-17, -12.5]) b.panel(3.2, 3.4, P.steel, { at: [X1, 0.1, z], facing: '+x', depth: 0.08 });
    b.box(1.2, 0.2, 11, P.sidingGrey, { at: [X1 + 0.7, 4.0, -15] });
    b.loose(() => {
      b.group({ at: [X1 + 4.6, 0, -17] }, () => {
        b.box(5.6, 2.4, 2.2, P.white, { at: [-0.6, 0.85, 0] });
        b.box(1.5, 1.9, 2.1, P.cladGreen, { at: [3.1, 0.5, 0] });
        b.box(0.04, 0.8, 1.8, P.windowDark, { at: [3.86, 1.4, 0], ...j, glow: false });
        for (const wx of [-2.2, 2.9]) b.box(0.8, 0.8, 2.24, P.black, { at: [wx, 0, 0], ...j });
      });
    });

    // ---- the ground floor front: shop windows under a long canopy; the food court glazed at the left end
    b.box(w, 0.35, 3.0, P.white, { at: [xc, 4.3, ZF + 1.5], ...j });
    for (let x = X0 + 4; x < X1; x += 8.2) if (Math.abs(x - EN) > 7) b.cyl(0.16, 4.3, P.white, { at: [x, 0.1, ZF + 2.7], segs: 8 });
    for (const [x0, x1] of [[X0 + 1, -30], [-28, -14], [2, 16], [18, X1 - 2]] as const) {
      b.box(x1 - x0, 3.1, 0.12, P.glass, { at: [(x0 + x1) / 2, 0.5, ZF + 0.02], mat: 'glass', ...j });
      const n = Math.round((x1 - x0) / 2.4);
      for (let i = 0; i <= n; i++) b.box(0.1, 3.2, 0.2, P.white, { at: [x0 + ((x1 - x0) * i) / n, 0.45, ZF + 0.06], ...j });
    }
    for (let x = X0 + 6; x < X1; x += 9) b.box(2.4, 0.05, 0.3, WHITE, { at: [x, 4.24, ZF + 1.6], ...j, glow: true });
    for (const x of [-38, -20, 12, 28]) b.light([x, 0.1, ZF + 4], 8, 0xe6ecf6);

    // ---- the entrance hall: a glass bow standing out from the front, a clock in its brow
    b.lathe([[7.2, 0], [7.2, 10.6]], P.glass, { at: [EN, 0.1, ZF - 2.8], start: -1.17, sweep: 2.34, segs: 12, mat: 'glass', ...j });
    for (let i = 0; i <= 12; i++) {
      const a = -1.17 + (2.34 * i) / 12;
      b.box(0.14, 10.6, 0.2, P.white, { at: [EN + Math.sin(a) * 7.26, 0.1, ZF - 2.8 + Math.cos(a) * 7.26], rotY: a, ...j });
    }
    for (const y of [3.4, 6.9]) b.lathe([[7.32, 0], [7.32, 0.25]], P.white, { at: [EN, y, ZF - 2.8], start: -1.17, sweep: 2.34, segs: 12, ...j });
    b.cyl(7.9, 0.5, P.white, { at: [EN, 10.7, ZF - 2.8], segs: 26, ...j });
    b.cone(7.5, 1.5, P.glassGreen, { at: [EN, 11.2, ZF - 2.8], segs: 26, mat: 'glass', ...j });
    b.box(4.2, 2.6, 0.12, P.windowLit, { at: [EN, 0.16, ZF + 4.5], ...j });
    for (const x of [-2.1, -0.7, 0.7, 2.1]) b.box(0.1, 2.7, 0.2, P.steel, { at: [EN + x, 0.16, ZF + 4.55], ...j });
    b.box(5.4, 0.22, 2.2, P.white, { at: [EN, 2.9, ZF + 5.2], ...j });
    b.light([EN, 0.1, ZF + 7], 11, 0xf4ecd8);
    // the clock
    const cz = ZF + 4.62;
    b.cyl(1.35, 0.25, P.white, { at: [EN, 9.0, cz - 0.12], rot: [Math.PI / 2, 0, 0], segs: 20, ...j });
    b.cyl(1.16, 0.1, WHITE, { at: [EN, 9.0, cz + 0.1], rot: [Math.PI / 2, 0, 0], segs: 20, ...j, glow: true });
    b.box(0.1, 0.92, 0.04, P.black, { at: [EN, 9.0, cz + 0.22], ...j });
    b.box(0.62, 0.12, 0.04, P.black, { at: [EN + 0.28, 8.94, cz + 0.22], ...j });

    // ---- the car park behind: three decks on columns, parapets, a straight ramp up the end of each, cars on top
    const px0 = -46;
    const px1 = 22;
    const pz0 = -40.5;
    const pz1 = -22.5;
    const pc = (px0 + px1) / 2;
    const pw = px1 - px0;
    const conc = tint(P.concrete, 0.05);
    for (let k = 1; k <= 3; k++) {
      const y = k * 2.9;
      b.box(pw, 0.35, pz1 - pz0, conc, { at: [pc, y - 0.35, (pz0 + pz1) / 2], ...j });
      for (const z of [pz0 + 0.1, pz1 - 0.1]) b.box(pw, 1.0, 0.2, k === 2 ? tint(conc, 0.07) : P.concreteWhite, { at: [pc, y, z], ...j });
      for (const x of [px0 + 0.1, px1 - 0.1]) b.box(0.2, 1.0, 11.4, P.concreteWhite, { at: [x, y, x < 0 ? (pz0 + pz1) / 2 : pz0 + 5.7], ...j });
      for (let x = px0 + 6; x < px1; x += 13) b.box(1.3, 0.05, 0.14, WHITE, { at: [x, y - 0.42, pz0 + 3], ...j, glow: true });
    }
    for (let i = 0; i <= 8; i++) for (const z of [pz0 + 0.6, (pz0 + pz1) / 2, pz1 - 0.6]) b.box(0.6, 8.4, 0.6, conc, { at: [px0 + 0.6 + (i * (pw - 1.2)) / 8, 0, z], ...j });
    // the ramps, side by side at the east end, zigzagging up
    for (let k = 0; k < 3; k++) {
      const z = pz1 - 2.6;
      const up = k % 2 === 0;
      const zz = up ? z : z - 5.2;
      const xa = px1 + 15.5;
      const lo: [number, number, number] = [up ? xa : px1 + 1, k * 2.9 - 0.1, zz];
      const hi: [number, number, number] = [up ? px1 + 1 : xa, (k + 1) * 2.9 - 0.15, zz];
      b.beam(lo, hi, 4.6, 0.3, conc, j);
      for (const s of [-1, 1]) b.beam([lo[0], lo[1] + 0.55, zz + s * 2.3], [hi[0], hi[1] + 0.55, zz + s * 2.3], 0.18, 0.9, P.concreteWhite, j);
      if (k < 2) b.box(4.6, 0.3, 10, conc, { at: [k % 2 ? xa + 2 : px1 + 0.6, (k + 1) * 2.9 - 0.3, z - 2.6], ...j });
    }
    for (const x of [px1 + 6, px1 + 12, px1 + 17.4]) for (const z of [pz1 - 2.6, pz1 - 7.8]) b.box(0.5, x > px1 + 16 ? 5.5 : 3.1, 0.5, conc, { at: [x, 0, z], ...j });
    for (let i = 0; i < 24; i++) {
      if (!b.chance(0.45)) continue;
      simpleCar(b, [px0 + 2.5 + i * 2.7, 8.72, pz0 + 3.0], b.chance(0.5) ? 0 : Math.PI, b.pick(cars));
    }
    for (let i = 0; i < 22; i += 2) if (b.chance(0.6)) simpleCar(b, [px0 + 2.5 + i * 2.9, 2.92, pz0 + 2.8], 0, b.pick(cars), 'van');
    // the bridge from the top deck into the shops
    b.box(4.0, 2.8, 2.2, P.sidingBeige, { at: [-10, 8.7, -21.7], ...j });

    // ---- the bus stop by the entrance lane and a taxi stand
    bus(b, -27, 11.2, 0);
    b.box(4.6, 0.1, 1.6, P.glassGreen, { at: [-27, 2.6, ZF + 4.4], mat: 'glass', ...j });
    for (const s of [-1, 1]) b.box(0.08, 2.5, 0.08, P.steel, { at: [-27 + s * 2.1, 0.1, ZF + 4.9] });
    b.box(3.0, 0.42, 0.4, P.pine, { at: [-27, 0.16, ZF + 4.6] });
    b.cyl(0.05, 2.6, P.steel, { at: [-22.6, 0.1, ZF + 5.0], segs: 5 });
    b.cyl(0.32, 0.05, P.cladBlue, { at: [-22.6, 2.75, ZF + 5.02], rot: [Math.PI / 2, 0, 0], segs: 12, ...j });
    // a long shed for bicycles: schoolchildren come too
    b.box(12, 0.08, 2.2, P.totanBlue, { at: [22, 2.3, ZF + 4.4] });
    for (const x of [16.4, 22, 27.6]) b.box(0.09, 2.2, 0.09, P.steel, { at: [x, 0.1, ZF + 5.2] });
    b.loose(() => { for (let i = 0; i < 14; i++) b.box(0.07, 0.75, 1.5, i % 3 ? P.black : P.cladBlue, { at: [16.8 + i * 0.8, 0.16, ZF + 4.3], ...j }); });

    // ================================================================ the skin and signs, before and after the refit
    const refit = b.since(2023);
    const cream = refit ? P.white : P.cream;
    const accent = refit ? mix(P.cedar, P.hinoki, 0.35) : 0xe79a80; // timber tone, or coral
    const deep = refit ? P.cladGrey : 0xd9785f;
    const z = ZF + 0.03;
    const side = (x0: number, x1: number) => {
      const n = Math.round((x1 - x0) / 5.8);
      const s = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const col = refit ? (i % 4 === 1 ? accent : cream) : i % 3 === 1 ? accent : cream;
        b.box(s - 0.08, TOP - 4.65 + 0.9, 0.12, col, { at: [x0 + (i + 0.5) * s, 4.65, z], ...j });
      }
      b.box(x1 - x0, 0.55, 0.2, deep, { at: [(x0 + x1) / 2, TOP + 0.35, z + 0.02], ...j });
      if (!refit) b.box(x1 - x0, 0.3, 0.2, deep, { at: [(x0 + x1) / 2, 7.7, z + 0.02], ...j });
    };
    side(X0, EN - 6.8);
    side(EN + 6.8, X1);
    // the ends and the back in broad bands
    for (const [x, f] of [[X0 - 0.03, -1], [X1 + 0.03, 1]] as const) for (let i = 0; i < 4; i++) b.box(0.12, f > 0 ? 6.4 : 10.0, d / 4 - 0.1, (i + (refit ? 1 : 0)) % 3 === 1 ? accent : cream, { at: [x, f > 0 ? 5.6 : 2.0, ZB + ((i + 0.5) * d) / 4], ...j });
    b.box(w, 3.4, 0.12, cream, { at: [xc, 8.8, ZB - 0.03], ...j });
    // the cinema's own colour, with bars of light
    const cin = refit ? P.cladGrey : 0x7e6d8c;
    b.box(18.6, 4.9, 0.14, cin, { at: [26.6, TOP + 0.7, zc + 1.2 + 10.8], ...j });
    for (const s of [-1, 1]) b.box(0.14, 4.9, 21.5, cin, { at: [26.6 + s * 9.3, TOP + 0.7, zc + 1.2], ...j });
    strokes(b, 9, 1.8, refit ? P.windowLit : P.neonRed, 41, { at: [26.6, TOP + 2.3, zc + 12.1], n: 5, weight: 0.17 });
    if (!refit) for (const y of [TOP + 1.4, TOP + 4.7]) b.box(16, 0.12, 0.08, P.neonBlue, { at: [26.6, y, zc + 12.1], ...j });
    // the supermarket's sign and four tenants' boxes
    b.box(11, 2.6, 0.3, refit ? P.cladGreen : P.cladRed, { at: [-32, 8.4, ZF + 0.2], ...j, glow: true });
    strokes(b, 9.4, 1.9, P.white, 12, { at: [-32, 8.75, ZF + 0.36], n: 5, glow: true });
    const tenants = refit ? [P.sloganRed, P.white, P.doorYellow, P.doorBlue] : [P.doorBlue, P.doorYellow, P.cladGreen, P.white];
    tenants.forEach((c, i) => {
      const x = 5 + i * 5.0;
      b.box(4.2, 1.5, 0.25, c, { at: [x, 5.4, ZF + 0.2], ...j, glow: true });
      strokes(b, 3.4, 1.0, c === P.white || c === P.doorYellow ? P.black : P.white, 30 + i, { at: [x, 5.65, ZF + 0.34], n: 3 });
    });
    // the sign on its pole by the road
    b.group({ at: [-52, 0, 35] }, () => {
      b.box(3.6, 0.6, 2.4, P.concrete, { ...j });
      for (const s of [-1, 1]) b.cyl(0.3, 17.4, refit ? P.cladGrey : P.white, { at: [s * 1.1, 0.3, 0], segs: 9, ...j });
      b.box(6.0, 4.4, 0.9, refit ? P.white : 0xe79a80, { at: [0, 13.2, 0], ...j, glow: true });
      for (const f of ['+z', '-z'] as const) {
        const k = f === '+z' ? 0.46 : -0.46;
        strokes(b, 5.0, 2.0, refit ? P.cladGreen : P.white, 12, { at: [0, 14.6, k], facing: f, n: 3, weight: 0.17, glow: !refit });
        b.box(5.4, 0.12, 0.04, refit ? P.cladGrey : P.white, { at: [0, 14.3, k], ...j });
        strokes(b, 4.2, 0.7, refit ? P.cladGrey : P.white, 5, { at: [0, 13.4, k], facing: f, n: 5 });
      }
      (refit ? [P.sloganRed, P.doorBlue, P.doorYellow] : [P.doorBlue, P.doorYellow, P.cladGreen]).forEach((c, i) => b.box(4.2, 1.15, 0.6, c, { at: [0, 11.8 - i * 1.3, 0], ...j, glow: true }));
      b.light([0, 0.05, 2], 7, 0xffe4c8);
    });
    if (refit) {
      // solar panels in rows over the shops and on frames over the top deck
      for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) {
        const zz = [-19.0, -14.2, -4.6, -0.8][r];
        const [a, e] = i ? [EN + 9.5, 8 + 8.2] : [-30, -15];
        const x0 = r < 2 ? (i ? EN + 3 : -28) : a;
        const x1 = r < 2 ? (i ? 6.5 : -5) : e;
        b.box(x1 - x0, 0.08, 2.6, P.solar, { at: [(x0 + x1) / 2, TOP + 0.55, zz], rot: [0.17, 0, 0], ...j });
        b.box(x1 - x0, 0.4, 0.1, P.steel, { at: [(x0 + x1) / 2, TOP + 0.1, zz - 0.8], ...j });
      }
      for (let i = 0; i < 4; i++) {
        const x = px0 + 9 + i * 16.6;
        b.box(15.6, 0.1, 6.4, P.solar, { at: [x, 11.5, pz0 + 3.6], rot: [0.08, 0, 0], ...j });
        for (const s of [-1, 1]) for (const zz of [1.2, 6.2]) b.box(0.16, 2.75, 0.16, P.white, { at: [x + s * 7, 8.7, pz0 + zz], ...j });
      }
      b.box(18, 0.1, 20, P.solar, { at: [26.6, TOP + 6.05, zc + 1.2], ...j });
      // chargers, a play space in front of the food court
      for (let i = 0; i < 4; i++) {
        b.box(0.45, 1.6, 0.35, P.white, { at: [43 + i * 2.6, 0.1, 7.0], ...j });
        b.box(0.35, 0.3, 0.02, P.neonBlue, { at: [43 + i * 2.6, 1.2, 7.19], ...j });
      }
    }

    b.collider(w, d, { at: [xc, 0, zc] });
    b.collider(12, 5, { at: [EN, 0, ZF + 2] });
    b.collider(pw, pz1 - pz0, { at: [pc, 0, (pz0 + pz1) / 2] });
    b.collider(16, 11, { at: [px1 + 8, 0, pz1 - 5.2] });
    b.collider(4, 3, { at: [-52, 0, 35] });
  },
};
