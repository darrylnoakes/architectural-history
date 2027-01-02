import { P, charpoy, cow, neem, tint, type BuildingDef } from '@ah/kit';
import { band, doorcase, leaves, nicheLamp, opening, pot } from '../home/shared';
import { MH, Q, SHADE, Soup, WELL, bitaura, bullockWell, bunds, byre, cakes, cart, channel, crop, edge, hearth, houseOf, mirror, mudHouse, mudYard, stack, trait, type Crop } from './shared';

/** Where the government's channel runs: right along the back of the plot, from side to side. */
const CZ = -15.6;

/** c. 1880 to 1955: the same house, but the water now comes from Delhi. */
export const canalFarm: BuildingDef = {
  id: 'canal-farm',
  name: 'Farm on the canal',
  style: 'Doab village building under the Raj',
  date: 'c. 1880',
  summary:
    'The house is the old one with a veranda added. What has changed is at the back of the fields: a channel of canal water, let on to the land through a small brick outlet. ' +
    'The Agra Canal, which leaves the Yamuna below Delhi, was opened on 5 March 1874 and watered its first fields here within two years. It served the west of the district; most of the east bank waited for a branch of the Ganges canal, opened in 1904, and some villages never had a channel at all. ' +
    'Near the canal farmers sowed cotton before the rains broke, and wheat and barley where there had been little but millet. Many bullock wells stood idle. The water had its price: a fee to the government for each field, rent to the landlord (zamindar), and in some low places wells that turned salt as the ground filled.',
  materials: ['mud and chopped straw', 'country tile or thatch on the veranda', 'small bricks and lime at the outlet', 'carved wood'],
  lookFor: [
    { label: 'Field channel', note: 'The last and smallest branch of a canal 140 miles (225 km) long. Boats used the main line as well until 1904.', at: [-6, 0.4, CZ] },
    { label: 'Outlet with a gate', note: 'A brick wall with a wooden shutter. An official decided how many days it could stand open.', at: [4.9, 1.0, -14.5] },
    { label: 'Veranda', note: 'A sloping roof of half-round and flat country tiles on wooden posts gives a shaded place to work, in front of the same mud rooms.', at: [-4.6, 2.5, 7.6] },
    { label: 'Idle well', note: 'The leather bucket has gone from the wheel. Canal water flows by itself, and the bullocks are free for the plough.', at: [WELL.x, 3.1, 3.7] },
    { label: 'Cotton', note: 'The crop that gained most from the canal. Sugar cane, for all the hopes of the engineers, stayed a small patch here and there: about 2,000 acres in the whole district in the 1900s.', at: [-12.5, 0.9, -7] },
  ],
  modelledOn: 'Generic. The figures are from F. S. Growse’s memoir of the district (1883) and the district gazetteer of 1911.',
  revisions: [
    { year: 1918, note: 'Iron has arrived: a mill of upright iron rollers, turned by a bullock on a long beam, presses the juice from the cane, which is boiled down to brown sugar (gur) in a wide pan over a pit fire.' },
  ],
  build(b) {
    const m = mirror(b);
    const h = houseOf(b);
    const hero = b.variant === 0;

    mudYard(b, m, h);
    mudHouse(b, m, h);
    byre(b, m, h, hero ? 1 : 1 + Math.floor(trait(b, 'buff') * 2));
    b.loose(() => {
      m.flat([[MH.x0 + 1, MH.x0 + 3.4, 2.2, 4.2]], h.h1 + 0.21, 0xb4432f); // chillies drying
    });
    hearth(b, m, -1.6, 9.3, h.mud);
    pot(b, m.p(-0.5, 0.05, 8.4), 0.28, P.terracotta);
    nicheLamp(b, m.p((MH.x0 + h.cut) / 2 - 0.2, 1.3, MH.mid - 0.05), '+z');
    bullockWell(b, m, false);
    bitaura(b, m, 3.4, 8.4, 2.8);
    cakes(b, m, 1.24, 11.4, '+x', hero ? 9 : 5 + Math.floor(trait(b, 'cakes') * 6), 4);

    // the veranda in front of the rooms
    const vx0 = MH.x0 + 4.5;
    const vx1 = h.two ? 0.7 : -4.3;
    const tiled = hero || trait(b, 'ver') < 0.6;
    const roof = tiled ? P.khaprail : P.thatch;
    const t = tiled ? 0.14 : 0.3;
    b.extrude([[0, 2.55], [2.7, 1.98], [2.7, 1.98 + t], [0, 2.55 + t]], vx1 - vx0 + 0.3, roof, { at: m.p((vx0 + vx1) / 2, 0, MH.mid - 0.12), rotY: -Math.PI / 2, ...Q });
    if (tiled) {
      const S = new Soup();
      for (let x = vx0 + 0.3; x < vx1; x += 0.75) S.quad(m.p(x - 0.1, 2.72, MH.mid - 0.1), m.p(x + 0.1, 2.72, MH.mid - 0.1), m.p(x + 0.1, 2.16, MH.mid + 2.6), m.p(x - 0.1, 2.16, MH.mid + 2.6));
      S.add(b, tint(P.khaprail, -0.08));
    }
    const posts = vx1 - vx0 > 8 ? 5 : 4;
    for (let i = 0; i < posts; i++) {
      const x = vx0 + 0.1 + ((vx1 - vx0 - 0.2) * i) / (posts - 1);
      b.box(0.16, 2.02, 0.16, P.oak, { at: m.p(x, 0, MH.mid + 2.35), ...Q });
    }
    m.box(vx0, vx1, 0, 0.18, MH.mid - 0.1, MH.mid + 2.5, tint(h.mud, 0.04));

    // the gate: a frame of old carved wood under a small roof
    const g = MH.gate;
    for (const e of [1, -1]) m.mud(g + e * 1.35 - 0.4, g + e * 1.35 + 0.4, 0, 2.6, MH.front - 0.4, MH.front + 0.4, h.mud, 0.06);
    m.box(g - 1.8, g + 1.8, 2.58, 2.82, MH.front - 0.5, MH.front + 0.5, h.roof);
    doorcase(b, 2.0, 2.58, 0.25, P.oak, 1.35, 2.1, 'cusped', m.p(g, 0, MH.front - 0.1), '+z');
    band(b, 1.35, 2.1, 'cusped', 0.12, tint(P.oak, 0.1), m.p(g, 0, MH.front + 0.12), '+z', 0.05);
    for (const e of [1, -1]) b.group({ at: m.p(g + e * 0.68, 0, MH.front - 0.1), rotY: Math.PI / 2 }, () => leaves(b, 0.68, 2.0, P.oakDark, [0.36, 0, 0], '+z'));

    // the channel along the back, the outlet and the ditch it feeds
    channel(b, m, 'x', [-HB, HB], CZ, 1.1, 0.34, 0x9f8f66);
    const ox = 4.9;
    m.box(ox - 1.1, ox + 1.1, 0, 0.62, CZ + 0.95, CZ + 1.25, P.lakhauri);
    for (const e of [1, -1]) m.box(ox + e * 0.55 - 0.18, ox + e * 0.55 + 0.18, 0, 1.15, CZ + 0.8, CZ + 1.4, P.lakhauri);
    m.box(ox - 0.85, ox + 0.85, 1.15, 1.27, CZ + 0.85, CZ + 1.35, tint(P.limewashOld, -0.05));
    m.box(ox - 0.36, ox + 0.36, 0.3, 1.0, CZ + 1.25, CZ + 1.31, P.oakDark);
    channel(b, m, 'z', [CZ + 1.4, -0.8], ox, 0.4, 0.24);
    channel(b, m, 'x', [-16, 16], -0.45, 0.45);
    // a flat bridge of brick over the channel, for the cart
    m.box(-13.2, -11.2, 0, 0.5, CZ - 0.9, CZ + 0.9, P.lakhauri);
    for (const e of [1, -1]) m.box(-12.2 + e * 0.95 - 0.12, -12.2 + e * 0.95 + 0.12, 0.5, 0.8, CZ - 1, CZ + 1, tint(P.lakhauri, 0.04));
    for (const e of [1, -1]) opening(b, 1.0, 0.36, 'round', SHADE, m.p(-12.2 + e * 1.0, 0.02, CZ), m.f(e > 0 ? '+x' : '-x'), 0.02);

    // fields: cotton first
    const e = 16.6;
    edge(b, m, g - 1.4, g + 1.4, false);
    bunds(b, m, [[-e, -e, e, -e]], 0.12, 0.4);
    const left: Crop[] = hero ? ['cotton', 'wheat', 'cane'] : (['cotton', 'wheat', 'mustard', 'barley', 'millet', 'cane', 'fodder', 'gram'] as Crop[]);
    // three strips to the left of the ditch, one to the right of it
    const ks = hero ? [...left, 'mustard' as Crop] : [...left].map((c, i): [number, Crop] => [c === 'cotton' ? trait(b, 'cot') * 0.5 : trait(b, `k${i}`) + (c === 'cane' ? 0.35 : 0), c]).sort((x, y) => x[0] - y[0]).slice(0, 4).map(([, c]) => c);
    const cuts = [-16.3, -9.4, -2.6, 4.2];
    for (let i = 0; i < 3; i++) crop(b, m, [cuts[i] + 0.2, cuts[i + 1] - 0.2, CZ + 1.5, -1.2], ks[i], b.seed * 3 + i);
    crop(b, m, [5.7, 16.2, CZ + 1.5, -1.2], ks[3], b.seed * 3 + 7);
    bunds(b, m, [[cuts[1], CZ + 1.5, cuts[1], -1.2], [cuts[2], CZ + 1.5, cuts[2], -1.2]], 0.14, 0.45);
    crop(b, m, [13.4, 16.2, 0.4, 16], 'fodder', b.seed);

    if (hero || trait(b, 'cart') < 0.6) cart(b, m.p(4.2, 0, 13.2), m.r(hero ? 2.9 : 0.2 + trait(b, 'ct')), false, trait(b, 'load') < 0.35 ? P.white : undefined);
    const tree = trait(b, 'tree') < 0.6;
    if (tree) neem(b, 7, m.p(4.1, 0, 3.8), { seed: b.seed });
    if (!hero && trait(b, 'bed') < 0.5) charpoy(b, m.p(-6.2, 0.05, 9.6), m.r(0.3));
    if (!tree) stack(b, m.p(3.6, 0, 4.6), 1.2, 2.7, P.reed);

    // the iron cane mill and the boiling pan; before it only the stalks
    const [cx, cz] = [-7.8, 11.3];
    if (b.since(1918) && (hero || ks.includes('cane'))) {
      b.cyl(2.3, 0.03, tint(P.dungFloor, -0.04), { at: m.p(cx, 0.05, cz), segs: 12, ...Q });
      b.box(1.1, 0.3, 0.8, P.oakDark, { at: m.p(cx, 0.06, cz), ...Q });
      for (const x of [-0.2, 0.2]) b.cyl(0.19, 0.6, P.castIron, { at: m.p(cx + x, 0.36, cz), segs: 7, ...Q });
      b.box(1.0, 0.12, 0.5, P.castIron, { at: m.p(cx, 0.96, cz), ...Q });
      b.beam(m.p(cx - 0.6, 1.5, cz + 0.4), m.p(cx, 1.5, cz), 0.14, 0.14, P.oak, Q);
      b.beam(m.p(cx, 1.05, cz), m.p(cx, 1.55, cz), 0.14, 0.14, P.oak, Q);
      b.beam(m.p(cx, 1.55, cz), m.p(cx + 2.1, 1.36, cz - 1.0), 0.12, 0.14, P.oak, Q);
      cow(b, m.p(cx + 2.0, 0.05, cz - 1.6), m.r(0.45), { color: 0xddd6c8 });
      b.lathe([[1.0, 0], [0.95, 0.4], [0.75, 0.42]], tint(h.mud, -0.08), { at: m.p(cx - 3.8, 0.05, cz + 1.2), segs: 9, ...Q });
      b.lathe([[0.85, 0.12], [0.6, 0], [0, 0]], 0x4b3222, { at: m.p(cx - 3.8, 0.38, cz + 1.2), segs: 9, ...Q });
      b.loose(() => b.light(m.p(cx - 3.8, 0, cz + 1.2), 2.4, 0xff8a3c));
    }
  },
};
const HB = 17;
