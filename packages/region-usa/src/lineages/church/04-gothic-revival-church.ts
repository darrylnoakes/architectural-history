import { P, tint, mix, spread, facingAngle, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { archWindow } from './shared';

// plan: nave, transepts and chancel in a cross, a tower at the front right corner
const NW = 10.0; // nave width
const NZ0 = -8.0;
const NZ1 = 12.0;
const NH = 6.6; // nave walls
const NR = 7.2; // nave roof rise: about 55 degrees
const TZ0 = -15.2; // transepts
const TZ1 = -8.0;
const TX = 10.6; // transept ends at +-TX
const TH = 6.6;
const TR = NR * ((TZ1 - TZ0) / NW);
const CW = 7.0; // chancel
const CZ0 = -19.6;
const CH = 5.6;
const CR = NR * (CW / NW);
const TOW = 5.0; // tower
const TOX = NW / 2 + TOW / 2 - 0.2;
const TOZ = NZ1 - TOW / 2 + 0.6;
const TOH = 19.0;
const TUR_R = 1.0;

/**
 * Coloured bands of slate across both slopes of a roof whose ridge runs along Z: span `w`, rising
 * `rise` from `y0`, `len` long, centred on z. `bands` are fractions of the way up the slope.
 */
function slateBands(b: Builder, w: number, rise: number, y0: number, z: number, len: number, bands: number[], color: number, axis: 'z' | 'x' = 'z', cx = 0) {
  const half = w / 2;
  const ang = Math.atan2(rise, half);
  const slope = Math.hypot(half, rise);
  const bw = 0.75;
  for (const t of bands) {
    for (const s of [1, -1]) {
      const u = s * half * (1 - t);
      const y = y0 + rise * t;
      const nx = (s * rise) / slope;
      const ny = half / slope;
      const off = 0.2;
      if (axis === 'z') {
        b.box(bw, 0.04, len, color, { at: [cx + u + nx * off, y + ny * off - 0.02, z], rot: [0, 0, -s * ang], jitter: false });
      } else {
        b.box(len, 0.04, bw, color, { at: [cx, y + ny * off - 0.02, z + u + nx * off], rot: [s * ang, 0, 0], jitter: false });
      }
    }
  }
}

/** A stepped buttress against a wall facing `f`, at the wall-surface point (x, z). */
function buttress(b: Builder, x: number, z: number, f: '+x' | '-x' | '+z' | '-z', h: number, stone: number, cap: number) {
  const along = f === '+x' || f === '-x';
  const s = f === '+x' || f === '+z' ? 1 : -1;
  const dep = 0.85;
  const at = (d: number): [number, number, number] => (along ? [x + s * d, 0, z] : [x, 0, z + s * d]);
  b.box(along ? dep : 0.6, h * 0.55, along ? 0.6 : dep, stone, { at: at(dep / 2) });
  b.box(along ? dep * 0.6 : 0.6, h * 0.45, along ? 0.6 : dep * 0.6, stone, { at: [...at(dep * 0.3)].map((v, i) => (i === 1 ? h * 0.55 : v)) as [number, number, number] });
  const top = at(dep * 0.3);
  b.shed(along ? dep * 0.6 : 0.62, 0.4, 0.5, cap, { at: [top[0], h, top[2]], high: f === '+x' ? '-x' : f === '-x' ? '+x' : f === '+z' ? '-z' : '+z' });
}

export const gothicRevivalChurch: BuildingDef = {
  id: 'gothic-revival-church',
  name: 'Episcopal church',
  style: 'Gothic Revival',
  date: '1867 to 1869',
  summary:
    'Many of the coal and railroad fortunes of the valley belonged to Episcopalians, and their church is the opposite of the meeting house: built to look as old and as holy as an English parish church. ' +
    'Church reformers in England, followed by American Episcopalians, taught that only Gothic was truly Christian, and Richard Upjohn, born in England, was the architect who built that belief across America. ' +
    'So the plan is a cross of nave, transepts and chancel, the walls are dark local stone trimmed with red, the windows are pointed lancets, the roofs are steep and slated in bands, and a square tower stands at the corner with a turret for its stair.',
  materials: ['grey local stone', 'red sandstone trim', 'slate in coloured bands', 'oak', 'stained glass'],
  modelledOn:
    'St Mark\'s Episcopal Church, Mauch Chunk (now Jim Thorpe), by Richard Upjohn, built 1867 to 1869 with money from Asa Packer\'s family: from it come the grey stone with red trim, the cross-shaped plan and the square battlemented corner tower with an octagonal stair turret rising past it to a conical roof. ' +
    'St Mark\'s stands on a terrace cut into a steep hillside; here it is on level ground, and the front with its rose window and the banded roofs are generic.',
  lookFor: [
    { label: 'Corner tower and stair turret', note: 'A square tower with battlements; the stair climbs inside the octagonal turret at its corner, which rises above it to a pointed roof.', at: [TOX + TOW / 2 + 0.4, TOH + 1.6, TOZ + TOW / 2 + 0.4] },
    { label: 'Lancet windows', note: 'Tall narrow windows with pointed heads, filled with coloured glass, here grouped in pairs between buttresses.', at: [-NW / 2 - 0.3, 3.6, 2.7] },
    { label: 'Polychrome slate roof', note: 'A steep roof laid with slates of two colours in bands, a fashion of the 1860s that shows off the quarries of the north of the county.', at: [-2.8, NH + NR * 0.55, 6.0] },
    { label: 'Transept', note: 'The arms of the cross: the plan is the medieval one of nave, transepts and chancel, which the reformers insisted on.', at: [-TX - 0.3, 4.4, (TZ0 + TZ1) / 2] },
    { label: 'Rose window', note: 'A round window high in the front gable, with stone spokes like a wheel.', at: [0, NH + 2.4, NZ1 + 0.3] },
  ],
  influences: ['gothic-revival'],
  build(b) {
    const stone = b.pick([mix(P.granite, P.gritstone, 0.5), mix(P.granite, P.brownstone, 0.18), tint(P.gritstone, 0.04)]);
    const trim = b.pick([P.sandstoneRed, mix(P.sandstoneRed, P.brownstone, 0.5)]);
    const slate = P.slate;
    const band = b.pick([mix(P.slate, P.tileRed, 0.45), mix(P.slate, P.porphyry, 0.6), mix(P.slate, P.tileRed, 0.3)]);
    const glass = mix(P.windowDark, P.porphyry, 0.25);
    const leaf = mix(P.oak, P.doorRed, 0.3);
    const nzc = (NZ0 + NZ1) / 2;
    const nl = NZ1 - NZ0;

    // ---------------- nave
    b.box(NW + 0.3, 0.45, nl + 0.3, trim, { at: [0, 0, nzc] });
    b.box(NW, NH, nl, stone, { at: [0, 0, nzc] });
    b.gable(NW, nl, NR, slate, { at: [0, NH, nzc], ridge: 'z', overhang: 0.4, wall: stone, thick: 0.2 });
    slateBands(b, NW, NR, NH, nzc, nl + 0.6, [0.3, 0.62], band);
    // ---------------- transepts (ridge across X) and chancel
    const tzc = (TZ0 + TZ1) / 2;
    const tl = TZ1 - TZ0;
    b.box(TX * 2 + 0.3, 0.45, tl + 0.3, trim, { at: [0, 0, tzc] });
    b.box(TX * 2, TH, tl, stone, { at: [0, 0, tzc] });
    b.gable(TX * 2, tl, TR, slate, { at: [0, TH, tzc], ridge: 'x', overhang: 0.4, wall: stone, thick: 0.2 });
    for (const s of [1, -1]) slateBands(b, tl, TR, TH, tzc, TX - NW / 2, [0.33, 0.66], band, 'x', s * (NW / 2 + (TX - NW / 2) / 2 + 0.2));
    // the nave roof runs on over the crossing to meet the chancel
    b.gable(NW, tl, NR, slate, { at: [0, NH, tzc], ridge: 'z', wall: stone, thick: 0.2 });
    const czc = (CZ0 + TZ0) / 2;
    const cl = TZ0 - CZ0;
    b.box(CW + 0.3, 0.45, cl + 0.3, trim, { at: [0, 0, czc] });
    b.box(CW, CH, cl, stone, { at: [0, 0, czc] });
    b.gable(CW, cl + 0.4, CR, slate, { at: [0, CH, czc - 0.2], ridge: 'z', overhang: 0.35, wall: stone, thick: 0.2 });
    slateBands(b, CW, CR, CH, czc - 0.2, cl + 1.1, [0.45], band);
    // iron crosses on the gables
    for (const [z, y] of [[NZ1 + 0.2, NH + NR], [CZ0 - 0.3, CH + CR]] as [number, number][]) {
      b.box(0.12, 1.3, 0.12, trim, { at: [0, y - 0.1, z], jitter: false });
      b.box(0.8, 0.12, 0.12, trim, { at: [0, y + 0.75, z], jitter: false });
    }

    // ---------------- windows: lancets in pairs between buttresses
    const lancet = (x: number, y: number, z: number, f: '+x' | '-x' | '+z' | '-z', w: number, h: number) =>
      archWindow(b, 'pointed', w, h, [x, y, z], facingAngle(f), trim, glass, 0.13);
    const bays = spread(4, NZ0, NZ1 - 2.0);
    for (const s of [1, -1]) {
      const f = s > 0 ? '+x' : '-x';
      for (const [i, z] of bays.entries()) {
        if (s > 0 && i === 3) continue; // the tower stands here
        lancet(s * NW / 2, 2.0, z - 0.55, f, 0.85, 3.4);
        lancet(s * NW / 2, 2.0, z + 0.55, f, 0.85, 3.4);
        buttress(b, s * NW / 2, z + 2.5, f, 4.6, stone, trim);
      }
      buttress(b, s * NW / 2, bays[0] - 2.5, f, 4.6, stone, trim);
      // transept end: three lancets stepped up to the middle, and a circle above
      const tf = s > 0 ? '+x' : '-x';
      for (const [dz, h] of [[-1.25, 3.6], [0, 4.4], [1.25, 3.6]] as [number, number][]) lancet(s * TX, 1.9, tzc + dz, tf, 0.95, h);
      b.window(1.3, 1.3, { at: [s * TX, TH + 0.6, tzc], facing: tf, shape: 'circle', frame: trim, glass });
      for (const z of [TZ0, TZ1]) buttress(b, s * (TX - 0.4), z, z > tzc ? '+z' : '-z', 4.4, stone, trim);
      // chancel side lancet and the back walls of the transepts
      lancet(s * CW / 2, 1.8, czc, f, 0.8, 2.8);
      lancet(s * (NW / 2 + (TX - NW / 2) / 2), 2.0, TZ0, '-z', 0.85, 3.2);
    }
    // east end: three lancets over the altar
    for (const [dx, h] of [[-1.2, 3.2], [0, 3.9], [1.2, 3.2]] as [number, number][]) lancet(dx, 1.6, CZ0, '-z', 0.85, h);

    // ---------------- the front: a gabled porch, three lancets and a rose
    const fz = NZ1;
    b.box(3.8, 4.0, 2.4, stone, { at: [0, 0, fz + 1.2] });
    b.gable(3.8, 2.4, 2.4, slate, { at: [0, 4.0, fz + 1.2], ridge: 'z', overhang: 0.25, wall: stone });
    b.window(2.2, 3.3, { at: [0, 0, fz + 2.4], facing: '+z', shape: 'pointed', frame: trim, glass: tint(leaf, -0.25), border: 0.22 });
    b.panel(1.6, 2.9, leaf, { at: [0, 0, fz + 2.4], facing: '+z', shape: 'pointed', depth: 0.12 });
    b.box(2.6, 0.2, 1.0, trim, { at: [0, 0, fz + 2.9] });
    for (const [dx, h] of [[-1.15, 3.0], [0, 3.7], [1.15, 3.0]] as [number, number][]) lancet(dx, 4.7, fz, '+z', 0.8, h);
    b.window(2.0, 2.0, { at: [0, NH + 1.55, fz + 0.02], facing: '+z', shape: 'circle', frame: trim, glass, border: 0.2 });
    for (let k = 0; k < 4; k++) {
      b.group({ at: [0, NH + 2.55, fz + 0.12], rot: [0, 0, (k * Math.PI) / 4] }, () => b.box(1.6, 0.08, 0.06, trim, { jitter: false }));
    }
    b.sym((s) => buttress(b, s * (NW / 2 - 0.35), fz, '+z', 5.2, stone, trim));

    // ---------------- the tower, battlemented, with its stair turret
    b.box(TOW + 0.3, 0.45, TOW + 0.3, trim, { at: [TOX, 0, TOZ] });
    b.box(TOW, TOH, TOW, stone, { at: [TOX, 0, TOZ] });
    for (const y of [NH, 13.2]) b.box(TOW + 0.2, 0.25, TOW + 0.2, trim, { at: [TOX, y, TOZ] });
    b.box(TOW + 0.3, 0.3, TOW + 0.3, trim, { at: [TOX, TOH - 0.3, TOZ] });
    b.crenel(TOW + 0.3, TOW + 0.3, stone, { at: [TOX, TOH, TOZ], merlonW: 0.6, merlonH: 0.8, t: 0.35 });
    // tower door, a lancet, and paired belfry openings with louvres on every side
    b.window(1.5, 2.9, { at: [TOX, 0, TOZ + TOW / 2], facing: '+z', shape: 'pointed', frame: trim, glass: tint(leaf, -0.25), border: 0.18 });
    b.panel(1.1, 2.55, leaf, { at: [TOX, 0, TOZ + TOW / 2], facing: '+z', shape: 'pointed', depth: 0.12 });
    lancet(TOX, 7.4, TOZ + TOW / 2, '+z', 0.7, 2.6);
    lancet(TOX + TOW / 2, 7.4, TOZ, '+x', 0.7, 2.6);
    for (const [f, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x', 1, 0], ['-x', -1, 0]] as const) {
      for (const o of [-0.65, 0.65]) {
        const x = TOX + (dx * TOW) / 2 + (dz !== 0 ? o : 0);
        const z = TOZ + (dz * TOW) / 2 + (dx !== 0 ? o : 0);
        archWindow(b, 'pointed', 0.95, 3.4, [x, 14.2, z], facingAngle(f), trim, P.windowDark, 0.12);
      }
    }
    const tx = TOX + TOW / 2;
    const tz = TOZ + TOW / 2;
    b.cyl(TUR_R, TOH + 2.6, stone, { at: [tx, 0, tz], segs: 8 });
    b.cyl(TUR_R + 0.12, 0.25, trim, { at: [tx, TOH + 2.35, tz], segs: 8 });
    b.cone(TUR_R + 0.18, 3.0, slate, { at: [tx, TOH + 2.6, tz], segs: 8 });
    for (const y of [3.2, 8.0, 12.5, 17.0]) b.panel(0.25, 0.7, P.windowDark, { at: [tx + 0.71, y, tz + 0.71], facing: Math.PI / 4, depth: 0.05 });

    // ---------------- grounds: steps, a path, conifers and an iron fence on the street
    b.box(3.0, 0.03, 19.6 - fz - 3.4, P.paving, { at: [0, 0, (19.6 + fz + 3.4) / 2], jitter: false });
    b.box(1.6, 0.03, 19.6 - TOZ - TOW / 2 - 0.2, P.paving, { at: [TOX, 0, (19.6 + TOZ + TOW / 2 + 0.2) / 2], jitter: false });
    shadeTree(b, 11, { at: [-9.0, 0, 15.0], kind: 'conifer' });
    shadeTree(b, 8, { at: [-10.5, 0, 6.0], kind: 'conifer' });
    shadeTree(b, 9, { at: [10.0, 0, -2.0], kind: 'round' });
    for (const x of [-12.6, -1.6, 1.6, TOX - 0.9, TOX + 0.9, 12.6]) b.box(0.4, 1.2, 0.4, trim, { at: [x, 0, 19.6] });
    for (const [x0, x1] of [[-12.4, -1.8], [1.8, TOX - 1.1], [TOX + 1.1, 12.4]] as [number, number][]) {
      b.box(x1 - x0, 0.45, 0.35, stone, { at: [(x0 + x1) / 2, 0, 19.6] });
      b.box(x1 - x0, 0.06, 0.06, P.castIron, { at: [(x0 + x1) / 2, 1.05, 19.6], jitter: false });
      for (let x = x0 + 0.6; x < x1; x += 1.2) b.box(0.05, 0.6, 0.05, P.castIron, { at: [x, 0.45, 19.6], jitter: false });
    }

    b.collider(NW + 0.4, nl + 2.4, { at: [0, 0, nzc + 1.2] });
    b.collider(TX * 2 + 0.4, tl + 0.4, { at: [0, 0, tzc] });
    b.collider(CW + 0.4, cl + 0.4, { at: [0, 0, czc] });
    b.collider(TOW + 0.6, TOW + 0.6, { at: [TOX, 0, TOZ] });
  },
};
