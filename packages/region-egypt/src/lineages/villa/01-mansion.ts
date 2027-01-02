import * as THREE from 'three';
import { P, linspace, mix, tint, type BuildingDef } from '@ah/kit';
import { donkey } from '@ah/kit';
import { door, drying, flight, fuel, inset, logEnds, mudRange, mudWall, oilLamp, oven, pitTree, pots, rect, rim, slab, solid, vents } from './shared';

type V = [number, number, number];

export const mansion: BuildingDef = {
  id: 'mansion',
  name: 'Mansion of a state town',
  style: 'Middle Kingdom, mud brick',
  date: 'c. 1800 BC',
  summary:
    'The household of the mayor or of a senior official, who ran the town for the crown. From the street it is a blank wall with a single door and a porter beside it. A long passage leads past the offices to the main court, where a row of slim wooden columns stands on the south side: its porch faces north, away from the sun and into the wind. The floor of the court is paved in brick and falls gently to a small stone basin set flush in the middle. ' +
    'Behind the porch lie a columned hall and the master’s bedroom, and beside them a smaller court with columns on all four sides round a stone tank, from which more private rooms open. The servants have a court of their own. ' +
    'Luxury here is shade, space and grain. The nine bins of the granary could feed far more people than lived in the house, and officials paid workers in grain.',
  materials: ['mud brick and mud plaster', 'timber columns on stone bases', 'palm logs, reed mats and mud for roofs', 'limestone basin and door sills', 'red, yellow and black paint'],
  modelledOn:
    'The great houses of the planned town at Lahun, about 42 by 60 metres, dug by Flinders Petrie in 1889 and 1890: this model has their arrangement at about two thirds of their size. The two basins follow a new study of the mansions by Rosalind Frey and James Knudstad (2008), who found the paved floor sloping to a basin about 66 cm square in the large north court, and a court of twelve columns round a tank beside the master’s rooms. Nearer to this town, the mayor’s house at Wah-Sut (South Abydos), excavated by Josef Wegner’s team from 1994, was larger still and had a columned court, a planted court and a granary; the two trees here are borrowed from it. Only the lower walls survive at both, so heights, roofs and colours follow models and paintings from tombs.',
  lookFor: [
    { label: 'One door', note: 'The outer wall has a single street door. The porter’s lodge beside it has a small window on the way in, so nobody passes unseen.', at: [-9.35, 2.3, 19.9] },
    { label: 'North-facing porch', note: 'The colonnade stands on the south side of the court, so that it opens to the north: shade all day and the cool wind in the face.', at: [-1.4, 2.4, 0.2] },
    { label: 'Granary', note: 'Nine square bins stand in a block of three by three. They were filled from the roof through hatches, and emptied below.', at: [10, 4.4, 8.4] },
    { label: 'Sunken basin', note: 'A square limestone basin, level with the paving, which slopes to it from all four sides. It catches rain and the water used to wash and cool the court.', at: [-1.3, 0.4, 7.1] },
    { label: 'Court of twelve columns', note: 'Beside the master’s rooms a roof on twelve slim columns runs round a small open square. A limestone tank is let into the floor in the middle. Water had to be carried in, so it was a sign of servants.', at: [9.65, 0.5, -4.6] },
    { label: 'Columned hall', note: 'The reception hall stands higher than the rooms round it, on four painted columns, and takes its light from small openings under the roof.', at: [-1.4, 4.9, -3.75] },
    { label: 'Barrel vaults', note: 'Storerooms at the back are roofed with vaults of mud brick, which need no timber. Good wood was scarce and dear.', at: [-11.4, 3.5, -10.5] },
  ],
  build(b) {
    const mud = b.pick([P.mudPlasterNile, tint(P.mudPlasterNile, -0.02), mix(P.mudPlasterNile, P.mudBrickPale, 0.35)]);
    const white = mix(P.limewashNile, mud, 0.25), roof = mix(mud, P.mudBrickEgypt, 0.5), floor = mix(P.mudBrickPale, P.desertSand, 0.4);
    const red = P.reliefRed, X = 14.4, Z = 19.6;

    slab(b, rect(-X + 0.2, X - 0.2, -Z + 0.2, Z - 0.2), 0, 0.06, floor);

    // ---- the street side: one door, the porter's lodge, and stores behind the blank wall
    mudRange(b, rect(-X, -10.6, 14.6, Z), 3.6, mud, { roof });
    mudRange(b, rect(-8.1, X, 13.8, Z), 3.4, mud, { roof });
    b.box(2.5, 0.5, 1.3, P.palmLog, { at: [-9.35, 2.6, 18.9] });
    b.box(2.5, 0.9, 1.1, mud, { at: [-9.35, 3.0, 18.95] });
    b.sym((s) => b.box(0.34, 2.6, 1.3, P.thebanLimestone, { at: [-9.35 + s * 1.08, 0, 19.05] }));
    b.box(2.6, 0.3, 1.4, P.thebanLimestone, { at: [-9.35, 2.45, 19.05] });
    b.box(1.82, 2.45, 0.1, P.cedarMast, { at: [-9.35, 0, 18.7], jitter: false });
    b.collider(2.5, 0.4, { at: [-9.35, 0, 18.7] });
    b.box(2.6, 0.42, 0.7, mud, { at: [-12.2, 0, 19.85] }); // the bench at the door
    vents(b, [[-11.4, 1.5, 19.56]], '+z', 0.45, 0.5);
    vents(b, [[-3, 2.3, 19.55], [3, 2.3, 19.55], [9, 2.3, 19.55]], '+z', 0.4, 0.35);
    // the lodge is a room taller than the wall, so that the porter can sleep on its roof
    door(b, [-10.55, 0, 16.6], '+x', 0.9, 1.8, null);

    // ---- the passage and the offices along it
    mudRange(b, rect(-X, -10.6, 3.2, 14.6), 3.0, mud, { roof });
    for (const z of [12.8, 9.4, 6]) door(b, [-10.57, 0, z], '+x', 0.85, 1.8, white);
    mudWall(b, [-8.0, 13.8], [-8.0, 3.6], 0, 2.7, 0.5, mud, { collide: true });
    b.loose(() => {
      for (const z of [5.2, 8.6, 12]) b.box(0.5, 0.08, 0.36, P.reedMat, { at: [-10.2, 0.45, z] });
    });
    pots(b, [-10.2, 0.06, 10.8], 3);

    // ---- the main court, its sunken basin and two young trees
    const water = mix(P.nileWater, P.faienceBlue, 0.4);
    const basin = (x: number, z: number, w: number, lip: number, y: number) => {
      b.box(w + lip * 2, y, w + lip * 2, P.thebanLimestone, { at: [x, 0, z], jitter: false });
      b.box(w, 0.02, w, water, { at: [x, y, z], jitter: false });
    };
    // brick paving in four triangles, falling 15 cm to the basin
    {
      const x0 = -7.7, x1 = 5.2, z0 = 0.4, z1 = 13.75, y = 0.24, m: V = [-1.3, 0.09, 7.1], p: number[] = [];
      const c: V[] = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
      const put = (l: number[], color: number) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3));
        g.computeVertexNormals();
        b.add(g, color, { jitter: false });
      };
      c.forEach((q, i) => {
        const r = c[(i + 1) % 4], d: V = [q[0], 0, q[2]], e: V = [r[0], 0, r[2]];
        put([...q, ...r, ...m], tint(mix(P.mudBrickPale, floor, 0.4), [0.03, -0.015, 0.015, -0.03][i]));
        p.push(...d, ...e, ...r, ...d, ...r, ...q);
      });
      put(p, floor);
      basin(m[0], m[2], 0.8, 0.22, 0.13);
    }
    for (const [x, z] of [[-6.5, 10.2], [-6.5, 4.2]]) pitTree(b, [x, 0.2, z], 2.7, b.pick([P.leafDark, P.olive, P.leaf]));
    for (const x of [0.4, 3.8]) door(b, [x, 0, 13.77], '-z', 0.85, 1.8, white);

    // ---- the porch on the south side of the court: red columns, open to the north
    const cols = linspace(6, -6.6, 3.8);
    b.egyptColumn(0.15, 2.95, red, { at: [0, 0.2, -0.1], xs: cols, zs: [0], form: 'lotus', low: true, base: P.thebanLimestone, capColor: P.reliefGreen, bands: [P.reliefYellow] });
    slab(b, rect(-7.9, 5.3, -3.6, 0.4), 0, 0.2, white);
    b.box(13.2, 0.3, 0.32, P.cedarMast, { at: [-1.4, 3.15, -0.1] });
    logEnds(b, [-7.8, 3.45, 0.1], [5.0, 3.45, 0.1], 14, '+z');
    slab(b, rect(-8.0, 5.3, -3.6, 0.2), 3.55, 0.25, roof);
    rim(b, rect(-8.0, 5.3, -3.6, 0.2), 3.78, 0.35, mud, { skip: ['-z'] });

    // ---- the hall behind it, higher than everything else; its roof is lifted off to show the columns
    const hall = rect(-5.6, 2.8, -12.2, -3.6), hh = 4.7, t = 0.6;
    const wall = (x0: number, x1: number, z0: number, z1: number) => { slab(b, rect(x0, x1, z0, z1), 0, hh, mud); solid(b, rect(x0, x1, z0, z1)); };
    wall(hall.x0, -2.1, hall.z1 - t, hall.z1);
    wall(-0.7, hall.x1, hall.z1 - t, hall.z1);
    slab(b, rect(-2.1, -0.7, hall.z1 - t, hall.z1), 2.2, hh - 2.2, mud);
    wall(hall.x0, hall.x1, hall.z0, hall.z0 + t);
    wall(hall.x0, hall.x0 + t, hall.z0 + t, hall.z1 - t);
    wall(hall.x1 - t, hall.x1, hall.z0 + t, hall.z1 - t);
    // painted dado and door frame
    b.sym((s) => b.box(0.2, 2.35, 0.12, P.reliefYellow, { at: [-1.4 + s * 0.8, 0.2, -3.56] }));
    b.box(1.9, 0.24, 0.12, red, { at: [-1.4, 2.5, -3.56] });
    b.sym((s) => b.box(2.6, 0.75, 0.05, tint(red, 0.04), { at: [-1.4 + s * 2.55, 0.2, -3.57], jitter: false }));
    slab(b, inset(hall, t), 0, 0.2, white);
    const inner = inset(hall, t);
    slab(b, rect(inner.x0, inner.x1, inner.z0, inner.z0 + 0.04), 0.2, 0.9, red);
    slab(b, rect(inner.x0, inner.x1, inner.z0, inner.z0 + 0.04), 1.1, 0.12, P.reliefYellow);
    b.sym((s) => slab(b, s > 0 ? rect(inner.x1 - 0.04, inner.x1, inner.z0, inner.z1) : rect(inner.x0, inner.x0 + 0.04, inner.z0, inner.z1), 0.2, 0.9, red));
    b.egyptColumn(0.2, 4.0, red, { at: [-1.4, 0.2, -7.9], xs: [-1.5, 1.5], zs: [-1.6, 1.6], form: 'lotus', low: true, base: P.thebanLimestone, capColor: P.reliefGreen, bands: [P.reliefYellow] });
    b.box(1.7, 0.35, 0.9, P.thebanLimestone, { at: [-1.4, 0.2, -11.0] }); // the master's seat
    for (const [f, z] of [['+z', hall.z1], ['-z', hall.z0]] as const) vents(b, [[-3.9, 3.95, z], [-1.4, 3.95, z], [1.1, 3.95, z]], f, 0.6, 0.42, true);
    for (const z of [-9.8, -6]) vents(b, [[hall.x1, 3.95, z]], '+x', 0.6, 0.42, true), vents(b, [[hall.x0, 3.95, z]], '-x', 0.6, 0.42, true);
    if (!b.cutaway) {
      slab(b, hall, hh, 0.2, roof);
      rim(b, hall, hh + 0.18, 0.35, mud);
    }

    // ---- bedroom, dressing room and bath at the back
    mudRange(b, rect(-7.9, 5.3, -Z, -12.2), 3.3, mud, { roof });
    vents(b, [[-4, 2.4, -19.55], [1.5, 2.4, -19.55]], '-z', 0.4, 0.35);
    b.malqaf(1.5, 0.8, white, { at: [-4.4, 3.32, -16.4], kind: 'vent', facing: '+z' });
    drying(b, [1.8, 3.35, -16], 3, 2.2, mix(P.reliefRed, P.mudBrickEgypt, 0.6));
    mudRange(b, rect(-7.9, -5.6, -12.2, -3.6), 3.4, mud, { roof, skip: ['+x'] });
    mudRange(b, rect(2.8, 5.3, -12.2, -3.6), 3.4, mud, { roof, skip: ['-x'] });

    // ---- the granary: nine bins, three by three, with hatches in the roof
    const g = 2.8, gx = 10.0, gz = 8.4;
    b.batterWall(g * 3 + 0.4, 3.9, g * 3 + 0.4, tint(mud, -0.02), { at: [gx, 0, gz], batter: 0.02 });
    solid(b, rect(gx - 4.4, gx + 4.4, gz - 4.4, gz + 4.4));
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const open = b.cutaway && i === 1 && j >= 0;
      if (open) {
        b.loose(() => b.box(g - 0.5, 0.05, g - 0.5, j ? P.wheatRipe : tint(P.wheatStubble, 0.03), { at: [gx + i * g, 3.9, gz + j * g], jitter: false }));
      } else {
        b.box(g - 0.5, 0.16, g - 0.5, roof, { at: [gx + i * g, 3.9, gz + j * g] });
        b.box(0.75, 0.16, 0.75, P.cedarMast, { at: [gx + i * g, 4.05, gz + j * g] });
      }
    }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      b.box(g * 3 + 0.2, 0.35, 0.3, mud, { at: [gx, 3.88, gz + k * g], jitter: false });
      b.box(0.3, 0.35, g * 3 + 0.2, mud, { at: [gx + k * g, 3.88, gz], jitter: false });
    }
    for (const j of [-1, 0, 1]) b.panel(0.6, 0.7, P.cedarMast, { at: [gx - 4.39, 0.3, gz + j * g], facing: '-x', jitter: false });
    flight(b, [5.3, 0.05, 3.4], '+x', 1.0, 3.9, 6.6, mud, 14);

    // ---- the inner court beside the master's rooms: twelve columns round a tank, private rooms to the south
    mudWall(b, [5.3, 2.2], [X, 2.2], 0, 2.8, 0.5, mud, { collide: true });
    mudWall(b, [X - 0.25, 2.2], [X - 0.25, -11], 0, 3.2, 0.55, mud, { collide: true });
    mudWall(b, [X - 0.25, 13.8], [X - 0.25, 2.2], 0, 3.2, 0.55, mud, { collide: true });
    mudRange(b, rect(5.3, X, -Z, -10.6), 3.1, white, { roof });
    const cx = 9.65, cz = -4.6, us = [-3, -1, 1, 3];
    // the roof round the opening; in the cut-away the two sides nearest the eye are left off
    slab(b, rect(5.4, X - 0.5, -10.6, cz - 2.8), 2.75, 0.24, roof);
    slab(b, rect(5.4, cx - 2.8, cz - 2.8, 1.9), 2.75, 0.24, roof);
    if (!b.cutaway) {
      slab(b, rect(cx - 2.8, X - 0.5, cz + 2.8, 1.9), 2.75, 0.24, roof);
      slab(b, rect(cx + 2.8, X - 0.5, cz - 2.8, cz + 2.8), 2.75, 0.24, roof);
    }
    b.sym((s) => {
      b.box(6.5, 0.2, 0.22, P.cedarMast, { at: [cx, 2.57, cz + s * 3], jitter: false });
      b.box(0.22, 0.2, 5.8, P.cedarMast, { at: [cx + s * 3, 2.57, cz], jitter: false });
    });
    for (const u of us) for (const v of us) if (Math.abs(u) === 3 || Math.abs(v) === 3) {
      b.cyl(0.24, 0.12, P.thebanLimestone, { at: [cx + u, 0.05, cz + v], segs: 6, jitter: false });
      b.cyl(0.13, 2.1, red, { at: [cx + u, 0.15, cz + v], segs: 5, jitter: false });
      b.cyl(0.12, 0.34, P.reliefGreen, { at: [cx + u, 2.24, cz + v], rTop: 0.2, segs: 5, jitter: false });
    }
    basin(cx, cz, 1.0, 0.25, 0.14);
    door(b, [5.33, 0, -7.0], '+x', 0.85, 1.8, white);
    for (const x of [7.6, 12]) door(b, [x, 0, -10.62], '+z', 0.85, 1.8, red);
    pots(b, [12.2, 0.06, 0.6], 4);
    b.loose(() => b.box(0.7, 1.0, 0.7, P.reedMat, { at: [5.95, 0.05, -4.6] }));
    fuel(b, [12.4, 3.15, -17.4], 2, 1.6, 0.8);
    vents(b, [[8, 2.2, -19.55], [12, 2.2, -19.55]], '-z', 0.4, 0.35);

    // ---- the servants' court to the west, bakery and vaulted stores
    mudWall(b, [-X + 0.25, 3.2], [-X + 0.25, -6], 0, 3.2, 0.55, mud, { collide: true });
    b.brickVault(3.25, 13.4, 1.55, P.mudBrickPale, { at: [-11.15, 0, -12.9], n: 2, walls: 1.9, rings: 2, low: true, front: { kind: 'door', w: 0.85, h: 1.75 }, back: 'wall', wallColor: mud });
    solid(b, rect(-X, -7.9, -Z, -6.2));
    oven(b, [-13.2, 0.05, -1.2], '+x', 0.6);
    oven(b, [-13.2, 0.05, 0.7], '+x', 0.6);
    fuel(b, [-9.4, 0.05, -4.6], 1.6, 1.4, 1);
    pots(b, [-12.8, 0.05, -4.8], 6, 0.26);
    donkey(b, [-10.4, 0.05, -1.4], 0.7, { panniers: true });
    b.box(0.5, 0.25, 0.4, P.greyGranite, { at: [-11.6, 0.05, 1.8] }); // a grinding stone

    // ---- on the flat roofs: a mat shelter, grain and fuel
    b.loose(() => {
      for (const x of [1.4, 4.2]) for (const z of [15.6, 17.8]) b.box(0.1, 1.9, 0.1, P.palmLog, { at: [x, 3.42, z] });
      b.box(3.4, 0.1, 2.8, P.reedMat, { at: [2.8, 5.3, 16.7] });
    });
    drying(b, [8.6, 3.44, 16.7], 3.4, 2.2, P.wheatRipe);
    pots(b, [-6.8, 3.44, 17.2], 3);
    fuel(b, [-12.6, 3.05, 5.4], 1.8, 1.6, 0.9);
    flight(b, [-7.35, 0.05, 13.1], '+x', 1.0, 3.4, 5.6, mud, 13);

    oilLamp(b, [-0.5, 2.3, -3.4], 3, 0.2);
    oilLamp(b, [-8.4, 2.0, 18.4], 2.4);
    b.light([-1.4, 0.22, -7.9], 3.2, 0xffa850);
  },
};
