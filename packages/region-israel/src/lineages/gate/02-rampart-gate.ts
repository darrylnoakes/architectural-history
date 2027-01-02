import { P, donkey, mix, rampartRun, tint, type Builder, type BuildingDef, type RampartOpts, type Vec3 } from '@ah/kit';
import { BRICK, HALF, NJ, WZ, core, jars, quad, ramp, road, soup, torch, trough } from './shared';

const BANK = 5, TOP = 7, ANGLE = 35; // the bank
const WT = 4, WH = 3.6; // the wall on it
const FL = 1, GW = 13, GD = 12, GH = 7.6, GZ = -1.5; // the gate: its floor, width, depth, height, middle
const GF = GZ + GD / 2; // its front, 4.5
const SW = HALF - GW / 2, SX = GW / 2 + SW / 2;
const TD = 12.4, TZ = -1.1, TH = 10; // the stone tower

/**
 * A length of the bank with its two cut ends. The plaster shows on a cut as a white layer a hand thick: the earth would
 * otherwise reach right up to the edge, and show as a dark hairline where the town's own rampart goes on.
 */
const bank = (b: Builder, o: RampartOpts, x: number, chalk: number): void => {
  const cut = tint(o.earth!, -0.05), X = SW / 2, run = rampartRun(BANK, o), f = o.footing!, out = run.out - 0.9, t = TOP / 2, k = 0.2;
  const add = b.add;
  b.add = function (g, color, ...rest) {
    // (the kit's own end faces, which alone have this colour, are left out)
    if (color === cut) return this;
    return add.call(this, g, color, ...rest);
  };
  b.rampart(SW, BANK, { ...o, at: [x, 0, WZ] });
  b.add = add;
  const earth: number[] = [], white: number[] = [];
  for (const e of [-X, X]) {
    const p = (z: number, y: number): Vec3 => [x + e, y, WZ + z];
    const inner = p(t - 0.4, BANK - k);
    quad(earth, inner, p(t - 0.4, BANK), p(-t, BANK), p(-run.back, 0));
    quad(earth, inner, p(-run.back, 0), p(out, 0), p(out, f - k));
    quad(earth, inner, p(out, f - k), p(t - 0.1, BANK - k), inner);
    quad(white, p(out, f - k), p(out, f), p(t, BANK), p(t - 0.1, BANK - k));
    quad(white, p(t - 0.1, BANK - k), p(t, BANK), p(t - 0.4, BANK), inner);
  }
  // (the plaster is laid in fields whose corners do not meet: a sheet a centimetre below it shows white between them)
  quad(white, [x - X, f - 0.01, WZ + out], [x + X, f - 0.01, WZ + out], [x + X, BANK - 0.01, WZ + t], [x - X, BANK - 0.01, WZ + t]);
  soup(b, earth, cut);
  soup(b, white, chalk);
};

export const rampartGate: BuildingDef = {
  id: 'rampart-gate',
  name: 'Rampart, stone tower and gate',
  style: 'Middle Bronze Age fortification',
  date: 'about 1650 to 1550 BC',
  summary:
    'The town is now the seat of a Canaanite ruler and shows it. A bank of earth and chalk is heaped against the edge of the mound, its slope of about 35 degrees plastered white, with a stone footing below and a thick wall on top. ' +
    'Beside the gate stands a tower of huge, hardly dressed stones. The gate has three pairs of piers, faced with standing slabs under mud brick, so that attackers would have had to force three doorways in a row. ' +
    'The bank kept rams and ladders from the wall, stopped the mound from washing away, and could be seen across the plain. ' +
    'What is found is the bank, the stones and a metre or so of brick: the arch comes from gates elsewhere, and the parapets are guesses.',
  materials: ['Earth and crushed chalk', 'Lime plaster', 'Huge undressed limestone blocks', 'Standing stone slabs', 'Sun-dried mud brick'],
  modelledOn:
    'Gezer’s South Gate, Inner Wall (about 4 m thick) and Tower 5017, found by R. A. S. Macalister and dug again by William Dever and Joe Seger between 1964 and 1974. The tower is some 16 m wide and has been called the largest of its age in the country; the model’s is 13.5 m, and it is cut off at 10 m because its true height is not known. The brick arch is taken from the gates of Ashkelon and Tel Dan, both older by a century or two (about 1850 to 1750 BC), where such arches still stand.',
  lookFor: [
    { label: 'Plastered rampart', note: 'Earth and chalk tipped in layers, then coated with plaster. It gave no foothold and shone white in the sun. The layers show at the cut end beside the gate.', at: [-13, 3.2, WZ + 5.9] },
    { label: 'Tower of great stones', note: 'Blocks as long as a person is tall, laid with hardly any dressing. The tower guards the gate on its open side.', at: [13, 7, TZ + TD / 2 + 0.15] },
    { label: 'Arch of mud brick', note: 'Some of the oldest arches known in the country are in gates like this. They are rarely found here in the centuries after.', at: [0, FL + 4.4, GF + 0.15] },
    { label: 'Standing slabs', note: 'Slabs on edge face the ends of the piers, where carts of stone and shoulders of donkeys would have worn the brick away.', at: [-1.7, FL + 1.3, GF - 0.9] },
    { label: 'Wall on the bank', note: 'Brick on a stone foot, 4 m thick. Some scholars doubt how much of such banks was for war and think the show mattered as much.', at: [-13, BANK + 2.4, WZ + WT / 2 + 0.1] },
  ],
  revisions: [{ year: -1550, note: 'About 1550 to 1450 BC the gate burnt. Its timber caught, the brick was baked red and black, and the upper walls came down into the passage. Who set the fire is not recorded; the excavators blame an Egyptian army.' }],
  build(b) {
    const brick = BRICK, stone = P.mizziLimestone, open = b.cutaway, burnt = b.since(-1550);
    const chalk = tint(P.limePlasterLevant, 0.03), earth = P.rendzinaSoil, way = tint(P.rendzinaSoil, 0.05);
    // ---- the bank on both sides of the gate, and the wall that stands on it
    const bankO = { top: TOP, angle: ANGLE, footing: 1.6, plaster: chalk, earth, stone, deck: false };
    const run = rampartRun(BANK, bankO);
    b.sym((s) => bank(b, bankO, s * SX, chalk));
    b.collider(SW, run.out + run.back, { at: [-SX, 0, WZ + (run.out - run.back) / 2] });
    b.collider(SW, run.out + run.back, { at: [SX, 0, WZ + (run.out - run.back) / 2] });
    b.casemateWall(SW + 0.2, WH, P.fieldStone, { at: [-SX + 0.1, BANK, WZ], form: 'solid', t: WT, bay: 6.8, brick: { from: 1.1, color: brick }, parapet: 'merlons', stones: 110, seed: 3 });
    b.sym((s) => core(b, SW - 0.1, run.out + run.back - 1.6, s * SX, WZ + (run.out - run.back) / 2));
    // steps up the inner side of the bank
    b.stairs(1.5, BANK + 0.05, BANK + 0.4, 14, tint(stone, -0.03), { at: [-12, 0, WZ - TOP / 2 - BANK / 2 - 0.05], rotY: Math.PI });

    // ---- the tower of great stones, rising out of the bank
    b.ashlar(SW, TH, TD, tint(stone, -0.03), { at: [SX, 0, TZ], manner: 'rubble', course: 1.15, stone: 1.9, stones: 210, only: ['+z', '-x', '+x', '-z'], seed: 5, ...NJ });
    b.sym((s) => {
      b.box(SW, 0.75, 0.6, brick, { at: [SX, TH, TZ + s * (TD / 2 - 0.45)], ...NJ });
      b.box(0.6, 0.75, TD - 1.5, brick, { at: [SX + s * (SW / 2 - 0.45), TH, TZ], ...NJ });
    });

    // ---- the gate: four rooms between three pairs of piers. Looked at closely its roof is off, and the heads of the inner doorways with it
    ramp(b, 5.4, 14.7, 0.02, GF + 2.9, FL, way);
    ramp(b, 4.6, -14.7, 0.02, GZ - GD / 2 - 0.5, FL, way);
    b.box(GW, FL, GD + 5, mix(earth, stone, 0.3), { at: [0, 0, GZ + 0.7], ...NJ });
    b.deck(GW, GD + 5, FL + 0.08, { at: [0, 0, GZ + 0.7] });
    b.group({ at: [0, FL, GZ] }, () => {
      b.chamberGate(GW, GD, GH, tint(stone, 0.02), {
        chambers: 4, passage: 4, passageH: 4.2, head: 'arch', slabs: true, jamb: false, brick: { from: 1, color: brick }, towers: { w: 4.1, d: 2.3, h: 1.5 },
        roof: !open, parapet: 'merlons', drain: false, benches: false, stones: 200, seed: 2, collide: true,
      });
    });
    // the ring of the outer arch, and the courses of the brick picked out
    const ring: number[] = [], z = GF + 0.03, a = 2, sp = FL + 4.2 - a, n = 11;
    for (let i = 0; i < n; i++) {
      const p = (r: number, k: number): Vec3 => { const t = Math.PI * (1 - k / n); return [Math.cos(t) * r, sp + Math.sin(t) * r, z]; };
      quad(ring, p(a, i + 0.06), p(a, i + 0.94), p(a + 0.42, i + 0.94), p(a + 0.42, i + 0.06));
    }
    soup(b, ring, tint(brick, -0.1));
    const joints: number[] = [];
    for (let y = FL + 2; y < FL + GH + 1; y += 0.62) for (const s of [1, -1]) {
      const x0 = s > 0 ? 2.3 : -6.1, x1 = s > 0 ? 6.1 : -2.3, f = GF + 2.33;
      for (let k = 0; k < 2; k++) { const l = 0.7 + b.rand() * 1.1, x = x0 + b.rand() * (x1 - x0 - l); quad(joints, [x, y, f], [x + l, y, f], [x + l, y + 0.13, f], [x, y + 0.13, f]); }
    }
    for (let y = BANK + 1.4; y < BANK + WH; y += 0.55) for (let k = 0; k < 4; k++) { const l = 0.8 + b.rand(), x = -19.6 + b.rand() * 11.6, f = WZ + WT / 2 + 0.02; quad(joints, [x, y, f], [x + l, y, f], [x + l, y + 0.13, f], [x, y + 0.13, f]); }
    soup(b, joints, tint(brick, -0.05));
    b.sym((s) => { // the outer doors, open against the first piers
      b.box(0.12, 2.3, 1.55, P.cedarBeam, { at: [s * 1.58, FL + 0.08, GF - 0.95], ...NJ });
      torch(b, [s * 2.15, FL + 3, GF + 2.45], [s * 1.5, FL + 0.1, GF + 2.7], 5);
    });

    // ---- the street inside, and what waits by it
    road(b, [[0, 15], [0, 14.6]], 5.4, way, 0.03);
    b.box(39.6, 0.03, 7.6, mix(earth, P.mudBrickCanaan, 0.3), { at: [0, 0, -11.1], ...NJ });
    trough(b, [5, 0, -12.6], 2.2);
    jars(b, [-4.4, 0, -11.4], 3);
    if (!burnt) donkey(b, [0.8, 0.45, 11.3], Math.PI, { panniers: true });

    if (burnt) {
      // soot licking up from the openings, brick baked red, the upper works fallen in the way
      const soot: number[] = [], red: number[] = [];
      // a scorched patch, course by course: ragged at the sides, narrower as it goes up
      const scorch = (T: number[], x: number, y: number, w: number, h: number, f: number) => {
        const c = 0.31, rows = Math.round(h / c);
        for (let i = 0; i < rows; i++) {
          const k = w * (1 - 0.55 * (i / rows) ** 2) * b.range(0.72, 1), m = x + b.range(-0.12, 0.12) * w;
          quad(T, [Math.max(m - k / 2, x - w / 2), y + i * c, f], [Math.min(m + k / 2, x + w / 2), y + i * c, f], [Math.min(m + k / 2, x + w / 2), y + (i + 1) * c, f], [Math.max(m - k / 2, x - w / 2), y + (i + 1) * c, f]);
        }
      };
      b.sym((s) => { scorch(red, s * 4.1, FL + 1.1, 3.5, 5, GF + 2.34); scorch(soot, s * 3.4, FL + 1.1, 2, 3.4, GF + 2.36); });
      scorch(soot, 0, FL + 4.65, 3.7, 1.9, GF + 0.06);
      scorch(red, -13.4, BANK + 1.1, 11, 1.9, WZ + WT / 2 + 0.04);
      scorch(soot, -10, BANK + 1.1, 5, 1.3, WZ + WT / 2 + 0.06);
      soup(b, red, 0x94694f);
      soup(b, soot, 0x5a4a3e);
      for (let i = 0; i < 34; i++) {
        const u = b.rand() * 6.28, r = b.rand() * 2.6, zz = 7.6 + Math.sin(u) * r * 1.1, xx = Math.cos(u) * r * 1.3;
        b.box(b.range(0.4, 0.8), b.range(0.2, 0.4), b.range(0.3, 0.5), b.pick([0x9a5f45, 0x7a5140, 0x554840, brick]), { at: [xx, FL * 0.9 + (2.6 - r) * 0.22 * b.rand(), zz], rotY: b.rand() * 3, rot: [b.rand() * 0.5, 0, b.rand() * 0.4], ...NJ });
      }
      for (const [x, zz, r] of [[-1.2, 8.4, 0.5], [0.9, 7.2, -0.7], [0.2, 9, 1.4]]) b.box(0.22, 0.22, 2.6, 0x2c2622, { at: [x, FL + 0.35, zz], rotY: r, rot: [0.12, 0, 0], ...NJ });
    }
  },
};
