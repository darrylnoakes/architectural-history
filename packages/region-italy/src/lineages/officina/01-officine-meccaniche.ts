import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { goodsWagon, lin, rise, siding } from './shared';

/*
 * Engineering works by the station, c. 1900. Plot 40 × 28 (x ±20, z ±14): two brick sheds side by
 * side with their gables to the street, the office at the gate on the street line, the boiler house
 * and chimney behind it, and a railway siding along the back.
 */

const HE = 7.5; // eaves height of the sheds
const SW = 13; // span of each shed
const PITCH = 26;
const R = rise(SW, PITCH);
const ZF = 7; // front (gable) wall
const ZB = -10; // back (gable) wall
const D = ZF - ZB;
const T = 0.45; // wall thickness
const BAYS = 5;

type Face = '+z' | '-z' | '+x' | '-x';

/** An iron-framed factory window, cheaply: the dark glazing, a mullion, a transom and a stone sill. */
function factoryWindow(b: Builder, x: number, y: number, z: number, w: number, h: number, face: Face, shape: 'segmental' | 'round', trim: number) {
  b.panel(w, h, P.windowDark, { at: [x, y, z], facing: face, shape, depth: 0.05 });
  b.panel(0.09, h - (shape === 'round' ? 0.15 : 0.1), trim, { at: [x, y, z], facing: face, depth: 0.08 });
  b.panel(w, 0.09, trim, { at: [x, y + h * 0.55, z], facing: face, depth: 0.08 });
  b.panel(w + 0.3, 0.14, trim, { at: [x, y - 0.14, z], facing: face, depth: 0.14 });
}

/** One gable end of a shed, facing +Z (s = 1) or -Z (s = -1): pilaster strips, a thermal window, raking cornice. */
function gableEnd(b: Builder, cx: number, s: 1 | -1, brick: number, trim: number, door: 'arch' | 'dock' | 'small') {
  const z = s > 0 ? ZF : ZB;
  const face = s > 0 ? ('+z' as const) : ('-z' as const);
  const zo = z + s * 0.01;
  const pil = tint(brick, 0.05);
  // the wall and its gable triangle
  b.box(SW, HE, T, brick, { at: [cx, 0, z - (s * T) / 2] });
  b.extrude(
    [
      [-SW / 2, 0],
      [SW / 2, 0],
      [0, R],
    ],
    T,
    brick,
    { at: [cx, HE, z - (s * T) / 2] },
  );
  // pilaster strips: at the corners and either side of the doorway
  for (const x of [-SW / 2 + 0.35, -2.7, 2.7, SW / 2 - 0.35]) b.box(0.7, HE - 0.6, 0.2, pil, { at: [cx + x, 0.6, z + s * 0.1] });
  b.box(SW + 0.12, 0.6, 0.26, tint(brick, -0.1), { at: [cx, 0, z + s * 0.08] }); // plinth
  // raking brick cornice up both edges of the gable, with short returns at the eaves
  b.sym((k) => {
    b.beam([cx + k * (SW / 2 + 0.2), HE - 0.05, z + s * 0.12], [cx, HE + R + 0.12, z + s * 0.12], 0.5, 0.36, tint(brick, -0.06));
    b.box(1.3, 0.36, 0.5, tint(brick, -0.06), { at: [cx + k * (SW / 2 - 0.45), HE - 0.34, z + s * 0.12] });
  });
  // the thermal (lunette) window: a half-round in a brick arch, split by two mullions
  const lw = 6.4;
  const ly = HE - 0.8;
  b.panel(lw + 0.8, lw / 2 + 0.4, tint(brick, -0.1), { at: [cx, ly - 0.05, zo], facing: face, shape: 'round', depth: 0.06 });
  b.window(lw, lw / 2, { at: [cx, ly, zo + s * 0.03], facing: face, shape: 'round', frame: trim, glass: P.windowDark });
  for (const x of [-1.05, 1.05]) {
    const hgt = Math.sqrt((lw / 2 - 0.1) ** 2 - x * x);
    b.panel(0.12, hgt, trim, { at: [cx + x, ly, zo + s * 0.04], facing: face, depth: 0.14 });
  }
  b.box(lw + 0.4, 0.15, 0.3, trim, { at: [cx, ly - 0.15, z + s * 0.12] }); // sill
  // below: the doorway and two tall round-headed windows
  if (door === 'arch' || door === 'dock') {
    const dw = 4.2;
    const dy = door === 'dock' ? 1.15 : 0;
    const dh = door === 'dock' ? 3.9 : 5.0;
    b.panel(dw + 0.7, dh + 0.35, tint(brick, -0.1), { at: [cx, dy, zo], facing: face, shape: 'segmental' });
    b.panel(dw, dh, P.doorGreen, { at: [cx, dy, zo + s * 0.02], facing: face, shape: 'segmental', depth: 0.08 });
    b.panel(0.08, dh - 0.6, tint(P.doorGreen, -0.1), { at: [cx, dy, zo + s * 0.04], facing: face, depth: 0.1 });
    b.panel(dw - 0.4, 1.0, P.windowDark, { at: [cx, dy + dh - 1.45, zo + s * 0.04], facing: face, depth: 0.1 }); // fanlight
  } else {
    b.panel(1.6, 2.8, P.doorGreen, { at: [cx, 0, zo], facing: face, shape: 'segmental' });
    factoryWindow(b, cx, 3.6, zo, 2.0, 2.0, face, 'segmental', trim);
  }
  b.sym((k) => factoryWindow(b, cx + k * 4.6, 1.3, zo, 1.6, 4.0, face, 'round', trim));
}

/** One brick shed: walls, pilasters, windows, a Polonceau-truss roof of Marseille tiles and a ridge lantern. */
function shed(b: Builder, cx: number, brick: number, trim: number, roof: number, o: { front: 'arch'; back: 'dock' | 'small'; open: boolean; blind: 1 | -1 }) {
  const zc = (ZF + ZB) / 2;
  const pil = tint(brick, 0.05);
  gableEnd(b, cx, 1, brick, trim, o.front);
  gableEnd(b, cx, -1, brick, trim, o.back);
  // the long walls, divided into bays by pilaster strips, with a segmental window in each bay
  const bay = D / BAYS;
  b.sym((k) => {
    const x = cx + k * (SW / 2 - T / 2);
    const xs = cx + k * SW / 2;
    const face = k > 0 ? ('+x' as const) : ('-x' as const);
    b.box(T, HE, D - 2 * T, brick, { at: [x, 0, zc] });
    b.box(0.26, 0.6, D, tint(brick, -0.1), { at: [xs + k * 0.08, 0, zc] });
    for (let i = 1; i < BAYS; i++) b.box(0.2, HE - 0.6, 0.6, pil, { at: [xs + k * 0.1, 0.6, ZB + i * bay] });
    // the walls facing each other across the narrow alley between the sheds have no windows to see
    if (k !== o.blind) for (let i = 0; i < BAYS; i++) factoryWindow(b, xs + k * 0.01, 1.8, ZB + (i + 0.5) * bay, 2.0, 3.8, face, 'segmental', trim);
    b.box(0.5, 0.4, D + 0.2, tint(brick, -0.06), { at: [xs + k * 0.1, HE - 0.4, zc] }); // eaves cornice
  });

  // ---- the roof: two tiled slopes, each in a front and a back half, on iron trusses
  const ov = 0.45;
  const drop = (ov * R) / (SW / 2);
  const halves: [number, number][] = [
    [ZB - 0.25, zc],
    [zc, ZF + 0.25],
  ];
  b.sym((k) => {
    for (const [z0, z1] of halves) {
      if (o.open && k > 0 && z0 >= zc) continue; // cut away to show the trusses
      b.beam([cx + k * (SW / 2 + ov), HE - drop + 0.12, (z0 + z1) / 2], [cx, HE + R + 0.12, (z0 + z1) / 2], z1 - z0, 0.18, roof);
    }
  });
  // trusses at every pilaster line (Polonceau type: struts under the rafters, tie rods below), drawn
  // only where the roof is cut away to show them
  const iron = P.castIron;
  if (o.open) for (let i = 1; i < BAYS; i++) {
    const z = ZB + i * bay;
    const C: [number, number, number] = [cx, HE + 0.9, z];
    b.sym((k) => {
      const e: [number, number, number] = [cx + k * (SW / 2 - 0.3), HE - 0.1, z];
      const top: [number, number, number] = [cx, HE + R - 0.05, z];
      b.beam(e, top, 0.14, 0.22, iron, { jitter: false });
      const L = Math.hypot(SW / 2, R);
      const m: [number, number, number] = [cx + (k * SW) / 4, HE + R / 2, z];
      const n: [number, number, number] = [m[0] - (k * R) / L * 1.1, m[1] - (SW / 2 / L) * 1.1, z];
      b.beam(m, n, 0.08, 0.08, iron, { jitter: false });
      b.beam(e, n, 0.05, 0.05, iron, { jitter: false });
      b.beam(n, C, 0.05, 0.05, iron, { jitter: false });
    });
    b.beam(C, [cx, HE + R - 0.1, z], 0.05, 0.05, iron, { jitter: false });
  }
  // the raised ridge lantern that let out heat and fumes, louvred along both sides
  const ll = D - 3.0;
  b.box(1.7, 1.0, ll, tint(brick, -0.04), { at: [cx, HE + R - 0.35, zc] });
  b.sym((k) => b.panel(ll - 0.6, 0.55, tint(P.castIron, 0.15), { at: [cx + k * 0.85, HE + R - 0.05, zc], facing: k > 0 ? '+x' : '-x', depth: 0.05 }));
  b.gable(1.7, ll, 0.55, roof, { at: [cx, HE + R + 0.65, zc], overhang: 0.3, thick: 0.12 });
}

export const officineMeccaniche: BuildingDef = {
  id: 'officine-meccaniche',
  name: 'Engineering works by the station (officine meccaniche)',
  style: 'Brick industrial, with a later office in Stile Liberty',
  date: 'c. 1898',
  summary:
    'Industry no longer had to sit by the river: steam engines, and after about 1900 electric motors, could drive machines anywhere, and the railway brought coal and iron and took away what was made. ' +
    'So engineering works were built by the station, repairing locomotives and making boilers, pumps and farm machinery in plain brick sheds roofed on light iron trusses. ' +
    'Even a shed was given some dignity: pilaster strips, a brick cornice and a great half-round window in each gable, borrowed from the baths of ancient Rome. ' +
    'Works like this went up from the 1890s to the 1920s, and from about 1902 the office at the gate, as here, was often rebuilt in the new floral Stile Liberty.',
  materials: ['brick', 'cast and wrought iron', 'Marseille roof tiles', 'lime plaster', 'glass'],
  lookFor: [
    { label: 'Thermal window', note: 'A half-round window split in three by two mullions, called a thermal window because it copies the great windows of the Roman baths.', at: [-11, 8.6, 7.2] },
    { label: 'Ridge lantern', note: 'A raised, louvred strip along the ridge let the heat and smoke of the forges escape.', at: [4, 12.2, -1.5] },
    { label: 'Iron roof trusses', note: 'Light trusses of iron bars and rods, of the type devised by the French engineer Camille Polonceau, span the shed without any posts in the way of the machines.', at: [7.5, 9.6, 3.6] },
    { label: 'Office in Stile Liberty', note: 'The clerks and the owner worked at the gate, in an office rebuilt a few years after the sheds, behind plaster and wrought iron dressed with tiles painted with flowers.', at: [15.4, 5.8, 12.9] },
    { label: 'Railway siding', note: 'A short branch from the station line ran along the back, so wagons could be loaded straight from the loading platform.', at: [-11, 2.6, -12.4] },
  ],
  influences: ['liberty-style'],
  build(b) {
    const brick = b.pick([P.brickRed, P.brickOrange, tint(P.brickRed, 0.04)]);
    const trim = b.pick([P.stucco, P.travertine]);
    const roof = P.tileRed;
    const open = b.cutaway;

    b.box(40, 0.04, 28, tint(P.gravel, -0.04), { at: [0, 0, 0], jitter: false });

    // ---- the two sheds
    const ax = -11;
    const bx = 4;
    shed(b, ax, brick, trim, roof, { front: 'arch', back: 'dock', open: false, blind: 1 });
    shed(b, bx, tint(brick, 0.02), trim, roof, { front: 'arch', back: 'small', open, blind: -1 });
    // painted name bands over the doorways
    for (const x of [ax, bx]) b.panel(4.6, 0.6, trim, { at: [x, 5.6, ZF + 0.02], facing: '+z' });

    // inside the second shed, seen where the roof is cut away: a line shaft driving lathes by belts
    if (open) {
      b.box(SW - 2 * T, 0.05, D - 2 * T, tint(P.concrete, -0.1), { at: [bx, 0, (ZF + ZB) / 2], jitter: false });
      for (const x of [bx - 2.2, bx + 2.2]) {
        b.log(0.07, D - 2, P.steel, { at: [x, 5.6, (ZF + ZB) / 2], axis: 'z', segs: 6 });
        for (const z of lin(4, ZB + 2.5, ZF - 2.5)) {
          b.log(0.3, 0.16, P.castIron, { at: [x, 5.38, z], axis: 'x', segs: 8 });
          const lx = x + Math.sign(x - bx) * 1.6;
          b.box(0.8, 1.0, 2.2, P.doorGreen, { at: [lx, 0, z] }); // a lathe on its bed
          b.box(0.5, 0.5, 0.6, tint(P.doorGreen, -0.1), { at: [lx, 1.0, z - 0.7] });
          b.beam([x, 5.66, z], [lx, 1.3, z - 0.7], 0.12, 0.02, P.black, { jitter: false }); // belt
        }
        for (const z of lin(4, ZB + 1, ZF - 1)) b.box(0.05, HE - 5.6, 0.05, P.castIron, { at: [x, 5.75, z] });
      }
      b.figure({ at: [bx + 0.5, 0, 1.0], color: P.doorBlue });
    }

    // ---- the loading platform behind the first shed and the siding from the station
    b.box(SW, 1.15, 1.4, tint(brick, -0.08), { at: [ax, 0, ZB - 0.7] });
    b.box(SW + 0.1, 0.12, 1.5, P.travertine, { at: [ax, 1.15, ZB - 0.7] });
    b.deck(SW, 1.4, 1.27, { at: [ax, 0, ZB - 0.7] });
    siding(b, -12.6, -20, 20);
    goodsWagon(b, -11, -12.6, 0.43, b.pick([0x7a4a3a, 0x6e5a48]));
    b.box(1.0, 1.3, 0.5, P.iron, { at: [19, 0, -12.6] }); // buffer stop
    for (const z of [-12.1, -13.1]) b.box(0.3, 0.9, 0.3, P.oakDark, { at: [19.2, 0, z] });

    // ---- the office at the gate, on the street line, in a sober Stile Liberty
    const ox = 15.4;
    const oz = 9.35;
    const ow = 7.2;
    const od = 6.5;
    const of = oz + od / 2;
    const plaster = b.pick([P.intonacoCream, P.intonacoOchre, P.intonacoRose]);
    const g = 4.0;
    const oh = g + 3.6;
    b.box(ow, oh, od, plaster, { at: [ox, 0, oz] });
    b.box(ow + 0.1, 1.0, od + 0.1, tint(trim, -0.1), { at: [ox, 0, oz] }); // plinth
    b.box(ow + 0.1, 0.2, od + 0.1, trim, { at: [ox, g, oz] }); // string course
    b.box(ow + 0.1, 0.55, od + 0.1, P.faience, { at: [ox, oh - 0.75, oz] }); // tile frieze
    for (const x of lin(6, ox - ow / 2 + 0.6, ox + ow / 2 - 0.6)) b.panel(0.45, 0.4, b.pick([P.cladGreen, P.doorYellow, P.intonacoRose]), { at: [x, oh - 0.68, of + 0.05], facing: '+z', shape: 'circle' });
    b.box(ow + 0.5, 0.25, od + 0.5, trim, { at: [ox, oh - 0.2, oz] }); // cornice
    b.hip(ow + 1.2, od + 1.2, 1.45, P.coppi, { at: [ox, oh + 0.05, oz] });
    // the front: a door under an iron-and-glass canopy, a little balcony of wrought iron above
    // windows in moulded surrounds with curved heads, a painted tile of flowers over each on the show sides
    const lib = (x: number, y: number, w: number, h: number, face: Face, z: number, plain = false) => {
      if (plain) b.panel(w + 0.3, h + 0.3, trim, { at: [x, y - 0.15, z], facing: face, depth: 0.04 });
      else b.panel(w + 0.4, h + 0.35, trim, { at: [x, y - 0.15, z], facing: face, shape: 'segmental', depth: 0.04 });
      b.window(w, h, { at: [x, y, z], facing: face, frame: P.white, bars: [2, 1] });
      if (!plain) b.panel(0.7, 0.35, P.cladGreen, { at: [x, y + h + 0.3, z], facing: face, depth: 0.08 });
    };
    b.panel(1.6, 2.9, P.doorBlack, { at: [ox, 0, of + 0.01], facing: '+z', shape: 'segmental' });
    b.panel(2.1, 3.25, trim, { at: [ox, 0, of], facing: '+z', shape: 'segmental', depth: 0.04 });
    b.box(2.8, 0.08, 1.3, P.glass, { at: [ox, 3.25, of + 0.65], mat: 'glass' });
    b.box(2.9, 0.12, 0.08, P.castIron, { at: [ox, 3.2, of + 1.3] });
    b.sym((k) => b.beam([ox + k * 1.4, 3.25, of + 1.3], [ox + k * 1.0, 2.2, of], 0.05, 0.05, P.castIron, { jitter: false }));
    b.sym((k) => lib(ox + k * 2.3, 1.2, 1.2, 2.2, '+z', of));
    for (const x of [-2.3, 0, 2.3]) lib(ox + x, g + 0.9, 1.1, 2.0, '+z', of);
    b.box(2.0, 0.15, 0.8, trim, { at: [ox, g + 0.75, of + 0.4] });
    b.box(2.0, 0.9, 0.04, P.castIron, { at: [ox, g + 0.9, of + 0.78] });
    // the side to the yard and the back
    for (const z of [oz - 1.5, oz + 1.5]) {
      lib(ox - ow / 2, 1.2, 1.1, 2.2, '-x', z);
      lib(ox - ow / 2, g + 0.9, 1.1, 2.0, '-x', z);
      lib(ox + ow / 2, g + 0.9, 1.1, 2.0, '+x', z, true);
    }
    for (const x of [-1.8, 1.8]) {
      lib(ox + x, 1.2, 1.1, 2.2, '-z', oz - od / 2, true);
      lib(ox + x, g + 0.9, 1.1, 2.0, '-z', oz - od / 2, true);
    }

    // ---- the street boundary: a brick wall with railings, and the gate with its piers
    const sz = of - 0.2;
    const gx0 = 6.0;
    const gx1 = 11.0;
    b.box(gx0 + 20, 0.8, 0.45, brick, { at: [(-20 + gx0) / 2, 0, sz] });
    b.box(gx0 + 20, 0.1, 0.55, trim, { at: [(-20 + gx0) / 2, 0.8, sz] });
    for (const x of lin(30, -19.8, gx0 - 0.4)) b.box(0.04, 1.2, 0.04, P.castIron, { at: [x, 0.9, sz], jitter: false });
    b.box(gx0 + 20, 0.06, 0.06, P.castIron, { at: [(-20 + gx0) / 2, 2.05, sz], jitter: false });
    for (const x of [gx0, gx1]) {
      b.box(0.8, 3.2, 0.8, brick, { at: [x, 0, sz] });
      b.box(1.0, 0.25, 1.0, trim, { at: [x, 3.2, sz] });
      b.sphere(0.32, trim, { at: [x, 3.75, sz], segs: 8 });
    }
    // the iron gate leaves, standing open into the yard
    b.sym((k) => {
      const hx = k > 0 ? gx1 - 0.4 : gx0 + 0.4;
      b.group({ at: [hx, 0, sz], rotY: -k * 1.2 }, () => {
        const lw = 2.1;
        b.box(lw, 0.08, 0.06, P.castIron, { at: [-k * lw / 2, 0.2, 0] });
        b.box(lw, 0.08, 0.06, P.castIron, { at: [-k * lw / 2, 2.4, 0] });
        for (const x of lin(7, 0.05, lw - 0.05)) b.box(0.04, 2.3, 0.04, P.castIron, { at: [-k * x, 0.15, 0], jitter: false });
      });
    });
    b.box(gx1 - gx0, 0.05, 2.0, P.cobble, { at: [(gx0 + gx1) / 2, 0.02, sz - 1.0], jitter: false });

    // ---- the boiler house and its square brick chimney behind the office
    const kx = 16;
    const kz = -5.3;
    b.box(7, 5.2, 6.6, brick, { at: [kx, 0, kz] });
    b.gable(7, 6.6, rise(6.6, 24), roof, { at: [kx, 5.2, kz], overhang: 0.35, wall: brick });
    b.panel(2.0, 3.0, P.doorBlack, { at: [kx - 3.51, 0, kz], facing: '-x', shape: 'segmental' });
    for (const z of [kz - 2, kz + 2]) factoryWindow(b, kx - 3.51, 1.6, z, 1.2, 2.2, '-x', 'segmental', trim);
    for (const x of [kx - 1.8, kx + 1.8]) factoryWindow(b, x, 1.6, kz + 3.31, 1.2, 2.2, '+z', 'segmental', trim);
    const cz = -10.0;
    b.box(2.4, 3.2, 2.4, brick, { at: [kx, 0, cz] });
    b.box(2.7, 0.35, 2.7, trim, { at: [kx, 3.2, cz] });
    b.cyl(1.2, 19, brick, { at: [kx, 3.55, cz], rTop: 0.78, segs: 4, rotY: Math.PI / 4 });
    b.cyl(0.98, 0.6, tint(brick, -0.08), { at: [kx, 22.45, cz], rTop: 1.05, segs: 4, rotY: Math.PI / 4 });
    b.cyl(1.05, 0.3, tint(brick, -0.08), { at: [kx, 23.05, cz], segs: 4, rotY: Math.PI / 4 });
    b.box(1.2, 1.4, 1.6, brick, { at: [kx, 0, cz + 1.8] }); // flue from the boiler
    b.loose(() => {
      b.blob(1.4, 0x3e3e40, { at: [11.5, 0, kz - 1.0], stretch: [0.6, 0.45, 1.2] }); // coal heap
    });

    // ---- the yard: iron bars, a casting, a handcart, a tree by the office
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.box(5.5, 0.18, 0.2, P.iron, { at: [-2, 0.04 + i * 0.18, 9.6 + (i % 2) * 0.12] });
      for (const x of [-4.5, 0.5]) b.box(0.3, 0.2, 1.2, P.oakDark, { at: [x, 0, 9.7] });
      b.cyl(0.9, 0.7, P.iron, { at: [-6.6, 0, 10.4], segs: 12 });
    });
    b.loose(() => {
      b.group({ at: [-14, 0, 10.2], rotY: 0.4 }, () => {
        b.box(1.2, 0.12, 2.0, P.oak, { at: [0, 0.6, 0] });
        b.sym((k) => b.log(0.55, 0.08, P.oakDark, { at: [k * 0.68, 0.05, 0.2], segs: 10 }));
        b.sym((k) => b.beam([k * 0.45, 0.7, -1.0], [k * 0.45, 0.6, -2.2], 0.06, 0.06, P.oak));
      });
    });
    b.tree(6.5, { at: [17, 0, 2.6], kind: 'round' });

    b.collider(SW, D, { at: [ax, 0, (ZF + ZB) / 2] });
    b.collider(SW, D, { at: [bx, 0, (ZF + ZB) / 2] });
    b.collider(ow, od, { at: [ox, 0, oz] });
    b.collider(7, 6.6, { at: [kx, 0, kz] });
    b.collider(2.4, 4.2, { at: [kx, 0, cz + 0.9] });
    b.collider(SW, 1.4, { at: [ax, 0, ZB - 0.7] });
    b.collider(gx0 + 20, 0.5, { at: [(-20 + gx0) / 2, 0, sz] });
  },
};
