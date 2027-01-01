import { P, neem, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { Q, SHADE, arches, bx, crest, crestRound, flats, floors, oilLamp, plainArcade, type Rect } from './shared';

/*
 * A small madrasa. The gate (+Z) is on the south, so the domed lecture hall is on the north and the
 * prayer room on the west (-X). Court 24 x 15 m; the ranges round it are 5 m deep: a gallery behind
 * pointed arches and the cells behind that, on two storeys.
 */
const CX = 12; // half the court's width
const CZ = 7.5; // half its depth
const D = 5; // depth of a range
const G = 1.7; // of which gallery
const F = 3.45; // storey
const H = F * 2; // roof level
const PAR = 0.85; // parapet
const ZO = 1.6; // the whole thing is moved forward by this, because the hall sticks out at the back

export const madrasa: BuildingDef = {
  id: 'madrasa',
  name: 'Madrasa',
  style: 'Delhi Sultanate, Tughluq',
  date: 'c. 1390',
  summary:
    'A small college of Islamic law, language and theology, and the first building in this lineage because it is the first type here made only for teaching. ' +
    'People had taught in this country for some two thousand years before it, but in places built for something else: monasteries, temples, a teacher’s veranda, the shade of a tree. ' +
    'A madrasa needed its own building because the students lived in it, on a founder’s endowment. Two storeys of cells look into a court through pointed arches, with a domed hall for lectures on the north side, a prayer room on the west and a tank for washing. ' +
    'Like the mosques of the time it is rubble and lime plaster, thick and plain.',
  materials: ['rubble in lime mortar', 'lime plaster', 'grey stone brackets and eaves', 'brick domes'],
  modelledOn:
    'The parts come from the madrasa of Firoz Shah Tughluq at Hauz Khas, Delhi (from 1352), a far larger building that stands in two long wings beside a reservoir and not round a court. The closed plan is the usual one elsewhere. No madrasa of this date is known to stand at Mathura; this is what a town with a garrison and a judge might have had.',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'Students’ cells', note: 'Each door in the shade of the gallery opens into one small room for sleeping and study. There is space here for about thirty students, two teachers and a cook.', at: [12.3, 5.4, -1.4] },
    { label: 'Domed lecture hall', note: 'The largest room is a square under a dome, and it carries the skyline as the prayer hall does in a mosque. Teachers and pupils sat on the floor, in a ring round the book.', at: [0, 12.2, -6.2] },
    { label: 'Prayer room (west side)', note: 'Three taller arches and three low domes mark the side that faces Mecca. Five daily prayers divided the day of lessons.', at: [-12.2, 6.6, 1.6] },
    { label: 'Pointed arches in thick piers', note: 'True arches of rubble and mortar, plastered over. Rough stone is slow to fail and quick to lay, which suited a dynasty that built a great deal.', at: [7.5, 3.0, -5.7] },
    { label: 'Tank', note: 'Water for washing before prayer, fed from a well.', at: [0, 0.3, 2.4] },
  ],
  build(b) {
    const white = b.pick([P.limewashOld, tint(P.limewashOld, 0.025)]);
    const wall = tint(white, 0.04), dome = P.limewash, stone = P.rubble;
    const dark = tint(P.limewashOld, -0.46), inner = tint(P.limewashOld, -0.12);

    b.group({ at: [0, 0, ZO] }, () => {
      // ---- the court: beaten lime, a tank in the middle
      floors(b, [[-CX - G, -2.5 - 1.6, -CZ - G, CZ + G], [2.5 + 1.6, CX + G, -CZ - G, CZ + G], [-4.1, 4.1, -CZ - G, -2 - 1.6 + 0.8], [-4.1, 4.1, 2 + 1.6 + 0.8, CZ + G]], 0.05, tint(P.limewashOld, -0.1));
      b.tank(5, 4, 1.7, { at: [0, 0, 0.8], margin: 1.6, color: stone, paving: tint(stone, 0.08), water: 1.0 });

      // ---- the ranges. Each is drawn with its court face at local z = 0, looking to +Z
      // north: two bays each side of the hall
      b.sym((s) => range(b, [s * 8.75, 0, -CZ], 0, 6.5, 2, wall, inner, dark, stone, white));
      // south: three bays each side of the gate
      b.sym((s) => range(b, [s * 7.5, 0, CZ], Math.PI, 9, 3, wall, inner, dark, stone, white));
      // east: five bays
      range(b, [CX, 0, 0], -Math.PI / 2, CZ * 2, 5, wall, inner, dark, stone, white);
      // west: one bay each side of the prayer room
      b.sym((s) => range(b, [-CX, 0, s * 6], Math.PI / 2, 3, 1, wall, inner, dark, stone, white));

      // ---- the four corners: solid, with the stairs inside two of them, and a tapering buttress on each
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          bx(b, x > 0 ? CX : -CX - D, x > 0 ? CX + D : -CX, 0, H + PAR, z > 0 ? CZ : -CZ - D, z > 0 ? CZ + D : -CZ, wall);
          const at: Vec3 = [x * (CX + D - 0.35), 0, z * (CZ + D - 0.35)];
          b.cyl(1.4, H + 2.2, wall, { at, rTop: 0.85, segs: 10 });
          b.cyl(1.0, 0.2, stone, { at: [at[0], H + 2.2, at[2]], segs: 10 });
          b.lathe([[0.86, 0], [0.8, 0.5], [0.5, 1.0], [0, 1.35]], dome, { at: [at[0], H + 2.4, at[2]], segs: 10 });
        }
      // the stair doors, one in each corner of the court's galleries
      for (const x of [-1, 1]) arches(b, [[0, 0.05, 1.0, 2.1], [0, F + 0.05, 1.0, 2.0]], 'pointed', dark, [x * CX, 0, CZ + 0.85], x > 0 ? '-x' : '+x', 0.03);

      hall(b, wall, white, dome, stone, dark, inner);
      prayerRoom(b, wall, white, dome, stone, dark, inner);
      gate(b, wall, white, dome, stone, inner);

      // ---- mats, water jars and a bed: the life of the place
      b.loose(() => {
        for (const [x, z] of [[-6.4, -4.8], [-7.7, -4.2], [6.6, 3.4]] as const) b.box(1.5, 0.03, 1.0, P.rushMat, { at: [x, 0.06, z], ...Q });
        for (const [x, z] of [[-11.1, -5.6], [-10.6, -6.2], [-11.2, -6.4]] as const) b.lathe([[0.1, 0], [0.26, 0.22], [0.22, 0.38], [0.1, 0.46], [0.14, 0.52]], P.terracotta, { at: [x, 0.05, z], segs: 7 });
      });

      // lamps: one by the hall, one in the prayer room, two in the galleries, one at the gate
      oilLamp(b, [-1.75, 2.2, -5.35], 3.6);
      oilLamp(b, [-13.0, 1.9, 1.5], 3.2);
      oilLamp(b, [CX + G - 0.12, 2.0, 1.5], 2.6);
      oilLamp(b, [CX + G - 0.12, F + 2.0, -1.5], 2.2, F);
      oilLamp(b, [1.95, 2.3, CZ + D + 1.35], 3.2);
    });

    // ---- what stops a walker. Colliders do not follow a group, so they are given here in the building's own
    // coordinates; the galleries, the passage of the gate and the front of the prayer room stay open
    const stop = (x0: number, x1: number, z0: number, z1: number) => b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2 + ZO] });
    for (const x of [-CX - D, CX]) for (const z of [-CZ - D, CZ]) stop(x, x + D, z, z + D);
    stop(-5.5, 5.5, -17.4, -6.4);
    stop(CX + G, CX + D, -CZ, CZ);
    stop(-CX - D, -CX - 3.3, -CZ, CZ);
    b.sym((s) => {
      stop(s > 0 ? 5.5 : -CX, s > 0 ? CX : -5.5, -CZ - D, -CZ - G);
      stop(s > 0 ? 1.55 : -CX, s > 0 ? CX : -1.55, CZ + G, CZ + D);
      stop(s > 0 ? 1.55 : -3, s > 0 ? 3 : -1.55, CZ, CZ + D + 1.2);
    });

    // ---- outside: a well and a neem before the gate
    b.group({ at: [12.2, 0, 17.4] }, () => {
      b.cyl(1.7, 0.18, stone, { segs: 12 });
      b.lathe([[1.15, 0.18], [1.15, 0.85], [0.85, 0.85], [0.85, 0.24]], tint(stone, -0.03), { segs: 12 });
      b.cyl(0.85, 0.03, 0x2e3a3a, { at: [0, 0.3, 0], segs: 12, ...Q });
      b.sym((s) => b.box(0.2, 2.1, 0.2, P.oak, { at: [s * 1.02, 0.2, 0] }));
      b.box(2.5, 0.16, 0.16, P.oak, { at: [0, 2.2, 0] });
    });
    b.collider(2.4, 2.4, { at: [12.2, 0, 17.4] });
    neem(b, 8.5, [-11.5, 0, 17.4], { seed: 3 });
  },
};

/** A stretch of the two-storey ranges: arcade, gallery and cells, with n cells on each floor. */
function range(b: Builder, at: Vec3, rotY: number, len: number, n: number, wall: number, inner: number, dark: number, stone: number, white: number) {
  b.group({ at, rotY }, () => {
    const bay = len / n;
    const mid = (i: number) => (i - (n - 1) / 2) * bay;
    // the cells: one thick mass whose outer face leans inward as it rises
    b.extrude([[-D - 0.2, 0], [-G, 0], [-G, H], [-D + 0.12, H]], len, wall, { rotY: -Math.PI / 2 });
    b.extrude([[-D + 0.12, H], [-D + 0.5, H], [-D + 0.5, H + PAR], [-D + 0.16, H + PAR]], len, wall, { rotY: -Math.PI / 2 });
    // the galleries' floor and roof
    bx(b, -len / 2, len / 2, F - 0.3, F, -G - 0.02, -0.3, inner);
    bx(b, -len / 2, len / 2, H - 0.25, H, -G - 0.02, -0.2, inner);
    floors(b, [[-len / 2, len / 2, -D + 0.3, 0]], H + 0.03, tint(P.limewashOld, -0.08));
    // ground floor: wide low arches; upper floor: the same bays, lighter, with a parapet to lean on
    plainArcade(b, len, F, n, wall, { at: [0, 0, -0.3], t: 0.6, head: 'pointed', open: bay * 0.68, openH: 2.75 });
    plainArcade(b, len, F, n, wall, { at: [0, F, -0.25], t: 0.45, head: 'pointed', open: bay * 0.72, openH: 2.7 });
    bx(b, -len / 2, len / 2, F, F + 0.75, -0.32, -0.18, white);
    bx(b, -len / 2, len / 2, F - 0.14, F + 0.04, -0.1, 0.1, stone);
    b.chhajja(len, 0.8, stone, { at: [0, H - 0.05, 0], spacing: bay, bracketH: 0.42, drop: 0.24 });
    bx(b, -len / 2, len / 2, H, H + PAR * 0.7, -0.35, 0, wall);
    // the cell doors, and the slit that airs each cell through the outer wall
    const doors: Rect[] = [], slits: Rect[] = [];
    for (let i = 0; i < n; i++)
      for (const y of [0, F]) doors.push([mid(i), y + 0.05, 0.95, 1.95]);
    for (let i = 0; i < n; i++) slits.push([mid(i), F + 1.9, 0.32, 0.6]);
    arches(b, doors, 'pointed', dark, [0, 0, -G], '+z');
    flats(b, slits, dark, [0, 0, -D - 0.03], '-z', 0.05);
  });
}

/** The lecture hall: a tall cube with a dome, standing a metre into the court and out behind the north range. */
function hall(b: Builder, wall: number, white: number, dome: number, stone: number, dark: number, inner: number) {
  const x = 5.5, z0 = -17.4, z1 = -6.4, h = 8.7;
  const zc = (z0 + z1) / 2;
  bx(b, -x, x, 0, h, z0, z1 - 0.9, wall);
  b.arcade(x * 2, h, 3, wall, { at: [0, 0, z1 - 0.45], t: 0.9, shape: 'pointed', open: 2.35, openH: 5.3, frame: white, back: dark });
  for (const u of [-1, 0, 1]) bx(b, u * (x * 2 / 3) - 1.25, u * (x * 2 / 3) + 1.25, 2.95, 3.25, z1 - 0.65, z1 - 0.25, stone);
  // a row of plaster roundels, a string course, blunt merlons
  for (const u of [-3.67, -1.83, 0, 1.83, 3.67]) b.cyl(0.3, 0.1, dome, { at: [u, 7.0, z1], rot: [Math.PI / 2, 0, 0], segs: 10 });
  bx(b, -x - 0.1, x + 0.1, 7.75, 7.95, z0 - 0.1, z1 + 0.1, stone);
  crestRound(b, x * 2, z1 - z0, 0.8, wall, [0, h, zc], { spacing: 1.1 });
  // the back and the sides above the ranges: high windows
  arches(b, [[-3, 4.6, 1.1, 2], [0, 4.6, 1.1, 2], [3, 4.6, 1.1, 2]], 'pointed', dark, [0, 0, z0], '-z');
  b.sym((s) => b.box(0.9, 6.6, 0.8, white, { at: [s * 4.6, 0, z0 - 0.2] }));
  b.indoDome(4.3, dome, { at: [0, h, zc], profile: 'pointed', rise: 0.86, drum: { h: 1.3, sides: 8, color: inner }, finialColor: stone, segs: 18, rows: 6, lotus: false });
}

/** The prayer room: one tall storey, three arches, three saucer domes; its niche shows as a swelling outside. */
function prayerRoom(b: Builder, wall: number, white: number, dome: number, stone: number, dark: number, inner: number) {
  const w = 9, h = H + 0.35;
  b.group({ at: [-CX, 0, 0], rotY: Math.PI / 2 }, () => {
    b.extrude([[-D - 0.2, 0], [-3.3, 0], [-3.3, h], [-D + 0.12, h]], w, wall, { rotY: -Math.PI / 2 });
    b.sym((s) => bx(b, s * (w / 2 - 0.15) - 0.15, s * (w / 2 - 0.15) + 0.15, 0, h, -3.4, -0.6, wall));
    bx(b, -w / 2, w / 2, h - 0.3, h, -3.5, -0.4, inner);
    b.arcade(w, h, 3, wall, { at: [0, 0, -0.35], t: 0.7, shape: 'pointed', open: 2.1, openH: 4.7, frame: white });
    for (const u of [-3, 0, 3]) bx(b, u - 1.1, u + 1.1, 2.75, 3.0, -0.5, -0.2, stone);
    crest(b, w, 0.7, wall, [0, h, -0.1], '+z', 1.0);
    bx(b, -w / 2, w / 2, h, h + 0.5, -D + 0.14, -D + 0.5, wall);
    for (const u of [-3, 0, 3]) b.indoDome(1.35, dome, { at: [u, h, -2.4], profile: 'shallow', rise: 0.72, drum: { h: 0.35, sides: 8, color: wall }, finialColor: stone, segs: 10, rows: 4, lotus: false });
    // the niches in the west wall, the middle one deeper
    arches(b, [[-3, 0.1, 1.1, 2.4], [0, 0.1, 1.5, 3.0], [3, 0.1, 1.1, 2.4]], 'pointed', tint(dark, 0.08), [0, 0, -3.3], '+z');
    bx(b, -1.5, 1.5, 0, h + 0.2, -D - 0.6, -D + 0.1, wall);
    b.box(w - 0.6, 0.03, 2.4, tint(P.rushMat, -0.04), { at: [0, 0.07, -1.95], ...Q });
  });
}

/** The gate: a tall block in the middle of the south range, with a room over the passage and a small dome. */
function gate(b: Builder, wall: number, white: number, dome: number, stone: number, inner: number) {
  const z0 = CZ, z1 = CZ + D + 1.2, x = 3, h = H + 1.1;
  b.archway(x * 2, h, wall, { at: [0, 0, z1 - 0.6], t: 1.2, shape: 'pointed', open: 3.0, openH: 5.4, frame: white });
  b.archway(x * 2, h, wall, { at: [0, 0, z0 + 0.3], facing: '-z', t: 0.6, shape: 'pointed', open: 3.0, openH: 4.6, frame: white });
  b.sym((s) => bx(b, s > 0 ? 1.55 : -x, s > 0 ? x : -1.55, 0, h, z0 + 0.55, z1 - 1.1, wall));
  bx(b, -1.6, 1.6, 4.65, 4.95, z0 + 0.4, z1 - 1.0, inner);
  bx(b, -x, x, h - 0.2, h, z0 + 0.4, z1 - 1.0, inner);
  bx(b, -1.65, 1.65, 3.1, 3.42, z1 - 0.8, z1 - 0.3, stone);
  // the leaves of the door stand open against the passage walls
  b.sym((s) => b.box(0.1, 3.0, 1.35, P.oakDark, { at: [s * 1.46, 0.02, z1 - 1.9] }));
  crestRound(b, x * 2, z1 - z0, 0.75, wall, [0, h, (z0 + z1) / 2], { spacing: 1.0 });
  b.indoDome(1.8, dome, { at: [0, h, (z0 + z1) / 2], profile: 'shallow', rise: 0.8, drum: { h: 0.55, sides: 8, color: wall }, finialColor: stone, segs: 14, rows: 5, lotus: false });
  b.box(3.6, 0.14, 1.2, stone, { at: [0, 0, z1 + 0.5] });
  floors(b, [[-1.5, 1.5, z0, z1]], 0.07, tint(SHADE, 0.3));
}
