import { P, neem, tint, type BuildingDef } from '@ah/kit';
import { oilLamp, standingStone } from './shared';

const BASE = 1.3; // top of the brick platform
const R = 3.7; // half-width of the temple, and radius of its round end
const ZA = -14.4, ZF = -6.6; // centre of the round end, and the front wall
const WALL = 3.3;
const RZ0 = -21, RZ1 = 3.2, RX = 9.6; // the railing

/** The barrel roof in section, from the eave to the ridge: half-width and height. */
const SEC: [number, number][] = [[R + 0.75, -0.42], [R + 0.35, 0.05], [R + 0.22, 0.7], [R - 0.1, 1.5], [R - 0.75, 2.35], [R - 1.75, 3.05], [R - 2.8, 3.5], [0, 3.95]];
const outline = (k: number, dy: number): [number, number][] => [...SEC.map(([x, y]) => [x + (x ? k : 0), y + dy] as [number, number]), ...[...SEC].slice(0, -1).reverse().map(([x, y]) => [-x - k, y + dy] as [number, number])];

export const apsidalTemple: BuildingDef = {
  id: 'apsidal-temple',
  name: 'Apsidal temple of the nagas',
  style: 'Kushan brick temple',
  date: 'c. AD 120',
  summary:
    'The god has a house now: a long hall of baked brick with one round end, where the image stands and round which the worshippers walk. ' +
    'The roof is a barrel of bent timber under tile, and its open end makes the horseshoe gable that stone carvers would go on copying for a thousand years. ' +
    'A stone railing encloses the ground, with a carved gateway, and steps lead down to a tank on the east. ' +
    'Under the Kushan kings, when this town was one of their capitals, Buddhists, Jains and the followers of Vasudeva (Krishna) and of the serpent gods all had their shrines here.',
  materials: ['large fired bricks', 'lime and mud plaster', 'timber ribs', 'clay tile', 'red spotted sandstone for railing and gateway'],
  lookFor: [
    { label: 'Round end (apse)', note: 'A half-circle at the back of the hall, so that people can walk round the image. The plan is shared with Buddhist halls of the same time.', at: [0, 3.4, ZA - R - 0.1] },
    { label: 'Horseshoe gable', note: 'The front of a roof of bent timber ribs, open above the door to light the hall. In stone, shrunk to a small arch motif, it will cover the temple towers of the 800s.', at: [0, BASE + WALL + 3.1, ZF + 1.0] },
    { label: 'Gateway (torana)', note: 'Two posts and curved beams with rolled ends, in stone cut as if it were wood. Carved beams from such a gate were dug up at Sonkh.', at: [0, 5.2, RZ1] },
    { label: 'Railing (vedika)', note: 'Posts, three lens-shaped rails and a rounded coping: the timber fence of the tree shrine turned to stone, and carved on both faces.', at: [6, 1.4, RZ1 + 0.1] },
    { label: 'Tank', note: 'Stepped water to the east of the temple, right for gods who were serpents of the waters, and for washing before worship.', at: [0, 0.1, 9.6] },
  ],
  modelledOn:
    'Apsidal Temple No. 2 at Sonkh, near Mathura, excavated by Herbert Hartel between 1966 and 1974: identified as a shrine of the nagas, on a brick platform, with railing, gateway and a pond to the east. It was probably founded before the Kushan kings and was long in use. Only foundations and carved fragments were found, so the walls and roof follow reliefs, and the size is approximate.',
  influences: ['hellenistic-gandhara'],
  build(b) {
    const brick = tint(P.kushanBrick, b.range(-0.015, 0.02));
    const plaster = P.chunam;
    const red = P.mathuraSpotted;
    const tile = P.khaprail;
    const wood = P.oak;

    // ---- the platform: brick, with mouldings at foot and top
    const PL = 18.2, PW = 12.4, PZ = -11.7;
    for (const [y, h, g, c] of [[0, 0.3, 0.3, tint(brick, -0.04)], [0.3, 0.12, 0.15, tint(brick, 0.03)], [0.42, 0.63, 0, brick], [1.05, 0.25, 0.16, tint(brick, 0.03)]] as [number, number, number, number][]) b.box(PW + g * 2, h, PL + g * 2, c, { at: [0, y, PZ] });
    b.box(PW - 0.2, 0.03, PL - 0.2, P.dungFloor, { at: [0, BASE, PZ] });
    b.deck(PW, PL, BASE, { at: [0, 0, PZ] });
    b.stairs(3, BASE, 2.6, 8, tint(brick, 0.03), { at: [0, 0, PZ + PL / 2 + 1.3] });
    b.sym((s) => b.box(0.5, 0.75, 2.4, brick, { at: [s * 1.78, 0, PZ + PL / 2 + 1.2] }));

    // ---- the walls: two straight sides, a half-circle, the front with its door
    const L = ZF - ZA, mid = (ZF + ZA) / 2;
    b.sym((s) => {
      b.box(0.8, WALL, L, plaster, { at: [s * (R - 0.4), BASE, mid] });
      b.box(1.0, 0.45, L + 0.1, brick, { at: [s * (R - 0.4), BASE, mid] });
      for (let i = 0; i < 4; i++) b.box(0.16, WALL - 0.45, 0.42, tint(plaster, -0.04), { at: [s * (R + 0.04), BASE + 0.45, ZA + 0.9 + i * 1.95] });
      b.box(R - 0.75, WALL, 0.8, plaster, { at: [s * (R / 2 + 0.375), BASE, ZF - 0.4] });
      b.box(R - 0.75, 0.45, 1.0, brick, { at: [s * (R / 2 + 0.375), BASE, ZF - 0.4] });
    });
    b.lathe([[R + 0.1, 0], [R + 0.1, 0.45], [R, 0.45], [R, WALL]], plaster, { at: [0, BASE, ZA], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    b.lathe([[R + 0.11, 0], [R + 0.11, 0.46], [R, 0.46]], brick, { at: [0, BASE, ZA], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    for (let i = 1; i < 6; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 6;
      b.box(0.42, WALL - 0.45, 0.2, tint(plaster, -0.04), { at: [Math.sin(a) * (R + 0.02), BASE + 0.45, ZA + Math.cos(a) * (R + 0.02)], rotY: a });
    }
    // door: a stone frame, a dark hall, and at the far end nothing but shadow
    b.box(1.5, 2.7, 0.5, tint(wood, -0.18), { at: [0, BASE, ZF - 0.55], jitter: false });
    b.sym((s) => b.box(0.3, 2.45, 0.95, red, { at: [s * 0.8, BASE, ZF - 0.38] }));
    b.box(2.5, 0.35, 1.0, red, { at: [0, BASE + 2.45, ZF - 0.38] });
    b.box(1.5, WALL - 2.8, 0.8, plaster, { at: [0, BASE + 2.8, ZF - 0.4] });
    // wall plate
    b.sym((s) => b.box(0.3, 0.2, L + 1.3, wood, { at: [s * (R + 0.1), BASE + WALL - 0.12, mid + 0.6] }));

    // ---- the roof: the same section drawn along the hall and swung round the end
    const y = BASE + WALL;
    const front = ZF + 0.9;
    b.extrude([...outline(0, 0), ...outline(-0.3, -0.3).reverse()], front - ZA, tile, { at: [0, y, (front + ZA) / 2] });
    b.lathe(SEC, tile, { at: [0, y, ZA], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    b.lathe([[R + 0.75, -0.42], [R - 0.2, -0.1]], tint(tile, -0.12), { at: [0, y, ZA], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    // raised courses where the tiles lap over a rib
    for (let i = 0; i < 4; i++) {
      const z = ZA + 0.2 + i * 2.35;
      const o = outline(0.09, 0.09), n = outline(-0.05, -0.05);
      b.extrude([...o, ...[...n].reverse()], 0.24, tint(tile, -0.05), { at: [0, y, z] });
    }
    // the gable: a wooden bargeboard, a wall set back under it, and the open horseshoe window
    {
      const o = outline(0.14, 0.14), n = outline(-0.42, -0.4);
      b.extrude([...o, ...[...n].reverse()], 0.24, wood, { at: [0, y, front + 0.1] });
      b.extrude([[-R + 0.2, -0.05], [R - 0.2, -0.05], [R - 0.15, 0.8], [R - 0.8, 2.0], [R - 1.8, 2.75], [0, 3.5], [-R + 1.8, 2.75], [-R + 0.8, 2.0], [-R + 0.15, 0.8]], 0.2, plaster, { at: [0, y, ZF - 0.1] });
      b.panel(3.1, 2.6, wood, { at: [0, y + 0.12, ZF], facing: '+z', shape: 'round', depth: 0.1 });
      b.panel(2.6, 2.3, tint(wood, -0.2), { at: [0, y + 0.2, ZF], facing: '+z', shape: 'round', depth: 0.14 });
      for (const x of [-0.8, 0, 0.8]) b.box(0.12, x ? 1.75 : 2.2, 0.1, P.tungOilWood, { at: [x, y + 0.2, ZF + 0.16] });
      b.box(2.6, 0.12, 0.1, P.tungOilWood, { at: [0, y + 1.0, ZF + 0.17] });
      // rib ends in the shadow of the gable
      for (const [x, h] of [[R - 0.35, 0.75], [R - 0.75, 1.75], [R - 1.6, 2.45], [R - 2.6, 2.95]] as [number, number][]) b.sym((s) => b.box(0.14, 0.14, 0.75, wood, { at: [s * x, y + h - 0.05, ZF + 0.45] }));
    }
    // pots of fired clay along the ridge
    for (const z of [ZA, ZA + 2.4, ZA + 4.8, ZA + 7.2]) b.lathe([[0.24, 0], [0.3, 0.2], [0.14, 0.34], [0.2, 0.44], [0, 0.85]], P.terracotta, { at: [0, y + 3.86, z], segs: 7 });

    // ---- railing, gateway, paved path and tank
    const o = { spacing: 2.0 } as const;
    b.vedika(RX * 2, 1.5, red, { at: [0, 0, RZ0], ...o });
    b.sym((s) => {
      b.vedika(RZ1 - RZ0 - 0.4, 1.5, red, { at: [s * RX, 0, (RZ0 + RZ1) / 2], rotY: Math.PI / 2, ...o });
      b.vedika(RX - 1.75, 1.5, red, { at: [s * (1.75 + (RX - 1.75) / 2), 0, RZ1], ...o });
      b.collider(0.4, RZ1 - RZ0, { at: [s * RX, 0, (RZ0 + RZ1) / 2] });
      b.collider(RX - 1.75, 0.4, { at: [s * (1.75 + (RX - 1.75) / 2), 0, RZ1] });
    });
    b.collider(RX * 2, 0.4, { at: [0, 0, RZ0] });
    b.torana(2.7, 5.4, red, { at: [0, 0, RZ1], beams: 2, crest: false, relief: tint(red, -0.08) });
    b.box(3, 0.08, 6.6, P.sandstone, { at: [0, 0, RZ1 + 1.0] });
    b.tank(11, 8.6, 2.3, { at: [0, 0, 14.4], color: brick, paving: P.sandstoneRed, water: 1.2, every: 0 });
    // guardians of the water at the head of the steps
    b.sym((s) => standingStone(b, 1.7, [s * 5.8, 0.08, 8.9], red, undefined));
    b.box(1.5, 0.7, 1.5, brick, { at: [5.6, 0, 0.4] });
    b.box(1.7, 0.12, 1.7, tint(red, 0.03), { at: [5.6, 0.7, 0.4] });

    neem(b, 9.5, [-11.5, 0, -14]);
    neem(b, 7.5, [12.2, 0, 2], { detail: 0, seed: 4 });

    // ---- lamps at the door, the steps and the altar
    b.sym((s) => {
      oilLamp(b, [s * 1.78, 0.75, PZ + PL / 2 + 1.6], 2);
      oilLamp(b, [s * 1.3, BASE, ZF + 0.6], 2, BASE);
    });
    oilLamp(b, [5.6, 0.82, 0.4], 2);
    b.collider(R * 2, ZF - ZA + R, { at: [0, 0, (ZF + ZA - R) / 2] });
  },
};
