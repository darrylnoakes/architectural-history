import { P, banyan, linspace, neem, tint, type BuildingDef } from '@ah/kit';
import { STILL, archOutline, bigDome, climb, curvedRoof, flat, grave, oilLamp, pool, rectOutline, strokes } from './shared';

/*
 * A Sufi saint's shrine. Like every tomb here its door is at +Z facing south and the grave lies north
 * to south; west is -X, where a small three-arched prayer wall stands. The front third of the plot is
 * the open ground of the yearly fair, with the gate behind it.
 */

const CX = 1.5, CZ = -7; // centre of the tomb
const BASE = 0.9;
const CH = 5.6; // chamber height
const K = 3.7; // half the chamber
const V = 2.5; // depth of the veranda
const VH = 3.5;

export const dargah: BuildingDef = {
  id: 'dargah',
  name: 'Shrine of a Sufi saint (dargah)',
  style: 'Late Mughal, brick and plaster',
  date: 'c. 1760',
  summary:
    'The tomb of a Muslim holy man, visited by people of every faith who ask for his help: a child, a cure, a debt paid. Once a year, on the day of his death, there is a fair with singing through the night. ' +
    'It was built in the years of weak emperors and passing armies, out of small bricks and lime plaster, because cut stone and marble were beyond a village subscription. ' +
    'The forms are those of the great Mughal tombs brought down to this scale: a slightly swelling dome, cusped arches, pierced screens. Round it grow the things a living shrine collects: other graves, an old banyan, a tank, a pavilion for the singers.',
  materials: ['small lakhauri brick', 'burnished lime plaster', 'pierced sandstone screens', 'cloth, thread and flags'],
  modelledOn:
    'A generic shrine of the 1700s. The saint’s tomb at Fatehpur Sikri (1580 to 1581, later faced in marble) gives the plan of a square chamber inside a screened veranda. Growse’s District Memoir (third edition 1883) mentions Muslim shrines at several places in the district, among them one at Noh Jhil and one at Mahaban built, he says, about a century before by Nawab Sulaiman Beg, but describes none like this in detail.',
  revisions: [
    { year: 1930, note: 'About 1930 the keepers of the shrine cover the forecourt with corrugated iron sheet on iron posts, to shade the crowd at the fair, and put up a clock to show the hours of prayer.' },
  ],
  lookFor: [
    { label: 'Swelling dome', note: 'The dome bulges a little beyond its drum before it closes to a point, with a collar of petals under the finial. By now many small tombs have this shape.', at: [1.5, 9.9, -3.55] },
    { label: 'Pierced screen (jali)', note: 'Stone cut through in a pattern, so that visitors can see in to the grave. They tie a coloured thread to it with a wish and come back to untie one if it is granted.', at: [4.0, 2.4, -0.65] },
    { label: 'Cusped arch', note: 'The arch has a scalloped edge. The form belonged to Shah Jahan’s palaces in the 1630s and is common property a century later.', at: [1.5, 4.2, -0.6] },
    { label: 'Singers’ pavilion', note: 'An open hall facing the tomb, where qawwali, the devotional song of the Sufis, is sung on Thursdays and at the fair.', at: [11.6, 3.6, 1.2] },
    { label: 'Graves under the banyan', note: 'Followers wish to be buried near the saint. All the graves lie north to south, so that the dead, on their right side, face Mecca in the west.', at: [-10.6, 0.9, -2.2] },
  ],
  build(b) {
    const y1930 = b.since(1930);
    const white = b.pick([P.chunam, tint(P.chunam, -0.03)]), old = P.limewashOld, trim = tint(P.limewashOld, -0.06);
    const shade = tint(old, -0.32), green = P.islamicGreen, jali = P.buffSandstone;

    // ---- the platform and its floor
    const PW = 15.6;
    b.box(PW, BASE - 0.1, PW, tint(P.lakhauri, 0.04), { at: [CX, 0, CZ] });
    b.box(PW + 0.2, 0.1, PW + 0.2, tint(P.ghatStone, 0.12), { at: [CX, BASE - 0.1, CZ] });
    b.deck(PW, PW, BASE, { at: [CX, 0, CZ] });
    climb(b, 3.4, BASE, CZ + PW / 2, CZ + PW / 2 + 1.8, 5, P.ghatStone, CX);

    // a pierced screen: a slab with dark lozenges on its outer face
    const screen = (x: number, w: number, h: number, z: number) => {
      b.box(w, h, 0.1, jali, { at: [x, 0, z] });
      const nx = Math.round(w / 0.32), ny = Math.round(h / 0.4), holes: [number, number][][] = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const cx = x - w / 2 + ((i + 0.5) * w) / nx, cy = ((j + 0.5) * h) / ny, a = (w / nx) * 0.37, c = (h / ny) * 0.39;
        holes.push([[cx, cy - c], [cx + a, cy], [cx, cy + c], [cx - a, cy]]);
      }
      flat(b, holes, shade, { at: [0, 0, z + 0.05] });
    };
    b.group({ at: [CX, BASE, CZ] }, () => {
      // ---- the chamber: solid corners, a door on the south, screens in the other three sides
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(2.2, CH, 2.2, white, { at: [x * (K - 1.1), 0, z * (K - 1.1)] });
      (['+z', '+x', '-z', '-x'] as const).forEach((side, i) => b.group({ rotY: (i * Math.PI) / 2 }, () => {
        b.archway(K * 2 - 4.4, CH, white, { at: [0, 0, K - 0.4], t: 0.8, open: 2.0, openH: 3.4, shape: 'cusped', cusps: 5, frame: true });
        if (side === '-x') b.box(2.2, 3.4, 0.2, trim, { at: [0, 0, K - 0.7] });
        else if (side !== '+z') screen(0, 2.2, 3.3, K - 0.6);
      }));
      b.box(K * 2 + 0.3, 0.2, K * 2 + 0.3, trim, { at: [0, CH, 0] });
      b.kangura(K * 2, 0.6, white, { at: [0, CH + 0.2, 0], d: K * 2, spacing: 1.05 });
      // the four corner spikes
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.lathe([[0.3, 0], [0.24, 1.7], [0.4, 1.8], [0.34, 2.2], [0.12, 2.6], [0, 3.3]], white, { at: [x * (K - 0.25), CH + 0.1, z * (K - 0.25)], segs: 7 });
      bigDome(b, 2.95, [0, CH + 0.2, 0], { drum: 1.5, swell: 0.16, rise: 1.36, color: white, drumColor: white, band: green, lotus: trim, finial: P.kalashGold, segs: 18, rows: 5 });

      // ---- the veranda: five cusped arches to the south, screens low down in the other sides, a flat roof
      const E = K + V;
      b.arcade(E * 2, VH, 5, white, { at: [0, 0, E - 0.2], t: 0.4, shape: 'cusped', cusps: 3, piers: 'column', pier: 0.34, openH: 2.9 });
      for (const f of ['-z', '+x', '-x'] as const) {
        const at: [number, number, number] = f === '-z' ? [0, 0, -E + 0.2] : [f === '+x' ? E - 0.2 : -E + 0.2, 0, 0];
const len = f === '-z' ? E * 2 : E * 2 - 0.8, us = [-4.6, -2.3, 0, 2.3, 4.6];
        // these sides are closed with screens under each arch, drawn flat
        b.group({ at, rotY: f === '-z' ? Math.PI : f === '+x' ? Math.PI / 2 : -Math.PI / 2 }, () => b.box(len, VH, 0.4, white));
        const out: [number, number, number] = f === '-z' ? [0, 0, -E] : [f === '+x' ? E : -E, 0, 0];
        flat(b, us.map((u) => archOutline(u, 0.25, 1.75, 2.75)), trim, { at: out, facing: f });
        flat(b, us.map((u) => archOutline(u, 0.4, 1.45, 2.45)), jali, { at: out, facing: f, z: 0.05 });
        const holes: [number, number][][] = [];
        for (const u of us) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = u + (c - 1) * 0.42, y = 0.55 + r * 0.42; holes.push([[x, y], [x + 0.15, y + 0.17], [x, y + 0.34], [x - 0.15, y + 0.17]]); }
        flat(b, holes, shade, { at: out, facing: f, z: 0.07 });
      }
      b.box(E * 2 + 0.2, 0.25, V + 0.1, trim, { at: [0, VH, E - V / 2 + 0.05] });
      b.box(E * 2 + 0.2, 0.25, V + 0.1, trim, { at: [0, VH, -E + V / 2 - 0.05] });
      b.sym((s) => b.box(V + 0.1, 0.25, K * 2, trim, { at: [s * (E - V / 2 + 0.05), VH, 0] }));
      b.chhajja(E * 2 + 0.2, 0.8, white, { at: [0, VH + 0.1, 0], d: E * 2 + 0.2, spacing: 0, drop: 0.3 });
      b.sym((s) => {
        // screens either side of the middle arch, and threads tied to them
        screen(s * 2.5, 1.9, 1.95, E - 0.2);
        const th: [number, number][][][] = [[], [], []];
        for (let i = 0; i < 15; i++) th[i % 3].push(rectOutline(s * 2.5 + b.range(-0.8, 0.8), 0.45 + b.rand() * 1.0, 0.07, 0.3));
        [P.sindoor, P.marigold, green].forEach((c, i) => flat(b, th[i], c, { at: [0, 0, E - 0.2], z: 0.12 }));
      });
      grave(b, [0, 0.02, 0], { cloth: green, color: P.makranaAged, s: 1.25 });
      flat(b, strokes(0, CH - 0.9, 5.4, 0.45), green, { at: [0, 0, K] });
    });
    b.collider(K * 2, 2.2, { at: [CX, 0, CZ - K + 1.1] });
    b.sym((s) => b.collider(2.2, K * 2, { at: [CX + s * (K - 1.1), 0, CZ] }));

    // ---- the prayer wall on the west
    b.group({ at: [-14.6, 0, -9.5], rotY: Math.PI / 2 }, () => {
      b.box(7.4, 0.4, 3.6, tint(P.lakhauri, 0.04), { at: [0, 0, 0.8] });
      b.box(7.4, 3.6, 0.4, white, { at: [0, 0.4, -0.7] });
      b.arcade(7.4, 3.6, 3, white, { at: [0, 0.4, 0], t: 0.5, shape: 'cusped', cusps: 3, openH: 2.8 });
      b.box(7.6, 0.2, 1.4, trim, { at: [0, 4.0, -0.3] });
      b.sym((s) => b.lathe([[0.34, 0], [0.26, 4.8], [0.4, 4.9], [0.3, 5.3], [0, 6.0]], white, { at: [s * 3.75, 0, 0], segs: 7 }));
    });
    b.collider(1.4, 7.4, { at: [-15, 0, -9.5] });

    // ---- the singers' pavilion on the east, open to the tomb, under a curved roof
    b.group({ at: [13.2, 0, 0.5], rotY: -Math.PI / 2 }, () => {
      b.box(7.4, 0.6, 4.6, tint(P.lakhauri, 0.04));
      b.box(7.0, 2.9, 0.3, white, { at: [0, 0.6, -1.85] });
      b.sym((s) => b.archway(3.4, 2.9, white, { at: [s * 3.35, 0.6, -0.15], facing: '+x', t: 0.3, open: 1.9, openH: 2.4, shape: 'cusped', cusps: 5 }));
      b.arcade(7.0, 2.9, 3, white, { at: [0, 0.6, 1.65], t: 0.32, shape: 'cusped', cusps: 3, pier: 0.4, openH: 2.45 });
      curvedRoof(b, 8.0, 4.7, 1.5, 0.6, white, [0, 4.05, -0.1]);
      b.box(4.6, 0.05, 2.4, P.sindoor, { at: [0, 0.6, 0], ...STILL });
    });
    b.collider(0.5, 7, { at: [15.1, 0, 0.5] });

    // ---- the washing pool, raised above ground, with a well beside it (nothing is dug)
    pool(b, 5.4, 4.6, [-10.8, 0, 8.6], P.ghatStone, 0.6);
    b.cyl(0.95, 0.8, P.lakhauri, { at: [-14.4, 0, 8.6], segs: 10 });
    b.cyl(0.7, 0.04, P.water, { at: [-14.4, 0.77, 8.6], segs: 10, ...STILL });

    // ---- the banyan and the graves in its shade
    banyan(b, 9, [-11.1, 0, -0.4], { seed: 6, platform: 'round', platformW: 3.4, platformH: 0.5, platformColor: P.lakhauri });
    for (const [x, z, s, c] of [[-10.0, -3.4, 0.95, old], [-8.4, -3.6, 0.8, white], [-9.0, 2.6, 0.9, old], [-7.6, 2.4, 0.7, old], [-13.2, -4.6, 0.85, white]] as const) grave(b, [x, 0, z], { s, color: c, cloth: s > 0.94 ? green : undefined });
    neem(b, 7.5, [13.6, 0, -13.6], { seed: 9 });
    for (const [x, z] of [[-4.4, -16.4], [-2.6, -16.4], [11.4, -9.4], [13.0, -9.6]] as const) grave(b, [x, 0, z], { s: 0.8 });

    // ---- the enclosure: a plastered wall, and the gate towards the fairground
    const X = 16.6, ZN = -18.4, ZS = 11.8, wh = 2.1, L = ZS - ZN, zm = (ZS + ZN) / 2;
    b.box(X * 2, wh, 0.45, old, { at: [0, 0, ZN] });
    b.collider(X * 2, 0.45, { at: [0, 0, ZN] });
    b.sym((s) => {
      b.box(0.45, wh, L, old, { at: [s * X, 0, zm] });
      b.collider(0.45, L, { at: [s * X, 0, zm] });
      const x0 = CX + s * 2.3, x1 = s * X;
      b.box(Math.abs(x1 - x0), wh, 0.45, old, { at: [(x0 + x1) / 2, 0, ZS] });
      b.collider(Math.abs(x1 - x0), 0.45, { at: [(x0 + x1) / 2, 0, ZS] });
    });
    flat(b, [-14.4, -12, -9.6, -7.2, -4.8, 7.8, 10.2, 12.6, 15].map((x) => archOutline(x, 0.5, 1.4, 1.35)), tint(old, -0.1), { at: [0, 0, ZS + 0.225] });
    b.group({ at: [CX, 0, ZS] }, () => {
      b.archway(4.8, 5.0, white, { t: 1.6, open: 2.3, openH: 3.7, shape: 'cusped', cusps: 7, frame: true, spandrel: tint(green, 0.12), both: true });
      b.box(5.1, 0.18, 1.9, trim, { at: [0, 5.0, 0] });
      b.kangura(4.8, 0.55, white, { at: [0, 5.18, 0.7], spacing: 0.95 });
      b.sym((s) => b.lathe([[0.4, 0], [0.32, 5.6], [0.5, 5.75], [0.42, 6.2], [0.14, 6.6], [0, 7.2]], white, { at: [s * 2.45, 0, 0.6], segs: 8 }));
      flat(b, strokes(0, 4.35, 3.6, 0.42), green, { at: [0, 0, 0.8], z: 0.07 });
      // green flags on tall poles mark a shrine from far off
      b.sym((s) => {
        b.loose(() => {
          b.beam([s * 3.1, 0, 0.7], [s * 3.1, 8.2, 0.7], 0.09, 0.09, P.bamboo);
          b.extrude([[0, 0], [0, 0.95], [1.6, 0.48]], 0.04, green, { at: [s * 3.1, 7.1, 0.7], rotY: s > 0 ? -0.3 : 0.3, ...STILL });
        });
      });
    });
    b.sym((s) => b.collider(1.4, 1.6, { at: [CX + s * 1.75, 0, ZS] }));
    b.box(3.0, 0.04, ZS - (CZ + PW / 2) - 1.6, P.dungFloor, { at: [CX, 0, (ZS + CZ + PW / 2 + 1.6) / 2] });
    // the fairground outside: trodden earth, two cloth booths for flowers and sweets
    b.box(32, 0.04, 6, P.dungFloor, { at: [0, 0, 15.4] });
    for (const [x, c] of [[-8.6, P.sindoor], [9.6, P.saffron]] as const) {
      b.loose(() => {
        for (const dx of linspace(2, -1.2, 1.2)) for (const dz of [-0.8, 0.8]) b.box(0.08, dz < 0 ? 2.5 : 2.0, 0.08, P.bamboo, { at: [x + dx, 0, 14.4 + dz] });
        b.box(2.9, 0.06, 2.1, c, { at: [x, 2.22, 14.4], rot: [0.3, 0, 0] });
        b.box(2.4, 0.7, 1.0, P.tungOilWood, { at: [x, 0, 14.5] });
        b.sym((s) => b.cyl(0.3, 0.16, P.marigold, { at: [x + s * 0.6, 0.7, 14.5], rTop: 0.36, segs: 7 }));
      });
    }

    // ---- 1930: an iron roof over the forecourt between the steps and the gate, and a clock on the gate
    if (y1930) {
      const z0 = 2.6, z1 = 10.6, n = 9;
      for (const x of [-3.4, 0.1, 2.9, 6.4]) for (const z of [z0 + 0.4, z1 - 0.4]) b.cyl(0.06, 4.0, P.castIron, { at: [x, 0, z], segs: 6, ...STILL });
      for (const z of [z0 + 0.4, z1 - 0.4]) b.box(10.4, 0.14, 0.08, P.castIron, { at: [CX, 3.95, z], ...STILL });
      // corrugated sheet as a folded strip, sloping to the sides
      b.sym((s) => {
        const pts: [number, number][] = [];
        for (let i = 0; i <= n * 2; i++) pts.push([z0 + ((z1 - z0) * i) / (n * 2), i % 2 ? 0.1 : 0]);
        for (let i = n * 2; i >= 0; i--) pts.push([z0 + ((z1 - z0) * i) / (n * 2), (i % 2 ? 0.1 : 0) - 0.04]);
        b.group({ at: [CX + s * 2.62, 4.42, 0], rot: [0, 0, -s * 0.12] }, () => b.extrude(pts, 5.4, P.giSheet, { rotY: -Math.PI / 2, ...STILL }));
      });
      b.cyl(0.5, 0.18, P.castIron, { at: [CX, 5.95, ZS + 0.62], rot: [Math.PI / 2, 0, 0], segs: 14, ...STILL });
      b.cyl(0.42, 0.04, P.porcelainEnamel, { at: [CX, 5.95, ZS + 0.8], rot: [Math.PI / 2, 0, 0], segs: 14, ...STILL });
      flat(b, [rectOutline(0, 0, 0.05, 0.32), rectOutline(0.1, 0, 0.22, 0.05)], P.black, { at: [CX, 5.95, ZS + 0.85], z: 0.03 });
      for (const z of [4.6, 8.6]) b.beam([CX, 4.6, z], [CX, 3.5, z], 0.03, 0.03, P.castIron, STILL);
      for (const z of [4.6, 8.6]) b.sphere(0.14, P.windowLit, { at: [CX, 3.4, z], segs: 6, ...STILL });
      b.light([CX, 0, 6.6], 6, 0xffd9a0);
    }

    // ---- lamps: at the head of the grave, on the steps, in rows along the platform
    for (const x of [-3.6, -2.4, 5.4, 6.6]) b.box(0.09, 0.12, 0.09, P.windowLit, { at: [x, BASE, CZ + PW / 2 - 0.3], ...STILL });
    b.sym((s) => b.light([CX + s * 4.5, 0, CZ + PW / 2 + 0.5], 3.2, 0xffb066));
    oilLamp(b, [CX, BASE + 0.05, CZ + 2.0], 3.4, BASE);
    oilLamp(b, [CX + 1.75, 1.7, ZS + 0.9], 3.4, 0);
  },
};
