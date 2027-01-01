import { P, car, cow, handPump, linspace, mix, roofTank, templeFlag, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { arches, corbels, crest, door, flatArch, flatRect, gardenTree, kiosk, lattice, lozenges, niche, oilLamp, pairs, parapet, pots, quad, range, rect, slab, solid, stairHead, well } from './shared';

/** A covered balcony (jharokha) under a small curved roof: `at` is the middle of its floor, on the wall face, facing +Z. */
function oriel(b: Builder, at: [number, number, number], w: number, h: number, d: number, stone: number, light: number, dark: number, pattern: number) {
  b.group({ at }, () => {
    // the bowl beneath, carved in stages like an open flower
    for (const [f, y, t] of [[0.3, -1.15, 0.3], [0.52, -0.85, 0.3], [0.74, -0.55, 0.28], [0.92, -0.27, 0.27]] as const) b.box(w * f, t, d * f, f === 0.52 || f === 0.92 ? stone : light, { at: [0, y, (d * f) / 2] });
    b.box(w + 0.2, 0.16, d + 0.1, light, { at: [0, 0, d / 2] });
    b.box(w - 0.3, h, d - 0.35, dark, { at: [0, 0.16, d / 2 - 0.17], jitter: false });
    arches(b, w, h, 3, w / 3 - 0.24, h * 0.86, 0.16, stone, [0, 0.16, d - 0.08], '+z', 'cusped', false);
    b.sym((s) => arches(b, d - 0.16, h, 1, d - 0.55, h * 0.86, 0.14, stone, [s * (w / 2 - 0.07), 0.16, d / 2 - 0.08], s > 0 ? '+x' : '-x', 'cusped', false));
    for (const i of [-1, 0, 1]) lattice(b, w / 3 - 0.1, h * 0.34, pattern + i, light, null, [(i * w) / 3, 0.16, d - 0.02], '+z', { n: 3, bar: 0.045 });
    pairs(b, linspace(4, -w / 2 + 0.06, w / 2 - 0.06), 0.16, d + 0.05, h * 0.62, 0.06, 0, light);
    b.chhajja(w, 0.5, light, { at: [0, h + 0.1, d / 2], d, spacing: 0, only: ['+z', '+x', '-x'] });
    b.banglaRoof(w, d, w * 0.32, light, { at: [0, h + 0.16, d / 2], overhang: 0.14, droop: w * 0.13, bow: w * 0.05, segs: 6, wall: stone, finials: 1 });
  });
}

export const sethHaveli: BuildingDef = {
  id: 'seth-haveli',
  name: 'Seth’s haveli',
  style: 'Braj stone-carving revival, under British rule',
  date: '1845',
  summary:
    'The town’s money now belongs to bankers and grain dealers (seths), and they spend it on the street. This front of buff sandstone is one of the richest things the local carvers ever made: a great arch two storeys high, shops let on either side of it, and balcony above balcony, each screen of pierced stone cut to its own pattern. ' +
    'Behind it the old order still holds, with a court for the counting-house first and a court for the family beyond. ' +
    'Splendour has moved from the garden to the shop front, because credit depends on being seen. Many such houses are now divided among heirs and falling into ruin, or have been pulled down for shops; in other towns a few have become hotels.',
  materials: ['carved buff sandstone', 'small bricks in lime mortar', 'pierced stone screens', 'painted plaster', 'timber doors', 'cement (from 1938)', 'concrete and steel shutters (from 2010)'],
  modelledOn:
    'The fronts on the main streets of Mathura as F. S. Growse described them in the 1870s and 1880s: carved stone with a grand central arch, arcades let as shops, balconies on corbels, tracery of “infinite variety” and painted eaves. The date is that of the house of Seth Lakhmi Chand, built in 1845 at a cost of 100,000 rupees, which he lists but does not describe. This is not a survey of that house; the height of the arch and the courts behind are the model’s own',
  influences: ['akbari-synthesis', 'art-deco'],
  revisions: [
    { year: 1938, note: 'The family has a motor car. A side wing goes up in brick and cement, with a rounded balcony over a car porch, in the rounded manner that has lately reached the big cities. Electric light is put in.' },
    { year: 1975, note: 'The house is divided among the heirs. A brick wall cuts the counting-house court in two, a private school rents one half, and arches on the front are bricked up to make rooms.' },
    { year: 2010, note: 'Steel shutters and printed signs fill the arcade. A concrete floor has been added on the roof at the back, with water tanks above it. No one can afford the stone, and no one heir can sell.' },
  ],
  lookFor: [
    { label: 'Great arch', note: 'It rises through two storeys, far taller than any cart needs. Its edge is cut into cusps, and the door proper stands well back in its shade.', at: [-2.5, 6.9, 22.1] },
    { label: 'Pierced screens', note: 'No two patterns side by side are alike. Growse says the masons drew the pattern on both faces of a slab, cut it half through from one, then turned it over and finished it from the other.', at: [6.75, 5.9, 21.9] },
    { label: 'Balconies on corbels', note: 'The upper storeys stand out over the street on carved brackets, giving shade below and a view for those behind the screens.', at: [-11.75, 4.3, 21.9] },
    { label: 'Painted eaves', note: 'The underside of the broad stone eaves is painted in bright bands, to be seen from the street by people looking up.', at: [11.4, 10.55, 22.6] },
    { label: 'Shops in the arcade', note: 'The owner let the ground floor to traders. The rent mattered, and so did a busy crowd at a banker’s door.', at: [8.2, 2.6, 21.0] },
  ],
  build(b) {
    const buff = b.pick([P.buffSandstone, tint(P.buffSandstone, 0.02), tint(P.buffSandstone, -0.02)]);
    const light = tint(buff, 0.06), deep = tint(buff, -0.08), dark = tint(buff, -0.5), shade = tint(buff, -0.36);
    const lime = P.limewashOld, party = mix(P.limewashOld, P.lakhauri, 0.35), roof = mix(P.dungFloor, P.limewashOld, 0.5);
    const paints = [P.sindoor, P.glazeTileGreen, P.marigold, P.glazeBlue];
    const cx = -2.5, x0 = -17.5, x1 = 12.5, zW = 20.6, zB = 21.75;
    const G = 4.2, F1 = 4.4, F2 = 7.95, T = 11.0, R = 7.6;

    // ---- the mass of the front range, with the passage through its middle
    slab(b, rect(x0, x1, -21.5, 21), 0, 0.1, mix(P.buffSandstone, P.kotaStone, 0.35));
    b.sym((s) => {
      const a = s > 0 ? rect(cx + 2, x1, 14, 19.3) : rect(x0, cx - 2, 14, 19.3);
      slab(b, a, 0, G, lime);
      solid(b, a);
      const u = s > 0 ? rect(cx + 2, x1, 14, zW) : rect(x0, cx - 2, 14, zW);
      slab(b, u, G, T - G, buff, { soffit: true });
      slab(b, s > 0 ? rect(cx + 2, cx + 3.5, 19.3, 21.2) : rect(cx - 3.5, cx - 2, 19.3, 21.2), 0, G, buff);
      solid(b, s > 0 ? rect(cx + 2, cx + 3.5, 19.3, 22) : rect(cx - 3.5, cx - 2, 19.3, 22));
    });
    slab(b, rect(cx - 2, cx + 2, 14, 18.6), 3.6, T - 3.6, lime, { soffit: true });
    slab(b, rect(cx - 2, cx + 2, 18.6, 21.9), F2 - 0.3, T - F2 + 0.3, buff, { soffit: true });
    slab(b, rect(x0 - 0.02, x1 + 0.02, 13.95, 14), 0, T, lime);
    slab(b, rect(x0 + 0.1, x1 - 0.1, 14.1, 21.6), T, 0.05, roof);
    parapet(b, rect(x0, x1, 14, 21.8), T, 0.8, buff, { t: 0.22, skip: ['+z'] });

    // ---- the two wings of the carved front: shops, and two storeys of balconies
    let pattern = b.rand() < 0.5 ? 0 : 3;
    b.sym((s) => {
      const wx = s > 0 ? cx + 9.25 : cx - 9.25, W = 11.5, bay = W / 4;
      const xs = linspace(4, wx - 1.5 * bay, wx + 1.5 * bay), ps = linspace(5, wx - W / 2 + 0.14, wx + W / 2 - 0.14);
      // shops: a raised floor, a deep arcade, timber fronts at the back of it
      slab(b, rect(wx - W / 2, wx + W / 2, 19.3, 21.7), 0, 0.5, deep);
      b.box(W - 1, 0.25, 0.4, light, { at: [wx, 0, 21.9] });
      arches(b, W, G - 0.5, 4, 2.15, 3.05, 0.5, buff, [wx, 0.5, 20.85], '+z', 'cusped', false);
      pairs(b, ps, 0.5, 21.17, 2.1, 0.1, 0, light);
      xs.forEach((x, i) => {
        flatRect(b, [x, 0.5, 19.3], '+z', 2.3, 2.9, i % 2 ? P.oakDark : tint(P.oakDark, 0.05));
        const goods = [P.marigold, P.sindoor, P.wheatGreen, P.glazeBlue, P.limewashOld, P.terracotta][(i + (s > 0 ? 3 : 0)) % 6];
        b.loose(() => b.box(1.7, 0.6, 0.6, goods, { at: [x, 0.5, 19.8] }));
      });
      // the frieze, then the balconies on their corbels
      lozenges(b, W, 0.34, 16, light, [wx, G - 0.42, 21.1]);
      corbels(b, ps, F1 - 0.12, 21.05, 0.85, 0.85, 0.2, light);
      for (const [y, h, openH, full] of [[F1, 3.1, 2.6, [0, 2]], [F2, 2.75, 2.25, [1, 3]]] as const) {
        slab(b, rect(wx - W / 2, wx + W / 2, zW, zB + 0.18), y - 0.15, 0.15, light, { soffit: true });
        lozenges(b, W, 0.15, 24, deep, [wx, y - 0.15, zB + 0.18]);
        arches(b, W, h, 4, 2.2, openH, 0.2, buff, [wx, y, zB - 0.1], '+z', 'cusped', false);
        b.sym((t) => slab(b, rect(wx + t * (W / 2 - 0.08) - 0.08, wx + t * (W / 2 - 0.08) + 0.08, zW, zB - 0.2), y, h, buff));
        slab(b, rect(wx - W / 2, wx + W / 2, zW, zB), y + h, 0.3, buff, { soffit: true });
        pairs(b, ps, y, zB + 0.07, openH * 0.72, 0.085, 0, light);
        xs.forEach((x, i) => {
          const all = (full as readonly number[]).includes(s > 0 ? i : 3 - i);
          lattice(b, 2.3, all ? openH : 0.85, pattern++, light, all ? shade : dark, [x, y, zB - 0.26], '+z', { n: all ? 5 : 6, bar: all ? 0.07 : 0.055 });
          if (!all) niche(b, [x, y, zW], '+z', 1.7, openH - 0.05, 1.05, openH - 0.4, light, i % 2 ? P.windowDark : dark, 'cusped');
        });
        // the broad eave and the paint beneath it
        const out = y === F1 ? 1.0 : 1.3, ey = y + h - 0.02;
        b.chhajja(W + 0.1, out, light, { at: [wx, ey, zB], spacing: 0, drop: out * 0.12 });
        const n = 14, ew = W / n;
        for (let i = 0; i < n; i++) {
          const a = wx - W / 2 + i * ew, c = a + ew, drop = out * 0.94 * 0.12 + 0.03;
          quad(b, [[a, ey - 0.03, zB], [c, ey - 0.03, zB], [c, ey - drop, zB + out * 0.94], [a, ey - drop, zB + out * 0.94]], paints[i % 4]);
        }
      }
      // the parapet of the front: carved, with a crest
      slab(b, rect(wx - W / 2, wx + W / 2, 21.55, 21.8), T, 0.75, buff);
      lozenges(b, W - 0.3, 0.5, 12, light, [wx, T + 0.12, 21.8]);
      crest(b, W, 0.36, 12, 0.16, light, [wx, T + 0.75, 21.68]);
      kiosk(b, [wx + s * (W / 2 - 1.1), T + 0.05, 20.5], 1.9, 2.9, buff, light);
    });

    // ---- the great arch
    b.archway(7.1, F2 - 0.3, buff, { at: [cx, 0, 21.6], shape: 'cusped', t: 0.8, open: 4.0, openH: 6.7, cusps: 9, frame: light, spandrel: deep, surround: light, boss: light });
    b.sym((s) => {
      // flower-vase panels, one above another, on the piers
      for (const y of [0.8, 2.5, 4.2]) {
        b.panel(0.95, 1.45, light, { at: [cx + s * 2.9, y, 22.0], depth: 0.06 });
        lozenges(b, 0.62, 1.05, 1, buff, [cx + s * 2.9, y + 0.2, 22.06]);
      }
      pairs(b, [cx + s * 2.12, cx + s * 3.46], 0, 22.1, 5.2, 0.13, 0, light);
      b.box(0.12, 3.1, 1.7, P.oakDark, { at: [cx + s * 1.6, 0.1, 17.6] });
      oilLamp(b, [cx + s * 2.75, 2.35, 22.15], 3);
    });
    slab(b, rect(cx - 2, cx + 2, 18.6, 18.75), 3.6, 4.2, buff);
    b.archway(4.0, 3.9, light, { at: [cx, 0, 18.75], shape: 'cusped', t: 0.24, open: 2.7, openH: 3.2, spandrel: deep });
    lattice(b, 2.9, 1.7, 7, light, P.windowDark, [cx, 4.7, 18.75], '+z', { n: 6, bar: 0.07 });
    b.box(4.4, 0.18, 0.9, light, { at: [cx, 0, 22.3] });
    slab(b, rect(cx - 3.55, cx + 3.55, 21.7, 22.05), F2 - 0.3, 0.3, light, { soffit: true });
    lozenges(b, 7.1, 0.26, 12, buff, [cx, F2 - 0.28, 22.05]);
    slab(b, rect(cx - 3.5, cx + 3.5, 20.6, 21.95), F2, T - F2, buff);
    b.sym((s) => {
      b.panel(1.0, 2.0, light, { at: [cx + s * 2.95, F2 + 0.35, 21.95], depth: 0.06 });
      lattice(b, 0.74, 1.7, s > 0 ? 6 : 3, light, shade, [cx + s * 2.95, F2 + 0.5, 22.0], '+z', { n: 3, bar: 0.05 });
    });
    oriel(b, [cx, F2 + 0.35, 21.95], 4.2, 2.15, 1.25, buff, light, dark, 4);
    slab(b, rect(cx - 3.5, cx + 3.5, 21.6, 21.95), T, 1.1, buff);
    lozenges(b, 6.6, 0.4, 9, light, [cx, T + 0.62, 21.95]);
    b.sym((s) => kiosk(b, [cx + s * 2.75, T + 0.6, 21.1], 1.5, 2.4, buff, light));

    // ---- behind the front: ranges of plastered brick round two courts
    const ix0 = -12.5, ix1 = 7.5;
    const opt = { roof, rail: 0.75 };
    range(b, rect(x0, ix0, -21.5, 14), 0, R, lime, opt);
    range(b, rect(ix1, x1, -21.5, 14), 0, R, lime, opt);
    range(b, rect(ix0, ix1, -21.5, -15), 0, R, lime, opt);
    b.sym((s) => solid(b, s > 0 ? rect(cx + 1.2, ix1, -1, 4) : rect(ix0, cx - 1.2, -1, 4)));
    range(b, rect(ix0, ix1, -1, 4), 0, R, lime, { ...opt, collide: false });
    slab(b, rect(x0 - 0.1, x0, -21.5, 14), 0, R + 0.75, party);
    slab(b, rect(x0 - 0.1, x0, 14, 20.6), 0, T + 0.8, party);
    slab(b, rect(x0, x1, -21.6, -21.5), 0, R + 0.75, party);
    for (const x of linspace(6, -15, 10)) b.panel(0.7, 1.0, P.windowDark, { at: [x, 4.9, -21.6], facing: '-z', depth: 0.03 });
    door(b, [4, 0, -21.6], '-z', 1.1, 2.0, buff);
    for (const [za, zb, rich] of [[4, 14, true], [-15, -1, false]] as const) {
      const zc = (za + zb) / 2, L = zb - za;
      const faces: [Facing, number, number, number, number][] = [['-z', cx, zb, 20, 5], ['+z', cx, za, 20, 5], ['+x', ix0, zc, L, 3], ['-x', ix1, zc, L, 3]];
      for (const [f, x, z, len, n] of faces) {
        b.group({ at: [x, 0, z], rotY: { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[f as '+z'] }, () => {
          const w = len / n;
          for (let i = 0; i < n; i++) {
            const u = -len / 2 + w * (i + 0.5);
            if (rich) niche(b, [u, 0.1, 0], '+z', w * 0.7, 3.2, w * 0.45, 2.6, buff, P.oakDark, 'cusped');
            else flatArch(b, [u, 0.1, 0], '+z', w * 0.45, 2.6, P.oakDark, 0.03);
            flatArch(b, [u, 4.0, 0], '+z', w * 0.42, 2.3, i % 2 ? P.windowDark : P.oakDark, 0.03, rich ? 'cusped' : 'pointed');
          }
          // the gallery: a stone floor on corbels, a rail, posts and an eave
          b.box(len, 0.16, 1.1, light, { at: [0, 3.75, 0.55] });
          b.box(len - 2.2, 0.65, 0.08, rich ? buff : P.glazeTileGreen, { at: [0, 3.9, 1.02] });
          for (const u of linspace(n + 1, -len / 2 + 1.1, len / 2 - 1.1).slice(1)) b.box(0.13, 2.9, 0.13, rich ? light : P.oak, { at: [u, 3.9, 1.0], jitter: false });
          b.chhajja(len, 1.35, light, { at: [0, R - 0.55, 0], spacing: 0 });
        });
      }
    }
    // the ways through on the axis
    flatArch(b, [cx, 0.1, 14], '-z', 2.6, 3.2, dark, 0.13, 'cusped');
    stairHead(b, [10, R + 0.05, 11.6], 2.4, 3, 2.1, lime, '-z');
    stairHead(b, [-15, R + 0.05, -12], 2.4, 3, 2.1, lime, '+z');
    stairHead(b, [5.5, T + 0.05, 16], 2.4, 2.6, 2.0, lime, '-z');

    // ---- the counting-house court, the family's court and its small shrine
    b.box(5.4, 0.45, 2.6, buff, { at: [cx, 0.1, 5.4] });
    b.box(5.0, 0.08, 2.2, P.white, { at: [cx, 0.55, 5.4] });
    b.box(0.7, 0.4, 0.4, P.oak, { at: [cx, 0.63, 5.7] });
    b.box(0.9, 1.1, 0.7, P.castIron, { at: [cx + 2.0, 0.6, 5.0] });
    pots(b, [-9.6, 0.1, 11.6], 5);
    b.box(2.6, 0.7, 2.6, light, { at: [-8.2, 0.1, -11.4] });
    kiosk(b, [-8.2, 0.8, -11.4], 2.2, 3.2, buff, P.white);
    b.box(0.8, 0.9, 0.8, P.sindoor, { at: [-8.2, 0.9, -11.6] });
    templeFlag(b, 4.6, [-7.1, 0.7, -12.5], { color: P.marigold, len: 0.9 });
    oilLamp(b, [-8.2, 1.9, -11.1], 2.2);
    b.box(0.8, 1.0, 0.8, light, { at: [cx, 0.1, -7.6] });
    b.lasting(() => b.blob(0.42, P.leaf, { at: [cx, 1.4, -7.6], detail: 0 }));
    well(b, [3.8, 0.1, -11.4], 0.8, buff);
    gardenTree(b, [3.6, 0.1, -4.6], 5, P.leaf);

    // ---- the lane at the side: a gate, a wall, stables at the end
    slab(b, rect(x1, 17.5, -21.5, 20.5), 0, 0.06, P.dungFloor);
    slab(b, rect(17.1, 17.5, -21.5, 21), 0, 3.0, party);
    solid(b, rect(17.1, 17.5, -21.5, 21));
    b.archway(5.0, 4.0, buff, { at: [15, 0, 20.8], shape: 'cusped', t: 0.4, open: 3.1, openH: 3.3, frame: light });
    crest(b, 5, 0.35, 5, 0.16, light, [15, 4.0, 20.8]);
    range(b, rect(x1, 17.1, -21.5, -11), 0, 3.3, party, { roof, rail: 0.3 });
    arches(b, 4.6, 3.0, 2, 1.7, 2.4, 0.2, lime, [14.8, 0.06, -10.95], '+z');
    b.sym((s) => flatRect(b, [14.8 + s * 1.15, 0.06, -11], '+z', 1.9, 2.5, P.oakDark, 0.02));
    for (const z of [-8, -3, 2, 6.5, 11, 17]) niche(b, [x1, 4.4, z], '+x', 1.5, 2.1, 0.95, 1.7, buff, P.windowDark, 'cusped');
    cow(b, [14.2, 0.06, -8.4], 0.7);

    // ---- 1938: the cement wing, its porch and its rounded balcony
    if (b.since(1938)) {
      const c = P.cementRender, cl = tint(P.cementRender, 0.08), q = { jitter: false };
      b.box(4.55, 7.0, 10.6, c, { at: [14.8, 0.06, 7.2], ...q });
      b.box(4.75, 0.25, 10.8, cl, { at: [14.8, 7.06, 7.2], ...q });
      b.box(4.5, 0.32, 4.4, cl, { at: [14.8, 3.3, 14.7], ...q });
      b.cyl(2.25, 0.32, cl, { at: [14.8, 3.3, 16.9], segs: 18, ...q });
      // the balcony wall bows forward over the porch, with three bands run round it
      for (const [y, h, r] of [[3.62, 0.26, 2.25], [3.94, 0.2, 2.25], [4.2, 0.24, 2.25]] as const) {
        b.cyl(r, h, y === 3.94 ? c : cl, { at: [14.8, y, 16.9], segs: 18, ...q });
        b.box(r * 2, h, 4.4, y === 3.94 ? c : cl, { at: [14.8, y, 14.7], ...q });
      }
      b.cyl(2.0, 0.02, P.cementPatch, { at: [14.8, 4.44, 16.9], segs: 18, ...q });
      b.box(4.0, 0.02, 4.3, P.cementPatch, { at: [14.8, 4.44, 14.7], ...q });
      b.sym((s) => b.cyl(0.2, 3.24, cl, { at: [14.8 + s * 1.65, 0.06, 17.7], segs: 10, ...q }));
      for (const u of [-1.35, 1.35]) b.panel(1.2, 1.7, P.windowDark, { at: [14.8 + u, 4.75, 12.5], depth: 0.04 });
      b.panel(1.0, 2.2, P.doorGreen, { at: [14.8, 4.45, 12.5], depth: 0.05 });
      b.box(4.4, 0.12, 0.7, cl, { at: [14.8, 6.55, 12.8], ...q });
      for (const y of [6.8, 6.95]) b.box(4.6, 0.06, 0.08, P.sindoor, { at: [14.8, y - 0.06, 12.54], ...q });
      b.panel(1.4, 2.3, P.doorGreen, { at: [14.8, 0.06, 12.5], depth: 0.05 });
      // no windows on the far side: a neighbour may build there
      car(b, 'thirties', P.castIron, [14.8, 0.06, 15.6], 0);
      b.sphere(0.14, P.windowLit, { at: [14.8, 3.1, 14.2], jitter: false });
      b.light([14.8, 0.1, 15.4], 4.5, 0xffd08a);
      b.sphere(0.16, P.windowLit, { at: [cx, 5.9, 20.2], jitter: false });
      b.light([cx, 0.1, 21.4], 5, 0xffd08a);
      b.light([cx, 0.1, 9], 5, 0xffd08a);
    }

    // ---- 1975: shares and tenants
    if (b.since(1975)) {
      const q = { jitter: false };
      b.box(0.24, 2.6, 8.7, P.brickRed, { at: [cx + 3.4, 0.1, 9.6], ...q });
      b.box(0.24, 2.2, 11.6, P.brickOrange, { at: [cx - 2.4, 0.1, -8.0], ...q });
      // arches of the front bricked up, one with a small window left in it
      for (const [x, y, h, p] of [[-13.19, F1, 2.6, 1], [-7.44, F2, 2.25, 0], [11.06, F2, 2.25, 1]] as const) {
        b.box(2.2, h, 0.1, p ? P.brickRed : P.distemperBlue, { at: [x, y, zB - 0.12], ...q });
        b.box(0.9, 1.0, 0.04, P.windowDark, { at: [x, y + 0.9, zB - 0.05], ...q });
      }
      // the school in the wide half of the court: benches, a painted wall, a board
      b.box(7.4, 1.3, 0.05, P.distemperBlue, { at: [-8.5, 0.1, 4.14], ...q });
      b.box(2.6, 1.2, 0.08, 0x2b3a34, { at: [-8.5, 1.3, 4.2], ...q });
      for (const y of [2.2, 1.95, 1.7]) b.box(1.8 - (2.2 - y), 0.05, 0.02, P.white, { at: [-8.7, y, 4.29], ...q });
      b.loose(() => {
        for (const z of [6.4, 7.6, 8.8]) b.sym((s) => b.box(2.2, 0.45, 0.35, P.oak, { at: [-8.5 + s * 1.4, 0.1, z], ...q }));
      });
      b.box(3.9, 0.9, 0.06, P.marigold, { at: [cx, 3.6, 21.6], ...q });
      for (const [y, w] of [[4.12, 2.8], [3.82, 2.0]]) b.box(w, 0.12, 0.02, P.sindoor, { at: [cx, y, 21.64], ...q });
      // lean-to kitchens and washing in the family court and on the roofs
      b.box(3.0, 2.3, 2.4, P.brickOrange, { at: [-0.4, 0.1, -13.7], ...q });
      b.box(3.3, 0.07, 2.8, P.tinRoof, { at: [-0.4, 2.45, -13.6], rot: [0.08, 0, 0], ...q });
      const cloths = [P.sindoor, P.marigold, P.white, P.glazeBlue, P.glazeTileGreen];
      b.loose(() => {
        for (const [x, y, z] of [[1.4, 1.2, -8.6], [-15, R + 0.75, 2], [10, R + 0.75, -6]] as const) {
          b.box(0.02, 0.02, 5.2, P.castIron, { at: [x, y + 1.1, z], ...q });
          for (let i = 0; i < 4; i++) b.box(0.03, 0.95, 0.9, cloths[(i + Math.round(y)) % 5], { at: [x, y + 0.15, z - 1.9 + i * 1.25], ...q });
        }
      });
      handPump(b, [5.6, 0.1, 8.2], 0.4);
      for (const x of [-9, 6.5]) {
        b.box(0.05, 2.4, 0.05, P.steel, { at: [x, T + 0.05, 17], ...q });
        for (const y of [1.7, 2.0, 2.3]) b.box(1.1 - y * 0.2, 0.03, 0.03, P.steel, { at: [x, T + y, 17], ...q });
      }
      b.box(1.2, 0.06, 0.08, P.windowLit, { at: [-8.5, 3.2, 4.2], ...q });
      b.light([-8.5, 0.1, 6.5], 5, 0xdfeaff);
    }

    // ---- 2010: shutters, signs, the concrete floor and the tanks
    if (b.since(2010)) {
      const q = { jitter: false };
      const signs = [P.sindoor, P.totanBlue, P.marigold, P.glazeTileGreen, P.white, P.shinkansenBlue, P.sindoor, P.marigold];
      let k = 0;
      b.sym((s) => {
        const wx = cx + s * 9.25;
        for (const x of linspace(4, wx - 4.3125, wx + 4.3125)) {
          const open = k === 1 || k === 4 || k === 6;
          b.box(2.4, open ? 0.7 : 3.0, 0.1, k % 3 ? P.tinRoof : P.steelRoofBlue, { at: [x, open ? 2.8 : 0.5, 20.5], ...q });
          if (!open) for (const y of [1.0, 1.5, 2.0, 2.5]) b.box(2.4, 0.04, 0.03, P.steel, { at: [x, y, 20.56], ...q });
          else {
            b.box(1.9, 0.08, 0.1, P.windowLit, { at: [x, 2.7, 20.3], ...q });
            b.light([x, 0.5, 21.2], 3.2, 0xe8f0ff);
          }
          b.box(2.7, 0.62, 0.1, signs[k], { at: [x, 3.55, 21.3], ...q });
          b.box(1.7, 0.16, 0.02, signs[k] === P.white ? P.sindoor : P.white, { at: [x - 0.25, 3.84, 21.36], ...q });
          b.box(1.1, 0.08, 0.02, signs[k] === P.white ? P.castIron : P.white, { at: [x - 0.25, 3.66, 21.36], ...q });
          k++;
        }
      });
      // the raw concrete storey over the back range, its bars left standing for another
      const cz = -18.25, y = R + 0.05;
      b.box(18, 3.0, 5.6, P.concrete, { at: [cx + 1.6, y, cz], ...q });
      b.box(18.8, 0.18, 6.4, P.concreteDark, { at: [cx + 1.6, y + 3.0, cz], ...q });
      for (const x of linspace(5, -8.6, 6.8)) {
        b.panel(1.3, 1.3, P.windowDark, { at: [x, y + 1.0, cz + 2.8], depth: 0.03 });
        b.panel(1.3, 1.3, P.windowDark, { at: [x, y + 1.0, cz - 2.8], facing: '-z', depth: 0.03 });
        for (const z of [-2.5, 2.5]) b.box(0.3, 0.9, 0.3, P.concreteDark, { at: [x + 1.0, y + 3.18, cz + z], ...q });
      }
      for (const [x, z, c] of [[-6, -18.6, P.castIron], [-4.4, -18.6, P.castIron], [3.6, -17.4, P.totanBlue]] as const) roofTank(b, [x, y + 3.18, z], { color: c });
      roofTank(b, [10.5, R + 0.05, -9.5], { color: P.castIron });
      for (const [x, y1] of [[-10.3, F1 + 0.1], [5.3, F2 + 0.1]] as const) b.box(0.85, 0.6, 0.4, P.white, { at: [x, y1, zB + 0.35], ...q });
    }
  },
};
