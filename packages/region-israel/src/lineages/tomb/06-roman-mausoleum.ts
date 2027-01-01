import { P, oliveTree, sarcophagus, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, graveBench, hash, lamp, scrub, stones, type Bx } from './shared';

/*
 * Laid out from the plan and section Jacob Kaplan published in 1985: 9.4 m wide and 10.2 m deep. The front
 * (+Z) is north, so -X is east, where the narrow room is. Main block z = 2.1 to -5.1, walls 0.75 m thick.
 */
const T = 0.75, H = 4.7, HB = 5.45, ZN = 2.1, ZS = -5.1, WX = 4.7, PX = -1.425;

export const romanMausoleum: BuildingDef = {
  id: 'roman-mausoleum',
  name: 'Roman mausoleum',
  style: 'Late Roman, with Corinthian porch',
  date: 'about 200 to 400',
  summary:
    'A rich landowner’s tomb beside the road, made to look like a small temple. The larger room behind the porch held two stone coffins. The narrow room beside it was a dovecote with some sixty small niches, and could be reached only by a ladder to a door high in the outer wall. ' +
    'Doves gave meat and manure, and they were also sacred to several gods and an image of the soul. Which of these mattered to the people who built it is not known. ' +
    'Later the tomb was honoured as that of the Prophet Yahya, John the Baptist, which is thought to have saved it from being pulled down.',
  materials: ['large blocks of local limestone', 'white lime plaster, now nearly gone', 'stone roof slabs on arches', 'conglomerate for the coffins'],
  modelledOn:
    'The mausoleum at Mazor, about 11 km north of Lod, often described as the only Roman building in the country that still stands from its foundations to its roof. The model follows the plan of Jacob Kaplan, who made soundings there in 1964 and dug again in 1982, and a new study by Boaz Zissu (2025), who dates it to the 3rd or 4th century.',
  influences: ['roman-city'],
  revisions: [
    { year: 1600, note: 'The larger room has become a Muslim shrine, with a prayer niche of plaster in the south wall, a clay floor and a cenotaph. When this happened is not known; the year stands for some time before the 1860s, when travellers describe it. One sample of mortar hints at the 7th to 9th centuries.' },
  ],
  lookFor: [
    { label: 'Porch', note: 'Two columns between square corner piers, all with Corinthian capitals. It faces north, away from the sun.', at: [1.0, 3.3, 4.9] },
    { label: 'Low door', note: 'Only 1.4 m high, in a heavy frame that stands out from the wall. Seen from the side the frame has the outline of a dolphin’s head.', at: [0.15, 1.2, 2.5] },
    { label: 'Door for the doves’ keeper', note: 'One of three openings high in the east wall was a doorway, reached by ladder. The other two let the birds in.', at: [-4.8, 4.5, 0.6] },
    { label: 'Pigeon niches', note: 'About sixty small square holes in the walls of the narrow room, with a stair of slabs sticking out of the wall. No other tomb in the country is known to have one.', at: [-3.9, 2.4, -1.6] },
    { label: 'Roof of stone', note: 'Long slabs laid across arches: a way of building without timber that was common in the lava country of southern Syria.', at: [2.4, 4.9, -3.6] },
  ],
  build(b) {
    const cut = b.cutaway, c = P.mizziLimestone, shrine = b.since(1600), dark = tint(c, -0.42);
    const dk = { color: dark, reveal: 0.3 };
    b.box(10.4, 0.14, 11.2, tint(c, -0.05), { at: [0, -0.04, 0], jitter: false });
    // ---- the block: south and north walls, then east, west and the wall between
    b.ashlar(9.4, H, T, c, { at: [0, 0.1, ZS + T / 2], only: ['-z'], stones: 110, seed: 3, openings: [{ side: '-z', x: 2.6, sill: 3.95, w: 0.7, h: 0.6, ...dk }] });
    b.ashlar(9.4, H, T, c, { at: [0, 0.1, ZN - T / 2], only: ['+z'], stones: 90, seed: 4, openings: [{ x: 0.15, w: 0.85, h: 1.44, through: cut, color: cut ? null : dark, reveal: 0.35 }] });
    const L = ZN - ZS - 2 * T, zm = (ZN + ZS) / 2, zc = -2.3, zi = ZS + T;
    b.ashlar(T, H + 0.72, L, c, { at: [-WX + T / 2, 0.1, zm], only: ['-x'], stones: 90, seed: 5, openings: [{ side: '-x', x: -1.75, sill: 3.55, w: 0.8, h: 1.35, ...dk }, { side: '-x', x: 0.1, sill: 3.95, w: 0.85, h: 0.95, ...dk }, { side: '-x', x: 1.9, sill: 3.95, w: 0.85, h: 0.95, ...dk }] });
    const sills: Bx[] = [-0.2, 1.9].map((x): Bx => [-WX - 0.12, 3.92, zm - x, 0.36, 0.12, 1.05]);
    boxes(b, sills, tint(c, 0.03));
    if (cut) {
      // the west wall and the wall between are cut down in front, whole behind
      for (const [x, only] of [[WX - T / 2, ['+x']], [PX, ['+x']]] as const) {
        b.ashlar(T, 1.0, ZN - T - zc, c, { at: [x, 0.1, (ZN - T + zc) / 2], only: [...only], stones: 20, seed: 6 });
        b.ashlar(T, H, zc - zi, c, { at: [x, 0.1, (zc + zi) / 2], only: [...only], stones: 30, seed: 7 });
      }
    } else b.ashlar(T, H, L, c, { at: [WX - T / 2, 0.1, zm], only: ['+x'], stones: 80, seed: 6, openings: [-1.9, 0, 1.9].map((x) => ({ side: '+x' as const, x, sill: 2.2, w: 0.14, h: 0.7, ...dk })) });
    // the ends of the higher roof over the narrow room
    boxes(b, [[-2.87, H + 0.1, ZS + T / 2, 3.66, 0.72, T], [-2.87, H + 0.1, ZN - T / 2, 3.66, 0.72, T]], tint(c, -0.02));
    // ---- roofs of slabs
    const slab = tint(c, -0.03), zr0 = cut ? zc : ZN - 0.1, S: Bx[] = [], S2: Bx[] = [];
    const n = cut ? 5 : 11, dz = (zr0 - ZS) / n;
    for (let i = 0; i < n; i++) {
      S.push([1.8, H + 0.1, zr0 - (i + 0.5) * dz, 5.8, 0.24 + 0.05 * hash(i), dz - 0.04]);
      S2.push([-2.87, H + 0.82, zr0 - (i + 0.5) * dz, 3.66, 0.2 + 0.05 * hash(i, 2), dz - 0.04]);
    }
    boxes(b, S, slab);
    boxes(b, S2, tint(slab, 0.02));
    // the sloping hood over the hatch to the roof
    const K = new Bag(), hx = -2.7, y0 = H + 0.82;
    if (!cut) {
      for (const s of [-0.75, 0.75]) K.tri([hx + s, y0, 2.0], [hx + s, y0, -0.7], [hx + s, y0 + 1.05, 2.0]);
      K.quad([hx - 0.85, y0 + 1.15, 2.1], [hx + 0.85, y0 + 1.15, 2.1], [hx + 0.85, y0 + 0.15, -0.8], [hx - 0.85, y0 + 0.15, -0.8]);
      K.quad([hx - 0.85, y0 + 1.0, 2.1], [hx + 0.85, y0 + 1.0, 2.1], [hx + 0.85, y0 + 1.15, 2.1], [hx - 0.85, y0 + 1.15, 2.1]);
      K.put(b, slab);
      b.box(1.5, 0.95, 0.06, dark, { at: [hx, y0 + 0.05, 1.96], jitter: false });
    }

    // ---- the porch: corner piers, two columns, beams, cornice and roof
    const cz = 4.62, ph = 3.5, fine = P.melekeLimestone;
    for (const s of [1, -1]) {
      b.ashlar(1.55, ph - 0.5, 0.96, c, { at: [s * (WX - 0.775), 0.1, cz], only: ['+z', s > 0 ? '+x' : '-x'], stones: 22, seed: 8 });
      boxes(b, [[s * (WX - 0.775), ph - 0.4, cz, 1.6, 0.14, 1.0], [s * (WX - 0.775), ph - 0.26, cz, 1.72, 0.3, 1.12], [s * (WX - 0.775), ph + 0.04, cz, 1.8, 0.08, 1.2]], fine);
      b.box(0.55, 0.5, 2.0, c, { at: [s * (WX - 0.3), ph + 0.12, 3.1] });
    }
    for (const x of [-1.2, 1.02]) {
      b.box(0.72, 0.22, 0.72, c, { at: [x, 0.1, cz] });
      b.column(0.27, ph - 0.2, fine, { at: [x, 0.32, cz], order: 'corinthian', segs: 12 });
    }
    boxes(b, [[-3.02, ph + 0.12, cz, 3.34, 0.5, 0.8], [-0.1, ph + 0.12, cz, 2.46, 0.5, 0.82], [2.92, ph + 0.12, cz, 3.54, 0.5, 0.8], [0, ph + 0.62, cz + 0.05, 9.5, 0.12, 0.98], [0, ph + 0.74, cz + 0.08, 9.64, 0.12, 1.1]], fine);
    b.ashlar(9.4, 0.36, 0.9, c, { at: [0, ph + 0.86, cz], only: ['+z'], stones: 16, seed: 9 });
    boxes(b, [[0, ph + 0.4, ZN + 0.12, 9.3, 0.2, 0.24]], fine);
    const R: Bx[] = [];
    for (let i = 0; i < 9; i++) R.push([-4.13 + i * 1.033, ph + 0.9, 3.1, 1.0, 0.24, 2.3]);
    boxes(b, R, slab);
    // the heavy frame of the door
    boxes(b, [[-0.42, 0.1, ZN + 0.14, 0.26, 1.46, 0.36], [0.72, 0.1, ZN + 0.14, 0.26, 1.46, 0.36], [0.15, 1.56, ZN + 0.14, 1.4, 0.3, 0.36], [0.15, 1.62, ZN + 0.3, 1.52, 0.18, 0.12], [0.15, 0.1, ZN + 0.14, 0.88, 0.14, 0.36]], fine);

    if (cut) {
      b.box(5.0, 0.06, 5.7, shrine ? 0xb08a6c : tint(c, 0.03), { at: [1.45, 0.1, zm], jitter: false });
      b.box(2.0, 0.06, 5.7, tint(P.rendzinaSoil, 0.05), { at: [-2.95, 0.1, zm], jitter: false });
      // the arch that still stands, with the roof on it
      b.archway(5.0, H - 0.1, tint(c, 0.02), { at: [1.45, 0.1, zc - 0.28], shape: 'round', open: 4.3, openH: 4.1, t: 0.52 });
      // niches and stair on the inside of the east wall
      const N: Bx[] = [], ix = -WX + T;
      for (let i = 0; i < 30; i++) {
        const z = 1.0 - (i % 10) * 0.55 + hash(i, 1) * 0.24, y = 0.85 + Math.floor(i / 10) * 0.85 + hash(i, 2) * 0.4;
        N.push([ix + 0.012, y, z, 0.03, 0.26, 0.2]);
      }
      boxes(b, N, tint(c, -0.4), { jitter: false });
      const St: Bx[] = [];
      for (let i = 0; i < 7; i++) St.push([ix + 0.36, 0.6 + i * 0.4, -3.2 + i * 0.52, 0.72, 0.13, 0.42]);
      boxes(b, St, tint(c, 0.04));
      if (shrine) {
        b.archway(1.7, 2.3, P.limePlasterLevant, { at: [-0.1, 0.12, zi + 0.12], shape: 'round', open: 0.8, openH: 1.75, t: 0.24, blind: tint(P.limePlasterLevant, -0.12) });
        b.box(2.0, 0.75, 0.95, P.limePlasterLevant, { at: [2.1, 0.14, -2.3 + 1.2] });
        b.box(2.06, 0.5, 1.0, P.islamicGreen, { at: [2.1, 0.44, -1.1] });
        b.box(2.0, 0.03, 1.5, P.reliefRed, { at: [0.2, 0.15, 0.2] });
        lamp(b, [-0.75, 0.16, -3.9], 2.4);
      } else {
        sarcophagus(b, [2.0, 0.14, -3.35], 0, { len: 2.5, color: 0xb9a88f });
        sarcophagus(b, [3.2, 0.14, -0.6], Math.PI / 2, { len: 2.4, color: 0xb9a88f });
        lamp(b, [0.6, 0.16, -0.6], 2.4);
      }
    }
    b.collider(9.4, 7.2, { at: [0, 0, zm] });
    for (const s of [1, -1]) b.collider(1.6, 1.0, { at: [s * (WX - 0.8), 0, cz] });

    // ---- a dry stony field by the road; village graves once the tomb is a shrine
    if (shrine) {
      const G = new Bag(), M = new Bag();
      for (const [x, z, r] of [[6.6, -2.2, 0.03], [6.7, -4.2, -0.05], [6.4, -6.4, 0.06], [-6.6, -5.8, -0.04]]) graveBench(G, M, x, z, 2.0, r);
      b.lasting(() => {
        G.put(b, tint(P.fieldStone, 0.03));
        M.put(b, P.nariChalk);
      });
    }
    oliveTree(b, 4.4, [-6.6, 0, 6.8], { seed: 6 });
    stones(b, [[-6.8, 3.4, 0.7], [6.4, 6.6, 0.5], [7.2, 1.4, 0.6], [2.4, -7.6, 0.6], [-3.2, -8.0, 0.5]], P.nariChalk);
    scrub(b, [[-7.4, 0.2, 0.45], [7.2, 5.2, 0.45], [3.2, 8.4, 0.4], [-2.4, 8.6, 0.35], [7.6, -8.2, 0.45], [0.2, -8.6, 0.4], [-7.6, -8, 0.45]]);
  },
};
