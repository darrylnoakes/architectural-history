import { P, datePalm, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { COLH, COLX, CX, HS, IW, KX, KZ, STONE, ZC, ZS, cellRow, churchColliders, cross, keep, keepColliders, naveColumns, outerWalls, paving, sanctuaryBlock, smallDome, well, yardWall } from './shared';

export const domedMonastery: BuildingDef = {
  id: 'domed-monastery',
  name: 'Brick domes over the altar',
  style: 'Medieval Coptic',
  date: 'c. AD 1170',
  summary:
    'The same walls seven centuries on. The long timber roof has gone and has not been replaced: good timber was dear in Egypt and brick was not. The nave is an open court with cells of mud brick in its aisles, and the church has drawn back into the old sanctuary behind a new wall, under whitened domes of fired brick. ' +
    'Arches are now pointed, as in the mosques of the time, and the keep has been raised. The Coptic Church still held land and its monks copied books, but there were far fewer of them than in 460.',
  materials: ['the limestone walls of about 460', 'fired brick and lime plaster', 'mud brick', 'palm logs'],
  modelledOn:
    'The White Monastery church near Sohag, whose sanctuary was given brick vaults and a dome in place of its timber roof in the Middle Ages; an Armenian painter called Theodore worked there in 1124, and more repairs followed between 1202 and 1259. A writer of about 1200 describes its keep, enclosure wall and garden. ' +
    'The three domes in a row and the cells in the aisles are a simplification.',
  lookFor: [
    { label: 'Dome on squinches', note: 'Small arches across the corners turn the square into an octagon, and the octagon carries the dome. It needs no long timber.', at: [CX, 14.6, ZC + 1.8] },
    { label: 'The new sanctuary wall', note: 'Brick, plastered and whitened, it cuts the sanctuary off from the lost nave. The church is now about a third of its first length.', at: [CX + 6, 6.6, ZS + 1] },
    { label: 'Pointed arch', note: 'The usual arch of Egypt since the ninth century, for Muslims and Christians alike.', at: [CX, 5.1, ZS + 1.1] },
    { label: 'Cells in the aisles', note: 'Rows of small vaulted rooms of mud brick, built between the old columns and the outer wall.', at: [CX - 7.3, 2.6, 0] },
    { label: 'The keep', note: 'Raised by a storey, with a chapel on the roof. The door is still high up and reached by a drawbridge.', at: [KX, 12, KZ + 4] },
  ],
  build(b) {
    const old = tint(STONE, -0.015), white = P.limewashNile, brick = mix(P.romanBrickEgypt, P.mudPlasterNile, 0.45);
    outerWalls(b, { stone: old, doors: P.mashrabiyaWood });
    sanctuaryBlock(b, mix(STONE, P.gypsumWhite, 0.35));
    // two shafts have been replaced by brick piers
    naveColumns(b, (i) => (i === 3 || i === 13 ? 'pier' : true));
    paving(b, tint(P.thebanLimestone, -0.1));
    b.sym((s) => b.box(0.9, 0.55, 24.9, tint(old, -0.02), { at: [CX + s * COLX, COLH, -3], jitter: false }));

    // ---- the east end: a wall across, and domes over what lies behind it
    b.archWall(IW * 2, HS + 0.7, 0.9, white, { at: [CX, 0, ZS + 0.45], openings: 1, openW: 2.6, openH: 4.8, shape: 'pointed', jitter: false });
    b.archway(4.2, 5.8, tint(white, 0.02), { at: [CX, 0, ZS + 1.02], t: 0.24, shape: 'pointed', open: 2.6, openH: 4.8, surround: brick, back: P.mashrabiyaWood });
    for (const s of [1, -1]) for (const x of [4.6, 8]) b.panel(0.55, 1.2, tint(old, -0.45), { at: [CX + s * x, 4.8, ZS + 0.9], shape: 'pointed', depth: 0.04 });
    b.box(IW * 2 + 1.4, 0.35, 12.4, tint(brick, 0.06), { at: [CX, HS, (ZS - 29.6) / 2], jitter: false });
    // the great dome
    b.box(8.8, 0.9, 8.8, white, { at: [CX, HS + 0.35, ZC], jitter: false });
    b.cyl(4.55, 1.9, white, { at: [CX, HS + 1.25, ZC], segs: 8, rotY: Math.PI / 8, rTop: 4.4, jitter: false });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      b.panel(0.55, 1.05, tint(old, -0.45), { at: [CX + Math.sin(a) * 4.17, HS + 1.6, ZC + Math.cos(a) * 4.17], facing: a, shape: 'pointed', depth: 0.05 });
    }
    b.lathe([[4.25, 0], [4.15, 0.6], [3.6, 1.8], [2.5, 2.8], [1.2, 3.35], [0, 3.55]], white, { at: [CX, HS + 3.15, ZC], segs: 16, jitter: false });
    cross(b, 0.95, P.cedarMast, [CX, HS + 6.65, ZC]);
    // two smaller ones over the side apses, and a half-dome over the altar's apse
    b.sym((s) => {
      b.cyl(2.75, 0.95, white, { at: [CX + s * 7.35, HS + 0.35, ZC], segs: 8, rotY: Math.PI / 8, jitter: false });
      smallDome(b, 2.5, 2.1, white, [CX + s * 7.35, HS + 1.3, ZC], 14, 5);
    });
    smallDome(b, 2.6, 1.7, white, [CX, HS + 0.35, -27], 14, 4);

    // ---- cells in the aisles; the nave is a court
    b.sym((s) => cellRow(b, CX + s * 8.9, 0.1, s > 0 ? -1 : 1, 7, { w: 3, len: 3.7, walls: 2, h: 1.15 }));
    b.lathe([[0.9, 0], [0.9, 0.7], [0.65, 0.7], [0.62, 0.2]], P.thebanLimestone, { at: [CX + 1.8, 0, 3.6], segs: 9, jitter: false });
    datePalm(b, 9, [CX - 2.6, 0, -5]);
    waterJars(b, [CX - 3.6, 0, 8.6], 0.2, { kind: 'zir', n: 2 });
    b.box(1.7, 0.45, 0.6, white, { at: [CX + 3.6, 0, ZS + 1.5], jitter: false });
    for (const x of [-1.8, 1.8]) {
      b.loose(() => b.box(0.2, 0.28, 0.2, P.windowLit, { at: [CX + x, 2.9, ZS + 1.05], jitter: false }));
      b.light([CX + x, 0.06, ZS + 2.2], 2.6, 0xffa850);
    }

    // ---- the yard and the keep
    keep(b, { tall: true, bridge: 'draw' });
    yardWall(b, P.mudPlasterNile);
    cellRow(b, 18, 18, -1, 7, { w: 3, len: 5.4, walls: 2, h: 1.4 });
    well(b, [9.6, 0, 23.5]);
    b.box(2.4, 0.05, 14.6, tint(P.desertSand, 0.06), { at: [CX, 0, 23.4], jitter: false });
    // the garden
    b.lasting(() => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b.box(2.7, 0.22, 3.2, (i + j) % 2 ? P.berseemGreen : tint(P.leaf, 0.04), { at: [-18.6 + i * 3.1, 0, 21.4 + j * 3.6], jitter: false });
    });
    datePalm(b, 8, [-19.4, 0, 28.6]);
    datePalm(b, 6.6, [-9.4, 0, 28.8]);
    datePalm(b, 7.2, [12.8, 0, 28.6]);
    donkey(b, [6.4, 0, 26], 2.2, { panniers: true });
    // lamps by the sanctuary door and in the court
    for (const [x, z] of [[1.7, -16.5], [-3.4, 3.2]] as const) {
      b.box(0.1, 1.5, 0.1, P.palmLog, { at: [CX + x, 0, z], jitter: false });
      b.loose(() => b.box(0.24, 0.3, 0.24, P.windowLit, { at: [CX + x, 1.5, z], jitter: false }));
      b.light([CX + x, 0.08, z], 3, 0xffa850);
    }
    churchColliders(b, false);
    keepColliders(b);
    b.collider(5.4, 21, { at: [18, 0, 18] });
    b.sym((s) => b.collider(3.8, 21, { at: [CX + s * 8.9, 0, 0.1] }));
  },
};
