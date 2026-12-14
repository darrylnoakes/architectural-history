import { P, bays, bracketBandHeight, linspace, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { buddha, camphor, censer, hallFrame, range, roofSeat } from './shared';

/*
 * A temple of the Liang, about 520: a court closed by covered galleries, entered through a middle
 * gate, with the image hall standing free in it and the lecture hall behind. Red columns, white
 * walls, hip-and-gable roofs whose eaves curve gently along their whole length, bracket sets on the
 * column heads only. The nearest standing picture is the western precinct of Hōryū-ji, Nara.
 */

const OX = 15; // outer line of the side galleries
const GW = 3.4; // gallery width (column line to column line)
const ZF = 22; // outer line of the front gallery
const ZB = -12; // outer line of the back gallery
const RED = P.lacquerRed;

/** One straight run of covered gallery from a to b (outer column line), along X or Z, open to the court. */
function gallery(b: Builder, x0: number, z0: number, x1: number, z1: number, inward: [number, number], plaster: number, street = false): void {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const n = Math.max(1, Math.round(len / 4.0));
  const H = 3.0;
  // the inner line of columns, open to the court
  const ix = cx + inward[0] * GW;
  const iz = cz + inward[1] * GW;
  const along = linspace(n + 1, -len / 2, len / 2);
  // square posts (cheap: the gallery has many)
  for (const v of along) b.box(0.26, H, 0.26, RED, { at: alongX ? [cx + v, 0, iz] : [ix, 0, cz + v] });
  // the outer wall, white; on the street front the red posts in it and a band of windows in each bay
  const rot = alongX ? 0 : Math.PI / 2;
  b.box(len, H, 0.3, plaster, { at: [cx, 0, cz], rotY: rot });
  const face = alongX ? (inward[1] > 0 ? '+z' : '-z') : inward[0] > 0 ? '+x' : '-x';
  const outward: [number, number] = [-inward[0], -inward[1]];
  const out = (v: number, y = 0): [number, number, number] => (alongX ? [cx + v, y, cz + outward[1] * 0.16] : [cx + outward[0] * 0.16, y, cz + v]);
  const oface = alongX ? (outward[1] > 0 ? '+z' : '-z') : outward[0] > 0 ? '+x' : '-x';
  if (street) {
    for (const v of along) b.panel(0.3, H, RED, { at: out(v), facing: oface, depth: 0.05 });
    for (const v of spread(n, -len / 2, len / 2)) b.lattice(len / n - 1.0, 0.9, RED, { at: out(v, 1.3), facing: oface, pattern: 'bars', cells: [4, 1], backing: P.windowDark });
  }
  b.panel(len, 0.35, RED, { at: out(0, H - 0.35), facing: oface, depth: 0.04 });
  void face;
  // beams and the straight gable roof over the walk
  b.box(alongX ? len : 0.24, 0.3, alongX ? 0.24 : len, RED, { at: [ix, H - 0.3, iz] });
  const roofAt: [number, number, number] = [(cx + ix) / 2, H, (cz + iz) / 2];
  b.gable(alongX ? len + 0.6 : GW, alongX ? GW : len + 0.6, 1.3, P.greyTile, { at: roofAt, ridge: alongX ? 'x' : 'z', overhang: 0.7, wall: plaster });
  b.collider(alongX ? len : 0.4, alongX ? 0.4 : len, { at: [cx, 0, cz] });
}

export const liangTemple: BuildingDef = {
  id: 'liang-temple',
  name: 'Southern Dynasties temple',
  style: 'Liang',
  date: 'c. 520',
  summary:
    'Under Emperor Wu of Liang (reigned 502 to 549), a devout Buddhist who gave himself to a monastery four times, temples multiplied in the south; three centuries later the poet Du Mu could write of "four hundred and eighty temples of the Southern Dynasties". ' +
    'The house has gone and the temple is planned for worship: a court closed by covered galleries, entered by a middle gate, with the image hall standing free on a platform and a lecture hall for the monks behind. ' +
    'The hall has a hip-and-gable roof whose eaves now curve gently along their whole length, on bracket sets set only over the columns. No such temple survives in China; the nearest standing picture is Hōryū-ji at Nara in Japan, rebuilt about 700 on Chinese and Korean models.',
  materials: ['timber frame painted red', 'lime-plastered walls', 'grey clay tiles', 'stone platform'],
  modelledOn:
    'Generic. The plan of gallery, middle gate and free-standing image hall, and the bracket sets on the column heads only, follow the western precinct of Hōryū-ji, Nara (rebuilt about 700), the nearest surviving picture of a temple of the Southern Dynasties; Hōryū-ji also has its pagoda inside the gallery, which here stands on its own plot.',
  influences: ['timber-to-japan'],
  lookFor: [
    { label: 'Covered gallery (huilang)', note: 'A roofed walk, walled outside and open to the court, that closes the sacred court on all four sides.', at: [-OX + 1.6, 3.4, 6] },
    { label: 'Middle gate', note: 'The way into the court through the front gallery, a small hall of its own with a door in the middle bay.', at: [0, 4.2, ZF + 0.5] },
    { label: 'Image hall', note: 'The hall of the Buddha image, standing free in the court on a stone platform so that the faithful could walk round it.', at: [0, 2.6, 9.7] },
    { label: 'Curved eaves', note: 'The eave rises gently all along its length to the corners: the curved roof has arrived, though not yet the sharp Jiangnan upturn.', at: [10.6, 7.6, 10.3] },
    { label: 'Bracket sets on the columns', note: 'Blocks and arms on the column heads carry the deep eaves; there are none between the columns yet.', at: [8.4, 6.3, 6.6] },
  ],
  build(b) {
    const plaster = mix(P.whitewash, P.limewash, 0.4);
    const ridge = P.greyTileLight;
    const curve = { sag: 0.15, upturn: 0.32, sweep: 1, reach: 0.4 };

    // the court: swept earth inside the gallery
    b.box(2 * (OX - 0.3), 0.03, ZF - ZB - 0.6, mix(P.gravel, P.earth, 0.3), { at: [0, 0, (ZF + ZB) / 2] });
    // a paved walk from the gate to the hall
    b.box(2.6, 0.06, 6.8, P.jinshanGranite, { at: [0, 0, 15.2] });

    // ---- the gallery round the court
    const GO = 3.2; // half the gate's width in the gallery
    gallery(b, -OX, ZF, -GO, ZF, [0, -1], plaster, true);
    gallery(b, GO, ZF, OX, ZF, [0, -1], plaster, true);
    gallery(b, -OX, ZB, OX, ZB, [0, 1], plaster);
    gallery(b, -OX, ZB + 0.15, -OX, ZF - 0.15, [1, 0], plaster);
    gallery(b, OX, ZB + 0.15, OX, ZF - 0.15, [-1, 0], plaster);

    // ---- the middle gate: three bays, the middle one a passage, a small hip-and-gable roof
    b.group({ at: [0, 0, ZF - GW / 2] }, () => {
      const xs = bays([2.0, 3.0, 2.0]);
      const zs = [-1.7, 1.7];
      b.terrace(8.4, 4.4, 0.3, P.jinshanGranite, { stairs: [{ side: '+z', w: 3 }, { side: '-z', w: 3 }] });
      b.pillars(xs, zs, 0.2, 3.6, RED, { at: [0, 0.3, 0] });
      b.box(7.4, 0.36, 0.3, RED, { at: [0, 3.6, 1.7] });
      b.box(7.4, 0.36, 0.3, RED, { at: [0, 3.6, -1.7] });
      b.sym((s) => b.box(2.0, 3.3, 0.3, plaster, { at: [s * 2.5, 0.3, 0] }));
      b.sym((s) => b.panel(1.4, 2.6, RED, { at: [s * 2.5, 0.5, 0.15], facing: '+z' }));
      const bracket = { size: 0.36, tiers: 1, xs, zs, perBay: 0 };
      b.bracketBand(7, 3.4, RED, { at: [0, 3.96, 0], ...bracket });
      b.curvedRoof(7, 3.4, 1.9, P.greyTile, { at: [0, roofSeat(3.96 + bracketBandHeight(bracket), 1.9, 0.15, 1.7, bracket), 0], form: 'xieshan', overhang: 1.3, ...curve, segs: 3, ridgeColor: ridge, ridgeEnds: 'owl', ridgeH: 0.3, wall: plaster });
    });
    b.collider(8.4, 4.4, { at: [0, 0, ZF - GW / 2] });

    // ---- the image hall: five bays by four, on a stone platform
    const HZ = 3;
    const xs = bays([3.0, 3.5, 3.8, 3.5, 3.0]);
    const zs = bays([2.9, 3.4, 3.4, 2.9]);
    const W = xs[5] - xs[0];
    const D = zs[4] - zs[0];
    const base = 1.0;
    b.collider(W + 2.4, D + 2.4, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(W + 2.4, D + 2.4, base, P.jinshanGranite, { stairs: [{ side: '+z', w: 3.2 }, { side: '-z', w: 2.4 }], top: tint(P.jinshanGranite, 0.05) });
      const bracket = { size: 0.42, tiers: 2, perBay: 0 };
      const roofY = hallFrame(b, { xs, zs, base, colH: 4.2, r: 0.24, timber: RED, plaster, doors: 'boards', windows: 'bars', doorBays: 3, bracket, openMiddle: true, backWindow: false, segs: 6 });
      b.curvedRoof(W, D, 3.6, P.greyTile, { at: [0, roofSeat(roofY, 3.6, 0.15, D / 2, bracket), 0], form: 'xieshan', overhang: 2.0, ...curve, ridgeColor: ridge, ridgeEnds: 'owl', ridgeH: 0.5, wall: plaster });
      buddha(b, [0, base, -1.2], 0.8);
    });
    censer(b, [0, 0, 12.5], 0.9);

    // ---- the lecture hall behind the gallery
    range(b, [0, 0, -20.5], 0, 22, 8.4, 3.8, 3.0, { wall: plaster, timber: RED, form: 'xieshan', ...curve, overhang: 1.4, ridgeEnds: 'owl', rooms: 5, base: 0.5, segs: 3 });
    camphor(b, [-15, 0, 28], 6);
    camphor(b, [16.5, 0, -15.5], 5, P.leaf);
  },
};
