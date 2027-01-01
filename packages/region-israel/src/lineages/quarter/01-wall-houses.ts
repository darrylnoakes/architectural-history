import { P, donkey, goat, roofRoller, tabun, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, ladder, pot, trait } from './shared';

/*
 * The town wall runs along x at the back, the enemy at -z. From the outside in: outer wall, chamber,
 * inner wall, then the house with its pillared side room and open yard, then the ring street at +z.
 */
const Z = { out: -6.8, a: -5.4, c: -3.5, inn: -2.6, back: -0.3, face: 3.7, front: 4.2, street: 6.8 };
const W = 6.5, X0 = -13, END = 14.9;
const WALK = 3.5; // top of the wall walk
const T = 0.5; // walls of the houses

export const wallHouses: BuildingDef = {
  id: 'wall-houses',
  name: 'Houses built into the town wall',
  style: 'Iron Age II, a planned row',
  date: 'about 950 to 733 BC',
  summary:
    'Four small houses stand side by side with the town wall for their back wall. The wall is of the casemate kind, two walls with rooms between, and each of those rooms is the back room of a house. ' +
    'Whoever laid out the town got both from the same stones: homes for families of modest means, and a wall with a clear street behind it for bringing up men in a siege. ' +
    'The best plan of such a row is that of Beersheba, dug by Yohanan Aharoni and, in the last season, Ze’ev Herzog, from 1969 to 1976, which is a little later than this one. At Gezer houses stood close behind the wall beside the gate, though not in so regular a row. ' +
    'What is found is the stone footing. The brick walls, the roofs and the top of the town wall are worked out from it.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber beams, brush and rolled earth'],
  lookFor: [
    { label: 'Casemate wall', note: 'Two parallel walls joined by cross walls. The hollow between them saves stone and gives each house a room; it could be filled with rubble if an enemy came.', at: [-3.2, 3.7, -4.6] },
    { label: 'Town wall as back wall', note: 'From outside there is only stone and brick, with no windows. How high it stood, and what ran along the top, is not known.', at: [6, 2.4, -6.95] },
    { label: 'Row of stone pillars', note: 'Single squared stones carry the roof of the side room and let in light from the yard. Animals or stores were kept behind them.', at: [-2.55, 1.5, 1.4] },
    { label: 'Ladder to the roof', note: 'In a house this size the flat roof was another room, for sleeping in summer and for drying crops. A second, shorter ladder leads on to the wall.', at: [6.0, 2.1, 0.4] },
    { label: 'Ring street', note: 'A lane about two and a half metres wide followed the wall right round the town. All the front doors open on it.', at: [8, 0.2, 5.4] },
    { label: 'Drain', note: 'One channel under the street, covered with stone slabs, takes the rainwater of all four yards.', at: [-9, 0.2, 5.0] },
  ],
  modelledOn: 'The houses along the wall of Beersheba, stratum II, of the later eighth century BC. Tell Beit Mirsim and Tell en-Nasbeh have similar rows. The four here are invented.',
  build(b) {
    const stone = P.fieldStone, mud = P.mudPlasterLevant, brick = tint(P.mudBrickCanaan, 0.02);
    const cut = 1; // the house opened when looked at closely
    // ---- the outer face of the town wall: stone, then brick
    b.ashlar(END * 2, WALK, Z.a - Z.out, stone, { at: [0, 0, (Z.a + Z.out) / 2], manner: 'rubble', only: ['-z'], stones: 190, upper: { from: 1.7, color: brick }, jitter: false });
    batch(b, (m) => {
      // parapet on the outer edge
      m.box(-END, END, WALK, WALK + 1.0, Z.out + 0.04, Z.out + 0.55, brick);
      // ground: packed earth in the houses, the street and its drain
      m.floor(-END, END, Z.a, Z.front, 0.05, P.rendzinaSoil);
      m.floor(-END, END, Z.front, Z.street, 0.06, tint(P.wadiGravel, -0.05));
      for (let i = 0; i < 20; i++) m.box(-14.6 + i * 1.48, -13.25 + i * 1.48, 0.05, 0.13, 4.72, 5.28, tint(P.mizziLimestone, ((i * 7) % 5) * 0.012 - 0.03));
      // cross walls of the casemates, in line with the party walls of the houses
      for (let i = 0; i <= 4; i++) m.box(X0 + i * W - 0.35, X0 + i * W + 0.35, 0, WALK - 0.32, Z.a, Z.c, brick);
      for (const s of [-1, 1]) m.box(s * END - (s > 0 ? 0.9 : 0), s * END + (s > 0 ? 0 : 0.9), 0, WALK - 0.32, Z.a, Z.inn, brick);
      for (const s of [-1, 1]) m.box(Math.min(s * 13.3, s * 14), Math.max(s * 13.3, s * 14), 0, WALK - 0.32, Z.c, Z.inn, brick);
    });
    for (let i = 0; i < 4; i++) {
      const x0 = X0 + i * W, x1 = x0 + W, s = i % 2 ? 1 : -1; // the side room lies on side s
      const h = 2.45 + [0.1, 0.35, 0, 0.25][(i + (b.variant ? Math.floor(trait(b, 'h') * 4) : 0)) % 4]; // underside of the roof
      const xp = s > 0 ? x1 - 2.55 : x0 + 2.55; // the pillars
      const open = i === cut && b.cutaway;
      const cw = tint(mud, (i % 3) * 0.02 - 0.02);
      batch(b, (m) => {
        // inner wall of the casemate, with the door from the house
        const dx = (x0 + x1) / 2 - s * 0.9;
        m.box(x0, dx - 0.5, 0, WALK - 0.32, Z.c, Z.inn, cw);
        m.box(dx + 0.5, x1, 0, WALK - 0.32, Z.c, Z.inn, cw);
        m.box(dx - 0.5, dx + 0.5, 1.75, WALK - 0.32, Z.c, Z.inn, cw, { under: true });
        // party walls
        const pw = (x: number, hh: number) => { m.box(x - T / 2, x + T / 2, 0, hh, Z.inn, Z.front - 0.02, cw); };
        if (i === 0) pw(x0 + T / 2, h + 0.55);
        pw(i === 3 ? x1 - T / 2 : x1, h + 0.55);
        if (i === 0) m.pane('-x', x0, Z.inn, Z.front, 0, 0.8, stone, 0.04);
        if (i === 3) m.pane('+x', x1, Z.inn, Z.front, 0, 0.8, stone, 0.04);
        // roofs: over the side room and across the back of the yard
        const [a, d] = s > 0 ? [xp - 0.3, x1 - T / 2] : [x0 + T / 2, xp + 0.3];
        const [e, g] = s > 0 ? [x0 + T / 2, xp - 0.3] : [xp + 0.3, x1 - T / 2];
        const rc = tint(mud, 0.03);
        if (!open) {
          m.box(a, d, h, h + 0.3, Z.inn, Z.face, rc, { under: true });
          m.box(e, g, h, h + 0.3, Z.inn, Z.back, rc, { under: true });
          for (let k = 0; k < 6; k++) m.box(e + 0.25 + k * 0.62, e + 0.39 + k * 0.62, h - 0.02, h + 0.13, Z.back, Z.back + 0.22, P.cedarBeam, { under: true });
          for (let k = 0; k < 6; k++) { const z = 0.35 + k * 0.62; m.box(s > 0 ? a - 0.2 : d, s > 0 ? a : d + 0.2, h - 0.02, h + 0.13, z, z + 0.14, P.cedarBeam, { under: true }); }
        } else for (let k = 0; k < 5; k++) m.box(a + 0.1, d, h, h + 0.14, -2.2 + k * 1.35, -2.06 + k * 1.35, P.cedarBeam, { under: true });
        // the walk on top of the wall
        if (!open) m.box(i ? x0 : -END, i === 3 ? END : x1, WALK - 0.32, WALK, Z.a, Z.inn, tint(mud, -0.02));
        // things of the house
        const xl = s > 0 ? e + 0.5 : g - 0.5;
        if (!open) { ladder(m, xl, [0.05, 1.0], [h + 0.75, Z.back + 0.1]); ladder(m, xl, [h + 0.3, Z.inn + 0.95], [WALK + 0.45, Z.inn + 0.05], 4); }
        for (let k = 0; k < 3; k++) pot(m, (s > 0 ? x1 - 0.7 : x0 + 0.7), 0.05, -1.9 + k * 0.75, 0.3, tint(P.terracotta, k * 0.02 - 0.03));
        m.loose(() => {
          m.box(xl + s * 1.4 - 0.2, xl + s * 1.4 + 0.2, 0.05, 0.2, 2.5, 3.1, P.basaltGalilee);
          if (i !== cut) m.floor((a + d) / 2 - 0.7, (a + d) / 2 + 0.6, 0.6, 2.2, h + 0.33, [P.barleyField, 0x8a5a4a, 0, 0x9aa05a][i] || P.barleyField);
        });
      });
      // the row of pillars, and the front wall: a tall part before the side room, a low one with the door before the yard
      b.pillarRow(Z.face - Z.inn - 0.4, h, P.mizziLimestone, { at: [xp, 0.05, (Z.face + Z.inn) / 2], axis: 'z', n: 4, size: 0.4, between: i % 2 ? 'troughs' : 'wall', gaps: [1], lintel: 'timber', seed: i + 2 });
      const wide = 2.9, narrow = W - wide, xa = s > 0 ? x1 - wide / 2 : x0 + wide / 2, xb = s > 0 ? x0 + narrow / 2 : x1 - narrow / 2;
      const look = { manner: 'rubble' as const, only: ['+z' as const], upper: { from: 0.85, color: cw }, jitter: false };
      b.ashlar(wide, h + 0.55, T, stone, { at: [xa, 0, Z.front - T / 2], ...look, stones: 22, openings: [{ sill: 1.75, w: 0.35, h: 0.4, reveal: 0.2, color: SHADE }], seed: i });
      b.ashlar(narrow, 2.25, T, stone, { at: [xb, 0, Z.front - T / 2], ...look, stones: 26, openings: [{ w: 0.95, h: 1.7, through: true }], seed: i + 5 });
      b.box(1.35, 0.14, T + 0.06, P.cedarBeam, { at: [xb, 1.7, Z.front - T / 2] });
      if (i % 2 === 0 || i === 1) tabun(b, [xb - s * 0.9, 0.05, 2.9], 0.5 * s, { r: 0.42, color: tint(mud, -0.06), lit: i < 2 });
    }
    b.light([-8.2, 0.05, 2.9], 2.2, 0xff8a3c);
    roofRoller(b, [-11.6, 2.86, -1.2], 0.3);
    roofRoller(b, [11.8, 3.01, 2.6], 1.4);
    goat(b, [-1.0, 0.05, 2.4], 2.6);
    goat(b, [11.8, 0.05, 1.4], -1.2, { grazing: true });
    donkey(b, [9.6, 0.06, 6.2], 1.5, { panniers: true });
    b.collider(END * 2, Z.inn - Z.out, { at: [0, 0, (Z.out + Z.inn) / 2] });
    for (let i = 0; i <= 4; i++) b.collider(T, Z.front - Z.inn, { at: [X0 + i * W, 0, (Z.front + Z.inn) / 2] });
    for (let i = 0; i < 4; i++) {
      const x0 = X0 + i * W, s = i % 2 ? 1 : -1;
      b.collider(2.9, T, { at: [s > 0 ? x0 + W - 1.45 : x0 + 1.45, 0, Z.front - T / 2] });
      for (const k of [-1, 1]) b.collider(1.3, T, { at: [(s > 0 ? x0 + 1.8 : x0 + W - 1.8) + k * 1.15, 0, Z.front - T / 2] });
    }
  },
};
