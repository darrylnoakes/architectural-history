import { P, acacia, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, bx, flag, flats, floors, parapet, solid, tubeLight, wall, windows, type Rect } from './shared';

/*
 * Stands alone on 46 x 40 m, the front at +Z. A range across the front between two leaning end blocks, a
 * range down each side of a court with galleries, and an open stage at the back. The concrete block of
 * 1965 stands behind the stage.
 */
const FZ0 = 8, FZ1 = 15.4, FX = 15; // the middle of the front
const PX = 17.9, PW = 6.6, PD = 9.4, PH = 9.6; // the leaning end blocks
const SX0 = 11.6, SX1 = 20, SZ0 = -9; // side ranges
const S1 = 4.5, S2 = 8.7; // first floor, roof
const G = 2.2; // width of the galleries

export const stateSchool: BuildingDef = {
  id: 'state-school',
  name: 'State secondary school in the Pharaonic manner',
  style: 'Neo-Pharaonic',
  date: '1927',
  summary:
    'A government secondary school for the provincial capital. It has a modern plan, with rows of big-windowed classrooms round a court where the pupils parade and play, and an ancient dress: end blocks that lean like the towers of a temple gate, a hollow cornice, two papyrus columns at the door. All of it is brick and concrete under tinted plaster. ' +
    'Britain recognised Egypt as independent in February 1922, with large reservations, and in November the tomb of Tutankhamun was found. For some ten years architects looked to a past that Muslims and Copts could share. ' +
    'The constitution of 1923 made elementary schooling compulsory for boys and girls, and free in public schools; that took decades to carry out. Secondary schools still charged fees in the 1920s and led to a post in an office.',
  materials: ['fired brick', 'reinforced concrete', 'tinted plaster', 'cast concrete columns', 'steel and timber windows'],
  modelledOn:
    'An invented example. The manner is that of the mausoleum of the statesman Saad Zaghloul in Cairo (Mustafa Fahmy, designed about 1928). A few public buildings followed it; most provincial schools were much plainer than this.',
  influences: ['neo-pharaonic'],
  lookFor: [
    { label: 'Leaning end blocks', note: 'The front ends in two blocks whose walls lean inward, taken from the towers (pylon) of a temple gate. Here they hold staircases.', at: [17.9, 6.2, 16.2] },
    { label: 'Papyrus columns', note: 'Two columns in the shape of bundled papyrus carry the porch. Ancient ones were carved from sandstone; these were cast in moulds.', at: [-1.7, 3.6, 18.0] },
    { label: 'Hollow cornice', note: 'The ancient curved cornice runs along the top of the whole front. It stops at the corners, for the sides and the back are plain.', at: [-9, 9.2, 15.9] },
    { label: 'Galleries round the court', note: 'Every classroom opens on an outside gallery, as in the mission schools. It costs less than an inside corridor and is cooler.', at: [-9.6, 5.3, -2] },
    { label: 'Open-air stage', note: 'A platform with a concrete shell of three walls and a roof, for prize days, plays and speeches. School theatre was popular between the wars.', at: [0, 3.4, -8.6] },
  ],
  revisions: [
    { year: 1965, note: 'In 1965 a concrete block of twelve classrooms goes up behind the stage. Since the early 1950s secondary schooling has been free, and the number of pupils has grown several times over; many schools teach in two shifts.' },
    { year: 2005, note: 'In 2005 tall railings are fixed on the front wall, and pupils paint the yard walls with a mural of the river, palms and the sun.' },
  ],
  build(b) {
    const stone = b.pick([P.khedivalOchre, P.silsilaSandstone, tint(P.khedivalOchre, 0.04)]);
    const wash = tint(stone, 0.06), pale = P.stuccoIvory, frame = P.stuccoIvory;
    const later = b.since(1965), now = b.since(2005);

    floors(b, [[-22.6, 22.6, -19.6, 19.6]], 0.03, tint(P.desertSand, -0.03));
    floors(b, [[-SX0 + G, SX0 - G, SZ0, FZ0 - G]], 0.05, tint(P.desertSand, 0.04));
    floors(b, [[-2.4, 2.4, 15.4, 19.4]], 0.06, P.paving);

    // ---- the front range
    bx(b, -FX, FX, 0, S2 + 0.1, FZ0, FZ1, wash, Q);
    bx(b, -FX, FX, 0, 0.9, FZ1, FZ1 + 0.08, tint(stone, -0.12), Q);
    solid(b, -FX, FX, FZ0, FZ1);
    b.cavetto(30, 0.95, pale, { at: [0, S2 + 0.1, FZ1], low: true });
    bx(b, -FX, FX, S2 + 0.1, S2 + 1.05, FZ1 - 0.35, FZ1, pale, Q);
    parapet(b, -FX, FX, FZ0, FZ1 - 0.35, S2 + 0.1, 0.7, wash, 0.25, ['+z', '-x', '+x']);
    floors(b, [[-FX, FX, FZ0 + 0.25, FZ1 - 0.35]], S2 + 0.13, P.mudBrickPale);
    const fx = [-13, -10.6, -8.2, -5.8, 5.8, 8.2, 10.6, 13];
    windows(b, fx.map((x): Rect => [x, 1.3, 1.35, 2.3]), [0, 0, FZ1], '+z', { frame, bars: true, edge: 0.14 });
    windows(b, [...fx, -2.4, 0, 2.4].map((x): Rect => [x, S1 + 1, 1.35, 2.3]), [0, 0, FZ1], '+z', { frame, bars: true, edge: 0.14 });
    // flat strips between the windows, with a band of colour at the first floor
    flats(b, [-14.2, -11.8, -9.4, -7, -4.6, 4.6, 7, 9.4, 11.8, 14.2].map((x): Rect => [x, 0.9, 0.42, S2 - 0.8]), pale, [0, 0, FZ1], '+z', 0.05);
    flats(b, [-9.4, 9.4].map((x): Rect => [x, S1 - 0.15, 9.1, 0.22]), P.egyptianBlue, [0, 0, FZ1], '+z', 0.07);

    // ---- the end blocks, leaning, with their own cornices and one tall slit of glass each
    const bat = 0.07;
    b.sym((s) => {
      b.batterWall(PW, PH, PD, stone, { at: [s * PX, 0, 11.6], batter: bat, cavetto: 0.95, cavettoColor: pale, torus: pale });
      solid(b, s * PX - PW / 2, s * PX + PW / 2, 11.6 - PD / 2, 11.6 + PD / 2);
      b.beam([s * PX, 1.6, 11.6 + PD / 2 - bat * 1.6 + 0.03], [s * PX, 7.8, 11.6 + PD / 2 - bat * 7.8 + 0.03], 1.5, 0.05, pale, Q);
      for (let i = 0; i < 3; i++) {
        const y = 1.85 + i * 2;
        b.beam([s * PX, y, 11.6 + PD / 2 - bat * y + 0.07], [s * PX, y + 1.75, 11.6 + PD / 2 - bat * (y + 1.75) + 0.07], 1.05, 0.05, P.windowDark, Q);
      }
    });

    porch(b, stone, pale);

    // ---- the side ranges, plain, and the galleries round the court
    b.sym((s) => {
      bx(b, Math.min(s * SX0, s * SX1), Math.max(s * SX0, s * SX1), 0, S2, SZ0, FZ0, wash, Q);
      solid(b, Math.min(s * SX0, s * SX1), Math.max(s * SX0, s * SX1), SZ0, FZ0);
      parapet(b, Math.min(s * SX0, s * SX1), Math.max(s * SX0, s * SX1), SZ0, FZ0, S2, 0.6, wash, 0.25, ['+z']);
      floors(b, [[Math.min(s * SX0, s * SX1) + 0.25, Math.max(s * SX0, s * SX1) - 0.25, SZ0 + 0.25, FZ0]], S2 + 0.03, P.mudBrickPale);
      const f = s > 0 ? '+x' : '-x', g = s > 0 ? '-x' : '+x';
      const zs = [-6.5, -3.3, -0.1, 3.1];
      windows(b, [1.2, S1 + 1].flatMap((y) => [...zs, 6.2].map((z): Rect => [z, y, 1.8, 2.1])), [s * SX1, 0, 0], f, { frame, bars: true });
      windows(b, [1.2, S1 + 1].flatMap((y) => [-2.4, 2.4].map((x): Rect => [x, y, 1.6, 2])), [s * (SX0 + SX1) / 2, 0, SZ0], '-z', { frame, bars: true });
      windows(b, [1.3, S1 + 1.1].flatMap((y) => zs.map((z): Rect => [z * -s, y, 1.5, 1.5])), [s * SX0, 0, 0], g, { frame });
      const d: Rect[] = [0.05, S1 + 0.05].flatMap((y) => [-4.9, 1.5, 5].map((z): Rect => [z * -s, y, 1, 2.3]));
      flats(b, d, P.shutterGreenNile, [s * SX0, 0, 0], g, 0.05);
    });
    windows(b, [1.3, S1 + 1.1].flatMap((y) => [-7.6, -4.6, 4.6, 7.6].map((x): Rect => [x, y, 1.5, 1.6])), [0, 0, FZ0], '-z', { frame });
    flats(b, [[0, 0.05, 2.2, 2.9], [-2.6, S1 + 0.05, 1, 2.3], [2.6, S1 + 0.05, 1, 2.3]], SHADE, [0, 0, FZ0], '-z', 0.03);
    galleries(b, pale, wash);
    stage(b, wash, pale);
    if (later) block(b);
    yard(b, stone, wash, pale, later, now);

    // ---- a lamp at the porch, bulbs along the galleries (tubes since the 1960s)
    b.sphere(0.2, P.windowLit, { at: [0, 5.1, 17], segs: 6, ...Q });
    b.light([0, 0.4, 17.3], 4.5, 0xffe0a8);
    b.sym((s) => {
      if (later) tubeLight(b, [s * (SX0 - 1), S1 - 0.4, -1], false, 4);
      else {
        b.sphere(0.13, P.windowLit, { at: [s * (SX0 - 1), S1 - 0.5, -1], segs: 6, ...Q });
        b.light([s * (SX0 - 1), 0.05, -1], 3.6, 0xffe0a8);
      }
    });
  },
};

/** The porch: two papyrus columns between leaning piers, a beam with a disc, a hollow cornice. Paint only here. */
function porch(b: Builder, stone: number, pale: number) {
  const z = 17.5, h = 5.4, zb = FZ1;
  b.box(8.2, 0.4, 3.4, pale, { at: [0, 0, 16.8], ...Q });
  b.box(5.4, 0.2, 0.7, pale, { at: [0, 0, 18.75], ...Q });
  b.sym((s) => {
    b.egyptColumn(0.46, h, stone, { at: [s * 1.7, 0.4, z], form: 'papyrus-bud', capColor: P.reliefGreen, bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow], abacusColor: pale });
    b.batterWall(1.3, h, 2.9, stone, { at: [s * 3.4, 0.4, 16.85], batter: 0.025 });
    solid(b, s * 3.4 - 0.65, s * 3.4 + 0.65, zb, 18.3);
  });
  bx(b, -4, 4, h + 0.4, h + 1.25, zb, 18.05, stone, Q);
  b.cavetto(8, 0.75, pale, { at: [0, h + 1.25, (zb + 18.05) / 2], d: 18.05 - zb, only: ['+z', '+x', '-x'], leaves: [P.egyptianBlue, pale, P.reliefRed, pale], leafW: 0.5, disc: { w: 2.2, color: P.reliefYellow, spot: P.reliefRed } });
  flats(b, [[0, 0.4, 2.7, 3.9]], pale, [0, 0, zb], '+z', 0.04);
  flats(b, [[-0.56, 0.4, 1.06, 2.7], [0.56, 0.4, 1.06, 2.7]], P.shutterGreenNile, [0, 0, zb], '+z', 0.07);
  flats(b, [[0, 3.2, 2.2, 0.95]], P.windowDark, [0, 0, zb], '+z', 0.07);
}

/** Two floors of open gallery on three sides of the court: a slab, square posts, a low wall. */
function galleries(b: Builder, pale: number, wash: number) {
  const x = SX0 - G, z = FZ0 - G;
  const slab = (y: number, t: number, c: number) => {
    b.sym((s) => bx(b, Math.min(s * x, s * SX0), Math.max(s * x, s * SX0), y - t, y, SZ0, FZ0, c, Q));
    bx(b, -x, x, y - t, y, z, FZ0, c, Q);
  };
  slab(S1, 0.25, pale);
  slab(S2 + 0.12, 0.22, pale);
  b.sym((s) => {
    bx(b, Math.min(s * x, s * (x + 0.14)), Math.max(s * x, s * (x + 0.14)), S1, S1 + 1, SZ0, z, wash, Q);
    for (const p of [SZ0 + 0.15, -5.4, -1.8, 1.8, z + 0.15]) b.box(0.3, S2 - 0.1, 0.3, pale, { at: [s * (x + 0.14), 0, p], ...Q });
    for (const p of [1.9, 5.6]) b.box(0.3, S2 - 0.1, 0.3, pale, { at: [s * p, 0, z + 0.15], ...Q });
  });
  bx(b, -x, x, S1, S1 + 1, z, z + 0.14, wash, Q);
  // a stair at the back end of each side gallery
  b.sym((s) => {
    b.stairs(1.6, S1, 4.2, 14, pale, { at: [s * (SX0 - 1.1), 0, SZ0 - 2.1], rotY: Math.PI });
    for (const k of [-0.86, 0.86]) b.beam([s * (SX0 - 1.1) + k, 0.9, SZ0 - 4.2], [s * (SX0 - 1.1) + k, S1 + 0.9, SZ0], 0.08, 0.08, P.castIron, Q);
    solid(b, s * (SX0 - 1.1) - 0.8, s * (SX0 - 1.1) + 0.8, SZ0 - 4.2, SZ0);
  });
}

/** The stage: a platform, three walls, a flat roof, a strip of colour. */
function stage(b: Builder, wash: number, pale: number) {
  const z0 = -12.4, z1 = -8.2, w = 4.2;
  bx(b, -w, w, 0, 1, z0, z1, pale, Q);
  bx(b, -w, w, 1, 4.8, z0, z0 + 0.3, wash, Q);
  b.sym((s) => bx(b, Math.min(s * w, s * (w - 0.3)), Math.max(s * w, s * (w - 0.3)), 1, 4.8, z0 + 0.3, z1 - 0.6, wash, Q));
  bx(b, -w - 0.3, w + 0.3, 4.8, 5.1, z0 - 0.1, z1, pale, Q);
  b.cavetto(w * 2 + 0.6, 0.55, pale, { at: [0, 5.1, z1], low: true });
  bx(b, -w - 0.3, w + 0.3, 5.1, 5.65, z1 - 0.25, z1, pale, Q);
  flats(b, [[0, 1.5, 6.4, 2.5]], P.reliefRed, [0, 0, z0 + 0.3], '+z', 0.03);
  b.stairs(1.2, 1, 1.2, 5, pale, { at: [0, 0, z1 + 0.6] });
  solid(b, -w, w, z0, z1);
}

/** 1965: three floors of four classrooms, a bare frame with a gallery to the court and thin sun fins behind. */
function block(b: Builder) {
  const x0 = -16, x1 = 16, z0 = -18.9, z1 = -14.9, f = 3.3, c = P.concrete;
  bx(b, x0, x1, 0, f * 3 - 0.1, z0, z1, P.stuccoIvory, Q);
  solid(b, x0, x1, z0, z1);
  for (let i = 1; i <= 3; i++) bx(b, x0 - 0.1, x1 + 0.1, i * f - 0.2, i * f, z0 - 0.35, z1 + 1.4, c, Q);
  for (let i = 1; i < 3; i++) bx(b, x0, x1, i * f, i * f + 0.95, z1 + 1.28, z1 + 1.4, i === 1 ? P.hajjBlue : P.cladYellow, Q);
  for (let i = 0; i <= 8; i++) b.box(0.28, f * 3, 0.28, c, { at: [x0 + 0.14 + i * 3.965, 0, z1 + 1.26], ...Q });
  const r: Rect[] = [], d: Rect[] = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { r.push([-12.9 + i * 8, j * f + 1.1, 4, 1.4]); d.push([-9.6 + i * 8, j * f, 1, 2.2]); }
  windows(b, r, [0, 0, z1], '+z', { frame: P.white });
  flats(b, d, P.doorBlue, [0, 0, z1], '+z', 0.03);
  windows(b, r.flatMap(([x, y]): Rect[] => [[x - 0.6, y - 0.1, 2.6, 1.6], [x + 3.4, y - 0.1, 2.6, 1.6]]), [0, 0, z0], '-z', { frame: P.white });
  for (let i = 0; i <= 12; i++) bx(b, x0 + i * 2.64 - 0.05, x0 + i * 2.64 + 0.05, 0.6, f * 3, z0 - 0.35, z0, c, Q);
  parapet(b, x0, x1, z0, z1 + 1.4, f * 3, 0.6, P.stuccoIvory, 0.2);
  // the stair tower on one end, with a water tank
  bx(b, x1, x1 + 2.8, 0, f * 3 + 2.6, z0 + 0.4, z1 + 1.2, P.stuccoIvory, Q);
  bx(b, x1 - 0.1, x1 + 2.95, f * 3 + 2.6, f * 3 + 2.8, z0 + 0.3, z1 + 1.35, c, Q);
  solid(b, x1, x1 + 2.8, z0 + 0.4, z1 + 1.2);
  flats(b, [[0, 1.2, 0.9, 10]], P.glassDark, [x1 + 1.4, 0, z1 + 1.2], '+z', 0.03);
  b.cyl(0.75, 1.3, P.concreteRaw, { at: [x1 + 1.4, f * 3 + 2.8, z0 + 2.4], segs: 8, ...Q });
  for (const x of [-12, -4, 4, 12]) tubeLight(b, [x, f * 2 - 0.35, z1 + 0.5], true, 3.6);
}

function yard(b: Builder, stone: number, wash: number, pale: number, later: boolean, now: boolean) {
  const X = 22.6, Z = 19.6;
  wall(b, 'x', Z - 0.15, -X, X, 0, 1.1, 0.3, stone, [{ at: 0, w: 5, h: 1.1 }]);
  b.sym((s) => bx(b, Math.min(s * 2.5, s * X), Math.max(s * 2.5, s * X), 1.1, 1.22, Z - 0.36, Z + 0.02, pale, Q));
  b.sym((s) => b.batterWall(0.9, 2.5, 0.7, stone, { at: [s * 2.9, 0, Z - 0.35], batter: 0.05, cavetto: 0.35, cavettoColor: pale }));
  b.sym((s) => wall(b, 'z', s * (X - 0.15), -Z + 0.3, Z - 0.3, 0, 2.4, 0.3, wash));
  wall(b, 'x', -Z + 0.15, -X, X, 0, 2.4, 0.3, wash);
  if (now) {
    b.sym((s) => {
      b.lattice(X - 3.6, 1.5, P.doorGreen, { at: [s * (X + 3.3) / 2, 1.22, Z - 0.2], pattern: 'bars', cells: [26, 1], backing: null });
      // the mural on the yard side of the walls: water, bank, sun, palms, a sail, in flat shapes
      const f = s > 0 ? '-x' : '+x', at: [number, number, number] = [s * (X - 0.3), 0, -4];
      flats(b, [[0, 0.2, 18, 2]], 0xbfe0ea, at, f, 0.02);
      flats(b, [[0, 0.2, 18, 0.6]], P.hajjBlue, at, f, 0.03);
      flats(b, [[-4, 0.8, 10, 0.22], [6, 0.8, 5, 0.16]], P.berseemGreen, at, f, 0.035);
      flats(b, [-7, -5.4, -2.6, 5].map((x): Rect => [x, 0.95, 0.12, 0.8]), P.bark, at, f, 0.04);
      flats(b, [-7, -5.4, -2.6, 5].map((x): Rect => [x, 1.65, 0.8, 0.3]), P.leafDark, at, f, 0.045);
      flats(b, [[2.2, 1.4, 0.6, 0.6]], P.reliefYellow, at, f, 0.04);
      flats(b, [[0.4, 0.55, 1.5, 0.2]], P.reliefRed, at, f, 0.045);
      flats(b, [[0.3, 0.8, 0.5, 1.1], [0.65, 0.8, 0.3, 0.7]], P.white, at, f, 0.045);
    });
  }
  flag(b, [5.4, 0, 3], 9, later ? [P.sloganRed, P.white, P.black] : [P.doorGreen]);
  // a court marked out for games
  for (const [w, d, x, z] of [[12, 0.12, 0, -4.8], [12, 0.12, 0, 2.6], [0.12, 7.4, -6, -1.1], [0.12, 7.4, 6, -1.1], [0.12, 7.4, 0, -1.1]]) b.box(w, 0.03, d, P.white, { at: [x, 0.05, z], ...Q });
  b.sym((s) => {
    b.box(0.14, 3, 0.14, P.steel, { at: [s * 6.6, 0.05, -1.1], ...Q });
    b.box(0.08, 0.9, 1.4, P.white, { at: [s * 6.45, 2.5, -1.1], ...Q });
  });
  b.sym((s) => {
    acacia(b, 6.5, [s * 9.4, 0, 17.4], { seed: s > 0 ? 3 : 6 });
    b.lasting(() => {
      for (const x of [5.6, 7.2, 12.4, 14]) b.blob(0.5, P.leafDark, { at: [s * x, 0.4, 17.4], detail: 0, ...Q });
    });
  });
}
