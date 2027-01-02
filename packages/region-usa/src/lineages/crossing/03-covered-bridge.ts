import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { END, FOOT, hump, side, band, steps, bar, cutwaterPier, soup, boxSoup, type ZY } from './shared';

/** A small toll house of white boards, door toward -X (the road), with its board of tolls. */
function tollHouse(b: Builder): void {
  const W = 3.2;
  const D = 3.6;
  const H = 2.8;
  b.box(W + 0.2, 0.35, D + 0.2, P.fieldstone);
  b.box(W, H, D, P.clapboard, { at: [0, 0.35, 0] });
  // clapboard lines on the two long faces
  const lines: number[] = [];
  for (const y of steps(9, 0.6, H + 0.1)) {
    boxSoup(lines, -W / 2 - 0.03, -W / 2, y, y + 0.03, -D / 2, D / 2);
    boxSoup(lines, W / 2, W / 2 + 0.03, y, y + 0.03, -D / 2, D / 2);
  }
  soup(b, lines, tint(P.clapboard, -0.12));
  b.gable(W, D, 1.3, P.cedarShake, { at: [0, H + 0.35, 0], ridge: 'z', overhang: 0.3, wall: P.clapboard });
  b.chimney(0.55, 1.6, 0.55, P.brickRed, { at: [0, H + 0.35 + 0.4, -D / 2 + 0.5] });
  b.panel(0.95, 2.0, P.shutterGreen, { at: [-W / 2 - 0.02, 0.35, -0.6], facing: '-x' });
  b.window(0.75, 1.15, { at: [-W / 2 - 0.02, 1.1, 0.95], facing: '-x', bars: [2, 3] });
  b.window(0.75, 1.15, { at: [0, 1.1, D / 2 + 0.02], facing: '+z', bars: [2, 3] });
  b.window(0.75, 1.15, { at: [W / 2 + 0.02, 1.1, 0], facing: '+x', bars: [2, 3] });
  b.window(0.75, 1.15, { at: [0, 1.1, -D / 2 - 0.02], facing: '-z', bars: [2, 3] });
  for (const z of [0.95]) b.sym((k) => b.panel(0.3, 1.15, P.shutterGreen, { at: [-W / 2 - 0.02, 1.1, z + k * 0.55], facing: '-x' }));
  // the board of tolls by the door
  b.panel(0.8, 1.0, P.white, { at: [-W / 2 - 0.02, 1.2, -1.45], facing: '-x' });
  for (const y of steps(4, 1.35, 2.0)) b.panel(0.6, 0.04, P.black, { at: [-W / 2 - 0.04, y, -1.45], facing: '-x' });
}

export const coveredBridge: BuildingDef = {
  id: 'covered-bridge',
  name: 'Covered bridge',
  style: 'Federal',
  date: '1806',
  summary:
    'A turnpike-age bridge company, chartered by the state and paid by tolls, throws a timber bridge across the river in three spans on two stone piers. ' +
    'Each side is a great arch-truss: a timber truss of posts and braces stiffened by a curved arch of timbers bolted to it, which springs from the piers well below the road and rises almost to the roof. ' +
    'The whole is boarded in and roofed with shingles, not for the travellers but to keep rain off the joints, where rot starts; covered, the timbers lasted generations. ' +
    'Timothy Palmer of Newburyport, whose Permanent Bridge at Philadelphia, finished in 1805, had just been roofed and boarded in as the first covered bridge in the country, built the bridge at Easton that this one follows, and covered bridges became the usual American river crossing for most of a century.',
  materials: ['white pine and oak timber', 'pine weatherboards', 'cedar shingles', 'cut stone piers', 'iron bolts'],
  modelledOn:
    'Timothy Palmer’s bridge over the Delaware at Easton (opened 1806, replaced 1895): three timber spans of about 155 ft on two stone piers, boarded and roofed. Much shorter here; the cutwaters and the row of small windows under the eaves are generic, and the truss shown is the arch-truss as Palmer and Theodore Burr built it, simplified',
  lookFor: [
    { label: 'Arch-truss', note: 'A timber truss of upright posts and diagonal braces, with a laminated timber arch bolted on, springing from the piers: open the bridge to see it.', at: [-3.6, 3.0, 8.1] },
    { label: 'Weatherboarding', note: 'The sides are boarded to keep the trusses dry. The boarding dips in shallow curves between the piers, where the arches spring low.', at: [-4.3, 1.6, -8.3] },
    { label: 'Stone pier and cutwater', note: 'Cut-stone piers with pointed ends upstream and down split the current and ice floes.', at: [-5.3, -0.9, 4.6] },
    { label: 'Portal', note: 'Each end is boarded round a wide opening, high enough for a loaded hay wagon.', at: [0, 4.4, 13.9] },
    { label: 'Toll house', note: 'The bridge company’s keeper lives here and takes the toll; the rates for a walker, a horse, a wagon or a drove of cattle are posted on the board by the door.', at: [4.3, 1.7, 14.85] },
  ],
  influences: ['covered-bridge'],
  build(b) {
    b.noCollide();
    const open = b.cutaway;
    const crown = 0.5;
    const f = hump(crown);
    b.deck(7.4, 34, crown, { yEnds: 0 });

    const HW = 4.15; // half width to the boarding
    const TX = 3.85; // truss planes
    const ZE = 13.8; // ends of the covered body (portals)
    const E = 5.0; // eaves
    const SP = -0.6; // springing of the arches, on the pier tops
    const piers = [-4.6, 4.6];
    const PT = 1.8; // pier thickness along Z
    const AB = 11.6; // face of each abutment
    const spans: [number, number][] = [
      [-AB, piers[0] - PT / 2],
      [piers[0] + PT / 2, piers[1] - PT / 2],
      [piers[1] + PT / 2, AB],
    ];
    const timber = mix(P.pine, P.oak, 0.45);
    const timberD = tint(timber, -0.08);
    const board = b.pick([mix(P.oakSilver, P.cedar, 0.35), tint(P.barnRed, 0.04), mix(P.oakSilver, P.clapboardBuff, 0.4)]);
    const stone = b.pick([P.fieldstone, mix(P.fieldstone, P.brownstone, 0.25), P.granite]);
    const shingle = P.cedarShake;

    // -------------------------------------------------------- masonry
    for (const z of piers) {
      cutwaterPier(b, { z, len: 2 * HW + 0.6, thick: PT, nose: 1.4, y0: FOOT, h: SP - 0.12 - FOOT, color: stone });
      cutwaterPier(b, { z, len: 2 * HW + 0.8, thick: PT + 0.2, nose: 1.5, y0: SP - 0.32, h: 0.2, color: tint(stone, 0.06) });
      for (const y of [-2.0, -1.6]) b.box(2 * HW + 0.64, 0.04, PT + 0.04, tint(stone, -0.1), { at: [0, y, z], jitter: false });
    }
    b.sym((s) => {
      // abutment on the bank, with wing walls, up to the sill of the bridge
      b.box(2 * HW + 1.0, SP - 0.12 - FOOT, ZE + 0.4 - AB, stone, { at: [0, FOOT, s * ((AB + ZE + 0.4) / 2)] });
      b.sym((k) => b.box(0.7, -FOOT + 0.2, 3.6, stone, { at: [k * (HW + 0.85), FOOT, s * (AB + 1.6)] }));
      for (const y of [-2.0, -1.6]) b.box(2 * HW + 1.04, 0.04, 0.04, tint(stone, -0.1), { at: [0, y, s * AB], jitter: false });
    });

    // -------------------------------------------------------- the trusses (always built; boarded in unless open)
    const ar = (za: number, zb: number) => {
      const zm = (za + zb) / 2;
      const half = (zb - za) / 2;
      const top = E - 1.3;
      return (z: number) => SP + (top - SP) * Math.sqrt(Math.max(0, 1 - ((z - zm) / half) ** 2));
    };
    const TOP = E - 0.35; // top chord, level
    const bot = (z: number) => f(z) - 0.42; // bottom chord, under the floor
    b.sym((k) => {
      const x = k * TX;
      band(b, x, 0.3, -ZE, ZE, (z) => TOP - 0.3, () => TOP, timber, 2);
      band(b, x, 0.3, -ZE, ZE, (z) => bot(z), (z) => bot(z) + 0.3, timber, 16);
      // posts and braces: a multiple king-post truss, the braces leaning toward mid-river
      const zs = steps(18, -ZE + 0.3, ZE - 0.3);
      for (const z of zs) b.box(0.24, TOP - 0.3 - bot(z) - 0.3, 0.24, timber, { at: [x, bot(z) + 0.3, z] });
      for (let i = 0; i < zs.length - 1; i++) {
        const za = zs[i];
        const zb = zs[i + 1];
        if (za + zb < 0) bar(b, [x, bot(za) + 0.3, za], [x, TOP - 0.3, zb], 0.16, 0.2, timberD);
        else bar(b, [x, TOP - 0.3, za], [x, bot(zb) + 0.3, zb], 0.16, 0.2, timberD);
      }
      // the arches, one rib each side of the truss, springing from the piers and abutments
      for (const [za, zb] of spans) {
        const a = ar(za, zb);
        for (const dx of [-0.2, 0.2]) band(b, x + dx, 0.13, za + 0.02, zb - 0.02, (z) => a(z) - 0.42, a, tint(timber, 0.05), 16);
      }
    });
    // the floor: cross beams and a plank road, and lateral bracing between the top chords
    const floor: number[] = [];
    for (const z of steps(30, -ZE + 0.2, ZE - 0.2)) boxSoup(floor, -TX, TX, bot(z) + 0.05, f(z) - 0.08, z - 0.12, z + 0.12);
    soup(b, floor, timberD);
    band(b, 0, 2 * TX - 0.3, -ZE, ZE, (z) => f(z) - 0.08, f, mix(P.oakSilver, P.oak, 0.3), 24);
    for (const z of steps(10, -ZE + 0.3, ZE - 0.3)) b.box(2 * TX, 0.2, 0.2, timberD, { at: [0, TOP - 0.2, z] });
    const zl = steps(10, -ZE + 0.3, ZE - 0.3);
    for (let i = 0; i < zl.length - 1; i++) {
      bar(b, [-TX, TOP - 0.1, zl[i]], [TX, TOP - 0.1, zl[i + 1]], 0.12, 0.12, timberD);
      bar(b, [TX, TOP - 0.1, zl[i]], [-TX, TOP - 0.1, zl[i + 1]], 0.12, 0.12, timberD);
    }
    // a low curb along each side of the roadway
    b.sym((k) => band(b, k * (TX - 0.3), 0.25, -ZE, ZE, f, (z) => f(z) + 0.22, timberD, 16));

    // -------------------------------------------------------- the boarding
    // lower edge: down on the pier and abutment sills, curving up between them under the floor
    const lower = (z: number): number => {
      for (const [za, zb] of spans) {
        if (z > za && z < zb) {
          const zm = (za + zb) / 2;
          const half = (zb - za) / 2;
          return SP + (f(zm) - 0.55 - SP) * (1 - ((z - zm) / half) ** 2);
        }
      }
      return SP;
    };
    const brk = new Set<number>([-ZE, ZE]);
    for (const [za, zb] of spans) for (const z of steps(10, za, zb)) brk.add(z);
    const zsB = [...brk].sort((p, q) => p - q);
    const wall: ZY[] = [[-ZE, E], [ZE, E], ...zsB.reverse().map((z) => [z, lower(z)] as ZY)];
    const winZ = steps(9, -ZE + 1.6, ZE - 1.6);
    b.sym((k) => {
      if (open && k > 0) return;
      const x = k * HW;
      side(b, wall, 0.1, board, x);
      // batten lines and a fascia under the eaves
      band(b, x + k * 0.04, 0.06, -ZE, ZE, () => E - 0.3, () => E, tint(board, -0.1), 2);
      for (const z of winZ) b.window(0.6, 0.55, { at: [x + k * 0.05, E - 1.3, z], facing: k > 0 ? '+x' : '-x', frame: tint(board, 0.08), glass: P.windowDark });
    });

    // -------------------------------------------------------- portals and roof
    b.sym((s) => {
      const y0 = f(ZE) - 0.45;
      const ow = 3.2; // half width of the opening
      const oh = 4.0; // opening height above the road
      const rd = f(ZE);
      const hole: [number, number][] = [[-ow, rd - y0]];
      for (const t of steps(8, 0, 1)) {
        const xx = -ow + 2 * ow * t;
        hole.push([xx, rd - y0 + oh - 0.6 + 0.6 * Math.sin(Math.PI * t)]);
      }
      hole.push([ow, rd - y0]);
      b.extrude(
        [[-HW - 0.05, 0], [HW + 0.05, 0], [HW + 0.05, E - y0], [-HW - 0.05, E - y0]],
        0.16,
        tint(board, 0.03),
        { at: [0, y0, s * ZE], holes: [hole] },
      );
      // the road on the approach beyond the portal
      band(b, 0, 7.0, s > 0 ? ZE : -END, s > 0 ? END : -ZE, (z) => f(z) - 0.3, f, mix(P.earth, P.gravel, 0.4), 6);
    });
    if (!open) {
      b.gable(2 * HW + 0.1, 2 * ZE, 1.7, shingle, { at: [0, E, 0], ridge: 'z', overhang: 0.35, wall: tint(board, 0.03), thick: 0.14 });
    } else {
      // the gable boards over the portals stay; only the roof covering comes off
      b.sym((s) => b.extrude([[-HW - 0.05, 0], [HW + 0.05, 0], [0, 1.7]], 0.16, tint(board, 0.03), { at: [0, E, s * ZE] }));
    }

    // -------------------------------------------------------- toll house and the bank
    b.group({ at: [6.0, 0, 16.3] }, () => tollHouse(b));
    shadeTree(b, 6.5, { kind: 'round', at: [-5.6, 0, -16.6], color: mix(P.leaf, P.olive, 0.3) });
    shadeTree(b, 5.0, { kind: 'round', at: [-6.0, 0, 16.8] });
  },
};
