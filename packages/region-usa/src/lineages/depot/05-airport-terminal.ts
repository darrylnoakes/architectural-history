import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { quad, soup, wallRects } from './shared';

/*
 * A stand-alone plot of 50 × 40 (x ±25, z ±20). The landside, with the road and the parking, is
 * +Z; the apron and the airfield are -Z.
 */
const ZT0 = 4.5; // airside face of the terminal
const ZT1 = 11.5; // landside face
const WX = 19; // the wings run out to x = ±WX
const CX = 6.5; // the central block is x = ±CX
const WH = 4.4; // wing parapet
const CHT = 8.2; // central block parapet
const CAB = { x: 0, z: 9.0 };
const PLANE = { x: 1.0, z: -5.7, rot: -Math.PI / 2 + 0.22 };

type Rect = [number, number, number, number];

/** A thin flat slab over a polygon in the local XZ plane, at height y (a wing, a tailplane). */
function slab(b: Builder, pts: [number, number, number][], t: number, color: number): void {
  // pts are [x, y, z]: the slab may tilt (dihedral)
  const out: number[] = [];
  const n = pts.length;
  const up = pts.map(([x, y, z]) => [x, y + t / 2, z]);
  const dn = pts.map(([x, y, z]) => [x, y - t / 2, z]);
  for (let i = 1; i < n - 1; i++) {
    out.push(...up[0], ...up[i], ...up[i + 1]);
    out.push(...dn[0], ...dn[i + 1], ...dn[i]);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(out, dn[i], dn[j], up[j], up[i]);
  }
  soup(b, out, color);
}

/**
 * A twin-engined airliner of the Douglas DC-3 kind, standing on its tail wheel: nose toward local +X,
 * the main wheels at the origin. About 19.7 m long with a span of 29 m.
 */
function dc3(b: Builder, livery: number): void {
  return b.loose(() => {
    const alu = mix(P.aluminium, P.white, 0.25);
    const dark = P.windowDark;
    const pitch = 0.12;
    const h = 2.5; // the fuselage axis above the main wheels
    b.group({ rot: [0, 0, pitch] }, () => {
      // the fuselage, turned on a lathe and laid along X, tail at x = -13
      b.group({ at: [-13.0, h, 0], rot: [0, 0, -Math.PI / 2] }, () => {
        b.lathe(
          [[0.05, 0], [0.32, 0.6], [0.75, 4.2], [1.12, 9.0], [1.18, 12.0], [1.16, 15.0], [1.0, 16.9], [0.62, 18.1], [0.08, 18.6]],
          alu,
          { segs: 12 },
        );
      });
      // a coloured cheat line and the row of cabin windows down each side
      for (const s of [-1, 1]) {
        b.box(12.5, 0.3, 0.04, livery, { at: [-3.4, h - 0.05, s * 1.17], jitter: false });
        const rects: Rect[] = [];
        for (let i = 0; i < 8; i++) rects.push([-7.6 + i * 1.05, h + 0.35, 0.45, 0.4]);
        wallRects(b, rects, dark, [0, 0, s * 1.15], s > 0 ? '+z' : '-z', 0.02);
        b.panel(0.75, 0.55, dark, { at: [4.0, h + 0.35, s * 0.86], facing: s > 0 ? 0.55 : Math.PI - 0.55, depth: 0.03 });
      }
      b.panel(0.9, 1.6, tint(alu, -0.12), { at: [-9.0, h - 0.9, -1.12], facing: '-z', depth: 0.03 }); // the passenger door, port side aft
      // the wings: a wide centre section, then tapering outer panels with dihedral
      const wy = h - 0.85;
      slab(b, [[1.6, wy, -3.6], [1.6, wy, 3.6], [-2.8, wy, 3.6], [-2.8, wy, -3.6]], 0.4, alu);
      for (const s of [-1, 1]) {
        slab(b, [[1.6, wy, s * 3.6], [0.6, wy + 0.9, s * 14.4], [-0.9, wy + 0.9, s * 14.4], [-2.8, wy, s * 3.6]], 0.26, alu);
        // engine nacelle, cowling and three-bladed propeller
        const nz = s * 2.95;
        b.log(0.62, 3.6, alu, { at: [1.6, wy - 0.45, nz], segs: 10 });
        b.log(0.68, 0.9, tint(alu, -0.08), { at: [4.7, wy - 0.5, nz], segs: 10 });
        b.sphere(0.25, P.black, { at: [5.3, wy + 0.18, nz], segs: 6 });
        for (let k = 0; k < 3; k++) {
          const a = k * ((2 * Math.PI) / 3) + 0.4;
          const ex = Math.cos(a) * 1.7;
          const ey = Math.sin(a) * 1.7;
          b.beam([5.35, wy + 0.18, nz], [5.35, wy + 0.18 + ey, nz + ex], 0.06, 0.22, P.black);
        }
        // tailplane
        slab(b, [[-11.0, h + 0.2, s * 0.4], [-11.6, h + 0.2, s * 4.3], [-12.7, h + 0.2, s * 4.3], [-13.0, h + 0.2, s * 0.4]], 0.14, alu);
      }
      // the fin and rudder, with the airline's colour
      b.extrude([[-10.6, 0], [-12.9, 2.9], [-13.6, 2.9], [-13.5, 0]], 0.16, alu, { at: [0, h + 0.4, 0] });
      b.extrude([[-12.75, 1.2], [-13.15, 2.85], [-13.6, 2.85], [-13.55, 1.2]], 0.2, livery, { at: [0, h + 0.4, 0], jitter: false });
    });
    // main wheels under the nacelles, and the tail wheel
    for (const s of [-1, 1]) {
      const nz = s * 2.95;
      b.log(0.62, 0.36, P.black, { at: [0.0, 0, nz], axis: 'z', segs: 10 });
      b.beam([0.0, 0.62, nz], [0.6, 1.5, nz], 0.16, 0.16, P.steel);
      b.beam([0.4, 0.62, nz], [1.6, 1.5, nz], 0.1, 0.1, P.steel);
    }
    b.log(0.22, 0.16, P.black, { at: [-12.6, 0, 0], axis: 'z', segs: 8 });
    b.beam([-12.6, 0.3, 0], [-12.4, 0.95, 0], 0.08, 0.08, P.steel);
  });
}

/** A low baggage cart with a few suitcases. */
function cart(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(2.2, 0.12, 1.3, P.steel, { at: [0, 0.4, 0] });
      for (const x of [-0.8, 0.8]) for (const s of [-1, 1]) b.log(0.2, 0.12, P.black, { at: [x, 0, s * 0.6], axis: 'z', segs: 6 });
      b.box(0.6, 0.45, 0.4, mix(P.oak, P.doorRed, 0.4), { at: [-0.6, 0.52, -0.2] });
      b.box(0.7, 0.4, 0.45, P.oakDark, { at: [0.2, 0.52, 0.25] });
      b.box(0.55, 0.35, 0.4, P.cream, { at: [0.75, 0.52, -0.2] });
      b.box(0.5, 0.35, 0.35, mix(P.doorBlue, P.white, 0.2), { at: [-0.5, 0.97, -0.2] });
    });
  });
}

export const airportTerminal: BuildingDef = {
  id: 'airport-terminal',
  name: 'Air terminal',
  style: 'Postwar modern, brick and glass',
  date: '1950',
  summary:
    'Airliners had been calling at the valley’s shared airport since before the war, and by 1948 TWA was flying from Allentown-Bethlehem-Easton to Newark and Pittsburgh. A new passenger terminal went up there from 1948 to 1950; this one, like most small-city terminals of its day, is a low building of brick and plate glass with a flat roof. ' +
    'Inside are a waiting room, a counter for each airline and a lunch counter; the roof is an observation deck, where families came out on Sunday afternoons to watch the planes; on top sits the glass cab from which the tower talks to pilots by radio. ' +
    'On the apron passengers walk out to a twin-engined airliner of the Douglas DC-3 kind, the plane that made airlines pay in the 1930s, carrying about two dozen people. The railroad had brought the valley the world in 1855; now the businessman flies, and within about ten years the passenger trains are going.',
  materials: ['buff brick', 'plate glass', 'steel', 'concrete apron'],
  modelledOn:
    'The passenger terminal of 1948 to 1950 at Allentown-Bethlehem-Easton Airport, in general terms only: the model is the typical small-city terminal of its day, not a copy',
  lookFor: [
    { label: 'Control cab', note: 'A glass room on the roof with a view all round the field, from which the controllers talk to pilots by radio and flash signal lamps.', at: [CAB.x, CHT + 4.6, CAB.z + 2.3] },
    { label: 'Observation deck', note: 'The flat roofs of the wings, railed in, where people paid a dime or nothing at all to watch the airliners come and go.', at: [-13.0, WH + 1.0, ZT0 + 0.4] },
    { label: 'DC-3 airliner', note: 'All-metal, with two radial engines and a tail wheel, so it sits nose up: the most widely used airliner in the world in the 1940s.', at: [PLANE.x - 2.0, 4.5, PLANE.z] },
    { label: 'Wind sock', note: 'A striped cloth cone on a mast that swings with the wind, so pilots can see which way to land.', at: [-21.5, 6.6, -16.0] },
    { label: 'Waiting room', note: 'A two-storey hall glazed towards the apron, so people can watch their plane being loaded.', at: [-3.0, 3.0, ZT0 - 0.3] },
  ],
  build(b) {
    const brick = b.pick([P.brickBuff, mix(P.brickBuff, P.brickYellow, 0.4), mix(P.brickBuff, P.brickRed, 0.25)]);
    const coping = P.concreteWhite;
    const steel = mix(P.castIron, P.doorGreen, 0.15);
    const glass = mix(P.glassDark, P.glass, 0.3);
    const apron = mix(P.concrete, P.concreteWhite, 0.3);

    // ------------------------------------------------ the ground: the apron, the landside drive and parking
    b.box(50, 0.05, 40, P.grass, { at: [0, 0, 0], jitter: false });
    b.box(50, 0.08, 24.5, apron, { at: [0, 0, -7.75], jitter: false });
    for (let x = -24; x < 25; x += 6) b.box(0.05, 0.005, 24.5, tint(apron, -0.07), { at: [x, 0.08, -7.75], jitter: false });
    b.box(1.6, 0.01, 24, P.cladYellow, { at: [0, 0.08, -8.0], jitter: false, rot: [0, 0.22, 0] });
    b.box(50, 0.06, 7.0, P.tarmac, { at: [0, 0, 16.5], jitter: false });
    b.box(40, 0.14, 1.6, P.concreteWhite, { at: [0, 0, ZT1 + 0.8], jitter: false }); // the sidewalk along the front
    for (let x = -18; x <= 18; x += 3) b.box(0.08, 0.005, 4.2, P.white, { at: [x, 0.06, 17.6], jitter: false });

    // ------------------------------------------------ the wings: one storey, the roofs an observation deck
    for (const s of [-1, 1]) {
      const x0 = s * CX;
      const x1 = s * WX;
      const wxc = (x0 + x1) / 2;
      const ww = Math.abs(x1 - x0);
      const d = ZT1 - ZT0;
      const zc = (ZT0 + ZT1) / 2;
      b.box(ww, WH, d, brick, { at: [wxc, 0, zc] });
      b.box(ww + 0.2, 0.3, d + 0.2, coping, { at: [wxc, WH - 0.3, zc], jitter: false });
      b.collider(ww, d, { at: [wxc, 0, zc] });
      // a long band of windows on each face, steel framed, with doors out to the apron
      for (const [z, f] of [[ZT1, '+z'], [ZT0, '-z']] as const) {
        const rects: Rect[] = [];
        const mull: Rect[] = [];
        const n = Math.round(ww / 1.6);
        for (let i = 0; i < n; i++) {
          const u = -ww / 2 + (i + 0.5) * (ww / n);
          rects.push([u, 1.0, ww / n - 0.18, 2.2]);
          mull.push([u, 1.0 + 1.5, ww / n - 0.18, 0.05]);
        }
        const at: [number, number, number] = [wxc, 0, z];
        wallRects(b, rects, glass, at, f, 0.04, 'glass');
        wallRects(b, mull, steel, at, f, 0.06);
        b.box(ww + 0.06, 0.1, 0.12, coping, { at: [wxc, 0.9, z + (f === '+z' ? 0.03 : -0.03)], jitter: false });
      }
      for (const dx of [3.2, 8.6]) b.panel(1.6, 2.3, steel, { at: [s * (CX + dx), 0, ZT0], facing: '-z', depth: 0.08 });
      // the end wall, and the railing round the deck
      wallRects(b, [[0, 1.0, 3.0, 2.2]], glass, [x1, 0, zc], s > 0 ? '+x' : '-x', 0.04, 'glass');
      const rail = (p0: [number, number], p1: [number, number]) => {
        b.box(Math.abs(p1[0] - p0[0]) + 0.06, 0.06, Math.abs(p1[1] - p0[1]) + 0.06, P.white, { at: [(p0[0] + p1[0]) / 2, WH + 1.0, (p0[1] + p1[1]) / 2], jitter: false });
        b.box(Math.abs(p1[0] - p0[0]) + 0.04, 0.04, Math.abs(p1[1] - p0[1]) + 0.04, P.white, { at: [(p0[0] + p1[0]) / 2, WH + 0.5, (p0[1] + p1[1]) / 2], jitter: false });
        const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const k = Math.max(1, Math.round(L / 2));
        for (let i = 0; i <= k; i++) b.box(0.06, 1.0, 0.06, P.white, { at: [p0[0] + ((p1[0] - p0[0]) * i) / k, WH, p0[1] + ((p1[1] - p0[1]) * i) / k], jitter: false });
      };
      rail([x0, ZT0 + 0.15], [x1 - s * 0.15, ZT0 + 0.15]);
      rail([x1 - s * 0.15, ZT0 + 0.15], [x1 - s * 0.15, ZT1 - 0.15]);
      b.box(ww - 0.2, 0.04, d - 0.4, mix(P.concrete, P.tarmac, 0.3), { at: [wxc, WH, zc], jitter: false }); // the deck surface
      b.deck(ww, d, WH + 0.04, { at: [wxc, 0, zc] });
    }
    // a few onlookers on the deck
    b.figure({ at: [-12.0, WH + 0.04, ZT0 + 0.8], color: P.doorRed });
    b.figure({ at: [-11.3, WH + 0.04, ZT0 + 0.9], color: P.cream });
    b.figure({ at: [9.5, WH + 0.04, ZT0 + 0.8], color: P.doorBlue });

    // ------------------------------------------------ the central block: the waiting hall, offices above
    const d = ZT1 - ZT0 + 1.0;
    const zc = (ZT0 - 1.0 + ZT1) / 2;
    b.box(CX * 2, CHT, d, brick, { at: [0, 0, zc] });
    b.box(CX * 2 + 0.3, 0.35, d + 0.3, coping, { at: [0, CHT - 0.35, zc], jitter: false });
    b.collider(CX * 2, d, { at: [0, 0, zc] });
    // the airside: a wall of glass two storeys high between slim piers
    const za = ZT0 - 1.0;
    const piers = [-CX + 0.4, -3.6, -1.2, 1.2, 3.6, CX - 0.4];
    wallRects(b, [[0, 0.5, CX * 2 - 0.8, 6.4]], glass, [0, 0, za], '-z', 0.03, 'glass');
    for (const x of piers) b.box(0.3, 7.0, 0.3, coping, { at: [x, 0, za - 0.12], jitter: false });
    for (const y of [3.4]) b.box(CX * 2 - 0.8, 0.3, 0.3, coping, { at: [0, y, za - 0.12], jitter: false });
    b.box(4.0, 0.1, 2.0, coping, { at: [0, 2.8, za - 1.0] }); // a canopy over the doors to the apron
    b.panel(2.4, 2.5, steel, { at: [0, 0, za - 0.05], facing: '-z', depth: 0.1 });
    // the landside: the entrance under a flat canopy, the name over it, windows above
    b.box(9.0, 0.3, 3.2, coping, { at: [0, 3.2, ZT1 + 1.6] });
    b.sym((s) => b.cyl(0.12, 3.2, steel, { at: [s * 4.2, 0, ZT1 + 2.9], segs: 8 }));
    wallRects(b, [[0, 0.2, 6.0, 2.8]], glass, [0, 0, ZT1], '+z', 0.04, 'glass');
    wallRects(b, [-2.0, -1.0, 0, 1.0, 2.0].map((u) => [u, 0.2, 0.06, 2.8] as Rect), steel, [0, 0, ZT1], '+z', 0.06);
    b.panel(8.0, 0.8, steel, { at: [0, 3.9, ZT1], facing: '+z', depth: 0.06 });
    wallRects(b, [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map((u) => [u, 4.07, 0.7, 0.45] as Rect), P.white, [0, 0, ZT1], '+z', 0.1);
    const up: Rect[] = [];
    for (const u of [-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8]) up.push([u, 5.4, 1.2, 1.6]);
    wallRects(b, up, glass, [0, 0, ZT1], '+z', 0.04, 'glass');
    for (const s of [-1, 1]) wallRects(b, [[s * 0, 5.4, 4.0, 1.6]], glass, [s * CX, 0, zc], s > 0 ? '+x' : '-x', 0.04, 'glass');

    // ------------------------------------------------ the control tower: a short shaft and a glass cab
    b.box(3.4, 2.6, 3.4, brick, { at: [CAB.x, CHT, CAB.z] });
    b.box(4.6, 0.3, 4.6, coping, { at: [CAB.x, CHT + 2.6, CAB.z] });
    b.cyl(2.2, 0.5, steel, { at: [CAB.x, CHT + 2.9, CAB.z], segs: 8 });
    b.cyl(2.15, 2.1, mix(P.glass, P.glassGreen, 0.3), { at: [CAB.x, CHT + 3.4, CAB.z], segs: 8, rTop: 2.35, mat: 'glass' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      b.beam([CAB.x + Math.cos(a) * 2.18, CHT + 3.4, CAB.z + Math.sin(a) * 2.18], [CAB.x + Math.cos(a) * 2.38, CHT + 5.5, CAB.z + Math.sin(a) * 2.38], 0.1, 0.1, steel);
    }
    b.cyl(2.6, 0.3, steel, { at: [CAB.x, CHT + 5.5, CAB.z], segs: 8 });
    b.cyl(0.25, 0.4, P.cladRed, { at: [CAB.x, CHT + 5.8, CAB.z], segs: 6 }); // the rotating beacon
    b.cyl(0.04, 2.2, P.steel, { at: [CAB.x + 1.6, CHT + 5.8, CAB.z], segs: 4 }); // radio mast

    // ------------------------------------------------ on the apron: the airliner, carts, wind sock, flagpole
    b.group({ at: [PLANE.x, 0.08, PLANE.z], rotY: PLANE.rot }, () => dc3(b, P.cladRed));
    // the boarding stair at the rear door (on the plane's left, here towards +X)
    b.loose(() => {
      b.group({ at: [PLANE.x, 0.08, PLANE.z], rotY: PLANE.rot }, () => {
        b.stairs(0.9, 1.3, 1.6, 5, P.aluminium, { at: [-9.0, 0, -2.0], rotY: Math.PI });
      });
    });
    b.collider(4.0, 20.0, { at: [PLANE.x, 0, PLANE.z], rotY: PLANE.rot + Math.PI / 2 });
    cart(b, [8.0, 0.08, -5.0], 0.3);
    cart(b, [10.6, 0.08, -4.2], 0.3);
    b.loose(() => {
      b.group({ at: [13.4, 0.08, -3.4], rotY: 0.3 }, () => {
        b.box(1.8, 0.8, 1.2, P.cladYellow, { at: [0, 0.3, 0] });
        b.box(0.8, 0.6, 1.1, P.windowDark, { at: [-0.2, 1.1, 0] });
        for (const x of [-0.6, 0.6]) for (const s of [-1, 1]) b.log(0.28, 0.16, P.black, { at: [x, 0, s * 0.6], axis: 'z', segs: 6 });
      });
    });
    // the wind sock
    b.cyl(0.08, 6.0, P.white, { at: [-21.5, 0.08, -16.0], segs: 6 });
    b.loose(() => {
      b.group({ at: [-21.5, 5.6, -16.0], rotY: -0.4 }, () => {
        for (let i = 0; i < 4; i++) {
          const r0 = 0.45 - i * 0.07;
          b.group({ at: [0.1 + i * 0.6, 0, 0], rot: [0, 0, -Math.PI / 2 - 0.25] }, () => {
            b.cyl(r0, 0.6, i % 2 === 0 ? P.cladRed : P.white, { segs: 8, rTop: r0 - 0.07 });
          });
        }
      });
    });
    // apron floodlights, a flagpole and a fence at the ends of the building
    for (const x of [-23, 23]) {
      b.cyl(0.12, 9.0, P.steel, { at: [x, 0, 2.5], segs: 6 });
      b.box(1.2, 0.5, 0.4, P.steel, { at: [x, 9.0, 2.4] });
    }
    b.cyl(0.07, 10.0, P.white, { at: [-8.5, 0, 14.0], segs: 6 });
    b.loose(() => {
      b.box(1.8, 1.1, 0.03, P.doorBlue, { at: [-7.6, 8.7, 14.0] });
      b.box(1.8, 0.5, 0.035, P.cladRed, { at: [-7.6, 8.4, 14.0] });
    });
    for (const s of [-1, 1]) {
      b.box(5.8, 1.8, 0.03, mix(P.steel, P.white, 0.3), { at: [s * 22, 0.0, 8.0], jitter: false });
      b.collider(5.8, 0.2, { at: [s * 22, 0, 8.0] });
    }
    // parked cars of the late 1940s and a tree or two
    const carCols = [mix(P.doorBlue, P.black, 0.2), P.cream, mix(P.doorGreen, P.black, 0.1), P.black, mix(P.doorRed, P.oak, 0.3)];
    [-15, -12, 6, 9, 15].forEach((x, i) => car(b, 'thirties', carCols[i], [x, 0.06, 17.6], Math.PI));
    for (const x of [-22, 22]) b.tree(6.0, { kind: 'round', at: [x, 0, 12.5] });
  },
};

