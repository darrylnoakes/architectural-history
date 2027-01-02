import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, NJ, flowers, fr, road, sacks, type Pt } from './shared';

const W = 8.0, D = 2.6, EAVE = 10.7; // the frame of the arch, and the height of its stone eave
const OPEN = 5.0, CROWN = 8.8;
const CLOTH = mix(P.limewashOld, P.gobarPlaster, 0.4);
const WX = 7.0, WW = 6.0, WD = 3.8, WH = 6.3; // the wings with the shops

export const civicGate: BuildingDef = {
  id: 'civic-gate',
  name: 'Carved arch over the bazaar street',
  style: 'Late Mughal manner, revived under the Raj',
  date: 'c. 1875',
  summary:
    'A gate with nothing to shut and no wall on either side: the municipality built it as an ornament, where the road from the civil station enters the bazaar. ' +
    'It was designed not by the engineers but by Yusuf, the municipal architect, and cut by the town’s own stone carvers, whose usual work was the fronts of temples and rich men’s houses. ' +
    'The arch, begun at the wish of the collector Bradford Hardinge, was named after him; after his death came the cupola and four corner kiosks, and in 1875 the two shops. ' +
    'His successor F. S. Growse held it up as proof that local craftsmen could do better than the Public Works Department, which had thought it necessary to prop the arch with buttresses. The shops were built to hide them.',
  materials: ['carved buff sandstone', 'lime mortar', 'brick behind the stone', 'timber shutters'],
  modelledOn:
    'The Hardinge Arch, or Holi Gate, Mathura, which still stands and is now also called Tilak Dwar. Growse’s Mathura: A District Memoir gives the designer and the cost: Rs 8,617 for the arch, Rs 3,493 for cupola and kiosks, Rs 1,621 for the shops, Rs 13,731 in all. The form follows an engraving and a photograph of the late nineteenth century; heights are estimated from them.',
  influences: ['growse-craft'],
  lookFor: [
    { label: 'Cusped arch', note: 'One lofty opening with a scalloped edge, wide enough for carriages and tall enough for an elephant with a howdah. The form comes from Shah Jahan’s palaces.', at: [0, 8.4, 1.5] },
    { label: 'Flowers in the spandrels', note: 'Every flat surface is cut in shallow scrolls of leaves and blossoms, the speciality of the carvers of Mathura.', at: [2.3, 8.4, 1.5] },
    { label: 'Stone eave (chhajja)', note: 'Thin sloping slabs reach far out on brackets and throw a line of shade across the whole front.', at: [3.4, 10.5, 2.4] },
    { label: 'Cupola', note: 'A ribbed dome over eaves bent like a bow, added after Hardinge died. It was meant to take a clock at some future time.', at: [0, 13.6, 1.5] },
    { label: 'Shops that hide buttresses', note: 'Public works engineers added stepped props of masonry to the arch. In 1875 a small shop in the same style was wrapped round each.', at: [7.0, 1.9, 2.1] },
  ],
  revisions: [
    { year: 1920, note: 'The model hangs an electric lamp in the arch and puts a clock in the cupola, as was intended in the 1870s. The real gate has a clock today; when either came is not known to us.' },
    { year: 1985, note: 'Painted hoardings cover the shop fronts, wires and an old lamp bracket hang from the carving, and exhaust has blackened the stone.' },
    { year: 2015, note: 'In the model the hoardings are taken down, the stone is cleaned and coloured floodlights are set at its foot. The wires stay, and the real gate still had hoardings beside it in recent photographs.' },
  ],
  build(b) {
    const st = P.buffSandstone, light = tint(st, 0.045), deep = tint(st, -0.075), shade = tint(st, -0.12);
    const y1920 = b.since(1920), y1985 = b.since(1985) && !b.since(2015), y2015 = b.since(2015), wires = b.since(1985);
    road(b, 2.5, -14, 14, P.paving);

    // ---- the arch, the same on both faces
    b.archway(W, EAVE, st, { at: [0, 0, 0], t: D, shape: 'cusped', cusps: 13, rise: 2.7, open: OPEN, openH: CROWN, surround: light, both: true });
    for (const yaw of [0, Math.PI]) {
      const f = fr([0, 0, 0], yaw), z = D / 2;
      // raised mouldings: an outer frame, an inner one, and a plinth to each pier
      const R = new Bag();
      for (const s of [1, -1]) {
        const x = (a: number, c: number): Pt => (s > 0 ? [a, c] : [-c, -a]);
        const [o0, o1] = x(3.78, 4.0), [i0, i1] = x(2.92, 3.05);
        R.box(f, o0, o1, 0.9, EAVE - 0.3, z, z + 0.12);
        R.box(f, i0, i1, 0.9, 9.45, z, z + 0.09);
        const [p0, p1] = x(2.52, 4.05);
        R.box(f, p0, p1, 0, 0.9, z, z + 0.16);
      }
      R.box(f, -3.05, 3.05, 9.45, 9.58, z, z + 0.09);
      R.box(f, -4.0, 4.0, 10.18, EAVE - 0.28, z, z + 0.12);
      R.add(b, light);
      const F = new Bag();
      for (const s of [1, -1]) flowers(F, f, s > 0 ? 3.08 : -3.76, s > 0 ? 3.76 : -3.08, 1.0, 9.5, 0.68, { z: z + 0.02 });
      flowers(F, f, -3.74, 3.74, 9.6, 10.16, 0.56, { z: z + 0.02 });
      // the spandrels: only where there is stone between the arch and the inner frame
      const inArch = (px: number, py: number) => {
        const k = Math.min(1, Math.abs(px) / 2.78);
        return py < CROWN - 2.7 + 2.7 * (1 - Math.pow(k, 1.5)) + 0.4;
      };
      flowers(F, f, -2.88, 2.88, 6.2, 9.42, 0.36, { z: z + 0.02, skip: inArch });
      F.add(b, deep);
    }
    // inside the arch: one tall panel on each jamb
    b.sym((s) => b.panel(1.7, 5.0, light, { at: [s * (OPEN / 2), 0.9, 0], facing: s > 0 ? '-x' : '+x', depth: 0.04 }));

    // ---- the eave and the low attic
    b.chhajja(W + 0.1, 1.45, light, { at: [0, EAVE + 0.1, 0], d: D, spacing: 1.0, bracketH: 0.45, drop: 0.42 });
    b.box(W, 0.3, D, st, { at: [0, EAVE, 0], ...NJ });
    b.box(W - 0.5, 0.75, D - 0.3, st, { at: [0, EAVE + 0.3, 0], ...NJ });
    b.box(W - 0.3, 0.14, D - 0.1, light, { at: [0, EAVE + 1.05, 0], ...NJ });
    for (const yaw of [0, Math.PI]) {
      const F = new Bag();
      flowers(F, fr([0, 0, 0], yaw), -3.6, 3.6, EAVE + 0.38, EAVE + 1.0, 0.6, { z: D / 2 - 0.14 });
      F.add(b, deep);
    }
    const top = EAVE + 1.19;

    // ---- the cupola: four arches, bowed eaves, a ribbed dome; and the corner kiosks
    const cw = 2.3, ch = 2.45;
    b.box(cw + 0.4, 0.3, cw + 0.1, light, { at: [0, top, 0], ...NJ });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      b.group({ at: [0, top + 0.3, 0], rotY: a }, () => {
        b.archway(cw, ch, st, { at: [0, 0, cw / 2 - 0.12], t: 0.24, shape: 'round', open: 1.45, openH: 2.1, surround: light });
        // the eave follows the arch
        const n = 8, out: Pt[] = [], inn: Pt[] = [];
        for (let k = 0; k <= n; k++) {
          const t = -1 + (2 * k) / n, y = ch - 0.02 + 0.42 * (1 - t * t) - 0.32;
          out.push([t * (cw / 2 + 0.42), y + 0.12]);
          inn.push([t * (cw / 2 + 0.42), y]);
        }
        b.extrude([...out, ...inn.reverse()], 0.62, light, { at: [0, 0, cw / 2 + 0.22], ...NJ });
      });
    }
    b.indoDome(1.28, st, { at: [0, top + 0.3 + ch - 0.02, 0], profile: 'bulb', swell: 0.1, rise: 1.0, ribs: 12, segs: 24, rows: 5, finial: 'kalash', finialH: 0.95, finialColor: st });
    b.sym((s) => {
      for (const z of [-0.75, 0.75]) b.chhatri(0.95, 2.1, light, { at: [s * 3.05, top, z], domeColor: st, finialColor: st, post: 0.13, eave: 0.18 });
    });

    // ---- the wings: a shop below, a shuttered window above, front and back
    b.sym((s) => {
      const x = s * WX;
      const x0 = -WW / 2, x1 = WW / 2;
      b.box(WW, 2.9, 0.3, tint(st, -0.02), { at: [x, 0, 0], ...NJ }); // the wall between the front shop and the back store
      for (const k of [-1, 1]) b.box(1.35, 2.9, WD - 0.5, st, { at: [x + k * (WW / 2 - 0.675), 0, 0], ...NJ });
      b.box(WW, WH - 2.9, WD - 0.5, st, { at: [x, 2.9, 0], ...NJ });
      for (const yaw of [0, Math.PI]) {
        b.archway(WW, 3.5, st, { at: [x, 0, (yaw ? -1 : 1) * (WD / 2 - 0.15)], facing: yaw ? '-z' : '+z', t: 0.3, shape: 'round', open: 2.7, openH: 2.75, surround: light, frame: true });
        const f = fr([x, 0, 0], yaw), z = WD / 2;
        b.group({ at: [x, 0, 0], rotY: yaw }, () => {
          b.chhajja(WW, 0.55, light, { at: [0, 3.72, z - 0.05], spacing: 1.0, bracketH: 0.3 });
          b.archway(WW, WH - 3.5, st, { at: [0, 3.5, z - 0.15], t: 0.3, shape: 'segmental', open: 2.6, openH: 2.1, blind: deep, surround: light });
          b.panel(1.0, 1.65, light, { at: [0, 3.75, z - 0.2], facing: '+z', depth: 0.1 });
          b.sym((k) => b.panel(0.38, 1.45, P.doorGreen, { at: [k * 0.205, 3.82, z - 0.09], facing: '+z', depth: 0.05 }));
        });
        const F = new Bag();
        for (const k of [-1, 1]) {
          flowers(F, f, k > 0 ? 1.62 : -2.88, k > 0 ? 2.88 : -1.62, 0.8, 3.3, 0.8, { z: z + 0.02 });
          flowers(F, f, k > 0 ? 1.62 : -2.88, k > 0 ? 2.88 : -1.62, 3.95, 5.7, 0.8, { z: z + 0.02 });
        }
        F.add(b, deep);
        const Q = new Bag();
        Q.box(f, x0, x1, 5.78, 5.9, z, z + 0.1);
        Q.box(f, x0 - 0.06, x1 + 0.06, WH - 0.05, WH + 0.12, z - 0.3, z + 0.14);
        Q.add(b, light);
      }
      b.box(0.3, WH + 0.1, WD, st, { at: [x + s * (WW / 2 - 0.15), 0, 0], ...NJ });
      b.box(WW + 0.1, 0.5, WD, light, { at: [x, WH, 0], ...NJ });
      // what the shop sells: a counter board, baskets and brass
      b.box(2.6, 0.55, 1.5, deep, { at: [x, 0, 0.95], ...NJ });
      if (s > 0) b.loose(() => { for (let i = 0; i < 6; i++) b.lathe([[0.08, 0], [0.17, 0.1], [0.15, 0.2], [0.08, 0.25], [0.12, 0.31]], P.kalashGold, { at: [x - 1.0 + (i % 3) * 0.75, 0.55, 0.75 + (i > 2 ? 0.45 : 0)], segs: 7, ...NJ }); });
      else sacks(b, [x - 0.8, 0.5, 0.8], 5, P.saffron);
      b.panel(1.15, 2.0, P.oakDark, { at: [x, 0.05, -0.15], facing: '-z' });
    });
    // cloth awnings over the shops, as in the engraving
    b.loose(() => {
      b.sym((s) => {
        b.shed(3.6, 1.7, 0.7, s > 0 ? CLOTH : tint(CLOTH, -0.06), { at: [s * WX, 2.55, WD / 2 + 0.85], high: '-z', ...NJ });
        for (const k of [-1, 1]) b.box(0.06, 2.6, 0.06, P.oakDark, { at: [s * WX + k * 1.7, 0, WD / 2 + 1.62], ...NJ });
      });
    });

    // ---- lamps: oil on brackets at first, then electricity
    if (!y1920) {
      b.sym((s) => {
        const z = D / 2 + 0.5;
        b.box(0.05, 0.05, 0.55, P.castIron, { at: [s * 3.4, 3.55, D / 2 + 0.28], ...NJ });
        b.cyl(0.12, 0.34, P.windowLit, { at: [s * 3.4, 3.2, z], rTop: 0.18, segs: 4, ...NJ });
        b.cone(0.22, 0.16, P.castIron, { at: [s * 3.4, 3.54, z], segs: 4, ...NJ });
        b.light([s * 3.4, 0.03, z + 0.4], 3.6, 0xffa050);
      });
    } else {
      for (const [y, yaw] of [[0, 0], [0, Math.PI]] as Pt[]) b.group({ at: [0, y, 0], rotY: yaw }, () => {
        b.panel(1.3, 0, P.makranaAged, { at: [0, top + 1.0, cw / 2], facing: '+z', shape: 'circle', depth: 0.06, glow: y2015 });
        b.box(0.06, 0.5, 0.04, P.black, { at: [0, top + 1.62, cw / 2 + 0.08], ...NJ });
        b.box(0.36, 0.06, 0.04, P.black, { at: [0.15, top + 1.62, cw / 2 + 0.08], ...NJ });
      });
      b.box(0.03, 1.9, 0.03, P.castIron, { at: [0, CROWN - 2.0, 0], ...NJ });
      b.cone(0.42, 0.2, P.castIron, { at: [0, CROWN - 2.1, 0], segs: 8, ...NJ });
      b.sphere(0.16, P.windowLit, { at: [0, CROWN - 2.16, 0], segs: 6, ...NJ });
      b.light([0, 0.04, 0], 6, 0xffdca0);
    }
    if (wires) {
      b.cyl(0.11, 8.6, P.rccGrey, { at: [11.2, 0, 3.0], rTop: 0.08, segs: 6, ...NJ });
      b.box(1.6, 0.1, 0.1, P.steel, { at: [11.2, 8.0, 3.0], ...NJ });
      for (const [k, dy] of [[0.7, 0], [0, -0.3], [-0.7, -0.15]] as Pt[]) {
        b.beam([11.2 + k, 8.1, 3.0], [4.0, 7.0 + dy, 1.5], 0.035, 0.035, P.black, NJ);
        b.beam([4.0, 7.0 + dy, 1.5], [-10.0, 6.8 + dy * 0.6, 2.05], 0.035, 0.035, P.black, NJ);
      }
      b.box(0.5, 0.7, 0.3, P.steel, { at: [11.2, 4.6, 3.2], ...NJ });
    }
    if (y1985) {
      const board = (x: number, y: number, w: number, h: number, c: number, c2: number, z = WD / 2 + 0.65) => {
        b.box(w, h, 0.1, c, { at: [x, y, z], ...NJ });
        b.box(w * 0.7, h * 0.22, 0.03, c2, { at: [x - w * 0.08, y + h * 0.55, z + 0.06], ...NJ });
        b.box(w * 0.45, h * 0.12, 0.03, c2, { at: [x - w * 0.16, y + h * 0.25, z + 0.06], ...NJ });
      };
      board(7.0, 4.05, 5.4, 1.9, P.hoardingYellow, P.hoardingRed);
      board(-5.9, 3.95, 3.3, 1.3, P.hoardingRed, P.white);
      board(-8.7, 4.4, 2.2, 2.6, P.tarpBlue, P.hoardingYellow);
      board(-7.2, 5.5, 5.0, 1.1, P.white, P.tarpBlue, -(WD / 2 + 0.12));
      const G = new Bag();
      for (const yaw of [0, Math.PI]) {
        const f = fr([0, 0, 0], yaw);
        for (const x of [-3.9, -3.5, -2.7, -1.6, -0.5, 0.8, 1.9, 2.9, 3.6]) G.tri(f(x - 0.22, 10.2, D / 2 + 0.135), f(x + 0.24, 10.2, D / 2 + 0.135), f(x + 0.03, 9.0 - (Math.abs(x) > 2.8 ? 2.4 : 0), D / 2 + 0.135));
      }
      G.add(b, mix(shade, P.asphalt, 0.45));
    }
    if (y2015) {
      const cols: number[] = [0xff5fa0, 0x5f8cff, 0x5fd08a, 0xffa040];
      for (const [i, [x, z]] of ([[-3.4, 3.0], [3.4, 3.0], [-3.4, -3.0], [3.4, -3.0]] as Pt[]).entries()) {
        b.box(0.5, 0.35, 0.3, P.black, { at: [x, 0.08, z], ...NJ });
        b.box(0.42, 0.24, 0.05, cols[i], { at: [x, 0.14, z - Math.sign(z) * 0.17], glow: true, ...NJ });
        b.light([x, 0.06, z - Math.sign(z) * 0.8], 3.6, cols[i]);
      }
      for (const yaw of [0, Math.PI]) {
        const L = new Bag(), f = fr([0, 0, 0], yaw);
        L.box(f, -4.0, 4.0, EAVE - 0.34, EAVE - 0.28, D / 2 + 0.12, D / 2 + 0.18);
        L.add(b, 0xffb060, { glow: true });
      }
    }

    // ---- walking: the piers and wings are solid, the street is clear
    b.sym((s) => b.collider(7.5, WD + 0.2, { at: [s * (OPEN / 2 + 3.75), 0, 0] }));
  },
};
