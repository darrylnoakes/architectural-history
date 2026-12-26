import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, STRAW, bench, bx, door, doorSide, drying, flats, floors, heap, jar, lampNiche, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oven, patches, pigeonPots, quern, sagLines, shelter, slits, stalks, trait, type Block, type Rect } from './shared';

/** c. AD 100: two floors on a vaulted cellar, tied with timber. */
export const romanHouse: BuildingDef = {
  id: 'roman-house',
  name: 'House of the Roman town',
  style: 'Roman and late antique vernacular',
  date: 'about AD 100',
  summary:
    'A house for people who may speak Egyptian at home and write Greek for the tax office. The walls are still of mud brick, laid in dipping courses, but wood is used freely: long beams tie the walls together, and doors and windows have proper wooden frames. ' +
    'Under the ground floor are vaulted store rooms, out of sight here but for their air holes at the foot of the wall. A square stair winding round a brick pier joins every floor from the cellar to the roof. ' +
    'Papyri show how such houses were shared: brothers and sisters might each inherit a third or a sixth, and the house was divided, or built up, to suit.',
  materials: ['sun-dried mud brick', 'timber tie-beams and frames', 'palm logs', 'stone steps'],
  lookFor: [
    { label: 'Tie-beams', note: 'Timbers laid along the wall and across its corners hold the brick together as the ground settles.', at: [0.6, 3.0, 7.7] },
    { label: 'Wooden door', note: 'A plank door in a heavy frame, up two stone steps, fastened with a sliding wooden bolt or lock.', at: [2.9, 1.6, 7.8] },
    { label: 'High barred windows', note: 'Small, just under the ceiling, and closed with wooden bars. Of the windows found at Karanis only two had shutters; others were stuffed with cloth or baskets.', at: [1.4, 5.3, 7.6] },
    { label: 'Cellar air hole', note: 'A slit at the foot of the wall gives air to the vaulted store rooms below, where grain and oil were kept.', at: [-0.2, 0.4, 7.8] },
    { label: 'Stair head', note: 'The stair comes out on the roof in a small hut of its own.', at: [2.9, 8.2, 1.8] },
    { label: 'Working yard', note: 'The oven, a rotary mill and the manger stand in the yard behind.', at: [-2.9, 1.3, -3.6] },
  ],
  modelledOn:
    'Generic, after the houses of Karanis in the Fayum, dug by the University of Michigan from 1924 to 1935 and far better preserved than any here. The later form follows Jeme, the Christian town in and round the temple of Medinet Habu at Thebes, whose houses Uvo Hoelscher recorded for the University of Chicago about 1930.',
  revisions: [
    { year: 650, note: 'By about 650 the house has been divided. One part has gone up to three floors behind a narrow front; the other has been cut down to a single storey with a door of its own. At Jeme, where family papers in Coptic record such shares, many houses were tall and narrow.' },
  ],
  build(b) {
    const s = doorSide(b);
    const late = b.since(650);
    const mud = oneOf(b, 'mud', [P.mudBrickEgypt, tint(P.mudBrickEgypt, 0.045), mix(P.mudBrickEgypt, P.nileMud, 0.35), mix(P.mudBrickEgypt, P.mudPlasterNile, 0.6)]);
    const wood = P.palmLog, joint = tint(mud, -0.05);
    const f1 = 3.0, up = 2.8, h2 = f1 + up + 0.65 + (b.variant ? trait(b, 'h') * 0.25 : 0);
    const cut = -s * (0.6 + (b.variant ? trait(b, 'cut') * 0.9 : 0.5)); // the party line inside the house
    const zb = 0.4, zf = 7.6;
    const span = (from: number, to: number): [number, number] => [Math.min(from, to), Math.max(from, to)];

    // ---- the two parts of the house
    const [a0, a1] = span(cut, s * 4.5), [c0, c1] = span(-s * 4.5, cut);
    const hA = late ? h2 + up : h2, hC = late ? 3.4 : h2;
    const A = mudBlock(b, a0, a1, zb, zf, hA, mud, { lean: 0.018, dip: 0.2, uneven: 0.05, key: 'a' });
    const C = mudBlock(b, c0, c1, zb, zf, hC, late ? tint(mud, 0.02) : mud, { lean: 0.018, dip: late ? 0.08 : 0.2, uneven: 0.05, key: 'c' });
    /** Joints, tie-beams and log ends on the front or back of one part. */
    const face = (k: Block, f: '+z' | '-z') => onFace(b, k, f, (u) => {
      const m = u((k.x0 + k.x1) / 2), w = k.x1 - k.x0;
      const ys = [];
      for (let y = 1.0; y < k.h - 0.5; y += 0.95) ys.push(y);
      sagLines(b, m - w / 2 + 0.15, m + w / 2 - 0.15, ys, 0.17, joint, 0.045);
      const ties: Rect[] = [];
      for (let y = f1 - 0.25; y < k.h; y += up) ties.push([m, y, w - 0.25, 0.13]);
      ties.push([m - w / 2 + 0.55, 1.45, 0.8, 0.11], [m + w / 2 - 0.55, 1.45, 0.8, 0.11]);
      flats(b, ties, wood, 0.035);
      logEnds(b, m - w / 2 + 0.5, m + w / 2 - 0.5, k.h - 0.85, 1.0, 0.18);
    });
    for (const f of ['+z', '-z'] as const) { face(A, f); face(C, f); }
    // the party walls
    for (const [k, f] of [[A, s > 0 ? '+x' : '-x'], [C, s > 0 ? '-x' : '+x']] as const)
      onFace(b, k, f, (u) => {
        const y = [1.0, 1.95, 2.9, 3.85, 4.8, 5.75, 6.7, 7.65].filter((v) => v < k.h - 0.5);
        sagLines(b, u(4) - 3.3, u(4) + 3.3, y, 0.17, joint, 0.045);
        const ties: Rect[] = [];
        for (let v = f1 - 0.25; v < k.h; v += up) ties.push([u(6.7), v, 1.4, 0.12], [u(1.3), v, 1.4, 0.12]);
        flats(b, ties, wood, 0.03);
        patches(b, [[u(5), 0.3, 2.4, 1.2], [u(2), 1.7, 1.7, 0.9]], P.mudPlasterNile);
      });

    // ---- the front: door, windows, air holes
    const dx = s * 2.9;
    onFace(b, A, '+z', () => {
      door(b, dx, 0.36, 0.95, 1.9, { leaf: tint(P.palmLog, -0.08), jamb: wood, lintel: tint(wood, -0.04), jw: 0.18, out: 0.13 });
      bx(b, dx + s * 0.1, dx + s * 0.4, 1.25, 1.37, 0.03, 0.11, P.cedarMast); // the bolt
      slits(b, [[s * 0.9, 2.05, 0.6, 0.5], [s * 0.7, f1 + 1.75, 0.62, 0.62], [s * 2.9, f1 + 1.75, 0.62, 0.62]], 3, wood);
      flats(b, [[s * 0.7, 0.14, 0.5, 0.22]], SHADE, 0.03);
      lampNiche(b, dx - s * 1.0, 1.55);
      if (late) slits(b, [[s * 0.7, f1 + up + 1.6, 0.55, 0.6], [s * 2.9, f1 + up + 1.6, 0.55, 0.6]], 2, wood);
    });
    onFace(b, C, '+z', () => {
      const m = (c0 + c1) / 2;
      flats(b, [[m + s * 0.9, 0.14, 0.5, 0.22]], SHADE, 0.03);
      if (late) {
        door(b, m, 0.05, 0.85, 1.8, { leaf: tint(P.palmLog, 0.03), jamb: wood });
        slits(b, [[m - s * 1.05, 2.05, 0.4, 0.36]], 2, wood);
      } else {
        slits(b, [[m, 2.05, 0.6, 0.5], [m, f1 + 1.75, 0.62, 0.62]], 3, wood);
        patches(b, [[m, 0.55, 2.0, 1.0]], P.mudPlasterNile, 0.02);
      }
    });
    onFace(b, A, '-z', (u) => {
      door(b, u(s * 1.1), 0.05, 0.9, 1.8, { jamb: wood });
      slits(b, [[u(s * 3.4), f1 + 1.7, 0.5, 0.5], [u(s * 1.0), f1 + 1.7, 0.5, 0.5]], 2, wood);
    });
    onFace(b, C, '-z', (u) => slits(b, [[u((c0 + c1) / 2), 2.0, 0.45, 0.4]], 2, wood));
    // stone steps
    bx(b, dx - 0.75, dx + 0.75, 0, 0.18, zf - 0.05, 7.98, P.thebanLimestone);
    bx(b, dx - 0.6, dx + 0.6, 0.18, 0.36, zf - 0.05, 7.82, tint(P.thebanLimestone, -0.03));

    // ---- the roofs
    const r = A.roof;
    const hx = s * 2.9;
    const hut = mudBlock(b, hx - 1.15, hx + 1.15, 0.75, 3.1, 2.1, tint(mud, 0.02), { y0: r, parapet: 0.12, dip: 0.05, key: 'hut' });
    onFace(b, hut, s > 0 ? '-x' : '+x', (u) => flats(b, [[u(1.9), 0.02, 0.75, 1.65]], SHADE));
    if (maybe(b, 'doves', 0.4, false)) onFace(b, hut, '+z', () => pigeonPots(b, hx - 0.8, 5, 0.9, 3));
    if (maybe(b, 'mat', 0.5)) shelter(b, ...span(s * 0.1, s * 2.9), 4.4, 6.9, r, 1.9);
    else drying(b, s * 1.4, 5.4, r, 2.4, 1.9, oneOf(b, 'crop', [0x7a3f28, P.wheatStubble, P.reliefYellow]));
    const cr = C.roof;
    if (maybe(b, 'fuel', 0.6)) stalks(b, [(c0 + c1) / 2, cr, 1.8], 2.0, 4, STRAW);
    for (let i = 0, k = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 2; i < k; i++) jar(b, [-s * 3.9, cr, 4.2 + i * 0.6], 0.2 + (i % 2) * 0.05, i % 2 ? P.terracotta : P.romanBrickEgypt, 1.5);

    // ---- behind: a low range, and the yard with its oven, mill and manger
    const wing = mudBlock(b, ...span(s * 1.7, s * 4.5), -5.6, zb, 2.9 + (b.variant ? trait(b, 'wing') * 0.4 : 0), mix(mud, P.mudPlasterNile, 0.35), { key: 'w' });
    onFace(b, wing, s > 0 ? '-x' : '+x', (u) => {
      door(b, u(-1.6), 0, 0.85, 1.75, { leaf: wood, jamb: wood });
      door(b, u(-4.3), 0, 0.85, 1.75, { jamb: wood });
      logEnds(b, Math.min(u(-5.1), u(0)), Math.max(u(-5.1), u(0)), 2.25, 1.0);
    });
    if (maybe(b, 'dry', 0.5)) drying(b, s * 3.1, -2.4, wing.roof, 1.7, 2.6, oneOf(b, 'crop2', [P.reliefYellow, 0x7a3f28]));
    floors(b, [[-4.4, 4.4, -7.9, zb + 0.1]], 0.02, tint(P.desertSand, -0.14));
    const yh = 2.0;
    mudWall(b, s * 4.32, -7.8, s * 4.32, -5.5, yh, mud);
    mudWall(b, -s * 4.32, zb, -s * 4.32, -7.8, yh, mud);
    mudWall(b, 4.4, -7.75, -4.4, -7.75, yh, mud);
    b.group({ at: [0, 0, -7.92], rotY: Math.PI }, () => door(b, s * 0.4, 0, 1.0, 1.75, { leaf: wood, jamb: wood }));
    b.group({ at: [0, 0, -7.58] }, () => flats(b, [[-s * 0.4, 0, 1.0, 1.75]], SHADE, 0.02));
    oven(b, [-s * 3.3, 0, -0.6], 0.55, s * 0.9, tint(P.romanBrickEgypt, 0.02), true);
    quern(b, [-s * 1.7, 0, -1.3], true);
    // the manger: a trough on a low wall, and the ass it feeds
    bench(b, ...span(-s * 4.1, -s * 3.4), -6.6, -3.0, 0.75, tint(mud, 0.03));
    floors(b, [[...span(-s * 3.95, -s * 3.55), -6.4, -3.2]], 0.765, P.wheatStubble);
    if (maybe(b, 'ass', 0.6)) donkey(b, [-s * 2.6, 0, -4.4], (-s * Math.PI) / 2);
    heap(b, [-s * 3.2, 0, -7.0], 0.6, 0.4, STRAW);
    jar(b, [s * 1.3, 0, -0.3], 0.27, P.romanBrickEgypt, 1.5);

    b.collider(9, zf - zb, { at: [0, 0, (zf + zb) / 2] });
    b.collider(2.8, 6, { at: [s * 3.1, 0, -2.6] });
    b.collider(0.4, 8.2, { at: [-s * 4.3, 0, -3.7] });
    b.collider(0.4, 2.4, { at: [s * 4.3, 0, -6.6] });
    b.collider(9, 0.4, { at: [0, 0, -7.75] });
  },
};
