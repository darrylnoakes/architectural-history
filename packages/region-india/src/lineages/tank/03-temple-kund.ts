import { P, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, deckRing, digRect, floor, sheet, turned, type Bx, type Frame, type Rect } from './shared';

/*
 * The tank is 26 m square at the top, centred at z = 2.5. Three tiers of 1.4 m: the floor is at y = -4.2 and
 * the water at -3.3. It is dug 4.6 m deep over 30 x 30 m, under 2 m of paving on every side.
 */
const TZ = 2.5, R = 13, H = 1.4, TIERS = 3, LEDGE = 1.05, OUT = 0.68;
const FLOOR = -H * TIERS, WATER = -3.3;

export const templeKund: BuildingDef = {
  id: 'temple-kund',
  name: 'Stepped tank beside a temple (kund)',
  style: 'Pratihara, early medieval',
  date: 'c. 900',
  summary:
    'A temple needs water for bathing the image and the worshipper, and the level of a tank falls by metres between the rains of August and the heat of May. A stepped tank, or kund, answers both: wherever the water stands, there is a step to stand on. ' +
    'Three sides are cut into pairs of small stairs that meet and part, so that the whole wall becomes a pattern of diamonds in sun and shadow; the fourth is a plain broad flight. ' +
    'Braj counts its kunds in hundreds, nearly all of them rebuilt since.',
  materials: ['buff and red sandstone', 'brick behind the stone', 'lime mortar'],
  modelledOn:
    'The great stepwell of Abhaneri in Rajasthan (eighth or ninth century, dated by its style), at a fraction of its depth, on the plan of a kund of Braj. Potara Kund at Mathura, which Growse described as a very large tank of solid masonry whose steps were dry in every season but the rains, was last restored in his time in 1850, at the cost of the Gwalior state.',
  revisions: [
    { year: 1850, note: 'About 1850 the worn steps were refaced in new red stone at a raja’s expense, and an arcade with cusped arches was built along one side for pilgrims to rest in.' },
    { year: 1990, note: 'By about 1990 wells and drains had lowered the water under the town. The kund was dry outside the rains, with rubbish on its floor and an electric pump to fill it for festivals.' },
  ],
  lookFor: [
    { label: 'Paired stairs', note: 'Two small flights go down left and right from one landing. Repeated on every tier they make diamonds, and put a great many steps into a short wall.', at: [-9.9, -1.0, 2.5] },
    { label: 'Broad flight', note: 'On the side of the approach the steps run the full width, broken by a landing at each tier.', at: [0, -1.2, 11.5] },
    { label: 'Niche shrines', note: 'Small stone shrines with stepped roofs at the edge, for the gods to whom bathers bow on the way down.', at: [-7.2, 2.4, -11.6] },
    { label: 'Bathing pavilion', note: 'A flat-roofed hall of posts, brackets and beams, without an arch anywhere, where pilgrims changed and rested.', at: [0, 3.6, -13.2] },
  ],
  build(b) {
    const redone = b.since(1850), dry = b.since(1990);
    const base = P.buffSandstone;
    const stone = redone ? P.ghatStone : base;
    const hole: Rect = [-R, R, TZ - R, TZ + R], pave: Rect = [-R - 2.1, R + 2.1, TZ - R - 2.1, TZ + R + 2.1];
    digRect(b, [-R - 2, R + 2, TZ - R - 2, TZ + R + 2], -FLOOR + 0.4);
    floor(b, pave, 0.1, 0.4, tint(base, -0.04), [hole]);
    deckRing(b, pave, hole, 0.1);

    // ---- three sides of paired stairs
    const Wl = new Bag(), St = new Bag(), Tr = new Bag(), Wet = new Bag();
    const n = 7, tread = 0.27, land = 0.8; // steps in a tier; the last riser ends on the ledge below
    const r = H / n, half = land / 2 + (n - 1) * tread;
    for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const f = turned(a, 0, TZ);
      for (let j = 0; j < TIERS; j++) {
        const D = R - j * LEDGE, y = -j * H, y1 = y - H, top = j ? y : 0.1;
        const wall = j === TIERS - 1 ? Wet : Wl;
        wall.quad(f(-D, y1, D), f(D, y1, D), f(D, top, D), f(-D, top, D));
        if (j < TIERS - 1) Tr.quad(f(-D, y1, D), f(D, y1, D), f(D - LEDGE, y1, D - LEDGE), f(-D + LEDGE, y1, D - LEDGE));
        const count = [6, 6, 5][j], span = 2 * (D - LEDGE - (j < 2 ? 0.2 : 0));
        for (let i = 0; i < count; i++) pair(St, Tr, f, -span / 2 + ((i + 0.5) * span) / count, y, D, n, r, tread, land);
      }
    }
    // ---- the broad flight on the approach side
    {
      let z = TZ + R, y = 0.1;
      for (let j = 0; j < TIERS; j++) for (let i = 0; i < n; i++) {
        const y1 = -(j * n + i + 1) * r, d = i === n - 1 ? 0.95 : 0.31, X = R - j * LEDGE;
        const B = j === TIERS - 1 && i > 1 ? Wet : St;
        B.quad([-X, y1, z], [X, y1, z], [X, y, z], [-X, y, z]);
        if (j * n + i < TIERS * n - 1) (B === Wet ? Wet : Tr).quad([-X, y1, z], [X, y1, z], [X, y1, z - d], [-X, y1, z - d]);
        b.deck(X * 2, d + 0.02, y1, { at: [0, 0, z - d / 2] });
        z -= d; y = y1;
      }
    }
    Wl.put(b, tint(stone, -0.12));
    St.put(b, stone);
    Tr.put(b, tint(stone, 0.05));
    Wet.put(b, mix(stone, P.algaeGreen, dry ? 0.25 : 0.45));
    const F = R - (TIERS - 1) * LEDGE;
    b.box(F * 2, 0.1, F + R, dry ? mix(P.mud, P.algaeGreen, 0.2) : mix(P.mud, P.algaeGreen, 0.4), { at: [0, FLOOR - 0.1, TZ + (R - F) / 2], jitter: false });
    b.deck(F * 2, F * 2, FLOOR, { at: [0, 0, TZ] });

    // ---- shrines at the back corners of the edge
    b.sym((s) => {
      const x = s * 7.2, z = -11.9;
      b.box(1.5, 0.35, 1.5, tint(base, -0.04), { at: [x, 0.1, z] });
      b.box(1.15, 1.35, 1.1, base, { at: [x, 0.45, z] });
      b.panel(0.55, 0.9, tint(base, -0.28), { at: [x, 0.6, z + 0.55], facing: '+z', depth: 0.02 });
      boxes(b, [[x - 0.4, 0.5, z + 0.62, 0.16, 1.2, 0.16], [x + 0.4, 0.5, z + 0.62, 0.16, 1.2, 0.16], [x, 1.68, z + 0.3, 1.3, 0.14, 1.0]], tint(base, 0.04));
      b.shikhara(1.3, 0.95, base, { form: 'phamsana', at: [x, 1.8, z] });
    });

    // ---- the pavilion on the bank: posts, brackets, beams and slabs
    const pz = -15.2, W = 11, D = 5.2;
    b.box(W + 1.2, 0.75, D + 0.8, tint(base, -0.05), { at: [0, 0, pz] });
    b.stairs(2.4, 0.65, 0.9, 3, base, { at: [0, 0.1, pz + D / 2 + 0.8] });
    const xs = [-4.9, -1.65, 1.65, 4.9], zs = [-2.05, 2.05];
    b.bracketPillar(0.36, 2.5, base, { at: [0, 0.75, pz], xs, zs: [2.05], section: 'mixed', reach: 0.7 });
    b.bracketPillar(0.36, 2.5, base, { at: [0, 0.75, pz], xs, zs: [-2.05, 0], low: true, reach: 0.7 });
    for (const z of [zs[0], 0, zs[1]]) b.box(W - 0.7, 0.34, 0.36, tint(base, 0.03), { at: [0, 3.25, pz + z] });
    for (const x of xs) b.box(0.34, 0.3, 4.4, tint(base, 0.02), { at: [x, 3.25, pz] });
    b.chhajja(W - 0.4, 0.7, tint(base, 0.03), { at: [0, 3.6, pz], d: 4.7, spacing: 0 });
    b.box(W - 0.2, 0.3, 4.8, base, { at: [0, 3.58, pz] });
    b.box(W - 1.4, 0.3, 3.8, tint(base, -0.03), { at: [0, 3.88, pz] });
    b.box(W - 2.8, 0.26, 2.6, base, { at: [0, 4.18, pz] });
    b.box(W - 0.6, 0.62, 0.22, base, { at: [0, 0.75, pz - 2.1] }); // the seat back along the rear

    neem(b, 10, [-15.6, 0, -16.4], { detail: 0, seed: 4 });
    neem(b, 8.5, [16.2, 0, -15.8], { detail: 0, seed: 9 });

    // ---- a few oil lamps
    b.sym((s) => b.sphere(0.07, P.windowLit, { at: [s * 7.2, 0.66, -11.2], segs: 5, jitter: false }));
    b.sym((s) => b.light([s * 7.2, 0.1, -10.9], 2.8, 0xffa850));

    b.sym((s) => b.collider(1.5, 1.5, { at: [s * 7.2, 0, -11.9] }));
    b.collider(W - 0.6, 0.4, { at: [0, 0, pz - 2.1] });

    // ---- what the revisions add, built last
    if (redone) {
      const x = -R - 3.7, len = 26, w = 3.2, wash = P.limewashOld;
      b.box(w + 0.4, 0.45, len + 0.4, P.ghatStone, { at: [x, 0, TZ], jitter: false });
      b.arcade(len, 3.4, 8, wash, { at: [x + w / 2 - 0.2, 0.45, TZ], facing: '+x', shape: 'cusped', t: 0.4, cusps: 5, jitter: false });
      b.box(0.35, 3.4, len, wash, { at: [x - w / 2 + 0.1, 0.45, TZ], jitter: false });
      b.sym((s) => b.box(w - 0.4, 3.4, 0.35, wash, { at: [x, 0.45, TZ + s * (len / 2 - 0.18)], jitter: false }));
      b.box(w + 0.1, 0.3, len + 0.1, tint(wash, -0.03), { at: [x, 3.85, TZ], jitter: false });
      b.chhajja(len, 0.7, P.ghatStone, { at: [x + w / 2 + 0.05, 3.9, TZ], facing: '+x', spacing: 0, jitter: false });
      b.box(0.2, 0.5, len, wash, { at: [x + w / 2 - 0.05, 4.15, TZ], jitter: false });
      b.collider(0.4, len, { at: [x - w / 2, 0, TZ] });
    }
    if (dry) {
      sheet(b, [-4.5, 2.2, TZ - 6.5, TZ - 1.5], FLOOR + 0.05, mix(P.mud, P.algaeGreen, 0.6));
      const L: Bx[] = [];
      for (let i = 0; i < 26; i++) L.push([((i * 37) % 90) / 5 - 9, FLOOR, TZ + ((i * 53) % 80) / 5 - 9, 0.35, 0.05 + (i % 3) * 0.04, 0.3]);
      const cols = [P.white, P.tarpBlue, P.hoardingRed, P.hoardingYellow];
      cols.forEach((c, k) => boxes(b, L.filter((_, i) => i % 4 === k), c, { jitter: false }));
      boxes(b, [[11.2, 0.1, -12.0, 1.5, 1.9, 1.3]], P.rajBrick, { jitter: false });
      b.box(1.8, 0.12, 1.6, P.rccGrey, { at: [11.2, 2.0, -12.0], jitter: false });
      b.panel(0.7, 1.5, P.doorGreen, { at: [11.2, 0.15, -11.35], facing: '+z' });
      b.beam([10.2, 0.25, -11.6], [10.2, 0.25, -10.3], 0.14, 0.14, P.giSheetRust, { jitter: false });
      b.beam([10.2, 0.3, -10.4], [10.2, -4.1, -8.0], 0.14, 0.14, P.giSheetRust, { jitter: false });
      b.cyl(0.05, 5.5, P.steel, { at: [12.4, 0, -13.0], segs: 5, jitter: false });
      b.box(0.9, 0.08, 0.14, P.windowLit, { at: [12.0, 5.45, -13.0], jitter: false });
      b.light([12, 0.1, -12.6], 6, 0xdfe8ff);
    } else sheet(b, [-F, F, TZ - F, TZ + R - 5.0], WATER, mix(P.water, P.algaeGreen, 0.45));
  },
};

/**
 * One pair of little stairs against a tier's wall, seen from the water: a landing level with the ledge
 * above and steps going down to either side. `D` is the distance of the wall from the middle of the tank.
 */
function pair(S: Bag, T: Bag, f: Frame, cx: number, y: number, D: number, n: number, r: number, tread: number, land: number): void {
  const z0 = D, z1 = D - OUT, bot = y - n * r;
  const top0 = y;
  S.quad(f(cx - land / 2, bot, z1), f(cx + land / 2, bot, z1), f(cx + land / 2, top0, z1), f(cx - land / 2, top0, z1));
  T.quad(f(cx - land / 2, top0, z1), f(cx + land / 2, top0, z1), f(cx + land / 2, top0, z0), f(cx - land / 2, top0, z0));
  for (const s of [1, -1]) for (let i = 1; i < n; i++) {
    const xa = cx + s * (land / 2 + (i - 1) * tread), xb = xa + s * tread, yy = y - i * r;
    S.quad(f(xa, bot, z1), f(xb, bot, z1), f(xb, yy, z1), f(xa, yy, z1));
    S.quad(f(xa, yy, z1), f(xa, yy, z0), f(xa, yy + r, z0), f(xa, yy + r, z1));
    T.quad(f(xa, yy, z1), f(xb, yy, z1), f(xb, yy, z0), f(xa, yy, z0));
    if (i === n - 1) S.quad(f(xb, bot, z1), f(xb, bot, z0), f(xb, yy, z0), f(xb, yy, z1));
  }
}
