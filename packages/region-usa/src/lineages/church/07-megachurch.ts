import { P, tint, mix, car, lamp, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { latinCross, prism } from './shared';

// The auditorium is a fan opening toward the lobby (+Z) from a stage at the back (-Z).
const AUD: [number, number][] = [[-8, -24], [8, -24], [19, -9.5], [19, -6], [-19, -6], [-19, -9.5]];
const AUD_H = 12.5;
const FAN_C: [number, number] = [0, -27.5]; // centre the rows of seats are struck from
const FAN_A = 0.68; // half-angle of the fan of seats
const LOBBY_Z0 = -6;
const LOBBY_Z1 = 0.5;
const LOBBY_W = 40;
const LOBBY_H = 7.2;
const MAST: [number, number] = [16.5, 6.0];
const IZ = 13.6; // the planted island down the middle of the parking

/** A white parking stripe from (x, z) running `len` along Z. */
function stripes(b: Builder, x0: number, x1: number, z: number, len: number, step: number) {
  for (let x = x0; x <= x1 + 0.01; x += step) b.box(0.12, 0.02, len, P.white, { at: [x, 0.05, z], jitter: false });
}

export const megachurch: BuildingDef = {
  id: 'megachurch',
  name: 'Megachurch',
  style: 'Late twentieth-century commercial',
  date: '1996',
  summary:
    'The newest congregation belongs to no old denomination and meets out by the highway, where land is cheap and everyone arrives by car. ' +
    'Its builders borrowed from the shopping mall and the theater rather than from any church: a plain shed with no windows round an auditorium for three thousand, raked seats facing a stage with a band and giant video screens, a glass lobby with a café and a bookshop, and a parking lot bigger than the building. ' +
    'Nothing outside says church except a cross on a steel mast. The aim was to look familiar, not holy, to people who had never been to church: the opposite of the Gothic church and, in its plain room built for hearing, closer to the meeting house than it looks.',
  materials: ['steel frame', 'tilt-up concrete', 'synthetic stucco', 'glass curtain wall', 'asphalt'],
  modelledOn:
    'A generic megachurch of the 1990s, of the kind spread by Willow Creek Community Church, founded in 1975, whose building in South Barrington, Illinois, opened in 1981: the auditorium, lobby and parking are typical, not a portrait of any one church.',
  influences: ['shopping-mall'],
  lookFor: [
    { label: 'Auditorium', note: 'Rows of seats raked up in a fan round a stage, like a concert hall: everyone can see the band, the preacher and the screens.', at: [6, 3.2, -14] },
    { label: 'Video screens', note: 'Giant screens show the words of the songs and the preacher\'s face close up, so that the back row of three thousand feels near the front.', at: [-5.6, 8.0, -23.2] },
    { label: 'Glass lobby', note: 'A bright glass hall where people meet before and after the service, with a café and a bookshop, planned like the court of a mall.', at: [-12, LOBBY_H * 0.55, LOBBY_Z1 + 0.4] },
    { label: 'Cross on a mast', note: 'The one sign of a church on the outside, set up where drivers on the highway will see it, like the sign of a store.', at: [MAST[0] + 0.6, 22.5, MAST[1]] },
    { label: 'Parking lot', note: 'Larger than the building itself, because almost everyone drives here, often from twenty or thirty kilometres away.', at: [-13, 0.6, IZ + 5.2] },
  ],
  build(b) {
    const eifs = b.pick([mix(P.stucco, P.sand, 0.45), mix(P.stucco, P.pinkWash, 0.3), mix(P.concreteWhite, P.sand, 0.3)]);
    const stripe = b.pick([mix(P.cladBlue, P.copperGreen, 0.5), P.brickDark, mix(P.cladBlue, P.slate, 0.4)]);
    const glass = mix(P.glassDark, P.glass, 0.35);
    const frame = P.aluminium;
    const seat = b.pick([P.brickDark, mix(P.cladBlue, P.black, 0.35), mix(P.porphyry, P.cladRed, 0.3)]);

    // ---------------- the auditorium shell: a windowless fan of stucco-faced panels
    b.box(42, 0.02, 25, tint(P.concrete, 0.04), { at: [0, 0, -12], jitter: false });
    // walls drawn as thin slabs round the outline so the inside can be seen when the roof is off
    for (let i = 0; i < AUD.length; i++) {
      const [x0, z0] = AUD[i];
      const [x1, z1] = AUD[(i + 1) % AUD.length];
      if (z0 === -6 && z1 === -6) continue; // the lobby side is drawn with the lobby
      const len = Math.hypot(x1 - x0, z1 - z0);
      const rot = Math.atan2(x1 - x0, z1 - z0);
      const mid: [number, number, number] = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
      b.box(0.4, AUD_H, len + 0.3, eifs, { at: mid, rotY: rot });
      b.box(0.5, 0.9, len + 0.4, stripe, { at: [mid[0], AUD_H - 2.4, mid[2]], rotY: rot });
      b.box(0.5, 0.5, len + 0.4, tint(eifs, -0.06), { at: [mid[0], AUD_H, mid[2]], rotY: rot });
      // vertical joints of the tilt-up panels
      const n = Math.floor(len / 4.2);
      for (let j = 1; j <= n; j++) {
        const f = j / (n + 1);
        const px = x0 + (x1 - x0) * f;
        const pz = z0 + (z1 - z0) * f;
        const nx = (z1 - z0) / len;
        const nz = -(x1 - x0) / len;
        b.box(0.12, AUD_H - 0.1, 0.12, tint(eifs, -0.05), { at: [px + nx * 0.2, 0, pz + nz * 0.2], rotY: rot });
      }
    }
    b.box(38.4, AUD_H, 0.4, eifs, { at: [0, 0, -6.2] });
    b.box(38.6, 0.5, 0.5, tint(eifs, -0.06), { at: [0, AUD_H, -6.2] });
    if (!b.cutaway) {
      prism(b, AUD, AUD_H - 0.3, 0.3, mix(P.concrete, P.white, 0.3));
      // air-handling units on the roof
      for (const [x, z] of [[-6, -14], [5, -16], [0, -10]] as [number, number][]) {
        b.box(3.2, 1.5, 2.2, P.aluminium, { at: [x, AUD_H, z] });
        b.box(2.6, 0.3, 1.6, tint(P.aluminium, -0.1), { at: [x, AUD_H + 1.5, z] });
      }
    }

    // a service door and a loading door at the back, for the band's equipment
    b.panel(3.4, 3.6, P.aluminium, { at: [3.0, 0, -24.2], facing: '-z', depth: 0.06 });
    b.panel(1.0, 2.2, tint(eifs, -0.15), { at: [-2.5, 0, -24.2], facing: '-z', depth: 0.06 });
    b.box(4.4, 0.25, 0.7, tint(eifs, -0.06), { at: [3.0, 3.9, -24.55] });
    // ---------------- inside: raked rows of seats in a fan, a stage, screens and a lighting truss
    for (let i = 0; i < 11; i++) {
      const r0 = 7.5 + i * 1.3;
      const r1 = r0 + 1.3;
      const h = 0.25 + i * 0.32;
      const ang = Math.min(FAN_A, Math.asin(Math.min(1, 17.5 / r1)));
      b.lathe([[r0, 0], [r0, h], [r1, h], [r1, 0]], i % 2 ? seat : tint(seat, 0.05), { at: [FAN_C[0], 0, FAN_C[1]], start: -ang, sweep: ang * 2, segs: 10 });
    }
    // the aisles: two radial ramps of carpet
    for (const s of [1, -1]) {
      const a = s * 0.3;
      b.beam([FAN_C[0] + Math.sin(a) * 7.5, 0.3, FAN_C[1] + Math.cos(a) * 7.5], [FAN_C[0] + Math.sin(a) * 21.8, 3.75, FAN_C[1] + Math.cos(a) * 21.8], 1.1, 0.08, tint(P.slate, 0.1));
    }
    b.lathe([[5.0, 1.1], [6.8, 1.1], [6.8, 0], [5.0, 0]], tint(P.oakDark, 0.05), { at: [FAN_C[0], 0, FAN_C[1]], start: -0.7, sweep: 1.4, segs: 8 });
    b.box(15.6, 1.1, 3.4, tint(P.oakDark, 0.05), { at: [0, 0, -22.2] });
    // the band: a drum kit on a riser, keyboards, a pulpit of clear acrylic
    b.box(3.0, 0.5, 2.0, P.black, { at: [0, 1.1, -22.6] });
    b.cyl(0.45, 0.5, P.white, { at: [0, 1.6, -22.6], segs: 8 });
    b.box(1.6, 0.9, 0.5, P.black, { at: [-3.6, 1.1, -21.5] });
    b.box(0.6, 1.2, 0.4, mix(P.glass, P.white, 0.5), { at: [0, 1.1, -19.4], mat: 'glass' });
    // three screens on the back wall and a truss of lights over the stage
    for (const [x, w, y] of [[-5.6, 4.0, 6.2], [0, 6.0, 6.6], [5.6, 4.0, 6.2]] as [number, number, number][]) {
      b.box(w + 0.3, w * 0.6 + 0.3, 0.2, P.black, { at: [x, y, -23.6] });
      b.box(w, w * 0.6, 0.1, mix(P.neonBlue, P.white, 0.35), { at: [x, y + 0.15, -23.45], jitter: false });
    }
    b.beam([-9, 10.6, -19], [9, 10.6, -19], 0.5, 0.5, P.iron);
    for (let x = -8; x <= 8; x += 2) b.box(0.3, 0.4, 0.4, P.black, { at: [x, 10.0, -19] });
    b.beam([-6, 10.9, -12], [6, 10.9, -12], 0.4, 0.4, P.iron);

    // ---------------- the glass lobby across the front, with the porte-cochère
    const lz = (LOBBY_Z0 + LOBBY_Z1) / 2;
    const ld = LOBBY_Z1 - LOBBY_Z0;
    b.box(LOBBY_W, 0.6, ld, eifs, { at: [0, LOBBY_H - 0.6, lz] });
    b.box(LOBBY_W + 1.6, 0.5, ld + 1.6, tint(eifs, -0.04), { at: [0, LOBBY_H, lz + 0.4] });
    b.box(LOBBY_W, LOBBY_H - 0.6, 0.12, glass, { at: [0, 0, LOBBY_Z1 - 0.06], mat: 'glass' });
    for (const s of [1, -1]) {
      b.box(0.12, LOBBY_H - 0.6, ld - 0.2, glass, { at: [s * (LOBBY_W / 2 - 0.06), 0, lz], mat: 'glass' });
      b.box(1.0, LOBBY_H, 1.0, eifs, { at: [s * (LOBBY_W / 2 - 0.4), 0, LOBBY_Z1 - 0.4] });
    }
    for (let x = -LOBBY_W / 2 + 2; x < LOBBY_W / 2 - 1; x += 2.0) b.box(0.12, LOBBY_H - 0.6, 0.14, frame, { at: [x, 0, LOBBY_Z1], jitter: false });
    b.box(LOBBY_W, 0.12, 0.16, frame, { at: [0, 3.2, LOBBY_Z1], jitter: false });
    // inside the lobby: a café counter and a bookshop wall, seen through the glass
    b.box(6, 1.1, 1.2, tint(P.oak, 0.05), { at: [-11, 0, -3.5] });
    b.box(7, 2.4, 0.6, P.cladWhite, { at: [10.5, 0, -5.4] });
    // the porte-cochère: a canopy on four round columns over the drop-off
    b.box(14, 0.8, 7.5, tint(eifs, -0.04), { at: [0, 5.2, LOBBY_Z1 + 3.4] });
    b.box(14.2, 0.35, 7.7, stripe, { at: [0, 5.5, LOBBY_Z1 + 3.4] });
    b.extrude([[-7, 0], [7, 0], [0, 2.4]], 1.0, stripe, { at: [0, 6.0, LOBBY_Z1 + 6.6] });
    for (const sx of [-1, 1]) for (const sz of [0.6, 6.4]) b.cyl(0.32, 5.2, eifs, { at: [sx * 6.0, 0, LOBBY_Z1 + sz], segs: 8 });
    // the name on the fascia
    b.box(12, 1.0, 0.15, P.white, { at: [-12, LOBBY_H + 0.0, LOBBY_Z1 + 1.25], jitter: false });
    b.box(10.8, 0.5, 0.1, stripe, { at: [-12, LOBBY_H + 0.25, LOBBY_Z1 + 1.36], jitter: false });

    // ---------------- the cross on its steel mast by the entrance
    b.box(1.6, 0.6, 1.6, P.concrete, { at: [MAST[0], 0, MAST[1]] });
    b.cyl(0.32, 18.0, P.steel, { at: [MAST[0], 0.6, MAST[1]], rTop: 0.22, segs: 8 });
    latinCross(b, [MAST[0], 18.6, MAST[1]], 5.2, P.white, 0.36);

    // ---------------- the parking lot, larger than the building
    const pz0 = 1.0;
    const pz1 = 25.0;
    b.box(44, 0.04, pz1 - pz0, P.tarmac, { at: [0, 0, (pz0 + pz1) / 2], jitter: false });
    b.box(16, 0.05, 2.4, P.concrete, { at: [0, 0, LOBBY_Z1 + 7.9], jitter: false });
    // a double row of bays either side of the entrance drive, nose to nose across a planted island
    for (const s of [1, -1]) {
      stripes(b, s > 0 ? 4.6 : -21.6, s > 0 ? 21.6 : -4.6, IZ - 2.95, 4.9, 2.7);
      stripes(b, s > 0 ? 4.6 : -21.6, s > 0 ? 21.6 : -4.6, IZ + 2.95, 4.9, 2.7);
      b.box(17.4, 0.18, 1.0, P.concrete, { at: [s * 13.1, 0, IZ], jitter: false });
      b.box(17.0, 0.22, 0.7, P.grass, { at: [s * 13.1, 0, IZ], jitter: false });
      shadeTree(b, 6.5, { at: [s * 5.6, 0.2, IZ], kind: 'round' });
      shadeTree(b, 5.5, { at: [s * 19.8, 0.2, IZ], kind: 'round' });
      lamp(b, 'modern', [s * 13.1, 0.2, IZ], s > 0 ? Math.PI / 2 : -Math.PI / 2);
    }
    // a stop line and arrows on the drive
    b.box(5.6, 0.02, 0.3, P.white, { at: [0, 0.05, 21.0], jitter: false });
    // cars: a weekday, so only a few near the doors
    const cars: [number, number, number][] = [
      [-6.0, IZ - 2.95, 0], [-8.7, IZ - 2.95, 0], [-16.8, IZ - 2.95, 0], [7.3, IZ + 2.95, Math.PI], [10.0, IZ + 2.95, Math.PI],
      [-6.0, IZ + 2.95, Math.PI], [15.4, IZ - 2.95, 0], [-11.4, IZ + 2.95, Math.PI],
    ];
    const colours = [P.cladRed, P.white, P.doorBlue, P.aluminium, P.doorGreen, P.black, mix(P.sand, P.white, 0.3), P.cladGrey];
    for (const [i, [x, z, r]] of cars.entries()) car(b, 'modern', colours[(i + b.variant) % colours.length], [x, 0.04, z], r);
    // the sign by the road
    b.box(5.4, 0.9, 0.9, P.brickRed, { at: [-16.5, 0, 23.6] });
    b.box(5.0, 1.6, 0.4, P.white, { at: [-16.5, 0.9, 23.6] });
    b.box(4.4, 0.4, 0.45, stripe, { at: [-16.5, 1.85, 23.6] });
    // lawn strips at the sides of the building
    for (const s of [1, -1]) b.box(2.4, 0.03, 24, P.grass, { at: [s * 20.8, 0, -12], jitter: false });

    b.collider(38.8, 18.5, { at: [0, 0, -15] });
    b.collider(LOBBY_W, ld, { at: [0, 0, lz] });
    b.collider(1.6, 1.6, { at: [MAST[0], 0, MAST[1]] });
  },
};

