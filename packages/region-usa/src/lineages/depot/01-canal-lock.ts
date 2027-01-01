import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { flatPoly, mule, prism, type XZ } from './shared';

/*
 * The canal runs along X with its centre line at z = -3.5, twelve metres wide at the top where it
 * leaves the plot at x = ±20 (the site carries it on from there). Upstream (+X) the water stands at
 * y = -0.3 over a bed at -1.8; downstream (-X) at -1.2 over a bed at -2.4. Between them is the lock:
 * a stone chamber with walls drawn down to the bed and carried two to three metres back into the
 * bank, so that the slope of the dug ground is hidden under their tops.
 *
 * The lock itself is drawn in a frame of its own (`lockFrame`) whose origin is on the canal's centre
 * line and which is turned half round, so that in it upstream is -X and offsets across the canal are
 * plain z values (`z(o)`); positive offsets fall on the towpath side.
 */
const HXP = 20; // half the plot's width
const ZC = -3.5;
const TOP = 6; // half-width of the canal at the top of the bank
const CH = 3.3; // half-width of the chamber
const BACK = 6.3; // the back of the lock walls, buried in the bank
const UP = { water: -0.3, bed: -1.8 };
const DOWN = { water: -1.2, bed: -2.4 };
const XJ = -11; // where the upper and lower cuts meet, inside the upper sill
const XUG = -10; // hinge line of the upper gates
const XLG = 12; // hinge line of the lower gates
const MITRE = 1.2; // how far the meeting point of a pair of gates stands upstream of the hinges
const XW0 = -13.5; // the chamber faces run from here...
const XW1 = 14.5; // ...to here, then the wing walls splay out to the banks
const WING = 2.5;
const COPE = 0.2; // top of the coping

/** An offset across the canal, in the lock's frame. */
const z = (o: number) => o;

/** Build `fn` in the lock's frame: centred on the canal, turned half round so upstream is world +X. */
function lockFrame(b: Builder, fn: () => void): void {
  b.group({ at: [0, 0, ZC], rotY: Math.PI }, fn);
}

/**
 * One leaf of a pair of mitre gates, hinged at (hx, hz) and pointing at angle `rot` (a rotation about
 * Y: the leaf runs along the group's +X). The heel post carries the balance beam out behind it.
 */
function leaf(b: Builder, hx: number, hz: number, rot: number, L: number, y0: number, timber: number, beamShift = 0): void {
  const y1 = 0.55;
  const beamY = 0.78;
  b.group({ at: [hx, 0, hz], rotY: rot }, () => {
    b.box(L, y1 - y0, 0.3, timber, { at: [L / 2, y0, 0], jitter: false });
    for (const y of [y0 + 0.4, (y0 + y1) / 2, y1 - 0.25]) b.box(L, 0.16, 0.38, tint(timber, -0.08), { at: [L / 2, y, 0], jitter: false });
    b.beam([0.2, y0 + 0.4, 0.17], [L - 0.2, y1 - 0.2, 0.17], 0.14, 0.14, tint(timber, -0.12), { jitter: false });
    b.beam([0.2, y0 + 0.4, -0.17], [L - 0.2, y1 - 0.2, -0.17], 0.14, 0.14, tint(timber, -0.12), { jitter: false });
    // the paddle gear: a rack and a little winch post near the toe, to let water through the gate
    b.box(0.12, 0.7, 0.12, P.iron, { at: [L - 0.9, y1, 0.12], jitter: false });
    // a plank walk with a hand rail along the top
    b.box(L, 0.06, 0.5, tint(timber, 0.06), { at: [L / 2, y1, 0], jitter: false });
    for (const x of [0.4, L / 2, L - 0.3]) b.box(0.06, 0.9, 0.06, timber, { at: [x, y1, -0.22], jitter: false });
    b.box(L - 0.2, 0.06, 0.06, timber, { at: [L / 2, y1 + 0.88, -0.22], jitter: false });
    // heel post and balance beam
    b.box(0.36, beamY + 0.36 - y0, 0.36, tint(timber, -0.05), { at: [0, y0, 0], jitter: false });
    b.box(5.2, 0.34, 0.34, tint(timber, 0.04), { at: [-2.3, beamY, beamShift], jitter: false });
  });
}

/** A pair of mitre gates with hinges at x = hx, closed (meeting in a V upstream) or swung open against the walls. */
function gatePair(b: Builder, hx: number, y0: number, timber: number, open: boolean): void {
  const hinge = CH - 0.15;
  const L = Math.hypot(MITRE, hinge) + 0.05;
  for (const s of [-1, 1]) {
    if (open) leaf(b, hx, z(s * hinge), Math.PI, L, y0, timber, -s * 0.75);
    else leaf(b, hx, z(s * hinge), Math.atan2(s * hinge, -MITRE), L, y0, timber);
  }
}

/** A loaded coal boat in two sections, bow toward +X, floating at the downstream level. */
function coalBoat(b: Builder, x0: number): void {
  return b.loose(() => {
    const hull = mix(P.oakDark, P.black, 0.35);
    const wl = DOWN.water;
    const top = wl + 0.85;
    const bot = wl - 0.85;
    const W = 3.1;
    // stern section, with the cabin; bow section with a raked bow
    b.extrude([[x0, top], [x0 + 0.45, bot], [x0 + 9.2, bot], [x0 + 9.2, top]], W, hull, { at: [0, 0, 0], jitter: false });
    b.extrude([[x0 + 9.4, bot], [x0 + 17.9, bot], [x0 + 18.7, top], [x0 + 9.4, top]], W, hull, { at: [0, 0, 0], jitter: false });
    for (const [a, c] of [[x0, x0 + 9.2], [x0 + 9.4, x0 + 18.7]]) {
      b.box(c - a, 0.12, W + 0.1, mix(P.doorRed, P.oak, 0.3), { at: [(a + c) / 2, top - 0.12, 0], jitter: false });
    }
    const coal = 0x4a4a50;
    b.hip(6.4, 2.7, 1.0, coal, { at: [x0 + 5.6, top - 0.15, 0], ridge: 4.2 });
    b.hip(7.4, 2.7, 1.05, coal, { at: [x0 + 13.8, top - 0.15, 0], ridge: 5.0 });
    // the boatman's cabin at the stern, a stovepipe, the rudder and its long tiller
    b.box(1.9, 0.95, 2.7, mix(P.white, P.cream, 0.4), { at: [x0 + 1.3, top - 0.1, 0], jitter: false });
    b.gable(2.1, 2.9, 0.3, P.doorGreen, { at: [x0 + 1.3, top + 0.85, 0], ridge: 'x' });
    b.panel(0.5, 0.4, P.windowDark, { at: [x0 + 1.3, top + 0.3, 1.35], facing: '+z' });
    b.cyl(0.08, 0.7, P.black, { at: [x0 + 1.8, top + 1.0, -0.6], segs: 6 });
    b.box(0.12, 1.5, 0.9, hull, { at: [x0 - 0.2, bot + 0.2, 0], jitter: false });
    b.beam([x0 - 0.2, top + 0.2, 0], [x0 + 0.6, top + 0.9, 0], 0.08, 0.08, P.oak);
    // the towing post near the bow
    b.cyl(0.1, 1.3, P.oak, { at: [x0 + 16.6, top - 0.1, 0], segs: 6 });
  });
}

export const canalLock: BuildingDef = {
  id: 'canal-lock',
  name: 'Canal lock and lock-keeper’s house',
  style: 'Canal engineering, Federal-period stone',
  date: '1829',
  summary:
    'In 1829 Josiah White and Erskine Hazard’s Lehigh Coal and Navigation Company finished its canal down the Lehigh from the coal landings at Mauch Chunk to the Delaware at Easton, and boats of anthracite began to come down it; from 1832 the Delaware Canal carried them on to Philadelphia. ' +
    'Where the canal has to step down it passes through a lock: a stone chamber shut at each end by a pair of timber gates. A boat glides in, the gates close behind it, and paddles in the lower gates let the water out until it floats at the lower level. ' +
    'Mules on the towpath pull the boats; the lock-keeper lives beside his lock in a solid stone house, ready at any hour to swing the gates by leaning on their long balance beams.',
  materials: ['dressed stone', 'fieldstone', 'oak gates', 'cedar shingles'],
  modelledOn:
    'The locks of the Lehigh Canal (Lehigh Coal and Navigation Company, Josiah White and Erskine Hazard, 1829) and the stone lock-tender’s house of 1829 at Lock 44, Freemansburg, in general terms; the size and lift of the lock are simplified to meet the town’s canal',
  influences: ['coal-canal'],
  revisions: [
    {
      year: 1932,
      note:
        'Through traffic on the Lehigh Canal ended in the early 1930s: the Delaware Canal, the boats’ road on to Philadelphia, closed after the 1931 season, and the last coal loads came down the Lehigh in 1932. The railroads carried the coal, and the Depression took what was left. The lock stands idle with its lower gates left open and no boats waiting. A few stretches saw local boats until a flood in 1942 wrecked the canal for good.',
    },
  ],
  lookFor: [
    { label: 'Mitre gates', note: 'Each pair of timber gates meets in a shallow V pointing upstream, so the weight of the higher water presses them tight shut.', at: [-(XUG - MITRE), 1.1, ZC] },
    { label: 'Balance beam', note: 'The long timber arm on the heel of each gate: the lock-keeper leans his weight on it and walks it round to swing the gate.', at: [-(XUG + 1.2), 1.3, ZC + CH + 2.6] },
    { label: 'Lock chamber', note: 'Stone walls built down to the bed hold the boat while the water inside is let out to the lower level, or let in to raise it again.', at: [2.0, 0.4, ZC - CH] },
    { label: 'Snubbing post', note: 'A stout post on the lock wall: a line from the boat is wrapped round it to check the boat as it glides into the chamber.', at: [6, 1.2, ZC + CH + 0.7] },
    { label: 'Lock-keeper’s house', note: 'Two storeys of fieldstone with six-over-six sash windows and a chimney in each gable, built with the canal in 1829.', at: [-9, 4.0, 10.2] },
  ],
  build(b) {
    const stone = mix(P.fieldstone, P.gritstone, b.range(0.3, 0.5));
    const cope = mix(P.limestone, P.indianaLimestone, 0.5);
    const wet = mix(stone, 0x4a5048, 0.45);
    const timber = mix(P.oak, P.oakSilver, 0.3);
    const house = tint(P.fieldstone, b.range(-0.03, 0.03));
    const bed = mix(P.mud, P.soil, 0.4);

    lockFrame(b, () => {
      // ------------------------------------------------ the canal dug out of the ground
      b.dig([[-HXP, z(-TOP)], [XJ, z(-TOP)], [XJ, z(TOP)], [-HXP, z(TOP)]], -UP.bed, { open: [1, 3], color: bed });
      b.dig([[XJ, z(-TOP)], [HXP, z(-TOP)], [HXP, z(TOP)], [XJ, z(TOP)]], -DOWN.bed, { open: [1, 3], color: bed });

      // ------------------------------------------------ the lock walls, one each side, down to the bed
      for (const s of [-1, 1]) {
        const pts: XZ[] = [
          [XW0 - WING, z(s * (CH + 2.3))],
          [XW0, z(s * CH)],
          [XW1, z(s * CH)],
          [XW1 + WING, z(s * (CH + 2.3))],
          [XW1 + WING, z(s * BACK)],
          [XW0 - WING, z(s * BACK)],
        ];
        prism(b, pts, DOWN.bed - 0.05, COPE - 0.12, stone);
        // a coping of dressed stone along the chamber and the wings
        b.box(XW1 - XW0, 0.14, 0.6, cope, { at: [(XW0 + XW1) / 2, COPE - 0.14, z(s * (CH + 0.3))], jitter: false });
        for (const [xa, xb] of [[XW0, XW0 - WING], [XW1, XW1 + WING]]) {
          b.beam([xa, COPE - 0.07, z(s * (CH + 0.3))], [xb, COPE - 0.07, z(s * (CH + 2.6))], 0.6, 0.14, cope, { jitter: false });
        }
        // over the back of the wall: the towpath carried along it on the far side, turf on the near
        const strip = s > 0 ? mix(P.gravel, P.earth, 0.35) : P.grass;
        b.box(XW1 - XW0, 0.05, BACK - CH - 0.6, strip, { at: [(XW0 + XW1) / 2, COPE - 0.12, z(s * (CH + 0.6 + (BACK - CH - 0.6) / 2))], jitter: false });
        // wet stone where the water rises and falls in the chamber, and a few courses above it
        b.box(XW1 - XUG, UP.water - DOWN.water + 0.15, 0.04, wet, { at: [(XUG + XW1) / 2, DOWN.water - 0.05, z(s * (CH - 0.01))], jitter: false });
        for (const y of [-0.05]) b.box(XW1 - XW0, 0.03, 0.03, tint(stone, -0.12), { at: [(XW0 + XW1) / 2, y, z(s * (CH - 0.01))], jitter: false });
        // snubbing posts along the coping
        for (const x of [-14.2, -6, 2, 9.5]) {
          b.cyl(0.17, 0.85, P.oakDark, { at: [x, COPE, z(s * (CH + 0.7))], segs: 7 });
          b.cyl(0.21, 0.08, P.oakDark, { at: [x, COPE + 0.85, z(s * (CH + 0.7))], segs: 7 });
        }
      }
      // the upper sill (breast wall) across the chamber, where the bed steps down
      b.box(2.6, DOWN.bed * -1 + UP.bed, CH * 2, tint(stone, -0.06), { at: [XUG - 0.6, DOWN.bed - 0.05, 0] });
      // the lower gates stand on a timber sill on the bed
      b.box(1.0, 0.25, CH * 2, P.oakDark, { at: [XLG - MITRE / 2, DOWN.bed, 0] });

      // ------------------------------------------------ water: flat glossy surfaces at the two levels
      const upWater: XZ[] = [
        [-HXP, z(-5.75)],
        [XW0 - WING, z(-5.62)],
        [XW0, z(-CH)],
        [XUG, z(-CH)],
        [XUG - MITRE, 0],
        [XUG, z(CH)],
        [XW0, z(CH)],
        [XW0 - WING, z(5.62)],
        [-HXP, z(5.75)],
      ];
      flatPoly(b, upWater, UP.water, P.water, { mat: 'glass' });
      const downWater: XZ[] = [
        [XUG, z(-CH)],
        [XW1, z(-CH)],
        [XW1 + WING, z(-5.62)],
        [HXP, z(-5.25)],
        [HXP, z(5.25)],
        [XW1 + WING, z(5.62)],
        [XW1, z(CH)],
        [XUG, z(CH)],
        [XUG - MITRE, 0],
      ];
      flatPoly(b, downWater, DOWN.water, tint(P.water, -0.03), { mat: 'glass' });

      // the upper gates: always closed, holding back the upper level
      gatePair(b, XUG, UP.bed, timber, false);
    });

    // ------------------------------------------------ the towpath on the far side, the lane on the near
    b.box(HXP * 2, 0.05, 2.25, mix(P.gravel, P.earth, 0.35), { at: [0, 0, -10.85], jitter: false });
    b.box(2.0, 0.04, 2.4, mix(P.gravel, P.earth, 0.2), { at: [-9, 0, ZC + BACK + 1.2], jitter: false });
    b.box(1.4, 0.04, 2.0, mix(P.gravel, P.earth, 0.2), { at: [-9, 0, 11], jitter: false });

    // ------------------------------------------------ the lock-keeper's house
    const HXC = -9;
    const HZC = 7;
    const W = 8.4;
    const D = 5.6;
    const E = 5.5; // eaves
    const zf = HZC + D / 2;
    const zb = HZC - D / 2;
    b.box(W + 0.2, 0.35, D + 0.2, tint(house, -0.06), { at: [HXC, 0, HZC] });
    b.box(W, E, D, house, { at: [HXC, 0, HZC] });
    b.box(W + 0.15, 0.2, D + 0.15, P.white, { at: [HXC, E - 0.2, HZC], jitter: false }); // a plain boxed cornice
    b.gable(W, D, 2.5, P.cedarShake, { at: [HXC, E, HZC], ridge: 'x', overhang: 0.3, wall: house });
    b.sym((s) => b.chimney(0.7, 3.6, 0.9, house, { at: [HXC + s * (W / 2 - 0.45), E - 0.6, HZC] }));
    const sash = { frame: P.white, bars: [2, 3] as [number, number], border: 0.08 };
    const shutter = P.shutterGreen;
    for (const [zz, f] of [[zf, '+z'], [zb, '-z']] as const) {
      const sg = f === '+z' ? 1 : -1;
      for (const x of [-2.7, 0, 2.7]) {
        const isDoor = x === 0;
        if (isDoor) {
          b.panel(1.0, 2.1, f === '+z' ? P.doorGreen : P.oakDark, { at: [HXC + x, 0.35, zz], facing: f });
          b.window(1.0, 0.4, { at: [HXC + x, 2.5, zz], facing: f, frame: P.white, bars: [3, 1], border: 0.06 });
          if (f === '+z') {
            b.box(1.8, 0.08, 0.8, P.cedarShake, { at: [HXC, 3.1, zz + 0.4], rot: [0.25, 0, 0] });
            b.stairs(1.6, 0.35, 0.6, 2, tint(house, -0.1), { at: [HXC, 0, zz + 0.3] });
          }
        } else {
          b.window(0.9, 1.5, { at: [HXC + x, 1.0, zz], facing: f, ...sash });
          b.sym((t) => b.panel(0.45, 1.5, shutter, { at: [HXC + x + t * 0.7, 1.0, zz], facing: f, depth: 0.04 }));
        }
        b.window(0.9, 1.4, { at: [HXC + x, 3.5, zz], facing: f, ...sash });
        b.sym((t) => b.panel(0.45, 1.4, shutter, { at: [HXC + x + t * 0.7, 3.5, zz], facing: f, depth: 0.04 }));
      }
      void sg;
    }
    b.sym((s) => {
      const x = HXC + s * (W / 2);
      const f = s > 0 ? '+x' : '-x';
      b.window(0.8, 1.3, { at: [x, 1.1, HZC - 1.2], facing: f, ...sash });
      b.window(0.6, 0.8, { at: [x, E + 0.45, HZC], facing: f, frame: P.white, bars: [2, 2], border: 0.06 });
    });
    b.collider(W, D, { at: [HXC, 0, HZC] });
    // a woodpile and a bench by the back door, a tree, a kitchen garden
    b.loose(() => {
      b.box(1.6, 0.9, 0.7, P.oak, { at: [HXC + 3.2, 0, zb - 0.5] });
      b.box(1.3, 0.45, 0.4, P.oakDark, { at: [HXC - 1.6, 0, zb - 0.4] });
    });
    b.tree(8.5, { kind: 'round', at: [-16.5, 0, 6.5] });
    b.box(4.2, 0.12, 2.6, P.soil, { at: [-1.2, 0, 7.4], jitter: false });
    b.lasting(() => {
      for (const x of [-2.6, -1.2, 0.2]) b.box(0.5, 0.3, 2.2, P.leaf, { at: [x, 0.12, 7.4] });
    });

    // ------------------------------------------------ what the closing of 1931 changed (built last)
    if (b.since(1932)) {
      lockFrame(b, () => {
        gatePair(b, XLG, DOWN.bed + 0.25, timber, true);
        for (const [x, s] of [[-3, 1], [6, -1], [12.8, 1]] as const) b.tree(1.0, { kind: 'bush', at: [x, COPE, z(s * (CH + 1.8))], color: mix(P.leaf, P.grassDry, 0.4) });
      });
    } else {
      lockFrame(b, () => {
        gatePair(b, XLG, DOWN.bed + 0.25, timber, false);
        coalBoat(b, -8.6);
      });
      // two mules on the towpath, waiting for the gates, and the tow line to the boat
      const mc = mix(P.oak, P.bark, 0.6);
      // (in world terms: the boat heads towards -X, downstream, and the mules wait ahead of it)
      mule(b, [-13.2, 0.05, -10.9], Math.PI, mc);
      mule(b, [-15.6, 0.05, -10.6], Math.PI, tint(mc, -0.06));
      b.loose(() => {
        b.beam([-8.0, DOWN.water + 2.05, ZC], [-12.4, 0.95, -10.9], 0.03, 0.03, P.rushMat);
      });
      b.figure({ at: [-12.0, 0.05, -11.5], color: P.doorBlue });
      b.figure({ at: [-(XUG + 2.2), COPE, ZC + CH + 2.0], color: mix(P.oak, P.black, 0.3) });
    }
  },
};

