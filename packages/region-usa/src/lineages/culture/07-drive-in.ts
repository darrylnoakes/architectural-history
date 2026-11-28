import { P, car, mix, tint, type BuildingDef } from '@ah/kit';
import { addTris, letters, quad, railFence, type Pt } from './shared';

// Plan: the screen at the back (-Z) facing the road; ramps in arcs round a point under the screen,
// so that every car looks at it; the projection booth and snack bar in the middle; the box office
// and the sign at the road (+Z).
const L = 30.0; // half size of the lot (60 × 60)
const CZ = -27.0; // the centre the ramps are drawn round, under the screen
const SCREEN_Z = -26.0;
const FAN = 0.66; // half the angle of the fan of ramps (radians)
const ROWS = [13, 22, 31, 40]; // inner radius of each ramp, on the screen side
const RAMP = 6.0; // depth of a ramp
const CREST = 0.55; // height of its crest
const GAP = 0.15; // half angle of the gap left in the third ramp for the booth (radians)
const BOOTH_R = 33.6;

/** The cross-section of a ramp: a short steep face toward the screen, then a long slope down behind. */
function rampProfile(r: number): Pt[] {
  return [[r, 0.02], [r + 0.6, CREST], [r + 1.2, CREST - 0.05], [r + RAMP, 0.02]];
}

export const driveIn: BuildingDef = {
  id: 'drive-in',
  name: 'Drive-in movie theater',
  style: 'Postwar roadside',
  date: 'c. 1948',
  summary:
    'The first drive-in opened just outside Camden, New Jersey, in 1933, and the second, Shankweiler’s, the next year in a field outside Allentown; but the type took off only after the war, when families with a car, small children and little money for a babysitter filled thousands of them across the country. ' +
    'There is hardly a building at all: a tall screen at the back of a field, ramps laid out in arcs so that every car tips its nose up toward it, a post with a loudspeaker to hang on the car window at every space, and a low block in the middle for the projectors and the snack bar. ' +
    'The movie palace needed downtown land and two thousand seats under one roof; this needs only cheap land at the edge of town, a road and a sign that can be read from a moving car.',
  materials: ['gravel and turf ramps', 'timber and steel screen tower', 'concrete block', 'neon'],
  modelledOn:
    'Shankweiler’s Drive-In, Orefield, near Allentown: opened by Wilson Shankweiler on 15 April 1934 behind his hotel, the second drive-in in the country and now generally counted the oldest still operating. ' +
    'It got speaker posts in 1948 and a new screen and snack bar and projection booth after Hurricane Diane wrecked the old ones in 1955. The layout here is the generic postwar plan, not a survey of Shankweiler’s.',
  influences: ['roadside'],
  lookFor: [
    {
      label: 'Screen tower',
      note: 'A great white board on a braced frame, tall enough to be seen over the cars in the back row; its back is a blank wall to the field behind.',
      at: [8, 12, SCREEN_Z + 0.4],
    },
    {
      label: 'Ramps',
      note: 'Each row of parking is a low mound laid in an arc round the screen: a car pulls up on to the crest and sits nose up, so the people inside see over the car in front.',
      at: [-17, CREST + 0.3, CZ + ROWS[2] * Math.cos(0.55) + 0.5],
    },
    {
      label: 'Speaker posts',
      note: 'Between every two spaces a post carries a pair of loudspeakers on cords, one to hang inside each car’s window. Shankweiler’s got them in 1948.',
      at: [ROWS[1] * Math.sin(0.12), 1.5, CZ + ROWS[1] * Math.cos(0.12) + 0.9],
    },
    {
      label: 'Projection booth and snack bar',
      note: 'One low block does both jobs: the projectors throw the picture over the cars from the windows facing the screen, and the snack bar sells popcorn and hot dogs from the other side.',
      at: [0, 4.6, CZ + BOOTH_R - 3.2],
    },
    {
      label: 'Neon sign',
      note: 'A tall sign at the road, lit in red and blue, with an arrow: it has to be read in a few seconds from a passing car.',
      at: [-21, 8.0, L - 3.0],
    },
  ],
  build(b) {
    const gravel = tint(P.gravel, b.range(-0.03, 0.02));
    const turf = tint(P.grassDry, b.range(-0.03, 0.02));
    const screenWhite = tint(P.white, -0.02);
    const frame = b.pick([tint(P.shutterGreen, 0.06), tint(P.clapboardGrey, -0.1), tint(P.doorBlue, 0.1)]);
    const block = tint(P.cream, -0.03);
    const neon = P.neonRed;
    const neon2 = P.neonBlue;
    const wood = tint(P.oakSilver, -0.08);
    const pipe = tint(P.steel, -0.05);

    // ------------------------------------------------ the lot: gravel, and the ramps in arcs
    b.box(L * 2, 0.02, L * 2, gravel, { jitter: false });
    const ramp = (r: number, a0: number, a1: number) => {
      const prof = rampProfile(r);
      b.lathe(prof, turf, { at: [0, 0, CZ], start: a0, sweep: a1 - a0, segs: Math.max(3, Math.round((a1 - a0) * r / 3.2)) });
      // close the two ends of the mound
      const t: number[] = [];
      for (const a of [a0, a1]) {
        const p = prof.map(([rr, y]) => [rr * Math.sin(a), y, CZ + rr * Math.cos(a)] as [number, number, number]);
        const g0: [number, number, number] = [p[0][0], 0.02, p[0][2]];
        const g3: [number, number, number] = [p[3][0], 0.02, p[3][2]];
        quad(t, g0, p[1], p[2], g3);
      }
      addTris(b, t, tint(turf, -0.05));
    };
    ROWS.forEach((r, i) => {
      if (i === 2) {
        ramp(r, -FAN, -GAP);
        ramp(r, GAP, FAN);
      } else ramp(r, -FAN, FAN);
    });

    // ------------------------------------------------ speaker posts on the crests, and a few cars
    const postsOn = (r: number, a0: number, a1: number) => {
      const rr = r + 0.9;
      const n = Math.max(1, Math.round(((a1 - a0) * rr) / 5.6));
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        const x = rr * Math.sin(a);
        const z = CZ + rr * Math.cos(a);
        b.cyl(0.05, 1.1, pipe, { at: [x, CREST, z], segs: 4 });
        b.box(0.55, 0.3, 0.18, tint(P.iron, 0.1), { at: [x, CREST + 1.05, z], rotY: -a + Math.PI / 2 });
      }
    };
    ROWS.forEach((r, i) => {
      if (i === 2) {
        postsOn(r, -FAN + 0.04, -GAP - 0.03);
        postsOn(r, GAP + 0.03, FAN - 0.04);
      } else postsOn(r, -FAN + 0.04, FAN - 0.04);
    });
    // cars, nose up on the ramps toward the screen: a few early arrivals
    const tilt = Math.atan2(CREST, RAMP - 1.2);
    const colours = [P.doorBlue, tint(P.shutterGreen, 0.1), P.cream, P.doorRed, P.black, tint(P.clapboardGrey, -0.1), P.doorYellow];
    const spots: [number, number][] = [[0, 0.07], [0, -0.2], [1, 0.03], [1, 0.33], [1, -0.43], [2, -0.3], [3, 0.18], [3, -0.05]];
    spots.forEach(([row, a], i) => {
      if (b.variant > 0 && b.chance(0.3)) return;
      const r = ROWS[row] + 3.2;
      const y = CREST * (1 - (3.2 - 1.2) / (RAMP - 1.2)) - 0.12;
      b.group({ at: [r * Math.sin(a), y, CZ + r * Math.cos(a)], rotY: a + Math.PI, rot: [-tilt, 0, 0] }, () => {
        car(b, 'thirties', colours[i % colours.length], [0, 0, 0], 0);
      });
    });

    // ------------------------------------------------ the screen tower
    const sw = 26;
    const sh = 11;
    const sy = 5.5;
    b.box(sw, sh, 0.3, screenWhite, { at: [0, sy, SCREEN_Z] });
    b.box(sw + 1.2, 0.6, 1.0, frame, { at: [0, sy + sh, SCREEN_Z - 0.3] }); // the coping
    b.sym((s) => b.box(0.6, sy + sh, 1.0, frame, { at: [s * (sw / 2 + 0.3), 0, SCREEN_Z - 0.3] }));
    b.box(sw, sy, 0.5, frame, { at: [0, 0, SCREEN_Z - 0.3] }); // the boarded skirt under the screen
    for (let i = 0; i < 6; i++) b.box(sw, 0.06, 0.06, tint(frame, -0.08), { at: [0, 0.5 + i * 0.85, SCREEN_Z - 0.03] });
    b.box(sw + 1.0, sh + sy, 0.3, tint(frame, -0.05), { at: [0, 0, SCREEN_Z - 1.0] }); // the back, boarded
    // raking struts behind, holding it against the wind
    for (let i = 0; i < 6; i++) {
      const x = -sw / 2 + 1.5 + i * ((sw - 3) / 5);
      b.beam([x, sy + sh - 1.0, SCREEN_Z - 1.2], [x, 0.0, SCREEN_Z - 3.5], 0.25, 0.25, wood);
      b.beam([x, 6.0, SCREEN_Z - 1.2], [x, 0.0, SCREEN_Z - 2.6], 0.2, 0.2, wood);
    }
    // a playground in front of the screen for the children before dark
    b.group({ at: [-6, 0, SCREEN_Z + 4.5] }, () => {
      b.sym((s) => {
        b.beam([s * 2.0, 0, -0.9], [s * 2.0, 2.6, 0], 0.08, 0.08, pipe);
        b.beam([s * 2.0, 0, 0.9], [s * 2.0, 2.6, 0], 0.08, 0.08, pipe);
      });
      b.box(4.2, 0.1, 0.1, pipe, { at: [0, 2.6, 0] });
      for (const x of [-1.0, 1.0]) {
        b.box(0.03, 2.0, 0.03, pipe, { at: [x - 0.25, 0.5, 0] });
        b.box(0.03, 2.0, 0.03, pipe, { at: [x + 0.25, 0.5, 0] });
        b.box(0.6, 0.06, 0.25, P.cladRed, { at: [x, 0.5, 0] });
      }
    });
    b.group({ at: [5, 0, SCREEN_Z + 4.5] }, () => {
      b.box(0.8, 2.0, 0.8, pipe, { at: [0, 0, -1.6] });
      b.beam([0, 2.0, -1.2], [0, 0.05, 1.8], 0.7, 0.06, P.aluminium);
      b.beam([0, 0, -2.2], [0, 2.0, -1.4], 0.6, 0.08, pipe);
    });

    // ------------------------------------------------ the projection booth and snack bar
    const bz = CZ + BOOTH_R;
    b.group({ at: [0, 0, bz] }, () => {
      b.box(9.0, 3.4, 7.0, block, { at: [0, 0, 0] });
      b.box(9.6, 0.3, 7.6, tint(block, -0.1), { at: [0, 3.4, 0] });
      // the booth on the screen side, raised so the beam clears the cars
      b.box(4.4, 2.0, 3.0, block, { at: [0, 3.7, -1.8] });
      b.box(4.8, 0.25, 3.4, tint(block, -0.1), { at: [0, 5.7, -1.8] });
      for (const x of [-0.8, 0.8]) b.panel(0.5, 0.4, P.black, { at: [x, 4.6, -3.3], facing: '-z', depth: 0.06 });
      b.box(0.5, 1.2, 0.5, tint(P.steel, -0.1), { at: [1.6, 5.95, -1.2] }); // vent
      // the snack bar facing the cars behind
      b.box(7.0, 1.0, 0.08, mix(P.glass, P.windowLit, 0.4), { at: [0, 1.1, 3.5], mat: 'glass' });
      b.box(7.0, 1.1, 0.12, tint(block, -0.08), { at: [0, 0, 3.52] });
      b.box(9.6, 0.15, 1.8, neon2, { at: [0, 2.6, 4.2] }); // the awning
      letters(b, 'SNACK BAR', 0.5, neon, { at: [0, 2.85, 3.52], depth: 0.06 });
      b.sym((s) => b.panel(1.0, 2.1, tint(P.doorBlue, 0.15), { at: [s * 4.5, 0, 1.6], facing: s > 0 ? '+x' : '-x' })); // rest rooms
    });

    // ------------------------------------------------ the box office on the entrance lane, and the exit
    b.box(5.0, 0.03, 12.0, tint(gravel, -0.06), { at: [9, 0.02, L - 6.0], jitter: false });
    b.box(5.0, 0.03, 12.0, tint(gravel, -0.06), { at: [-9, 0.02, L - 6.0], jitter: false });
    b.group({ at: [12.6, 0, L - 7.0] }, () => {
      b.box(2.2, 2.6, 2.6, block, { at: [0, 0, 0] });
      b.box(2.4, 0.9, 1.8, mix(P.glass, P.windowLit, 0.3), { at: [0, 1.2, 0], mat: 'glass' });
      b.box(6.2, 0.25, 4.0, neon2, { at: [-2.0, 2.8, 0] }); // canopy over the car stopping at the window
      b.box(0.15, 2.8, 0.15, pipe, { at: [-4.8, 0, 1.6] });
      b.box(0.15, 2.8, 0.15, pipe, { at: [-4.8, 0, -1.6] });
    });
    b.box(0.2, 1.0, 0.2, P.white, { at: [-6.5, 0, L - 4.0] });
    b.box(4.0, 0.12, 0.12, P.white, { at: [-8.5, 0.9, L - 4.0] }); // the exit barrier

    // ------------------------------------------------ the sign at the road
    b.group({ at: [-21, 0, L - 3.0] }, () => {
      b.box(0.4, 9.0, 0.4, pipe, { at: [-2.0, 0, 0] });
      b.box(0.4, 9.0, 0.4, pipe, { at: [2.0, 0, 0] });
      b.box(8.2, 3.6, 0.5, tint(P.white, -0.05), { at: [0, 5.4, 0] });
      b.box(8.4, 0.25, 0.6, neon2, { at: [0, 5.4, 0] });
      b.box(8.4, 0.25, 0.6, neon2, { at: [0, 8.75, 0] });
      for (const s of [1, -1]) {
        letters(b, 'DRIVE-IN', 1.1, neon, { at: [0, 7.0, s * 0.25], rotY: s > 0 ? 0 : Math.PI, depth: 0.08 });
        letters(b, 'THEATRE', 0.6, neon2, { at: [0, 6.0, s * 0.25], rotY: s > 0 ? 0 : Math.PI, depth: 0.06 });
      }
      // the arrow pointing in, and a star on top
      b.extrude([[0, 0], [3.0, 0], [3.0, -0.5], [4.2, 0.35], [3.0, 1.2], [3.0, 0.7], [0, 0.7]], 0.3, neon, { at: [3.6, 4.0, 0.4] });
      const star: Pt[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = i % 2 ? 0.45 : 1.1;
        star.push([r * Math.sin(a), r * Math.cos(a)]);
      }
      b.extrude(star, 0.25, P.cladYellow, { at: [0, 10.2, 0] });
      b.box(0.15, 0.6, 0.15, pipe, { at: [0, 9.0, 0] });
    });

    // ------------------------------------------------ a rail fence round the field
    b.sym((s) => railFence(b, [s * (L - 0.4), L - 1], [s * (L - 0.4), -L + 0.4], 1.3, wood, { pitch: 5 }));
    railFence(b, [-L + 0.4, -L + 0.4], [L - 0.4, -L + 0.4], 1.3, wood, { pitch: 5 });
    railFence(b, [-L + 0.4, L - 1], [-12, L - 1], 1.3, wood, { pitch: 5 });
    railFence(b, [-6, L - 1], [6, L - 1], 1.3, wood, { pitch: 5 });
    railFence(b, [12, L - 1], [L - 0.4, L - 1], 1.3, wood, { pitch: 5 });

    // ------------------------------------------------ walk collisions: only the solid things; the field and ramps are open
    b.collider(sw + 1.2, 4.6, { at: [0, 0, SCREEN_Z - 2.0] });
    b.collider(9.0, 7.0, { at: [0, 0, bz] });
    b.collider(2.2, 2.6, { at: [12.6, 0, L - 7.0] });
    b.collider(4.4, 0.5, { at: [-21, 0, L - 3.0] });
  },
};
