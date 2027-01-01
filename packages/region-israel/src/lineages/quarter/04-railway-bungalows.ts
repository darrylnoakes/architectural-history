import { P, tint, type BuildingDef } from '@ah/kit';
import { batch, door, lampPost, tree, washing, win, type Batch, type V } from './shared';

/*
 * Stands alone, 44 x 30. The road comes in from the front (+z) and joins one that curves across the
 * plot; two houses stand behind it and two before it, each turned to face the road. A house is drawn
 * in its own frame: the front of its veranda at z = 0.
 */
const HOUSES: { x: number; z: number; rot: number }[] = [
  { x: -13.2, z: -4.6, rot: 0.08 },
  { x: 5.4, z: -5.3, rot: -0.05 },
  { x: -10.8, z: 4.3, rot: Math.PI + 0.03 },
  { x: 13.2, z: 3.7, rot: Math.PI - 0.08 },
];
const road = (x: number): number => 1.7 * Math.sin((x + 9) / 10.5) - 0.55;

export const railwayBungalows: BuildingDef = {
  id: 'railway-bungalows',
  name: 'Railway bungalows',
  style: 'British Mandate, colonial bungalow',
  date: '1941 (the railway quarter from about 1920)',
  summary:
    'Bungalows for officials and foremen of Palestine Railways, the government company whose main junction was at Lydda. By the municipality’s own account the first railway families lived in huts, and stone houses replaced them in 1941. ' +
    'The deep veranda came with the British from India, and the hipped tile roof and the hedges from an English suburb. The curving road, with a lawn to every house, belongs to neither the old town nor the colony. ' +
    'It was British staff who lived here, with a few Jewish families among them. By the same account this was the first part of Lydda to have electric light, from a generator at the station. ' +
    'The British left in the spring of 1948. After the war railway workers moved in. Few immigrants came at first, says the same account, because the quarter lay so far from the town.',
  materials: ['rough-faced limestone', 'Marseilles roof tiles', 'concrete lintels and floors', 'timber joinery'],
  lookFor: [
    { label: 'Deep veranda', note: 'Set under the main roof on two square piers. It shades the front rooms all day and was used as another room.', at: [5.4, 1.9, -5.3] },
    { label: 'Hipped roof', note: 'The tiles slope down on all four sides, so every wall has a shaded eave.', at: [-13.4, 5.0, -9.2] },
    { label: 'Servant’s room', note: 'A small block with a flat roof at the back, with its own door. Staff of a certain grade were expected to keep a cook or a cleaner.', at: [2.4, 2.6, -14.2] },
    { label: 'Hedge and lawn', note: 'Kept green with water from the railway’s own supply, on a plain that is brown from May to November.', at: [-3.6, 1.0, -2.6] },
    { label: 'Pepper trees', note: 'A South American tree with drooping leaves, a favourite of railway gardens and station yards.', at: [-3.9, 3.6, -8.6] },
  ],
  modelledOn: 'The railway neighbourhood of Lod, where some of the houses still stand. Plan and details are generic.',
  revisions: [
    { year: 1950, note: 'Workers of the new state’s railway live here with their families, and in this example two families share each house. Verandas are being walled in for kitchens, and washing hangs over the lawn.' },
  ],
  build(b) {
    const stone = P.mizziLimestone, plaster = tint(P.mizziLimestone, -0.09);
    const late = b.since(1950);
    const house = (m: Batch, i: number): void => {
      const c = tint(stone, (i % 3) * 0.012 - 0.012), X = 5.5;
      // the body, set back 2.6 m under the roof; its two front corners come forward
      m.box(-X, X, 0, 3.4, -9, -2.6, c, { top: false });
      m.box(-X, X, 0, 0.35, -2.6, 0, P.concrete);
      m.box(-X - 0.05, X + 0.05, 0, 0.45, -9.05, -2.6, plaster);
      for (const s of [-1, 1]) m.box(s * 4.9 - 0.32, s * 4.9 + 0.32, 0.35, 3.25, -0.72, -0.08, c, { top: false });
      m.box(-X, X, 3.05, 3.4, -0.75, -0.05, c, { under: true, top: false });
      for (const s of [-1, 1]) m.box(s * 5.15 - 0.35, s * 5.15 + 0.35, 3.05, 3.4, -2.6, -0.75, c, { under: true, top: false });
      m.face([[-X, 3.4, -2.6], [X, 3.4, -2.6], [X, 3.4, 0], [-X, 3.4, 0]], P.whitewash);
      m.roof(-X, X, -9, 0, 3.4, 2.5, tint(P.marseillesTile, (i % 2) * 0.02 - 0.015), { ov: 0.55, hip: 4.5 });
      m.box(3.0, 3.7, 4.0, 6.5, -6.4, -5.7, c);
      // rough stones, a few to a wall, and courses at the corners
      for (const f of ['+x', '-x', '-z'] as const) for (let k = 0; k < 16; k++) {
        const z = f === '-z', L = z ? 10.2 : 5.8, u = (z ? -5.2 : -8.8) + ((k * 0.618 + 0.13) % 1) * (L - 0.7), y = 0.5 + (k % 8) * 0.35;
        m.pane(f, z ? -9 : f === '+x' ? X : -X, u, u + 0.5 + (k % 3) * 0.12, y, y + 0.31, tint(c, k % 2 ? 0.035 : -0.035), 0.025);
      }
      // openings
      const F = -2.6;
      door(m, '+z', F, 0, 0.35, 1.05, 2.15, P.doorGreenLevant, P.whitewash);
      for (const u of [-3, 3]) win(m, '+z', F, u, 1.2, 1.5, 1.35, P.whitewash, P.doorGreenLevant);
      for (const f of ['+x', '-x'] as const) for (const z of [-4.3, -7.3]) win(m, f, f === '+x' ? X : -X, z, 1.3, 1.1, 1.3, P.whitewash);
      win(m, '-z', -9, 3.4, 1.3, 1.1, 1.3, P.whitewash);
      win(m, '-z', -9, 0.9, 1.7, 0.6, 0.8, P.whitewash);
      door(m, '-z', -9, -0.7, 0.3, 0.9, 2.1, P.doorGreenLevant, P.whitewash);
      m.box(-1.3, 3.4 - 3.5, 0, 0.3, -9.9, -9, P.concrete);
      // the servant's room, joined on by a corner
      const [a, d] = [-4.7, -1.7];
      m.box(a, d, 0, 2.55, -10.9, -9, plaster, { top: false });
      m.box(a - 0.15, d + 0.15, 2.55, 2.73, -11.05, -9, P.concrete, { under: true });
      m.pane('+x', d, -10.4, -9.6, 0.1, 2.0, P.doorGreenLevant, 0.03);
      m.pane('-z', -10.9, -3.6, -2.9, 1.35, 1.95, P.windowDark, 0.03);
      // path and step to the road
      m.box(-0.9, 0.9, 0, 0.18, 0, 0.45, P.concrete);
      m.floor(-0.6, 0.6, 0.4, 2.0, 0.05, P.wadiGravel);
    };
    batch(b, (m) => {
      m.floor(-22, 22, -15, 15, 0.025, mixLawn);
      // the road, in lengths that follow the curve, with a pale kerb; and the way out to the front
      const n = 22;
      for (let i = 0; i < n; i++) {
        const x0 = -22 + (44 * i) / n, x1 = x0 + 44 / n, strip = (o0: number, o1: number, y: number, c: number) =>
          m.face([[x0, y, road(x0) + o1], [x1, y, road(x1) + o1], [x1, y, road(x1) + o0], [x0, y, road(x0) + o0]] as V[], c);
        strip(-2.15, 2.15, 0.05, P.wadiGravel);
        strip(-1.85, 1.85, 0.065, P.asphalt);
      }
      m.floor(-1.05, 3.05, 1.7, 15, 0.045, P.wadiGravel);
      m.floor(-0.75, 2.75, 1.0, 15, 0.07, P.asphalt);
      // hedges along the road, round the lawns and between the gardens
      const hedge = (x0: number, z0: number, x1: number, z1: number) => { m.lasting(() => { const lx = Math.abs(x1 - x0) > Math.abs(z1 - z0); m.box(Math.min(x0, x1) - (lx ? 0 : 0.32), Math.max(x0, x1) + (lx ? 0 : 0.32), 0, 0.95, Math.min(z0, z1) - (lx ? 0.32 : 0), Math.max(z0, z1) + (lx ? 0.32 : 0), P.hedge); }); };
      const along = (x0: number, x1: number, o: number) => { m.lasting(() => { const k = Math.round((x1 - x0) / 2.2); for (let i = 0; i < k; i++) { const a = x0 + ((x1 - x0) * i) / k, d = x0 + ((x1 - x0) * (i + 1)) / k, z = road((a + d) / 2) + o; hedge(a, z, d, z); } }); };
      along(-21.6, -14.4, -2.75); along(-12.0, 4.3, -2.75); along(6.6, 21.6, -2.75);
      along(-21.6, -12.0, 2.75); along(-9.6, -1.8, 2.75); along(3.8, 12.0, 2.75); along(14.4, 21.6, 2.75);
      hedge(-1.8, 3.2, -1.8, 14.6); hedge(3.8, 3.4, 3.8, 14.6);
      hedge(-21.6, 14.6, -9.4, 14.6); hedge(-5.8, 14.6, -1.8, 14.6); hedge(3.8, 14.6, 14.4, 14.6); hedge(18.4, 14.6, 21.6, 14.6);
      hedge(-4.1, -14.6, -4.1, -4.4); hedge(-21.6, -14.6, -14.8, -14.6); hedge(-10.4, -14.6, -4.1, -14.6);
      hedge(15.2, -14.6, 15.2, -4.4);
      hedge(-21.6, -14.6, -21.6, -3.4); hedge(-21.6, 1.6, -21.6, 14.6); hedge(21.6, 1.4, 21.6, 14.6);
      for (const [x, z, h, k] of [[-5.9, -8.8, 5.4, 1], [-3.9, 11.0, 5.0, 2], [18.6, -9.0, 6.0, 3], [5.6, 11.6, 5.0, 4]]) tree(m, 'pepper', x, z, h, k);
      tree(m, 'pine', 20, -4.6, 6.5, 2);
      lampPost(b, m, -3.2, -3.9, 4.6, 6);
      lampPost(b, m, 17.2, -2.6, 4.6, 6);
    });
    HOUSES.forEach((h, i) => batch(b, (m) => m.at(h.x, 0, h.z, () => house(m, i), h.rot)));
    HOUSES.forEach((h) => b.light([h.x + Math.sin(h.rot) * 0.2, 0.35, h.z - Math.cos(h.rot) * 1.4], 3.2));
    if (late) HOUSES.forEach((h, i) => batch(b, (m) => m.at(h.x, 0, h.z, () => {
      const s = i % 2 ? 1 : -1, x0 = s > 0 ? 1.5 : -5.4, x1 = x0 + 3.9;
      // half the veranda walled in with hollow block, plastered or bare
      if (i !== 1) {
        const c = [P.shikunPlaster, 0, P.concrete, P.whiteCityCream][i];
        m.box(x0, x1, 0.35, 3.1, -2.6, -0.02, c, { top: false });
        m.pane('+z', -0.02, x0 + 1.0, x0 + 2.4, 1.3, 2.4, P.windowDark, 0.03);
        m.pane(s > 0 ? '-x' : '+x', s > 0 ? x0 : x1, -1.9, -1.1, 0.35, 2.35, 0x7d8f98, 0.03);
      }
      // a tin lean-to at the back and a line of washing
      m.box(1.2, 4.6, 0, 2.1, -10.7, -9.05, i % 2 ? P.tinSheet : P.asbestosSheet, { top: false });
      m.slope(1.0, 4.8, -9.05, 2.5, -10.9, 2.1, P.tinSheet);
      m.pane('-z', -10.7, 2.0, 2.8, 0.05, 1.9, 0x6d7a5c, 0.03);
      const zz = 0.55;
      m.loose(() => { for (const u of [-5.2, -1.4]) m.rod([u * -s, 0, zz], [u * -s, 2, zz], 0.1, P.steel); });
      washing(m, [-5.2 * -s, 1.9, zz], [-1.4 * -s, 1.9, zz], 5, i);
    }, h.rot)));
    for (const h of HOUSES) {
      const c = Math.cos(h.rot), s = Math.sin(h.rot), at = (x: number, z: number): V => [h.x + c * x + s * z, 0, h.z - s * x + c * z];
      b.collider(11, 6.4, { at: at(0, -5.8), rotY: h.rot });
      b.collider(3, 1.9, { at: at(-3.2, -9.95), rotY: h.rot });
      for (const k of [-1, 1]) b.collider(0.7, 0.7, { at: at(k * 4.9, -0.4), rotY: h.rot });
    }
  },
};
/** A lawn watered on a dry plain: greener than anything round it. */
const mixLawn = 0x86a05a;
