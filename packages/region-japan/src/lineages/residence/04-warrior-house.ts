import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, WORLD, bamboo, boardFence, boardRoof, bridge, corridor, flat, grid, horse, pond, rect, room, shrub, well } from './shared';

/** The gate with a fighting platform over it. */
function yaguraGate(b: Builder, x: number, z: number, timber: number): void {
  b.group({ at: [x, 0, z] }, () => {
    const W = 3.4, D = 2.4, up = 3.1;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.24, up, 0.24, timber, { at: [sx * W / 2, 0, sz * D / 2] });
    b.sym((s) => b.box(0.3, up, 0.3, timber, { at: [s * 1.35, 0, 0] }));
    b.box(W + 0.5, 0.26, 0.24, timber, { at: [0, 2.35, 0] });
    // the leaves stand open
    b.sym((s) => b.box(0.08, 2.2, 1.25, P.sugiBoard, { at: [s * 1.17, 0.08, -0.7] }));
    // the platform, its breastwork of shields and boards
    b.box(W + 1.3, 0.16, D + 1.2, tint(timber, 0.05), { at: [0, up, 0] });
    for (const s of [-1, 1]) b.box(W + 1.3, 0.18, 0.18, timber, { at: [0, up - 0.2, s * D / 2] });
    const S = new Bag(), L = new Bag();
    for (const s of [-1, 1]) {
      S.box(WORLD, -W / 2 - 0.6, W / 2 + 0.6, up + 0.16, up + 1.05, s * (D / 2 + 0.55) - 0.03, s * (D / 2 + 0.55) + 0.03);
      S.box(WORLD, s * (W / 2 + 0.6) - 0.03, s * (W / 2 + 0.6) + 0.03, up + 0.16, up + 1.05, -D / 2 - 0.55, D / 2 + 0.55);
      for (let i = 0; i <= 8; i++) L.box(WORLD, -W / 2 - 0.62 + ((W + 1.2) * i) / 8, -W / 2 - 0.58 + ((W + 1.2) * i) / 8, up + 0.16, up + 1.1, s * (D / 2 + 0.55) - 0.05, s * (D / 2 + 0.55) + 0.05);
    }
    S.add(b, P.sugiBoard);
    L.add(b, tint(P.sugiBoard, -0.14));
    // standing shields behind the breastwork, and quivers' worth of arrows
    for (const px of [-1.4, 0, 1.4]) b.box(0.62, 1.35, 0.05, mix(P.sugiBoard, P.black, 0.25), { at: [px, up + 0.16, D / 2 + 0.4] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.14, 2.1, 0.14, timber, { at: [sx * (W / 2 + 0.25), up + 0.16, sz * (D / 2 + 0.2)] });
    boardRoof(b, W + 0.5, D + 0.4, 0.95, [0, up + 2.2, 0], { overhang: 0.55, wall: P.sugiBoard, stones: 1.2 });
    // ladder at the back
    for (const s of [-1, 1]) b.beam([1.0 + s * 0.22, 0, -D / 2 - 1.7], [1.0 + s * 0.22, up + 0.9, -D / 2 - 0.5], 0.08, 0.08, timber);
    for (let i = 1; i < 8; i++) b.box(0.5, 0.05, 0.08, timber, { at: [1.0, i * 0.42, -D / 2 - 1.7 + (1.2 * i * 0.42) / (up + 0.9)] });
  });
}

export const warriorHouse: BuildingDef = {
  id: 'warrior-house',
  name: 'Country warrior’s house',
  style: 'Kamakura, buke-zukuri',
  date: 'c. 1260',
  summary:
    'The estate has passed from the absent noble to the armed man who managed it for him, a warrior serving the shogunate at Kamakura. ' +
    'His house keeps the raised floor, shutters and corridor of the shinden mansion in a plainer form, and puts away the pond and the sand: now a ditch and a plank wall surround it, archers can stand over the gate, and the horses live beside the hall. ' +
    'It is half farm and half small fort. No such house survives; this one is put together from picture scrolls painted about 1300.',
  materials: ['bare timber', 'thatch', 'board roofs held by stones', 'plank walls', 'earth and bamboo'],
  lookFor: [
    { label: 'Tower gate (yagura-mon)', note: 'A platform with a board breastwork and standing shields over the entrance, from which the ditch and road can be covered with arrows.', at: [4, 4.4, 17.6] },
    { label: 'Ditch and plank wall', note: 'Enough to stop a raid and to mark the lordship; the ditch often fed the fields as well.', at: [-9, 0.9, 18.9] },
    { label: 'Stable beside the house', note: 'Warhorses stood on a raised board floor under a good roof, better housed than most people.', at: [13.6, 1.9, 4.5] },
    { label: 'Main house (omoya)', note: 'A thatched core with a lower roof of boards round it, a raised floor, lattice shutters and a veranda facing the yard.', at: [0, 3.4, 2.9] },
    { label: 'Archery ground', note: 'A straight strip of sand with a target set against a bank of earth, for daily practice.', at: [-17.6, 1.2, -13.4] },
    { label: 'Hawk’s perch', note: 'Hawking was a warrior’s sport and a privilege; the bird stands tied to a bar hung with a cloth.', at: [-7.6, 1.5, 7.2] },
  ],
  modelledOn:
    'Generic, after the warrior’s house in Chikuzen painted in the Ippen hijiri-e (1299) and the houses in the Obusuma Saburo scroll (about 1300). Both show other provinces; the same kind of house is assumed for Omi.',
  influences: [],
  build(b) {
    const timber = tint(P.hinokiAged, -0.06);
    // ---- ditch along the front and the right side, water in the bottom
    pond(b, [[-21.6, 19.4], [17.6, 19.4], [17.6, -23], [21.6, -23], [21.6, 23.9], [-21.6, 23.9]], { depth: 1.35, water: -0.85, slope: 1.6, color: P.soil });
    flat(b, [[-13.5, 4.5], [-13.5, 17], [11, 17.2], [11.4, -1.5], [17, -1.5], [17, -9], [6.5, -9], [6.5, 3.5]], 0.03, tint(P.earth, 0.12));
    bridge(b, [4, 18.8], [4, 24.4], { w: 2.6, color: P.sugiBoard, y: 0.12, down: 1.35, posts: 3 });

    // ---- plank wall, broken by the gate
    boardFence(b, [[[-20.6, 18.4], [2.2, 18.4]], [[5.8, 18.4], [16.8, 18.4]], [[16.8, 18.4], [16.8, -23.6]]], 1.9, P.sugiBoard, { every: 2.2 });
    boardFence(b, [[[16.8, -23.6], [-20.6, -23.6]], [[-20.6, -23.6], [-20.6, 18.4]]], 1.7, P.sugiBoard, { every: 3.0, cap: false });
    yaguraGate(b, 4, 17.6, timber);

    // ---- the main house: thatched core, board pent roof round it, veranda to the yard
    const cx = 0, cz = -3.2, xs = grid(5, 2.1), zs = grid(4, 2.1), W = 10.5, D = 8.4, floor = 0.7, plate = 2.95;
    room(b, { at: [cx, cz], xs, zs, floor, plate, timber, r: 0.1, lintel: 1.85, plaster: P.tsuchikabe, sides: { '+z': ['shitomi', 'shitomi', 'sudare', 'shitomi', 'board'], '-z': ['board', 'dark', 'board', 'shitomi', 'board'], '+x': ['board', 'board', 'dark', 'board'], '-x': ['board', 'shitomi', 'shitomi', 'shitomi'] } });
    b.veranda(W, D, 1.15, timber, { at: [cx, 0, cz], h: floor - 0.1, only: ['+z', '-x'], spacing: 2.4, steps: [{ side: '+z', at: 0, w: 2.0, kind: 'timber' }] });
    b.eaveSkirt(W, D, 1.75, 0.55, P.sugiBoard, { at: [cx, plate - 0.5, cz], sag: 0, upturn: 0, thick: 0.1, hips: false, segs: 1, soffit: tint(P.sugiBoard, -0.1) });
    b.thatchRoof(W, D, 4.2, P.kayaThatchOld, { at: [cx, plate + 0.1, cz], thick: 0.55, overhang: 0.4, ridge: 'bamboo', ridgeLen: 5.2 });
    // the short corridor and entrance that stick out toward the gate, last trace of the shinden's wings
    corridor(b, [-4.2, 1.6], [-4.2, 5.4], { w: 2.1, floor: 0.6, plate: 2.45, timber, roof: P.sugiBoard, edge: 0.1, h: 0.75 });

    // ---- the stable: open to the yard, board floor, three horses
    const sx = 14.2, sz = 4.5;
    const bay = grid(4, 2.1);
    room(b, { at: [sx, sz], xs: [-1.9, 1.9], zs: bay, floor: 0.28, plate: 2.6, timber, sides: { '-x': 'open', '+x': 'board', '+z': 'board', '-z': 'board' }, lintel: 2.05, plaster: P.tsuchikabe });
    boardRoof(b, 8.4, 3.8, 1.45, [sx, 2.6, sz], { rotY: Math.PI / 2, overhang: 0.6, wall: P.sugiBoard, stones: 1.7 });
    for (const z of bay.slice(1, -1)) b.box(3.4, 0.9, 0.07, P.sugiBoard, { at: [sx, 0.28, sz + z] });
    for (const z of bay) b.box(0.1, 0.1, 0.1, timber, { at: [sx - 1.9, 1.2, sz + z] });
    b.box(0.09, 0.09, 8.4, timber, { at: [sx - 1.95, 1.05, sz] });
    horse(b, [sx + 0.05, 0.28, sz - 3.15], -Math.PI / 2, 0x6b4a34);
    horse(b, [sx + 0.05, 0.28, sz - 1.05], -Math.PI / 2, 0x8b8378);
    horse(b, [sx + 0.05, 0.28, sz + 3.15], -Math.PI / 2, 0x3a2c26);

    // ---- the kitchen house with an earth floor and a smoke gable
    const kx = 10.6, kz = -15.2;
    room(b, { at: [kx, kz], xs: grid(4, 1.9), zs: grid(3, 1.9), floor: 0.12, plate: 2.4, timber: P.sugiBoard, plaster: P.tsuchikabe, lintel: 1.8, sides: { '+z': ['board', 'dark', 'wall', 'wall'], '-z': 'wall', '+x': 'wall', '-x': ['wall', 'dark', 'wall'] } });
    b.thatchRoof(7.6, 5.7, 3.5, P.kayaThatchOld, { at: [kx, 2.4, kz], form: 'irimoya', thick: 0.5, overhang: 0.7, ridge: 'bamboo' });
    b.loose(() => { b.box(1.6, 0.9, 0.6, P.wattle, { at: [kx + 4.9, 0, kz + 1] }); }); // stacked firewood
    b.loose(() => { b.box(1.6, 0.7, 0.6, P.pine, { at: [kx + 4.9, 0, kz - 0.4] }); });
    well(b, 4.4, -13.2, { curb: P.sugiBoard });
    // a small storehouse on posts
    room(b, { at: [1.6, -19.6], xs: grid(2, 2.0), zs: grid(1, 3.0), floor: 0.9, plate: 2.9, timber: P.sugiBoard, sides: { '+z': ['board', 'dark'], '-z': 'board', '+x': 'board', '-x': 'board' }, lintel: 1.6 });
    boardRoof(b, 4, 3, 1.15, [1.6, 2.9, -19.6], { overhang: 0.55, wall: P.sugiBoard });

    // ---- the archery ground: a strip of sand, a bank of earth, a round target; shooting shelter at the near end
    flat(b, rect(-19.2, -16, -12.4, 14.5), 0.04, P.sand);
    b.extrude([[-2.0, 0], [2.0, 0], [1.3, 1.7], [-1.3, 1.7]], 1.6, P.earth, { at: [-17.6, 0, -14.4] });
    b.log(0.55, 0.08, P.shikkui, { at: [-17.6, 0.45, -13.45], axis: 'z', rotY: 0, segs: 12 });
    b.log(0.34, 0.09, P.black, { at: [-17.6, 0.66, -13.44], axis: 'z', segs: 12, jitter: false });
    b.log(0.14, 0.1, P.shikkui, { at: [-17.6, 0.86, -13.43], axis: 'z', segs: 8 });
    b.box(1.8, 0.35, 0.5, P.sugiBoard, { at: [-14.8, 0, 12.8] });
    b.loose(() => {
      for (const i of [0, 1, 2]) b.beam([-15.2 + i * 0.35, 0, 13.3], [-15.2 + i * 0.35, 1.9, 13.0], 0.04, 0.04, P.timberBlack); // bows on a rack
      b.box(1.6, 0.06, 0.06, timber, { at: [-14.85, 1.2, 13.15] });
    });

    // ---- the hawk on its perch
    b.sym((s) => b.box(0.09, 1.25, 0.09, timber, { at: [-7.6 + s * 0.8, 0, 7.2] }));
    b.box(1.9, 0.09, 0.09, timber, { at: [-7.6, 1.2, 7.2] });
    b.loose(() => {
      b.box(1.5, 0.75, 0.03, P.norenIndigo, { at: [-7.6, 0.45, 7.2] });
      b.blob(0.17, 0x6a5038, { at: [-7.5, 1.5, 7.2], stretch: [0.8, 1.5, 0.9], detail: 0 });
      b.blob(0.09, 0xd8cdb8, { at: [-7.5, 1.75, 7.26], detail: 0 });
    });

    // ---- grove, vegetable beds, trees
    bamboo(b, -19.6, -4, -22.8, -17.6, 34, 7, 5);
    for (let i = 0; i < 4; i++) {
      b.box(4.6, 0.16, 0.7, P.soil, { at: [-9.6, 0, -14.6 + i * 1.15] });
      b.lasting(() => { b.box(4.3, 0.24, 0.34, i % 2 ? P.leaf : P.paddyGreen, { at: [-9.6, 0.1, -14.6 + i * 1.15] }); });
    }
    b.tree(6.5, { at: [-14.2, 0, -3], color: P.leafDark });
    b.tree(5.4, { at: [9.6, 0, -5.6] });
    shrub(b, -12.4, 5.2, 0.7);
    b.collider(1.4, 3, { at: [2.4, 0, 17.6] });
    b.collider(1.4, 3, { at: [5.6, 0, 17.6] });
    b.collider(2.1, 3.8, { at: [-4.2, 0, 3.5] });
    b.collider(4, 1.6, { at: [-17.6, 0, -14.4] });
    b.collider(22.8, 0.5, { at: [-9.2, 0, 18.4] });
    b.collider(11, 0.5, { at: [11.3, 0, 18.4] });
    b.collider(0.5, 42, { at: [16.8, 0, -2.6] });
    b.collider(0.5, 42, { at: [-20.6, 0, -2.6] });
    b.collider(37.4, 0.5, { at: [-1.9, 0, -23.6] });
  },
};
