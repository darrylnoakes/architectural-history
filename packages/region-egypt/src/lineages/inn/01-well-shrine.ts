import { P, acacia, donkey, mix, mulberry32, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, fr, posts, well, type Pt } from './shared';

/*
 * Stands alone, 30 x 34. The back of the model is a piece of rock: its face is at about z = -5.4, its
 * top 8 to 10 m up, and it runs back to z = -17, where the town's own cliff should meet it. A porch
 * of masonry stands against the face; behind it a small hall is hollowed out. The well is in front.
 */
const HALF = 3.3; // half the width of the hollowed part
const HZ0 = -11.2, HZ1 = -5.6, HH = 3.1; // the hall: back, front, ceiling

const top = (x: number): number => 9.2 + 1.1 * Math.sin(x * 0.42 + 1) + 0.6 * Math.sin(x * 1.3) - 0.05 * Math.abs(x);
const faceZ = (x: number): number => -5.5 + (Math.abs(x) > 4.6 ? 0.55 * Math.sin(x * 0.9) + 0.35 * Math.sin(x * 2.3 + 1) : 0);

/** The outline of the rock at x, from the foot of its face over the top to its back: [z, y]. */
function section(x: number): Pt[] {
  const f = faceZ(x), h = top(x), s = Math.abs(x) > 4.6 ? 1.5 + 0.5 * Math.sin(x * 1.7) : 0.05;
  return [
    [f + s, 0], [f + s * 0.35, 0.8 + s * 0.15], [f, HH], [f - 0.18, h * 0.5], [f - 0.75, h * 0.53], [f - 0.95, h * 0.78], [f - 1.7, h * 0.81], [f - 2.0, h],
    [-11.4, h * 1.05], [-14.6, top(x + 2.3) * 0.97], [-16.2, top(x - 3.1) * 0.55], [-17, 0],
  ];
}

/** A length of the rock between stations, using the points of the section from `a` on; both ends closed. */
function rock(b: Builder, xs: number[], color: number, cut: number, a = 0, floor?: { z: number; y: number }[]): void {
  const even = new Bag(), odd = new Bag(), dark = new Bag(), end = new Bag();
  const rows = xs.map((x) => [...section(x).slice(a), ...(floor ?? []).map((p) => [p.z, p.y] as Pt)].map(([z, y]): Vec3 => [x, y, z]));
  for (let i = 0; i + 1 < rows.length; i++) {
    const p = rows[i]!, q = rows[i + 1]!;
    for (let k = 0; k + 1 < p.length; k++) (k + a === 3 || k + a === 5 ? dark : (k + a) % 2 ? odd : even).quad(p[k]!, q[k]!, q[k + 1]!, p[k + 1]!);
  }
  for (const r of [rows[0]!, rows[rows.length - 1]!]) {
    // fan from a point well inside: the outline is seen whole from there
    const c: Vec3 = [r[0]![0], floor ? HH + 1.6 : 2.6, floor ? -9.4 : -11.6];
    for (let k = 0; k < r.length; k++) end.tri(c, r[k]!, r[(k + 1) % r.length]!);
  }
  b.solid(() => {
    even.add(b, color);
    odd.add(b, tint(color, -0.025));
    dark.add(b, tint(color, -0.075));
    end.add(b, cut);
  });
}

/** A shelter of piled desert stones, open to local +Z, with a mat over half of it. */
function shelter(b: Builder, at: Vec3, rotY: number, w: number, color: number, seed: number): void {
  const r = mulberry32(seed * 31 + 5), T = new Bag(), U = new Bag();
  const run = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.62));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, k = h * (0.8 + r() * 0.35), a = 0.3 + r() * 0.09;
      // two courses, each stone turned its own way
      for (const [y0, y1] of [[0, k * 0.55], [k * 0.52, k]] as const) (r() < 0.5 ? T : U).box(fr([x, 0, z], r() * 1.4), -a, a, y0, y1, -a * 0.85, a * 0.85);
    }
  };
  run(-w / 2, -1.2, w / 2, -1.2, 1.25);
  run(-w / 2, -1, -w / 2, 1.2, 1.05);
  run(w / 2, -1, w / 2, 0.9, 0.95);
  b.group({ at, rotY }, () => {
    T.add(b, color);
    U.add(b, tint(color, -0.05));
    b.loose(() => {
      for (const x of [-w * 0.4, w * 0.36]) b.box(0.09, 1.75, 0.09, P.palmLog, { at: [x, 0, 0.7], jitter: false });
    });
    b.loose(() => b.beam([-w * 0.1, 1.33, -1.35], [-w * 0.02, 1.78, 0.95], w * 0.92, 0.07, P.reedMat));
    b.loose(() => b.box(1.6, 0.05, 0.8, P.reedMat, { at: [0, 0, -0.3], jitter: false }));
  });
}

/** Three poles with full water skins hung from them. */
function skins(b: Builder, at: Vec3): void {
  return b.loose(() => {
    b.group({ at }, () => {
      for (const a of [0.3, 2.4, 4.5]) b.beam([Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8], [0, 1.9, 0], 0.07, 0.07, P.palmLog);
      for (const [x, z] of [[0.18, 0.12], [-0.2, 0.02]] as const) b.blob(0.27, tint(P.oakDark, 0.05), { at: [x, 1.0, z], stretch: [0.75, 1.35, 0.75], detail: 0 });
    });
  });
}

export const wellShrine: BuildingDef = {
  id: 'well-shrine',
  name: 'Well and shrine on the desert road',
  style: 'New Kingdom, Nineteenth Dynasty',
  date: 'c. 1285 BC',
  summary:
    'Two or three days out from the valley, on the road to the quarries and gold mines, the king has had a well dug, and beside it a small temple hollowed out of the cliff. ' +
    'An inscription of the ninth year of Seti I at Kanais, in the desert east of Edfu, tells the story from the king’s side: he rode out to look at the mines, saw that the road had no water, and ordered a well, and then a shrine for the gods who had shown him the place. ' +
    'It was not an inn, and nobody was paid to look after guests. But it gave what a rest house in the desert has to give: water, shade and a wall to sleep against. ' +
    'Quarrymen, gold-washers, soldiers and donkey drivers stopped here, and travellers scratched their names on the rocks for more than a thousand years.',
  materials: ['living rock', 'sandstone blocks for the porch', 'gypsum plaster and mineral paints', 'loose desert stone', 'reed mats and poles'],
  lookFor: [
    { label: 'Porch built against the rock', note: 'The front is masonry: four columns with closed bud capitals, a beam and a hollow cornice. It is the one patch of real shade for a day’s walk in any direction.', at: [0, 4.75, -0.75] },
    { label: 'Hall cut in the cliff', note: 'Four square pillars were left standing when the hall was hollowed out, and three niches at the back hold plain blocks for the seated gods and the king. Lift the rock to look in.', at: [1.1, 2.2, -6.9] },
    { label: 'The well', note: 'Dug through gravel into the rock and lined with stones at the top. The inscription makes the finding of water a favour of the god.', at: [-6.6, 2.0, 6.2] },
    { label: 'Water skins', note: 'Goatskins hung from three poles. Water for the next stage went on donkeys, for no camel caravans crossed this desert until many centuries later.', at: [-2.9, 1.7, 7.6] },
    { label: 'Shelter walls', note: 'Rings and corners of piled stone, waist high, with a mat over them. Hundreds stand along the desert roads and few can be dated.', at: [6.4, 1.6, 4.6] },
    { label: 'Marks on the rock', note: 'Boats and animals were pecked into these cliffs before there were kings, and travellers went on adding to them. Here they are plain strokes.', at: [-9.6, 3.2, -4.6] },
  ],
  modelledOn:
    'The rock temple of Seti I at Kanais, about 55 km east of Edfu on the road to the Red Sea, which still stands: the porch of four bud columns against the cliff, the hall with four square pillars and three niches, the well and the walled Roman water station before it. The size, the decoration, reduced to plain panels, and the camp are ours. This town’s own desert road, up the Wadi Hammamat, had wells and rock inscriptions but no such temple that we know of.',
  revisions: [
    {
      year: 100,
      note: 'By about AD 100 a rough stone wall with guard rooms and a cistern rings the well, one of a chain of such water stations on the desert roads under the Ptolemies and the Romans. The temple is still visited, and Greek-speaking travellers leave thanks on the rocks. A square pillar has been set under the cracked beam of the porch.',
    },
  ],
  build(b) {
    const cliff = P.cliffLimestone, cutRock = tint(cliff, 0.035);
    const stone = P.silsilaSandstone, pale = tint(stone, 0.05);
    const rubble = mix(P.desertGravel, P.cliffLimestone, 0.4);
    const later = b.since(100);

    // ---- the ground: trodden sand before the porch
    b.box(29.6, 0.04, 21.4, tint(P.desertSand, -0.02), { at: [0, 0, 6.2], jitter: false });
    b.box(3.2, 0.03, 17, tint(P.desertSand, 0.03), { at: [0, 0.04, 8.4], jitter: false });

    // ---- the rock: a mass on each side, one behind the hall, and a lid over it
    const side = [HALF, 4.4, 5.2, 6.6, 8, 9.4, 11, 12.6, 14, 15];
    rock(b, side, cliff, cutRock);
    rock(b, side.map((x) => -x), cliff, cutRock);
    const mid = [-HALF, -1.6, 0, 1.6, HALF];
    // behind the hall
    const back = new Bag();
    for (let i = 0; i + 1 < mid.length; i++) {
      const at = (x: number): Vec3[] => [[x, HH, HZ0], [x, top(x) * 1.048, HZ0], ...section(x).slice(9).map(([z, y]): Vec3 => [x, y, z])];
      const p = at(mid[i]!), q = at(mid[i + 1]!);
      for (let k = 1; k + 1 < p.length; k++) back.quad(p[k]!, q[k]!, q[k + 1]!, p[k + 1]!);
      back.quad(p[0]!, q[0]!, q[1]!, p[1]!);
    }
    b.solid(() => back.add(b, cliff));
    if (!b.cutaway) {
      // over it: from the head of the porch's back wall to the back of the hall
      const lid = new Bag();
      for (let i = 0; i + 1 < mid.length; i++) {
        const at = (x: number): Vec3[] => [...section(x).slice(2, 8).map(([z, y]): Vec3 => [x, y, z]), [x, top(x) * 1.048, HZ0], [x, HH, HZ0], [x, HH, HZ1]];
        const p = at(mid[i]!), q = at(mid[i + 1]!);
        for (let k = 0; k < p.length; k++) lid.quad(p[k]!, q[k]!, q[(k + 1) % q.length]!, p[(k + 1) % p.length]!);
      }
      b.solid(() => lid.add(b, tint(cliff, -0.01)));
    }

    // ---- the hall
    const inside = tint(P.gypsumWhite, -0.06), o = fr([0, 0, 0]);
    const H = new Bag();
    H.flat(-HALF, HALF, 0.06, HZ0, HZ1);
    H.add(b, tint(cliff, -0.05));
    const w = new Bag(), dado = new Bag(), relief = [new Bag(), new Bag(), new Bag()];
    const L = fr([-HALF, 0, (HZ0 + HZ1) / 2], Math.PI / 2), R = fr([HALF, 0, (HZ0 + HZ1) / 2], -Math.PI / 2), B = fr([0, 0, HZ0]);
    const len = HZ1 - HZ0;
    for (const f of [L, R]) {
      w.pane(f, 0, 0, len, HH, 0.02);
      dado.pane(f, 0, 0.75, len, 0.09, 0.04);
      for (let i = 0; i < 5; i++) relief[i % 3]!.pane(f, -2.2 + i * 1.1, 1.0, 0.85, 1.55, 0.04);
    }
    w.pane(B, 0, 0, HALF * 2, HH, 0.02);
    dado.pane(B, 0, 0.75, HALF * 2, 0.09, 0.04);
    const niche = new Bag(), gods = new Bag();
    for (const x of [-2, 0, 2]) {
      niche.pane(B, x, 0.6, 1.35, 1.9, 0.05);
      for (const k of [-0.36, 0, 0.36]) gods.box(B, x + k - 0.13, x + k + 0.13, 0.6, 1.95, 0.02, 0.16).box(B, x + k - 0.13, x + k + 0.13, 0.6, 1.1, 0.1, 0.42);
    }
    w.add(b, inside);
    dado.add(b, P.egyptianBlue);
    relief.forEach((T, i) => T.add(b, [P.reliefYellow, P.reliefRed, P.faienceBlue][i]!));
    niche.add(b, tint(cliff, -0.22));
    gods.add(b, pale);
    b.egyptColumn(0.42, HH, inside, { xs: [-1.25, 1.25], zs: [-9.4, -7.4], form: 'square' });

    // ---- the porch: back wall dressed on the rock, two leaning side walls, four bud columns, beam and cornice
    const PX = 4.3, F = -0.9, ph = 3.7;
    const door = new Bag(), jamb = new Bag(), bw = new Bag(), W = fr([0, 0, -5.0]);
    // the back wall, with the doorway left open in it
    for (const s of [-1, 1]) bw.box(W, s > 0 ? 0.62 : -PX, s > 0 ? PX : -0.62, 0, ph, -0.75, 0);
    bw.box(W, -0.62, 0.62, 2.35, ph, -0.75, 0, true);
    for (const s of [-1, 1]) jamb.box(W, s * 0.79 - 0.17, s * 0.79 + 0.17, 0, 2.35, 0, 0.07);
    jamb.box(W, -1.05, 1.05, 2.35, 2.72, 0, 0.1, true);
    door.pane(W, 0, 0, 1.24, 2.35, -0.72);
    bw.add(b, pale);
    jamb.add(b, tint(stone, 0.09));
    if (!b.cutaway) door.add(b, tint(cliff, -0.42));
    // two standing kings in shallow niches, as plain blocks, and painted panels
    for (const s of [-1, 1]) {
      b.panel(1.0, 2.5, tint(stone, -0.12), { at: [s * 2.0, 0.35, -5], depth: 0.02 });
      b.lasting(() => b.box(0.52, 1.75, 0.22, pale, { at: [s * 2.0, 0.4, -4.88] }));
      b.lasting(() => b.box(0.3, 0.42, 0.24, pale, { at: [s * 2.0, 2.15, -4.88] }));
      b.panel(0.85, 2.3, s > 0 ? P.reliefRed : P.reliefYellow, { at: [s * 3.3, 0.6, -5], depth: 0.02 });
      b.batterWall(0.8, ph, F + 5.0 + 0.3, stone, { at: [s * PX, 0, (F - 5.0) / 2], batter: 0.035 });
      for (const [k, c] of [[-0.75, P.reliefYellow], [0.55, P.faienceBlue]] as const) b.panel(1.1, 1.9, c, { at: [s * (PX - 0.36), 0.8, -2.9 + k], facing: s > 0 ? '-x' : '+x', depth: 0.03 });
    }
    b.box(PX * 2 + 0.6, 0.12, 4.6, tint(stone, -0.04), { at: [0, 0, -2.8] });
    b.sym((s) => {
      for (const x of [0.95, 2.75]) b.egyptColumn(0.36, ph - 0.12, stone, { at: [s * x, 0.12, F - 0.35], form: 'papyrus-bud', bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow], capColor: P.reliefGreen });
    });
    b.box(PX * 2 + 0.5, 0.5, 0.8, pale, { at: [0, ph, F - 0.35] });
    b.box(PX * 2 + 0.5, 0.36, 4.5, stone, { at: [0, ph + 0.14, -3.2] });
    b.cavetto(PX * 2 + 0.5, 0.62, stone, { at: [0, ph + 0.5, F + 0.05], leaves: [P.egyptianBlue, pale, P.reliefRed, pale], disc: { w: 1.7 } });
    b.box(PX * 2 + 0.5, 0.3, 0.5, stone, { at: [0, ph + 0.5, F - 0.2] });
    if (!later) b.box(0.05, 0.42, 0.02, tint(stone, -0.3), { at: [1.75, ph + 0.04, F + 0.06], jitter: false });
    else b.box(0.55, ph - 0.12, 0.55, tint(stone, -0.05), { at: [1.86, 0.12, F - 0.35], jitter: false });
    // a lamp or two at the feet of the kings: seen only at night
    b.loose(() => b.sym((s) => b.box(0.14, 0.1, 0.14, P.windowLit, { at: [s * 1.35, 0.13, -4.6], jitter: false })));
    b.light([0, 0, -3.4], 3.4, 0xff9c4a);

    // ---- marks on the rock: boats and strokes, abstract, and a smoothed panel with lines
    const M = new Bag();
    const mark = (x: number, y: number, ww: number, hh: number) => M.pane(fr([0, 0, faceZ(x) + 0.12]), x, y, ww, hh, 0);
    for (const [x, y] of [[-9.6, 2.5], [-8.1, 2.9]] as const) {
      mark(x, y, 1.0, 0.09);
      for (const k of [-0.5, 0.5]) mark(x + k, y, 0.08, 0.34);
      for (const k of [-0.2, 0, 0.2]) mark(x + k, y + 0.09, 0.05, 0.22);
    }
    b.solid(() => M.add(b, tint(cliff, -0.3)));
    b.solid(() => b.box(1.5, 2.1, 0.3, tint(cliff, 0.06), { at: [7.2, 1.3, faceZ(7.2) + 0.02] }));
    const lines = new Bag();
    for (let i = 0; i < 6; i++) lines.pane(fr([7.2, 1.55 + i * 0.28, faceZ(7.2) + 0.18]), 0, 0, 1.2, 0.09, 0);
    b.solid(() => lines.add(b, tint(cliff, -0.18)));

    // ---- fallen stones along the foot of the cliff
    const r = mulberry32(b.seed + 17);
    for (const x of [-13.2, -11, -6.4, 6, 9.8, 12.8]) b.blob(0.45 + r() * 0.5, tint(cliff, -0.04), { at: [x, 0.25, -2.7 + r() * 0.9], stretch: [1.2, 0.8, 1], detail: 0, rotY: r() * 6 });

    // ---- the well, its trough, skins and jars
    well(b, 1.15, [-6.6, 0, 6.2], rubble, { h: 0.7 });
    const tr = new Bag(), TX = -6.6, TZ = 9.1;
    for (const s of [-1, 1]) tr.box(o, TX - 1.5, TX + 1.5, 0, 0.6, TZ + s * 0.42 - 0.1, TZ + s * 0.42 + 0.1).box(o, TX + s * 1.5 - 0.1, TX + s * 1.5 + 0.1, 0, 0.6, TZ - 0.5, TZ + 0.5);
    tr.add(b, rubble, { jitter: true });
    b.box(2.8, 0.42, 0.7, P.nileWater, { at: [TX, 0, TZ], jitter: false });
    skins(b, [-2.9, 0, 7.6]);
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.lathe([[0.1, 0], [0.24, 0.3], [0.22, 0.52], [0.1, 0.66], [0.13, 0.74]], P.terracotta, { at: [-3.7 + i * 0.5, 0, 5.6 + (i % 2) * 0.3], segs: 6 });
    });
    donkey(b, [-5.5, 0, 10.6], Math.PI + 0.25, { panniers: true });
    donkey(b, [-7.9, 0, 10.7], Math.PI - 0.2);
    donkey(b, [3.0, 0, 11.4], -0.9, { panniers: P.reedMat });
    acacia(b, 3.6, [12.4, 0, 0.6], { seed: 4 });

    // ---- the camp, or the water station that took its place
    const fire = (x: number, z: number) => {
      b.cyl(0.42, 0.14, tint(rubble, -0.1), { at: [x, 0, z], segs: 7 });
      b.loose(() => b.cyl(0.24, 0.06, P.brickOrange, { at: [x, 0.13, z], segs: 6, glow: true, jitter: false }));
      b.light([x, 0, z], 3.8, 0xff8c40);
    };
    if (!later) {
      shelter(b, [6.4, 0, 4.4], -0.25, 4.2, rubble, 1);
      shelter(b, [9.6, 0, 10.4], -0.8, 3.4, rubble, 2);
      shelter(b, [-11.6, 0, 11.6], 0.9, 3.2, rubble, 3);
      fire(6.3, 7.4);
    } else {
      // a wall of field stones round the well, open to the road at the front and to the shrine at the back
      const T = new Bag(), U = new Bag(), U2 = new Bag(), X = 13.6, Z0 = 1.8, Z1 = 16.2, h = 2.5, t = 0.45;
      const q = mulberry32(71);
      // in lengths of about 2 m whose tops are not level
      const run = (x0: number, x1: number, z0: number, z1: number, hh = h) => {
        const along = x1 - x0 > z1 - z0, n = Math.max(1, Math.round((along ? x1 - x0 : z1 - z0) / 2.1));
        for (let i = 0; i < n; i++) {
          const a = i / n, c = (i + 1) / n, k = hh * (0.84 + q() * 0.18);
          (q() < 0.5 ? T : U2).box(o, along ? x0 + (x1 - x0) * a : x0, along ? x0 + (x1 - x0) * c : x1, 0, k, along ? z0 : z0 + (z1 - z0) * a, along ? z1 : z0 + (z1 - z0) * c);
        }
      };
      for (const s of [-1, 1]) {
        run(s > 0 ? X - t * 2 : -X, s > 0 ? X : -X + t * 2, Z0, Z1);
        run(s > 0 ? 1.7 : -X, s > 0 ? X : -1.7, Z1 - t * 2, Z1);
        run(s > 0 ? 2.6 : -X, s > 0 ? X : -2.6, Z0, Z0 + t * 2, 2.2);
        // towers beside the gate
        run(s > 0 ? 1.7 : -3.7, s > 0 ? 3.7 : -1.7, Z1 - 2.2, Z1 + 0.5, 3.4);
      }
      T.add(b, rubble);
      U2.add(b, tint(rubble, -0.035));
      // guard rooms along the right side, roofed with poles and mud
      const D = new Bag(), g = fr([8.6, 0, 9], -Math.PI / 2);
      U.box(o, 8.6, X - t * 2, 0, 2.1, 3.6, 14.4);
      for (const z of [-4, -1.3, 1.4, 4.1]) D.pane(g, z, 0, 0.8, 1.6);
      U.add(b, tint(rubble, -0.03));
      D.add(b, tint(P.nileMud, -0.2));
      b.box(4.3, 0.14, 11.1, P.mudPlasterNile, { at: [10.7, 2.1, 9], jitter: false });
      const logs = new Bag();
      posts(logs, g, -5.3, 5.3, 1.9, 0.14, 0.13, 0.5, 0.9);
      logs.add(b, P.palmLog);
      // the cistern, plastered, its water low
      const C = new Bag();
      for (const s of [-1, 1]) C.box(o, 4.2 + s * 1.7 - 0.2, 4.2 + s * 1.7 + 0.2, 0, 0.7, 5.2, 8.6).box(o, 2.5, 5.9, 0, 0.7, 6.9 + s * 1.7 - 0.2, 6.9 + s * 1.7 + 0.2);
      C.add(b, P.limewashNile);
      b.box(3.1, 0.35, 3.1, P.nileWater, { at: [4.2, 0, 6.9], jitter: false });
      fire(4.4, 12.4);
    }

    // ---- where one can walk
    b.sym((s) => b.collider(11.7, 12, { at: [s * 9.15, 0, -11] }));
    b.collider(6.6, 6, { at: [0, 0, -14] });
    b.sym((s) => {
      b.collider(0.8, 4.4, { at: [s * PX, 0, -2.9] });
      b.collider(3.7, 0.75, { at: [s * 2.45, 0, -5.37] });
    });
    b.collider(3.2, 3.2, { at: [-6.6, 0, 6.2] });
    b.collider(3.2, 1.1, { at: [TX, 0, TZ] });
    if (later) {
      b.sym((s) => {
        b.collider(0.9, 14.4, { at: [s * 13.15, 0, 9] });
        b.collider(11.9, 0.9, { at: [s * 7.65, 0, 15.75] });
        b.collider(11, 0.9, { at: [s * 8.1, 0, 2.25] });
      });
      b.collider(4.4, 10.8, { at: [10.7, 0, 9] });
      b.collider(3.8, 3.8, { at: [4.2, 0, 6.9] });
    }
  },
};
