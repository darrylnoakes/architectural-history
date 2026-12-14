import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { FOOT, band, side, boat, canalWalls, stair, stairPts, stairLine, lineBand, stairDecks, nosings, bodyOutline, voussoirs, balustrade, lion, type Opening } from './shared';

/** A small shrine to the earth god at the bridgehead, its front toward local +Z. */
function shrine(b: Builder): void {
  const brick = P.greyBrick;
  b.box(1.9, 0.3, 1.6, P.qingLimestone);
  b.box(1.6, 1.6, 1.3, P.whitewashAged, { at: [0, 0.3, 0] });
  b.box(1.66, 0.12, 1.36, brick, { at: [0, 1.85, 0] });
  b.panel(0.7, 0.9, P.lacquerBlack, { at: [0, 0.55, 0.66], facing: '+z' });
  b.box(0.5, 0.42, 0.3, P.jinshanGranite, { at: [0, 0.3, 1.05] });
  b.curvedRoof(1.66, 1.36, 0.7, P.greyTile, {
    at: [0, 1.97, 0],
    form: 'xuanshan',
    overhang: 0.35,
    verge: 0.25,
    sag: 0.3,
    upturn: 0.12,
    segs: 2,
    ridgeEnds: 'none',
    ridgeColor: P.greyTileLight,
    wall: P.whitewashAged,
  });
}

export const threeArchBridge: BuildingDef = {
  id: 'three-arch-bridge',
  name: 'Three-arch stone bridge',
  style: 'Ming',
  date: 'c. 1500',
  summary:
    'The Ming town rebuilds the crossing in grey limestone (qingshi), now the usual bridge stone of Suzhou, with three semicircular arches: a tall one in the middle for the boats and a lower one each side. ' +
    'The piers are slender, because each arch leans on the next and the outer ones on heavy abutments, so the bridge works as a single curve of stone. ' +
    'Steps climb over the hump between stone balustrades, carved lions sit on the end posts, and a little shrine to the earth god stands at the bridgehead. ' +
    'Bridge historians date Suzhou bridges roughly by their stone: Wukang stone in the Song and Yuan, grey limestone in the Ming, granite in the Qing.',
  materials: ['grey limestone (qingshi)', 'rubble and earth fill', 'brick and tile (shrine)'],
  modelledOn: 'Generic: the multi-arch stone bridges of the Ming in Suzhou and the water towns',
  lookFor: [
    { label: 'Central arch', note: 'The middle arch is the widest and highest, so the boats keep to the middle of the canal.', at: [1.85, 3.2, 0] },
    { label: 'Side arches', note: 'Two lower arches let water through and carry the slope of the steps; their thrust is taken by the abutments.', at: [1.85, 1.2, 5.6] },
    { label: 'Slender pier', note: 'Thin piers are possible because the arches push against each other.', at: [1.85, -0.6, 3.45] },
    { label: 'Stone lion', note: 'Lions on the end posts guard the crossing.', at: [1.68, 1.2, 17.0] },
    { label: 'Earth god shrine', note: 'A wayside shrine to the earth god (tudi), the local protector, often stood at a bridgehead.', at: [5.4, 2.3, -13.0] },
  ],
  build(b) {
    b.noCollide();
    const stone = P.qingLimestone;
    const light = tint(stone, 0.08);
    const W = 3.4;
    const mid: Opening = { z0: -3.0, z1: 3.0, spring: 0.2, rise: 3.0, kind: 'round' };
    const ops: Opening[] = [
      { z0: -7.3, z1: -3.9, spring: -0.45, rise: 1.7, kind: 'round' },
      mid,
      { z0: 3.9, z1: 7.3, spring: -0.45, rise: 1.7, kind: 'round' },
    ];
    const H = mid.spring + mid.rise + 0.36 + 0.3;
    const s = stair(H, 1.2);
    stairDecks(b, s, W - 0.6);
    canalWalls(b);

    side(b, bodyOutline({ top: stairPts(s), openings: ops }), W, stone);
    nosings(b, s, W - 0.1, light);
    b.sym((k) => {
      const x = k * (W / 2 + 0.03);
      ops.forEach((op, i) => voussoirs(b, op, { d: i === 1 ? 0.36 : 0.28, width: 0.08, x, color: light, blocks: i === 1 ? 17 : 11, key: tint(light, 0.05) }));
      lineBand(b, s, x, 0.08, 17.4, -0.34, -0.22, light);
      // small pointed cutwaters on the piers, up to the springing of the side arches
      for (const z of [-3.45, 3.45]) {
        b.group({ at: [x, FOOT, z], rot: [-Math.PI / 2, 0, 0] }, () => {
          const h = -0.45 - FOOT;
          b.extrude([[0, -0.45], [k * 0.5, 0], [0, 0.45]], h, tint(stone, -0.03), { at: [0, 0, h / 2] });
        });
      }
    });

    // balustrades with drum stones at the feet and lions on the end posts
    const zB = 17.0;
    b.sym((k) => {
      const x = k * (W / 2 - 0.12);
      balustrade(b, s, { x, zEnd: zB, n: 22, color: tint(stone, 0.03), postColor: light, drums: true });
      for (const t of [-1, 1]) lion(b, [x, stairLine(s, t * zB) + 0.62 + 0.4, t * zB], tint(stone, 0.12), t > 0 ? 0 : Math.PI);
    });

    // the shrine on the north bank, facing the street
    b.group({ at: [5.2, 0, -13.0], rotY: -Math.PI / 2 }, () => shrine(b));
    // a covered boat under the middle arch, a sampan tied by the steps
    boat(b, 'covered', [-2.0, 0, -0.3]);
    boat(b, 'sampan', [-4.2, 0, 6.0], true);
    b.tree(7, { kind: 'round', at: [-4.4, 0, 14.0], color: mix(P.leaf, P.leafDark, 0.25) });
  },
};
