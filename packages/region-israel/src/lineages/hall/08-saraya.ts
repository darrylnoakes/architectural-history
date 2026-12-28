import { P, car, coach, donkey, flagMast, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { Sheet, archRow, arched, pane, paving, quoins, rect, slab, wall, type Side, type V3 } from './shared';

export const saraya: BuildingDef = {
  id: 'saraya',
  name: 'Government house and clock tower',
  style: 'Late Ottoman official building',
  date: 'about 1902',
  summary:
    'The saraya is where the state sits: a governor of the lowest rank, the mudir, rules the sub-district from here in the name of the Ottoman sultan. Tax clerks, the land registry, the police and a small lock-up share the two floors. ' +
    'Texts: Ramla was the seat of a sub-district, a nahiye, under the governor of Jaffa, who answered to Jerusalem. ' +
    'Remains: no government house of this form is recorded at Ramla or Lydda, so building and clock are both supposed from larger towns. After 1917 British officials used the government offices of the towns they took over, and after 1948 Israeli ones did; the changes shown here follow that course.',
  materials: ['dressed limestone', 'iron beams and railings', 'red clay tiles shipped from Marseilles', 'painted wooden shutters', 'window glass'],
  modelledOn:
    'The New Saraya at Jaffa, built in 1897, reduced to about half and without its columned front. The tower follows the clock towers put up for the twenty-fifth year of Sultan Abdulhamid II, which fell in 1900 to 1901, at Jaffa, Acre, Haifa, Safed, Nablus and Jerusalem, and by some lists Nazareth. None is known at Ramla or Lydda',
  influences: ['marseilles-tiles', 'central-hall'],
  lookFor: [
    { label: 'Clock tower', note: 'Three stages of stone and a clock with four faces. Public clocks set office hours, trains and pay beside the call to prayer, which follows the sun.', at: [-11, 8.9, 10.5] },
    { label: 'Porch and balcony', note: 'Orders and news were read from the balcony to the people in the square. The three round arches are a fashion of the years around 1900.', at: [0, 5.6, 4.2] },
    { label: 'Blank panel', note: 'Here the sultan’s arms were carved on such buildings. The panel is left plain in every state of the model.', at: [0, 11.0, 1.35] },
    { label: 'Tall shuttered windows', note: 'Glass panes behind, louvred shutters in front, in even rows. The regular front was how the reformed state wished to look, from the Balkans to Yemen.', at: [8.6, 7.6, 1.15] },
    { label: 'Red tile roof', note: 'Flat interlocking tiles stamped in Marseilles came by ship to Jaffa from the 1870s. The older houses beside it have stone vaults.', at: [7, 12.2, -3.4] },
    { label: 'Lock-up', note: 'A low vault with a barred window at the back of the yard, for men held until they were tried or had paid.', at: [11.4, 2.2, -10.4] },
  ],
  revisions: [
    { year: 1918, note: 'British troops took the town in November 1917. By 1918 the house holds the offices of a British district officer, with a telephone wire and a painted notice board.' },
    { year: 1927, note: 'The earthquake of 11 July 1927 cracks the clock tower. Its top stage is taken down and the stump is capped; iron ties hold the corners of the house.' },
    { year: 1950, note: 'By 1950 it is an office of the Israeli municipality. In July 1948 Israeli forces took the town and most of its Arab inhabitants were expelled on the army’s order; the people at the counter are now chiefly Jewish immigrants, and the Arabs who stayed, at first under military government. The shutters are repainted and tube lights burn inside.' },
  ],
  build(b) {
    const brit = b.since(1918), quake = b.since(1927), muni = b.since(1950);
    const X = 12, Z0 = -13, Z1 = 1, PL = 0.6, F1 = 4.6, TOP = 9.8;
    const stone = mix(P.melekeLimestone, P.mizziLimestone, 0.35), trim = tint(P.melekeLimestone, 0.03), tile = P.marseillesTile, shutter = muni ? P.shutterBlueLevant : P.doorGreenLevant, iron = P.iron, wood = P.cedarBeam;
    const blk = { manner: 'block' as const, course: 0.45, stone: 0.95 };

    // ---- square and yard
    slab(b, rect(-17.6, 17.6, -14.6, 14.6), 0.02, 0.04, mix(P.paving, P.mudPlasterLevant, 0.5));
    paving(b, rect(-5, 5, 5.6, 14.6), 0.05, tint(P.melekeLimestone, -0.06), 1.4);

    // ---- the house: base, walls, bands
    slab(b, rect(-X - 0.15, X + 0.15, Z0 - 0.15, Z1 + 0.15), 0, PL, tint(stone, -0.05));
    wall(b, rect(-X, X, Z1 - 0.8, Z1), PL, TOP - PL, stone, { ...blk, stones: 90, only: ['+z'] });
    wall(b, rect(-X, X, Z0, Z0 + 0.8), PL, TOP - PL, stone, { ...blk, stones: 60, only: ['-z'] });
    for (const s of ['-x', '+x'] as const) wall(b, s === '-x' ? rect(-X, -X + 0.8, Z0 + 0.8, Z1 - 0.8) : rect(X - 0.8, X, Z0 + 0.8, Z1 - 0.8), PL, TOP - PL, stone, { ...blk, stones: 50, only: [s] });
    b.collider(X * 2 + 0.3, Z1 - Z0 + 0.3, { at: [0, 0, (Z0 + Z1) / 2] });
    for (const x of [-1, 1]) for (const z of [-1, 1]) quoins(b, x * X, z > 0 ? Z1 : Z0, x, z, TOP - PL, trim, PL, 0.75);
    const ring = (y: number, e: number, h: number) => slab(b, rect(-X - e, X + e, Z0 - e, Z1 + e), y, h, trim);
    ring(PL + F1 - 0.1, 0.12, 0.24); ring(TOP - 0.15, 0.35, 0.22);
    b.hip(X * 2 + 0.4, Z1 - Z0 + 0.4, 3.1, tile, { at: [0, TOP + 0.25, (Z0 + Z1) / 2], overhang: 0.45 });
    b.beam([-5, TOP + 3.36, -6], [5, TOP + 3.36, -6], 0.3, 0.16, tint(tile, -0.05));
    // courses of tiles down the long slopes
    const tl = new Sheet(), ex = X + 0.65, ez = 7.65, up = 3.1 * (ez / 7.2);
    for (let i = 1; i < 26; i++) { const x = -ex + (2 * ex * i) / 26, k = Math.min(1, (ex - Math.abs(x)) / ez); for (const s of [-1, 1]) { const z0 = s * ez, z1 = s * ez * (1 - k), y0 = TOP + 0.09, y1 = y0 + up * k; const p: V3[] = [[x - 0.07, y0 + 0.03, -6 + z0], [x + 0.07, y0 + 0.03, -6 + z0], [x + 0.07, y1 + 0.03, -6 + z1], [x - 0.07, y1 + 0.03, -6 + z1]]; tl.poly(...(s > 0 ? p : p.reverse())); } }
    tl.put(b, tint(tile, -0.07));
    for (const [x, z] of [[-6.5, -8], [7.4, -4]] as const) { b.box(0.8, 2.0, 0.6, stone, { at: [x, TOP + 1.6, z], jitter: false }); b.box(0.95, 0.15, 0.75, trim, { at: [x, TOP + 3.6, z], jitter: false }); }

    // ---- windows, upper ones round-headed; shutters folded back or shut
    const frame = new Sheet(), glassA = new Sheet(), glassB = new Sheet(), leaf = new Sheet(), sill = new Sheet(), bar = new Sheet();
    let k = 0;
    const win = (s: Side, face: number, p: number, upper: boolean) => {
      const y = upper ? PL + F1 + 0.95 : PL + 1.15, w = 1.1, h = upper ? 2.5 : 2.2, q = s === '+z' || s === '+x' ? 1 : -1;
      const shape = upper ? arched : pane, i = k++;
      frame.on(s, face, shape(p, y - 0.12, w + 0.4, h + 0.32), 0.05);
      (i % 3 === 1 ? glassB : glassA).on(s, face, shape(p, y, w, h), 0.08);
      bar.on(s, face, pane(p, y, 0.07, h - 0.05), 0.11).on(s, face, pane(p, y + h * 0.52, w, 0.07), 0.11);
      const ax = s.endsWith('z');
      sill.box(ax ? p : face + 0.12 * q, y - 0.2, ax ? face + 0.12 * q : p, ax ? w + 0.6 : 0.3, 0.14, ax ? 0.3 : w + 0.6, true);
      if (i % 7 === 3) leaf.on(s, face, pane(p, y, w, upper ? h - 0.5 : h), 0.14);
      else for (const e of [-1, 1]) leaf.on(s, face, pane(p + e * (w * 0.75 + 0.1), y, 0.55, upper ? h - 0.5 : h), 0.1);
    };
    for (const p of [-10.2, -7.4, -4.9, 4.9, 7.4, 10.2]) { win('+z', Z1, p, false); win('+z', Z1, p, true); }
    for (const p of [-9.6, -5.8, -2, 5.8, 9.6]) { win('-z', Z0, p, false); win('-z', Z0, p, true); }
    win('-z', Z0, 2, true);
    for (const s of ['-x', '+x'] as const) for (const p of [-10.4, -6, -1.6]) { win(s, s === '+x' ? X : -X, p, false); win(s, s === '+x' ? X : -X, p, true); }
    frame.put(b, trim); glassA.put(b, P.windowDark, { mat: 'glass' }); glassB.put(b, tint(P.windowDark, 0.04), { mat: 'glass', glow: false }); sill.put(b, trim); bar.put(b, P.limePlasterLevant); leaf.put(b, shutter, { glow: false });

    // ---- the centre: porch, balcony, gable with the blank panel
    const pz = Z1 + 3;
    slab(b, rect(-4.4, 4.4, Z1, pz + 0.35), 0, PL, tint(stone, -0.05));
    b.stairs(6.4, PL, 1.2, 4, trim, { at: [0, 0, pz + 0.95] });
    archRow(b, 8.2, 3, stone, { at: [0, 0, pz], spring: PL + 2.7, top: PL + F1 - 0.1, t: 0.55, pier: 0.75, k: 8, ring: trim });
    for (const x of [-3.85, -1.367, 1.367, 3.85]) { const w = Math.abs(x) > 3 ? 0.5 : 0.62; b.box(w, 2.45, 0.6, stone, { at: [x, PL, pz], jitter: false }); b.box(w + 0.2, 0.26, 0.76, trim, { at: [x, PL + 2.45, pz], jitter: false }); b.collider(0.75, 0.6, { at: [x, 0, pz] }); }
    for (const s of [-1, 1]) archRow(b, pz - Z1 - 0.27, 1, stone, { at: [s * 3.82, 0, (Z1 + pz) / 2 - 0.13], rotY: Math.PI / 2, spring: PL + 2.7, top: PL + F1 - 0.1, t: 0.5, pier: 0.8, k: 6 });
    for (const s of [-1, 1]) slab(b, s < 0 ? rect(-4.07, -3.57, Z1, Z1 + 0.42) : rect(3.57, 4.07, Z1, Z1 + 0.42), PL, 2.7, stone);
    slab(b, rect(-4.4, 4.4, Z1, pz + 0.55), PL + F1 - 0.1, 0.28, trim);
    // the railing of the balcony
    const rl = new Sheet(), ry = PL + F1 + 0.18;
    for (let i = 0; i <= 30; i++) rl.on('+z', pz + 0.45, pane(-4.25 + i * 0.283, ry, 0.045, 0.95), 0);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) rl.on(s > 0 ? '+x' : '-x', s * 4.25, pane(Z1 + 0.25 + i * 0.32, ry, 0.045, 0.95), 0);
    rl.box(0, ry + 0.95, pz + 0.45, 8.6, 0.07, 0.07).box(-4.25, ry + 0.95, (Z1 + pz) / 2 + 0.2, 0.07, 0.07, 3.4).box(4.25, ry + 0.95, (Z1 + pz) / 2 + 0.2, 0.07, 0.07, 3.4);
    rl.put(b, iron);
    // doors: below a tall arched one, above three with round heads
    const dr = new Sheet(), dfr = new Sheet(), dg = new Sheet();
    dfr.on('+z', Z1, arched(0, PL, 2.4, 3.6, 8), 0.05); dr.on('+z', Z1, pane(0, PL, 1.9, 2.4), 0.09); dg.on('+z', Z1, arched(0, PL + 2.4, 1.9, 0.96, 8).slice(2), 0.09);
    for (const x of [-2.5, 0, 2.5]) { dfr.on('+z', Z1, arched(x, ry - 0.1, 1.5, 3.25, 6), 0.05); dg.on('+z', Z1, arched(x, ry + 0.9, 1.05, 2.0, 6), 0.09); dr.on('+z', Z1, pane(x, ry - 0.1, 1.05, 1.0), 0.09); }
    for (const x of [-2.6, 2.6]) { dfr.on('+z', Z1, pane(x, PL + 1.0, 1.2, 2.1), 0.05); dg.on('+z', Z1, pane(x, PL + 1.12, 0.85, 1.8), 0.09); }
    dfr.put(b, trim); dr.put(b, wood, { glow: false }); dg.put(b, P.windowDark, { mat: 'glass' });
    b.extrude([[-4.2, 0], [4.2, 0], [4.2, 0.6], [0, 2.3], [-4.2, 0.6]], 1.0, stone, { at: [0, TOP + 0.2, Z1 - 0.7], jitter: false });
    b.sym((s) => b.beam([s * 4.45, TOP + 0.85, Z1 - 0.15], [0, TOP + 2.62, Z1 - 0.15], 1.4, 0.18, trim));
    b.panel(1.7, 1.25, trim, { at: [0, TOP + 0.55, Z1 + 0.3], depth: 0.07 }); b.panel(1.4, 0.95, tint(stone, 0.05), { at: [0, TOP + 0.7, Z1 + 0.3], depth: 0.1 });
    b.gable(8.4, 5, 1.9, tile, { at: [0, TOP + 0.72, Z1 - 3.1], ridge: 'z', wall: stone, thick: 0.14 });

    // ---- the clock tower
    const cx = -11, cz = 9, tw = (r: number, y: number, h: number, c = stone) => b.box(r * 2, h, r * 2, c, { at: [cx, y, cz], jitter: false });
    b.box(4.4, 0.35, 4.4, trim, { at: [cx, 0.02, cz], jitter: false });
    for (const [s, only] of [[1, '+z'], [-1, '-z']] as const) wall(b, rect(cx - 1.6, cx + 1.6, s > 0 ? cz : cz - 1.6, s > 0 ? cz + 1.6 : cz), 0.35, 5.0, stone, { ...blk, stones: 34, only: [only, '+x', '-x'], solid: false });
    b.collider(3.4, 3.4, { at: [cx, 0, cz] });
    tw(1.8, 5.35, 0.28, trim); tw(1.35, 5.63, 4.1); tw(1.52, 9.55, 0.24, trim);
    const td = new Sheet(), tf = new Sheet(), face = new Sheet(), hand = new Sheet();
    const four = (S: Sheet, r: number, o: (c: number) => [number, number][], out: number) => { S.on('+z', cz + r, o(cx), out).on('-z', cz - r, o(cx), out).on('+x', cx + r, o(cz), out).on('-x', cx - r, o(cz), out); };
    four(tf, 1.35, (c) => arched(c, 6.4, 1.35, 2.6), 0.05); four(td, 1.35, (c) => arched(c, 6.6, 0.95, 2.2), 0.08);
    tf.on('+z', cz + 1.6, arched(cx, 0.35, 1.5, 2.9), 0.06).on('+x', cx + 1.6, arched(cz, 0.35, 1.5, 2.6), 0.06);
    dr.pos = []; dr.on('+z', cz + 1.6, arched(cx, 0.35, 1.1, 2.6), 0.1).put(b, shutter, { glow: false });
    td.on('+x', cx + 1.6, arched(cz, 1.1, 1.1, 1.7), 0.1);
    if (!quake) {
      tw(1.15, 9.79, 2.5);
      const disc = (r: number, y: number) => (c: number): [number, number][] => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [c + Math.cos(a) * r, y + Math.sin(a) * r]; });
      four(tf, 1.15, disc(0.92, 11.0), 0.05); four(face, 1.15, disc(0.78, 11.0), 0.08);
      four(hand, 1.15, (c) => pane(c, 11.0, 0.08, 0.6), 0.11); four(hand, 1.15, (c) => [[c - 0.02, 10.96], [c + 0.36, 11.16], [c + 0.33, 11.24], [c - 0.05, 11.05]], 0.11);
      tw(1.32, 12.29, 0.22, trim);
      b.pyramid(2.5, 2.5, 1.35, tile, { at: [cx, 12.5, cz] });
      b.cyl(0.05, 0.6, P.bronze, { at: [cx, 13.75, cz], segs: 5 });
    } else {
      b.pyramid(2.9, 2.9, 0.4, trim, { at: [cx, 9.79, cz] });
      const tie = new Sheet();
      for (const y of [6.0, 9.1]) tie.box(cx, y, cz, 2.78, 0.09, 2.78);
      for (const s of [-1, 1]) for (const y of [PL + F1 + 0.5, TOP - 0.6]) { tie.box(s * 11.4, y - 0.35, Z1 + 0.1, 0.12, 0.8, 0.06); tie.box(s * 11.4, y, Z1 + 0.1, 0.6, 0.12, 0.06); }
      tie.put(b, iron);
    }
    tf.put(b, trim); td.put(b, tint(stone, -0.5), { glow: false }); face.put(b, muni ? P.white : P.limePlasterLevant, { glow: false }); hand.put(b, P.black, { glow: false });
    // a tap and basin at its foot
    b.box(0.8, 0.6, 1.3, trim, { at: [cx + 2.0, 0.05, cz], jitter: false }); b.box(0.55, 0.03, 1.0, P.water, { at: [cx + 2.0, 0.63, cz], jitter: false });

    // ---- the yard behind and beside: walls, lock-up, privy
    const yw = tint(P.mizziLimestone, -0.03);
    slab(b, rect(12.15, 15.8, Z0 - 0.5, -8.6), 0, 3.0, yw); b.collider(3.7, 5, { at: [14, 0, -11] });
    b.vault(3.65, 4.9, yw, { at: [13.97, 2.95, -11.05], squash: 0.35, segs: 8 });
    const lk = new Sheet(), lb = new Sheet(); lk.on('+z', -8.6, arched(13.1, 0.05, 0.95, 2.1), 0.05); lb.on('+z', -8.6, pane(14.8, 1.7, 0.8, 0.6), 0.05).on('+x', 15.8, pane(-11, 1.7, 0.8, 0.6), 0.05);
    lk.put(b, iron); lb.put(b, tint(yw, -0.5), { glow: false });
    const brs = new Sheet(); for (const u of [-0.2, 0, 0.2]) brs.on('+z', -8.6, pane(14.8 + u, 1.7, 0.05, 0.6), 0.08).on('+x', 15.8, pane(-11 + u, 1.7, 0.05, 0.6), 0.08); brs.put(b, iron);
    for (const r of [rect(17.0, 17.4, -13.5, 3), rect(15.8, 17.4, -13.5, -13.1), rect(12.15, 14.2, 2.6, 3.0), rect(16.2, 17.0, 2.6, 3.0)]) { slab(b, r, 0, 1.9, yw); b.collider(r.x1 - r.x0, r.z1 - r.z0, { at: [(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2] }); }
    b.sym((s) => b.box(0.5, 2.3, 0.6, trim, { at: [15.2 + s * 1.0, 0, 2.8], jitter: false }));

    // ---- in the square
    flagMast(b, 8.5, [9.4, 0.05, 6.4], { color: P.limePlasterLevant, pennants: [muni ? P.linenSail : brit ? P.shutterBlueLevant : P.frescoRed], len: 1.6 });
    for (const x of [-4.8, 4.8]) { if (muni) lamp(b, 'modern', [x, 0.05, 11.6], 0); else lamp(b, 'gas', [x, 0.05, 11.6], 0); b.light([x, 0.1, 11.6], 4, muni ? 0xe4ecff : 0xffcf8a); }
    b.light([0, PL + 0.1, Z1 + 1.6], 3, muni ? 0xe4ecff : 0xffcf8a);
    for (const x of [-7.6, 7.2]) { b.box(2.2, 0.08, 0.5, wood, { at: [x, 0.48, Z1 + 0.75], jitter: false }); for (const e of [-0.9, 0.9]) b.box(0.1, 0.45, 0.45, wood, { at: [x + e, 0.05, Z1 + 0.75], jitter: false }); }
    if (!quake && !muni) { coach(b, [11.8, 0.05, 10.8], -Math.PI / 2, { horses: true }); donkey(b, [-5.4, 0.05, 12.8], 1.2, { panniers: true }); }
    else { car(b, 'thirties', muni ? P.stockadeTimber : P.black, [11.6, 0.05, 10.6], Math.PI / 2); if (muni) car(b, 'thirties', P.frescoOchre, [-3, 0.05, 13], Math.PI / 2); }
    if (brit) {
      b.panel(1.6, 1.1, muni ? P.shutterBlueLevant : P.white, { at: [-3.0 - 1.9, PL + F1 - 0.0 - 1.35, Z1 + 0.12], depth: 0.05, jitter: false });
      const pole: V3 = [15.4, 0.05, 8]; b.cyl(0.12, 7.4, wood, { at: pole, rTop: 0.08, segs: 6 }); b.box(1.3, 0.1, 0.1, wood, { at: [15.4, 6.9, 8], jitter: false });
      for (const e of [-0.5, 0.5]) b.beam([15.4 + e, 7.0, 8], [X, TOP - 0.7, Z1 - 1 + e], 0.025, 0.025, P.black);
    }
  },
};
