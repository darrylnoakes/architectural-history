import { P, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { PLOT, bicycle, canalStrip, strokes } from './shared';

/*
 * The state department store of the 1950s: four rendered storeys, symmetrical about a taller entrance
 * bay with a red star, plate glass along the street, a slogan band along the parapet, bicycles in
 * racks outside. Revision 1988: the front faced in white tile, blue glass in the windows, a neon
 * sign on the roof, the slogan gone (all built last, so the rest of the model stays put).
 */

const ZF = 8.2;
const ZB = -3.4;
const W = PLOT.W - 0.3;
const G = 5.0; // the sales floor
const F = 3.8; // the upper floors
const TOP = G + 3 * F; // 16.4
const CB = 7.0; // the central bay

/** The windows of the front above the sales floor: [x, y, w, h] of each opening. */
function frontWindows(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let f = 0; f < 3; f++) {
    const y = G + f * F + 0.9;
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) out.push([s * (CB / 2 + 1.5 + k * 2.6), y, 1.8, 2.2]);
  }
  out.push([0, G + 0.6, 3.6, 3 * F - 1.0]); // the tall window of the stair hall
  return out;
}

export const stateStore: BuildingDef = {
  id: 'state-store',
  name: 'State department store',
  style: 'Early People’s Republic',
  date: '1956',
  summary:
    'In 1956 private trade was taken into joint state-private ownership, and in many towns the chief shops were gathered into a state department store (baihuo dalou) on the main street. ' +
    'It is four storeys of brick and concrete, rendered, and strictly symmetrical, with plate glass along the sales floor, a taller entrance bay carrying a red star, and a band of slogan along the parapet; there is no curved roof, the "big roof" having just been condemned as waste in 1955. ' +
    'Many goods were rationed and bought with coupons, and people came by bicycle.',
  materials: ['brick', 'reinforced concrete', 'cement render', 'plate glass', 'steel windows'],
  revisions: [
    {
      year: 1988,
      note: 'In the reform years the store was modernised: the front faced in white ceramic tile, the windows reglazed with blue glass, a neon sign put up on the roof, and the slogan band taken down.',
    },
  ],
  lookFor: [
    { label: 'Red star', note: 'The star of the People’s Republic on top of the entrance bay.', at: [0, TOP + 3.6, ZF + 0.6] },
    { label: 'Slogan band', note: 'A red band along the parapet carried a slogan in large white characters; here abstract strokes stand for them.', at: [-7.5, TOP + 0.6, ZF + 0.3] },
    { label: 'Plate-glass shop windows', note: 'The sales floor shows its goods behind big panes of plate glass.', at: [-7.5, 2.4, ZF + 0.3] },
    { label: 'Symmetrical front', note: 'Two equal wings either side of a taller entrance bay with a tall stair window: the official manner of the 1950s, without a curved roof.', at: [0, 9.0, ZF + 0.6] },
    { label: 'Bicycles', note: 'Racks of bicycles on the pavement: the way most people came to town until the 1990s.', at: [7.0, 1.0, ZF + 1.6] },
  ],
  influences: ['soviet-model'],
  build(b) {
    const stepX = b.variant === 0 ? 7 : b.range(-8, 8);
    canalStrip(b, P.jinshanGranite, stepX);

    const render = b.pick([P.cementRender, tint(P.cementRender, 0.04), P.shanghaiPlaster]);
    const trim = tint(render, 0.07);
    const steel = P.castIron;
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;

    // ---- the body, the taller entrance bay standing a little forward, flat roofs behind parapets
    b.box(W, TOP, D - 0.4, render, { at: [0, 0, zc - 0.2] });
    b.box(W, TOP - G, 0.4, render, { at: [0, G, ZF - 0.2] });
    b.box(CB, TOP + 2.0 - G, 0.5, trim, { at: [0, G, ZF + 0.25] });
    b.box(W, 0.1, D - 0.6, P.concreteDark, { at: [0, TOP, zc] });
    for (const s of [-1, 1]) b.box(0.3, 1.1, D, render, { at: [s * (W / 2 - 0.15), TOP, zc] });
    b.box(W, 1.1, 0.3, render, { at: [0, TOP, ZB + 0.15] });
    b.box(W, 1.1, 0.3, render, { at: [0, TOP, ZF - 0.15] });
    b.box(W + 0.3, 0.25, 0.6, trim, { at: [0, TOP - 0.25, ZF] });
    b.box(CB + 0.3, 0.3, 0.8, trim, { at: [0, TOP + 2.0, ZF + 0.25] });
    b.box(CB - 2.4, 2.4, 0.4, trim, { at: [0, TOP + 2.3, ZF + 0.25] });
    b.box(CB - 2.2, 0.2, 0.6, trim, { at: [0, TOP + 4.7, ZF + 0.25] });
    // the star
    const star: [number, number][] = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const r = k % 2 ? 0.42 : 1.0;
      star.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
    b.extrude(star, 0.2, P.sloganRed, { at: [0, TOP + 3.5, ZF + 0.55] });
    // floor bands on the wings, a plinth
    for (let f = 1; f <= 3; f++) b.box(W, 0.18, 0.1, trim, { at: [0, G + f * F - 0.2, ZF + 0.03] });
    b.box(W, 0.6, 0.12, P.concreteDark, { at: [0, 0, ZF + 0.02] });

    // ---- the windows: steel casements on the wings, a tall glazed stair window in the middle
    // (from 1988 they are replaced by blue glass in aluminium frames, built with the tile skin below)
    if (!b.since(1988)) {
      for (const [x, y, w, h] of frontWindows()) b.window(w, h, { at: [x, y, x === 0 ? ZF + 0.5 : ZF], frame: steel, bars: x === 0 ? [3, 8] : [2, 3] });
    }
    // the sales floor: plate glass between piers, the doors under a canopy
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const x = s * (CB / 2 + 1.5 + k * 2.6);
        b.box(2.3, G - 1.6, 0.08, P.glassDark, { at: [x, 0.6, ZF - 0.05], mat: 'glass' });
        b.box(0.5, G, 0.3, trim, { at: [x + 1.3 * s, 0, ZF - 0.05] });
      }
      b.box(0.5, G, 0.3, trim, { at: [s * (CB / 2 + 0.2), 0, ZF - 0.05] });
    }
    b.box(W, 0.6, 0.12, P.concreteDark, { at: [0, G - 1.0, ZF + 0.02] });
    for (const dx of [-1.6, 0, 1.6]) b.box(1.4, 2.6, 0.06, P.glassDark, { at: [dx, 0.3, ZF + 0.5], mat: 'glass' });
    b.box(CB - 0.4, 0.3, 0.1, P.windowDark, { at: [0, 2.9, ZF + 0.5] });
    b.box(CB + 0.4, 0.25, 2.2, trim, { at: [0, 3.9, ZF + 1.5] });
    b.box(CB - 0.6, 0.3, 1.4, P.jinshanGranite, { at: [0, 0, ZF + 1.2] });
    // ---- the back: plain windows, a loading door, a water tank on the roof
    for (const x of [-10, -6, -2, 2, 6, 10]) {
      for (let f = 0; f < 4; f++) b.window(1.4, 1.6, { at: [x, (f === 0 ? 1.4 : G + (f - 1) * F + 1.0), ZB], facing: '-z', frame: steel, bars: [2, 2] });
    }
    b.panel(2.6, 3.0, steel, { at: [0, 0, ZB], facing: '-z', depth: 0.1 });
    b.box(3.0, 2.2, 2.4, P.concrete, { at: [-7, TOP, ZB + 2.0] });
    b.box(2.0, 2.8, 2.4, render, { at: [7, TOP, ZB + 2.0] });

    // ---- the pavement and the bicycle racks
    b.box(W, 0.14, 2.6, P.concrete, { at: [0, 0, ZF + 1.3], jitter: false });
    b.box(W, 0.16, 0.25, P.jinshanGranite, { at: [0, 0, ZF + 2.48], jitter: false });
    for (const s of [-1, 1]) {
      const x0 = s * 7.5;
      b.box(5.4, 0.06, 0.06, steel, { at: [x0, 0.5, ZF + 1.0] });
      for (const dx of [-2.6, 2.6]) b.box(0.06, 0.56, 0.06, steel, { at: [x0 + dx, 0.14, ZF + 1.0] });
      const n = b.variant === 0 ? 6 : 3 + Math.floor(b.rand() * 4);
      for (let k = 0; k < n; k++) {
        const at: Vec3 = [x0 - 2.2 + k * 0.85, 0.14, ZF + 1.25];
        bicycle(b, at, -Math.PI / 2, b.pick([P.black, P.black, P.doorGreen, P.doorBlue]));
      }
    }

    // ================================================================ as altered (built last)
    if (!b.since(1988)) {
      // the slogan band along the parapet of the wings, white strokes on red
      for (const s of [-1, 1]) {
        const x = s * (CB / 2 + (W / 2 - CB / 2) / 2);
        const lw = W / 2 - CB / 2 - 0.6;
        b.box(lw, 0.9, 0.06, P.sloganRed, { at: [x, TOP + 0.1, ZF + 0.02], jitter: false });
        strokes(b, lw - 0.4, 0.75, P.white, { at: [x, TOP + 0.18, ZF + 0.06], n: 5 });
      }
    } else {
      // the white tile skin over the upper front, with the openings left
      const wing = (s: number) => {
        const x0 = s > 0 ? CB / 2 : -W / 2;
        const x1 = s > 0 ? W / 2 : -CB / 2;
        const holes = frontWindows()
          .filter(([x]) => x !== 0 && Math.sign(x) === s)
          .map(([x, y, w, h]) => [
            [x - w / 2, y - G],
            [x + w / 2, y - G],
            [x + w / 2, y - G + h],
            [x - w / 2, y - G + h],
          ] as [number, number][]);
        b.extrude(
          [
            [x0, 0],
            [x1, 0],
            [x1, TOP - G + 1.1],
            [x0, TOP - G + 1.1],
          ],
          0.06,
          P.tileWhite,
          { at: [0, G, ZF + 0.12], holes, jitter: false },
        );
      };
      wing(-1);
      wing(1);
      b.box(CB + 0.04, TOP + 2.0 - G, 0.06, P.tileWhite, { at: [0, G, ZF + 0.53], jitter: false });
      for (const [x, y, w, h] of frontWindows()) {
        b.window(w, h, { at: [x, y, x === 0 ? ZF + 0.56 : ZF + 0.1], frame: P.tileWhite, glass: P.glassBlue, border: 0.06, bars: x === 0 ? [3, 4] : [2, 1] });
      }
      // the neon sign on its steel frame along the roof
      for (const s of [-1, 1]) {
        const x = s * (CB / 2 + (W / 2 - CB / 2) / 2);
        b.box(7.8, 0.1, 0.1, steel, { at: [x, TOP + 1.1, ZF - 0.62], jitter: false });
        for (const dx of [-3.8, 3.8]) b.box(0.1, 1.9, 0.1, steel, { at: [x + dx, TOP + 1.1, ZF - 0.62], jitter: false });
        b.box(7.6, 1.5, 0.08, P.lacquerBlack, { at: [x, TOP + 1.3, ZF - 0.55], jitter: false });
        strokes(b, 7.0, 1.3, P.neonRed, { at: [x, TOP + 1.4, ZF - 0.5], n: 4, weight: 0.1 });
        b.box(7.8, 0.06, 0.06, P.neonBlue, { at: [x, TOP + 2.85, ZF - 0.5], jitter: false });
        b.box(7.8, 0.06, 0.06, P.neonBlue, { at: [x, TOP + 1.22, ZF - 0.5], jitter: false });
      }
    }

    b.collider(W, D, { at: [0, 0, zc] });
  },
};
