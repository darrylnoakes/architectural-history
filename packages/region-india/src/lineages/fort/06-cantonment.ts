import { P, charpoy, mix, mulberry32, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, cowsAt, fr, garrisonChurch, horse, hut, ringWall, stationGround, thatch, torch, well } from './shared';

/** One long barrack under a single hipped thatch: a whitewashed core with a pillared veranda all round. L is the length over the veranda. */
function thatchedBarrack(b: Builder, x: number, z: number, L: number) {
  const D = 11, v = 2.4, h = 3.1;
  b.group({ at: [x, 0, z] }, () => {
    b.box(L, 0.45, D, P.lakhauri);
    b.box(L - 2 * v, 5.2, D - 2 * v, P.chunam, { at: [0, 0.45, 0] });
    const Q = new Bag(), D1 = new Bag(), f = fr([0, 0.45, 0]);
    const nx = Math.round(L / 2.9), nz = 4;
    for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) {
      const px = -L / 2 + 0.35 + (i * (L - 0.7)) / nx, pz = s * (D / 2 - 0.35);
      Q.box(f, px - 0.23, px + 0.23, 0, h, pz - 0.23, pz + 0.23);
    }
    for (let i = 1; i < nz; i++) for (const s of [-1, 1]) {
      const pz = -D / 2 + 0.35 + (i * (D - 0.7)) / nz, px = s * (L / 2 - 0.35);
      Q.box(f, px - 0.23, px + 0.23, 0, h, pz - 0.23, pz + 0.23);
    }
    Q.add(b, P.whitewash);
    // doors down both long sides, tall and narrow, for the draught
    const w = D / 2 - v + 0.03;
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const px = -L / 2 + v + 1.9 + (i * (L - 2 * v - 3.8)) / 5;
      D1.box(f, px - 0.55, px + 0.55, 0, 2.5, s > 0 ? w - 0.1 : -w, s > 0 ? w : -w + 0.1);
    }
    D1.add(b, P.doorGreen);
    thatch(b, L, D, 4.1, P.thatchOld, { at: [0, 0.45 + h, 0], over: 0.7, thick: 0.34, ridge: L - 7.5 });
    b.box(L - 7.2, 0.3, 0.7, tint(P.thatchOld, -0.05), { at: [0, 0.45 + h + 4.25, 0] });
    // oil lamps in two of the doorways
    b.sym((s) => b.panel(0.6, 1.5, P.windowLit, { at: [s * (L / 2 - v - 1.9), 0.9, w + 0.03], depth: 0.02 }));
    b.light([L / 2 - v - 1.9, 2.4, D / 2 - 1], 3.2, 0xffa050);
  });
  b.collider(L - 2 * v, D - 2 * v, { at: [x, 0, z] });
}

/** A bell of arms: the small round store where a company's muskets were locked. */
function bellOfArms(b: Builder, x: number, z: number) {
  b.cyl(1.5, 0.25, P.lakhauri, { at: [x, 0, z], segs: 10, jitter: false });
  b.lathe([[1.2, 0], [1.2, 1.9], [1.34, 1.9], [1.34, 2.1], [0.8, 3], [0.22, 3.7], [0, 3.8]], P.chunam, { at: [x, 0.25, z], segs: 10, jitter: false });
  b.panel(0.75, 1.55, P.oakDark, { at: [x, 0.25, z + 1.15], depth: 0.04 });
}

/** The powder magazine: a small thick dome-roofed chamber inside its own wall, away from everything else. */
function magazine(b: Builder, x: number, z: number) {
  b.group({ at: [x, 0, z] }, () => {
    const W = new Bag();
    ringWall(W, 7.6, 6.2, [[0.25, 0], [0.25, 2.5], [0, 2.75], [-0.25, 2.5], [-0.25, 0]], { gaps: { '+z': [[-1.1, 1.1]] } });
    W.add(b, tint(P.lakhauri, 0.03));
    b.sym((s) => b.box(0.7, 3, 0.7, P.chunam, { at: [s * 1.4, 0, 6.2] }));
    b.box(6, 3.4, 5, P.chunam);
    b.box(6.4, 0.3, 5.4, P.limewashOld, { at: [0, 3.4, 0] });
    b.indoDome(2.1, P.limewashOld, { at: [0, 3.7, 0], segs: 10, rows: 4, profile: 'shallow', finial: 'none' });
    b.sym((s) => {
      for (const k of [-1.5, 1.5]) b.box(0.7, 2.7, 0.8, P.chunam, { at: [s * 3.2, 0, k] });
    });
    b.panel(1.1, 2, P.iron, { at: [0, 0, 2.5], depth: 0.05 });
    b.collider(15, 12.6, { at: [x, 0, z] });
  });
}

function build(b: Builder) {
  stationGround(b);
  for (const x of [-32, 1.4, 33.4]) thatchedBarrack(b, x, -6, 26);

  // the sepoys' lines: lanes of mud huts, a bell of arms at the head of each company's street
  const rnd = mulberry32(1808), walls = [P.mudWall, P.gobarPlaster, tint(P.mudWall, 0.05)];
  for (const [r, z] of [-22, -28.4, -34.8].entries()) for (let i = 0; i < 12; i++) {
    if (i % 4 === 3 && r === 1) continue; // a gap for a tree
    const x = -44.5 + i * 4.6 + Math.floor(i / 3) * 1.1;
    hut(b, 3.1 + rnd() * 0.5, 2.7 + rnd() * 0.3, [x, 0, z + (rnd() - 0.5) * 0.5], r % 2 ? 0 : Math.PI, { h: 1.9 + rnd() * 0.25, wall: walls[Math.floor(rnd() * 3)], roof: rnd() < 0.3 ? P.thatch : P.thatchOld });
  }
  b.box(59, 0.04, 20, mix(P.earth, P.dungFloor, 0.35), { at: [-16.5, 0, -28.4], jitter: false });
  for (const x of [-39, -23, -7, 8.5]) bellOfArms(b, x, -15.6);
  for (const [i, x] of [-29.7, -10.2].entries()) neem(b, 8.5, [x, 0, -28.6], { seed: 20 + i });
  charpoy(b, [-20, 0, -25], 0.3);
  charpoy(b, [-37.4, 0, -25.2], 1.8);
  well(b, 1.3, [13.2, 0, -21.5], P.lakhauri);
  torch(b, [-30.5, 0, -25.2], 1.7, 4);
  torch(b, [-3, 0, -25.2], 1.7, 4);

  torch(b, [-18.6, 0, 11], 2, 5);
  torch(b, [31.4, 0, -20.6], 1.8, 3.5);
  torch(b, [16, 0, 12], 1.8, 4);
  magazine(b, 34.5, -27.5);

  // horses picketed beside the parade ground, bullocks for the carts
  for (const [i, x] of [-41, -38, -35].entries()) horse(b, [x, 0, 9.6], Math.PI, [0x6b4630, 0x3f2c22, 0x8a8078][i]);
  cowsAt(b, [[20.5, -18.8, 1.2]]);

  if (b.since(1856)) garrisonChurch(b);
  else {
    // the ground where the church will stand: officers' tents
    b.loose(() => {
      for (const [x, z] of [[25, 14], [32, 14], [25, 23], [32, 23], [39, 18.5]] as const) {
        b.box(4, 1.3, 4, P.whitewash, { at: [x, 0.02, z] });
        b.pyramid(4.6, 4.6, 2, P.limewash, { at: [x, 1.32, z] });
        b.cyl(0.05, 0.6, P.oakDark, { at: [x, 3.2, z], segs: 4 });
        b.panel(0.9, 1.25, P.oakDark, { at: [x, 0.02, z + 2], depth: 0.02 });
      }
    });
  }
}

export const cantonment: BuildingDef = {
  id: 'cantonment',
  name: 'Company cantonment',
  style: 'Company station',
  date: 'c. 1808',
  summary:
    'After the war of 1803 the East India Company takes Mathura from the Maratha leader Daulat Rao Sindhia, and makes it a military station, on what was then the edge of its territory. They live apart from the town in a cantonment, a military settlement laid out in straight lines. ' +
    'Most of the Company’s soldiers in northern India were Indian sepoys under British officers. They built their own huts, with a small sum from the government towards the cost, in lanes behind the parade ground, while the larger barracks were the Company’s. The year 1808 is a convention.',
  materials: ['mud and sun-dried brick', 'brick', 'lime plaster', 'timber', 'thatch'],
  lookFor: [
    { label: 'Thatched barracks', note: 'Long rooms under one deep thatch. The roof keeps off the heat and burns easily.', at: [-32, 6.2, -2] },
    { label: 'Veranda', note: 'A pillared veranda runs right round, so that the sun never touches the wall of the room.', at: [1.4, 2.2, -0.6] },
    { label: 'Sepoys’ lines', note: 'Mud huts in lanes, one group for each company of soldiers.', at: [-25, 2.4, -22] },
    { label: 'Bell of arms', note: 'A small round store where the muskets of a company were locked up, away from the men’s huts.', at: [-23, 3.2, -15] },
    { label: 'Magazine', note: 'Gunpowder is kept in a thick-walled chamber with its own enclosure, as far as possible from the thatch.', at: [34.5, 5, -26.5] },
    { label: 'Parade ground', note: 'Bare beaten earth for drill, with the flagstaff and a gun that marks the hours.', at: [-15.5, 1.2, 12.5] },
  ],
  modelledOn: 'Generic, after descriptions of Company stations in the upper Doab; the church after Christ Church, Mathura.',
  revisions: [
    {
      year: 1856,
      note: 'The station gets a church, consecrated by Bishop Dealtry in December 1856, with an Italian bell-tower that can be seen for miles. The altar is at the east end and the door at the west, and the graves of the garrison lie beside it. A few months later, in 1857, the soldiers of the Bengal army rise.',
    },
  ],
  build,
};
