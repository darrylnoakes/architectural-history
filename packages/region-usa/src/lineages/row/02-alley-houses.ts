import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, privy, pump, wallBoxes, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

const HW = 4.0; // a house: hardly four metres square
const HD = 4.0;
const PL = 0.2; // plinth
const G1 = 2.45; // ground room
const G2 = 2.3; // room above
const G3 = 2.05; // garret room
const EAVE = PL + G1 + G2 + G3;
const RISE = 1.2;

const BACK_Z = -7.7; // back wall of the back row
const SIDE_X = 8.6; // court face of the side row

/**
 * A row of n trinity houses in its own frame: houses along X centred on the origin, fronts on
 * z = +HD / 2. `ends` says which gable ends stand free (and so get a small garret window).
 */
function trinityRow(b: Builder, n: number, o: { brick: number; roof: number; doors: number[]; shutter: number; flip: boolean }): void {
  const L = n * HW;
  const zf = HD / 2;
  const { brick } = o;
  // each house its own box, the bricks of each a shade different, so the row reads as separate dwellings
  for (let i = 0; i < n; i++) b.box(HW, EAVE, HD, tint(brick, ((i * 5) % 3) * 0.025 - 0.02), { at: [-L / 2 + (i + 0.5) * HW, 0, 0] });
  b.box(L + 0.04, PL, HD + 0.04, tint(brick, -0.14)); // a darker footing course
  b.gable(L, HD, RISE, o.roof, { at: [0, EAVE, 0], overhang: 0.25, thick: 0.1, wall: brick });
  // a plain wooden box cornice along the front eaves, a brick one at the back
  wallBoxes(b, [[0, EAVE - 0.22, L + 0.3, 0.22, 0.2]], P.white, [0, 0, zf], '+z');
  wallBoxes(b, [[0, EAVE - 0.18, L + 0.2, 0.18, 0.12]], tint(brick, -0.06), [0, 0, -zf], '-z');
  const glazed: Rect[] = [];
  const glazedSmall: Rect[] = [];
  const back: Rect[] = [];
  const doors: { x: number; c: number }[] = [];
  const stacks: BoxSpec[] = [];
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * HW;
    const ds = (i % 2 === 0) !== o.flip ? -1 : 1; // door to the left or right, alternating so pairs share a party wall
    const dx = x + ds * 1.05;
    const wx = x - ds * 0.65;
    doors.push({ x: dx, c: o.doors[i % o.doors.length] });
    glazed.push([wx, PL + 0.7, 0.82, 1.4]);
    glazed.push([x, PL + G1 + 0.5, 0.82, 1.35]);
    glazedSmall.push([x, PL + G1 + G2 + 0.4, 0.78, 0.95]);
    back.push([x + ds * 0.5, PL + G1 + 0.7, 0.6, 0.85], [x + ds * 0.5, PL + G1 + G2 + 0.6, 0.6, 0.75]);
    if (i % 2 === 1) stacks.push([-L / 2 + i * HW, EAVE + RISE - 0.35, -0.55, 0.9, 1.35, 0.6]);
  }
  if (n % 2 === 1) stacks.push([L / 2 - 0.4, EAVE + RISE * 0.5, -1.0, 0.7, RISE * 0.5 + 1.1, 0.6]);
  // six-over-six sashes with marble lintels and sills, panelled shutters at the ground floor
  windows(b, [0, 0, zf], '+z', glazed.filter((_, k) => k % 2 === 0), { bars: [3, 4], sill: P.marble, head: P.marble, shutters: o.shutter });
  windows(b, [0, 0, zf], '+z', glazed.filter((_, k) => k % 2 === 1), { bars: [3, 4], sill: P.marble, head: P.marble, shutters: tint(o.shutter, 0.05) });
  windows(b, [0, 0, zf], '+z', glazedSmall, { bars: [3, 3], sill: P.marble, head: P.marble });
  windows(b, [0, 0, -zf], '-z', back.map(([u, y, w, h]) => [-u, y, w, h] as Rect), { bars: [2, 3], sill: P.marble });
  // doors: a transom light over each, a marble step before it
  const steps: BoxSpec[] = [];
  for (const d of doors) {
    b.panel(0.95, 2.05, d.c, { at: [d.x, PL, zf], facing: '+z', depth: 0.06 });
    steps.push([d.x, 0, zf + 0.25, 1.1, PL, 0.5]);
  }
  wallRects(b, doors.map((d) => [d.x, PL + 2.05, 0.95, 0.4] as Rect), P.white, [0, 0, zf], '+z', 0.04);
  wallRects(b, doors.map((d) => [d.x, PL + 2.1, 0.8, 0.3] as Rect), P.windowDark, [0, 0, zf], '+z', 0.06);
  wallBoxes(b, doors.map((d) => [d.x, PL + 2.45, 1.15, 0.16, 0.06] as [number, number, number, number, number]), P.marble, [0, 0, zf], '+z');
  boxes(b, steps, P.marble);
  // chimney stacks astride the party walls, shared by each pair of houses
  boxes(b, stacks, tint(brick, -0.04));
  boxes(b, stacks.map(([x, y, z, w, h, d]) => [x, y + h, z, w + 0.12, 0.12, d + 0.12] as BoxSpec), tint(brick, -0.1));
  // the gable ends: blank brick but for a small window to light the garret
  for (const s of [-1, 1]) {
    windows(b, [(s * L) / 2, 0, 0], s > 0 ? '+x' : '-x', [[0, EAVE + 0.1, 0.55, 0.65]], { bars: [2, 2] });
  }
}

export const alleyHouses: BuildingDef = {
  id: 'alley-houses',
  name: 'Trinity houses in a court',
  style: 'Federal-period city vernacular',
  date: 'c. 1808',
  summary:
    'In Philadelphia the poorest tenants lived behind the streets, in alleys and courts filled with "trinity" houses: one room on each of three floors, joined by a winding stair in a corner, each floor only four or five metres square. ' +
    'The name is usually explained as three rooms for the Father, the Son and the Holy Ghost. ' +
    'Landlords packed them into back lots in short rows round a paved court, which shared one pump and a row of privies; carters, labourers, sailors and widows rented them. ' +
    'Here the city form, rare outside Philadelphia, comes to a town that is growing, in brick laid in Flemish bond, with marble steps and shuttered sash windows that copy, at a third of the size, the row houses on the main street.',
  materials: ['brick', 'marble steps and lintels', 'cedar shingles', 'painted pine sashes and shutters'],
  modelledOn: 'The trinity houses in the courts and alleys of Philadelphia, such as those on and off Elfreth’s Alley (Bladen’s Court), in general terms',
  lookFor: [
    { label: 'Trinity house', note: 'Three storeys of one room each, one above the other, each house one window wide.', at: [-6.6, 5.4, BACK_Z + HD + 0.3] },
    { label: 'Paved court', note: 'The houses face a shared court of brick paving, not a street; a gutter down the middle carried off the waste water.', at: [-3.0, 0.3, 0.0] },
    { label: 'Shared pump', note: 'One pump drew water for every household in the court.', at: [-1.2, 1.6, -1.2] },
    { label: 'Privies', note: 'A row of board privies over pits, shared by the court and emptied by hand.', at: [6.0, 2.4, BACK_Z + 1.4] },
    { label: 'Marble step', note: 'Even the smallest Philadelphia house had a scrubbed white marble step at its door.', at: [SIDE_X - 0.3, 0.4, -2.75] },
  ],
  build(b) {
    const hero = b.variant === 0;
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.04), mix(P.brickRed, P.brickDark, 0.3)]);
    const roof = b.pick([P.cedarShake, tint(P.cedarShake, -0.05), mix(P.cedarShake, P.oakSilver, 0.3)]);
    const doorSet = [P.doorGreen, P.doorBlack, P.oak, P.doorRed, P.doorBlue, P.oakDark];
    const doors = [0, 1, 2, 3].map(() => b.pick(doorSet));
    const shutter = b.pick([P.shutterGreen, P.doorBlack, tint(P.shutterGreen, 0.06)]);
    const nBack = hero ? 4 : b.pick([3, 4]);
    const backL = nBack * HW;
    const backX0 = -12.6; // the back row starts at the left of the plot

    // the court paved in brick, the gutter down the middle, a brick sidewalk along the street
    patch(b, 25.2, 6.3 - (BACK_Z + HD), mix(P.brickRed, P.paving, 0.45), [0, (BACK_Z + HD + 6.3) / 2], 0.05);
    patch(b, 0.3, 11.5, tint(mix(P.brickRed, P.paving, 0.45), -0.2), [-1.0, 2.0], 0.065);
    patch(b, 25.6, 1.5, mix(P.brickRed, P.paving, 0.3), [0, 7.2], 0.08);

    // the back row, facing the court across its width
    b.group({ at: [backX0 + backL / 2, 0, BACK_Z + HD / 2] }, () => trinityRow(b, nBack, { brick, roof, doors, shutter, flip: false }));
    b.collider(backL, HD, { at: [backX0 + backL / 2, 0, BACK_Z + HD / 2] });
    // the side row, two houses facing across the court toward the street end
    const sideZ0 = BACK_Z;
    const sideZc = sideZ0 + HW; // two houses long
    b.group({ at: [SIDE_X + HD / 2, 0, sideZc], rotY: -Math.PI / 2 }, () =>
      trinityRow(b, 2, { brick: tint(brick, 0.03), roof, doors: [doors[2], doors[0]], shutter, flip: true }),
    );
    b.collider(HD, 2 * HW, { at: [SIDE_X + HD / 2, 0, sideZc] });

    // the privies in the corner between the rows, and the ash bin
    const px0 = backX0 + backL + 0.4;
    const nPriv = Math.max(2, Math.min(4, Math.floor((SIDE_X - 0.3 - px0) / 1.35)));
    for (let i = 0; i < nPriv; i++) privy(b, px0 + 0.7 + i * 1.35, BACK_Z + 0.9, 0, mix(P.oakSilver, P.weatherboard, 0.3), roof);
    b.collider(nPriv * 1.35, 1.4, { at: [px0 + (nPriv * 1.35) / 2, 0, BACK_Z + 0.9] });
    b.box(1.2, 0.9, 0.9, tint(brick, -0.05), { at: [SIDE_X - 1.0, 0, -2.4] });

    // the court's pump, tubs, a washing line strung between the rows
    pump(b, -1.6, -1.6, 0, P.marble);
    b.loose(() => {
      b.cyl(0.38, 0.45, P.oak, { at: [-5.0, 0.05, -2.6], segs: 9 });
      b.cyl(0.3, 0.75, P.oakDark, { at: [3.0, 0.05, -2.9], segs: 9 });
    });
    washing(b, [-9.0, PL + G1 + 0.6, BACK_Z + HD], [SIDE_X, PL + G1 + 0.9, -2.0], 6);

    // walls round the court: high brick walls on the open side and along the street, with a gateway
    const wallH = 1.9;
    const wb = tint(brick, -0.05);
    const gate = hero ? -4.6 : b.range(-6.0, 0.5);
    const wallSpecs: BoxSpec[] = [
      [-12.65, 0, (BACK_Z + HD + 6.4) / 2, 0.3, wallH, 6.4 - (BACK_Z + HD)],
      [(-12.8 + gate - 0.8) / 2, 0, 6.3, gate - 0.8 + 12.8, wallH, 0.3],
      [(gate + 0.8 + 12.8) / 2, 0, 6.3, 12.8 - gate - 0.8, wallH, 0.3],
      [12.65, 0, (sideZ0 + 2 * HW + 6.4) / 2, 0.3, wallH, 6.4 - sideZ0 - 2 * HW],
    ];
    boxes(b, wallSpecs, wb);
    boxes(b, wallSpecs.map(([x, , z, w, , d]) => [x, wallH, z, w + 0.1, 0.1, d + 0.1] as BoxSpec), tint(brick, -0.14));
    for (const [x, z, w, d] of [[-12.65, (BACK_Z + HD + 6.4) / 2, 0.3, 6.4 - (BACK_Z + HD)], [(-12.8 + gate - 0.8) / 2, 6.3, gate - 0.8 + 12.8, 0.3], [(gate + 0.8 + 12.8) / 2, 6.3, 12.8 - gate - 0.8, 0.3], [12.65, (sideZ0 + 2 * HW + 6.4) / 2, 0.3, 6.4 - sideZ0 - 2 * HW]] as const) {
      b.collider(w, d, { at: [x, 0, z] });
    }
    // gate piers and a timber lintel with the court's name board over the entry
    boxes(b, [[gate - 0.95, 0, 6.3, 0.4, 2.9, 0.45], [gate + 0.95, 0, 6.3, 0.4, 2.9, 0.45]], wb);
    b.box(2.3, 0.3, 0.4, P.oakDark, { at: [gate, 2.9, 6.3] });
    b.panel(1.4, 0.3, P.cream, { at: [gate, 2.9, 6.5], facing: '+z', depth: 0.03 });
  },
};
