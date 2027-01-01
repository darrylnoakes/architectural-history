import { P, car, mix, neem, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { EARTH, compound, indianFlag, jeep, panes, yard, type Pane } from './shared';

/* A slab of eleven bays and four floors, a stair tower of open brickwork, and a hall with a folded roof. */
const BAY = 3.6;
const N = 11;
const W = BAY * N; // 39.6
const CX = -6;
const Z1 = -3; // front face
const Z0 = -14.4; // back face
const ZC = (Z0 + Z1) / 2;
const PL = 0.6;
const FL = 3.4;
const TOP = PL + FL * 4;
const TX = CX - W / 2 + BAY * 2.5; // the middle of the stair tower

export const developmentOffice: BuildingDef = {
  id: 'development-office',
  name: 'District development office',
  style: 'Public works modernism',
  date: '1964',
  summary:
    'Under the five-year plans the state set out to direct farming, roads, schools, health and small industry in every district, and the departments that did it were gathered in one block, usually called Vikas Bhavan, development house. ' +
    'It is a frame of reinforced concrete filled in with brick and washed pale yellow, four floors of the same office repeated along a corridor. Long concrete sunshades run the whole front, and a tower of open brickwork lets air through the stairs. ' +
    'The ideas come from Chandigarh, the new capital of Punjab, brought down to what a district’s engineers and contractors could build with rationed cement.',
  materials: ['reinforced concrete', 'brick filling, plastered and distempered', 'open brickwork (jali)', 'steel windows', 'terrazzo floors'],
  lookFor: [
    { label: 'Sunshades', note: 'Concrete slabs and upright fins in front of every window. They keep off the high sun of the hot months and let in the low sun of winter.', at: [6, PL + FL * 2 - 0.4, Z1 + 1.2] },
    { label: 'Stair tower of open brick', note: 'Bricks laid with gaps make a screen (jali), an old idea in the cheapest of materials: light and air come in, glare does not.', at: [TX, 11.5, Z1 + 2.5] },
    { label: 'Porch on slanting legs', note: 'A flat slab on V-shaped supports, the one flourish of the front, under which the officers’ jeeps set down.', at: [2.6, 3.7, 4.6] },
    { label: 'Hall with a folded roof', note: 'Pleats make a thin sheet of concrete stiff, as they do a sheet of paper, so it can cross the hall without beams.', at: [21.4, 6.6, 6.2] },
    { label: 'Jeep', note: 'The sign of the development officer. The programme of village development began in 1952 and by the mid 1960s covered the whole country.', at: [2.4, 1.6, 3.4] },
  ],
  modelledOn: 'No single building: a type built in district towns all over northern India in the 1960s and 1970s, whose ancestor is Le Corbusier’s Secretariat at Chandigarh (1950s)',
  influences: ['chandigarh', 'indian-modernism'],
  revisions: [
    { year: 1996, note: 'By the mid 1990s air coolers of sheet metal hang from the windows, rain has stained the sunshades, black plastic tanks stand on the roof, and a diesel generator in the yard covers the hours when the power fails.' },
  ],
  build(b) {
    const wash = b.pick([mix(P.pwdYellow, P.limewash, 0.55), mix(P.pwdYellow, P.limewash, 0.68)]);
    const conc = P.rccGrey;
    const brick = P.rajBrick;
    const dark = P.windowDark;
    const x0 = CX - W / 2;

    // ---- the slab: plinth, walls, frame
    b.box(W + 0.8, PL, Z1 - Z0 + 0.8, conc, { at: [CX, 0, ZC] });
    b.box(W, FL * 4, Z1 - Z0, wash, { at: [CX, PL, ZC] });
    b.collider(W + 0.4, Z1 - Z0 + 0.4, { at: [CX, 0, ZC] });
    // floor edges run out to the sunshades, front (deep) and back
    for (let k = 1; k <= 4; k++) {
      const y = PL + FL * k;
      b.box(W + 0.3, 0.2, 1.25, conc, { at: [CX, y - 0.45, Z1 + 0.6] });
      b.box(W + 0.3, 0.18, 0.8, conc, { at: [CX, y - 0.45, Z0 - 0.4] });
    }
    // upright fins between the bays
    for (let i = 0; i <= N; i++) {
      const x = x0 + i * BAY;
      if (Math.abs(x - TX) < BAY * 0.4) continue;
      b.box(0.16, FL * 4 - 0.3, 1.1, conc, { at: [x, PL, Z1 + 0.55] });
      b.box(0.3, FL * 4, 0.16, conc, { at: [x, PL, Z0 - 0.06] });
    }
    // brick end walls, blank but for a strip of windows at the corridor
    b.sym((s) => {
      b.box(0.24, FL * 4, Z1 - Z0 + 0.1, brick, { at: [CX + s * (W / 2 + 0.06), PL, ZC] });
      b.box(0.3, FL * 4, 1.8, conc, { at: [CX + s * (W / 2 + 0.06), PL, ZC] });
      panes(b, [0, 1, 2, 3].map((k) => ({ x: CX + s * (W / 2 + 0.21), y: PL + FL * k + 0.9, z: ZC, w: 1.3, h: 1.7, f: s > 0 ? '+x' as const : '-x' as const })), dark);
    });

    // ---- windows: steel, a pair to a bay
    const gl: Pane[] = [], bar: Pane[] = [], sill: Pane[] = [];
    for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) {
      const x = x0 + (i + 0.5) * BAY;
      const y = PL + FL * k;
      const add = (z: number, f: '+z' | '-z', w: number, h: number) => {
        gl.push({ x, y: y + 0.95, z, w, h, f });
        for (const u of [-w / 6, w / 6]) bar.push({ x: x + u, y: y + 0.95, z, w: 0.06, h, f });
        bar.push({ x, y: y + 0.95 + h * 0.68, z, w, h: 0.06, f });
        sill.push({ x, y: y + 0.82, z, w: w + 0.2, h: 0.12, f });
      };
      const porch = k === 0 && i === 7;
      if (Math.abs(x - TX) > 0.5 && !porch) add(Z1, '+z', 2.7, 1.75);
      add(Z0, '-z', 2.4, 1.6);
    }
    panes(b, gl, dark, { out: 0.03 });
    panes(b, bar, P.white, { out: 0.06 });
    panes(b, sill, conc, { out: 0.06 });

    // the back door
    b.box(3, PL, 1.4, conc, { at: [CX, 0, Z0 - 1.0] });
    panes(b, [{ x: CX, y: PL, z: Z0, w: 1.8, h: 2.55, f: '-z' }], P.doorGreen, { out: 0.08 });

    // ---- roof: parapet, tank room
    b.box(W + 0.3, 0.06, Z1 - Z0, P.cementPatch, { at: [CX, TOP, ZC], jitter: false });
    for (const z of [Z0 - 0.02, Z1 + 0.02]) b.box(W + 0.4, 0.85, 0.2, wash, { at: [CX, TOP - 0.05, z] });
    b.sym((s) => b.box(0.2, 0.85, Z1 - Z0, wash, { at: [CX + s * (W / 2 + 0.08), TOP - 0.05, ZC] }));

    // ---- the stair tower: brick jali between two concrete walls, higher than the block
    const TZ = Z1 + 2.3;
    const th = TOP + 2.8;
    b.sym((s) => b.box(0.35, th, 6.4, conc, { at: [TX + s * 2.0, 0, TZ - 3.1] }));
    b.box(3.7, th, 0.2, tint(brick, -0.12), { at: [TX, 0, TZ - 0.32] });
    b.jali(3.65, th - 3.6, brick, { at: [TX, 3.1, TZ - 0.16], pattern: 'brick', backing: 0x3a2a26, cell: 0.8 });
    b.box(4.9, 0.3, 7.0, conc, { at: [TX, th, TZ - 3.0] });
    b.box(3.7, 0.3, 1.5, conc, { at: [TX, 2.75, TZ + 0.4] });
    panes(b, [{ x: TX, y: 0.05, z: TZ - 0.2, w: 1.9, h: 2.4, f: '+z' }], dark);
    b.box(3.65, th - TOP, 0.2, brick, { at: [TX, TOP, TZ - 6.1] });
    // the concrete water tank rides on the tower
    b.box(3.4, 1.7, 3.0, conc, { at: [TX, th + 0.9, TZ - 3.4] });
    b.sym((s) => b.box(0.3, 0.7, 2.8, conc, { at: [TX + s * 1.3, th + 0.25, TZ - 3.4] }));
    b.collider(4.4, 2.4, { at: [TX, 0, TZ - 1.2] });

    // ---- the entrance: doors, steps, and the slab on V-shaped legs
    const EX = x0 + 7.5 * BAY; // 1.2
    b.box(5.2, PL, 2.2, P.terrazzo, { at: [EX, 0, Z1 + 1.3] });
    b.stairs(5.2, PL, 1.0, 4, P.terrazzo, { at: [EX, 0, Z1 + 2.9] });
    b.sym((s) => b.box(0.16, 2.9, 0.12, P.steel, { at: [EX + s * 1.6, PL, Z1 + 0.1] }));
    panes(b, [-1.05, 0, 1.05].map((u) => ({ x: EX + u, y: PL, z: Z1, w: 0.98, h: 2.6, f: '+z' as const })), dark, { out: 0.05 });
    b.box(9.0, 0.3, 8.6, conc, { at: [EX, 3.35, Z1 + 5.4] });
    b.box(9.2, 0.5, 0.16, tint(conc, 0.08), { at: [EX, 3.25, Z1 + 9.7] });
    b.sym((s) => {
      const x = EX + s * 3.2;
      const z = Z1 + 7.4;
      b.beam([x, 0, z], [x, 3.4, z - 1.5], 0.34, 0.26, conc);
      b.beam([x, 0, z], [x, 3.4, z + 1.5], 0.34, 0.26, conc);
      b.collider(0.5, 1.2, { at: [x, 0, z] });
    });
    // a tube light under the porch
    b.box(1.3, 0.08, 0.12, P.windowLit, { at: [EX, 3.25, Z1 + 5.0], jitter: false });
    b.light([EX, 0, Z1 + 5.0], 5, 0xdce8ff);

    // ---- the assembly hall, its roof folded like paper
    const HX = 21.4, HZ = 1.0, hw = 12.4, hd = 14.4, hh = 4.6;
    b.box(hw + 0.4, 0.4, hd + 0.4, conc, { at: [HX, 0, HZ] });
    b.box(hw, hh, hd, brick, { at: [HX, 0.4, HZ] });
    b.collider(hw, hd, { at: [HX, 0, HZ] });
    const folds = 5, fw = (hw + 0.8) / folds, fr = 1.5;
    const prof: [number, number][] = [];
    for (let i = 0; i <= folds * 2; i++) prof.push([-(hw + 0.8) / 2 + (i * fw) / 2, i % 2 ? fr : 0]);
    b.extrude([...prof, ...prof.map(([x, y]): [number, number] => [x, y + 0.24]).reverse()], hd + 2.0, tint(conc, 0.06), { at: [HX, hh + 0.35, HZ + 0.3] });
    // gable triangles under the pleats, glazed at the front
    const tri: Vec3[] = [];
    for (let i = 0; i < folds; i++) tri.push([HX - (hw + 0.8) / 2 + fw * (i + 0.5), 0, 0]);
    for (const t of tri) {
      for (const [z, c] of [[HZ + hd / 2 - 0.1, dark], [HZ - hd / 2 + 0.1, brick]] as const)
        b.extrude([[-fw / 2 + 0.05, 0], [fw / 2 - 0.05, 0], [0, fr - 0.05]], 0.16, c, { at: [t[0], hh + 0.38, z] });
    }
    // the hall's front: a door, upright slots; slots along the side
    b.box(3.2, 2.7, 0.14, P.doorGreen, { at: [HX, 0.4, HZ + hd / 2] });
    b.stairs(4, 0.4, 0.9, 2, conc, { at: [HX, 0, HZ + hd / 2 + 0.6] });
    b.box(5.4, 0.18, 1.7, conc, { at: [HX, 3.3, HZ + hd / 2 + 0.8] });
    const slots: Pane[] = [];
    for (const u of [-5, -4, -3, 3, 4, 5]) slots.push({ x: HX + u, y: 1.2, z: HZ + hd / 2, w: 0.45, h: 3.0, f: '+z' });
    for (const u of [-5.4, -3.3, -1.1, 1.1, 3.3, 5.4]) slots.push({ x: HX + hw / 2, y: 2.4, z: HZ + u, w: 1.3, h: 1.6, f: '+x' });
    for (const u of [-4, 0, 4]) slots.push({ x: HX + u, y: 2.4, z: HZ - hd / 2, w: 1.6, h: 1.4, f: '-z' });
    panes(b, slots, dark);

    // ---- the yard: tarmac drive, wall, flag, trees, vehicles, a cycle stand
    const Z = 19.4;
    yard(b, -29.4, 29.4, -2.2, 19, EARTH);
    b.box(7, 0.03, 13.6, P.asphalt, { at: [EX, 0.03, 12.3], jitter: false });
    b.box(34, 0.03, 5, P.asphalt, { at: [-6, 0.035, 8.2], jitter: false });
    b.box(7, 0.03, 5, P.asphalt, { at: [EX, 0.036, 3.4], jitter: false });
    compound(b, { x: 29.7, z0: -19.4, z1: Z, h: 1.5, t: 0.24, color: wash, cap: conc, gate: 7, gateX: EX });
    b.sym((s) => {
      b.box(0.8, 2.6, 0.8, brick, { at: [EX + s * 4, 0, Z] });
      b.box(1.0, 0.14, 1.0, conc, { at: [EX + s * 4, 2.6, Z] });
      b.box(3.2, 1.7, 0.06, P.doorGreen, { at: [EX + s * 3.7, 0.1, Z - 1.9], rotY: Math.PI / 2 });
    });
    indianFlag(b, [-10.4, 0, 13], 10);
    b.cyl(1.1, 0.4, P.terrazzo, { at: [-10.4, 0, 13], segs: 12 });
    jeep(b, mix(P.doorGreen, P.limewashOld, 0.35), [EX + 0.8, 0.03, Z1 + 6.4], -Math.PI / 2);
    jeep(b, P.white, [-17.5, 0.03, 8.3], Math.PI);
    car(b, 'sixties', P.white, [-13.6, 0.03, 8.3], Math.PI);
    for (const [x, z, h] of [[-25, 13, 8], [-19, 15.4, 6.5], [8.6, 15, 7], [25, -14, 7.5], [-22.5, -17, 6]] as const) neem(b, h, [x, 0, z]);
    // cycle stand: a sheet roof on pipes, bicycles as thin wheels
    b.group({ at: [21, 0, 14.6] }, () => {
      for (const x of [-4.5, 0, 4.5]) b.cyl(0.05, 2.2, P.steel, { at: [x, 0, -0.9], segs: 5 });
      b.box(10, 0.07, 2.6, P.giSheet, { at: [0, 2.2, 0], rot: [0.1, 0, 0] });
      b.loose(() => {
        for (let i = 0; i < 8; i++) {
          const x = -3.9 + i * 1.1;
          for (const z of [-0.45, 0.55]) b.log(0.32, 0.04, P.castIron, { at: [x, 0, z], segs: 8 });
          b.beam([x, 0.75, -0.3], [x, 0.7, 0.4], 0.05, 0.05, P.castIron);
        }
      });
    });

    // ================ revision
    if (b.since(1996)) {
      const q = { jitter: false as const };
      for (const [i, k] of [[3, 0], [4, 1], [5, 3], [6, 1], [8, 2], [9, 0], [9, 3], [10, 1], [0, 2], [5, 2]] as const)
        b.box(0.85, 0.8, 0.7, P.giSheet, { at: [x0 + (i + 0.5) * BAY - 0.7, PL + FL * k + 1.0, Z1 + 0.42], ...q });
      for (const [i, k] of [[1, 1], [2, 3], [4, 2], [7, 1], [9, 2]] as const)
        b.box(0.85, 0.8, 0.7, P.giSheet, { at: [x0 + (i + 0.5) * BAY, PL + FL * k + 1.0, Z0 - 0.4], ...q });
      // streaks where the rain runs off
      const stains: Pane[] = [];
      for (const [x, k, w] of [[-21, 3, 1.4], [-3.4, 2, 1.8], [7.6, 3, 1.2], [10.6, 1, 1.5], [0.6, 3, 1]] as const) stains.push({ x, y: PL + FL * (k + 1) - 0.42, z: Z1 + 1.23, w, h: 0.17, f: '+z' });
      stains.push({ x: 13.6, y: 9.2, z: ZC + 3, w: 1.6, h: 4.4, f: '+x' }, { x: -22, y: TOP - 0.05, z: Z1 + 0.13, w: 2.4, h: 0.8, f: '+z' }, { x: 5, y: TOP - 0.05, z: Z1 + 0.13, w: 3.2, h: 0.8, f: '+z' });
      panes(b, stains, 0x6d6a5c);
      for (const x of [2.5, 4.4, 6.3]) b.cyl(0.65, 1.35, P.sintexBlack, { at: [x, TOP + 0.06, -9], segs: 10, ...q });
      b.box(3.6, 1.7, 1.5, P.doorGreen, { at: [-26.6, 0.2, 3], ...q });
      b.box(3.8, 0.2, 1.7, conc, { at: [-26.6, 0, 3], ...q });
      b.cyl(0.08, 1.4, P.iron, { at: [-25.4, 1.9, 3], segs: 6, ...q });
    }
  },
};
