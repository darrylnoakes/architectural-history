import { P, mix, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { ground } from './plan';
import { Layers, frame } from './small';
import { roadside } from './roadside';

/*
 * The street lamps, each age's in its own light. The municipality burns oil from 1875 (a guess; 462 kerosene lamps
 * were still counted in the town in 1964, so the lanes keep theirs until 1968). Filament lamps on the wide streets
 * from 1932, mercury from 1965, tubes in the lanes from 1968, sodium from 1985, all guesses within what was usual;
 * LED from 2016, after the national programme that began in January 2015.
 */
type Lamp = 'oil' | 'filament' | 'mercury' | 'tube' | 'sodium' | 'led';
/** Height, reach over the street, the radius of its light on the ground, and the colour of that. */
const LAMP: Record<Lamp, [number, number, number, number]> = {
  oil: [2.9, 0, 4.6, 0xffa850], filament: [5.2, 0.9, 6.5, 0xffc27a], mercury: [7.4, 1.6, 9, 0xcfeede], tube: [5.6, 0.7, 6, 0xe2efff], sodium: [7.8, 1.7, 10, 0xffa845], led: [7.8, 1.8, 10, 0xeef3ff],
};
function post(b: Builder, L: Layers, kind: Lamp, at: Vec3, rotY: number): void {
  const [h, reach, r, light] = LAMP[kind];
  const f = frame(...at, rotY);
  const c = kind === 'oil' ? P.castIron : kind === 'filament' ? mix(P.castIron, P.doorGreen, 0.4) : kind === 'mercury' || kind === 'tube' ? P.concrete : P.giSheet;
  const t = kind === 'oil' || kind === 'filament' ? 0.06 : 0.08;
  L.box(c, f, -t, t, 0, h, -t, t);
  if (kind === 'oil') {
    L.box(c, f, -0.2, 0.2, h - 0.35, h - 0.3, -0.03, 0.03);
    L.box(P.windowLit, f, -0.16, 0.16, h, h + 0.4, -0.16, 0.16);
    const T = L.of(P.castIron);
    const q = [f(-0.26, h + 0.4, -0.26), f(-0.26, h + 0.4, 0.26), f(0.26, h + 0.4, 0.26), f(0.26, h + 0.4, -0.26)];
    q.forEach((p, i) => T.tri(p, q[(i + 1) % 4], f(0, h + 0.68, 0)));
  } else {
    L.box(c, f, -0.04, 0.04, h - 0.08, h, 0, reach);
    if (kind === 'filament') {
      L.box(P.white, f, -0.28, 0.28, h - 0.22, h - 0.08, reach - 0.28, reach + 0.28);
      L.box(P.windowLit, f, -0.1, 0.1, h - 0.38, h - 0.22, reach - 0.1, reach + 0.1);
    } else if (kind === 'tube') {
      L.box(P.white, f, -0.65, 0.65, h - 0.1, h, reach - 0.08, reach + 0.08);
      L.box(P.windowLit, f, -0.6, 0.6, h - 0.17, h - 0.1, reach - 0.04, reach + 0.04);
    } else {
      L.box(P.aluminium, f, -0.13, 0.13, h - 0.06, h + 0.07, reach - 0.4, reach + 0.3);
      L.box(P.windowLit, f, -0.1, 0.1, h - 0.1, h - 0.06, reach - 0.3, reach + 0.2);
    }
  }
  b.light(f(0, 0, reach), r, light);
}
const lamps = (id: string, kind: Lamp, since: number, until: number | undefined, rows: [ids: (string | RegExp)[], step: number, off: number][]): SiteProp => ({
  id: `lamps-${id}-${kind}`,
  since,
  ...(until ? { until } : {}),
  build(b) {
    b.skipHidden();
    const L = new Layers();
    for (const [ids, step, off] of rows)
      for (const p of roadside(ids, step, off, since, until ?? 2026, { sides: [1], m: 0 })) post(b, L, kind, [p.x, ground(p.x, p.z), p.z], p.a + Math.PI / 2 + (p.side > 0 ? 0 : Math.PI));
    L.add(b);
  },
});
const LANE = [/^lane-/, 'old-mosque-lane', 'madrasa-lane', 'fort-lane', 'fort-road', 'weavers-lane', 'red-temple-lane', 'mansion-lane', 'river-lane'];
const WIDE = ['bazaar-street', 'bank-road', 'mall', 'station-road', 'station-road-late', 'civil-road'];

export const lampProps: SiteProp[] = [
  lamps('street', 'oil', 1875, 1932, [[WIDE, 42, 4.6]]),
  lamps('street', 'filament', 1932, 1965, [[WIDE, 40, 4.75]]),
  lamps('street', 'mercury', 1965, 1985, [[[...WIDE, 'bridge-road', 'estate-lane'], 40, 4.75]]),
  lamps('street', 'sodium', 1985, 2016, [[[...WIDE, 'bridge-road', 'estate-lane'], 40, 4.75]]),
  lamps('road', 'sodium', 1988, 2017, [[['national-highway'], 46, 8.4]]),
  lamps('street', 'led', 2016, undefined, [[[...WIDE, 'bridge-road', 'estate-lane'], 40, 4.75]]),
  lamps('road', 'led', 2017, undefined, [[['national-highway'], 46, 8.4]]),
  lamps('lane', 'oil', 1890, 1968, [[LANE, 58, 3.7]]),
  lamps('lane', 'tube', 1968, 2018, [[[...LANE, 'colony-lane', 'colony-road', 'mill-road'], 46, 3.7]]),
  lamps('lane', 'led', 2018, undefined, [[[...LANE, 'colony-lane', 'colony-road', 'mill-road', 'new-colony-lane', 'east-colony-lane', 'north-colony-lane'], 52, 3.7]]),
];
