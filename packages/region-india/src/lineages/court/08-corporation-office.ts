import { P, autoRickshaw, car, lamp, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { indianFlag, panes, wall, type Pane } from './shared';

/* A deep block of five storeys behind a skin: stone slabs at the ends, mirror glass in the middle, a big porch. */
const W = 40;
const Z1 = -0.6;
const Z0 = -16.6;
const ZC = (Z0 + Z1) / 2;
const PL = 0.9;
const FL = 3.7;
const TOP = PL + FL * 5;
const GW = 19; // the glass

export const corporationOffice: BuildingDef = {
  id: 'corporation-office',
  name: 'Municipal corporation office',
  style: 'Glass and cladding with traditional trimmings',
  date: '2018',
  summary:
    'In 2017 the state government joined Mathura and Vrindavan under one municipal corporation, with a mayor and wards, to run water, waste, streets and the crowds of pilgrims. This is the kind of headquarters such a body builds. ' +
    'Behind the skin is the same concrete frame as in 1964. In front of it hang mirror glass, aluminium panels and thin slabs of polished red stone, and the sunshades have gone: sealed glass facing the sun is made bearable by air conditioning. ' +
    'Domed kiosks and lotus brackets, cast in cement, are fixed to the porch to say that this is Braj.',
  materials: ['reinforced concrete', 'mirror glass', 'aluminium composite panel', 'red stone slabs', 'glass-fibre cement', 'granite floors'],
  lookFor: [
    { label: 'Mirror glass', note: 'A smooth wall of reflecting glass, hung in front of the floors. It throws glare on the street and lets little light in.', at: [-6.5, 12.6, Z1 + 0.7] },
    { label: 'Stone skin', note: 'The red sandstone of the old town, now a few centimetres thick and fixed to concrete with clamps or glue.', at: [-15, 9.4, Z1 + 0.2] },
    { label: 'Kiosks on the porch', note: 'Chhatris of cement and glass fibre, cast in moulds. On a Mughal roof such a kiosk was a stone shelter one could sit in.', at: [5.0, 9.4, 8.2] },
    { label: 'Air conditioning', note: 'Rows of outdoor units on the back wall do the work that verandas, shutters and high ceilings did before.', at: [8, 8.8, Z0 - 0.5] },
    { label: 'Solar panels', note: 'Panels on frames cover much of the roof, among the lift room, the tanks and the mast of the camera control room.', at: [-9, TOP + 1.7, -9] },
  ],
  modelledOn:
    'An invented example of a common type. The union of the two towns was decided by the state cabinet on 9 May 2017; the corporation’s real office, in an older municipal compound, has not been copied',
  influences: ['glass-box'],
  build(b) {
    const stone = b.pick([P.claddingRed, tint(P.claddingRed, 0.02)]);
    const light = P.dholpurBeige;
    const silver = P.acpSilver;
    const render = mix(P.limewash, P.dholpurBeige, 0.5);
    const dark = P.windowDark;

    // ---- the block: rendered concrete, the skin on the front and round the corners
    b.box(W + 1.4, PL, Z1 - Z0 + 1.6, P.kotaStone, { at: [0, 0, ZC] });
    b.box(W, FL * 5, Z1 - Z0, render, { at: [0, PL, ZC] });
    b.collider(W, Z1 - Z0, { at: [0, 0, ZC] });
    b.sym((s) => {
      const w = (W - GW) / 2;
      const x = s * (GW / 2 + w / 2);
      b.box(w + 0.3, FL * 5 + 1.3, 0.4, stone, { at: [x + s * 0.15, PL, Z1 + 0.1] });
      b.box(0.4, FL * 5 + 1.3, 6, stone, { at: [s * (W / 2 + 0.1), PL, Z1 - 3] });
      // joints of the slabs
      const j: Pane[] = [];
      for (let y = PL + 1.2; y < TOP + 1; y += 1.2) j.push({ x: x + s * 0.15, y, z: Z1 + 0.3, w: w + 0.3, h: 0.05, f: '+z' });
      panes(b, j, tint(stone, -0.09), { out: 0.02 });
      // windows: upright slots in pale surrounds
      const fr: Pane[] = [], gl: Pane[] = [];
      for (let k = 0; k < 5; k++) for (const u of [-3.2, 0, 3.2]) {
        if (s < 0 && k === 1) continue; // the digital board hangs here
        fr.push({ x: x + u, y: PL + FL * k + 0.7, z: Z1 + 0.3, w: 1.9, h: 2.5, f: '+z' });
        gl.push({ x: x + u, y: PL + FL * k + 0.85, z: Z1 + 0.3, w: 1.6, h: 2.2, f: '+z' });
      }
      panes(b, fr, light, { out: 0.05 });
      panes(b, gl, dark, { out: 0.08 });
    });

    // ---- the mirror glass, with silver lines at the floors and joints
    b.box(GW, FL * 4 + 1.9, 0.6, P.mirrorGlass, { at: [0, PL + FL, Z1 + 0.25], mat: 'glass' });
    const lines: Pane[] = [];
    for (let k = 1; k <= 5; k++) lines.push({ x: 0, y: PL + FL * k - 0.15, z: Z1 + 0.55, w: GW, h: 0.3, f: '+z' });
    for (let i = 0; i <= 12; i++) lines.push({ x: -GW / 2 + (GW / 12) * i, y: PL + FL, z: Z1 + 0.55, w: 0.08, h: FL * 4 + 1.8, f: '+z' });
    panes(b, lines, silver, { out: 0.03 });
    b.box(GW + 0.8, 0.9, 1.3, silver, { at: [0, TOP + 1.9, Z1 + 0.3] });
    b.sym((s) => b.box(0.5, FL * 4 + 2.4, 0.9, silver, { at: [s * (GW / 2), PL + FL, Z1 + 0.35] }));

    // ---- a crown: a shallow curved plate with a kiosk at each side
    b.extrude([[-6.6, 0], [6.6, 0], [6.6, 0.5], [4.4, 1.5], [1.6, 2.2], [0, 2.9], [-1.6, 2.2], [-4.4, 1.5], [-6.6, 0.5]], 0.5, light, { at: [0, TOP + 2.8, Z1 + 0.3] });
    b.cyl(0.85, 0.3, P.kalashGold, { at: [0, TOP + 3.9, Z1 + 0.5], rot: [Math.PI / 2, 0, 0], segs: 14 });
    b.sym((s) => {
      b.box(3.0, 0.5, 3.0, light, { at: [s * (W / 2 - 1.6), TOP + 1.2, Z1 - 1.4] });
      b.chhatri(2.2, 3.4, light, { at: [s * (W / 2 - 1.6), TOP + 1.7, Z1 - 1.4], domeColor: stone, profile: 'bulb', detailed: false });
    });

    // ---- the porch: two storeys high, on fat columns with lotus brackets, two kiosks on top
    const pz = 8.0; // front columns
    b.box(15, PL, 9.6, P.kotaStone, { at: [0, 0, 4.2] });
    b.box(14.8, 0.05, 9.4, P.terrazzo, { at: [0, PL, 4.2], jitter: false });
    b.deck(15, 9.6, PL, { at: [0, 0, 4.2] });
    b.stairs(9, PL, 1.8, 6, P.kotaStone, { at: [0, 0, 9.9] });
    for (const x of [-5.9, -2.6, 2.6, 5.9]) {
      b.box(1.1, 0.7, 1.1, stone, { at: [x, PL, pz] });
      b.cyl(0.42, 4.1, light, { at: [x, PL + 0.7, pz], segs: 10 });
      b.lathe([[0.42, 0], [0.62, 0.3], [0.95, 0.75], [1.15, 1.0]], light, { at: [x, PL + 4.6, pz], segs: 10 });
      b.collider(1.1, 1.1, { at: [x, 0, pz] });
    }
    b.box(15.4, 1.1, 9.4, light, { at: [0, PL + 5.6, 4.4] });
    b.box(15.7, 0.26, 9.7, stone, { at: [0, PL + 6.7, 4.4] });
    b.chhajja(15.4, 1.0, stone, { at: [0, PL + 5.75, 9.1], spacing: 2.2, bracketH: 0.5 });
    b.sym((s) => {
      b.box(2.5, 0.4, 2.5, light, { at: [s * 5.6, PL + 6.96, 7.2] });
      b.chhatri(2.1, 3.3, light, { at: [s * 5.6, PL + 7.3, 7.2], domeColor: light, profile: 'bulb', detailed: false });
    });
    // a ramp at the side, with a rail
    b.beam([7.4, PL / 2 - 0.12, 1.2], [15.6, -0.1, 1.2], 1.6, 0.24, P.kotaStone);
    b.box(3, PL, 1.6, P.kotaStone, { at: [8.2, 0, 1.2] });
    b.beam([9.7, PL + 0.75, 2.0], [16, 0.85, 2.0], 0.06, 0.06, P.steel);
    for (const t of [0, 0.5, 1]) b.cyl(0.03, 0.9, P.steel, { at: [9.7 + 6.3 * t, PL * (1 - t) - 0.05, 2.0], segs: 5 });
    // doors in a glass ground floor behind the porch
    panes(b, [-7.2, -4.8, -2.4, 2.4, 4.8, 7.2].map((x) => ({ x, y: PL, z: Z1, w: 2.2, h: 3.2, f: '+z' as const })), dark, { out: 0.06 });
    panes(b, [-0.62, 0.62].map((x) => ({ x, y: PL, z: Z1, w: 1.15, h: 2.7, f: '+z' as const })), P.windowLit, { out: 0.08 });
    b.box(2.9, 0.4, 0.3, silver, { at: [0, PL + 2.8, Z1 + 0.15] });
    for (const x of [-4, 0, 4]) b.cyl(0.24, 0.05, P.windowLit, { at: [x, PL + 5.54, 5], segs: 8, jitter: false });
    b.light([0, PL, 6], 8, 0xfff0d8);

    // ---- the digital board on the left stone wall: moving pictures, drawn as blocks of colour, no words
    b.box(6.6, 3.9, 0.3, P.iron, { at: [-14.6, PL + FL * 1 - 0.1, Z1 + 0.5] });
    panes(b, [{ x: -14.6, y: PL + FL + 0.1, z: Z1 + 0.65, w: 6.2, h: 3.5, f: '+z' }], 0x2f7fc4, { glow: true });
    panes(b, [{ x: -16.2, y: PL + FL + 0.5, z: Z1 + 0.68, w: 1.9, h: 2.5, f: '+z' }], P.saffron, { glow: true });
    panes(b, [2.6, 2.0, 1.4].map((v, i) => ({ x: -13.2, y: PL + FL + v - 0.4, z: Z1 + 0.68, w: 2.6 - i * 0.6, h: 0.28, f: '+z' as const })), 0xe8f2f8, { glow: true });

    // ---- sides and back: plain render, windows, and the outdoor units
    const gl: Pane[] = [], ch: Pane[] = [];
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < 11; i++) gl.push({ x: -17.5 + i * 3.5, y: PL + FL * k + 1.0, z: Z0, w: 1.8, h: 1.6, f: '-z' });
      for (const z of [-14.4, -11.4, -8.4]) b.sym((s) => gl.push({ x: s * (W / 2), y: PL + FL * k + 1.0, z, w: 1.7, h: 1.6, f: s > 0 ? '+x' : '-x' }));
      ch.push({ x: 0, y: PL + FL * k + 2.75, z: Z0, w: W, h: 0.16, f: '-z' });
    }
    panes(b, gl, dark, { out: 0.04 });
    panes(b, ch, tint(render, -0.1), { out: 0.05 });
    const units: Pane[] = [];
    for (let k = 0; k < 5; k++) for (let i = 0; i < 10; i++) {
      if ((i * 7 + k * 5) % 3 === 0) continue;
      const x = -15.7 + i * 3.5;
      b.box(0.85, 0.62, 0.34, P.white, { at: [x, PL + FL * k + 0.75, Z0 - 0.22], jitter: false });
      units.push({ x: x - 0.12, y: PL + FL * k + 0.83, z: Z0 - 0.39, w: 0.46, h: 0.46, f: '-z' });
    }
    panes(b, units, P.cladGrey, { out: 0.01 });

    // ---- the roof: parapet, lift room, tanks, solar panels, the control room's mast
    b.box(W, 0.06, Z1 - Z0, P.cementPatch, { at: [0, TOP, ZC], jitter: false });
    b.box(W + 0.1, 1.0, 0.2, render, { at: [0, TOP, Z0 + 0.06] });
    b.sym((s) => b.box(0.2, 1.0, Z1 - Z0, render, { at: [s * (W / 2 - 0.06), TOP, ZC] }));
    b.box(5.6, 2.9, 4.4, render, { at: [2, TOP, -9.6] });
    b.box(6.0, 0.2, 4.8, silver, { at: [2, TOP + 2.9, -9.6] });
    for (const x of [7.6, 9.4]) b.cyl(0.75, 1.6, P.sintexBlack, { at: [x, TOP + 0.06, -13.6], segs: 10 });
    for (const z of [-14, -11, -8, -5]) for (const x of [-14.6, -7.2]) b.box(6.6, 0.07, 1.9, P.solar, { at: [x, TOP + 0.95, z], rot: [0.42, 0, 0] });
    for (const z of [-10, -7, -4]) b.box(6.6, 0.07, 1.9, P.solar, { at: [13.6, TOP + 0.95, z], rot: [0.42, 0, 0] });
    for (const z of [-14, -11, -8, -5]) for (const x of [-17.4, -11.6, -10, -4.4]) b.box(0.06, 1.0, 0.06, P.steel, { at: [x, TOP, z] });
    for (const z of [-10, -7, -4]) for (const x of [10.8, 16.4]) b.box(0.06, 1.0, 0.06, P.steel, { at: [x, TOP, z] });
    b.cyl(0.09, 6.5, P.steel, { at: [3.6, TOP + 3.1, -10.6], rTop: 0.04, segs: 5 });
    b.cyl(0.5, 0.12, P.white, { at: [3.6, TOP + 5.2, -10.3], rot: [Math.PI / 2, 0, 0], segs: 10 });
    b.sphere(0.12, P.neonRed, { at: [3.6, TOP + 9.6, -10.6], segs: 5 });

    // ---- the forecourt: paving, parked cars, flag, a wall with a steel fence and a guard's cabin
    const Z = 19.4;
    b.box(52.6, 0.03, 27.6, P.paving, { at: [0, 0, 5.4], jitter: false });
    b.box(46, 0.03, 5.4, P.asphalt, { at: [0, 0.03, 14.2], jitter: false });
    b.box(7, 0.03, 3, P.asphalt, { at: [12, 0.03, 18.2], jitter: false });
    const GX = 12;
    wall(b, -26.6, Z, GX - 3.8, Z, 0.7, 0.3, stone, light);
    wall(b, GX + 3.8, Z, 26.6, Z, 0.7, 0.3, stone, light);
    for (const y of [1.2, 1.75]) {
      b.box(GX - 3.8 + 26.6, 0.06, 0.05, P.steel, { at: [(GX - 3.8 - 26.6) / 2, y, Z] });
      b.box(26.6 - GX - 3.8, 0.06, 0.05, P.steel, { at: [(GX + 3.8 + 26.6) / 2, y, Z] });
    }
    for (let x = -26.4; x < 26.6; x += 2.2) if (Math.abs(x - GX) > 3.9) b.box(0.07, 1.1, 0.07, P.steel, { at: [x, 0.8, Z] });
    b.sym((s) => {
      wall(b, s * 26.6, -19.2, s * 26.6, Z, 2.0, 0.24, render, light);
      b.box(1.0, 3.4, 1.0, stone, { at: [GX + s * 4.2, 0, Z] });
      b.box(1.3, 0.16, 1.3, light, { at: [GX + s * 4.2, 3.4, Z] });
      b.dome(0.5, light, { at: [GX + s * 4.2, 3.56, Z], segs: 8 });
    });
    wall(b, -26.7, -19.3, 26.7, -19.3, 2.0, 0.24, render, light);
    b.box(2.2, 2.5, 2.0, silver, { at: [18.4, 0, 16.6] });
    panes(b, [{ x: 18.4, y: 1.0, z: 17.6, w: 1.5, h: 1.0, f: '+z' }, { x: 17.3, y: 1.0, z: 16.6, w: 1.2, h: 1.0, f: '-x' }], dark);
    b.collider(2.2, 2, { at: [18.4, 0, 16.6] });
    indianFlag(b, [-10.6, 0, 8.6], 15);
    const cars = [P.white, P.acpSilver, P.doorRed, P.white];
    cars.forEach((c, i) => car(b, 'modern', c, [-24 + i * 2.7, 0.03, 4.6], 0));
    car(b, 'modern', P.white, [20.6, 0.03, 5.4], 0);
    autoRickshaw(b, [17.4, 0.06, 13.6], -1.7, { top: P.islamicGreen });
    lamp(b, 'modern', [-20, 0, 10.4], 0);
    lamp(b, 'modern', [22.4, 0, 10.4], 0);
    for (const [x, z, h] of [[-23.5, 17, 5], [-14, 17.4, 4.6], [-3, 17.4, 4.8], [23.6, 17.2, 5]] as const) neem(b, h, [x, 0, z]);

    // LED strips along the porch and the crown, lit for festivals and most other nights
    b.box(15.4, 0.08, 0.06, P.neonBlue, { at: [0, PL + 6.55, 9.13], jitter: false });
    b.box(GW, 0.08, 0.06, P.saffron, { at: [0, TOP + 2.7, Z1 + 0.98], jitter: false, glow: true });
  },
};
