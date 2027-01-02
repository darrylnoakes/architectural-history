import { P, keiTruck, mix, tint, utilityPole, vendingMachine, type BuildingDef } from '@ah/kit';
import { FH, FIELDS, farmGround, farmer, farmhouse, flats, hedge, paddy, patch, persimmon, powerTiller, screen, vegetables, well, type FieldState, type P2 } from './shared';

/*
 * The thatched farmhouse (04) with the reed cased in painted sheet metal. The house, its fields and its
 * ground come from shared.ts and stand exactly where they did.
 */

export const sheetFarm: BuildingDef = {
  id: 'sheet-farm',
  name: 'Farmhouse cased in sheet metal',
  style: 'High growth, altered farmhouse',
  date: 'c. 1967',
  summary:
    'The same house, two centuries on. The old thatch is still up there, but it has been boxed in with painted sheet metal, totan: nobody has time to cut the reed, the neighbours who used to help work in factories, and a new roof of thatch would cost too much. ' +
    'The steep outline survives, so farmhouses like this are easy to recognise from any train window in Omi. ' +
    'A plastered wing with a tiled roof holds a bathroom and a modern kitchen, and aluminium doors shut out the draught. The son farms at weekends with a light truck and, before long, a machine that plants the rice.',
  materials: ['painted sheet steel over reed thatch', 'cement mortar', 'grey pantiles', 'aluminium sashes', 'concrete block'],
  modelledOn: 'A common sight all over the province rather than any one house. The Omi villages kept many of these roofs into the twenty-first century.',
  revisions: [
    {
      year: 2016,
      note:
        'The children have moved to the city and the old couple have gone. The shutters are closed, one paddy is let to a neighbour and the other carries solar panels, which pay under the fixed price for solar power that began in 2012. The truck and the planter have not moved from the shed. A neighbour grows vegetables under plastic in the old garden.',
    },
  ],
  lookFor: [
    { label: 'Thatch cased in metal (totan)', note: 'Sheets lapped in courses over the old reed keep its steep slopes and sharp hips, with a boxed ridge on top. The thatch is usually left inside, where it still insulates.', at: [FH.x + 1.0, 6.2, FH.z + 2.4] },
    { label: 'New wing', note: 'A low extension in cement mortar with a tiled roof, for the bath and kitchen that the old house never had.', at: [8.6, 2.0, -5.0] },
    { label: 'Aluminium doors', note: 'Light sliding sashes, on the market for houses from about 1960, replace the paper screens and wooden rain shutters.', at: [FH.x + 3.2, 1.6, FH.z + 4.5] },
    { label: 'Light truck and planting machine', note: 'The tool shed is now a garage for a kei truck and a walk-behind rice planter, a machine that came on sale in the 1960s and was everywhere by the end of the 1970s.', at: [-11.2, 1.7, 5.0] },
    { label: 'Vending machine', note: 'A drinks machine at the roadside pays a little rent for the corner of the garden, and lights the lane at night.', at: [5.4, 1.4, 15.3] },
  ],
  build(b) {
    const late = b.since(2016);
    farmGround(b); // first, so that the trees stand exactly as they did beside the thatch
    // the two usual colours of the sheet: the main plot has the red
    const sheet = b.variant === 0 ? P.totanRed : b.pick([P.totanRed, P.totanBlue, P.totanRust]);
    farmhouse(b, { skin: sheet, modern: true, shut: late });
    b.group({ at: [14.4, 0, -11.6] }, () => b.thatchRoof(3.7, 3.1, 1.7, P.totanRust, { at: [0, 3.0, 0], form: 'kirizuma', overhang: 0.6, verge: 0.55, thick: 0.12, sag: 0, wall: tint(P.tsuchikabe, 0.02), ridge: 'box', ridgeColor: tint(P.totanRust, -0.05), jitter: false }));

    // ---- the wing: mortar walls, tiled gable, a link under the thatch's eave
    b.group({ at: [8.9, 0, -7.4] }, () => {
      const w = 4.6;
      const d = 5.4;
      const h = 2.7;
      b.box(w + 0.1, 0.35, d + 0.1, P.concrete, { jitter: false });
      b.box(w, h - 0.35, d, P.mortarGrey, { at: [0, 0.35, 0], jitter: false });
      b.box(1.8, 2.0, 2.4, P.mortarGrey, { at: [-w / 2 - 0.85, 0, 0.6], jitter: false });
      b.box(1.9, 0.08, 2.7, sheet, { at: [-w / 2 - 0.85, 2.0, 0.6], jitter: false });
      b.curvedRoof(w, d, 1.5, P.ibushiTile, { at: [0, h, 0], form: 'xuanshan', overhang: 0.6, verge: 0.4, sag: 0, ridgeH: 0.25, ridgeEnds: 'oni', ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard, wall: P.mortarGrey, segs: 2, thick: 0.12, jitter: false });
      screen(b, 1.7, 1.0, [0.6, 1.1, d / 2 + 0.01], '+z', { frame: P.aluminium, pane: P.windowDark, cols: 2, rows: 1, lower: 0 });
      screen(b, 0.8, 1.85, [-1.4, 0.3, d / 2 + 0.01], '+z', { frame: P.aluminium, pane: P.windowDark, cols: 1, rows: 2, lower: 0.4 });
      screen(b, 1.4, 0.6, [w / 2 + 0.01, 1.6, 0.8], '+x', { frame: P.aluminium, pane: P.windowDark, cols: 2, rows: 1, lower: 0 });
      screen(b, 1.4, 0.7, [0.2, 1.4, -d / 2 - 0.01], '-z', { frame: P.aluminium, pane: P.windowDark, cols: 2, rows: 1, lower: 0 });
      // the flue of the bath boiler, and its gas bottles
      b.cyl(0.08, 1.6, P.aluminium, { at: [w / 2 + 0.2, 1.4, -1.4], segs: 6, jitter: false });
      b.cone(0.16, 0.14, P.aluminium, { at: [w / 2 + 0.2, 3.0, -1.4], segs: 6, jitter: false });
      for (const z of [-0.5, -0.1]) b.cyl(0.17, 1.15, P.cladGrey, { at: [w / 2 + 0.3, 0, z], segs: 8, jitter: false });
    });
    b.collider(6.4, 5.4, { at: [8.0, 0, -7.4] });

    // ---- a concrete step at the doors, the television aerial, the wires
    b.box(2.3, 0.16, 0.8, P.concrete, { at: [FH.x - 3.15, 0, FH.z + 4.75], jitter: false });
    b.group({ at: [FH.x + 2.4, 8.5, FH.z] }, () => {
      b.cyl(0.03, 2.4, P.steel, { segs: 5, jitter: false });
      b.box(0.04, 0.04, 1.7, P.steel, { at: [0, 2.2, 0], jitter: false });
      for (let i = 0; i < 6; i++) b.box(1.15 - i * 0.1, 0.03, 0.03, P.steel, { at: [0, 2.22, -0.8 + i * 0.32], jitter: false });
    });
    utilityPole(b, 'concrete', [-9.6, 0, 14.7], Math.PI / 2, { h: 8.5, lamp: true });
    b.beam([-9.6, 7.0, 14.6], [-7.4, 2.75, FH.z + 5.0], 0.03, 0.03, P.black, { jitter: false });

    // ---- the paddies: flooded and newly planted
    const [x0, x1] = FIELDS.xs;
    const field = (i: number, s: FieldState) => paddy(b, [[x0, FIELDS.zs[i]], [x1, FIELDS.zs[i]], [x1, FIELDS.zs[i + 1]], [x0, FIELDS.zs[i + 1]]] as [P2, P2, P2, P2], s, { inset: 0.3 });

    // ---- the yard: the same persimmon and well, vegetables, a washing line
    persimmon(b, 5.8, [5.7, 0, 8.0], { leaf: true, fruit: false, seed: 5 });
    well(b, [-14.0, 0, -5.6], { roof: P.sugiBoard, stone: true });
    hedge(b, [-16.4, 15.6], [-10.4, 15.6], 1.2, 0.6, tint(P.hedge, -0.02));
    hedge(b, [-16.6, -11.6], [-16.6, 0.4], 1.6, 0.6, tint(P.hedge, -0.03));
    b.box(9.8, 0.9, 0.16, P.concrete, { at: [-0.9, 0, 15.6], jitter: false }); // a low wall of concrete block
    flats(b, [[0, 0.3, 9.8, 0.025], [0, 0.6, 9.8, 0.025], ...Array.from({ length: 12 }, (_, i) => [-4.5 + i * 0.82, 0, 0.025, 0.9] as [number, number, number, number])], tint(P.concrete, -0.12), [-0.9, 0, 15.68], '+z', 0.01);

    // ---- the tool shed made into a garage, its walls the old ones, its roof of corrugated sheet
    b.group({ at: [-14.2, 0, 6.2] }, () => {
      const wood = tint(P.sugiBoard, -0.08);
      for (const z of [-3.2, -1.05, 1.05, 3.2]) for (const x of [-1.9, 1.9]) if (z !== -1.05 || x < 0) b.box(0.16, 2.3, 0.16, wood, { at: [x, 0, z], jitter: false });
      b.box(0.1, 2.2, 6.4, tint(P.sugiBoard, 0.03), { at: [-1.9, 0, 0] });
      b.sym((s) => b.box(3.8, 2.2, 0.1, tint(P.sugiBoard, 0.03), { at: [0, 0, s * 3.2] }));
      b.group({ rotY: Math.PI / 2 }, () => b.gable(6.4, 3.8, 1.0, P.totanRust, { at: [0, 2.3, 0], overhang: 0.45, thick: 0.05, wall: tint(P.sugiBoard, -0.03), jitter: false }));
      // the lean-to added on the yard side
      b.shed(3.0, 7.0, 0.55, P.totanBlue, { at: [3.6, 1.95, 0], high: '-x', jitter: false });
      for (const z of [-3.3, 0.2, 3.3]) b.cyl(0.05, 2.1, P.steel, { at: [4.9, 0, z], segs: 5, jitter: false });
    });
    b.collider(3.8, 6.4, { at: [-14.2, 0, 6.2] });
    vendingMachine(b, P.vendingRed, [5.4, 0, 14.9], 0);
    b.box(1.4, 0.08, 1.1, P.concrete, { at: [5.4, 0, 14.9], jitter: false });

    // ---- under the lean-to: the truck and the planter, never moved again
    keiTruck(b, P.white, [-11.4, 0, 4.2], Math.PI / 2, {});
    // the rice planter: an engine on a float, a slanted tray of seedlings, two iron wheels
    b.loose(() => {
      b.group({ at: [-11.2, 0, 7.6], rotY: Math.PI / 2 }, () => {
        b.box(0.5, 0.35, 0.6, P.cladBlue, { at: [0, 0.45, 0.4], jitter: false });
        b.box(1.2, 0.1, 0.7, P.white, { at: [0, 0.2, 0], jitter: false });
        b.box(1.1, 0.05, 0.8, P.paddyGreen, { at: [0, 0.75, -0.3], rot: [0.7, 0, 0], jitter: false });
        b.sym((s) => {
          b.log(0.3, 0.07, P.steel, { at: [s * 0.45, 0, 0.2], segs: 9, jitter: false });
          b.beam([s * 0.25, 0.6, -0.2], [s * 0.3, 0.95, -1.1], 0.04, 0.04, P.steel, { jitter: false });
        });
      });
    });

    // ---- what differs when the house is left empty
    if (!late) {
      field(0, 'flooded');
      field(1, 'flooded');
      vegetables(b, -5.6, 3.6, 10.6, 15.0);
      powerTiller(b, [-7.6, 0, 9.0], 2.6);
      farmer(b, [-6.2, 0, 7.4], 0.6, { color: P.white });
      // washing on a pole
      b.sym((s) => b.cyl(0.03, 1.9, P.steel, { at: [1.6 + s * 1.8, 0, 6.4], segs: 5, jitter: false }));
      b.loose(() => {
        b.box(4.0, 0.04, 0.04, P.bamboo, { at: [1.6, 1.85, 6.4], jitter: false });
        for (const [i, c] of [P.white, P.giyofuBlue, P.white, P.norenIndigo, P.cream].entries()) b.box(0.55, 0.8, 0.03, c, { at: [0.2 + i * 0.7, 1.03, 6.4], jitter: false });
      });
    } else {
      field(0, 'green');
      // the front paddy drained and laid with solar panels, tilted south towards the road
      patch(b, x1 - x0 - 0.7, FIELDS.zs[2] - FIELDS.zs[1] - 0.7, mix(P.gravel, P.grassDry, 0.4), [(x0 + x1) / 2, (FIELDS.zs[1] + FIELDS.zs[2]) / 2], 0.05);
      for (const z of [7.5, 10.4, 13.3]) {
        b.group({ at: [12.3, 0, z] }, () => {
          for (const x of [-3.4, 0, 3.4]) {
            b.box(0.08, 0.7, 0.08, P.steel, { at: [x, 0, 0.75], jitter: false });
            b.box(0.08, 1.45, 0.08, P.steel, { at: [x, 0, -0.75], jitter: false });
          }
          b.box(7.4, 0.06, 2.0, P.solar, { at: [0, 1.05, 0], rot: [0.42, 0, 0], mat: 'glass', jitter: false });
          const bars: [number, number, number, number][] = Array.from({ length: 8 }, (_, i) => [-3.7 + (7.4 * i) / 7, 0, 0.05, 2.0]);
          b.group({ at: [0, 1.12, 0], rot: [0.42 - Math.PI / 2, 0, 0] }, () => flats(b, [...bars.map(([x, , w, h]) => [x, -1.0, w, h] as [number, number, number, number]), [0, -0.02, 7.4, 0.04]], P.aluminium, [0, 0, 0], '+z', 0.0));
        });
      }
      // a tunnel of plastic film over the old vegetable patch
      patch(b, 9.2, 4.4, tint(P.soil, 0.04), [-1.0, 12.8]);
      b.vault(3.8, 8.6, mix(P.giyofuWhite, P.glass, 0.22), { at: [-1.0, 0.45, 12.8], axis: 'x', squash: 0.95, segs: 9, jitter: false });
      b.sym((s) => b.box(8.6, 0.48, 0.05, mix(P.giyofuWhite, P.glass, 0.22), { at: [-1.0, 0, 12.8 + s * 1.88], jitter: false }));
      for (let i = 0; i <= 6; i++) b.vault(3.88, 0.06, P.steel, { at: [-5.3 + (8.6 * i) / 6, 0.47, 12.8], axis: 'x', squash: 0.95, segs: 9, jitter: false });
      b.panel(1.2, 1.8, P.giyofuWhite, { at: [3.32, 0.02, 12.8], facing: '+x', depth: 0.04 });
      // weeds coming up in the yard
      for (const [x, z, r] of [[-9.2, 3.2, 0.5], [2.2, 5.0, 0.45], [6.6, 4.0, 0.6], [-4.4, 7.4, 0.4], [-12.4, 0.6, 0.6]] as const) b.blob(r, tint(P.grassDry, -0.05), { at: [x, r * 0.3, z], stretch: [1.4, 0.7, 1.2], detail: 0, jitter: false });
    }
  },
};
