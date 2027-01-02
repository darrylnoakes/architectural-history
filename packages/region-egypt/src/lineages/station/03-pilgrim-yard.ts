import { P, camel, datePalm, donkey, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, bales, baleStack, bars, boxes, jars, grid, mudWall, quad, shade, soup, trough, turned, wellHead, type V } from './shared';

/*
 * The caravan ground of the pilgrims: plot 40 x 34, the road in front (+Z), the gate at x = 5. It is drawn
 * for a plot whose front faces NORTH: Mecca (125 degrees from north here) then lies toward local
 * (-0.82, -0.57), and the prayer platform is turned that way.
 */
const mud = P.mudPlasterNile, lime = P.limewashNile;
const X = 19, Z = 15.4, GX = 5;

/** A ridge tent of dark goat hair or pale cotton, L long along X, open at one end. */
function tent(b: Builder, at: Vec3, rotY: number, L: number, w: number, h: number, cloth: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const out: number[] = [], n = 3;
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        const x0 = -L / 2 + (L * i) / n, x1 = x0 + L / n, y = (k: number) => h - Math.sin((k / n) * Math.PI * n) * 0.02 - (k % n ? 0.18 : 0);
        quad(out, [x0, y(i), 0], [x1, y(i + 1), 0], [x1, y(i + 1) * 0.42, (s * w) * 0.36], [x0, y(i) * 0.42, (s * w) * 0.36]);
        quad(out, [x0, y(i) * 0.42, (s * w) * 0.36], [x1, y(i + 1) * 0.42, (s * w) * 0.36], [x1, 0, (s * w) / 2], [x0, 0, (s * w) / 2]);
      }
      out.push(-L / 2, 0, -w / 2, -L / 2, 0, w / 2, -L / 2, h, 0);
      soup(b, out, cloth);
      soup(b, [L / 2 - 0.35, 0, -w / 2 + 0.1, L / 2 - 0.35, 0, w / 2 - 0.1, L / 2 - 0.35, h - 0.1, 0], tint(cloth, -0.1));
      const ropes: [V, V][] = [];
      for (const x of [-L / 2, L / 2]) for (const s of [-1, 1]) ropes.push([[x, h * 0.42, s * w * 0.36], [x * 1.12, 0, s * w * 0.72]]);
      bars(b, ropes, 0.02, P.reedMat);
      bars(b, [[[L / 2, 0, 0], [L / 2, h + 0.15, 0]]], 0.06, P.palmLog);
    });
  });
}

/** A kneeling or standing camel with a pair of covered litters slung across it, one traveller in each. */
function litterCamel(b: Builder, at: Vec3, rotY: number, kneeling: boolean, cloth: number): void {
  return b.loose(() => {
    camel(b, at, rotY, { kneeling, saddle: P.reliefRed });
    b.group({ at: [at[0], at[1] + (kneeling ? -0.98 : 0), at[2]], rotY }, () => {
      boxes(b, [1, -1].map((s) => [s * 0.72, 1.5, 0, 0.72, 0.42, 1.25]), P.mashrabiyaWood, { under: true });
      const out: number[] = [], n = 5;
      for (const s of [1, -1]) {
        const p = (k: number, z: number): V => { const a = (k / n) * Math.PI; return [s * 0.72 + Math.cos(a) * 0.36, 1.92 + Math.sin(a) * 0.78, z]; };
        for (let k = 0; k < n; k++) quad(out, p(k, -0.62), p(k + 1, -0.62), p(k + 1, 0.4), p(k, 0.4));
        for (let k = 1; k < n; k++) out.push(...p(0, -0.62), ...p(k, -0.62), ...p(k + 1, -0.62));
      }
      soup(b, out, cloth);
      boxes(b, [1, -1].map((s) => [s * 0.72, 1.92, -0.1, 0.6, 0.08, 1.0]), P.ablaqCream);
    });
  });
}

function build(b: Builder): void {
  b.box(37.4, 0.05, 30.2, mix(P.desertSand, P.mudBrickEgypt, 0.25), { ...Q });
  mudWall(b, [-X, -Z], [X, -Z], 2.4, 0.75, mud);
  mudWall(b, [-X, -Z], [-X, Z], 2.3, 0.75, mud);
  mudWall(b, [X, -Z], [X, Z], 2.3, 0.75, mud);
  mudWall(b, [-X, Z], [GX - 3.4, Z], 2.3, 0.75, mud);
  mudWall(b, [GX + 3.4, Z], [X, Z], 2.3, 0.75, mud);

  // ---- the gate: a keel arch in plastered brick under stepped merlons
  b.archway(5.2, 5.6, lime, { at: [GX, 0, Z], t: 1.5, open: 3, openH: 4.5, shape: 'keel', surround: P.ablaqRed, frame: P.ablaqCream, both: true });
  b.sym((s) => b.batterWall(1.7, 5.6, 2.1, mud, { at: [GX + s * 3.35, 0, Z], batter: 0.02 }));
  b.box(8.5, 0.22, 2.2, P.ablaqCream, { at: [GX, 5.6, Z], ...Q });
  b.kangura(8.3, 0.75, lime, { at: [GX, 5.82, Z], d: 1.9, form: 'stepped', spacing: 0.95 });

  // ---- the domed well-house, open on all sides, with troughs and a raised cistern beside it
  const wx = -8.6, wz = -6.4;
  b.box(6.6, 0.18, 6.6, P.cliffLimestone, { at: [wx, 0, wz], ...Q });
  b.mudDome(5.2, 3.5, lime, { at: [wx, 0.18, wz], zone: 'horns', profile: 'pointed', opening: { sides: ['+z', '-z', '+x', '-x'], shape: 'keel', w: 2.5, h: 2.7, through: true }, finial: true });
  wellHead(b, [wx, 0.18, wz], 1.15, 0.75, P.cliffLimestone);
  trough(b, 6.4, [wx, 0, wz + 4.4], 0, P.cliffLimestone, P.nileWater, { h: 0.6 });
  b.group({ at: [wx - 6.2, 0, wz] }, () => {
    boxes(b, [[0, 0, 2.6, 4, 1.1, 0.4], [0, 0, -2.6, 4, 1.1, 0.4], [1.8, 0, 0, 0.4, 1.1, 4.8], [-1.8, 0, 0, 0.4, 1.1, 4.8]], P.romanBrickEgypt);
    boxes(b, [[0, 1.1, 2.6, 4.1, 0.08, 0.5], [0, 1.1, -2.6, 4.1, 0.08, 0.5], [1.8, 1.1, 0, 0.5, 0.08, 4.8], [-1.8, 1.1, 0, 0.5, 0.08, 4.8]], lime);
    b.box(3.2, 0.85, 4.8, P.nileWater, { ...Q });
  });
  boxes(b, [[wx - 3.75, 1.0, wz, 1.3, 0.14, 0.3], [wx - 3.2, 0, wz, 0.3, 1.0, 0.3]], P.palmLog);

  // ---- the prayer platform, turned to Mecca: a low plastered floor, mats, a wall with a niche
  const pr = Math.atan2(0.819, 0.574), px = 11.4, pz = -8.4;
  b.group({ at: [px, 0, pz], rotY: pr }, () => {
    b.box(8.4, 0.45, 6.4, lime, { ...Q });
    b.box(8.4, 2.3, 0.5, lime, { at: [0, 0.45, -2.95], ...Q });
    b.box(2.2, 3.0, 0.9, lime, { at: [0, 0.45, -2.95], ...Q });
    b.kangura(8.4, 0.5, lime, { at: [0, 2.75, -2.95], form: 'stepped', spacing: 0.9, t: 0.3 });
    b.archway(1.8, 2.5, lime, { at: [0, 0.45, -2.36], t: 0.24, open: 1.05, openH: 2.0, shape: 'keel', blind: tint(P.ablaqRed, -0.02), surround: P.ablaqCream });
    b.loose(() => boxes(b, [-0.9, 0.6, 2.1].flatMap((z) => [[-2.0, 0.45, z, 3.6, 0.03, 1.1] as const, [2.0, 0.45, z, 3.6, 0.03, 1.1] as const]).map((r) => [...r]), P.reedMat));
    b.box(2.0, 0.22, 0.5, P.cliffLimestone, { at: [0, 0, 3.4], ...Q });
  });
  b.deck(8.4, 6.4, 0.45, { at: [px, 0, pz], rotY: pr });
  jars(b, [[7.4, 0, -4.0], [7.0, 0, -4.6]], P.terracotta);

  // ---- tents
  tent(b, [-14.6, 0, 5.4], 0.15, 5, 3.6, 2.3, tint(P.oakDark, 0.02));
  tent(b, [-14.4, 0, 10.6], -0.1, 4.4, 3.4, 2.1, P.linenSail);
  tent(b, [14.6, 0, 1.4], Math.PI + 0.2, 4.6, 3.4, 2.2, tint(P.oakDark, 0.04));

  // ---- bales of pepper and cloth under a mat
  shade(b, 7.4, 3.2, 2.5, P.reedMat, { at: [-5.4, 0, 11.8], poles: 3, drop: 0.3 });
  bales(b, [...baleStack(-7.2, 11.3, 3, 3), ...baleStack(-7.2, 12.0, 3, 2)], P.linenSail);
  bales(b, [...baleStack(-3.8, 11.3, 3, 2), ...baleStack(-3.8, 12.0, 3, 1)], tint(P.reedMat, -0.06));

  // ---- the weighing beam: every load was weighed before it went on a camel
  const sx = 1.0, sz = 6.4;
  b.loose(() => boxes(b, [[sx - 1.0, 0, sz - 1.1, 0.22, 3.2, 0.22], [sx - 1.0, 0, sz + 1.1, 0.22, 3.2, 0.22], [sx - 1.0, 3.2, sz, 0.26, 0.24, 2.9]], P.palmLog, { under: true }));
  b.loose(() => bars(b, [[[sx - 3.0, 2.6, sz], [sx + 1.6, 2.9, sz]]], 0.08, P.mashrabiyaWood));
  b.loose(() => bars(b, [[[sx - 1.0, 3.2, sz], [sx - 1.0, 2.7, sz]], ...[-0.35, 0.35].flatMap((e): [V, V][] => [[[sx - 2.8, 2.6, sz], [sx - 2.8 + e, 1.1, sz]]]), [[sx + 1.2, 2.88, sz], [sx + 1.2, 2.2, sz]]], 0.025, P.iron));
  bales(b, [[sx - 2.8, 0.62, sz]], P.linenSail);
  b.loose(() => b.box(0.3, 0.4, 0.3, P.iron, { at: [sx + 1.2, 1.8, sz], ...Q }));

  // ---- the baker: a domed oven and trays of bread, a brazier's glow at its mouth
  b.group({ at: [15.4, 0, 9.8], rotY: -Math.PI / 2 }, () => {
    b.box(2.6, 0.6, 2.4, mud, { ...Q });
    b.dome(1.15, tint(mud, -0.03), { at: [0, 0.6, 0], squash: 0.95, segs: 9 });
    b.panel(0.75, 0.6, SHADE, { at: [0, 0.65, 1.04], shape: 'round', depth: 0.12 });
    b.loose(() => b.panel(0.42, 0.3, P.windowLit, { at: [0, 0.68, 1.18], shape: 'round', depth: 0.02 }));
    b.loose(() => boxes(b, [[2.6, 0.7, 0.4, 1.6, 0.08, 0.8], [1.95, 0, 0.4, 0.1, 0.7, 0.6], [3.25, 0, 0.4, 0.1, 0.7, 0.6]], P.palmLog));
    b.loose(() => turned(b, [[0.19, 0], [0.16, 0.07], [0, 0.08]], 7, grid(4, 2, 0.4, 0.38, 2.6, 0.4, 0.78), P.pine));
  });
  shade(b, 3.4, 3.2, 2.7, P.reedMat, { at: [15.4, 0, 9.8], rotY: -Math.PI / 2, drop: 0.25 });
  b.light([13.8, 0, 9.8], 3, 0xff9440);

  // ---- the caravan
  litterCamel(b, [6.8, 0, 3.4], 0.5, true, P.reliefRed);
  litterCamel(b, [9.8, 0, 5.6], 0.3, true, P.shutterGreenNile);
  litterCamel(b, [4.9, 0, 10.4], 0, false, P.ablaqRed);
  camel(b, [-4.6, 0, 5.8], 1.3, { kneeling: true, load: true });
  camel(b, [-6.2, 0, 2.6], 1.0, { kneeling: true, load: P.reedMat });
  camel(b, [-1.8, 0, 0.4], 2.2);
  donkey(b, [10.8, 0, 11.4], -1.2, { panniers: true });

  datePalm(b, 9.5, [-16.4, 0, -13], { seed: 5 });
  datePalm(b, 8, [-3.4, 0, -12.6], { seed: 9 });
  datePalm(b, 10, [1.4, 0, -12.2], { seed: 2 });
  datePalm(b, 8.5, [16.6, 0, 13.0], { seed: 12 });
  // a hanging lamp in the gate
  b.loose(() => b.box(0.22, 0.3, 0.22, P.windowLit, { at: [GX, 3.5, Z], ...Q }));
  b.loose(() => bars(b, [[[GX, 3.8, Z], [GX, 4.45, Z]]], 0.015, P.iron));
  b.light([GX, 0, Z + 0.4], 3, 0xffb060);

  b.collider(38, 0.8, { at: [0, 0, -Z] });
  b.sym((s) => b.collider(0.8, 30.8, { at: [s * X, 0, 0] }));
  b.collider(20.4, 0.8, { at: [-8.8, 0, Z] });
  b.collider(10.4, 0.8, { at: [13.8, 0, Z] });
  b.sym((s) => b.collider(2.6, 2, { at: [GX + s * 2.9, 0, Z] }));
  b.collider(2.4, 2.4, { at: [wx, 0, wz] });
  b.sym((s) => { b.collider(1.3, 1.3, { at: [wx + s * 1.95, 0, wz + 1.95] }); b.collider(1.3, 1.3, { at: [wx + s * 1.95, 0, wz - 1.95] }); });
  b.collider(4, 5.6, { at: [wx - 6.2, 0, wz] });
}

export const pilgrimYard: BuildingDef = {
  id: 'pilgrim-yard',
  name: 'Caravan ground of the pilgrim road',
  style: 'Ayyubid and early Mamluk provincial',
  date: 'about 1200',
  summary:
    'From the middle of the eleventh century to the 1260s most pilgrims from Egypt and the west went to Mecca this way, because the road through Sinai was unsafe and for much of the time crossed land held by the crusaders. They came up the Nile to Qus, on this bend, crossed the desert to the port of Aydhab in some seventeen to twenty days, and sailed to Jedda. Merchants of the India trade came the other way with pepper and cloth. ' +
    'The Andalusian traveller Ibn Jubayr, who passed in 1183, describes the open ground outside Qus, ringed with palms, where goods were gathered, weighed and loaded. ' +
    'This one is imagined from his account. The well, the prayer platform and the baker are what any caravan needed.',
  materials: ['mud brick and mud plaster', 'fired brick and lime plaster', 'goat-hair and cotton tent cloth', 'palm logs', 'limestone paving'],
  modelledOn: 'Ibn Jubayr’s account of the caravan ground at Qus in 1183; nothing of it stands. The dome with horned corners follows Fatimid tombs at Aswan, and the keel arch is Fatimid too',
  lookFor: [
    { label: 'Paired litters', note: 'Two covered seats slung either side of a camel, so that two travellers balance each other. Ibn Jubayr thought them the best way to ride and says a man could read in one, or play chess with his companion.', at: [6.8, 1.8, 3.4] },
    { label: 'Weighing beam', note: 'Loads were weighed here so that camel owners and shippers could agree on a price, and no camel carried too much.', at: [0, 3.3, 6.5] },
    { label: 'Domed well-house', note: 'A kiosk open on four sides shades the well. The dome stands on an eight-sided zone with upturned points, a habit of Upper Egyptian brick builders.', at: [-8.6, 5.3, -4.6] },
    { label: 'Prayer platform', note: 'A raised clean floor with a niche that shows the direction of Mecca, here east-south-east. Travellers prayed in the open.', at: [8.9, 2.2, -10.0] },
    { label: 'Bales of pepper', note: 'Ibn Jubayr tried to count the caravans on the road and could not; pepper was the commonest load. He saw some left unguarded at the wayside where a camel had tired, safe until the owner had it fetched.', at: [-7.2, 1.6, 12.4] },
  ],
  build,
};
