import { P, cow, flagMast, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Tri, frame, hash, relief } from './shared';

/** The outline of the oval court, 32 by 13 m: a = 0 is the middle of the river side. */
const oval = (a: number, k = 1): [number, number] => [Math.sin(a) * 16 * k, -2 + Math.cos(a) * 6.5 * k];

/** A fence of reed mats on posts along a line of points, its top a little uneven. */
function fence(b: Builder, pts: [number, number][], h: number) {
  const M = new Tri(), L = new Tri(), K = new Tri();
  pts.forEach(([x, z], i) => {
    K.box(frame(x, 0, z), -0.09, 0.09, 0, h + 0.35 + 0.25 * hash(i, 3), -0.09, 0.09);
    if (!i) return;
    const [u, v] = pts[i - 1], n = 0.07;
    const top = (j: number) => h + 0.16 * hash(j, 7);
    const dx = x - u, dz = z - v, l = Math.hypot(dx, dz), ox = (-dz / l) * n, oz = (dx / l) * n;
    for (const s of [1, -1]) M.quad([u + s * ox, 0, v + s * oz], [x + s * ox, 0, z + s * oz], [x + s * ox, top(i), z + s * oz], [u + s * ox, top(i - 1), v + s * oz]);
    M.quad([u + ox, top(i - 1), v + oz], [x + ox, top(i), z + oz], [x - ox, top(i), z - oz], [u - ox, top(i - 1), v - oz]);
    for (const y of [0.55, 1.35]) for (const s of [1.7, -1.7]) L.quad([u + s * ox, y, v + s * oz], [x + s * ox, y, z + s * oz], [x + s * ox, y + 0.14, z + s * oz], [u + s * ox, y + 0.14, v + s * oz]);
  });
  M.put(b, P.reedMat);
  L.put(b, tint(P.reedMat, -0.12));
  K.put(b, P.palmLog);
}

/** A standing block figure on no base, the legs in one mass: shoulders, head, and a belt as a band. */
function figure(b: Builder, x: number, z: number, h: number, a: number, lean = 0) {
  return b.lasting(() => {
    b.group({ at: [x, 0, z], rotY: a, rot: [lean, 0, 0] }, () => {
      const s = P.thebanLimestone, u = h / 4;
      b.cyl(0.42 * u, 2.95 * u, s, { rTop: 0.52 * u, segs: 8 });
      b.cyl(0.46 * u, 0.2 * u, tint(s, -0.06), { at: [0, 1.6 * u, 0], rTop: 0.5 * u, segs: 8 });
      b.cyl(0.52 * u, 0.25 * u, s, { at: [0, 2.95 * u, 0], rTop: 0.26 * u, segs: 8 });
      b.cyl(0.27 * u, 0.75 * u, s, { at: [0, 3.2 * u, 0], rTop: 0.25 * u, segs: 8 });
      b.sym((k) => b.box(0.17 * u, 1.35 * u, 0.26 * u, tint(s, 0.02), { at: [k * 0.54 * u, 1.55 * u, 0.02] }));
    });
  });
}

/** A round hut of wattle with a low reed dome. */
function hut(b: Builder, x: number, z: number, r: number, a: number) {
  b.group({ at: [x, 0, z], rotY: a }, () => {
    b.cyl(r, 1.5, P.wattle, { segs: 10 });
    b.lathe([[r * 1.18, 1.3], [r * 0.9, 2.0], [r * 0.45, 2.55], [0.05, 2.75]], P.reedMat, { segs: 10 });
    b.panel(0.75, 1.3, tint(P.nileMud, -0.12), { at: [0, 0, r * 0.97] });
  });
}

export const reedShrine: BuildingDef = {
  id: 'reed-shrine',
  name: 'Shrine of reeds and poles',
  style: 'Predynastic (Naqada II to III)',
  date: 'c. 3300 BC',
  summary:
    'The first house of the town’s god is a tent-like shrine of bent poles and coloured mats, facing a fenced court of beaten mud where animals are killed and feasts are held. ' +
    'Nothing here is stone but the figures by the gate, and nothing is meant to last: mats and poles are renewed again and again. ' +
    'Later temples keep the memory. The hollow cornice, the roll at the corners and the flagstaffs of the great stone buildings probably all began in reeds, rope and poles like these.',
  materials: ['reed matting', 'poles of acacia and palm', 'rope', 'beaten Nile mud', 'limestone for the figures'],
  modelledOn:
    'The oval court and its four huge posts follow the ceremonial centre at Hierakonpolis (site HK29A), dug by Michael Hoffman from 1985 to 1989 and again by Renee Friedman in the 2000s. That court is about 13 m wide and 40 to 45 m long, shortened here to 32 m, and its posts were of local acacia. The posts were first thought to be the front of a shrine and are now taken for a great entrance to the court. The shrine is known only from pictures on seals and labels. The figures stand for the colossi of the god Min that Flinders Petrie found at Koptos, now in Oxford and Cairo; their date is debated, somewhere about 3300 to 3100 BC.',
  lookFor: [
    { label: 'Humped shrine', note: 'Early seals show the shrine of the south as a crouching shape with a humped back and horns, perhaps meant as an animal. The form was copied in stone for three thousand years.', at: [0, 5.9, -10.2] },
    { label: 'Four great posts', note: 'Whole tree trunks marked the way in. At Hierakonpolis their pits are 1.5 m across and up to 1.7 m deep; how tall the posts stood is a guess.', at: [4.6, 6.4, 4.9] },
    { label: 'Standing figures', note: 'Some of the oldest large statues in Egypt, about 4 m high when whole, come from Koptos on this bend. They are plain pillars of limestone with the arms cut close against the body; here they are blocks without features.', at: [-8.4, 3.7, 7.7] },
    { label: 'God’s standard', note: 'A pole with a strip of cloth marks holy ground. The hieroglyph for “god” is a picture of one.', at: [0, 8.2, -1.5] },
    { label: 'Fence of mats', note: 'Reed mats lashed to posts and plastered with mud at the foot. Woven patterns like these were later painted on walls of brick.', at: [-13.2, 1.9, 2.0] },
  ],
  build(b) {
    const TAU = Math.PI * 2;
    // ---- the court: a floor of beaten mud, trodden pale
    const E = new Tri(), n = 28;
    for (let i = 0; i < n; i++) {
      const [x0, z0] = oval((i / n) * TAU), [x1, z1] = oval(((i + 1) / n) * TAU);
      E.tri([0, 0.07, -2], [x0, 0.07, z0], [x1, 0.07, z1]);
      E.quad([x0, 0, z0], [x1, 0, z1], [x1, 0.07, z1], [x0, 0.07, z0]);
    }
    E.put(b, mix(P.nileMud, P.mudPlasterNile, 0.55));
    // open at the entrance (+Z) and where the shrine stands (-Z)
    const arc = (a0: number, a1: number, k: number) => Array.from({ length: k + 1 }, (_, i) => oval(a0 + ((a1 - a0) * i) / k));
    b.sym((s) => fence(b, arc(s * 0.36, s * (Math.PI - 0.27), 17), 1.85));
    // ---- the entrance: four trunks
    for (const x of [-4.6, -1.7, 1.7, 4.6]) {
      const h = 7 + 0.5 * hash(Math.round(x * 10), 1);
      b.cyl(0.46, h, P.palmLog, { at: [x, 0, 4.75], rTop: 0.36, segs: 8 });
      b.cyl(0.47, 0.3, P.reliefRed, { at: [x, h - 1.5, 4.75], rTop: 0.44, segs: 8 });
      b.cyl(0.75, 0.22, P.mudBrickPale, { at: [x, 0, 4.75], rTop: 0.5, segs: 7 });
    }
    // ---- the standard in the court
    flagMast(b, 8.6, [0, 0, -1.5], { r: 0.11, color: P.palmLog, pennants: [P.linenSail], tip: P.palmLog });
    // ---- the shrine: its side seen as a crouching animal, tall in front and humped
    const W = 5.6, zf = -8.7;
    const prof: [number, number][] = [[0, 0], [0.05, 4.3], [0.5, 5.2], [1.5, 5.7], [2.8, 5.55], [4.6, 4.8], [6.3, 3.9], [7.4, 3.1], [7.9, 2.2], [8, 0]];
    b.extrude(prof, W, P.reedMat, { at: [0, 0, zf], rotY: Math.PI / 2 });
    // ribs: bent poles showing through the mats, and lashings
    for (const [i0, w] of [[1, W + 0.12], [3, W + 0.12], [5, W + 0.12], [7, W + 0.12]] as const) {
      const [u, v] = prof[i0];
      b.sym((s) => b.beam([s * (w / 2), 0, zf - u], [s * (w / 2), v, zf - u], 0.13, 0.13, P.palmLog));
      b.beam([-w / 2, v + 0.04, zf - u], [w / 2, v + 0.04, zf - u], 0.15, 0.15, P.palmLog);
    }
    b.sym((s) => {
      const f = (x: number, y: number, o: number): Vec3 => [s * (W / 2 + o), y, zf - 3.55 - s * x];
      relief(b, f, 6.6, 0.5, 2.6, 1, 5, [P.reliefRed, P.reedMat, P.reliefYellow, tint(P.reedMat, -0.14)], 0.03, 0.03);
      relief(b, (x, y, o) => [s * 1.95 + x, y, zf + o], 1.3, 0.5, 4.0, 1, 7, [P.reliefRed, P.reedMat, P.reliefYellow, tint(P.reedMat, -0.14)], 0.03, 0.03);
      // horns curving forward from the brow
      let p: Vec3 = [s * 1.5, 5.1, zf - 0.2];
      for (const q of [[s * 2.0, 6.1, zf + 0.7], [s * 2.25, 7.1, zf + 1.0], [s * 2.1, 8.0, zf + 0.8]] as Vec3[]) { b.beam(p, q, 0.2, 0.2, tint(P.palmLog, 0.05)); p = q; }
      // a small fenced yard before the door, with a pole and streamer on each side
      fence(b, [[s * 3.2, zf + 0.1], [s * 3.2, zf + 1.6], [s * 3.2, zf + 3.1], [s * 1.3, zf + 3.1]], 0.95);
      flagMast(b, 5.2, [s * 1.3, 0, zf + 3.2], { r: 0.07, color: P.palmLog, pennants: [P.reliefRed] });
    });
    b.panel(1.3, 2.9, tint(P.nileMud, -0.14), { at: [0, 0, zf] });
    b.box(1.7, 0.2, 0.2, P.palmLog, { at: [0, 2.95, zf + 0.05] });
    // an offering mat with bowls and jars
    b.loose(() => b.box(1.8, 0.06, 1.1, tint(P.reedMat, 0.05), { at: [0, 0.07, zf + 1.7] }));
    b.loose(() => { for (const x of [-0.5, 0, 0.5]) b.cyl(0.13, 0.28, P.reliefRed, { at: [x, 0.13, zf + 1.7], rTop: 0.17, segs: 6 }); });
    // ---- the figures, set up near the way in
    figure(b, -8.4, 7.4, 4.1, 0.15);
    figure(b, 8.4, 7.4, 4.0, -0.15);
    figure(b, 11.6, 6.6, 3.5, -0.3, 0.03);
    // ---- the pen for the animals of the feast, and the huts where vessels and knives were made
    fence(b, [[17, 9], [21, 8.2], [24, 10], [23.5, 14], [19.5, 15], [17, 12.6], [17, 9]], 1.05);
    cow(b, [20.4, 0, 11.4], 2.2);
    hut(b, -20.5, 5, 1.9, 0.9);
    hut(b, -23.6, -2.4, 1.6, 1.3);
    hut(b, 20.8, -8.4, 1.8, -0.8);
    b.loose(() => b.cyl(0.9, 0.16, P.nileMud, { at: [-17.6, 0, 8.6], segs: 9 }));
    b.loose(() => b.blob(0.35, P.black, { at: [-17.6, 0.16, 8.6], stretch: [1.3, 0.4, 1.3], detail: 0 }));
    b.loose(() => { for (let i = 0; i < 5; i++) b.lathe([[0.1, 0], [0.24, 0.25], [0.2, 0.5], [0.13, 0.6]], i % 2 ? P.reliefRed : tint(P.terracotta, -0.05), { at: [17.7 + i * 0.55, 0, -5.4 + 0.3 * hash(i, 9)], segs: 6 }); });
    b.loose(() => b.box(1.6, 0.5, 0.9, P.papyrusGreen, { at: [-18.8, 0, -5.6], rotY: 0.4 }));
    // ---- night: the fire in the court
    b.loose(() => b.cyl(0.6, 0.18, P.mudBrickPale, { at: [-6.5, 0.05, -2], segs: 8 }));
    b.loose(() => b.cone(0.28, 0.6, P.reliefYellow, { at: [-6.5, 0.2, -2], segs: 5, glow: true }));
    b.loose(() => b.light([-6.5, 0.1, -2], 5, 0xffb066));
    // ---- walkers
    b.collider(W, 8, { at: [0, 0, zf - 4] });
    for (const x of [-4.6, -1.7, 1.7, 4.6]) b.collider(0.9, 0.9, { at: [x, 0, 4.75] });
    b.collider(1.1, 1.1, { at: [-8.4, 0, 7.4] }).collider(1.1, 1.1, { at: [8.4, 0, 7.4] }).collider(1.1, 1.1, { at: [11.6, 0, 6.6] });
    b.collider(3.8, 3.8, { at: [-20.5, 0, 5] }).collider(3.2, 3.2, { at: [-23.6, 0, -2.4] }).collider(3.6, 3.6, { at: [20.8, 0, -8.4] });
  },
};
