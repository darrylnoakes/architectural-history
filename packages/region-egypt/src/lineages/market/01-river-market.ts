import { P, cow, datePalm, donkey, mix, sycamoreFig, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, amphora, basket, battered, boxes, bx, flame, floors, hangings, heap, jarRow, matRoof, mesh, person, plate, poles, potStack, sack, type Pt } from './shared';

/*
 * The market on the bank. The water is at the back (-Z): skiffs are drawn up on wet silt there. The
 * path from the town comes in at the front (+Z), and the sellers sit in two loose rows either side
 * of the way between. The three brick booths of -1250 stand in a line on the right.
 */

/** A skiff of papyrus bundles lying on the ground, bow to local +Z: a shallow crescent with bound ends. */
function skiff(b: Builder, at: Vec3, rotY: number, L: number): void {
  return b.loose(() => {
    const n = 9, col = mix(P.papyrusGreen, P.reedMat, 0.62);
    const body: number[] = [], inside: number[] = [];
    const row = (i: number): Vec3[] => {
      const t = (i / n) * 2 - 1, a = Math.abs(t);
      const w = 0.62 * (1 - 0.86 * a ** 2.6), up = 0.82 * a ** 3, z = (t * L) / 2;
      return [[-w, up + 0.5, z], [-w * 0.8, up + 0.06, z], [w * 0.8, up + 0.06, z], [w, up + 0.5, z], [w * 0.55, up + 0.34, z], [-w * 0.55, up + 0.34, z]];
    };
    const quad = (o: number[], p: Vec3, q: Vec3, r: Vec3, s: Vec3) => o.push(...p, ...q, ...r, ...p, ...r, ...s);
    for (let i = 0; i < n; i++) {
      const [c, d] = [row(i), row(i + 1)];
      for (let j = 0; j < 6; j++) quad(j < 3 ? body : inside, c[j], d[j], d[(j + 1) % 6], c[(j + 1) % 6]);
    }
    b.group({ at, rotY }, () => {
      mesh(b, body, col);
      mesh(b, inside, tint(col, 0.05));
      for (const i of [2, 4, 5, 7]) {
        const r = row(i);
        b.box(r[3][0] * 2 + 0.06, 0.5, 0.07, tint(col, -0.16), { at: [0, r[1][1], r[0][2]], ...Q });
      }
    });
  });
}

export const riverMarket: BuildingDef = {
  id: 'river-market',
  name: 'Market on the river bank',
  style: 'Old to New Kingdom, and long after',
  date: 'about 2400 BC',
  summary:
    'A market without a building. Boats are pushed on to the silt, mats are spread, and a few awnings of reed go up on poles for the day. ' +
    'There are no coins. A buyer brings something the seller wants, and both reckon its worth against a measure of grain or, later, a weight of copper. ' +
    'None of this leaves a trace in the ground. What is known comes from painted reliefs in tombs: at Saqqara, in that of Niankhkhnum and Khnumhotep (about 2400 BC), people trade fish, vegetables, cups and lengths of cloth; at Thebes, in that of the sculptor Ipuy (about 1250 BC), women keep stalls where boats unload. ' +
    'Those tombs are far downstream and a little way upstream; a market at this town is assumed, and laid out here by guess.',
  materials: ['trodden silt', 'reed mats', 'acacia and palm poles', 'baskets of palm leaf', 'river-clay jars'],
  lookFor: [
    { label: 'Reed awning', note: 'A mat laid over four poles. It gives shade for a morning and goes home on a donkey.', at: [5.2, 2.75, 5.4] },
    { label: 'Drawn-up skiffs', note: 'Light boats of bundled papyrus, pulled on to the silt. The river is the market’s only road for heavy things.', at: [-6.4, 1.5, -15.4] },
    { label: 'Fish seller', note: 'Nile perch and catfish, whole from the basket or split and dried on a line. Fish is sold in several of the tomb scenes.', at: [-5.6, 1.7, -7.6] },
    { label: 'Barber', note: 'He works in the open, his customer on a stool. In some tombs barbers are carved close to the market scenes.', at: [2.7, 1.7, -7.4] },
    { label: 'Balance', note: 'A beam hung from a post, with two pans. Metal was weighed, grain was measured by the basketful. It is drawn large here.', at: [-8.5, 2.1, 2.1] },
    { label: 'Donkeys with panniers', note: 'The pack animal of Egypt in every century. The camel does not carry goods here for another two thousand years.', at: [-11.2, 1.5, 10.6] },
  ],
  modelledOn: 'Generic, after market scenes in tombs at Saqqara and Thebes',
  revisions: [
    { year: -1250, note: 'By about 1250 BC three booths of mud brick stand beside the awnings, with shelves inside and a mat over the front, for sellers who come every day. The tomb painting of Ipuy shows light stalls by the water; the brick is a guess. Values are now often written down in weights of copper.' },
  ],
  build(b) {
    b.noCollide();
    const earth = mix(P.desertSand, P.nileMud, 0.3);
    const wet = mix(P.nileMud, P.desertSand, 0.16);
    const patch = (pts: Pt[], c: number, h: number) => plate(b, pts, 0, h, c);
    patch([[-3, 20], [-4.2, 16], [-13, 14.4], [-16, 9], [-15.6, 1], [-16.2, -8], [-14, -12], [14, -12], [16, -6], [15.4, 3], [16.2, 10], [12, 14.6], [3.8, 16], [2.6, 20]], earth, 0.03);
    patch([[-1.8, 19.6], [-2.2, 8], [-1.4, -4], [-3.8, -12], [4.4, -12], [1.6, -4], [2.4, 8], [1.6, 19.6]], tint(earth, 0.045), 0.045);
    // the edge of the water: silt that dries in tongues
    patch([[-17, -20], [-17, -11.4], [-12, -10.6], [-8, -12], [-3, -10.8], [2, -11.6], [7, -10.4], [12, -11.8], [17, -10.8], [17, -20]], wet, 0.05);
    patch([[-17, -20], [-17, -16.6], [-10, -17.4], [-4, -16.2], [3, -17.3], [9, -16.3], [17, -17.2], [17, -20]], mix(P.floodSilt, P.nileMud, 0.5), 0.065);

    skiff(b, [-6.4, 0.06, -15.4], 0.25, 5.6);
    skiff(b, [-10.2, 0.06, -14.4], -0.2, 4.8);
    skiff(b, [6.6, 0.06, -15.2], 0.05, 5.8);
    for (const [x, z] of [[-8.0, -11.7], [-4.6, -12.0], [6.9, -11.4], [2.4, -12.6]]) b.cyl(0.09, 0.9, P.palmLog, { at: [x, 0, z], segs: 5, rot: [0.12, 0, 0.08], ...Q });
    b.loose(() => {
      for (const [p, q] of [[[-4.6, 0.7, -12.0], [-5.8, 1.5, -13.0]], [[6.9, 0.6, -11.4], [6.75, 1.5, -12.6]]] as [Vec3, Vec3][]) b.beam(p, q, 0.04, 0.04, P.reedMat, Q);
    });

    const linen: number = P.linenSail, mat: number = P.reedMat;
    const spread = (x: number, z: number, w: number, d: number, c = mat) => { b.loose(() => floors(b, [[x - w / 2, x + w / 2, z - d / 2, z + d / 2]], 0.075, c)); };
    const man = (x: number, z: number, o: { sit?: boolean } = {}) => person(b, [x, 0.06, z], linen, { bare: true, ...o });
    const woman = (x: number, z: number, o: { sit?: boolean } = {}) => person(b, [x, 0.06, z], tint(linen, 0.02), o);

    // fish: a mat, baskets, and a drying line
    spread(-5.6, -8.4, 3.6, 2.2);
    const fish = (x: number, z: number, c: number) => mesh(b, [x - 0.35, 0.12, z, x, 0.16, z + 0.12, x + 0.25, 0.12, z, x - 0.35, 0.12, z, x + 0.25, 0.12, z, x, 0.16, z - 0.12, x + 0.2, 0.12, z, x + 0.42, 0.12, z + 0.12, x + 0.42, 0.12, z - 0.12], c);
    b.loose(() => {
      for (let i = 0; i < 7; i++) fish(-6.7 + (i % 4) * 0.72, -8.0 - Math.floor(i / 4) * 0.55, i % 2 ? 0x9fa6a4 : 0xb3a893);
    });
    basket(b, [-4.3, 0.06, -8.9], 0.36, 0x9fa6a4);
    b.loose(() => poles(b, [[-7.4, 0, -9.7, 1.75], [-3.9, 0, -9.7, 1.75]]));
    b.loose(() => b.beam([-7.6, 1.65, -9.7], [-3.7, 1.65, -9.7], 0.05, 0.05, P.palmLog, Q));
    b.loose(() => boxes(b, Array.from({ length: 9 }, (_, i): [number, number, number, number, number, number] => [-7.1 + i * 0.37, -6.95 + i * 0.37, 1.05, 1.62, -9.72, -9.68]), 0xb39f86));
    man(-5.4, -9.1, { sit: true });
    woman(-6.6, -6.6);

    // the barber, his customer on a stool, and the cobbler with sandals
    b.loose(() => bx(b, 2.5, 2.9, 0.05, 0.42, -7.6, -7.2, P.palmLog));
    person(b, [2.7, 0.42, -7.4], linen, { bare: true, sit: true });
    man(2.7, -8.0);
    spread(6.4, -7.6, 3.2, 2.0, tint(mat, -0.04));
    b.loose(() => {
      boxes(b, Array.from({ length: 10 }, (_, i): [number, number, number, number, number, number] => {
        const x = 5.3 + (i % 5) * 0.48, z = -7.1 - Math.floor(i / 5) * 0.5;
        return [x, x + 0.13, 0.08, 0.13, z, z + 0.34];
      }), 0x9b6b40);
    });
    man(6.4, -8.2, { sit: true });
    man(8.4, -6.8);

    // the awnings: vegetables, bread and beer, cloth, pots, sandals and rope
    matRoof(b, -8.8, -5.2, -3.6, 2.5, -0.6, 2.1, mat, 0);
    spread(-7.0, -1.9, 3.4, 2.6, tint(mat, 0.05));
    [P.leaf, P.papyrusGreen, 0xe6ddc0, P.leafDark].forEach((c, i) => basket(b, [-8.1 + i * 0.75, 0.06, -1.2 + (i % 2) * 0.2], 0.33, c));
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.log(0.09, 0.7, i % 2 ? P.leaf : 0xd9d6b8, { at: [-8.1 + i * 0.5, 0.08, -2.2], segs: 5, axis: 'z', ...Q });
    });
    woman(-6.3, -2.7, { sit: true });
    man(-4.7, 0.4);

    matRoof(b, 3.4, 7.0, 7.1, 2.55, 4.1, 2.15, tint(mat, 0.04), 0);
    spread(5.2, 5.5, 3.4, 2.6);
    b.loose(() => {
      for (let i = 0; i < 9; i++) b.cone(0.2, 0.2 + (i % 3) * 0.05, i % 2 ? 0xc39a5c : 0xb0854b, { at: [3.95 + (i % 3) * 0.45, 0.08, 4.7 + Math.floor(i / 3) * 0.42], segs: 6, ...Q });
    });
    jarRow(b, 5.5, 6.7, 3, 0.06, 4.9, 0.85, 0xa9714c);
    jarRow(b, 5.7, 6.5, 2, 0.06, 5.4, 0.85, 0xa9714c);
    woman(5.4, 6.4, { sit: true });
    man(2.4, 4.9);

    if (!b.since(-1250)) {
      matRoof(b, 8.8, 12.4, 1.6, 2.4, -1.4, 2.05, tint(mat, -0.03), 0);
      spread(10.6, 0, 3.4, 2.6);
      hangings(b, 9.2, 12.0, 1.8, -0.9, [P.linenSail, tint(P.linenSail, 0.04), tint(P.linenSail, -0.05), P.linenSail], 1.3);
      b.loose(() => bx(b, 9.5, 10.6, 0.08, 0.32, 0.1, 0.7, P.linenSail));
      b.loose(() => bx(b, 9.6, 10.5, 0.32, 0.5, 0.15, 0.65, tint(P.linenSail, -0.05)));
      man(11.4, 0.6, { sit: true });
      potStack(b, [11.0, 0.05, 6.6], 3, 0.26, 0xa86f4b);
      potStack(b, [13.0, 0.05, 6.2], 2, 0.3, 0x9a6246);
      man(11.9, 5.3, { sit: true });
      spread(12, 6.4, 4.4, 2.8, tint(mat, -0.02));
    } else {
      // three booths of mud brick in a line, open to the way, a mat over each front
      const br = P.mudBrickEgypt, x0 = 9.4, x1 = 13.8;
      const zs = [-5.6, -1.4, 2.8, 7.0];
      zs.forEach((z, i) => battered(b, x1 - x0, 2.5, 0.55, 0.05, tint(br, (i % 2) * 0.02), [(x0 + x1) / 2, 0, z]));
      battered(b, 0.55, 2.7, 13.1, 0.05, br, [x1, 0, 0.7]);
      for (let i = 0; i < 3; i++) {
        const z = (zs[i] + zs[i + 1]) / 2;
        boxes(b, [[x0 - 0.1, x1 + 0.1, 2.5, 2.68, z - 2.05, z + 2.05]], tint(P.mudPlasterNile, -0.02 * i));
        boxes(b, [-1.4, 0, 1.4].map((d): [number, number, number, number, number, number] => [x0 - 0.35, x0, 2.36, 2.5, z + d - 0.07, z + d + 0.07]), P.palmLog);
        b.loose(() => mesh(b, [x0 - 0.05, 2.5, z - 1.8, x0 - 1.7, 2.1, z - 1.8, x0 - 1.7, 2.1, z + 1.8, x0 - 0.05, 2.5, z - 1.8, x0 - 1.7, 2.1, z + 1.8, x0 - 0.05, 2.5, z + 1.8], tint(mat, 0.03 * i)));
        b.loose(() => poles(b, [[x0 - 1.62, 0, z - 1.7, 2.1], [x0 - 1.62, 0, z + 1.7, 2.1]], P.palmLog, 0.05));
        boxes(b, [[x1 - 0.7, x1 - 0.2, 0.75, 0.85, z - 1.8, z + 1.8], [x1 - 0.7, x1 - 0.2, 1.5, 1.6, z - 1.8, z + 1.8], [x0 + 0.1, x0 + 0.7, 0, 0.55, z - 1.8, z + 0.6]], br);
        const stock = [0xa86f4b, P.linenSail, P.faienceBlue][i];
        boxes(b, Array.from({ length: 10 }, (_, k): [number, number, number, number, number, number] => [x1 - 0.62, x1 - 0.28, k < 5 ? 0.85 : 1.6, (k < 5 ? 0.85 : 1.6) + 0.26 + (k % 3) * 0.08, z - 1.6 + (k % 5) * 0.68, z - 1.2 + (k % 5) * 0.68]), stock);
        person(b, [x0 + 1.5, 0.05, z + 0.4], linen, { sit: true, bare: i !== 1 });
      }
      jarRow(b, x0 - 0.4, x0 - 0.4, 1, 0.06, 7.6, 0.8, 0xa9714c);
      hangings(b, 9.6, 11.6, 1.9, -6.3, [P.linenSail, tint(P.linenSail, 0.04), P.linenSail], 1.2);
      poles(b, [[9.5, 0, -6.3, 2], [11.7, 0, -6.3, 2]]);
    }

    // grain in heaps with the measure, and the balance
    spread(-8.6, 3.6, 4.2, 3.2, tint(mat, -0.03));
    heap(b, [-9.6, 0.07, 4.2], 0.85, P.wheatRipe, 0.62);
    heap(b, [-7.7, 0.07, 4.5], 0.62, 0xc7ac74, 0.62);
    basket(b, [-8.5, 0.07, 3.2], 0.32, P.wheatRipe);
    sack(b, [-10.4, 0.05, 2.9], P.linenSail, 0.5);
    b.loose(() => poles(b, [[-8.5, 0, 2.1, 2.0]], P.palmLog, 0.07));
    b.loose(() => b.beam([-9.3, 1.88, 2.1], [-7.7, 1.96, 2.1], 0.06, 0.07, P.cedarMast, Q));
    b.loose(() => {
      for (const [x, y] of [[-9.25, 0.95], [-7.75, 1.05]]) {
        for (const d of [-0.2, 0.2]) b.beam([x + d, y, 2.1], [x, 1.9, 2.1], 0.025, 0.025, SHADE, Q);
        b.cyl(0.26, 0.07, 0xb06a3c, { at: [x, y - 0.03, 2.1], rTop: 0.32, segs: 7, ...Q });
      }
    });
    man(-7.2, 2.4);
    man(-9.8, 1.7);

    // cloth held out between two people, as it is measured in the reliefs
    b.loose(() => b.box(1.9, 0.5, 0.05, P.gypsumWhite, { at: [0, 0.75, 9.4], ...Q }));
    man(-1.1, 9.4); woman(1.1, 9.4);
    b.loose(() => {
      woman(0.9, -3.2); b.cyl(0.2, 0.24, P.reedMat, { at: [0.9, 1.72, -3.2], rTop: 0.28, segs: 7, ...Q });
    });
    man(-1.0, 13.8); woman(-0.6, 4.6);

    // two more pitches by the path, one under a high shade of reeds, one with nothing over it
    matRoof(b, -7.4, -3.4, 7.4, 2.7, 10.8, 2.3, tint(mat, -0.05), 0);
    spread(-5.4, 9.2, 3.8, 2.8, tint(mat, 0.03));
    [P.reliefYellow, 0x6d3f4a, P.wheatStubble].forEach((c, i) => heap(b, [-6.5 + i * 1.1, 0.07, 9.9], 0.42, c, 0.7));
    basket(b, [-4.0, 0.07, 8.7], 0.34, 0x6d3f4a);
    woman(-5.6, 8.5, { sit: true });
    man(-3.2, 11.6);
    spread(5.4, 11.2, 3.0, 2.0, tint(mat, 0.02));
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.log(0.13, 1.3, i % 2 ? mat : P.papyrusGreen, { at: [5.0, 0.08 + (i === 3 ? 0.22 : 0), 10.7 + (i % 3) * 0.28], segs: 6, ...Q });
    });
    man(6.6, 10.9, { sit: true });

    // jars coming up from the boats, a man with a load
    for (const [x, z] of [[2.6, -10.6], [3.0, -10.3], [3.4, -10.7], [3.1, -11.1]]) amphora(b, [x, 0.05, z], 0.8, 0xa9714c);
    man(4.4, -11.4); sack(b, [4.4, 1.25, -11.65], P.reedMat, 0.3, true);
    heap(b, [-0.6, 0.05, -11.2], 0.7, P.papyrusGreen, 0.8);

    // beasts, and the tree the market sits by
    donkey(b, [-11.2, 0, 10.6], 0.7, { panniers: true });
    donkey(b, [-13.2, 0, 8.6], 1.5, { panniers: P.wheatRipe });
    donkey(b, [11.6, 0, 11.4], -2.2, { panniers: true });
    cow(b, [-13.0, 0, -5.4], 1.9);
    b.loose(() => b.cyl(0.07, 0.6, P.palmLog, { at: [-11.6, 0, -6.1], segs: 5, ...Q }));
    b.loose(() => b.beam([-11.6, 0.4, -6.1], [-12.0, 1.1, -5.7], 0.03, 0.03, P.reedMat, Q));
    sycamoreFig(b, 6.6, [-12.0, 0, 14.2], { seed: 2 });
    datePalm(b, 8.6, [14.4, 0, 13.6], { seed: 4, fronds: 11 });
    datePalm(b, 6.8, [15.2, 0, 11.4], { seed: 6, fronds: 10 });

    // a cooking fire by the boats and one lamp left burning
    b.loose(() => {
      for (const a of [0, 1.05, 2.1]) b.log(0.06, 0.8, P.bark, { at: [-2.4, 0.05, -9.2], rotY: a, segs: 4, ...Q });
    });
    b.loose(() => b.cone(0.16, 0.36, P.windowLit, { at: [-2.4, 0.15, -9.2], segs: 5, ...Q }));
    b.light([-2.4, 0, -9.2], 4, 0xff8a3a);
    flame(b, [6.8, 0.08, 5.9], 2.2, 0.05);
  },
};
