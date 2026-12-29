import { P, cisternHead, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, archFlats, bx, crossArch, door, drying, flats, floors, flight, hand, holes, jar, lampNiche, maybe, onFace, onPlane, oneOf, room, shelter, size, trait, vaultHut, yardWall, type Side } from './shared';

/** About 140 BC: rooms on two sides of a walled yard, with a stepped bath cut in the chalk below it. */
export const ritualBathHouse: BuildingDef = {
  id: 'ritual-bath-house',
  name: 'House with a ritual bath',
  style: 'Hasmonean and Herodian',
  date: 'about 140 BC',
  summary:
    'About 142 BC, says the First Book of Maccabees, Simon the Hasmonean took Gezer, put its people out and settled there others who kept the law. Houses like this one, of rough limestone round a walled yard, spread through the hill villages after that. ' +
    'What sets them apart lies underground: a plastered pool with broad steps, filled with rain, in which people bathed to be ritually clean. ' +
    'Under the rooms the soft chalk was cut away for cisterns, stores and, in the end, hiding places.',
  materials: ['rough limestone', 'chalk bedrock', 'lime plaster', 'timber beams and rolled mud'],
  lookFor: [
    { label: 'Stepped bath', note: 'The steps run the full width of the pool, so that a person could walk down until the water covered them. A low vault keeps out sun and dirt.', at: [2.2, 1.3, 1.6] },
    { label: 'Gutter', note: 'The bath had to fill by itself, with rain. Here a gutter leads it off the roof.', at: [2.2, 2.7, -2.4] },
    { label: 'Arch under the roof', note: 'Long beams were scarce. A stone arch across the larger room halves the distance they must span.', at: [-1.7, 2.6, -4.6] },
    { label: 'Stone cups and jars', note: 'Soft chalk, cut or turned on a lathe. By Jewish law a stone vessel could not become unclean, so they are common in Jewish houses of this age.', at: [-1.9, 0.8, 3.0] },
    { label: 'Rock-cut cellar', note: 'A cool store under the house, reached by steps cut in the chalk.', at: [0.4, 0.4, -4.4] },
  ],
  modelledOn:
    'Generic, from houses dug at Umm el-Umdan by Modi’in, at Qiryat Sefer and at Horvat ’Ethri in the hills (Boaz Zissu and Amir Ganor, 1999 to 2001). Stepped baths of this age have been found at Gezer itself.',
  revisions: [
    { year: 20, note: 'By about AD 20 the steps have a low plastered ridge down the middle. It is usually explained as keeping those going down apart from those coming up clean.' },
    { year: 132, note: 'By AD 132, on the eve of the revolt of Bar Kokhba, a crawl tunnel leaves the cellar behind a slab. Dozens of villages in these hills have such hiding places.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, inner: Side = s > 0 ? '+x' : '-x';
    const stone = oneOf(b, 'stone', [P.mizziLimestone, mix(P.mizziLimestone, P.fieldStone, 0.45), tint(P.mizziLimestone, -0.03)]), mortar = tint(stone, -0.05);
    const mud = P.mudPlasterLevant, chalk = P.nariChalk, H = size(b, 'h', 2.9, 3.35, 3.1), lay = { stone: 1.15, course: 0.5, rough: 0.8 };
    const wx = -s * 2.4, zf = -2.95, wz = size(b, 'wing', 2.6, 5.4, 4.0), bathX = s * 2.2, bathZ = 0.7, cx = s * 0.4;

    // (looked at closely, the ground over the bath and the cellar is laid by `cutPits`)
    floors(b, cut ? [[wx - s * 0.1, s * 5.7, 4.3, 7.5], [s * 5.0, s * 5.7, zf - 0.1, 4.3], [-s * 5.8, wx, wz - 0.1, 7.5]] : [[wx - s * 0.1, s * 5.7, zf - 0.1, 7.5], [-s * 5.8, wx, wz - 0.1, 7.5]], 0.03, mix(chalk, P.rendzinaSoil, 0.4));

    // ---- the big room with its arch, a smaller one beside it, and the wing down the side of the yard
    const big = room(b, -s * 5.95, s * 2.5, -7.8, zf, H, mortar, { foot: 0.02, stone, show: ['+z', '-z'], all: true, lay, parapet: 0.3, t: 0.5, floor: mud, key: 'big', ...(cut ? { open: 0.03, bare: true, inside: P.limePlasterLevant } : {}) });
    const small = room(b, s * 2.48, s * 5.95, -7.8, zf, H, mortar, { foot: 0.02, stone, show: ['+z', '-z'], all: true, lay, parapet: 0.3, floor: mud, key: 'small' });
    const wing = room(b, -s * 5.95, wx, zf - 0.02, wz, H - 0.3, mortar, { foot: 0.02, stone, show: [inner, '+z'], all: true, lay, parapet: 0.3, floor: mud, key: 'wing' });
    const frame = { jamb: tint(P.mizziLimestone, 0.05), lintel: tint(P.mizziLimestone, 0.04), jw: 0.2 };
    onFace(b, big, '+z', () => { door(b, -s * 1.1, 0, 0.95, 1.75, frame); holes(b, [[s * 1.3, 1.9, 0.4, 0.45]], tint(stone, 0.05)); lampNiche(b, -s * 0.2, 1.3); });
    onFace(b, small, '+z', () => door(b, s * 4.3, 0, 0.85, 1.7, { ...frame, leaf: P.cedarBeam }));
    onFace(b, wing, inner, (u) => { door(b, u(-1.2), 0, 0.85, 1.7, { ...frame, leaf: P.cedarBeam }); holes(b, [[u(wz - 1.2), 1.7, 0.4, 0.45]], tint(stone, 0.05)); });
    const up = room(b, s * 5.93, s * size(b, 'uw', 0.9, 2.6, 2.55), -7.78, zf - 0.02, 2.55, mortar, { y0: small.roof, foot: 0.02, stone, show: ['+z', '-z'], all: true, lay, parapet: 0.28, floor: mud, t: 0.28, key: 'up' });
    const um = (up.x0 + up.x1) / 2;
    onFace(b, up, '+z', () => holes(b, [[um - 0.75, 0.95, 0.5, 0.6], [um + 0.75, 0.95, 0.5, 0.6]], tint(stone, 0.05)));
    onFace(b, up, s > 0 ? '-x' : '+x', (u) => flats(b, [[u(-5.2), 0.05, 0.8, 1.6]], SHADE));
    flight(b, 0.85, big.roof + 0.1, 3.6, 11, stone, [wx + s * 0.5, 0.02, 0.75]);
    bx(b, wx + s * 0.05, wx + s * 0.95, 0, big.roof + 0.1, zf - 0.15, -2.85, stone);

    if (cut) {
      // the roof is off: the arch, some of its beams, and the plaster on the walls
      crossArch(b, -s * 1.7, -7.35, zf - 0.42, H - 0.5, 0.5, stone, 0.05);
      for (const z of [-7.0, -6.3, -5.6]) bx(b, -s * 5.6, -s * 1.5, H - 0.5, H - 0.34, z - 0.08, z + 0.08, P.cedarBeam);
      floors(b, [[-s * 5.5, -s * 3.4, -7.35, zf - 0.45], [-s * 3.4, s * 2.05, -7.35, -7.0]], 0.05, chalk);
      b.cutPits(
        [
          { x: bathX, z: bathZ, w: 2, d: 3.5, depth: 2, steps: { side: '+z', riser: 0.25, tread: 0.32 }, water: 1.05, color: P.cisternPlaster },
          { x: cx, z: -4.45, w: 2.6, d: 1.5, depth: 2.2, steps: { side: s > 0 ? '-x' : '+x', w: 0.7, at: 0.4 * s, riser: 0.27, tread: 0.24 }, color: P.chalkCut },
        ],
        { paving: chalk, rough: false },
      );
      // the wall that carried the vault, cut down
      for (const k of [1, -1]) bx(b, bathX + k * 1.05, bathX + k * 1.4, 0.05, 0.5, bathZ - 2.1, bathZ + 1.3, stone);
      bx(b, bathX - 1.05, bathX + 1.05, 0.05, 0.75, bathZ - 2.1, bathZ - 1.78, stone);
      for (const i of [0, 1]) jar(b, [cx + s * (0.35 + i * 0.55), -2.19, -4.85], 0.24, i ? P.terracotta : undefined, 1.2);
    } else {
      const top = oneOf(b, 'roof', ['crop', 'none', 'mat', 'crop']);
      if (top === 'crop') drying(b, -s * 2.6, -5.4, big.roof, 3, 2.2, oneOf(b, 'crop', [0x5b2b3c, P.barleyField, P.oliveLeaf]));
      if (top === 'mat') shelter(b, -s * 4.8, -s * 1.8, -7.2, -4.6, big.roof, 1.7);
      vaultHut(b, bathX, bathZ - 2.1, bathZ + 1.3, 1.4, 0.75, P.limePlasterLevant, stone);
    }
    // the gutter from the roof to the bath
    b.beam([bathX, H - 0.32, zf - 0.1], [bathX, cut ? 1.0 : 1.75, bathZ - 1.9], 0.2, 0.14, tint(P.terracotta, 0.03), Q);

    // ---- the yard: its wall and gate, an oven, a cistern, chalk vessels on a bench
    const gx = -s * size(b, 'gate', -1.5, 1.6, 0.4), gy = 2.1;
    yardWall(b, gx - 0.6, 7.6, -5.75, 7.6, gy, mortar, { stone, show: 1, all: true, lay, key: 'a' });
    yardWall(b, 5.75, 7.6, gx + 0.6, 7.6, gy, mortar, { stone, show: 1, all: true, lay, key: 'b' });
    yardWall(b, s * 5.74, zf, s * 5.74, 7.8, gy, mortar, { stone, key: 'c' });
    yardWall(b, -s * 5.74, wz - 0.1, -s * 5.74, 7.8, gy, mortar, { stone, key: 'd' });
    onPlane(b, '+z', 7.6, () => door(b, gx, 0, 1.15, 1.85, { ...frame, leaf: P.cedarBeam }));
    onPlane(b, '-z', 7.6, () => door(b, -gx, 0, 1.15, 1.85, { ...frame, leaf: P.cedarBeam }));
    tabun(b, [s * 4.9, 0.05, -1.9], -s * 0.8, { r: 0.55, color: tint(P.mudBrickCanaan, 0.02), lit: true });
    b.light([s * 4.5, 0, -1.4], 2.2, 0xff8a3c);
    cisternHead(b, [s * 4.3, 0.04, 5.3], 0, { r: 0.42, h: 0.5, trough: false });
    bx(b, wx + s * 0.05, wx + s * 0.5, 0, 0.5, 2.3, 3.7, stone);
    const chalkWare = tint(P.nariChalk, 0.1), n = b.variant ? 1 + Math.floor(trait(b, 'ware') * 3) : 3;
    for (let i = 0; i < n; i++) b.cyl(0.13, 0.24, chalkWare, { at: [wx + s * 0.28, 0.5, 2.6 + i * 0.4], segs: 6, ...Q });
    b.lathe([[0.16, 0], [0.13, 0.2], [0.3, 0.45], [0.3, 0.95], [0.34, 1.0], [0, 0.9]], chalkWare, { at: [wx + s * 0.4, 0.04, 4.25], segs: 8, ...Q });
    for (let i = 0; i < 2; i++) jar(b, [-s * (5.1 - i * 0.65), 0.04, 6.9], 0.27, i ? P.terracotta : undefined, 1.25);
    if (maybe(b, 'vine', 0.5, false)) shelter(b, s * 0.4, s * 3.4, 4.6, 7.0, 0.04, 2.3, P.vineLeaf, true);

    // ---- a century and a half on: a ridge down the steps; and at last the way out through the rock
    if (b.since(20)) {
      if (cut) for (let k = 1; k < 8; k++) bx(b, bathX - 0.09, bathX + 0.09, -k * 0.25, -k * 0.25 + 0.2, bathZ + 1.75 - k * 0.32, bathZ + 1.75 - (k - 1) * 0.32, tint(P.cisternPlaster, 0.06));
      else onPlane(b, '+z', bathZ + 1.31, (u) => archFlats(b, [[u(bathX) - 0.42, 0.03, 0.72, 1.45], [u(bathX) + 0.42, 0.03, 0.72, 1.45]], SHADE));
    } else if (!cut) onPlane(b, '+z', bathZ + 1.31, (u) => archFlats(b, [[u(bathX), 0.03, 1.3, 1.55]], SHADE));
    if (b.since(132) && cut) {
      onPlane(b, '+z', -5.2, (u) => archFlats(b, [[u(cx) - s * 0.55, 0, 0.62, 0.72]], 0x1f1a16, 'round', 0.03), -2.18);
      b.box(0.75, 0.85, 0.14, tint(chalk, 0.05), { at: [cx + s * 0.15, -2.18, -5.02], rot: [-0.12, 0, 0], ...Q });
    }

    b.collider(11.9, 4.8, { at: [0, 0, -5.4] });
    b.collider(3.5, wz - zf, { at: [-s * 4.2, 0, (wz + zf) / 2] });
    if (!cut) b.collider(2.8, 3.4, { at: [bathX, 0, bathZ - 0.4] });
    b.collider(0.5, 10.7, { at: [s * 5.74, 0, 2.3] });
    b.collider(gx + 5.2, 0.4, { at: [(gx - 6.4) / 2, 0, 7.6] });
    b.collider(5.2 - gx, 0.4, { at: [(gx + 6.4) / 2, 0, 7.6] });
  },
};
