import * as THREE from 'three';
import { flatWindow } from '../../detail';
import { P, car, lamp, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { bays, lettering, lorry, trolleys } from './retail';

/**
 * A tiled skirt roof round a w × d rectangle: it slopes up from the eaves (overhang `ov`, at y0) to
 * an inner rectangle `inset` in from the walls at y1, then drops straight to the flat roof at yf.
 * What it hides is the flat roof of an ordinary shed.
 */
function skirt(b: Builder, w: number, d: number, ov: number, inset: number, y0: number, y1: number, yf: number, color: number, at: Vec3): void {
  const ring = (hx: number, hz: number, y: number): THREE.Vector3[] => [
    new THREE.Vector3(hx, y, hz),
    new THREE.Vector3(-hx, y, hz),
    new THREE.Vector3(-hx, y, -hz),
    new THREE.Vector3(hx, y, -hz),
  ];
  const outer = ring(w / 2 + ov, d / 2 + ov, y0);
  const top = ring(w / 2 - inset, d / 2 - inset, y1);
  const foot = ring(w / 2 - inset, d / 2 - inset, yf);
  const pos: number[] = [];
  const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, want: THREE.Vector3) => {
    const n = new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p));
    const list = n.dot(want) >= 0 ? [p, q, r] : [p, r, q];
    for (const v of list) pos.push(v.x, v.y, v.z);
  };
  const outward = (i: number): THREE.Vector3 => {
    const m = new THREE.Vector3().addVectors(outer[i], outer[(i + 1) % 4]).setY(0).normalize();
    return m;
  };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const o = outward(i);
    // the sloping tiles (normal up and out)
    const up = o.clone().add(new THREE.Vector3(0, 1.5, 0));
    tri(outer[i], outer[j], top[j], up);
    tri(outer[i], top[j], top[i], up);
    // the short drop to the hidden flat roof (normal inward)
    const inw = o.clone().negate();
    tri(top[i], top[j], foot[j], inw);
    tri(top[i], foot[j], foot[i], inw);
    // the soffit underneath (normal down)
    const down = new THREE.Vector3(0, -1, 0);
    tri(outer[i], outer[j], foot[j], down);
    tri(outer[i], foot[j], foot[i], down);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, color, { at });
}

export const superstore: BuildingDef = {
  id: 'superstore',
  name: 'Edge-of-town superstore',
  style: 'Neo-vernacular commercial',
  date: 'c. 1984',
  summary:
    'With most households now owning a car, the big grocery chains built superstores at the edge of town, where land was cheap and a week’s shopping could be wheeled straight to the boot: one floor of self-service selling space, usually more than 2,500 square metres, a free car park of several hundred spaces and often a petrol station. ' +
    'Inside it is a plain steel-framed shed, but planning committees wanted something that looked less like a factory, so the shed is wrapped in brick and a skirt of red tiles and broken up with gables like a group of farm barns, with a clock turret over the door. ' +
    'Shopping had left the market square for the car, and the town centre lost trade to stores like this; it was to win that trade back that the market pavilion of 2005 was built.',
  materials: ['steel frame', 'facing brick', 'clay or concrete roof tiles', 'aluminium glazing', 'tarmac'],
  lookFor: [
    { label: 'Tiled skirt roof', note: 'A steep fringe of red tiles round the edge; behind it, seen only from the air, lies the flat roof of an ordinary shed.', at: [-22.0, 7.0, -21.0] },
    { label: 'Barn gables', note: 'Gabled bays stand forward of the long front so that the store reads as a group of farm buildings rather than one great box.', at: [-25.5, 6.6, -0.9] },
    { label: 'Clock turret', note: 'A clock and a little lantern over the entrance, a borrowing from the market hall and the village school that gives the shed a front door.', at: [-9.0, 11.4, -0.1] },
    { label: 'Free car park', note: 'Rows of numbered bays, trolley shelters and lamp columns: the car park is as much the point as the shop.', at: [-18.0, 0.6, 16.4] },
    { label: 'Petrol station', note: 'A forecourt under a flat canopy, with a kiosk dressed in the same brick and tile as the store.', at: [21.0, 5.6, 16.2] },
  ],
  modelledOn:
    'The brick-and-tile superstores the big grocery chains built at the edges of English towns in the 1980s, as a type; the name on the sign is invented, and the store is far smaller than a real one',
  influences: ['american-postmodern'],
  build(b) {
    const brick = b.pick([mix(P.brickOrange, P.brickBuff, 0.35), P.brickBuff, mix(P.brickRed, P.brickOrange, 0.5)]);
    const brickD = tint(brick, -0.12);
    const plinth = P.brickBlue;
    const tile = tint(P.tileRed, -0.05);
    const timber = P.oakDark;
    const house = P.cladRed; // the chain's colour
    const glass = P.glassDark;

    // hall
    const X0 = -29;
    const X1 = 11;
    const Z0 = -24;
    const Z1 = -4;
    const W = X1 - X0;
    const D = Z1 - Z0;
    const cx = (X0 + X1) / 2;
    const cz = (Z0 + Z1) / 2;
    const E = 4.5; // eaves
    const INSET = 4.2;
    const TOP = 7.7;
    const FLAT = 7.1;

    // ---- ground: tarmac over the whole site, paving in front of the store
    b.box(60, 0.06, 50, P.tarmac, { jitter: false });
    b.box(W, 0.14, 6.5, P.paving, { at: [cx, 0, Z1 + 3.25], jitter: false });
    b.box(W + 1.0, 0.1, D + 1.0, P.concrete, { at: [cx, 0, cz - 0.5], jitter: false });

    // ---- the shed in its brick and tile dress
    b.box(W, E, D, brick, { at: [cx, 0, cz] });
    b.box(W + 0.06, 0.55, D + 0.06, plinth, { at: [cx, 0, cz] });
    b.box(W + 0.08, 0.3, D + 0.08, brickD, { at: [cx, E - 0.75, cz] });
    b.collider(W, D, { at: [cx, 0, cz] });
    // piers along the back and the ends
    for (let x = X0 + 2.5; x < X1 - 1; x += 5) b.box(0.7, E - 0.75, 0.3, brickD, { at: [x, 0, Z0 - 0.15] });
    for (const z of [Z0 + 5, Z0 + 10, Z0 + 15]) b.box(0.3, E - 0.75, 0.7, brickD, { at: [X0 - 0.15, 0, z] });
    // fire exits at the back
    for (const x of [X0 + 7.5, cx + 2.5, X1 - 7.5]) {
      b.panel(1.8, 2.2, P.doorGreen, { at: [x, 0.1, Z0], facing: '-z', depth: 0.06 });
      b.box(2.4, 0.12, 0.6, P.concrete, { at: [x, 2.45, Z0 - 0.3] });
    }
    b.panel(1.8, 2.2, P.doorGreen, { at: [X0, 0.1, cz + 3.5], facing: '-x', depth: 0.06 });
    // the skirt, the hidden flat roof inside it, rooflights and plant
    b.box(W - 2 * INSET, FLAT - E, D - 2 * INSET, P.asphalt, { at: [cx, E, cz] });
    skirt(b, W, D, 0.55, INSET, E - 0.4, TOP, FLAT, tile, [cx, 0, cz]);
    b.box(W + 1.14, 0.3, 0.12, P.white, { at: [cx, E - 0.6, Z0 - 0.6] });
    b.box(W + 1.14, 0.3, 0.12, P.white, { at: [cx, E - 0.6, Z1 + 0.6] });
    for (const s of [-1, 1]) b.box(0.12, 0.3, D + 1.14, P.white, { at: [s > 0 ? X1 + 0.6 : X0 - 0.6, E - 0.6, cz] });
    b.box(W - 2 * INSET - 0.2, 0.05, 0.2, tint(tile, -0.15), { at: [cx, TOP - 0.02, Z0 + INSET], jitter: false });
    for (const x of [-21, -15, -9, -3, 3]) for (const z of [-17.5, -13.5]) {
      b.pyramid(1.8, 1.4, 0.45, P.glass, { at: [x, FLAT, z], mat: 'glass' });
    }
    b.box(3.2, 1.3, 1.8, P.aluminium, { at: [-26 + INSET + 3, FLAT, -12] });
    b.box(1.6, 0.9, 1.6, P.aluminium, { at: [2.5, FLAT, -18.5] });

    // ---- the barn gables on the front
    const bay = (x: number, w: number, zf: number, rise: number) => {
      const zb = Z1 - INSET - 1.0;
      b.box(w, E, zf - Z1 + 0.2, brick, { at: [x, 0, (zf + Z1 - 0.2) / 2] });
      b.box(w + 0.06, 0.55, zf - Z1 + 0.26, plinth, { at: [x, 0, (zf + Z1 - 0.2) / 2] });
      b.box(w + 0.08, 0.3, zf - Z1 + 0.28, brickD, { at: [x, E - 0.75, (zf + Z1 - 0.2) / 2] });
      b.gable(w, zf - zb, rise, tile, { at: [x, E, (zf + zb) / 2], ridge: 'z', overhang: 0.45, wall: brick, thick: 0.2 });
      // white bargeboards on the front gable
      const half = w / 2 + 0.45;
      const drop = (0.45 * rise) / (w / 2);
      for (const s of [-1, 1]) {
        b.beam([x + s * half, E - drop, zf + 0.5], [x, E + rise + 0.2, zf + 0.5], 0.12, 0.35, P.white);
      }
      b.collider(w, zf - Z1, { at: [x, 0, (zf + Z1) / 2] });
    };
    // the two end barns
    const wx = X0 + 3.5;
    const ex = X1 - 3.5;
    const zEnd = -1.0;
    bay(wx, 7, zEnd, 4.0);
    bay(ex, 7, zEnd, 4.0);
    for (const x of [wx, ex]) {
      for (const dx of [-1.4, 1.4]) flatWindow(b, 1.5, 2.4, { at: [x + dx, 0.9, zEnd], facing: '+z', shape: 'round', bars: [2, 3] });
      b.panel(1.2, 1.2, P.windowDark, { at: [x, E + 1.1, zEnd], facing: '+z', shape: 'circle', depth: 0.08 });
      b.panel(1.4, 1.4, P.white, { at: [x, E + 1.0, zEnd], facing: '+z', shape: 'circle', depth: 0.04 });
    }
    // the entrance barn, wider and taller, its front all glass
    const LX = cx;
    const LW = 13;
    const LZ = 1.5;
    const LR = 5.0;
    bay(LX, LW, LZ, LR);
    b.box(LW - 1.6, 3.4, 0.12, glass, { at: [LX, 0.14, LZ + 0.02], mat: 'glass' });
    for (let i = 0; i <= 8; i++) b.box(0.1, 3.4, 0.18, P.aluminium, { at: [LX - (LW - 1.6) / 2 + (i * (LW - 1.6)) / 8, 0.14, LZ + 0.04] });
    b.box(LW - 1.6, 0.12, 0.18, P.aluminium, { at: [LX, 2.5, LZ + 0.04] });
    b.box(LW - 1.4, 0.2, 0.2, P.aluminium, { at: [LX, 3.5, LZ + 0.04] });
    for (const dx of [-3.6, 3.6]) b.panel(2.2, 2.3, P.glassDark, { at: [LX + dx, 0.14, LZ + 0.12], facing: '+z', depth: 0.03, mat: 'glass' });
    // a little porch over the doors
    for (const dx of [-3.6, 3.6]) {
      b.box(3.2, 0.25, 1.4, P.white, { at: [LX + dx, 2.75, LZ + 0.75] });
      b.box(3.2, 0.06, 1.3, P.windowLit, { at: [LX + dx, 2.72, LZ + 0.75], jitter: false });
    }
    // the store's name in the gable
    b.box(8.2, 1.5, 0.12, P.cream, { at: [LX, E + 0.35, LZ + 0.06] });
    lettering(b, 'FARTHINGS', 0.95, P.neonRed, [LX, E + 0.62, LZ + 0.12]);

    // the clock turret on the ridge over the entrance
    const tz = LZ - 2.3;
    const ridge = E + LR;
    const tt = ridge + 1.2; // top of the brick stage
    b.box(1.9, tt - (ridge - 1.4), 1.9, brick, { at: [LX, ridge - 1.4, tz] });
    b.box(2.1, 0.18, 2.1, P.white, { at: [LX, tt, tz] });
    const onFace = (f: '+z' | '-z' | '+x' | '-x', d: number, y: number, k = 0): Vec3 =>
      f === '+z' ? [LX + k, y, tz + d] : f === '-z' ? [LX - k, y, tz - d] : f === '+x' ? [LX + d, y, tz - k] : [LX - d, y, tz + k];
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      b.panel(1.24, 1.24, P.black, { at: onFace(f, 0.95, ridge - 0.07), facing: f, shape: 'circle', depth: 0.03 });
      b.panel(1.1, 1.1, P.white, { at: onFace(f, 0.95, ridge), facing: f, shape: 'circle', depth: 0.05 });
      b.panel(0.06, 0.4, P.black, { at: onFace(f, 0.99, ridge + 0.55), facing: f, depth: 0.06 });
      b.panel(0.3, 0.06, P.black, { at: onFace(f, 0.99, ridge + 0.53, 0.14), facing: f, depth: 0.06 });
    }
    b.box(1.3, 1.1, 1.3, P.white, { at: [LX, tt + 0.18, tz] });
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      b.panel(0.8, 0.8, P.timberBlack, { at: onFace(f, 0.65, tt + 0.33), facing: f, shape: 'round', depth: 0.04 });
    }
    b.pyramid(1.5, 1.5, 1.4, P.lead, { at: [LX, tt + 1.28, tz], overhang: 0.12 });
    b.cyl(0.03, 1.1, P.black, { at: [LX, tt + 2.6, tz], segs: 4 });
    // the weathervane: an arrow with a tail fin
    b.box(1.0, 0.05, 0.04, P.black, { at: [LX, tt + 3.4, tz] });
    b.box(0.3, 0.32, 0.03, P.black, { at: [LX - 0.4, tt + 3.32, tz] });
    b.cone(0.1, 0.2, P.black, { at: [LX + 0.55, tt + 3.425, tz], rot: [0, 0, -Math.PI / 2], segs: 4 });

    // ---- the covered way: tiled lean-tos on timber posts between the barns, with trolleys
    const span: [number, number][] = [
      [X0 + 7, LX - LW / 2],
      [LX + LW / 2, X1 - 7],
    ];
    for (const [a, c] of span) {
      const w = c - a;
      const m = (a + c) / 2;
      b.shed(w, 3.2, 1.15, tile, { at: [m, 3.2, Z1 + 1.6], high: '-z' });
      b.box(w, 0.3, 0.1, P.white, { at: [m, 3.0, Z1 + 3.2] });
      const n = Math.round(w / 3);
      for (let i = 0; i <= n; i++) {
        const x = a + 0.2 + (i * (w - 0.4)) / n;
        b.box(0.24, 3.0, 0.24, timber, { at: [x, 0.14, Z1 + 3.05] });
        b.collider(0.3, 0.3, { at: [x, 0, Z1 + 3.05] });
      }
      b.box(w - 0.2, 0.04, 0.6, P.windowLit, { at: [m, 3.18, Z1 + 1.2], jitter: false });
      for (let k = 0; k < 3; k++) trolleys(b, 7, [a + 1.0 + k * 0.7, 0.14, Z1 + 0.3], 0);
    }

    // ---- the car park
    const T = 0.06; // tarmac top
    const PX0 = -28.5;
    const PN = 15;
    const PP = 2.5;
    // the drive along the front, with a zebra to the doors
    for (let i = 0; i < 6; i++) b.box(3.0, 0.012, 0.5, P.white, { at: [LX, T, 3.0 + i * 1.0], jitter: false });
    // two rows of bays either side of a planted strip, and an aisle behind
    bays(b, PN, PX0, PP, 10.9, 4.8, T);
    bays(b, PN, PX0, PP, 17.2, 4.8, T);
    b.box(PN * PP, 0.2, 1.5, P.concrete, { at: [PX0 + (PN * PP) / 2, 0, 14.05] });
    b.box(PN * PP - 0.2, 0.06, 1.3, P.grass, { at: [PX0 + (PN * PP) / 2, 0.2, 14.05] });
    b.collider(PN * PP, 1.5, { at: [PX0 + (PN * PP) / 2, 0, 14.05] });
    for (const x of [-25.5, -15.5, -0.5]) b.tree(5.5, { at: [x, 0.26, 14.05], kind: 'round' });
    for (const [x, rot] of [[-20.5, Math.PI / 2], [-5.5, -Math.PI / 2], [6.5, -Math.PI / 2]] as [number, number][]) {
      lamp(b, 'modern', [x, 0.26, 14.05], rot);
    }
    // a trolley shelter in the far row
    {
      const x = PX0 + PP * 8.5;
      const z = 17.2;
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(0.08, 2.2, 0.08, P.steel, { at: [x + s * 1.0, T, z + t * 2.0] });
      b.box(2.4, 0.1, 4.6, house, { at: [x, 2.26, z] });
      trolleys(b, 9, [x - 0.4, T, z - 1.8], 0);
      trolleys(b, 8, [x + 0.4, T, z - 1.8], 0);
      b.collider(2.2, 4.2, { at: [x, 0, z] });
    }
    // cars of the 1980s
    const colours = [P.cladRed, P.white, P.doorBlue, P.cladGrey, P.cream, P.doorGreen, P.black, P.brickOrange];
    const taken = new Set<number>([8 + 100]);
    for (let i = 0; i < PN; i++) {
      for (const [row, z, rot] of [[0, 10.9, Math.PI], [1, 17.2, 0]] as [number, number, number][]) {
        if (taken.has(i + 100 * row)) continue;
        const near = row === 0 ? 0.4 : 0.2;
        if (!b.chance(near)) continue;
        car(b, 'modern', b.pick(colours), [PX0 + PP * (i + 0.5), T, z + b.range(-0.2, 0.2)], rot + b.range(-0.04, 0.04));
      }
    }
    // a verge with shrubs along the road edge
    b.box(39, 0.2, 1.6, P.grass, { at: [cx, 0, 24.2] });
    b.box(W - 1, 0.9, 0.9, P.hedge, { at: [cx, 0.2, 24.3] });

    // ---- the service yard to the east: a brick screen wall, a loading bay and a lorry
    const YW = 2.4;
    b.box(11, YW, 0.35, brick, { at: [X1 + 5.5, 0, -5.8] });
    b.box(11.1, 0.12, 0.45, brickD, { at: [X1 + 5.5, YW, -5.8] });
    b.box(1.0, YW, 0.35, brick, { at: [28.5, 0, -5.8] });
    b.box(0.35, YW, 18.2, brick, { at: [28.8, 0, -14.9] });
    b.box(0.45, 0.12, 18.3, brickD, { at: [28.8, YW, -14.9] });
    b.collider(11, 0.4, { at: [X1 + 5.5, 0, -5.8] });
    b.collider(0.4, 18.2, { at: [28.8, 0, -14.9] });
    b.box(17.4, 0.1, 17.8, P.concrete, { at: [X1 + 8.8, 0, -14.9], jitter: false });
    for (const z of [-16.5, -11]) {
      b.panel(3.0, 3.6, P.aluminium, { at: [X1, 0.3, z], facing: '+x', depth: 0.08 });
      for (let y = 0.7; y < 3.9; y += 0.6) b.panel(3.0, 0.04, tint(P.aluminium, -0.12), { at: [X1, y, z], facing: '+x', depth: 0.1 });
      b.box(0.6, 3.9, 3.6, P.black, { at: [X1 + 0.3, 0, z] });
      b.box(1.2, 0.18, 4.0, P.cladGrey, { at: [X1 + 0.6, 4.1, z] });
    }
    b.box(1.8, 1.2, 1.4, P.cladGreen, { at: [X1 + 1.2, 0.1, -22.3] }); // cardboard baler
    lorry(b, [X1 + 0.6 + 8, 0.1, -16.5], Math.PI / 2, P.cladWhite, house, house);
    b.collider(16, 2.6, { at: [X1 + 8.6, 0, -16.5] });

    // ---- the petrol station
    const PCX = 21;
    const PCZ = 12.5;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.cyl(0.18, 4.6, P.cladWhite, { at: [PCX + sx * 4.2, T, PCZ + sz * 2.8], segs: 8 });
      b.collider(0.4, 0.4, { at: [PCX + sx * 4.2, 0, PCZ + sz * 2.8] });
    }
    b.box(11, 0.9, 8, P.cladWhite, { at: [PCX, 4.6, PCZ] });
    b.box(11.06, 0.32, 8.06, house, { at: [PCX, 4.95, PCZ] });
    for (const x of [-2.8, 2.8]) for (const z of [-2, 2]) b.box(1.6, 0.03, 0.9, P.windowLit, { at: [PCX + x, 4.57, PCZ + z], jitter: false });
    for (const x of [-2, 2]) {
      b.box(0.9, 0.16, 5.2, P.concrete, { at: [PCX + x, T, PCZ] });
      for (const z of [-1.3, 1.3]) {
        b.box(0.55, 1.75, 0.8, P.cladWhite, { at: [PCX + x, 0.22, PCZ + z] });
        b.box(0.57, 0.3, 0.82, house, { at: [PCX + x, 1.7, PCZ + z] });
        for (const s of [-1, 1]) b.panel(0.36, 0.3, P.windowDark, { at: [PCX + x + s * 0.28, 1.15, PCZ + z], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
      }
      b.collider(0.9, 5.2, { at: [PCX + x, 0, PCZ] });
    }
    b.light([PCX, 0, PCZ], 7, 0xfff1d6);
    car(b, 'modern', b.pick(colours), [PCX - 3.6, T, PCZ + 0.4], 0);
    car(b, 'modern', b.pick(colours), [PCX + 0.0, T, PCZ - 0.6], Math.PI);
    // the kiosk, in the same brick and tile as the store
    {
      const kz = 3.6;
      b.box(7, 3.0, 3.4, brick, { at: [PCX, 0, kz] });
      b.box(7.06, 0.45, 3.46, plinth, { at: [PCX, 0, kz] });
      b.gable(7, 3.4, 1.6, tile, { at: [PCX, 3.0, kz], overhang: 0.4, wall: brick, thick: 0.15 });
      b.box(4.6, 2.2, 0.1, glass, { at: [PCX - 0.6, 0.45, kz + 1.72], mat: 'glass' });
      b.panel(1.0, 2.2, P.glassDark, { at: [PCX + 2.4, 0.1, kz + 1.7], facing: '+z', depth: 0.05, mat: 'glass' });
      b.box(5.8, 0.35, 0.08, house, { at: [PCX - 0.2, 2.62, kz + 1.72] });
      b.collider(7, 3.4, { at: [PCX, 0, kz] });
    }
    // the price sign by the road
    {
      const at: Vec3 = [27.4, T, 22.6];
      for (const s of [-1, 1]) b.box(0.18, 2.0, 0.18, P.steel, { at: [at[0] + s * 0.55, T, at[2]] });
      b.box(1.6, 3.0, 0.3, P.cladWhite, { at: [at[0], 2.0, at[2]] });
      b.box(1.62, 0.7, 0.32, house, { at: [at[0], 4.3, at[2]] });
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(1.2, 0.4, 0.04, P.windowLit, { at: [at[0], 2.3 + i * 0.6, at[2] + s * 0.16], jitter: false });
      b.collider(1.6, 0.4, { at });
    }
  },
};
