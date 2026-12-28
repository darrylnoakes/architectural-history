import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, arc, boxes, patch, wireFence, type Bx } from './shared';

/* Nothing is dug: the pipes go into the ground through concrete collars. */
const HX = -8.6, HZ = -11.4, W = 30, D = 12, EAVE = 6.6, BAY = 6;
const TX = 13.6, TZ = 7.6, TR = 10;
const PIPES = [-9, -5.4, -1.8];

export const pumpingStation: BuildingDef = {
  id: 'pumping-station',
  name: 'Pumping station of the national pipeline',
  style: 'State engineering of the 1960s',
  date: '1964',
  summary:
    'From here on the town’s water comes from somewhere else. A pipeline from the springs of the Yarkon, at the north of this plain, to the Negev desert opened in July 1955. The National Water Carrier, which brings water from the Sea of Galilee some 130 km down the country, was joined to it in June 1964. ' +
    'Stations along the way lift the water over the hills and hold a few hours’ supply in covered tanks. ' +
    'The building is plain, but its roof is not: thin curved shells of concrete cover a wide hall with little steel, which was scarce, and the engineers were proud of them. ' +
    'The scheme took a large part of the young state’s budget and set off a long dispute with its neighbours over the waters of the Jordan. The wells and springs of the plain sank, and many dried up.',
  materials: ['reinforced concrete shells', 'glass', 'steel and concrete pipe', 'sprayed plaster'],
  modelledOn: 'An invented station of a usual kind. The shell roof and the sizes are typical of public works of the time and are not taken from one building. The first pipeline was 66 inches (1.7 m) across and the Carrier’s is 108 inches (2.7 m).',
  revisions: [
    { year: 2010, note: 'Since 2005 large plants on the coast have made drinking water from the sea, and by the 2010s they supplied more than half of what the towns used. Water now runs inland through the old pipes, and a new building filters and tests it.' },
  ],
  lookFor: [
    { label: 'Shell roof', note: 'Five barrel shells of concrete, less than ten centimetres thick. The curve makes them stiff, as it does a sheet of paper.', at: [HX, 9.0, HZ + 6.7] },
    { label: 'Glazed strip', note: 'Windows fill the ends of the shells and run along under them, so the pumps stand in daylight.', at: [HX + 6, 7.2, HZ + 6.1] },
    { label: 'Pipes', note: 'Three pipes, each wide enough to walk in, come up to pass their valves and go down again. The rest of the line lies hidden under fields.', at: [-5.4, 2.6, 4] },
    { label: 'Covered tank', note: 'The roof keeps out light and dust. Mounded or round tanks like this hold the difference between night and day.', at: [TX, 4.9, TZ + 3] },
    { label: 'Transformer yard', note: 'Lifting water takes power. In its early years the Carrier used a noticeable part of all the electricity in the country.', at: [12, 3.6, -11] },
  ],
  build(b) {
    const plas = P.shikunPlaster, conc = P.concrete, white = P.concreteWhite;
    patch(b, -24.4, 24.4, -19.4, 19.4, 0.04, mix(P.grass, P.winterGrass, 0.5));
    patch(b, -24, 24, -4.9, -0.9, 0.07, P.tarmac);
    patch(b, 1.2, 4.0, -0.9, 19.4, 0.07, P.tarmac);

    // ---- the hall: a plain box of concrete frames and plaster, glass above, five shells over it
    boxes(b, [[HX, 0, HZ, W, EAVE - 1.5, D]], plas);
    boxes(b, [[HX, EAVE - 1.5, HZ, W - 0.3, 1.55, D - 0.3]], P.glassDark, { jitter: false });
    {
      const F: Bx[] = [];
      for (let i = 0; i <= 5; i++) for (const s of [1, -1]) F.push([HX - W / 2 + i * BAY + (i === 0 ? 0.2 : i === 5 ? -0.2 : 0), 0, HZ + s * (D / 2 + 0.06), 0.42, EAVE + 0.05, 0.42]);
      for (const s of [1, -1]) for (let i = 1; i < 10; i++) if (i % 2) F.push([HX - W / 2 + i * 3, EAVE - 1.5, HZ + s * (D / 2 - 0.12), 0.12, 1.5, 0.1]);
      F.push([HX, EAVE - 1.62, HZ, W + 0.12, 0.14, D + 0.16]);
      boxes(b, F, conc);
      // the shells, and the glass in their ends
      const S = new Bag(), G = new Bag(), a = BAY / 2, rise = 1.75, n = 3, zo = D / 2 + 1.1;
      const C = arc(a, a, n).map(([x, y]): [number, number] => [x, (y / a) * rise]);
      for (let i = 0; i < 5; i++) {
        const x = HX - W / 2 + (i + 0.5) * BAY;
        for (let k = 0; k + 1 < C.length; k++) {
          const [p, q] = [C[k], C[k + 1]];
          S.quad([x + p[0], EAVE + p[1] + 0.22, HZ + zo], [x + q[0], EAVE + q[1] + 0.22, HZ + zo], [x + q[0], EAVE + q[1] + 0.22, HZ - zo], [x + p[0], EAVE + p[1] + 0.22, HZ - zo]);
          for (const s of [1, -1]) {
            S.quad([x + p[0], EAVE + p[1], HZ + s * zo], [x + q[0], EAVE + q[1], HZ + s * zo], [x + q[0], EAVE + q[1] + 0.22, HZ + s * zo], [x + p[0], EAVE + p[1] + 0.22, HZ + s * zo]);
            if (s > 0) S.quad([x + p[0], EAVE + p[1], HZ + s * zo], [x + q[0], EAVE + q[1], HZ + s * zo], [x + q[0], EAVE + q[1], HZ + s * (D / 2 - 0.2)], [x + p[0], EAVE + p[1], HZ + s * (D / 2 - 0.2)]);
            G.quad([x + p[0], EAVE, HZ + s * (D / 2 - 0.15)], [x + q[0], EAVE, HZ + s * (D / 2 - 0.15)], [x + q[0], EAVE + q[1], HZ + s * (D / 2 - 0.15)], [x + p[0], EAVE + p[1], HZ + s * (D / 2 - 0.15)]);
          }
        }
      }
      S.put(b, white, J);
      G.put(b, P.glassDark, J);
    }
    b.panel(3.6, 4.2, P.shutterBlueLevant, { at: [HX - 12, 0, HZ + D / 2] });
    b.panel(1.1, 2.2, P.shutterBlueLevant, { at: [HX - 8, 0, HZ + D / 2] });
    b.box(1.9, 0.14, 1.2, conc, { at: [HX - 8, 2.5, HZ + D / 2 + 0.6] });
    b.panel(2.4, 0.8, white, { at: [HX + 12, 3.2, HZ + D / 2] });
    {
      const N: Bx[] = [], K: Bx[] = [];
      for (const s of [1, -1]) for (const z of [-3, 0, 3]) { N.push([HX + (s * W) / 2, 2, HZ + z, 0.1, 1, 1.6]); K.push([HX + (s * W) / 2, 1.88, HZ + z, 0.24, 0.12, 1.8]); }
      for (const x of [-9, -3, 3, 9]) { N.push([HX + x, 2.4, HZ - D / 2, 2.4, 0.9, 0.1]); K.push([HX + x, 2.28, HZ - D / 2, 2.6, 0.12, 0.24]); }
      boxes(b, N, P.glassDark);
      boxes(b, K, conc);
    }

    // ---- three pipes: up out of a collar, along through a valve, down again before the hall
    {
      const r = 0.9, y = 1.35, zA = 14.2, zB = 0.9, T = new Bag(), n = 8;
      for (const x of PIPES) {
        // the line of the pipe: up, over an easy bend, along, and down
        const L: [number, number, number, number][] = [[-0.2, zA + 0.9, 0, 1], [y - 0.35, zA + 0.55, -0.6, 0.8], [y, zA - 0.5, -1, 0], [y, zB + 0.5, -1, 0], [y - 0.35, zB - 0.55, -0.6, -0.8], [-0.2, zB - 0.9, 0, -1]];
        const ring = ([cy, cz, dz, dy]: (typeof L)[number], k: number): [number, number, number] => {
          const a = (k / n) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
          return [x + u, cy - dz * v, cz + dy * v];
        };
        for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) T.quad(ring(L[i], k), ring(L[i], k + 1), ring(L[i + 1], k + 1), ring(L[i + 1], k));
      }
      T.put(b, mix(P.shutterBlueLevant, P.steel, 0.35), J);
      const V: Bx[] = [], K: Bx[] = [];
      for (const x of PIPES) {
        V.push([x, 0.35, 7.51, 1.5, 2.6, 1.5], [x, 2.9, 7.51, 0.3, 0.75, 0.3]);
        K.push([x, 0, zA + 0.9, 2.6, 0.3, 2.6], [x, 0, zB - 0.9, 2.6, 0.3, 2.6], [x, 0, 11, 1.5, 0.7, 0.6], [x, 0, 4, 1.5, 0.7, 0.6]);
      }
      boxes(b, V, P.doorBlue);
      boxes(b, K, conc);
      for (const x of PIPES) b.cyl(0.55, 0.08, P.doorRed, { at: [x, 3.6, 7.51], segs: 7, ...J });
      b.collider(9.4, 16, { at: [-5.4, 0, 7.5] });
    }

    // ---- the covered tank
    b.cyl(TR, 4.2, white, { at: [TX, 0, TZ], segs: 20, ...J });
    b.cyl(TR + 0.2, 0.35, conc, { at: [TX, 4.1, TZ], segs: 20, ...J });
    b.cone(TR + 0.1, 0.7, tint(white, -0.03), { at: [TX, 4.45, TZ], segs: 20, ...J });
    b.cyl(0.8, 0.7, conc, { at: [TX, 4.9, TZ], segs: 8, ...J });
    b.box(1.2, 0.5, 1.2, conc, { at: [TX - 6.6, 4.65, TZ + 2] });
    b.collider(18, 18, { at: [TX, 0, TZ] });

    // ---- the transformer yard
    {
      patch(b, 8.6, 23.6, -18.6, -6.2, 0.09, P.gravel);
      const G: Bx[] = [], I: Bx[] = [];
      for (const x of [12, 18.8]) {
        G.push([x, 0.5, -11, 2.6, 2.1, 1.7]);
        for (const s of [1, -1]) for (let k = 0; k < 3; k++) G.push([x - 0.8 + k * 0.8, 0.7, -11 + s * 1.15, 0.08, 1.6, 0.6]);
        for (const u of [-0.8, 0, 0.8]) I.push([x + u, 2.6, -11, 0.18, 0.95, 0.18]);
        b.box(3.4, 0.5, 2.8, conc, { at: [x, 0, -11], ...J });
      }
      boxes(b, G, tint(P.cladGrey, 0.08));
      boxes(b, I, P.brickDark);
      const M = new Bag();
      for (const x of [9.6, 15.4, 21.2]) { M.box([x, 0, -15.6, 0.3, 7, 0.3]); }
      M.box([15.4, 6.6, -15.6, 13, 0.3, 0.3]);
      M.put(b, P.steel, J);
      for (const x of [12, 18.8]) for (const u of [-0.8, 0, 0.8]) b.beam([x + u, 6.6, -15.6], [x + u, 3.5, -11], 0.04, 0.04, P.iron, J);
      wireFence(b, [[8.6, -6.2], [23.6, -6.2], [23.6, -18.6], [8.6, -18.6], [8.6, -6.2]], 2, P.steel, 5);
      b.collider(15, 12.4, { at: [16.1, 0, -12.4] });
    }

    // ---- fence, gate, lamps, two trees
    wireFence(b, [[4.6, 19.5], [24.5, 19.5], [24.5, -19.5], [-24.5, -19.5], [-24.5, 19.5], [0.6, 19.5]], 2.1, P.steel);
    boxes(b, [[0.6, 0, 19.5, 0.3, 2.4, 0.3], [4.6, 0, 19.5, 0.3, 2.4, 0.3]], conc);
    b.sphere(0.2, P.windowLit, { at: [0.6, 2.55, 19.5], segs: 6, ...J });
    b.light([0.6, 0, 18.5], 4, 0xeaf2ff);
    for (const x of [-20, -2]) {
      boxes(b, [[x, 0, -0.4, 0.14, 6.2, 0.14], [x, 6.1, -0.9, 0.14, 0.1, 1.1]], P.steel);
      b.box(0.24, 0.08, 0.6, P.windowLit, { at: [x, 6.02, -1.3], ...J });
      b.light([x, 0, -1.6], 6, 0xeaf2ff);
    }
    if (!b.since(2010)) {
      for (const [x, z] of [[-20.5, 6], [-20.2, 15.6]] as const) { b.cyl(0.16, 2, P.oakDark, { at: [x, 0, z], segs: 5, ...J }); b.blob(1.8, P.citrusLeaf, { at: [x, 3.1, z], detail: 0, stretch: [1, 0.85, 1] }); }
    } else {
      // the filter building: a flat box in metal panels, and its pipe
      b.box(9.6, 5.2, 15, P.cladWhite, { at: [-18.4, 0, 9.6] });
      b.box(9.8, 0.5, 15.2, P.cladBlue, { at: [-18.4, 5.2, 9.6] });
      b.panel(3, 3.2, P.cladGrey, { at: [-18.4, 0, 2.1], facing: '-z' });
      for (const z of [5, 9.6, 14.2]) b.window(3, 1, { at: [-13.6, 3.2, z], facing: '+x', frame: P.cladGrey, glass: P.glassDark });
      for (const z of [5, 9.6, 14.2]) b.window(3, 1, { at: [-23.2, 3.2, z], facing: '-x', frame: P.cladGrey, glass: P.glassDark });
      boxes(b, [[-20.4, 5.7, 6, 2, 1.1, 1.6], [-16.8, 5.7, 12, 2, 1.1, 1.6]], P.aluminium);
      b.log(0.3, 3.4, P.cladBlue, { at: [-11.9, 0.7, 4.6], segs: 8, ...J });
      b.collider(9.6, 15, { at: [-18.4, 0, 9.6] });
    }
    b.collider(W, D, { at: [HX, 0, HZ] });
  },
};
