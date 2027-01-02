import { P, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, STRAW, bx, dish, doorSide, flats, floors, heap, jar, maybe, onFace, oneOf, trait, washing, type Block, type Rect } from './shared';

/** 1965 to today: a concrete frame that gains a floor when there is money. */
export const frameHouse: BuildingDef = {
  id: 'frame-house',
  name: 'Concrete frame, one floor at a time',
  style: 'Contemporary vernacular',
  date: '1965',
  summary:
    'A frame of concrete posts and slabs, filled in with red brick. It takes a few men and no architect, and it can be built one floor at a time: a shop and one floor now, another when a son marries or wages come from abroad. That is why the steel rods are left standing on the roof. ' +
    'Only the street front is plastered and painted. The sides are bare, since a neighbour will build against them. ' +
    'Within a generation this replaced the mud-brick house of five thousand years. It is stronger and needs no yearly plastering, but it is hotter in summer and colder in winter.',
  materials: ['reinforced concrete', 'fired red brick', 'cement render and paint', 'steel doors and shutters'],
  lookFor: [
    { label: 'Waiting rods', note: 'The steel of the columns is left long, ready to be joined to the next floor. In many houses it waits for decades.', at: [4.2, 7.2, 5.4] },
    { label: 'Concrete frame', note: 'Four rows of posts carry every floor. The brick between them holds up nothing but itself.', at: [4.6, 3.3, 1.6] },
    { label: 'Red-brick infill', note: 'First made of field soil or river mud. The High Dam stopped the yearly silt, and a law of 1983 forbade stripping the fields of their soil, so makers turned to desert clay, though digging soil did not end at once.', at: [4.6, 1.6, -2.4] },
    { label: 'Roller shutter', note: 'The ground floor is let as a shop or kept as a store.', at: [-1.9, 1.5, 5.9] },
    { label: 'Painted front', note: 'Paint and plaster stop at the corner.', at: [1.2, 5.6, 5.9] },
  ],
  modelledOn: 'Generic: the commonest building in every town of Upper Egypt today.',
  influences: ['gulf-money'],
  revisions: [
    { year: 1985, note: 'By the middle 1980s wages from the Gulf and Iraq have added upper floors, each with a balcony that stands out over the lane on the end of its slab. The rods are still there.' },
    { year: 2008, note: 'By 2008 it has grown to about five storeys, a flat for each married son, with water tanks and satellite dishes on the roof. The rods wait for the next floor.' },
  ],
  build(b) {
    const s = doorSide(b);
    const G = 3.3, fh = 3.0, zf = 5.8, zb = -6.2, D = zf - zb, zm = (zf + zb) / 2;
    const n85 = oneOf(b, 'n85', [2, 1, 3, 2]), n08 = n85 + oneOf(b, 'n08', [2, 2, 1, 3]);
    const n = b.since(2008) ? n08 : b.since(1985) ? n85 : 1; // floors above the shop
    const top = G + n * fh;
    const brick = tint(P.redBrickInfill, b.variant ? (trait(b, 'brick') - 0.5) * 0.07 : 0);
    const conc = P.concreteRaw;
    const paints = [P.stuccoIvory, 0xd9b48c, 0xa9c4c0, 0xd8a08c, 0xb9c79a, P.khedivalOchre, conc];
    const p0 = b.variant ? Math.floor(trait(b, 'paint') * 6) : 1;
    const trim = oneOf(b, 'trim', [0x8c5a3c, P.hajjBlue, P.shutterGreenNile, 0x7a4038]);
    const wall = (y0: number, h: number): Block => ({ x0: -4.5, x1: 4.5, z0: zb, z1: zf, y0, h, lean: 0, roof: y0 + h });
    const cols = [zf - 0.2, 1.75, -2.25, zb + 0.2];

    /** One storey: brick between the posts and under the slab, all in the open on three sides, painted in front. */
    const storey = (i: number) => {
      const y = i === 0 ? 0 : G + (i - 1) * fh, h = i === 0 ? G : fh;
      const k = wall(y, h);
      bx(b, -4.5, 4.5, y, y + h, zb, zf, tint(brick, ((i * 5) % 3) * 0.02 - 0.02));
      for (const f of ['+x', '-x', '-z'] as const)
        onFace(b, k, f, (u) => {
          // (the posts run up through every floor: they are drawn once, from the ground floor)
          const r: Rect[] = i ? [] : f === '-z' ? [-4.35, -1.45, 1.45, 4.35].map((x): Rect => [x, 0, 0.3, top]) : cols.map((z): Rect => [u(z), 0, 0.4, top]);
          r.push([f === '-z' ? 0 : u(zm), h - 0.34, f === '-z' ? 9 : D, 0.34]);
          flats(b, r, conc, 0.02);
          if (f === '-z') {
            flats(b, [[-2.9, 1.2, 1.0, 1.1], [2.9, 1.2, 1.0, 1.1], [0, 1.7, 0.5, 0.5]], P.windowDark, 0.03);
            return;
          }
          // smears of mortar, and here and there a hole left for a window
          if (i > 0 && (i + (f === '+x' ? 1 : 0)) % 3 === 0) flats(b, [[u(-4.2), 1.3, 0.9, 1.0]], P.windowDark, 0.03);
          flats(b, [[u(3.7 - ((i * 3) % 4) * 1.9), 0.3 + (i % 2) * 0.5, 1.5, 0.9]], tint(brick, 0.05), 0.01);
        });
    };
    storey(0);

    // ---- the ground floor: the shop, the door of the house
    const g = wall(0, G);
    const sx = -s * 1.75, dx = s * 3.05;
    onFace(b, g, '+z', () => {
      flats(b, [[0, 0, 9, G]], paints[p0], 0.02);
      flats(b, [[0, 0, 9, 0.5]], tint(trim, 0.05), 0.027);
      const open = maybe(b, 'open', 0.5, false);
      flats(b, [[sx, 0.05, 4.4, 2.6]], tint(conc, -0.1), 0.035);
      const leaf = oneOf(b, 'shut', [0x7d8f98, P.hajjBlue, P.shutterGreenNile]);
      for (const c of [-1.08, 1.08]) {
        const up = open && c * s < 0;
        flats(b, [[sx + c, up ? 2.1 : 0.05, 1.95, up ? 0.45 : 2.5]], leaf, 0.05);
        const r: Rect[] = [];
        for (let y = up ? 2.2 : 0.3; y < 2.5; y += 0.27) r.push([sx + c, y, 1.95, 0.05]);
        flats(b, r, tint(leaf, -0.08), 0.06);
        if (up) {
          flats(b, [[sx + c, 0.05, 1.95, 2.05]], SHADE, 0.045);
          flats(b, [[sx + c, 1.95, 1.3, 0.07]], P.windowLit, 0.06);
          b.light([sx + c, 0, 1.0], 2.8, 0xe8f2ff);
          flats(b, [[sx + c, 0.5, 1.8, 0.35], [sx + c, 1.2, 1.8, 0.3]], P.reliefYellow, 0.055);
        }
      }
      bx(b, sx - 2.2, sx + 2.2, 2.72, 3.12, 0, 0.12, oneOf(b, 'sign', [P.reliefRed, P.hajjBlue, P.reliefGreen]));
      flats(b, [[sx - 0.3, 2.85, 2.2, 0.07], [sx + 0.3, 2.98, 1.5, 0.05]], P.white, 0.135);
      flats(b, [[dx, 0.05, 1.35, 2.45]], tint(trim, -0.06), 0.04);
      flats(b, [[dx - 0.31, 0.15, 0.55, 2.2], [dx + 0.31, 0.15, 0.55, 2.2]], trim, 0.055);
      flats(b, [[dx - 0.31, 1.1, 0.35, 1.0], [dx + 0.31, 1.1, 0.35, 1.0]], P.windowDark, 0.065);
    });
    bx(b, -4.5, 4.5, 0, 0.14, zf, zf + 0.7, conc);

    // ---- the upper floors
    for (let i = 1; i <= n; i++) {
      storey(i);
      const y = G + (i - 1) * fh;
      const bare = b.variant > 0 && i === n && n > 1 && trait(b, 'bare') < 0.4; // the newest floor not yet plastered
      const paint = bare ? conc : paints[(p0 + (b.variant && trait(b, 'each') < 0.45 ? i : 0)) % 6];
      onFace(b, wall(y, fh), '+z', () => {
        if (bare) {
          flats(b, [...[-4.35, 0, 4.35].map((x): Rect => [x, 0, 0.3, fh]), [0, fh - 0.34, 9, 0.34]], conc, 0.02);
        } else flats(b, [[0, 0, 9, fh]], paint, 0.02);
        flats(b, [[0, -0.12, 9, 0.24]], bare ? conc : tint(trim, 0.04), 0.03);
        const wx = -s * 2.4, bxm = s * 1.9; // the window, and the balcony door (a second window on the first floor, which has no balcony)
        const v0 = i === 1 ? 0.85 : 0.05, vh = 2.3 - v0;
        flats(b, [[wx, 0.85, 1.5, 1.45], [bxm, v0, 1.7, vh]], bare ? SHADE : tint(trim, -0.02), 0.035);
        if (!bare) {
          flats(b, [[wx - 0.36, 0.92, 0.64, 1.3], [wx + 0.36, 0.92, 0.64, 1.3], [bxm - 0.4, v0 + 0.06, 0.7, vh - 0.13], [bxm + 0.4, v0 + 0.06, 0.7, vh - 0.13]], P.windowDark, 0.05);
          const L: Rect[] = [];
          for (const x of [wx - 0.36, wx + 0.36, ...(i === 1 ? [bxm - 0.4, bxm + 0.4] : [])]) for (const v of [1.0, 1.2, 1.4]) L.push([x, v, 0.64, 0.07]);
          flats(b, L, trim, 0.06);
        }
        if (i === 1) return;
        // the balcony, a slab run out over the lane with a wall or a rail
        const x0 = Math.min(s * 0.2, s * 4.4), x1 = Math.max(s * 0.2, s * 4.4), d = 1.25;
        bx(b, x0, x1, -0.16, 0.02, 0, d, conc);
        if (bare) return;
        const solid = b.variant === 0 ? i % 2 === 0 : trait(b, 'rail') < 0.5;
        if (solid) {
          bx(b, x0, x1, 0.02, 0.95, d - 0.12, d, paint);
          for (const x of [x0, x1 - 0.12]) bx(b, x, x + 0.12, 0.02, 0.95, 0.02, d - 0.12, paint);
          flats(b, [[(x0 + x1) / 2, 0.3, x1 - x0 - 0.8, 0.3]], trim, d + 0.015);
        } else {
          const rail = (w: number, m: number): Rect[] => [[0, 0.9, w, 0.07], [0, 0.1, w, 0.05], ...Array.from({ length: m }, (_, j): Rect => [-w / 2 + ((j + 0.5) * w) / m, 0.1, 0.05, 0.8])];
          b.group({ at: [(x0 + x1) / 2, 0, d - 0.05] }, () => flats(b, rail(x1 - x0, 9), trim, 0));
          for (const x of [x0 + 0.03, x1 - 0.03]) b.group({ at: [x, 0, d / 2], rotY: Math.PI / 2 }, () => flats(b, rail(d - 0.1, 3), trim, 0));
        }
        if (trait(b, `line${i}`) < 0.4) washing(b, [x0 + 0.2, 2.3, d - 0.1], [x1 - 0.2, 2.3, d - 0.1], [P.white, P.reliefRed, P.hajjBlue], `cloth${i}`);
      });
    }

    // ---- the roof: stubs of the next floor's posts and their rods, a low wall, the stair head
    floors(b, [[-4.4, 4.4, zb + 0.1, zf - 0.1]], top + 0.02, tint(conc, -0.04));
    const R = new Mesh(), C = new Mesh();
    const stub = (x: number, z: number) => {
      const q = (k: number, y: number): [number, number, number] => [x + (k === 1 || k === 2 ? 0.16 : -0.16), top + y, z + (k < 2 ? 0.18 : -0.18)];
      for (let k = 0; k < 4; k++) C.quad(q(k, 0), q((k + 1) % 4, 0), q((k + 1) % 4, 0.42), q(k, 0.42));
      C.quad(q(0, 0.42), q(1, 0.42), q(2, 0.42), q(3, 0.42));
    };
    for (const x of [-4.3, 0, 4.3])
      for (const z of cols) {
        if (x === 0 && z < 1) continue;
        stub(x, z);
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const X = x + i * 0.1, Z = z + j * 0.12, h = 1.25 + ((i + 2 * j + 5 + Math.round(x + z)) % 3) * 0.14, t = 0.024;
          const e = i * 0.05;
          // (one blade each, half of them turned across the others)
          const [p, q] = b.variant && i === j ? [0, t * 1.3] : [t * 1.3, 0];
          R.quad([X - p, top + 0.4, Z - q], [X + p, top + 0.4, Z + q], [X + p + e, top + h, Z + q + e], [X - p + e, top + h, Z - q + e]);
          if (!b.variant) R.quad([X, top + 0.4, Z - t], [X, top + 0.4, Z + t], [X + e, top + h, Z + t + e], [X + e, top + h, Z - t + e]);
        }
      }
    R.add(b, 0x6b4a3a);
    C.add(b, conc);
    const pw = 0.75;
    bx(b, -4.5, 4.5, top, top + pw, zf - 0.12, zf, tint(paints[p0], -0.02));
    for (const x of [-4.5, 4.38]) bx(b, x, x + 0.12, top, top + pw - 0.15, zb, zf - 0.12, brick);
    bx(b, -4.38, 4.38, top, top + pw - 0.15, zb, zb + 0.12, brick);
    const hx = s * 2.3;
    bx(b, hx - 1.3, hx + 1.3, top, top + 2.4, -5.6, -2.4, brick);
    bx(b, hx - 1.4, hx + 1.4, top + 2.4, top + 2.56, -5.7, -2.2, conc);
    b.group({ at: [hx, top, -2.4] }, () => flats(b, [[-0.5, 0.02, 0.85, 1.95]], trim, 0.03));
    if (maybe(b, 'wash', 0.65)) washing(b, [-s * 4.0, top + 1.55, 0.8], [s * 1.0, top + 1.55, 1.6], [P.white, P.reliefRed, P.hajjBlue, P.reliefGreen], 'cloth', 1.55);
    if (maybe(b, 'loft', 0.35, false)) {
      // a pigeon loft of odd boards on legs
      const lx = -s * 2.7;
      for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) b.cyl(0.05, 1.0, P.palmLog, { at: [lx + x, top, -4.4 + z], segs: 4, ...Q });
      bx(b, lx - 1, lx + 1, top + 1.0, top + 2.3, -5.2, -3.6, tint(P.palmLog, 0.05));
      b.group({ at: [lx, top + 1, -3.6] }, () => flats(b, [[-0.6, 0.3, 0.3, 0.3], [0, 0.3, 0.3, 0.3], [0.6, 0.3, 0.3, 0.3], [-0.3, 0.8, 0.3, 0.3], [0.3, 0.8, 0.3, 0.3]], SHADE, 0.02));
    } else heap(b, [-s * 3.2, top + 0.02, -4.6], 0.9, 0.7, STRAW);
    if (b.since(2008)) {
      const tanks = b.variant ? 1 + Math.floor(trait(b, 'tanks') * 3) : 2;
      for (let i = 0; i < tanks; i++) {
        const c = i % 2 ? P.sintexBlack : tint(P.hajjBlue, -0.05), at: [number, number, number] = [hx - 0.75 + i * 0.95, top + 2.56, -4.6 + (i % 2) * 0.9];
        b.lathe([[0.45, 0], [0.45, 0.8], [0.2, 1.07], [0, 1.1]], c, { at, segs: 8, ...Q });
      }
      for (let i = 0, m = b.variant ? 1 + Math.floor(trait(b, 'dishes') * 4) : 3; i < m; i++) dish(b, [-s * (3.7 - i * 1.15), top, 2.9 + (i % 2) * 0.9], 0.7);
    } else if (b.since(1985)) {
      // a television aerial
      b.cyl(0.03, 2.6, P.steel, { at: [-s * 2, top, 3], segs: 4, ...Q });
      for (const y of [2.1, 2.35, 2.55]) b.box(0.9 - y * 0.1, 0.03, 0.03, P.steel, { at: [-s * 2, top + y, 3], ...Q });
    }

    // ---- the strip behind, inside a brick wall; the waste pipe
    floors(b, [[-4.4, 4.4, -7.9, zb]], 0.02, tint(P.desertSand, -0.14));
    bx(b, -4.5, 4.5, 0, 1.7, -7.95, -7.78, brick);
    for (const x of [-4.5, 4.33]) bx(b, x, x + 0.17, 0, 1.7, -7.78, zb, brick);
    b.group({ at: [0, 0, -7.95], rotY: Math.PI }, () => flats(b, [[-s * 2.6, 0, 1.0, 1.65]], trim, 0.02));
    b.group({ at: [0, 0, zb], rotY: Math.PI }, () => flats(b, [[0, 0, 0.9, 1.95]], trim, 0.04));
    bx(b, 0.62, 0.74, 0, top, zb - 0.13, zb - 0.02, tint(conc, 0.08));
    jar(b, [-s * 3.6, 0, -7.0], 0.28, P.mudBrickPale, 1.2);

    b.collider(9, D + 0.1, { at: [0, 0, zm] });
    b.collider(9, 0.3, { at: [0, 0, -7.86] });
  },
};
