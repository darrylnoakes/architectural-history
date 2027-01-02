import { P, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { tris } from './shared';

// The house: a straight middle 2L long, ends shaped like quarter-ellipsoids EX deep, half-width RZ, height RY.
const L = 7.0;
const EX = 1.7;
const RZ = 3.0;
const RY = 3.9;
const ZC = 0.5; // the house's centre line, a little forward of the plot's middle

/** A point on the bark skin, scaled out by s. Middle: a = 0 at the ground in front, PI at the back. */
function mid(x: number, a: number, s: number): Vec3 {
  return [x, RY * s * Math.sin(a), ZC + RZ * s * Math.cos(a)];
}
/** A point on an end: e is elevation (0 ground, PI/2 top), u runs round from the front (PI/2) to the back (-PI/2). */
function end(side: 1 | -1, e: number, u: number, s: number): Vec3 {
  const c = Math.cos(e);
  return [side * (L + EX * s * c * Math.cos(u)), RY * s * Math.sin(e), ZC + RZ * s * c * Math.sin(u)];
}

/** One bark sheet: a curved quad patch from a point function over [0, 1]^2, n x m facets. */
function sheet(pos: number[], f: (s: number, t: number) => Vec3, n = 2, m = 1): void {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const a = f(i / n, j / m);
      const bb = f((i + 1) / n, j / m);
      const c = f((i + 1) / n, (j + 1) / m);
      const d = f(i / n, (j + 1) / m);
      pos.push(...a, ...bb, ...c, ...a, ...c, ...d);
    }
  }
}

function hearth(b: Builder, x: number, z: number): void {
  b.cyl(0.62, 0.03, 0x4a4440, { at: [x, 0.02, z], segs: 10 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    b.box(0.26, 0.16, 0.2, b.pick([P.fieldstone, P.gritstone, P.rubble]), { at: [x + Math.cos(a) * 0.6, 0.02, z + Math.sin(a) * 0.6], rotY: a });
  }
  b.loose(() => {
    b.cone(0.28, 0.42, 0xe08a3a, { at: [x, 0.04, z], segs: 5 });
    b.cone(0.16, 0.6, 0xf2c45a, { at: [x + 0.05, 0.04, z], segs: 5 });
    // a clay pot with a pointed base, set at the edge of the fire
    b.lathe([[0.02, 0], [0.18, 0.12], [0.24, 0.32], [0.22, 0.46], [0.24, 0.52]], 0x6e5a48, { at: [x + 0.42, 0.1, z - 0.32], segs: 8 });
  });
}

export const longhouse: BuildingDef = {
  id: 'longhouse',
  name: 'Lenape longhouse',
  style: 'Lenape (Delaware)',
  date: 'c. 1000 to 1742',
  summary:
    'This is not a rich family’s house: Lenape society had no class of the rich. It is simply the largest household in the hamlet, several families related through the mothers, each with its own section of bench along the walls and sharing a fire with the family opposite. ' +
    'Saplings were set in the ground, bent over and tied into arches, then sheathed in big sheets of elm or chestnut bark held down by outer poles; a row of hearths ran down the middle under holes in the roof. ' +
    'Lenape longhouses were generally smaller than those of the Iroquois to the north, and their hamlets in this valley, as far as archaeology shows, were not walled. A house like this was also a natural place for the community to meet, though how councils were held here is known mostly from later accounts.',
  materials: ['sapling frame', 'elm and chestnut bark', 'bark-fibre lashing', 'rush mats', 'clay'],
  lookFor: [
    { label: 'Bark sheathing', note: 'Sheets of bark peeled in spring, flattened and lapped like shingles, each course over the one below so that rain runs off.', at: [-4.5, 3.4, ZC + 1.6] },
    { label: 'Smoke holes', note: 'Openings along the top over each hearth, with a bark flap that could be pulled across in rain or wind.', at: [4.2, RY + 0.5, ZC] },
    { label: 'Row of hearths', note: 'One fire for every two families, down the central aisle. This one is about 17 m long and has three.', at: [0, 0.6, ZC] },
    { label: 'Sleeping benches', note: 'Raised platforms along both walls, covered with mats and furs, with storage shelves above and room for baskets underneath.', at: [-2.0, 0.7, ZC - 2.2] },
    { label: 'Storage pit', note: 'Corn, beans and dried food were kept in bark-lined pits dug in the floor and outside.', at: [-5.6, 0.2, ZC - 0.6] },
  ],
  build(b) {
    const cut = b.cutaway;
    const bark = [P.barkSheet, P.barkOld, tint(P.barkSheet, 0.04), tint(P.barkOld, -0.03)];
    const pole = tint(P.oakSilver, -0.12);
    const NC = 7; // courses of bark from the ground to the top
    const course = (k: number): [number, number] => [(k / NC) * (Math.PI / 2) - (k ? 0.03 : 0), ((k + 1) / NC) * (Math.PI / 2)];
    const cutZone = (x0: number, x1: number) => cut && x0 >= -4.6 && x1 <= 4.6;
    // gather the sheets by colour, so that the whole skin costs four pieces
    const buckets: number[][] = bark.map(() => []);
    const put = (f: (s: number, t: number) => Vec3, n = 2, m = 1) => sheet(buckets[Math.floor(b.rand() * bark.length)], f, n, m);
    for (let k = 0; k < NC; k++) {
      const [e0, e1] = course(k);
      const s = 1 + 0.012 * k;
      // the straight middle, front (a = e) and back (a = PI - e), in sheets about 1.6 m long, staggered
      const seg = 1.6;
      const off = k % 2 ? seg / 2 : 0;
      const edges = [-L];
      for (let x = -L + seg - off; x < L - 0.3; x += seg) edges.push(x);
      edges.push(L);
      for (let i = 0; i < edges.length - 1; i++) {
        const x0 = edges[i] - 0.04;
        const x1 = edges[i + 1] + 0.04;
        if (!cutZone(edges[i], edges[i + 1])) put((u, t) => mid(x0 + (x1 - x0) * t, e0 + (e1 - e0) * u, s), 2, 1);
        put((u, t) => mid(x0 + (x1 - x0) * t, Math.PI - (e0 + (e1 - e0) * u), s), 2, 1);
      }
      // the two rounded ends, in four sheets per course
      for (const side of [1, -1] as const) {
        const nu = k > NC - 3 ? 2 : 4;
        for (let j = 0; j < nu; j++) {
          const u0 = Math.PI / 2 - (j / nu) * Math.PI;
          const u1 = Math.PI / 2 - ((j + 1) / nu) * Math.PI;
          put((u, t) => end(side, e0 + (e1 - e0) * u, u0 + (u1 - u0) * t, s), 1, 2);
        }
      }
    }
    // a strip of bark laid over the ridge
    put((u, t) => mid(-L + 2 * L * t, Math.PI / 2 - 0.1 + 0.2 * u, 1.1), 2, 1);
    buckets.forEach((pos, i) => tris(b, pos, bark[i], { jitter: true }));
    // the inside of the skin, darker with smoke, so the open side does not show the outer colour through
    if (cut) {
      const inner: number[] = [];
      for (let k = 0; k < NC; k++) {
        const [e0, e1] = course(k);
        sheet(inner, (u, t) => mid(-L + 2 * L * t, Math.PI - (e0 + (e1 - e0) * u), 0.985), 1, 4);
      }
      tris(b, inner, 0x4c4036);
    }

    // outer poles: arches every 1.75 m over the middle, and horizontal stringers, all lashed on
    const arc = (x: number, a0: number, a1: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const p = mid(x, a0 + ((a1 - a0) * i) / n, 1.105);
        const q = mid(x, a0 + ((a1 - a0) * (i + 1)) / n, 1.105);
        b.beam(p, q, 0.11, 0.11, pole, { jitter: false });
      }
    };
    for (let x = -L + 0.4; x <= L - 0.3; x += 1.75) {
      if (!cutZone(x - 0.1, x + 0.1)) arc(x, 0.02, Math.PI / 2, 4);
      arc(x, Math.PI / 2, Math.PI - 0.02, 4);
    }
    for (const a of [0.42, 0.95]) {
      for (const aa of [a, Math.PI - a]) {
        if (cut && aa < Math.PI / 2) {
          b.beam(mid(-L, aa, 1.1), mid(-4.7, aa, 1.1), 0.1, 0.1, pole, { jitter: false });
          b.beam(mid(4.7, aa, 1.1), mid(L, aa, 1.1), 0.1, 0.1, pole, { jitter: false });
        } else b.beam(mid(-L, aa, 1.1), mid(L, aa, 1.1), 0.1, 0.1, pole, { jitter: false });
      }
    }

    // smoke holes over the three hearths: a dark opening and a bark flap propped open on a stick
    const hx = [-4.2, 0, 4.2];
    for (const x of hx) {
      b.box(0.9, 0.08, 0.8, 0x1f1a16, { at: [x, RY * 1.1 + 0.02, ZC] });
      b.beam([x - 0.55, RY * 1.13, ZC - 0.5], [x + 0.55, RY * 1.13 + 0.45, ZC - 0.75], 0.9, 0.05, P.barkOld);
      b.beam([x + 0.4, RY * 1.1, ZC - 0.3], [x + 0.45, RY * 1.13 + 0.42, ZC - 0.72], 0.05, 0.05, pole, { jitter: false });
    }

    // doorways at both ends: a frame of posts and a lintel, a rush mat hung across
    for (const side of [1, -1] as const) {
      const x = side * (L + EX);
      for (const s of [-1, 1]) b.cyl(0.07, 1.95, pole, { at: [x + side * 0.02, 0, ZC + s * 0.62], segs: 5 });
      b.beam([x + side * 0.02, 1.9, ZC - 0.75], [x + side * 0.02, 1.9, ZC + 0.75], 0.1, 0.1, pole, { jitter: false });
      b.loose(() => {
        b.box(0.05, 1.8, 1.1, P.rushMat, { at: [x - side * 0.03, 0.05, ZC] });
        b.box(0.06, 0.06, 1.1, tint(P.rushMat, -0.12), { at: [x - side * 0.01, 1.0, ZC] });
      });
    }

    // ---- inside: the earth floor, benches, shelves, hearths, pits
    b.box(2 * L + 2, 0.03, 2 * RZ - 0.4, tint(P.earth, -0.08), { at: [0, 0, ZC] });
    for (const sz of [-1, 1]) {
      const zb = ZC + sz * 2.15;
      // the bench platform on short posts
      b.box(2 * L - 0.6, 0.1, 1.2, P.oak, { at: [0, 0.42, zb] });
      for (let x = -L + 0.6; x <= L - 0.5; x += 1.6) b.box(0.1, 0.42, 0.1, P.oakDark, { at: [x, 0, zb - sz * 0.5] });
      // mats and furs on the bench, one family's place to each stretch
      for (let x = -L + 1.4; x < L - 0.8; x += 2.8) {
        b.loose(() => {
          b.box(2.2, 0.05, 1.05, b.pick([P.rushMat, tint(P.rushMat, -0.06), 0x7a5c44]), { at: [x, 0.52, zb] });
        });
        // low partitions between the families' places
        b.box(0.06, 0.9, 1.1, P.barkOld, { at: [x + 1.4, 0.52, zb] });
      }
      // the storage shelf above, with baskets and bundles of corn
      b.box(2 * L - 1.2, 0.08, 0.6, P.oak, { at: [0, 1.95, ZC + sz * 2.1] });
      b.loose(() => {
        for (let x = -L + 1.2; x < L - 0.8; x += 1.3) {
          if (b.chance(0.6)) b.cyl(0.22, 0.32, P.wattle, { at: [x, 2.03, ZC + sz * 2.05], rTop: 0.25, segs: 7 });
          else b.box(0.5, 0.18, 0.3, P.crop, { at: [x, 2.03, ZC + sz * 2.05] });
        }
      });
    }
    for (const x of hx) hearth(b, x, ZC);
    // drying corn hung from the cross poles over the aisle
    for (const x of [-2.1, 2.1]) {
      b.box(0.08, 0.08, 3.4, P.oak, { at: [x, 2.7, ZC] });
      b.loose(() => {
        for (const z of [-0.9, -0.3, 0.3, 0.9]) b.box(0.18, 0.5, 0.14, P.crop, { at: [x, 2.2, ZC + z] });
      });
    }
    // storage pits near the ends, one with its bark lid off
    for (const x of [-5.6, 5.6]) b.cyl(0.42, 0.02, 0x2b241e, { at: [x, 0.03, ZC - 0.6], segs: 9 });
    b.cyl(0.46, 0.05, P.barkOld, { at: [5.6, 0.03, ZC + 0.7], segs: 9 });

    // ---- outside: a mortar cut from a stump, a drying rack, firewood, and the cornfield behind
    const mx = 5.2;
    const mz = ZC + RZ + 2.4;
    b.loose(() => {
      b.cyl(0.32, 0.72, P.bark, { at: [mx, 0, mz], segs: 8, rTop: 0.28 });
      b.cyl(0.18, 0.02, 0x3a2c22, { at: [mx, 0.72, mz], segs: 8 });
      b.beam([mx + 0.05, 0.4, mz], [mx + 0.2, 1.6, mz + 0.2], 0.09, 0.09, P.oak);
    });
    // a rack for drying fish and hides
    const rx = -5.6;
    const rz = ZC + RZ + 2.6;
    b.loose(() => {
      for (const s of [-1, 1]) b.beam([rx + s * 1.3, 0, rz], [rx + s * 1.3, 1.8, rz], 0.09, 0.09, pole);
      b.beam([rx - 1.4, 1.75, rz], [rx + 1.4, 1.75, rz], 0.08, 0.08, pole);
      for (let i = 0; i < 6; i++) b.box(0.12, 0.55, 0.05, 0x9a8a70, { at: [rx - 1.0 + i * 0.4, 1.15, rz] });
      b.box(0.9, 1.1, 0.04, 0xb59a74, { at: [rx + 0.8, 0.55, rz + 0.02] });
    });
    // firewood stacked against the end wall
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.log(0.11, 1.6, P.bark, { at: [-L - EX - 0.7, i * 0.2, ZC + 1.9 + (i % 2) * 0.12], axis: 'z', segs: 5 });
    });
    // an outdoor hearth for summer cooking
    hearth(b, 1.8, ZC + RZ + 3.2);
    // the field behind: corn planted in hills, with beans and squash among it
    b.lasting(() => {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          const x = -8 + i * 2.6 + (j % 2) * 1.3;
          const z = -6.8 - j * 2.0;
          b.blob(0.45, P.soil, { at: [x, 0, z], stretch: [1, 0.35, 1], detail: 0 });
          for (let c = 0; c < 2; c++) {
            const a = c * Math.PI + 0.6;
            b.beam([x + Math.cos(a) * 0.12, 0.1, z + Math.sin(a) * 0.12], [x + Math.cos(a) * 0.22, 1.8, z + Math.sin(a) * 0.22], 0.06, 0.06, 0x8aa04a, { jitter: false });
            b.box(0.7, 0.04, 0.12, P.leaf, { at: [x + Math.cos(a) * 0.17, 0.9 + c * 0.25, z + Math.sin(a) * 0.17], rotY: a, rot: [0, 0, 0.5] });
          }
          b.box(0.08, 0.22, 0.08, P.crop, { at: [x + 0.2, 1.75, z] });
          b.blob(0.3, P.leafDark, { at: [x + 0.4, 0.15, z + 0.3], stretch: [1.3, 0.5, 1.3], detail: 0 });
        }
      }
      b.sphere(0.24, P.cladYellow, { at: [-3.6, 0.2, -9.0], segs: 6 });
      b.sphere(0.22, P.cladYellow, { at: [1.6, 0.2, -7.2], segs: 6 });
    });
    // a dugout canoe drawn up beside the house, ready for the river
    b.loose(() => {
      b.group({ at: [8.8, 0, ZC + 4.2], rotY: 0.3 }, () => {
        const hull: [number, number][] = [[-2.4, 0], [-1.8, 0.34], [1.8, 0.34], [2.4, 0], [1.8, -0.34], [-1.8, -0.34]];
        b.extrude(hull, 0.45, P.oakDark, { at: [0, 0.225, 0], rot: [-Math.PI / 2, 0, 0] });
        const inner: [number, number][] = [[-2.0, 0], [-1.6, 0.24], [1.6, 0.24], [2.0, 0], [1.6, -0.24], [-1.6, -0.24]];
        b.extrude(inner, 0.02, 0x2e241c, { at: [0, 0.455, 0], rot: [-Math.PI / 2, 0, 0], jitter: false });
      });
    });
    b.collider(2 * (L + EX), 2 * RZ, { at: [0, 0, ZC] });
  },
};
