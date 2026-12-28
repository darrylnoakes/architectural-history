import { P, donkey, goat, mix, tint, waterJars, type BuildingDef, type StageEnd } from '@ah/kit';
import { flame, offeringStand } from './shared';

/** The end of the shrine: the year is that usually given for Hezekiah's reform. */
export const shrineEnd: StageEnd = {
  year: -715,
  fate: 'cleared',
  note:
    'At Arad the two incense altars were found laid on their sides under a later floor and the big altar was covered with earth; at Beersheba the horned altar was taken apart and its stones built into another wall. The Book of Kings says that Hezekiah, king of Judah, took away the high places, broke the standing stones and called the people to one altar in Jerusalem, about 715 BC. Yohanan Aharoni and many after him join the two. Others think that the altars were hidden from the Assyrian army of 701 BC, or left out of use after it, and some doubt that there was such a reform.',
};

export const altarShrine: BuildingDef = {
  id: 'altar-shrine',
  name: 'Shrine with an altar court',
  style: 'Iron Age II, Israel and Judah',
  date: 'about 800 BC',
  summary:
    'A small walled court with an altar, a broad room with benches, and in its back wall a niche up three steps: this is the plan of the best preserved temple of the kingdom of Judah yet excavated, in the fort at Arad. Yohanan Aharoni dug it between 1962 and 1967; Ze’ev Herzog has since dated it to the eighth century BC. None is known at Gezer. ' +
    'An ink note on a potsherd from Arad, written about 600 BC, speaks of a "house of Yahweh". On Herzog’s dating the shrine was long buried by then, so the Temple in Jerusalem is probably meant. ' +
    'The Book of Kings names many such high places and disapproves of them, because it holds that sacrifice belonged in Jerusalem alone. ' +
    'It also says that King Hezekiah took them away, about 715 BC. Whether the finds at Arad and Beersheba show him doing so is debated.',
  materials: ['field stone', 'mud brick and plaster', 'cut limestone for the altars', 'timber and mud roof'],
  modelledOn:
    'Two sites combined. The plan, the large altar, the niche, the incense altars and the smooth stone follow the temple at Arad, with a squarer court. The horned altar follows the one at Beersheba, whose blocks Aharoni’s team found built into a storehouse wall in 1973 and put together again about 1.6 m high; its true size is not certain. It never stood at Arad.',
  lookFor: [
    { label: 'Altar of field stones', note: 'Two and a half metres square, of unhewn stones and earth. The Book of Exodus asks for an altar of earth or of stones no tool has touched.', at: [-2.4, 1.7, 3.0] },
    { label: 'Horned altar', note: 'Cut blocks with a raised point at each corner. This one is borrowed from Beersheba. The Bible speaks of the horns of the altar; it does not say what they meant.', at: [2.5, 1.75, -1.3] },
    { label: 'Niche', note: 'The holiest part, up three steps. At Arad its floor was little more than a metre square.', at: [0, 1.9, -7.5] },
    { label: 'Incense altars', note: 'Two small stones stood on the steps at Arad. Tests published in 2020 found frankincense on one and cannabis on the other.', at: [0.72, 1.05, -6.7] },
    { label: 'Smooth standing stone', note: 'One upright slab stood in the niche. Many scholars take it as a sign of the presence of the god of Israel, who is not shown in any image here.', at: [0.0, 1.55, -8.6] },
    { label: 'Benches', note: 'Plastered benches run round the broad room, probably for gifts.', at: [-3.4, 0.6, -6.6] },
  ],
  build(b) {
    const q = { jitter: false as const }, stone = P.fieldStone, mud = tint(P.mudPlasterLevant, b.range(-0.01, 0.02)), lime = mix(P.limePlasterLevant, P.mudPlasterLevant, 0.4);
    const t = 0.7, X = 5.2, H = 3.5, zf = -2.8, zb = -7.2; // the broad room: 9 by 3 m inside
    const cf = 7.4, ch = 2.1;
    const wall = { manner: 'rubble' as const, upper: { from: 1, color: mud }, course: 0.36, ...q };
    b.box(X * 2 - 0.4, 0.06, cf - zf, tint(P.rendzinaSoil, 0.01), { at: [0, 0, (cf + zf) / 2 - 0.1], ...q });
    // ---- the broad room
    b.box(X * 2 - t, 0.1, zf - zb - 0.2, tint(lime, -0.05), { at: [0, 0, (zf + zb) / 2], ...q });
    b.ashlar(X * 2, H, t, stone, { at: [0, 0, zf - t / 2], ...wall, stones: 80, only: ['+z'], openings: [{ w: 1.3, h: 2, through: true }], seed: 51 });
    b.sym((s) => {
      const side = s > 0 ? ('+x' as const) : ('-x' as const);
      b.ashlar(t, H, zf - zb - 2 * t, stone, { at: [s * (X - t / 2), 0, (zf + zb) / 2], ...wall, stones: 34, only: [side], openings: [{ side, sill: 2.4, w: 0.4, h: 0.5, reveal: 0.3, color: tint(mud, -0.42) }], seed: 53 + s });
      b.ashlar(X - 0.95, H, t, stone, { at: [s * (X + 0.95) / 2, 0, zb + t / 2], ...wall, stones: 40, only: ['-z'], seed: 56 + s });
      b.ashlar(0.6, H, 1.7, stone, { at: [s * 1.25, 0, zb - 0.85], ...wall, stones: 14, only: [side], seed: 59 + s });
    });
    b.ashlar(3.1, H, 0.6, stone, { at: [0, 0, zb - 2], ...wall, stones: 24, only: ['-z'], seed: 62 });
    b.box(1.9, H - 2.6, t, mud, { at: [0, 2.6, zb + t / 2], ...q });
    b.box(2.3, 0.2, t + 0.08, P.cedarBeam, { at: [0, 2.42, zb + t / 2], ...q });
    b.box(2, 0.2, t + 0.1, P.cedarBeam, { at: [0, 2, zf - t / 2], ...q });
    b.box(1.5, 0.1, t + 0.4, tint(stone, 0.05), { at: [0, 0.03, zf - t / 2 + 0.1], ...q });
    b.box(1.2, 1.85, 0.07, P.cedarBeam, { at: [-0.7, 0.12, zf - t - 0.6], rotY: 1.4, ...q });
    // benches, two bowls
    b.sym((s) => {
      b.box(0.45, 0.42, 3, lime, { at: [s * (X - t - 0.22), 0.06, (zf + zb) / 2], ...q });
      b.box(2.7, 0.42, 0.45, lime, { at: [s * 2.9, 0.06, zb + t + 0.22], ...q });
      b.cyl(0.09, 0.12, P.terracotta, { at: [s * 3.4, 0.48, zb + t + 0.22], rTop: 0.17, segs: 7, ...q });
    });
    // ---- the niche: three steps, two incense altars, a paved floor, one smooth stone with a rounded head
    for (let i = 0; i < 3; i++) b.box(1.86, 0.2 * (i + 1), 0.42, tint(P.mizziLimestone, 0.015 * i), { at: [0, 0.05, zb + t + 0.42 - i * 0.42], ...q });
    b.box(1.9, 0.66, 1.9, P.mizziLimestone, { at: [0, 0, zb - 0.78], ...q });
    b.hornedAltar(0.3, P.nariChalk, { at: [0.72, 0.45, zb + t - 0.02 + 0.1], h: 0.52, horn: 0.03, ...q });
    b.hornedAltar(0.24, P.nariChalk, { at: [-0.72, 0.45, zb + t + 0.08], h: 0.42, horn: 0.03, ...q });
    b.panel(0.46, 0.95, tint(P.mizziLimestone, 0.06), { at: [0, 0.66, zb - 1.55], shape: 'round', depth: 0.2 });
    // ---- the roof
    if (!b.cutaway) {
      b.mudRoof(X * 2, zf - zb, mud, { at: [0, H, (zf + zb) / 2], logs: 0.2, spacing: 0.7, parapet: 0.32, logColor: P.cedarBeam });
      b.mudRoof(3.1, 2.26, tint(mud, -0.02), { at: [0, H, zb - 1.17], logs: 0, parapet: 0.25 });
    }

    // ---- the court wall and its gate
    b.sym((s) => {
      b.ashlar(X - 0.85, ch, 0.55, stone, { at: [s * (X + 0.85) / 2, 0, cf - 0.275], ...wall, stones: 40, only: ['+z'], seed: 64 + s });
      b.ashlar(0.55, ch, cf - zf - 0.55, stone, { at: [s * (X - 0.275), 0, (cf + zf - 0.55) / 2], ...wall, stones: 70, only: [s > 0 ? '+x' : '-x'], seed: 67 + s });
      b.box(0.3, 2.35, 0.6, tint(P.mizziLimestone, 0.01), { at: [s * 0.86, 0, cf - 0.275], ...q });
    });
    b.box(2.4, 0.22, 0.6, P.cedarBeam, { at: [0, 2.35, cf - 0.275], ...q });

    // ---- the large altar of unhewn stones and earth, a step at its foot
    b.ashlar(2.5, 1.44, 2.5, tint(stone, 0.02), { at: [-2.4, 0, 3], manner: 'rubble', course: 0.3, stone: 0.42, stones: 150, seed: 70, ...q });
    b.box(2.3, 0.08, 2.3, tint(P.rendzinaSoil, -0.03), { at: [-2.4, 1.42, 3], ...q });
    b.box(1.2, 0.05, 1.2, tint(P.mosaicBlack, 0.12), { at: [-2.4, 1.49, 3], ...q });
    for (let i = 0; i < 4; i++) b.log(0.06, 0.8, P.cedarBeam, { at: [-2.4 + 0.12 * (i - 1.5), 1.54, 3 + 0.16 * (i - 1.5)], rotY: i * 0.8, segs: 5, ...q });
    flame(b, [-2.4, 1.6, 3], 1.8, 3.6);
    b.box(0.5, 0.35, 1.5, tint(stone, 0.04), { at: [-0.92, 0, 3], ...q });
    // ---- the horned altar of cut blocks, by the door
    b.hornedAltar(1.5, P.melekeLimestone, { at: [2.5, 0.06, -1.3], h: 1.27, ...q });

    offeringStand(b, [-1.5, 0.06, -2.3]);
    waterJars(b, [4.1, 0.06, 1.6], -Math.PI / 2, { kind: 'zir', n: 3 });
    goat(b, [2.6, 0.06, 4.4], -2.2);
    goat(b, [3.6, 0.06, 5.2], 2.7, { grazing: true });
    donkey(b, [7, 0, 5], 0.4, { panniers: true });
    flame(b, [0.35, 0.68, zb - 0.6], 0.8, 0);
    b.light([0, 0.1, zf + 0.6], 2, 0xffb060);

    b.sym((s) => {
      b.collider(X - 0.65, t, { at: [s * (X + 0.65) / 2, 0, zf - t / 2] });
      b.collider(t, zf - zb, { at: [s * (X - t / 2), 0, (zf + zb) / 2] });
      b.collider(X - 0.85, 0.55, { at: [s * (X + 0.85) / 2, 0, cf - 0.275] });
      b.collider(0.55, cf - zf, { at: [s * (X - 0.275), 0, (cf + zf) / 2] });
    });
    b.collider(X * 2, 0.8, { at: [0, 0, zb + 0.4] });
    b.collider(3.1, 2.3, { at: [0, 0, zb - 1.15] });
    b.collider(2.5, 2.5, { at: [-2.4, 0, 3] });
    b.collider(1.5, 1.5, { at: [2.5, 0, -1.3] });
  },
};
