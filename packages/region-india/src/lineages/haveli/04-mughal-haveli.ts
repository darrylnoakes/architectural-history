import { P, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { arches, door, flight, gardenTree, kiosk, niche, oilLamp, openRange, parapet, pots, range, rect, slab, solid, stairHead, well } from './shared';

/** Shallow sunk panels in rows, the usual face of Akbar's red sandstone walls. */
function panels(b: Builder, xs: number[], y: number, z: number, w: number, h: number, color: number, facing: '+z' | '-z' = '+z') {
  for (const x of xs) {
    b.panel(w, h, tint(color, 0.05), { at: [x, y, z], facing, depth: 0.05 });
    b.panel(w - 0.26, h - 0.26, tint(color, -0.05), { at: [x, y + 0.13, z], facing, depth: 0.07 });
  }
}

export const mughalHaveli: BuildingDef = {
  id: 'mughal-haveli',
  name: 'Mughal nobleman’s haveli and garden',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1600',
  summary:
    'The town now lies on the imperial road from Agra to Delhi, and a man of rank must keep a household to match. A gatehouse with a gallery for drums and pipes opens on the men’s court (mardana), where he receives in a raised hall. Behind it, past a wall that blocks the view, is the women’s court (zenana). ' +
    'Beyond both lies a garden in four parts, divided by raised walks and thin channels of water, with a pavilion of twelve openings (a baradari) at the end. ' +
    'The hall is built like timber, in posts, brackets and beams of red stone; the gate and the garden rooms have arches. Land held from the emperor could be taken back at death, and few such houses have survived.',
  materials: ['red sandstone', 'buff sandstone', 'thin bricks in lime mortar', 'burnished lime plaster (chunam)', 'painted dado', 'water raised by bullocks'],
  modelledOn:
    'No single house. The hall and its deep eaves follow the courtiers’ houses at Fatehpur Sikri (1570s); the garden follows the riverside gardens of Agra, where a pavilion stood at the water’s edge. The plan is reduced to fit one plot',
  influences: ['akbari-synthesis', 'charbagh', 'arch-and-dome'],
  lookFor: [
    { label: 'Drum gallery (naubat-khana)', note: 'Musicians played from the open room over the gate at fixed hours and when the master came or went. It was a mark of rank.', at: [0, 6.9, 23.1] },
    { label: 'Hall on bracket pillars', note: 'Square stone posts with spreading arms carry flat beams, a method taken straight from timber building and from older Indian halls.', at: [2.0, 4.6, 9.6] },
    { label: 'Stone eave (chhajja)', note: 'Thin sloping slabs reach out far enough to keep the hall in shade for most of the day.', at: [-5.6, 5.3, 10.6] },
    { label: 'Baffle wall', note: 'A short screen wall just inside the women’s court: a visitor at the door sees only this.', at: [10.2, 2.4, 1.9] },
    { label: 'Four-part garden (charbagh)', note: 'Water channels run down the middle of raised paved walks and cross at a tank. Beds lie lower, so that flowers and fruit trees are seen from above.', at: [0, 0.8, -12.4] },
    { label: 'Baradari', note: 'A pavilion with three openings on each side, twelve in all, and a kiosk at each corner of its roof. It catches the wind from every direction.', at: [0, 4.3, -15.9] },
  ],
  build(b) {
    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.02), tint(P.sikriRed, -0.02)]);
    const light = tint(red, 0.06), buff = P.buffSandstone, lime = P.chunam, brick = P.lakhauri;
    const roof = mix(P.dungFloor, P.limewashOld, 0.45), pave = mix(P.buffSandstone, P.sikriRed, 0.25);
    const water = mix(P.water, P.algaeGreen, 0.25);
    const party = mix(P.limewashOld, brick, 0.25);
    const H = 4.4, X = 17, xi = 11.6, zF = 22.4;

    // ---- the courts
    slab(b, rect(-X, X, -6, zF - 0.2), 0, 0.12, pave);

    // ---- street range: plastered brick, with the red gatehouse in its middle
    b.sym((s) => {
      range(b, s > 0 ? rect(4.6, X, 18, zF) : rect(-X, -4.6, 18, zF), 0, H, party, { roof, rail: 0.8, cap: red });
      slab(b, s > 0 ? rect(4.6, X + 0.03, zF, zF + 0.1) : rect(-X - 0.03, -4.6, zF, zF + 0.1), 0, 1.1, red);
      slab(b, s > 0 ? rect(4.6, X + 0.03, zF, zF + 0.12) : rect(-X - 0.03, -4.6, zF, zF + 0.12), H - 0.25, 0.22, red);
      // blind arches, and grilled openings high in the wall
      for (const x of [6.8, 9.8, 12.8, 15.4]) {
        niche(b, [s * x, 1.2, zF], '+z', 2.0, 2.7, 1.35, 2.3, light, tint(party, -0.05));
        if (x === 9.8 || x === 15.4) b.panel(0.6, 0.7, P.windowDark, { at: [s * x, 2.0, zF + 0.08], depth: 0.05 });
      }
      b.box(4.2, 0.55, 0.9, red, { at: [s * 8, 0, zF + 0.5] });
    });

    // ---- the gatehouse
    const zg = 23.2;
    b.archway(5.0, 5.0, red, { at: [0, 0, zg - 0.45], t: 0.9, open: 3.1, openH: 4.1, frame: light, spandrel: light, surround: buff, boss: P.makrana });
    b.archway(5.0, 5.0, red, { at: [0, 0, 17.6], facing: '-z', t: 0.6, open: 3.0, openH: 4.0, frame: light });
    b.sym((s) => {
      slab(b, s > 0 ? rect(2.5, 4.7, 17.3, zg) : rect(-4.7, -2.5, 17.3, zg), 0, 5.0, red);
      slab(b, s > 0 ? rect(1.6, 2.5, 17.9, zg - 0.9) : rect(-2.5, -1.6, 17.9, zg - 0.9), 0, 5.0, light);
      solid(b, s > 0 ? rect(1.55, 4.7, 17.3, zg) : rect(-4.7, -1.55, 17.3, zg));
      panels(b, [s * 3.6], 0.5, zg, 1.5, 1.6, red);
      panels(b, [s * 3.6], 2.4, zg, 1.5, 2.0, red);
      b.box(0.13, 3.2, 1.5, P.oakDark, { at: [s * 1.5, 0.12, 21.4] });
      oilLamp(b, [s * 2.05, 2.1, zg + 0.12], 3.2);
    });
    slab(b, rect(-4.7, 4.7, 17.3, zg), 4.7, 0.5, red, { soffit: true });
    // the drum gallery: an open storey of pillars with a stone rail and a deep eave
    const gy = 5.2;
    b.chhajja(9.4, 0.7, light, { at: [0, gy - 0.1, (17.3 + zg) / 2], d: zg - 17.3, only: ['+z', '-z'], spacing: 0 });
    b.bracketPillar(0.32, 2.5, red, { at: [0, gy, 0], xs: linspace(5, -4.35, 4.35), zs: [zg - 0.35], reach: 0.7, capH: 0.36, low: true });
    b.bracketPillar(0.32, 2.5, red, { at: [0, gy, 0], xs: linspace(5, -4.35, 4.35), zs: [17.65], reach: 0.7, capH: 0.36, low: true });
    b.box(3.6, 2.5, 2.2, lime, { at: [0, gy, 20.2] });
    b.panel(1.1, 1.9, P.oakDark, { at: [0, gy, 21.3] });
    b.sym((s) => b.cyl(0.42, 0.5, P.oakDark, { at: [s * 2.9, gy + 0.05, 21.9], rTop: 0.5, segs: 8 }));
    b.sym((s) => b.cyl(0.46, 0.05, P.limewashOld, { at: [s * 2.9, gy + 0.55, 21.9], segs: 8 }));
    for (const x of [-3.26, -1.09, 1.09, 3.26]) b.jali(1.8, 0.7, light, { at: [x, gy, zg - 0.3], pattern: 'diagonal', backing: null, cell: 0.32, border: 0 });
    slab(b, rect(-4.7, 4.7, 17.3, zg), gy + 2.5, 0.45, red, { soffit: true });
    b.chhajja(9.4, 0.85, light, { at: [0, gy + 2.85, (17.3 + zg) / 2], d: zg - 17.3, spacing: 0 });
    b.chhajja(9.4, 0.8, light, { at: [0, gy + 2.84, zg], spacing: 1.45, bracketH: 0.42 });
    parapet(b, rect(-4.6, 4.6, 17.4, zg - 0.1), gy + 2.95, 0.45, red, { t: 0.2 });
    b.sym((s) => b.chhatri(1.9, 3.0, red, { at: [s * 3.4, gy + 3.0, 21.9], domeColor: lime }));

    // ---- side ranges: single storey by the men's court, two storeys by the women's
    b.sym((s) => {
      range(b, s > 0 ? rect(xi, X, 5.5, 18) : rect(-X, -xi, 5.5, 18), 0, H, lime, { roof, rail: 0.8 });
      range(b, s > 0 ? rect(xi, X, -6, 5.5) : rect(-X, -xi, -6, 5.5), 0, 7.6, lime, { roof, rail: 0.9, cap: red });
      // the party walls: brick showing through old plaster, no openings
      slab(b, s > 0 ? rect(X, X + 0.12, 5.5, zF) : rect(-X - 0.12, -X, 5.5, zF), 0, H + 0.8, party);
      slab(b, s > 0 ? rect(X, X + 0.12, -6, 5.5) : rect(-X - 0.12, -X, -6, 5.5), 0, 8.5, party);
      const f = s > 0 ? '-x' : '+x';
      // rooms on the men's court
      slab(b, s > 0 ? rect(xi - 0.06, xi, 5.5, 18) : rect(-xi, -xi + 0.06, 5.5, 18), 0.12, 1.0, red);
      for (const z of [11.2, 13.9, 16.6]) niche(b, [s * xi, 0.12, z], f, 1.9, 3.1, 1.15, 2.3, light, P.oakDark);
      b.chhajja(8.2, 0.85, light, { at: [s * xi, H - 0.5, 13.9], facing: f, spacing: 0 });
      // rooms and gallery on the women's court
      for (const z of [-0.7, 2.6]) {
        niche(b, [s * xi, 0.12, z], f, 1.9, 3.0, 1.1, 2.2, light, P.oakDark);
        b.jali(1.2, 1.4, light, { at: [s * xi, 5.0, z], facing: f, pattern: 'diagonal', cell: 0.3 });
      }
      b.chhajja(8, 0.8, light, { at: [s * xi, 4.3, 1], facing: f, spacing: 0 });
      b.chhajja(8, 0.8, light, { at: [s * xi, 7.3, 1], facing: f, spacing: 0 });
      // windows of the upper rooms over the garden
      niche(b, [s * 14.3, 4.5, -6], '-z', 2.6, 2.6, 1.6, 2.1, light, P.windowDark);
      b.chhajja(4.6, 0.7, light, { at: [s * 14.3, 7.3, -6], facing: '-z', spacing: 0 });
    });

    // ---- the men's hall: on a plinth, five bays of posts and beams, with a room behind each end
    const Y = 0.9, hz0 = 5.6, hz1 = 10, hw = 8.2, hh = 4.0;
    b.box(17.4, Y, 5.4, red, { at: [0, 0, 7.8] });
    b.box(17.7, 0.16, 5.7, light, { at: [0, Y - 0.16, 7.8] });
    b.deck(17.4, 5.4, Y, { at: [0, 0, 7.8] });
    b.stairs(3.2, Y, 1.4, 4, light, { at: [0, 0.0, 11.2] });
    const xs = linspace(6, -7.7, 7.7);
    b.bracketPillar(0.38, hh, red, { at: [0, Y, 0], xs, zs: [hz1 - 0.3], reach: 0.85, capH: 0.55, low: true });
    b.bracketPillar(0.36, hh, red, { at: [0, Y, 0], xs: xs.slice(1, 5), zs: [hz1 - 2.3], reach: 0.8, capH: 0.5, low: true });
    slab(b, rect(-hw, hw, hz0, hz0 + 0.5), Y, hh, lime);
    solid(b, rect(-hw, hw, hz0, hz0 + 0.5));
    b.sym((s) => slab(b, s > 0 ? rect(hw - 0.4, hw, hz0, hz1 - 0.7) : rect(-hw, -hw + 0.4, hz0, hz1 - 0.7), Y, hh, lime));
    slab(b, rect(-hw + 0.4, hw - 0.4, hz0 + 0.5, hz0 + 0.56), Y, 1.0, P.glazeBlue);
    slab(b, rect(-hw + 0.4, hw - 0.4, hz0 + 0.5, hz0 + 0.58), Y + 1.0, 0.1, buff);
    for (const x of linspace(5, -6.16, 6.16)) niche(b, [x, Y + 0.02, hz0 + 0.56], '+z', 1.9, 3.0, 1.15, 2.4, tint(lime, -0.03), Math.abs(x) < 0.1 ? P.oakDark : tint(red, 0.12));
    b.box(16.4, 0.4, 0.42, light, { at: [0, Y + hh, hz1 - 0.3] });
    slab(b, rect(-hw, hw, hz0, hz1), Y + hh + 0.38, 0.3, red, { soffit: true });
    b.chhajja(16.4, 1.45, light, { at: [0, Y + hh + 0.4, (hz0 + hz1) / 2], d: hz1 - hz0, only: ['+z', '+x', '-x'], spacing: 3.1, bracketH: 0.4 });
    b.chhajja(16.4, 0.8, light, { at: [0, Y + hh + 0.4, hz0], facing: '-z', spacing: 0 });
    slab(b, rect(-hw + 0.1, hw - 0.1, hz0 + 0.1, hz1 - 0.1), Y + hh + 0.68, 0.06, roof);
    b.kangura(16.4, 0.55, red, { at: [0, Y + hh + 0.68, (hz0 + hz1) / 2], d: hz1 - hz0, only: ['+z'], spacing: 1.1 });
    b.sym((s) => kiosk(b, [s * 7.0, Y + hh + 0.7, 7.8], 1.7, 2.8, red, lime));
    b.box(3.4, 0.1, 2.0, P.sindoor, { at: [0, Y, 7.6] });
    b.log(0.2, 1.6, P.marigold, { at: [0, Y + 0.1, 6.9], segs: 8 });
    b.sym((s) => oilLamp(b, [s * 4.6, Y + 1.9, 9.95], 3, Y));

    // ---- walls joining hall and side ranges, a door through each, the baffle beyond
    b.sym((s) => {
      slab(b, s > 0 ? rect(hw + 0.6, xi, 5.7, 6.1) : rect(-xi, -hw - 0.6, 5.7, 6.1), 0, 3.6, lime);
      solid(b, s > 0 ? rect(hw + 0.6, xi, 5.7, 6.1) : rect(-xi, -hw - 0.6, 5.7, 6.1));
      door(b, [s * 10.3, 0.12, 6.1], '+z', 1.1, 2.0, light);
      door(b, [s * 10.3, 0.12, 5.7], '-z', 1.1, 2.0, light);
    });
    b.box(3.0, 2.3, 0.35, lime, { at: [10.0, 0, 2.2] });
    b.box(3.2, 0.14, 0.55, red, { at: [10.0, 2.3, 2.2] });
    b.collider(3, 0.4, { at: [10.0, 0, 2.2] });

    // ---- the women's court: an arched range towards the garden, a small tank, a bed swing's shade
    openRange(b, rect(-xi, xi, -6, -2.6), 0.12, H, lime, { roof, floor: pave, slabH: 0.4 });
    arches(b, xi * 2, H, 7, 2.3, 3.3, 0.4, lime, [0, 0.12, -2.8], '+z');
    b.chhajja(xi * 2, 0.9, light, { at: [0, H - 0.3, -2.6], spacing: 0 });
    parapet(b, rect(-xi, xi, -6, -2.6), H + 0.17, 0.75, lime, { cap: red, skip: ['+x', '-x'] });
    b.archway(3.4, 4.0, red, { at: [0, 0.12, -6.05], facing: '-z', t: 0.24, open: 1.7, openH: 3.0, blind: P.oakDark, frame: light, spandrel: light });
    for (const x of [-9, -6, 6, 9]) b.jali(1.3, 1.5, light, { at: [x, 1.4, -6], facing: '-z', pattern: x % 2 ? 'diagonal' : 'hex', cell: 0.45 });
    b.chhajja(xi * 2, 0.8, light, { at: [0, H - 0.2, -6], facing: '-z', spacing: 0 });
    b.box(3.4, 0.4, 3.4, buff, { at: [0, 0.12, 1.6] });
    b.box(2.6, 0.04, 2.6, water, { at: [0, 0.5, 1.6], mat: 'glass', jitter: false });
    gardenTree(b, [-6.6, 0.1, 1.4], 4.4);
    pots(b, [5.2, 0.12, 3.6], 5);
    flight(b, [-8.9, 0.12, 4.9], '-x', 1.0, 0.8, 0.8, light, 3);
    stairHead(b, [14.4, 7.65, 3.4], 2.4, 3.2, 2.1, lime, '-z');
    stairHead(b, [-14.4, 7.65, 3.4], 2.4, 3.2, 2.1, lime, '-z');
    b.sym((s) => kiosk(b, [s * 15.4, 7.65, -4.4], 1.9, 3.1, red, lime));

    // ---- the garden: walls, corner kiosks on the far side, beds, raised walks and channels
    const g0 = -23.2, g1 = -6, gm = -11.6, gw = 0.42;
    b.sym((s) => {
      const r = s > 0 ? rect(X - 0.5, X, g0, g1) : rect(-X, -X + 0.5, g0, g1);
      slab(b, r, 0, 3.0, party);
      slab(b, rect(r.x0 - 0.08, r.x1 + 0.08, r.z0, r.z1), 3.0, 0.16, red);
      solid(b, r);
      b.cyl(1.3, 3.2, red, { at: [s * (X - 1.1), 0, g0 + 1.1], segs: 8 });
      b.cyl(1.45, 0.16, light, { at: [s * (X - 1.1), 3.2, g0 + 1.1], segs: 8 });
      kiosk(b, [s * (X - 1.1), 3.36, g0 + 1.1], 1.9, 3.1, red, lime);
    });
    b.sym((s) => {
      const r = s > 0 ? rect(4.2, X - 1.8, g0, g0 + 0.4) : rect(-X + 1.8, -4.2, g0, g0 + 0.4);
      slab(b, r, 0, 1.3, red);
      solid(b, r);
      for (const x of linspace(4, 6, 13.6)) b.panel(1.7, 0.8, tint(red, -0.05), { at: [s * x, 0.25, g0], facing: '-z', depth: 0.04 });
    });
    slab(b, rect(-X + 0.5, X - 0.5, g0 + 0.2, g1), 0, 0.06, P.grass);
    const walk = (r: { x0: number; x1: number; z0: number; z1: number }) => {
      slab(b, r, 0, 0.42, red);
      slab(b, rect(r.x0 + 0.12, r.x1 - 0.12, r.z0 + 0.12, r.z1 - 0.12), 0.42, 0.03, buff);
    };
    // two broad walks that cross, each with water down its middle, and a tank where they meet
    for (const s of [1, -1]) {
      walk(s > 0 ? rect(0.35, 1.5, -15.8, g1) : rect(-1.5, -0.35, -15.8, g1));
      walk(s > 0 ? rect(1.5, X - 0.5, gm + 0.35, gm + 1.3) : rect(-X + 0.5, -1.5, gm + 0.35, gm + 1.3));
      walk(s > 0 ? rect(1.5, X - 0.5, gm - 1.3, gm - 0.35) : rect(-X + 0.5, -1.5, gm - 1.3, gm - 0.35));
    }
    const wet = { mat: 'glass' as const, jitter: false };
    b.box(gw + 0.4, 0.3, 9.7, water, { at: [0, 0, -10.9], ...wet });
    b.box((X - 0.5) * 2, 0.3, gw + 0.4, water, { at: [0, 0, gm], ...wet });
    b.box(4.6, 0.56, 4.6, red, { at: [0, 0, gm] });
    b.box(4.7, 0.1, 4.7, light, { at: [0, 0.5, gm] });
    b.box(3.7, 0.04, 3.7, water, { at: [0, 0.6, gm], ...wet });
    b.cyl(0.4, 0.3, buff, { at: [0, 0.62, gm], segs: 8 });
    b.loose(() => b.cone(0.09, 0.9, 0xe4f0f2, { at: [0, 0.9, gm], segs: 5 }));
    // the lower beds: flowers in blocks, orange trees and cypresses in rows
    for (const s of [1, -1]) {
      for (const [z0, z1] of [[-9.9, -6.5], [-22.2, -13.4]] as const) {
        const zc = (z0 + z1) / 2, d = z1 - z0;
        b.box(5.6, 0.22, d * 0.42, s * zc > 0 ? P.marigold : P.sindoor, { at: [s * 5.4, 0.05, zc] });
        b.lasting(() => {
          b.box(5.6, 0.2, d * 0.7, P.leafDark, { at: [s * 5.4, 0.04, zc] });
          b.box(4.4, 0.2, d * 0.7, P.leaf, { at: [s * 12.2, 0.04, zc] });
        });
        for (const x of [10.6, 13.6]) gardenTree(b, [s * x, 0, d > 5 ? zc + 1.9 : zc], 3.2);
        if (d > 5) for (const x of [10.6, 13.6]) gardenTree(b, [s * x, 0, zc - 2.2], 3.2);
      }
      b.lasting(() => {
        for (const z of [-14.8, -8.2]) b.lathe([[0.1, 0], [0.12, 0.5], [0.62, 1.2], [0.5, 2.6], [0, 4.6]], P.cypress, { at: [s * 2.35, 0, z], segs: 6 });
      });
    }

    // ---- the baradari at the end of the garden
    const bz = -19.4, by = 0.9, bw = 6.4;
    b.terrace(bw + 1.8, bw + 1.0, by, red, { at: [0, 0, bz], top: buff, stairs: [{ side: '+z', w: 2.0 }] });
    for (const [f, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x', 1, 0], ['-x', -1, 0]] as const) {
      arches(b, bw, 3.3, 3, 1.45, 2.6, 0.4, red, [dx * (bw / 2 - 0.2), by, bz + dz * (bw / 2 - 0.2)], f);
    }
    b.sym((s) => b.sym((t) => b.collider(1, 1, { at: [s * (bw / 2 - 0.4), 0, bz + t * (bw / 2 - 0.4)] })));
    b.box(bw, 0.3, bw, red, { at: [0, by + 3.3, bz] });
    b.chhajja(bw, 1.0, light, { at: [0, by + 3.4, bz], d: bw, spacing: 0 });
    b.box(bw - 0.2, 0.1, bw - 0.2, roof, { at: [0, by + 3.6, bz] });
    parapet(b, rect(-bw / 2, bw / 2, bz - bw / 2, bz + bw / 2), by + 3.6, 0.35, red, { t: 0.18 });
    b.sym((s) => b.sym((t) => kiosk(b, [s * (bw / 2 - 0.85), by + 3.7, bz + t * (bw / 2 - 0.85)], 1.45, 2.4, red, lime)));
    oilLamp(b, [0, by + 0.5, bz], 3.4, by);

    // ---- the well that fed the channels, in the service corner of the men's court
    well(b, [-8.6, 0.1, 14.6], 0.95, buff);
    gardenTree(b, [8.2, 0.1, 14.4], 5.6, P.leaf);
    b.box(1.9, 0.45, 1.9, red, { at: [8.2, 0, 14.4] });
  },
};
