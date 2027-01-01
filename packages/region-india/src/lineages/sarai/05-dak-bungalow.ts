import { P, handPump, mix, neem, spread, tint, tonga, type Builder, type BuildingDef } from '@ah/kit';
import { hearth, voids, well } from './shared';

/*
 * A small government bungalow in the middle of a compound: a core of three rooms and two dressing and
 * bath rooms, a veranda on all four sides, the kitchen, stable and servants' rooms in a row behind.
 */
const HZ = -2; // middle of the house
const CW = 13, CD = 7.6; // the core
const VD = 2.5; // veranda
const PL = 0.6;
const WALL = 4.5; // core wall
const EAVE = 2.75; // height of the veranda posts

/** A planter's long chair: a sloping cane seat and arms twice as long as they need be, to put the feet on. */
function longChair(b: Builder, x: number, y: number, z: number): void {
  return b.loose(() => {
    b.group({ at: [x, y, z] }, () => {
      b.beam([0, 0.38, 0.45], [0, 0.32, -0.1], 0.6, 0.06, P.wattle);
      b.beam([0, 0.32, -0.1], [0, 1.0, -0.6], 0.6, 0.06, P.wattle);
      b.sym((s) => {
        b.box(0.1, 0.05, 1.45, P.oakDark, { at: [s * 0.36, 0.55, 0.2] });
        for (const zz of [-0.4, 0.4]) b.box(0.06, 0.55, 0.06, P.oakDark, { at: [s * 0.34, 0, zz] });
      });
    });
  });
}

/** The government jeep of the 1960s. */
function jeep(b: Builder, x: number, z: number, rotY: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      const c = tint(P.olive, -0.18);
      b.box(1.5, 0.5, 3.3, c, { at: [0, 0.45, 0], jitter: false });
      b.box(1.0, 0.35, 1.1, c, { at: [0, 0.95, 1.05], jitter: false });
      b.box(1.45, 0.85, 1.75, tint(P.jurakuWall, -0.05), { at: [0, 0.98, -0.72], jitter: false });
      b.panel(1.25, 0.45, P.windowDark, { at: [0, 1.25, 0.16], facing: '+z', glow: false });
      for (const zz of [-1.05, 1.1]) b.sym((s) => b.log(0.36, 0.22, 0x1d1d1f, { at: [s * 0.74, 0, zz], segs: 8 }));
    });
  });
}

export const dakBungalow: BuildingDef = {
  id: 'dak-bungalow',
  name: 'Dak bungalow',
  style: 'Public works department, British Raj',
  date: 'c. 1872',
  summary:
    'A rest house kept by the government on a main road, first for the post (dak) and its passengers and then for any officer or European traveller. It is the plainest kind of bungalow: a dining room in the middle, a bedroom with dressing room and bath on each side, and a deep veranda all round under a tiled roof. ' +
    'A cook, the khansama, lived behind and served dinner, which by many a traveller’s account was a chicken that had been alive when the guest arrived. ' +
    'Guests paid a fixed fee and moved on when others needed the room. In practice it served officials and Europeans; pilgrims and ordinary travellers went to the sarai or the dharamshala.',
  materials: ['brick with lime plaster', 'country tiles on timber', 'lime and brick-dust floors', 'teak doors with slats'],
  lookFor: [
    { label: 'Veranda all round', note: 'Square plastered pillars and a low roof keep the sun off every wall. Most of the day was spent here.', at: [4.6, 2.6, HZ + CD / 2 + VD] },
    { label: 'Two-part roof', note: 'The veranda has its own lower slope of tiles. The strip of wall above it is pierced with small openings that let hot air out of the rooms.', at: [-3.2, 4.4, HZ + CD / 2 + 0.1] },
    { label: 'Long-armed chairs', note: 'Cane chairs with arms long enough to put one’s feet on, a fixture of every such veranda.', at: [-2.9, 1.7, HZ + CD / 2 + 1.5] },
    { label: 'Notice of charges', note: 'A framed board by the door set out the fees and rules; the complaints book lay on the table under it.', at: [1.35, 2.4, HZ + CD / 2 + 0.1] },
    { label: 'Cook-house and stable', note: 'Set well back from the house, for the smoke, the smell and the fear of fire. Travellers changed or rested horses here.', at: [-9.5, 2.9, -15.5] },
  ],
  modelledOn: 'Generic. The district gazetteer of 1911 mentions a dak bungalow at Mathura and inspection bungalows on the Delhi road, but gives no description of them.',
  influences: ['company-classical'],
  revisions: [{ year: 1960, note: 'The board at the gate now says that this is an Inspection House of the public works department. A jeep stands in the drive, there is electric light and a pump, and engineers on tour have first call on the rooms.' }],
  build(b) {
    const y1960 = b.since(1960);
    const wash = b.pick([P.limewash, mix(P.limewash, P.pwdYellow, 0.3), P.limewashOld]);
    const tile = b.pick([P.khaprail, tint(P.khaprail, 0.04), tint(P.khaprail, -0.03)]);
    const green = P.doorGreen;
    const W = CW + VD * 2, D = CD + VD * 2;

    // ---- compound: a low mud wall, gate piers, a drive of brick rubble in a loop
    const cx = 19.2, zf = 20.6, zb = -20.4;
    const wallC = P.mudWall;
    b.sym((s) => {
      b.box(0.4, 1.0, zf - zb, wallC, { at: [s * cx, 0, (zf + zb) / 2] });
      b.box(cx - 2.3, 1.0, 0.4, wallC, { at: [s * (cx + 2.3) / 2, 0, zf] });
      b.box(0.75, 1.9, 0.75, wash, { at: [s * 2.3, 0, zf] });
      b.pyramid(0.95, 0.95, 0.35, wash, { at: [s * 2.3, 1.9, zf] });
    });
    b.box(cx * 2, 1.0, 0.4, wallC, { at: [0, 0, zb] });
    const drive = mix(P.lakhauri, P.sand, 0.5);
    b.box(3.4, 0.05, 12, drive, { at: [0, 0, 14.2], jitter: false });
    b.box(9, 0.05, 3.4, drive, { at: [0, 0, 6.9], jitter: false });

    // ---- the house
    b.box(W + 0.4, PL, D + 0.4, P.rajBrick, { at: [0, 0, HZ] });
    b.box(W + 0.2, 0.05, D + 0.2, mix(P.lakhauri, P.sand, 0.35), { at: [0, PL, HZ], jitter: false });
    b.stairs(3, PL, 1.0, 3, P.rajBrick, { at: [0, 0, HZ + D / 2 + 0.7] });
    b.stairs(1.6, PL, 1.0, 3, P.rajBrick, { at: [-3, 0, HZ - D / 2 - 0.7], rotY: Math.PI });
    b.box(CW, WALL, CD, wash, { at: [0, PL, HZ] });
    for (const x of spread(7, -W / 2 + 0.3, W / 2 - 0.3)) for (const s of [1, -1]) b.box(0.42, EAVE, 0.42, wash, { at: [x, PL, HZ + s * (D / 2 - 0.3)] });
    for (const z of spread(4, -D / 2 + 0.3, D / 2 - 0.3).slice(1, 3)) b.sym((s) => b.box(0.42, EAVE, 0.42, wash, { at: [s * (W / 2 - 0.3), PL, HZ + z] }));
    b.sym((s) => {
      b.box(W, 0.28, 0.3, wash, { at: [0, PL + EAVE, HZ + s * (D / 2 - 0.3)] });
      b.box(0.3, 0.28, D, wash, { at: [s * (W / 2 - 0.3), PL + EAVE, HZ] });
    });
    // roofs: the skirt over the veranda, the hip over the rooms
    b.eaveSkirt(CW, CD, VD + 0.55, 1.15, tile, { at: [0, PL + EAVE - 0.08, HZ], sag: 0, upturn: 0, horn: 0, thick: 0.14, segs: 1, ridgeColor: tint(tile, -0.05) });
    b.hip(CW, CD, 2.35, tile, { at: [0, PL + WALL, HZ], overhang: 0.5 });
    b.box(CW - CD + 0.4, 0.2, 0.36, tint(tile, -0.06), { at: [0, PL + WALL + 2.25, HZ] });
    for (const x of [-2.6, 2.6]) b.chimney(0.6, 1.5, 0.6, wash, { at: [x, PL + WALL + 1.4, HZ - 1.1], pots: 1 });

    // doors with slatted leaves, the clerestory openings, the notice
    const doors = (z: number, facing: '+z' | '-z', xs: number[]) => {
      for (const x of xs) {
        b.panel(1.35, 2.35, P.white, { at: [x, PL, z], facing, depth: 0.05 });
        b.panel(1.15, 2.2, green, { at: [x, PL + 0.03, z], facing, depth: 0.08 });
      }
    };
    doors(HZ + CD / 2, '+z', [-4.6, 0, 4.6]);
    doors(HZ - CD / 2, '-z', [-4.6, 0, 4.6]);
    b.panel(0.85, 1.0, P.windowDark, { at: [0, PL + 1.15, HZ + CD / 2 + 0.08], facing: '+z', depth: 0.02 });
    b.sym((s) => b.window(1.1, 1.4, { at: [s * CW / 2, PL + 1.0, HZ + 1], facing: s > 0 ? '+x' : '-x', frame: green, bars: [2, 2] }));
    const vents: [number, number, number, number][] = [-4.6, -1.6, 1.6, 4.6].map((x) => [x, PL + 3.92, 0.6, 0.36]);
    voids(b, P.windowDark, vents, { at: [0, 0, HZ + CD / 2], square: true });
    voids(b, P.windowDark, vents, { at: [0, 0, HZ - CD / 2], rotY: Math.PI, square: true });
    b.panel(0.72, 0.95, P.oakDark, { at: [1.35, PL + 1.2, HZ + CD / 2], facing: '+z' });
    b.panel(0.6, 0.82, P.white, { at: [1.35, PL + 1.27, HZ + CD / 2], facing: '+z', depth: 0.08 });
    for (const y of [1.45, 1.6, 1.75, 1.9]) b.panel(0.42, 0.04, P.slate, { at: [1.35, PL + y, HZ + CD / 2], facing: '+z', depth: 0.1 });
    for (const x of [-3.2, -2.2, 3.4]) longChair(b, x, PL + 0.05, HZ + CD / 2 + 1.2);
    b.box(0.7, 0.62, 0.5, P.oakDark, { at: [2.4, PL + 0.05, HZ + CD / 2 + 1.0] });

    // ---- behind: cook-house, servants' rooms and stable under one long tiled roof
    b.group({ at: [0, 0, -17] }, () => {
      b.box(9, 2.6, 4, wash, { at: [-8.5, 0, 0] });
      b.gable(9, 4, 1.3, tile, { at: [-8.5, 2.6, 0], overhang: 0.45, wall: wash });
      for (const x of [-11.3, -8.3, -5.6]) b.panel(0.9, 1.9, green, { at: [x, 0, 2], facing: '+z' });
      b.chimney(0.55, 1.6, 0.55, wash, { at: [-11.4, 3.1, -0.6] });
      // the stable: open in front, three stalls
      b.box(9, 2.6, 0.3, wash, { at: [7.5, 0, -1.85] });
      for (const x of [3.15, 6, 9, 11.85]) b.box(0.3, 2.6, x === 3.15 || x === 11.85 ? 4 : 2.8, wash, { at: [x, 0, x === 3.15 || x === 11.85 ? 0 : -0.6] });
      b.gable(9, 4, 1.3, tile, { at: [7.5, 2.6, 0], overhang: 0.45, wall: wash });
      for (const x of [4.5, 7.5]) b.box(1.8, 0.7, 0.5, P.lakhauri, { at: [x, 0, -1.4] });
    });
    hearth(b, [-11.6, 0, -13.8]);
    b.light([-11.4, 0, -13.6], 3, 0xffa050);
    well(b, [12.5, 0, -9.5], 0.9, P.lakhauri, { kerb: 0.8, frame: P.oakDark });
    for (const [x, z] of [[-9.6, -12.4], [-8.9, -13.1], [-10.5, -11.6]] as const) {
      b.loose(() => {
        b.blob(0.17, P.oakSilver, { at: [x, 0.22, z], detail: 0, stretch: [0.8, 0.9, 1.2] });
        b.box(0.07, 0.2, 0.08, P.sindoor, { at: [x, 0.28, z + 0.2] });
      });
    }

    // ---- trees, and who has just arrived
    neem(b, 9.5, [-13.5, 0, 9], { seed: 1 });
    neem(b, 8.5, [13.8, 0, 11.5], { seed: 6 });
    neem(b, 8, [15.5, 0, -2], { seed: 9 });
    if (!y1960) {
      tonga(b, [4.8, 0, 7.4], Math.PI / 2);
      b.sphere(0.13, P.windowLit, { at: [0, PL + 2.4, HZ + CD / 2 + 0.6], segs: 6 }); // a kerosene lamp by the door
      b.light([0, PL, HZ + D / 2], 4.5, 0xffc070);
    } else {
      jeep(b, 4.4, 7.2, Math.PI / 2);
      b.box(2.6, 0.8, 0.1, P.pwdYellow, { at: [4.6, 1.15, zf + 0.25], jitter: false });
      for (const y of [1.35, 1.62]) b.box(2.0, 0.1, 0.04, P.black, { at: [4.6, y, zf + 0.32], jitter: false });
      handPump(b, [9.5, 0, -11.5], 0);
      b.cyl(0.09, 6.5, P.oakSilver, { at: [-16.5, 0, -4], segs: 6, jitter: false });
      b.box(1.2, 0.1, 0.1, P.oakSilver, { at: [-16.5, 6.1, -4], jitter: false });
      b.beam([-16.5, 6.2, -4], [-CW / 2, PL + WALL - 0.2, HZ - 1], 0.03, 0.03, P.black, { jitter: false });
      for (const x of [-4.6, 0, 4.6]) b.sphere(0.13, P.windowLit, { at: [x, PL + EAVE - 0.1, HZ + CD / 2 + 1.3], segs: 6, jitter: false });
      b.light([0, PL, HZ + D / 2], 6, 0xffe2b0);
    }

    b.collider(CW, CD, { at: [0, 0, HZ] });
    b.sym((s) => {
      b.collider(0.4, zf - zb, { at: [s * cx, 0, 0] });
      b.collider(cx - 2, 0.6, { at: [s * (cx + 2) / 2, 0, zf] });
    });
    b.collider(cx * 2, 0.4, { at: [0, 0, zb] });
    b.collider(9, 4, { at: [-8.5, 0, -17] });
    b.collider(9, 0.5, { at: [7.5, 0, -18.8] });
    b.deck(W + 0.2, D + 0.2, PL + 0.05, { at: [0, 0, HZ] });
  },
};
