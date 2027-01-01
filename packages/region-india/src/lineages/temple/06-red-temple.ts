import { P, mix, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, archSlab, balcony, crown, fourfold, grow, oilLamp, plainPlan, prism, rathaPlan, spireStages } from './shared';

type V2 = [number, number];

// The real temple is about a quarter larger. Everything below is in the frame of the crossing,
// which stands 3.4 m forward of the middle of the plot.
const SHIFT = 3.4;
const FLOOR = 1.8;
const MID = 7.0; // foot of the upper storey
const ROOF = 12.2;
const NAR = 15.2; // front of the narthex

/** The great hall: a cross with its corners filled in by steps. */
const CROSS: V2[] = fourfold([[12, 5], [10.5, 5], [10.5, 6.5], [8.9, 6.5], [8.9, 8.9], [6.5, 8.9], [6.5, 10.5], [5, 10.5], [5, 12]]);
const at = (pts: V2[], x: number, z: number): V2[] => pts.map(([a, c]) => [a + x, c + z]);
const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x1, z0], [x1, z1], [x0, z1], [x0, z0]];

export const redTemple: BuildingDef = {
  id: 'red-temple',
  name: 'Red temple of Akbar’s reign',
  style: 'Mughal and Nagara',
  date: '1590',
  summary:
    'Probably the largest temple the north had built for centuries, raised under a Muslim emperor by his Rajput general, Raja Man Singh of Amber. ' +
    'Its nave is a cross, vaulted with true pointed arches as a mosque or a palace of the time would be, under a central dome; behind it lie a choir and the cell of the god, each with a curved spire of the old kind. ' +
    'Bands of moulding take the place of figures. Five towers seem to have been planned, and it was probably never finished.',
  materials: ['red sandstone throughout', 'lime mortar', 'iron cramps', 'rubble core in walls about 3 m thick'],
  lookFor: [
    { label: 'Cross-shaped hall', note: 'Four arms of equal length meet under the dome, with the corners between them filled by steps. The arms are roofed by vaults of true radiating arches, a method that came with the Sultans.', at: [10.6, ROOF + 0.4, SHIFT + 6] },
    { label: 'Bracketed balconies', note: 'Pillars, brackets and stone eaves in front of an arched wall: Hindu carpentry in stone and Persian vaulting used by the same masons.', at: [13.2, MID + 2.4, SHIFT] },
    { label: 'Bands of moulding', note: 'Line above line of plain projecting stone, broken only by the steps of the plan. The building has almost no figure sculpture.', at: [9.0, 6.9, SHIFT + 8.9] },
    { label: 'Central dome', note: 'A true dome over the crossing, seen outside only as a low mass with an open porch at each corner. A great tower was probably meant to stand on it.', at: [2.6, ROOF + 4.7, SHIFT + 2.4] },
    { label: 'Spire of the choir', note: 'One of the two towers that were finished. Its stages shrink by regular steps and all carry the same ornament.', at: [2.4, ROOF + 4.5, SHIFT - 14] },
    { label: 'Unfinished side chapel', note: 'One on each side of the cell. Growse saw cut blocks lying on top of the walls in the 1870s, ready to be set, as the masons had left them.', at: [8.8, 9.2, SHIFT - 20.4] },
  ],
  modelledOn:
    'The temple of Govind Dev at Vrindavan, dated 1590 by one inscription and to Akbar’s thirty-fourth year by another, which names Kalyan Das as overseer and Gobind Das of Delhi as architect. The first, as Growse read it, says it was built under the direction of the gurus Rupa and Sanatana, though by most accounts both had died before 1590. The plan and the lost parts follow F. S. Growse, who surveyed and repaired it; it is drawn here about a fifth smaller, and the form of the two spires is inferred from its neighbours: Madan Mohan, paid for by the merchant Ram Das Kapur, and Gopinath, by a Shekhawat chief.',
  influences: ['akbari-synthesis', 'arch-and-dome'],
  revisions: [
    {
      year: 1670,
      note:
        'In April 1669 Aurangzeb ordered provincial governors to pull down temples. In 1670 the greatest temple of Mathura, Keshava Deva, was demolished by his order, as the court chronicle Maasir-i-Alamgiri records; it says that Bir Singh Deo of Orchha had built it in Jahangir’s reign for 33 lakh (3.3 million) rupees. Here, ahead of the danger the image was carried away; it is now in Jaipur, and has never come back. The cell was razed to the ground with its spire, and the choir spire lost its upper stages; the roof arcades have gone too. By general belief it was the emperor’s men who did it and who ran the plain wall along the top of the dome, though Growse also heard that Hindus had built the wall for an illumination.',
    },
    {
      year: 1873,
      note:
        'The collector F. S. Growse began by taking the plain wall off the dome, and between 1873 and 1877 the roof, the eaves and most of the choir tower were repaired with 38,365 rupees. A memorial kiosk of 1636 was moved on to the empty platform of the cell. The god has a newer temple close by.',
    },
  ],
  build(b) {
    const red = tint(P.sikriRed, b.range(-0.01, 0.015));
    const light = mix(tint(red, 0.03), P.buffSandstone, 0.16);
    const deep = tint(red, -0.035);
    const dark = tint(P.sikriRedDark, -0.2);
    const razed = b.since(1670);
    const repaired = b.since(1873);

    /** Mouldings and walls of a plan: heights, how far each stands out, and which of three tones. */
    const raise = (plan: V2[], rows: [number, number, number, 0 | 1 | 2][]) => {
      const bags = [new Bag(), new Bag(), new Bag()];
      rows.forEach(([y0, y1, out, c], i) => prism(bags[c], out ? grow(plan, out) : plan, y0, y1, i > 0 && out > rows[i - 1][2] + 0.2, i === rows.length - 1 || rows[i + 1][2] < out));
      bags.forEach((t, i) => t.put(b, [red, light, deep][i]));
    };
    const FOOT: [number, number, number, 0 | 1 | 2][] = [[0, 0.4, 0.85, 2], [0.4, 0.65, 0.6, 1], [0.65, 1.3, 0.4, 0], [1.3, 1.52, 0.62, 1], [1.52, FLOOR, 0.45, 0]];
    const LOWER: [number, number, number, 0 | 1 | 2][] = [[FLOOR, 2.3, 0.16, 1], [2.3, 5.85, 0, 0], [5.85, 6.1, 0.18, 1], [6.1, 6.45, 0, 2], [6.45, MID, 0.3, 1]];
    const UPPER: [number, number, number, 0 | 1 | 2][] = [[MID, 10.6, 0, 0], [10.6, 10.8, 0.16, 1], [10.8, 11.25, 0, 2], [11.25, 11.55, 0.36, 1], [11.55, ROOF, 0.1, 0]];

    /** An arched opening in a wall face, dark inside, with a frame round it. */
    const arch = (w: number, h: number, x: number, y: number, z: number, facing: '+z' | '-z' | '+x' | '-x', open: number, openH: number) =>
archSlab(b, w, h, open, openH, light, dark, [x, y, z], facing);

    b.group({ at: [0, 0, SHIFT] }, () => {
      // ---- the hall
      raise(CROSS, [...FOOT, ...LOWER, ...UPPER]);
      // ---- the narthex, a storey and a half high, with the main door
      raise(rect(-4.4, 4.4, 11.5, NAR), [...FOOT, ...LOWER, [MID, 9.2, 0, 0], [9.2, 9.5, 0.3, 1], [9.5, 9.9, 0.08, 0]]);
      b.stairs(5.4, FLOOR, 3.0, 9, light, { at: [0, 0, NAR + 0.8 + 1.5] });
      b.sym((s) => b.box(0.6, 1.0, 2.8, red, { at: [s * 3.0, 0, NAR + 0.8 + 1.4] }));
      b.archway(5.6, 4.0, light, { at: [0, FLOOR, NAR + 0.25], t: 0.5, open: 2.5, openH: 3.45, shape: 'four-centred', blind: dark, frame: deep, spandrel: red, surround: P.buffSandstone, boss: P.buffSandstone });
      balcony(b, 5.4, 2.7, red, [0, MID + 0.1, NAR], '+z', { bays: 4, depth: 1.0, dark });
      // the wall of the hall showing above it, with three small windows
      for (const x of [-2.6, 0, 2.6]) b.panel(1.0, 0.9, dark, { at: [x, 9.95, 12], facing: '+z' });

      // ---- the transept ends: door below, long balcony above
      b.sym((s) => {
        const f = s > 0 ? '+x' : '-x';
        arch(4.4, 3.7, s * 12, FLOOR + 0.3, 0, f, 2.2, 3.0);
        b.sym((t) => arch(1.7, 3.0, s * 12, FLOOR + 0.6, t * 3.5, f, 0.95, 2.3));
        balcony(b, 7.6, 2.9, red, [s * 12, MID + 0.15, 0], f, { bays: 5, depth: 1.1, dark });
        b.box(1.2, 0.9, 3.4, deep, { at: [s * 13.0, 0, 0] });
        b.box(0.8, 0.45, 3.0, light, { at: [s * 12.8, 0.9, 0] });
      });
      // ---- the stepped corners: an arch below and a bracketed window above on each broad face
      for (const sx of [1, -1] as const) for (const sz of [1, -1] as const) {
        const fx = sx > 0 ? '+x' : '-x', fz = sz > 0 ? '+z' : '-z';
        arch(1.9, 3.3, sx * 8.9, FLOOR + 0.5, sz * 7.7, fx, 1.05, 2.6);
        arch(1.9, 3.3, sx * 7.7, FLOOR + 0.5, sz * 8.9, fz, 1.05, 2.6);
        arch(1.9, 2.9, sx * 8.9, MID + 0.35, sz * 7.7, fx, 1.05, 2.2);
        arch(1.9, 2.9, sx * 7.7, MID + 0.35, sz * 8.9, fz, 1.05, 2.2);
        b.chhajja(2.1, 0.6, light, { at: [sx * 9.2, MID + 3.15, sz * 7.7], facing: fx, brackets: 2, bracketH: 0.4 });
        b.chhajja(2.1, 0.6, light, { at: [sx * 7.7, MID + 3.15, sz * 9.2], facing: fz, brackets: 2, bracketH: 0.4 });
      }

      // ---- the roof: the raised crossing, the dome, and an open porch at each corner
      raise(fourfold([[7.4, 3.8], [6.1, 3.8], [6.1, 6.1], [3.8, 6.1], [3.8, 7.4]]), [[ROOF, 13.9, 0, 0], [13.9, 14.15, 0.2, 1], [14.15, 14.5, 0, 0]]);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2, s = Math.round(Math.sin(a)), c = Math.round(Math.cos(a));
        for (const u of [-1.9, 0, 1.9]) b.panel(1.0, 1.15, dark, { at: [s * 7.4 + c * u, ROOF + 0.35, c * 7.4 - s * u], facing: a });
        b.group({ at: [(k < 2 ? 1 : -1) * 7.45, ROOF, (k % 2 ? 1 : -1) * 7.45] }, () => {
          const T = new Bag();
          T.box(-1.1, 1.1, 0, 0.2, -1.1, 1.1);
          for (const x of [-0.82, 0.82]) for (const z of [-0.82, 0.82]) {
            T.box(x - 0.15, x + 0.15, 0.2, 1.9, z - 0.15, z + 0.15);
            T.box(x - 0.26, x + 0.26, 1.6, 1.9, z - 0.26, z + 0.26);
          }
          T.box(-1.05, 1.05, 1.9, 2.15, -1.05, 1.05);
          T.put(b, red);
          b.pyramid(2.1, 2.1, 0.95, light, { at: [0, 2.15, 0], overhang: 0.32 });
        });
      }
      b.cyl(5.1, 0.9, red, { at: [0, 14.5, 0], segs: 8, rotY: Math.PI / 8 });
      b.cyl(5.3, 0.22, light, { at: [0, 15.4, 0], segs: 8, rotY: Math.PI / 8 });
      b.lathe([[4.7, 0], [4.55, 0.7], [3.9, 1.5], [2.7, 2.15], [1.6, 2.45], [1.6, 2.75], [0, 2.75]], red, { at: [0, 15.62, 0], segs: 24 });
      // the ridges of the four vaults
      b.sym((s) => {
        b.box(4.2, 0.5, 5.2, deep, { at: [s * 9.5, ROOF, 0] });
        b.box(5.2, 0.5, 4.2, deep, { at: [0, ROOF, s * 9.5] });
      });

      // ---- the choir, and the platform on which the cell stands or stood
      const choir = at(plainPlan(7.0), 0, -15.0);
      raise(choir, [...FOOT, ...LOWER, ...UPPER]);
      b.box(5.6, ROOF - 0.1, 3.4, red, { at: [0, 0, -12.6] });
      b.solid(() => raise(rect(-4.0, 4.0, -25, -18), FOOT));
      b.sym((s) => arch(1.9, 3.3, s * 3.5, FLOOR + 0.5, -15.0, s > 0 ? '+x' : '-x', 1.0, 2.5));
      b.sym((s) => arch(1.9, 2.8, s * 3.5, MID + 0.35, -15.0, s > 0 ? '+x' : '-x', 1.0, 2.1));

      // ---- the side chapels, never carried higher than this
      b.sym((s) => {
        const p = at(plainPlan(5.6), s * 7.0, -21.6);
        raise(p, [...FOOT, ...LOWER, [MID, 8.6, 0, 0]]);
        const T = new Bag();
        for (const [x, z, w, d, h] of [[-1.7, 1.5, 0.9, 0.5, 0.45], [0.4, 1.9, 1.1, 0.5, 0.5], [1.8, -0.4, 0.5, 1.0, 0.45], [-1.9, -1.2, 0.5, 0.9, 0.7], [0.6, -1.9, 0.9, 0.5, 0.4], [0.3, 0.2, 0.7, 0.6, 0.35]]) T.box(s * 7 + s * x - w / 2, s * 7 + s * x + w / 2, 8.6, 8.6 + h, -21.6 + z - d / 2, -21.6 + z + d / 2);
        T.put(b, light);
        arch(2.0, 3.3, s * 9.8, FLOOR + 0.5, -21.6, s > 0 ? '+x' : '-x', 1.0, 2.5);
        arch(1.9, 3.3, s * 7.0, FLOOR + 0.5, -24.4, '-z', 1.0, 2.5);
        arch(1.7, 3.2, s * 7.0, FLOOR + 0.1, -18.8, '+z', 0.95, 2.5);
      });

      // ---- lamps
      b.sym((s) => {
        oilLamp(b, [s * 3.0, 1.0, NAR + 3.2], 2.6);
        oilLamp(b, [s * 1.7, FLOOR, NAR + 0.8], 2.2, FLOOR);
        oilLamp(b, [s * 13.3, 0.9, 1.2], 2.4);
      });

      // ---- what comes and goes: spires, cell, roof arcades, the plain wall, the kiosk
      const tower = { w: 6.3, h: 8.6, stages: 11, top: 0.36, plan: plainPlan(6.3) };
      spireStages(b, tower, 0, 4, red, [0, ROOF, -15.0]);
      if (!razed || repaired) spireStages(b, tower, 4, 8, red, [0, ROOF, -15.0]);
      if (!razed) {
        spireStages(b, tower, 8, 11, red, [0, ROOF, -15.0]);
        crown(b, 1.0, light, [0, ROOF + 8.55, -15.0], P.kalashGold);
        const cell = at(plainPlan(7.6), 0, -21.6);
        raise(cell, [...LOWER, ...UPPER]);
        b.box(4.8, ROOF - 0.05, 1.4, red, { at: [0, 0, -18.4] });
        arch(2.2, 3.3, 0, FLOOR + 0.5, -25.4, '-z', 1.1, 2.5);
        arch(2.0, 2.8, 0, MID + 0.35, -25.4, '-z', 1.0, 2.1);
        const great = { w: 7.2, h: 11.6, stages: 10, top: 0.36, plan: rathaPlan(7.2) };
        spireStages(b, great, 0, 10, red, [0, ROOF, -21.6]);
        crown(b, 1.15, light, [0, ROOF + 11.55, -21.6], P.kalashGold);
        templeFlag(b, 3.6, [0.6, ROOF + 11.6, -21.6]);
        // the open arcade that crowned the walls on the three fronts
        const T = new Bag();
        const run = (x0: number, z0: number, x1: number, z1: number, n: number) => {
          for (let i = 0; i <= n; i++) {
            const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
            T.box(x - 0.13, x + 0.13, ROOF, ROOF + 1.55, z - 0.13, z + 0.13);
            const along = x0 === x1;
            T.box(x - (along ? 0.15 : 0.36), x + (along ? 0.15 : 0.36), ROOF + 1.3, ROOF + 1.55, z - (along ? 0.36 : 0.15), z + (along ? 0.36 : 0.15));
          }
          T.box(Math.min(x0, x1) - 0.24, Math.max(x0, x1) + 0.24, ROOF + 1.55, ROOF + 1.85, Math.min(z0, z1) - 0.24, Math.max(z0, z1) + 0.24);
        };
        run(-4.6, 11.7, 4.6, 11.7, 5);
        for (const s of [1, -1]) run(s * 11.7, -4.6, s * 11.7, 4.6, 5);
        T.put(b, light);
      } else {
        // the scar where the cell was torn away: rubble, and the choir's west door open to the air
        b.box(5.0, 9.4, 0.4, mix(P.rubble, red, 0.45), { at: [0, FLOOR, -18.55], jitter: false });
        b.box(1.5, 2.6, 0.1, dark, { at: [0, FLOOR, -18.8], jitter: false });
      }
      if (razed && !repaired) {
        b.box(8.8, 4.6, 0.9, mix(P.lakhauri, P.limewashOld, 0.45), { at: [0, 15.6, 0], jitter: false });
        for (const [x, y, z, r] of [[-7.6, ROOF + 0.5, 4.2, 0.9], [9.6, ROOF + 0.4, -3.4, 0.7], [-1.6, ROOF + 3.4, -14.2, 0.9], [3.2, 2.2, -23, 0.8]] as [number, number, number, number][]) b.blob(r, P.leafDark, { at: [x, y, z], stretch: [1.1, 1.2, 1], detail: 0, jitter: false });
      }
      if (repaired) {
        b.box(5.0, 0.35, 5.0, light, { at: [0, FLOOR, -21.7], jitter: false });
        b.chhatri(4.0, 5.6, light, { at: [0, FLOOR + 0.35, -21.7], detailed: false, domeColor: light, finialColor: light, jitter: false });
      }
    });

    // ---- solid ground for walkers to go round; colliders do not follow the group, so SHIFT is added here
    b.collider(24.6, 11, { at: [0, 0, SHIFT] });
    b.collider(18.4, 18.4, { at: [0, 0, SHIFT] });
    b.collider(11, 24.6, { at: [0, 0, SHIFT] });
    b.collider(9.4, 4, { at: [0, 0, SHIFT + 13.6] });
    b.collider(8, 13, { at: [0, 0, SHIFT - 18.6] });
    b.sym((s) => b.collider(6.2, 6.2, { at: [s * 7, 0, SHIFT - 21.6] }));
  },
};
