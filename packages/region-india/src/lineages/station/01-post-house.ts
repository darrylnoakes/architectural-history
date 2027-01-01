import { P, charpoy, kosMinar, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bars, boxes, horse, people, wallArches, wallRects, type Bx } from './shared';

/*
 * A relay post on the imperial road, which passes in front (+Z). A walled yard, x -16 to 12, z -12 to 7.
 * The minar of 1619 stands outside the wall by the road.
 */
const X0 = -16, X1 = 12, Z0 = -12, Z1 = 7;
const GX = -3; // the gate, and the axis of the main block

function build(b: Builder): void {
  const plaster = P.limewash, brick = P.lakhauri, mud = P.gobarPlaster;
  b.box(X1 - X0, 0.05, Z1 - Z0, P.dungFloor, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2] });
  b.box(4.2, 0.05, 8, P.earth, { at: [GX, 0, 10.6] });

  // the yard wall: earth, a rounded top, two plastered piers at the gate
  const WH = 2.1, t = 0.55;
  const xc = (X0 + X1) / 2, zc = (Z0 + Z1) / 2;
  const wall: Bx[] = [
    [xc, 0, Z0, X1 - X0 + t, WH, t], [X0, 0, zc, t, WH, Z1 - Z0], [X1, 0, zc, t, WH, Z1 - Z0],
    [(X0 + GX - 1.9) / 2, 0, Z1, GX - 1.9 - X0 + t, WH, t], [(X1 + GX + 1.9) / 2, 0, Z1, X1 - GX - 1.9 + t, WH, t],
  ];
  boxes(b, wall, P.mudWall);
  boxes(b, wall.map(([x, , z, w, , d]): Bx => [x, WH, z, w - 0.2, 0.18, d - 0.2]), tint(P.mudWall, 0.05));
  for (const [x, , z, w, , d] of wall) b.collider(w, d, { at: [x, 0, z] });
  b.archway(4.6, 3.9, plaster, { at: [GX, 0, Z1], t: 0.9, open: 2.6, openH: 3.1, shape: 'ogee', frame: true });
  b.box(4.9, 0.16, 1.15, brick, { at: [GX, 3.9, Z1] });

  // the main block: two rooms behind a porch of three arches, a terrace roof with a stair at the side
  const W = 10, H = 4.1;
  b.group({ at: [GX, 0, -11.6] }, () => {
    b.box(W + 0.8, 0.45, 8.9, brick, { at: [0, 0, 4.45] });
    b.box(W, H, 5, plaster, { at: [0, 0.45, 2.7] });
    b.arcade(W, H, 3, plaster, { at: [0, 0.45, 8.1], shape: 'ogee', open: 2.1, openH: 3.0, t: 0.6, frame: true });
    b.sym((s) => b.archway(2.6, H, plaster, { at: [s * (W / 2 - 0.25), 0.45, 6.5], facing: '+x', t: 0.5, open: 1.5, openH: 2.8, shape: 'ogee' }));
    b.box(W, 0.3, 3.2, plaster, { at: [0, H + 0.15, 6.8] });
    // doors at the back of the porch, small high windows
    wallArches(b, [[-2.4, 0.45, 1.15, 2.1], [2.4, 0.45, 1.15, 2.1]], P.oakDark, [0, 0, 5.2], '+z', 0.05);
    wallArches(b, [[0, 1.2, 0.6, 0.9]], tint(plaster, -0.3), [0, 0, 5.2], '+z', 0.05);
    wallRects(b, [[-2.4, 3.0, 0.5, 0.5], [2.4, 3.0, 0.5, 0.5]], P.windowDark, [0, 0, 0.2], '-z', 0.04);
    // roof terrace and parapet, a line of brick showing where the plaster stops
    const y = H + 0.45;
    boxes(b, [[0, y, 0.38, W + 0.1, 0.65, 0.35], [0, y, 8.22, W + 0.1, 0.65, 0.35], [-W / 2 + 0.17, y, 4.3, 0.35, 0.65, 7.6], [W / 2 - 0.17, y, 4.3, 0.35, 0.65, 7.6]], plaster);
    b.chhajja(W + 0.2, 0.7, P.sikriRed, { at: [0, y - 0.12, 8.4], spacing: 1.65, bracketH: 0.4 });
    b.box(W - 0.8, 0.06, 7.4, tint(P.limewashOld, -0.03), { at: [0, y, 4.3] });
    // stair against the +X side
    const step: Bx[] = [];
    for (let i = 0; i < 16; i++) step.push([W / 2 + 0.55, 0, 5.6 - i * 0.3, 1.0, ((i + 1) * (y + 0.05)) / 16, 0.3]);
    boxes(b, step, plaster);
  });
  b.collider(W + 1.2, 9, { at: [GX, 0, -7.2] });

  // runners' quarters: three mud cells along the -X wall
  b.group({ at: [X0 + 2.3, 0, -5.5] }, () => {
    b.box(4.0, 2.7, 11.4, mud);
    b.box(4.3, 0.22, 11.7, tint(mud, 0.05), { at: [0, 2.7, 0] });
    wallRects(b, [-3.8, 0, 3.8].map((u) => [u, 0, 1.0, 1.85]), P.oakDark, [2, 0, 0], '+x', 0.03);
    wallRects(b, [-2.2, 1.6, 5.2].map((u) => [u, 1.35, 0.3, 0.4]), tint(P.gobarPlaster, -0.3), [2, 0, 0], '+x', 0.03);
    // roof poles showing at the wall head
    bars(b, Array.from({ length: 10 }, (_, i) => [[1.9, 2.55, -5 + i * 1.11], [2.35, 2.55, -5 + i * 1.11]] as const), 0.08, P.oakDark);
  });
  b.collider(4.2, 11.6, { at: [X0 + 2.3, 0, -5.5] });

  // the stable: six stalls open to the yard under a thatched roof
  b.group({ at: [8.6, 0, -3.2] }, () => {
    const L = 16;
    b.box(0.5, 2.5, L, mud, { at: [2.4, 0, 0] });
    b.sym((s) => b.box(5, 2.5, 0.45, mud, { at: [0, 0, s * (L / 2 - 0.2)] }));
    const pier: Bx[] = [], rail: Bx[] = [], man: Bx[] = [];
    for (let i = 0; i <= 6; i++) {
      const z = -L / 2 + 0.3 + ((L - 0.6) * i) / 6;
      pier.push([-2.3, 0, z, 0.45, 2.5, 0.45]);
      if (i > 0 && i < 6) rail.push([0.2, 0.9, z, 3.6, 0.1, 0.1], [0.2, 0.45, z, 3.6, 0.1, 0.1]);
      if (i < 6) man.push([1.85, 0, z + (L - 0.6) / 12, 0.6, 0.75, 1.7]);
    }
    boxes(b, pier, brick);
    boxes(b, rail, P.oak);
    boxes(b, man, tint(mud, -0.06));
    b.box(0.2, 0.22, L, P.oakDark, { at: [-2.3, 2.45, 0] });
    b.gable(5, L, 1.7, P.thatch, { at: [0, 2.6, 0], ridge: 'z', overhang: 0.5, thick: 0.3, wall: mud });
    const coats = [0x8a5a3c, 0x5c4030, 0xb9b2a6, 0x7a4a30];
    [-6.5, -3.9, 1.3, 6.5].forEach((z, i) => horse(b, [0.2, 0, z], Math.PI / 2, coats[i]!));
  });
  b.collider(5, 16, { at: [8.6, 0, -3.2] });

  // two fresh horses saddled in the yard, tied to a rail
  boxes(b, [[2.6, 0, -0.8, 0.12, 1.1, 0.12], [2.6, 0, 1.8, 0.12, 1.1, 0.12], [2.6, 1.0, 0.5, 0.1, 0.1, 2.9]], P.oak);
  horse(b, [1.2, 0, 0], Math.PI / 2, 0x6b4430, { saddle: P.sindoor });
  horse(b, [1.2, 0, 1.4], Math.PI / 2, 0xc7bfb0, { saddle: P.sindoor });

  // the well, with its kerb and a pulley beam
  b.group({ at: [2.6, 0, 4.6] }, () => {
    b.cyl(2.0, 0.3, brick, { segs: 8 });
    b.lathe([[1.25, 0.3], [1.25, 0.95], [0.9, 0.95], [0.9, 0.35]], plaster, { segs: 12 });
    b.cyl(0.9, 0.04, tint(P.water, -0.3), { at: [0, 0.36, 0], segs: 12, jitter: false });
    boxes(b, [[-1.1, 0.3, 0, 0.18, 2.1, 0.18], [1.1, 0.3, 0, 0.18, 2.1, 0.18], [0, 2.3, 0, 2.6, 0.18, 0.18]], P.oakDark, { under: true });
    b.beam([0, 2.3, 0], [0, 0.4, 0], 0.03, 0.03, P.rushMat);
  });
  b.collider(3, 3, { at: [2.6, 0, 4.6] });

  // the drum platform beside the gate, high enough to see and be heard over the wall
  b.group({ at: [-10.6, 0, 4.6] }, () => {
    b.box(3.4, 1.7, 3.4, plaster);
    b.box(3.6, 0.14, 3.6, brick, { at: [0, 1.7, 0] });
    b.stairs(1.1, 1.8, 2.0, 8, plaster, { at: [2.7, 0, 0.9], rotY: Math.PI / 2 });
    b.sym((s) => {
      b.loose(() => {
        b.cyl(0.18, 0.5, P.bronze, { at: [s * 0.55, 1.84, 0], rTop: 0.45, segs: 10 });
        b.cyl(0.46, 0.05, P.cream, { at: [s * 0.55, 2.34, 0], segs: 10 });
      });
    });
    boxes(b, [[-1.5, 1.84, -1.5, 0.12, 2.1, 0.12], [1.5, 1.84, -1.5, 0.12, 2.1, 0.12], [-1.5, 1.84, 1.5, 0.12, 2.1, 0.12], [1.5, 1.84, 1.5, 0.12, 2.1, 0.12]], P.oak);
    b.pyramid(3.4, 3.4, 1.1, P.thatchOld, { at: [0, 3.9, 0], overhang: 0.35 });
  });
  b.collider(3.4, 3.4, { at: [-10.6, 0, 4.6] });

  charpoy(b, [-10.4, 0.05, -5.4], Math.PI / 2);
  charpoy(b, [-10.4, 0.05, -1.8], Math.PI / 2);
  neem(b, 9.5, [-14.4, 0, 10.6], { seed: 2 });
  neem(b, 9, [16, 0, -9.2], { seed: 5 });
  b.collider(0.8, 0.8, { at: [-14.4, 0, 10.6] });
  b.collider(0.8, 0.8, { at: [16, 0, -9.2] });
  people(b, [[0.2, 0.05, 2.9], [-4.6, 0.05, 4.2], [-9.2, 0.05, -4.0]]);

  // a torch at the gate
  b.box(0.08, 0.5, 0.08, P.oakDark, { at: [GX + 2.1, 2.0, Z1 + 0.6] });
  b.cone(0.12, 0.3, P.windowLit, { at: [GX + 2.1, 2.5, Z1 + 0.6], segs: 5 });
  b.light([GX + 2.1, 0, Z1 + 1.2], 5, 0xff9a48);

  if (b.since(1619)) {
    b.group({ at: [16, 0, 10.4] }, () => kosMinar(b, [0, 0, 0], { h: 8, color: P.limewash }));
    b.collider(3, 3, { at: [16, 0, 10.4] });
  }
}

export const postHouse: BuildingDef = {
  id: 'post-house',
  name: 'Post-house on the imperial road',
  style: 'Sur and Mughal roadside building',
  date: 'c. 1545',
  summary:
    'Sher Shah, who held Delhi and Agra from 1540 to 1545, had the great roads of the north put in order, with trees, wells and halting places. Chroniclers writing a generation or two later say that horses were kept ready at these stages, so that a letter could be passed from rider to rider. ' +
    'This is a small post of that kind (dak chowki): a plastered brick lodge for the officer, a stable of six horses, mud cells for the men who ran with the mail, a well and shade. The Mughals who came back in 1555 kept the system and enlarged it. ' +
    'No complete post of the time is known to survive here, so the plan is a reconstruction.',
  materials: ['small flat bricks', 'lime plaster', 'mud', 'thatch', 'red sandstone eave'],
  modelledOn: 'Generic: a reconstruction from chronicles and from the plain plastered brick of the period. The minar follows those still standing beside the road between Agra and Delhi',
  revisions: [
    {
      year: 1619,
      note: 'In 1619 the emperor Jahangir ordered a tower at every kos, about three kilometres, on the road from Agra to Lahore, and a well at every third. The plastered brick cone by the road is one of these kos minars. Older books credit the towers to Sher Shah or Akbar, who also marked distances; dates for those still standing are seldom certain.',
    },
  ],
  lookFor: [
    { label: 'Relay stable', note: 'Six stalls open to the yard. A tired horse was left here and a fresh one taken; the letters did not wait.', at: [6.0, 2.0, -3.2] },
    { label: 'Arched porch', note: 'Three arches with a small upturned tip, built of brick under lime plaster. The porch is the cool end of the lodge, with two rooms behind it.', at: [-3, 3.3, -3.0] },
    { label: 'Drum platform', note: 'A raised stand with a pair of kettledrums, to give warning that a rider or a great man was coming.', at: [-10.6, 2.6, 5.4] },
    { label: 'Runners’ quarters', note: 'Cells of mud and dung plaster for the men who carried mail on foot. Runners stayed in use beside the horses, and long after them.', at: [-11.6, 1.6, -3.8] },
    { label: 'Well', note: 'A brick kerb and a beam with a rope. Water, shade and fodder every few kilometres made the road usable in summer.', at: [2.6, 2.3, 4.7] },
  ],
  build,
};
