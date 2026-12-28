import { P, cisternHead, donkey, goat, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import * as THREE from 'three';
import { Bag, arches, bank, flame, fr, horse, merlonBox, merlons, ringCollide, ringWall, rubble, sideOf, stump, tower, wallStair, type Pt, type SideName } from './shared';

/** The ward: outer half-sides, thickness and height of its wall, depth of the ranges, the gateway. */
const X = 20, Z = 18, T = 2.2, H = 7, D = 5.4, G = 1.6;
/** The keep: half its side, wall, the knoll it stands on, its middle, its roof. */
const K = 7, KW = 3.5, KY = 1.2, KZ = -2.6, KR = 12.8;
const LZ: Pt = [-Z + T, 8]; // the side ranges run between these

/** A pointed barrel's outline, w wide, springing at y0 + s and rising to y1. */
function barrel(w: number, y0: number, s: number, y1: number): [number, number][] {
  const p: [number, number][] = [[-w / 2, y0], [w / 2, y0]];
  for (let i = 0; i <= 10; i++) { const u = 1 - i / 5; p.push([(u * w) / 2, y0 + s + (y1 - y0 - s) * (1 - Math.pow(Math.abs(u), 1.9))]); }
  return p;
}

/** The rock the keep stands on. It stays when the castle has gone. */
function knoll(b: Builder) {
  bank(b, [0, 0, KZ], 10.2, 2.2, KY, mix(P.nariChalk, P.summerGrass, 0.45));
}

function castle(b: Builder) {
  const wall = P.mizziLimestone, fine = P.melekeLimestone, q = { jitter: false }, open = b.cutaway;
  b.box((X - T) * 2 + 0.3, 0.05, (Z - T) * 2 + 0.3, tint(P.rendzinaSoil, 0), q);
  knoll(b);

  // ---- the keep: a mass of stone with one vaulted hall over another. Looked at closely, its east wall is left off
  const core = new THREE.Shape([[-K, KY - 0.6], [K, KY - 0.6], [K, KR], [-K, KR]].map(([x, y]) => new THREE.Vector2(x, y)));
  const holes = [barrel(7, KY + 0.1, 1.7, KY + 5), barrel(7, KY + 6, 1.9, KY + 10.8)];
  if (open) for (const h of holes) core.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const slab = (s: THREE.Shape, x0: number, x1: number, c: number) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.translate(x0, 0, KZ);
    b.add(g, c, q);
  };
  slab(core, open ? -K + KW : -K, open ? K - KW : K, wall);
  if (open) {
    b.box(KW, KR - KY + 0.6, K * 2, wall, { at: [-K + KW / 2, KY - 0.6, KZ], ...q });
    // the foot of the wall that has been left off, and the ribs of the upper vault
    b.box(KW, 0.7, K * 2, tint(wall, -0.05), { at: [K - KW / 2, KY - 0.55, KZ], ...q });
    const a = 3.42, y0 = KY + 7.9, y1 = KY + 10.62;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < 4; i++) {
      const p = (k: number): [number, number, number] => [sx * a * (1 - k / 4), y0 + (y1 - y0) * (1 - Math.pow(1 - k / 4, 1.9)) - 0.08, KZ + sz * a * (1 - k / 4)];
      b.beam(p(i), p(i + 1), 0.32, 0.26, fine, q);
    }
    for (const x of [-2.6, 2]) b.cyl(0.42, 0.95, P.cedarBeam, { at: [x, KY + 0.1, KZ - 2.6], segs: 8 });
    b.box(3, 0.12, 1, P.cedarBeam, { at: [0, KY + 6.8, KZ], ...q });
    b.sym((s) => b.box(0.14, 0.75, 0.9, P.cedarBeam, { at: [s * 1.2, KY + 6.05, KZ], ...q }));
  }
  const C = new Bag(), S = new Bag();
  const k0 = open ? K - KW : K, kc = (k0 - K) / 2, kh = (k0 + K) / 2;
  tower(C, [kc, KR - 0.02, KZ], kh, K, 0.12, 0.85, { t: 0.7 });
  merlonBox(C, [kc, KR + 0.94, KZ], kh, K, { h: 0.85, n: 5, t: 0.7 });
  C.add(b, wall);
  // a battered foot
  ringWall(S, K, K, [[0.9, 0], [0, 2.4]], { sides: open ? ['+z', '-z', '-x'] : undefined });
  const S2 = new Bag();
  S2.join(S, [0, KY - 0.3, KZ]);
  if (!open) S2.add(b, tint(wall, -0.025));
  // masonry: big squared blocks, and rough-bossed stones at the corners
  const y = KY + 2.1 - (open ? 2.1 : 0), h = KR - y + 0.85, faces: [SideName, number, number][] = [['+z', 0, K], ['-z', 0, -K], ['-x', -K, 0], ...(open ? [] : ([['+x', K, 0]] as [SideName, number, number][]))];
  for (const [s, x, z] of faces) {
    const along = s === '+z' || s === '-z', o = open && along ? -1.75 : 0, w = open && along ? 14 - KW : 14;
    const slits = [{ x: 0, sill: KY + 8 - y, w: 0.3, h: 1.6, color: tint(wall, -0.5) }, ...(s === '+z' ? [] : [{ x: 0, sill: KY + 2.9 - y, w: 0.24, h: 1.3, color: tint(wall, -0.5) }])];
    b.ashlar(w - 3.1, h, 0, wall, { at: [x + (along ? o : 0), y, KZ + z + (s === '+z' ? 0.02 : s === '-z' ? -0.02 : 0)], facing: s, manner: 'block', course: 0.75, stone: 1.5, stones: 120, openings: slits, ...q, seed: 3 });
    for (const e of [-1, 1]) {
      if (open && along && e > 0) continue;
      b.ashlar(1.55, h, 0, fine, { at: [x + (along ? e * (K - 0.775) : Math.sign(x) * 0.02), y, KZ + z + (along ? Math.sign(z) * 0.02 : e * (K - 0.775))], facing: s, manner: 'drafted', boss: 'rough', course: 0.75, stone: 0.9, stones: 30, ...q, seed: 5 + e });
    }
  }
  // the door on the ground, under its arch, and the way up through the wall
  b.archway(2.2, 3.1, fine, { at: [-1.4, KY, KZ + K + 0.5], shape: 'pointed', open: 1.2, openH: 2.3, t: 0.96, back: tint(P.cedarBeam, -0.1), ...q });
  const st = new Bag();
  for (let i = 0; i < 5; i++) st.box(fr([-1.4, 0, KZ + K]), -1.3, 1.3, 0, KY * (1 - i / 5), 0.95 + i * 0.6, 0.95 + (i + 1) * 0.6);
  st.add(b, fine);
  b.beam([-K + 1, KR, KZ - K + 1], [-K + 1, KR + 5.4, KZ - K + 1], 0.12, 0.12, P.cedarBeam, q);
  b.box(1.7, 0.95, 0.05, P.linenSail, { at: [-K + 1.95, KR + 4.3, KZ - K + 1], ...q });

  // ---- the wall of the ward, with its walk and battlements
  const W = new Bag(), gaps = { '+z': [[-G, G]] as Pt[] };
  ringWall(W, X, Z, [[0.35, 0], [0, 1.6], [0, H + 0.8], [-0.6, H + 0.8], [-0.6, H], [-T, H], [-T, 0]], { gaps });
  for (const s of ['+z', '+x', '-z', '-x'] as const) {
    const { f, hl } = sideOf(X, Z, s);
    for (const [a, c] of s === '+z' ? [[-hl + 4, -3.6], [3.6, hl - 4]] : [[-hl + 4, hl - 4]]) merlons(W, f, a, c, H + 0.8, { h: 0.8, step: 2, t: 0.6, z: -0.3 });
  }
  // corner turrets and the two that flank the gate
  const slits = new Bag();
  const turret = (x: number, z: number, hx: number, hz: number, h: number) => {
    tower(W, [x, 0, z], hx, hz, h, 0.8, { lean: 0.008, t: 0.55 });
    merlonBox(W, [x, h + 0.79, z], hx - 0.08, hz - 0.08, { h: 0.75, n: 3, t: 0.55 });
    for (const s of ['+z', '+x', '-z', '-x'] as const) { const V = new Bag(); for (const y0 of [2.4, h - 2.4]) V.pane(sideOf(hx, hz, s).f, 0, y0, 0.2, 1.4, 0.03); slits.join(V, [x, 0, z]); }
  };
  b.sym((s) => { turret(s * 19, 17, 2.7, 2.7, 9); turret(s * 19, -17, 2.7, 2.7, 9); turret(s * 3.5, 17.4, 1.9, 2.3, 8.4); });
  W.box(fr([0, 0, Z]), -G, G, 4.6, 8.4, -T, 0.5);
  W.add(b, wall);
  slits.add(b, tint(wall, -0.5));
  b.archway(G * 2, 4.7, fine, { at: [0, 0, Z + 0.35], shape: 'pointed', open: 2.6, openH: 3.7, t: 0.5, ...q });
  b.box(2.6, 1.6, 0.16, P.cedarBeam, { at: [0, 2.6, Z - 0.6], ...q }); // the foot of a raised portcullis
  b.box(2.2, 1.2, 0.7, fine, { at: [0, 6, Z + 0.85], ...q }); // a box over the gate for dropping stones
  b.sym((s) => b.extrude([[-0.25, 0.6], [0.25, 0.6], [0.25, 0.3], [-0.25, 0]], 0.3, fine, { at: [s * 0.8, 5.4, Z + 0.85], rotY: Math.PI / 2, ...q }));
  const lay = { manner: 'block' as const, course: 0.7, stone: 1.4, ...q };
  b.sym((s) => b.ashlar(10.6, 5.8, 0, wall, { at: [s * 11, 1.6, Z + 0.02], ...lay, stones: 85, seed: 10 + s }));
  b.sym((s) => b.ashlar(28, 5.8, 0, wall, { at: [s * (X + 0.02), 1.6, 0], facing: s > 0 ? '+x' : '-x', ...lay, stones: 90, seed: 12 + s }));
  b.ashlar(32, 5.8, 0, wall, { at: [0, 1.6, -Z - 0.02], facing: '-z', ...lay, stones: 90, seed: 16 });

  // ---- vaulted ranges against the wall on three sides, open to the yard under pointed arches
  const V = new Bag(), dark = new Bag(), roof = new Bag(), ix = X - T, iz = Z - T;
  const side = (f: ReturnType<typeof fr>, x0: number, x1: number, n: number) => {
    arches(V, f, x0, x1, 0, 5.4, n, { open: 3, openH: 3.7, shape: 'pointed', t: 0.7 });
    dark.quad(f(x0, 0, -0.72), f(x1, 0, -0.72), f(x1, 4.4, -0.72), f(x0, 4.4, -0.72));
  };
  b.sym((s) => {
    side(fr([s * (ix - D), 0, (LZ[0] + LZ[1]) / 2], s > 0 ? -Math.PI / 2 : Math.PI / 2), -11.9, 11.9, 5);
    roof.flat(s > 0 ? ix - D : -ix, s > 0 ? ix : -ix + D, 5.3, LZ[0], LZ[1]);
    V.box(fr([s * (ix - D / 2), 0, LZ[1] - 0.4]), -D / 2, D / 2, 0, 5.4, -0.4, 0.4);
  });
  side(fr([0, 0, -iz + 3.4]), -(ix - D), ix - D, 5);
  roof.flat(-ix + D, ix - D, 5.3, -iz, -iz + 3.4);
  V.add(b, tint(wall, 0.02));
  roof.add(b, P.vaultPlaster);
  dark.add(b, tint(wall, -0.42));
  const up = new Bag();
  wallStair(up, fr([ix - 0.1, 0, 15.4], Math.PI / 2), 7, H, 1.3, 14);
  up.add(b, fine);

  // ---- the life of the yard
  cisternHead(b, [8.2, 0.05, 11.4], 0, { r: 0.6, h: 0.75, color: fine, trough: true });
  horse(b, [-8.6, 0, 12.6], 1.1, 0x5d4030);
  horse(b, [-10.6, 0, 9.4], 1.4, 0x9a8f82);
  donkey(b, [4.6, 0, 13], -2.2, { panniers: true });
  b.box(2.4, 1, 1.3, tint(P.summerGrass, 0.03), { at: [-10.9, 0, 13.6] });
  b.sym((s) => flame(b, [s * 2.05, 3.3, Z + 2.1], 4.5));
  flame(b, [-3, KY + 2.6, KZ + K + 0.3], 3.5);
  ringCollide(b, X, Z, T, -G, G);
  b.collider(14, 14, { at: [0, 0, KZ] });
  b.sym((s) => { b.collider(D, 23.8, { at: [s * (ix - D / 2), 0, -3.9] }); b.collider(5.4, 5.4, { at: [s * 19, 0, 17] }); b.collider(5.4, 5.4, { at: [s * 19, 0, -17] }); b.collider(3.8, 4.6, { at: [s * 3.6, 0, 17.4] }); });
  b.collider(ix * 2, 3.4, { at: [0, 0, -iz + 1.7] });
}

/** From 1191: what a demolition leaves. Every wall stands where it stood. */
function ruin(b: Builder) {
  const wall = tint(P.mizziLimestone, -0.03), q = { jitter: false }, green = P.bathaScrub;
  b.box((X - T) * 2 + 0.3, 0.05, (Z - T) * 2 + 0.3, mix(P.rendzinaSoil, P.summerGrass, 0.5), q);
  knoll(b);
  // the keep: stumps of four thick walls round a hollow full of fallen vault
  const y = KY - 0.3, a = KZ - K, c = KZ + K;
  stump(b, -K, K, a, a + KW, 1.7, 6.4, wall, { y, skin: ['-z', '+z'], profile: [1, 0.86, 0.6, 0.42, 0.3, 0.1, 0.2, 0], stones: 70 });
  stump(b, -K, -K + KW, a + KW, c - KW, 1.7, 5.4, wall, { y, skin: ['-x', '+x'], profile: [0.8, 0.5, 0.3, 0.1] });
  stump(b, K - KW, K, a + KW, c, 1.2, 3.4, wall, { y, skin: ['+x', '-x'], profile: [0.1, 0.4, 0.8, 0.6, 0.2, 0] });
  stump(b, -0.4, K - KW, c - KW, c, 1.1, 2.6, wall, { y, skin: ['+z'] });
  b.group({ at: [0, KY, KZ] }, () => rubble(b, 0.2, 0.4, 3.1, 14, wall, 1.2));
  b.group({ at: [0, KY - 0.35, KZ] }, () => { rubble(b, -4, 5.6, 2.3, 12, wall, 1); rubble(b, 8.4, -3, 1.7, 7, wall, 0.7); });
  // the ward wall, low and broken, with gaps
  const w = { skin: ['+z', '-z'] as SideName[] }, v = { skin: ['+x', '-x'] as SideName[] };
  stump(b, -X, -6.4, Z - T, Z, 0.9, 2.8, wall, w);
  stump(b, 3, 12, Z - T, Z, 0.7, 2, wall, w);
  stump(b, X - T, X, -9.6, 5.5, 0.8, 2.6, wall, v);
  stump(b, -X, -X + T, -Z + T, 13.4, 0.9, 3.4, wall, v);
  stump(b, -9, 13, -Z, -Z + T, 0.7, 2.6, wall, w);
  // the one range still under its vault, at the back of the west side, the plaster gone
  const V = new Bag(), dark = new Bag(), ix = X - T, z0 = LZ[0], z1 = z0 + 9.52, f = fr([-(ix - D), 0, (LZ[0] + LZ[1]) / 2], Math.PI / 2);
  arches(V, f, 11.9 - 9.52, 11.9, 0, 5.4, 2, { open: 3, openH: 3.7, shape: 'pointed', t: 0.7 });
  dark.quad(f(2.4, 0, -0.72), f(11.9, 0, -0.72), f(11.9, 4.4, -0.72), f(2.4, 4.4, -0.72));
  V.add(b, wall);
  dark.add(b, tint(wall, -0.42));
  b.box(0.9, 5.1, 9.52, wall, { at: [-ix + 0.45, 0, (z0 + z1) / 2], ...q });
  b.sym((s) => b.box(D, 5.4, 0.7, wall, { at: [-ix + D / 2, 0, s > 0 ? z1 - 0.36 : z0 + 0.36], ...q }));
  b.box(D - 0.1, 0.5, 9.4, mix(P.rendzinaSoil, P.summerGrass, 0.5), { at: [-ix + D / 2, 4.95, (z0 + z1) / 2], ...q });
  b.ashlar(9.5, 4.9, 0, wall, { at: [-ix - 0.02 + 0.01, 0.4, (z0 + z1) / 2], facing: '-x', manner: 'block', course: 0.6, stone: 1.2, stones: 60, ...q });
  stump(b, -ix, -ix + D, z1 - 0.7, z1 - 0.02, 0.1, 0.9, wall, { y: 5.4 });
  stump(b, -ix, -ix + 0.8, z0, z1 - 0.7, 0.1, 0.8, wall, { y: 5.35 });
  b.tree(0.6, { kind: 'bush', at: [-ix + 3, 5.35, z0 + 4], color: green });
  rubble(b, -13.6, -3.4, 2.4, 10, wall, 0.9);
  rubble(b, 18, 9.5, 2.4, 9, wall, 0.8);
  rubble(b, 15.4, 15.2, 2.2, 9, wall, 0.9);
  rubble(b, -13, -17, 1.8, 6, wall, 0.7);
  for (const [x, z, h] of [[-9, 11, 1], [11, 6, 1.2], [13.4, -9, 0.9], [-15.4, 3, 1.1], [3, 13, 0.7], [8, -14, 1], [-5, -13.4, 0.8], [2.4, 3.4, 0.7]] as const) b.tree(h, { kind: 'bush', at: [x, 0, z], color: green });
  goat(b, [-6, 0, 13.4], 0.6, { grazing: true });
  goat(b, [-3.8, 0, 14.4], 2.1);
  goat(b, [9.4, 0, 11], -0.9, { grazing: true });
  b.sym((s) => b.collider(3.5, 14, { at: [s * (K - KW / 2), 0, KZ] }));
  b.collider(14, 3.5, { at: [0, 0, KZ - K + KW / 2] });
  b.collider(4, 3.5, { at: [1.6, 0, KZ + K - KW / 2] });
  b.collider(13.5, T, { at: [-13.2, 0, Z - T / 2] });
  b.collider(9, T, { at: [7.6, 0, Z - T / 2] });
  b.collider(T, 15, { at: [X - T / 2, 0, -2] });
  b.collider(T, 31, { at: [-X + T / 2, 0, -2] });
  b.collider(22, T, { at: [2, 0, -Z + T / 2] });
  b.collider(D, 9.5, { at: [-ix + D / 2, 0, (z0 + z1) / 2] });
}

export const crusaderKeep: BuildingDef = {
  id: 'crusader-keep',
  name: 'Crusader keep and its yard',
  style: 'Crusader, twelfth century',
  date: 'about 1140 to 1191',
  summary:
    'A square stone tower with one vaulted hall above another, inside a walled yard, on a spur above the road by which pilgrims went up from Jaffa to Jerusalem. The walls are three and a half metres thick and take up most of the plan. ' +
    'The Kingdom of Jerusalem had few knights and much road, and many towers of this kind were built in its countryside in the twelfth century. ' +
    'The best known near here is Latrun, close to Emmaus, a castle founded about 1137, it seems, and later held by the Templars, as Toron of the Knights. Ramla had a castle too, which has gone without a trace that can be seen.',
  materials: ['limestone in squared blocks', 'rough-bossed corner stones', 'rubble and lime mortar inside the walls', 'lime plaster', 'timber for doors and hoists'],
  lookFor: [
    { label: 'Keep', note: 'A tower to live in and to hold out in. This one is 14 metres square, the size usually given for the keep at Latrun; its height is an estimate.', at: [-3.5, 10, 4.5] },
    { label: 'Barrel vault', note: 'The lower hall is one long pointed tunnel of stone, a store that cannot be set on fire. Looked at closely, one wall of the keep is left off to show it.', at: [3.6, 5.6, -2.6] },
    { label: 'Groin vault', note: 'Upstairs, two pointed vaults cross and their weight runs down to the four corners. In the country round here people went on roofing rooms in this way until about 1900.', at: [3.6, 11.2, -2.6] },
    { label: 'Rough-bossed corners', note: 'The masons dressed the edges of the corner stones flat and left the middle rough. It saves work and shows a blow less.', at: [-6.4, 8, 4.6] },
    { label: 'Vaulted ranges', note: 'Stables, kitchens and stores stand against the yard wall under pointed arches, and their flat roofs give the defenders room to move.', at: [-12.4, 3.4, -4] },
    { label: 'Gate', note: 'A pointed arch between two turrets, a grating that dropped, and a stone box above from which things could be thrown on whoever stood below.', at: [0, 5, 18.8] },
  ],
  modelledOn:
    'The keep follows Latrun in size (about 14 metres square with walls 3 to 4 metres thick, in Denys Pringle’s survey); there the inner enclosure was larger, about 72 by 55 metres. The yard at 40 by 36 metres and the two storeys are drawn from smaller towers of the kingdom such as the Red Tower in the Sharon plain (19.7 by 15.5 metres), excavated under Pringle in 1983.',
  influences: ['crusader-castles', 'templar-rounds'],
  revisions: [
    {
      year: 1191,
      note:
        'Saladin took the castles of this road in 1187. In the autumn of 1191, as Richard of England advanced from the coast, he had several pulled down, Latrun and Ramla among them, so that the Crusaders could not use them; his secretary Baha al-Din describes the work. Low walls, one vaulted range and heaps of stone are left. Such ruins were quarried by builders for centuries and used by shepherds.',
    },
  ],
  build(b) {
    if (b.since(1191)) ruin(b);
    else castle(b);
  },
};
