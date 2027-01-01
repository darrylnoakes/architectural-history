import { P, car, pine, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, people, row, type Side } from './shared';

/*
 * The long block: x -27 to 27, 14.6 m deep with its balconies, on a terrace held up by a stone wall along
 * the sea side (+Z). Bays of 3.375 m: sixteen rooms to the sea, thirteen and a stair to the land.
 */
const X = 27, BAY = X / 8, Z = 6, BAL = 1.35, T0 = 1.7, L1 = 5.3, L2 = 8.2, TOP = 11.1;

export const xeniaHotel: BuildingDef = {
  id: 'xenia-hotel',
  name: 'Xenia hotel',
  style: 'Greek modern',
  date: '1961',
  summary:
    'In the 1950s the state built hotels where private money would not, often at a famous site, to designs by architects of the National Tourist Organisation. They were called Xenia, after the old duty to be kind to strangers. ' +
    'This one follows the hotel on the castle hill of Nafplio by Ioannis Triantafyllidis, designed in 1958 and opened in 1961: 58 rooms in two floors, lifted on columns, each with a balcony. ' +
    'The programme ended in 1983. The hotel at Nafplio was let to a company for 30 years in 2000, but the promised repairs were not made and it stands empty. By press reports of 2026 the council on modern monuments declined to list it.',
  materials: ['reinforced concrete, painted', 'pierced fired-clay screens', 'glass', 'local stone', 'timber panels'],
  modelledOn:
    'The Xenia of Nafplio on Akronafplia, from published photographs and plans. Number of rooms, storeys and the order of the fronts follow them. No measured drawing was available: the length of 54 m is estimated from the plan, the height of 14.5 m is an estimate too, and the terrace wall is lower here than on the real cliff. The service wing and the interior are simplified.',
  influences: ['bauhaus-concrete'],
  revisions: [
    { year: 2000, note: 'Closed by about this time; the exact year is not known to us. The ground floor is boarded up, the colours fade and weeds and pines take the terrace.' },
  ],
  lookFor: [
    { label: 'Open ground floor', note: 'The bedrooms stand on columns set back from the edge, so lounge and terrace run together below them.', at: [-6, 3.4, 5.6] },
    { label: 'A balcony for each room', note: 'Sixteen rooms on each floor face the sea. The view was the reason to build here.', at: [3.4, 6.3, Z + BAL] },
    { label: 'Pierced screens', note: 'Pierced panels, shown here in fired clay, part one balcony from the next: shade, air and privacy without a solid wall.', at: [-13.5, 9.5, Z + BAL + 0.1] },
    { label: 'Terrace on a stone wall', note: 'Local stone roots the white frame in the hill. Other architects of the programme used stone in the same way.', at: [10, 0.9, 12.1] },
    { label: 'Pergola', note: 'A concrete frame with slats that reaches out past the wall, for sitting above the water.', at: [-24.5, 4.8, 11] },
  ],
  build(b) {
    const cut = b.cutaway, shut = b.since(2000), B = new Bag(b);
    const white = shut ? P.concreteWhite : P.whiteRender, clay = shut ? 0xb08a72 : P.terracotta, brown = shut ? 0x8f5a44 : 0x7b5138, stone = P.fieldStone, room = P.plaster;
    const pane = shut ? 0x323b42 : P.windowDark; // no lamps behind the glass once it has closed
    // ---- terrace and its wall
    B.box(-29.5, 29.5, 0, T0, -9, 12, stone); B.box(-29.6, 29.6, T0, T0 + 0.12, -9.1, 12.1, tint(P.paving, 0.04), { under: true });
    for (let i = 0; i < 74; i++) { const x = -29.2 + ((i * 7.31) % 57), y = 0.12 + (i % 4) * 0.39; B.pane('+z', x + 0.6, 12.02, 0.75 + (i % 3) * 0.3, y, 0.33, tint(stone, ((i * 5) % 7) * 0.02 - 0.07)); }
    const y0 = T0 + 0.12;
    B.box(-29.5, 29.5, y0 + 0.9, y0 + 0.96, 11.85, 11.91, white, { under: true }); B.box(-29.5, 29.5, y0 + 0.45, y0 + 0.49, 11.86, 11.9, white, { under: true });
    for (const x of row(21, -29.4, 29.4)) B.box(x - 0.03, x + 0.03, y0, y0 + 0.9, 11.85, 11.91, white);
    // ---- open ground floor: columns, and glass walls set back
    for (const x of row(9, -X + 1.2, X - 1.2)) for (const z of [-4.9, 4.9]) B.box(x - 0.2, x + 0.2, y0, L1 - 0.3, z - 0.3, z + 0.3, white);
    const glass = (s: Side, d: number, a: number, e: number, boards: boolean) => {
      const n = Math.max(1, Math.round((e - a) / 2)), w = (e - a) / n;
      for (let i = 0; i < n; i++) {
        const p = a + (i + 0.5) * w, bd = boards && i % 4 !== 2;
        B.pane(s, p, d, w, y0, L1 - 0.3 - y0, bd ? tint(P.pine, ((i * 3) % 5) * 0.03 - 0.12) : pane);
        if (!bd) B.pane(s, p, d + 0.01, w, y0 + 2.3, 0.08, white);
        B.pane(s, p - w / 2, d + 0.02, 0.09, y0, L1 - 0.3 - y0, white);
      }
    };
    glass('+z', 3.6, -21, cut ? 2 : 22, shut); glass('-z', 3.6, -21, 22, shut); glass('-x', 21, -3.6, 3.6, shut); if (!cut) glass('+x', 22, -3.6, 3.6, shut);
    B.floor(-21, 22, -3.6, 3.6, y0 + 0.04, P.terrazzo);
    B.box(-3, -2.7, y0, L1 - 0.3, -3.5, 2.2, white); // the wall between lounge and dining room
    if (cut) {
      B.loose(() => {
        if (!shut) for (const x of [4, 7.5, 11, 14.5, 18]) for (const z of [-1.6, 1.7]) { // tables laid
          B.box(x - 0.5, x + 0.5, y0 + 0.66, y0 + 0.74, z - 0.5, z + 0.5, P.white, { under: true }); B.box(x - 0.06, x + 0.06, y0, y0 + 0.66, z - 0.06, z + 0.06, P.castIron);
          for (const [q, r] of [[-0.8, 0], [0.8, 0]]) { B.box(x + q - 0.2, x + q + 0.2, y0 + 0.4, y0 + 0.46, z + r - 0.2, z + r + 0.2, P.oak, { under: true }); B.box(x + q * 1.22 - 0.03, x + q * 1.22 + 0.03, y0, y0 + 0.85, z - 0.2, z + 0.2, P.oak); }
        }
      });
    }
    // chairs and low tables of the terrace, folded away after it shut
    B.loose(() => { b.loose(() => {
      if (!shut) for (const x of [-15, -10, -5, 1, 7, 13, 19]) {
        b.cyl(0.42, 0.05, P.white, { at: [x, y0 + 0.5, 8.7], segs: 9, ...Q }).cyl(0.04, 0.5, P.castIron, { at: [x, y0, 8.7], segs: 4, ...Q });
        for (const k of [-0.95, 0.95]) { B.box(x + k - 0.28, x + k + 0.28, y0 + 0.34, y0 + 0.4, 8.4, 9, clay, { under: true }); B.box(x + k * 1.32 - 0.03, x + k * 1.32 + 0.03, y0 + 0.1, y0 + 0.85, 8.4, 9, clay); }
      }
    }); });
    // ---- the two bedroom floors
    const D = Z + BAL;
    B.box(-X, X, L1 - 0.3, L1, -D, D, white, { under: true });
    B.box(-X, X, L2 - 0.28, L2, -D, D, white, { under: true });
    const open = 6 * BAY - X + 4 * BAY; // the opened view loses its roof beyond this x
    for (const [f, y, h] of [[0, L1, L2 - 0.28 - L1], [1, L2, TOP - L2]] as const) {
      const bare = cut && f === 1, lowW = 1.15, hi = (x: number) => (bare && x > open + 0.01 ? lowW : h);
      for (const s of ['+z', '-z'] as Side[]) {
        const sg = s === '+z' ? 1 : -1;
        for (let i = 0; i < 16; i++) {
          const x = -X + (i + 0.5) * BAY, H = hi(x), blank = s === '-z' && i > 5 && i < 9;
          if (blank) { // stair and service bays: plain panel with a high strip of glass
            B.box(x - BAY / 2, x + BAY / 2, y, y + H, -Z - 0.6, -Z, brown); if (H === h) B.pane('-z', x, Z + 0.62, BAY - 0.6, y + h - 0.75, 0.5, pane); continue;
          }
          // the wall of the room: a pier, and a glass door with its curtain
          if (H === h) { B.pane(s, x, Z, BAY, y, h, room); B.pane(s, x + sg * 0.3, Z + 0.02, BAY - 1.05, y + 0.05, h - 0.35, pane); B.pane(s, x + sg * 0.3, Z + 0.035, 0.07, y + 0.05, h - 0.35, white); if (!shut && (i * 5 + f) % 3 === 0) B.loose(() => { B.pane(s, x + sg * 0.95, Z + 0.03, 0.8, y + 0.05, h - 0.35, P.linenSail); }); }
          else B.box(x - BAY / 2, x + BAY / 2, y, y + H, sg > 0 ? Z - 0.12 : -Z, sg > 0 ? Z : -Z + 0.12, room);
          if (shut && (i * 7 + f * 3 + sg) % 5 === 0 && H === h) B.pane(s, x + sg * 0.3, Z + 0.05, BAY - 1.05, y + 0.05, h - 0.35, tint(clay, 0.1)); // blinds left down
          // rail: a thin line, with a solid panel in the middle of every bay
          B.rod([x - BAY / 2, y + 0.98, sg * (D - 0.05)], [x + BAY / 2, y + 0.98, sg * (D - 0.05)], 0.06, white);
          B.rod([x - BAY / 2, y + 0.55, sg * (D - 0.05)], [x + BAY / 2, y + 0.55, sg * (D - 0.05)], 0.035, white);
          B.box(x - 0.62, x + 0.62, y + 0.12, y + 0.92, sg * (D - 0.05) - 0.025, sg * (D - 0.05) + 0.025, white, { under: true });
        }
        for (let i = 0; i <= 16; i++) {
          const x = Math.max(-X + 0.05, Math.min(X - 0.05, -X + i * BAY)), H = bare && x > open + 0.1 ? lowW : h;
          if (s === '-z' && i > 5 && i < 10 && i !== 6 && i !== 9) continue;
          B.box(x - 0.05, x + 0.05, y, y + H, sg > 0 ? Z : -D + 0.12, sg > 0 ? D - 0.12 : -Z, clay);
          const rowsN = H === h ? 4 : 2;
          for (const t of ['+x', '-x'] as Side[]) for (let k = 0; k < rowsN; k++) for (let j = 0; j < 2; j++) B.pane(t, sg * (Z + 0.38 + j * 0.5), t === '+x' ? x + 0.055 : -x + 0.055, 0.3, y + 0.24 + k * 0.62, 0.4, tint(clay, -0.2));
        }
      }
      // the narrow ends: timber panel with a pierced strip
      for (const s of ['-x', '+x'] as Side[]) {
        const sg = s === '+x' ? 1 : -1, H = sg > 0 ? hi(X) : h;
        B.box(sg > 0 ? X - 0.2 : -X, sg > 0 ? X : -X + 0.2, y, y + H, -Z, Z, brown);
        if (H === h) { B.pane(s, 0, X + 0.01, 1.7, y, h, clay); for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) B.pane(s, -0.6 + j * 0.4, X + 0.02, 0.22, y + 0.2 + k * 0.52, 0.3, tint(clay, -0.22)); }
      }
      if (bare) { // the bedrooms: corridor between two rows, beds, a washroom by each door
        B.box(-X + 0.2, open, y, TOP, 0.9, 1.0, room); B.box(open - 0.1, open, y, TOP, -Z, Z, room);
        const doors = (sg: 1 | -1) => row(6, open + BAY / 2, X - BAY / 2).map((x) => [x - sg * 1.1, 0.85, 0, 9] as [number, number, number, number]);
        B.wall(open, X - 0.2, 0.85, 0.97, y, y + 1.5, room, doors(1)); B.wall(open, X - 0.2, -0.97, -0.85, y, y + 1.5, room, doors(-1));
        B.floor(open, X - 0.2, -0.85, 0.85, y + 0.04, clay);
        row(6, open + BAY / 2, X - BAY / 2).forEach((x, i) => {
          for (const sg of [1, -1] as const) {
            if (i < 5) B.box(x + BAY / 2 - 0.05, x + BAY / 2 + 0.05, y, y + 1.35, sg > 0 ? 0.97 : -Z + 0.1, sg > 0 ? Z - 0.1 : -0.97, room);
            B.box(x + sg * 0.05 - 0.05, x + sg * 0.05 + 0.05, y, y + 1.35, sg > 0 ? 0.97 : -2.6, sg > 0 ? 2.6 : -0.97, room); // washroom
            B.box(Math.min(x + sg * 0.05, x + sg * 1.6), Math.max(x + sg * 0.05, x + sg * 1.6), y, y + 1.35, sg > 0 ? 2.5 : -2.6, sg > 0 ? 2.6 : -2.5, room);
            B.box(x + sg * 1.2 - 0.22, x + sg * 1.2 + 0.22, y, y + 0.75, sg * 1.7 - 0.25, sg * 1.7 + 0.25, P.white);
            if (!shut || i % 2) for (const q of [0.35, 1.0]) B.bed(x + sg * 0.55, y, sg * (3.05 + q * 1.35), sg > 0 ? Math.PI : 0, P.oak, shut ? P.linenSail : (i + sg) % 2 ? P.shutterBlueLevant : P.frescoOchre, 0.9, 1.95, 0.32);
          }
        });
      }
    }
    // ---- roof
    if (cut) B.box(-X - 0.1, open, TOP, TOP + 0.32, -D - 0.1, D + 0.1, white, { under: true });
    else B.box(-X - 0.1, X + 0.1, TOP, TOP + 0.32, -D - 0.1, D + 0.1, white, { under: true });
    B.box(-8, -2.5, TOP + 0.32, TOP + 2.3, -5.6, -1.6, white); B.box(-6.8, -3.7, TOP + 2.3, TOP + 3.4, -3.9, -3.6, brown); // stair head and the blank name board
    // ---- pergola over the terrace wall
    for (const x of [-28.6, -20.4]) { for (const z of [8.2, 11.4]) B.box(x - 0.14, x + 0.14, y0, 4.75, z - 0.14, z + 0.14, white); B.box(x - 0.14, x + 0.14, 4.75, 5.05, 7.9, 13.6, white, { under: true }); }
    for (const z of row(shut ? 9 : 12, 8, 13.5)) B.box(-29.1, -19.9, 5.05, 5.17, z - 0.06, z + 0.06, white, { under: true });
    // ---- service wing on the land side, with pierced brick
    B.box(-26, -9, 0, 4.3, -13.6, -9, stone); B.box(-26.2, -8.8, 4.3, 4.55, -13.8, -7.4, white, { under: true });
    for (const x of row(9, -24.6, -10.4)) { B.pane('-z', x, 13.62, 1.3, 2.4, 1.3, clay); for (let k = 0; k < 6; k++) B.pane('-z', x - 0.42 + (k % 3) * 0.42, 13.63, 0.26, 2.55 + Math.floor(k / 3) * 0.55, 0.4, tint(clay, -0.25)); }
    B.pane('+x', -11.4, -8.98, 1.6, 0, 2.3, P.oakDark);
    // steps up from the drive to the entrance, and the entrance canopy
    for (let k = 0; k < 6; k++) B.box(3, 11, 0, T0 + 0.12 - k * 0.3, -9.1 - (k + 1) * 0.42, -9.1 - k * 0.42, P.paving);
    B.box(3.4, 10.6, 4.4, 4.62, -11.4, -7.3, white, { under: true }); for (const x of [4, 10]) B.box(x - 0.1, x + 0.1, 0, 4.4, -11, -10.8, white);
    // rounded garden wall at the entrance end
    b.cyl(3.4, 1.0, stone, { at: [23.5, 0, -10.4], segs: 14, ...Q });
    b.lasting(() => { b.cyl(3.1, 0.06, shut ? P.bathaScrub : P.leaf, { at: [23.5, 1.0, -10.4], segs: 14, ...Q }); });
    B.flush();
    // ---- planting, people; then what twenty years did to them
    b.lasting(() => { pine(b, shut ? 9 : 5, [23.5, 1.0, -10.4], { seed: 3 }); pine(b, shut ? 7.5 : 4, [28.6, 0, -11.6], { seed: 5 }); });
    if (!shut) {
      car(b, 'sixties', P.shutterBlueLevant, [14.5, 0, -11.9], Math.PI / 2);
      people(b, [[-9, y0, 9.8, P.white], [4.4, y0, 10.2, P.frescoRed], [6, L1, Z + 0.7, P.frescoOchre], [7, 0.3, -11, P.shutterBlueLevant]]);
    } else {
      const W = new Bag(b);
      for (let i = 0; i < 46; i++) { const x = -28.5 + ((i * 11.7) % 57), z = 7.8 + ((i * 3.1) % 3.7), h = 0.35 + (i % 4) * 0.16; for (const r of [0.3, 1.8]) { const c = Math.cos(r + i) * 0.35, s = Math.sin(r + i) * 0.35; W.quad([x - c, y0, z - s], [x + c, y0, z + s], [x + c * 0.6, y0 + h, z + s * 0.6], [x - c * 0.6, y0 + h, z - s * 0.6], i % 3 ? P.bathaScrub : P.leaf); W.quad([x + c, y0, z + s], [x - c, y0, z - s], [x - c * 0.6, y0 + h, z - s * 0.6], [x + c * 0.6, y0 + h, z + s * 0.6], i % 3 ? P.bathaScrub : P.leaf); } }
      b.lasting(() => { W.flush(); });
      for (const [x, z, h] of [[-12, 10.6, 1.4], [16, 10.8, 1.8], [27.6, 9.4, 2.2]]) b.tree(h, { at: [x, y0, z], kind: 'bush', color: P.leafDark, ...Q });
      // a fence across the entrance
      for (const x of row(8, 1.5, 12.5)) b.box(0.06, 1.9, 0.06, P.steel, { at: [x, 0, -12.4], ...Q });
      b.box(11, 1.7, 0.03, tint(P.steel, 0.1), { at: [7, 0.1, -12.4], ...Q });
    }
    b.collider(59, 21, { at: [0, 0, 1.5] }); b.collider(17, 4.6, { at: [-17.5, 0, -11.3] });
  },
};
