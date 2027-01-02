import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, type BoxSpec } from './shared';

const W = 5.0; // cabin length along the front, log centre to log centre
const D = 4.2; // depth
const R = 0.14; // log radius
const S = 0.3; // course height
const N = 8; // courses in the front and back walls
const EAVE = N * S; // top of the wall
const RISE = 1.55; // roof rise
const OV = 0.35; // roof overhang

/**
 * One cabin centred on its own origin, front to +Z. `chim` is the gable end (+1 or -1) carrying the
 * chimney. Returns nothing; adds its own collider.
 */
function cabin(b: Builder, x: number, z: number, rot: number, chim: 1 | -1, o: { log: number; roof: number; door: number }): void {
  b.group({ at: [x, 0, z], rotY: rot }, () => {
    // chinking core: shows as pale lines in the grooves between the round logs
    b.box(W, EAVE, D, P.chinking);
    // front and back walls on the even courses, the ends on the odd ones, so the corners interlock;
    // every log runs past the corner, as a saddle notch leaves it
    for (let i = 0; i < N; i++) {
      for (const sz of [-1, 1]) b.log(R, W + 0.62, tint(o.log, ((i * 7) % 5) * 0.012 - 0.02), { at: [0, i * S - 0.02, (sz * D) / 2], segs: 6 });
      for (const sx of [-1, 1]) b.log(R, D + 0.62, tint(o.log, ((i * 3) % 5) * 0.012 - 0.025), { at: [(sx * W) / 2, i * S + S / 2 - 0.02, 0], axis: 'z', segs: 6 });
    }
    // roof of long riven boards with a gable of boards at each end
    const half = D / 2;
    b.gable(W + 0.3, D + 0.3, RISE, o.roof, { at: [0, EAVE, 0], overhang: OV, thick: 0.1, wall: P.oakSilver });
    // weight poles lying on the boards, two to a slope, and the butt log along each eave
    const tv = (0.1 * Math.hypot(half + 0.15, RISE)) / (half + 0.15);
    for (const sz of [-1, 1]) {
      for (const f of [0.3, 0.72]) {
        const dz = (half + 0.15) * f;
        const y = EAVE + RISE * (1 - f) + tv - 0.03;
        b.log(0.075, W + 1.2, P.oakSilver, { at: [0, y, sz * dz], segs: 5 });
      }
      const dzE = half + 0.15 + OV * 0.7;
      const yE = EAVE - (OV * 0.7 * RISE) / (half + 0.15) + tv - 0.03;
      b.log(0.08, W + 1.2, tint(P.oakSilver, -0.08), { at: [0, yE, sz * dzE], segs: 5 });
    }
    // the door: split planks on wooden pins, in a frame of two jamb boards
    const fz = D / 2 + R - 0.05;
    const dx = -chim * 0.9;
    b.panel(0.95, 1.85, P.oakDark, { at: [dx, 0.05, fz], facing: '+z', depth: 0.04 });
    b.panel(0.8, 1.75, o.door, { at: [dx, 0.08, fz + 0.02], facing: '+z', depth: 0.05 });
    b.box(1.0, 0.18, 0.5, P.oakDark, { at: [dx, 0, fz + 0.25] }); // a log step
    // a small window hole with a board shutter hung open, no glass
    b.panel(0.55, 0.5, P.timberBlack, { at: [chim * 1.3, 1.05, fz], facing: '+z', depth: 0.03 });
    b.panel(0.55, 0.52, o.door, { at: [chim * 1.3 + 0.58, 1.04, fz + 0.02], facing: '+z', depth: 0.04 });
    // a second hole in the back wall
    b.panel(0.5, 0.45, P.timberBlack, { at: [chim * 0.6, 1.1, -fz], facing: '-z', depth: 0.03 });
    // the chimney: a fieldstone firebox, then a tapering flue of sticks laid crosswise and daubed with clay
    const cx = chim * (W / 2 + R + 0.45);
    b.box(0.95, 1.3, 1.25, P.fieldstone, { at: [cx, 0, 0] });
    const top = EAVE + RISE + 0.75;
    b.cyl(0.42 * Math.SQRT2, top - 1.3, mix(P.mud, P.daub, 0.12), { at: [cx + chim * 0.02, 1.3, 0], rTop: 0.29 * Math.SQRT2, segs: 4, rotY: Math.PI / 4 });
    // the sticks show through the clay as ridges
    const sticks: BoxSpec[] = [];
    for (let k = 0; k < 7; k++) {
      const y = 1.6 + k * ((top - 1.8) / 7);
      const a = 0.42 - (0.13 * (y - 1.3)) / (top - 1.3);
      sticks.push([cx + chim * 0.02, y, 0, a * 2 + 0.05, 0.06, a * 2 + 0.05]);
    }
    boxes(b, sticks, mix(P.mud, P.oakDark, 0.45));
  });
  b.collider(W + 1.0, D + 0.8, { at: [x, 0, z], rotY: rot });
  b.collider(1.3, 1.4, { at: [x + Math.cos(rot) * chim * (W / 2 + 0.6), 0, z - Math.sin(rot) * chim * (W / 2 + 0.6)], rotY: rot });
}

/** A tree stump left from the clearing. */
function stump(b: Builder, x: number, z: number, r: number): void {
  b.cyl(r, b.range(0.35, 0.6), P.bark, { at: [x, 0, z], rTop: r * 0.85, segs: 6 });
}

export const logCabins: BuildingDef = {
  id: 'log-cabins',
  name: 'Log cabins',
  style: 'Colonial frontier',
  date: 'c. 1745',
  summary:
    'The first shelter on a new lot was a cabin of round logs, put up in a few days: one room on an earth floor, one door, a hole or two for light and no glass. ' +
    'Many who lived in cabins like these were labourers, newcomers and redemptioners, Germans and others who had sold years of unpaid work to pay for their passage across the Atlantic. ' +
    'Building with horizontal logs notched at the corners came to the Delaware with Swedish and Finnish settlers and again with the Germans. A cabin was what you built first; a squared-log or stone house was what you built to stay, and most cabins were gone within a lifetime.',
  materials: ['round logs', 'clay chinking', 'riven boards', 'sticks and clay', 'fieldstone'],
  lookFor: [
    { label: 'Saddle notches', note: 'Each log is hollowed to sit over the one crossing beneath it, so the ends run past the corner.', at: [-8.6 + W / 2 + 0.3, 1.4, 1.0 + D / 2 + 0.2] },
    { label: 'Chinking', note: 'Clay, moss and wood chips packed into the gaps between the round logs to keep out the wind.', at: [-8.6 - 1.2, 1.2, 1.0 + D / 2 + 0.1] },
    { label: 'Stick-and-clay chimney', note: 'Above a stone firebox the flue is a crib of sticks plastered with clay: cheap, quick and a fire risk.', at: [-8.6 - W / 2 - 0.6, 3.6, 1.0] },
    { label: 'Weight poles', note: 'Long riven boards held down by poles laid across them, so that no nails were needed.', at: [0.4, EAVE + 0.9, -3.0 + 1.0] },
    { label: 'Tree stumps', note: 'The lot has just been cleared: the stumps were left to rot rather than pulled.', at: [3.8, 0.7, 4.6] },
  ],
  influences: ['log-building', 'pennsylvania-germans'],
  build(b) {
    const hero = b.variant === 0;
    const log = b.pick([P.hewnLog, tint(P.hewnLog, -0.05), mix(P.hewnLog, P.oakSilver, 0.3)]);
    const roof = b.pick([P.cedarShake, mix(P.cedarShake, P.oakSilver, 0.4)]);
    const doors = [P.oak, P.oakDark, mix(P.oak, P.oakSilver, 0.4)];
    const three = hero || b.chance(0.6);

    // trampled earth round the cabins and a path out to the street
    patch(b, 25.4, 15.4, mix(P.grassDry, P.earth, 0.25), [0, 0], 0.02);
    patch(b, 6.5, 5.5, P.earth, [-8.6, 1.4], 0.035);
    patch(b, 6.5, 5.5, P.earth, [three ? 0.4 : 3.0, -2.6], 0.035);
    if (three) patch(b, 6.5, 5.5, P.earth, [8.3, 1.8], 0.035);
    patch(b, 1.6, 4.0, P.earth, [-4.4, 6.0], 0.04);

    cabin(b, -8.6, 1.0, 0.06, -1, { log, roof, door: b.pick(doors) });
    if (three) {
      cabin(b, 0.4, -3.0, -0.04, hero ? 1 : b.pick([1, -1] as const), { log: tint(log, 0.03), roof, door: b.pick(doors) });
      cabin(b, 8.3, 1.4, -0.1, 1, { log: tint(log, -0.02), roof: tint(roof, 0.03), door: b.pick(doors) });
    } else {
      cabin(b, 3.0, -2.6, -0.05, 1, { log: tint(log, 0.03), roof, door: b.pick(doors) });
    }

    // stumps of the felled trees, and the woodpile they fed
    for (const [sx, sz] of [[3.8, 4.6], [-2.2, 4.2], [11.6, -5.8], [-11.8, -5.2], [5.8, -6.6], [-4.6, -6.8], [12.0, 6.6], [-11.4, 6.4]] as const) {
      stump(b, sx + b.range(-0.3, 0.3), sz + b.range(-0.3, 0.3), b.range(0.22, 0.34));
    }
    b.loose(() => {
      for (let i = 0; i < 6; i++) {
        const row = i < 3 ? 0 : 1;
        b.log(0.14, 1.8, tint(P.hewnLog, -0.05 + (i % 3) * 0.03), { at: [-4.2, row * 0.25, -1.0 + (i % 3) * 0.3 + row * 0.15], axis: 'z', segs: 6 });
      }
    });
    // chopping block with its axe, and a kettle on a tripod over an outdoor fire
    b.loose(() => {
      b.cyl(0.3, 0.55, P.bark, { at: [-3.2, 0, 0.6], segs: 7 });
      b.beam([-3.2, 0.55, 0.6], [-3.0, 1.05, 0.9], 0.05, 0.05, P.oak);
      b.box(0.05, 0.16, 0.2, P.iron, { at: [-3.2, 0.5, 0.58] });
    });
    const kx = 3.4;
    const kz = 1.8;
    b.loose(() => {
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        b.beam([kx + Math.cos(a) * 0.7, 0, kz + Math.sin(a) * 0.7], [kx, 1.5, kz], 0.06, 0.06, P.oakDark);
      }
      b.cyl(0.22, 0.28, P.castIron, { at: [kx, 0.6, kz], rTop: 0.18, segs: 8 });
      b.beam([kx, 0.88, kz], [kx, 1.5, kz], 0.015, 0.015, P.iron);
      b.cyl(0.5, 0.08, P.timberBlack, { at: [kx, 0, kz], segs: 7 });
    });
    // a little brush-fenced garden patch
    patch(b, 3.4, 2.2, P.soil, [-0.4, 3.6], 0.06);
    b.lasting(() => {
      for (let i = 0; i < 4; i++) b.box(2.9, 0.2, 0.22, i % 2 ? P.leafAutumn : P.leaf, { at: [-0.4, 0.06, 2.85 + i * 0.5] });
    });
  },
};
