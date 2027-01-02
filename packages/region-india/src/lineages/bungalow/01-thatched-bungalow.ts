import { P, mix, spread, tint, type BuildingDef } from '@ah/kit';
import {
  Bag, cookhouse, grounds, hedge, horse, layout, lines, loft, longChair, openings, panes, piers, stable, trees, tuscan, well, type Pane,
} from './shared';

/* Three rooms and their closets, 12.4 x 9.4 m, inside a veranda 2.8 m deep: 18 x 15 m over all. */
const HZ = 1;
const F = 0.5; // the plinth
const CW = 12.4, CD = 9.4;
const VW = 18, VD = 15;
const WALL = 4.3;

export const thatchedBungalow: BuildingDef = {
  id: 'thatched-bungalow',
  name: 'Thatched bungalow',
  style: 'Anglo-Indian vernacular',
  date: '1806',
  summary:
    'The first house of an officer in the new cantonment: one storey of sun-dried brick plastered with mud and lime, alone in a compound the size of a village. The word comes from Bengal. A bangla was a Bengali house: a thatched hut on a low plinth, sometimes with a veranda. The English at their trading posts were writing the word down by the later seventeenth century; they made the hut bigger, carried the veranda all round it, and in time took the pattern across north India. ' +
    'The deep roof and the open veranda are for shade and moving air. The walls hold up the roof, the thatch keeps the sun off, and anyone in the district can build it in a few weeks. ' +
    'One officer, perhaps with a wife, had the house. The cook, the water carrier, the sweeper, the grass cutters, the grooms and their families, often a dozen households, lived behind it in a row of mud huts.',
  materials: ['sun-dried brick with mud and lime plaster', 'thatch of coarse grass on bamboo and pole rafters', 'timber posts', 'screens of scented grass root', 'spurge hedge on a bank of earth'],
  lookFor: [
    { label: 'Pyramid of thatch', note: 'A steep hipped roof over the rooms, then a second, flatter slope over the veranda. Under it, inside, a cloth was stretched as a ceiling to catch dust and snakes.', at: [2.2, 8.6, 3.9] },
    { label: 'Veranda all round', note: 'Three metres of shade on every side, on low posts. People sat, worked, waited and slept here. It is the part that was added to and enlarged most as the Bengal hut became an officer’s house.', at: [-7.6, 2.0, 8.7] },
    { label: 'Tatties', note: 'Screens of woven grass root fitted into the doorways. A man threw water on them all day in the hot season, and the wind blew through them cool.', at: [-3.9, 2.0, 5.95] },
    { label: 'Servants’ huts', note: 'A line of single rooms in mud and thatch, as far from the house as the compound allows. One family lived in each.', at: [0, 2.6, -28.5] },
    { label: 'Cook-house', note: 'Always detached, for fear of fire and because of smoke and smells. Dinner was carried across the yard.', at: [0, 3.6, -17.4] },
  ],
  modelledOn:
    'Generic: no bungalow of these first years is known to survive at Mathura. The arrangement follows contemporary descriptions and drawings of such houses in the Company’s stations of north India. F. S. Growse, writing about 1880, still saw “thatched and verandahed bungalows” along the avenues of the cantonment, each in its own enclosure of garden and pasture',
  influences: ['bungalow-out'],
  revisions: [
    { year: 1830, note: 'Glass has reached the station. The doorways have glazed doors, and visitors step down from their carriages under a plastered porch on Tuscan columns.' },
  ],
  build(b) {
    const L = layout(b);
    const m = L.m;
    const y1830 = b.since(1830);
    const wash = b.pick([P.limewashOld, mix(P.limewashOld, P.gobarPlaster, 0.35), P.limewash]);
    const thatch = b.pick([mix(P.thatch, P.thatchOld, 0.45), P.thatchOld, mix(P.thatch, P.thatchOld, 0.7)]);
    const plaster = b.chance(0.35); // posts of mud brick instead of timber
    const broken = b.variant === 0 || b.chance(0.6); // a step between the two slopes, or one long sweep
    const mud = P.gobarPlaster;

    hedge(b, L);
    grounds(b, L, { lawn: mix(P.grass, P.grassDry, 0.45), drive: mix(P.earth, P.sand, 0.55) });
    trees(b, L, true);

    // ---- plinth, walls, veranda
    b.box(VW + 0.7, F, VD + 0.7, mud, { at: [0, 0, HZ] });
    b.box(VW + 0.5, 0.05, VD + 0.5, P.dungFloor, { at: [0, F, HZ], jitter: false });
    b.box(CW, WALL, CD, wash, { at: [0, F, HZ] });
    b.deck(VW + 0.6, VD + 0.6, F + 0.05, { at: [0, 0, HZ] });
    b.collider(CW, CD, { at: [0, 0, HZ] });
    b.stairs(3, F, 0.7, 2, tint(mud, -0.04), { at: [0, 0, HZ + VD / 2 + 0.7] });
    b.stairs(1.6, F, 0.7, 2, tint(mud, -0.04), { at: [0, 0, HZ - VD / 2 - 0.7], rotY: Math.PI });
    const r = plaster ? 0.24 : 0.09;
    const T = new Bag();
    const post = (x: number, z: number) => T.box(x - r, x + r, F, F + 2.5, HZ + z - r, HZ + z + r, false);
    const px = plaster ? spread(7, -VW / 2 + 0.25, VW / 2 - 0.25) : spread(9, -VW / 2 + 0.2, VW / 2 - 0.2);
    for (const x of px) for (const s of [-1, 1]) if (Math.abs(x) > 0.5) post(x, s * (VD / 2 - 0.25));
    for (const z of spread(6, -VD / 2 + 0.25, VD / 2 - 0.25).slice(1, 5)) for (const s of [-1, 1]) post(s * (VW / 2 - 0.22), z);
    T.add(b, plaster ? wash : P.bark);
    b.sym((s) => {
      b.box(VW, 0.18, 0.2, P.bark, { at: [0, F + 2.5, HZ + s * (VD / 2 - 0.25)], jitter: false });
      b.box(0.2, 0.18, VD - 0.5, P.bark, { at: [s * (VW / 2 - 0.22), F + 2.5, HZ], jitter: false });
    });

    // ---- the roof, from the underside of the eave to the ridge
    const e = F + 2.42;
    const low: [number, number, number][] = [[CW / 2, CD / 2, F + WALL - 0.1], [VW / 2 + 0.7, VD / 2 + 0.7, e], [VW / 2 + 0.85, VD / 2 + 0.85, e + 0.36]];
    if (broken) {
      loft(b, [...low, [CW / 2 - 0.2, CD / 2 - 0.2, F + WALL + 0.42]], tint(thatch, -0.03), [0, 0, HZ], 1.6);
      loft(b, [[CW / 2 - 0.4, CD / 2 - 0.4, F + WALL - 0.05], [CW / 2 + 1.0, CD / 2 + 1.0, F + WALL + 0.02], [CW / 2 + 1.05, CD / 2 + 1.05, F + WALL + 0.45], [CW / 2 - 1.5, CD / 2 - 1.5, F + WALL + 2.95], [2.7, 0.35, F + WALL + 5.5]], thatch, [0, 0, HZ], 1.6);
    } else {
      loft(b, [...low, [CW / 2 + 0.3, CD / 2 + 0.3, F + WALL + 0.35], [CW / 2 - 2, CD / 2 - 2, F + WALL + 3.0], [2.7, 0.35, F + WALL + 5.35]], thatch, [0, 0, HZ], 1.6);
    }
    // the ridge: a roll of grass held by bamboo pins
    const ry = F + WALL + (broken ? 5.4 : 5.25);
    b.log(0.24, 5.9, tint(thatch, -0.07), { at: [0, ry - 0.1, HZ], segs: 6, jitter: false });
    for (const x of [-2.2, -0.75, 0.75, 2.2]) b.sym((s) => b.beam([x, ry + 0.42, HZ - s * 0.2], [x, ry - 0.55, HZ + s * 0.75], 0.08, 0.08, P.bark, { jitter: false }));

    // ---- back and side doorways, always plain; the leaves are boards
    const dark = 0x41382c;
    const d = (x: number, z: number, f: Pane['f'], w = 1.3): Pane => ({ x, y: F + 0.05, z: HZ + z, w, h: 2.45, f });
    const rest = [d(-3.9, -CD / 2, '-z'), d(0, -CD / 2, '-z'), d(3.9, -CD / 2, '-z'), d(-CW / 2, -2.3, '-x'), d(-CW / 2, 2.3, '-x'), d(CW / 2, -2.3, '+x'), d(CW / 2, 2.3, '+x')];
    openings(b, rest, { frame: P.bark, glass: dark, leaf: tint(P.oak, 0.05), glow: false, border: 0.09 });
    // small vents high up, over the veranda ceiling line
    // tatties: grass screens leaning in the doorways of the hot side
    const tatty = (x: number, z: number, f: 1 | -1) => {
      b.loose(() => {
        b.beam([x, F + 0.05, HZ + z + f * 0.5], [x, F + 2.35, HZ + z + f * 0.14], 1.35, 0.09, mix(P.reed, P.earth, 0.25), { jitter: false });
        for (const y of [0.6, 1.25, 1.9]) b.box(1.4, 0.06, 0.06, P.bark, { at: [x, F + y, HZ + z + f * (0.52 - y * 0.15)], jitter: false });
        b.cyl(0.2, 0.35, P.kiln, { at: [x + 0.95, F + 0.05, HZ + z + f * 0.6], rTop: 0.13, segs: 6, jitter: false });
      });
    };
    tatty(-3.9, CD / 2, 1);
    tatty(3.9, CD / 2, 1);
    longChair(b, [-1.9, F + 0.05, HZ + CD / 2 + 1.5], 0.2);
    longChair(b, [2.1, F + 0.05, HZ + CD / 2 + 1.4], -0.3);

    // ---- behind: the cook-house, the huts, the horses, the well
    const k = { roof: 'thatch' as const, wall: P.mudWall, roofColor: tint(P.thatchOld, -0.02), door: 0x3d3328 };
    cookhouse(b, [0, 0, -19.5], { ...k, wall: mud });
    lines(b, 5, [m * -8.4, 0, -29], k);
    lines(b, 5, [m * 7.4, 0, -29], k);
    stable(b, 4, [m * 23, 0, -19], { ...k, rotY: -m * Math.PI / 2, horses: 2 });
    well(b, [-m * 13.5, 0, -17.5], P.lakhauri, P.bark);
    horse(b, [m * 14.6, 0, -14.6], 2.4 * m, 0x8b6a4a);
    // a palanquin, the way to go visiting when the roads are bad
    b.loose(() => {
      b.group({ at: [-m * 8.8, 0, 12.6], rotY: Math.PI / 2 + 0.25 }, () => {
        b.box(0.95, 1.05, 1.9, P.doorGreen, { at: [0, 0.35, 0], jitter: false });
        b.box(1.1, 0.12, 2.05, P.oakDark, { at: [0, 1.4, 0], jitter: false });
        b.log(0.07, 4.6, P.bark, { at: [0, 1.0, 0], axis: 'z', segs: 5, jitter: false });
        for (const x of [-0.4, 0.4]) for (const z of [-0.85, 0.85]) b.box(0.08, 0.36, 0.08, P.oakDark, { at: [x, 0, z], jitter: false });
        b.sym((s) => panes(b, [{ x: s * 0.475, y: 0.6, z: 0, w: 0.9, h: 0.65, f: s > 0 ? '+x' : '-x' }], 0x2f2a26, 0.02));
      });
    });
    for (const x of [-4.8, 4.8]) {
      b.box(0.24, 0.34, 0.24, P.windowLit, { at: [x, F + 1.95, HZ + VD / 2 - 0.6], jitter: false });
      b.light([x, F, HZ + VD / 2 + 0.4], 3.4, 0xffb060);
    }

    // ---- what 1830 changes
    const front = [d(-3.9, CD / 2, '+z'), d(0, CD / 2, '+z', 1.7), d(3.9, CD / 2, '+z')];
    if (!y1830) openings(b, front, { frame: P.bark, glass: dark, leaf: tint(P.oak, 0.05), glow: false, border: 0.09 });
    else openings(b, front, { frame: P.white, leaf: P.doorGreen, mullion: true });
    if (y1830) {
      const Z0 = 9.95, Z1 = 13.6;
      for (const x of [-2.9, 2.9]) for (const z of [Z0, Z1]) tuscan(b, 0.27, 3.5, P.chunam, [x, 0, z], 10);
      b.box(6.8, 0.5, Z1 - Z0 + 0.9, P.chunam, { at: [0, 3.5, (Z0 + Z1) / 2], jitter: false });
      b.box(7.2, 0.16, Z1 - Z0 + 1.3, tint(P.chunam, -0.03), { at: [0, 4.0, (Z0 + Z1) / 2], jitter: false });
      b.box(6.6, 0.34, Z1 - Z0 + 0.7, P.chunam, { at: [0, 4.16, (Z0 + Z1) / 2], jitter: false });
      piers(b, L, P.chunam, P.limewashOld);
    } else {
      for (const g of L.gates) b.sym((s) => b.box(0.6, 1.9, 0.6, mud, { at: [g + s * 2.25, 0, 35.2], jitter: false }));
    }
  },
};
