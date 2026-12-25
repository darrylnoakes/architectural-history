import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { boxLorry, ground, plainCar, railing, signBars, worker } from './shared';

/*
 * A high-technology plant in an industrial park, 1991 (stands alone, 84 × 60): a windowless white
 * metal box with fan units and ducts on its back half, a plant building joined to it by a pipe
 * bridge, a glass-fronted office and lobby, an artificial stream, a guardhouse and car parks.
 * Revision of 2016: solar panels over the roof and part of the car park, and a logistics bay.
 */

const F = { x0: -30, x1: 18, z0: -27, z1: 1, h: 15 };
const O = { x0: -30, x1: -4, z0: 1, z1: 10, h: 9 };

export const cleanPlant: BuildingDef = {
  id: 'clean-plant',
  name: 'Clean-room plant',
  style: 'High-technology industrial',
  date: '1991',
  summary:
    'A plant for electronic parts, by an expressway interchange, planned at the height of the bubble and opened as it burst. A speck of dust ruins the work, so the factory is a box without windows: inside, air is blown down through filtered ceilings all day and night by fans whose machinery fills the roof and a building of its own. ' +
    'Workers in hooded white suits are the chief source of dirt. ' +
    'From the road it shows a glazed lobby, an artificial stream and a lawn, to look like a laboratory. After the 1990s firms of this kind took on more and more hands through labour agencies on short contracts, among them Brazilians of Japanese descent, for whom entry to Japan was eased in 1990.',
  materials: ['steel frame', 'insulated white metal panels', 'aluminium and glass', 'steel ducts and pipework', 'asphalt'],
  modelledOn: 'Generic, after the electronics and glass plants of the Koka, Yasu and Kusatsu industrial parks in Shiga',
  revisions: [
    { year: 2016, note: 'Rows of solar panels cover the roof and shade a line of parked cars: since 2012 electricity companies have had to buy solar power at a fixed price. A logistics bay has been added at the side.' },
  ],
  lookFor: [
    { label: 'Box without windows', note: 'Daylight, dust, vibration and changes of temperature are all kept out. The joints of the metal panels are the only pattern.', at: [8, 9, 1.4] },
    { label: 'Fan units', note: 'Rows of air handlers and exhaust fans: a clean room changes its air hundreds of times an hour.', at: [-6, 17.6, -17] },
    { label: 'Pipe bridge', note: 'Chilled water, pure water, gases and power cross from the plant building to the box above the lorries’ heads.', at: [22, 8.8, -13] },
    { label: 'Lobby', note: 'All the glass is here, where visitors come.', at: [-7, 4, 14.6] },
    { label: 'Artificial stream', note: 'Pumped water, boulders and clipped azaleas: corporate landscape of the bubble years.', at: [-20, 0.4, 18.4] },
    { label: 'Gas tanks', note: 'Liquid nitrogen, to keep the air away from the work.', at: [37.6, 7, -1] },
  ],
  build(b) {
    const white = b.pick([P.cladWhite, P.shinkansenWhite, tint(P.cladWhite, -0.02)]);
    const seam = tint(P.cladGrey, 0.25);
    const accent = b.pick([P.shinkansenBlue, P.cladGreen, P.totanBlue]);
    const late = b.since(2016);
    const xc = (F.x0 + F.x1) / 2;
    const zc = (F.z0 + F.z1) / 2;
    const w = F.x1 - F.x0;
    const d = F.z1 - F.z0;

    // ---- the ground: asphalt, and a lawn in front of the office
    ground(b, [[-41.6, 29.6], [-41.6, -29.6], [41.6, -29.6], [41.6, 29.6]], tint(P.tarmac, 0.1));
    ground(b, [[-40.6, 12.6], [-13, 12.6], [-13, 28], [-40.6, 28]], P.grass, { y: 0.03 });

    // ---- the box
    b.box(w, F.h, d, white, { at: [xc, 0, zc] });
    b.box(w + 0.1, 1.0, d + 0.1, P.concrete, { at: [xc, 0, zc] });
    b.box(w + 0.16, 1.1, d + 0.16, accent, { at: [xc, F.h - 2.6, zc] });
    for (const y of [4.2, 7.4, 10.6]) b.box(w + 0.05, 0.07, d + 0.05, seam, { at: [xc, y, zc], jitter: false });
    b.box(w + 0.3, 0.35, d + 0.3, P.aluminium, { at: [xc, F.h, zc] });
    b.box(w - 0.6, 0.06, d - 0.6, tint(P.concrete, 0.04), { at: [xc, F.h + 0.32, zc], jitter: false });
    for (const x of linspace(9, F.x0 + 5, F.x1 - 5)) {
      b.box(0.05, F.h - 1, d + 0.05, seam, { at: [x, 1, zc], jitter: false });
    }
    for (const z of linspace(4, F.z0 + 5, F.z1 - 5)) b.box(w + 0.05, F.h - 1, 0.05, seam, { at: [xc, 1, z], jitter: false });
    for (const [x, z, f] of [[F.x1, -4, '+x'], [F.x0, -20, '-x']] as [number, number, '+x' | '-x'][]) b.panel(1.4, 2.3, P.cladGrey, { at: [x, 0.1, z], facing: f, depth: 0.1 });
    b.panel(4.2, 4.4, tint(P.steel, 0.08), { at: [F.x1, 0.1, -22.5], facing: '+x', depth: 0.1 });
    b.panel(1.4, 2.3, P.cladGrey, { at: [8, 0.1, F.z1], facing: '+z', depth: 0.1 });
    signBars(b, 7, 1.8, accent, [11, 9.6, F.z1 + 0.06], '+z', 5);

    // ---- on the back half of the roof: air handlers, exhaust fans, ducts, stacks
    const ry = F.h + 0.35;
    for (const x of linspace(8, F.x0 + 4, F.x1 - 4)) {
      b.box(3.6, 2.0, 2.6, tint(white, -0.05), { at: [x, ry + 0.3, -17] });
      b.panel(2.8, 1.1, P.cladGrey, { at: [x, ry + 0.8, -15.7], facing: '+z' });
      b.sym((s) => b.cyl(0.62, 0.35, P.cladGrey, { at: [x + s * 0.85, ry + 2.3, -17], segs: 8 }));
      b.box(0.8, 0.8, 3.4, P.aluminium, { at: [x, ry + 0.4, -20.2] });
    }
    for (const z of [-22.6, -24.6]) b.box(w - 6, 1.2, 1.2, P.aluminium, { at: [xc, ry + 0.4, z] });
    for (const x of [-22, -6, 10]) {
      b.cyl(0.55, 6, P.stainless, { at: [x, ry, -25.4], segs: 10 });
      b.cyl(0.72, 0.4, P.cladGrey, { at: [x, ry + 5.6, -25.4], segs: 10 });
    }
    b.box(7, 3.2, 6, white, { at: [F.x1 - 5, ry, -8] }); // the lift head
    b.box(7.2, 0.3, 6.2, P.aluminium, { at: [F.x1 - 5, ry + 3.2, -8] });

    // ---- the plant building: louvres, cooling towers, chillers; and the pipe bridge
    const u = { x: 33, z: -17, w: 13.6, d: 20, h: 8.5 };
    b.box(u.w, u.h, u.d, tint(P.cladGrey, 0.18), { at: [u.x, 0, u.z] });
    b.box(u.w + 0.2, 0.35, u.d + 0.2, P.aluminium, { at: [u.x, u.h, u.z] });
    for (const z of [-23, -17, -11]) {
      b.panel(4.2, 4.6, tint(P.steel, -0.12), { at: [u.x + u.w / 2, 2.6, z], facing: '+x' });
      for (const y of [3.4, 4.4, 5.4, 6.4]) b.panel(4.3, 0.12, P.aluminium, { at: [u.x + u.w / 2, y, z], facing: '+x', depth: 0.14 });
      b.box(4.2, 2.4, 4.2, tint(white, -0.03), { at: [u.x - 2.6, u.h + 0.5, z] });
      b.cyl(1.6, 0.8, P.cladGrey, { at: [u.x - 2.6, u.h + 2.9, z], segs: 12 });
    }
    b.panel(4, 4.2, tint(P.steel, 0.08), { at: [u.x, 0.1, u.z + u.d / 2], facing: '+z', depth: 0.1 });
    b.cyl(0.6, 13, P.stainless, { at: [38, 0, -25.4], segs: 10 });
    for (const z of [-14.2, -11.8]) {
      b.box(8.4, 0.25, 0.25, P.steel, { at: [22.1, 8.0, z] });
      b.box(8.4, 0.2, 0.2, P.steel, { at: [22.1, 10.0, z] });
      for (const x of [19, 22.1, 25.2]) b.box(0.18, 2, 0.18, P.steel, { at: [x, 8.1, z] });
    }
    b.box(8.4, 0.15, 2.6, P.steel, { at: [22.1, 7.95, -13] });
    for (const [z, y, c, r] of [[-13.7, 8.2, P.aluminium, 0.38], [-12.8, 8.2, P.totanBlue, 0.3], [-12.1, 8.2, P.cladYellow, 0.16], [-13.3, 9.1, P.cladGreen, 0.24]] as [number, number, number, number][]) b.log(r, 8.6, c, { at: [22.1, y, z], segs: 8 });
    b.box(0.5, 8, 2.2, P.steel, { at: [22.1, 0, -13] });

    // ---- the gas tanks in their fenced yard
    for (const x of [35.4, 39]) {
      b.box(3.0, 0.4, 3.0, P.concrete, { at: [x, 0, -3.4] });
      b.cyl(1.25, 8, P.white, { at: [x, 1.0, -3.4], segs: 12 });
      b.dome(1.25, P.white, { at: [x, 9.0, -3.4], squash: 0.6, segs: 12 });
      b.sym((s) => b.sym((q) => b.box(0.16, 1, 0.16, P.steel, { at: [x + s * 0.8, 0.3, -3.4 + q * 0.8], jitter: false })));
    }
    railing(b, 32.8, -0.6, 41, -0.6, 1.8, P.steel, 2.7);
    railing(b, 32.8, -6.4, 32.8, -0.6, 1.8, P.steel, 3);

    // ---- the office: two storeys, long ribbons of glass; at its end the lobby
    const ow = O.x1 - O.x0;
    const oxc = (O.x0 + O.x1) / 2;
    const ozc = (O.z0 + O.z1) / 2;
    b.box(ow, O.h, O.z1 - O.z0, white, { at: [oxc, 0, ozc] });
    for (const y of [1.2, 5.2]) {
      b.panel(ow - 9, 2.0, P.glassBlue, { at: [oxc - 3.6, y, O.z1], facing: '+z', mat: 'glass' });
      for (const x of linspace(8, O.x0 + 1, O.x1 - 8.2)) b.box(0.08, 2.0, 0.16, P.aluminium, { at: [x, y, O.z1], jitter: false });
      b.panel(6.6, 2.0, P.glassBlue, { at: [O.x0, y, ozc], facing: '-x', mat: 'glass' });
    }
    b.box(ow + 0.3, 0.35, O.z1 - O.z0 + 0.3, P.aluminium, { at: [oxc, O.h, ozc] });
    const lx = -7;
    b.cyl(4.6, 8.0, P.glass, { at: [lx, 0.2, O.z1], segs: 20, mat: 'glass' });
    b.cyl(5.2, 0.4, P.aluminium, { at: [lx, 8.2, O.z1], segs: 20 });
    b.cyl(4.72, 0.35, white, { at: [lx, 4.0, O.z1], segs: 20 });
    for (const a of linspace(9, -Math.PI / 2, Math.PI / 2)) b.box(0.1, 8, 0.1, P.aluminium, { at: [lx + Math.sin(a) * 4.62, 0.2, O.z1 + Math.cos(a) * 4.62], jitter: false });
    b.box(5.4, 0.25, 3.4, P.aluminium, { at: [lx, 3.1, O.z1 + 6] });
    b.sym((s) => b.cyl(0.1, 3.1, P.stainless, { at: [lx + s * 2.3, 0, O.z1 + 7.2], segs: 6 }));
    b.light([lx, 0, O.z1 + 6.5], 7, 0xfff4e0);
    ground(b, [[-12.6, 13], [-1.4, 13], [-1.4, 20.6], [-12.6, 20.6]], P.paving, { y: 0.03 });

    // ---- the stream across the lawn, with boulders and azaleas
    const mid = (x: number): number => 19 + Math.sin(x * 0.28) * 2.2;
    const xs = linspace(13, -40, -15);
    const band = (k: number): [number, number][] => [...xs.map((x) => [x, mid(x) - k] as [number, number]), ...[...xs].reverse().map((x) => [x, mid(x) + k] as [number, number])];
    ground(b, band(1.25), P.rakedGravel, { y: 0.05, t: 0.05 });
    b.group({ at: [0, 0.06, 0] }, () => ground(b, band(0.8), P.water, { y: 0.03, t: 0.05 }));
    for (const x of linspace(9, -38.5, -16.5)) {
      const s = Math.round(x) % 2 ? 1 : -1;
      b.blob(b.range(0.3, 0.6), P.ishigaki, { at: [x, 0.12, mid(x) + s * 1.25], stretch: [1.2, 0.8, 1], detail: 0 });
      if (s > 0) b.blob(0.55, P.hedge, { at: [x + 1, 0.2, mid(x) - 2.0], stretch: [1.2, 0.8, 1.2], detail: 0 });
    }
    for (const [x, z] of [[-37, 14.6], [-29, 25.6], [-19, 25], [-14.8, 15]] as [number, number][]) b.tree(5.5, { at: [x, 0, z] });
    b.box(4.6, 1.5, 0.5, P.granite, { at: [-9.4, 0, 27.2] });
    signBars(b, 3.6, 0.8, P.aluminium, [-9.4, 0.4, 27.46], '+z', 5);

    // ---- the guardhouse, the barrier and the fence
    b.box(3.0, 2.8, 3.0, white, { at: [0.6, 0, 26.4] });
    b.box(3.8, 0.25, 3.8, accent, { at: [0.6, 2.8, 26.4] });
    b.panel(2.4, 1.2, P.glassDark, { at: [0.6, 1.1, 27.9], facing: '+z' });
    b.sym((s) => b.panel(2.4, 1.2, P.glassDark, { at: [0.6 + s * 1.5, 1.1, 26.4], facing: s > 0 ? '+x' : '-x' }));
    b.light([0.6, 0, 28.4], 5, 0xf2f6ff);
    b.box(0.35, 1.1, 0.35, P.doorYellow, { at: [2.9, 0, 27.6], jitter: false });
    b.box(5.2, 0.1, 0.1, P.white, { at: [5.6, 0.95, 27.6], jitter: false });
    for (const [x0, x1] of [[-41.2, -12.4], [-6.4, -1.4], [9, 41.2]]) railing(b, x0, 29.2, x1, 29.2, 1.5, P.aluminium, 5);
    railing(b, -41.2, -29.2, 41.2, -29.2, 1.8, P.steel, 7);
    railing(b, -41.2, -29.2, -41.2, 29.2, 1.8, P.steel, 7);
    railing(b, 41.2, -29.2, 41.2, 29.2, 1.8, P.steel, 7);

    // ---- the car park
    const cols = [P.white, P.steel, 0x26282c, P.white, 0x7c2f2c, P.aluminium, 0x2a3f63, P.white, 0x3d4a40, P.steel];
    const xs2 = linspace(12, 10.4, 39);
    for (const z of [6.2, 13.0, 21.6]) for (const x of [...xs2, 41.6]) b.box(0.1, 0.02, 4.8, P.white, { at: [x - 1.3, 0.036, z], jitter: false });
    for (const [i, x] of xs2.entries()) {
      if (i % 7 !== 3) plainCar(b, cols[(i * 3) % 10], [x, 0.04, 6.2], Math.PI);
      if (i % 5 !== 2) plainCar(b, cols[(i * 7 + 1) % 10], [x, 0.04, 13], 0);
      if (i % 4 !== 1) plainCar(b, cols[(i * 3 + 5) % 10], [x, 0.04, 21.6], 0);
    }
    for (const x of [16.6, 31]) {
      b.cyl(0.09, 7.5, P.steel, { at: [x, 0, 17.6], segs: 6, rTop: 0.06 });
      b.box(1.8, 0.1, 0.3, P.steel, { at: [x, 7.5, 17.6] });
      b.sym((s) => b.box(0.5, 0.04, 0.22, P.windowLit, { at: [x + s * 0.65, 7.46, 17.6], jitter: false }));
      b.light([x, 0, 17.6], 11, 0xf2f6ff);
    }
    for (const [x, z, r] of [[-5, 19, 0.4], [-3.4, 18.2, 2], [5, 12, 1]] as [number, number, number][]) worker(b, [x, 0.04, z], r, b.pick([P.white, P.doorBlue, P.cladGrey]));

    b.collider(w, d, { at: [xc, 0, zc] });
    b.collider(ow, O.z1 - O.z0, { at: [oxc, 0, ozc] });
    b.collider(9.2, 5, { at: [lx, 0, O.z1 + 2] });
    b.collider(u.w, u.d, { at: [u.x, 0, u.z] });
    b.collider(8, 5, { at: [37, 0, -3.4] });
    b.collider(3, 3, { at: [0.6, 0, 26.4] });

    // ---- 2016: the logistics bay on the left, and solar panels
    const panel = (len: number, x: number, y: number, z: number): void => void b.beam([x, y, z + 0.95], [x, y + 0.75, z - 0.95], len, 0.07, P.solar, { jitter: false });
    if (late) {
      for (const z of linspace(5, -2.2, -12.4)) {
        panel(32, F.x0 + 18, ry + 0.4, z);
        b.box(32, 0.3, 0.1, P.aluminium, { at: [F.x0 + 18, ry, z + 0.6], jitter: false });
      }
      for (const z of [3.2, 7]) panel(24, -18, O.h + 0.7, z);
      for (const x of linspace(6, 10, 39.4)) b.box(0.14, 2.7, 0.14, P.steel, { at: [x, 0, 8.6], jitter: false });
      b.beam([24.7, 2.75, 9.2], [24.7, 3.3, 3.6], 31, 0.12, P.solar, { jitter: false });
      b.box(8.4, 7, 19, tint(P.cladWhite, -0.05), { at: [F.x0 - 4.2, 0, -14], jitter: false });
      b.box(8.7, 0.3, 19.3, P.aluminium, { at: [F.x0 - 4.2, 7, -14], jitter: false });
      b.box(8.45, 0.9, 19.05, accent, { at: [F.x0 - 4.2, 5.6, -14], jitter: false });
      b.box(8.0, 0.2, 3.4, P.aluminium, { at: [F.x0 - 4.2, 5.0, -3], jitter: false });
      b.sym((s) => b.panel(3.0, 3.6, tint(P.steel, 0.1), { at: [F.x0 - 4.2 + s * 2, 0.9, -4.5], facing: '+z', depth: 0.1 }));
      boxLorry(b, P.white, P.cladWhite, [F.x0 - 6.2, 0.04, 0.2], 0);
      boxLorry(b, accent, P.white, [F.x0 - 2.3, 0.04, 0.9], 0);
    }
  },
};
