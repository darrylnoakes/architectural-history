import { P, cow, mix, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, archSlab, balcony, oilLamp, strokes } from './shared';

const UP = 1.9; // level of the court above the street
const F0 = 11.4, F1 = 18.2; // the front range, back and face
const X = 16.4; // half-width of the whole
const BACK = -21;
const CX = 11.6; // half-width of the court
const CB = -15.6; // back of the court
const PV = -3.4; // middle of the pavilion

export const mansionTemple: BuildingDef = {
  id: 'mansion-temple',
  name: 'Temple in a mansion',
  style: 'Haveli temple of the Vallabha sect',
  date: '1814',
  summary:
    'From the bazaar it could be a banker’s house: shops at street level, a carved gateway, balconies and screens. The god lives here as the head of a great household lives, woken, bathed, dressed and fed at fixed hours, and the public is let in to see him. ' +
    'No tower gives him away: the collector F. S. Growse noted in the 1870s that none of the large modern temples of Mathura had one, and followers of Vallabha call their temples mansions (haveli) in any case. ' +
    'The money came from Gokul Das Parikh, treasurer to Sindhia, the Maratha ruler of Gwalior.',
  materials: ['buff sandstone', 'small lakhauri brick', 'lime plaster and limewash', 'paint and gilding', 'marble and red sandstone paving'],
  lookFor: [
    { label: 'Street gateway', note: 'A richly carved arch in the middle of a house front, with steep steps behind it. Shops on both sides pay rent to the god.', at: [0, 7.0, F1 + 0.6] },
    { label: 'Pillared pavilion', note: 'A square hall open on three sides, its flat roof carried on three rows of pillars. The crowd stands here at the hours of viewing (darshan).', at: [3.6, UP + 3.5, PV + 7.3] },
    { label: 'Cusped arches', note: 'Scalloped arches between pillars, made popular by the buildings of Shah Jahan’s court and by 1800 the fashion for any fine house.', at: [-1.4, UP + 3.3, PV + 7.2] },
    { label: 'Cloister of rooms', note: 'Rooms for priests, cooks and pilgrims round all sides of the court, behind arcades, with a roof terrace above.', at: [-CX, UP + 3.2, -9] },
    { label: 'Flagstaff', note: 'A pole and a flag stand where an older temple would have its spire.', at: [2.0, UP + 9.4, -11.4] },
  ],
  modelledOn:
    'The temple of Dwarkadhish at Mathura (1814 or 1815), after Bishop Heber’s description of 1825: gateway and steps from the street, a square cloistered court, and in the middle a building on a triple row of pillars. A French traveller four years later thought it looked like a barracks or a cotton mill. Sizes and the details of the front are generic. The model simply faces its street.',
  revisions: [
    { year: 1950, note: 'By 1950 the court has a marble floor and electric lamps, with a string of bulbs along the eaves at festivals.' },
    { year: 2010, note: 'About 2010 steel rails sort the crowd into queues, a metal detector stands at the steps, and a cloth awning shades the court.' },
  ],
  build(b) {
    const stone = b.pick([P.buffSandstone, tint(P.buffSandstone, 0.02), mix(P.buffSandstone, P.dholpurBeige, 0.4)]);
    const light = tint(stone, 0.05);
    const wash = P.chunam;
    const dark = mix(P.oakDark, P.sikriRedDark, 0.35);
    const shade = tint(stone, -0.3);
    const red = P.sikriRed;
    const paint = [P.sindoor, P.glazeTileGreen, P.kalashGold];

    // ---- the raised ground of the court, with plain brick sides on the lanes
    b.solid(() => b.box(X * 2 - 0.1, UP, F0 - BACK, mix(P.lakhauri, P.limewashOld, 0.35), { at: [0, 0, (F0 + BACK) / 2] }));
    b.deck(X * 2, F0 - BACK, UP, { at: [0, 0, (F0 + BACK) / 2] });

    // ---- the front range: two storeys and a parapet over the street
    const D = F1 - F0, FZ = (F0 + F1) / 2, S1 = 3.6, S2 = 7.7;
    b.sym((s) => {
      const w = X - 2.3, cx = s * (2.3 + w / 2);
      b.box(w, S2, D, wash, { at: [cx, 0, FZ] });
      // shops: an open arcade at the street
      archSlab(b, w, S1, 2.35, 2.9, stone, dark, [cx, 0, F1], '+z', { t: 0.35, n: 5, shape: 'cusped' });
      b.box(w, 0.42, 1.2, light, { at: [cx, 0, F1 + 0.6] });
      for (let i = 0; i < 5; i++) {
        const x = cx - w / 2 + ((i + 0.5) * w) / 5;
        // goods laid out on the shop's edge
        b.loose(() => {
          if (b.chance(0.75)) b.box(1.3, 0.28, 0.5, b.pick([P.marigold, P.sindoor, P.khaprail, P.glazeTileYellow]), { at: [x, 0.42, F1 + 0.55] });
        });
      }
      b.chhajja(w, 0.95, light, { at: [cx, S1 + 0.12, F1 + 0.3], spacing: w / 5, bracketH: 0.55, bracketForm: 'strut' });
      // upper storey: screens in shallow arches, and one projecting balcony
      archSlab(b, w, S2 - S1 - 0.5, 1.7, 2.6, light, shade, [cx, S1 + 0.5, F1], '+z', { t: 0.16, n: 5, shape: 'cusped' });
      for (let i = 0; i < 5; i++) if (i % 2) {
        const x = cx - w / 2 + ((i + 0.5) * w) / 5;
        b.jali(1.55, 1.35, light, { at: [x, S1 + 0.55, F1 + 0.05], facing: '+z', pattern: 'diagonal', backing: null });
      }
      balcony(b, 2.5, 2.35, light, [cx, S1 + 0.75, F1 + 0.12], '+z', { bays: 3, depth: 0.85, dark: shade });
      // its roof curved like the ridge of a Bengal hut
      b.extrude([[-1.5, 0], [-1.05, 0.42], [-0.5, 0.66], [0, 0.72], [0.5, 0.66], [1.05, 0.42], [1.5, 0]], 1.0, light, { at: [cx, S1 + 3.2, F1 + 0.55] });
      b.chhajja(w, 0.8, light, { at: [cx, S2 - 0.1, F1 + 0.1], spacing: w / 5, bracketH: 0.4 });
      b.box(w, 0.9, 0.3, stone, { at: [cx, S2, F1 - 0.1] });
      b.box(0.3, 0.9, D, wash, { at: [s * (X - 0.15), S2, FZ] });
      b.box(w, 0.9, 0.3, wash, { at: [cx, S2, F0 + 0.15] });
      // windows on the lane
      for (const z of [13, 15.4]) {
        b.window(0.7, 1.2, { at: [s * X, 5.0, z], facing: s > 0 ? '+x' : '-x', frame: stone, glass: shade });
        b.window(0.6, 0.8, { at: [s * X, 1.9, z], facing: s > 0 ? '+x' : '-x', frame: stone, glass: shade });
      }
      // the court side of the range
      archSlab(b, w - 0.4, 3.9, 1.8, 3.1, light, dark, [cx - s * 0.2, UP, F0], '-z', { t: 0.25, n: 4, shape: 'cusped' });
    });
    // ---- the gateway: a taller block with a cusped arch, steep steps climbing through it
    const GH = 9.6;
    b.sym((s) => b.box(1.0, GH, D + 0.7, stone, { at: [s * 2.3, 0, FZ + 0.35] }));
    b.box(3.6, GH - 6.0, D + 0.5, stone, { at: [0, 6.0, FZ + 0.25] });
    b.archway(5.6, 6.6, light, { at: [0, 0.1, F1 + 0.75], t: 0.4, open: 3.0, openH: 5.4, shape: 'cusped', frame: stone, spandrel: tint(stone, -0.05), boss: red, surround: stone });
    b.stairs(3.6, UP, 5.0, 9, tint(red, 0.05), { at: [0, 0, F1 - 2.0] });
    b.deck(3.6, 5.0, UP / 2, { at: [0, 0, F1 - 2.0] });
    b.box(3.6, UP, 2.4, stone, { at: [0, 0, F0 + 1.2] });
    b.box(5.6, 0.25, 1.1, light, { at: [0, 6.7, F1 + 0.7] });
    // a room over the gate, for the drummers
    archSlab(b, 4.4, 2.3, 1.05, 1.8, light, shade, [0, 7.0, F1 + 0.65], '+z', { t: 0.2, n: 3, shape: 'cusped' });
    b.chhajja(5.6, 0.75, light, { at: [0, GH, FZ + 0.35], d: D + 0.7, only: ['+z', '-z'], spacing: 1.1, bracketH: 0.35 });
    b.box(5.6, 0.7, D + 0.7, stone, { at: [0, GH, FZ + 0.35] });
    b.kangura(5.6, 0.55, light, { at: [0, GH + 0.7, FZ + 0.35], d: D + 0.7, only: ['+z'], spacing: 0.7 });
    b.sym((s) => b.chhatri(1.4, 2.3, light, { at: [s * 1.95, GH + 0.7, F1 - 0.6], domeColor: wash, finialColor: P.kalashGold }));

    // ---- the cloister: rooms on both sides and at the back behind arcades
    const CH = 4.4;
    const rw = X - CX;
    b.sym((s) => {
      const L = F0 - CB;
      b.box(rw, CH, L, wash, { at: [s * (CX + rw / 2), UP, (F0 + CB) / 2] });
      archSlab(b, L, CH - 0.5, 2.3, 3.2, light, dark, [s * CX, UP, (F0 + CB) / 2], s > 0 ? '-x' : '+x', { t: 0.3, n: 7, shape: 'cusped' });
      b.chhajja(L, 0.8, light, { at: [s * CX, UP + CH - 0.35, (F0 + CB) / 2], facing: s > 0 ? '-x' : '+x', spacing: L / 4, bracketH: 0.4 });
      b.box(0.25, 0.8, L, wash, { at: [s * (CX + 0.12), UP + CH, (F0 + CB) / 2] });
      b.box(0.3, 1.0, L + CB - BACK, wash, { at: [s * (X - 0.15), UP + CH, (F0 + BACK) / 2] });
      for (let i = 0; i < 6; i++) b.panel(0.55, 0.8, shade, { at: [s * X, UP + 1.9, F0 - 2.4 - i * 4.4], facing: s > 0 ? '+x' : '-x' });
      // a stair hut on the terrace
      b.box(2.4, 2.3, 3, wash, { at: [s * (X - 1.6), UP + CH, 2.5] });
      b.panel(0.9, 1.8, dark, { at: [s * (X - 2.8), UP + CH, 2.5], facing: s > 0 ? '-x' : '+x' });
    });
    // the back range, two storeys: kitchens and stores
    const BD = CB - BACK, BZ = (CB + BACK) / 2;
    b.box(X * 2, 7.6, BD, wash, { at: [0, UP, BZ] });
    archSlab(b, CX * 2, CH - 0.5, 2.2, 3.2, light, dark, [0, UP, CB], '+z', { t: 0.3, n: 7, shape: 'cusped' });
    b.chhajja(CX * 2, 0.8, light, { at: [0, UP + CH - 0.35, CB], spacing: 3.4, bracketH: 0.4 });
    archSlab(b, X * 2 - 1, 2.5, 1.0, 1.8, light, shade, [0, UP + CH + 0.4, CB], '+z', { t: 0.14, n: 9, shape: 'four-centred' });
    b.box(X * 2 + 0.2, 0.2, BD + 0.3, stone, { at: [0, UP + 7.6, BZ] });
    for (const z of [BACK + 0.12, CB - 0.12]) b.box(X * 2, 0.8, 0.24, wash, { at: [0, UP + 7.8, z] });
    b.sym((s) => b.box(0.24, 0.8, BD, wash, { at: [s * (X - 0.12), UP + 7.8, BZ] }));
    for (let i = 0; i < 7; i++) for (const y of [2.2, UP + 5.2]) b.panel(0.7, 1.0, shade, { at: [-13.2 + i * 4.4, y, BACK], facing: '-z' });
    b.panel(1.3, 2.2, P.doorGreen, { at: [6.8, 0, BACK], facing: '-z' });

    // ---- the pavilion in the middle, the cell at the back of it
    const W = 13.2, H = 4.6;
    b.box(W + 1.0, 0.45, 14.6, stone, { at: [0, UP, PV] });
    b.box(W + 0.6, 0.06, 14.2, tint(red, 0.05), { at: [0, UP + 0.45, PV] });
    const fl = UP + 0.5;
    b.stairs(5, 0.45, 0.9, 3, stone, { at: [0, UP, PV + 7.75] });
    const xs = [-6.1, -3.9, -1.45, 1.45, 3.9, 6.1];
    const fz = PV + 6.6;
    // the painted pillars: three rows across the front, three deep down the sides
    const shafts = new Bag();
    for (const z of [fz, fz - 2.6, fz - 5.2]) for (const x of xs) {
      shafts.box(x - 0.32, x + 0.32, fl, fl + 0.45, z - 0.32, z + 0.32);
      shafts.box(x - 0.18, x + 0.18, fl + 0.45, fl + H - 0.85, z - 0.18, z + 0.18);
      shafts.box(x - 0.62, x + 0.62, fl + H - 0.85, fl + H - 0.55, z - 0.24, z + 0.24);
    }
    shafts.put(b, light);
    const bands = [new Bag(), new Bag(), new Bag()];
    for (const [j, z] of [fz, fz - 2.6, fz - 5.2].entries()) for (const x of xs) for (const [k, y] of [1.0, 2.6].entries()) bands[(k + j) % 3].box(x - 0.23, x + 0.23, fl + y, fl + y + 0.28, z - 0.23, z + 0.23);
    bands.forEach((t, i) => t.put(b, paint[i]));
    for (const z of [fz, fz - 2.6, fz - 5.2]) b.box(W - 0.4, 0.5, 0.42, z === fz ? P.sindoor : light, { at: [0, fl + H - 0.55, z] });
    b.sym((s) => b.box(0.42, 0.5, 5.6, light, { at: [s * 6.1, fl + H - 0.55, fz - 2.6] }));
    // cusped heads between the front pillars
    for (let i = 0; i < 5; i++) {
      const a = xs[i] + 0.24, c = xs[i + 1] - 0.24, w = c - a;
      const pts: [number, number][] = [[a, 0], [a + w * 0.1, 0.34], [a + w * 0.18, 0.36], [a + w * 0.28, 0.66], [a + w * 0.38, 0.68], [a + w / 2, 0.92], [c - w * 0.38, 0.68], [c - w * 0.28, 0.66], [c - w * 0.18, 0.36], [c - w * 0.1, 0.34], [c, 0], [c, 1.15], [a, 1.15]];
      b.extrude(pts, 0.16, i === 2 ? P.kalashGold : light, { at: [0, fl + H - 1.7, fz] });
    }
    // the cell: closed walls, three doors, the image unseen in the dark
    const cw = W - 0.4, cz0 = PV - 6.9, cz1 = fz - 6.6;
    b.box(cw, H, cz1 - cz0, wash, { at: [0, fl, (cz0 + cz1) / 2] });
    archSlab(b, cw, H - 0.6, 1.9, 3.1, tint(P.sindoor, 0.02), dark, [0, fl, cz1], '+z', { t: 0.22, n: 3, shape: 'cusped' });
    b.box(2.0, 0.5, 0.4, P.makrana, { at: [0, fl, cz1 + 0.3] });
    strokes(b, 8, 0.4, P.kalashGold, [0, fl + H - 0.55, cz1 + 0.23], '+z', 22);
    b.sym((s) => archSlab(b, cz1 - cz0, H - 0.8, 1.2, 2.4, light, shade, [s * (cw / 2), fl, (cz0 + cz1) / 2], s > 0 ? '+x' : '-x', { t: 0.14, n: 2, shape: 'cusped' }));
    // roof, eave and parapet
    const ry = fl + H;
    b.box(W + 0.3, 0.32, 14.1, wash, { at: [0, ry, PV] });
    b.chhajja(W + 0.3, 1.15, light, { at: [0, ry - 0.02, PV], d: 14.1, only: ['+z', '+x', '-x', '-z'], spacing: 4.4, bracketH: 0.5, bracketForm: 'strut' });
    b.kangura(W + 0.2, 0.6, light, { at: [0, ry + 0.32, PV], d: 14.0, only: ['+z'], spacing: 0.95 });
    b.sym((s) => b.box(0.22, 0.5, 14, light, { at: [s * (W / 2), ry + 0.32, PV] }));
    b.box(W + 0.2, 0.5, 0.22, light, { at: [0, ry + 0.32, PV - 6.9] });
    // a raised roof over the cell, no more than a low box, and the flag
    b.box(5.0, 1.0, 4.2, wash, { at: [0, ry + 0.32, (cz0 + cz1) / 2] });
    b.box(5.4, 0.18, 4.6, light, { at: [0, ry + 1.32, (cz0 + cz1) / 2] });
    templeFlag(b, 5, [2.0, ry + 1.4, -11.4 + 2.3], { color: P.saffron });
    templeFlag(b, 5, [-2.0, ry + 1.4, -11.4 + 2.3], { color: P.sindoor });

    // sacred basil in its pot, a cow in the street
    b.box(1.0, 1.1, 1.0, wash, { at: [7.6, UP, 7.4] });
    b.box(1.2, 0.14, 1.2, light, { at: [7.6, UP + 1.1, 7.4] });
    b.lasting(() => b.blob(0.42, P.leaf, { at: [7.6, UP + 1.55, 7.4], detail: 0 }));
    cow(b, [-7.2, 0, 21], 1.3);

    // ---- colliders
    b.sym((s) => {
      b.collider(X - 1.8, D + 0.6, { at: [s * (1.8 + (X - 1.8) / 2), 0, FZ] });
      b.collider(rw, F0 - BACK, { at: [s * (CX + rw / 2), 0, (F0 + BACK) / 2] });
    });
    b.collider(X * 2, BD, { at: [0, 0, BZ] });
    b.collider(cw, cz1 - cz0, { at: [0, 0, (cz0 + cz1) / 2] });

    // ---- what the years change: floor, lamps, rails
    const lit = b.since(1950), rails = b.since(2010);
    b.box(CX * 2 - 0.1, 0.05, F0 - CB, lit ? P.makranaAged : tint(P.lakhauri, 0.05), { at: [0, UP, (F0 + CB) / 2], jitter: false });
    if (lit) {
      const T = new Bag();
      for (let i = 0; i < 18; i++) {
        const x = -6.8 + i * 0.8;
        T.box(x - 0.05, x + 0.05, ry - 0.62, ry - 0.5, PV + 8.12, PV + 8.22);
      }
      for (let i = 0; i < 8; i++) T.box(-2.7 + i * 0.77 - 0.05, -2.7 + i * 0.77 + 0.05, 6.5, 6.62, F1 + 1.25, F1 + 1.35);
      T.put(b, P.windowLit, { jitter: false });
      b.sym((s) => {
        b.box(0.5, 0.1, 0.16, P.windowLit, { at: [s * CX * 0.985 - s * 0.35, UP + 3.75, 2], jitter: false });
        b.light([s * (CX - 1.4), UP + 0.06, 2], 4.5, 0xffe2b0);
        b.light([s * 3, UP + 0.06, 7.8], 4, 0xffdf9a);
        b.light([s * 8.5, 0.02, F1 + 2], 4, 0xffe2b0);
      });
      b.light([0, 0.02, F1 + 2.4], 4.5, 0xffdf9a);
    } else {
      b.sym((s) => {
        oilLamp(b, [s * 2.2, UP + 0.5, PV + 7.1], 2.4, UP + 0.05);
        oilLamp(b, [s * 1.3, fl, cz1 + 0.7], 2.2, fl);
        oilLamp(b, [s * 2.9, 0.42, F1 + 1.0], 2.4);
      });
      oilLamp(b, [7.6, UP + 1.24, 7.0], 1.6, UP + 0.05);
    }
    if (rails) {
      const T = new Bag();
      for (const x of [-3.6, -2.4, 2.4, 3.6]) {
        T.box(x - 0.03, x + 0.03, UP + 0.95, UP + 1.0, 5.0, 10.6);
        T.box(x - 0.03, x + 0.03, UP + 0.5, UP + 0.54, 5.0, 10.6);
        for (let i = 0; i < 4; i++) T.box(x - 0.035, x + 0.035, UP, UP + 1.0, 5.0 + i * 1.85, 5.07 + i * 1.85);
      }
      T.put(b, P.stainless, { jitter: false });
      // the door-frame of a metal detector at the foot of the steps
      b.sym((s) => b.box(0.22, 2.1, 0.55, P.acpSilver, { at: [s * 0.55, 0, F1 + 1.9], jitter: false }));
      b.box(1.32, 0.25, 0.55, P.acpSilver, { at: [0, 2.1, F1 + 1.9], jitter: false });
      b.sym((s) => b.box(0.05, 0.9, 1.6, P.stainless, { at: [s * 1.3, 0, F1 + 2.0], jitter: false }));
      // awnings over the queue
      b.loose(() => b.sym((s) => b.beam([s * 7.6, UP + 4.6, 9.4], [s * 7.6, UP + 4.2, 5.6], 6.4, 0.04, s > 0 ? P.saffron : P.marigold, { jitter: false })));
      b.box(0.8, 0.5, 0.12, P.sintexBlack, { at: [0, 5.5, F1 + 1.1], jitter: false });
    }
  },
};
