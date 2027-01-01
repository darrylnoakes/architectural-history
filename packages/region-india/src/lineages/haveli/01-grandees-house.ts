import { P, linspace, mix, tint, type BuildingDef } from '@ah/kit';
import { barrelRoof, corbels, door, flight, oilLamp, openRange, pots, range, rect, slab, solid } from './shared';

export const grandeesHouse: BuildingDef = {
  id: 'grandees-house',
  name: 'Grandee’s house of the Kushan city',
  style: 'Kushan, trabeate timber on brick',
  date: 'c. 120',
  summary:
    'The house of an officer or a great merchant in the richest centuries of the town. Rooms of large baked bricks stand round two courts on a platform, with the gate and the men’s hall in front and the family behind. ' +
    'The upper rooms are timber, with latticed windows, railed balconies and roofs bent over like a barrel. ' +
    'Excavation has found only the lower parts of brick houses, at Mathura and at Sonkh nearby. Everything above the ground floor is taken from the town scenes carved on stone railings and gateways of the period.',
  materials: ['large baked bricks in mud mortar', 'timber posts, floors and roof ribs', 'red spotted sandstone for column bases', 'clay roof tiles', 'grass thatch', 'mud plaster'],
  modelledOn:
    'No single building. Brick rooms round a court were found at Sonkh (excavated 1966 to 1974), in levels just before the Kushans, and brick-paved courts at Mathura, though no house as large as this is known in full; the upper storeys, balconies and barrel roofs follow city scenes in relief from Mathura and from the gateways of the Great Stupa at Sanchi. The arrangement as a whole is a reconstruction',
  influences: ['hellenistic-gandhara'],
  revisions: [
    {
      year: 400,
      note: 'By about 400, under the Guptas, the town is past its greatest size. The house has been cut up: brick walls close the ends of the hall and divide the front court. The owner has still paid for a new stone door frame at the gate, carved in bands, with a lintel wider than the opening.',
    },
  ],
  lookFor: [
    { label: 'Barrel roof with arched gable', note: 'Tiles laid over bent timber ribs, ending in a horseshoe arch. The same shape was copied in stone on the fronts of rock-cut Buddhist halls.', at: [0, 9.6, 21.3] },
    { label: 'Railed balcony', note: 'A fence of posts and thick crossbars, like the railing round a stupa. On the reliefs people lean over balconies of this kind to watch processions.', at: [0, 5.3, 21.6] },
    { label: 'Timber colonnade on stone bases', note: 'Wooden columns stand on blocks of the local red stone, which keep their feet out of the wet. Posts and beams carry everything: there is no arch.', at: [2.1, 3.0, 4.5] },
    { label: 'Large Kushan bricks', note: 'Broad flat bricks, far bigger than those of later centuries. Later builders dug them out of the ruins and used them again.', at: [9.5, 2.6, 20.1] },
    { label: 'Bathing tank', note: 'A brick basin in the inner court, filled by hand from a well and drained through the wall. A small tank lined with brick was found in the Kushan levels at Mathura.', at: [-4.2, 1.6, -8.2] },
  ],
  build(b) {
    const brick = mix(tint(P.kushanBrick, b.pick([0, 0.02, -0.02])), P.mudPlaster, 0.2);
    const timber = P.oak, dark = P.oakDark, stone = P.mathuraSpotted, mud = P.mudPlaster;
    const Y = 0.7, H = 3.6, top = Y + H;

    b.terrace(31, 41, Y, tint(brick, -0.04), { top: P.dungFloor, stairs: [{ side: '+z', w: 4.4 }], stairColor: stone });

    // ---- closed ranges round the two courts
    range(b, rect(-15, -3.2, 15, 20), Y, H, brick, { rail: 0.7 });
    range(b, rect(3.2, 15, 15, 20), Y, H, brick, { rail: 0.7 });
    range(b, rect(-15, -10, -20, 15), Y, H, brick, { rail: 0.7 });
    range(b, rect(10, 15, -20, 15), Y, H, brick, { rail: 0.7 });
    range(b, rect(-10, 10, -20, -14.4), Y, H, brick, { rail: 0 });
    // a projecting brick course along the outside walls, and slit windows high up
    for (const [r, f, xs] of [
      [rect(-15.08, -3.2, 20, 20.08), '+z', [-12.4, -9, -5.8]],
      [rect(3.2, 15.08, 20, 20.08), '+z', [12.4, 9, 5.8]],
      [rect(-15.08, 15.08, -20.08, -20), '-z', [-12, -7, -2, 3, 8, 12.5]],
    ] as const) {
      slab(b, r, top - 0.25, 0.2, tint(brick, 0.05));
      for (const x of xs) b.panel(0.5, 0.75, P.windowDark, { at: [x, Y + 2.2, f === '+z' ? 20 : -20], facing: f, depth: 0.03 });
    }
    b.sym((s) => {
      slab(b, s > 0 ? rect(15, 15.08, -20, 20) : rect(-15.08, -15, -20, 20), top - 0.25, 0.2, tint(brick, 0.05));
      for (const z of [-16, -10, -3, 4, 11]) b.panel(0.5, 0.75, P.windowDark, { at: [s * 15, Y + 2.2, z], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
      for (const z of [12.4, 7.4, -5, -11]) door(b, [s * 10, Y, z], s > 0 ? '-x' : '+x', 0.95, 1.9, timber);
    });
    b.sym((s) => door(b, [s * 5, Y, -14.4], '+z', 1, 1.9, timber));
    b.sym((s) => door(b, [s * 7, Y, 15], '-z', 1, 1.9, timber));

    // ---- the gatehouse: a passage between brick piers, a timber room over it with a railed balcony
    b.sym((s) => {
      slab(b, s > 0 ? rect(1.6, 3.2, 14.6, 20.6) : rect(-3.2, -1.6, 14.6, 20.6), Y, H, brick);
      solid(b, s > 0 ? rect(1.6, 3.2, 14.6, 20.6) : rect(-3.2, -1.6, 14.6, 20.6));
    });
    b.box(6.7, 0.3, 7.6, dark, { at: [0, top, 18] });
    b.box(6.0, 2.5, 5.4, mud, { at: [0, top + 0.3, 17.4] });
    for (const x of [-3, -1, 1, 3]) for (const z of [14.7, 20.1]) b.box(0.2, 2.5, 0.2, timber, { at: [x, top + 0.3, z] });
    b.lattice(1.5, 1.5, timber, { at: [0, top + 0.75, 20.1], pattern: 'diamond', cells: [5, 5], backing: P.windowDark });
    b.sym((s) => b.lattice(1.3, 1.5, timber, { at: [s * 2, top + 0.75, 20.1], pattern: 'bars', cells: [6, 1], backing: P.windowDark }));
    b.sym((s) => b.lattice(1.6, 1.3, timber, { at: [s * 3, top + 0.8, 17.4], facing: s > 0 ? '+x' : '-x', pattern: 'bars', cells: [6, 1], backing: P.windowDark }));
    b.lattice(1.6, 1.4, timber, { at: [0, top + 0.75, 14.7], facing: '-z', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
    corbels(b, [-2.9, -1.75, 1.75, 2.9], top, 20.6, 1.15, 0.9, 0.24, timber);
    b.vedika(6.6, 0.95, timber, { at: [0, top + 0.3, 21.65], spacing: 0.82 });
    b.sym((s) => b.vedika(1.3, 0.95, timber, { at: [s * 3.2, top + 0.3, 20.95], rotY: Math.PI / 2, spacing: 0.8 }));
    barrelRoof(b, 5.6, 6.0, 2.5, P.khaprail, { at: [0, top + 2.8, 17.4], axis: 'z', wall: mud, timber: dark, ov: 0.9 });
    // the great door, standing open
    b.sym((s) => b.box(0.12, 2.7, 1.45, dark, { at: [s * 1.5, Y, 18.9] }));
    b.sym((s) => oilLamp(b, [s * 2.4, Y + 1.7, 20.75], 2.6, Y));

    // ---- the men's hall across the front court: columns on stone bases, a clerestory and a thatched barrel roof
    const hall = rect(-10, 10, -2.2, 4);
    openRange(b, hall, Y, 4.0, brick, { slabH: 0.3 });
    const xs = linspace(6, -8.4, 8.4);
    b.bracketPillar(0.34, 3.3, timber, { at: [0, Y + 0.08, 0], xs, zs: [3.75], section: 'octagon', arms: 'x', low: true, reach: 0.75, baseColor: stone, base: 0.4 });
    b.bracketPillar(0.32, 3.6, timber, { at: [0, Y + 0.08, 0], xs: [-5.04, -1.68, 1.68, 5.04], zs: [1], section: 'octagon', arms: 'x', low: true, baseColor: stone, base: 0.4 });
    b.box(19.6, 0.36, 0.34, dark, { at: [0, Y + 3.36, 3.78] });
    door(b, [0, Y, -2.2], '-z', 1.2, 2.0, timber);
    b.sym((s) => door(b, [s * 6, Y, -2.2], '-z', 1, 1.9, timber));
    b.box(12.6, 1.1, 5.0, mud, { at: [0, Y + 4, 0.9] });
    for (const x of linspace(4, -4.4, 4.4)) b.sym((s) => b.window(1.3, 0.7, { at: [x, Y + 4.2, 0.9 + s * 2.5], facing: s > 0 ? '+z' : '-z', frame: timber, bars: [4, 1] }));
    barrelRoof(b, 12.6, 5.0, 2.1, P.thatch, { at: [0, Y + 5.1, 0.9], axis: 'x', wall: mud, timber: dark, thick: 0.34, finials: 2 });

    // ---- the family's rooms over the back range, with a railed gallery to the inner court
    b.box(17, 0.24, 5.9, dark, { at: [0, top, -17.1] });
    b.box(16, 2.5, 4.3, mud, { at: [0, top + 0.24, -17.6] });
    for (const x of linspace(6, -7.9, 7.9)) b.sym((s) => b.box(0.18, 2.5, 0.18, timber, { at: [x, top + 0.24, -17.6 + s * 2.15] }));
    for (const [i, x] of linspace(5, -6.3, 6.3).entries()) {
      if (i % 2) b.lattice(1.3, 1.4, timber, { at: [x, top + 0.8, -15.45], pattern: 'diamond', cells: [4, 4], backing: P.windowDark });
      else b.window(1.3, 1.4, { at: [x, top + 0.8, -15.45], frame: timber, bars: [5, 1] });
      if (i % 2 === 0) b.window(1.1, 1.1, { at: [x, top + 1.0, -19.75], facing: '-z', frame: timber, bars: [4, 1] });
    }
    b.vedika(16.8, 0.9, timber, { at: [0, top + 0.24, -14.4], spacing: 1.7 });
    b.box(16.8, 0.14, 0.14, timber, { at: [0, top + 2.6, -14.5] });
    barrelRoof(b, 16, 4.3, 1.9, P.khaprail, { at: [0, top + 2.74, -17.6], axis: 'x', wall: mud, timber: dark, finials: 3 });

    // ---- one upper room by the front court, thatched; the other roofs are terraces reached by an open stair
    b.box(4.4, 2.3, 6.4, mud, { at: [-12.5, top, 8.4] });
    b.sym((s) => b.window(1.5, 1.2, { at: [-10.3, top + 0.7, 8.4 + s * 1.6], facing: '+x', frame: timber, bars: [5, 1] }));
    b.window(1.5, 1.2, { at: [-14.7, top + 0.7, 8.4], facing: '-x', frame: timber, bars: [5, 1] });
    barrelRoof(b, 6.4, 4.4, 1.9, P.thatch, { at: [-12.5, top + 2.3, 8.4], axis: 'z', wall: mud, timber: dark, thick: 0.3 });
    flight(b, [9.35, Y, 5.2], '+z', 1.2, H, 5.4, brick);
    flight(b, [-9.35, Y, -3.0], '-z', 1.2, H, 5.4, brick);

    // a lean-to of reed matting shades a terrace; jars and a cot under it
    for (const z of [-9, -4.5]) b.box(0.1, 2.1, 0.1, timber, { at: [10.6, top, z] });
    b.shed(4.4, 5.6, 0.7, P.rushMat, { at: [12.7, top + 1.9, -6.8], high: '+x' });
    b.sym((s) => b.box(0.1, 1.95, 0.1, timber, { at: [14.6, top, -6.8 + s * 2.4] }));
    pots(b, [12, top + 0.05, -6.6], 3);

    // ---- the bathing tank in the inner court
    const wet = tint(brick, 0.03);
    for (const [w, d, x, z] of [[5.8, 0.4, -4.2, -6], [5.8, 0.4, -4.2, -10.4], [0.4, 4, -6.9, -8.2], [0.4, 4, -1.5, -8.2]] as const) b.box(w, 0.75, d, wet, { at: [x, Y, z] });
    b.box(5.0, 0.42, 4.0, P.water, { at: [-4.2, Y, -8.2], mat: 'glass', jitter: false });
    b.box(1.6, 0.6, 0.4, wet, { at: [-4.2, Y, -6.4] });
    b.stairs(1.6, 0.5, 0.7, 2, wet, { at: [-4.2, Y, -5.45] });
    b.collider(5.8, 4.8, { at: [-4.2, 0, -8.2] });
    pots(b, [-0.8, Y, -7], 3);
    // a sacred shrub in its square planter, and a tree in the front court
    b.box(0.9, 0.9, 0.9, brick, { at: [4.2, Y, -8.2] });
    b.lasting(() => b.blob(0.5, P.leafDark, { at: [4.2, Y + 1.3, -8.2], detail: 0 }));
    b.tree(5.6, { at: [-4.6, Y, 9.6] });
    b.box(1.8, 0.35, 1.8, brick, { at: [-4.6, Y, 9.6] });
    oilLamp(b, [4.6, Y + 1.5, -14.25], 2.4, Y);
    oilLamp(b, [8.4, Y + 1.9, 3.95], 2.8, Y);

    // ---- about 400: the house is divided, and the gate has a carved stone frame
    if (b.since(400)) {
      const q = { jitter: false } as const, old = tint(brick, 0.06);
      b.sym((s) => b.box(6.2, 3.0, 0.3, old, { at: [s * 6.7, Y + 0.08, 3.5], ...q }));
      b.sym((s) => b.panel(1.1, 2.0, dark, { at: [s * 6.2, Y, 3.65], ...q }));
      b.box(0.4, 2.2, 10.8, old, { at: [3.6, Y, 9.5], ...q });
      b.box(5.6, 0.16, 4.2, P.reed, { at: [6.6, Y + 2.3, 12.8], ...q });
      b.box(5.4, 2.3, 0.3, old, { at: [6.6, Y, 10.8], ...q });
      b.panel(0.9, 1.8, dark, { at: [6.6, Y, 10.65], facing: '-z', ...q });
      // the door frame: three bands on each jamb, a lintel running past them
      b.sym((s) => {
        b.box(0.34, 2.9, 0.34, stone, { at: [s * 1.42, Y, 20.72], ...q });
        b.box(0.26, 2.9, 0.22, tint(stone, 0.05), { at: [s * 1.72, Y, 20.7], ...q });
        b.box(0.24, 2.9, 0.34, tint(stone, -0.03), { at: [s * 1.98, Y, 20.74], ...q });
        for (const y of [0.7, 1.4, 2.1]) b.box(0.3, 0.34, 0.1, tint(stone, 0.08), { at: [s * 1.72, Y + y, 20.84], ...q });
      });
      b.box(5.2, 0.5, 0.44, stone, { at: [0, Y + 2.9, 20.76], ...q });
      for (const x of linspace(9, -2.2, 2.2)) b.box(0.24, 0.24, 0.1, tint(stone, 0.08), { at: [x, Y + 3.03, 20.98], ...q });
    }
  },
};
