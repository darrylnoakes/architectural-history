import { P, goat, sheep, tint, type BuildingDef } from '@ah/kit';
import { LINE, Mesh, PEAK, Q, SHADE, WARD, ancientTower, backWalls, bx, curtain, fallen, hole, house, merlons, pot, rock, rockH, scrub, skin, solid, straightWay } from './shared';

export const rockRefuge: BuildingDef = {
  id: 'rock-refuge',
  name: 'A wall for emergencies',
  style: 'Late Roman and early Byzantine',
  date: 'about AD 550',
  summary:
    'For nearly seven centuries the rock had temples and no wall worth the name. When the empire could no longer keep raiders out of Greece the old line was made good, in haste and with whatever lay about: ancient blocks at the foot, then rubble and mortar. ' +
    'Procopius says that the emperor Justinian (527 to 565) rebuilt the walls of Corinth after earthquakes and closed the Isthmus with a wall. He does not speak of the rock, and the excavators gave him the first late work on it only with hesitation. ' +
    'Coins show when people needed it: there are many from 610 to 668 on the rock and few in the town below, and then none on the rock for some two hundred years. Whether anyone lived here in that time is not known.',
  materials: ['blocks of older buildings', 'rubble in lime mortar', 'bands of brick and broken tile', 'timber and tile for the huts'],
  lookFor: [
    { label: 'Reused blocks', note: 'Squared poros from Greek and Roman buildings, laid first because it was at hand and heavy. One stretch on the rock is made of nothing else.', at: [-13, 4.6, -1] },
    { label: 'Bands of brick', note: 'Level courses that tie the rubble together. They are usual in walls of this age; at this gate they are assumed.', at: [-6, 7, -1] },
    { label: 'Ancient tower', note: 'The Greek tower beside the gate, robbed at the top and put back into use as it stood.', at: [5, 8.4, 1.7] },
    { label: 'Cistern', note: 'Rain was the only water on most of the rock. The largest tank had a brick vault, perhaps of this time. Looked at closely, half of the vault is left off here.', at: [-13.4, 7, -12.6] },
    { label: 'Huts', note: 'Assumed: shelters for families who came up with their animals when an alarm was given.', at: [-3, 6.8, -14.4] },
  ],
  modelledOn:
    'The oldest medieval parts of the walls of Acrocorinth, as sorted by their mortar by Rhys Carpenter and Antoine Bon (Corinth III.2, 1936), and the great cistern under the later mosque platform. The gate, the height and the huts are restored.',
  build(b) {
    const c = tint(P.rubble, 0.01), open = b.cutaway, h = rockH(), bands = [2.6, 4.6];
    rock(b, { ward: tint(P.rendzinaSoil, 0.01) });
    straightWay(b, tint(P.wadiGravel, 0.01));
    const lay = { bands, bandH: 0.32, spolia: 2, spoliaColor: P.porosStone, inner: true };
    curtain(b, [-21, LINE], [-2.4, LINE], 2, 3.2, 9, c, { ...lay, seed: 61 });
    curtain(b, [7.7, LINE], [21, LINE], 2, 3.2, 9, c, { ...lay, seed: 62 });
    ancientTower(b, 8.2);
    fallen(b, 5, 8.2, -1.6, 2, 6, P.citadelStone, 5, 0.45);
    bx(b, 2.2, 7.7, 8.2, 9.2, 0.9, 1.4, c);
    merlons(b, 2.3, 7.6, 9.2, 1.4, c);
    // a small gate between two reused uprights, an old column drum for a bollard
    b.archway(4.6, 5.4, c, { at: [-0.1, 4.2, LINE - 1], open: 1.7, openH: 2.6, shape: 'flat', t: 2, ...Q });
    b.sym((s) => bx(b, s * 1.12 - 0.28 - 0.1, s * 1.12 + 0.28 - 0.1, 4.2, 6.8, LINE - 0.4, LINE + 0.12, P.porosStone));
    bx(b, -1.7, 1.5, 6.8, 7.35, LINE - 0.4, LINE + 0.14, P.marble);
    b.group({ at: [-0.1, 0, 0] }, () => skin(b, -2.3, 2.3, 7.4, 9.6, LINE, c, { seed: 63, bands: [0.4], bandH: 0.32 }));
    merlons(b, -2.3, 2.1, 9.6, LINE, c);
    b.box(0.85, 2.55, 0.12, P.oakDark, { at: [-1.1, 4.45, LINE - 2.4], rotY: -1.3, ...Q });
    b.cyl(0.42, 0.8, P.porosStone, { at: [2.3, 4.0, 2.4], segs: 10, ...Q });
    backWalls(b, 6.4, c, { spolia: 1.4, crenel: false, breast: 0.8, fill: 0.5 });
    solid(b, [-21, LINE], [-0.95, LINE], 2);
    solid(b, [0.75, LINE], [21, LINE], 2);
    b.collider(5.5, 6.8, { at: [4.95, 0, -1.8] });
    // ---- the cistern: a brick barrel vault standing half out of the ground
    {
      const x = -13.6, z0 = -17, z1 = -9, a = 2.6, y = WARD, V = new Mesh(), I = new Mesh(), n = 8, zc = open ? -13.4 : z1;
      const p = (i: number, r: number, z: number): [number, number, number] => { const u = (i / n) * Math.PI; return [x - Math.cos(u) * r, y + 1 + Math.sin(u) * r * 0.8, z]; };
      for (let i = 0; i < n; i++) { V.quad(p(i, a, zc), p(i + 1, a, zc), p(i + 1, a, z0), p(i, a, z0)); if (open) { I.quad(p(i + 1, a - 0.45, zc), p(i, a - 0.45, zc), p(i, a - 0.45, z0), p(i + 1, a - 0.45, z0)); V.quad(p(i, a - 0.45, zc), p(i + 1, a - 0.45, zc), p(i + 1, a, zc), p(i, a, zc)); } }
      V.add(b, tint(P.brickOrange, -0.02));
      I.add(b, P.cisternPlaster);
      const W = new Mesh();
      W.box(x - a, x - a + 0.5, y, y + 1.02, z0, z1).box(x + a - 0.5, x + a, y, y + 1.02, z0, z1);
      W.box(x - a, x + a, y, y + (open ? 1.02 : 1.02), z1 - 0.5, z1).box(x - a, x + a, y, y + 1.02, z0, z0 + 0.4);
      W.add(b, c);
      const E = new Mesh();
      for (const z of open ? [z0] : [z0, z1]) for (let i = 0; i < n; i++) { const q = p(i, a, z), r = p(i + 1, a, z); if (z === z0) E.tri([x, y + 1, z], r, q); else E.tri([x, y + 1, z], q, r); }
      E.add(b, tint(c, -0.03));
      if (open) bx(b, x - a + 0.5, x + a - 0.5, y, y + 0.6, z0 + 0.4, z1 - 0.5, P.water);
      else hole(b, x, y + 1.15, 0.9, 1, z1, SHADE, P.porosStone);
      b.collider(a * 2, z1 - z0, { at: [x, 0, (z0 + z1) / 2] });
    }
    // ---- huts leaning on the back wall, one unroofed to show it
    const hut = { wall: tint(c, -0.03), roof: tint(P.coppi, -0.05) };
    house(b, 4.6, 3.6, 2.2, [-6.6, WARD, -15.4], { ...hut, seed: 3, door: 0.6 });
    house(b, 4.2, 3.6, 2.1, [-1.6, WARD, -15.4], { ...hut, seed: 4, door: -0.5, form: open ? 'none' : 'gable', broken: 0.05 });
    house(b, 4.4, 3.4, 2.2, [4, WARD, -15.3], { ...hut, seed: 5, roof: P.thatch });
    house(b, 3.6, 3, 2, [-7.6, WARD, -7], { ...hut, seed: 6, rotY: Math.PI / 2, roof: P.thatch });
    for (const [x, z] of [[-3.4, -12.9], [-2.8, -13.1], [1.6, -13], [6, -13]] as const) pot(b, [x, WARD + 0.05, z], 0.3);
    b.cyl(0.4, 0.1, 0x6f675d, { at: [-1.4, WARD + 0.05, -10.6], segs: 7, ...Q });
    b.cone(0.18, 0.4, P.windowLit, { at: [-1.4, WARD + 0.12, -10.6], segs: 5, ...Q });
    b.light([-1.4, WARD, -10.6], 3.4, 0xff9a4a);
    goat(b, [2.4, WARD, -8.6], 0.5);
    sheep(b, [4.2, WARD, -9.6], 2.2, { grazing: true });
    sheep(b, [5.4, WARD, -7.8], -0.6);
    // what is left of the temple on the peak: its blocks have gone into the church there and the walls
    for (const [x, z, w] of [[14.6, -16, 3], [18.6, -13.4, 2.2], [15, -9.4, 2.6]] as const) b.box(w, 0.4, 0.9, P.porosStone, { at: [x, PEAK - 0.05, z], rotY: x * 0.4, ...Q });
    fallen(b, 16.5, PEAK, -12.6, 3.6, 12, P.porosStone, 8);
    scrub(b, h, [[-12, 8], [-7, 12], [8, 13], [11, 9], [-15, 12], [6, 4.4], [-6, 5.4], [14, 15], [19, -8], [13, -11], [-18, -6]]);
  },
};
