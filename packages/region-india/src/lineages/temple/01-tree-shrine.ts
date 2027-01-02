import { P, datePalm, mix, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, oilLamp, pipal, standingStone, strokes } from './shared';

const CZ = -7; // centre of the fenced place
const F = 6.6; // half-width of the fence
const GAP = 2.4;

export const treeShrine: BuildingDef = {
  id: 'tree-shrine',
  name: 'Tree shrine',
  style: 'Village shrine of the yakshas and nagas',
  date: 'c. 150 BC',
  summary:
    'A place of worship before there were temples: a pipal tree on a platform of brick, a fence to mark off the holy ground, and a standing stone for a yaksha, the guardian spirit of the place. ' +
    'By the pond a hooded slab stands for a naga, a serpent who keeps the waters. People come with flowers, milk and small lamps, and walk round the tree. ' +
    'Railings of about this date from Buddhist sites show such fenced trees in relief, and big stone yakshas have been found at Parkham and other villages near Mathura. ' +
    'The great religions of India grew up over this one and never quite replaced it.',
  materials: ['pipal tree', 'fired brick', 'timber posts and rails', 'sandstone', 'cotton cloth'],
  lookFor: [
    { label: 'Pipal tree', note: 'The sacred fig, whose heart-shaped leaves tremble in the least wind. The tree itself is what is worshipped here; no roof is needed.', at: [2.2, 8.4, CZ + 2] },
    { label: 'Platform (chabutra)', note: 'A square seat of brick round the trunk. Offerings are laid on it, and people sit in the shade.', at: [-2.2, 1.0, CZ + 2.75] },
    { label: 'Fence', note: 'Posts with rails let through them, and an opening on the east. The stone railings of stupas and temples copy this carpentry joint for joint.', at: [4.4, 1.35, CZ + F] },
    { label: 'Stone of the yaksha', note: 'A guardian spirit of trees, wealth and wild places. The figure from Parkham, more than 2.5 metres tall, is one of the oldest large statues in India; here it is left as a plain block.', at: [-1.2, 2.9, CZ + 3.5] },
    { label: 'Serpent stone', note: 'A slab with a spread hood at the edge of the pond, for the naga who gives and withholds water.', at: [-6.2, 1.5, 6.3] },
  ],
  modelledOn: 'The type, from reliefs of railed trees at Bharhut, Sanchi and Mathura and from the yaksha found at Parkham (second or first century BC, now in the museum at Mathura). No such shrine stands.',
  revisions: [
    { year: -20, note: 'About 20 BC the fence has been replaced in red spotted stone, cut like timber. A donor has paid for it, and the gift is recorded on the coping.' },
  ],
  build(b) {
    const brick = tint(P.kushanBrick, b.range(-0.02, 0.02));
    // trodden earth round the tree, where people walk
    b.box(F * 2 - 0.4, 0.06, F * 2 - 0.4, P.dungFloor, { at: [0, 0, CZ] });
    b.box(2.2, 0.05, 11, P.dungFloor, { at: [0, 0, CZ + F + 5.4] });
    // the platform: a plinth, a body and a coping of big bricks
    b.box(6.0, 0.22, 6.0, tint(brick, -0.04), { at: [0, 0, CZ] });
    b.box(5.4, 0.55, 5.4, brick, { at: [0, 0.22, CZ] });
    b.box(5.7, 0.14, 5.7, tint(brick, 0.04), { at: [0, 0.77, CZ] });
    b.box(4.9, 0.04, 4.9, P.gobarPlaster, { at: [0, 0.91, CZ] });
    b.stairs(1.5, 0.6, 0.7, 2, brick, { at: [1.6, 0, CZ + 3.3] });
    pipal(b, 12.5, [0, 0.9, CZ - 0.4]);
    // red threads wound round the trunk
    b.cyl(0.97, 0.3, P.sindoor, { at: [0, 2.0, CZ - 0.4], segs: 7, rTop: 0.95 });

    // the yaksha stone in front of the tree, the slab for offerings, and what lies on it
    standingStone(b, 2.7, [-1.2, 0.22, CZ + 3.55], P.mathuraSpotted, P.marigold);
    b.box(1.7, 0.16, 0.8, P.sandstone, { at: [-1.2, 0.5, CZ + 4.7] });
    b.sym((s) => b.box(0.2, 0.5, 0.6, P.sandstoneRed, { at: [-1.2 + s * 0.55, 0, CZ + 4.7] }));
    b.loose(() => {
      for (const [x, c] of [[-1.7, P.marigold], [-1.25, P.saffron], [-0.8, P.sindoor]] as [number, number][]) b.blob(0.13, c, { at: [x, 0.72, CZ + 4.7], detail: 0, stretch: [1.2, 0.6, 1] });
    });
    for (const x of [-1.95, -0.45]) oilLamp(b, [x, 0.66, CZ + 4.95], 1.8);
    for (const [x, z] of [[2.2, 2.3], [-2.4, 2.3], [2.4, -1.5]] as [number, number][]) oilLamp(b, [x, 0.95, CZ + z], 1.6);

    // the pond: a scooped hollow with clay banks, not a built tank
    const pond: [number, number][] = [[-12.5, 6], [-9, 4], [-5, 5], [-4, 9.5], [-5.5, 14.5], [-9.5, 16.5], [-13, 13], [-13.8, 9]];
    b.dig(pond, 1.5, { slope: 2, color: P.mud });
    const W = new Bag();
    for (let i = 1; i + 1 < pond.length; i++) W.tri([pond[0][0], -0.55, pond[0][1]], [pond[i][0], -0.55, pond[i][1]], [pond[i + 1][0], -0.55, pond[i + 1][1]]);
    W.put(b, mix(P.water, P.algaeGreen, 0.3), { mat: 'glass', jitter: false });
    // lotus leaves
    b.lasting(() => {
      for (const [x, z, r] of [[-10.6, 8.2, 0.4], [-9.7, 9.1, 0.32], [-10.9, 9.6, 0.36], [-7.4, 13.2, 0.4], [-8.2, 12.5, 0.3]] as [number, number, number][]) b.cyl(r, 0.03, P.leafDark, { at: [x, -0.55, z], segs: 7 });
    });
    // the serpent stone at its edge: a slab with a spread hood and a coil below
    b.group({ at: [-6.2, 0, 4.2], rotY: 0.25 }, () => {
      b.box(1.3, 0.25, 0.9, tint(brick, -0.02));
      b.extrude([[-0.26, 0], [0.26, 0], [0.22, 0.5], [0.5, 0.95], [0.46, 1.25], [0.24, 1.45], [0, 1.52], [-0.24, 1.45], [-0.46, 1.25], [-0.5, 0.95], [-0.22, 0.5]], 0.16, P.mathuraSpotted, { at: [0, 0.25, 0] });
      b.cyl(0.36, 0.2, tint(P.mathuraSpotted, -0.04), { at: [0, 0.25, 0.1], segs: 9 });
      b.cyl(0.26, 0.16, P.mathuraSpotted, { at: [0, 0.45, 0.1], segs: 9 });
      b.loose(() => b.box(0.5, 0.05, 0.3, P.marigold, { at: [0, 0.25, 0.42] }));
      oilLamp(b, [0.5, 0.25, 0.35], 1.4);
    });

    templeFlag(b, 7.5, [3.6, 0, CZ + 5.4], { color: P.saffron });
    templeFlag(b, 6.6, [-4.0, 0, CZ + 5.2], { color: P.sindoor, rotY: 0.3 });
    datePalm(b, 8.5, [-12.6, 0, 2.2]);
    datePalm(b, 7, [11.2, 0, 9], { seed: 5 });
    b.lasting(() => {
      b.blob(1.1, P.leafDark, { at: [10.4, 0.5, -15], stretch: [1.4, 0.7, 1.1] });
      b.blob(0.9, P.leaf, { at: [-10.8, 0.4, -14], stretch: [1.2, 0.8, 1.2] });
    });

    // the fence, last, because it is what changes
    const stone = b.since(-20);
    const run = F - GAP / 2;
    if (stone) {
      const red = P.mathuraSpotted;
      const o = { spacing: 1.65, jitter: false } as const;
      b.vedika(F * 2, 1.4, red, { at: [0, 0, CZ - F], ...o });
      b.sym((s) => {
        b.vedika(F * 2 - 0.4, 1.4, red, { at: [s * F, 0, CZ], rotY: Math.PI / 2, ...o });
        b.vedika(run, 1.4, red, { at: [s * (GAP / 2 + run / 2), 0, CZ + F], ...o });
      });
      strokes(b, 3.4, 0.16, tint(red, -0.2), [GAP / 2 + run / 2, 1.2, CZ + F + 0.145], '+z', 16);
    } else {
      const T = new Bag(), R = new Bag();
      const wood = mix(P.oak, P.oakSilver, 0.35);
      const line = (x0: number, z0: number, x1: number, z1: number) => {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.45);
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
          T.box(x - 0.09, x + 0.09, 0, 1.36, z - 0.09, z + 0.09);
        }
        const ax = Math.abs(x1 - x0) > 0.01 ? 0 : 0.045, az = ax ? 0 : 0.045;
        for (const y of [0.35, 0.72, 1.08]) R.box(Math.min(x0, x1) - ax, Math.max(x0, x1) + ax, y, y + 0.12, Math.min(z0, z1) - az, Math.max(z0, z1) + az);
      };
      line(-F, CZ - F, F, CZ - F);
      line(-F, CZ - F, -F, CZ + F);
      line(F, CZ - F, F, CZ + F);
      line(-F, CZ + F, -GAP / 2, CZ + F);
      line(GAP / 2, CZ + F, F, CZ + F);
      T.put(b, wood, { jitter: false });
      R.put(b, tint(wood, 0.05), { jitter: false });
    }
    b.collider(5.8, 5.8, { at: [0, 0, CZ] });
    b.collider(F * 2, 0.3, { at: [0, 0, CZ - F] });
    b.sym((s) => {
      b.collider(0.3, F * 2, { at: [s * F, 0, CZ] });
      b.collider(run, 0.3, { at: [s * (GAP / 2 + run / 2), 0, CZ + F] });
    });
  },
};
