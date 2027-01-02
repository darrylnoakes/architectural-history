import { P, bullockCart, mix, neem, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { BROAD, METRE, bars, board, boxes, bundles, carriage, disc, ekka, people, platform, roundArcade, sashes, semaphore, steamEngine, track, wagon, wallArches, wallRects, type Bx, type Rect } from './shared';

/*
 * The first station: plot 46 x 26 (x ±23, z ±13). One track along X on the -Z side, centre line
 * z = -10.4, through the plot from edge to edge. Platform edge z = -8.7, height 0.45.
 */
const TZ = -10.4, EDGE = -8.7, PY = 0.45;
const BX = -4.5, W = 21, Z0 = -3.4, Z1 = 3; // the station building
const H = 4.1;

function build(b: Builder): void {
  const brick = P.rajBrick, trim = P.limewash, tile = P.khaprail, green = P.doorGreen;
  const wide = b.since(2004);
  b.box(45, 0.05, 15.6, mix(P.earth, P.gravel, 0.35), { at: [0, 0, 4.9] });
  platform(b, -20, 9.5, EDGE, Z0 + 0.1, PY, '-z', brick, mix(P.gravel, P.earth, 0.3));

  // the main range, with a cross gable at each end
  const zc = (Z0 + Z1) / 2, D = Z1 - Z0;
  b.group({ at: [BX, 0, zc] }, () => {
    b.box(W + 0.3, PY, D + 0.3, tint(brick, -0.05));
    b.box(W, H - PY, D, brick, { at: [0, PY, 0] });
    boxes(b, [[0, H - 0.3, 0, W + 0.16, 0.3, D + 0.16], [0, 1.25, 0, W + 0.08, 0.12, D + 0.08]], trim);
    b.gable(W, D, 2.2, tile, { at: [0, H, 0], overhang: 0.5, thick: 0.14, wall: brick });
    b.box(W + 1, 0.16, 0.3, tint(tile, -0.08), { at: [0, H + 2.28, 0] });
    b.sym((s) => {
      b.box(5, H - PY + 0.02, D + 1.2, brick, { at: [s * (W / 2 - 2.4), PY, 0] });
      b.gable(5, D + 1.2, 2.3, tile, { at: [s * (W / 2 - 2.4), H, 0], ridge: 'z', overhang: 0.45, thick: 0.14, wall: brick });
      for (const f of ['+z', '-z'] as const) {
        const z = (D / 2 + 0.6) * (f === '+z' ? 1 : -1);
        disc(b, 0.9, trim, [s * (W / 2 - 2.4), H + 0.5, z], f, 0.05);
        disc(b, 0.6, P.windowDark, [s * (W / 2 - 2.4), H + 0.65, z], f, 0.07);
        sashes(b, [[-1.05, 1.4, 1.1, 1.9], [1.05, 1.4, 1.1, 1.9]], [s * (W / 2 - 2.4), 0, z], f, { surround: trim, frame: green });
      }
      sashes(b, [[-1.6, 1.4, 1.1, 1.9], [1.6, 1.4, 1.1, 1.9]], [s * (W / 2 + 0.1), 0, 0], s > 0 ? '+x' : '-x', { surround: trim, frame: green });
      b.chimney(0.7, 1.5, 0.7, brick, { at: [s * 4.2, H + 1.7, -1.0] });
    });

    // toward the town: a porch of three arches, the booking window inside
    const pz = D / 2;
    b.box(9.8, PY, 3, tint(brick, -0.05), { at: [0, 0, pz + 1.5] });
    b.stairs(5, PY, 0.8, 3, P.dholpurBeige, { at: [0, 0, pz + 3.4] });
    roundArcade(b, 9.6, 3.25, 3, brick, trim, { at: [0, PY, pz + 2.7], facing: '+z', open: 2.3, openH: 2.7, t: 0.45 });
    b.sym((s) => b.archway(2.5, 3.25, brick, { at: [s * 4.58, PY, pz + 1.24], facing: '+x', t: 0.45, open: 1.4, openH: 2.6, shape: 'round' }));
    b.group({ at: [0, 3.68, pz + 1.45] }, () => b.shed(10.4, 3.5, 0.95, tile));
    wallRects(b, [[-2.9, PY, 1.3, 2.3], [2.9, PY, 1.3, 2.3]], green, [0, 0, pz], '+z', 0.05);
    wallArches(b, [[0, 1.35, 1.2, 1.3]], P.windowDark, [0, 0, pz], '+z', 0.05, { flat: true });
    boxes(b, [[0, 1.25, pz + 0.15, 1.7, 0.1, 0.35]], P.oak);
    board(b, 1.6, 0.4, trim, P.black, [0, 2.75, pz], '+z', 1);

    // toward the line: doors to the platform
    const back: Rect[] = [[-3.6, PY, 1.3, 2.4], [0, PY, 1.3, 2.4], [3.6, PY, 1.3, 2.4]];
    wallArches(b, back.map(([u, y, w, h]): Rect => [u, y, w + 0.4, h + 0.2]), trim, [0, 0, -pz], '-z', 0.03, { flat: true });
    wallArches(b, back, green, [0, 0, -pz], '-z', 0.05, { flat: true });
    sashes(b, [[-1.8, 1.4, 0.9, 1.5], [1.8, 1.4, 0.9, 1.5]], [0, 0, -pz], '-z', { surround: trim, frame: green });
  });
  b.collider(W + 0.4, D + 1.2, { at: [BX, 0, zc] });

  // the women's room at the -X end, with a screen wall in front of its door
  wallRects(b, [[0, PY, 1.1, 2.2]], green, [BX - W / 2 + 0.05, 0, zc], '-x', 0.1);
  boxes(b, [[BX - W / 2 - 1.9, 0, zc, 0.24, 2.3, 4.6], [BX - W / 2 - 0.9, 0, zc + 2.3, 2.1, 2.3, 0.24]], brick);
  boxes(b, [[BX - W / 2 - 1.9, 2.3, zc, 0.34, 0.12, 4.7]], trim);
  b.collider(0.3, 4.6, { at: [BX - W / 2 - 1.9, 0, zc] });

  // the goods shed on its own high platform
  b.group({ at: [16, 0, -4.7] }, () => {
    const w = 10, d = 7.6;
    b.box(w + 1, 1.05, d, brick);
    b.box(w + 1, 0.05, d, P.dholpurBeige, { at: [0, 1.05, 0] });
    b.box(w - 0.6, 3, d - 2.4, tint(brick, 0.03), { at: [0, 1.05, 0.5] });
    b.gable(w - 0.6, d - 2.4, 1.6, P.giSheet, { at: [0, 4.05, 0.5], overhang: 1.1, thick: 0.18, wall: brick });
    for (const f of ['+z', '-z'] as const) {
      const at: Vec3 = [0, 0, f === '+z' ? 3.1 : -2.1];
      wallArches(b, [[-2.2, 1.1, 2.5, 2.5], [2.2, 1.1, 2.5, 2.5]], trim, at, f, 0.03, { flat: true });
      wallArches(b, [[-2.2, 1.1, 2.1, 2.3], [2.2, 1.1, 2.1, 2.3]], P.oakDark, at, f, 0.05, { flat: true });
    }
    boxes(b, [[-4.2, 1.1, -2.9, 1.1, 0.7, 0.8], [-3.0, 1.1, -3.0, 0.9, 0.6, 0.8], [3.9, 1.1, -3.0, 1.2, 0.8, 0.8]], P.rushMat);
  });
  b.collider(11, 7.6, { at: [16, 0, -4.7] });
  boxes(b, [[21.9, 0, 0.6, 1.0, 0.5, 2.6]], brick);

  // water for the engines: an iron tank on a brick stand, filled by hand, and a crane at the platform end
  b.group({ at: [-20.6, 0, -4.2] }, () => {
    b.box(2.4, 3.2, 2.4, brick);
    b.box(2.6, 0.16, 2.6, trim, { at: [0, 3.2, 0] });
    b.box(2.7, 1.4, 2.7, P.iron, { at: [0, 3.36, 0] });
    boxes(b, [[-0.9, 3.36, 0, 0.08, 1.4, 2.78], [0, 3.36, 0, 0.08, 1.4, 2.78], [0.9, 3.36, 0, 0.08, 1.4, 2.78]], tint(P.iron, 0.08));
    b.cyl(0.12, 1.2, P.iron, { at: [0.4, 0, 1.9], segs: 6 });
    b.beam([0.4, 1.2, 1.9], [1.5, 1.45, 1.9], 0.07, 0.07, P.iron);
  });
  b.collider(2.6, 2.6, { at: [-20.6, 0, -4.2] });
  b.group({ at: [-21.3, 0, -8.3] }, () => {
    b.cyl(0.2, 0.4, P.iron, { segs: 8 });
    b.cyl(0.12, 3.4, P.iron, { segs: 8 });
    b.beam([0, 3.3, 0], [0, 3.3, -1.7], 0.18, 0.18, P.iron);
    b.cyl(0.13, 1.1, P.oakDark, { at: [0, 2.2, -1.65], segs: 6 });
  });
  semaphore(b, [22, 0, -8.35], 7, true);

  // the name-board, blank but for bars, and lamps on the platform
  for (const x of [-17.5, 7.5]) {
    b.group({ at: [x, PY, -7.4] }, () => {
      b.box(0.12, 2.5, 0.12, P.castIron);
      b.box(0.3, 0.42, 0.3, P.windowLit, { at: [0, 2.5, 0] });
      b.pyramid(0.42, 0.42, 0.22, P.castIron, { at: [0, 2.92, 0] });
      b.light([0, 0, 0], 5, 0xffb060);
    });
  }
  boxes(b, [[-15.5, PY, -7, 0.12, 2.2, 0.12], [-12.7, PY, -7, 0.12, 2.2, 0.12]], P.oakDark);
  for (const f of ['+z', '-z'] as const) board(b, 3, 0.8, trim, P.black, [-14.1, PY + 1.4, -7], f, 1);

  // railings, carts and pilgrims in the forecourt
  const fence: Bx[] = [];
  for (const [x0, x1] of [[-22.5, -9], [1, 10]] as const) {
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.round((x1 - x0) / 2.2)) fence.push([x, 0, 12.4, 0.22, 1.2, 0.22]);
    fence.push([(x0 + x1) / 2, 0.95, 12.4, x1 - x0, 0.1, 0.1], [(x0 + x1) / 2, 0.5, 12.4, x1 - x0, 0.1, 0.1]);
  }
  boxes(b, fence, trim);
  ekka(b, [-1, 0.05, 9.4], -Math.PI / 2, { cloth: P.distemperPink });
  bullockCart(b, [15.6, 0.05, 2.6], -Math.PI / 2, { load: P.white });
  neem(b, 9.5, [-17.6, 0, 7.6], { detail: 0, seed: 4 });
  neem(b, 8.5, [18.6, 0, 8.4], { detail: 0, seed: 7 });
  b.collider(0.7, 0.7, { at: [-17.6, 0, 7.6] });
  b.collider(0.7, 0.7, { at: [18.6, 0, 8.4] });
  people(b, [[-13.6, 0.05, 6.8], [-12.4, 0.05, 7.6], [-14.2, 0.05, 8.4], [5.4, 0.05, 7.4], [-6.4, PY, -5.6], [-10.5, PY, -6.6]]);
  bundles(b, [[-13.0, 0.05, 6.2], [-11.7, 0.05, 6.9], [-13.0, 0.05, 8.6], [-15.0, 0.05, 7.5], [6.1, 0.05, 7.8], [-7.2, PY, -5.9]]);

  // ---- what later years alter
  // the platform canopy: country tiles on posts of old rail, then corrugated iron on a wider span
  const iron = b.since(1925);
  const out = iron ? -7.5 : -6.7;
  const posts: Bx[] = [], n = iron ? 5 : 7;
  for (let i = 0; i <= n; i++) posts.push([BX - 7.6 + (15.2 * i) / n, PY, out + 0.2, 0.13, 2.75, 0.13]);
  posts.push([BX, 3.05, out + 0.2, 15.6, 0.16, 0.13]);
  boxes(b, posts, iron ? P.steel : P.rustDark);
  if (iron) bars(b, posts.slice(1, -2).flatMap(([x]) => [-1, 1].map((s) => [[x, 2.6, out + 0.2], [x + s * 0.7, 3.1, out + 0.2]] as const)), 0.04, P.steel);
  b.group({ at: [BX, 3.12, (Z0 + out) / 2 - 0.15], }, () => {
    const d = Z0 - out + 0.4;
    b.group({ at: [0, 0.32, 0], rot: [-Math.atan2(0.85, d), 0, 0] }, () => b.box(16.2, iron ? 0.07 : 0.16, d + 0.35, iron ? P.giSheet : tile, { jitter: false }));
  });

  track(b, TZ, -23, 23, wide ? BROAD : METRE, { bed: 2.9, sleeper: wide ? P.concrete : undefined });
  if (!wide) {
    steamEngine(b, -17.5, TZ, METRE, mix(P.doorGreen, P.black, 0.3));
    carriage(b, -6.6, TZ, 7.4, METRE, P.doorRed);
    carriage(b, 1.4, TZ, 7.4, METRE, P.doorRed);
    wagon(b, 13.8, TZ, METRE, mix(P.rust, P.cladGrey, 0.5));
  }
}

export const branchStation: BuildingDef = {
  id: 'branch-station',
  name: 'Metre-gauge station',
  style: 'Railway engineer’s Gothic and vernacular, brick',
  date: '1875',
  summary:
    'The first railway to the town was a cheap one: a provincial line of 47 km on the metre gauge from Hathras Road, where it met the broad gauge of the East Indian Railway, opened in October 1875. It was built by the provincial government, with about a third of the money from local shareholders, and passed later to the Rajputana-Malwa system and the Bombay, Baroda and Central India Railway. ' +
    'Its station is a low range of red brick with arched openings and the tiled roof of a bungalow, the platform hardly above the rails. Pilgrims filled it from the start: before, the journey had been days on foot or by cart. ' +
    'A line south-west to Achnera followed in 1881, an iron bridge over the river joined the two in 1884, and a branch reached Vrindavan in 1889.',
  materials: ['machine-moulded brick', 'country tiles', 'old rails as posts', 'cast and wrought iron', 'teak doors'],
  modelledOn: 'Generic: a small metre-gauge station of the 1870s. The line is the Mathura to Hathras provincial railway; the first station building here is not copied, for want of a drawing',
  influences: ['railway'],
  revisions: [
    { year: 1925, note: 'The platform roof has been rebuilt in corrugated iron on a lighter steel frame, and reaches almost to the carriage doors.' },
    { year: 2004, note: 'The metre gauge has gone from under the platform. The Achnera side was relaid to the broad gauge of 1.676 metres in 2003 and 2004 and the rest later; the short branch to Vrindavan kept its narrow track until trains stopped in 2023. The old building is still in use.' },
  ],
  lookFor: [
    { label: 'Three-arched porch', note: 'Round arches in brick, the engineer’s all-purpose ornament. Inside is the booking window where third-class tickets were sold, for most travellers the first counter they had queued at.', at: [-4.5, 3.4, 6.2] },
    { label: 'Women’s waiting room', note: 'A separate room at the end of the building behind a screen wall, so that women who kept purdah could wait unseen.', at: [-17.0, 2.4, -0.2] },
    { label: 'Platform canopy', note: 'A lean-to roof on posts that are lengths of worn-out rail, a common railway economy.', at: [-10.0, 3.3, -6.9] },
    { label: 'Metre gauge', note: 'Rails one metre apart in place of the 1.676 metres of the main lines: lighter, cheaper, and a change of trains wherever the two met.', at: [-21.2, 0.6, -10.4] },
    { label: 'Water crane', note: 'A swinging iron pipe that filled the engine’s tanks from a cistern on a brick stand. At small stations men pumped the cistern full by hand.', at: [-21.3, 3.4, -9.4] },
  ],
  build,
};
