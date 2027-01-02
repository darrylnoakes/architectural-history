import { P, bays, bracketBandHeight, mix, tint, type BuildingDef, type Builder, type CurvedRoofOpts } from '@ah/kit';
import { Soup, type V3 } from './shared';

/*
 * The hero plot (40 x 44) at the old crossing: gate at +Z on the state road, everything on one axis,
 * the tax storehouses at the back.
 */

const WX = 19; // the earth wall, half its width
const WZ1 = 19.6;
const WZ0 = -21;
const HALL_Z = -4.6;

/** One of the two long side halls: eight posts long, open to the court along its inner side. */
function sideHall(b: Builder, side: 1 | -1): void {
  const D = 15.6, W = 4.4, h = 2.9;
  const timber = P.hinokiAged;
  b.group({ at: [side * 14.2, 0, 8.0] }, () => {
    const s = new Soup(b);
    const zs = Array.from({ length: 8 }, (_, i) => -D / 2 + (D * i) / 7);
    for (const z of zs) for (const x of [-W / 2, W / 2]) s.block(timber, 0.24, h, 0.24, [x, 0, z]);
    for (const x of [-W / 2, W / 2]) s.block(timber, 0.18, 0.22, D + 0.4, [x, h - 0.22, 0]);
    // outer side and ends closed with upright boards; the court side open, with a low rail between the posts
    s.block(P.sugiBoard, 0.1, h - 0.25, D, [(side * W) / 2, 0.05, 0]);
    for (const e of [1, -1]) s.block(P.sugiBoard, W, h + 0.25, 0.1, [0, 0.05, (e * D) / 2]);
    for (let i = 0; i < 7; i++) {
      const z = (zs[i] + zs[i + 1]) / 2;
      if (i === 1 || i === 5) continue;
      s.block(P.sugiBoard, 0.08, 0.85, D / 7 - 0.3, [(-side * W) / 2, 0.05, z]);
    }
    // a dark back wall seen through the open front, writing tables in front of it
    s.block(tint(P.sugiBoard, -0.25), 0.06, h - 0.3, D - 0.3, [side * (W / 2 - 0.12), 0.05, 0]);
    s.flush();
    for (const z of [-5.4, -3.2, 3.4, 5.6]) s.block(P.keyaki, 0.6, 0.35, 1.4, [side * 0.5, 0.05, z]);
    b.loose(() => s.flush()); // the writing tables
    s.block(P.earth, W + 0.6, 0.06, D + 0.6, [0, 0, 0]);
    s.flush();
    b.curvedRoof(W, D, 1.75, P.hiwada, {
      at: [0, h, 0], form: 'xuanshan', ridge: 'z', edge: 0.18, overhang: 0.95, verge: 0.7, sag: 0.12, segs: 2, ridgeEnds: 'none',
      ridgeH: 0.2, ridgeW: 0.5, ridgeColor: P.sugiBoard, wall: P.sugiBoard, soffit: timber,
    });
  });
}

/** A raised storehouse for tax rice: a board box on a grid of posts, under thatch. */
function granary(b: Builder, x: number): void {
  const W = 5.4, D = 4.2, f = 1.35, h = 2.1;
  b.group({ at: [x, 0, -16.6] }, () => {
    const s = new Soup(b);
    for (const px of [-W / 2 + 0.2, 0, W / 2 - 0.2]) for (const pz of [-D / 2 + 0.2, 0, D / 2 - 0.2]) s.block(P.hinokiAged, 0.3, f, 0.3, [px, 0, pz]);
    s.block(P.hinokiAged, W + 0.5, 0.2, D + 0.5, [0, f, 0], true);
    // stacked logs: courses that cross and stick out at the corners
    const n = 6, c = h / n;
    for (let i = 0; i < n; i++) {
      const col = tint(P.hinokiAged, i % 2 ? -0.05 : 0.01);
      const out = i % 2 ? 0.28 : 0.0;
      s.box(col, -W / 2 - out, W / 2 + out, f + 0.2 + i * c, f + 0.2 + (i + 1) * c, -D / 2 - 0.02 * (i % 2), D / 2 + 0.02 * (i % 2));
      if (!(i % 2)) s.box(col, -W / 2 + 0.02, W / 2 - 0.02, f + 0.2 + i * c, f + 0.2 + (i + 1) * c, -D / 2 - 0.28, D / 2 + 0.28);
    }
    s.rect(P.sugiBoard, [0, f + 0.2, D / 2 + 0.05], '+z', 0, 0.1, 1.0, 1.5, 0.05, true);
    s.rect(tint(P.sugiBoard, -0.18), [0, f + 0.2, D / 2 + 0.05], '+z', 0, 0.75, 1.0, 0.12, 0.09, true);
    s.flush();
    b.beam([0, 0, D / 2 + 1.5], [0, f + 0.2, D / 2 + 0.3], 0.55, 0.1, P.hinokiAged, { jitter: false });
    b.thatchRoof(W, D, 2.3, P.kayaThatch, { at: [0, f + 0.2 + h, 0], form: 'kirizuma', overhang: 0.7, verge: 0.6, thick: 0.38, sag: 0, ridge: 'boards', ridgeColor: P.sugiBoard, wall: P.sugiBoard });
  });
}

export const districtOffice: BuildingDef = {
  id: 'district-office',
  name: 'District office (gunga)',
  style: 'Nara, on the Tang model',
  date: 'c. 710',
  summary:
    'Under the law codes of 701, copied in outline from Tang China, the country was divided into provinces and districts, and each district had an office (gunga) run by men of the old chiefly families: here the tax was brought in, written down and stored. ' +
    'It is laid out as Chinese government was, on an axis: a gate, a gravel court between two long halls, and the main hall at the head of it. ' +
    'Vermilion posts, white plaster and roof tiles mark out the main hall alone; the rest is bare timber under bark and thatch, on posts set in the ground, and had to be renewed every generation. In the tenth century provincial governors took over the work and district offices were given up.',
  materials: ['timber posts, some painted vermilion', 'white plaster', 'grey clay tiles on the main hall', 'cypress bark and thatch', 'rammed earth', 'river gravel'],
  lookFor: [
    { label: 'One axis', note: 'Gate, court and main hall stand in line and everything either side is paired. Buildings at the crossing had never been set out like this before.', at: [0, 3.9, 20.8] },
    { label: 'Main hall (seiden)', note: 'The only tiled and painted building of the office, raised on a low platform at the head of the court; the officials sat inside facing south.', at: [0, 3.3, -0.6] },
    { label: 'Window bars', note: 'Upright green bars in a red frame, a Tang habit used on temples and offices alike.', at: [4.75, 2.1, -1.4] },
    { label: 'Long side halls (wakiden)', note: 'Clerks worked here at low tables, open to the court, writing on slips of wood (mokkan) that archaeologists still dig up.', at: [11.6, 2.2, 8] },
    { label: 'Storehouses for tax rice (shoso)', note: 'Raised on posts against damp and rats. Their contents were the district’s wealth, and burning them was a crime the state wrote laws about.', at: [12.4, 3.0, -14.2] },
  ],
  modelledOn:
    'No building of a district office stands anywhere. The type is known from excavated post holes, in Omi at the Oka site in Ritto, thought to be the office of Kurita district. The layout here follows the excavated provincial office of Omi at Seta, Otsu (eighth to tenth century), which was much grander, with tiled halls on tile-faced platforms. Heights, roofs and paint are inferred, partly from temples of the time',
  influences: ['grid-capital'],
  build(b) {
    const red = P.shuNuri;
    // ------------------------------------------------ the ground: a gravel court on the axis
    b.box(23.4, 0.05, 21.0, P.rakedGravel, { at: [0, 0, 9.4], jitter: false });
    b.box(3.0, 0.09, 20.0, tint(P.gravel, -0.02), { at: [0, 0, 9.4], jitter: false });

    // ------------------------------------------------ the main hall: seven by three bays, on a low platform of earth faced with boards
    const W = 15.4, D = 6.6, base = 0.7, colH = 3.1;
    const xs = bays([2.2, 2.2, 2.2, 2.2, 2.2, 2.2, 2.2]);
    const zs = bays([2.2, 2.2, 2.2]);
    b.group({ at: [0, 0, HALL_Z] }, () => {
      b.terrace(W + 2.6, D + 2.6, base, P.hinokiAged, { top: P.earth, stairs: [{ side: '+z', w: 3.2 }, { side: '-z', w: 2 }], stairColor: P.ishigaki });
      for (const x of xs) for (const z of [zs[0], zs[3]]) b.cyl(0.21, colH, red, { at: [x, base, z], segs: 6, jitter: false });
      for (const x of [xs[0], xs[7]]) for (const z of [zs[1], zs[2]]) b.cyl(0.21, colH, red, { at: [x, base, z], segs: 6, jitter: false });
      const s = new Soup(b);
      const y = base;
      // tie beams, plates and white walls between the posts
      for (const e of [1, -1]) {
        s.block(red, W + 0.5, 0.28, 0.24, [0, y + colH - 0.28, (e * D) / 2], true);
        s.block(red, 0.24, 0.28, D + 0.5, [(e * W) / 2, y + colH - 0.28, 0], true);
        s.block(red, W, 0.16, 0.3, [0, y, (e * D) / 2]);
        s.block(red, 0.3, 0.16, D, [(e * W) / 2, y, 0]);
        s.block(P.shikkui, 0.1, colH, D, [(e * W) / 2, y, 0]);
        s.block(red, 0.26, 0.14, D, [(e * W) / 2, y + 1.55, 0], true);
      }
      s.block(P.shikkui, W, colH, 0.1, [0, y, -D / 2]);
      s.block(red, W, 0.14, 0.26, [0, y + 1.55, -D / 2], true);
      // front: doors in the middle three bays, barred windows in the next two, plaster at the ends
      const f: V3 = [0, 0, D / 2];
      s.block(P.shikkui, W, colH, 0.1, [0, y, D / 2 - 0.06]);
      const green = mix(P.glazeGreen, P.shikkui, 0.12);
      const bay = (u: number, face: '+z' | '-z', kind: 'door' | 'bars') => {
        const at: V3 = face === '+z' ? f : [0, 0, -D / 2];
        const v = kind === 'door' ? y + 0.16 : y + 1.0;
        const h = kind === 'door' ? 2.45 : 1.3;
        s.rect(red, at, face, u, v, 1.8, h, 0.07, true);
        if (kind === 'door') {
          for (const q of [-0.4, 0.4]) s.rect(tint(red, -0.08), at, face, u + q, v + 0.05, 0.74, h - 0.18, 0.1);
          s.rect(P.black, at, face, u, v, 0.05, h - 0.12, 0.11);
          for (const q of [-0.16, 0.16]) for (const yy of [0.6, 1.2, 1.8]) s.rect(P.gold, at, face, u + q, v + yy, 0.08, 0.08, 0.12);
        } else {
          s.rect(P.black, at, face, u, v + 0.12, 1.55, h - 0.24, 0.08);
          for (let i = 0; i < 9; i++) s.rect(green, at, face, u - 0.68 + i * 0.17, v + 0.12, 0.09, h - 0.24, 0.12);
        }
      };
      for (const u of [-2.2, 0, 2.2]) bay(u, '+z', 'door');
      for (const u of [-4.4, 4.4]) bay(u, '+z', 'bars');
      bay(0, '-z', 'door');
      for (const u of [-4.4, 4.4]) bay(u, '-z', 'bars');
      s.flush();
      // one arm on each post and a strut between: the plain brackets an office could carry
      const br = { size: 0.42, tiers: 1, xs, zs, perBay: 0 } as const;
      b.bracketBand(W, D, red, { at: [0, y + colH, 0], ...br, corners: true });
      const ry = y + colH + bracketBandHeight(br);
      const roof: CurvedRoofOpts = { form: 'xieshan', overhang: 1.7, drop: 0.55, sag: 0.16, upturn: 0.2, sweep: 1, gableAt: 0.36, verge: 0.7 };
      b.curvedRoof(W, D, 2.5, P.ibushiTileOld, {
        at: [0, ry, 0], ...roof, ribs: 0.75, ribColor: P.ibushiTile, ridgeEnds: 'owl', ridgeH: 0.38, ridgeW: 0.34, ridgeColor: tint(P.ibushiTileOld, -0.05),
        soffit: tint(red, -0.02), barge: red, wall: P.shikkui,
      });
      b.collider(W + 2.6, D + 2.6, { at: [0, 0, HALL_Z] });
    });

    // ------------------------------------------------ the side halls
    for (const e of [1, -1] as const) {
      sideHall(b, e);
      b.collider(4.6, 15.8, { at: [e * 14.2, 0, 8.0] });
    }

    // ------------------------------------------------ the earth wall and the south gate
    const wallC = P.tsuchikabe;
    const gateW = 6.4;
    const run = WX - gateW / 2 + 0.1;
    for (const e of [1, -1] as const) {
      b.plasterWall(run, 1.9, { at: [e * (gateW / 2 + run / 2 - 0.1), 0, WZ1], color: wallC, t: 0.8, cap: 'board', footing: 0 });
      b.plasterWall(WZ1 - WZ0, 1.9, { at: [e * WX, 0, (WZ1 + WZ0) / 2], facing: '+x', color: wallC, t: 0.8, cap: 'board', footing: 0 });
      b.collider(run, 0.9, { at: [e * (gateW / 2 + run / 2), 0, WZ1] });
      b.collider(0.9, WZ1 - WZ0, { at: [e * WX, 0, (WZ1 + WZ0) / 2] });
    }
    b.plasterWall(WX * 2, 1.9, { at: [0, 0, WZ0], color: wallC, t: 0.8, cap: 'board', footing: 0 });
    b.collider(WX * 2, 0.9, { at: [0, 0, WZ0] });
    b.group({ at: [0, 0, WZ1] }, () => {
      const h = 3.3, gd = 3.0;
      for (const x of [-3.0, -1.55, 1.55, 3.0]) for (const z of x === -3 || x === 3 ? [-gd / 2, 0, gd / 2] : [-gd / 2, 0, gd / 2]) b.cyl(0.17, h, P.hinokiAged, { at: [x, 0, z], segs: 6, jitter: false });
      const s = new Soup(b);
      for (const z of [-gd / 2, 0, gd / 2]) s.block(P.hinokiAged, 6.5, 0.26, 0.24, [0, h - 0.26, z], true);
      for (const x of [-3, -1.55, 1.55, 3]) s.block(P.hinokiAged, 0.22, 0.24, gd + 0.5, [x, h - 0.02, 0], true);
      for (const e of [1, -1]) s.block(P.shikkui, 1.3, h - 0.3, 0.12, [e * 2.28, 0, 0]);
      // the two leaves stand open inside the passage
      for (const e of [1, -1]) s.block(P.sugiBoard, 0.1, 2.5, 1.35, [e * 1.3, 0.1, -0.75], true);
      s.block(P.hinokiAged, 3.1, 0.22, 0.26, [0, 2.65, 0], true);
      s.flush();
      b.curvedRoof(6.2, gd, 1.5, P.hiwada, { at: [0, h + 0.2, 0], form: 'xuanshan', edge: 0.2, overhang: 0.9, verge: 0.7, sag: 0.15, segs: 3, ridgeEnds: 'none', ridgeH: 0.2, ridgeW: 0.5, ridgeColor: P.sugiBoard, soffit: P.hinokiAged, wall: P.shikkui, barge: P.hinokiAged });
    });

    // ------------------------------------------------ behind the hall: a board fence, and the row of storehouses
    const s = new Soup(b);
    for (const e of [1, -1]) {
      s.block(P.sugiBoard, 13, 1.5, 0.08, [e * 11.8, 0, -11.6]);
      for (let i = 0; i < 6; i++) s.block(P.hinokiAged, 0.16, 1.7, 0.16, [e * (5.4 + i * 2.6), 0, -11.6]);
    }
    // sacks of rice waiting under the eaves, a jar and a rack of tallies
    s.flush();
    for (let i = 0; i < 5; i++) s.block(P.thatch, 0.8, 0.42, 0.45, [-10.4 + (i % 3) * 0.86, i < 3 ? 0 : 0.42, -13.1]);
    b.loose(() => s.flush());
    for (const x of [-12.4, 0, 12.4]) {
      granary(b, x);
      b.collider(5.8, 4.8, { at: [x, 0, -16.6] });
    }
  },
};
