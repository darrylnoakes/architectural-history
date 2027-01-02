import { P, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { horse, torch, yard, EARTH } from './shared';

/* A court 40 x 36: the hall across the back, the treasury at its right hand, cells on the right, stable on the left. */
const HW = 25; // the hall
const HX = -3;
const HZ = -11.6;
const HD = 9;
const PL = 1.0;
const H = 6.0;
const N = 5;

export const diwan: BuildingDef = {
  id: 'diwan',
  name: 'Governor’s hall of audience',
  style: 'Delhi Sultanate, Tughluq period',
  date: 'c. 1340',
  summary:
    'The office (diwan) of the officer who held a district for the Sultan of Delhi, took its land tax and paid his horsemen out of it. At the back of a walled court a deep hall opens through five pointed arches, so that the officer sat in shade and a crowd could stand in the sun before him. ' +
    'The arch is a true one of wedge-shaped stones in lime mortar, rare in India before the later 1200s; the walls are rubble under thick plaster and lean inwards, in the manner of the Tughluq sultans, and nothing is carved. ' +
    'Nothing is known of such a building in this town: it is a likely one, put together from halls that stand in ruins at Delhi.',
  materials: ['rubble in lime mortar', 'lime plaster', 'some dressed quartzite and reused sandstone', 'timber doors'],
  lookFor: [
    { label: 'Pointed arches', note: 'Five true arches on square piers. A bay can now be wider than any stone beam would reach, and the hall needs few supports.', at: [-3, 5.4, -6.95] },
    { label: 'Leaning walls', note: 'The outer faces slope inwards, a habit (called batter) of the Tughluq builders that makes a plain wall look like a fort.', at: [-16.0, 3, -9] },
    { label: 'Platform of judgement', note: 'A raised stage under an awning, where the officer hears petitions and accounts are read out.', at: [-3, 1.9, -3.9] },
    { label: 'Treasury', note: 'A square tower with one small door and slits for windows. Tax was wanted in coin, and it had to be kept until it could be sent to Delhi.', at: [14.6, 5.2, -7.45] },
    { label: 'Clerks’ cells', note: 'A row of vaulted rooms for the men who kept the registers. Many were local clerks who knew the villages.', at: [16.1, 2.4, 5.4] },
  ],
  modelledOn:
    'No single building. The battered walls and plastered rubble follow Tughluqabad (begun about 1321) and the arcades of Hauz Khas (1352) at Delhi',
  influences: ['arch-and-dome'],
  build(b) {
    const lime = b.pick([P.limewashOld, tint(P.limewashOld, 0.02)]);
    const wash = mix(lime, P.chunam, 0.45);
    const worn = mix(lime, P.buffSandstone, 0.35);
    const shade = mix(lime, 0x4a4038, 0.62);
    const slab = tint(P.buffSandstone, -0.05);
    const ht = H + 1.3; // top of the hall's parapet

    // ---- the hall: plinth, back and side walls with battered faces
    b.box(HW + 3.4, PL, HD + 3.2, slab, { at: [HX, 0, HZ + 0.4] });
    b.box(HW + 3.0, 0.06, HD + 2.8, tint(slab, 0.05), { at: [HX, PL, HZ + 0.4], jitter: false });
    b.deck(HW + 3.4, HD + 3.2, PL, { at: [HX, 0, HZ + 0.4] });
    b.stairs(5, PL, 1.8, 5, slab, { at: [HX - 8.2, 0, HZ + 6.9] });
    b.stairs(5, PL, 1.8, 5, slab, { at: [HX + 8.2, 0, HZ + 6.9] });
    // side walls: wedges, thick at the foot
    b.sym((s) => {
      const x = HX + s * (HW / 2);
      b.extrude([[-0.5, 0], [1.25, 0], [0.45, ht - PL], [-0.5, ht - PL]], HD, wash, { at: [x, PL, HZ], rotY: s > 0 ? 0 : Math.PI });
      b.collider(1.7, HD, { at: [x + s * 0.4, 0, HZ] });
    });
    b.extrude([[-0.5, 0], [1.25, 0], [0.45, ht - PL], [-0.5, ht - PL]], HW + 1.0, wash, { at: [HX, PL, HZ - HD / 2 + 0.5], rotY: Math.PI / 2 });
    b.collider(HW, 1.4, { at: [HX, 0, HZ - HD / 2] });

    // the front: five true arches, set in shallow frames, and a second row of piers inside
    b.arcade(HW, H - PL + 0.4, N, wash, { at: [HX, PL, HZ + HD / 2], shape: 'pointed', t: 1.0, pier: 1.25, openH: 4.5, frame: tint(wash, 0.03) });
    b.arcade(HW - 1, H - PL, N, shade, { at: [HX, PL, HZ], shape: 'pointed', t: 0.9, pier: 1.3, openH: 4.4 });
    for (let i = 0; i <= N; i++) {
      const x = HX - HW / 2 + (HW / N) * i;
      b.collider(1.2, 1.0, { at: [x, 0, HZ + HD / 2] });
      if (i > 0 && i < N) b.collider(1.2, 0.9, { at: [x, 0, HZ] });
    }
    b.box(HW - 0.9, 0.06, HD - 0.6, tint(shade, 0.03), { at: [HX, H + 0.02, HZ] }); // ceiling
    // the officer's niche in the middle of the back wall
    b.archway(3.6, 4.0, tint(wash, -0.04), { at: [HX, PL, HZ - HD / 2 + 0.7], t: 0.4, open: 2.4, openH: 3.3, shape: 'pointed', blind: P.sikriRedDark });
    b.box(3.4, 0.6, 1.8, slab, { at: [HX, PL, HZ - 2.9] });
    b.box(2.6, 0.12, 1.4, P.doorRed, { at: [HX, PL + 0.6, HZ - 2.9] });

    // the terrace: roof, a string course and blunt merlons
    b.box(HW + 0.6, 0.35, HD + 0.4, worn, { at: [HX, H + 0.05, HZ] });
    b.box(HW + 1.0, 0.9, 0.7, wash, { at: [HX, H + 0.4, HZ + HD / 2 - 0.05] });
    b.box(HW + 1.4, 0.2, 0.3, worn, { at: [HX, H + 0.35, HZ + HD / 2 + 0.42] });
    b.kangura(HW + 1.0, 0.8, wash, { at: [HX, ht, HZ + HD / 2 - 0.05], form: 'rounded', t: 0.5, spacing: 1.0 });
    // tapering half-round turrets at the front corners
    b.sym((s) => {
      const x = HX + s * (HW / 2 + 0.55);
      b.cyl(1.55, ht + 0.5, wash, { at: [x, 0, HZ + HD / 2 + 0.1], rTop: 1.0, segs: 12 });
      b.cyl(1.12, 0.24, worn, { at: [x, ht - 0.7, HZ + HD / 2 + 0.1], segs: 12 });
      b.cone(1.0, 0.7, worn, { at: [x, ht + 0.5, HZ + HD / 2 + 0.1], segs: 12 });
      b.collider(2.8, 2.8, { at: [x, 0, HZ + HD / 2] });
    });

    // ---- the platform of judgement, in the court, with an awning on poles
    b.box(7.6, 1.15, 3.9, slab, { at: [HX, 0, HZ + 7.8] });
    b.box(7.9, 0.14, 4.2, tint(slab, 0.06), { at: [HX, 1.15, HZ + 7.8] });
    b.loose(() => {
      b.box(4.2, 0.06, 2.4, P.sindoor, { at: [HX, 1.29, HZ + 7.7], jitter: false });
      b.log(0.24, 1.6, P.chunam, { at: [HX, 1.33, HZ + 7.0], segs: 7 });
      b.sym((s) => {
        for (const z of [6.15, 9.4]) b.cyl(0.06, z < 7 ? 2.9 : 2.4, P.bark, { at: [HX + s * 2.9, 1.29, HZ + z], segs: 5 });
      });
      b.beam([HX, 4.22, HZ + 5.8], [HX, 3.62, HZ + 9.75], 6.4, 0.06, P.saffron);
    });
    b.collider(7.6, 3.9, { at: [HX, 0, HZ + 7.8] });

    // ---- the treasury: a battered tower with one door
    b.group({ at: [14.6, 0, -11.6] }, () => {
      b.box(8.9, 0.5, 8.9, slab);
      const h = 8.6;
      b.cyl(8.5 / Math.SQRT2, h, wash, { at: [0, 0.5, 0], rTop: 7.0 / Math.SQRT2, segs: 4, rotY: Math.PI / 4 });
      b.box(7.4, 0.26, 7.4, worn, { at: [0, 0.5 + h, 0] });
      b.kangura(7.2, 0.8, wash, { at: [0, 0.76 + h, 0], d: 7.2, form: 'rounded', t: 0.45, spacing: 1.0 });
      // the wall leans back 0.09 per metre: frame and door stand on a small upright porch
      b.archway(2.6, 3.2, worn, { at: [0, 0.5, 4.05], t: 0.5, open: 1.2, openH: 2.25, shape: 'pointed', blind: P.bark });
      b.stairs(1.8, 0.5, 0.9, 3, slab, { at: [0, 0, 4.9] });
      for (const s of [-1, 1]) for (const y of [5.4]) {
        b.box(0.24, 1.1, 0.5, 0x3a322c, { at: [s * 1.7, y, 3.55] });
        b.box(0.5, 1.1, 0.24, 0x3a322c, { at: [3.55, y, s * 1.7] });
        b.box(0.24, 1.1, 0.5, 0x3a322c, { at: [s * 1.7, y, -3.55] });
      }
      b.collider(8.9, 8.9, { at: [14.6, 0, -11.6] });
    });

    // ---- clerks' cells along the right side: vaulted, each with its small arch
    b.group({ at: [18, 0, 4.6] }, () => {
      const L = 17;
      b.box(4.6, 0.4, L, slab, { at: [-0.4, 0, 0] });
      b.box(3.6, 3.2, L, wash, { at: [0.2, 0.4, 0] });
      b.arcade(L, 3.2, 5, wash, { at: [-1.75, 0.4, 0], facing: '-x', shape: 'pointed', t: 0.35, open: 1.5, openH: 2.4, back: shade, frame: tint(wash, 0.03) });
      for (let i = 0; i < 5; i++) b.vault(3.0, 3.4, worn, { at: [0.2, 3.6, -L / 2 + (L / 5) * (i + 0.5)], axis: 'x', squash: 0.42, segs: 10 });
      b.collider(4.6, L, { at: [18 - 0.4, 0, 4.6] });
    });

    // ---- the stable along the left side: an open row of posts and a thatched roof, horses at the wall
    b.group({ at: [-18.0, 0, 5.6] }, () => {
      const L = 17;
      for (const z of [-8.1, -4.05, 0, 4.05, 8.1]) b.box(0.3, 2.6, 0.3, P.bark, { at: [1.9, 0, z] });
      b.box(0.26, 0.26, L, P.bark, { at: [1.9, 2.6, 0] });
      b.beam([-1.9, 3.7, 0], [2.6, 2.75, 0], L + 0.5, 0.32, P.thatch);
      b.box(0.6, 0.8, L - 1, P.gobarPlaster, { at: [-1.4, 0, 0] });
      horse(b, [0.4, 0, -6.1], -Math.PI / 2, 0x6a4a34);
      horse(b, [0.4, 0, -2.1], -Math.PI / 2, 0xd8d0c0);
      horse(b, [0.4, 0, 6.0], -Math.PI / 2, 0x4a342a);
      b.collider(3, L, { at: [-18.0, 0, 5.6] });
    });

    // ---- the court wall and its gate: a pointed arch between two leaning piers
    const Z = 17.6;
    const wall = (x0: number, x1: number, z: number) => {
      b.box(x1 - x0, 3.4, 0.9, wash, { at: [(x0 + x1) / 2, 0, z] });
      b.box(x1 - x0 + 0.1, 0.18, 1.1, worn, { at: [(x0 + x1) / 2, 3.4, z] });
      b.collider(x1 - x0, 0.9, { at: [(x0 + x1) / 2, 0, z] });
    };
    wall(-20.6, HX - 3.2, Z);
    wall(HX + 3.2, 20.6, Z);
    wall(-20.6, 20.6, -17.4);
    b.sym((s) => {
      b.box(0.9, 3.4, 34.2, wash, { at: [s * 20.15, 0, 0.1] });
      b.box(1.1, 0.18, 34.2, worn, { at: [s * 20.15, 3.4, 0.1] });
      b.collider(0.9, 34.2, { at: [s * 20.15, 0, 0.1] });
    });
    b.archway(7.0, 6.2, wash, { at: [HX, 0, Z], t: 2.2, open: 3.0, openH: 4.3, shape: 'pointed', frame: tint(wash, 0.03), both: true });
    b.kangura(7.0, 0.7, wash, { at: [HX, 6.2, Z + 0.7], form: 'rounded', t: 0.45, spacing: 0.95 });
    b.sym((s) => {
      b.cyl(1.35, 6.3, wash, { at: [HX + s * 3.6, 0, Z], rTop: 0.95, segs: 10 });
      b.cone(0.95, 0.6, worn, { at: [HX + s * 3.6, 6.3, Z], segs: 10 });
      b.collider(2.2, 2.2, { at: [HX + s * 2.7, 0, Z] });
      torch(b, [HX + s * 2.0, 0, Z - 2.2]);
      torch(b, [HX + s * 3.4, 1.25, HZ + 9.4], 1.0);
    });
    // the rear corners, closed with leaning piers
    b.sym((s) => b.cyl(1.95, ht, wash, { at: [HX + s * (HW / 2 + 0.05), 0, HZ - HD / 2 + 0.45], rTop: 0.95, segs: 4, rotY: Math.PI / 4 }));
    yard(b, -19.7, 19.7, -6, 17.1, EARTH);
    neem(b, 7.5, [9.5, 0, 8]);
    b.box(3, 0.5, 3, slab, { at: [9.5, 0, 8] });
  },
};
