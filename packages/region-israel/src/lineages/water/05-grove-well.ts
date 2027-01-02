import { P, citrusTree, type Builder, donkey, mix, pricklyPear, saqiya, tint, crossVaultSize, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, flame, jar, patch, pool, rect, trough, type Bx, type V2 } from './shared';

/* Nothing is dug: the well is a dark mouth under its wheel. The gate is at +Z. */
const SX = 8.2, SZ = -8.4; // the middle of the animal's circle; the wheel hangs over the well at its left
const PX = -6.6, PZ = -4.2, PW = 8, PH = 1.5; // the pool
const VX = -8.6, VZ = -13.6; // the rooms

export const groveWell: BuildingDef = {
  id: 'grove-well',
  name: 'Well house of an orange grove',
  style: 'Late Ottoman farm building (bayyara)',
  date: 'about 1882',
  summary:
    'The heart of a bayyara, a walled orange grove with its own well. An orange tree must be watered all summer, so each grove needs a deep shaft and an animal to turn the wheel. A chain of pots fills a raised pool, and from there the water runs by its own weight along channels to every tree. ' +
    'Below are vaulted rooms for the workers and the tools; above, a cool room with a terrace where the owner’s family spent the summer. ' +
    'Oranges packed at Jaffa were being shipped to England by the 1850s. Arab growers founded most of the groves and bred the thick-skinned Jaffa orange; Jewish and German colonists learned the work from them and from their labourers. ' +
    'Many such houses stood round Jaffa, Lydda and Ramla, some two hundred of them near Jaffa alone in 1948. Few are left, and many of those are ruins.',
  materials: ['kurkar sandstone', 'lime plaster', 'timber wheel', 'clay pots', 'vines'],
  modelledOn: 'An invented example after surveyed well houses round Jaffa. The kinds of parts are usual; the plan differs from house to house.',
  revisions: [
    { year: 1905, note: 'In the early twentieth century many growers bought an engine, burning paraffin or heavy oil, to drive a pump. It stands in a shed beside the well, and its exhaust can be heard beating across the groves. The wheel is left in case it fails.' },
    { year: 1935, note: 'By the 1930s the channels are of concrete and the fruit leaves in wooden cases, each orange in tissue paper. Citrus was the largest export of Palestine under the British Mandate, roughly half of it from Arab and half from Jewish groves.' },
    { year: 1949, note: 'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, the owners of this grove among them, were expelled eastwards. The grove passed to the state’s custodian of absentees’ property. The rooms were walled up, the pool stood dry, and many such groves were later built over.' },
  ],
  lookFor: [
    { label: 'Wheel and chain of pots', note: 'A mule walks round, a flat wheel turns an upright one, and pots on an endless rope come up full. The machine is called a saqiya, or in this country an antiliya.', at: [3.1, 2.55, SZ] },
    { label: 'Raised pool', note: 'It stands higher than the grove so that the water runs out by itself. On summer evenings children swam in it.', at: [PX + 1, 1.6, PZ + 1] },
    { label: 'Channels', note: 'Each tree has its basin of earth. A boy with a hoe opened and closed the mud banks to send the water to one row after another.', at: [5.4, 0.35, 5.3] },
    { label: 'Domed roofs', note: 'The rooms are cross-vaulted in stone, as nearly every house then was, and each vault shows as a low dome.', at: [-6.2, 5.1, VZ] },
    { label: 'Gate and trough', note: 'The gate to the road, with water outside for passing animals. To give water to travellers was held to be a good deed.', at: [4.0, 0.7, 16.6] },
  ],
  build(b) {
    const kur = P.kurkarSandstone, lime = tint(P.limePlasterLevant, -0.03), soil = P.hamraSoil;
    const engine = b.since(1905), concrete = b.since(1935) , shut = b.since(1949);
    const wet = !shut;

    // ---- ground: the red soil of the grove, the yard in front of the house
    patch(b, -16.2, 16.2, 1.6, 15.9, 0.05, soil);
    patch(b, -1.5, 1.5, 1.6, 16.8, 0.08, tint(P.rendzinaSoil, 0.02));
    patch(b, -16.2, 16.2, -16.2, 1.6, 0.04, mix(soil, P.rendzinaSoil, 0.65));

    // ---- the wall of the grove and its gate
    const wall = { manner: 'block' as const, course: 0.45, ...J };
    b.sym((s) => {
      b.ashlar(14.6, 1.9, 0.5, kur, { at: [s * 9.2, 0, 16.2], ...wall, stones: 70, only: ['+z'] });
      boxes(b, [[s * 16.25, 0, -0.1, 0.5, 1.9, 32.1]], tint(kur, -0.01));
      boxes(b, [[s * 9.2, 1.9, 16.2, 14.7, 0.12, 0.62], [s * 16.25, 1.9, -0.1, 0.62, 0.12, 32.1]], tint(kur, 0.05));
    });
    boxes(b, [[0, 0, -16.35, 32.9, 1.9, 0.5], [0, 1.9, -16.35, 33, 0.12, 0.62]], kur);
    b.archway(4.2, 3.7, kur, { at: [0, 0, 16.2], t: 0.8, open: 2.5, openH: 2.9, shape: 'round', surround: tint(kur, 0.08) });
    b.box(4.6, 0.2, 1.05, tint(kur, 0.06), { at: [0, 3.7, 16.2], ...J });
    b.sym((s) => b.box(0.09, 2.2, 1.2, P.cedarBeam, { at: [s * 1.22, 0.05, 15.3], rotY: s * 0.25, ...J }));
    trough(b, 2.6, [4.0, 0, 16.9], tint(kur, 0.05), 'x', 0.6, 0.75, wet);

    // ---- the house: two vaulted rooms, one room above, a terrace
    const vo = { bays: [2, 1] as [number, number], roof: 'domed' as const, t: 0.8, arch: 'round' as const, manner: 'block' as const, stones: 50, collide: true };
    const sz = crossVaultSize(4.5, 4.4, 4.0, vo), zf = VZ + sz.d / 2;
    const blockd = tint(P.silicateBrick, -0.03);
    b.crossVault(4.5, 4.4, 4.0, kur, { at: [VX + 1.0, 0, VZ], ...vo, sides: { '+z': [{ kind: 'door', w: 1.2, h: 2.3, shape: 'round', color: P.doorGreenLevant }, { kind: 'door', w: 1.2, h: 2.3, shape: 'round', color: P.doorGreenLevant }], '-z': 'wall', '+x': { kind: 'window', w: 0.7, h: 0.9 }, '-x': 'wall' } });
    // the upper room over the left bay
    const ux = VX + 1.0 - 2.25, ur = sz.roof;
    b.ashlar(5.0, 3.3, 5.0, lime, { at: [ux, ur - 0.02, VZ], manner: 'plain', ...J, openings: [{ x: -0.95, w: 0.75, h: 1.5, sill: 0.8, shape: 'round' }, { x: 0.95, w: 0.75, h: 1.5, sill: 0.8, shape: 'round' }, { side: '+x', x: 0.8, w: 1.0, h: 2.1, shape: 'round', color: P.shutterBlueLevant }, { side: '-x', w: 0.75, h: 1.4, sill: 0.9, shape: 'round' }] });
    b.box(5.3, 0.16, 5.3, tint(kur, 0.06), { at: [ux, ur + 3.26, VZ], ...J });
    for (const [w, d, x, z] of [[5.3, 0.25, 0, 2.52], [5.3, 0.25, 0, -2.52], [0.25, 4.8, 2.52, 0], [0.25, 4.8, -2.52, 0]] as const) boxes(b, [[ux + x, ur + 3.42, VZ + z, w, 0.42, d]], lime);
    b.dome(2.1, P.vaultPlaster, { at: [ux, ur + 3.42, VZ], squash: 0.3, segs: 14 });
    if (!shut) for (const x of [-0.95, 0.95]) b.sym((s) => b.panel(0.36, 1.5, P.shutterBlueLevant, { at: [ux + x + s * 0.57, ur + 0.78, VZ + 2.5], depth: 0.05 }));
    // the terrace: a parapet, a trellis with a vine
    const tx = VX + 1.0 + sz.w / 2, t0 = ux + 2.5;
    boxes(b, [[(t0 + tx) / 2, ur - 0.02, zf - 0.13, tx - t0, 0.6, 0.26], [(t0 + tx) / 2, ur - 0.02, 2 * VZ - zf + 0.13, tx - t0, 0.6, 0.26], [tx - 0.13, ur - 0.02, VZ - 0.7, 0.26, 0.6, sz.d - 1.9]], lime);
    trellis(b, t0 + 0.2, tx - 0.4, VZ - 2.2, VZ + 2.2, ur, 2.3, shut ? 2 : 5);
    // the stair up, along the right end
    {
      const S = new Bag(), n = 17, run = 0.36;
      for (let i = 0; i < n; i++) S.box([tx + 0.62, 0, zf + 1.6 - i * run - run / 2, 1.2, ((i + 1) * ur) / n, run]);
      S.put(b, tint(kur, 0.03), J);
      b.collider(1.2, n * run, { at: [tx + 0.62, 0, zf + 1.6 - (n * run) / 2] });
    }

    // ---- the raised pool, its steps and buttresses
    {
      const x0 = PX - PW / 2, x1 = PX + PW / 2, z0 = PZ - PW / 2, z1 = PZ + PW / 2, t = 0.55, R: Bx[] = [];
      for (const s of [1, -1]) R.push([PX, 0, PZ + s * (PW - t) / 2, PW, PH, t], [PX + s * (PW - t) / 2, 0, PZ, t, PH, PW - 2 * t]);
      for (const s of [1, -1]) for (const k of [-2.4, 0, 2.4]) if (!(s > 0 && k === 2.4)) R.push([PX + k, 0, PZ + s * (PW / 2 + 0.18), 0.6, PH - 0.25, 0.4]);
      boxes(b, R, tint(lime, -0.04));
      boxes(b, [[PX, 0, PZ, PW - 1, 0.3, PW - 1]], P.cisternPlaster);
      if (wet) pool(b, rect(x0 + t, x1 - t, z0 + t, z1 - t), PH - 0.22, mix(P.water, P.algaeGreen, 0.25));
      else for (const [x, z] of [[-7, -5], [-5, -3], [-8.4, -2.4]] as const) b.tree(0.8, { kind: 'bush', at: [x, 0.25, z], color: P.bathaScrub });
      b.stairs(1.3, PH, 1.5, 6, tint(kur, 0.04), { at: [PX + 2.4, 0, z1 + 0.75] });
      b.collider(PW, PW, { at: [PX, 0, PZ] });
    }

    // ---- the wheel under its trellis, the flume to the pool
    saqiya(b, [SX, 0, SZ], -Math.PI / 2, { ox: false, brick: kur, track: tint(soil, 0.08), color: tint(P.oak, 0.02) });
    if (!engine) donkey(b, [SX + 0.4, 0.05, SZ + 2.9], -Math.PI / 2, { color: tint(P.oakDark, 0.08) });
    {
      const xa = 2.45, xb = PX + PW / 2 - 0.3, ya = 1.86, yb = PH + 0.05, zt = SZ + 0.95, U = new Bag();
      const at = (k: number, y: number, z: number): [number, number, number] => [xa + (xb - xa) * k, ya + (yb - ya) * k + y, z];
      for (const s of [1, -1]) U.quad(at(0, 0, zt + s * 0.2), at(1, 0, zt + s * 0.2), at(1, 0.22, zt + s * 0.2), at(0, 0.22, zt + s * 0.2));
      U.quad(at(0, 0, zt - 0.2), at(0, 0, zt + 0.2), at(1, 0, zt + 0.2), at(1, 0, zt - 0.2));
      U.put(b, P.cedarBeam, J);
      if (wet && !engine) { const W = new Bag(); W.quad(at(0, 0.14, zt + 0.19), at(1, 0.14, zt + 0.19), at(1, 0.14, zt - 0.19), at(0, 0.14, zt - 0.19)); W.put(b, P.water, { mat: 'glass', jitter: false }); }
      for (const k of [0.12, 0.5, 0.86]) { const p = at(k, 0, zt); boxes(b, [[p[0], 0, zt, 0.4, p[1], 0.5]], kur); }
    }
    trellis(b, SX - 4.5, SX + 4.5, SZ - 4.5, SZ + 4.5, 0, 3.2, 13);
    b.collider(7, 7, { at: [SX, 0, SZ] });
    b.collider(2.2, 3.4, { at: [SX - 5.1, 0, SZ] });

    // ---- the grove: a main channel along the yard, one to each row, trees in round basins
    const ch = concrete ? P.concrete : tint(soil, -0.1), dug = mix(soil, P.soil, 0.45);
    const L: Bx[] = [], G: V2[][] = [];
    const run = (x0: number, x1: number, z0: number, z1: number) => {
      const X = x1 - x0 > z1 - z0, c = (x0 + x1) / 2, d = (z0 + z1) / 2;
      for (const s of [1, -1]) L.push(X ? [c, 0, d + s * 0.29, x1 - x0, 0.26, 0.2] : [c + s * 0.29, 0, d, 0.2, 0.26, z1 - z0]);
      G.push(X ? rect(x0, x1, d - 0.19, d + 0.19) : rect(c - 0.19, c + 0.19, z0, z1));
    };
    run(-2.4, 14.6, 2.3, 2.9);
    run(-14.6, -2.2, 2.3, 2.9);
    for (const x of [-10.2, -5.4, 5.4, 10.2]) run(x - 0.3, x + 0.3, 3, 14.8);
    boxes(b, L, ch);
    for (const g of G) wet ? pool(b, g, 0.17, mix(P.water, P.hamraSoil, 0.15)) : null;
    boxes(b, [[-2.45, 0.02, 1.2, 0.5, 0.55, 2.2]], ch); // out of the pool's corner
    let i = 0;
    const basins = new Bag();
    for (const x of [-12.6, -7.8, 7.8, 12.6, -3.6, 3.6]) for (const z of [4.7, 8.1, 11.5, 14.4]) {
      i++;
      if (Math.abs(x) < 4 && z > 14) continue;
      if (shut && i % 3 === 0) continue;
      basins.sheet(Array.from({ length: 8 }, (_, k): V2 => [x + Math.sin((k * Math.PI) / 4) * 1.15, z + Math.cos((k * Math.PI) / 4) * 1.15]), 0.065);
      citrusTree(b, 2.7 + ((i * 7) % 5) * 0.12, [x, 0, z], { seed: i, fruit: i % 3 === 1 });
    }
    basins.put(b, dug, J);
    for (const [x, z] of [[15.2, 0.2]] as const) pricklyPear(b, 1.9, [x, 0, z], { w: 1.6, seed: Math.round(x + z) });

    // ---- jars, baskets of fruit, a lamp at the door
    if (!shut) {
      for (const [x, z] of [[-10.9, -10.2], [-10.3, -9.9]] as const) jar(b, 0.26, [x, 0.04, z]);
      flame(b, [VX + 1.0, 2.6, zf + 0.12], 3);
      b.loose(() => { if (!concrete) for (const [x, z] of [[-2.6, -9.6], [-2.0, -9.2], [-2.7, -8.8]] as const) { b.lathe([[0.26, 0], [0.4, 0.4], [0.36, 0.4]], P.reedMat, { at: [x, 0.04, z], segs: 8, ...J }); b.blob(0.33, 0xdf8a2e, { at: [x, 0.42, z], detail: 0, stretch: [1, 0.5, 1] }); } });
      if (!concrete) donkey(b, [-0.2, 0.05, 11.4], 0.1, { panniers: 0xdf8a2e });
    }

    // ================= what the revisions change
    if (engine) {
      const ex = 13.6, ez = -13.6;
      boxes(b, [[ex, 0, ez - 1.55, 3.4, 2.4, 0.2], [ex + 1.6, 0, ez, 0.2, 2.4, 3], [ex - 1.6, 0, ez - 0.5, 0.2, 2.4, 2]], tint(kur, 0.03));
      b.box(4.0, 0.08, 3.9, P.tinSheet, { at: [ex, 2.5, ez], rot: [0.09, 0, 0], ...J });
      boxes(b, [[ex, 0.05, ez - 0.2, 1.7, 0.35, 0.9], [ex, 0.4, ez - 0.2, 1.1, 0.55, 0.55]], P.concrete);
      b.log(0.24, 0.9, P.doorGreen, { at: [ex, 0.85, ez - 0.2], segs: 8, ...J });
      b.sym((s) => b.cyl(0.52, 0.1, P.castIron, { at: [ex + 0.3, 0.9, ez - 0.2 + s * 0.42 - 0.05], rot: [Math.PI / 2, 0, 0], segs: 12, ...J }));
      b.beam([ex - 0.6, 1.1, ez - 0.4], [ex - 0.6, 4.5, ez - 0.4], 0.15, 0.15, P.rust, J);
      // the belt's work is done by a pipe up out of the well and over to the pool
      const px = SX - 5.1 + 0.9;
      b.beam([px, 0.2, SZ - 0.75], [px, 2.0, SZ - 0.75], 0.16, 0.16, P.rust, J);
      b.beam([px, 1.95, SZ - 0.75], [PX + PW / 2 - 0.7, 1.85, SZ + 0.6], 0.16, 0.16, P.rust, J);
      b.beam([ex - 1.7, 0.35, ez + 0.6], [px, 0.35, SZ - 1.1], 0.12, 0.12, P.rust, J);
      b.collider(3.6, 3.4, { at: [ex, 0, ez] });
    }
    if (concrete && !shut) {
      const C: Bx[] = [];
      for (let k = 0; k < 14; k++) C.push([-1.7 + (k % 4) * 0.82, 0.04 + Math.floor(k / 8) * 0.4, -10.2 + (Math.floor(k / 4) % 2) * 0.55, 0.76, 0.36, 0.46]);
      boxes(b, C, P.pine);
      boxes(b, [[1.2, 0.04, -7.4, 0.76, 0.36, 0.46], [1.2, 0.36, -7.4, 0.6, 0.12, 0.34]], P.pine);
    }
    if (shut) {
      // doors and windows closed with cement blocks
      for (const s of [1, -1]) b.panel(1.3, 2.4, blockd, { at: [VX + 1.0 + s * 2.25, 0, zf + 0.02], shape: 'round', depth: 0.06 });
      for (const x of [-0.95, 0.95]) b.panel(0.8, 1.55, blockd, { at: [ux + x, ur + 0.76, VZ + 2.5], shape: 'round', depth: 0.06 });
    }

    b.sym((s) => { b.collider(14.4, 0.6, { at: [s * 9.3, 0, 16.2] }); b.collider(0.6, 32, { at: [s * 16.25, 0, -0.1] }); });
    b.collider(33, 0.6, { at: [0, 0, -16.35] });
  },
};

/** Vines on a frame of poles: posts, bars, and a broken roof of leaves. */
function trellis(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, n: number): void {
  const T = new Bag(), W = x1 - x0, D = z1 - z0;
  for (const x of [x0, x1]) for (const z of [z0, z1]) T.box([x, y, z, 0.16, h, 0.16]);
  for (const z of [z0, z1]) T.box([(x0 + x1) / 2, y + h - 0.02, z, W + 0.5, 0.12, 0.12]);
  for (let i = 0; i <= 5; i++) T.box([x0 + (W * i) / 5, y + h + 0.08, (z0 + z1) / 2, 0.07, 0.07, D + 0.5]);
  T.put(b, P.stockadeTimber, J);
  for (let i = 0; i < n; i++) {
    // leaves over the edges first, so that the wheel can be seen through the middle
    const a = i * 2.4, r = 0.5 + 0.5 * ((i * 5) % 7) / 7;
    b.blob(0.75 + 0.3 * ((i * 3) % 4) / 4, tint(P.vineLeaf, (((i * 5) % 6) - 3) * 0.012), { at: [(x0 + x1) / 2 + (Math.sin(a) * r * W) / 2, y + h + 0.25, (z0 + z1) / 2 + (Math.cos(a) * r * D) / 2], detail: 0, stretch: [1.5, 0.32, 1.3], rotY: a });
  }
}
