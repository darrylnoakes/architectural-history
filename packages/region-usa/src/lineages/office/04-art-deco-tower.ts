import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Soup, Face, bays, rects, ribs, sidewalk } from './shared';

// the tower stands on a 22 m square, its front on the street at z = +11
const H = 11;
const BASE = 8.6; // the limestone base: a tall ground floor and a mezzanine
const FL = 3.7; // office storey

/** One stage of the tower: a square with its corners notched by `n`, from y0 up `floors` storeys. */
interface Stage {
  h: number; // half-size
  n: number; // notch at each corner (0 = a plain square)
  y0: number;
  floors: number;
  pitch: number; // pier spacing
}
const SHAFT: Stage = { h: H, n: 3.5, y0: BASE, floors: 17, pitch: 1.5 };
const S1: Stage = { h: 8.5, n: 1.6, y0: SHAFT.y0 + 17 * FL, floors: 2, pitch: 1.5 };
const S2: Stage = { h: 6.2, n: 1.1, y0: S1.y0 + 2 * FL, floors: 2, pitch: 1.4 };
const CROWN = { h: 4.3, y0: S2.y0 + 2 * FL, y1: 94.6 };
const TOP = 98.0;
const top = (s: Stage) => s.y0 + s.floors * FL;

const pierCol = mix(P.brickBuff, P.indianaLimestone, 0.35);
const spandrel = mix(P.castIron, P.bronze, 0.35);
const glass = P.glassDark;
const ornament = mix(spandrel, P.gold, 0.3); // a raised band of cast ornament in each spandrel
const lime = P.indianaLimestone;
const limeDark = tint(lime, -0.1);
const lit = mix(P.windowLit, P.white, 0.25);
const roof = mix(P.asphalt, P.concrete, 0.3);

/** The outline of a notched square, anticlockwise from the front right, as [x, z] points. */
function outline(h: number, n: number): [number, number][] {
  if (n <= 0) return [[-h, h], [h, h], [h, -h], [-h, -h]];
  const m = h - n;
  return [
    [m, h], [m, m], [h, m], [h, -m], [m, -m], [m, -h],
    [-m, -h], [-m, -m], [-h, -m], [-h, m], [-m, m], [-m, h],
  ];
}

/** The walls of an outline as Faces with their lengths (each edge faces outward). */
function walls(pts: [number, number][]): { f: Face; len: number }[] {
  const out: { f: Face; len: number }[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[(i + 1) % pts.length];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    // the outline runs clockwise seen from above, so the outward normal is the direction turned left
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    const nx = -dz;
    const nz = dx;
    const ang = Math.atan2(nx, nz);
    out.push({ f: new Face([(ax + bx) / 2, 0, (az + bz) / 2], ang), len });
  }
  return out;
}

export const artDecoTower: BuildingDef = {
  id: 'art-deco-tower',
  name: 'Art Deco tower',
  style: 'Art Deco skyscraper',
  date: 'c. 1928',
  summary:
    'The tallest building in town belongs not to a bank or a church but to the power company, which sells electricity to the mills and the new houses alike and wants to be seen from every street. ' +
    'Like New York’s towers it steps back as it rises, in the shape New York’s zoning law of 1916 made fashionable, so that light reaches the street; its frame is of the wide-flange steel beams the valley’s mills had rolled since 1908. ' +
    'Pale brick piers run straight up the whole height with dark spandrels between them, the base is of carved limestone, and the crown is lit at night, an advertisement for electric light.',
  materials: ['steel frame', 'buff brick', 'Indiana limestone', 'cast spandrel panels', 'bronze'],
  lookFor: [
    { label: 'Setbacks', note: 'The tower steps in four times near the top, each stage smaller than the one below, like a mountain or a ziggurat.', at: [0, S1.y0 + 4.5, S1.h + 0.4] },
    { label: 'Piers and dark spandrels', note: 'Unbroken pale piers from the base to the top, with the windows and the dark panels between them set back: the eye runs up, not across.', at: [-2.25, 42, H + 0.6] },
    { label: 'Notched corners', note: 'Each corner of the shaft is cut back, giving more corner offices and a crisper silhouette from afar.', at: [H - 1.75, 50, H - 3.1] },
    { label: 'Lit crown', note: 'The top stages are faced with glass and pale stone and floodlit after dark, so the power company’s tower glows over the town.', at: [0, CROWN.y0 + 4.5, CROWN.h + 0.4] },
    { label: 'Limestone reliefs', note: 'Carved panels round the entrance, after the cubist reliefs Alexander Archipenko made for the PPL Building, where gears and fish are thought to stand for water power.', at: [3.9, 6.6, H + 0.4] },
  ],
  modelledOn:
    'The PPL Building, Allentown (Helmle, Corbett and Harrison, 1926 to 1928), 98 m tall and 23 or 24 storeys (sources count them differently), with reliefs by Alexander Archipenko, often lit at night; its silhouette is simplified here into a notched shaft and three setback stages, the reliefs are suggested only, and the plan is generic',
  influences: ['art-deco', 'skyscraper', 'wide-flange-beam'],
  build(b) {
    const S = new Soup(b);
    sidewalk(b, H);

    // ---- the limestone base: a full square, two storeys
    b.box(2 * H, BASE, 2 * H, lime, { at: [0, 0, 0] });
    b.box(2 * H + 0.3, 0.7, 2 * H + 0.3, P.granite, { at: [0, 0, 0], jitter: false });
    b.box(2 * H + 0.4, 0.5, 2 * H + 0.4, limeDark, { at: [0, BASE - 0.5, 0], jitter: false });

    // ---- the stages: body in the spandrel colour, windows, piers, a roof, a parapet with pier tips
    const stage = (s: Stage, parapetPiers: boolean) => {
      const y1 = top(s);
      const m = s.h - s.n;
      S.box(spandrel, -s.h, s.h, s.y0, y1, -m, m, ['bottom', 'top']);
      if (s.n > 0) S.box(spandrel, -m, m, s.y0, y1, -s.h, s.h, ['bottom', 'top']);
      S.quad(roof, [-s.h, y1, -m], [-s.h, y1, m], [s.h, y1, m], [s.h, y1, -m]);
      if (s.n > 0) S.quad(roof, [-m, y1 + 0.005, -s.h], [-m, y1 + 0.005, s.h], [m, y1 + 0.005, s.h], [m, y1 + 0.005, -s.h]);
      for (const { f, len } of walls(outline(s.h, s.n))) {
        const n = Math.max(1, Math.round(len / s.pitch));
        const p = len / n;
        const win: [number, number, number, number][] = [];
        const orn: [number, number, number, number][] = [];
        for (const u of bays(n, len)) {
          for (let k = 0; k < s.floors; k++) {
            win.push([u, s.y0 + k * FL + 0.9, p - 0.72, 2.25]);
            orn.push([u, s.y0 + k * FL + 0.32, p - 0.9, 0.28]);
          }
        }
        rects(S, glass, f, win, 0.03, 'glass');
        rects(S, ornament, f, orn, 0.03);
        const piers: [number, number, number, number, number][] = [];
        const ph = y1 - s.y0 + (parapetPiers ? 1.3 : 0.15);
        for (let i = 0; i <= n; i++) {
          const edge = i === 0 || i === n;
          piers.push([-len / 2 + i * p + (i === 0 ? 0.3 : i === n ? -0.3 : 0), s.y0 - 0.1, edge ? 0.6 : 0.5, ph + (edge ? 0.6 : 0), edge ? 0.32 : 0.26]);
        }
        ribs(S, pierCol, f, piers);
        // a parapet wall between the pier tips
        ribs(S, pierCol, f, [[0, y1, len, 0.9, 0.12]]);
      }
    };
    stage(SHAFT, true);
    stage(S1, true);
    stage(S2, true);
    // the slabs that close the notches over the base, where the notched shaft starts
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      S.box(roof, sx > 0 ? H - SHAFT.n : -H, sx > 0 ? H : -H + SHAFT.n, BASE, BASE + 0.05, sz > 0 ? H - SHAFT.n : -H, sz > 0 ? H : -H + SHAFT.n, ['bottom']);
    }

    // ---- the crown: tall lit slots between piers, a stepped cap, a mast
    const ch = CROWN.h;
    const cy0 = CROWN.y0;
    const cy1 = CROWN.y1;
    S.box(spandrel, -ch, ch, cy0, cy1, -ch, ch, ['bottom', 'top']);
    S.quad(roof, [-ch, cy1, -ch], [-ch, cy1, ch], [ch, cy1, ch], [ch, cy1, -ch]);
    for (const { f, len } of walls(outline(ch, 0))) {
      const n = 5;
      const p = len / n;
      const slots: [number, number, number, number][] = [];
      for (const u of bays(n, len)) slots.push([u, cy0 + 0.8, p - 0.6, cy1 - cy0 - 1.8]);
      rects(S, lit, f, slots, 0.03);
      const piers: [number, number, number, number, number][] = [];
      for (let i = 0; i <= n; i++) piers.push([-len / 2 + i * p + (i === 0 ? 0.3 : i === n ? -0.3 : 0), cy0 - 0.1, 0.55, cy1 - cy0 + 1.4 + (i % 2 === 0 ? 0.8 : 0), 0.3]);
      ribs(S, pierCol, f, piers);
      // a chevron over the middle slot
      const c = f.p(0, cy1 - 0.7, 0.32);
      S.tri(pierCol, f.p(-1.4, cy1 - 1.2, 0.32), f.p(1.4, cy1 - 1.2, 0.32), c);
    }
    // the cap: two smaller steps of stone and a lantern, then the mast
    S.box(pierCol, -3.3, 3.3, cy1, cy1 + 1.2, -3.3, 3.3, ['bottom']);
    S.box(pierCol, -2.3, 2.3, cy1 + 1.2, cy1 + 2.3, -2.3, 2.3, ['bottom']);
    S.box(lit, -1.3, 1.3, cy1 + 2.3, TOP - 0.6, -1.3, 1.3, ['bottom']);
    for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) S.box(pierCol, x - 0.25, x + 0.25, cy1 + 2.3, TOP, z - 0.25, z + 0.25, ['bottom']);
    S.box(pierCol, -1.6, 1.6, TOP - 0.6, TOP, -1.6, 1.6, ['bottom']);
    b.cyl(0.08, 6, P.steel, { at: [0, TOP, 0], segs: 5, rTop: 0.04 });
    b.sphere(0.25, P.neonRed, { at: [0, TOP + 6.1, 0], segs: 6 });

    // ---- floodlights on the setback roofs, aimed up at the crown
    for (const [y, r] of [[top(S1) + 0.05, S2.h + 1.0], [top(S2) + 0.05, ch + 0.9]] as [number, number][]) {
      for (const a of [0, 1, 2, 3]) {
        const ang = (a * Math.PI) / 2;
        for (const off of [-1.8, 1.8]) {
          const x = Math.sin(ang) * r + Math.cos(ang) * off;
          const z = Math.cos(ang) * r - Math.sin(ang) * off;
          b.box(0.5, 0.45, 0.5, P.castIron, { at: [x, y, z], jitter: false });
          b.box(0.42, 0.1, 0.42, P.windowLit, { at: [x, y + 0.45, z], jitter: false });
        }
      }
    }

    // ---- the base: shop windows and offices in bronze frames, the main portal, the reliefs
    const front = new Face([0, 0, H], '+z');
    const baseFaces = walls(outline(H, 0));
    baseFaces.forEach(({ f, len }, i) => {
      const isFront = i === 0;
      const n = 7;
      const p = len / n;
      const big: [number, number, number, number][] = [];
      const frames: [number, number, number, number][] = [];
      const mez: [number, number, number, number][] = [];
      bays(n, len).forEach((u, j) => {
        if (isFront && j === 3) return; // the portal
        frames.push([u, 0.75, p - 0.7, 4.0]);
        big.push([u, 0.85, p - 0.9, 3.8]);
        mez.push([u, 5.9, p - 1.0, 1.9]);
      });
      rects(S, P.bronze, f, frames, 0.03);
      rects(S, glass, f, big, 0.06, 'glass');
      rects(S, glass, f, mez, 0.03, 'glass');
      // bronze transoms across the shop windows and the spandrel panels under the mezzanine
      rects(S, P.bronze, f, bays(n, len).filter((_, j) => !(isFront && j === 3)).flatMap((u) => [[u, 3.7, p - 0.9, 0.1], [u, 5.0, p - 1.0, 0.6]] as [number, number, number, number][]), 0.08);
      // fluted limestone pilasters between the bays
      const pil: [number, number, number, number, number][] = [];
      for (let k = 0; k <= n; k++) pil.push([-len / 2 + k * p + (k === 0 ? 0.3 : k === n ? -0.3 : 0), 0.7, 0.6, BASE - 1.2, 0.18]);
      ribs(S, limeDark, f, pil);
    });
    // the portal: a tall recessed opening, bronze doors and grille, a stepped limestone frame
    const pz = H;
    b.box(4.4, 7.6, 0.6, limeDark, { at: [0, 0, pz + 0.3] });
    b.box(3.6, 7.0, 0.62, lime, { at: [0, 0, pz + 0.32] });
    b.panel(2.9, 6.4, spandrel, { at: [0, 0.1, pz + 0.62], facing: '+z', depth: 0.03 });
    b.panel(2.6, 2.7, P.bronze, { at: [0, 0.1, pz + 0.62], facing: '+z', depth: 0.08 });
    for (const dx of [-0.65, 0.65]) b.panel(1.0, 2.4, glass, { at: [dx, 0.2, pz + 0.62], facing: '+z', depth: 0.1, mat: 'glass' });
    const grille = new Face([0, 0, pz + 0.62], '+z');
    const bars: [number, number, number, number][] = [];
    for (let k = -4; k <= 4; k++) bars.push([k * 0.3, 3.0, 0.07, 3.3]);
    bars.push([0, 3.0, 2.8, 0.08], [0, 4.6, 2.8, 0.08], [0, 6.25, 2.8, 0.08]);
    rects(S, P.bronze, grille, bars, 0.1);
    // a chevron head over the portal
    S.tri(limeDark, front.p(-2.2, 7.6, 0.6), front.p(2.2, 7.6, 0.6), front.p(0, 8.4, 0.6));
    // relief panels: a wheel, waves and a leaping fish, either side of the portal and along the frieze
    const relief = (u: number, y: number, flip: number) => {
      b.panel(2.0, 2.0, tint(lime, 0.04), { at: front.p(u, y, 0.02), facing: '+z', depth: 0.06 });
      b.cyl(0.55, 0.12, limeDark, { at: front.p(u - 0.35 * flip, y + 1.2, 0.08), rot: [Math.PI / 2, 0, 0], segs: 8 });
      b.cyl(0.18, 0.16, lime, { at: front.p(u - 0.35 * flip, y + 1.2, 0.1), rot: [Math.PI / 2, 0, 0], segs: 6 });
      for (const k of [0, 1, 2]) b.box(1.5, 0.08, 0.1, limeDark, { at: front.p(u, y + 0.25 + k * 0.17, 0.12), rot: [0, 0, 0.12 * (k % 2 ? 1 : -1)], jitter: false });
      b.box(0.8, 0.28, 0.12, limeDark, { at: front.p(u + 0.45 * flip, y + 0.75, 0.12), rot: [0, 0, 0.5 * flip] });
    };
    relief(-3.9, 5.6, 1);
    relief(3.9, 5.6, -1);
    // the company's name in bronze over the portal
    b.panel(3.4, 0.35, P.bronze, { at: [0, 7.05, pz + 0.62], facing: '+z', depth: 0.05 });

    // ---- the back: a loading door and the boiler-house chimney carried up inside the tower
    b.panel(3.4, 3.6, P.steel, { at: [0, 0.1, -H], facing: '-z', depth: 0.06 });

    S.flush();
    b.collider(2 * H + 0.4, 2 * H + 0.4);
  },
};
