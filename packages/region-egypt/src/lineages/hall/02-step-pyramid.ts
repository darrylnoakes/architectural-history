import { P, donkey, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import * as THREE from 'three';
import { DARK, EARTH, hash, jars, mudBlock, mudWall, panes, yard } from './shared';

/* The pyramid stands to the left of the plot and the office to the right. Its foot never moves. */
const PX = -4.0, PZ = -2.5;
const A = 9.2; // half the side: 18.4 m

/** A state of the pyramid: rings from the foot up as [half-width, height], and how rough they are. */
interface State { rings: [number, number][]; rough: number }
const WHOLE: State = { rings: [[9.2, 0], [8.55, 4.1], [6.6, 4.1], [5.95, 8.2], [4.0, 8.2], [3.4, 12.2]], rough: 0.12 };
const WORN: State = { rings: [[9.2, 0], [8.6, 3.5], [6.4, 3.9], [5.7, 6.9], [3.5, 7.4], [1.8, 8.0]], rough: 0.42 };
const STUMP: State = { rings: [[9.2, 0], [8.7, 1.6], [6.9, 1.9], [6.4, 3.2], [4.7, 3.5], [3.4, 4.5]], rough: 0.5 };
const PER = 7; // points along each side

/** The pile, as a net of points ring by ring: risers in one colour, treads in a paler one. `gap` leaves a trench in the front. */
function pile(b: Builder, st: State, color: number, gap: boolean) {
  const R: number[] = [], T: number[] = [], r = st.rings;
  const pt = (i: number, side: number, j: number): Vec3 => {
    const s0 = j === PER ? (side + 1) % 4 : side, j0 = j === PER ? 0 : j;
    const [k, y] = r[i], u = (j0 / PER) * 2 - 1, id = s0 * PER + j0;
    const foot = i === 0 ? 0.35 : 1, corner = j0 === 0 ? 1.5 : 0;
    const inn = st.rough * foot * (hash(id, i + 1) * 0.9 + corner * hash(id, 9)), kk = k - inn;
    const yy = i === 0 ? 0 : y - st.rough * 0.7 * hash(id + 5, i);
    const p: [number, number] = [[u * kk, kk], [kk, -u * kk], [-u * kk, -kk], [-kk, u * kk]][s0] as [number, number];
    let z = p[1];
    // the trench of the diggers: the middle of the front is driven in
    if (gap && s0 === 0 && (j0 === 3 || j0 === 4) && i > 0 && i < 6) z -= i < 3 ? 2.6 : 1.4;
    return [p[0], yy, z];
  };
  const q = (l: number[], a: Vec3, c: Vec3, e: Vec3, g: Vec3) => l.push(...a, ...c, ...e, ...a, ...e, ...g);
  for (let i = 0; i + 1 < r.length; i++) for (let s = 0; s < 4; s++) for (let j = 0; j < PER; j++) q(i % 2 ? T : R, pt(i, s, j), pt(i, s, j + 1), pt(i + 1, s, j + 1), pt(i + 1, s, j));
  const last = r.length - 1;
  for (let s = 0; s < 4; s++) for (let j = 0; j < PER; j++) T.push(...pt(last, s, j), ...pt(last, s, j + 1), 0, r[last][1] - 0.1, 0);
  for (const [l, c] of [[R, color], [T, tint(color, 0.05)]] as const) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3));
    g.computeVertexNormals();
    b.add(g, c, { at: [PX, 0, PZ], jitter: false });
  }
}

export const stepPyramid: BuildingDef = {
  id: 'step-pyramid',
  name: 'Small step pyramid',
  style: 'Old Kingdom, end of the 3rd dynasty',
  date: 'c. 2600 BC',
  summary:
    'A solid pile of local limestone in three steps, about eighteen metres square, put up for a king who lived and was buried far to the north. It has no chamber and no passage. ' +
    'Seven of these are known, from Elephantine to the edge of the Fayum, six of them almost the same size, and they are credited to King Huni or to his successor Sneferu. ' +
    'What they were for is not known. One idea is that they marked the king’s presence at his estates in the provinces: the pyramid at Elephantine stood near a building with the seals of royal officials. The office shown here is based on that and is a guess.',
  materials: ['rough blocks of local limestone', 'clay and sand mortar', 'mud brick for the office', 'clay sealings'],
  lookFor: [
    { label: 'Steps', note: 'The pile was raised as a core with coats of masonry leaning against it, each lower than the last. Three steps are likely; the top of every one of the seven is lost.', at: [PX + 5.0, 4.3, PZ + 8.2] },
    { label: 'Rough blocks', note: 'Stone from the nearest hill, hardly squared, laid in clay. No fine white casing has been found.', at: [PX - 1.5, 2.2, PZ + 9.1] },
    { label: 'No door', note: 'All four sides are closed, and no burial chamber has been found inside or beneath. Petrie found a small grave under one corner, which probably has nothing to do with the pyramid.', at: [PX + 2.6, 1.2, PZ + 9.4] },
    { label: 'Square to the river', note: 'The sides are set by the course of the Nile and not by the stars, unlike the great pyramids of the north a generation later.', at: [PX - 9.0, 0.5, PZ + 9.2] },
  ],
  modelledOn:
    'The pyramid at Nubt (Ombos), near Naqada on this bend of the river, at its true size: 18.4 m a side and now about 4.5 m high. Petrie and Quibell dug there in 1895. The height when new, about 12 m, is estimated by comparison with the similar pyramid south of Edfu',
  revisions: [
    { year: -2300, note: 'By about 2300 BC the office beside the pyramid has gone. The similar pyramid at Edfu was given up within a couple of generations of being built.' },
    { year: 300, note: 'By now the top has fallen and the steps are blurred. Nobody recorded when; the date is only a marker for some three thousand years of wind and of people taking stone.' },
    { year: 1895, note: 'In 1895 Flinders Petrie and James Quibell, digging the cemeteries of Naqada, examined the pyramid and found no chamber. By now it is a stump about four and a half metres high. The cut shown in its face stands for the work of diggers, then and later.' },
  ],
  build(b) {
    const old = b.since(300), dug = b.since(1895), office = !b.since(-2300);
    const stone = P.cliffLimestone;
    const c = old ? mix(stone, P.desertGravel, 0.25) : stone;
    b.solid(() => pile(b, dug ? STUMP : old ? WORN : WHOLE, c, dug));
    b.collider(A * 2 - 0.4, A * 2 - 0.4, { at: [PX, 0, PZ] });

    // ---- courses of rough blocks standing out of the faces of the lower steps
    const faces = [{ k: 9.12, y0: 0.4, n: 16 }, { k: 6.55, y0: 4.6, n: 11 }, { k: 3.95, y0: 8.6, n: 6 }];
    const lean = 0.158;
    const blk: [number, number, number, number, number, number, number][] = [];
    if (!old) faces.forEach((f, fi) => {
      for (let s = 0; s < 4; s++) for (let i = 0; i < f.n; i++) {
        const h = 0.42 + 0.2 * hash(i, s + fi * 5), y = f.y0 + hash(i + 3, s + fi) * 2.7, w = 0.7 + hash(i, s + 11) * 0.9;
        const u = (((i + 0.5) / f.n) * 2 - 1) * (f.k - 1.1), out = f.k - lean * y0(y, f.y0) - 0.14;
        blk.push([u, y, out, w, h, s, 0]);
      }
    });
    b.solid(() => {
      if (!old) for (let s = 0; s < 4; s++) b.group({ at: [PX, 0, PZ], rotY: (s * Math.PI) / 2 }, () => {
        const l = blk.filter((k) => k[5] === s);
        const p: number[] = [];
        for (const [x, y, z, w, h] of l) {
          const q = (a: Vec3, d: Vec3, e: Vec3, g: Vec3) => p.push(...a, ...d, ...e, ...a, ...e, ...g);
          const Z = z + 0.17, B = z - 0.3, a = x - w / 2, e = x + w / 2;
          q([a, y, Z], [e, y, Z], [e, y + h, Z - 0.05], [a, y + h, Z - 0.05]);
          q([a, y + h, Z - 0.05], [e, y + h, Z - 0.05], [e, y + h, B], [a, y + h, B]);
          q([a, y, B], [a, y, Z], [a, y + h, Z - 0.05], [a, y + h, B]);
          q([e, y, Z], [e, y, B], [e, y + h, B], [e, y + h, Z - 0.05]);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.computeVertexNormals();
        b.add(g, tint(c, -0.045), { jitter: false });
      });
    });

    // ---- fallen stone and sand about the foot
    const n = dug ? 26 : old ? 20 : 7;
    for (let i = 0; i < n; i++) {
      const s = Math.floor(hash(i, 21) * 4), u = (hash(i, 22) * 2 - 1) * 8.6, o = 9.5 + hash(i, 23) * (s === 3 ? 0.1 : 2.2), r = 0.22 + hash(i, 24) * 0.34;
      const p = [[u, o], [o, u], [u, -o], [-o, u]][s];
      b.box(r * 2, r * 1.3, r * 1.6, tint(stone, (hash(i, 25) - 0.6) * 0.08), { at: [PX + p[0], 0, PZ + p[1]], rotY: hash(i, 26) * 3, jitter: false });
    }
    if (old) {
      // loose blocks lying on the treads, and sand blown against the foot
      for (let i = 0; i < 22; i++) {
        const s = Math.floor(hash(i, 31) * 4), low = i % 3 > 0, k = low ? 7.4 : dug ? 5.3 : 4.4, u = (hash(i, 32) * 2 - 1) * k * 0.85, r = 0.24 + hash(i, 34) * 0.3;
        const p = [[u, k], [k, u], [u, -k], [-k, u]][s], y = (dug ? (low ? 1.45 : 3.0) : low ? 3.3 : 6.75) - 0.1;
        if (dug && s === 0 && Math.abs(u) < 3.4) continue;
        b.box(r * 2, r * 1.4, r * 1.7, tint(stone, (hash(i, 35) - 0.7) * 0.08), { at: [PX + p[0], y, PZ + p[1]], rotY: hash(i, 36) * 3, jitter: false });
      }
      for (const [x, z, w, h, d] of [[-6, 9.2, 4.6, 1.3, 1.9], [9.2, 2, 1.8, 0.9, 5], [2.5, -9.2, 6, 1.7, 2.2], [-8.8, -3.5, 1.2, 1.4, 5]]) b.group({ at: [PX + x, 0, PZ + z], scale: [w, h * 0.6, d] }, () => b.lathe([[1, 0], [0.8, 0.42], [0.45, 0.8], [0, 1]], P.desertSand, { segs: 9, jitter: false }));
    }
    if (dug) {
      // the spoil heap in front of the cut
      b.lathe([[2.9, 0], [1.6, 0.7], [0.3, 1.15], [0, 1.2]], mix(P.desertGravel, stone, 0.3), { at: [PX + 3.6, 0, PZ + 14.2], segs: 9, jitter: false });
    }

    // ---- the office of the estate: a hall, a vaulted store with sealed jars, a yard
    if (!office) return;
    const mud = P.mudPlasterNile;
    yard(b, 6.9, 13.3, -11.5, 13, EARTH);
    mudBlock(b, 7.6, 13.4, -5.6, 1.2, 3.0, mud, { batter: 0.04 });
    panes(b, [{ x: 9.4, y: 0, z: 1.17, w: 1.0, h: 1.9, f: '+z' }, { x: 11.8, y: 2.0, z: 1.12, w: 0.5, h: 0.4, f: '+z' }], DARK, { out: 0.06 });
    b.brickVault(2.9, 5.6, 1.5, P.mudBrickEgypt, { at: [9.05, 0, -8.5], n: 1, walls: 1.2, rings: 4, front: 'wall', back: { kind: 'wall' }, jitter: false });
    b.brickVault(2.9, 5.6, 1.5, P.mudBrickEgypt, { at: [11.95, 0, -8.5], n: 1, walls: 1.2, rings: 4, front: 'wall', back: { kind: 'wall' }, jitter: false });
    b.collider(5.8, 5.6, { at: [10.5, 0, -8.5] });
    panes(b, [{ x: 13.4, y: 0, z: -8.5, w: 0.9, h: 1.15, f: '+x' }], P.cedarMast, { out: 0.05 });
    mudWall(b, 13.3, 1.2, 13.3, 12.6, 1.9, 0.5, mud);
    mudWall(b, 7.2, 12.6, 9.2, 12.6, 1.9, 0.5, mud);
    mudWall(b, 11, 12.6, 13.3, 12.6, 1.9, 0.5, mud);
    mudWall(b, 7.2, 7.4, 7.2, 12.6, 1.9, 0.5, mud);
    b.box(2.6, 0.45, 0.6, mud, { at: [11.9, 0, 1.6], jitter: false });
    jars(b, [[12.6, 0, 3.2], [12.6, 0, 4], [12.6, 0, 4.8], [11.8, 0, 3.6]]);
    donkey(b, [9.6, 0, 8.6], 2.4, { panniers: true });
  },
};

const y0 = (y: number, base: number) => (base < 1 ? y : y - base + 0.4);
