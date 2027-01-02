import { P, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { fence, gambrel, ground, horse, sash, wheel } from './shared';

const XO = 10; // half the length of the inn (66 ft is about 20 m)
const ZF = 8; // street front
const ZB = -4; // back wall (40 ft deep)
const PL = 0.35; // plinth: the ground floor stands a little above the road
const G = 3.0; // ground storey
const F1 = 2.8; // upper storey
const TOP = PL + G + F1;
const KNEE = 2.5;
const RIDGE = 3.9;
const INSET = 1.15;

/**
 * The stage wagon of 1763: a long, springless wagon with benches under a canvas tilt on hoops, drawn by
 * four horses, facing local +Z.
 */
function stageWagon(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const wood = P.oak;
      const red = tint(P.barnRed, 0.05);
      b.box(1.5, 0.5, 3.8, wood, { at: [0, 0.85, 0] });
      b.box(1.6, 0.08, 3.9, tint(wood, -0.1), { at: [0, 1.35, 0] });
      // the canvas tilt on its hoops, with the ends open
      b.vault(1.7, 3.6, P.cream, { at: [0, 1.55, 0], squash: 0.75, segs: 8 });
      b.sym((s) => b.box(0.08, 0.2, 3.7, tint(wood, -0.05), { at: [s * 0.8, 1.35, 0] }));
      for (const z of [-1.3, 0, 1.3]) b.box(1.3, 0.08, 0.3, wood, { at: [0, 1.4, z] }); // benches
      b.box(1.3, 0.5, 0.06, P.windowDark, { at: [0, 1.7, -1.78] });
      b.box(0.08, 0.08, 3.2, tint(wood, -0.1), { at: [0, 0.55, 3.2] }); // the pole
      b.sym((s) => {
        wheel(b, [s * 0.85, 0, -1.2], 0.68, red);
        wheel(b, [s * 0.85, 0, 1.25], 0.5, red);
      });
      horse(b, [-0.45, 0, 3.3], 0, 0x6b4a32);
      horse(b, [0.45, 0, 3.3], 0, 0x3d2c22);
      horse(b, [-0.45, 0, 5.4], 0, 0x8a6a4a);
      horse(b, [0.45, 0, 5.4], 0, 0x5a4030);
    });
  });
}

export const colonialTavern: BuildingDef = {
  id: 'colonial-tavern',
  name: 'Colonial stone inn',
  style: 'Colonial, Pennsylvania German',
  date: '1758',
  summary:
    'The first inn of the new town stands on the King’s road: two storeys of grey limestone, 20 by 12 m, under a broad double-pitched roof with a row of dormers lighting the rooms in its lower slope. ' +
    'It is modelled on the Sun Inn at Bethlehem, which the Moravian community began in 1758 and opened in 1760 to lodge travellers who were not members of the community. Its masons built in stone as they had in central Europe, with thick walls, small-paned sash windows and a hood over the door rather than a porch. ' +
    'Behind lies the stable yard with its pump and trough, where travellers’ horses were watered and fed. From 1763 a stage wagon left the door every week for Philadelphia.',
  materials: ['limestone rubble', 'oak', 'clay roof tiles', 'glass in small panes'],
  modelledOn:
    'The Sun Inn, Bethlehem, begun by the Moravians in 1758 and opened in 1760: two storeys of stone, about 66 by 40 ft (20 by 12 m), under a double-pitched roof. It was raised and enlarged in the nineteenth century and restored to its eighteenth-century look in the late twentieth. The yard, stable, sign and wagon here are generic.',
  lookFor: [
    { label: 'Gambrel roof', note: 'Two slopes on each side, steep below and flatter above, give a full storey of rooms in the roof; descriptions of the Sun Inn call it a mansard.', at: [6.5, TOP + KNEE + 0.4, ZF - INSET - 0.2] },
    { label: 'Signboard', note: 'Not every traveller could read, and an inn was known by its painted sign: here a golden sun.', at: [-8.0, 3.4, 11.0] },
    { label: 'Door hood', note: 'A small roof on brackets over the door keeps the rain off; front porches did not come until about 1800.', at: [0, PL + 2.75, ZF + 0.55] },
    { label: 'Stable yard', note: 'Stalls for travellers’ horses, a pump and a stone trough behind the inn.', at: [6.4, 1.2, -5.8] },
    { label: 'Stage wagon', note: 'From 1763 a wagon with benches under a canvas cover ran weekly from the door to Philadelphia, the first public coach service from the town.', at: [3.2, 2.6, 10.4] },
  ],
  revisions: [
    {
      year: 1763,
      note: 'In September 1763 George Klein began running a stage wagon from the Sun Inn to Philadelphia and back once a week. The road to the city was now a service anyone could buy a seat on.',
    },
  ],
  build(b) {
    const stone = b.pick([mix(P.fieldstone, P.limestone, 0.35), tint(P.fieldstone, 0.03), mix(P.fieldstone, P.fieldstoneWarm, 0.3)]);
    const dressed = tint(stone, 0.08);
    const tile = b.pick([P.tileRed, tint(P.tileBrown, 0.04)]);
    const wood = P.oakDark;
    const door = b.pick([P.doorGreen, P.oakDark, P.doorRed]);
    const fz = (ZF + ZB) / 2;
    const fd = ZF - ZB;

    // yard and the edge of the road
    ground(b, 23.6, 11.6 + ZB, P.earth, [0, (-11.8 + ZB) / 2], 0.03);
    ground(b, 2 * XO + 1.2, 1.2, tint(P.gravel, -0.04), [0, ZF + 0.6], 0.05);

    // ---------------- the inn: a stone box on a low plinth
    b.box(2 * XO + 0.2, PL, fd + 0.2, dressed, { at: [0, 0, fz] });
    b.box(2 * XO, G + F1, fd, stone, { at: [0, PL, fz] });
    // dressed corner stones
    for (const [x, z] of [[XO, ZF], [-XO, ZF], [XO, ZB], [-XO, ZB]] as const) {
      for (let y = PL + 0.2, i = 0; y < TOP - 0.5; y += 0.6, i++) {
        const l = i % 2 ? 0.45 : 0.75;
        b.box(i % 2 ? 0.08 : l, 0.48, i % 2 ? l : 0.08, dressed, { at: [x - Math.sign(x) * (i % 2 ? 0 : l / 2 - 0.04), y, z - Math.sign(z) * (i % 2 ? l / 2 - 0.04 : 0)], jitter: false });
      }
    }
    b.box(2 * XO + 0.4, 0.2, fd + 0.4, P.white, { at: [0, TOP - 0.2, fz] });

    // ---------------- windows: nine-over-nine sashes with stone lintels; the door in the middle
    const xs = [-8.4, -5.6, -2.8, 2.8, 5.6, 8.4];
    const win = (x: number, y: number, z: number, f: '+z' | '-z', h: number) => {
      b.panel(1.35, 0.26, dressed, { at: [x, y + h + 0.02, z], facing: f, depth: 0.05 });
      sash(b, 1.0, h, { at: [x, y, z], facing: f, frame: P.white, bars: [3, 6], border: 0.07 });
      b.panel(1.15, 0.07, dressed, { at: [x, y - 0.07, z], facing: f, depth: 0.1 });
    };
    for (const x of xs) {
      win(x, PL + 0.8, ZF, '+z', 1.75);
      win(x, PL + G + 0.45, ZF, '+z', 1.6);
      win(x, PL + 0.8, ZB, '-z', 1.75);
      win(x, PL + G + 0.45, ZB, '-z', 1.6);
    }
    win(0, PL + G + 0.45, ZF, '+z', 1.6);
    // gable ends: two windows each floor and one up in the roof
    for (const s of [1, -1] as const) {
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-0.6, 4.6]) {
        sash(b, 1.0, 1.75, { at: [s * XO, PL + 0.8, z], facing: f, frame: P.white, bars: [3, 6], border: 0.07 });
        sash(b, 1.0, 1.6, { at: [s * XO, PL + G + 0.45, z], facing: f, frame: P.white, bars: [3, 6], border: 0.07 });
      }
      sash(b, 0.8, 1.1, { at: [s * XO, TOP + 1.0, fz], facing: f, frame: P.white, bars: [2, 4], border: 0.06 });
    }
    // the front door: a two-leaf door with a transom, steps and a hood on brackets
    b.panel(1.7, 2.6, dressed, { at: [0, PL, ZF], facing: '+z', depth: 0.04 });
    b.panel(1.3, 2.1, door, { at: [0, PL, ZF], facing: '+z', depth: 0.08 });
    b.panel(0.04, 2.1, tint(door, -0.15), { at: [0, PL, ZF], facing: '+z', depth: 0.1 });
    sash(b, 1.3, 0.38, { at: [0, PL + 2.12, ZF], facing: '+z', frame: P.white, bars: [4, 1], border: 0.05 });
    b.stairs(2.2, PL, 0.8, 2, dressed, { at: [0, 0, ZF + 0.4] });
    b.shed(2.4, 0.9, 0.35, tile, { at: [0, PL + 2.7, ZF + 0.45], high: '-z' });
    b.sym((s) => b.beam([s * 1.0, PL + 2.1, ZF], [s * 1.0, PL + 2.68, ZF + 0.75], 0.1, 0.1, P.white));
    // the back door to the yard
    b.panel(1.1, 2.1, door, { at: [0, PL, ZB], facing: '-z', depth: 0.08 });
    b.stairs(1.6, PL, 0.6, 2, dressed, { at: [0, 0, ZB - 0.3], rotY: Math.PI });

    // ---------------- the roof: a gambrel of clay tiles with dormers in the lower slope, two chimneys
    gambrel(b, 2 * XO, fd, KNEE, RIDGE, INSET, tile, stone, { at: [0, TOP, fz], overhang: 0.35 });
    for (const s of [1, -1] as const) {
      for (const x of [-6.5, -2.2, 2.2, 6.5]) {
        b.group({ at: [x, TOP + 0.55, fz + s * (fd / 2 - INSET * 0.35)], rotY: s > 0 ? 0 : Math.PI }, () => {
          b.box(1.2, 1.3, 1.3, P.white, { at: [0, 0, -0.55] });
          b.gable(1.2, 1.3, 0.55, tile, { at: [0, 1.3, -0.55], ridge: 'z', overhang: 0.12, wall: P.white, thick: 0.08 });
          sash(b, 0.75, 0.95, { at: [0, 0.18, 0.1], facing: '+z', frame: P.white, bars: [2, 3], border: 0.05 });
        });
      }
    }
    b.sym((s) => b.chimney(0.9, RIDGE + 1.0 - 0.5, 1.1, stone, { at: [s * 4.2, TOP + 0.5, fz] }));

    // ---------------- the signboard on its post at the roadside: a golden sun on blue
    b.group({ at: [-8.0, 0, 11.0] }, () => {
      b.box(0.24, 4.3, 0.24, wood);
      b.box(1.6, 0.14, 0.12, wood, { at: [0.7, 4.0, 0] });
      b.beam([0, 3.4, 0], [0.6, 4.0, 0], 0.08, 0.08, wood);
      b.loose(() => {
        b.box(1.3, 1.3, 0.1, P.doorBlue, { at: [0.75, 2.55, 0] });
        b.box(1.4, 0.08, 0.14, wood, { at: [0.75, 3.85, 0] });
        for (const z of [0.06, -0.06]) {
          const f = z > 0 ? '+z' : '-z';
          b.panel(0.6, 0.6, P.gold, { at: [0.75, 2.9, z], facing: f, shape: 'circle', depth: 0.03 });
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            b.panel(0.07, 0.24, P.gold, { at: [0.75 + Math.sin(a) * 0.36, 3.2 + Math.cos(a) * 0.36 - 0.12, z], facing: f, rot: [0, 0, -a], depth: 0.02 });
          }
        }
        b.box(0.04, 0.12, 0.04, P.iron, { at: [0.3, 3.85 - 0.12, 0] });
        b.box(0.04, 0.12, 0.04, P.iron, { at: [1.2, 3.85 - 0.12, 0] });
      });
    });

    // ---------------- the stable yard: a stone-and-log stable, pump and trough, a fence and gate
    const SX0 = -10.6;
    const SX1 = 4.2;
    const SZ0 = -11.6;
    const SZ1 = -6.6;
    const sw = SX1 - SX0;
    const sd = SZ1 - SZ0;
    const sx = (SX0 + SX1) / 2;
    const sz = (SZ0 + SZ1) / 2;
    b.box(sw, 1.4, sd, stone, { at: [sx, 0, sz] });
    b.box(sw, 1.6, sd, P.hewnLog, { at: [sx, 1.4, sz] });
    for (const y of spread(4, 1.45, 2.95)) b.box(sw + 0.04, 0.05, sd + 0.04, P.chinking, { at: [sx, y, sz], jitter: false });
    b.gable(sw, sd, 2.2, P.cedarShake, { at: [sx, 3.0, sz], overhang: 0.4, wall: P.hewnLog });
    for (const x of spread(4, SX0 + 0.5, SX1 - 0.5)) {
      b.panel(1.2, 2.1, tint(P.oak, -0.05), { at: [x, 0, SZ1], facing: '+z' });
      b.panel(1.2, 0.06, P.oakDark, { at: [x, 1.05, SZ1], facing: '+z', depth: 0.09 });
    }
    for (const x of spread(3, SX0 + 1, SX1 - 1)) b.panel(0.5, 0.4, P.windowDark, { at: [x, 1.9, SZ0], facing: '-z' });
    // the pump: a wooden post with a long iron handle, and a trough hollowed from a log
    b.group({ at: [7.0, 0, -6.4] }, () => {
      b.box(0.3, 1.6, 0.3, P.oak);
      b.box(0.36, 0.12, 0.36, P.oakDark, { at: [0, 1.6, 0] });
      b.beam([0, 1.35, 0.15], [0, 1.25, 0.5], 0.07, 0.07, P.iron);
      b.beam([0, 1.5, 0], [-0.8, 1.75, 0], 0.05, 0.05, P.iron);
      b.box(2.0, 0.55, 0.6, tint(P.oak, -0.08), { at: [0, 0, 1.0] });
      b.box(1.8, 0.04, 0.42, P.water, { at: [0, 0.52, 1.0], jitter: false, mat: 'glass' });
    });
    // a mounting block by the yard door
    b.stairs(0.8, 0.6, 0.9, 2, dressed, { at: [2.2, 0, ZB - 0.6], rotY: Math.PI });
    fence(b, [4.8, -11.6], [11.6, -11.6], 1.3, P.oak, 2);
    fence(b, [11.6, -11.6], [11.6, -5.0], 1.3, P.oak, 2);
    fence(b, [-11.6, -6.0], [-11.6, ZB], 1.3, P.oak, 2);
    b.tree(7.5, { at: [9.4, 0, -9.4], kind: 'round' });

    // ---------------- colliders: the inn, the stable; the yard stays open
    b.collider(2 * XO + 0.4, fd + 0.4, { at: [0, 0, fz] });
    b.collider(sw, sd, { at: [sx, 0, sz] });
    b.collider(2.0, 1.4, { at: [7.0, 0, -5.9] });

    // ---------------- revision of 1763: the stage wagon to Philadelphia waits at the door
    if (b.since(1763)) {
      stageWagon(b, [-1.2, 0, 10.4], Math.PI / 2);
      b.collider(8.8, 1.8, { at: [1.2, 0, 10.4] });
    }
  },
};
