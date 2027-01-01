import { P, mix, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, arches, flatBlock, fr, horse, hut, merlonRing, merlons, patches, ringWall, sideOf, torch, well, type Pt } from './shared';

// the line of the wall, its height and batter
const X = 29, Z = 20.5, H = 7.6;
const out = (y: number) => 2.1 - y * 0.13;
const SEC: Pt[] = [[-1.5, 0], [-1.2, H], [out(H), H], [out(0), 0]];
const G = 15; // the gate stands off the middle of the front

function build(b: Builder) {
  const rub = mix(P.rubble, P.limewashOld, 0.3), brick = P.lakhauri, red = P.sikriRed, plaster = P.limewashOld;

  // ---- the wall: rubble and reused brick in lime mortar, with courses of brick, battered
  const O = new Bag(), I = new Bag(), C = new Bag(), M = new Bag();
  const gap: Pt = [G - 4, G + 4];
  ringWall(O, X, Z, SEC.slice(2), { gaps: { '+z': [gap] } });
  ringWall(I, X, Z, SEC.slice(0, 3), { gaps: { '+z': [gap] } });
  // two levelling courses of brick
  for (const y of [2.6, 5.2]) ringWall(C, X, Z, [[out(y) + 0.05, y], [out(y + 0.35) + 0.05, y + 0.35]], { gaps: { '+z': [gap] } });
  O.add(b, rub);
  I.add(b, tint(plaster, -0.05));
  C.add(b, mix(brick, rub, 0.3));
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(X, Z, s);
    for (const [x0, x1] of (s === '+z' ? [[-hl + 2.6, -10], [-5, gap[0] - 0.4], [gap[1] + 0.4, hl - 2.6]] : s === '-z' ? [[-hl + 2.6, -12.5], [-7.5, 7.5], [12.5, hl - 2.6]] : [[-hl + 2.6, -2.5], [2.5, hl - 2.6]]) as Pt[]) {
      merlons(M, f, x0, x1, H, { h: 1.35, step: 1.7, t: 0.55, z: out(H) - 0.3, form: 'round' });
      patches(b, f, x0, x1, 0.2, H - 0.2, out, Math.round((x1 - x0) * 2), rub, { w: 0.8, h: 0.4, seed: x0 + hl });
    }
  }

  // ---- round bastions, tapering, at the corners and along the sides
  const bast = (x: number, z: number, r: number, h: number) => {
    b.cyl(r * 1.22, h, rub, { at: [x, 0, z], rTop: r, segs: 14 });
    for (const y of [2.6, 5.2]) b.cyl(r * (1.22 - (0.22 * y) / h) + 0.05, 0.35, mix(brick, rub, 0.3), { at: [x, y, z], rTop: r * (1.22 - (0.22 * (y + 0.35)) / h) + 0.05, segs: 14 });
    merlonRing(M, x, z, h, r, Math.round(r * 3.4), { h: 1.35, t: 0.55, form: 'round' });
  };
  for (const [x, z] of [[-X, Z], [X, Z], [X, -Z], [-X, -Z]] as Pt[]) bast(x, z, 3.5, 8.8);
  for (const [x, z] of [[-7.5, Z + 0.7], [-10, -Z - 0.7], [10, -Z - 0.7], [X + 0.7, 0], [-X - 0.7, 0]] as Pt[]) bast(x, z, 2.9, 8.4);
  M.add(b, tint(rub, 0.03));
  b.box(X * 2 - 3, 0.03, Z * 2 - 3, mix(P.earth, P.sand, 0.25), { jitter: false });

  // ---- the gate: an outer arch, a walled passage open to the sky, a sharp turn, and an inner arch
  b.group({ at: [G, 0, Z + 1.2] }, () => {
    const h = 9;
    // the outer block, with the arch in red stone
    b.archway(4.6, h, red, { at: [0, 0, 5.2], t: 1.7, open: 2.7, openH: 4.5, shape: 'pointed', frame: tint(red, 0.05), surround: P.buffSandstone, boss: P.buffSandstone });
    b.sym((s) => {
      b.cyl(1.95, h + 0.9, rub, { at: [s * 3.4, 0, 5.2], rTop: 1.55, segs: 12 });
      const R = new Bag();
      merlonRing(R, s * 3.4, 5.2, h + 0.9, 1.55, 7, { h: 1.1, t: 0.45, form: 'round' });
      R.add(b, tint(rub, 0.03));
    });
    const T = new Bag();
    merlons(T, fr([0, 0, 5.2]), -1.9, 1.9, h, { h: 1.1, step: 0.95, t: 0.45, z: 0.5, form: 'round' });
    T.add(b, red);
    b.sym((s) => b.box(1.25, 3.9, 0.14, P.oakDark, { at: [s * 1.3, 0, 4.2], rotY: s * 1.2 }));
    // the side walls of the passage; the far wall is blind, so the way in turns left
    b.box(1.3, H, 11.4, rub, { at: [4.4, 0, -1.2] });
    b.box(1.3, H, 5.6, rub, { at: [-4.4, 0, 1.7] });
    b.box(8.4, H, 1.3, rub, { at: [0.2, 0, -6.3] });
    // the inner arch, in the left wall
    b.archway(4.6, 5.6, red, { at: [-4.4, 0, -3.4], facing: '-x', t: 1.1, open: 2.4, openH: 3.9, shape: 'pointed', frame: true, both: true });
    b.box(1.3, 1.9, 4.6, rub, { at: [-4.4, 5.6, -3.4] });
    b.box(7.4, 0.05, 10, mix(P.gravel, P.earth, 0.5), { at: [0, 0, -0.8], jitter: false });
    const N = new Bag();
    merlons(N, fr([4.4, 0, 0], Math.PI / 2), -4, 6.4, H, { h: 1.1, step: 1.3, t: 0.45, z: 0.35, form: 'round' });
    merlons(N, fr([-4.4, 0, 0], -Math.PI / 2), -6, 4, H, { h: 1.1, step: 1.3, t: 0.45, z: 0.35, form: 'round' });
    N.add(b, tint(rub, 0.03));
  });

  // ---- the garrison mosque, on the west side (-X): it opens to the east on a small walled court
  b.group({ at: [-22.4, 0, -4.4], rotY: Math.PI / 2 }, () => {
    b.box(12.6, 0.6, 12.6, tint(P.rubble, 0.02), { at: [0, 0, 3.4] });
    b.box(12, 4.4, 0.7, plaster, { at: [0, 0.6, -2.1] });
    b.sym((s) => b.box(0.7, 4.4, 4.6, plaster, { at: [s * 5.65, 0.6, 0] }));
    const A = new Bag(), D = new Bag();
    arches(A, fr([0, 0.6, 2.5]), -6, 6, 0, 4.6, 3, { open: 2.6, openH: 3.6, shape: 'pointed', t: 0.7 });
    A.add(b, plaster);
    D.quad([-5.3, 0.6, -1.7], [5.3, 0.6, -1.7], [5.3, 5, -1.7], [-5.3, 5, -1.7]);
    D.add(b, tint(plaster, -0.2));
    b.panel(1, 2.1, tint(plaster, -0.32), { at: [0, 0.6, -1.68], shape: 'pointed', depth: 0.03 });
    b.box(12.1, 0.3, 5, plaster, { at: [0, 5, 0] });
    for (const x of [-3.9, 0, 3.9]) b.indoDome(1.65, plaster, { at: [x, 5.3, 0], profile: 'shallow', rise: 0.72, segs: 12, rows: 4, finial: 'none' });
    const T = new Bag();
    merlons(T, fr([0, 0, 0]), -6, 6, 5.3, { h: 0.6, step: 0.8, t: 0.25, z: 2.35, form: 'round' });
    T.add(b, plaster);
    // the court wall and its opening
    b.sym((s) => {
      b.box(0.35, 1.3, 7, plaster, { at: [s * 6, 0.6, 6.1] });
      b.box(4.6, 1.3, 0.35, plaster, { at: [s * 3.8, 0.6, 9.5] });
    });
    b.box(2.6, 0.12, 1.4, P.chunam, { at: [3.6, 0.6, 6.8] });
    b.box(2.1, 0.03, 0.9, P.water, { at: [3.6, 0.72, 6.8] });
    b.box(2.4, 0.3, 0.6, tint(P.rubble, 0.02), { at: [0, 0, 10] });
  });

  // ---- horse lines: open sheds of posts under flat thatch, horses in a row
  const coats = [0x7a5240, 0xb9a68a, 0x5d4334, 0x94684a, 0xd2c8b6];
  for (const [z, seed] of [[-14.2, 0], [-6.8, 2]] as const) {
    const P2 = new Bag(), f = fr([10.6, 0, z]);
    for (let i = 0; i <= 5; i++) for (const q of [-1.7, 1.7]) P2.box(f, -10 + i * 4 - 0.09, -10 + i * 4 + 0.09, 0, q > 0 ? 2.4 : 2.8, q - 0.09, q + 0.09);
    P2.add(b, P.oakDark);
    b.box(21, 0.22, 4.4, P.thatchOld, { at: [10.6, 2.52, z], rot: [0.115, 0, 0] });
    b.box(20, 0.6, 0.6, P.mudWall, { at: [10.6, 0, z - 1.4] });
    for (let i = 0; i < 6; i++) if (i !== 3 - seed) horse(b, [2.6 + i * 3.2, 0, z + 0.5], Math.PI, coats[(i + seed) % 5]);
  }

  // ---- the commander's house round a court, soldiers' rooms along the front wall, well, trees
  flatBlock(b, 12, 3.8, 4.6, plaster, { at: [8, 0, 1.6], doors: [0], windows: [-3.6, 3.6], parapet: 0.7 });
  flatBlock(b, 4.4, 3.4, 7, plaster, { at: [4.2, 0, 7.4], parapet: 0.6 });
  b.box(0.35, 2.2, 7, plaster, { at: [13.8, 0, 7.4] });
  flatBlock(b, 27, 2.9, 3.8, tint(P.gobarPlaster, 0.02), { at: [-13.4, 0, 16.6], rotY: Math.PI, doors: [-12, -8, -4, 0, 4, 8, 12], doorH: 1.8, parapet: 0.4 });
  hut(b, 4.4, 3.4, [-16.6, 0, -15.4], 0);
  hut(b, 4.4, 3.4, [-10.6, 0, -15.6], 0);
  hut(b, 4.4, 3.4, [-22.6, 0, -15], 0.15);
  well(b, 1.4, [-5.4, 0, 6.6], brick);
  neem(b, 9.5, [-12.6, 0, 9.4], { seed: 8 });
  neem(b, 8.5, [23.6, 0, 3.4], { seed: 11 });
  torch(b, [G + 2.2, 0, Z + 8.6], 1.9);
  torch(b, [-1.4, 0, 2.6], 1.8, 4);
  b.loose(() => {
    b.cone(0.1, 0.2, P.windowLit, { at: [-19.3, 0.62, -6.6], segs: 5 });
    b.light([-18.6, 0.6, -4.4], 3, 0xffa050);
  });

  // ---- colliders
  b.collider(X + G + 1, 4, { at: [(-X + G - 4) / 2, 0, Z] });
  b.collider(X - G - 1, 4, { at: [(X + G + 4) / 2, 0, Z] });
  b.collider(X * 2 + 7, 4, { at: [0, 0, -Z] });
  b.sym((s) => b.collider(4, Z * 2 + 7, { at: [s * X, 0, 0] }));
  b.sym((s) => b.collider(3.8, 3.8, { at: [G + s * 3.4, 0, Z + 6.4] }));
  b.collider(1.3, 11.4, { at: [G + 4.4, 0, Z] });
  b.collider(1.3, 5.6, { at: [G - 4.4, 0, Z + 2.9] });
  b.collider(8.4, 1.3, { at: [G + 0.2, 0, Z - 5.1] });
  b.collider(5, 12.6, { at: [-22.4, 0, -4.4] });
  b.collider(12, 4.6, { at: [8, 0, 1.6] });
  b.collider(27, 3.8, { at: [-13.4, 0, 16.6] });
}

export const qila: BuildingDef = {
  id: 'qila',
  name: 'Garrison fort (qila)',
  style: 'Delhi Sultanate',
  date: 'c. 1240',
  summary:
    'After the conquest the Sultans of Delhi hold the country with garrisons of horsemen, and one of them repairs the old fort on the mound. The new walls are rubble and old brick bound in strong lime mortar, leaning inward as they rise, with round bastions that have no corners to batter down. ' +
    'The gate is spanned by a pointed arch in red stone, a shape new to these masons, and the way in turns sharply so that no charge can carry through it. ' +
    'The chronicler Minhaj-i Siraj names Mahaban as a gathering place for the army sent against Kalinjar in 1234. No Sultanate fort is recorded at Mathura itself. Little is left of the walls at Mahaban, so this is a reconstruction from the mound there and from early Sultanate work at Delhi.',
  materials: ['rubble and reused brick', 'lime mortar', 'red sandstone', 'lime plaster', 'mud', 'thatch'],
  lookFor: [
    { label: 'Pointed arch', note: 'It spans the gate where the chief’s had needed a beam. In the early 1200s local masons made the shape by stepping stones inward; arches of wedge-shaped stones that lock together are known at Delhi only from about 1287.', at: [15, 5, 27.9] },
    { label: 'Bent entrance', note: 'Inside the outer arch the way is blocked by a blank wall and turns left, under the eyes of men on every side.', at: [13, 3, 18] },
    { label: 'Battered wall', note: 'The face leans inward. A wide foot steadies the wall and makes it harder to undermine.', at: [-18, 5, 22.1] },
    { label: 'Round bastions', note: 'Solid drums that taper upward, set close enough for each to cover the next with arrows.', at: [-7.5, 6.4, 24.6] },
    { label: 'Garrison mosque', note: 'Three bays under low domes. The prayer wall is on the west, the direction of Mecca from here, so the arches open to the east.', at: [-19.6, 4.6, -4.4] },
    { label: 'Horse lines', note: 'The Sultans’ power rested on cavalry. Good horses did not breed well in this climate and were brought from the north-west at great cost.', at: [10.6, 2.9, -5] },
  ],
  modelledOn: 'Generic, on the site of Mahaban. The walls of old Delhi (Lal Kot, begun before the Sultans, and Siri, of about 1303) are the nearest that survive.',
  influences: ['arch-and-dome'],
  build,
};
