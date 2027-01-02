import { P, tint, treeRow, type SiteProp, type Vec3 } from '@ah/kit';
import { CITE_JARDIN, MARKET_PLACE, STATION_SQUARE } from './roads';
import { Layers } from './small';

/*
 * Single things that stand in the town and round it and have no plot of their own: the windmills on the rise, the war
 * memorial, the fountain, the cemetery of 1920, the water tower.
 */
/** On the swell of the valley side, where the wind is. */
export const MILLS: [x: number, z: number, turn: number][] = [[214, -214, 0.6], [276, -262, 0.9], [-178, -356, 0.4]];
export const WAR_CEMETERY = { x: 262, z: -184 };
export const WATER_TOWER = { x: 384, z: 300 };

/** A post mill: a timber body that turns on a trestle to face the wind, with four cloth sails. */
function postMill(b: Parameters<SiteProp['build']>[0], x: number, y: number, z: number, rotY: number) {
  b.group({ at: [x, y, z], rotY }, () => {
    // the trestle: crossed sills, a central post and four raking struts
    b.box(6.4, 0.4, 0.5, P.oakDark, { at: [0, 0, 0] });
    b.box(0.5, 0.4, 6.4, P.oakDark, { at: [0, 0, 0] });
    b.box(0.7, 3.4, 0.7, P.oak, { at: [0, 0.3, 0] });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.beam([dx * 2.9, 0.4, dz * 2.9], [dx * 0.3, 3, dz * 0.3], 0.3, 0.3, P.oak);
    // the body, boarded, with a steep roof and a ladder and tail pole behind
    b.box(4, 5.4, 4.6, P.oakSilver, { at: [0, 3.2, 0] });
    b.gable(4, 4.6, 2, P.shingle, { at: [0, 8.6, 0], ridge: 'z', overhang: 0.25, wall: P.oakSilver });
    b.beam([0, 3.4, -2.3], [0, 0.3, -7.5], 0.3, 0.3, P.oak);
    b.beam([0.9, 3.4, -2.3], [0.9, 0.2, -5], 0.5, 0.12, P.oak);
    // the sails on the windshaft at the front
    b.box(0.4, 0.4, 1.2, P.oakDark, { at: [0, 7, 2.6] });
    for (let i = 0; i < 4; i++) {
      b.group({ at: [0, 7.2, 3.1], rot: [0, 0, (i * Math.PI) / 2 + 0.5] }, () => {
        b.box(0.18, 6.6, 0.14, P.oakDark, { at: [0, 0.3, 0] });
        b.box(1.5, 5.4, 0.05, tint(P.limewash, -0.05), { at: [0.8, 1.3, 0] });
      });
    }
  });
}

export const landmarkProps: SiteProp[] = [
  {
    // post mills, from the thirteenth century until steam and rollers
    id: 'windmills',
    since: 1230,
    until: 1895,
    build(b, ground) {
      for (const [x, z, r] of MILLS) postMill(b, x, ground(x, z), z, r);
    },
  },
  ...[false, true].map((late): SiteProp => ({
    // the war cemetery beyond the town: rows of crosses, one for each of the dead of 1914 to 1918
    // the crosses were of wood, painted dark, until the state set up lasting white ones
    id: late ? 'war-cemetery' : 'war-cemetery-wood',
    since: late ? 1932 : 1920,
    ...(late ? {} : { until: 1932 }),
    build(b, ground) {
      const cross = late ? P.white : 0x2e2822;
      const { x: cx, z: cz } = WAR_CEMETERY;
      const y = ground(cx, cz);
      // (mown grass over the whole of it, a little above the field it was taken from, which slopes)
      const L = new Layers();
      const at = (i: number, j: number): Vec3 => {
        const [x, z] = [cx - 23 + (i * 46) / 16, cz - 17 + (j * 34) / 12];
        return [x, Math.max(ground(x, z), ground(x + 1.5, z), ground(x - 1.5, z), ground(x, z + 1.5), ground(x, z - 1.5)) + 0.09, z];
      };
      for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) L.of(tint(P.grass, 0.02)).quad(at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j));
      L.add(b);
      for (const [w, d, ox, oz] of [[46, 0.5, 0, -17], [46, 0.5, 0, 17], [0.5, 34, -23, 0], [0.5, 34, 23, 0]]) b.box(w, 0.9, d, P.craie, { at: [cx + ox, y, cz + oz], jitter: false });
      for (let i = -9; i <= 9; i++) {
        for (let j = -5; j <= 5; j++) {
          if (i === 0) continue; // the central path
          const x = cx + i * 2.2;
          const z = cz + j * 2.7;
          b.box(0.12, 0.85, 0.08, cross, { at: [x, ground(x, z), z], jitter: false });
          b.box(0.5, 0.12, 0.08, cross, { at: [x, ground(x, z) + 0.5, z], jitter: false });
        }
      }
      b.box(0.5, 5, 0.5, P.craie, { at: [cx, y, cz - 13] });
      b.box(2.4, 0.5, 0.5, P.craie, { at: [cx, y + 3.4, cz - 13] });
      b.cyl(0.05, 9, P.steel, { at: [cx, y, cz + 12], segs: 5 });
    },
  })),
  {
    // the monument aux morts: a bronze infantryman on a stone pier, in the square before the station
    id: 'war-memorial',
    since: 1922,
    build(b) {
      b.group({ at: [STATION_SQUARE.x0 + 9, 0, STATION_SQUARE.z0 + 8] }, () => {
        b.box(4.2, 0.3, 4.2, P.pierreBlonde);
        b.box(3.2, 0.3, 3.2, P.pierreBlonde, { at: [0, 0.3, 0] });
        b.box(1.5, 3.4, 1.5, P.pierreBlonde, { at: [0, 0.6, 0] });
        b.box(1.8, 0.25, 1.8, P.pierreBlonde, { at: [0, 4, 0] });
        b.figure({ at: [0, 4.25, 0], color: P.bronze });
      });
    },
  },
  {
    // a cast-iron drinking fountain with a dome on four figures, given to the town in the 1870s
    id: 'wallace-fountain',
    since: 1878,
    build(b) {
      b.group({ at: [MARKET_PLACE.x1 - 5, 0, MARKET_PLACE.z0 + 5] }, () => {
        b.cyl(0.5, 0.9, 0x2f5d50, { segs: 8 });
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          b.cyl(0.07, 0.9, 0x2f5d50, { at: [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3], segs: 5 });
        }
        b.dome(0.5, 0x2a4f45, { at: [0, 1.8, 0], squash: 0.9, segs: 8 });
      });
    },
  },
  {
    // a water tower for the new estates: a concrete bowl on a stalk
    id: 'water-tower',
    since: 1964,
    build(b, ground) {
      const { x, z } = WATER_TOWER;
      b.group({ at: [x, ground(x, z), z] }, () => {
        b.cyl(2.2, 24, P.concrete, { segs: 12, rTop: 1.8 });
        b.cyl(2, 5, P.concrete, { at: [0, 24, 0], rTop: 7.5, segs: 16 });
        b.cyl(7.5, 3.2, P.concreteWhite, { at: [0, 29, 0], segs: 16 });
        b.cone(7.6, 1.2, P.concrete, { at: [0, 32.2, 0], segs: 16 });
      });
    },
  },
  {
    // the green in the middle of the garden suburb, planted with limes round its edge
    id: 'cite-jardin-green',
    since: 1925,
    build(b, ground) {
      const { x, z, rx, rz } = CITE_JARDIN;
      const ring = Array.from({ length: 25 }, (_, i): [number, number] => [x + Math.cos((i / 24) * Math.PI * 2) * (rx - 10), z + Math.sin((i / 24) * Math.PI * 2) * (rz - 9)]);
      treeRow(b, ground, 'round', ring, { gap: 11, h: 8, seed: 5 });
    },
  },
];
