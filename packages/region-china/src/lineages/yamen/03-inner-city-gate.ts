import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, hall, wallRun } from './shared';

/** The wall of the inner city runs across the plot along z = WZ; its gate base stands astride it. */
const WZ = 15;
const WALL_H = 7.0;
/** The gate base: x -GW..GW, z WZ-GD..WZ+GD, pierced by one passage. */
const GW = 12;
const GD = 6;
const PASS_W = 5.2;
/** The prefect's hall in the court behind. */
const HZ = -13;

/** Tang roof settings: a low, gently sagging roof with very deep eaves and a slight lift. */
const TANG = { sag: 0.22, upturn: 0.45, sweep: 1, reach: 0.4, ridgeEnds: 'owl' as const, ridgeColor: P.greyTileLight };

export const innerCityGate: BuildingDef = {
  id: 'inner-city-gate',
  name: 'Gate of the inner city',
  style: 'Tang',
  date: 'c. 750',
  summary:
    'Under the Tang the prefect governed from an inner city (zicheng), a walled enclosure inside the town wall, and its gate tower was the face of the state: a hall of five bays on a base of earth faced with brick, pierced by a passage for the road. ' +
    'Big, simple bracket sets carry very deep eaves under a low hip-and-gable roof; the timber is painted red-brown against white plaster, and the windows are plain upright bars. ' +
    'Nothing of the Tang survives in this town; the model follows the few Tang timber halls in the north, Tang gate towers painted at Dunhuang, and excavated gate bases. In 1130 a Jin army burnt the city.',
  materials: ['rammed earth faced with grey brick', 'timber painted red-brown', 'lime plaster', 'grey tile'],
  lookFor: [
    { label: 'Gate tower', note: 'A five-bay hall raised on the wall over the gate, from which officials could watch the road and be seen.', at: [7, WALL_H + 4.5, WZ + 4.3] },
    { label: 'Bracket sets (dougong)', note: 'Tang brackets are large and few: several tiers of arms on each column and one set between, nearly half as tall as the columns.', at: [2.0, 12.1, WZ + 4.9] },
    { label: 'Gate passage', note: 'A passage framed in timber posts with raking struts at its head: the brick arch only replaced it from about the Song and Yuan.', at: [0, 5.4, WZ + GD + 0.2] },
    { label: 'Owl-tail ridge ends (chiwei)', note: 'Tall curved ornaments close each end of the main ridge.', at: [-7.6, 15.6, WZ] },
    { label: 'Straight-barred windows', note: 'Windows of plain upright bars (zhiling chuang), the usual Tang window.', at: [-9.3, 2.6, HZ + 6.3] },
  ],
  modelledOn:
    'Generic. The gate tower follows Tang gate towers painted in the Mogao caves at Dunhuang and excavated Tang gate bases; the bracket sets and roof follow the east hall of Foguang Temple, Shanxi (857), not in Jiangnan',
  build(b) {
    const brick = tint(P.greyBrick, b.range(-0.03, 0.02));
    const timber = mix(P.lacquerRed, P.lacquerBrown, 0.45);
    const plaster = P.whitewash;
    const f = new Flat(b);

    // ---- the gate base: brick-faced earth, the passage through it
    b.solid(() => {
      b.extrude(
        [[-GW, 0], [-PASS_W / 2, 0], [-PASS_W / 2, 4.6], [-PASS_W / 2 + 0.9, 5.9], [PASS_W / 2 - 0.9, 5.9], [PASS_W / 2, 4.6], [PASS_W / 2, 0], [GW, 0], [GW, WALL_H], [-GW, WALL_H]],
        GD * 2,
        brick,
        { at: [0, 0, WZ] },
      );
    });
    // the timber frame lining the passage: posts along both sides and raking struts at the head
    for (const z of [WZ - GD + 0.4, WZ - 2, WZ + 2, WZ + GD - 0.4]) {
      b.sym((s) => {
        b.box(0.3, 4.6, 0.3, timber, { at: [s * (PASS_W / 2 - 0.15), 0, z] });
        b.beam([s * (PASS_W / 2 - 0.15), 4.6, z], [s * (PASS_W / 2 - 1.05), 5.85, z], 0.28, 0.28, timber);
      });
      b.box(PASS_W - 1.8, 0.3, 0.3, timber, { at: [0, 5.6, z] });
    }
    // the leaves of the gate, open against the passage walls, studded with bosses
    b.sym((s) => b.box(0.14, 4.4, 2.5, P.lacquerRed, { at: [s * (PASS_W / 2 - 0.4), 0, WZ + 3.2] }));
    // courses of the brick facing, and a stone plinth
    b.solid(() => {
      const faces = new Flat(b);
      for (const y of [1.6, 3.2, 4.8, 6.2]) {
        b.sym((s) => faces.rect(tint(brick, -0.06), [s * (GW + PASS_W / 2) / 2, 0, WZ + GD], '+z', 0, y, GW - PASS_W / 2, 0.06, 0.01));
      }
      faces.flush();
      b.sym((s) => b.box(GW - PASS_W / 2 + 0.1, 0.6, GD * 2 + 0.2, P.jinshanGranite, { at: [s * (GW + PASS_W / 2 + 0.1) / 2, 0, WZ] }));
    });
    // parapets along the front of the base and the wall top
    b.box(GW * 2, 1.1, 0.5, brick, { at: [0, WALL_H, WZ + GD - 0.25] });
    b.box(GW * 2, 0.8, 0.4, brick, { at: [0, WALL_H, WZ - GD + 0.2] });
    b.deck(GW * 2, GD * 2, WALL_H, { at: [0, 0, WZ] });
    b.sym((s) => b.collider(GW - PASS_W / 2, GD * 2, { at: [s * (GW + PASS_W / 2) / 2, 0, WZ] }));

    // ---- the wall of the inner city to either side: battered brick faces over an earth core
    b.sym((s) => {
      const len = 22 - GW;
      b.extrude([[-4.2, 0], [4.2, 0], [3.0, WALL_H - 0.3], [-3.0, WALL_H - 0.3]], len, brick, { at: [s * (GW + len / 2), 0, WZ], rotY: Math.PI / 2 });
      b.box(len, 0.9, 0.45, brick, { at: [s * (GW + len / 2), WALL_H - 0.3, WZ + 2.8] });
      b.collider(len, 8.4, { at: [s * (GW + len / 2), 0, WZ] });
    });
    // a ramp up the inside of the wall, on the west
    b.shed(9, 2.2, WALL_H - 0.3, tint(brick, -0.05), { at: [-17.5, 0, WZ - 5.4], high: '+x' });

    // ---- the gate tower on the base: five bays, Tang brackets and a low, deep roof
    hall(b, {
      at: [0, WALL_H, WZ],
      bays: [3.4, 4.0, 4.6, 4.0, 3.4],
      depths: [3.8, 3.8],
      base: 0.35,
      margin: 0.9,
      baseColor: brick,
      stairs: [],
      colH: 4.0,
      r: 0.28,
      timber,
      wall: plaster,
      front: 'doors',
      doorBays: 1,
      doorColor: P.lacquerRed,
      pattern: 'bars',
      bracket: { size: 0.56, tiers: 3, perBay: 1, only: ['+z', '+x', '-x'] },
      roofH: 2.0,
      roof: { form: 'xieshan', overhang: 2.3, wall: plaster, gableAt: 0.45, ...TANG },
      collide: false,
    });
    // bars windows in the back wall too
    for (const x of [-7.4, 7.4]) b.lattice(1.6, 1.3, timber, { at: [x, WALL_H + 1.6, WZ - 3.94], facing: '-z', pattern: 'bars', backing: P.paperWindow, cells: [8, 1] });

    // ---- the court behind the gate: walls round it, two side halls and the prefect's hall
    const cw = { coping: P.greyTile, plinth: 0.4 };
    wallRun(b, -21.2, 10.6, -21.2, -29, 3.6, 0.6, plaster, cw);
    wallRun(b, 21.2, 10.6, 21.2, -29, 3.6, 0.6, plaster, cw);
    wallRun(b, -21.2, -29, 21.2, -29, 3.6, 0.6, plaster, cw);
    b.collider(0.6, 39.6, { at: [-21.2, 0, -9.2] });
    b.collider(0.6, 39.6, { at: [21.2, 0, -9.2] });
    b.collider(42.4, 0.6, { at: [0, 0, -29] });
    // two side halls facing each other across the court
    b.sym((s) => {
      b.group({ at: [s * 14.5, 0, -1], rotY: -s * Math.PI / 2 }, () => hall(b, {
        at: [0, 0, 0],
        bays: [3.6, 3.6, 3.6],
        depths: [5.4],
        base: 0.6,
        margin: 0.7,
        stairs: [],
        colH: 3.6,
        r: 0.2,
        timber,
        wall: plaster,
        front: 'doors',
        doorColor: P.lacquerRed,
        pattern: 'bars',
        roofH: 1.4,
        roof: { form: 'xuanshan', overhang: 1.2, verge: 0.8, wall: plaster, ...TANG, upturn: 0, ridgeEnds: 'none', segs: 3 },
        collide: false,
      }));
      b.collider(6.8, 12.2, { at: [s * 14.5, 0, -1] });
    });

    // the prefect's hall: five bays on a platform, Tang brackets, a low hip-and-gable roof
    hall(b, {
      at: [0, 0, HZ],
      bays: [3.6, 4.2, 4.8, 4.2, 3.6],
      depths: [3.0, 3.4, 3.4, 3.0],
      base: 1.1,
      margin: 1.4,
      baseColor: P.jinshanGranite,
      stairs: [{ side: '+z', w: 3.6 }],
      colH: 4.4,
      r: 0.28,
      timber,
      wall: plaster,
      front: 'doors',
      doorBays: 1,
      doorColor: P.lacquerRed,
      pattern: 'bars',
      bracket: { size: 0.5, tiers: 3, perBay: 1, only: ['+z', '+x', '-x'] },
      roofH: 2.7,
      roof: { form: 'xieshan', overhang: 2.4, wall: plaster, gableAt: 0.45, ...TANG },
    });
    // a paved way from the gate to the hall
    b.box(3.6, 0.06, 18, P.jinshanGranite, { at: [0, 0, 0], jitter: false });
    b.tree(7, { at: [-11, 0, -22] });
    b.tree(6.5, { at: [12, 0, -22] });
    f.flush();
  },
};
