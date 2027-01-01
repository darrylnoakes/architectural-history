import { P, linspace, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Tri } from './shared';

const X = 11.5; // half the width of the temple
const ZF = 18, ZB = -13; // its front and back
const Y0 = 1.1; // its floor
const AR = 3.2; // depth of the arcades round the court

/** A small marble kiosk for a corner, w across and about 1.7 w high: four posts, an eave, a bulb of a dome and a gilt point. */
function kiosk(b: Builder, w: number, at: Vec3, o?: { jitter?: boolean }) {
  b.group({ at }, () => {
    const T = new Tri();
    const e = w / 2;
    T.box(-e, e, 0, 0.14, -e, e);
    for (const x of [-1, 1]) for (const z of [-1, 1]) T.box(x * (e - 0.12) - 0.1, x * (e - 0.12) + 0.1, 0.14, w * 0.88, z * (e - 0.12) - 0.1, z * (e - 0.12) + 0.1);
    T.box(-e * 1.32, e * 1.32, w * 0.88, w * 0.88 + 0.1, -e * 1.32, e * 1.32, true);
    T.box(-e, e, w * 0.88 + 0.1, w * 1.05, -e, e);
    T.put(b, P.makrana, o);
    b.lathe([[e * 0.72, w * 1.05], [e * 0.86, w * 1.2], [e * 0.72, w * 1.4], [e * 0.34, w * 1.57], [0.03, w * 1.66]], P.makrana, { segs: 9, ...o });
    b.lathe([[0.03, w * 1.6], [0.12, w * 1.72], [0.01, w * 1.72 + 0.4]], P.kalashGold, { segs: 5, ...o });
  });
}

/** The gilt pot on a big dome. */
function pot(b: Builder, at: Vec3, o?: { jitter?: boolean }) {
  b.lathe([[0.12, -0.2], [0.3, 0.18], [0.1, 0.45], [0.17, 0.62], [0.01, 1.15]], P.kalashGold, { at, segs: 7, ...o });
}

export const worldAshram: BuildingDef = {
  id: 'world-ashram',
  name: 'International Krishna ashram',
  style: 'Modern, in temple dress',
  date: '1975',
  summary:
    'A temple for people who have crossed the world to reach it. The International Society for Krishna Consciousness was founded in New York in 1966 by A. C. Bhaktivedanta Swami, who had lived in a temple room at Vrindavan before he sailed. Nine years later he opened this centre, with American and European devotees among its residents. ' +
    'The temple is concrete and brick faced in white marble, open in the middle, with a tamal tree growing in a court of black and white squares and three altars at the end. ' +
    'Round it stands what a hermitage never needed: a five-storey guest house, a school and a restaurant.',
  materials: ['reinforced concrete', 'white and black marble', 'plastered brick', 'painted domes'],
  modelledOn:
    'The Krishna Balaram temple of the International Society for Krishna Consciousness (ISKCON) at Vrindavan, opened in April 1975 on the festival of Rama’s birth. The open court with its tamal tree, the three altars and the guest house are taken from it; the arrangement and the details are simplified, and the school and restaurant are generic.',
  influences: ['krishna-abroad'],
  revisions: [
    { year: 1984, note: 'The founder died here in November 1977 and was buried beside the gate. The white marble memorial over his grave, with its domes, was dedicated in November 1983.' },
    { year: 2005, note: 'Visitors now come in tens of thousands at a festival. A tall block of rooms has gone up behind the temple, and bags are searched at a security gate.' },
  ],
  lookFor: [
    { label: 'Court with a tamal tree', note: 'The tree was there first, it is said, and the court was planned round it. The dark trunk recalls the colour of Krishna’s skin.', at: [0, 5.4, 4.2] },
    { label: 'Checkered marble', note: 'Black and white squares, laid for bare feet and for dancing.', at: [3.6, Y0 + 0.3, 7.4] },
    { label: 'Three altars', note: 'Behind three pairs of doors: Krishna with his brother Balaram in the middle, Radha and Krishna on one side, Chaitanya and Nityananda on the other. The doors open at set hours, when the singing swells.', at: [0, Y0 + 3.2, ZB + 6.6] },
    { label: 'Curved stairs', note: 'Two flights sweep up to the gallery, a touch more like a villa or an hotel than a temple.', at: [-6.9, 3.0, ZF + 2.2] },
    { label: 'Guest house', note: 'Five storeys of rooms with balconies. Pilgrims once slept in a cell or on a veranda; these came by air.', at: [-8, 12.6, -20.6] },
  ],
  build(b) {
    const white = P.makrana, dim = P.makranaAged, black = 0x33353a, gold = P.kalashGold;
    // ---- paving of the forecourt, boundary wall and gate
    b.box(55, 0.06, 63, P.kotaStone, { at: [0, 0, 0] });
    const wall = new Tri();
    wall.box(-27.6, -27.2, 0, 2.2, -31.4, 31.2);
    wall.box(27.2, 27.6, 0, 2.2, -31.4, 31.2);
    wall.box(-27.6, 27.6, 0, 2.2, -31.8, -31.4);
    wall.box(-27.6, -4.4, 0, 2.2, 31.0, 31.4);
    wall.box(4.4, 27.6, 0, 2.2, 31.0, 31.4);
    wall.put(b, dim);
    // the street gate: three openings under a flat slab with small domes
    b.arcade(9.4, 4.2, 3, white, { at: [0, 0, 31.1], t: 0.9, shape: 'cusped', cusps: 3, openH: 3.4, piers: 'plain', pier: 0.6 });
    b.box(10, 0.3, 1.5, dim, { at: [0, 4.2, 31.1] });
    for (const x of [-4, 4]) kiosk(b, 1.4, [x, 4.5, 31.1]);

    // ---- the temple's platform and the open court
    b.terrace(2 * X + 2, ZF - ZB + 2, Y0, white, { at: [0, 0, (ZF + ZB) / 2], top: tint(white, -0.02), stairs: [{ side: '+z', w: 7 }] });
    const c0 = ZB + 9.4, c1 = ZF - AR - 0.6, cw = X - AR; // the court
    const tiles = new Tri();
    const n = 14, tw = (2 * cw) / n, m = Math.round((c1 - c0) / tw), td = (c1 - c0) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      if ((i + j) % 2) continue;
      const x = -cw + i * tw, z = c0 + j * td, y = Y0 + 0.03;
      tiles.quad([x, y, z + td], [x + tw, y, z + td], [x + tw, y, z], [x, y, z]);
    }
    tiles.put(b, black, { jitter: false });
    // the tamal tree in its marble kerb
    b.lathe([[1.25, Y0], [1.25, Y0 + 0.5], [0.95, Y0 + 0.5], [0.95, Y0 + 0.3]], white, { at: [0, 0, 4.2], segs: 8 });
    b.cyl(0.95, 0.03, P.soil, { at: [0, Y0 + 0.3, 4.2], segs: 8 });
    const lf = mix(P.leafDark, P.cypress, 0.45);
    b.lasting(() => {
      b.beam([0, Y0, 4.2], [0.35, 4.6, 4.0], 0.32, 0.32, P.lacquerBlack);
      b.beam([0.2, 3.4, 4.1], [-1.1, 5.4, 4.7], 0.2, 0.2, P.lacquerBlack);
      b.blob(1.9, lf, { at: [0.5, 5.7, 3.9], stretch: [1.25, 0.72, 1.2] });
      b.blob(1.3, tint(lf, 0.04), { at: [-1.4, 5.8, 4.9], detail: 0, stretch: [1.2, 0.7, 1.1] });
    });

    // ---- arcades on three sides of the court, with a roof terrace over them
    const h1 = 4.6;
    b.arcade(2 * cw, h1, 4, white, { at: [0, Y0, c1], facing: '-z', t: 0.45, shape: 'cusped', cusps: 3, openH: 3.7, pier: 0.7 });
    b.sym((s) => {
      b.arcade(c1 - c0, h1, 4, white, { at: [s * cw, Y0, (c0 + c1) / 2], facing: s > 0 ? '-x' : '+x', t: 0.45, shape: 'cusped', cusps: 3, openH: 3.7, pier: 0.7 });
      // outer side walls with windows
      b.box(0.5, h1, ZF - ZB, white, { at: [s * (X - 0.25), Y0, (ZF + ZB) / 2] });
      for (const z of linspace(6, ZB + 3, ZF - 3)) b.window(1.4, 2.3, { at: [s * X, Y0 + 1.1, z], facing: s > 0 ? '+x' : '-x', shape: 'pointed', frame: dim });
      b.box(AR + 0.3, 0.3, c1 - c0 + 0.4, dim, { at: [s * (X - AR / 2), Y0 + h1, (c0 + c1) / 2] });
    });

    // ---- the street front: a taller middle with one great arch, curved stairs at both sides, domes on top
    const fz = ZF - 0.4;
    b.archway(7.4, 7.4, white, { at: [0, Y0, fz], shape: 'cusped', t: 0.9, open: 3.8, openH: 5.4, frame: true, spandrel: tint(white, -0.06), boss: gold, both: true });
    b.sym((s) => {
      b.arcade(X - 3.7, h1, 2, white, { at: [s * (3.7 + (X - 3.7) / 2), Y0, fz], t: 0.6, shape: 'cusped', cusps: 5, openH: 3.7, pier: 0.7, back: P.makranaAged });
      b.box(X - 3.7, 0.3, AR + 1.3, dim, { at: [s * (3.7 + (X - 3.7) / 2), Y0 + h1, ZF - AR / 2 - 0.35] });
      b.box(0.5, 2.8, AR, white, { at: [s * 3.45, Y0 + h1, ZF - AR / 2 - 0.8] });
    });
    b.box(7.8, 0.35, AR + 1.4, dim, { at: [0, Y0 + 7.4, ZF - AR / 2 - 0.3] });
    b.chhajja(7.4, 0.8, white, { at: [0, Y0 + 7.1, fz + 0.45], spacing: 1.85 });
    b.sym((s) => b.chhajja(X - 3.7, 0.75, white, { at: [s * (3.7 + (X - 3.7) / 2), Y0 + h1 - 0.05, fz + 0.3], spacing: 2.6 }));
    b.indoDome(1.75, white, { at: [0, Y0 + 7.75, ZF - 2], profile: 'bulb', swell: 0.12, drum: { h: 0.9, sides: 8 }, finial: 'none', lotus: false, segs: 14, rows: 6 });
    // the stairs: quarter turns rising from the forecourt to the terrace over the arcade
    b.sym((s) => {
      const T = new Tri(), R = new Tri();
      const steps = 16, cx = s * 5.2, cz = ZF + 0.3, r0 = 1.9, r1 = 3.7, top = Y0 + h1 + 0.3;
      const pt = (a: number, r: number, y: number): [number, number, number] => [cx + s * Math.sin(a) * r, y, cz + Math.cos(a) * r];
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * (Math.PI / 2), a1 = ((i + 1) / steps) * (Math.PI / 2), y = (top * (i + 1)) / steps, y0 = Math.max(0, y - 1.0);
        T.quad(pt(a0, r0, y), pt(a0, r1, y), pt(a1, r1, y), pt(a1, r0, y));
        T.quad(pt(a0, r0, y0), pt(a0, r1, y0), pt(a0, r1, y), pt(a0, r0, y));
        for (const r of [r0, r1]) T.quad(pt(a0, r, y0), pt(a1, r, y0), pt(a1, r, y), pt(a0, r, y));
        T.quad(pt(a0, r0, y0), pt(a0, r1, y0), pt(a1, r1, y0), pt(a1, r0, y0));
        for (const r of [r0 + 0.04, r1 - 0.04]) {
          R.quad(pt(a0, r, y + 0.72 - top / steps / 2), pt(a1, r, y + 0.72 + top / steps / 2), pt(a1, r, y + 0.92 + top / steps / 2), pt(a0, r, y + 0.92 - top / steps / 2));
          if (i % 2 === 0) R.quad(pt(a0, r, y), pt(a0 + 0.03, r, y), pt(a0 + 0.03, r, y + 0.9), pt(a0, r, y + 0.9));
        }
      }
      T.put(b, white);
      R.put(b, dim);
    });

    // ---- the altar hall across the back, higher, with three pairs of doors and three towers of domes
    const hz1 = c0, hd = hz1 - ZB, hh = 6.2;
    b.box(2 * X, hh, 0.5, white, { at: [0, Y0, ZB + 0.25] });
    b.sym((s) => b.box(0.52, hh - h1, hd, white, { at: [s * (X - 0.25), Y0 + h1, ZB + hd / 2] }));
    b.arcade(2 * X - 1, hh, 3, white, { at: [0, Y0, hz1 - 0.3], t: 0.6, shape: 'cusped', cusps: 3, openH: 4.8, pier: 1.0, spandrel: tint(white, -0.06), boss: gold });
    b.box(2 * X - 1, hh, 0.4, tint(P.saffron, 0.18), { at: [0, Y0, ZB + 3.2] });
    for (const x of [-7.2, 0, 7.2]) {
      b.archway(4.4, 4.6, white, { at: [x, Y0 + 0.5, ZB + 3.52], shape: 'cusped', t: 0.24, open: 2.8, openH: 3.7, blind: P.oak, frame: gold });
      b.box(0.06, 2.6, 0.06, gold, { at: [x, Y0 + 0.5, ZB + 3.6] });
      b.box(4.4, 0.5, 1.1, white, { at: [x, Y0, ZB + 3.9] });
    }
    if (!b.cutaway) b.box(2 * X + 0.2, 0.35, hd + 0.2, dim, { at: [0, Y0 + hh, ZB + hd / 2] });
    else b.box(2 * X + 0.2, 0.35, 3.6, dim, { at: [0, Y0 + hh, ZB + 1.7] });
    b.box(2 * X, 0.9, 0.2, white, { at: [0, Y0 + hh + 0.35, ZB + 0.15] });
    // the domes stand over the altars, at the back, and stay when the hall roof is open
    for (const [x, r] of [[-7.2, 1.45], [0, 1.9], [7.2, 1.45]] as const) {
      b.box(r * 2.3, 1.2, r * 1.75, white, { at: [x, Y0 + hh + 0.35, ZB + 1.8] });
      b.indoDome(r, white, { at: [x, Y0 + hh + 1.55, ZB + 1.8], profile: 'bulb', swell: 0.12, rise: 1.7, drum: { h: r * 0.45, sides: 8 }, finial: 'none', lotus: false, segs: 14, rows: 6 });
    }
    // gilt pots on the four domes
    for (const [x, y, z] of [[0, Y0 + 7.75 + 0.9 + 1.75 * 1.5, ZF - 2], [-7.2, Y0 + hh + 1.55 + 1.45 * 2.15, ZB + 1.8], [0, Y0 + hh + 1.55 + 1.9 * 2.15, ZB + 1.8], [7.2, Y0 + hh + 1.55 + 1.45 * 2.15, ZB + 1.8]])
      pot(b, [x, y, z]);
    b.sym((s) => kiosk(b, 1.7, [s * (X - 1.1), Y0 + h1 + 0.3, ZF - 1.6]));
    b.light([0, Y0 + 0.04, 0], 7, 0xffe6b8);
    b.light([0, Y0 + 0.04, hz1 - 2.6], 5, 0xffd890);
    for (const x of [-7.2, 0, 7.2]) b.box(0.5, 0.35, 0.5, P.windowLit, { at: [x, Y0 + 4.9, hz1 - 2.0], jitter: false });
    b.light([0, 0.07, ZF + 5], 5, 0xffe6b8);

    // ---- the guest house: five storeys with balconies, a concrete frame, water tanks on the roof
    const gx = -8.5, gz = -25.6, gw = 33, gd = 9, fh = 3.05;
    b.group({ at: [gx, 0, gz] }, () => {
      b.box(gw, fh * 5, gd, P.dholpurBeige);
      const slab = new Tri(), rail = new Tri(), win = new Tri(), door = new Tri(), fin = new Tri();
      const bays = 9, bw = gw / bays;
      for (let f = 0; f < 5; f++) {
        const y = f * fh;
        if (f) {
          slab.box(-gw / 2, gw / 2, y - 0.2, y, gd / 2, gd / 2 + 1.25, true);
          rail.box(-gw / 2, gw / 2, y + 0.2, y + 0.85, gd / 2 + 1.15, gd / 2 + 1.23, true);
        }
        slab.box(-gw / 2 - 0.05, gw / 2 + 0.05, y - 0.2, y, -gd / 2 - 0.08, -gd / 2);
        for (let i = 0; i < bays; i++) {
          const x = -gw / 2 + (i + 0.5) * bw;
          door.quad([x - 1.1, y, gd / 2 + 0.03], [x - 0.25, y, gd / 2 + 0.03], [x - 0.25, y + 2.1, gd / 2 + 0.03], [x - 1.1, y + 2.1, gd / 2 + 0.03]);
          win.quad([x + 0.05, y + 0.9, gd / 2 + 0.03], [x + 1.25, y + 0.9, gd / 2 + 0.03], [x + 1.25, y + 2.1, gd / 2 + 0.03], [x + 0.05, y + 2.1, gd / 2 + 0.03]);
          win.quad([x + 0.6, y + 1.0, -gd / 2 - 0.03], [x - 0.6, y + 1.0, -gd / 2 - 0.03], [x - 0.6, y + 2.1, -gd / 2 - 0.03], [x + 0.6, y + 2.1, -gd / 2 - 0.03]);
        }
        for (const s of [-1, 1]) for (const z of [-2.2, 2.2]) {
          const xx = s * (gw / 2 + 0.03);
          win.quad([xx, y + 1.0, z + 0.6 * s], [xx, y + 1.0, z - 0.6 * s], [xx, y + 2.1, z - 0.6 * s], [xx, y + 2.1, z + 0.6 * s]);
        }
      }
      for (let i = 0; i <= bays; i++) fin.box(-gw / 2 + i * bw - 0.1, -gw / 2 + i * bw + 0.1, 0, fh * 5, gd / 2, gd / 2 + 1.25);
      slab.box(-gw / 2 - 0.1, gw / 2 + 0.1, fh * 5, fh * 5 + 0.2, -gd / 2 - 0.1, gd / 2 + 1.35, true);
      fin.box(-gw / 2, gw / 2, fh * 5 + 0.2, fh * 5 + 1.0, gd / 2 + 1.15, gd / 2 + 1.3);
      fin.box(-gw / 2, gw / 2, fh * 5 + 0.2, fh * 5 + 1.0, -gd / 2, -gd / 2 + 0.15);
      for (const s of [-1, 1]) fin.box(s * (gw / 2 - 0.08) - 0.08, s * (gw / 2 - 0.08) + 0.08, fh * 5 + 0.2, fh * 5 + 1.0, -gd / 2, gd / 2 + 1.2);
      slab.put(b, P.rccGrey);
      rail.put(b, tint(P.sikriRed, 0.06));
      win.put(b, P.windowDark, { jitter: false });
      door.put(b, P.lacquerBrown);
      fin.put(b, P.cream);
      b.box(4, 2.8, 4, P.dholpurBeige, { at: [-6, fh * 5 + 0.2, -1.6] });
      b.box(3.4, 1.5, 2.4, P.rccGrey, { at: [4, fh * 5 + 0.2, -2] }); // the concrete water tank of the 1970s
      b.collider(gw, gd + 1.2, { at: [gx, 0, gz + 0.6] });
    });

    // ---- the school on the left, two storeys with an open gallery; the restaurant on the right
    b.group({ at: [-20.6, 0, -4.4], rotY: Math.PI / 2 }, () => {
      const w = 22, d = 8;
      b.box(w, 6.4, d - 2, P.limewash, { at: [0, 0, -1] });
      const T = new Tri(), C = new Tri(), W = new Tri();
      T.box(-w / 2, w / 2, 3.1, 3.3, d / 2 - 2, d / 2, true);
      T.box(-w / 2 - 0.2, w / 2 + 0.2, 6.4, 6.6, -d / 2 - 0.2, d / 2 + 0.2, true);
      T.box(-w / 2, w / 2, 3.3, 4.1, d / 2 - 0.12, d / 2);
      for (const x of linspace(8, -w / 2 + 0.15, w / 2 - 0.15)) C.box(x - 0.14, x + 0.14, 0, 6.4, d / 2 - 0.3, d / 2 - 0.02);
      for (const y of [0, 3.3]) for (let i = 0; i < 7; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / 7;
        W.quad([x - 1.1, y + 0.05, d / 2 - 1.96], [x - 0.2, y + 0.05, d / 2 - 1.96], [x - 0.2, y + 2.1, d / 2 - 1.96], [x - 1.1, y + 2.1, d / 2 - 1.96]);
        W.quad([x + 0.1, y + 0.9, d / 2 - 1.96], [x + 1.2, y + 0.9, d / 2 - 1.96], [x + 1.2, y + 2.1, d / 2 - 1.96], [x + 0.1, y + 2.1, d / 2 - 1.96]);
        W.quad([x + 0.7, y + 1.0, -d / 2 - 0.03], [x - 0.7, y + 1.0, -d / 2 - 0.03], [x - 0.7, y + 2.1, -d / 2 - 0.03], [x + 0.7, y + 2.1, -d / 2 - 0.03]);
      }
      T.put(b, P.rccGrey);
      C.put(b, P.cream);
      W.put(b, P.windowDark, { jitter: false });
    });
    b.collider(22, 8, { at: [-20.6, 0, -4.4], rotY: Math.PI / 2 });
    b.group({ at: [21.2, 0, 3], rotY: -Math.PI / 2 }, () => {
      const w = 15, d = 8.4;
      b.box(w, 4, d, P.distemperPink);
      b.box(w + 0.8, 0.28, d + 1.8, P.rccGrey, { at: [0, 4, 0.5] });
      const V = new Tri(), G = new Tri();
      for (let i = 0; i <= 4; i++) V.box(-7 + i * 3.5 - 0.3, -7 + i * 3.5 + 0.3, 0, 3.4, d / 2, d / 2 + 0.22);
      V.box(-7.3, 7.3, 2.7, 3.4, d / 2, d / 2 + 0.22, true);
      G.quad([-7, 0, d / 2 + 0.03], [7, 0, d / 2 + 0.03], [7, 2.7, d / 2 + 0.03], [-7, 2.7, d / 2 + 0.03]);
      V.put(b, P.cream);
      G.put(b, P.windowDark, { jitter: false });
      for (const x of [-4.6, 0, 4.6]) b.window(1.6, 1.3, { at: [x, 1.2, -d / 2], facing: '-z', frame: P.cream });
      b.sym((s) => b.window(1.6, 1.3, { at: [s * (w / 2), 1.2, 0], facing: s > 0 ? '+x' : '-x', frame: P.cream }));
      b.collider(w, d, { at: [21.2, 0, 3], rotY: -Math.PI / 2 });
    });
    // trees and lamps in the forecourt
    b.tree(6, { at: [23.6, 0, 14.4] });
    b.tree(5.6, { at: [-23.6, 0, 10.4] });
    b.tree(5, { at: [24, 0, 27.4] });
    for (const x of [-8, 8]) {
      b.cyl(0.06, 3.2, P.castIron, { at: [x, 0.06, 26.8], segs: 5 });
      b.sphere(0.22, P.windowLit, { at: [x, 3.4, 26.8], segs: 6 });
      b.light([x, 0.08, 26.8], 4.5, 0xfff0d0);
    }
    b.collider(0.6, ZF - ZB, { at: [X - 0.25, 0, (ZF + ZB) / 2] });
    b.collider(0.6, ZF - ZB, { at: [-X + 0.25, 0, (ZF + ZB) / 2] });
    b.collider(2 * X, 3.4, { at: [0, 0, ZB + 1.7] });

    // ---- the later pieces last
    const J = { jitter: false };
    b.group({ at: [-18.6, 0, 22.2] }, () => {
      if (!b.since(1984)) {
        b.box(12, 0.1, 11, P.grass, J); // a garden; the grave is in it from 1977
        b.lasting(() => {
          b.blob(0.8, P.leafDark, { at: [-3, 0.5, 2], detail: 0, ...J });
          b.blob(0.8, P.leafDark, { at: [3, 0.5, 2], detail: 0, ...J });
        });
        return;
      }
      // the memorial: an eight-sided marble hall under a dome, four small ones round it
      b.box(12.4, 0.9, 11.6, white, J);
      b.stairs(3.2, 0.9, 1.4, 5, dim, { at: [0, 0, 6.5], ...J });
      b.cyl(4.6, 5.0, white, { at: [0, 0.9, 0], segs: 8, rotY: Math.PI / 8, ...J });
      const ap = 4.6 * Math.cos(Math.PI / 8);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        if (k % 2) {
          b.panel(1.6, 3.1, P.windowDark, { at: [Math.sin(a) * (ap + 0.02), 2.7, Math.cos(a) * (ap + 0.02)], facing: a, depth: 0.04, ...J });
          continue;
        }
        b.archway(3.1, 4.4, white, { at: [Math.sin(a) * (ap + 0.12), 0.9, Math.cos(a) * (ap + 0.12)], facing: a, t: 0.24, shape: 'cusped', open: 1.7, openH: 3.5, blind: k ? P.windowDark : P.oak, frame: true, ...J });
      }
      b.cyl(5.1, 0.3, dim, { at: [0, 5.9, 0], segs: 8, rotY: Math.PI / 8, ...J });
      b.indoDome(3.5, white, { at: [0, 6.2, 0], profile: 'bulb', swell: 0.12, drum: { h: 1.3, sides: 8 }, finial: 'none', lotus: false, segs: 18, rows: 7, ...J });
      for (const x of [-1, 1]) for (const z of [-1, 1]) kiosk(b, 1.9, [x * 5.0, 0.9, z * 4.6], J);
      pot(b, [0, 6.2 + 1.3 + 3.5 * 1.5, 0], J);
      b.light([0, 0.92, 5.2], 4, 0xfff0d0);
      b.collider(9, 9, { at: [-18.6, 0, 22.2] });
    });
    if (b.since(2005)) {
      b.group({ at: [17.8, 0, -23] }, () => {
        const w = 14.5, d = 14, f = 3.1, k = 8;
        b.box(w, f * k, d, P.cream, J);
        const B = new Tri(), Wn = new Tri();
        for (let i = 0; i < k; i++) {
          B.box(-w / 2 - 0.12, w / 2 + 0.12, i * f + f - 0.35, i * f + f, -d / 2 - 0.12, d / 2 + 0.12, true);
          const y0 = i * f + 0.8, y1 = i * f + 2.4;
          for (const u of [-4.8, -1.6, 1.6, 4.8]) {
            for (const s of [-1, 1]) {
              Wn.quad([u - 0.9 * s, y0, s * (d / 2 + 0.04)], [u + 0.9 * s, y0, s * (d / 2 + 0.04)], [u + 0.9 * s, y1, s * (d / 2 + 0.04)], [u - 0.9 * s, y1, s * (d / 2 + 0.04)]);
              Wn.quad([s * (w / 2 + 0.04), y0, u + 0.9 * s], [s * (w / 2 + 0.04), y0, u - 0.9 * s], [s * (w / 2 + 0.04), y1, u - 0.9 * s], [s * (w / 2 + 0.04), y1, u + 0.9 * s]);
            }
          }
        }
        B.put(b, P.claddingRed, J);
        Wn.put(b, P.windowDark, J);
        b.box(w - 4, 2.6, d - 6, P.cream, { at: [0, f * k, -1], ...J });
        for (const x of [-5.4, 5.4]) b.indoDome(1.0, white, { at: [x, f * k, 5], profile: 'bulb', drum: 0.6, finial: 'none', lotus: false, segs: 10, rows: 5, ...J });
        for (const [x, z] of [[-5.4, -4.8], [-3.6, -5]]) b.cyl(0.75, 1.7, P.sintexBlack, { at: [x, f * k, z], segs: 10, ...J });
        b.collider(w, d, { at: [17.8, 0, -23] });
      });
      // the security gate: a shelter with two walk-through frames and a table for bags
      b.group({ at: [0, 0, 28] }, () => {
        b.box(8.4, 0.18, 3.0, P.giSheet, { at: [0, 3.0, 0], ...J });
        for (const x of [-4, 4]) for (const z of [-1.3, 1.3]) b.box(0.1, 3.0, 0.1, P.steel, { at: [x, 0, z], ...J });
        for (const x of [-1.6, 1.6]) {
          for (const s of [-1, 1]) b.box(0.16, 2.2, 0.55, P.cladGrey, { at: [x + s * 0.5, 0.06, 0], ...J });
          b.box(1.16, 0.25, 0.55, P.cladGrey, { at: [x, 2.26, 0], ...J });
        }
        b.loose(() => b.box(1.6, 0.85, 0.7, P.stainless, { at: [3.2, 0.06, 0], ...J }));
        b.box(6, 0.07, 0.1, P.windowLit, { at: [0, 2.92, 0], ...J });
        b.light([0, 0.08, 0], 5, 0xe8f0ff);
      });
    }
  },
};
