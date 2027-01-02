import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { deadTree, patch, quad, soup, stump } from './shared';

/*
 * A Lenape garden in a clearing, front (+Z) toward the path. Mostly open ground: only the platform,
 * the drying rack and the trees at the edge stop a walker.
 */

/** The field's hills on a loose grid: [x, z] of each, skipping the stumps and the platform. */
function hillGrid(b: Builder): [number, number][] {
  const out: [number, number][] = [];
  const keepOut: [number, number, number][] = [
    [-6.2, -1.6, 1.0],
    [0.6, 3.4, 1.0],
    [-11.0, 4.2, 1.0],
    [-2.6, -5.6, 1.1],
    [-9.4, -4.8, 1.0],
    [5.6, -1.0, 2.0],
  ];
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 9; j++) {
      const x = -13.0 + i * 1.75 + (j % 2) * 0.85 + b.range(-0.2, 0.2);
      const z = -7.6 + j * 1.8 + b.range(-0.2, 0.2);
      if (x > 5.2 && z < 1.5) continue; // the platform corner
      if (keepOut.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue;
      out.push([x, z]);
    }
  }
  return out;
}

/** Hills of earth with two or three maize stalks each, beans twining up them; all in a few merged meshes. */
function field(b: Builder, hills: [number, number][]): void {
  return b.lasting(() => {
    const mound: number[] = [];
    const stalk: number[] = [];
    const leaf: number[] = [];
    const tassel: number[] = [];
    const bean: number[] = [];
    for (const [x, z] of hills) {
      // a hexagonal hill of hoed earth
      const r0 = 0.48;
      const r1 = 0.26;
      const h = 0.26;
      for (let k = 0; k < 5; k++) {
        const a0 = (k / 5) * Math.PI * 2;
        const a1 = ((k + 1) / 5) * Math.PI * 2;
        quad(
          mound,
          [x + Math.cos(a0) * r0, 0.02, z + Math.sin(a0) * r0],
          [x + Math.cos(a1) * r0, 0.02, z + Math.sin(a1) * r0],
          [x + Math.cos(a1) * r1, h, z + Math.sin(a1) * r1],
          [x + Math.cos(a0) * r1, h, z + Math.sin(a0) * r1],
        );
        mound.push(x, h, z, x + Math.cos(a1) * r1, h, z + Math.sin(a1) * r1, x + Math.cos(a0) * r1, h, z + Math.sin(a0) * r1);
      }
      const n = b.chance(0.55) ? 3 : 2;
      for (let s = 0; s < n; s++) {
        const a = (s / n) * Math.PI * 2 + b.range(0, 1);
        const sx = x + Math.cos(a) * 0.12;
        const sz = z + Math.sin(a) * 0.12;
        const H = b.range(1.45, 2.0);
        const w = 0.035;
        // the stalk: two crossed tapering strips
        stalk.push(sx - w, h, sz, sx + w, h, sz, sx, h + H, sz);
        stalk.push(sx, h, sz - w, sx, h, sz + w, sx, h + H, sz);
        // long arching leaves
        for (let l = 0; l < 3; l++) {
          const y = h + H * (0.22 + l * 0.22);
          const la = a + l * 2.2 + b.range(-0.3, 0.3);
          const L = 0.7 - l * 0.08;
          const ca = Math.cos(la);
          const sa = Math.sin(la);
          const mx = sx + ca * L * 0.45;
          const mz = sz + sa * L * 0.45;
          const my = y + 0.2;
          const tip = [sx + ca * L, y + b.range(-0.12, 0.05), sz + sa * L];
          // a long blade: up and out, then drooping to its tip
          leaf.push(sx, y, sz, mx - sa * 0.07, my, mz + ca * 0.07, mx + sa * 0.07, my, mz - ca * 0.07);
          leaf.push(mx - sa * 0.07, my, mz + ca * 0.07, tip[0], tip[1], tip[2], mx + sa * 0.07, my, mz - ca * 0.07);
        }
        // tassel
        tassel.push(sx - 0.06, h + H - 0.05, sz, sx + 0.06, h + H - 0.05, sz, sx, h + H + 0.28, sz);
        // bean leaves climbing the stalk
        if (s === 0 || b.chance(0.4)) {
          for (let l = 0; l < 3; l++) {
            const y = h + 0.3 + l * H * 0.25;
            const ba = a + l * 1.7;
            const cx = sx + Math.cos(ba) * 0.12;
            const cz = sz + Math.sin(ba) * 0.12;
            bean.push(sx, y, sz, cx, y + 0.1, cz, cx + Math.cos(ba + 1.6) * 0.1, y + 0.2, cz + Math.sin(ba + 1.6) * 0.1);
          }
        }
      }
    }
    soup(b, mound, tint(P.soil, 0.06));
    soup(b, stalk, 0x8aa65a);
    soup(b, leaf, 0x7a9e4c);
    soup(b, bean, 0x4e7a3a);
    soup(b, tassel, 0xd6c48a);
  });
}

/** Squash vines sprawling in the gaps between the hills: flat fans of big leaves, a fruit here and there. */
function squashes(b: Builder, spots: [number, number][]): void {
  return b.lasting(() => {
    const lv: number[] = [];
    for (const [x, z] of spots) {
      const n = 6;
      const r = b.range(0.55, 0.8);
      const a0 = b.range(0, 6.28);
      for (let k = 0; k < n; k++) {
        const a = a0 + (k / n) * Math.PI * 2;
        const tx = x + Math.cos(a) * r;
        const tz = z + Math.sin(a) * r;
        lv.push(x, 0.22, z, tx + Math.cos(a + 1.3) * 0.25, 0.12, tz + Math.sin(a + 1.3) * 0.25, tx + Math.cos(a - 1.3) * 0.25, 0.08, tz + Math.sin(a - 1.3) * 0.25);
      }
    }
    soup(b, lv, P.leafDark);
    spots.forEach(([x, z], i) => {
      if (i % 2) return;
      const c = i % 4 === 0 ? 0xd99a3a : 0xc9b25a;
      b.cyl(0.17, 0.2, c, { at: [x + 0.2, 0.02, z - 0.15], rTop: 0.12, segs: 6 });
    });
  });
}

/** A storage pit: open with its bark lining showing, or filled and capped with bark and earth. */
function pit(b: Builder, x: number, z: number, open: boolean): void {
  if (open) {
    b.cyl(0.95, 0.06, tint(P.soil, 0.1), { at: [x, 0, z], segs: 10 });
    b.cyl(0.72, 0.075, P.barkOld, { at: [x, 0, z], segs: 10, jitter: false });
    b.cyl(0.58, 0.085, P.timberBlack, { at: [x, 0, z], segs: 10, jitter: false });
    b.loose(() => {
      // spare sheets of bark leaned beside it, for the lid
      b.box(1.0, 0.04, 0.7, P.barkSheet, { at: [x + 1.2, 0.25, z + 0.2], rot: [0, 0.3, 0.45] });
      b.box(0.9, 0.04, 0.6, tint(P.barkSheet, -0.05), { at: [x + 1.25, 0.22, z - 0.45], rot: [0, -0.2, 0.5] });
      // a woven basket of maize ears beside it
      b.cyl(0.26, 0.42, P.rushMat, { at: [x - 0.95, 0, z + 0.7], rTop: 0.32, segs: 8 });
      b.cyl(0.28, 0.06, 0xd8b84a, { at: [x - 0.95, 0.38, z + 0.7], segs: 8 });
    });
  } else {
    b.dome(0.95, tint(P.earth, 0.04), { at: [x, 0, z], squash: 0.32, segs: 10 });
    b.box(0.9, 0.04, 0.7, P.barkSheet, { at: [x, 0.3, z], rotY: 0.5, rot: [0.08, 0, 0] });
  }
}

export const threeSistersGarden: BuildingDef = {
  id: 'three-sisters-garden',
  name: 'Lenape garden',
  style: 'Lenape (Late Woodland)',
  date: 'c. 1000 to 1740',
  summary:
    'Lenape women held and worked the fields of the hamlet, planting maize, beans and squash together in low hills of hoed earth: the beans climb the maize, ' +
    'and the broad squash leaves shade out the weeds. "Three Sisters" is the Haudenosaunee name for the three crops; the Lenape grew them in the same way. ' +
    'Men cleared the ground by girdling and burning trees, and when after some years the soil tired, the field was left to go back to woods and a new one was made. ' +
    'Maize reached the Delaware valley around AD 1000 or a little later; beans seem to have come only around 1300, so the three crops grown together belong to the later centuries of this stage, and archaeologists still debate how far the Lenape relied on them rather than on fishing, hunting and gathering.',
  materials: ['earth', 'maize, beans and squash', 'saplings', 'chestnut and elm bark'],
  modelledOn:
    'A generic reconstruction. The watch platform follows the hut on posts in a maize field that John White drew at the Algonquian town of Secotan, in what is now North Carolina, in 1585; early colonists in the Delaware valley describe the same planting in hills.',
  lookFor: [
    { label: 'Maize hills', note: 'Low mounds of earth, hoed up round several stalks each; the hills were reused year after year until the field was let go.', at: [-4.4, 1.6, 4.6] },
    { label: 'Climbing beans', note: 'Planted once the maize was knee high, the beans twine up its stalks and put back into the soil some of what the maize takes out.', at: [-8.4, 1.0, 1.1] },
    { label: 'Squash between the hills', note: 'Big leaves on long vines cover the ground, keep the soil moist and smother weeds.', at: [-2.4, 0.4, -0.7] },
    { label: 'Watch platform', note: 'A shelter on posts where a watcher sat to scare off crows, deer and raccoons as the maize ripened, like the one John White drew in a cornfield in North Carolina in 1585.', at: [9.0, 2.6, -1.0] },
    { label: 'Storage pit', note: 'Dug into the ground, lined with bark and grass and capped with earth, it kept dried maize and beans through the winter.', at: [11.0, 0.3, 6.8] },
  ],
  build(b) {
    // the clearing: trodden ground, the field of hoed earth, a path from the hamlet
    patch(b, 33.4, 29.4, tint(P.grassDry, -0.02), [0, 0], 0.02);
    patch(b, 21.5, 17.6, tint(P.earth, 0.02), [-3.6, 0.2], 0.035);
    patch(b, 1.6, 6.6, tint(P.earth, 0.08), [8.2, 11.6], 0.04, 0.15);
    patch(b, 6.5, 5.5, tint(P.earth, 0.08), [11.6, 6.2], 0.04);

    // stumps and dead trees left from the clearing: fire and girdling, not the axe
    stump(b, [-6.2, 0, -1.6], 0.32, 0.55, { charred: true });
    stump(b, [0.6, 0, 3.4], 0.28, 0.45, { charred: true });
    stump(b, [-11.0, 0, 4.2], 0.36, 0.7, { charred: true });
    deadTree(b, [-2.6, 0, -5.6], 11.5, 0.4);
    deadTree(b, [-9.4, 0, -4.8], 9.5, 2.2);

    const hills = hillGrid(b);
    field(b, hills);
    const spots: [number, number][] = [];
    hills.forEach(([x, z], i) => {
      if (i % 3 === 1 && z < 7.5) spots.push([x + 0.8, z + 0.85]);
    });
    spots.push([-2.4, -0.9]);
    squashes(b, spots);

    // the watch platform: a floor of poles on four posts with a little bark roof, and a notched log to climb
    const px = 9.0;
    const pz = -1.0;
    const py = 1.7;
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.cyl(0.07, py + 1.4, P.bark, { at: [px + dx * 1.0, 0, pz + dz * 0.95], segs: 5 });
    b.box(2.3, 0.12, 2.2, tint(P.oakSilver, -0.15), { at: [px, py, pz] });
    for (let i = 0; i < 7; i++) b.log(0.05, 2.3, tint(P.bark, (i % 2) * 0.05), { at: [px, py + 0.1, pz - 0.95 + i * 0.32], segs: 4 });
    b.vault(2.4, 2.5, P.barkSheet, { at: [px, py + 1.35, pz], axis: 'x', squash: 0.45, segs: 6 });
    b.beam([px - 0.3, 0, pz + 2.0], [px - 0.3, py + 0.15, pz + 1.05], 0.2, 0.16, P.bark);
    b.collider(2.3, 2.3, { at: [px, 0, pz] });

    // a drying rack: forked posts and a pole hung with braided maize
    const rx = 12.6;
    const rz = 3.4;
    b.sym((s) => b.cyl(0.07, 2.05, P.bark, { at: [rx + s * 1.5, 0, rz], segs: 5 }));
    b.log(0.05, 3.4, P.oakSilver, { at: [rx, 1.95, rz], segs: 5 });
    b.loose(() => {
      for (let i = 0; i < 7; i++) {
        const x = rx - 1.2 + i * 0.4;
        const c = b.pick([0xd8b84a, 0xc98a3a, 0xe0c870, 0x9a4a3a]);
        b.box(0.16, 0.55, 0.14, c, { at: [x, 1.38, rz] });
        b.box(0.06, 0.08, 0.06, P.rushMat, { at: [x, 1.93, rz] });
      }
    });
    b.collider(3.2, 0.4, { at: [rx, 0, rz] });

    // storage pits by the path: one open, two filled and capped
    pit(b, 11.0, 6.8, true);
    pit(b, 13.6, 7.8, false);
    pit(b, 10.6, 9.4, false);

    // the woods round the clearing: oak, chestnut and hemlock
    const trees: [number, number, 'round' | 'conifer', number][] = [
      [-13.4, -11.8, 'round', 8],
      [-8.4, -12.2, 'conifer', 9.5],
      [-3.4, -11.8, 'round', 8],
      [1.8, -11.8, 'round', 8],
      [6.6, -12.0, 'conifer', 9.5],
      [11.8, -11.8, 'round', 8],
      [14.2, -7.6, 'conifer', 9],
      [-14.4, -6.8, 'conifer', 9],
      [-13.8, 6.0, 'round', 7.5],
    ];
    for (const [x, z, kind, h] of trees) {
      const hh = h + b.range(-1, 1);
      b.tree(hh, { at: [x, 0, z], kind, color: kind === 'conifer' ? P.leafDark : b.pick([P.leaf, tint(P.leaf, -0.05), P.hedge]) });
      b.collider(0.8, 0.8, { at: [x, 0, z] });
    }
    // a young tree and brush coming back where an old field was let go
    b.tree(1.8, { at: [14.8, 0, -1.8], kind: 'bush', color: P.hedge });
    b.tree(1.5, { at: [15.0, 0, 12.4], kind: 'bush', color: P.leaf });
    b.tree(1.3, { at: [-14.2, 0, 12.6], kind: 'bush', color: P.hedge });
  },
};
