import { P, bays, bracketBandHeight, mix, type BuildingDef } from '@ah/kit';
import { Tri, block, face, polyPrism, polyRailing, rectFlat } from './shared';

const PLAT = 1.2;
const W = [8.4, 7.4, 6.5, 5.7, 4.9];
const H = [4.0, 3.0, 2.8, 2.6, 2.4];
const BR = { tiers: 2, size: 0.42 };
const BH = bracketBandHeight(BR);

const LEVELS = (() => {
  const out: { y0: number; yW: number; yR: number }[] = [];
  let y0 = PLAT;
  for (let i = 0; i < W.length; i++) {
    const yW = y0 + H[i];
    const yR = yW + BH + 0.45;
    out.push({ y0, yW, yR });
    y0 = yR;
  }
  return out;
})();
const TOP = LEVELS[W.length - 1].yW + BH;

export const timberPagoda: BuildingDef = {
  id: 'timber-pagoda',
  name: 'Five-storey timber pagoda',
  style: 'Southern Dynasties (Liang)',
  date: 'c. 520',
  summary:
    'Under the Liang emperors, Buddhism\'s great patrons in the south, the pagoda becomes a tall tower of timber: five square storeys, each a little smaller than the one below, about 35 m to the tip. ' +
    'Each storey has its own deep tiled eave carried out on bracket sets, the eaves just beginning to curve up at the corners, and a great central mast runs up through the whole frame to carry the spire of discs. ' +
    'Timber pagodas burnt easily, struck by lightning or set alight in war: the nine-storey pagoda of Yongning Temple at Luoyang, built in 516 and the tallest of its age, burnt in 534. None of the period survives in China.',
  materials: ['timber frame, painted red ochre', 'plastered walls', 'grey clay tiles', 'stone platform', 'bronze spire'],
  modelledOn:
    'No Chinese example survives. The five-storey pagoda of Hōryū-ji, Japan (about 700, about 32 m with its spire), built in a Chinese manner of the sixth and seventh centuries that reached Japan by way of Korea, shows the type; written accounts describe the pagodas of the Liang capital at Jiankang (Nanjing).',
  lookFor: [
    { label: 'Central mast', note: 'A single great post runs up the middle of the tower and out through the roof to carry the spire, with its nine rings, a flame and a jewel.', at: [0.6, TOP + 3.4 + 3.5, 0] },
    { label: 'Deep eaves on brackets', note: 'Each storey\'s eave reaches far out on bracket sets, sheltering the timber walls from the rain.', at: [0, LEVELS[1].yR - 1.1, W[1] / 2 + 2.3] },
    { label: 'Storeys stepping in', note: 'Each storey is narrower than the one below, so the tower tapers like a tree.', at: face(4, W[3], 1)(0, LEVELS[3].y0 + 1.5, 0.1) },
    { label: 'Corners beginning to lift', note: 'The eaves curve up gently towards the corners: the first sign of the curved Chinese roof.', at: [W[0] / 2 + 2.7, LEVELS[0].yR - 0.9, W[0] / 2 + 2.7] },
  ],
  influences: ['stupa', 'timber-to-japan'],
  build(b) {
    const red = b.pick([mix(P.templeRed, P.rammedEarth, 0.25), mix(P.lacquerRed, P.rammedEarth, 0.2)]);
    const plaster = b.pick([P.whitewash, mix(P.whitewash, P.whitewashAged, 0.5)]);
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const stone = P.jinshanGranite;

    // ---- a stone platform with steps on all four sides
    b.terrace(14, 14, PLAT, stone, { stairs: ['+z', '-z', '+x', '-x'], stairW: 3 });

    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      const { y0, yW, yR } = LEVELS[i];
      const xs = bays([w / 3, w / 3, w / 3]);
      polyPrism(b, 4, w, y0, yW - y0, plaster);
      if (i > 0) {
        polyPrism(b, 4, W[i - 1] + 0.3, y0 - 0.12, 0.12, P.tungOilWood);
        polyRailing(b, 4, w + 1.0, y0, 0.75, red, 1);
      }
      // columns, a door in the middle bay of each face, barred windows in the side bays
      const cols = new Tri();
      const doors = new Tri();
      for (let k = 0; k < 4; k++) {
        const f = face(4, w, k);
        for (const x of xs) block(cols, f, x - 0.16, x + 0.16, y0, yW, 0, 0.08, false);
        const dh = Math.min(2.4, (yW - y0) * 0.8);
        rectFlat(doors, f, -w / 6 + 0.3, w / 6 - 0.3, y0, y0 + dh, 0.03);
        for (const x of [xs[0] + w / 6, xs[3] - w / 6]) {
          for (const bx of [-0.3, -0.1, 0.1, 0.3]) block(cols, f, x + bx - 0.04, x + bx + 0.04, y0 + dh * 0.4, y0 + dh, 0, 0.06, false);
        }
      }
      cols.put(b, red);
      doors.put(b, red);
      b.box(w + 0.24, 0.32, w + 0.24, red, { at: [0, yW - 0.32, 0] });
      b.bracketBand(w, w, red, { at: [0, yW, 0], ...BR, spacing: i === 0 ? w / 2 : w });
      if (i < W.length - 1) {
        b.eaveSkirt(w, w, 2.6 - 0.12 * i, 1.3, tile, { at: [0, yR - 1.3, 0], sag: 0.18, upturn: 0.4, sweep: 1, reach: 0.4, segs: 3, ridgeColor: ridge });
      }
    }

    // ---- the top roof, and the spire on the central mast
    const w4 = W[W.length - 1];
    b.curvedRoof(w4, w4, 3.2, tile, { at: [0, TOP + 0.6, 0], form: 'pyramid', overhang: 2.2, sag: 0.2, upturn: 0.45, sweep: 1, reach: 0.4, finial: 0, ridgeColor: ridge });
    const y = TOP + 3.9;
    const bronze = P.bronze;
    b.box(1.3, 0.7, 1.3, bronze, { at: [0, y - 0.15, 0] });
    b.dome(0.75, bronze, { at: [0, y + 0.55, 0], squash: 0.6, segs: 8 });
    b.cyl(0.13, 9.2, bronze, { at: [0, y + 0.5, 0], segs: 6 });
    for (let k = 0; k < 9; k++) b.cyl(0.62, 0.08, bronze, { at: [0, y + 1.4 + k * 0.48, 0], segs: 8 });
    // the water flame: four thin blades round the mast
    for (const a of [0, Math.PI / 2]) b.extrude([[-0.5, 0], [0.5, 0], [0.35, 1.0], [0, 1.5], [-0.35, 1.0]], 0.05, bronze, { at: [0, y + 6.0, 0], rotY: a });
    b.sphere(0.24, P.gold, { at: [0, y + 8.6, 0], segs: 6 });
    b.collider(14, 14);
  },
};
