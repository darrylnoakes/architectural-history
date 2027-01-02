import { P, charpoy, cow, cycleRickshaw, handPump, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Batch, OLD, PAINTS, SHADE, batch, bicycle, dish, door, kiln, oneOf, pole, pot, rebar, scooter, tank, trait, washing, well, win } from './shared';

/*
 * The potters' ground, 28 x 24 with the road along +Z. Six small houses stand in a row across the
 * middle with a brick path before them and yards behind. The potters' well, the other well, the
 * kiln and the neem are where they were (drawn with the same numbers, so that they stay in place).
 */
const W = 4.4;
const X0 = -13.2;
const ZB = -8.6, ZF = -2.6; // back and front of the row
const BRICK = mix(P.rajBrick, P.brickOrange, 0.6);
const G = 0.4;
const H = 3.0;

export const puccaRow: BuildingDef = {
  id: 'pucca-row',
  name: 'Pucca houses',
  style: 'Grant-built brick and concrete',
  date: 'c. 2018',
  summary:
    'Six brick houses on the ground of the old potters’ lane, built with money from a government scheme, the Pradhan Mantri Awas Yojana, which began in 2015. The grant is paid to the owner in instalments as the work goes up, and the family adds its own labour and whatever it can borrow. ' +
    'Each has a room, a kitchen, a toilet and a flat concrete roof, on roughly 25 square metres. Pucca means solid, or properly built, as against the kutcha house of mud. ' +
    'In this imagined row the descendants of the potters and of the leather workers live in one row and draw from one pump, though few of the potters still work clay: steel, plastic and paper cups have taken most of the trade.',
  materials: ['fired brick', 'cement plaster', 'reinforced concrete roof', 'pressed steel doors', 'distemper'],
  lookFor: [
    { label: 'Flat concrete roof', note: 'A slab is the great gain over thatch. It keeps out rain and fire, and is a place to sleep, dry grain and build on later.', at: [-11, 4.3, -4.2] },
    { label: 'One colour each', note: 'The owner’s own choice, and often the last thing paid for.', at: [-6.6, 2.7, -2.5] },
    { label: 'Water tank', note: 'One to a house, filled from a pump when the current comes on.', at: [2.9, 4.9, -7.2] },
    { label: 'Old wells', note: 'Both are capped with a slab. The wall that once told people who might drink where is still standing round each.', at: [0.6, 1.2, 3.6] },
    { label: 'Last kiln', note: 'One family still fires small lamps for the festival of Diwali.', at: [4.6, 1.9, 8.4] },
  ],
  modelledOn: 'Generic.',
  build(b) {
    const hero = b.variant === 0;
    // ---- the ground, a brick path and a covered drain where the open one was
    batch(b, (m) => {
      m.floor(-13.9, 13.9, -11.9, 11.9, 0.012, P.dungFloor);
      m.floor(-13.9, 13.9, -1.4, 0.4, 0.03, mix(P.brickOrange, P.dungFloor, 0.35));
      m.floor(-4.0, -2.2, 0.4, 11.9, 0.03, mix(P.brickOrange, P.dungFloor, 0.35));
      for (let i = 0; i < 9; i++) m.box(X0 + i * 2.95, X0 + i * 2.95 + 2.8, 0, 0.08, -1.95, -1.5, P.rccGrey);
    });

    // ---- the row: one frame, six houses, each owner's paint on his own front
    const start = Math.floor(trait(b, 'paint') * PAINTS.length);
    const bare = hero ? 5 : Math.floor(trait(b, 'bare') * 6); // the one still waiting for its last instalment
    const up = hero ? 1 : Math.floor(trait(b, 'up') * 6); // the one that has begun another floor
    for (let i = 0; i < 6; i++) {
      const x0 = X0 + i * W, x1 = x0 + W, xc = x0 + W / 2;
      const s = hero ? (i % 2 ? -1 : 1) : trait(b, `s${i}`) < 0.5 ? 1 : -1;
      const c = i === bare ? tint(BRICK, 0.03) : PAINTS[(start + i * 2 + (i > 2 ? 1 : 0)) % PAINTS.length];
      const metal = oneOf(b, `d${i}`, [P.doorGreen, P.doorBlue, P.giSheetRust, P.steel]);
      const top = G + H;
      batch(b, (m) => {
        m.box(x0, x1, 0, G, ZB, ZF, P.cementPatch, { top: false });
        m.shell(x0, x1, ZB, ZF, G, top + 0.02, top + 0.72, 0.12, c, P.cementPatch);
        // the slab, thrown forward over the door
        m.box(x0 - 0.02, x1 + 0.02, top - 0.14, top + 0.02, ZF, ZF + 0.75, P.rccGrey, { under: true });
        const dark = i === bare ? P.rccGrey : tint(c, -0.12);
        m.pane('+z', ZF, x0, x1, G, G + 0.6, dark, 0.015); // a darker dado
        door(m, '+z', ZF, xc - s * 0.95, G, 1.0, 2.05, metal, dark);
        win(m, '+z', ZF, xc + s * 0.95, G + 0.95, 1.15, 1.1, metal, 4);
        m.steps(xc - s * 0.95 - 0.6, xc - s * 0.95 + 0.6, 0, G, ZF + 0.6, ZF, 2, P.cementPatch);
        win(m, '-z', ZB, xc - s * 0.9, G + 1.1, 0.9, 0.9, metal, 3);
        if (i === bare) for (const x of [x0 + 0.12, x1 - 0.12]) m.pane('+z', ZF, x - 0.12, x + 0.12, G, top - 0.14, P.rccGrey, 0.03);
        // the yard behind: the toilet in its corner, a wall on each side
        m.box(xc + s * 1.35 - 0.7, xc + s * 1.35 + 0.7, 0, 2.2, -10.3, ZB, i === bare ? c : P.limewash);
        m.pane('-z', -10.3, xc + s * 1.35 - 0.35, xc + s * 1.35 + 0.35, 0.1, 1.85, P.doorBlue, 0.02);
        m.box(x1 - 0.12, x1, 0, 1.3, -11.8, ZB, tint(BRICK, 0.05));
        if (i === 0) m.box(x0, x0 + 0.12, 0, 1.3, -11.8, ZB, tint(BRICK, 0.05));
        // the roof: a tank, and rods or a stack of brick for what comes next
        const rt = top + 0.02;
        const ty = i === up ? 0 : trait(b, `t${i}`);
        if (i !== bare && i !== up) tank(m, xc + s * 1.2, rt, ZB + 1.3, 0.5, 0.45 + ty * 0.2, ty < 0.75 ? P.sintexBlack : P.white);
        if (i === bare || trait(b, `r${i}`) < 0.3) for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [ZB + 0.2, ZF - 0.2]) rebar(m, x, top + 0.7, z, 0.8);
        if (i !== up && trait(b, `a${i}`) < 0.5) dish(m, xc - s * 1.6, rt, ZF - 0.7);
        if (i !== up && trait(b, `w${i}`) < 0.45) washing(m, [x0 + 0.4, rt + 1.8, -4.8], [x1 - 0.4, rt + 1.8, -5.2], 4, i + Math.floor(ty * 5));
        if (i === up) {
          // a room on the roof, bare brick, its walls just finished or still going up
          const done = hero || trait(b, 'done') < 0.6;
          const h = done ? 2.7 : 1.5, z1 = ZF - 2.2;
          m.shell(x0 + 0.02, x1 - 0.02, ZB + 0.02, z1, rt, done ? rt + h : rt + 0.03, rt + h + (done ? 0.2 : 0), 0.12, tint(BRICK, 0.05), P.cementPatch);
          if (done) {
            m.box(x0 - 0.05, x1 + 0.05, rt + h - 0.1, rt + h + 0.02, z1, z1 + 0.5, P.rccGrey, { under: true });
            win(m, '+z', z1, xc + s * 0.95, rt + 0.9, 1.1, 1.1, metal, 3);
            tank(m, xc, rt + h, ZB + 1.2, 0.5, 0.3);
          }
          door(m, '+z', z1, xc - s * 0.95, rt, 0.9, Math.min(2.0, h - 0.2), done ? metal : SHADE);
          for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [ZB + 0.2, z1 - 0.2]) rebar(m, x, rt + h + 0.1, z, 0.9);
          m.loose(() => m.box(xc + 0.8, xc + 1.8, rt, rt + 0.6, ZF - 1.3, ZF - 0.7, BRICK));
        }
      });
    }

    // ---- what the potters left: the well, the kiln, the other well, the tree
    batch(b, (m) => {
      well(m, OLD.well[0], OLD.well[1], 0.85, P.lakhauri, P.ghatStone, true);
      kiln(b, m, OLD.kiln[0], OLD.kiln[1], 1.75);
    });
    batch(b, (m) => well(m, OLD.otherWell[0], OLD.otherWell[1], 0.65, tint(P.mudWall, 0.02), tint(P.mudWall, -0.06), false));
    neem(b, 7.4, [OLD.neem[0], 0, OLD.neem[1]], { seed: b.seed });
    b.light([5.7, 0, 10.6], 2.6, 0xff7a30);
    batch(b, (m) => {
      m.turn([[1.12, 0.74], [1.12, 0.86], [0, 0.88]], 10, OLD.well[0], 0, OLD.well[1], P.rccGrey);
      m.turn([[0.92, 0.74], [0.92, 0.86], [0, 0.88]], 10, OLD.otherWell[0], 0, OLD.otherWell[1], P.rccGrey);
      // lamps and cups set out to dry, a few pots for sale
      for (let i = 0; i < 6; i++) pot(m, 1.2 + (i % 3) * 0.5, 0, 7.4 + Math.floor(i / 3) * 0.55, 0.2, i % 2 ? P.terracotta : tint(P.mudWall, -0.04));
      m.loose(() => {
        // a heap of sand and a stack of brick, for the house not finished
        if (hero || trait(b, 'heap') < 0.6) {
          m.turn([[1.0, 0], [0.55, 0.45], [0, 0.75]], 8, 12.2, 0, 7.6, P.riverSand);
          m.box(9.2, 10.6, 0, 0.75, 8.2, 9.0, BRICK);
        }
      });
      // the buffalo's trough and shed
      for (const x of [-12.9, -9.7]) for (const z of [3.4, 6.2]) m.box(x - 0.06, x + 0.06, 0, z < 4 ? 2.35 : 2.0, z - 0.06, z + 0.06, P.oakDark, { top: false });
      m.slope(-13.2, -9.4, 3.1, 2.4, 6.5, 2.0, P.giSheet, { t: 0.05 });
      m.box(-12.8, -11.4, 0, 0.55, 3.5, 4.0, P.cementPatch);
      m.loose(() => m.floor(-12.7, -11.5, 3.6, 3.9, 0.56, P.thatchOld));
      // the electric line along the path, and a street lamp of diodes
      for (const x of [-13.5, 8.2]) pole(m, x, 0.75, 7);
      for (const s of [-0.5, 0.5]) m.wire([-13.5, 6.75, 0.75 + s * 0.1], [8.2, 6.75, 0.75 + s * 0.1], 0.6);
      for (const x of [-11, -2.2, 2.2, 11]) m.wire([x < 0 ? -13.5 : 8.2, 6.2, 0.75], [x, G + H, ZF + 0.7], 0.35, 0.03);
      m.box(7.9, 8.5, 5.4, 5.5, 0.8, 2.0, P.windowLit, { under: true });
    });
    b.light([8.2, 0, 1.6], 4.5, 0xe8f2ff);

    // ---- the buffalo tied outside, the pump, what stands in the lane
    cow(b, [-10.9, 0, 5.4], trait(b, 'buf') < 0.5 ? 2.6 : -0.3, { color: 0x34302d, lying: !hero && trait(b, 'lie') < 0.5 });
    handPump(b, [6.9, 0, 3.4], -0.4);
    scooter(b, [-5.6, 0, 1.4], 1.9, oneOf(b, 'sc', [P.cladRed, P.black, P.cladBlue]));
    const e = hero ? 0 : trait(b, 'extra');
    if (e < 0.55) cycleRickshaw(b, [-6.2, 0, 7.6], 0.5);
    else bicycle(b, [-6.2, 0, 5.0], 0.7);
    if (trait(b, 'bed') < 0.7) charpoy(b, [3.2, 0, 1.9], 1.4);

    b.collider(6 * W, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(4.2, 4.2, { at: [OLD.kiln[0], 0, OLD.kiln[1]] });
    b.collider(2, 2, { at: [OLD.well[0], 0, OLD.well[1]] });
    b.collider(1.7, 1.7, { at: [OLD.otherWell[0], 0, OLD.otherWell[1]] });
    b.collider(3.8, 3.4, { at: [-11.3, 0, 4.8] });
  },
};
