import { P, mix, tint, type BuildingDef, type Vec3, type WallOpening } from '@ah/kit';
import { Q, SIDE, TILE, Tri, arch, archBand, band, carpets, finial, half, lampRing, mihrab, minaretStump, minbar, pane, rect, tiledDome, wallX, wallZ, washing, type Pt } from './shared';

/** The hall: left and right faces, back and front, ground-floor height, top of the walls, of the drum; the dome; porch front. */
const XL = -9.7, XR = 3.3, CX = (XL + XR) / 2, B = -11.6, F = 1.4, T = 1.1, G = 3.8, H = 9.6, DR = 11.1, R = 6, RISE = 3.9, PZ = 5, ZC = (B + F) / 2;
const GREY = tint(P.citadelStone, 0.13), PALE = tint(P.citadelStone, 0.18), A = (XR - XL) / 2;
const BAY = [-4.15, 0, 4.15], COL = [-6.15, -2.08, 2.08, 6.15], STAIR = CX + 4.15;
/** The minaret: half its base, and its place in the court, against the front end of the south-west wall. */
const MR = 0.94, MIN: Vec3 = [XR + MR, 0, F - 0.7];

export const courtyardMosque: BuildingDef = {
  id: 'courtyard-mosque',
  name: 'The aga’s mosque',
  style: 'Late Ottoman, provincial',
  date: 'about 1760',
  summary:
    'The gift of a rich commander, or aga, to his town. The prayer hall is lifted over a ground floor of rooms that could be let or used for stores. One large dome covers it, on walls of grey limestone cut and laid with great care. ' +
    'Beside it is a school of religion, a medrese: a paved court with a row of small cells for the students and a larger heated room for lessons. The rents and the lands given with such a building paid for the teacher, the lamps and the poor.',
  materials: ['dressed grey limestone', 'clay tiles on the domes', 'marble columns', 'lead on the minaret', 'timber galleries and doors', 'plaster'],
  modelledOn:
    'The mosque at Nafplio called Vouleftiko, the parliament house, with the medrese beside it, made smaller to fit the plot. Older accounts date it about 1730. The Greek Ministry of Culture says late 18th or early 19th century, and a study of the records says that Ragıp Pasha finished it between 1818 and 1820. This stage stands for the type and takes a middle date. The fallen porch is known from a drawing of 1834 by Ludwig Lange. The real mosque had one minaret. It stood in the court it shares with the medrese, against the south-west wall, where its traces still show. Its height and shape are not known; the model gives it the slender form usual in Ottoman towns. The real medrese has three storeys, the upper two largely rebuilt about 1834. The court is simplified, and the hearths in the cells are assumed.',
  lookFor: [
    { label: 'Fine grey stone', note: 'Limestone blocks in level courses with thin joints. The other mosques of the town are of softer stone and brick.', at: [CX - 5, 6.4, F + 0.1] },
    { label: 'Court of cells', note: 'Each door and chimney is one student’s room. The large room at the front end was for lessons.', at: [6.4, 2.4, -1] },
    { label: 'Raised hall', note: 'The hall stands on a ground floor of rooms. The mosque of Tzistarakis in Athens, of 1759, is raised in the same way.', at: [XL + 0.1, 2.2, -4] },
    { label: 'Large dome', note: 'It rests on an eight-sided drum. A timber gallery runs round inside its foot.', at: [CX - 3, 14, ZC + 2.4] },
    { label: 'Minaret', note: 'One tower with one gallery, from which the call to prayer was given. It rises from the court between mosque and school. It was gone by 1834.', at: [MIN[0], 16.2, MIN[2] + 0.8] },
    { label: 'Porch', note: 'Three small domes on marble columns, at the head of the stair. It fell early in the 20th century.', at: [COL[1] + CX, G + 0.1, PZ] },
    { label: 'Fountain', note: 'For washing before prayer. Its place and form are assumed.', at: [-6.4, 1.2, 8.7] },
  ],
  revisions: [
    { year: 1825, note: 'The parliament of the Greek rising meets in the hall from September 1825 to the spring of 1826. The engineer Theodoros Vallianos had mended the building. He put in three curved rows of seats, a chair for the president and galleries for the public. A flag flew while the members sat. The contract for the repairs says nothing of the minaret. It is shown cut down to its base, which is assumed.' },
    { year: 1834, note: 'The last of the minaret is gone. A town plan of 1830 still has something square in its place, and a drawing and a plan of 1834 do not. In this year Theodoros Kolokotronis was tried here. A court, a prison and a school used the building in turn.' },
    { year: 1910, note: 'The porch has fallen. It is said to have come down in an earthquake early in the 20th century. One account gives 1910; the year is not certain. Its three arches can still be traced on the front wall.' },
    { year: 1999, note: 'Restoration, begun in 1994, is finished. The hall is used for talks and concerts, and the rooms below as a gallery of the town.' },
  ],
  build(b) {
    const cut = b.cutaway, sides: (1 | -1)[] = cut ? [-1] : [1, -1], hh = H - G, IX = A - T;
    const parl = b.since(1825) && !b.since(1910), bare = b.since(1910), new_ = b.since(1999), pious = !b.since(1825);
    const glass = P.windowDark, tile = new_ ? tint(TILE, 0.04) : TILE;
    b.box(19.7, 0.1, 23.6, tint(P.citadelStone, 0.02), { at: [0, 0, 0], ...Q });
    b.group({ at: [CX, 0, 0] }, () => {
      const lay = { manner: 'block' as const, course: 0.46, stone: 0.95, ...Q };
      // ---- the ground floor, whole, with doors and windows of its rooms
      const door = (x: number): WallOpening => ({ x, w: 1.2, h: 2.3, shape: 'round', color: tint(P.oak, -0.06), reveal: 0.25 });
      const gw = (x: number): WallOpening => ({ x, sill: 1.1, w: 0.8, h: 1.1, color: glass, reveal: 0.25 });
      b.ashlar(A * 2, G, F - B, GREY, { at: [0, 0, ZC], ...lay, stones: 170, seed: 2, openings: [door(-3.9), door(0), gw(-5.5), gw(-2), gw(2.1), ...[-4.3, 0, 4.3].map((x) => ({ ...gw(x), side: '-x' as const })), ...[-4.3, 0, 4.3].map((x) => ({ ...gw(x), side: '-z' as const })), ...[-4.3, 0, 4.3].map((x) => ({ ...door(x), side: '+x' as const }))] });
      b.box(A * 2 + 0.16, 0.22, F - B + 0.16, PALE, { at: [0, G - 0.12, ZC], ...Q });
      // ---- the hall: big windows below, a group of three above
      const low = (x: number): WallOpening => ({ x, sill: 0.75, w: 1.05, h: 1.75, color: glass, reveal: 0.3, surround: PALE });
      const up = (x: number, w: number, h: number, s: number): WallOpening => ({ x, sill: s, w, h, shape: 'pointed', color: glass, reveal: 0.3 });
      const three = [up(-2.6, 0.75, 1.15, 3.6), up(0, 0.85, 1.5, 3.6), up(2.6, 0.75, 1.15, 3.6)];
      for (const s of [1, -1] as const) {
        const at: Vec3 = [s * (A - T / 2), G + 0.1, ZC];
        if (cut && s > 0) b.ashlar(F - B, 0.7, T, GREY, { at, facing: '+x', ...lay, stones: 30, seed: 5 });
        else b.ashlar(F - B, hh - 0.1, T, GREY, { at, facing: s > 0 ? '+x' : '-x', only: ['+z', '+x', '-x'], ...lay, stones: 130, seed: 6 + s, openings: [low(-3.6), low(0), low(3.6), ...three] });
      }
      b.ashlar(IX * 2, hh - 0.1, T, GREY, { at: [0, G + 0.1, B + T / 2], facing: '-z', only: ['+z'], ...lay, stones: 90, seed: 9, openings: [low(-3.2), low(3.2), ...three] });
      const xr = cut ? 1.5 : IX, mx = (xr - IX) / 2;
      b.ashlar(xr + IX, hh - 0.1, T, GREY, { at: [mx, G + 0.1, F - T / 2], only: ['+z'], ...lay, stones: 80, seed: 10, openings: [{ x: -mx, w: 1.6, h: 2.8, shape: 'segmental', color: tint(P.oak, -0.05), surround: P.marble, reveal: 0.3 }, low(-3.6 - mx), ...(cut ? [] : [low(3.6 - mx)])] });
      if (cut) b.ashlar(IX - xr, 0.7, T, GREY, { at: [(xr + IX) / 2, G + 0.1, F - T / 2], ...lay, stones: 14, seed: 11 });
      // ---- eaves, drum with paired windows, dome
      for (const s of sides) {
        const E = new Tri(), W = new Tri(), C = new Tri(), sq = half(A + 0.25, 4, s), oc = half(R, 8, s), e = half(R + 0.2, 8, s);
        band(E, sq, H, sq, H + 0.12);
        band(E, sq, H + 0.12, half(R - 0.1, 4, s), H + 0.5);
        band(E, sq, H, half(A - 0.05, 4, s), H);
        for (const k of [1, -1]) { const q = R - 0.1, t = R * Math.tan(Math.PI / 8); E.tri([s * q, H + 0.5, k * q], [s * t, H + 0.5, k * q], [s * q, H + 0.5, k * t]); }
        band(W, oc, H + 0.15, oc, DR);
        band(C, oc, DR - 0.25, e, DR - 0.1);
        band(C, e, DR - 0.1, e, DR + 0.02);
        E.put(b, tint(tile, -0.02), [0, 0, ZC]);
        W.put(b, GREY, [0, 0, ZC]);
        C.put(b, PALE, [0, 0, ZC]);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * SIDE * 4, sx = Math.sin(a), cz = Math.cos(a);
          if (Math.abs(sx) < 0.01 ? s > 0 : Math.sign(sx) !== s) continue;
          for (const k of [-0.6, 0.6]) if (!(cut && Math.abs(sx) < 0.01 && k * cz > 0)) pane(b, 0.55, 0.75, glass, [sx * (R + 0.02) + cz * k, H + 0.55, ZC + cz * (R + 0.02) - sx * k], a, 0.27);
        }
      }
      tiledDome(b, R + 0.26, RISE, [0, DR, ZC], sides, 48, 6, tile);
      finial(b, pious ? 'crescent' : 'knob', [0, DR + RISE + 0.08, ZC], pious ? 1.7 : 1.2);
      // ---- the porch on its terrace, and the stair
      const cy = G + 0.1 + 2.4, foot = cy + 0.1, PH = G + 5.05, aw = 3.45;
      b.ashlar(A * 2, G + 0.1, PZ - F, GREY, { at: [0, 0, (PZ + F) / 2], ...lay, stones: 50, seed: 14, openings: [{ ...door(-4.15), color: glass }, { ...door(0), color: glass }] });
      b.stairs(2.8, G + 0.1, 5.4, 17, PALE, { at: [4.15, 0, PZ + 2.7], ...Q });
      for (const s of [1, -1]) wallZ(b, [[PZ, 0], [PZ + 5.6, 0], [PZ + 5.6, 0.5], [PZ, G + 0.95]], 4.15 + s * 1.5, 0.2, GREY);
      if (!bare) {
        for (const x of COL) {
          b.orderColumn(0.24, 2.4, P.marble, { at: [x, G + 0.1, PZ - 0.4], order: 'doric', detail: 'low', ...Q });
          b.box(0.6, 0.1, 0.66, PALE, { at: [x, cy, PZ - 0.4], ...Q });
        }
        const fr: Pt[] = [[-A, foot]];
        for (const x of BAY) fr.push(...arch(x, foot, aw, 1.65, 1.6, 6));
        fr.push([A, foot], [A, PH], [-A, PH]);
        wallX(b, fr, PZ - 0.4, 0.62, GREY);
        for (const x of BAY) archBand(b, x, foot, aw, 1.6, PZ - 0.08, PALE);
        for (const s of [1, -1]) if (!(cut && s > 0)) wallZ(b, [[F, foot], ...arch((F + PZ - 0.7) / 2, foot, 2.6, 1.5, 1.3, 5), [PZ - 0.7, foot], [PZ - 0.7, PH], [F, PH]], s * (A - 0.31), 0.62, GREY);
        const re = cut ? 2.08 : A + 0.16;
        b.box(re + A + 0.16, 0.14, PZ - F + 0.12, tint(TILE, -0.02), { at: [(re - A - 0.16) / 2, PH, (PZ + F) / 2 + 0.06], ...Q });
        BAY.forEach((x, i) => {
          if (cut && i === 2) return;
          b.lathe([[1.76, 0], [1.76, 0.32]], GREY, { at: [x, PH + 0.1, (F + PZ) / 2], segs: 8, start: Math.PI / 8, ...Q });
          tiledDome(b, 1.7, 1, [x, PH + 0.38, (F + PZ) / 2], [1, -1], 20, 3);
          if (pious) finial(b, 'knob', [x, PH + 1.46, (F + PZ) / 2], 0.8);
        });
      } else {
        // the marks of the lost porch: three arches on the wall, and a rail on the terrace
        for (const x of BAY) if (!(cut && x > 0)) archBand(b, x, foot, aw, 1.6, F + 0.04, tint(PALE, 0.03));
        for (const [x0, x1] of [[-A, 2.6], [5.7, A]]) { b.box(x1 - x0, 0.06, 0.06, P.iron, { at: [(x0 + x1) / 2, G + 1.05, PZ - 0.1], ...Q }); for (let x = x0 + 0.05; x <= x1; x += 0.5) b.box(0.03, 0.95, 0.03, P.iron, { at: [x, G + 0.1, PZ - 0.1], ...Q }); }
        for (const s of [1, -1]) b.box(0.06, 0.06, PZ - F, P.iron, { at: [s * (A - 0.1), G + 1.05, (PZ + F) / 2], ...Q });
        for (const s of [1, -1]) for (let z = F + 0.4; z < PZ - 0.2; z += 0.6) b.box(0.03, 0.95, 0.03, P.iron, { at: [s * (A - 0.1), G + 0.1, z], ...Q });
      }
      // ---- inside
      if (cut) {
        const W = P.limewash, fl = G + 0.1, t = 0.05, z0 = B + T;
        const h3 = (c: number): Pt[][] => [[-2.6, 0.75, 1.15], [0, 0.85, 1.5], [2.6, 0.75, 1.15]].map(([x, w, h]) => arch(c + x, fl + 3.6, w, h, w * 0.6, 3));
        wallZ(b, rect(z0, F - T, fl, H), -IX + t / 2, t, W, [...[-3.6, 0, 3.6].map((z) => arch(ZC + z, fl + 0.75, 1.05, 1.75, 0)), ...h3(ZC)]);
        wallX(b, rect(-IX, IX, fl, H), z0 + t / 2, t, W, [...[-3.2, 3.2].map((x) => arch(x, fl + 0.75, 1.05, 1.75, 0)), ...h3(0)]);
        wallX(b, [[-IX, fl], ...arch(0, fl, 1.6, 2.8, 0.3, 3), [xr, fl], [xr, H], [-IX, H]], F - T - t / 2, t, W);
        for (const z of [-3.6, 0, 3.6]) pane(b, 1.05, 1.75, glass, [-IX + 0.012, fl + 0.75, ZC + z], SIDE);
        for (const x of [-3.2, 3.2]) pane(b, 1.05, 1.75, glass, [x, fl + 0.75, z0 + 0.012]);
        for (const [q, w, h] of [[-2.6, 0.75, 1.15], [0, 0.85, 1.5], [2.6, 0.75, 1.15]]) { pane(b, w, h, glass, [-IX + 0.012, fl + 3.6, ZC + q], SIDE, w * 0.6); pane(b, w, h, glass, [q, fl + 3.6, z0 + 0.012], 0, w * 0.6); }
        b.box(IX * 2, 0.03, F - B - T * 2, P.oak, { at: [0, fl, ZC], ...Q });
        const ri = IX - 0.02, tt = ri * Math.tan(Math.PI / 8), K = new Tri(), D = new Tri(), oc = half(ri, 8, -1);
        for (const k of [1, -1]) K.tri([-ri, H - 2.1, k * ri], [-ri, H + 0.1, k * tt], [-tt, H + 0.1, k * ri]);
        band(D, oc, H + 0.02, oc, DR);
        K.put(b, tint(W, -0.07), [0, 0, ZC]);
        D.put(b, tint(W, -0.03), [0, 0, ZC]);
        const V = Array.from({ length: 7 }, (_, i) => [Math.cos((i / 6) * SIDE), Math.sin((i / 6) * SIDE)] as Pt), rx = RISE - 0.4, rm = ri + 0.12;
        b.lathe(V.map(([u, v]) => [u * rm, v * rx] as Pt), tint(W, -0.05), { at: [0, DR, ZC], start: Math.PI, sweep: Math.PI, segs: 12, ...Q });
        const ro = R + 0.15, V1 = V.slice(0, -1).reverse(), y0 = H - DR + 0.12;
        wallZ(b, ([[ro - 0.15, y0], ...V.map(([u, v]) => [u * ro, v * RISE + 0.1]), ...V1.map(([u, v]) => [-u * ro, v * RISE + 0.1]), [-ro + 0.15, y0], [-ri, y0], ...V.map(([u, v]) => [-u * rm, v * rx]), ...V1.map(([u, v]) => [u * rm, v * rx]), [ri, y0]] as Pt[]).map(([z, y]) => [z + ZC, y + DR] as Pt), -0.02, 0.06, tint(P.porosStone, -0.03));
        // the timber gallery round the foot of the dome
        const go = half(ri, 8, -1), gi = half(ri - 0.7, 8, -1), S = new Tri(), rail = new Tri();
        band(S, go, H - 0.02, gi, H - 0.02);
        band(S, gi, H - 0.14, gi, H + 0.02);
        band(rail, gi, H + 0.62, gi, H + 0.72);
        S.put(b, tint(P.oak, 0.04), [0, 0, ZC]);
        rail.put(b, P.oak, [0, 0, ZC]);
        for (let i = 0; i + 1 < gi.length; i++) for (const k of [0.1, 0.5, 0.9]) b.box(0.05, 0.64, 0.05, P.oak, { at: [gi[i][0] + (gi[i + 1][0] - gi[i][0]) * k, H, ZC + gi[i][1] + (gi[i + 1][1] - gi[i][1]) * k], ...Q });
        mihrab(b, [0, fl, z0 + 0.05], 2.4, 3.4, tint(P.marble, -0.02), mix(P.egyptianBlue, P.stucco, 0.35));
        if (pious) {
          carpets(b, -IX + 0.2, IX - 0.2, z0 + 0.7, F - T - 0.4, fl + 0.02, undefined, 1.4);
          minbar(b, [2.9, fl, z0 + 0.06], 1.05, 2, 2.4, tint(P.marble, -0.04));
          lampRing(b, 1.8, [0, fl + 2.8, ZC], DR + RISE - fl - 3.4, 10);
        } else if (parl) {
          // three curved rows of seats, each higher than the one before, facing the president
          [2, 3, 4].forEach((r, i) => b.lathe([[r, 0], [r, 0.42 + i * 0.35], [r + 0.55, 0.42 + i * 0.35], [r + 0.55, 0.95 + i * 0.35], [r + 0.66, 0.95 + i * 0.35], [r + 0.66, 0]], tint(P.oak, 0.06 - i * 0.03), { at: [0, fl, ZC + 0.3], start: -1.35, sweep: 2.7, segs: 14, ...Q }));
          b.box(2.6, 0.35, 1.5, P.oakDark, { at: [0, fl, z0 + 1.35], ...Q });
          b.loose(() => {
            b.box(0.8, 0.5, 0.7, P.frescoRed, { at: [0, fl + 0.35, z0 + 1.2], ...Q });
            b.box(0.8, 1.35, 0.14, P.frescoRed, { at: [0, fl + 0.35, z0 + 0.86], ...Q });
            for (const s of [1, -1]) { b.box(1.3, 0.08, 0.7, P.oak, { at: [s * 1.9, fl + 0.74, z0 + 2.3], ...Q }); b.box(1.1, 0.74, 0.5, P.oakDark, { at: [s * 1.9, fl, z0 + 2.3], ...Q }); b.box(1.1, 2.2, 0.35, P.oakDark, { at: [s * 4.6, fl, z0 + 0.3], ...Q }); }
          });
          // the gallery for the public by the door
          b.box(3.9, 0.14, 1.5, P.oak, { at: [-3.4, fl + 2.95, F - T - 0.8], ...Q });
          for (const x of [-5.2, -3.4, -1.6]) b.box(0.15, 2.95, 0.15, P.oak, { at: [x, fl, F - T - 1.45], ...Q });
          b.box(3.9, 0.08, 0.08, P.oak, { at: [-3.4, fl + 3.85, F - T - 1.5], ...Q });
          for (let x = -5.3; x < -1.4; x += 0.38) b.cyl(0.035, 0.78, tint(P.oak, 0.05), { at: [x, fl + 3.08, F - T - 1.5], segs: 5, ...Q });
        } else if (new_) {
          b.box(4.6, 0.3, 2, tint(P.oak, 0.08), { at: [0, fl, z0 + 1.7], ...Q });
          b.loose(() => {
            b.box(0.55, 1.05, 0.45, P.oakDark, { at: [1.5, fl + 0.3, z0 + 1.9], ...Q });
            for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const x = -4 + i * 0.95 + (i > 3 ? 1.3 : 0), z = ZC - 0.7 + j * 1.05; b.box(0.5, 0.45, 0.45, P.oakDark, { at: [x, fl, z], ...Q }); b.box(0.5, 0.5, 0.06, P.oakDark, { at: [x, fl + 0.45, z + 0.24], ...Q }); }
          });
          lampRing(b, 1.8, [0, fl + 3.6, ZC], DR + RISE - fl - 4.2, 10);
        } else {
          // a school in the hall
          b.loose(() => {
            for (let j = 0; j < 4; j++) for (const s of [1, -1]) { b.box(3.4, 0.72, 0.4, tint(P.oak, -0.02), { at: [s * 2.2, fl, ZC - 1.4 + j * 1.4], ...Q }); b.box(3.4, 0.42, 0.28, P.oakDark, { at: [s * 2.2, fl, ZC - 0.85 + j * 1.4], ...Q }); }
            b.box(1.6, 0.78, 0.7, P.oakDark, { at: [-2.8, fl, z0 + 1.6], ...Q });
          });
          b.box(2, 1.2, 0.08, P.windowDark, { at: [3, fl + 0.9, z0 + 0.5], ...Q });
        }
      }
      if (parl && !b.since(1834)) { b.cyl(0.06, 4.4, P.oakSilver, { at: [-A + 0.7, G + 5.2, PZ - 0.4], segs: 6, ...Q }); b.loose(() => { b.box(1.7, 1.05, 0.04, tint(P.egyptianBlue, 0.12), { at: [-A + 1.6, G + 8.4, PZ - 0.4], ...Q }); }); }
      b.collider(A * 2, PZ - B, { at: [CX, 0, (PZ + B) / 2] });
    });
    // ---- the medrese: cells along the south-west side of the court, the lesson room at the front end
    const x0 = 6.2, x1 = 9.8, zs = [-11.6, -8.4, -5.2, -2, 1.2, 4.4], ch = 2.75;
    const doors: WallOpening[] = [];
    for (let i = 0; i < 5; i++) { const z = (zs[i] + zs[i + 1]) / 2, c = -3.6; doors.push({ x: z - c - 0.6, w: 0.85, h: 1.85, shape: 'round', color: tint(P.oak, -0.04), reveal: 0.2 }, { x: z - c + 0.75, sill: 0.95, w: 0.55, h: 0.75, color: glass, reveal: 0.2 }); }
    b.ashlar(16, ch, x1 - x0, tint(P.rubble, 0.08), { at: [(x0 + x1) / 2, 0, -3.6], facing: '-x', manner: 'rubble', stones: 110, seed: 21, ...Q, openings: doors });
    b.tileRoof(x1 - x0, 16, 1.05, tile, { at: [(x0 + x1) / 2, ch, -3.6], form: 'shed', high: '+x', system: 'laconian', detail: 'low', overhang: 0.18, wall: tint(P.rubble, 0.08), ...Q });
    for (let i = 0; i < 5; i++) { b.box(0.55, 1.5, 0.5, P.limewashOld, { at: [x1 - 0.5, ch + 0.55, (zs[i] + zs[i + 1]) / 2], ...Q }); b.box(0.68, 0.12, 0.62, tile, { at: [x1 - 0.5, ch + 2.05, (zs[i] + zs[i + 1]) / 2], ...Q }); }
    b.ashlar(6.4, 3.7, x1 - x0 + 0.6, GREY, { at: [(x0 + x1) / 2 - 0.3, 0, 7.7], facing: '-x', manner: 'block', course: 0.44, stone: 0.85, stones: 70, seed: 22, ...Q, openings: [{ x: -1.8, w: 1.1, h: 2.2, shape: 'round', color: tint(P.oak, -0.06), reveal: 0.25 }, gwin(0.2), gwin(1.9), { ...gwin(0), side: '-x' }, { ...gwin(0), side: '+x' }] });
    b.pyramid(x1 - x0 + 0.6, 6.4, 1.5, tile, { at: [(x0 + x1) / 2 - 0.3, 3.7, 7.7], overhang: 0.16, ...Q });
    b.box(0.7, 1.9, 0.6, P.limewashOld, { at: [x1 - 0.6, 3.75, 9.4], ...Q });
    // ---- the court: front wall with its gate, the fountain, a tree
    const wallc = tint(P.rubble, 0.06);
    b.box(4.6, 2.3, 0.5, wallc, { at: [-7.4, 0, 11.5], ...Q });
    b.box(7.9, 2.3, 0.5, wallc, { at: [1.5, 0, 11.5], ...Q });
    for (const x of [-4.85, -2.7]) b.box(0.55, 3, 0.62, GREY, { at: [x, 0, 11.5], ...Q });
    wallX(b, [[-5.13, 2.2], ...arch(-3.775, 2.2, 1.6, 0.7, 0.68, 5), [-2.42, 2.2], [-2.42, 3.4], [-5.13, 3.4]], 11.5, 0.6, GREY);
    for (const [x, w] of [[-7.4, 4.6], [1.5, 7.9]]) b.box(w, 0.16, 0.72, tile, { at: [x, 2.3, 11.5], ...Q });
    b.box(0.5, 2.3, 6.3, wallc, { at: [-9.45, 0, 8.15], ...Q });
    b.box(0.72, 0.16, 6.3, tile, { at: [-9.45, 2.3, 8.15], ...Q });
    washing(b, [-6.4, 0.1, 8.2], 1, !bare);
    b.tree(8, { at: [-8.3, 0.1, 10.2], kind: 'cypress' });
    b.collider(x1 - x0, 22.4, { at: [(x0 + x1) / 2, 0, -0.4] });
    b.collider(4.6, 0.5, { at: [-7.4, 0, 11.5] });
    b.collider(7.9, 0.5, { at: [1.5, 0, 11.5] });
    b.collider(0.5, 6.3, { at: [-9.45, 0, 8.15] });
    // ---- the minaret, whole, then cut down, then only its mark on the wall
    if (pious) b.minaret(MR, 24, tint(P.citadelStone, 0.15), { at: MIN, form: 'ottoman', baseColor: GREY, segs: 12, finial: 'crescent', ...Q });
    else if (!b.since(1834)) minaretStump(b, MR, 4.8, 0, GREY, MIN, TILE);
    else if (!cut) b.box(0.04, 5.6, 1.4, tint(GREY, -0.07), { at: [XR + 0.02, G + 0.12, MIN[2]], ...Q });
    if (!b.since(1834)) b.collider(MR * 2, MR * 2, { at: MIN });
    b.light([STAIR, 0.1, 10.4], 2, 0xffc890);
  },
};

function gwin(x: number): WallOpening {
  return { x, sill: 1, w: 0.75, h: 1.2, color: P.windowDark, reveal: 0.22 };
}
