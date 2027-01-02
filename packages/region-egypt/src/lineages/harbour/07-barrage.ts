import { P, acacia, car, lamp, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { DOWN, FOOT, HALF, WATER, boxSoup, crop, decks, embank, farPalms, hull, person, quad, reeds, shore, soup, steps, through, type ZY } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.36);
/** The road along the top. */
const T = 4.2;
/** Openings of 6 m and piers of 2 m between them, counted from the far bank. */
const N = 12;
const Z1 = 53;
const zc = (i: number) => Z1 - 3 - i * 8;
/** The lock lies between the last opening and the town. */
const LOCK: ZY = [-51, -43.5];
/** Upstream and downstream faces of the arches, and the line of the gates. */
const XA = -1.9;
const XB = 5.6;
const XG = -4.2;

/** One pair of lock gates, closed to a blunt point against the higher water upstream. */
function mitre(b: Builder, x: number, color: number, open: boolean): void {
  const [a, c] = [LOCK[0] + 0.05, LOCK[1] - 0.05];
  const m = (a + c) / 2;
  const h = 0.85 - FOOT;
  for (const [z, k] of [[a, 1], [c, -1]] as const) {
    const tip: [number, number] = open ? [x + 3.9, z + k * 0.25] : [x - 1.3, m - k * 0.04];
    b.beam([x, FOOT + h / 2, z], [tip[0], FOOT + h / 2, tip[1]], 0.3, h, color);
    b.beam([x, 1.05, z], [tip[0], 1.05, tip[1]], 0.75, 0.1, P.oak);
    b.beam([x, 1.85, z + k * 0.1], [tip[0], 1.85, tip[1]], 0.06, 0.06, P.iron);
    b.cyl(0.16, 1.2, P.castIron, { at: [x, 0.75, z - k * 0.5], segs: 6 });
  }
}

export const barrage: BuildingDef = {
  id: 'barrage',
  name: 'Barrage',
  style: 'Anglo-Egyptian irrigation works',
  date: 'opened December 1930',
  summary:
    'This is not a dam but a row of gates. When the river is low they are let down, the water behind them rises, and canals on both banks fill without a pump, even in a year of poor flood, and in time for summer crops too. When the flood comes the gates are drawn up and the silt goes through. ' +
    'The model follows the barrage near Nag Hammadi, built between 1927 and 1930 by Sir John Jackson Ltd and opened by King Fuad on 19 December 1930. It had one hundred openings of 6 m over some 820 m; the model has twelve, about an eighth of the length, and its road lies lower than in life. ' +
    'It also shows one level of water. In truth the river above stood several metres higher than the river below. ' +
    'French engineers had begun the first barrage in Egypt, below Cairo, in the 1840s. British engineers who came from the canals of India from 1883 made it work and built more.',
  materials: ['granite and sandstone facing', 'concrete foundation', 'steel gates', 'iron rails'],
  modelledOn: 'The Nag Hammadi barrage, shortened to about an eighth',
  lookFor: [
    { label: 'Round-headed openings', note: 'Each is 6 m wide between piers 2 m thick. The arches carry a road, the first by which a lorry could cross here.', at: [5.8, 3.0, 26] },
    { label: 'Sluice gates', note: 'Sheets of steel stiffened with ribs slide in grooves in the piers. Lifting some and not others sets how much water goes on toward Cairo.', at: [-4.4, 1.0, 10] },
    { label: 'Travelling crane', note: 'It runs on rails from gate to gate and lifts each one in turn. One crane is cheaper than a hundred winches.', at: [-4.2, 7.8, -13] },
    { label: 'Pointed piers', note: 'The upstream ends are shaped like the bow of a boat, to part the current and turn aside whatever floats down.', at: [-8.9, 0.8, 22] },
    { label: 'Lock', note: 'Two pairs of gates let boats step from one level to the other. They close in a blunt arrow pointing upstream, so that the water itself holds them shut.', at: [-10.6, 1.4, -47.2] },
    { label: 'Engineers’ house', note: 'A bungalow with a veranda all round, a watered lawn and shade trees: the pattern of the Irrigation Service, much of it brought from India.', at: [-9.6, 3.2, -64.4] },
  ],
  influences: ['irrigation-india'],
  revisions: [
    { year: 1964, note: 'In May 1964 the river was closed off at Aswan for the High Dam, and the flood of that summer was the last to come down in full. The gates no longer have to stand open for it. In the model most of them now stay down all year, and the river below runs clear and slow.' },
    { year: 2008, note: 'In 2008 a new barrage with four turbines, 3.5 km downstream, took over the work. The model keeps the old one as a road, draws up its gates and stops the rush of water below: all this is an assumption.' },
  ],
  build(b) {
    // only the buildings stop a walker
    b.collider(6.4, 5.2, { at: [-8.9, 0, -69.2] });
    b.collider(4.6, 5.6, { at: [10.8, 0, -66.4] });
    b.collider(2.4, 2.4, { at: [9.4, 0, 59.6] });
    const dam = b.since(1964);
    const old = b.since(2008);
    const stone = P.silsilaSandstone;
    const granite = P.greyGranite;
    const steel = old ? tint(P.shutterGreenNile, -0.08) : P.shutterGreenNile;

    shore(b, { s: 1, land: 62, toe: 52.6, x0: -14.4, x1: -7, color: silt, seed: 5, wave: 0.3 });

    // the bed is paved, and the arches stand on it: one long wall cut by twelve openings
    b.box(24, 0.3, 97, P.concreteDark, { at: [1, FOOT, 4.5], jitter: false });
    const prof: [number, number][] = [[-41, FOOT], [-41, T - 0.1], [HALF + 1.5, T - 0.1], [HALF + 1.5, FOOT]];
    for (let i = 0; i < N; i++) {
      const c = zc(i);
      prof.push([c + 3, FOOT], [c + 3, 0.7]);
      for (let k = 1; k < 8; k++) prof.push([c + 3 * Math.cos((k / 8) * Math.PI), 0.7 + 3 * Math.sin((k / 8) * Math.PI)]);
      prof.push([c - 3, 0.7], [c - 3, FOOT]);
    }
    b.extrude(prof, XB - XA, stone, { at: [(XA + XB) / 2, 0, 0], rotY: -Math.PI / 2 });
    // a ring of pale stones round each arch on the downstream face, where the sun seldom comes
    const ring: number[] = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < 8; k++) {
      const at = (r: number, j: number): [number, number, number] => [XB + 0.04, 0.7 + r * Math.sin((j / 8) * Math.PI), zc(i) + r * Math.cos((j / 8) * Math.PI)];
      quad(ring, at(3, k + 0.06), at(3.42, k + 0.06), at(3.42, k + 0.94), at(3, k + 0.94));
    }
    soup(b, ring, tint(stone, 0.07));

    // the piers run on upstream to a point, high enough to carry the rails of the crane
    for (let i = 0; i <= N; i++) {
      const z = i === 0 ? 54.2 : i === N ? -42.2 : zc(i) + 4;
      const w = i === 0 || i === N ? 1.2 : 1;
      b.extrude([[XA + 0.05, w], [-7.4, w], [-9.2, 0], [-7.4, -w], [XA + 0.05, -w]].map(([x, y]) => [x, y] as [number, number]), T - 0.1 - FOOT, i % 2 ? granite : tint(granite, 0.015), { at: [0, (FOOT + T - 0.1) / 2, z], rot: [Math.PI / 2, 0, 0] });
      if (i > 0 && i < N) b.extrude([[XB - 0.05, w * 0.98], [7.2, w * 0.7], [8, 0], [7.2, -w * 0.7], [XB - 0.05, -w * 0.98]], 1.9 - FOOT, tint(granite, 0.02), { at: [0, (FOOT + 1.9) / 2, z], rot: [Math.PI / 2, 0, 0] });
    }
    // beams from pier to pier with the crane's rails, either side of the gate slot
    for (const x of [-6.0, -2.6]) {
      b.box(0.7, 0.5, 97.4, P.concrete, { at: [x, T - 0.5, 6.1], jitter: false });
      b.box(0.12, 0.14, 97.2, P.steel, { at: [x, T, 6.1], jitter: false });
    }

    // the gates: ribbed steel, some up and some down
    const down = (i: number) => (old ? -1 : dam ? (i === 4 || i === 8 ? 0 : 1) : i % 3 === 1 ? 0 : i % 5 === 3 ? 0.45 : 1);
    const ribs: number[] = [];
    for (let i = 0; i < N; i++) {
      const lift = old ? 2.55 : (1 - down(i)) * 2.0;
      const y0 = FOOT + 0.25 + lift;
      b.box(0.16, 2.95, 6.1, steel, { at: [XG, y0, zc(i)] });
      for (const y of [0.15, 0.95, 1.75, 2.6]) boxSoup(ribs, XG - 0.42, XG - 0.05, y0 + y, y0 + y + 0.2, zc(i) - 3, zc(i) + 3, true);
      for (const dz of [-1.5, 1.5]) boxSoup(ribs, XG - 0.32, XG - 0.05, y0 + 0.1, y0 + 2.9, zc(i) + dz - 0.09, zc(i) + dz + 0.09);
      // the lifting rods up to a bar across the slot
      for (const dz of [-2, 2]) boxSoup(ribs, XG - 0.06, XG + 0.06, y0 + 2.9, T + 0.18, zc(i) + dz - 0.06, zc(i) + dz + 0.06);
      boxSoup(ribs, XG - 0.14, XG + 0.14, T + 0.1, T + 0.32, zc(i) - 3.1, zc(i) + 3.1, true);
    }
    soup(b, ribs, tint(steel, 0.04));

    // the travelling crane
    b.group({ at: [XG - 0.1, T + 0.12, -13] }, () => {
      const c = old ? tint(P.iron, 0.08) : P.iron;
      for (const kx of [-1.75, 1.6]) for (const kz of [-1.6, 1.6]) {
        b.beam([kx, 0.3, kz], [kx * 0.92, 3.3, kz * 0.7], 0.22, 0.22, c);
        b.log(0.26, 0.16, P.castIron, { at: [kx, 0, kz], segs: 8 });
      }
      for (const kx of [-1.75, 1.6]) {
        b.box(0.24, 0.24, 3.8, c, { at: [kx, 0.24, 0] });
        b.beam([kx, 0.5, -1.5], [kx * 0.95, 3.0, 1.1], 0.1, 0.1, c);
      }
      b.box(4.2, 0.4, 2.7, c, { at: [0, 3.2, 0] });
      b.box(2.6, 1.7, 2.0, old ? tint(P.shutterGreenNile, 0.05) : P.limewashNile, { at: [0, 3.6, 0] });
      b.gable(2.4, 3.0, 0.6, P.cladGrey, { at: [0, 5.3, 0], ridge: 'x', thick: 0.08 });
      b.sym((k) => b.panel(0.7, 0.7, P.windowDark, { at: [k * 0.65, 4.2, 1.0], facing: '+z' }));
      b.panel(0.9, 0.7, P.windowDark, { at: [-1.3, 4.2, 0], facing: '-x' });
      for (const kz of [-0.8, 0.8]) b.box(0.05, 2.9, 0.05, P.castIron, { at: [0.1, 0.35, kz], jitter: false });
    });

    // the lock: two walls, gates, and a bridge that turns out of a mast's way
    b.box(28, 1.0 - FOOT, 2.6, tint(granite, 0.03), { at: [0, FOOT, -42.3] });
    b.box(28, 0.5 - FOOT, 7.2, tint(granite, 0.03), { at: [0, FOOT, -54.6] });
    b.box(28.1, 0.22, 0.7, tint(stone, 0.05), { at: [0, 0.98, -43.3] });
    b.box(28.1, 0.22, 0.7, tint(stone, 0.05), { at: [0, 0.48, -51.4] });
    b.deck(28, 7, 0.55, { at: [0, 0, -54.6] });
    mitre(b, -10, steel, false);
    mitre(b, 10.6, steel, false);
    for (const x of [-13, -4.5, 7.6, 13]) b.cyl(0.18, 0.6, P.castIron, { at: [x, 0.5, -52.4], segs: 7, rTop: 0.22 });
    b.solid(() => b.box(7.2, T - 0.35 - 0.4, 2.2, stone, { at: [1.85, 0.4, -52.5] }));
    b.box(6.6, 0.4, 8.4, P.iron, { at: [1.85, T - 0.42, -47.4] });
    b.sym((k) => {
      b.box(0.24, 1.1, 8.6, P.iron, { at: [1.85 + k * 3.3, T - 0.3, -47.4] });
    });

    // the road, its parapets, and the ramps to the ground at each end of the plot
    const xr = (XA + XB) / 2;
    b.box(6.4, 0.14, HALF + 1.5 + 41, P.asphalt, { at: [xr, T - 0.12, (HALF + 1.5 - 41) / 2], jitter: false });
    b.box(6.4, 0.06, 10.4, P.asphalt, { at: [xr, T - 0.04, -46.2], jitter: false });
    for (const x of [XA + 0.2, XB - 0.2]) {
      b.box(0.36, 0.85, HALF + 1.5 + 41, tint(stone, 0.03), { at: [x, T - 0.1, (HALF + 1.5 - 41) / 2] });
      b.box(0.5, 0.14, HALF + 1.5 + 41, tint(stone, 0.08), { at: [x, T + 0.75, (HALF + 1.5 - 41) / 2] });
    }
    const ramp = through([[-75, 0.12], [-53.4, T], [HALF, T], [75, 0.12]]);
    for (const [z0, z1] of [[-75, -53.4], [HALF + 1.4, 75]]) {
      b.solid(() => embank(b, { x: xr, w: 7.5, f: ramp, z0, z1, batter: 0.12, color: stone, top: P.asphalt, n: 5 }));
      for (const x of [XA + 0.2, XB - 0.2]) {
        const s: number[] = [];
        const zs = steps(1, z0, z1);
        for (const k of [-0.18, 0.18]) quad(s, [x + k, ramp(zs[0]) - 0.1, zs[0]], [x + k, ramp(zs[1]) - 0.1, zs[1]], [x + k, ramp(zs[1]) + 0.8, zs[1]], [x + k, ramp(zs[0]) + 0.8, zs[0]]);
        quad(s, [x - 0.18, ramp(zs[0]) + 0.8, zs[0]], [x - 0.18, ramp(zs[1]) + 0.8, zs[1]], [x + 0.18, ramp(zs[1]) + 0.8, zs[1]], [x + 0.18, ramp(zs[0]) + 0.8, zs[0]]);
        for (const z of zs) quad(s, [x - 0.18, ramp(z) - 0.1, z], [x + 0.18, ramp(z) - 0.1, z], [x + 0.18, ramp(z) + 0.8, z], [x - 0.18, ramp(z) + 0.8, z]);
        soup(b, s, tint(stone, 0.05));
      }
    }
    decks(b, 6.6, ramp, -75, 75, 30, xr);
    // stairs from the road to the lock side
    b.stairs(1.4, T - 0.5, 5.2, 12, tint(granite, 0.05), { at: [6.4, 0.5, -55.6], rotY: Math.PI });
    for (const z of [50, 18, -14, -40]) lamp(b, dam ? 'modern' : 'gas', [XB - 0.55, T, z], -Math.PI / 2);
    if (dam) car(b, old ? 'modern' : 'sixties', old ? P.white : P.cream, [xr + 1.4, T + 0.02, 2], Math.PI);
    else car(b, 'thirties', P.doorGreen, [xr + 1.4, T + 0.02, 2], Math.PI);
    person(b, [xr - 1.6, T, 14], 0.2, { cloth: P.hajjBlue, head: P.gypsumWhite });
    person(b, [xr - 1.4, T, 30], 0, { cloth: P.linenSail, head: P.gypsumWhite, load: P.caneGreen });

    // the engineers' house: brick, a pitched roof carried out over the veranda, a lawn to the river
    b.box(11.4, 0.1, 17.6, old ? P.grassDry : P.grass, { at: [-8.6, 0, -66.0], jitter: false });
    b.group({ at: [-8.9, 0, -69.2] }, () => {
      b.box(9.6, 0.55, 8.4, stone, {});
      b.box(6.4, 3.3, 5.2, P.khedivalOchre, { at: [0, 0.55, 0] });
      b.hip(10.2, 9.0, 2.5, P.tileRed, { at: [0, 3.55, 0] });
      for (const kx of [-4.5, -1.5, 1.5, 4.5]) for (const kz of [-3.9, 3.9]) b.box(0.2, 3.0, 0.2, P.limewashNile, { at: [kx, 0.55, kz] });
      for (const kz of [0]) b.sym((k) => b.box(0.2, 3.0, 0.2, P.limewashNile, { at: [k * 4.5, 0.55, kz] }));
      for (const kz of [-3.9, 3.9]) b.sym((k) => b.box(3.0, 0.5, 0.06, P.mashrabiyaWood, { at: [k * 3.0, 0.85, kz] }));
      b.sym((k) => b.box(0.06, 0.5, 7.6, P.mashrabiyaWood, { at: [k * 4.5, 0.85, 0] }));
      b.panel(1.1, 2.3, P.shutterGreenNile, { at: [0, 0.55, 2.6], facing: '+z' });
      b.sym((k) => b.window(0.95, 1.5, { at: [k * 2.1, 1.35, 2.6], facing: '+z', frame: P.limewashNile }));
      b.sym((k) => b.window(0.95, 1.5, { at: [k * 1.6, 1.35, -2.6], facing: '-z', frame: P.limewashNile }));
      b.sym((k) => b.window(0.95, 1.5, { at: [k * 3.2, 1.35, 0], facing: k > 0 ? '+x' : '-x', frame: P.limewashNile }));
      b.box(0.7, 1.7, 0.7, P.redBrickInfill, { at: [1.6, 4.9, -0.8] });
      b.stairs(2.0, 0.55, 0.9, 3, stone, { at: [0, 0, 4.6] });
      b.light([0, 0.6, 3.4], 5, 0xffc070);
    });
    b.lasting(() => {
      for (let i = 0; i < 5; i++) b.box(1.7, 0.75, 0.6, P.hedge, { at: [-13.4 + i * 2.3, 0.05, -57.8] });
    });
    acacia(b, 6, [-11.6, 0, -61.0]);
    b.loose(() => b.box(1.6, 0.42, 0.6, P.oak, { at: [-7.4, 0.1, -62.6], rotY: 0.3 }));
    // the lock-keeper's office on the other side of the ramp
    b.group({ at: [10.8, 0, -66.4] }, () => {
      b.box(4.6, 3.0, 5.6, P.limewashNile);
      b.box(5.2, 0.24, 6.2, P.concrete, { at: [0, 3.0, 0] });
      b.panel(1.0, 2.1, P.shutterGreenNile, { at: [-0.9, 0.05, 2.8], facing: '+z' });
      b.window(0.9, 1.1, { at: [1.0, 1.1, 2.8], facing: '+z' });
      b.window(0.9, 1.1, { at: [2.3, 1.1, 0], facing: '+x' });
      b.window(0.9, 1.1, { at: [0, 1.1, -2.8], facing: '-z' });
    });

    // white water below the open gates, broken by the piers
    if (!old) {
      const foam: number[] = [];
      for (let i = 0; i < N; i++) {
        const f = 1 - down(i);
        if (f < 0.1) continue;
        const far = dam ? 9.5 : 10 + f * 4.4;
        for (let k = 0; k < 6; k++) {
          const z = zc(i) - 2.3 + k * 0.92;
          const [x0, x1] = [XB + 0.2 + ((k * 3) % 4) * 0.5, far - ((k * 5) % 3) * 1.1];
          const [m, e] = [x0 + (x1 - x0) * 0.45, ((k % 3) - 1) * 0.35];
          quad(foam, [x0, WATER + 0.05, z - 0.3], [x0, WATER + 0.05, z + 0.3], [m, WATER + 0.05, z + 0.4 + e / 2], [m, WATER + 0.05, z - 0.34 + e / 2]);
          foam.push(m, WATER + 0.05, z - 0.34 + e / 2, m, WATER + 0.05, z + 0.4 + e / 2, x1, WATER + 0.05, z + e);
        }
      }
      soup(b, foam, mix(P.water, P.white, 0.75));
      // quieter water: long pale lines where the river gathers again
      const calm: number[] = [];
      for (let i = 0; i < 10; i++) boxSoup(calm, 10.5 + ((i * 3) % 4) * 0.5, 13.4 + ((i * 3) % 4) * 0.4, WATER + 0.02, WATER + 0.04, 48 - i * 9.4, 48.14 - i * 9.4);
      soup(b, calm, mix(P.water, P.white, 0.4));
    }

    // the far end: the head of a canal, fields and a guard's post
    b.box(5.4, 0.08, 2.2, P.nileWater, { at: [-11.2, 0.0, 64.4], jitter: false });
    for (const z of [62.9, 65.9]) b.box(5.6, 0.5, 0.8, silt, { at: [-11.2, 0, z] });
    b.box(0.6, 1.6, 3.6, P.concrete, { at: [-8.3, 0, 64.4] });
    b.box(0.2, 0.9, 1.6, steel, { at: [-8.7, 1.4, 64.4] });
    crop(b, -13.8, -4.4, 67.6, 74.4, P.caneGreen, 1.8);
    crop(b, 7.6, 11.4, 63.4, 74.4, P.cottonField, 0.9);
    b.box(2.4, 2.5, 2.4, P.limewashNile, { at: [9.4, 0, 59.6] });
    b.box(2.9, 0.2, 2.9, P.concrete, { at: [9.4, 2.5, 59.6] });
    b.panel(0.9, 1.9, P.shutterGreenNile, { at: [8.2, 0.02, 59.6], facing: '-x' });
    b.window(0.7, 0.8, { at: [9.4, 1.1, 58.4], facing: '-z' });
    farPalms(b);
    // a barge in the lock, on its way down to the lower river
    hull(b, [-0.2, WATER, -47.25], DOWN, { L: 15, W: 4.2, side: 0.75, bow: 0.8, stern: 0.4, tipBow: 0.35, tipStern: 0.7, color: P.oakDark, deck: P.oak, strake: P.doorRed }, (y) => {
      b.box(2.6, 1.0, 6.4, P.linenSail, { at: [0, y, 1.4] });
      b.box(2.4, 1.7, 2.6, P.limewashNile, { at: [0, y, -4.4] });
      b.box(2.8, 0.1, 3.0, P.doorRed, { at: [0, y + 1.7, -4.4] });
      person(b, [0.9, y, 5.4], 0, { cloth: P.hajjBlue, head: P.gypsumWhite });
    });
    person(b, [-6.8, 0.6, -53.2], 0.4, { cloth: P.khedivalOchre, head: P.postRed });
    if (old) for (const [x, z] of [[-13, 40], [-12.4, 8], [-13.2, -22]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-13.2, 51.8], [12, 56.4]]) reeds(b, x, z, 8);
  },
};
