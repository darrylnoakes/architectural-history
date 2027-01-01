import { P, cisternHead, donkey, oliveTree, sheep, tint, vineRow, waterJars, type BuildingDef, type PitSpec } from '@ah/kit';
import { Mass, SHADE, dryWall, roundWall, type V } from './shared';

/** About 40 to 135: a walled yard with a tower, presses, a ritual bath, a dovecote, and at the end a tunnel. */
export const towerFarm: BuildingDef = {
  id: 'tower-farm',
  name: 'Estate with a tower',
  style: 'Late Second Temple period, Roman Judaea',
  date: 'about AD 50',
  summary:
    'The house of a landowner in Roman Judaea, with rooms on two sides of a walled yard and a tower at one corner. The tower was a strong store, a lookout and a sign of rank; its foot is wrapped in a sloping skirt of heavy stones, perhaps against attackers, perhaps against earthquakes. ' +
    'Oil and wine were made here for sale. The stepped bath in the yard points to a Jewish household that kept the laws of purity. ' +
    'Estates of this kind have been excavated on Ramat Hanadiv above the coast, built in Herod’s time and left during the revolt against Rome of 66 to 70. Others lasted until the revolt of 132 to 135. ' +
    'Under Jewish villages of the foothills lie crawling tunnels cut between older cisterns and cellars. A list by Dvir Raviv and Boaz Zissu has 439 of them at 252 places; fewer than half can be dated, and most of those belong to the years between the two revolts or to the second revolt itself.',
  materials: ['limestone blocks with sunk margins', 'field stone', 'lime plaster', 'timber and rolled earth roofs', 'soft chalk below ground'],
  lookFor: [
    { label: 'Sloping skirt', note: 'Heavy stones laid against the foot of the tower at a steep slope. The tower at Qumran has a famous one, and the walls of the tower at Khirbet el-Muraq, a mansion near Hebron, were built in a similar way.', at: [-7.5, 1.7, -4.7] },
    { label: 'Drafted blocks', note: 'Each stone has a flat margin sunk round a raised face, the fashion of Herod’s builders. The cheaper walls round the yard are field stones.', at: [-7.5, 6.2, -6.4] },
    { label: 'Ritual bath', note: 'Steps lead down the full width of a plastered pool filled by rain. Such baths are common in Jewish houses and farms from about 100 BC.', at: [-7.4, 0.2, 1.2] },
    { label: 'Oil press', note: 'Olives were crushed by a wheel in a round basin, then squeezed in baskets under a long beam with stones hung on its end.', at: [8.7, 1.8, -1.2] },
    { label: 'Dovecote', note: 'Hundreds of small niches for pigeons, kept for meat and for the dung that manured the vines. Most in the foothills were underground; a round tower for pigeons stood at Horvat ’Eleq on Ramat Hanadiv.', at: [10.6, 4.3, 11.9] },
    { label: 'Cistern', note: 'Rain from the roofs was kept in a plastered hollow in the chalk. In the last years of the farm a crawl-way was cut from it, too low to stand in.', at: [2.4, 0.7, -5.4] },
  ],
  modelledOn: 'Generic, drawing on Horvat ’Aqav and Horvat ’Eleq (excavated by Yizhar Hirschfeld), the first of which has a ritual bath, and on the wine-making settlement at Qalandiya north of Jerusalem (Yitzhak Magen); the tunnel on hiding complexes of the foothills studied by Amos Kloner and Boaz Zissu. Tunnels are far longer and more winding than this one.',
  influences: ['herod-rome'],
  revisions: [
    { year: 132, note: 'By 132 a tunnel has been cut in the chalk from the side of the cistern to a small chamber, high enough only to crawl through. A stone slab in the yard is drawn half aside from its mouth. Cassius Dio, writing about eighty years later, says that the rebels under Bar Kokhba prepared such passages under the ground.' },
  ],
  build(b) {
    const stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, 0.02), tint(P.mizziLimestone, -0.02)]), rough = P.fieldStone, plaster = P.limePlasterLevant;
    const roofMud = tint(P.mudPlasterLevant, 0.02), yard = tint(P.rendzinaSoil, 0.01);
    const tunnel = b.since(132), open = b.cutaway;

    // ---- the ground, left out where it is dug
    const G = new Mass();
    G.floor(-11, 11, -14, -9.4, 0.03, yard);
    G.floor(-11, -2.2, -9.4, -2.6, 0.03, yard);
    G.floor(6.2, 11, -9.4, 6, 0.03, yard);
    G.floor(-4.6, 6.2, 3.8, 6, 0.03, yard);
    G.floor(-11, -4.6, 4.8, 6, 0.03, yard);
    G.floor(-0.7, 6.2, -9.4, -8.1, 0.03, yard);
    G.floor(5.1, 6.2, -8.1, -2.4, 0.03, yard);
    if (tunnel) { G.floor(-4.6, -2.9, -2.6, 3.8, 0.03, yard); G.floor(-2.9, 6.2, 1.5, 3.8, 0.03, yard); G.floor(5.1, 6.2, -2.4, 1.5, 0.03, yard); }
    else { G.floor(-4.6, 6.2, -2.7, 3.8, 0.03, yard); G.floor(-2.2, -0.3, -9.4, -2.7, 0.03, yard); }
    G.floor(-3.6, 0.6, 6, 17.6, 0.03, tint(P.rendzinaSoil, 0.02));
    G.floor(12.6, 16.8, -13.4, 5.4, 0.03, tint(P.rendzinaSoil, -0.04));
    G.put(b);

    // ---- the tower: 7 m square, 9 m high, and its skirt
    const tx = -7.5, tz = -10.5, S = 3.5, H = 9;
    b.ashlar(S * 2, H, S * 2, stone, {
      at: [tx, 0, tz], manner: 'drafted', boss: 'fine', course: 0.75, stone: 1.35, stones: 130, jitter: false,
      openings: [{ sill: 3.3, w: 1, h: 1.9, color: SHADE }, { x: 0, sill: 6.7, w: 0.5, h: 0.8 }, { side: '+x', x: -0.4, sill: 6.7, w: 0.5, h: 0.8 }, { side: '-x', sill: 6.7, w: 0.5, h: 0.8 }, { side: '-z', sill: 6.7, w: 0.5, h: 0.8 }],
    });
    const T = new Mass(), foot = S + 1.55, sh = 2.9, rows = 5, C = [rough, tint(rough, -0.04), tint(rough, 0.03), tint(rough, -0.02)];
    for (let i = 0; i < 4; i++) T.at(tx, 0, tz, (i * Math.PI) / 2, () => {
      for (let j = 0; j < rows; j++) {
        const y0 = (sh * j) / rows, y1 = (sh * (j + 1)) / rows, r0 = foot - (1.5 * j) / rows, r1 = foot - (1.5 * (j + 1)) / rows, n = 5 + (j % 2);
        for (let k = 0; k < n; k++) {
          const q = (r: number, y: number, u: number): V => [-r + 2 * r * u, y, r];
          T.face([q(r0, y0, k / n), q(r0, y0, (k + 1) / n), q(r1, y1, (k + 1) / n), q(r1, y1, k / n)], C[(k * 3 + j * 5 + i) % 4]);
        }
      }
      T.face([[-foot + 1.5, sh, foot - 1.5], [foot - 1.5, sh, foot - 1.5], [S - 0.1, sh, S - 0.1], [-S + 0.1, sh, S - 0.1]], C[1]);
    });
    // a parapet and a flat roof
    for (const s of [-1, 1]) {
      T.box(tx - S, tx + S, H, H + 0.8, tz + s * (S - 0.2) - 0.2, tz + s * (S - 0.2) + 0.2, stone);
      T.box(tx + s * (S - 0.2) - 0.2, tx + s * (S - 0.2) + 0.2, H, H + 0.8, tz - S + 0.4, tz + S - 0.4, stone);
    }
    T.floor(tx - S + 0.4, tx + S - 0.4, tz - S + 0.4, tz + S - 0.4, H + 0.05, roofMud);
    // the door is on the upper floor: a ladder that can be drawn up
    T.loose(() => {
      for (const x of [-0.3, 0.3]) T.rod([tx + x, 0, tz + S + 2.3], [tx + x, 3.5, tz + S + 0.05], 0.1, P.cedarBeam);
      for (let i = 1; i < 11; i++) { const k = i / 11; T.rod([tx - 0.32, 3.5 * k, tz + S + 2.3 - 2.25 * k], [tx + 0.32, 3.5 * k, tz + S + 2.3 - 2.25 * k], 0.06, P.cedarBeam); }
    });
    T.put(b);
    b.collider(foot * 2, foot * 2, { at: [tx, 0, tz] });

    // ---- the yard wall and its gate of blocks
    const wallH = 2.7, fz = 6;
    for (const [x0, x1, seed] of [[-11, -3.1, 3], [0.1, 11, 4]] as const) {
      b.ashlar(x1 - x0, wallH, 0.6, rough, { at: [(x0 + x1) / 2, 0, fz - 0.3], manner: 'rubble', only: ['+z'], stones: 60, seed, top: tint(rough, 0.03), jitter: false });
      b.collider(x1 - x0, 0.6, { at: [(x0 + x1) / 2, 0, fz - 0.3] });
    }
    b.ashlar(0.6, wallH, 10.4, rough, { at: [-10.7, 0, 0.2], manner: 'rubble', only: ['-x'], stones: 50, seed: 5, top: tint(rough, 0.03), jitter: false });
    b.collider(0.6, 10.4, { at: [-10.7, 0, 0.2] });
    b.ashlar(4.6, 3.6, 0.9, stone, { at: [-1.5, 0, fz - 0.35], manner: 'drafted', course: 0.6, stones: 60, openings: [{ w: 1.9, h: 2.5, through: true }] });
    for (const s of [-1, 1]) b.collider(1.35, 0.9, { at: [-1.5 + s * 1.62, 0, fz - 0.35] });
    b.box(0.95, 2.4, 0.09, P.cedarBeam, { at: [-2.55, 0.05, fz - 1.25], rotY: 1.35 });

    // ---- the family's rooms across the back
    const wall = { manner: 'rubble' as const, upper: { from: 1.1, color: plaster }, stones: 70, jitter: false };
    const door = (x: number) => ({ x, w: 0.95, h: 1.8, surround: stone }), slit = (side: '-z' | '+x' | '+z', x: number, sill = 1.9) => ({ side, x, sill, w: 0.5, h: 0.6 });
    b.ashlar(15, 3.1, 4.6, rough, { at: [3.5, 0, -11.7], ...wall, only: ['+z', '-z', '+x'], openings: [door(-5.6), door(-1.6), slit('+z', -3.6), slit('+z', 0.9), slit('-z', -5), slit('-z', 0), slit('-z', 5), slit('+x', 0)] });
    b.mudRoof(15, 4.6, roofMud, { at: [3.5, 3.1, -11.7], logs: 0.2, spacing: 1, parapet: 0.35, only: ['+z'], logColor: P.cedarBeam });
    // an upper room over the left end
    b.ashlar(6, 2.5, 4.2, plaster, { at: [-0.8, 3.3, -11.7], manner: 'plain', jitter: false, openings: [{ side: '+x', x: 0.9, w: 0.85, h: 1.7 }, slit('+z', -1.2, 1), slit('+z', 1.2, 1), slit('-z', 0, 1)] });
    b.mudRoof(6, 4.2, roofMud, { at: [-0.8, 5.8, -11.7], logs: 0, parapet: 0.3 });
    b.collider(15, 4.6, { at: [3.5, 0, -11.7] });

    // ---- the press house on the right, its roof off when looked into
    const px = 8.7, z0 = -9.4, z1 = 5.4, pl = z1 - z0, pw = 4.6, ph = 2.9;
    b.ashlar(0.6, ph, pl, rough, { at: [px + pw / 2 - 0.3, 0, (z0 + z1) / 2], ...wall, upper: undefined, only: ['+x'], openings: [slit('+x', -4), slit('+x', 1), slit('+x', 5)], seed: 7 });
    b.ashlar(pw - 0.6, ph, 0.55, rough, { at: [px - 0.3, 0, z1 - 0.28], ...wall, stones: 30, only: ['-z'], seed: 8 });
    // open to the yard between square piers
    const N = new Mass();
    for (const z of [-9.1, -5.7, -2.2, 1.5, 5.1]) { N.box(6.4, 7, 0, ph - 0.35, z - 0.3, z + 0.3, stone); b.collider(0.6, 0.6, { at: [6.7, 0, z] }); }
    N.box(6.42, 6.98, ph - 0.35, ph, z0, z1, P.cedarBeam, { under: true });
    N.box(6.5, 6.9, 0, 0.9, -9.1, -5.7, rough);
    N.floor(7, 10.4, z0, z1 - 0.5, 0.05, tint(P.chalkCut, -0.08));
    N.put(b);
    if (!open) b.mudRoof(pw, pl, roofMud, { at: [px, ph, (z0 + z1) / 2], logs: 0, parapet: 0.35 });
    else b.box(0.6, 0.35, pl, roofMud, { at: [px + pw / 2 - 0.3, ph, (z0 + z1) / 2], jitter: false });
    b.collider(0.6, pl, { at: [px + pw / 2 - 0.3, 0, (z0 + z1) / 2] });
    b.collider(pw, 0.55, { at: [px, 0, z1 - 0.28] });
    b.beamPress({ at: [8.7, 0.05, -4.6], len: 5, weights: 3, stone });
    b.crushBasin(0.85, { at: [8.6, 0.05, 1.6], rotY: 1.8, stone: tint(stone, -0.04) });
    waterJars(b, [9.8, 0.05, 4], -Math.PI / 2, { kind: 'zir', n: 2 });

    // ---- the ritual bath
    b.mikveh(1.9, 3.8, 2, { at: [-7.4, 0, 1.2], paving: tint(stone, 0.02), margin: 1.8, divider: true });

    // ---- the cistern, and from 132 the tunnel that leaves it: open to view only when looked into
    const pits: PitSpec[] = [{ x: 0, z: 0, w: 2.2, d: 2.2, depth: 2.2, color: P.cisternPlaster, water: tunnel ? undefined : 1.5, closed: !open, mouth: 0.8, skip: tunnel ? ['+z'] : undefined }];
    if (tunnel) {
      const cut = { depth: 2.2, color: P.chalkCut, closed: !open };
      pits.push(
        { x: 0, z: 2.5, w: 0.75, d: 2.8, skip: ['-z', '+z'], ...cut },
        { x: -1, z: 4.3, w: 2.75, d: 0.8, skip: ['-z', '-x'], ...cut },
        { x: -3.05, z: 4.3, w: 1.35, d: 1.9, mouth: 0.8, skip: ['+x'], ...cut },
      );
    }
    if (tunnel) {
      b.cutPits(pits, { at: [2.4, 0, -5.4], paving: P.nariChalk, margin: 1.8, rough: false });
      if (!open) {
        // the slab, half drawn aside from the hole
        b.box(1.15, 0.16, 1.05, tint(stone, -0.03), { at: [-0.1, 0.1, -1.2], rotY: 0.3, jitter: false });
      } else b.box(1.15, 0.16, 1.05, tint(stone, -0.03), { at: [-2.1, 0.1, -1.6], rotY: 0.3, jitter: false });
    } else b.cutPits(pits, { at: [2.4, 0, -5.4], paving: P.nariChalk, margin: 1.8, rough: false });
    if (!open) cisternHead(b, [2.4, 0.09, -5.4], 0.3, { r: 0.45, h: 0.5, color: stone });
    else {
      // the drawing beam over the open cistern
      const K = new Mass();
      for (const x of [0.9, 3.9]) K.rod([x, 0.05, -5.4], [x, 1.7, -5.4], 0.16, P.cedarBeam);
      K.rod([0.8, 1.6, -5.4], [4, 1.6, -5.4], 0.14, P.cedarBeam);
      K.rod([2.4, 1.6, -5.4], [2.4, 0.3, -5.4], 0.05, P.reedMat);
      K.loose(() => { K.turn([[0.12, 0], [0.2, 0.2], [0.1, 0.4]], 7, 2.4, -0.1, -5.4, P.terracotta); });
      K.put(b);
    }

    // ---- outside: a wine press in the rock, the dovecote, trees and vines
    b.winePress(4.4, 5.4, { at: [-10.6, 0, 11.6], form: 'rock', vats: 1 });
    const D = new Mass(), dx = 10.6, dz = 11.9, dh = 4.4;
    roundWall(D, dx, 0, dz, 2.15, 2.05, dh, stone, { segs: 18, course: 0.5, seed: 9, door: { a: Math.PI, h: 1.4, k: 2 }, ragged: 0 });
    if (open) {
      D.turn([[1.6, 0.05], [1.55, dh]], 18, dx, 0, dz, plaster);
      D.turn([[2.05, dh], [1.55, dh]], 18, dx, 0, dz, tint(stone, 0.03));
      for (let j = 0; j < 5; j++) for (let i = 0; i < 18; i++) {
        const a = ((i + 0.5) / 18) * Math.PI * 2, r = 1.52, y = 1.6 + j * 0.52, e = 0.07, p = (d: number, yy: number): V => [dx + Math.sin(a + d) * r, yy, dz + Math.cos(a + d) * r];
        D.face([p(-e, y), p(e, y), p(e, y + 0.22), p(-e, y + 0.22)], SHADE);
      }
    } else {
      D.turn([[2.35, dh - 0.06], [0.5, dh + 0.75]], 18, dx, 0, dz, tint(P.thatch, -0.1));
      D.turn([[0.5, dh + 0.75], [0, dh + 0.7]], 9, dx, 0, dz, SHADE);
    }
    dryWall(D, [[1.4, 7], [1.4, 17.2]], 0.8, 0.45, rough, 11);
    D.put(b);
    b.collider(4.2, 4.2, { at: [dx, 0, dz] });
    for (const [i, x] of [13.6, 15.7].entries()) vineRow(b, 17, [x, 0, -4], Math.PI / 2, { spacing: 1.9, seed: b.seed + i });
    oliveTree(b, 4.4, [-14.4, 0, -11.5], { seed: b.seed + 2 });
    oliveTree(b, 4, [-14.6, 0, -3.6], { seed: b.seed + 3 });
    oliveTree(b, 4.2, [6.6, 0, 15], { seed: b.seed + 4 });
    donkey(b, [-1.4, 0.03, 10.6], 0.6, { panniers: true });
    sheep(b, [13.8, 0.03, 8.2], 2, { grazing: true });

    // ---- a lamp in the gate and one in the press house
    const L = new Mass();
    L.box(-0.42, -0.28, 1.7, 1.86, fz - 0.95, fz - 0.8, P.windowLit, { under: true });
    L.box(6.95, 7.05, 1.6, 1.76, -2.28, -2.12, P.windowLit, { under: true });
    L.put(b);
    b.light([-1.5, 0, fz + 0.6], 3, 0xff9a50);
    b.light([8, 0, -2.2], 3, 0xff9a50);
  },
};
