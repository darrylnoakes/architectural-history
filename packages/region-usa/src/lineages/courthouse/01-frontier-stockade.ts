import { P, mix, spread, tint, type BuildingDef, type Builder, type Facing } from '@ah/kit';
import { Flat, joints, pave, type V3, type XZ } from './helpers';

/** The palisade's outer line: x -PX..PX, z -PZ..PZ; logs H out of the ground, T thick. */
const PX = 15.2;
const PZ = 11;
const H = 3.7;
const T = 0.34;
const LOG = 0.36;
/** The firing step: boards about six feet up, all round inside. */
const STAGE = 1.8;
const STAGE_W = 1.1;
/** The two blockhouses, at the front-left and back-right corners. */
const BH = { low: 6, lowH: 2.8, up: 7, upH: 2.5, roof: 2.4 };
const BH_AT: XZ[] = [
  [-PX, PZ],
  [PX, -PZ],
];
const GATE = 1.7;

/**
 * One straight run of palisade from p to q: upright logs pointed at the top, drawn as one extruded
 * silhouette, with the joints between the logs and a row of loopholes on the outer face.
 */
function palisadeRun(b: Builder, f: Flat, p: XZ, q: XZ, out: Facing, wood: number): void {
  const dx = q[0] - p[0];
  const dz = q[1] - p[1];
  const L = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(L / LOG));
  const s = L / n;
  const pts: XZ[] = [
    [0, 0],
    [L, 0],
  ];
  for (let i = n - 1; i >= 0; i--) {
    const h = H + b.range(-0.18, 0.18);
    pts.push([(i + 1) * s, h - 0.42], [(i + 0.5) * s, h]);
  }
  pts.push([0, H - 0.42]);
  const ang = Math.atan2(-dz, dx);
  b.extrude(pts, T, wood, { at: [p[0], 0, p[1]], rotY: ang });
  // the outer face lies T/2 out from the line; u on it runs along the run one way or the other
  const ux = dx / L;
  const uz = dz / L;
  const o = T / 2;
  const sign = out === '+z' ? 1 : out === '-z' ? -1 : 0;
  const nx = out === '+x' ? 1 : out === '-x' ? -1 : 0;
  const face = (t: number): V3 => [p[0] + ux * t + nx * o, 0, p[1] + uz * t + sign * o];
  for (let i = 1; i < n; i++) f.rect(tint(wood, -0.2), face(i * s), out, 0, 0, 0.05, H - 0.5, 0.01);
  for (let i = 2; i < n - 1; i += 4) f.rect(P.windowDark, face((i + 0.5) * s), out, 0, 2.35, 0.14, 0.3, 0.02);
}

/** A two-storey log blockhouse with the upper storey jutting out, loopholed, under a shingle pyramid. */
function blockhouse(b: Builder, f: Flat, x: number, z: number, logC: number, doorFace: Facing): void {
  const { low, lowH, up, upH, roof } = BH;
  b.box(low, lowH, low, logC, { at: [x, 0, z] });
  b.box(up + 0.1, 0.25, up + 0.1, tint(logC, -0.08), { at: [x, lowH, z] });
  b.box(up, upH, up, logC, { at: [x, lowH + 0.25, z] });
  b.pyramid(up + 0.6, up + 0.6, roof, P.cedarShake, { at: [x, lowH + 0.25 + upH, z], overhang: 0 });
  b.box(0.5, 0.9, 0.5, P.cedarShake, { at: [x, lowH + 0.25 + upH + roof - 0.5, z] }); // a lookout on top
  b.pyramid(0.8, 0.8, 0.5, P.cedarShake, { at: [x, lowH + 0.25 + upH + roof + 0.4, z] });
  for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
    const a = fc === '+z' ? 0 : fc === '-z' ? Math.PI : fc === '+x' ? Math.PI / 2 : -Math.PI / 2;
    const sx = Math.sin(a);
    const cz = Math.cos(a);
    const lo: V3 = [x + sx * (low / 2), 0, z + cz * (low / 2)];
    const hi: V3 = [x + sx * (up / 2), lowH + 0.25, z + cz * (up / 2)];
    joints(f, P.chinking, lo, fc, -low / 2, low / 2, 0, lowH, 0.34, 0.07);
    joints(f, P.chinking, hi, fc, -up / 2, up / 2, 0, upH, 0.34, 0.07);
    for (const u of [-1.6, 0, 1.6]) f.rect(P.windowDark, hi, fc, u, 1.1, 0.16, 0.32, 0.02);
    for (const u of [-1.4, 1.4]) f.rect(P.windowDark, lo, fc, u, 1.4, 0.16, 0.32, 0.02);
    if (fc === doorFace) f.rect(P.oakDark, lo, fc, 0, 0, 1.1, 1.9, 0.04);
  }
}

export const frontierStockade: BuildingDef = {
  id: 'frontier-stockade',
  name: 'Stockade on the square',
  style: 'Frontier fortification',
  date: '1756',
  summary:
    'In the French and Indian War the frontier of Pennsylvania burned: on 24 November 1755 a small war party allied with the French (Shawnee or Munsee Lenape; the reports disagree) destroyed the Moravian mission at Gnadenhütten up the Lehigh, and many of the Lenape who raided that winter came from families pushed out of this valley after the Walking Purchase. ' +
    'The Quaker-led province, which until that winter had no militia law, raised companies and built a chain of forts along the Blue Mountain; Benjamin Franklin himself built Fort Allen at Gnadenhütten in a week in January 1756. ' +
    'Bethlehem put a stockade round its principal buildings, and the town fences its square in the same way: a ring of upright logs, a board step inside to fire from, two blockhouses at the corners to cover the walls, a well, and a swivel gun. ' +
    'It is built in days by men with axes, and once the war moves west it is left to rot and cut up for firewood.',
  materials: ['upright oak and chestnut logs', 'hewn logs', 'sawn boards', 'oak shingles'],
  lookFor: [
    { label: 'Palisade', note: 'Logs set upright in a trench, about twelve feet out of the ground and pointed at the top, as Franklin described those of Fort Allen in a letter from the fort.', at: [6, H - 0.4, PZ + 0.3] },
    { label: 'Firing step', note: 'A platform of boards about six feet up all round the inside, so the defenders could fire through the loopholes.', at: [PX - 0.9, STAGE + 0.3, 2] },
    { label: 'Blockhouse', note: 'A log tower whose upper storey juts out, so that men could shoot down along the foot of the walls.', at: [-PX + 3.6, BH.lowH + 1.4, PZ + 2.4] },
    { label: 'Swivel gun', note: 'A small cannon on a pivot that one man could aim; Franklin fired his as soon as it was mounted, to let any war party nearby know the fort had guns.', at: [PX - 1.0, STAGE + 1.5, PZ - 1.0] },
    { label: 'Well', note: 'A fort without its own water could not hold out; Fort Allen’s well is the only part of it that survives.', at: [6, 1.4, 3] },
  ],
  modelledOn:
    'Fort Allen on the Lehigh at Gnadenhütten (now Weissport), built under Benjamin Franklin in January 1756 and given in his letter of 25 January as 125 by 50 feet, with one swivel gun on an angle in his Autobiography (two in the letter); the square plan with two corner blockhouses here is the common pattern of the Pennsylvania frontier forts, not a copy of it',
  build(b) {
    const wood = mix(P.oakSilver, P.hewnLog, 0.45);
    const logC = P.hewnLog;
    const f = new Flat(b);

    // trodden earth inside the walls, and a path out of the gate
    pave(b, -PX + 0.2, PX - 0.2, -PZ + 0.2, PZ - 0.2, mix(P.earth, P.gravel, 0.25), 0, 0.04);
    pave(b, -1.4, 1.4, PZ, PZ + 3.5, mix(P.earth, P.gravel, 0.35), 0, 0.05);

    // ---------------------------------------------------------- the palisade, gate in the front
    const bl = BH.low / 2;
    const runs: [XZ, XZ, Facing][] = [
      [[-PX + bl, PZ], [-GATE, PZ], '+z'],
      [[GATE, PZ], [PX, PZ], '+z'],
      [[PX, PZ], [PX, -PZ + bl], '+x'],
      [[PX - bl, -PZ], [-PX, -PZ], '-z'],
      [[-PX, -PZ], [-PX, PZ - bl], '-x'],
    ];
    for (const [p, q, out] of runs) palisadeRun(b, f, p, q, out, wood);
    // gate posts and the two leaves standing open
    for (const s of [-1, 1]) {
      b.box(0.5, H + 0.6, 0.5, tint(wood, -0.08), { at: [s * (GATE + 0.05), 0, PZ] });
      b.group({ at: [s * GATE, 0, PZ - 0.1], rotY: -s * 1.25 }, () => {
        const w = GATE - 0.1;
        const pts: XZ[] = [[0, 0.1], [-s * w, 0.1]];
        for (let i = 4; i >= 0; i--) pts.push([-s * (((i + 1) * w) / 5), H - 0.6], [-s * (((i + 0.5) * w) / 5), H - 0.2]);
        pts.push([0, H - 0.6]);
        b.extrude(pts, 0.22, tint(wood, 0.04), { at: [0, 0, -0.12] });
      });
    }
    b.box(GATE * 2 + 1.2, 0.35, 0.4, tint(wood, -0.08), { at: [0, H + 0.25, PZ] }); // lintel over the gate

    // ---------------------------------------------------------- the firing step all round inside
    const sz = PZ - T / 2 - STAGE_W / 2;
    const sx = PX - T / 2 - STAGE_W / 2;
    const boards = tint(P.oakSilver, 0.03);
    b.box(PX - GATE - 0.6, 0.1, STAGE_W, boards, { at: [(PX + GATE) / 2 - 0.1, STAGE, sz] });
    b.box(PX - bl - GATE - 0.4, 0.1, STAGE_W, boards, { at: [-(PX - bl + GATE) / 2 - 0.1, STAGE, sz] });
    b.box(PX * 2 - bl - 0.6, 0.1, STAGE_W, boards, { at: [-bl / 2 - 0.1, STAGE, -sz] });
    b.box(STAGE_W, 0.1, PZ * 2 - bl - 0.6 - STAGE_W, boards, { at: [sx, STAGE, bl / 2 + 0.1] });
    b.box(STAGE_W, 0.1, PZ * 2 - bl - 0.6 - STAGE_W, boards, { at: [-sx, STAGE, -bl / 2 - 0.1] });
    for (const x of spread(8, -PX + bl + 1, PX - 1.2)) {
      if (Math.abs(x) > GATE + 0.6) b.box(0.16, STAGE, 0.16, wood, { at: [x, 0, sz + 0.3], jitter: false });
      b.box(0.16, STAGE, 0.16, wood, { at: [x - bl / 2, 0, -sz - 0.3], jitter: false });
    }
    for (const z of spread(5, -PZ + 1.5, PZ - 1.5)) {
      b.box(0.16, STAGE, 0.16, wood, { at: [sx - 0.3, 0, z + bl / 2], jitter: false });
      b.box(0.16, STAGE, 0.16, wood, { at: [-sx + 0.3, 0, z - bl / 2], jitter: false });
    }
    // ladders up to the step
    for (const [x, z, r] of [
      [5, sz - 1.0, 0.35],
      [-sx + 1.0, -4, Math.PI / 2 + 0.35],
    ] as [number, number, number][]) {
      b.loose(() => {
        b.group({ at: [x, 0, z], rotY: r }, () => {
          for (const u of [-0.25, 0.25]) b.beam([u, 0, -0.55], [u, STAGE + 0.6, 0.15], 0.08, 0.08, wood);
          for (let k = 1; k <= 5; k++) b.box(0.5, 0.05, 0.05, wood, { at: [0, (k * STAGE) / 5.5, -0.55 + (0.7 * k) / 5.5], jitter: false });
        });
      });
    }

    // ---------------------------------------------------------- blockhouses at two corners
    blockhouse(b, f, BH_AT[0][0], BH_AT[0][1], logC, '+x');
    blockhouse(b, f, BH_AT[1][0], BH_AT[1][1], logC, '-x');

    // ---------------------------------------------------------- the swivel gun on the front-right corner
    b.loose(() => {
      b.group({ at: [PX - 1.0, STAGE + 0.1, PZ - 1.0] }, () => {
        b.box(0.9, 0.12, 0.9, boards);
        b.box(0.22, 0.95, 0.22, P.oak, { at: [0, 0.12, 0] });
        b.group({ at: [0, 1.07, 0], rotY: Math.PI / 4 }, () => {
          b.box(0.36, 0.22, 0.08, P.iron, { at: [0, 0, 0] });
          b.log(0.1, 1.15, P.iron, { at: [0.15, 0.14, 0], axis: 'z', segs: 6, rot: [0.08, 0, 0] });
          b.beam([0, 0.2, -0.2], [0, 0.05, -0.9], 0.04, 0.04, P.iron); // the tiller
        });
      });
    });

    // ---------------------------------------------------------- inside: barracks, magazine, well
    // a long log barracks with a shed roof
    const bx = -3;
    const bz = -6;
    b.box(10, 2.5, 4.4, logC, { at: [bx, 0, bz] });
    b.shed(10.6, 5.0, 1.0, P.cedarShake, { at: [bx, 2.5, bz], high: '-z' });
    b.box(10.6, 0.12, 5.0, P.cedarShake, { at: [bx, 2.42, bz] });
    joints(f, P.chinking, [bx, 0, bz + 2.2], '+z', -5, 5, 0, 2.5, 0.34, 0.07);
    joints(f, P.chinking, [bx, 0, bz - 2.2], '-z', -5, 5, 0, 2.5, 0.34, 0.07);
    for (const u of [-3, 1, 3.8]) f.rect(P.oakDark, [bx, 0, bz + 2.2], '+z', u, 0, 0.95, 1.85, 0.04);
    for (const u of [-1, 2.4]) f.rect(P.windowDark, [bx, 0, bz + 2.2], '+z', u, 1.1, 0.6, 0.5, 0.04);
    b.chimney(1.1, 3.6, 1.1, P.fieldstone, { at: [bx - 5.4, 0, bz] });
    // the powder magazine, low and roofed over
    b.box(3, 1.9, 3, P.fieldstone, { at: [8, 0, -6] });
    b.gable(3.3, 3.3, 1.0, P.cedarShake, { at: [8, 1.9, -6], wall: P.fieldstone });
    f.rect(P.oakDark, [8, 0, -4.5], '+z', 0, 0, 0.8, 1.5, 0.04);
    // the well with its windlass
    b.cyl(0.8, 0.8, P.fieldstone, { at: [6, 0, 3], segs: 8 });
    b.cyl(0.6, 0.05, P.water, { at: [6, 0.72, 3], segs: 8, jitter: false });
    for (const s of [-1, 1]) b.box(0.14, 1.6, 0.14, wood, { at: [6 + s * 0.85, 0, 3], jitter: false });
    b.log(0.1, 1.9, P.oak, { at: [6, 1.35, 3], segs: 6 });
    b.gable(2.0, 1.4, 0.5, P.cedarShake, { at: [6, 1.6, 3], ridge: 'x' });
    // firewood and a cart by the barracks
    b.loose(() => {
      b.log(0.25, 1.6, P.oak, { at: [3.2, 0, -3.4], segs: 6 });
      b.log(0.25, 1.6, P.oak, { at: [3.2, 0.42, -3.4], segs: 6 });
    });
    f.flush();

    // ---------------------------------------------------------- colliders: walls, blockhouses, buildings
    for (const [p, q] of runs) {
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      b.collider(Math.hypot(dx, dz) + 0.2, T + 0.1, { at: [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], rotY: Math.atan2(-dz, dx) });
    }
    for (const [x, z] of BH_AT) b.collider(BH.low, BH.low, { at: [x, 0, z] });
    b.collider(10, 4.4, { at: [bx, 0, bz] });
    b.collider(3, 3, { at: [8, 0, -6] });
    b.collider(1.8, 1.8, { at: [6, 0, 3] });
  },
};
