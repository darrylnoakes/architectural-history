import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Flat, eaveLine, hall, tileEnds, wallRun, type V3 } from './shared';

/** The compound wall: x -19..19, z -28..21, the gate in the middle of the front. */
const WX = 19;
const WZ0 = -28;
const WZ1 = 21;
const WALL_H = 4.0;
const WALL_T = 1.0;
/** The pair of gate towers (que) out in front of the gate. */
const QX = 5.6;
const QZ = 26;
/** The hall of the commandery on its platform. */
const HZ = -8;
const BASE = 1.4;

/** Straight Han roof settings: no sag, no lift, plain ridges. */
const HAN = { sag: 0, upturn: 0, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, segs: 2 };

/** One of the pair of gate towers: a tall block, a tiled eave on simple brackets, a smaller top storey and its roof. */
function que(b: Builder, f: Flat, at: V3, plaster: number, timber: number): void {
  b.group({ at }, () => {
    // the subsidiary tower at the outer side, and the main one
    b.box(2.0, 4.2, 2.0, plaster, { at: [Math.sign(at[0]) * 2.1, 0, 0] });
    b.curvedRoof(2.0, 2.0, 0.8, P.greyTile, { at: [Math.sign(at[0]) * 2.1, 4.2, 0], form: 'hip', overhang: 0.55, ...HAN });
    b.box(2.6, 6.0, 2.6, plaster, {});
    b.box(2.7, 0.25, 2.7, timber, { at: [0, 6.0, 0] });
    b.bracketBand(2.6, 2.6, timber, { at: [0, 6.25, 0], tiers: 1, size: 0.3, spacing: 1.3, beam: true });
    b.curvedRoof(2.6, 2.6, 0.9, P.greyTile, { at: [0, 6.25 + 0.48, 0], form: 'hip', overhang: 0.8, ...HAN });
    b.box(1.9, 1.9, 1.9, plaster, { at: [0, 6.9, 0] });
    b.box(2.0, 0.2, 2.0, timber, { at: [0, 8.8, 0] });
    b.curvedRoof(1.9, 1.9, 1.1, P.greyTile, { at: [0, 9.0, 0], form: 'hip', overhang: 0.75, ...HAN });
    // timber posts and beams painted on the plaster, as the stone que of the Han imitate them
  });
  // (flat faces are placed in the building's frame, so outside the group)
  for (const s of [-1, 1]) f.rect(timber, [at[0], 0, at[2] + 1.3], '+z', s * 1.15, 0, 0.18, 6.0, 0.02);
  f.rect(timber, [at[0], 0, at[2] + 1.3], '+z', 0, 3.9, 2.4, 0.18, 0.02);
  b.collider(5.0, 2.6, { at: [at[0] + Math.sign(at[0]) * 1.0, 0, at[2]] });
}

export const commanderyOffice: BuildingDef = {
  id: 'commandery-office',
  name: 'Commandery office',
  style: 'Qin and Han',
  date: 'c. 100 BC',
  summary:
    'After the Qin conquest of 221 BC the old Wu capital became the seat of Kuaiji commandery, and later of Wu commandery, governed by officials sent out from the capital. ' +
    'Their office is reconstructed here from Han tomb reliefs, paintings and pottery models, since no Han building stands: a walled compound entered between a pair of gate towers (que), a hall raised on an earth platform, long side ranges for the clerks. ' +
    'Roofs are now of grey fired tile, but still straight from ridge to eave, with round tile-ends along the eaves; timber is painted red against white plaster.',
  materials: ['rammed earth', 'timber painted red', 'lime plaster', 'grey fired tile with round end-tiles'],
  lookFor: [
    { label: 'Gate towers (que)', note: 'A pair of towers in front of the gate announced an office or a great house; carved stone que of the Han still stand in Sichuan and Henan.', at: [QX + 1.3, 7.5, QZ + 1.3] },
    { label: 'Straight tiled roof', note: 'Grey fired tiles laid in straight slopes, with no curve and no upturned corners yet.', at: [6, BASE + 5.6, HZ + 2] },
    { label: 'Round tile-ends (wadang)', note: 'The last tile of each row was closed with a round disc, often stamped with a pattern or a lucky phrase.', at: [-4, BASE + 3.7, HZ + 7.9] },
    { label: 'Side ranges', note: 'Long ranges down both sides of the court held the clerks and the records.', at: [-13.6, 2.4, 9] },
    { label: 'Watchtower', note: 'A storeyed tower of the kind Han tomb models put in walled compounds, for watching over the town.', at: [12.8, 9.5, -19.5] },
  ],
  modelledOn:
    'A reconstruction from Han tomb reliefs, wall paintings and pottery models of halls, gate towers and walled compounds, mostly found outside Jiangnan; the paired que follow the carved stone que of Sichuan and Henan',
  build(b) {
    const plaster = tint(P.whitewash, -0.03);
    const timber = tint(P.lacquerRed, -0.08);
    const earth = P.rammedEarth;
    const f = new Flat(b);

    // ---- the compound wall, plastered, with a tiled coping
    const w = { plinth: 0.5, plinthColor: earth };
    wallRun(b, -WX, WZ0, WX, WZ0, WALL_H, WALL_T, plaster, w);
    wallRun(b, -WX, WZ0, -WX, WZ1, WALL_H, WALL_T, plaster, w);
    wallRun(b, WX, WZ0, WX, WZ1, WALL_H, WALL_T, plaster, w);
    wallRun(b, -WX, WZ1, -5.2, WZ1, WALL_H, WALL_T, plaster, w);
    wallRun(b, 5.2, WZ1, WX, WZ1, WALL_H, WALL_T, plaster, w);
    b.collider(WX * 2, WALL_T, { at: [0, 0, WZ0] });
    b.sym((s) => {
      b.collider(WALL_T, WZ1 - WZ0, { at: [s * WX, 0, (WZ0 + WZ1) / 2] });
      b.collider(WX - 5.2, WALL_T, { at: [s * (WX + 5.2) / 2, 0, WZ1] });
    });

    // ---- the gate towers, out in front
    b.sym((s) => que(b, f, [s * QX, 0, QZ], plaster, timber));

    // ---- the gatehouse in the wall: three bays, a gable roof, the middle bay open
    const G = hall(b, {
      at: [0, 0, WZ1],
      bays: [3.0, 3.8, 3.0],
      depths: [2.0, 2.0],
      base: 0.4,
      margin: 0.5,
      baseColor: earth,
      stairs: ['+z', '-z'],
      colH: 3.8,
      r: 0.2,
      timber,
      wall: plaster,
      front: 'open',
      back: false,
      sides: true,
      roofH: 1.4,
      roof: { form: 'xuanshan', overhang: 0.9, verge: 0.6, wall: plaster, ...HAN },
      collide: false,
    });
    b.sym((s) => {
      b.box(2.8, 3.4, 0.3, plaster, { at: [s * 3.4, 0.4, WZ1] });
      b.collider(3.0, 4.6, { at: [s * 3.4, 0, WZ1] });
    });
    const ge = eaveLine(1.4, 2.0, 0.9, 0);
    tileEnds(f, [0, G.roofY - ge.drop - 0.12, WZ1 + 2.0 + ge.out + 0.03], '+z', -5.3, 5.3);

    // ---- side ranges for the clerks and the records
    b.sym((s) => {
      const x = s * 13.4;
      const z = 7.5;
      b.box(4.4, 3.2, 15, plaster, { at: [x, 0.3, z] });
      b.box(5.2, 0.3, 15.8, earth, { at: [x, 0, z] });
      b.curvedRoof(4.4, 15, 1.6, P.greyTile, { at: [x, 3.5, z], form: 'xuanshan', ridge: 'z', overhang: 0.9, verge: 0.5, wall: plaster, ...HAN });
      const face = s > 0 ? '-x' : '+x';
      const xf = x - s * 2.2;
      for (const dz of [-5, 0, 5]) {
        b.panel(1.2, 2.2, timber, { at: [xf, 0.3, z + dz], facing: face });
        b.lattice(1.0, 0.8, timber, { at: [xf, 1.4, z + dz + 2.1], facing: face, pattern: 'bars', backing: P.windowDark, cells: [5, 1] });
      }
      // posts on the court side, painted on the plaster
      for (let k = 0; k <= 6; k++) f.rect(timber, [xf, 0.3, z], face, -7.5 + k * 2.5, 0, 0.2, 3.2, 0.02);
      const se = eaveLine(1.6, 2.2, 0.9, 0);
      tileEnds(f, [x - s * (2.2 + se.out + 0.03), 3.5 - se.drop - 0.12, z], face, -7.4, 7.4);
      b.collider(5.2, 15.8, { at: [x, 0, z] });
    });

    // ---- the hall of the commandery on its earth platform
    const H = hall(b, {
      at: [0, 0, HZ],
      bays: [3.4, 3.8, 4.2, 3.8, 3.4],
      depths: [2.4, 3.4, 3.4, 2.4],
      base: BASE,
      margin: 1.6,
      baseColor: earth,
      baseTop: tint(P.greyBrick, 0.08),
      stairs: [{ side: '+z', w: 2.2, at: -3.2 }, { side: '+z', w: 2.2, at: 3.2 }],
      colH: 4.2,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'doors',
      doorBays: 2,
      pattern: 'bars',
      veranda: true,
      roofH: 3.4,
      roof: { form: 'hip', overhang: 1.3, ridgeH: 0.5, ...HAN },
    });
    const he = eaveLine(3.4, H.D / 2, 1.3, 0);
    const eaveY = H.roofY - he.drop - 0.12;
    tileEnds(f, [0, eaveY, HZ + H.D / 2 + he.out + 0.03], '+z', -H.W / 2 - 1.0, H.W / 2 + 1.0);
    tileEnds(f, [0, eaveY, HZ - H.D / 2 - he.out - 0.03], '-z', -H.W / 2 - 1.0, H.W / 2 + 1.0);

    // ---- behind the hall: a rear range and a storeyed watchtower
    b.box(10, 3.0, 5, plaster, { at: [-7, 0.3, -21.5] });
    b.box(10.8, 0.3, 5.8, earth, { at: [-7, 0, -21.5] });
    b.curvedRoof(10, 5, 1.7, P.greyTile, { at: [-7, 3.3, -21.5], form: 'xuanshan', overhang: 0.8, verge: 0.5, wall: plaster, ...HAN });
    b.panel(1.3, 2.2, timber, { at: [-7, 0.3, -19.0], facing: '+z' });
    b.collider(10.8, 5.8, { at: [-7, 0, -21.5] });
    // the tower: three storeys, each with a pent eave, and a hip roof
    const TX = 11;
    const TZ = -21;
    let y = 0;
    const sizes = [4.2, 3.6, 3.0];
    const heights = [3.6, 3.0, 2.6];
    for (let i = 0; i < 3; i++) {
      b.box(sizes[i], heights[i], sizes[i], plaster, { at: [TX, y, TZ] });
      f.rect(timber, [TX, y, TZ + sizes[i] / 2], '+z', 0, 0, sizes[i] - 0.1, 0.16, 0.02);
      b.lattice(1.0, 0.9, timber, { at: [TX, y + heights[i] - 1.5, TZ + sizes[i] / 2], facing: '+z', pattern: 'bars', backing: P.windowDark, cells: [5, 1] });
      y += heights[i];
      b.box(sizes[i] + 0.2, 0.2, sizes[i] + 0.2, timber, { at: [TX, y - 0.2, TZ] });
      if (i < 2) b.eaveSkirt(sizes[i], sizes[i], 0.9, 0.45, P.greyTile, { at: [TX, y - 0.45, TZ], ...HAN, segs: 2 });
    }
    b.curvedRoof(sizes[2], sizes[2], 1.4, P.greyTile, { at: [TX, y, TZ], form: 'hip', overhang: 0.9, ...HAN });
    b.collider(4.4, 4.4, { at: [TX, 0, TZ] });

    // ---- a few trees
    b.tree(6.5, { at: [-12, 0, -10] });
    b.tree(6, { at: [14, 0, -9] });
    f.flush();
  },
};
