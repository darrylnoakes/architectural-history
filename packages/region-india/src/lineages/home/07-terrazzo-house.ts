import { P, charpoy, handPump, mix, neem, tint, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import { Q, SHADE, acUnit, arc, bicycle, bx, dish, doorSide, flats, floors, leaves, parkedCar, oneOf, plate, ribbon, scooter, tank, trait, washing, wire } from './shared';

/** 1962: a clerk's or trader's house in a colony laid out since Independence. */
export const terrazzoHouse: BuildingDef = {
  id: 'terrazzo-house',
  name: 'Colony house with a terrazzo floor',
  style: 'Post-Independence domestic modern',
  date: '1962',
  summary:
    'After 1947 the town spread over fields beside the railway in “colonies”, plots of equal size on straight roads. A clerk with a loan or a trader who had come through Partition could put up a house of brick with roofs of reinforced concrete, designed by a draughtsman from a pattern everyone knew. ' +
    'Concrete spans further than stone and carries thin slabs out over the windows for shade; the rounded veranda is a memory of the Art Deco villas of Bombay. ' +
    'For the first time the house stands apart from its neighbours and looks outward to a garden and a gate, though the family still sleeps on the roof and washes in a court behind. A second floor was always meant, and the roof slab was made ready to carry it.',
  materials: ['brick and cement plaster', 'reinforced concrete slabs', 'terrazzo floors', 'steel windows and grilles', 'distemper'],
  lookFor: [
    { label: 'Rounded veranda', note: 'The corner of the slab is swept round in a quarter circle. Curved concrete was easy to cast and looked modern.', at: [2.6, 3.65, 6.2] },
    { label: 'Terrazzo floor', note: 'Chips of marble in coloured cement, ground smooth and polished: cool, hard and easy to wash. The pattern was laid out with thin strips of glass or metal.', at: [0.7, 0.6, 4.9] },
    { label: 'Concrete sunshade', note: 'A thin slab over each window does the work of the old stone eave without a bracket.', at: [-3.0, 2.95, 6.5] },
    { label: 'Steel grille', note: 'Flat bars welded into a simple pattern keep out thieves and monkeys and let in the air.', at: [-3.7, 1.9, 6.15] },
    { label: 'Sheet-steel gate', note: 'The garden wall and its gate are new things for a town house, which used to open straight on the lane.', at: [4.3, 1.0, 9.85] },
  ],
  modelledOn: 'Generic. Houses of this pattern are common in the post-Independence colonies of north Indian towns.',
  influences: ['art-deco'],
  revisions: [
    { year: 1984, note: 'In 1984, with a son married, a second floor was added, and a television aerial went up on the roof. The state broadcaster was building more than a hundred new transmitters in these years, most of them small ones to serve single towns.' },
    { year: 2004, note: 'By 2004 the front was faced with glazed tiles, a split air-conditioner hung on the wall, a dish and a black plastic tank stood on the roof, and a car filled the drive.' },
  ],
  build(b) {
    const g = doorSide(b); // the side of the drive, the gate and the veranda
    const w = b.variant === 0 ? 8.8 : oneOf(b, 'width', [8.2, 8.8, 9.2]);
    const xs = g * -5.8; // the wall by the neighbour
    const X = (u: number) => xs + g * u; // metres in from that wall
    const wash = oneOf(b, 'distemper', [P.distemperGreen, P.distemperPink, P.distemperBlue, mix(P.cream, P.pwdYellow, 0.4), P.cream]);
    const trim = oneOf(b, 'trim', [P.cream, P.whiteRender, tint(wash, 0.07)]);
    const paint = oneOf(b, 'paint', [P.doorGreen, P.doorBlue, P.oak, tint(P.steel, 0.1)]);
    const fl = 0.45, R = fl + 3.05, S = 0.16; // floor, underside of the roof slab, its thickness
    const rw = w * 0.48; // width of the front room
    const zr = 6.0, zv = 3.4, zf = 6.5, zb = -6.2; // front room, wall behind the veranda, edge of the veranda, back
    const H = R + S;
    const two = b.since(1984);
    const box = (u0: number, u1: number, y0: number, y1: number, z0: number, z1: number, c: number) => bx(b, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), y0, y1, z0, z1, c, Q);

    // ---- the ground of the plot
    floors(b, [[-6, 6, -10, 10]], 0.02, tint(P.dungFloor, 0.05));
    const [d0, d1] = [X(w + 0.1), g * 5.8];
    floors(b, [[Math.min(d0, d1), Math.max(d0, d1), -2, 9.6]], 0.035, P.cementPatch);
    floors(b, [[Math.min(X(0.3), X(w - 0.5)), Math.max(X(0.3), X(w - 0.5)), 7.0, 9.5]], 0.035, P.grass);

    // ---- the house: plinth, front room, the body behind
    box(0, w, 0, fl, zb, zv, tint(P.kotaStone, -0.02));
    box(0, rw, 0, fl, zv, zr, tint(P.kotaStone, -0.02));
    box(0, w, fl, R, zb, zv, wash);
    box(0, rw, fl, R, zv, zr, wash);

    // the veranda: terrazzo floor and a roof slab with its corner swept round
    const r = 2.1;
    const cx = X(w - r), cz = zf - r;
    const curve = (off: number) => arc(cx, cz, r + off, 0, (g * Math.PI) / 2);
    const slab = (off: number): [number, number][] => [[X(rw), zv], [X(rw), zf + off], ...curve(off), [X(w + off), zv]];
    plate(b, slab(0), 0, fl - 0.02, tint(P.kotaStone, -0.02));
    plate(b, slab(0.03), fl - 0.02, 0.05, P.terrazzo);
    // the pattern in the floor: a square on its corner
    b.box(1.15, 0.012, 1.15, P.claddingRed, { at: [X((rw + w) / 2), fl + 0.03, 4.9], rotY: Math.PI / 4, ...Q });
    b.box(0.6, 0.02, 0.6, P.pwdYellow, { at: [X((rw + w) / 2), fl + 0.03, 4.9], rotY: Math.PI / 4, ...Q });
    const post = arc(cx, cz, r - 0.3, (g * Math.PI) / 4, (g * Math.PI) / 4, 1)[0];
    b.cyl(0.15, R - fl, trim, { at: [post[0], fl, post[1]], segs: 8, ...Q });
    b.stairs(1.5, fl, 0.9, 3, P.terrazzo, { at: [X(rw + 0.95), 0, zf + 0.45] });

    // the roof slab, one thin sheet over everything with a projecting edge
    box(-0.0, w + 0.35, R, H, zb - 0.4, zv, trim);
    box(-0.0, rw, R, H, zv, zr + 0.55, trim);
    plate(b, slab(0.4), R, S, trim);

    // ---- openings, each under its slab
    const win = (at: Vec3, f: Facing, ww: number, h: number, big = false) => {
      flats(b, [[0, -0.07, ww + 0.14, h + 0.14]], trim, at, f, 0.03);
      flats(b, [[0, 0, ww, h]], P.windowDark, at, f, 0.045);
      // a grille of flat bars: uprights, two rails and a middle square
      const q: [number, number, number, number][] = [[0, h * 0.3, ww, 0.03], [0, h * 0.68, ww, 0.03]];
      const n = Math.max(3, Math.round(ww / (b.variant ? 0.42 : 0.28)));
      for (let i = 1; i < n; i++) q.push([-ww / 2 + (ww * i) / n, 0, 0.025, h]);
      flats(b, q, paint, at, f, 0.08);
      const a = f === '+z' ? [0, 1] : f === '-z' ? [0, -1] : f === '+x' ? [1, 0] : [-1, 0];
      const d = big ? 0.6 : 0.45;
      b.box(a[0] ? d : ww + 0.5, 0.08, a[0] ? ww + 0.5 : d, trim, { at: [at[0] + (a[0] * d) / 2, at[1] + h + 0.14, at[2] + (a[1] * d) / 2], ...Q });
    };
    const out: Facing = g > 0 ? '+x' : '-x';
    win([X(rw / 2), fl + 0.85, zr], '+z', 1.9, 1.35, true);
    leaves(b, 1.0, 2.1, paint, [X(rw + 0.95), fl, zv], '+z');
    win([X(rw + 2.75), fl + 0.85, zv], '+z', 1.2, 1.25);
    for (const z of [0.9, -3.2]) win([X(w), fl + 0.95, z], out, 1.3, 1.2);
    for (const u of [1.6, w - 1.4]) win([X(u), fl + 1.0, zb], '-z', 1.0, 1.1);
    leaves(b, 0.9, 2.05, paint, [X(w / 2), fl, zb], '-z');
    b.box(1.2, fl / 2, 0.5, P.kotaStone, { at: [X(w / 2), 0, zb - 0.25], ...Q });

    // ---- the garden wall, the gate, the yard wall behind
    const wallC = tint(wash, -0.03);
    const gx0 = X(w - 0.25);
    bx(b, Math.min(-g * 5.95, gx0), Math.max(-g * 5.95, gx0), 0, 1.1, 9.68, 9.88, wallC);
    bx(b, Math.min(-g * 5.95, gx0), Math.max(-g * 5.95, gx0), 1.1, 1.18, 9.62, 9.94, trim, Q);
    const jl: [number, number, number, number][] = [];
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) jl.push([(i - 6.5) * 0.34 + (j % 2) * 0.17, 0.42 + j * 0.24, 0.17, 0.15]);
    flats(b, jl, SHADE, [(-g * 5.95 + gx0) / 2, 0, 9.88], '+z', 0.015);
    for (const x of [gx0, g * 5.75]) {
      b.box(0.36, 1.75, 0.36, wallC, { at: [x, 0, 9.76], ...Q });
      b.box(0.48, 0.1, 0.48, trim, { at: [x, 1.75, 9.76], ...Q });
    }
    b.box(0.2, 0.22, 0.2, P.windowLit, { at: [gx0, 1.86, 9.76], ...Q });
    b.light([gx0, 0, 9.9], 2.6, 0xffe6b8);
    const gm = (gx0 + g * 5.75) / 2, gW = Math.abs(g * 5.75 - gx0) - 0.4;
    b.box(gW, 1.35, 0.05, paint, { at: [gm, 0.12, 9.76], ...Q });
    flats(b, [[0, 0, 0.05, 1.35], [-gW / 4, 0.1, 0.04, 1.15], [gW / 4, 0.1, 0.04, 1.15], [0, 0.65, gW, 0.05], [0, 1.28, gW, 0.07]], tint(paint, 0.09), [gm, 0.12, 9.785], '+z', 0.015);
    for (const k of [1, -1]) bx(b, k * 5.85 - 0.1, k * 5.85 + 0.1, 0, 1.5, -9.8, 9.7, tint(P.rajBrick, 0.02), Q);
    bx(b, -5.95, 5.95, 0, 1.9, -9.95, -9.75, tint(P.rajBrick, 0.02), Q);
    // the wash-house and latrine at the back
    box(0.2, 2.6, 0, 2.2, -9.7, -8.1, tint(wash, -0.02));
    box(0.0, 2.8, 2.2, 2.32, -9.75, -7.9, trim);
    leaves(b, 0.7, 1.7, paint, [X(1.4), 0, -8.1], '+z');
    washing(b, [X(3.4), 1.95, -8.6], [X(8.6), 1.95, -8.2], 'cloth', 3);

    // ---- garden and drive
    if (b.variant !== 0 && trait(b, 'tree') < 0.4) neem(b, 5.6, [X(1.9), 0, 8.3], { detail: 0, seed: b.seed });
    else {
      if (b.variant === 0 || trait(b, 'tree') < 0.6) neem(b, 6.4, [X(9.7), 0, -7.6], { detail: 0, seed: b.seed });
      for (const [u, r] of [[0.9, 0.5], [1.9, 0.38], [2.8, 0.45]]) b.blob(r, oneOf(b, `bed${u}`, [P.leafDark, P.leaf]), { at: [X(u), r * 0.9, 9.0], detail: 0 });
    }
    if (b.variant === 0 || trait(b, 'pump') < 0.3) handPump(b, [X(w - 1.4), 0, 8.5], g > 0 ? 0.6 : -0.6, { color: P.castIron, apron: false });
    if (!b.since(2004)) {
      if (!two) bicycle(b, [X(w + 0.75), 0, 4.6], Math.PI / 2);
      else scooter(b, [X(w + 1.2), 0, 5.6], 0, oneOf(b, 'scooter', [P.distemperBlue, P.cream, P.hoardingYellow, P.doorGreen]));
    }

    // ---- the roof: as built, a stair tower and one room behind a parapet; after 1984 a whole floor
    const Rt = two ? H + 3.1 : H; // level of the open roof
    if (two) {
      const up = oneOf(b, 'later', [wash, tint(wash, 0.04), P.cream, mix(wash, P.concrete, 0.45)]);
      box(0, w, H, Rt - S, zb, zv, up);
      box(0, rw, H, Rt - S, zv, zr, up);
      box(0, w + 0.35, Rt - S, Rt, zb - 0.4, zv + 0.5, trim);
      box(0, rw, Rt - S, Rt, zv + 0.5, zr + 0.55, trim);
      win([X(rw / 2), H + 0.85, zr], '+z', 1.9, 1.35, true);
      leaves(b, 0.95, 2.05, paint, [X(rw + 0.95), H, zv], '+z');
      win([X(rw + 2.75), H + 0.85, zv], '+z', 1.2, 1.25);
      for (const z of [0.9, -3.2]) win([X(w), H + 0.95, z], out, 1.3, 1.2);
      for (const u of [1.6, w - 1.4]) win([X(u), H + 1.0, zb], '-z', 1.0, 1.1);
    }
    // the parapet, or balcony wall, over the veranda follows its curve
    const par: [number, number][] = [[X(rw), zf + 0.3], ...curve(0.3), [X(w + 0.3), zv]];
    const style = Math.floor(trait(b, 'rail') * 3);
    if (style === 0) {
      ribbon(b, par, H, 0.85, wash);
      ribbon(b, curve(0.33).length ? [[X(rw), zf + 0.33], ...curve(0.33), [X(w + 0.33), zv]] : par, H + 0.3, 0.12, trim);
    } else {
      // tubes, like a ship's rail
      ribbon(b, par, H, style === 1 ? 0.3 : 0.12, wash);
      for (const y of style === 1 ? [0.55, 0.8] : [0.35, 0.6, 0.85]) ribbon(b, par, H + y, 0.05, paint);
      for (let i = 0; i < par.length; i += b.variant ? 3 : 2) b.box(0.05, 0.85, 0.05, paint, { at: [par[i][0], H, par[i][1]], ...Q });
    }
    const ph = 0.8;
    const pc = two ? tint(wash, 0.03) : wash;
    box(0, 0.14, Rt, Rt + ph, zb, zr, pc);
    // the terrace: a screed of cement gone grey, or square brick tiles
    const deckC = oneOf(b, 'terrace', [tint(P.concrete, 0.03), mix(P.terracotta, P.concrete, 0.45), tint(P.buffSandstone, -0.05)]);
    floors(b, [[Math.min(X(0.1), X(w)), Math.max(X(0.1), X(w)), zb, zv + (two ? -0.05 : 0.02)], [Math.min(X(0.1), X(rw)), Math.max(X(0.1), X(rw)), zv - 0.05, zr]], Rt + 0.02, deckC);
    if (!two) plate(b, slab(0.2), Rt, 0.02, deckC);
    box(w - 0.14, w, Rt, Rt + ph, zb, two ? zv : zv - 0.05, pc);
    box(0.14, w - 0.14, Rt, Rt + ph, zb, zb + 0.14, pc);
    box(0.14, rw, Rt, Rt + ph, zr - 0.14, zr, pc);
    if (two) {
      box(rw, w - 0.14, Rt, Rt + ph, zv - 0.14, zv, pc);
      box(rw - 0.14, rw, Rt, Rt + ph, zv, zr - 0.14, pc);
    }
    const jp: [number, number, number, number][] = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) jp.push([(i - 4) * 0.36 + (j % 2) * 0.18, 0.2 + j * 0.25, 0.18, 0.16]);
    flats(b, jp, SHADE, [X(rw / 2), Rt, zr], '+z', 0.015);
    // the stair tower
    const tu = w - 2.7;
    box(tu, w - 0.2, Rt, Rt + 2.45, -5.6, -2.4, pc);
    box(tu - 0.3, w + 0.1, Rt + 2.45, Rt + 2.57, -5.9, -2.1, trim);
    leaves(b, 0.8, 1.9, paint, [X(tu + 1.25), Rt, -2.4], '+z');
    flats(b, [[0, 0.9, 0.5, 1.1]], P.windowDark, [X(w - 0.2), Rt, -4], out, 0.03);
    if (!two) {
      box(0.5, 3.9, Rt, Rt + 2.75, -5.4, -1.6, pc);
      box(0.2, 4.2, Rt + 2.75, Rt + 2.87, -5.7, -1.1, trim);
      win([X(3.0), Rt + 0.85, -1.6], '+z', 0.9, 1.1);
      leaves(b, 0.8, 1.95, paint, [X(1.4), Rt, -1.6], '+z');
    }
    if (trait(b, 'sleep') < 0.4) charpoy(b, [X(rw / 2 + 0.4), Rt, 2.4], 0.2);
    // a wire from the road
    b.box(0.05, 1.1, 0.05, P.iron, { at: [X(rw - 0.4), Rt + ph - 0.1, zr - 0.05], ...Q });
    wire(b, [X(rw - 0.4), Rt + ph + 0.95, zr - 0.05], [X(rw + 0.6), Rt + ph + 0.4, 9.9], 0.25);

    // ---- 1984: the aerial
    if (two) {
      const ax = X(tu + 1.2), ay = Rt + 2.57;
      b.box(0.05, 3.2, 0.05, P.steel, { at: [ax, ay, -4], ...Q });
      b.box(0.04, 0.04, 1.7, P.aluminium, { at: [ax, ay + 3.0, -4], ...Q });
      for (let i = 0; i < 6; i += b.variant ? 2 : 1) b.box(1.3 - i * 0.12, 0.03, 0.03, P.aluminium, { at: [ax, ay + 3.02, -4.75 + i * 0.3], ...Q });
    }
    // ---- 2004: tiles, air-conditioner, tank, dish, car
    if (b.since(2004)) {
      const tc = oneOf(b, 'tiles', [P.claddingRed, 0x8d6b50, P.dholpurBeige, P.tileMosaic]);
      flats(b, [[-(rw + 1.9) / 4 + 0, fl, rw / 2 - 0.95, R - fl], [(rw + 1.9) / 4, fl, rw / 2 - 0.95, R - fl], [0, fl, 1.9, 0.78], [0, fl + 2.45, 1.9, R - fl - 2.45]], tc, [X(rw / 2), 0, zr], '+z', 0.02);
      const j: [number, number, number, number][] = [];
      for (let y = 0.6; y < R - fl; y += 0.6) j.push([-(rw + 1.9) / 4, fl + y, rw / 2 - 0.95, 0.02], [(rw + 1.9) / 4, fl + y, rw / 2 - 0.95, 0.02]);
      flats(b, j, tint(tc, 0.12), [X(rw / 2), 0, zr], '+z', 0.028);
      acUnit(b, [X(w), H + 2.0, 2.4], out);
      tank(b, [X(tu + 1.3), Rt + 2.57, -4.9], 0.5, 0.0);
      dish(b, [X(1.0), Rt + 0.0, zr - 0.6], g * 0.5);
      parkedCar(b, [(d0 + d1) / 2, 0, 6.6], 0, oneOf(b, 'car', [P.cladWhite, P.steel, P.cladRed, P.white, P.doorBlue]));
    }

    b.collider(w, zv - zb, { at: [X(w / 2), 0, (zv + zb) / 2] });
    b.collider(rw, zr - zv, { at: [X(rw / 2), 0, (zr + zv) / 2] });
    b.collider(12, 0.3, { at: [0, 0, -9.85] });
    b.collider(0.3, 19.6, { at: [5.85, 0, 0] });
    b.collider(0.3, 19.6, { at: [-5.85, 0, 0] });
    b.collider(w, 0.3, { at: [X(w / 2 - 0.1), 0, 9.78] });
  },
};
