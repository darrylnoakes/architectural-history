import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DUST, NJ, openLeaf, pole, prismX, road, torch, type Pt } from './shared';

/** The section of the bank, [z, y] from the outer toe over to the inner. The town planner's earthwork uses the same. */
export const BANK: Pt[] = [[6, 0], [-1, 6], [-5, 6], [-12, 0]];
/** The bank as raised and widened about AD 90. */
export const BANK_90: Pt[] = [[6, 0], [-1, 7.5], [-6, 7.5], [-14, 0]];

const GAP = 2.4; // half the road between the revetments
const TX = 4.55; // the middle of each tower
const TW = 4.1, TD = 4.4, TZ = 3.0; // a tower's plan and the z of its middle
const FL = 5.6; // the gallery floor

/** A barrel roof along z with a horseshoe gable at each end, on posts' heads. */
function barrel(b: Builder, x: number, y: number, z: number, w: number, d: number, roof: number, trim: number) {
  const prof: Pt[] = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    const px = Math.cos(a) * (w / 2) * (1 + 0.06 * Math.sin(a)), py = Math.sin(a) * w * 0.46 + (i === n / 2 ? w * 0.09 : 0);
    prof.push([px, py]);
  }
  const inner: Pt[] = prof.map(([px, py]) => [px * 0.86, py * 0.84]);
  b.extrude([...prof, ...inner.slice().reverse()], d, roof, { at: [x, y, z], ...NJ });
  // the gable: a lighter rib along the edge, and a boarded face set back in its shade
  for (const s of [1, -1]) {
    b.extrude([...prof.map(([px, py]) => [px * 1.05, py * 1.05] as Pt), ...inner.map(([px, py]) => [px * 1.04, py * 1.04] as Pt).reverse()], 0.16, trim, { at: [x, y, z + s * (d / 2 + 0.06)], ...NJ });
    b.extrude(inner, 0.08, tint(trim, -0.16), { at: [x, y, z + s * (d / 2 - 0.45)], ...NJ });
    for (const k of [-0.22, 0, 0.22]) b.box(0.1, w * 0.34, 0.12, trim, { at: [x + k * w, y, z + s * (d / 2 - 0.38)], ...NJ });
    b.box(w * 0.98, 0.16, 0.16, trim, { at: [x, y - 0.02, z + s * (d / 2 - 0.3)], ...NJ });
  }
  for (const k of [-0.36, 0, 0.36]) b.cone(0.16, 0.6, trim, { at: [x, y + w * 0.54, z + k * d], segs: 5, ...NJ });
}

/** A post and rail fence round the outer edge of a gallery w x d: uprights with three rails, as on the reliefs. */
function rail(b: Builder, x: number, y: number, z: number, w: number, d: number, color: number, sides: string[]) {
  const T = new Bag();
  const id = (px: number, py: number, pz: number): [number, number, number] => [x + px, y + py, z + pz];
  const run = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.62), alongX = Math.abs(x1 - x0) > 0.01;
    for (let i = 0; i <= n; i++) {
      const px = x0 + ((x1 - x0) * i) / n, pz = z0 + ((z1 - z0) * i) / n;
      T.box(id, px - 0.055, px + 0.055, 0, 0.95, pz - 0.055, pz + 0.055);
    }
    for (const [yy, hh] of [[0.2, 0.13], [0.45, 0.13], [0.7, 0.13], [0.93, 0.15]] as Pt[]) {
      const t = yy > 0.9 ? 0.09 : 0.03;
      if (alongX) T.box(id, Math.min(x0, x1) - t, Math.max(x0, x1) + t, yy, yy + hh, z0 - t, z0 + t);
      else T.box(id, x0 - t, x0 + t, yy, yy + hh, Math.min(z0, z1) - t, Math.max(z0, z1) + t);
    }
  };
  const X = w / 2, Z = d / 2;
  if (sides.includes('+z')) run(-X, Z, X, Z);
  if (sides.includes('-z')) run(-X, -Z, X, -Z);
  if (sides.includes('+x')) run(X, -Z, X, Z);
  if (sides.includes('-x')) run(-X, -Z, -X, Z);
  T.add(b, color);
}

export const mudRampart: BuildingDef = {
  id: 'mud-rampart',
  name: 'Mud rampart and timber gate',
  style: 'Mauryan town defences',
  date: 'c. 300 BC',
  summary:
    'By about the third century BC the town had shut itself in on the landward side behind an enormous bank of earth, curved like a crescent round more than three square kilometres, with the river as its other wall. ' +
    'The bank is real. At Mathura it is called the Dhulkot, the fort of dust, parts of it still stand, and excavators cut through it in the 1970s. ' +
    'The gate in it is a reconstruction: no gate has been found, and this one follows the city gates carved in stone at Sanchi in the first century BC, which show timber towers with railed galleries under rounded roofs. ' +
    'The bank was not kept up without a break. By about 100 BC it had lost its use and people were building over its inner foot; in the first century AD, under the Sakas and Kushans, it was brought back and enlarged.',
  materials: ['rammed earth mixed with kankar (lime nodules)', 'sal and other hardwood timber', 'thatch', 'iron nails', 'mud plaster'],
  modelledOn:
    'The bank: the Dhulkot of Mathura, cut through for the Archaeological Survey from 1973 by M. C. Joshi and others (Indian Archaeology 1973-74 and 1974-75), who found the first phase still up to 6.45 m high, with a pronounced slope on the outside. The gate: the cities carved on the gateways of the Great Stupa at Sanchi. The ditch, the palisade and all sizes of the gate are assumed.',
  influences: ['persian-stone'],
  lookFor: [
    { label: 'Earth rampart', note: 'Compact layers of earth and lime nodules, six metres high and eighteen wide at the foot. One cutting at Mathura found the real bank, after later enlargement, some 30 m wide. Only its size makes it strong.', at: [11, 3.6, 2.2] },
    { label: 'Barrel roof and horseshoe gable', note: 'Thatch laid over bent timber ribs ends in a gable shaped like a horseshoe. Cave temples and stone shrines copied that arch in rock for the next eight hundred years.', at: [TX, 10.2, TZ + 2.9] },
    { label: 'Railed gallery', note: 'A fence of posts and cross-rails guards the archers’ platform. The same fence, cut in stone, goes round the stupas.', at: [-TX, 6.1, TZ + 2.9] },
    { label: 'Ditch and log bridge', note: 'The hollow left by digging earth for the bank. A few logs carry the road over it and could be pulled away.', at: [2.6, 0.2, 10.2] },
    { label: 'Palisade', note: 'Sharpened tree trunks along the outer edge of the crest gave the defenders cover. Wood rots, so this part is a guess.', at: [-12.5, 7.6, -1.3] },
  ],
  revisions: [
    { year: -100, note: 'By about 100 BC the bank had lost its use as a defence: the excavators found ash and then mud and brick building laid over its inner face. The model shows the palisade and doors gone, one tower fallen in, and a house against the slope.' },
    { year: 90, note: 'Under the Sakas and Kushans, early in the Christian era, the rampart is revived and enlarged. The model raises it to 7.5 m, widens it, and rebuilds the gate towers in large fired brick with stone railings and tiled roofs; the new gate is a guess, the enlarged bank is not.' },
  ],
  build(b) {
    const old = b.since(-100) && !b.since(90);
    const late = b.since(90);
    const sec = late ? BANK_90 : BANK;
    const X = 18;
    const wood = P.oakDark, pale = mix(P.oakDark, P.wattle, 0.45);

    // ---- the ditch, and the log bridge over it
    b.trench(-X, X, 7, 13.4, 2.4, { slope: 2.2, color: mix(P.mud, P.earth, 0.4) });
    road(b, 2.0, 5.2, 6.8, DUST, 0.05);
    road(b, 2.1, -14, 5.2, DUST);
    b.sym((s) => {
      for (const z of [8.9, 11.4]) b.cyl(0.17, 2.4, pale, { at: [s * 1.6, -2.45, z], segs: 6, ...NJ });
      b.log(0.17, 7.6, pale, { at: [s * 1.6, -0.36, 10.2], axis: 'z', segs: 6, ...NJ });
    });
    b.log(0.16, 7.6, pale, { at: [0, -0.34, 10.2], axis: 'z', segs: 6, ...NJ });
    for (const z of [8.9, 11.4]) b.log(0.13, 4.0, pale, { at: [0, -0.62, z], segs: 6, ...NJ });
    for (let i = 0; i < 24; i++) b.log(0.1, 4.3, tint(pale, ((i * 5) % 4) * 0.02 - 0.03), { at: [((i * 3) % 5) * 0.05 - 0.1, -0.04, 6.62 + i * 0.311], segs: 5, ...NJ });
    b.deck(4.2, 7.5, 0.16, { at: [0, 0, 10.2] });

    // ---- the bank: two lengths, cut square at the gate and running on past the plot at both ends
    const earth = mix(P.mudWall, P.earth, 0.35);
    const green = mix(earth, P.grassDry, late ? 0.2 : old ? 0.7 : 0.4);
    const crest = sec[1][1];
    b.sym((s) => {
      const T = new Bag();
      prismX(T, s * GAP, s * X, sec);
      b.solid(() => T.add(b, green));
      // the beaten walk along the top, and streaks of bare earth washed down by the rains
      b.solid(() => b.box(X - GAP, 0.05, 2.6, DUST, { at: [(s * (X + GAP)) / 2, crest, -3.4], ...NJ }));
    });
    const W = new Bag();
    for (const [zA, yA, zB, yB] of [[sec[0][0], 0, sec[1][0], crest], [sec[3][0], 0, sec[2][0], crest]]) {
      const out = zA > zB ? 1 : -1;
      for (let i = 0; i < 22; i++) {
        const s = i % 2 ? 1 : -1, x = s * b.range(out > 0 ? 7.4 : 3.4, 17.2), w = b.range(0.15, 0.4), t0 = b.range(0.02, 0.25), t1 = b.range(0.6, 0.97);
        const p = (t: number): [number, number] => [yA + (yB - yA) * t + 0.035, zA + (zB - zA) * t + out * 0.035];
        const [y0, z0] = p(t0), [y1, z1] = p(t1);
        W.tri([x - w, y0, z0], [x + w, y0, z0], [x + b.range(-0.3, 0.3), y1, z1]);
      }
    }
    b.solid(() => W.add(b, mix(green, earth, 0.45)));

    // ---- the cut ends held up by walls of logs (later of brick), with posts
    const facing = late ? P.kushanBrick : pale;
    b.sym((s) => {
      const R = new Bag();
      prismX(R, s * GAP, s * (GAP + 0.24), sec.map(([z, y]) => [z * (z > 0 ? 1.0 : 1.0), y > 0 ? y + 0.12 : 0] as Pt));
      R.add(b, facing);
      const L = new Bag();
      const lines = late ? 9 : 14;
      for (let i = 0; i < lines; i++) {
        const y = 0.12 + (i * crest) / lines, k = y / crest;
        const z0 = sec[0][0] + (sec[1][0] - sec[0][0]) * k - 0.2, z1 = sec[3][0] + (sec[2][0] - sec[3][0]) * k + 0.2;
        L.box((x, yy, z) => [x, yy, z], Math.min(s * (GAP - 0.05), s * GAP), Math.max(s * (GAP - 0.05), s * GAP), y, y + (late ? 0.1 : 0.2), z1, z0);
      }
      L.add(b, tint(facing, -0.05));
      if (!late) for (const z of [-10.4, -7.8, -5.2, -2.6, 0]) {
        const y = z < sec[2][0] ? ((z - sec[3][0]) / (sec[2][0] - sec[3][0])) * crest : crest;
        if (y > 0.8) b.cyl(0.15, y + 0.25, wood, { at: [s * (GAP - 0.17), 0, z], segs: 6, ...NJ });
      }
    });

    // ---- the towers
    const [sal, body] = late ? [P.oakDark, P.kushanBrick] : [wood, tint(P.gobarPlaster, -0.03)];
    b.sym((s) => {
      const x = s * TX;
      const fallen = old && s < 0;
      if (fallen) {
        // stumps, and a slump of plaster and timber
        b.box(TW, 2.3, TD, tint(body, -0.04), { at: [x, 0, TZ] });
        for (const [dx, dz, h] of [[-1.9, 2.1, 5.2], [1.9, 2.1, 3.4], [-1.9, -2.1, 6.3], [1.9, -2.1, 4.4]]) b.box(0.3, h, 0.3, sal, { at: [x + dx, 0, TZ + dz], ...NJ });
        for (let i = 0; i < 6; i++) b.beam([x - 1.6 + i * 0.6, 2.3, TZ - 1.4 + (i % 3)], [x - 1.0 + i * 0.4, 3.0 + (i % 2) * 0.8, TZ + 1.2 - (i % 2) * 2], 0.16, 0.16, sal, NJ);
        b.blob(1.5, P.thatch, { at: [x, 2.4, TZ], stretch: [1.2, 0.5, 1.2], detail: 0, ...NJ });
        return;
      }
      // the lower part: a solid block battered a little, plastered over a timber frame, later all brick
      b.box(TW, FL, TD, body, { at: [x, 0, TZ] });
      const frame = late ? tint(P.kushanBrick, 0.05) : sal;
      if (late) {
        for (const y of [0, 1.9, 3.8]) b.box(TW + 0.16, y ? 0.22 : 0.9, TD + 0.16, frame, { at: [x, y, TZ], ...NJ });
      } else {
        for (const dx of [-1, 1]) for (const dz of [-1, 1]) b.box(0.32, FL, 0.32, frame, { at: [x + dx * (TW / 2 - 0.08), 0, TZ + dz * (TD / 2 - 0.08)], ...NJ });
        for (const y of [0.1, 1.9, 3.7]) b.box(TW + 0.12, 0.24, TD + 0.12, frame, { at: [x, y, TZ], ...NJ });
      }
      // slits, flat-headed
      for (const y of [2.55, 4.35]) for (const dx of [-0.9, 0.9]) b.panel(0.28, 0.9, P.black, { at: [x + dx, y, TZ + TD / 2], facing: '+z' });
      b.panel(0.28, 0.9, P.black, { at: [x + (s * TW) / 2, 4.35, TZ + 0.8], facing: s > 0 ? '+x' : '-x' });
      // the gallery: a floor on beam ends, its railing, posts and the barrel roof
      const gw = TW + 1.1, gd = TD + 1.1;
      for (let i = 0; i < 6; i++) b.box(0.18, 0.2, gd + 0.2, sal, { at: [x + (i - 2.5) * 0.92, FL, TZ], ...NJ });
      b.box(gw, 0.14, gd, late ? P.mathuraSpotted : pale, { at: [x, FL + 0.2, TZ], ...NJ });
      const f = FL + 0.34;
      rail(b, x, f, TZ, gw - 0.16, gd - 0.16, late ? P.mathuraSpotted : pale, old ? ['-z', '+x'] : ['+z', '-z', s > 0 ? '+x' : '-x']);
      const cw = TW - 0.7, cd = TD - 0.7;
      for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) if (dx || dz) b.box(0.2, 2.35, 0.2, sal, { at: [x + dx * (cw / 2), f, TZ + dz * (cd / 2)], ...NJ });
      b.box(cw * 0.62, 2.1, cd * 0.62, late ? P.kushanBrick : tint(body, -0.02), { at: [x, f, TZ], ...NJ });
      b.panel(0.75, 1.75, P.black, { at: [x, f, TZ + cd * 0.31], facing: '+z' });
      b.panel(0.75, 1.75, P.black, { at: [x, f, TZ - cd * 0.31], facing: '-z' });
      b.box(cw + 0.5, 0.2, cd + 0.5, sal, { at: [x, f + 2.3, TZ], ...NJ });
      barrel(b, x, f + 2.45, TZ, cw + 1.15, cd + 1.5, late ? P.khaprail : tint(P.thatch, old ? -0.12 : 0), late ? P.mathuraSpotted : pale);
    });

    // ---- the gallery that joins the towers over the road, and the beam it stands on
    const o2 = GAP + 0.1;
    if (!old) {
      for (const dz of [-1.7, 0, 1.7]) b.box(o2 * 2 + 0.6, 0.36, 0.34, sal, { at: [0, FL - 0.36, TZ + dz], ...NJ });
      b.box(o2 * 2, 0.14, TD + 1.1, late ? P.mathuraSpotted : pale, { at: [0, FL + 0.2, TZ], ...NJ });
      b.box(o2 * 2, 0.2, 0.2, sal, { at: [0, FL, TZ + 2.4], ...NJ });
      b.box(o2 * 2, 0.2, 0.2, sal, { at: [0, FL, TZ - 2.4], ...NJ });
      rail(b, 0, FL + 0.34, TZ, 3.9, TD + 0.94, late ? P.mathuraSpotted : pale, ['+z', '-z']);
    }
    // the door frame: two great posts and a lintel at the front of the passage, and the leaves standing open
    b.sym((s) => {
      b.box(0.42, FL - 0.36, 0.42, sal, { at: [s * (GAP - 0.2), 0, TZ + 1.7], ...NJ });
      b.box(0.36, FL - 0.36, 0.36, sal, { at: [s * (GAP - 0.17), 0, TZ - 1.7], ...NJ });
      if (!old) openLeaf(b, s * (GAP - 0.38), TZ - 0.75, TZ + 1.45, 3.9, -s, tint(wood, 0.04), { studs: P.iron });
    });
    b.box(GAP * 2 + 0.4, 0.44, 0.44, sal, { at: [0, 4.3, TZ + 1.7], ...NJ });

    // ---- palisade on the crest, with a rail inside
    const S = new Bag();
    b.sym((s) => {
      const n = 41;
      for (let i = 0; i < n; i++) {
        const x = s * (GAP + 0.45 + (i * (X - GAP - 0.6)) / (n - 1));
        const h = b.range(1.55, 1.85), lx = b.range(-0.05, 0.05);
        if (old) {
          if (i % 9 === 4) pole(S, x, -1.35, crest - 0.3, crest + h * 0.7, 0.13, [lx * 10, 0.35]);
        } else pole(S, x, -1.35, crest - 0.3, crest + h, 0.155, [lx, 0]);
      }
      if (!old) b.box(X - GAP - 0.3, 0.14, 0.1, pale, { at: [(s * (X + GAP + 0.3)) / 2, crest + 1.0, -1.58], ...NJ });
    });
    S.add(b, pale);

    // ---- log steps up the inside of the bank
    const run = sec[2][0] - sec[3][0];
    for (let i = 0; i < 20; i++) {
      const t = (i + 0.5) / 20;
      b.box(1.5, 0.2, 0.4, late ? P.kushanBrick : pale, { at: [6.6, crest * t - 0.02, sec[3][0] + run * t], ...NJ });
    }
    if (old) {
      // a mud house built against the disused slope
      b.group({ at: [-9.2, 0, -11.4] }, () => {
        b.box(5.4, 2.5, 3.6, P.mudWall);
        b.panel(0.9, 1.8, P.black, { at: [-1.2, 0.05, -1.8], facing: '-z' });
        b.panel(0.5, 0.5, P.black, { at: [1.3, 1.3, -1.8], facing: '-z' });
        b.gable(5.4, 3.6, 1.3, P.khaprail, { at: [0, 2.5, 0], overhang: 0.4, wall: P.mudWall, thick: 0.14 });
        b.cyl(0.35, 0.7, P.terracotta, { at: [0.2, 0, -2.2], rTop: 0.22, segs: 8, ...NJ });
      });
    } else {
      torch(b, [2.05, 2.6, TZ + 1.98], [0, 1], [1.7, 0.05, TZ + 3.0]);
      torch(b, [-2.05, 2.6, TZ - 1.9], [0, -1], [-1.7, 0.05, TZ - 3.0]);
    }

    // ---- walking: the bank and the towers are solid, the road is clear
    b.sym((s) => {
      b.collider(X - GAP, sec[0][0] - sec[3][0] - 2, { at: [(s * (X + GAP)) / 2, 0, (sec[0][0] + sec[3][0]) / 2] });
    });
  },
};
