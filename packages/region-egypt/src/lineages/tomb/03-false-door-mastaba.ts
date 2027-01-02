import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, block, boxes, faceHoles, floor, heap, jar, oilLamp, pitWalls, softBlock, turned, type Bx, type Hole } from './shared';

/*
 * +Z is east, so +X is north. The block runs x -13.5 to 10.5, z -6 to 8. The passage opens in its north
 * end and slopes down under it (floor -2.6 at the burial room). The north third of the block comes off
 * in the cutaway.
 */
const H = 4, BT = 0.13, X0 = -13.5, X1 = 10.5, XC = 1.2, FRONT = 8, BACK = -6, SKIN = 0.85;
const PZ = 0.6, FLOOR = -2.6; // the line of the passage, the floor of the burial room

export const falseDoorMastaba: BuildingDef = {
  id: 'false-door-mastaba',
  name: 'Official’s brick mastaba',
  style: 'Late Old Kingdom',
  date: 'c. 2300 BC',
  summary:
    'The tomb of a governor or chief priest of the district. Near Memphis such men had stone; here the tomb is a low block of mud brick filled with gravel, shaped like the benches outside village houses, for which the Arabic word is mastaba. ' +
    'The dead man lies in a vaulted room below. His meeting place with the living is the east face, where a stone slab carved like a doorway lets his spirit come out for the bread and beer set before it. ' +
    'His family lie behind in smaller copies. That officials were buried here and no longer beside the king is usually read as a sign of how much power had moved to the provinces.',
  materials: ['mud brick', 'gravel filling', 'mud plaster and limewash', 'limestone for the false door and offering slab'],
  modelledOn:
    'The mastabas of the governors and priests of Dendera, among them Mena, Idu and Mereri, dug by W. M. Flinders Petrie in 1898 and again by Clarence Fisher for the museum in Philadelphia from 1915. The largest are over 40 m long; this one is a middling size. Carved slabs from them are now in Philadelphia, New York, Cairo and elsewhere. ' +
    'Vaults of thin leaning bricks covered their passages and shafts.',
  lookFor: [
    { label: 'False door', note: 'A door of stone that does not open, with one narrow slot in nested frames. Offerings were laid before it.', at: [-5.2, 1.7, 7.8] },
    { label: 'Offering slab', note: 'A flat stone for loaves, with a basin for water. Families endowed priests to keep it supplied.', at: [-5.2, 0.35, 9.3] },
    { label: 'Row of niches', note: 'The old niched facade reduced to a line of simple recesses on the side towards the sunrise and the valley.', at: [4.6, 1.8, 7.9] },
    { label: 'Sloping passage', note: 'The burial was dragged down this ramp and the mouth bricked up. Robbers usually found it all the same.', at: [12.2, -0.5, 0.6] },
    { label: 'Family tombs', note: 'A wife, a son, a steward: each has a small mastaba with niches of its own.', at: [-6, 1.6, -10.75] },
  ],
  build(b) {
    const cut = b.cutaway;
    const mud = P.mudPlasterNile, brick = P.mudBrickEgypt, wash = tint(P.limewashNile, -0.03);

    // ---- the body: brick skin and filling. The north part lifts off
    const z1 = FRONT - SKIN;
    b.solid(() => {
      const S = new Bag();
      softBlock(S, [X0, XC, BACK, z1], 0, H, [BT, 0, BT, BT]);
      S.put(b, mud);
      if (!cut) {
        const N = new Bag();
        softBlock(N, [XC, X1, BACK, z1], 0, H, [0, BT, BT, BT]);
        N.put(b, mud, { jitter: false });
        // the filling, out of sight until the walls have worn down to a ruin
        const Fi = new Bag();
        heap(Fi, 13.5, 12.6, 2.6, [-6.6, 0, 0.6], 0, 4); heap(Fi, 10.5, 12.4, 2.1, [4.4, 0.1, 0.6], 0, 5);
        Fi.put(b, P.desertGravel, { jitter: false });
      } else {
        // the section: a wall of brick on either side, gravel between
        const e = turned(Math.PI / 2, XC + 0.02, 0), G = new Bag(), K = new Bag();
        // along the section local x runs towards -z
        const l = -z1, r = -BACK;
        const lean = (x: number, y: number) => (x < 0 ? x + BT * y : x - BT * y);
        const strip = (T: Bag, a: number, c: number, y0: number, y1: number) => T.quad(e(lean(a, y0), y0, 0), e(lean(c, y0), y0, 0), e(lean(c, y1), y1, 0), e(lean(a, y1), y1, 0));
        strip(K, l, l + 1.6, 0, H - 0.3); strip(K, r - 1.6, r, 0, H - 0.3);
        strip(G, l + 1.6, r - 1.6, 0, H - 0.62);
        K.quad(e(l + 1.6 + BT * 3.38, H - 0.62, 0), e(r - 1.6 - BT * 3.38, H - 0.62, 0), e(r - 1.6 - BT * 3.7, H - 0.3, 0), e(l + 1.6 + BT * 3.7, H - 0.3, 0));
        K.put(b, brick);
        G.put(b, P.desertGravel);
        // its outline on the ground
        boxes(b, [[(XC + X1) / 2, 0, z1 - 0.8, X1 - XC, 0.45, 1.6], [(XC + X1) / 2, 0, BACK + 0.8, X1 - XC, 0.45, 1.6], [X1 - 0.8, 0, (PZ + 1.0 + z1 - 1.6) / 2, 1.6, 0.45, z1 - 1.6 - PZ - 1.0], [X1 - 0.8, 0, (BACK + 1.6 + PZ - 1.0) / 2, 1.6, 0.45, PZ - 1.0 - BACK - 1.6]], brick);
      }

      // ---- the east face: a leaf of brick with the niches in it, limewashed
      const niches: Hole[] = [-11.6, -9.5, -7.6, -5.2, -2.8, -0.9, 1.0, 2.9, 4.8, 6.7, 8.6].map((x) => (x === -5.2 ? { x0: x - 0.95, x1: x + 0.95, y0: 0, y1: 3.0 } : { x0: x - 0.32, x1: x + 0.32, y0: 0.35, y1: 2.75 }));
      const F = new Bag(), R = new Bag(), Bk = new Bag();
      const f = turned(0, 0, FRONT);
      faceHoles(F, R, Bk, f, X0 + 0.45, X1 - 0.45, H - 0.3, BT * 0.55, niches, SKIN - 0.02);
      {
        const x0 = X0 + 0.45, x1 = X1 - 0.45, y = H - 0.3, z = FRONT - BT * 0.55 * y, w = z1 - BT * y - 0.1;
        F.quad([x0, y, z], [x1, y, z], [x1, y, w], [x0, y, w]);
        F.quad([x1, 0, FRONT], [x1, 0, z1 - 0.4], [x1, y, w], [x1, y, z]);
        F.quad([x0, 0, z1 - 0.4], [x0, 0, FRONT], [x0, y, z], [x0, y, w]);
      }
      F.put(b, wash);
      R.put(b, tint(wash, -0.08));
      Bk.put(b, tint(P.reliefRed, 0.12));
    });

    // ---- the false door: frames within frames round one narrow slot
    const st = P.thebanLimestone, dx = -5.2;
    const zf = z1 + 0.02;
    b.solid(() => {
      boxes(b, [[dx, 0, zf + 0.08, 1.9, 2.98, 0.16]], st);
      boxes(b, [[dx - 0.76, 0, zf + 0.26, 0.34, 2.5, 0.22], [dx + 0.76, 0, zf + 0.26, 0.34, 2.5, 0.22], [dx, 2.5, zf + 0.26, 1.86, 0.3, 0.22]], tint(st, 0.03));
      boxes(b, [[dx - 0.42, 0, zf + 0.2, 0.26, 1.55, 0.12], [dx + 0.42, 0, zf + 0.2, 0.26, 1.55, 0.12], [dx, 1.35, zf + 0.2, 1.1, 0.2, 0.12], [dx, 1.72, zf + 0.2, 0.62, 0.66, 0.1]], tint(st, -0.02));
      b.log(0.07, 0.56, P.reliefRed, { at: [dx, 1.18, zf + 0.2], segs: 7 });
      b.box(0.3, 1.2, 0.03, tint(st, -0.4), { at: [dx, 0, zf + 0.17] });
      const Mk = new Bag();
      for (const s of [-0.76, 0.76]) for (let i = 0; i < 9; i++) Mk.box([dx + s, 0.3 + i * 0.23, zf + 0.375, i % 3 ? 0.12 : 0.18, 0.09, 0.02]);
      for (let i = 0; i < 6; i++) Mk.box([dx - 0.7 + i * 0.28, 2.6, zf + 0.375, 0.13, 0.12, 0.02]);
      Mk.box([dx + 0.05, 1.82, zf + 0.255, 0.34, 0.06, 0.02]); // the table of loaves on the panel
      for (let i = 0; i < 4; i++) Mk.box([dx - 0.07 + i * 0.08, 1.88, zf + 0.255, 0.05, 0.22, 0.02]);
      Mk.put(b, P.reliefRed);
    });

    // ---- the narrow court: outer wall, floor, offering slab, jars
    boxes(b, [[-2.6, 0, 11.9, 22.4, 1.6, 0.55], [X0 - 0.05, 0, 10.1, 0.55, 1.6, 3.9], [X1 - 0.1, 0, 11.0, 0.55, 1.6, 2.35]], mud);
    b.box(23.4, 0.06, 3.8, tint(mud, 0.03), { at: [-1.5, 0, 9.8] });
    b.box(1.25, 0.24, 0.8, st, { at: [dx, 0.04, 9.2] });
    boxes(b, [[dx - 0.32, 0.28, 9.2, 0.4, 0.05, 0.46], [dx + 0.12, 0.28, 9.2, 0.14, 0.1, 0.3]], tint(st, 0.05));
    b.box(0.3, 0.02, 0.3, P.nileWater, { at: [dx + 0.42, 0.281, 9.2], jitter: false });
    const J = new Bag();
    for (const [x, z] of [[-6.5, 8.75], [-6.8, 9.15], [-3.9, 8.7], [-3.6, 9.05], [-3.95, 9.3], [2.1, 11.2], [2.5, 11.35], [2.9, 11.2]]) jar(J, 0.17, 0.55, [x, 0.06, z]);
    b.loose(() => J.put(b, P.terracotta));
    oilLamp(b, [dx, 0.33, 9.45], 3.2);

    // ---- the passage and the burial room under the north end
    b.dig([[-1.8, PZ - 3.3], [14.9, PZ - 3.3], [14.9, PZ + 3.3], [-1.8, PZ + 3.3]], -FLOOR + 0.35, { slope: 1.5, color: P.desertGravel });
    const half = 0.75, rx0 = 0.4, rx1 = 5.4, rh = 1.35; // the room is wider than the passage
    floor(b, [[-2.0, PZ + 3.5], [15.2, PZ + 3.5], [15.2, PZ - 3.5], [-2.0, PZ - 3.5]], 0.09, 0.14, tint(P.desertSand, -0.05), [[rx1 + 0.4, 14.6, PZ - half, PZ + half], [rx0, rx1, PZ - rh, PZ + rh]]);
    const W = new Bag(), Rm = new Bag();
    pitWalls(W, [(rx1 + 0.4 + 14.6) / 2, PZ], [[4.4, half], [4.4, -half], [-4.4, -half], [-4.4, half]], FLOOR, 0.09);
    const mx = (rx0 + rx1) / 2, mw = (rx1 - rx0) / 2;
    pitWalls(Rm, [mx, PZ], [[mw, rh], [mw, -rh], [-mw, -rh], [-mw, rh]], FLOOR, 0.09);
    // the ramp
    W.quad([14.6, 0.09, PZ + half], [14.6, 0.09, PZ - half], [rx1 + 0.4, FLOOR, PZ - half], [rx1 + 0.4, FLOOR, PZ + half]);
    W.put(b, tint(brick, 0.03));
    Rm.put(b, wash);
    b.box(rx1 - rx0, 0.05, rh * 2, tint(P.nileMud, 0.05), { at: [mx, FLOOR, PZ] });
    b.box(0.06, 1.5, 0.9, tint(brick, -0.35), { at: [rx1 - 0.02, FLOOR, PZ], jitter: false });
    // the mouth of the passage in the north face: an arch of leaning bricks
    if (!cut) {
      b.brickVault(2.3, 1.3, 0.95, brick, { at: [X1 + 0.25, 0.09, PZ], axis: 'x', walls: 1.0, profile: 'round', front: { kind: 'door', w: 1.4, h: 1.7 }, low: false });
    } else {
      // the coffin under what is left of its vault, and the first rings of the passage
      const V = new Bag(), n = 8, k0 = rx0, k1 = rx0 + 1.8, spring = -1.0;
      const p = (i: number, r: number, x: number): [number, number, number] => [x, spring + Math.sin((i / n) * Math.PI) * r, PZ + Math.cos((i / n) * Math.PI) * r];
      for (let i = 0; i < n; i++) {
        V.quad(p(i, rh, k0), p(i, rh, k1), p(i + 1, rh, k1), p(i + 1, rh, k0));
        V.quad(p(i + 1, rh - 0.25, k0), p(i + 1, rh - 0.25, k1), p(i, rh - 0.25, k1), p(i, rh - 0.25, k0));
        V.quad(p(i, rh, k1), p(i, rh - 0.25, k1), p(i + 1, rh - 0.25, k1), p(i + 1, rh, k1));
      }
      V.put(b, brick);
      b.loose(() => {
        b.box(2.1, 0.75, 0.8, P.cedarMast, { at: [mx + 0.4, FLOOR + 0.05, PZ] });
        b.box(2.2, 0.12, 0.9, tint(P.cedarMast, 0.05), { at: [mx + 0.4, FLOOR + 0.8, PZ] });
      });
      const j = new Bag();
      for (const [x, z] of [[4.8, 0.95], [4.4, 1.05], [4.9, -0.9]]) jar(j, 0.16, 0.5, [x, FLOOR + 0.05, PZ + z]);
      b.loose(() => j.put(b, P.terracotta));
    }

    // ---- the family behind: two small mastabas with two niches each, and brick-vaulted graves of the household
    for (const [x, w] of [[-6, 9], [6, 7.4]] as const) {
      const M = new Bag(), Fw = new Bag(), Rw = new Bag(), Bw = new Bag(), h = 2.1, zf2 = -10.7;
      softBlock(M, [x - w / 2, x + w / 2, -15.8, zf2 - 0.4], 0, h, [0.1, 0.1, 0.1, 0.1], 0.22);
      faceHoles(Fw, Rw, Bw, turned(0, x, zf2), -w / 2 + 0.3, w / 2 - 0.3, h - 0.25, 0.05, [{ x0: -w * 0.28 - 0.35, x1: -w * 0.28 + 0.35, y0: 0, y1: 1.45 }, { x0: w * 0.22 - 0.22, x1: w * 0.22 + 0.22, y0: 0.2, y1: 1.4 }], 0.36);
      block(Fw, [x - w / 2 + 0.3, x + w / 2 - 0.3, zf2 - 0.75, zf2 - 0.365], 0, h - 0.25, [0, 0, 0.05, 0]);
      { // close the leaf at the top and the two ends
        const x0 = x - w / 2 + 0.3, x1 = x + w / 2 - 0.3, y = h - 0.25, z = zf2 - 0.05 * y, k = zf2 - 0.7;
        Fw.quad([x0, y, z], [x1, y, z], [x1, y, k], [x0, y, k]);
        Fw.quad([x1, 0, zf2], [x1, 0, k], [x1, y, k], [x1, y, z]);
        Fw.quad([x0, 0, k], [x0, 0, zf2], [x0, y, z], [x0, y, k]);
      }
      M.put(b, mud); Fw.put(b, wash); Rw.put(b, tint(wash, -0.08)); Bw.put(b, tint(P.reliefRed, 0.12));
      b.box(0.7, 0.16, 0.45, st, { at: [x - w * 0.28, 0, zf2 + 0.5] });
      b.collider(w, 5.1, { at: [x, 0, -13.25] });
    }
    for (const [x, z] of [[12.6, -9.4], [14.2, -9.6], [13.4, -14.2]]) b.brickVault(1.1, 2.4, 0.55, tint(brick, 0.04), { at: [x, 0, z], walls: 0.3, front: 'wall', profile: 'round', low: true });
    const heapOf: Bx[] = [];
    for (let i = 0; i < 9; i++) heapOf.push([-14.6 + (i % 3) * 0.42, Math.floor(i / 6) * 0.12, -9.4 - (Math.floor(i / 3) % 2) * 0.3, 0.36, 0.12, 0.18]);
    b.loose(() => boxes(b, heapOf, brick));

    b.collider(X1 - X0, FRONT - BACK, { at: [(X0 + X1) / 2, 0, (FRONT + BACK) / 2] });
    b.collider(22.4, 0.55, { at: [-2.6, 0, 11.9] });
    b.collider(4.2, half * 2, { at: [12.7, 0, PZ] });
  },
};
