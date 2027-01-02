import * as THREE from 'three';
import { P, car, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { arrow, ground, neon, pillow, prism, roundedRect, star } from './shared';

const L = 15.0; // the diner car, long side to the road
const Wd = 4.8;
const R = 1.7; // radius of its rounded ends
const ZC = -0.4; // its centre line
const ZF = ZC + Wd / 2; // its front
const FL = 0.85; // floor level: diners stood on a low foundation
const WB = 1.75; // bottom of the window band
const WT = 2.75; // top of it
const EV = 3.25; // eaves of the car

/** A grid of glass blocks on a wall face facing `facing`: a pale panel with the mortar lines drawn as flat strips. */
function glassBlock(b: Builder, w: number, h: number, at: [number, number, number], rotY: number): void {
  b.group({ at, rotY }, () => {
    b.panel(w, h, mix(P.glass, P.white, 0.45), { depth: 0.08, mat: 'glass' });
    const pos: number[] = [];
    const z = 0.1;
    const q = (x0: number, y0: number, x1: number, y1: number) => pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
    const n = Math.round(w / 0.3);
    const m = Math.round(h / 0.3);
    for (let i = 1; i < n; i++) q(-w / 2 + (i * w) / n - 0.015, 0, -w / 2 + (i * w) / n + 0.015, h);
    for (let j = 1; j < m; j++) q(-w / 2, (j * h) / m - 0.015, w / 2, (j * h) / m + 0.015);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.computeVertexNormals();
    b.add(g, P.concreteWhite, { jitter: false });
  });
}

export const diner: BuildingDef = {
  id: 'diner',
  name: 'Stainless-steel diner',
  style: 'Streamline Moderne',
  date: 'c. 1941',
  summary:
    'The diner began as the horse-drawn lunch wagon of the 1870s and grew into a small restaurant built complete in a factory, most of them in New Jersey by firms such as Jerry O’Mahony of Elizabeth and Kullman of Newark, and hauled to its site on a truck. That is why it is long and narrow: it had to travel by road. ' +
    'By 1941 the makers sold the look of the streamlined trains: rounded ends, sides of fluted stainless steel banded with coloured porcelain enamel, a long strip of windows over the booths, a vestibule of glass block and a neon sign on the roof. ' +
    'Inside are a counter with stools, a row of booths and the grill in full view; the kitchen is in a plain block built on behind. It stands alone on the highway out of town, open all night for drivers and the shift workers of the mills.',
  materials: ['stainless steel', 'porcelain enamel', 'glass block', 'concrete', 'neon'],
  modelledOn:
    'The streamlined stainless-steel diners built around 1940 by the Jerry O’Mahony Diner Company of Elizabeth and the Kullman Dining Car Company of Newark, New Jersey: a generic example, not a copy of any one diner.',
  lookFor: [
    { label: 'Rounded ends', note: 'The ends curve like the observation car of a streamlined train: speed and modernity in a building that never moves again.', at: [-L / 2 - 0.1, 2.3, ZC] },
    { label: 'Enamel bands', note: 'Stripes of coloured porcelain enamel on stainless steel: easy to wipe clean and bright from the road.', at: [3.5, 1.3, ZF + 0.12] },
    { label: 'Glass block vestibule', note: 'The entrance porch of glass blocks keeps the draught out and glows when the lights are on.', at: [-1.1, 2.0, ZF + 1.0] },
    { label: 'Roof sign', note: 'A neon sign on the roof, to be read from a car a long way off at night.', at: [3.4, EV + 2.4, ZC + 0.2] },
    { label: 'Kitchen block', note: 'The kitchen in a plain block built on site behind the factory-made dining car.', at: [6.7, 2.2, ZC - Wd / 2 - 2.4] },
  ],
  influences: ['roadside', 'art-deco'],
  build(b) {
    const band = b.pick([P.neonRed, P.cladBlue, tint(P.cladGreen, -0.05), P.cladRed]);
    const band2 = b.pick([P.cladYellow, P.cream, P.white]);
    const steel = P.stainless;
    const plan = roundedRect(L, Wd, R, 0, ZC, 5);
    const grow = (d: number) => roundedRect(L + 2 * d, Wd + 2 * d, R + d, 0, ZC, 5);

    // the lot: gravel parking in front by the road, a strip of grass behind
    ground(b, 23.8, 12 - ZF + 0.2, P.gravel, [0, (12 + ZF - 0.2) / 2], 0.04);
    ground(b, 14.0, ZF + 4.0, tint(P.gravel, -0.08), [0, (ZF - 4.0) / 2], 0.03);

    // ---------------- the car: foundation, stainless sides with enamel bands, a ribbon of windows, a pillowed roof
    prism(b, grow(-0.15), 0.4, P.concrete);
    prism(b, plan, WB - 0.4, steel, 0.4);
    for (const [y, c] of [[0.75, band], [1.05, band2], [1.3, band]] as const) prism(b, grow(0.03), 0.16, c, y, { jitter: false });
    prism(b, grow(-0.08), WT - WB, P.glassDark, WB, { mat: 'glass' });
    prism(b, plan, EV - WT, steel, WT);
    prism(b, grow(0.03), 0.14, band, WT + 0.16, { jitter: false });
    prism(b, grow(0.04), 0.06, steel, WB - 0.03);
    // window mullions down the long sides and round the ends
    for (const s of [1, -1]) {
      for (const x of spread(11, -L / 2 + R, L / 2 - R)) b.box(0.08, WT - WB, 0.08, steel, { at: [x, WB, ZC + s * (Wd / 2 - 0.06)], jitter: false });
    }
    for (const s of [1, -1]) {
      for (const a of [0.35, 0.8, 1.25].flatMap((v) => [v, Math.PI - v])) {
        const x = s * (L / 2 - R + Math.sin(a) * (R - 0.06));
        const z = ZC + Math.cos(a) * (R - 0.06);
        b.box(0.08, WT - WB, 0.08, steel, { at: [x, WB, z], jitter: false });
      }
    }
    // the roof: a soft rounded slab with a raised monitor down the middle, ventilators on top
    pillow(b, roundedRect(L - 0.6, Wd - 0.6, R - 0.3, 0, ZC, 4), 0.05, 0.3, tint(steel, -0.06), EV);
    pillow(b, roundedRect(L - 4.4, 1.6, 0.6, 0, ZC, 3), 0.25, 0.15, tint(steel, 0.02), EV + 0.35);
    for (const x of [-4.5, 0, 4.5]) b.cyl(0.22, 0.45, steel, { at: [x, EV + 0.6, ZC - 1.4], segs: 8 });

    // ---------------- the glass-block vestibule on the front, with steps
    const VX = -1.1;
    const VW = 2.4;
    const VD = 1.7;
    b.box(VW, 0.85, VD, P.concrete, { at: [VX, 0, ZF + VD / 2 - 0.1] });
    b.box(VW, EV - FL, VD, steel, { at: [VX, FL, ZF + VD / 2 - 0.1] });
    b.sym((s) => glassBlock(b, VD - 0.4, 1.6, [VX + s * VW / 2, FL + 0.55, ZF + VD / 2 - 0.1], s * Math.PI / 2));
    b.panel(1.0, 2.1, steel, { at: [VX, FL, ZF + VD - 0.1], facing: '+z', depth: 0.06 });
    b.panel(0.6, 1.2, P.glassDark, { at: [VX, FL + 0.7, ZF + VD - 0.1], facing: '+z', depth: 0.08, mat: 'glass' });
    glassBlock(b, 0.55, 1.9, [VX - 0.85, FL + 0.2, ZF + VD - 0.1], 0);
    glassBlock(b, 0.55, 1.9, [VX + 0.85, FL + 0.2, ZF + VD - 0.1], 0);
    pillow(b, roundedRect(VW + 0.2, VD + 0.2, 0.5, VX, ZF + VD / 2, 3), 0.05, 0.12, band, EV);
    b.stairs(1.6, FL, 1.2, 4, P.concrete, { at: [VX, 0, ZF + VD + 0.5] });

    // ---------------- the kitchen block behind, built on site
    const KX0 = -3.4;
    const KX1 = 6.6;
    const KZ1 = ZC - Wd / 2 + 0.2;
    const KZ0 = KZ1 - 5.0;
    const kw = KX1 - KX0;
    const kd = KZ1 - KZ0;
    const kx = (KX0 + KX1) / 2;
    const kz = (KZ0 + KZ1) / 2;
    b.box(kw, 3.0, kd, P.stucco, { at: [kx, 0, kz] });
    b.box(kw + 0.2, 0.25, kd + 0.2, P.concrete, { at: [kx, 3.0, kz] });
    b.panel(1.0, 2.1, P.cladGrey, { at: [KX1, 0.2, kz], facing: '+x' });
    b.box(1.2, 0.2, 1.0, P.concrete, { at: [KX1 + 0.6, 0, kz] });
    for (const x of [KX0 + 2, kx + 1.5]) b.window(1.2, 0.8, { at: [x, 1.7, KZ0], facing: '-z', frame: P.white, bars: [2, 1], border: 0.06 });
    b.window(1.2, 0.8, { at: [KX0, 1.7, kz], facing: '-x', frame: P.white, bars: [2, 1], border: 0.06 });
    b.box(0.6, 1.8, 0.6, P.steel, { at: [kx + 2.5, 3.2, kz - 0.8] });
    b.cone(0.5, 0.35, P.steel, { at: [kx + 2.5, 5.0, kz - 0.8], segs: 4 });
    b.box(0.8, 1.6, 0.8, P.brickRed, { at: [KX0 + 1.0, 3.2, kz] });
    for (const x of [KX0 + 4.5, KX0 + 5.3]) b.cyl(0.32, 1.0, P.cladGreen, { at: [x, 0.03, KZ0 - 0.5], segs: 8 });

    // ---------------- the roof sign: a long enamel board in a neon frame, with a star at each end
    const SY = EV + 1.0;
    const SW = 7.6;
    const SH = 1.5;
    const SX = 3.0;
    for (const x of [SX - SW / 2 + 0.6, SX + SW / 2 - 0.6]) {
      b.box(0.1, SY - EV + 0.3, 0.1, P.steel, { at: [x, EV - 0.1, ZC + 0.4] });
      b.beam([x, EV + 0.1, ZC - 0.8], [x, SY + 0.6, ZC + 0.35], 0.06, 0.06, P.steel);
    }
    b.box(SW, SH, 0.2, P.porcelainEnamel, { at: [SX, SY, ZC + 0.4] });
    b.box(SW + 0.2, 0.18, 0.28, band, { at: [SX, SY - 0.09, ZC + 0.4] });
    b.box(SW + 0.2, 0.18, 0.28, band, { at: [SX, SY + SH - 0.09, ZC + 0.4] });
    for (const f of ['+z', '-z'] as const) {
      const z = ZC + 0.4 + (f === '+z' ? 0.1 : -0.1);
      const at: [number, number, number] = [SX, SY, z];
      neon(b, [[-SW / 2 + 0.15, 0.2], [SW / 2 - 0.15, 0.2], [SW / 2 - 0.15, SH - 0.2], [-SW / 2 + 0.15, SH - 0.2]], P.neonRed, { at, facing: f, out: 0.06, closed: true, t: 0.07 });
      // the model does not letter the name: a steaming coffee cup in blue neon between chevrons
      neon(b, [[-0.45, 1.05], [-0.36, 0.42], [0.36, 0.42], [0.45, 1.05], [-0.45, 1.05]], P.neonBlue, { at, facing: f, out: 0.08, t: 0.08 });
      neon(b, [[0.42, 0.95], [0.7, 0.9], [0.68, 0.6], [0.38, 0.55]], P.neonBlue, { at, facing: f, out: 0.08, t: 0.07 });
      neon(b, [[-0.7, 0.32], [0.7, 0.32]], P.neonBlue, { at, facing: f, out: 0.08, t: 0.07 });
      for (const x of [-0.18, 0.12]) neon(b, [[x, 1.12], [x + 0.1, 1.22], [x - 0.02, 1.32]], P.neonBlue, { at, facing: f, out: 0.08, t: 0.05 });
      for (const sx of [-1, 1]) {
        for (const k of [0, 1, 2]) {
          const x0 = sx * (1.3 + k * 0.55);
          neon(b, [[x0, 0.45], [x0 + sx * 0.3, 0.75], [x0, 1.05]], P.neonRed, { at, facing: f, out: 0.08, t: 0.07 });
        }
      }
      star(b, 0.45, P.neonRed, { at: [SX + (f === '+z' ? -1 : 1) * (SW / 2 - 0.6), SY + SH / 2, z], facing: f, depth: 0.1 });
      star(b, 0.45, P.neonRed, { at: [SX + (f === '+z' ? 1 : -1) * (SW / 2 - 0.6), SY + SH / 2, z], facing: f, depth: 0.1 });
    }

    // ---------------- at the road: a pole sign with an arrow pointing in
    b.group({ at: [9.6, 0, 10.6] }, () => {
      b.cyl(0.12, 5.6, P.steel, { segs: 6 });
      b.box(2.8, 1.2, 0.18, band, { at: [-0.8, 4.4, 0] });
      b.box(2.6, 1.0, 0.2, P.porcelainEnamel, { at: [-0.8, 4.5, 0] });
      for (const f of ['+z', '-z'] as const) {
        const z = f === '+z' ? 0.1 : -0.1;
        arrow(b, 2.2, 0.32, P.neonRed, { at: [-0.8, 5.0, z], facing: f, dir: f === '+z' ? Math.PI + 0.35 : -0.35, depth: 0.06 });
      }
      b.cone(0.3, 0.6, band, { at: [0, 5.6, 0], segs: 8 });
    });

    // ---------------- behind: rough grass, a board fence and a couple of trees
    for (const x of [-9.0, -5.8, 8.8]) shadeTree(b, b.range(5.5, 7), { at: [x, 0, b.range(-9.4, -8.8)], kind: 'round' });
    for (const x of spread(16, -11.8, 11.8)) b.box(1.45, 1.6, 0.06, tint(P.oak, b.range(-0.05, 0.03)), { at: [x, 0, -11.8] });

    // ---------------- three cars of the day pulled up nose-in
    car(b, 'thirties', b.pick([P.black, P.doorGreen, 0x5a4a3a]), [-7.2, 0, 7.4], Math.PI);
    car(b, 'thirties', b.pick([P.doorBlue, P.black, 0x7a2a26]), [-4.4, 0, 7.4], Math.PI);
    car(b, 'thirties', b.pick([0x8a8a80, P.black, P.doorGreen]), [4.8, 0, 7.6], Math.PI);

    // ---------------- colliders
    b.collider(L, Wd, { at: [0, 0, ZC] });
    b.collider(VW, VD + 1.2, { at: [VX, 0, ZF + VD / 2 + 0.4] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(0.4, 0.4, { at: [9.6, 0, 10.6] });
    for (const x of [-7.2, -4.4, 4.8]) b.collider(1.8, 4.2, { at: [x, 0, 7.5] });
  },
};
