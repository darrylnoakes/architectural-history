import { P, kafeneioSet, lamp, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, blocks, people, row, type Gap, type Side } from './shared';

/* 16 x 13 m, x -8 to 8, z -8.5 to 4.5, with its pavement in front to z 11. Floors at 0.3, 4.7 and 8.4. */
const X = 8, Z0 = -8.5, Z1 = 4.5, F1 = 4.7, F2 = 8.4, TOP = 11.8, T = 0.45, CX = 2.9;

export const kafeneioHotel: BuildingDef = {
  id: 'kafeneio-hotel',
  name: 'Hotel over a coffee house',
  style: 'Greek neoclassical',
  date: 'about 1887',
  summary:
    'The railway from Athens reached Corinth in 1885, and hotels in the European sense followed it. Baedeker’s guide of 1889 lists a lodging house of four rooms by the station and two small hotels in the town, with four rooms and eight. In the edition of 1894 a bed in the town cost two or three drachmas. ' +
    'That edition warns that landlords try to charge for every bed in a room, and that inns away from the main towns were mostly poor khans. ' +
    'Below the rooms was often a coffee house, the kafeneio, which was a men’s place until late in the twentieth century. This is a type, not a portrait of one hotel.',
  materials: ['rubble stone, plastered', 'marble', 'cast iron', 'timber floors and shutters', 'curved tiles'],
  modelledOn:
    'Provincial hotels of the 1880s, such as those that Baedeker names at Corinth and Nafplio. Those at Corinth were small: the guide gives four and eight rooms in 1889, and 14 and 24 in 1909. No plan was found, so the front, the plan and the furniture are typical forms.',
  influences: ['munich-athens', 'railway-france'],
  lookFor: [
    { label: 'Tables under the plane', note: 'Small marble tops and rush chairs stand out on the pavement for most of the year.', at: [-3.6, 1, 7.6] },
    { label: 'Tall mirrors', note: 'They make the long room look larger and double the light of a few lamps.', at: [CX + 0.3, 2.4, 2.9] },
    { label: 'Iron balconies', note: 'Railings were now sold ready made. The widest balcony marks the best rooms, on the first floor.', at: [0, 5.2, Z1 + 1] },
    { label: 'Iron beds', note: 'Two or three to a room. A traveller who wanted the room alone had to bargain for the empty ones.', at: [5.6, 5.5, 2] },
    { label: 'Plain neoclassical front', note: 'Even spacing, flat pilasters and a cornice came to the provinces from Athens. The board for the name is left blank.', at: [-7.6, 7, Z1 + 0.2] },
  ],
  build(b) {
    const cut = b.cutaway, B = new Bag(b), body = P.intonacoOchre, trim = P.stucco, wood = P.oak, shut = P.shutterGreen;
    B.box(-X - 1.2, X + 1.2, 0, 0.18, Z0 - 0.2, 11, P.paving);
    B.box(-X, X, 0.18, 0.3, Z0, Z1, P.marble);
    const front = row(5, -6, 6), floors = [0.3, F1, F2];
    const gaps: Gap[][] = [front.map((x) => [x, 1.6, 0, 3.1]), front.map((x) => [x, 1.15, 0.1, 2.4]), front.map((x) => [x, 1.1, 0.75, 1.65])];
    const side: Gap[][] = [[-5.6, -2, 1.6].map((z) => [z, 1.1, 0.9, 2.1]), [-5.6, -2, 1.6].map((z) => [z, 1.05, 0.8, 1.8]), [-5.6, -2, 1.6].map((z) => [z, 1.05, 0.75, 1.65])];
    const height = [F1 - 0.55, F2 - F1 - 0.25, TOP - F2];
    /** Frame, glass and closed or open shutters for an opening in a wall. */
    const sash = (s: Side, d: number, [p, w, sill, h]: Gap, y: number, sh: 'open' | 'closed' | 'none') => {
      if (sh === 'closed') { B.pane(s, p, d - 0.04, w, y + sill, h, shut); B.pane(s, p, d - 0.03, 0.05, y + sill, h, tint(shut, -0.1)); }
      else {
        B.pane(s, p, d - 0.2, w, y + sill, h, P.windowDark);
        for (const k of [-0.5, 0, 0.5]) B.pane(s, p + k * (w - 0.08), d - 0.18, 0.08, y + sill, h, P.white);
        for (const k of [0, 0.68, 0.965]) B.pane(s, p, d - 0.178, w, y + sill + h * k, 0.09, P.white);
        if (sh === 'open') for (const k of [-1, 1]) { B.pane(s, p + k * (w / 2 + 0.17 + w * 0.22), d + 0.05, w * 0.44, y + sill, h, shut); for (const q of [0.25, 0.5, 0.75]) B.pane(s, p + k * (w / 2 + 0.17 + w * 0.22), d + 0.056, w * 0.36, y + sill + h * q - 0.1, 0.05, tint(shut, 0.12)); }
      }
      if (s !== '-z') { const e = 0.14; B.pane(s, p - w / 2 - e / 2, d + 0.03, e, y + sill, h + e, trim); B.pane(s, p + w / 2 + e / 2, d + 0.03, e, y + sill, h + e, trim); B.pane(s, p, d + 0.03, w, y + sill + h, e, trim); }
    };
    floors.forEach((y, f) => {
      const h = height[f], end = cut ? CX : X;
      B.wall(-X, end, Z1 - T, Z1, y, y + h, body, gaps[f].filter((g) => g[0] < end));
      B.wall(Z0, Z1 - T, -X, -X + T, y, y + h, body, side[f], true);
      if (!cut) B.wall(Z0, Z1 - T, X - T, X, y, y + h, body, side[f], true);
      B.wall(-X + T, cut ? X - 0.02 : X - T, Z0, Z0 + T, y, y + h, body, [-5.5, 0, 4.6].map((x) => [x, 0.9, 1, 1.5]));
      gaps[f].forEach((g, i) => { if (g[0] < end) sash('+z', Z1, g, y, f === 0 ? 'none' : (i * 3 + f) % 5 === 1 ? 'closed' : 'open'); });
      side[f].forEach((g, i) => { sash('-x', X, g, y, f && i === 1 ? 'closed' : f ? 'open' : 'none'); if (!cut) sash('+x', X, g, y, f && i === 2 ? 'closed' : f ? 'open' : 'none'); });
      for (const x of [-5.5, 0, 4.6]) sash('-z', -Z0, [x, 0.9, 1, 1.5], y, 'none');
      // floors: in the opened view their cut edge shows on two sides
      if (f) { const e = cut ? X : X - T; B.box(-X + T, e, y - 0.25, y, Z0 + T, cut ? Z1 - 0.02 : Z1 - T, P.pine, { under: true }); }
      // string course, corner strips
      if (f) { B.box(-X - 0.08, end, y - 0.25, y, Z1 - 0.01, Z1 + 0.1, trim, { under: true }); B.box(-X - 0.1, -X + 0.01, y - 0.25, y, Z0, Z1 + 0.1, trim, { under: true }); if (!cut) B.box(X - 0.01, X + 0.1, y - 0.25, y, Z0, Z1 + 0.1, trim, { under: true }); }
      if (f) for (const x of cut ? [-7.6] : [-7.6, 7.6]) B.box(x - 0.36, x + 0.36, y, y + h, Z1, Z1 + 0.07, trim);
    });
    blocks(B, '+z', Z1, -X, -6.95, [[0.3, 1, 0.9], [1, 1.7, 0.9], [1.7, 2.4, 0.9], [2.4, 3.1, 0.9], [3.1, 3.8, 0.9]], trim, 2);
    if (!cut) blocks(B, '+z', Z1, 6.95, X, [[0.3, 1, 0.9], [1, 1.7, 0.9], [1.7, 2.4, 0.9], [2.4, 3.1, 0.9], [3.1, 3.8, 0.9]], trim, 2);
    // the blank signboard, and lamps
    B.box(-2.8, cut ? CX - 0.1 : 2.8, 3.62, 4.3, Z1, Z1 + 0.12, shut, { under: true }); B.box(-2.7, cut ? CX - 0.2 : 2.7, 3.7, 4.22, Z1 + 0.12, Z1 + 0.13, tint(shut, 0.1));
    for (const [x, w] of [[0, 4.3], [-6, 1.9], [6, 1.9]] as const) if (!cut || x < CX) b.ironBalcony(w, 0.95, P.castIron, { at: [x, F1 + 0.02, Z1], facing: '+z', slab: P.marble, spacing: 0.24, ...Q });
    for (const x of [-3, 0]) b.ironBalcony(1.7, 0.6, P.castIron, { at: [x, F2 + 0.6 - 0.58, Z1], facing: '+z', slab: P.marble, spacing: 0.24, ...Q });
    // ---- inside: the coffee room
    B.box(-X + T, X - 0.05, 0.3, F1 - 0.25, -4.1, -3.9, P.intonacoCream);
    B.wall(-3.9, Z1 - T, CX - 0.1, CX + 0.1, 0.3, F1 - 0.25, P.intonacoCream, [[-1.5, 3.2, 0, 3.2]], true); // it carries the wall between the rooms above
    for (const z of [1.3, 2.95]) for (const [k, s] of [[CX + 0.1, 1], [CX - 0.1, -1]]) { B.box(Math.min(k, k + s * 0.06), Math.max(k, k + s * 0.06), 1.1, 3.8, z - 0.7, z + 0.7, P.gold); B.box(Math.min(k, k + s * 0.09), Math.max(k, k + s * 0.09), 1.2, 3.68, z - 0.6, z + 0.6, P.glass); }
    for (const x of [-4.8, -1.6, 1.1, 4.6]) { B.box(x - 0.75, x + 0.75, 1.3, 3.75, -3.9, -3.83, P.gold); B.box(x - 0.66, x + 0.66, 1.4, 3.62, -3.83, -3.8, P.glass); }
    B.box(-6.9, -6.2, 0.3, 1.35, -3, 1.2, wood); B.box(-7, -6.1, 1.35, 1.42, -3.1, 1.3, P.marble);
    for (const x of [-3, 1, 5.4]) { B.rod([x, F1 - 0.25, 0.4], [x, 3.4, 0.4], 0.04, P.castIron); b.sphere(0.17, P.windowLit, { at: [x, 3.25, 0.4], ...Q }); }
    const sets: [number, number, 2 | 3 | 4][] = [[-3.6, -1.7, 3], [-0.4, 1.7, 3], [0.6, -1.9, 2], [4.3, 2.6, 3], [6.5, 1.2, 4], [4.4, -1.8, 3]];
    b.loose(() => { sets.forEach(([x, z, chairs], i) => { if (cut || i > 3) kafeneioSet(b, [x, 0.3, z], i * 1.3, { chairs, seed: i + 1 }); }); });
    B.box(-3, X - 1, 0.3, 1.15, Z0 + 0.5, Z0 + 1.2, P.rubble); // kitchen range behind
    // ---- rooms: a corridor along the middle, a stair at the back
    for (const [y, h] of [[F1, height[1]], [F2, height[2]]] as const) {
      const hh = y === F2 && cut ? 2.2 : h;
      B.wall(-X + T, X - (cut ? 0.02 : T), -1.35, -1.2, y, y + hh, P.intonacoCream, [-4.4, 1.6, 6.2].map((x) => [x, 0.95, 0, cut ? 2.15 : 2.1]));
      B.wall(-X + T, X - (cut ? 0.02 : T), -3.15, -3.0, y, y + hh, P.intonacoCream, [-4.4, 1.6, 6.2].map((x) => [x, 0.95, 0, cut ? 2.15 : 2.1]));
      for (const x of [-2.6, 3.0]) { B.box(x - 0.07, x + 0.07, y, y + hh, -1.2, Z1 - T, P.intonacoRose); B.box(x - 0.07, x + 0.07, y, y + hh, Z0 + T, -3.15, P.intonacoRose); }
      for (const [x, z] of [[4.4, 2.6], [6.6, 2.6], [4.4, -6.6], [6.6, -6.6], ...(y === F2 ? [[-0.2, -6.6], [-6, -6.6]] : [])]) {
        if (!cut) continue;
        B.loose(() => { B.at(x, y, z, () => { B.box(-0.45, 0.45, 0.35, 0.55, -0.95, 0.95, P.linenSail, { under: true }); B.box(-0.4, 0.4, 0.55, 0.65, -0.9, -0.5, P.white); B.box(-0.46, 0.46, 0.5, 0.58, -0.3, 0.96, P.reliefRed); for (const [q, t] of [[-0.95, 1.15], [0.95, 0.85]]) { for (const k of [-0.45, 0.45]) B.box(k - 0.025, k + 0.025, 0, t, q - 0.025, q + 0.025, P.castIron); B.box(-0.45, 0.45, t - 0.05, t, q - 0.025, q + 0.025, P.castIron); } }); });
      }
      if (cut) { B.loose(() => { B.box(5.2, 5.8, y, y + 0.75, -0.9, -0.5, wood); }); b.loose(() => { b.lathe([[0.1, 0], [0.22, 0.1], [0.24, 0.13]], P.white, { at: [5.5, y + 0.75, -0.7], segs: 8, ...Q }); }); }
    }
    // ---- cornice and roof
    if (!cut) {
      B.box(-X - 0.28, X + 0.28, TOP - 0.02, TOP + 0.24, Z0 - 0.28, Z1 + 0.28, trim, { under: true });
      b.tileRoof(16.2, 13.2, 2.3, P.coppi, { at: [0, TOP + 0.22, (Z0 + Z1) / 2], form: 'hip', system: 'laconian', detail: 'low', overhang: 0.25, ...Q });
      for (const [x, z] of [[-4.6, -4.4], [4.6, -4.4]]) B.box(x - 0.35, x + 0.35, TOP + 1, TOP + 2.8, z - 0.3, z + 0.3, body);
    }
    // ---- pavement: plane tree, tables, lamp
    b.tree(8.6, { at: [-5.2, 0.18, 8.6], kind: 'round', ...Q });
    b.cyl(0.95, 0.03, P.terraRossa, { at: [-5.2, 0.18, 8.6], segs: 10, ...Q });
    b.loose(() => { ([[-3.2, 7.2, 3], [-1.2, 9.2, 4], [-7.4, 6.9, 2], [1.2, 6.9, 3]] as const).forEach(([x, z, chairs], i) => kafeneioSet(b, [x, 0.18, z], i, { chairs, seed: i + 9 })); });
    lamp(b, 'gas', [4.6, 0.18, 10], 0); b.light([4.6, 0.18, 10], 5);
    B.flush();
    people(b, [[-0.6, 0.18, 6.1, P.castIron, P.oakDark], [2.6, 0.18, 9, P.shutterBlueLevant, P.linenSail], [-5.6, 0.3, -1, P.white]]);
    b.collider(16, 13, { at: [0, 0, -2] }); b.collider(0.8, 0.8, { at: [-5.2, 0, 8.6] });
  },
};
