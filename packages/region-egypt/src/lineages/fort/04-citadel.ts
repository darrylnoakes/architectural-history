import { P, donkey, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, RING, arches, block, clutter, fr, horse, merlonBox, merlons, oven, ringWall, sideOf, torch, wallStair, well, type Pt } from './shared';

/** Half-sides of the court wall (outer face), its thickness, the wall walk and the top of the parapet. */
const X = 21.4, Z = 22.4, CZ = -1, T = 2, WALK = 6.2, TOP = 7.2, FOOT = 1.6;

function build(b: Builder) {
  const brick = mix(P.romanBrickEgypt, P.mudPlasterNile, 0.28), stone = P.cairoLimestone, plaster = P.mudPlasterNile;
  const red = P.ablaqRed, cream = P.ablaqCream;

  // ---- walls of fired brick on a stone foot
  const W = new Bag(), F = new Bag(), M = new Bag(), gaps = { '+z': [[-3.6, 3.6]] as Pt[] };
  ringWall(F, X, Z, [[0.16, 0], [0.14, FOOT], [0, FOOT]], { gaps });
  ringWall(W, X, Z, [[0, 0], [0, TOP], [-0.5, TOP], [-0.5, WALK], [-T, WALK], [-T, 0]], { gaps });
  for (const s of RING) {
    const { f, hl } = sideOf(X, Z, s), e = hl - 5;
    for (const [x0, x1] of (s === '+z' ? [[-e, -5], [5, e]] : [[-e, -3], [3, e]]) as Pt[]) merlons(M, f, x0, x1, TOP, { h: 0.95, step: 2.6, t: 0.45, z: -0.25, form: 'stepped', fill: 0.62 });
  }
  wallStair(W, fr([-15.6, 0, Z - T]), 7, WALK, 1.2, 10);
  W.add(b, brick, { at: [0, 0, CZ] });
  F.add(b, stone, { at: [0, 0, CZ] });
  // square towers at the corners and in the middle of three sides
  const tower = (x: number, z: number, w: number, h: number) => {
    b.box(w, h, w, brick, { at: [x, 0, z] });
    b.box(w + 0.24, FOOT, w + 0.24, stone, { at: [x, 0, z] });
    b.box(w + 0.16, 0.22, w + 0.16, cream, { at: [x, h - 1.3, z] });
    merlonBox(M, [x, h, z - CZ], w / 2, w / 2, { h: 1, n: w > 5 ? 3 : 2, form: 'stepped' });
    const D = new Bag();
    for (const s of RING) D.pane(sideOf(w / 2, w / 2, s).f, 0, h - 3.1, 0.24, 1.1, 0.03);
    D.add(b, tint(P.nileMud, -0.16), { at: [x, 0, z] });
  };
  for (const x of [-1, 1]) for (const z of [-1, 1]) tower(x * (X - 1), CZ + z * (Z - 1), 5.6, 9.6);
  b.sym((s) => tower(s * (X - 0.6), CZ, 4.6, 8.8));
  tower(0, CZ - Z + 0.6, 4.6, 8.8);
  M.add(b, tint(brick, 0.03), { at: [0, 0, CZ] });

  // ---- the gate tower: striped stone round the arch, brick above, and the drum loft on top
  const gz = CZ + Z - 0.6, gd = 7, gw = 8.6, gh = 10.4;
  b.archway(gw, gh, brick, { at: [0, 0, gz], t: gd, open: 3.4, openH: 5, shape: 'pointed' });
  const face = gz + gd / 2;
  b.ablaq(gw, 6.6, red, cream, { at: [0, 0, face + 0.05], course: 0.47, open: { w: 3.4, h: 5, shape: 'pointed' } });
  b.box(gw + 0.24, 0.3, gd + 0.24, cream, { at: [0, 6.6, gz] });
  b.box(gw + 0.12, 0.26, gd + 0.12, cream, { at: [0, 9, gz] });
  b.sym((s) => {
    b.panel(1.4, 0.7, tint(P.basaltBlack, 0.1), { at: [s * 1.3, 7.3, face], depth: 0.05 });
    b.panel(0.3, 1.1, tint(P.nileMud, -0.16), { at: [s * 3.2, 7.2, face], depth: 0.03 });
    b.box(0.16, 3.6, 1.6, P.cedarMast, { at: [s * 1.62, 0, gz - gd / 2 - 0.7] });
  });
  const G = new Bag();
  merlonBox(G, [0, gh, gz], gw / 2, gd / 2, { h: 1.1, n: 5, form: 'stepped' });
  G.add(b, cream);
  // drums under a timber roof
  for (const x of [-2.4, 2.4]) for (const z of [-1.6, 1.6]) b.box(0.22, 2.5, 0.22, P.mashrabiyaWood, { at: [x, gh, gz + z] });
  b.pyramid(5.6, 4, 1, P.mashrabiyaWood, { at: [0, gh + 2.5, gz], overhang: 0.35 });
  for (const x of [-1.5, -0.5, 0.5, 1.5]) {
    b.loose(() => b.lathe([[0.15, 0], [0.4, 0.35], [0.45, 0.6]], P.bronze, { at: [x, gh, gz + 0.7], segs: 8 }));
    b.loose(() => b.cyl(0.45, 0.05, P.linenSail, { at: [x, gh + 0.6, gz + 0.7], segs: 8 }));
  }

  // ---- the audience hall: a loggia to the court, a high middle room under a wooden dome
  const hx = 5.4, hz = -14.6, hw = 15, hd = 10, hh = 7;
  block(b, hw, hh, hd, plaster, { at: [hx, 0, hz], parapet: 0.5, lean: 0.005, roof: tint(plaster, -0.05) });
  const L = new Bag();
  arches(L, fr([hx, 0, hz + hd / 2 + 3]), -hw / 2, hw / 2, 0, 5.4, 3, { open: 3.7, openH: 4.5, shape: 'pointed', t: 0.7, both: true });
  b.sym((s) => L.box(fr([hx, 0, hz + hd / 2]), s * (hw / 2 - 0.3) - 0.3, s * (hw / 2 - 0.3) + 0.3, 0, 5.4, 0, 2.35));
  L.add(b, stone);
  b.box(hw + 0.3, 0.35, 3.3, tint(plaster, -0.03), { at: [hx, 5.4, hz + hd / 2 + 1.55] });
  b.box(hw - 1.4, 0.45, 2.3, P.paving, { at: [hx, 0, hz + hd / 2 + 1.15] });
  b.ablaq(4.4, 4.6, red, cream, { at: [hx, 0.45, hz + hd / 2 + 0.05], course: 0.46, open: { w: 1.7, h: 3, shape: 'pointed', color: P.cedarMast } });
  b.sym((s) => b.panel(1.2, 1.6, tint(P.nileMud, -0.16), { at: [hx + s * 4.8, 1.6, hz + hd / 2], depth: 0.03 }));
  // the lantern room above the roof, eight-sided, and the dome of boards
  b.cyl(3.5, 2, P.mashrabiyaWood, { at: [hx, hh, hz], segs: 8, rotY: Math.PI / 8 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, r = 3.5 * Math.cos(Math.PI / 8);
    b.panel(1.3, 0.95, P.windowDark, { at: [hx + Math.sin(a) * r, hh + 0.75, hz + Math.cos(a) * r], facing: a, depth: 0.03 });
  }
  b.cyl(3.9, 0.2, tint(P.mashrabiyaWood, 0.05), { at: [hx, hh + 2, hz], segs: 8, rotY: Math.PI / 8 });
  b.lathe([[3.3, 0], [3.2, 1.1], [2.5, 2.3], [1.2, 3.1], [0, 3.5]], tint(P.lead, 0.02), { at: [hx, hh + 2.2, hz], segs: 12 });
  b.cone(0.16, 0.9, P.bronze, { at: [hx, hh + 5.6, hz], segs: 6 });
  for (const s of RING) {
    if (s === '+z') continue;
    const { f, yaw } = sideOf(hw / 2, hd / 2, s);
    for (const u of s === '-z' ? [-4.5, 0, 4.5] : [-2.4, 2.4]) {
      const [x, y, z] = f(u, 4.4, -0.02);
      b.panel(0.8, 1.2, tint(P.nileMud, -0.16), { at: [hx + x, y, hz + z], rotY: yaw, depth: 0.04 });
    }
  }

  // ---- the small mosque, its prayer niche standing out at the back
  const mx = -11.6, mz = -14;
  b.mudDome(6, 4.6, P.limewashNile, { at: [mx, 0, mz], zone: 'octagon', profile: 'pointed', opening: { shape: 'pointed', w: 1.4, h: 2.7, color: P.cedarMast } });
  b.cyl(0.95, 3, P.limewashNile, { at: [mx, 0, mz - 2.95], segs: 10 });
  b.dome(0.95, P.limewashNile, { at: [mx, 3, mz - 2.95], squash: 0.7, segs: 10 });

  // ---- stables along one wall: arches, mangers, horses looking out
  const sx = -X + T, st = new Bag(), y1 = 3.9;
  arches(st, fr([sx + 4.6, 0, 4.4], Math.PI / 2), -7, 7, 0, y1, 5, { open: 2.1, openH: 3, shape: 'pointed', t: 0.5, both: true });
  b.sym((s) => st.box(fr([sx, 0, 4.4]), 0, 4.1, 0, y1, s * 6.75 - 0.25, s * 6.75 + 0.25));
  st.add(b, brick);
  b.box(4.9, 0.35, 14.3, tint(plaster, -0.03), { at: [sx + 2.4, y1, 4.4] });
  b.box(0.8, 0.8, 12.8, P.mudPlasterNile, { at: [sx + 0.6, 0, 4.4] });
  b.loose(() => b.box(0.5, 0.1, 12.4, P.wheatRipe, { at: [sx + 0.6, 0.78, 4.4] }));
  for (const [i, c] of [0x6b4630, 0xb7aa98].entries()) horse(b, [sx + 2.4, 0, -1.2 + i * 8.4], -Math.PI / 2, c);
  horse(b, [-8.8, 0, 9.2], 0.5, 0x8a6a4a);
  horse(b, [-6.6, 0, 8.4], 0.2, 0x3f2c22);

  // ---- grain stores and kitchen along the other
  for (const z of [-2.6, 1.6]) b.silo(1.9, 4.2, plaster, { at: [X - T - 2.1, 0, z] });
  block(b, 8, 3, 4, plaster, { at: [X - T - 2, 0, 11.6], rotY: -Math.PI / 2, doors: [-2, 2], windows: [[0, 1.6]] });
  clutter(b, [X - T - 2, 3.02, 11], 1.5);
  oven(b, [13.6, 0, 7.2], -0.6, 0.8);
  waterJars(b, [14.2, 0, 14.6], -Math.PI / 2, { kind: 'zir', n: 3, roof: true });
  b.loose(() => {
    for (let i = 0; i < 5; i++) b.box(0.9, 0.5, 0.6, P.linenSail, { at: [14.6 + (i % 2) * 0.15, Math.floor(i / 2) * 0.5, -2.5 + (i % 3) * 0.9], rotY: 0.1 * i });
  });

  // ---- the prison: a pit with a grating, and the guard's room over against the gate
  block(b, 4.6, 3, 4, brick, { at: [8.2, 0, CZ + Z - T - 2.1], rotY: Math.PI, doors: [0.8] });
  const pit = new Bag(), px = 8.2, pz = 12;
  ringWall(pit, 1.5, 1.5, [[0, 0], [0, 0.55], [-0.4, 0.55], [-0.4, 0]]);
  pit.add(b, stone, { at: [px, 0, pz] });
  b.box(2.3, 0.1, 2.3, tint(P.nileMud, -0.28), { at: [px, 0, pz] });
  for (const u of [-0.75, -0.25, 0.25, 0.75]) {
    b.box(0.08, 0.08, 2.6, P.iron, { at: [px + u, 0.5, pz] });
    b.box(2.6, 0.08, 0.08, P.iron, { at: [px, 0.46, pz + u] });
  }

  well(b, 1.2, [-3.6, 0, -4.4], stone);
  b.box(2.6, 0.7, 1, stone, { at: [-7.2, 0, -4.4] });
  b.box(2.2, 0.06, 0.6, P.water, { at: [-7.2, 0.7, -4.4] });
  donkey(b, [10.6, 0, 1.4], -1.2, { panniers: true });
  // the emir's banners, plain yellow
  b.sym((s) => {
    b.loose(() => b.cyl(0.05, 3.6, P.cedarMast, { at: [s * 4, gh, gz + 3.1], segs: 5 }));
    b.loose(() => b.box(1.2, 0.8, 0.04, P.doorYellow, { at: [s * 4 + 0.65, gh + 2.7, gz + 3.1] }));
    torch(b, [s * 3.2, 0, 14], 2, 5);
  });
  torch(b, [hx - 4.2, 0, hz + 9.6], 2, 4.5);
  torch(b, [-13, 0, 4], 1.8, 3.5);

  // ---- what stops a walker
  b.sym((s) => {
    b.collider(T, Z * 2, { at: [s * (X - T / 2), 0, CZ] });
    b.collider(X - 4.3, T, { at: [s * (X + 4.3) / 2, 0, CZ + Z - T / 2] });
    b.collider(2.6, gd, { at: [s * 3, 0, gz] });
    for (const z of [-1, 1]) b.collider(5.8, 5.8, { at: [s * (X - 1), 0, CZ + z * (Z - 1)] });
    b.collider(4.8, 4.8, { at: [s * (X - 0.6), 0, CZ] });
  });
  b.collider(X * 2, T, { at: [0, 0, CZ - Z + T / 2] });
  b.collider(4.8, 4.8, { at: [0, 0, CZ - Z + 0.6] });
  b.collider(hw, hd, { at: [hx, 0, hz] });
  b.collider(6, 6.6, { at: [mx, 0, mz - 0.4] });
  b.collider(4.6, 14, { at: [sx + 2.3, 0, 4.4] });
  b.collider(4, 12, { at: [X - T - 2.1, 0, 0.4] });
  b.collider(4, 8, { at: [X - T - 2, 0, 11.6] });
  b.collider(4.6, 4, { at: [8.2, 0, CZ + Z - T - 2.1] });
  b.collider(3, 3, { at: [px, 0, pz] });
  b.collider(3.2, 3.2, { at: [-3.6, 0, -4.4] });
}

export const citadel: BuildingDef = {
  id: 'citadel',
  name: 'Governor’s citadel',
  style: 'Mamluk provincial',
  date: 'c. 1290',
  summary:
    'The seat of the governor of Qus and the far south of Egypt, an emir of the Mamluks: men bought as slave boys, mostly from the steppes north of the Black Sea, trained as horsemen and freed. ' +
    'From Qus he held the province with his own cavalry, sent its taxes, sugar and grain to Cairo, and led or supplied campaigns into Nubia, as in 1276. ' +
    'So the citadel is as much a barn, a stable and a prison as a palace. Fired brick and striped stone, gate and dome, follow Cairo; the flat mud roofs do not. No building of this governor’s seat is known to survive, and this one is put together from what chronicles say such an emir needed.',
  materials: ['fired brick', 'limestone', 'red and cream striped masonry', 'timber and lead for the dome', 'mud plaster'],
  lookFor: [
    { label: 'Striped masonry (ablaq)', note: 'Courses of red and cream stone round the gate arch: the mark of Mamluk building from Syria to Egypt.', at: [3.1, 3.4, 24.5] },
    { label: 'Drum loft', note: 'A band of kettledrums played at the gate at set hours. It was an honour the sultan gave to emirs of the higher ranks.', at: [0, 11.6, 21.6] },
    { label: 'Stepped merlons', note: 'Each tooth of the parapet rises in steps, an old eastern form.', at: [-11, 7.9, 21.4] },
    { label: 'Hall under a wooden dome', note: 'The governor hears petitions here. A lantern of timber lets out the hot air and lets in light.', at: [5.4, 9, -10.9] },
    { label: 'Stables', note: 'Power rests on horses. They stand under arches along one wall, with a long manger of brick.', at: [-14.7, 3.4, 4.4] },
    { label: 'Prison pit', note: 'Chronicles tell of prisoners held in pits under citadels, let down through an opening. Here only the grating shows.', at: [8.2, 0.7, 12] },
  ],
  modelledOn: 'Generic: no remains of the governor’s seat at Qus are known. The evidence is written, much of it collected by Jean-Claude Garcin in his study of medieval Qus (1976); the forms are taken from Mamluk Cairo, made smaller and plainer.',
  build,
};
