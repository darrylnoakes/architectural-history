import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { HX, PLAT, TRACKS, baggageCart, camelback, clock, lowPlatform, tracks, woodCoach } from './shared';

const X0 = -12; // the station runs from here...
const X1 = 8.5; // ...to here
const ZB = -2.6; // track side
const ZF = 3.4; // street side
const FL = PLAT.y; // floor level
// the great roof: one hipped slab of slate over the walls and far out over the platform
const RX0 = X0 - 2.4;
const RX1 = X1 + 2.4;
const RZ0 = -6.4; // over the platform, short of its edge
const RZ1 = ZF + 2.0;
const RY = 4.0; // the soffit and eaves
const RH = 4.8;
// the clock tower at the street corner
const TX = 5.4;
const TZ = ZF + 0.3;
const TW = 3.6;
const TH = 13.4; // top of the shaft
// the porte-cochère
const PX = -7.4;
const PD = 5.6;

type V3 = [number, number, number];

/** A heavy bracket under the soffit: a leg down the wall and a strut out to the roof. */
function bracket(b: Builder, p: (d: number, y: number) => V3, reach: number, color: number): void {
  b.beam(p(0.1, RY - 1.6), p(0.1, RY - 0.02), 0.22, 0.22, color);
  b.beam(p(0.1, RY - 0.12), p(reach, RY - 0.12), 0.22, 0.24, color);
  b.beam(p(0.1, RY - 1.4), p(reach * 0.7, RY - 0.12), 0.2, 0.2, color);
}

/** A round-arched window with a brownstone arch round its head. */
function archWindow(b: Builder, x: number, z: number, f: '+z' | '-z' | '+x' | '-x', w: number, h: number, stone: number, frame: number): void {
  const at: V3 = [x, FL + 0.95, z];
  b.panel(w + 0.5, h + 0.25, stone, { at: [at[0], at[1], at[2]], facing: f, shape: 'round', depth: 0.05 });
  b.window(w, h, { at, facing: f, shape: 'round', frame, bars: [1, 2], border: 0.08 });
}

export const victorianStation: BuildingDef = {
  id: 'victorian-station',
  name: 'Victorian railroad station',
  style: 'High Victorian, in the manner of Frank Furness',
  date: '1889',
  summary:
    'By the 1880s the railroads were rich and competing for passengers, and a growing town expected a proper station. This one is in the strong, rough manner of the Philadelphia architect Frank Furness, architect to the Philadelphia and Reading Railroad from the late 1870s to the mid-1880s and designer of about 130 of its stations and other buildings. ' +
    'A base of brownstone, walls of red brick and round arches carry a great hipped roof of slate that sweeps far out over the low platform on heavy brackets, and a clock tower marks the station from the end of the street. Freight now has a house of its own down the line; passengers arrive by carriage under the porte-cochère. ' +
    'At the platform stands a camelback locomotive: the wide firebox that let the Reading burn cheap anthracite waste would have blocked the view ahead from a cab behind it, so the engineer rides astride the boiler.',
  materials: ['red brick', 'brownstone', 'slate', 'cast iron', 'brick platform'],
  modelledOn:
    'The stations Frank Furness designed for the Philadelphia and Reading Railroad (late 1870s to the mid-1880s), and his clock-towered Baltimore and Ohio station in Philadelphia (1886 to 1888, demolished), in general terms; no single station is copied',
  revisions: [
    {
      year: 1961,
      note:
        'The last passenger train has gone. The Lehigh Valley Railroad ran its last passenger trains in February 1961, and the other lines through the valley gave theirs up over the next twenty years. Freight trains still pass, but the waiting room is locked.',
    },
    {
      year: 1985,
      note:
        'Saved from demolition, as several of the valley’s stations were from the 1970s on, the building is restored as offices and a restaurant, with tables under the great roof where passengers once waited.',
    },
  ],
  lookFor: [
    { label: 'Sweeping hipped roof', note: 'One great roof of slate covers the station and reaches four metres out over the platform on heavy brackets.', at: [-4.0, RY + 0.6, RZ0 + 0.6] },
    { label: 'Clock tower', note: 'A square brick tower with a clock on every face and a steep slate spire, so the station can be found from anywhere in town.', at: [TX, TH + 1.0, TZ + TW / 2 + 0.3] },
    { label: 'Porte-cochère', note: 'A roof on stout piers over the drive, where carriages and cabs set down passengers in the dry.', at: [PX, RY + 0.4, ZF + PD] },
    { label: 'Brick and brownstone', note: 'A base and arches of dark brownstone with red brick above: Furness liked strong colours and heavy, blunt shapes.', at: [-2.6, 1.0, ZF + 0.2] },
    { label: 'Camelback locomotive', note: 'The cab sits astride the middle of the boiler, because the very wide firebox for burning anthracite would block the engineer’s view from a cab behind it; the fireman works on an open deck at the back.', at: [-12.8, 4.4, TRACKS[0] + 1.6] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.03), mix(P.brickRed, P.brickDark, 0.3)]);
    const stone = P.brownstone;
    const trim = mix(P.doorGreen, P.black, 0.25);
    const frame = mix(P.cream, P.oak, 0.25);
    const slate = mix(P.slate, P.slateBlue, 0.3);
    const L = X1 - X0;
    const D = ZF - ZB;
    const xc = (X0 + X1) / 2;
    const zc = (ZF + ZB) / 2;
    const paver = mix(P.brickRed, P.paving, 0.45);

    // the drive and yard on the street side
    b.box(HX * 2, 0.04, 12 - ZF + 0.6, mix(P.tarmac, P.gravel, 0.5), { at: [0, 0, (12 + ZF - 0.6) / 2], jitter: false });

    // ------------------------------------------------ platform and tracks
    lowPlatform(b, -HX, HX, paver, stone);
    for (const s of [-1, 1]) {
      const x = s > 0 ? (X1 + HX) / 2 : (X0 - HX) / 2;
      const w = s > 0 ? HX - X1 : X0 + HX;
      b.box(w, FL, D, paver, { at: [x, 0, zc], jitter: false });
    }
    b.deck(HX * 2, D, FL, { at: [0, 0, zc] });
    tracks(b);

    // ------------------------------------------------ the walls
    b.box(L + 0.3, FL + 0.9, D + 0.3, stone, { at: [xc, 0, zc] });
    b.box(L, RY + 0.4 - FL - 0.9, D, brick, { at: [xc, FL + 0.9, zc] });
    b.box(L + 0.16, 0.18, D + 0.16, stone, { at: [xc, FL + 3.0, zc], jitter: false });
    b.collider(L, D, { at: [xc, 0, zc] });
    // street front: double doors under a transom, and pairs of round-arched windows
    for (const [z, f] of [[ZF, '+z'], [ZB, '-z']] as const) {
      for (const x of f === '+z' ? [-10.4, -9.0, -1.6, -0.2, 3.0] : [-10.4, -9.0, 0.0, 3.4]) archWindow(b, x, z, f, 1.0, 2.0, stone, frame);
      for (const x of [-5.4, 1.4]) {
        b.panel(1.9, 2.75, stone, { at: [x, FL, z], facing: f, shape: 'round', depth: 0.05 });
        b.panel(1.5, 2.3, trim, { at: [x, FL, z], facing: f, depth: 0.08 });
        b.window(1.5, 0.45, { at: [x, FL + 2.3, z], facing: f, frame, bars: [3, 1], border: 0.06 });
      }
    }
    for (const s of [-1, 1]) {
      const x = s > 0 ? X1 : X0;
      const f = s > 0 ? '+x' : '-x';
      for (const zz of [zc - 1.3, zc + 1.3]) archWindow(b, x, zz, f, 1.0, 2.0, stone, frame);
    }
    // the ticket agent's bay towards the track
    const bx = -3.4;
    b.box(3.2, FL + 0.9, 1.1, stone, { at: [bx, 0, ZB - 0.55] });
    b.box(3.0, RY - FL - 0.9, 1.0, brick, { at: [bx, FL + 0.9, ZB - 0.5] });
    b.window(2.2, 1.9, { at: [bx, FL + 1.0, ZB - 1.0], facing: '-z', frame, bars: [3, 2], border: 0.08 });
    b.sym((s) => b.window(0.6, 1.9, { at: [bx + s * 1.5, FL + 1.0, ZB - 0.5], facing: s > 0 ? '+x' : '-x', frame, bars: [1, 2], border: 0.07 }));
    b.panel(2.4, 0.35, P.white, { at: [bx, RY - 0.5, ZB - 1.0], facing: '-z', depth: 0.08 });
    b.panel(2.0, 0.12, P.black, { at: [bx, RY - 0.38, ZB - 0.94], facing: '-z', depth: 0.06 });

    // ------------------------------------------------ the great roof, dormers, chimneys, brackets
    const rw = RX1 - RX0;
    const rd = RZ1 - RZ0;
    const rxc = (RX0 + RX1) / 2;
    const rzc = (RZ0 + RZ1) / 2;
    b.hip(rw, rd, RH, slate, { at: [rxc, RY, rzc] });
    b.box(rw + 0.1, 0.3, rd + 0.1, trim, { at: [rxc, RY - 0.3, rzc], jitter: false }); // the fascia all round
    b.box(rw - rd + 0.4, 0.16, 0.3, P.castIron, { at: [rxc, RY + RH, rzc], jitter: false }); // iron cresting on the ridge
    for (let x = rxc - (rw - rd) / 2; x <= rxc + (rw - rd) / 2 + 0.01; x += 2.2) b.box(0.06, 0.4, 0.06, P.castIron, { at: [x, RY + RH + 0.1, rzc], jitter: false });
    const slope = RH / (rd / 2);
    for (const x of [-8.6, -2.0]) {
      const zd = ZF - 1.0;
      const yr = RY + (RZ1 - (zd + 0.9)) * slope;
      b.box(1.8, yr - RY + 1.4 - 1.2, 1.8, brick, { at: [x, RY + 1.2, zd] });
      b.window(1.0, 1.0, { at: [x, yr - 0.1, zd + 0.9], facing: '+z', frame, bars: [2, 2], border: 0.07 });
      b.hip(2.2, 2.2, 1.0, slate, { at: [x, yr + 1.3, zd], overhang: 0.1 });
    }
    for (const x of [-6.0, 2.2]) b.chimney(0.9, 3.2, 0.7, brick, { at: [x, RY + RH - 1.6, zc - 0.8] });
    for (let x = X0 + 0.4; x <= X1 - 0.3; x += 3.35) {
      if (Math.abs(x - bx) > 1.9) bracket(b, (d, y) => [x, y, ZB - d], ZB - RZ0 - 0.2, trim);
      bracket(b, (d, y) => [x, y, ZF + d], RZ1 - ZF - 0.2, trim);
    }
    for (const zz of [zc - 2.0, zc + 2.0]) {
      bracket(b, (d, y) => [X0 - d, y, zz], X0 - RX0 - 0.2, trim);
      bracket(b, (d, y) => [X1 + d, y, zz], RX1 - X1 - 0.2, trim);
    }

    // ------------------------------------------------ the clock tower
    b.box(TW + 0.3, FL + 0.9, TW + 0.3, stone, { at: [TX, 0, TZ] });
    b.box(TW, TH - FL - 0.9, TW, brick, { at: [TX, FL + 0.9, TZ] });
    b.collider(TW, TW, { at: [TX, 0, TZ] });
    for (const y of [FL + 3.0, 9.4, TH - 0.3]) b.box(TW + 0.24, 0.3, TW + 0.24, stone, { at: [TX, y, TZ], jitter: false });
    // a tall slit window up the street face, and an arched belfry stage
    b.window(0.7, 3.2, { at: [TX, 5.6, TZ + TW / 2], facing: '+z', frame, bars: [1, 3], border: 0.07 });
    for (const [x, zz, f] of [[TX, TZ + TW / 2, '+z'], [TX, TZ - TW / 2, '-z'], [TX + TW / 2, TZ, '+x'], [TX - TW / 2, TZ, '-x']] as const) {
      for (const u of [-0.7, 0.7]) {
        const ox = f === '+z' || f === '-z' ? u : 0;
        const oz = f === '+x' || f === '-x' ? u : 0;
        b.panel(1.0, 2.2, stone, { at: [x + ox, 10.1, zz + oz], facing: f, shape: 'round', depth: 0.05 });
        b.panel(0.7, 1.95, P.windowDark, { at: [x + ox, 10.1, zz + oz], facing: f, shape: 'round', depth: 0.08 });
      }
    }
    // the clock stage, a little wider, with a face on each side
    const CW = TW + 0.6;
    b.box(CW, 2.6, CW, brick, { at: [TX, TH, TZ] });
    b.box(CW + 0.3, 0.3, CW + 0.3, stone, { at: [TX, TH + 2.6, TZ], jitter: false });
    clock(b, 1.7, [TX, TH + 0.45, TZ + CW / 2], { facing: '+z', rim: stone });
    clock(b, 1.7, [TX, TH + 0.45, TZ - CW / 2], { facing: '-z', rim: stone });
    clock(b, 1.7, [TX + CW / 2, TH + 0.45, TZ], { facing: '+x', rim: stone });
    clock(b, 1.7, [TX - CW / 2, TH + 0.45, TZ], { facing: '-x', rim: stone });
    b.hip(CW + 0.6, CW + 0.6, 5.4, slate, { at: [TX, TH + 2.9, TZ], ridge: 0, overhang: 0.2 });
    b.cyl(0.06, 1.6, P.castIron, { at: [TX, TH + 8.2, TZ], segs: 5 });
    b.sphere(0.18, P.gold, { at: [TX, TH + 8.6, TZ], segs: 6 });

    // ------------------------------------------------ the porte-cochère
    const pz = ZF + PD / 2;
    b.hip(6.4, PD + 0.6, 2.4, slate, { at: [PX, RY, ZF + PD / 2 + 0.3] });
    b.box(6.5, 0.3, PD + 0.7, trim, { at: [PX, RY - 0.3, ZF + PD / 2 + 0.3], jitter: false });
    b.sym((s) => {
      const x = PX + s * 2.7;
      b.box(0.8, 1.2, 0.8, stone, { at: [x, 0, ZF + PD - 0.3] });
      b.box(0.6, RY - 1.5, 0.6, brick, { at: [x, 1.2, ZF + PD - 0.3] });
      b.box(0.8, 0.3, 0.8, stone, { at: [x, RY - 0.3, ZF + PD - 0.3] });
      b.collider(0.8, 0.8, { at: [x, 0, ZF + PD - 0.3] });
      bracket(b, (d, y) => [x, y, ZF + PD - 0.3 - d], 1.4, trim);
    });
    b.box(4.0, 0.12, 2.0, stone, { at: [PX, 0, ZF + 1.0] }); // the carriage step
    void pz;

    shadeTree(b, 7.0, { kind: 'round', at: [-16.5, 0, 8.6], color: mix(P.leaf, P.leafDark, 0.3) });
    shadeTree(b, 6.0, { kind: 'round', at: [15.5, 0, 9.0], color: mix(P.leaf, P.leafDark, 0.3) });
    for (const x of [-1.0, 10.0]) {
      b.cyl(0.08, 3.6, P.castIron, { at: [x, 0, 9.6], segs: 6 });
      b.cyl(0.18, 0.5, P.windowLit, { at: [x, 3.6, 9.6], segs: 4, rTop: 0.26 });
    }

    // ------------------------------------------------ what changed later (built last)
    if (!b.since(1961)) {
      baggageCart(b, [-9.5, FL, -5.3], 0.1);
      baggageCart(b, [6.0, FL, -4.6], -0.2, false);
      const back = camelback(b, [-19.2, 0, TRACKS[0]]);
      const x0 = -19.2 + back + 0.4;
      woodCoach(b, x0 + 7.2, TRACKS[0], 14.4, mix(P.doorGreen, P.black, 0.3), { clerestory: true, trim: P.gold });
      woodCoach(b, x0 + 14.4 + 4.3, TRACKS[0], 7.6, mix(P.doorGreen, P.black, 0.3), { clerestory: true, trim: P.gold, baggage: true });
      b.collider(38.4, 3.0, { at: [0, 0, TRACKS[0]] });
    }
    if (b.since(1985)) {
      // tables on the platform under the roof, planters, a railing at the platform edge, cars in the yard
      for (const [x, zz] of [[-17.5, -4.2], [-15.0, -4.2], [-17.5, -5.9], [-15.0, -5.9], [12.5, -4.4], [15.0, -4.4]]) {
        b.cyl(0.45, 0.06, P.white, { at: [x, FL + 0.72, zz], segs: 8, jitter: false });
        b.cyl(0.05, 0.72, P.black, { at: [x, FL, zz], segs: 5, jitter: false });
        b.cyl(0.04, 2.0, P.white, { at: [x, FL + 0.78, zz], segs: 4, jitter: false });
        b.cone(1.1, 0.5, mix(P.doorGreen, P.white, 0.2), { at: [x, FL + 2.5, zz], segs: 8, jitter: false });
      }
      b.box(HX * 2 - 0.4, 0.06, 0.06, P.castIron, { at: [0, FL + 1.0, PLAT.edge + 0.5], jitter: false });
      for (let x = -HX + 0.4; x <= HX - 0.3; x += 2.0) b.box(0.06, 1.0, 0.06, P.castIron, { at: [x, FL, PLAT.edge + 0.5], jitter: false });
      for (const x of [-11.5, -3.4, 4.0]) {
        b.box(1.0, 0.6, 1.0, stone, { at: [x, 0, ZF + 1.0], jitter: false });
        shadeTree(b, 0.9, { kind: 'bush', at: [x, 0.6, ZF + 1.0], color: P.hedge });
      }
      car(b, 'modern', P.cladBlue, [11.5, 0.04, 7.4], Math.PI / 2);
      car(b, 'modern', mix(P.white, P.aluminium, 0.5), [15.0, 0.04, 7.4], Math.PI / 2);
      // the restaurant's sign on two posts by the drive
      b.sym((s) => b.box(0.12, 2.0, 0.12, P.castIron, { at: [3.0 + s * 1.3, 0, 9.4], jitter: false }));
      b.box(2.9, 0.8, 0.12, mix(P.doorGreen, P.black, 0.2), { at: [3.0, 1.2, 9.4], jitter: false });
      b.panel(2.3, 0.22, P.cream, { at: [3.0, 1.5, 9.46], facing: '+z', depth: 0.04, jitter: false });
    }
  },
};
