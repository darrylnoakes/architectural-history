import * as THREE from 'three';
import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, bx, solid } from './shared';

/** Thirty-five rows across the slope, each bent forward a little at its ends; the hill they are cut in. */
const ROWS = 35, D = 0.6, H = 0.3, ZF = 6, HW = 17, TOP = ROWS * H, ZB = ZF - ROWS * D;
const STAIRS = [-15.4, -5.2, 5.2, 15.4];
/** How far a row bends forward at x. */
const bend = (x: number) => 0.9 * (x / HW) ** 2;

export const rockTheatre: BuildingDef = {
  id: 'rock-theatre',
  name: 'Steps in the hillside',
  style: 'Early Classical',
  date: 'about 460 BC',
  summary:
    'Long rows of steps cut in the living rock, one behind another, facing a floor of trodden earth. The rows look straight. A careful survey finds that they bend very slightly. ' +
    'The round theatre that everyone knows had not yet become the rule. Whether people came here for plays, for music or to vote is not known: the citizens’ assembly is one suggestion, a smaller closed gathering another. ' +
    'There was no stage building of stone. The hut of poles and cloth is assumed. Nothing of the kind is known at Corinth.',
  materials: ['limestone bedrock', 'trodden earth', 'timber poles', 'woven cloth'],
  modelledOn:
    'The theatre with straight rows on the slope of the Larisa at Argos, of the fifth century BC, close to the later great theatre. René Ginouvès published it for the French School at Athens in 1972. It is thought to have held about 2,500 people. A Roman odeion was built over its lower part in the second century AD, so only the upper rows are original. We show thirty-five rows; the number, the stairs and all the measures are approximate.',
  influences: ['athens-fifth'],
  lookFor: [
    { label: 'Straight rows', note: 'Benches cut in the rock across the slope, not round a circle. Those at the ends of a row had to turn their heads to see.', at: [9, 4.4, -2.4] },
    { label: 'Stairs', note: 'Narrow flights cut in the same rock, two half steps to a row. Their number here is assumed.', at: [5.2, 6.6, -6.7] },
    { label: 'Trodden floor', note: 'The orchestra, literally the dancing place: beaten earth, with no edge of stone.', at: [-5, 0.3, 9.4] },
    { label: 'Hut', note: 'The Greek word is skene, a tent or hut, from which our word scene comes. Performers changed behind the cloth.', at: [0, 2.9, 14.6] },
  ],
  build(b) {
    const rock = mix(P.citadelStone, P.porosStone, 0.45), t: number[] = [], r: number[] = [];
    const N = 8, xs = Array.from({ length: N + 1 }, (_, i) => -HW + (2 * HW * i) / N);
    const quad = (o: number[], a: number[], c: number[], d: number[], e: number[]) => o.push(...a, ...c, ...d, ...a, ...d, ...e);
    for (let i = 0; i < ROWS; i++) {
      const y0 = i * H, y1 = y0 + H, z = ZF - i * D, back = z - D;
      for (let k = 0; k < N; k++) {
        const a = xs[k], c = xs[k + 1], u = bend(a), v = bend(c);
        quad(r, [a, y0, z + u], [c, y0, z + v], [c, y1, z + v], [a, y1, z + u]);
        quad(t, [a, y1, z + u], [c, y1, z + v], [c, y1, back + v], [a, y1, back + u]);
      }
    }
    const put = (o: number[], color: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(o), 3));
      g.computeVertexNormals();
      b.solid(() => b.add(g, color, Q));
    };
    put(r, tint(rock, -0.07));
    put(t, tint(rock, 0.03));
    // half steps for the stairs
    const s: number[] = [], sr: number[] = [];
    for (const x of STAIRS) for (let i = 0; i < ROWS; i++) {
      const z = ZF - i * D + bend(x), y = i * H + H / 2, a = x - 0.4, c = x + 0.4;
      quad(sr, [a, i * H, z + 0.28], [c, i * H, z + 0.28], [c, y, z + 0.28], [a, y, z + 0.28]);
      quad(s, [a, y, z + 0.28], [c, y, z + 0.28], [c, y, z - 0.01], [a, y, z - 0.01]);
    }
    put(s, tint(rock, 0.08));
    put(sr, tint(rock, -0.02));

    // ---- the hill: rough rock falling away at both sides and behind
    const hill: number[] = [], scrub: number[] = [], jag = (i: number, j: number) => { const v = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return v - Math.floor(v); };
    for (const k of [1, -1]) {
      const m = 10, at = (j: number, w: number): number[] => {
        const f = j / m, z = ZF + 1 - f * (ZF + 1 - ZB), y = Math.max(0, TOP * f);
        if (w === 0) return [k * HW, y + (j ? 0.34 : 0), z + 0.5];
        if (w === 1) return [k * (HW + 1.4 + jag(j, k)), y * 0.86 + jag(j, 3) * 0.5 * f, z];
        return [k * (HW + 2.2 + 2.6 * f), 0, z + (j ? 0 : 0.8)];
      };
      for (let j = 0; j < m; j++) { quad(hill, at(j, 0), at(j + 1, 0), at(j + 1, 1), at(j, 1)); quad(scrub, at(j, 1), at(j + 1, 1), at(j + 1, 2), at(j, 2)); }
      // the back corner
      const p = at(m, 0), q = at(m, 1), g = at(m, 2);
      quad(hill, p, q, [k * 16, TOP * 0.55, ZB - 2.6], [k * HW, TOP, ZB - 0.8]);
      quad(hill, at(m, 0), at(m, 1), [k * HW, TOP, ZB - 0.8], [k * HW, TOP, ZB + 0.9]);
      quad(scrub, q, g, [k * 17.5, 0, ZB - 4.8], [k * 16, TOP * 0.55, ZB - 2.6]);
    }
    const back = (i: number, w: number): number[] => {
      const x = -16 + (32 * i) / 8, end = i === 0 || i === 8;
      if (w === 0) return [end ? Math.sign(x) * HW : x, TOP, ZB + bend(end ? HW : x)];
      if (w === 1) return [end ? Math.sign(x) * HW : x, TOP + (end ? 0 : 0.2 + jag(i, 9) * 0.5), ZB - 0.8];
      if (w === 2) return [x, TOP * (end ? 0.55 : 0.5 + jag(i, 5) * 0.12), ZB - 2.6];
      return [x * (end ? 1.094 : 1), 0, ZB - 4.8];
    };
    for (let i = 0; i < 8; i++) for (let w = 0; w < 3; w++) quad(w ? scrub : hill, back(i, w), back(i + 1, w), back(i + 1, w + 1), back(i, w + 1));
    put(hill, tint(P.citadelStone, -0.03));
    put(scrub, P.bathaScrub);
    b.lasting(() => { for (const [x, y, z, q] of [[-18.6, 5.2, -7, 0.9], [18.8, 3.4, -3, 0.8], [18.6, 8, -12, 1], [-18.4, 2.2, 0.5, 0.7]]) b.blob(q, tint(P.oliveLeaf, -0.04), { at: [x, y, z], stretch: [1, 0.7, 1], ...Q }); });

    // ---- the floor and the hut
    b.box(30, 0.06, 8, tint(P.rendzinaSoil, 0.04), { at: [0, 0, 9.6], ...Q });
    b.box(1.1, 0.7, 1.1, rock, { at: [0, 0.06, 9.4], ...Q });
    const Z0 = 14.6, Z1 = 18, W = 4.2, wood = P.oakSilver, cloth = P.linenSail;
    for (const x of [-W, -W / 3, W / 3, W]) { b.beam([x, 0, Z0], [x, 2.7, Z0], 0.14, 0.14, wood, Q); b.beam([x, 0, Z1], [x, 2.2, Z1], 0.14, 0.14, wood, Q); b.beam([x, 2.72, Z0 - 0.3], [x, 2.2, Z1 + 0.3], 0.1, 0.1, wood, Q); }
    for (const [y, z] of [[2.62, Z0], [2.12, Z1]]) b.beam([-W - 0.4, y, z], [W + 0.4, y, z], 0.12, 0.12, wood, Q);
    const cut = b.cutaway;
    // cloth sides, a red one towards the seats, and the roof (off on one side when opened)
    b.loose(() => {
      for (const [x0, x1, c] of [[-W, -W / 3 - 0.1, P.frescoRed], [W / 3 + 0.1, W, P.frescoRed]] as const) bx(b, x0, x1, 0.15, 2.6, Z0 - 0.03, Z0 + 0.03, c);
      bx(b, -W / 3, 0.2, 0.15, 2.6, Z0 + 0.1, Z0 + 0.15, tint(cloth, -0.06));
      for (const x of [-W, W]) if (!(cut && x > 0)) b.extrude([[Z0, 0.15], [Z1, 0.15], [Z1, 2.15], [Z0, 2.65]], 0.06, tint(cloth, -0.04), { at: [x, 0, 0], rotY: -Math.PI / 2, ...Q });
      if (!cut) bx(b, -W, W, 0.15, 2.1, Z1 - 0.03, Z1 + 0.03, cloth);
      b.beam([cut ? -W / 2 : 0, 2.8, Z0 - 0.35], [cut ? -W / 2 : 0, 2.27, Z1 + 0.35], cut ? W + 0.3 : W * 2 + 0.6, 0.06, tint(cloth, 0.03), Q);
    });
    // inside: a bench, a chest and two baskets of costumes
    b.loose(() => {
      bx(b, -3.4, 0.4, 0.42, 0.5, Z1 - 0.9, Z1 - 0.5, P.oak);
      for (const x of [-3.2, 0.2]) bx(b, x - 0.05, x + 0.05, 0, 0.42, Z1 - 0.9, Z1 - 0.5, P.oak);
      bx(b, 1.7, 2.9, 0, 0.6, Z1 - 1.1, Z1 - 0.5, P.oak);
      for (const [x, c] of [[3.4, P.frescoOchre], [1.2, P.egyptianBlue]]) { b.cyl(0.32, 0.5, P.wattle, { at: [x, 0, Z0 + 1.4], segs: 7, ...Q }); b.cyl(0.27, 0.12, c, { at: [x, 0.5, Z0 + 1.4], segs: 7, ...Q }); }
    });

    solid(b, -HW - 4, HW + 4, ZB - 4, ZF);
    solid(b, -W, W, Z0, Z1);
  },
};
