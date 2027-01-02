import { P, datePalm, donkey, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { DARK, EARTH, boxes, jars, mat, mudBlock, mudStair, mudWall, oven, panes, posts, torch, yard, type Bx } from './shared';

/*
 * Front court and columned porch on the left, the reception rooms behind it, the vaulted stores along the
 * back; the chapels of dead governors in a row on the right, and the kitchens behind them.
 */
const X = 19.2, Z = 21; // the outer wall
const SX = 5.4; // the wall between the palace and the chapels

export const governorsPalace: BuildingDef = {
  id: 'governors-palace',
  name: 'Palace of the nomarch',
  style: 'Late Old Kingdom',
  date: 'c. 2250 BC',
  summary:
    'In the last reigns of the Old Kingdom the provinces are governed by families who live where they rule and hand the post from father to son. Egyptologists call such a governor a nomarch. ' +
    'His palace is house, office, bank and storehouse behind one wall, all of mud brick: a porch, a court whose columned shade opens to the cool north, rooms for receiving people, and long vaults for grain, oil and cloth under seal. ' +
    'Beside it stand small chapels where dead governors are given food every day, as if they still held the office. ' +
    'Pay comes in bread, beer and linen, so whoever holds the stores holds the province.',
  materials: ['sun-dried mud brick', 'mud plaster with yellow ochre', 'wooden columns on limestone bases', 'limestone for the chapel doors and the slab'],
  lookFor: [
    { label: 'Porch with two columns', note: 'Wooden columns on round limestone bases mark the way in. The wood has rotted; the bases stay, and tell excavators where columns stood.', at: [-7, 3.4, 20.7] },
    { label: 'North-facing portico', note: 'The deep shade stands on the south side of the court and opens to the north wind. Here petitioners wait and scribes work.', at: [-9.6, 3.2, 7.0] },
    { label: 'Yellow ochre walls', note: 'Mud plaster could be coloured with ochre; how the rooms at Ayn Asil were painted is not certain, and the colour here is partly a guess. The rooms are roofed with palm logs and lit by small openings high up.', at: [-7, 3.9, 1.2] },
    { label: 'Vaulted stores', note: 'Barrel vaults of mud brick, laid ring against leaning ring without any timber support. Each door was tied shut and sealed with a lump of stamped clay.', at: [-9.0, 3.9, -14.2] },
    { label: 'Governors’ chapels', note: 'Each dead governor has a shrine with his statue, fed by his own endowment. Three were found in a row at Ayn Asil; two are shown here.', at: [9.0, 3.9, 9.6] },
    { label: 'Royal decree on a slab', note: 'A stone slab at Ayn Asil carries an order of King Pepi II about the staff and income of such a chapel. No writing is drawn here.', at: [12.4, 2.0, 12.1] },
  ],
  modelledOn:
    'The governors’ palace at Ayn Asil, near Balat in the Dakhla oasis, excavated by the French Institute in Cairo and published by Georges Soukiassian and others, much reduced and simplified: its walls enclosed more than two hectares. It was built in the reign of Pepi II, looted and burnt some generations later, and partly restored. Nothing like it has been dug on the Qena bend',
  build(b) {
    const mud = P.mudPlasterNile, ochre = mix(P.reliefYellow, mud, 0.45), white = P.limewashNile;
    yard(b, -X, X, -Z, Z, EARTH);

    // ---- the outer wall, with the porch in it
    const g = 1.5, gx = -7;
    mudWall(b, -X, -Z, X, -Z, 3.4, 1.0, mud);
    mudWall(b, -X, -Z, -X, Z - 1.9, 3.4, 1.0, mud);
    mudWall(b, X, -Z, X, Z - 1.9, 3.4, 1.0, mud);
    mudWall(b, -X, Z - 2.4, gx - g, Z - 2.4, 3.6, 1.0, mud);
    mudWall(b, gx + g, Z - 2.4, 10.4, Z - 2.4, 3.6, 1.0, mud);
    mudWall(b, 13.4, Z - 2.4, X, Z - 2.4, 3.6, 1.0, mud);
    // porch: side walls, a roof, two columns between them
    b.sym((s) => { b.batterWall(0.9, 3.7, 3.0, white, { at: [gx + s * 3.6, 0, Z - 1.3], batter: 0.02, jitter: false }); b.collider(0.9, 3, { at: [gx + s * 3.6, 0, Z - 1.3] }); });
    b.box(8.0, 0.34, 3.4, mud, { at: [gx, 3.74, Z - 1.3], jitter: false });
    b.box(8.0, 0.24, 0.3, P.palmLog, { at: [gx, 3.52, Z + 0.1], jitter: false });
    b.box(8.2, 0.5, 0.35, white, { at: [gx, 4.0, Z + 0.25], jitter: false });
    b.sym((s) => {
      b.cyl(0.52, 0.18, P.thebanLimestone, { at: [gx + s * 1.25, 0, Z - 0.1], segs: 10 });
      b.egyptColumn(0.2, 3.36, P.reliefRed, { at: [gx + s * 1.25, 0.16, Z - 0.1], form: 'lotus', low: true, base: false, capColor: P.reliefGreen });
    });
    b.box(g * 2, 1.0, 0.8, mud, { at: [gx, 2.6, Z - 2.4], jitter: false });
    b.box(1.3, 2.5, 0.12, P.cedarMast, { at: [gx - g + 0.1, 0, Z - 3.2], rotY: Math.PI / 2 - 0.3 });

    // ---- the court with its columns on the south side, looking north
    const PX0 = -X + 0.6, PX1 = SX - 0.4;
    b.box(PX1 - PX0, 0.2, 3.6, tint(mud, 0.03), { at: [(PX0 + PX1) / 2, 0, 5.3], jitter: false });
    for (const x of [-16.2, -12.9, -9.6, -4.4, -1.1, 2.2]) {
      b.cyl(0.46, 0.16, P.thebanLimestone, { at: [x, 0.2, 6.6], segs: 9 });
      b.egyptColumn(0.18, 3.2, P.reliefRed, { at: [x, 0.34, 6.6], form: 'polygonal', sides: 8, base: false, jitter: false });
    }
    b.box(PX1 - PX0, 0.3, 0.34, P.palmLog, { at: [(PX0 + PX1) / 2, 3.5, 6.6], jitter: false });
    b.box(PX1 - PX0, 0.3, 4.0, mud, { at: [(PX0 + PX1) / 2, 3.78, 5.2], jitter: false });
    b.box(PX1 - PX0, 0.4, 0.3, mud, { at: [(PX0 + PX1) / 2, 4.08, 7.05], jitter: false });
    // a basin and a tree in the court, mats for the scribes, jars
    b.box(2.6, 0.35, 1.8, P.thebanLimestone, { at: [-13.4, 0, 13], jitter: false });
    b.box(2.1, 0.05, 1.3, P.nileWater, { at: [-13.4, 0.32, 13], jitter: false });
    b.loose(() => {
      for (const x of [-14.4, -11.3, -2.8]) { mat(b, [x, 0.2, 5.2], 1.8, 1.2, P.reedMat); boxes(b, [[x + 0.4, 0.24, 5.2, 0.5, 0.22, 0.34]], P.cedarMast); }
    });
    jars(b, [[1.4, 0, 10.4], [2.2, 0, 10.6], [3.0, 0, 10.4], [3.6, 0, 11.2], [2.8, 0, 11.5]]);
    datePalm(b, 7.2, [1.6, 0, 15.6], { seed: 4 });

    // ---- the reception rooms: a hall with four columns between two side rooms. Open to view when studied
    const RZ0 = -6.4, RZ1 = 3.5;
    const cut = b.cutaway;
    mudBlock(b, -X + 0.8, -12.4, RZ0, RZ1, 3.9, mud);
    mudBlock(b, -1.7, SX - 0.4, RZ0, RZ1, 3.9, mud);
    // the middle hall is higher, with a row of vents under the roof
    mudBlock(b, -12.4, -1.7, RZ0, RZ1, 5.0, mud, cut ? { open: { t: 0.8, inner: ochre, floor: tint(mud, 0.05) }, parapet: 0.35 } : { parapet: 0.45 });
    if (cut) {
      boxes(b, [[-7, 0.05, RZ0 + 1.6, 3.0, 0.5, 1.5]], white);
      b.loose(() => b.box(0.8, 0.9, 0.7, P.cedarMast, { at: [-7, 0.55, RZ0 + 1.4], jitter: false }));
      panes(b, [{ x: -7, y: 0.06, z: RZ1 - 0.8, w: 1.7, h: 2.5, f: '-z' }], DARK);
      mat(b, [-7, 0.06, -1.2], 2.0, 4.4, mix(P.reedMat, P.reliefRed, 0.3));
      for (const x of [-9.4, -4.6]) for (const z of [-3.6, 0.4]) {
        b.cyl(0.42, 0.18, P.thebanLimestone, { at: [x, 0.05, z], segs: 9 });
        b.egyptColumn(0.19, 4.75, P.reliefRed, { at: [x, 0.2, z], form: 'polygonal', sides: 8, base: false, jitter: false });
      }
      for (const x of [-9.4, -4.6]) b.box(0.3, 0.26, RZ1 - RZ0 - 1.2, P.palmLog, { at: [x, 4.92, (RZ0 + RZ1) / 2], jitter: false });
      // painted dado
      panes(b, [{ x: -11.6, y: 0.06, z: (RZ0 + RZ1) / 2, w: 8, h: 0.9, f: '+x' }, { x: -7, y: 0.06, z: RZ0 + 0.8, w: 8.8, h: 0.9, f: '+z' }], P.reliefRed, { out: 0.03 });
    }
    // doors to the portico, painted walls behind the columns, high vents
    panes(b, [{ x: (PX0 + PX1) / 2, y: 0.2, z: RZ1, w: PX1 - PX0 - 0.6, h: 3.3, f: '+z' }], ochre, { out: 0.03 });
    panes(b, [{ x: -7, y: 0.2, z: RZ1, w: 2.4, h: 2.9, f: '+z' }], white, { out: 0.06 });
    panes(b, [{ x: -7, y: 0.2, z: RZ1, w: 1.6, h: 2.4, f: '+z' }], P.cedarMast, { out: 0.1 });
    panes(b, [-15.4, 1.6].map((x) => ({ x, y: 0.2, z: RZ1, w: 1.05, h: 2.0, f: '+z' as const })), DARK, { out: 0.09 });
    panes(b, [-10.8, -8.9, -5.1, -3.2].map((x) => ({ x, y: 4.45, z: RZ1 - 0.11, w: 0.7, h: 0.45, f: '+z' as const })), DARK, { out: 0.03 });
    panes(b, [-10.4, -7, -3.6].map((x) => ({ x, y: 4.3, z: RZ0 + 0.1, w: 0.6, h: 0.45, f: '-z' as const })), DARK, { out: 0.03 });
    panes(b, [{ x: -15.4, y: 0, z: RZ0, w: 1.0, h: 1.95, f: '-z' }], P.cedarMast, { out: 0.05 });
    // on the roofs: a stair, jars, drying reeds
    mudStair(b, [4.7, 0, RZ0 - 0.7], Math.PI / 2, 1.2, 4.3, 6.0, tint(mud, -0.03));
    jars(b, [[-16.8, 4.15, -4.6], [-16.0, 4.15, -4.9]], { r: 0.22, h: 0.65 });
    mat(b, [1.2, 4.16, -1.2], 2.2, 3, P.reedMat, 0.1);

    // ---- the stores: five vaults behind a lane, each with a sealed door
    const vx = -6.9, vz = -15.4, vw = 4.6;
    b.brickVault(vw, 9.6, 2.0, P.mudBrickEgypt, { at: [vx, 0, vz], n: 5, walls: 1.9, rings: 5, wallColor: mud, front: 'wall', back: 'wall', jitter: false });
    b.collider(vw * 5, 9.6, { at: [vx, 0, vz] });
    const vd = [0, 1, 2, 3, 4].map((i) => vx + (i - 2) * vw);
    panes(b, vd.map((x) => ({ x, y: 0, z: vz + 4.8, w: 1.5, h: 2.2, f: '+z' as const })), white, { out: 0.03 });
    panes(b, vd.map((x) => ({ x, y: 0, z: vz + 4.8, w: 1.0, h: 1.8, f: '+z' as const })), P.cedarMast, { out: 0.08 });
    boxes(b, vd.map((x): Bx => [x, 0.95, vz + 4.92, 0.3, 0.24, 0.16]), P.nileMud);
    panes(b, vd.map((x) => ({ x, y: 2.7, z: vz - 4.8, w: 0.5, h: 0.4, f: '-z' as const })), DARK);
    jars(b, [-17.4, -16.6, -12.6, -8.2].map((x): Vec3 => [x, 0, -9.9]), { r: 0.34, h: 1.0 });
    donkey(b, [-3.4, 0, -8.6], 1.45, { panniers: true });

    // ---- the chapels: two small shrines side by side behind a shared forecourt, each with a statue inside
    mudWall(b, SX, -Z + 0.5, SX, Z - 2.9, 3.0, 0.8, mud);
    for (const [cx, k] of [[9.0, 0], [15.0, 1]] as const) {
      const w = 5.0, d = 7.4, z = 5.6;
      b.batterWall(w, 3.7, d, white, { at: [cx, 0, z], batter: 0.05, torus: true, cavetto: 0.5, jitter: false, door: { w: 1.25, h: 2.3, color: DARK, reveal: 0.9, frame: P.thebanLimestone, cavetto: false } });
      b.collider(w, d, { at: [cx, 0, z] });
      b.box(w - 0.6, 0.12, d - 0.6, tint(mud, 0.03), { at: [cx, 4.16, z], jitter: false });
      // the statue of the dead man, a plain seated block, just inside the door
      b.loose(() => boxes(b, [[cx, 0, z + d / 2 - 0.42, 0.5, 0.5, 0.42], [cx, 0.5, z + d / 2 - 0.5, 0.4, 0.55, 0.26], [cx, 1.05, z + d / 2 - 0.5, 0.24, 0.26, 0.22]], k ? P.greyGranite : P.thebanLimestone));
      // an offering table and two jars before it
      b.loose(() => b.box(1.0, 0.3, 0.7, P.thebanLimestone, { at: [cx, 0, z + d / 2 + 1.5] }));
      b.loose(() => boxes(b, [[cx - 0.2, 0.3, z + d / 2 + 1.5, 0.3, 0.12, 0.2], [cx + 0.22, 0.3, z + d / 2 + 1.4, 0.18, 0.2, 0.18]], P.wheatStubble));
      jars(b, [[cx + 1.3, 0, z + d / 2 + 0.5]], { r: 0.18, h: 0.6 });
    }
    // the decree
    b.lasting(() => b.box(0.95, 0.35, 0.6, P.thebanLimestone, { at: [12, 0, 12.0] }));
    b.lasting(() => b.panel(0.75, 1.65, P.thebanLimestone, { at: [12, 0.35, 12.0], shape: 'round', depth: 0.12 }));
    b.lasting(() => panes(b, [0.75, 0.95, 1.15, 1.35].map((y) => ({ x: 12, y, z: 12.12, w: 0.5, h: 0.07, f: '+z' as const })), tint(P.thebanLimestone, -0.25), { out: 0.02 }));
    // the gate of the chapels in the front wall
    b.sym((s) => b.batterWall(1.0, 4.0, 1.4, white, { at: [11.9 + s * 1.7, 0, Z - 2.4], batter: 0.03, jitter: false }));
    b.box(4.4, 0.4, 1.2, P.thebanLimestone, { at: [11.9, 3.5, Z - 2.4], jitter: false });

    // ---- behind them the kitchens: ovens, two round grain bins, a servants' room, an awning
    mudWall(b, SX + 0.4, 0.8, X - 0.5, 0.8, 2.8, 0.7, mud);
    mudBlock(b, 12.6, X - 0.6, -19.8, -13.6, 2.8, mud);
    panes(b, [{ x: 14.2, y: 0, z: -13.6, w: 0.95, h: 1.85, f: '+z' }, { x: 17, y: 1.7, z: -13.65, w: 0.5, h: 0.4, f: '+z' }], DARK, { out: 0.06 });
    for (const [x, z] of [[8.6, -16.9], [8.6, -12.2]]) { b.silo(1.95, 3.7, P.mudBrickPale, { at: [x, 0, z], rotY: 1.2, segs: 10 }); b.collider(3.4, 3.4, { at: [x, 0, z] }); }
    for (const x of [13.2, 14.9, 16.6]) oven(b, [x, 0, -0.6], Math.PI, 0.62);
    b.loose(() => posts(b, [[12.2, -6.4], [17.6, -6.4], [12.2, -3.4], [17.6, -3.4]].map(([x, z]) => ({ at: [x, 0, z] as Vec3, r: 0.09, h: 2.3 })), P.palmLog, 5));
    b.loose(() => b.box(6.2, 0.14, 3.6, P.reedMat, { at: [14.9, 2.3, -4.9], jitter: false }));
    boxes(b, [[14.9, 0, -5, 3.4, 0.4, 1.0]], mud);
    jars(b, [[8.0, 0, -1.2], [8.9, 0, -1.0], [9.8, 0, -1.2], [8.4, 0, -2.1], [9.4, 0, -2.1]], { r: 0.36, h: 1.05 });

    torch(b, [-9.9, 0, 18.0]);
    torch(b, [-4.1, 0, 18.0]);
    torch(b, [12, 0, 14.4], 1.2);
  },
};
