import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CREEK, boat, buffalo, creek, fowl, paddies, patch, pig, pond, reeds, thatchRoof } from './shared';

/*
 * A Han farmstead: a yard walled in rammed earth with a gate at the front (+Z), the house across the
 * back of the yard facing south, the raised granary in one front corner and the pigsty with its privy
 * in the other, a well in the middle. Outside: the duck pond, the paddies and the creek.
 */

const X0 = -15; // the yard wall
const X1 = 3;
const Z0 = -2.6;
const Z1 = 12.4;
const WT = 0.6;
const WH = 2.3;
const GATE_X = -6;
const GATE_W = 2.6;

const HXc = -6; // the house
const HZc = 1.1;
const HW = 10.2;
const HD = 5.0;
const PLINTH = 0.35;
const EAVE = 3.1;

const tile = P.greyTile;

/** A run of rammed-earth wall from x0 to x1 along X (or along Z) with a straight tiled coping. */
function earthWall(b: Builder, a: number, c: number, fixed: number, alongX: boolean, color: number): void {
  const len = Math.abs(c - a);
  const mid = (a + c) / 2;
  const at: [number, number, number] = alongX ? [mid, 0, fixed] : [fixed, 0, mid];
  b.box(alongX ? len : WT, WH, alongX ? WT : len, color, { at });
  // the layers of the rammed earth, each about 10 cm, shown as a few darker lines
  const cap = { at: [at[0], WH, at[2]] as [number, number, number], rotY: alongX ? 0 : Math.PI / 2 };
  b.group(cap, () => b.gable(len + 0.1, WT + 0.36, 0.32, tint(tile, 0.04), { overhang: 0, thick: 0.08 }));
  for (let i = 1; i <= 3; i++) {
    const y = (WH * i) / 4;
    if (alongX) b.box(len + 0.02, 0.05, WT + 0.02, tint(color, -0.07), { at: [mid, y, fixed], jitter: false });
    else b.box(WT + 0.02, 0.05, len + 0.02, tint(color, -0.07), { at: [fixed, y, mid], jitter: false });
  }
  b.collider(alongX ? len : WT, alongX ? WT : len, { at });
}

/** A straight tiled roof of the Han kind, with a row of round end-tiles along the front eave. */
function hanRoof(b: Builder, w: number, d: number, h: number, at: [number, number, number], o: { overhang?: number; wall?: number; ends?: boolean } = {}): void {
  const ov = o.overhang ?? 0.8;
  b.curvedRoof(w, d, h, tile, { at, form: 'xuanshan', sag: 0, upturn: 0, overhang: ov, verge: 0.5, ridgeEnds: 'none', ridgeH: 0.3, ridgeColor: tint(tile, 0.08), wall: o.wall, thick: 0.16, segs: 2 });
  if (o.ends === false) return;
  // round end-tiles (wadang) on the front eave
  const drop = (ov * h) / (d / 2);
  const n = Math.round((w + 0.9) / 0.42);
  for (let i = 0; i <= n; i++) {
    const x = at[0] - (w + 0.9) / 2 + ((w + 0.9) * i) / n;
    b.log(0.09, 0.08, tint(tile, -0.05), { at: [x, at[1] - drop - 0.06, at[2] + d / 2 + ov + 0.02], axis: 'z', segs: 6, jitter: false });
  }
}

export const hanFarmstead: BuildingDef = {
  id: 'han-farmstead',
  name: 'Han farmstead',
  style: 'Eastern Han',
  date: 'c. AD 100',
  summary:
    'Under the Han the farming household lives inside a walled yard: the house across the back facing south, a granary raised on posts against damp and vermin, and a pigsty with the privy built over it, so that the waste feeds the pigs and the dung goes back on the fields. ' +
    'The walls are rammed earth capped with tiles; the house is a timber frame filled with earth and plastered, under a straight tiled gable roof with round end-tiles and no upturn at all. ' +
    'No Han farm stands anywhere. The model follows the pottery models of farmsteads, granaries, wells, pigsties and pond-fields that families put in their tombs, most of them from the Central Plain, Sichuan and Guangdong rather than from Jiangnan.',
  materials: ['rammed earth', 'timber frame with earth infill, mud plaster', 'grey clay tiles with round end-tiles', 'rice-straw thatch'],
  modelledOn:
    'No particular farm. The granary, the pigsty with its privy, the well-head with its pulley and the pond with ducks are the commonest subjects of Han tomb models (for instance those of Henan and of Guangzhou); the walled yard follows models and tomb reliefs of the first and second centuries AD.',
  lookFor: [
    { label: 'Straight tiled roof', note: 'Han roofs are straight in section, with no sag and no upturned corners: those come centuries later.', at: [HXc - 3, PLINTH + EAVE + 1.1, HZc + 1.2] },
    { label: 'Round end-tiles (wadang)', note: 'Each row of tiles ends at the eave in a round disc, often stamped with a motif or a lucky phrase.', at: [HXc + 2, PLINTH + EAVE - 0.4, HZc + HD / 2 + 0.95] },
    { label: 'Raised granary', note: 'Grain is kept off the ground on posts, under a tiled roof, with small vents high up: the commonest of all Han tomb models.', at: [-12.3, 2.6, 9.9] },
    { label: 'Pigsty and privy', note: 'The privy is a little hut on posts over the corner of the sty; the pigs ate the waste and their dung manured the fields.', at: [2.3, 2.6, 8.4] },
    { label: 'Well-head with pulley', note: 'A frame over the well carries a pulley for the rope and bucket, under its own little roof.', at: [-2.4, 2.3, 6.0] },
  ],
  build(b) {
    const earth = tint(P.rammedEarth, b.range(-0.03, 0.03));
    const plaster = tint(P.mudPlaster, 0.04);
    const timber = tint(P.oakDark, 0.05);

    // ---- the yard: beaten earth inside the walls, a path out of the gate
    patch(b, X1 - X0 - WT, Z1 - Z0 - WT, tint(P.earth, 0.06), [(X0 + X1) / 2, (Z0 + Z1) / 2], 0.035);
    patch(b, GATE_W, 2.4, tint(P.earth, 0.06), [GATE_X, Z1 + 1.4], 0.035);

    // ---- the yard wall and the gate with its little tiled roof
    earthWall(b, X0 - WT / 2, X1 + WT / 2, Z0, true, earth);
    earthWall(b, Z0 + WT / 2, Z1 - WT / 2, X0, false, earth);
    earthWall(b, Z0 + WT / 2, Z1 - WT / 2, X1, false, earth);
    earthWall(b, X0 - WT / 2, GATE_X - GATE_W / 2 - 0.4, Z1, true, earth);
    earthWall(b, GATE_X + GATE_W / 2 + 0.4, X1 + WT / 2, Z1, true, earth);
    b.sym((s) => {
      b.box(0.8, 2.8, 1.0, earth, { at: [GATE_X + s * (GATE_W / 2), 0, Z1] });
      b.box(0.2, 2.6, 0.2, timber, { at: [GATE_X + s * (GATE_W / 2 - 0.5), 0, Z1 + 0.25] });
    });
    b.box(GATE_W + 0.6, 0.25, 0.3, timber, { at: [GATE_X, 2.6, Z1 + 0.25] });
    hanRoof(b, GATE_W + 1.6, 1.4, 0.75, [GATE_X, 2.85, Z1], { overhang: 0.5, wall: earth });
    // the two gate leaves, standing open
    b.sym((s) => b.box(0.08, 2.2, 1.15, tint(P.oak, -0.1), { at: [GATE_X + s * (GATE_W / 2 - 0.1), 0, Z1 - 0.7] }));

    // ---- the house: three bays on a low earth plinth, a timber frame filled with plastered earth
    b.box(HW + 0.8, PLINTH, HD + 0.8, tint(earth, -0.04), { at: [HXc, 0, HZc] });
    b.box(HW, EAVE, HD, plaster, { at: [HXc, PLINTH, HZc] });
    const bx = [-HW / 2, -HW / 6, HW / 6, HW / 2];
    for (const x of bx) for (const z of [HZc - HD / 2, HZc + HD / 2]) b.box(0.24, EAVE, 0.24, timber, { at: [HXc + x, PLINTH, z] });
    for (const z of [HZc - HD / 2, HZc + HD / 2]) b.box(HW + 0.3, 0.26, 0.28, timber, { at: [HXc, PLINTH + EAVE - 0.26, z] });
    b.sym((s) => b.box(0.28, 0.26, HD + 0.3, timber, { at: [HXc + s * HW / 2, PLINTH + EAVE - 0.26, HZc] }));
    // a board door in the middle bay, lattice windows in the side bays, a small window at the back
    const fz = HZc + HD / 2;
    b.panel(1.6, 2.2, timber, { at: [HXc, PLINTH, fz], facing: '+z', depth: 0.06 });
    b.panel(1.4, 2.05, tint(P.oak, -0.12), { at: [HXc, PLINTH, fz], facing: '+z', depth: 0.09 });
    b.sym((s) => b.lattice(1.3, 0.9, timber, { at: [HXc + s * HW / 3, PLINTH + 1.2, fz], facing: '+z', pattern: 'grid', cells: [5, 3], backing: P.windowDark }));
    b.lattice(1.0, 0.6, timber, { at: [HXc + 2.4, PLINTH + 1.7, HZc - HD / 2], facing: '-z', pattern: 'bars', backing: P.windowDark });
    hanRoof(b, HW, HD, 1.5, [HXc, PLINTH + EAVE, HZc], { overhang: 0.85, wall: plaster });
    // two steps up to the door
    b.box(2.0, PLINTH * 0.5, 0.5, tint(earth, -0.06), { at: [HXc, 0, fz + 0.65] });
    b.collider(HW + 0.8, HD + 0.8, { at: [HXc, 0, HZc] });

    // ---- the raised granary in the west front corner
    const gx = -12.3;
    const gz = 8.6;
    for (const x of [-1.2, 1.2]) for (const z of [-0.9, 0.9]) b.box(0.24, 0.9, 0.24, timber, { at: [gx + x, 0, gz + z] });
    b.box(3.0, 0.16, 2.3, timber, { at: [gx, 0.9, gz] });
    b.box(2.8, 1.9, 2.1, plaster, { at: [gx, 1.06, gz] });
    b.sym((s) => b.panel(0.36, 0.3, P.windowDark, { at: [gx + s * 0.8, 2.4, gz + 1.05], facing: '+z', depth: 0.04 }));
    b.panel(0.7, 1.1, tint(P.oak, -0.12), { at: [gx, 1.1, gz + 1.05], facing: '+z', depth: 0.06 });
    hanRoof(b, 2.8, 2.1, 0.8, [gx, 2.96, gz], { overhang: 0.5, wall: plaster });
    b.loose(() => { b.beam([gx + 0.2, 0.05, gz + 2.3], [gx + 0.2, 1.05, gz + 1.2], 0.3, 0.08, tint(P.oak, -0.08)); });
    b.collider(3.1, 2.5, { at: [gx, 0, gz] });

    // ---- the pigsty with the privy on posts over its corner, in the east front corner
    const px = 0.4;
    const pz = 9.0;
    const pw = 4.2;
    const pd = 3.6;
    for (const [w, d, x, z] of [[pw, 0.3, 0, -pd / 2], [pw, 0.3, 0, pd / 2], [0.3, pd, -pw / 2, 0]] as const) {
      b.box(w, 1.0, d, earth, { at: [px + x, 0, pz + z] });
    }
    patch(b, pw - 0.3, pd - 0.3, tint(P.mud, -0.02), [px, pz], 0.05);
    pig(b, [px - 0.8, 0.05, pz + 0.5], 0.6);
    pig(b, [px - 0.2, 0.05, pz - 0.6], 2.4, 0x55484a);
    // the privy: a little hut 1.6 m up, reached by a stair from the yard
    const qx = px + pw / 2 - 0.75;
    const qz = pz - pd / 2 + 0.75;
    for (const x of [-0.65, 0.65]) for (const z of [-0.65, 0.65]) b.box(0.18, 1.6, 0.18, timber, { at: [qx + x, 0, qz + z] });
    b.box(1.6, 0.14, 1.6, timber, { at: [qx, 1.6, qz] });
    b.box(1.4, 1.5, 1.4, plaster, { at: [qx, 1.74, qz] });
    b.panel(0.6, 1.25, 0x2a2018, { at: [qx, 1.74, qz - 0.7], facing: '-z', depth: 0.04 });
    thatchRoof(b, 1.4, 1.4, 0.8, [qx, 3.24, qz], { overhang: 0.35, thick: 0.22, wall: plaster });
    b.stairs(0.7, 1.6, 2.0, 6, earth, { at: [qx, 0, qz - 1.8], rotY: Math.PI });
    b.collider(pw, pd, { at: [px, 0, pz] });

    // ---- the well-head: a curb, a frame with a pulley, a little tiled roof
    const wx = -2.4;
    const wz = 5.8;
    b.cyl(0.6, 0.6, tint(P.greyBrick, 0.04), { at: [wx, 0, wz], segs: 10 });
    b.cyl(0.45, 0.02, P.windowDark, { at: [wx, 0.6, wz], segs: 10, glow: false });
    b.sym((s) => b.box(0.14, 2.1, 0.14, timber, { at: [wx + s * 0.72, 0, wz] }));
    b.box(1.6, 0.12, 0.14, timber, { at: [wx, 2.0, wz] });
    b.log(0.18, 0.08, timber, { at: [wx, 1.72, wz], segs: 8 });
    b.box(0.02, 1.0, 0.02, 0x8a7a5a, { at: [wx + 0.18, 0.85, wz] });
    b.cyl(0.13, 0.2, tint(P.oak, 0.05), { at: [wx + 0.18, 0.66, wz], segs: 6 });
    hanRoof(b, 1.6, 0.9, 0.42, [wx, 2.12, wz], { overhang: 0.3, ends: false });
    b.collider(1.4, 1.4, { at: [wx, 0, wz] });

    // ---- hens in the yard, the buffalo tied by the gate
    fowl(b, [-8.4, 0, 6.6], 0.8);
    fowl(b, [-7.6, 0, 7.4], 2.2, 0xe2dccc);
    fowl(b, [-4.8, 0, 9.2], -1.2);
    buffalo(b, [-9.8, 0, 14.0], 1.6);

    // ---- outside: the duck pond, the paddies, the creek
    pond(b, 5.6, 15.8, 3.6, 12.6, 1.0, { fill: 0.35 });
    for (const [x, z, r] of [[9.0, 7.5, 0.4], [10.2, 8.4, 2.1], [11.6, 7.2, -0.6], [12.4, 9.3, 1.2], [8.4, 9.6, 3.0]] as const) {
      fowl(b, [x, -0.38, z], r, 0xf2efe6, true);
    }
    reeds(b, [15.0, -0.2, 4.4], 0.55, 1.3);
    reeds(b, [6.4, -0.2, 12.0], 0.5, 1.2);
    paddies(b, [-16.4, -8.2, 0, 8.2, 16.4], [-9.3, -4.0], [['green', 'flooded', 'green', 'ripe']]);
    paddies(b, [5.0, 10.7, 16.4], [-3.4, 2.0], [['flooded', 'green']]);
    creek(b);
    boat(b, [4.0, CREEK.water - 0.12, -12.4], 0.08, 5.0, { hood: false });
    for (const x of [-13.5, -2.0, 12.0]) reeds(b, [x, -0.3, -10.9], 0.6, 1.5);
  },
};
