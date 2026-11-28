import { P, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { Soup, Face, bays, rects, ribs, sidewalk } from './shared';

// footprint: 22 m on the street, 21 m deep, a light court cut into the back above the base
const X = 11;
const Z0 = -11;
const Z1 = 10;
const CX = 4; // half-width of the light court
const CZ = -3; // inner end of the light court
// levels
const G = 5.2; // the tall ground floor: the banking room
const BASE = 9.6; // top of the two-storey base
const FL = 3.75; // office storey
const N = 7; // storeys in the shaft
const ATTIC = BASE + N * FL; // 35.85
const TOP = ATTIC + 3.75; // top of the attic frieze
const CORN = 1.0; // the cornice slab

const granite = mix(P.granite, P.indianaLimestone, 0.45);
const graniteDark = tint(granite, -0.1);
const brick = tint(mix(P.brickRed, P.terracotta, 0.2), 0.02);
const spandrel = mix(P.brickDark, P.terracotta, 0.35);
const ornament = tint(P.terracotta, 0.08);
const common = mix(P.brickBuff, P.brickRed, 0.35); // the cheaper brick of the light court
const glass = P.windowDark;

export const tallOfficeBuilding: BuildingDef = {
  id: 'tall-office-building',
  name: 'Tall office building',
  style: 'Chicago School (Sullivanesque)',
  date: 'c. 1903',
  summary:
    'Two inventions made it pay to build high: the steel frame, which carries the floors and walls on a skeleton of riveted beams and columns so that the walls need no longer thicken as they rise, and the safe passenger elevator, which made the top floors as easy to reach as the first. ' +
    'The bank keeps the ground floor and lets nine storeys of offices above it to lawyers, insurance agents and the coal and iron companies. ' +
    'Its face follows Louis Sullivan’s recipe for the tall building: a base of granite arches, a shaft of brick piers running straight up with the windows set back between them, and an attic crowned by a deep cornice, the whole made to look proudly tall.',
  materials: ['steel frame', 'granite', 'red brick', 'terracotta', 'plate glass'],
  lookFor: [
    { label: 'Steel frame behind brick piers', note: 'The piers rise unbroken through seven storeys. Only every other one hides a steel column: the rest are there to make the building look taller, as Sullivan did at the Wainwright Building.', at: [-3.9, 22, Z1 + 0.6] },
    { label: 'Recessed spandrels', note: 'The panels between one window and the next above are set back behind the piers and cast in ornamented terracotta, so the windows read as tall vertical strips.', at: [2.3, 18.3, Z1 + 0.3] },
    { label: 'Arched base', note: 'The bank’s banking room keeps the ground floor behind big round granite arches, a base for the building to stand on.', at: [-6.1, 4.0, Z1 + 0.4] },
    { label: 'Attic and cornice', note: 'The top storey is a band of terracotta with round windows, under a flat cornice slab that juts out more than a metre: the capital of the column.', at: [0, TOP + 0.5, Z1 + 1.5] },
    { label: 'Elevator house and water tank', note: 'On the roof, the room for the elevator’s winding machinery, and a timber tank that keeps water under pressure for the upper floors and the fire hoses.', at: [5.5, TOP + CORN + 4.0, -6.5] },
  ],
  modelledOn:
    'The Wainwright Building, St Louis (Adler and Sullivan, 1890 to 1891), for the base, the piers, the terracotta spandrels, the attic with round windows and the cornice slab, with the light court at the back; the Land Title Building, Philadelphia (D. H. Burnham and Company, 1897 to 1898), as the type reached Pennsylvania; for the date, Allentown’s first tall building, the Allentown National Bank on Center Square (Jacoby, Weishampel and Biggin, begun 1903, opened 1905), eight storeys on a steel frame with the bank on the ground floor. Ten storeys and the granite base are generic',
  influences: ['skyscraper'],
  build(b) {
    const S = new Soup(b);
    sidewalk(b, Z1);

    // ---- the masses: the two-storey base fills the plot; above it a U round the light court
    const D = Z1 - Z0;
    b.box(2 * X, BASE, D, granite, { at: [0, 0, (Z0 + Z1) / 2] });
    const blocks: [number, number, number, number][] = [
      [-X, X, CZ, Z1], // the front range
      [-X, -CX, Z0, CZ], // the two wings
      [CX, X, Z0, CZ],
    ];
    // the front range and the wings; the faces of the light court and the back are of common brick
    S.box(spandrel, -X, X, BASE, ATTIC, CZ, Z1, ['bottom', 'top', '-z']);
    S.quad(common, [CX, BASE, CZ], [-CX, BASE, CZ], [-CX, ATTIC, CZ], [CX, ATTIC, CZ]);
    for (const s of [-1, 1]) {
      const [x0, x1] = s > 0 ? [CX, X] : [-X, -CX];
      S.box(spandrel, x0, x1, BASE, ATTIC, Z0, CZ, ['bottom', 'top', '-z', s > 0 ? '-x' : '+x']);
      S.box(common, x0, x1, BASE, ATTIC, Z0, CZ, ['bottom', 'top', '+z', '+x', '-x']);
      const xi = s > 0 ? CX : -CX;
      S.quad(common, [xi, BASE, Z0], [xi, BASE, CZ], [xi, ATTIC, CZ], [xi, ATTIC, Z0]);
    }
    for (const [x0, x1, z0, z1] of blocks) S.box(ornament, x0, x1, ATTIC, TOP, z0, z1, ['bottom']);
    // the cornice slab over the front range and the wings, and a roof of tar and gravel
    for (const [x0, x1, z0, z1] of blocks) {
      const o = 0.95;
      const ox0 = x0 === -X ? x0 - o : x0;
      const ox1 = x1 === X ? x1 + o : x1;
      const oz1 = z1 === Z1 ? z1 + 1.3 : z1;
      const oz0 = z0 === Z0 ? z0 - 0.4 : z0;
      S.box(tint(ornament, -0.04), ox0, ox1, TOP, TOP + CORN, oz0, oz1, []);
      S.box(P.asphalt, x0 + 0.3, x1 - 0.3, TOP + CORN, TOP + CORN + 0.02, z0 + 0.3, z1 - 0.3, ['bottom']);
    }
    b.box(2 * CX, 0.05, CZ - Z0, P.asphalt, { at: [0, BASE, (Z0 + CZ) / 2], jitter: false }); // floor of the light court

    // ---- the shaft on the street front and the two sides: piers, windows, ornamented spandrels
    const shaft = (f: Face, len: number, n: number) => {
      const p = len / n;
      const glassR: [number, number, number, number][] = [];
      const orn: [number, number, number, number][] = [];
      const frames: [number, number, number, number][] = [];
      for (const u of bays(n, len)) {
        for (let k = 0; k < N; k++) {
          const y = BASE + k * FL;
          frames.push([u, y + 0.75, p - 0.62, FL - 0.95]);
          glassR.push([u, y + 0.82, p - 0.78, FL - 1.09]);
          orn.push([u, y + 0.15, p - 0.85, 0.45]);
        }
      }
      rects(S, P.cream, f, frames, 0.02);
      rects(S, glass, f, glassR, 0.04, 'glass');
      rects(S, ornament, f, orn, 0.04);
      // the piers, wider at the corners
      const piers: [number, number, number, number, number][] = [];
      for (let i = 1; i < n; i++) piers.push([-len / 2 + i * p, BASE - 0.1, 0.5, ATTIC - BASE + 0.2, 0.32]);
      piers.push([-len / 2 + 0.55, BASE - 0.1, 1.1, ATTIC - BASE + 0.2, 0.36]);
      piers.push([len / 2 - 0.55, BASE - 0.1, 1.1, ATTIC - BASE + 0.2, 0.36]);
      ribs(S, brick, f, piers);
      // the attic: a round window over each bay, in a square of lighter ornament
      const oc: [number, number, number, number][] = [];
      for (const u of bays(n, len)) {
        oc.push([u, ATTIC + 1.05, 1.15, 1.15]);
        const c = f.p(u, ATTIC + 1.62, 0.06);
        const r = 0.42;
        for (let i = 0; i < 8; i++) {
          const a0 = (i / 8) * Math.PI * 2;
          const a1 = ((i + 1) / 8) * Math.PI * 2;
          S.tri(glass, c, f.p(u + Math.cos(a0) * r, ATTIC + 1.62 + Math.sin(a0) * r, 0.06), f.p(u + Math.cos(a1) * r, ATTIC + 1.62 + Math.sin(a1) * r, 0.06));
        }
      }
      rects(S, tint(ornament, 0.08), f, oc, 0.03);
      rects(S, tint(ornament, -0.1), f, [[0, ATTIC + 0.1, len, 0.3], [0, TOP - 0.55, len, 0.3]], 0.05);
    };
    shaft(new Face([0, 0, Z1], '+z'), 2 * X, 14);
    shaft(new Face([X, 0, (Z0 + Z1) / 2], '+x'), D, 13);
    shaft(new Face([-X, 0, (Z0 + Z1) / 2], '-x'), D, 13);

    // ---- the back and the light court: common brick, plain windows in rows
    const plain = (f: Face, len: number, n: number) => {
      const g: [number, number, number, number][] = [];
      const sills: [number, number, number, number][] = [];
      for (const u of bays(n, len)) {
        for (let k = 0; k < N + 1; k++) {
          const y = BASE + k * FL + 0.9;
          g.push([u, y, 1.0, 2.0]);
          sills.push([u, y - 0.12, 1.2, 0.12]);
        }
      }
      rects(S, glass, f, g, 0.03, 'glass');
      rects(S, granite, f, sills, 0.05);
    };
    plain(new Face([(X + CX) / 2, 0, Z0], '-z'), X - CX, 3);
    plain(new Face([-(X + CX) / 2, 0, Z0], '-z'), X - CX, 3);
    plain(new Face([0, 0, CZ], '-z'), 2 * CX, 3);
    plain(new Face([CX, 0, (Z0 + CZ) / 2], '-x'), CZ - Z0, 3);
    plain(new Face([-CX, 0, (Z0 + CZ) / 2], '+x'), CZ - Z0, 3);
    // an iron fire escape down the court
    for (let k = 0; k < N + 1; k++) {
      const y = BASE + k * FL + 0.75;
      S.box(P.castIron, -2.2, 2.2, y - 0.06, y, CZ - 1.0, CZ, ['bottom']);
      S.box(P.castIron, -2.2, 2.2, y + 0.9, y + 0.95, CZ - 1.02, CZ - 0.97, []);
      b.beam([-1.9, y, CZ - 0.6], [1.9, y + FL, CZ - 0.6], 0.5, 0.06, P.castIron, { jitter: false });
    }

    // ---- the base: round granite arches for the banking room, the bank's door in the middle
    const archBay = (f: Face, u: number, w: number, door: boolean) => {
      const facing = f.facing;
      b.panel(w + 0.7, G - 0.2, graniteDark, { at: f.p(u, 0.5, 0), facing, shape: 'round', depth: 0.08 });
      b.panel(w, G - 0.6, glass, { at: f.p(u, 0.6, 0.05), facing, shape: 'round', depth: 0.06, mat: 'glass' });
      b.panel(w, 0.12, P.bronze, { at: f.p(u, door ? 3.0 : 3.2, 0.08), facing, depth: 0.06 });
      if (door) {
        b.panel(2.0, 2.5, P.bronze, { at: f.p(u, 0.5, 0.1), facing, depth: 0.06 });
        b.panel(1.7, 2.3, glass, { at: f.p(u, 0.6, 0.12), facing, depth: 0.06, mat: 'glass' });
      } else {
        b.panel(0.1, 2.6, P.bronze, { at: f.p(u, 0.6, 0.08), facing, depth: 0.06 });
      }
    };
    const front = new Face([0, 0, Z1], '+z');
    for (const [u, door] of [[-6.1, false], [0, true], [6.1, false]] as [number, boolean][]) archBay(front, u, 4.0, door);
    for (const s of [-1, 1]) {
      const f = new Face([s * X, 0, (Z0 + Z1) / 2], s > 0 ? '+x' : '-x');
      for (const u of spread(4, -D / 2 + 3, D / 2 - 3)) archBay(f, u, 3.4, false);
    }
    const back = new Face([0, 0, Z0], '-z');
    for (const u of [-6.5, 6.5]) archBay(back, u, 2.4, false);
    b.panel(1.4, 2.3, P.doorBlack, { at: [0, 0, Z0], facing: '-z', depth: 0.08 });
    // the second storey of the base: square-headed windows in pairs, and the base's cornice
    for (const { f, us } of [
      { f: front, us: spread(7, -X + 1.6, X - 1.6) },
      { f: new Face([X, 0, (Z0 + Z1) / 2], '+x'), us: spread(7, -D / 2 + 1.6, D / 2 - 1.6) },
      { f: new Face([-X, 0, (Z0 + Z1) / 2], '-x'), us: spread(7, -D / 2 + 1.6, D / 2 - 1.6) },
      { f: back, us: spread(6, -X + 1.6, X - 1.6) },
    ]) {
      rects(S, graniteDark, f, us.map((u) => [u, G + 0.55, 2.3, 2.6] as [number, number, number, number]), 0.03);
      rects(S, glass, f, us.flatMap((u) => [[u - 0.55, G + 0.65, 0.95, 2.4], [u + 0.55, G + 0.65, 0.95, 2.4]] as [number, number, number, number][]), 0.06, 'glass');
    }
    b.box(2 * X + 0.5, 0.55, D + 0.5, graniteDark, { at: [0, BASE - 0.55, (Z0 + Z1) / 2] });
    b.box(2 * X + 0.3, 0.5, D + 0.3, graniteDark, { at: [0, 0, (Z0 + Z1) / 2], jitter: false });
    // the bank's name in bronze letters over the door
    b.panel(5.5, 0.45, P.bronze, { at: [0, G + 0.02, Z1], facing: '+z', depth: 0.06 });

    // ---- on the roof: the elevator machine house, a timber water tank on steel legs, a chimney
    const R = TOP + CORN;
    b.box(4.4, 3.4, 3.6, common, { at: [5.5, R, -6.5] });
    b.box(4.7, 0.25, 3.9, granite, { at: [5.5, R + 3.4, -6.5] });
    b.window(1.0, 1.4, { at: [5.5, R + 1.2, -6.5 + 1.8], facing: '+z', frame: granite });
    for (const [x, z] of [[-7.2, -8.4], [-5.0, -8.4], [-7.2, -6.2], [-5.0, -6.2]]) b.cyl(0.08, 3.2, P.castIron, { at: [x, R, z], segs: 5 });
    b.box(2.6, 0.2, 2.6, P.castIron, { at: [-6.1, R + 3.2, -7.3], jitter: false });
    b.cyl(1.5, 3.0, P.cedar, { at: [-6.1, R + 3.4, -7.3], segs: 10 });
    for (const y of [0.5, 1.5, 2.5]) b.cyl(1.53, 0.08, P.castIron, { at: [-6.1, R + 3.4 + y, -7.3], segs: 10, jitter: false });
    b.cone(1.6, 1.0, P.cedar, { at: [-6.1, R + 6.4, -7.3], segs: 10 });
    b.chimney(1.0, 3.0, 1.0, common, { at: [-2.0, R, 7.0] });
    // flagpole on the cornice
    b.cyl(0.07, 6, P.white, { at: [0, R, Z1 - 0.6], segs: 5 });

    S.flush();
    b.collider(2 * X + 0.5, D + 0.5, { at: [0, 0, (Z0 + Z1) / 2] });
  },
};
