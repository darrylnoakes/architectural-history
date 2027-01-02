import { P, citrusTree, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, bars, boxes, fill, ground, lorry, people, sheets, walls, type Bx, type Gap, type V } from './shared';

const X0 = -15, X1 = 6.5, Z0 = -8, Z1 = 3.5, H = 6.6, RISE = 1.1, CUT = -5, ORANGE = 0xe58a2b;

/** A forklift truck, its forks to +X in its own frame, with a pallet of crates on them if `load`. */
function forklift(b: Builder, x: number, z: number, rotY: number, load: boolean): void {
  b.loose(() => {
    b.group({ at: [x, 0.05, z], rotY }, () => {
      const W = new Bag(); for (const u of [-0.7, 0.6]) for (const s of [-0.5, 0.5]) W.roll(u, 0.28, s, 0.28, 0.2, 'z', 8); W.put(b, DARK, STILL);
      boxes(b, [[-0.2, 0.3, 0, 1.7, 0.55, 1.0], [-0.85, 0.85, 0, 0.5, 0.35, 1.0]], P.cladYellow, STILL); boxes(b, [[-0.35, 0.85, 0, 0.5, 0.3, 0.6], [-0.25, 2.05, 0, 1.2, 0.07, 1.0]], P.cladGrey, STILL);
      bars(b, [[[-0.8, 1.1, -0.45], [-0.8, 2.05, -0.45], 0.07], [[-0.8, 1.1, 0.45], [-0.8, 2.05, 0.45], 0.07], [[0.35, 0.8, -0.45], [0.3, 2.05, -0.45], 0.07], [[0.35, 0.8, 0.45], [0.3, 2.05, 0.45], 0.07], [[0.82, 0.1, -0.35], [0.82, 2.4, -0.35], 0.1], [[0.82, 0.1, 0.35], [0.82, 2.4, 0.35], 0.1], [[0.85, 0.2, -0.3], [2.0, 0.2, -0.3], 0.1, 0.05], [[0.85, 0.2, 0.3], [2.0, 0.2, 0.3], 0.1, 0.05]], P.cladGrey, STILL);
      people(b, [[-0.35, 0.95, 0, 0xd8742e, 0x2b2320, true]]);
      if (load) crates(b, [[1.5, 0.25, 0, 3]], 1.1);
    });
    b.collider(2.6, 1.2, { at: [x, 0, z], rotY });
  });
}

/** Pallets of plastic crates full of oranges: x, y, z, how many layers. `w` is the size of the stack. */
function crates(b: Builder, list: readonly [number, number, number, number][], w = 1.2): void {
  b.loose(() => {
    const C: [Bag, Bag] = [new Bag(), new Bag()], R = new Bag(), O = new Bag(), L = new Bag();
    list.forEach(([x, y, z, n], k) => {
      L.box(x, y, z, w, 0.13, w);
      for (let j = 0; j < n; j++) { C[k % 2].box(x, y + 0.13 + j * 0.42, z, w - 0.04, 0.36, w - 0.04); R.box(x, y + 0.49 + j * 0.42, z, w - 0.1, 0.06, w - 0.1); }
      for (const u of [-0.26, 0.26]) for (const v of [-0.26, 0.26]) O.box(x + u * w, y + 0.1 + n * 0.42, z + v * w, w * 0.42, 0.1, w * 0.42);
    });
    C[0].put(b, P.cladGreen, STILL); C[1].put(b, P.cladBlue, STILL); R.put(b, DARK, STILL); O.put(b, ORANGE, STILL); L.put(b, P.pine, STILL);
  });
}

export const edgeOfTownWorks: BuildingDef = {
  id: 'edge-of-town-works',
  name: 'Packing plant and oil tanks',
  style: 'Late 20th-century industrial shed',
  date: 'about 1985',
  summary:
    'Two trades of the plain today. Oranges and mandarins from the Argolid come in from November to spring, and are washed, sorted by size and kept cool in a shed of steel and foam panels until a lorry takes them north. ' +
    'Behind stand white tanks. They stand for the refinery at Agioi Theodoroi, on the coast east of Corinth, which opened in November 1972 and takes in its crude oil from the sea. ' +
    'A town that once shipped painted jars now ships fruit and fuel.',
  materials: ['steel frame', 'panels of sheet steel and foam', 'concrete floor', 'plastic crates'],
  modelledOn:
    'A general type: a citrus packing house of the Argolid, with no single one in view. The real refinery covers a stretch of coast with many larger tanks. Two are drawn here, small and close by, with a flare.',
  revisions: [
    { year: 2011, note: 'About 2011 solar panels were laid on the south slope of the roof, when Greek law paid well for power from the sun.' },
  ],
  lookFor: [
    { label: 'Insulated panels', note: 'Two skins of steel with foam between. They hang on the steel frame and keep the hall cool.', at: [-11, 4.6, 3.7] },
    { label: 'Grading line', note: 'Rollers with widening gaps let small fruit drop first and large fruit last.', at: [0.4, 1.9, -1.4] },
    { label: 'Crates and forklifts', note: 'Everything is moved on pallets of one size, from orchard to shop.', at: [-9.5, 2.1, 8.6] },
    { label: 'Oil tanks', note: 'White paint throws back the sun, so that less fuel is lost as vapour. The low wall would hold a spill.', at: [11, 5.6, -8.4] },
    { label: 'Flare', note: 'Burns off gas that cannot be used or stored safely.', at: [14.2, 15.4, -11.8] },
  ],
  build(b) {
    const open = b.cutaway, sun = b.since(2011), skin = P.cladWhite, t = 0.25, zm = (Z0 + Z1) / 2;
    ground(b, [[-15, 13], [15, 13], [15, -13], [-15, -13]], mix(P.rendzinaSoil, P.cobble, 0.4), 0.04);
    ground(b, [[-15, 12.8], [14.8, 12.8], [14.8, Z1], [-15, Z1]], P.asphalt, 0.06);

    // ---- the shed: panels, dock doors, a low ridge along X
    const xe = open ? CUT : X1, doors: Gap[] = [-12.6, -8.6].map((x) => ['+z', x, 2.8, 3.4, 0.05] as Gap), dr: Gap[] = open ? doors : [...doors, ['+z', 3.6, 3.6, 4.2, 0.05]], back: Gap[] = [['-z', -10, 1.1, 2.2, 0.05], ['-z', 0, 3.2, 3.6, 0.05]];
    walls(b, [X0, X1, Z0, Z1], 0, H, t, skin, back, { skip: open ? ['+z', '+x'] : ['+z'] }); walls(b, [X0, xe, Z0, Z1], 0, H, t, skin, dr, { skip: ['-z', '+x', '-x'] });
    if (open) walls(b, [CUT, X1, Z0, Z1], 0, 0.35, t, P.concrete, [], { skip: ['-z', '-x'], collide: false });
    fill(b, [X0, X1, Z0, Z1], 0, t, [...dr, ...back], P.cladGrey);
    { const J = new Bag(), B: Bx[] = [], K = new Bag(); // joints of the panels, a blue band, rubber round the doors
      const free = (x: number, g: Gap[]) => !g.some(([, m, w]) => Math.abs(x - m) < w / 2 + 0.35); const jt = (x: number, z: number, s: number, g: Gap[]) => { const y0 = free(x, g) ? 0.3 : 4.5; J.quad([x - s * 0.03, y0, z + s * 0.012], [x + s * 0.03, y0, z + s * 0.012], [x + s * 0.03, H, z + s * 0.012], [x - s * 0.03, H, z + s * 0.012]); };
      for (let x = X0 + 1.2; x < xe - 0.3; x += 1.2) jt(x, Z1, 1, dr); for (let x = X0 + 1.2; x < X1 - 0.3; x += 1.2) jt(x, Z0, -1, back);
      for (let z = Z0 + 1.2; z < Z1 - 0.3; z += 1.2) { J.quad([X0 - 0.012, 0.3, z - 0.03], [X0 - 0.012, 0.3, z + 0.03], [X0 - 0.012, H, z + 0.03], [X0 - 0.012, H, z - 0.03]); if (!open) J.quad([X1 + 0.012, 0.3, z + 0.03], [X1 + 0.012, 0.3, z - 0.03], [X1 + 0.012, H, z - 0.03], [X1 + 0.012, H, z + 0.03]); }
      J.put(b, tint(skin, -0.14), STILL);
      B.push([(X0 + xe) / 2, H - 0.75, Z1, xe - X0, 0.75, 0.08], [(X0 + X1) / 2, H - 0.75, Z0, X1 - X0, 0.75, 0.08], [X0, H - 0.75, zm, 0.08, 0.75, Z1 - Z0]); if (!open) B.push([X1, H - 0.75, zm, 0.08, 0.75, Z1 - Z0]); boxes(b, B, ORANGE, STILL);
      for (const [, x, w, h] of doors) K.box(x - w / 2 - 0.15, 0.05, Z1 + 0.14, 0.3, h + 0.1, 0.28).box(x + w / 2 + 0.15, 0.05, Z1 + 0.14, 0.3, h + 0.1, 0.28).box(x, h + 0.1, Z1 + 0.14, w + 0.6, 0.35, 0.28); K.put(b, DARK, STILL); }
    // roof
    { const S = new Bag(), U = new Bag(), E = new Bag(), e = 0.3, y = H + 0.02, x0 = X0 - 0.0, x1 = open ? CUT : X1; S.quad([x0, y, Z1 + e], [x1, y, Z1 + e], [x1, y + RISE, zm], [x0, y + RISE, zm]).quad([x1, y, Z0 - e], [x0, y, Z0 - e], [x0, y + RISE, zm], [x1, y + RISE, zm]); U.quad([x1, y - 0.08, Z1 + e], [x0, y - 0.08, Z1 + e], [x0, y + RISE - 0.08, zm], [x1, y + RISE - 0.08, zm]).quad([x0, y - 0.08, Z0 - e], [x1, y - 0.08, Z0 - e], [x1, y + RISE - 0.08, zm], [x0, y + RISE - 0.08, zm]);
      E.tri([x0, H - 0.05, Z0], [x0, H - 0.05, Z1], [x0, y + RISE - 0.04, zm]).tri([x1, H - 0.05, Z1], [x1, H - 0.05, Z0], [x1, y + RISE - 0.04, zm]); S.put(b, tint(P.cladWhite, -0.07), STILL); U.put(b, tint(P.cladWhite, -0.2), STILL); E.put(b, skin, STILL); boxes(b, [[(x0 + x1) / 2, y - 0.12, Z1 + e, x1 - x0, 0.14, 0.12], [(x0 + x1) / 2, y - 0.12, Z0 - e, x1 - x0, 0.14, 0.12]], P.steel, STILL); }
    if (open) { const F: [V, V, number, number?][] = []; for (const x of [-4.9, 0.8, 6.3]) F.push([[x, 0.05, Z1 - 0.2], [x, H, Z1 - 0.2], 0.24], [[x, 0.05, Z0 + 0.4], [x, H, Z0 + 0.4], 0.24], [[x, H, Z1 - 0.2], [x, H + RISE, zm], 0.22, 0.32], [[x, H, Z0 + 0.4], [x, H + RISE, zm], 0.22, 0.32]); bars(b, F, P.steel, STILL); }

    // ---- inside: tipping bay, washer, the grading line, packers
    ground(b, [[X0 + t, Z1 - t], [X1 - t, Z1 - t], [X1 - t, Z0 + t], [X0 + t, Z0 + t]], P.concreteWhite, 0.08);
    if (open) {
      boxes(b, [[-3.6, 0.08, -1.4, 1.6, 1.5, 1.5], [4.6, 0.08, -1.4, 1.6, 0.7, 2.4]], P.cladBlue, STILL); boxes(b, [[0.6, 0.95, -1.4, 7.0, 0.12, 1.3], [0.6, 0.75, 0.0, 7.0, 0.1, 0.8]], P.steel, STILL); boxes(b, [-2.4, 0.4, 3.2].flatMap((x) => [-1.9, -0.9, 0.25].map((z) => [x, 0.08, z, 0.12, 0.8, 0.12] as Bx)), P.steel, STILL);
      const A = new Bag(); for (let i = 0; i < 44; i++) A.cyl(-2.7 + (i % 22) * 0.31, i < 22 ? 1.07 : 0.85, i < 22 ? -1.4 + 0.42 * Math.sin(i * 2.1) : 0.05 + 0.22 * Math.sin(i * 1.7), 0.1, 0.13, 5, 0.06); b.loose(() => { A.put(b, ORANGE, STILL); });
      people(b, [[-1.8, 0.08, 0.85, 0x5d7f8a, 0xe9e2d0], [0.2, 0.08, 0.85, 0x8a5560, 0xe9e2d0], [2.2, 0.08, 0.85, 0x5d7f8a], [5.0, 0.08, 0.4, 0xd8742e]]);
      crates(b, [[-3.4, 0.08, -6.2, 4], [-1.9, 0.08, -6.2, 5], [-0.4, 0.08, -6.2, 4], [3.2, 0.08, -6.2, 5], [4.7, 0.08, -6.2, 5]]);
      boxes(b, [[0.6, 4.6, -1.4, 6, 0.1, 0.25]], P.windowLit, STILL); bars(b, [[[-1.8, 4.7, -1.4], [-1.8, 7.1, -1.9], 0.03], [[3, 4.7, -1.4], [3, 7.1, -1.9], 0.03]], DARK, STILL);
    }
    boxes(b, [[-10.6, 4.35, Z1 + 0.2, 0.7, 0.16, 0.3]], P.windowLit, STILL); b.light([-10.6, 0.1, Z1 + 1.8], 4.5, 0xeaf0ff);

    // ---- the yard: pallets, forklifts, a lorry backed to the dock
    crates(b, [[-13.8, 0.06, 7.4, 4], [-12.4, 0.06, 7.4, 5], [-11.0, 0.06, 7.4, 3], [-9.6, 0.06, 7.4, 4], [-13.8, 0.06, 8.8, 5], [-12.4, 0.06, 8.8, 4], [-11.0, 0.06, 8.8, 4], [-9.6, 0.06, 8.8, 5]]); b.collider(5.6, 2.8, { at: [-11.7, 0, 8.1] });
    forklift(b, -6.0, 7.8, 0, true); if (open) forklift(b, 1.2, -4.2, Math.PI, false); else forklift(b, 1.6, 9.6, 2.4, false);
    lorry(b, 10.2, 7.8, 0.2, P.cladBlue, { modern: true }); people(b, [[-3.2, 0.06, 10.4, 0xd8742e], [5.4, 0.06, 10.6, 0x4a5a6a]]);

    // ---- the oil side: a bund with two tanks, pipes, the flare
    boxes(b, [[11, 0, -4.0, 7.6, 0.7, 0.2], [11, 0, -12.7, 7.6, 0.7, 0.2], [7.3, 0, -8.35, 0.2, 0.7, 8.6], [14.7, 0, -8.35, 0.2, 0.7, 8.6]], P.concrete, STILL); b.collider(7.6, 8.9, { at: [11, 0, -8.35] });
    { const K = new Bag(), R = new Bag(), S: [V, V, number, number?][] = []; for (const [x, z, r] of [[10.0, -6.3, 1.95], [10.0, -10.5, 1.95]]) { K.turn(x, z, [[r, 0], [r, 5.2], [r * 0.4, 5.75], [0, 5.85]], 16); R.turn(x, z, [[r + 0.02, 4.9], [r + 0.02, 5.02]], 16).turn(x, z, [[r + 0.02, 1.8], [r + 0.02, 1.88]], 16); for (let i = 0; i < 8; i++) { const q = (j: number): V => { const a = 0.2 + j * 0.2; return [x + Math.sin(a) * (r + 0.22), 0.3 + j * 0.62, z + Math.cos(a) * (r + 0.22)]; }; S.push([q(i), q(i + 1), 0.4, 0.07]); } } K.put(b, P.white, STILL); R.put(b, tint(P.white, -0.16), STILL); bars(b, S, P.steel, STILL); }
    bars(b, [[[13.2, 0.5, -12.2], [13.2, 0.5, -4.4], 0.2], [[13.6, 0.5, -12.2], [13.6, 0.5, -4.4], 0.2], [[11.9, 0.5, -6.3], [13.2, 0.5, -6.3], 0.2], [[11.9, 0.5, -10.5], [13.6, 0.5, -10.5], 0.2], [[14.2, 0, -11.8], [14.2, 14.4, -11.8], 0.26], [[14.2, 9, -11.8], [13.0, 0, -12.3], 0.05], [[14.2, 9, -11.8], [14.6, 0, -9.6], 0.05]], P.steel, STILL);
    { const F = new Bag(); F.turn(14.2, -11.8, [[0.12, 14.4], [0.34, 14.9], [0.2, 15.5], [0, 16.2]], 6); F.put(b, 0xffa040, { jitter: false, glow: true }); }
    citrusTree(b, 2.6, [8.2, 0.04, -1.6], { fruit: ORANGE, seed: 3 }); citrusTree(b, 2.8, [11.0, 0.04, -1.2], { fruit: ORANGE, seed: 5 }); citrusTree(b, 2.6, [13.6, 0.04, -1.7], { fruit: ORANGE, seed: 7 });

    // ---- solar panels, from 2011
    if (sun) { const S: [V, V, V, V][] = [], L: [V, V, V, V][] = [], n = open ? 5 : 11, d = (Z1 + 0.3 - zm), at = (v: number, e: number): [number, number] => [H + 0.02 + RISE * (1 - v) + e, zm + d * v]; for (let i = 0; i < n; i++) for (const [v0, v1] of [[0.08, 0.34], [0.38, 0.64], [0.68, 0.94]]) { const x = X0 + 0.6 + i * 1.86, [ya, za] = at(v1, 0.13), [yc, zc] = at(v0, 0.13); S.push([[x, ya, za], [x + 1.74, ya, za], [x + 1.74, yc, zc], [x, yc, zc]]); L.push([[x + 0.84, ya + 0.01, za], [x + 0.9, ya + 0.01, za], [x + 0.9, yc + 0.01, zc], [x + 0.84, yc + 0.01, zc]]); } sheets(b, S, P.solar); sheets(b, L, tint(P.solar, 0.2)); }
  },
};
