import { P, datePalm, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import * as THREE from 'three';
import { DARK, EARTH, boxes, hash, jars, mudBlock, mudWall, oven, panes, posts, torch, yard, type Bx } from './shared';

/* The hall stands across the back of the compound; its posts keep their places when it is rebuilt in brick. */
const X0 = -13.5, X1 = 6.5; // the hall, 20 m
const Z0 = -14.5, Z1 = -6.5; // by 8 m
const H = 4.6;
const XC = (X0 + X1) / 2;
const ZC = (Z0 + Z1) / 2;

/** Posts of the hall: `posts` without the caps, which the beams cover. 2 triangles a facet. */
function trunks(b: Builder, xs: number[], zs: number[], r: number, segs: number, color: number) {
  const p: number[] = [];
  for (const x of xs) for (const z of zs) for (let i = 0; i < segs; i++) {
    const c = (k: number, rr: number, y: number): Vec3 => [x + Math.sin((k / segs) * 2 * Math.PI) * rr, y, z + Math.cos((k / segs) * 2 * Math.PI) * rr];
    const A = c(i, r, 0), B = c(i + 1, r, 0), C = c(i + 1, r * 0.86, H + 0.02), D = c(i, r * 0.86, H + 0.02);
    p.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}

/** The line of the fence: a rectangle with round corners, open at the gate in the front. */
function fenceLine(): [number, number][] {
  const w = 18.6, d = 20.6, r = 6, pts: [number, number][] = [];
  const arc = (cx: number, cz: number, a0: number) => {
    for (let i = 0; i <= 5; i++) { const a = a0 + (i / 5) * (Math.PI / 2); pts.push([cx + Math.sin(a) * r, cz + Math.cos(a) * r]); }
  };
  // from the right of the gate, round by the right side, the back and the left side
  const line = (x0: number, z0: number, x1: number, z1: number) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.6); for (let i = 1; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n]); };
  pts.push([2.6, d]); line(2.6, d, w - r, d);
  arc(w - r, d - r, 0); line(w, d - r, w, -d + r);
  arc(w - r, -d + r, Math.PI / 2); line(w - r, -d, -w + r, -d);
  arc(-w + r, -d + r, Math.PI); line(-w, -d + r, -w, d - r);
  arc(-w + r, d - r, Math.PI * 1.5); line(-w + r, d, -2.6, d);
  pts.push([-2.6, d]);
  return pts;
}

/** Mats tied between posts, or a low rounded wall of mud, along the line. */
function fence(b: Builder, h: number, color: number, thick: number) {
  const pts = fenceLine(), p: number[] = [];
  const n = pts.length;
  const nrm = (i: number): [number, number] => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; };
  const at = (i: number, s: number, y: number): Vec3 => { const m = nrm(i), k = (s * thick * (y > 0 ? 0.75 : 1)) / 2; return [pts[i][0] + m[0] * k, y, pts[i][1] + m[1] * k]; };
  const top = (i: number) => h + (hash(i, 7) - 0.5) * 0.36;
  const q = (a: Vec3, c: Vec3, e: Vec3, g: Vec3) => p.push(...a, ...c, ...e, ...a, ...e, ...g);
  for (let i = 0; i + 1 < n; i++) {
    const a = top(i), c = top(i + 1);
    for (const s of [1, -1]) q(at(i, s, 0), at(i + 1, s, 0), at(i + 1, s, c), at(i, s, a));
    q(at(i, 1, a), at(i + 1, 1, c), at(i + 1, -1, c), at(i, -1, a));
  }
  for (const i of [0, n - 1]) q(at(i, 1, 0), at(i, -1, 0), at(i, -1, top(i)), at(i, 1, top(i)));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}

export const postHall: BuildingDef = {
  id: 'post-hall',
  name: 'Hall of posts',
  style: 'Predynastic (Naqada II)',
  date: 'c. 3400 BC',
  summary:
    'Before there were kings of all Egypt, a town had a chief, and this is where he, or the town’s god, received people: a long hall of round timber posts under a flat roof of reeds, in a fenced yard with stores and a pen of animals. ' +
    'Nobody can say whether to call it a palace or a temple, and at this date hall, shrine and treasury were probably one thing. ' +
    'Only post holes, trenches and a few stumps survive of such places. They show how large they were: far larger than any house, and built of tree trunks in a country with few tall trees.',
  materials: ['acacia and other timber posts', 'reed mats', 'reeds and mud on the roof', 'red ochre'],
  lookFor: [
    { label: 'Rows of posts', note: 'Five rows of trunks, each about 40 cm thick and less than two metres from the next. They leave little open floor: the hall is a forest of posts, meant to impress. Halls full of columns stayed the mark of Egyptian power for three thousand years.', at: [-6.0, 3.0, -8.75] },
    { label: 'Hanging mats', note: 'The front is closed with patterned reed mats. Later builders copied their look in brick, paint and stone.', at: [3.2, 2.6, -5.9] },
    { label: 'Reddened posts', note: 'The posts are shown rubbed with red ochre, a colour used on pots, walls and the dead in this period. On a hall like this it is an assumption.', at: [XC - 0.85, 4.0, -6.75] },
    { label: 'Pen', note: 'At the ceremonial precinct of Hierakonpolis the bones included wild animals such as gazelle, crocodile and hippopotamus among the cattle and goats. Keeping them alive is one way to explain it.', at: [12.8, 1.4, 5.0] },
    { label: 'Shrine of bent poles', note: 'A light frame hooped over with matting. The later sign for a southern shrine has much this outline.', at: [-12.2, 3.3, 7.6] },
    { label: 'Standard', note: 'Poles with emblems stand on the boats and shrines painted on pots of these centuries. What each one stood for is uncertain.', at: [3.4, 7.2, 13.0] },
  ],
  modelledOn:
    'The columned hall at locality HK25 at Hierakonpolis, about 150 km up the river, excavated by Thomas Hikade: five rows of at least ten posts each, set 1.5 to 1.8 m apart in a thick mud floor over clean sand, over at least 20 by 8 m, and dated by its pottery mostly to about 3400 to 3300 BC. Stumps of the posts stood up to 40 cm high, and traces of reed hint at the roof. The size and the five rows are taken from it; twelve posts to a row fill the length. The height, the mats and the layout of the yard are guesses, with help from the precinct HK29A near by.',
  influences: ['niched-brick'],
  revisions: [
    { year: -2900, note: 'About 2900 BC, under the first kings, the hall is rebuilt on the same lines in mud brick, its doorway set between tall niches in the new royal manner. The posts now stand inside, stores with sealed doors are added at the end, and a brick wall replaces the fence.' },
  ],
  build(b) {
    const brick = b.since(-2900);
    const red = mix(P.reliefRed, P.palmLog, 0.35);
    const wood = P.palmLog;
    const reed = b.pick([P.reedMat, tint(P.reedMat, 0.02), tint(P.reedMat, -0.03)]);
    const mud = P.mudPlasterNile;

    yard(b, -17, 17, -19.4, 19.4, EARTH);
    // clean sand under the hall, as was found at Hierakonpolis
    b.box(21, 0.08, 9, P.desertSand, { at: [XC, 0, ZC], jitter: false });

    // ---- the posts: five rows of twelve, 1.7 m apart; those in front red
    const px0 = X0 + 0.7, pitch = (X1 - X0 - 1.4) / 11;
    const xs = Array.from({ length: 12 }, (_, i) => px0 + i * pitch);
    const zs = [0.5, 2.25, 4, 5.75].map((z) => Z0 + z);
    trunks(b, xs, zs, 0.21, 5, wood);
    trunks(b, xs, [Z1 - 0.5], 0.24, 7, red);
    boxes(b, [...zs, Z1 - 0.5].map((z): Bx => [XC, H, z, X1 - X0 + 0.6, 0.26, 0.38]), tint(wood, -0.04));

    // ---- the inside: a raised seat under a canopy at the end, mats, jars
    b.box(2.6, 0.45, 3.0, mud, { at: [X0 + 2.6, 0.08, ZC], jitter: false });
    b.loose(() => b.box(0.9, 0.5, 0.8, red, { at: [xs[0] + pitch * 1.5, 0.53, ZC + 0.875], jitter: false }));
    b.loose(() => boxes(b, [[-5, 0.08, ZC + 0.875, 5, 0.04, 1.15], [2.4, 0.08, ZC + 0.875, 5, 0.04, 1.15]], tint(reed, 0.06)));
    jars(b, [[5.3, 0.08, -13.3], [4.95, 0.08, -12.75], [4.6, 0.08, -13.4]]);

    // ---- roof: poles, reeds and mud. Cut open at the left end when the building is studied
    const cut = b.cutaway ? XC : X0 - 0.7;
    const rx0 = cut, rx1 = X1 + 0.7;
    b.box(rx1 - rx0, 0.3, Z1 - Z0 + 1.5, brick ? mud : tint(reed, -0.05), { at: [(rx0 + rx1) / 2, H + 0.36, ZC], jitter: false });
    const poles: Bx[] = [];
    for (let x = X0 + 0.4; x < X1 + 0.4; x += 1.45) poles.push([x, H + 0.24, ZC, 0.14, 0.14, Z1 - Z0 + (brick ? 0.7 : 1.9)]);
    boxes(b, poles, wood);
    if (!brick) {
      // rolls of reed bound along the eaves
      for (const z of [Z0 - 0.75, Z1 + 0.75]) b.log(0.17, rx1 - rx0, reed, { at: [(rx0 + rx1) / 2, H + 0.5, z], segs: 6, jitter: false });
      // walls of mat: closed at the back and the ends, hung in patterned lengths across the front
      boxes(b, [[XC, 0.08, Z0 + 0.24, X1 - X0 - 0.8, H - 0.2, 0.08], [X0 + 0.42, 0.08, ZC, 0.08, H - 0.2, 7.4], [X1 - 0.42, 0.08, ZC, 0.08, H - 0.2, 7.4]], reed);
      const pat = [P.reliefRed, P.reliefYellow, DARK];
      // each mat covers two bays and hangs behind the posts; the three bays in the middle are the way in
      ([[0, 2], [2, 2], [4, 3], [7, 2], [9, 2]] as const).forEach(([k, n], i) => {
        const w = n * pitch, cx = xs[k] + w / 2, z = Z1 - 0.78;
        if (i === 2) { boxes(b, [[cx, H - 0.75, z, w - 0.1, 0.75, 0.07]], reed); return; } // rolled up over the way in
        if (i === 1) { boxes(b, [[cx, H - 1.7, z, w - 0.1, 1.7, 0.07]], reed); return; }
        boxes(b, [[cx, 0.5, z, w - 0.12, H - 0.55, 0.07]], reed);
        panes(b, [0.9, 2.1, 3.3].map((y) => ({ x: cx, y, z: z + 0.035, w: w - 0.16, h: 0.42, f: '+z' as const })), pat[i % 3], { out: 0.03 });
      });
    } else {
      // brick walls round the same posts, a niched doorway in the middle of the front
      const t = 0.8, zf = Z1 + 0.1, zb = Z0 - 0.1;
      mudWall(b, X0 - 0.2, zb, X1 + 0.2, zb, H + 0.5, t, mud, 0.05);
      mudWall(b, X0 - 0.2, zb, X0 - 0.2, zf, H + 0.5, t, mud, 0.05);
      mudWall(b, X1 + 0.2, zb, X1 + 0.2, zf, H + 0.5, t, mud, 0.05);
      const paint = [P.reliefRed, P.reliefYellow];
      const dw = 1.7;
      for (const [a, c] of [[X0 - 0.5, XC - dw / 2], [XC + dw / 2, X1 + 0.5]]) {
        b.nicheWall(c - a, H + 1.0, P.limewashNile, { at: [(a + c) / 2, 0, zf], d: 0.9, only: ['+z'], pitch: 1.95, niche: 'compound', depth: 0.42, paint, jitter: false });
        b.collider(c - a, 0.9, { at: [(a + c) / 2, 0, zf] });
      }
      b.box(dw + 0.1, 2.5, 0.9, P.limewashNile, { at: [XC, H - 1.5, zf], jitter: false });
      b.log(0.16, dw, P.reedMat, { at: [XC, H - 1.75, zf + 0.35], segs: 7, jitter: false });
      // the sealed stores at the end of the hall
      mudBlock(b, X1 + 0.6, X1 + 9.4, Z0 - 0.4, Z1 - 1.6, 2.9, mud, { logs: false });
      const doors = [8.7, 11.6, 14.5];
      panes(b, doors.map((x) => ({ x, y: 0, z: Z1 - 1.6, w: 0.95, h: 1.7, f: '+z' as const })), P.cedarMast, { out: 0.05 });
      boxes(b, doors.map((x): Bx => [x, 0.9, Z1 - 1.5, 0.34, 0.26, 0.2]), P.nileMud);
    }

    // ---- the shrine of bent poles and matting
    b.group({ at: [-12.2, 0, 7] }, () => {
      const rise: [number, number][] = [[-1.7, 0], [-1.7, 2.1], [-1.5, 2.9], [-0.7, 3.35], [0.5, 3.15], [1.5, 2.55], [1.7, 1.9], [1.7, 0]];
      b.box(4.6, 0.25, 4.6, mud, { jitter: false });
      b.extrude(rise, 3.0, reed, { at: [0, 0.25, 0], rotY: Math.PI / 2, jitter: false });
      for (const x of [-1.52, 0, 1.52]) for (let i = 0; i + 1 < rise.length; i++) {
        const k = 1.03;
        b.beam([x, 0.25 + rise[i][1] * k, -rise[i][0] * k], [x, 0.25 + rise[i + 1][1] * k, -rise[i + 1][0] * k], 0.11, 0.11, wood, { jitter: false });
      }
      b.panel(1.0, 1.75, DARK, { at: [0, 0.25, 1.7], depth: 0.04 });
      for (const s of [-1, 1]) b.cyl(0.07, 3.6, red, { at: [s * 1.1, 0.2, 2.15], segs: 6, jitter: false });
    });
    b.collider(3.4, 3.4, { at: [-12.2, 0, 7] });

    // ---- the pen, with a wild bull, two gazelles and a crocodile in it
    const pen: Vec3[] = [];
    const px = 12.6, pz = 4.4;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pen.push([px + Math.sin(a) * 4.2, 0, pz + Math.cos(a) * 5.0]); }
    posts(b, pen.map((at) => ({ at, r: 0.09, h: 1.5 })), wood, 5);
    pen.forEach((a, i) => { const c = pen[(i + 1) % 16]; for (const y of [0.55, 1.2]) b.beam([a[0], y, a[2]], [c[0], y, c[2]], 0.07, 0.09, tint(wood, -0.04), { jitter: false }); });
    b.collider(6.4, 8.2, { at: [px, 0, pz] });
    const beast = (at: Vec3, rotY: number, s: number, c: number, horn: number) => b.group({ at, rotY, scale: s }, () => {
      b.box(0.56, 0.72, 1.7, c, { at: [0, 0.75, 0] });
      b.box(0.62, 0.3, 0.7, tint(c, -0.03), { at: [0, 1.3, 0.45] });
      boxes(b, [-0.18, 0.18].flatMap((x) => [-0.68, 0.68].map((z): Bx => [x, 0, z, 0.14, 0.78, 0.16])), tint(c, -0.06));
      b.beam([0, 1.3, 0.8], [0, 1.15, 1.55], 0.3, 0.34, c);
      for (const x of [-1, 1]) b.beam([x * 0.12, 1.42, 1.15], [x * horn, 1.42 + horn * 1.4, 1.25], 0.06, 0.06, P.limewashNile);
    });
    b.loose(() => beast([11.8, 0, 2.6], 0.7, 1.1, 0x4b3528, 0.42));
    b.loose(() => beast([13.8, 0, 6.4], -0.6, 0.62, 0xb88f5e, 0.12));
    b.loose(() => beast([12.4, 0, 7.4], -1.4, 0.6, 0xb08656, 0.12));
    b.loose(() => {
      b.group({ at: [14.2, 0, 3.4], rotY: 0.3 }, () => {
        b.extrude([[-1.6, 0.05], [-0.7, 0], [0.8, 0], [1.6, 0.05], [1.5, 0.16], [0.7, 0.34], [-0.6, 0.38], [-1.7, 0.12]], 0.44, 0x66694c, { rotY: Math.PI / 2 });
      });
    });

    // ---- stores and work in the yard: jars sunk to the shoulder, a brewing hearth, an awning
    const js: Vec3[] = [];
    for (let i = 0; i < 9; i++) js.push([-16 + (i % 3) * 0.95, 0, -2.6 + Math.floor(i / 3) * 0.95]);
    jars(b, js, { r: 0.4, h: 1.25, color: tint(P.terracotta, -0.04) });
    oven(b, [-6.4, 0, 14.2], 0.6);
    oven(b, [-8.4, 0, 15.2], 0.3);
    b.loose(() => posts(b, [[-9.8, 11], [-5.2, 11], [-9.8, 13], [-5.2, 13]].map(([x, z]) => ({ at: [x, 0, z] as Vec3, r: 0.08, h: 2.3 })), wood, 5));
    b.loose(() => b.box(5.2, 0.14, 2.7, tint(reed, -0.06), { at: [-7.5, 2.3, 12], jitter: false }));

    // ---- the fence with its gate posts, and the standard
    if (brick) {
      fence(b, 2.5, mud, 0.8);
      b.sym((s) => b.batterWall(1.5, 3.2, 1.6, P.limewashNile, { at: [s * 2.9, 0, 20.5], batter: 0.04, jitter: false }));
    } else {
      const line = fenceLine();
      fence(b, 2.1, reed, 0.1);
      posts(b, line.filter((_, i) => i % 2 === 0).map(([x, z]) => ({ at: [x * 1.006, 0, z * 1.006] as Vec3, r: 0.11, h: 2.6 })), wood, 5);
      posts(b, [-2.6, 2.6].map((x) => ({ at: [x, 0, 20.6] as Vec3, r: 0.27, h: 5.2 })), red, 8);
      b.beam([-3, 4.5, 20.6], [3, 4.5, 20.6], 0.2, 0.2, wood, { jitter: false });
    }
    b.sym((s) => {
      b.collider(0.8, 28, { at: [s * 18.6, 0, 0] });
      b.collider(15.5, 0.8, { at: [s * 10.4, 0, 20.6] });
    });
    b.collider(37, 0.8, { at: [0, 0, -20.6] });
    if (!brick) b.collider(X1 - X0, 6.4, { at: [XC, 0, Z0 + 3.2] });

    b.loose(() => {
      b.cyl(0.09, 7, wood, { at: [3.4, 0, 13], segs: 6, jitter: false });
      b.box(1.3, 0.12, 0.12, wood, { at: [3.4, 6.5, 13], jitter: false });
      b.extrude([[-0.6, 0], [0.6, 0], [0.42, 0.42], [-0.05, 0.62], [-0.5, 0.35]], 0.1, P.reliefYellow, { at: [3.4, 6.65, 13], jitter: false });
      boxes(b, [[2.95, 5.4, 13, 0.18, 1.1, 0.04], [3.85, 5.6, 13, 0.18, 0.9, 0.04]], P.linenSail);
    });
    torch(b, [-1.6, 0, -4.6]);
    torch(b, [-5.4, 0, -4.6]);
    datePalm(b, 8, [8.6, 0, 15.4], { seed: 3 });
    datePalm(b, 6.4, [-10.6, 0, -17.6], { seed: 5 });
  },
};
