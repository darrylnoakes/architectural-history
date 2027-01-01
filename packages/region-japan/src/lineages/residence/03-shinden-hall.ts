import { P, curvedRoofHeight, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, WORLD, bark, boardRoof, bridge, corridor, flat, grid, insetPoly, maple, oval, pines, pond, rect, rng, rock, rockGroup, room, shoreRocks, shrub, smooth, type Fill, type Pt } from './shared';

export const shindenHall: BuildingDef = {
  id: 'shinden-hall',
  name: 'Shinden mansion',
  style: 'Heian, shinden-zukuri',
  date: 'c. 1020',
  summary:
    'The mansion of a provincial noble or estate-holder, laid out as the court aristocracy lived in Kyoto: a main hall (shinden) open on its south side to a court of white sand and a pond, with a side pavilion and a fishing pavilion joined to it by open corridors. ' +
    'Roofs are now cypress bark, floors are boards raised on posts, and almost nothing is a wall: lattice shutters are hooked up in the morning, and blinds, curtains and folding screens make the rooms. ' +
    'No house of this kind survives anywhere. This one, at a fraction of the size of the great Kyoto mansions, is a reconstruction from picture scrolls, diaries and excavation.',
  materials: ['bare cypress posts and boards', 'cypress-bark roofing', 'bamboo blinds', 'white sand', 'earth walls'],
  lookFor: [
    { label: 'Hinged lattice shutters (shitomi)', note: 'The upper half swings up and is hooked level under the eave by day; the lower half stands in place or is lifted out, and at night the whole front is shut.', at: [-3, 2.8, -7.0] },
    { label: 'Cypress-bark roof (hiwadabuki)', note: 'Thousands of thin strips of bark laid close make a soft, thick edge and a low curve that tile cannot.', at: [-3, 7.1, -10.4] },
    { label: 'Open corridor (sukiwatadono)', note: 'A roofed walk with railings and no walls joins the hall to the pavilion; scrolls show people watching the garden from it.', at: [8.6, 2.0, -12.0] },
    { label: 'Fishing pavilion (tsuridono)', note: 'An open room on posts over the water at the end of the corridor, for music, the moon and cool air.', at: [15.6, 3.2, 7.4] },
    { label: 'Pond, island and arched bridge', note: 'The pond is a small sea: boats carried musicians on it, and a red-railed bridge led to the island.', at: [-3.4, 1.6, 6.0] },
  ],
  modelledOn:
    'Generic. The shinden style is known from scrolls such as the Nenju gyoji emaki (a twelfth-century work surviving in copies) and from sites excavated in Kyoto. The main gates of such a mansion were on its east or west side; here the gate stands at the west end of the front so that it meets the street.',
  influences: ['wayo', 'grid-capital'],
  build(b) {
    const timber = P.hinokiAged;
    // ---- ground: the sanded court and the pond
    const shore = smooth([[-13.5, 9], [-9, 4.6], [-2, 4.2], [6, 5.0], [12.5, 3.2], [18.6, 5.5], [18.6, 13], [13.5, 18.8], [5, 19.4], [-4, 18.6], [-11, 17.4]], 3);
    const isle = oval(-3.4, 11.8, 5.2, 3.6, 10, 6);
    pond(b, shore, { depth: 1.15, water: -0.42, islands: [isle] });
    flat(b, [[-18, -6.4], [11.5, -6.4], [11.5, 1.8], [6, 3.6], [-2, 3.0], [-9.6, 3.3], [-14.6, 8], [-16, 14], [-16, 24.2], [-19.4, 24.2], [-19.4, -4]], 0.03, mix(P.sand, P.rakedGravel, 0.6));
    shoreRocks(b, shore, 0.35, 4.2, 0.42, 12);
    shoreRocks(b, insetPoly(isle, -0.4), 0, 3.2, 0.4, 13);

    // ---- the main hall
    const cx = -3, cz = -12, bay = 2.15;
    const xs = grid(7, bay), zs = grid(4, bay);
    const W = 7 * bay, D = 4 * bay, floor = 0.95, plate = 3.55;
    const front: Fill[] = ['shitomi', 'shitomi', 'sudare', 'open', 'sudare', 'shitomi', 'shitomi'];
    room(b, { at: [cx, cz], xs, zs, floor, plate, timber, r: 0.12, round: true, lintel: 2.05, sides: { '+z': front, '-z': 'board', '+x': ['board', 'dark', 'shitomi', 'shitomi'], '-x': ['board', 'board', 'shitomi', 'shitomi'] } });
    b.veranda(W, D, 1.35, timber, { at: [cx, 0, cz], h: floor - 0.12, only: ['+z', '+x', '-x'], spacing: 3.2, rail: timber, railH: 0.55, steps: [{ side: '+z', w: 2.6, kind: 'timber' }] });
    const rise = 3.7;
    bark(b, W, D, rise, P.hiwada, [cx, plate, cz], { overhang: 2.1, drop: 0.55, sag: 0.32, gableAt: 0.42, verge: 0.9, edge: 0.3 });
    // the canopy over the steps, on two posts, runs down from the main eave
    {
      const y = plate + curvedRoofHeight(D, rise, D / 2 + 2.0, { overhang: 2.1, drop: 0.55, sag: 0.32, edge: 0.3 }) + 0.12;
      const z0 = cz + D / 2 + 1.7, z1 = z0 + 2.2;
      b.beam([cx, y, z0], [cx, y - 0.42, z1], 3.6, 0.2, P.hiwada);
      b.sym((s) => b.box(0.16, y - 0.5, 0.16, timber, { at: [cx + s * 1.5, 0, z1 - 0.35] }));
      b.box(3.4, 0.16, 0.16, timber, { at: [cx, y - 0.62, z1 - 0.35] });
    }
    // inside: a few loose mats, a dais with curtains on a stand, a folding screen, seen through the open bay
    b.loose(() => {
      b.box(1.8, 0.07, 0.9, P.tatami, { at: [cx, floor, cz + 2.6] });
      b.box(2.6, 1.75, 0.05, mix(P.shikkui, P.gold, 0.25), { at: [cx, floor, cz + 0.6], jitter: false });
      b.box(1.5, 1.3, 0.06, mix(P.shuNuri, P.shikkui, 0.65), { at: [cx - 0.3, floor, cz + 1.6] });
    });

    // ---- the east pavilion (tai), its ridge at right angles, and the corridors
    const ex = 15.6, ez = -10.4;
    room(b, { at: [ex, ez], xs: grid(3, 2.05), zs: grid(5, 2.05), floor: 0.8, plate: 3.2, timber, r: 0.11, round: true, lintel: 1.95, sides: { '+z': ['shitomi', 'sudare', 'shitomi'], '-z': 'board', '+x': 'board', '-x': ['board', 'dark', 'shitomi', 'shitomi', 'sudare'] } });
    b.veranda(6.15, 10.25, 1.0, timber, { at: [ex, 0, ez], h: 0.68, only: ['+z', '-x'], spacing: 2.6 });
    bark(b, 6.15, 10.25, 2.7, P.hiwada, [ex, 3.2, ez], { overhang: 1.6, gableAt: 0.4, sag: 0.32, edge: 0.26, segs: 2 });
    const walk = { w: 2.3, plate: 2.85, timber, roof: P.hiwada, edge: 0.2 };
    corridor(b, [cx + W / 2 + 0.6, cz], [ex - 3.1, cz], { ...walk, floor: 0.82 });
    corridor(b, [ex, ez + 5.6], [ex, 5.4], { ...walk, floor: 0.68, down: 0.9 });
    // the fishing pavilion over the water
    const ty = 7.4;
    b.box(4.3, 0.16, 4.3, tint(timber, 0.05), { at: [ex, 0.46, ty] });
    b.deck(4.3, 4.3, 0.62, { at: [ex, 0, ty] });
    b.pillars([ex - 2, ex, ex + 2], [ty - 2, ty, ty + 2], 0.1, 4.0, timber, { only: 'perimeter', at: [0, -1.15, 0], segs: 6, base: P.ishigaki, baseH: 0.2 });
    const rail = new Bag();
    for (const s of [-1, 1]) for (const y of [0.95, 1.25]) {
      rail.box((u, yy, w) => [ex + s * 2 + w, yy, ty + u], -2, 2, y, y + 0.06, -0.03, 0.03, true);
      if (s > 0) rail.box((u, yy, w) => [ex + u, yy, ty + 2 + w], -2, 2, y, y + 0.06, -0.03, 0.03, true);
    }
    rail.add(b, timber);
    bark(b, 4.2, 4.2, 1.7, P.hiwada, [ex, 2.85, ty], { form: 'pyramid', overhang: 1.1, drop: 0.35, edge: 0.22, finial: 0.5 });

    // ---- the kitchen and servants' house at the back
    room(b, { at: [-17, -19.4], xs: grid(3, 1.95), zs: grid(2, 2.0), floor: 0.35, plate: 2.6, timber: P.sugiBoard, lintel: 1.8, skirt: true, sides: { '+z': ['dark', 'board', 'shitomi'], '-z': 'board', '+x': 'board', '-x': 'board' } });
    boardRoof(b, 5.85, 4, 1.6, [-17, 2.6, -19.4], { overhang: 0.75, wall: P.sugiBoard, stones: 1.7 });

    // ---- bridges, the island, a boat
    bridge(b, [-3.4, 3.6], [-3.4, 9.3], { w: 1.9, rise: 0.95, color: P.sugiBoard, rail: P.shuNuri, down: 1.1, n: 7, posts: 4, bed: tint(P.sugiBoard, 0.05) });
    bridge(b, [-4.6, 14.6], [-6, 18.6], { w: 1.5, color: P.sugiBoard, down: 1.1, posts: 2 });
    rockGroup(b, -0.6, 12.4, 1.0, 31);
    b.loose(() => {
      b.group({ at: [5.6, -0.42, 11.5], rotY: 0.9 }, () => {
        b.extrude([[-2.2, 0.55], [-1.6, -0.05], [1.5, -0.05], [2.3, 0.75], [1.4, 0.38], [-1.4, 0.34]], 1.05, P.sugiBoard);
        b.box(2.4, 0.03, 0.8, P.windowDark, { at: [0, 0.36, 0], jitter: false, glow: false });
      });
    });
    pines(b, [[-5.6, 12.2, 4.4, 3], [14, 20.8, 5.2, 7], [-9.5, 20.6, 5.6, 9], [-18.6, 4.5, 5, 5]]);
    maple(b, 8.4, 21.6, 4.6, mix(P.leaf, P.leafAutumn, 0.15));
    maple(b, 1.2, 21.4, 4.2, P.leaf);
    // a plum and a mandarin orange stand before the hall, as in the palace court
    b.tree(2.6, { at: [-7.6, 0, -4.6], color: tint(P.leaf, 0.08) });
    b.tree(2.6, { at: [1.6, 0, -4.6], color: P.leafDark });
    const R = rng(8);
    for (let i = 0; i < 8; i++) shrub(b, -12 + i * 3.8 + R(), 22.6 + R() * 0.9, 0.5 + R() * 0.35);
    b.tree(7, { at: [4.4, 0, -21.6], color: P.leafDark, kind: 'conifer' });
    b.tree(7.6, { at: [8.2, 0, -21.2], color: P.leafDark, kind: 'conifer' });
    rock(b, 10.4, 2.2, 0.6, 3);

    // ---- the earth wall round it, and the gate at the west end of the front
    const wall = { color: P.tsuchikabe, cap: 'board' as const, capColor: P.sugiBoard, footing: 0.25, t: 0.5 };
    b.plasterWall(43, 1.9, { ...wall, at: [0, 0, 24.2], gate: { w: 2.5, at: -17.6, leaves: true, color: timber } });
    b.plasterWall(43, 1.9, { ...wall, at: [0, 0, -24.2] });
    b.sym((s) => b.plasterWall(48, 1.9, { ...wall, at: [s * 21.4, 0, 0], facing: s > 0 ? '+x' : '-x' }));

    b.collider(4.4, 4.4, { at: [ex, 0, ty] });
    b.collider(2.4, 11, { at: [ex, 0, 0.2] });
    b.collider(9, 2.4, { at: [8.6, 0, cz] });
    b.collider(35.5, 0.7, { at: [3.7, 0, 24.2] });
    b.collider(2.4, 0.7, { at: [-20.2, 0, 24.2] });
    b.collider(43, 0.7, { at: [0, 0, -24.2] });
    b.sym((s) => b.collider(0.7, 49, { at: [s * 21.4, 0, 0] }));
  },
};
