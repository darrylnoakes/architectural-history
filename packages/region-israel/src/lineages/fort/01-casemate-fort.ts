import { P, cisternHead, donkey, mix, roofRoller, tabun, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, RING, flame, fr, horse, innerOf, merlonBox, merlons, range, ringCollide, ringWall, sideOf, tower, wallStair, type SideName } from './shared';

/** Half the outer side of the wall, its thickness over all, of its two skins, its height and the walk on top. */
const A = 18, T = 4.4, TO = 1.5, TI = 1, H = 4, WALK = 4.3, I = A - T;
/** The gateway: half its width, its height. */
const G = 1.5, GH = 2.9;

function build(b: Builder) {
  const stone = P.fieldStone, mud = P.mudPlasterLevant, brick = mix(P.mudBrickCanaan, mud, 0.45), earth = tint(P.rendzinaSoil, -0.01);
  const all = RING, cut: SideName[] = b.cutaway ? ['+x'] : [], whole = all.filter((s) => !cut.includes(s));
  const gaps = { '+z': [[-G, G]] as [number, number][] };

  // ---- the ground of the yard and the passage
  b.box(I * 2 + 0.4, 0.06, I * 2 + 0.4, earth, { jitter: false });
  b.box(G * 2, 0.08, T + 2.4, tint(stone, 0.02), { at: [0, 0, A - T / 2 + 0.8], jitter: false });

  // ---- the double wall: outer skin with its parapet, the walk over the rooms, inner skin
  const W = new Bag(), F = new Bag(), R = new Bag();
  ringWall(W, A, A, [[0, 0], [0, 5.3], [-0.45, 5.3], [-0.45, WALK]], { gaps });
  ringWall(R, A, A, [[-0.45, WALK], [-T, WALK]], { sides: whole, gaps });
  ringWall(W, A, A, [[-T, WALK], [-T, 0]], { sides: whole, gaps });
  if (cut.length) {
    // looked at closely, one side is opened to show the rooms inside the wall
    ringWall(W, A, A, [[-0.45, WALK], [-TO, WALK], [-TO, 0]], { sides: cut });
    ringWall(W, A, A, [[TI - T, 0], [TI - T, H], [-T, H], [-T, 0]], { sides: cut });
    const f = fr([A, 0, 0], Math.PI / 2);
    for (let i = 0; i <= 5; i++) W.box(f, -12.5 + i * 5 - 0.35, -12.5 + i * 5 + 0.35, 0, H, TI - T, -TO);
    const S = new Bag();
    S.flat(I + TI, A - TO, 0.07, -I, I);
    S.add(b, tint(earth, 0.03));
    waterJars(b, [A - 2.45, 0.07, 6.6], Math.PI / 2, { kind: 'zir', n: 4 });
    waterJars(b, [A - 2.45, 0.07, -5.4], Math.PI / 2, { kind: 'zir', n: 4 });
    b.box(1, 0.35, 2.6, tint(mud, 0.04), { at: [A - 2.3, 0.07, 0] });
  }
  // the foot of the wall in field stone, inside and out
  ringWall(F, A, A, [[0.05, 0], [0.05, 1.1], [0, 1.12]], { gaps });
  ringWall(F, A, A, [[-T, 0.8], [-T - 0.05, 0.78], [-T - 0.05, 0]], { gaps });
  // brick over the gate, on timbers
  const over = fr([0, 0, A]);
  W.box(over, -G, G, GH + 0.25, 5.3, -0.45, 0);
  W.box(over, -G, G, GH + 0.25, WALK, -T, -0.45);
  for (const z of [-0.5, -1.4, -2.3, -3.2, -4.1]) b.box(G * 2 + 0.05, 0.25, 0.6, P.cedarBeam, { at: [0, GH, A + z + 0.22], jitter: false });
  W.add(b, brick);
  R.add(b, tint(mud, -0.01));
  F.add(b, stone);
  const M = new Bag();
  for (const s of all) {
    const { f } = sideOf(A, A, s);
    for (const [x0, x1] of s === '+z' ? [[-12.6, -1.8], [7.2, 12.6]] : [[-12.6, 12.6]]) merlons(M, f, x0, x1, 5.3, { h: 0.6, step: 2.1, t: 0.45, z: -0.225 });
  }

  // ---- rubble laid on the faces that are seen
  const lay = { manner: 'rubble' as const, jitter: false };
  b.ashlar(10.6, 1.08, 0, stone, { at: [-7.2, 0, A + 0.05], ...lay, stones: 62, seed: 2 });
  b.ashlar(5.5, 1.08, 0, stone, { at: [9.8, 0, A + 0.05], ...lay, stones: 34, seed: 3 });
  b.sym((s) => b.ashlar(25, 1.08, 0, stone, { at: [s * (A + 0.05), 0, 0], facing: s > 0 ? '+x' : '-x', ...lay, stones: 75, seed: 4 + s }));
  b.ashlar(25, 1.08, 0, stone, { at: [0, 0, -A - 0.05], facing: '-z', ...lay, stones: 75, seed: 8 });

  // ---- a tower at each corner and one beside the gate
  const TW = new Bag(), TF = new Bag(), slit = new Bag();
  const at = (x: number, z: number, hx: number, hz: number, h: number, n: number) => {
    tower(TW, [x, 0, z], hx, hz, h, 0.7, { lean: 0.012 });
    const U = new Bag();
    ringWall(U, hx, hz, [[0.06, 0], [0.05, 1.35], [0, 1.38]]);
    TF.join(U, [x, 0, z]);
    merlonBox(M, [x, h + 0.69, z], hx - 0.08, hz - 0.08, { h: 0.6, n });
    for (const s of all) {
      const { f } = sideOf(hx, hz, s);
      const V = new Bag();
      for (const u of [-1.2, 1.2]) V.pane(f, u, h - 1.7, 0.22, 0.75, -0.012 * (h - 1.7) + 0.03);
      slit.join(V, [x, 0, z]);
    }
  };
  b.sym((s) => {
    at(s * 16.2, 16.2, 3.3, 3.3, 6.7, 4);
    at(s * 16.2, -16.2, 3.3, 3.3, 6.7, 4);
  });
  at(4.4, 17.4, 2.6, 3.1, 7.2, 3);
  TW.add(b, brick);
  TF.add(b, stone);
  M.add(b, tint(brick, 0.02));
  slit.add(b, tint(P.mudBrickCanaan, -0.4));
  b.ashlar(5.1, 1.35, 0, stone, { at: [4.4, 0, 20.57], ...lay, stones: 40, seed: 12 });
  b.sym((s) => b.ashlar(6.5, 1.35, 0, stone, { at: [s * 16.2, 0, 19.57], ...lay, stones: 44, seed: 14 + s }));

  // ---- the gate: two leaves of cedar standing open, a bench and a heap of broken pots in the shade of the tower
  b.sym((s) => b.box(0.1, GH - 0.1, 1.45, P.cedarBeam, { at: [s * (G - 0.08), 0.08, A - 1.2], jitter: false }));
  b.box(3, 0.42, 0.55, P.limePlasterLevant, { at: [-3.4, 0, A + 0.35] });
  const pots = new Bag();
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.12 * Math.sqrt(i) * 1.6; pots.box(fr([-5.8 + Math.sin(a) * r, 0, 18.75 + Math.cos(a) * r], a), -0.12, 0.12, 0, 0.24 - i * 0.012, -0.05, 0.05); }
  b.loose(() => { pots.add(b, P.terracotta); });

  // ---- doors from the yard into the rooms of the wall
  const D = new Bag();
  for (const s of all) for (const x of s === '+z' ? [-10, -4.6, 4.6, 10] : [-10, -5, 0, 5, 10]) D.pane(innerOf(I, I, s), x, 0.05, 0.95, 1.8, 0.09);
  D.add(b, tint(P.cedarBeam, -0.16));
  const st = new Bag();
  wallStair(st, fr([-I + 1.25, 0, 2.2], Math.PI / 2), 7.2, WALK, 1.2, 14);
  st.add(b, tint(stone, 0.03));

  // ---- the yard: a barrack of six rooms, a store, a stable on stone posts, the cistern
  const bar = [-9.2, -5.5, -1.8, 1.8, 5.5, 9.2];
  range(b, 22.4, 2.7, 4.6, mud, { at: [0, 0, -8.6], doors: bar, windows: bar.map((x) => [x + 1.05, 1.75]), foot: stone });
  roofRoller(b, [5, 2.72, -8.4], 0.4);
  range(b, 8.6, 3, 4, tint(mud, 0.015), { at: [-8.2, 0, 6.6], rotY: Math.PI, doors: [-2.6, 2.6], foot: stone });
  waterJars(b, [-8.2, 0.05, 3.9], Math.PI, { kind: 'zir', n: 4 });
  b.box(10.4, 0.28, 4.6, mud, { at: [8.2, 2.35, 0.9], rotY: Math.PI / 2, jitter: false });
  b.box(0.45, 2.35, 10.4, brick, { at: [10.3, 0, 0.9], jitter: false });
  b.sym((s) => b.box(4.2, 2.35, 0.45, brick, { at: [8.2, 0, 0.9 + s * 4.97], jitter: false }));
  b.pillarRow(9.4, 1.95, stone, { at: [6.25, 0, 0.9], axis: 'z', n: 6, between: 'troughs', gaps: [2], lintel: 'timber' });
  horse(b, [7.7, 0, 3.6], -1.5, 0x6b4a32);
  horse(b, [7.7, 0, -2], -1.6, 0x8a6a48);
  donkey(b, [1.4, 0, 8.6], 0.3, { panniers: true });
  cisternHead(b, [0.4, 0.05, 1.6], 0, { r: 0.45, h: 0.55, color: tint(stone, 0.03), trough: true });
  tabun(b, [-1.8, 0.05, -4.2], 0, { r: 0.6, color: tint(mud, -0.05), lit: true });
  tabun(b, [-3.4, 0.05, -4.4], 0.4, { r: 0.55, color: tint(mud, -0.05) });
  flame(b, [-1.95, 2.3, A + 0.25], 4.5);
  flame(b, [-0.6, 2.2, -6.1], 3.5);

  ringCollide(b, A, A, T, -G, G);
  b.sym((s) => { b.collider(6.6, 6.6, { at: [s * 16.2, 0, 16.2] }); b.collider(6.6, 6.6, { at: [s * 16.2, 0, -16.2] }); });
  b.collider(5.2, 6.2, { at: [4.4, 0, 17.4] });
  b.collider(22.4, 4.6, { at: [0, 0, -8.6] });
  b.collider(8.6, 4, { at: [-8.2, 0, 6.6] });
  b.collider(4.6, 10.4, { at: [8.2, 0, 0.9] });
  b.collider(1.2, 7.2, { at: [-I + 0.65, 0, -1.4] });
  b.collider(1.2, 1.2, { at: [0.4, 0, 1.6] });
}

export const casemateFort: BuildingDef = {
  id: 'casemate-fort',
  name: 'Border fort with rooms in its wall',
  style: 'Late Iron Age, seventh century BC',
  date: 'about 680 to 586 BC',
  summary:
    'A square fort for a small garrison beside the road. The wall is double, two skins of mud brick on field stone with rooms between them, which archaeologists call a casemate wall; the rooms held stores and men, and their roof was the wall walk. ' +
    'No such fort is known at this town. The type is dug elsewhere: Arad on the southern border of Judah was a square of about 50 metres, rebuilt several times, now with casemates and now with a solid wall. ' +
    'Near the coast, about 20 kilometres away, Joseph Naveh excavated a small fort of the late seventh century BC in 1960. In it was found a letter in ink on a potsherd in which a reaper complains to the officer that his garment has been taken. ' +
    'Whose soldiers stood here changed within a lifetime: Assyria ruled the plain until about 630 BC, Egypt after it, and the reach of the kings of Judah is debated.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'cedar and other timber', 'rolled earth roofs'],
  lookFor: [
    { label: 'Casemate wall', note: 'Two walls with rooms between them use less brick than a solid one, and the space is lived in. One side is opened here to show the rooms.', at: [16, 4.2, 4] },
    { label: 'Corner tower', note: 'It stands forward of the wall, so that defenders could shoot along its face. Only the feet of such towers are found; their height and the merlons are guesses.', at: [-16.2, 5.2, 19.6] },
    { label: 'Single gate', note: 'One way in, under flat timbers, with a tower at its side. Potsherds were the note paper of the time, and the reaper’s letter lay in a room by the gate of the coastal fort.', at: [0, 3, 18.2] },
    { label: 'Barrack of six rooms', note: 'One door to a room, a few men to each, and a flat roof to sleep on in summer. The arrangement is typical, not copied from one site.', at: [1.8, 1.8, -6.2] },
    { label: 'Cistern mouth', note: 'Rain from the roofs and the yard was led into a plastered chamber cut in the chalk. A fort could stand a siege only as long as its water.', at: [0.4, 0.8, 1.6] },
  ],
  modelledOn:
    'Generic, at 36 metres a side. The square plan follows Arad (excavated by Yohanan Aharoni, 1962 to 1967). The coastal fort, called Mesad Hashavyahu by its excavator, was larger, L-shaped and had a solid brick wall about 3.2 metres thick; only its brick on a stone foot and its guarded gate are borrowed.',
  build,
};
