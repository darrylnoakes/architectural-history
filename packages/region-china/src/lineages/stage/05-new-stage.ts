import { P, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { band, bulbs, flatPoly, horseshoe, plaque, rickshaw, strip, strokes, type Pt } from './shared';

/*
 * A Shanghai theatre of the 1910s on the model of the New Stage: a brick and stucco front on the
 * street, lit at night by rows of electric bulbs, with the foyer behind it; then the auditorium with a
 * floor of benches and two horseshoe balconies on iron columns facing a proscenium arch; then the
 * taller stage house with painted flats and a painted backdrop. The cut-away lifts the roofs of the
 * auditorium and the stage house; from the street the building is the same either way.
 */

const HX = 13.0; // half width
const WT = 0.45; // wall thickness
const ZF = 15.0; // street front
const ZS = 10.5; // foyer / auditorium partition
const ZP = -5.0; // proscenium wall
const ZB = -15.0; // back of the stage house
const EAVES = 12.0;
const FRONT_TOP = 13.4; // the façade's cornice, standing above the roofs behind
const STAGE_TOP = 15.5;
const SF = 1.3; // stage floor
const BAL1 = 4.2; // first balcony floor
const BAL2 = 7.6; // second balcony floor
const ZC = 3.5; // where the horseshoe's straight sides turn into its curve
const Z0 = -2.6; // where the balconies stop short of the proscenium
const IN = HX - WT; // inside face of the side walls

/** A balcony tier: its floor, a stepped bank of seats behind, and a gilded front on iron columns. */
function tier(b: Builder, y: number, ax: number, az: number, wood: number, plaster: number, seat: number, front: number, gold: number, iron: number, colsFrom: number): void {
  const edge = horseshoe(ax, az, Z0, ZC);
  const back = horseshoe(IN, ZS - ZC, Z0, ZC);
  const mid = horseshoe(ax + 1.2, az + 1.2, Z0, ZC);
  band(b, edge, back, y, wood);
  band(b, edge, back, y - 0.3, plaster);
  strip(b, edge.map(([x, z]) => [x, z, y - 0.3, y] as [number, number, number, number]), plaster);
  band(b, mid, back, y + 0.55, seat);
  strip(b, mid.map(([x, z]) => [x, z, y, y + 0.55] as [number, number, number, number]), tint(seat, -0.1));
  strip(b, edge.map(([x, z]) => [x, z, y, y + 0.95] as [number, number, number, number]), front);
  strip(b, edge.map(([x, z]) => [x, z, y + 0.85, y + 1.0] as [number, number, number, number]), gold);
  for (let k = 1; k < edge.length - 1; k += 2) b.cyl(0.08, y - 0.3 - colsFrom, iron, { at: [edge[k][0], colsFrom, edge[k][1]], segs: 6 });
}

/** A round-headed window with a stucco surround and keystone, on a wall facing `facing`. */
function arched(b: Builder, at: Vec3, facing: '+z' | '-z' | '-x' | '+x', w: number, h: number, trim: number, glass: number): void {
  b.panel(w + 0.4, h + 0.25, trim, { at: [at[0], at[1] - 0.1, at[2]], facing, shape: 'round', depth: 0.03 });
  b.window(w, h, { at, facing, shape: 'round', frame: P.white, glass, bars: [2, 3] });
}

export const newStage: BuildingDef = {
  id: 'new-stage',
  name: 'Western-style theatre',
  style: 'Republican Shanghai theatre (brick and stucco, proscenium stage)',
  date: 'c. 1915',
  summary:
    'In the first years of the twentieth century Shanghai’s actors and managers began to build theatres on the Western plan. The old teahouse theatre, with its square stage and tables, gave way to a picture-frame stage with painted scenery and electric light, a floor of benches facing it and balconies in a horseshoe round the walls. ' +
    'The new houses staged the old operas and also new plays in modern dress, some adapted from European novels. ' +
    'From the street it is a brick and stucco front with round-arched windows, a pediment and corner turrets, outlined at night by rows of bare electric bulbs. Select it to see in: the roofs lift off.',
  materials: ['red brick', 'stucco dressings', 'cast-iron columns', 'timber floors and balconies', 'tiled roofs', 'painted canvas scenery'],
  modelledOn:
    'The New Stage (Xin wutai) in Shanghai, opened by the actor brothers Xia Yueshan and Xia Yuerun, usually dated 1908 and usually counted the first Chinese-owned theatre with a Western-style proscenium stage. ' +
    'The plan of front, horseshoe auditorium and stage house follows the type; the elevation, balconies and scenery are generic.',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Electric bulbs', note: 'Rows of bare bulbs outline the cornice, the pediment and the pilasters: electric light itself was part of the show.', at: [0, FRONT_TOP + 0.8, ZF + 0.3] },
    { label: 'Playbills', note: 'Tall boards beside the doors list the plays and the stars, in brushed characters (here abstract strokes).', at: [-8.2, 2.6, ZF + 0.3] },
    { label: 'Proscenium arch', note: 'A gilded picture frame across the stage, with the curtain drawn aside: the audience now looks into the play rather than round it.', at: [0, SF + 7.6, ZP + 0.5] },
    { label: 'Painted scenery', note: 'Canvas flats down each side and a painted backdrop of hills and water at the back, new to Chinese opera, which had played on a bare stage.', at: [0, SF + 3.5, ZB + 1.0] },
    { label: 'Horseshoe balconies', note: 'Two tiers of seats on slender iron columns wrap round the hall, with benches on the flat floor below.', at: [-9.5, BAL2 + 1.0, 4.0] },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const brick = tint(b.pick([P.brickShikumenRed, P.brickRed, tint(P.brickShikumenRed, -0.04)]), b.range(-0.02, 0.02));
    const brickDk = tint(brick, -0.1);
    const stucco = tint(b.pick([P.shanghaiPlaster, P.stucco, P.cream]), b.range(-0.02, 0.02));
    const stuccoDk = tint(stucco, -0.1);
    const roof = tint(b.pick([P.greyTile, P.tileRed]), b.range(-0.02, 0.02));
    const gold = tint(P.gold, -0.08);
    const red = tint(P.lacquerRed, 0.04);
    const wood = tint(P.tungOilWood, -0.05);
    const iron = P.castIron;
    const plaster = tint(P.plaster, -0.08);
    const seat = tint(P.lacquerRed, -0.12);
    const glass = P.windowDark;

    // ------------------------------------------------ the shell: front block, auditorium, stage house
    b.box(HX * 2 + 0.3, 0.45, ZF - ZB + 0.3, P.jinshanGranite, { at: [0, 0, (ZF + ZB) / 2] });
    b.sym((s) => b.box(WT, EAVES, ZF - ZP, brick, { at: [s * (HX - WT / 2), 0, (ZF + ZP) / 2] }));
    b.sym((s) => b.box(WT, STAGE_TOP, ZP - ZB, brick, { at: [s * (HX - WT / 2), 0, (ZP + ZB) / 2] }));
    b.box(HX * 2, STAGE_TOP, WT, brick, { at: [0, 0, ZB + WT / 2] });
    b.box(HX * 2, STAGE_TOP - EAVES, WT, brick, { at: [0, EAVES, ZP] });
    b.box(HX * 2 - WT * 2, EAVES, 0.3, plaster, { at: [0, 0, ZS] });
    for (const x of [-4.5, 4.5]) b.panel(1.6, 2.4, P.lacquerBrown, { at: [x, 0.45, ZS - 0.15], facing: '-z' });
    // the front block's flat roof behind the parapet
    b.box(HX * 2, 0.3, ZF - ZS, stuccoDk, { at: [0, EAVES, (ZF + ZS) / 2] });
    // string course and cornice down the sides
    b.sym((s) => {
      b.box(0.2, 0.3, ZF - ZB, stuccoDk, { at: [s * (HX + 0.05), 4.4, (ZF + ZB) / 2] });
      b.box(0.35, 0.4, ZF - ZP, stuccoDk, { at: [s * (HX + 0.05), EAVES - 0.4, (ZF + ZP) / 2] });
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-1.0, 2.6, 6.2]) arched(b, [s * HX, 6.0, z], f, 1.3, 3.0, stucco, glass);
      for (const z of [0.8, 7.8]) b.panel(1.4, 2.5, P.lacquerBrown, { at: [s * HX, 0.45, z], facing: f }); // exit doors
      for (const z of [ZP - 3, ZB + 3]) arched(b, [s * HX, 9.5, z], f, 1.0, 2.0, stucco, glass);
      b.panel(2.4, 3.2, P.lacquerBrown, { at: [s * HX, 0.45, ZB + 6.0], facing: f }); // scenery door
    });
    for (const x of [-7, 0, 7]) arched(b, [x, 10.5, ZB], '-z', 1.1, 2.2, stucco, glass);

    // ------------------------------------------------ the front on the street
    const fz = ZF;
    b.box(HX * 2, FRONT_TOP, WT, brick, { at: [0, 0, fz - WT / 2] });
    // the stucco ground storey: three arched entrances between rusticated piers
    b.box(HX * 2 + 0.2, 4.4, 0.2, stucco, { at: [0, 0.45, fz + 0.1] });
    for (let i = 0; i < 9; i++) b.box(HX * 2 + 0.24, 0.06, 0.24, stuccoDk, { at: [0, 0.9 + i * 0.45, fz + 0.1], jitter: false });
    const doors: [number, number, number][] = [[0, 3.4, 3.6], [-4.6, 2.4, 3.2], [4.6, 2.4, 3.2]];
    for (const [x, w, h] of doors) {
      b.panel(w + 0.5, h + 0.3, stuccoDk, { at: [x, 0.45, fz + 0.2], shape: 'round', depth: 0.06 });
      b.panel(w, h, tint(P.lacquerBrown, -0.05), { at: [x, 0.45, fz + 0.2], shape: 'round', depth: 0.1 });
      b.panel(w - 0.5, 0.9, P.windowLit, { at: [x, 0.45 + h - w / 2 - 0.9 + w / 2, fz + 0.2], shape: 'round', depth: 0.12 }); // a lit fanlight
      b.panel(0.06, h - w / 2, P.lacquerBlack, { at: [x, 0.45, fz + 0.2], depth: 0.14 });
    }
    b.box(13.0, 0.4, 1.6, P.jinshanGranite, { at: [0, 0, fz + 0.8] }); // the step
    // playbills either side of the doors
    b.sym((s) => {
      plaque(b, [s * 8.2, 1.0, fz + 0.2], '+z', 1.2, 3.0, s > 0 ? tint(P.sloganRed, -0.05) : tint(P.paperWindow, -0.05), s > 0 ? P.gold : P.lacquerBlack, 4, true);
      plaque(b, [s * 10.8, 1.0, fz + 0.2], '+z', 1.2, 3.0, s > 0 ? tint(P.paperWindow, -0.05) : tint(P.sloganRed, -0.05), s > 0 ? P.lacquerBlack : P.gold, 4, true);
    });
    // the brick upper storeys: pilasters, round-arched windows, the name board
    const pil = [-12.6, -8.2, -2.6, 2.6, 8.2, 12.6];
    for (const x of pil) b.box(0.8, FRONT_TOP - 4.85, 0.25, stucco, { at: [x, 4.85, fz + 0.12] });
    b.box(HX * 2 + 0.4, 0.4, 0.45, stuccoDk, { at: [0, 4.85, fz + 0.15] }); // belt course
    for (const x of [-10.4, -5.4, 5.4, 10.4]) {
      arched(b, [x, 6.0, fz], '+z', 1.4, 3.0, stucco, glass);
      b.box(1.9, 0.12, 0.35, stuccoDk, { at: [x, 5.85, fz + 0.15] });
    }
    // the centre bay: a tall arched window over the name board, the board itself, a balcony
    arched(b, [0, 7.4, fz], '+z', 2.6, 4.2, stucco, glass);
    b.box(5.6, 0.2, 1.1, stuccoDk, { at: [0, 7.0, fz + 0.55] });
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) b.box(0.12, 0.8, 0.12, stucco, { at: [x, 7.2, fz + 1.0] });
    b.box(5.6, 0.12, 0.2, stucco, { at: [0, 8.0, fz + 1.0] });
    plaque(b, [0, 5.35, fz + 0.25], '+z', 4.4, 1.3, tint(P.lacquerBlack, 0.06), gold, 3);
    // cornice, parapet, pediment
    b.box(HX * 2 + 0.8, 0.45, 1.0, stuccoDk, { at: [0, FRONT_TOP - 0.45, fz - 0.1] });
    b.box(HX * 2 + 0.5, 0.5, 0.6, stucco, { at: [0, FRONT_TOP - 1.0, fz + 0.1] });
    b.box(HX * 2, 0.9, 0.4, stucco, { at: [0, FRONT_TOP, fz - 0.2] });
    const PW = 5.2; // half width of the pediment
    const PH = 2.6;
    b.extrude([[-PW, 0], [PW, 0], [0, PH]], 0.45, stucco, { at: [0, FRONT_TOP + 0.9, fz - 0.2] });
    b.extrude([[-PW - 0.5, 0], [-PW, 0], [0, PH], [PW, 0], [PW + 0.5, 0], [0, PH + 0.3]], 0.65, stuccoDk, { at: [0, FRONT_TOP + 0.9, fz - 0.15] });
    b.box(PW * 2 + 1.0, 0.25, 0.7, stuccoDk, { at: [0, FRONT_TOP + 0.75, fz - 0.15] });
    b.panel(1.3, 1.3, gold, { at: [0, FRONT_TOP + 1.25, fz + 0.05], shape: 'circle', depth: 0.06 }); // a medallion
    // corner turrets with small domes
    b.sym((s) => {
      const x = s * (HX - 0.6);
      b.box(1.5, 2.2, 1.5, stucco, { at: [x, FRONT_TOP, fz - 0.6] });
      b.box(1.8, 0.25, 1.8, stuccoDk, { at: [x, FRONT_TOP + 2.2, fz - 0.6] });
      b.dome(0.75, P.copperGreen, { at: [x, FRONT_TOP + 2.45, fz - 0.6], segs: 10 });
      b.cyl(0.05, 0.7, iron, { at: [x, FRONT_TOP + 3.1, fz - 0.6], segs: 4 });
    });
    // the bulbs: along the cornice and the pediment, up the pilasters, round the central arch
    const bz = fz + 0.42;
    bulbs(b, [-HX, FRONT_TOP + 0.1, bz], [HX, FRONT_TOP + 0.1, bz], 40);
    bulbs(b, [-PW - 0.3, FRONT_TOP + 1.0, bz - 0.2], [0, FRONT_TOP + 0.95 + PH + 0.25, bz - 0.2], 12);
    bulbs(b, [PW + 0.3, FRONT_TOP + 1.0, bz - 0.2], [0, FRONT_TOP + 0.95 + PH + 0.25, bz - 0.2], 12);
    for (const x of [-2.6, 2.6, -8.2, 8.2]) bulbs(b, [x, 5.4, fz + 0.3], [x, FRONT_TOP - 1.2, fz + 0.3], 12);
    bulbs(b, [-6.0, 4.75, fz + 0.4], [6.0, 4.75, fz + 0.4], 18);
    // gas-era globes replaced by electric lamps on brackets either side of the entrance
    b.sym((s) => {
      b.box(0.08, 0.08, 0.6, iron, { at: [s * 2.4, 3.9, fz + 0.5] });
      b.sphere(0.2, P.windowLit, { at: [s * 2.4, 3.75, fz + 0.8], segs: 6 });
    });
    b.light([0, 0, fz + 2.5], 6.0, 0xfff0d0);

    // ------------------------------------------------ inside: stage house, proscenium, scenery
    b.archWall(HX * 2 - WT * 2, EAVES, 0.5, brick, { at: [0, 0, ZP], facing: '+z', openings: 1, openW: 11, openH: 8.2, sill: SF, shape: 'segmental' });
    b.archWall(13.2, 9.9, 0.2, gold, { at: [0, 0, ZP + 0.35], facing: '+z', openings: 1, openW: 11, openH: 8.2, sill: SF, shape: 'segmental' });
    b.box(HX * 2 - WT * 2, SF, ZP - ZB - WT, wood, { at: [0, 0, (ZP + ZB + WT) / 2] }); // stage floor
    // the rounded apron pushing out into the hall
    const apron: Pt[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * Math.PI;
      apron.push([5.8 * Math.cos(t), ZP + 0.2 + 2.6 * Math.sin(t)]);
    }
    flatPoly(b, apron, SF, tint(wood, 0.05));
    strip(b, apron.map(([x, z]) => [x, z, 0.4, SF] as [number, number, number, number]), tint(wood, -0.12));
    // the curtain drawn aside, a valance across the top
    b.loose(() => {
      b.sym((s) => b.box(1.3, 7.2, 0.3, red, { at: [s * 4.9, SF, ZP - 0.5] }));
      b.box(11.4, 1.0, 0.3, tint(red, -0.06), { at: [0, SF + 6.6, ZP - 0.45] });
    });
    // painted flats down both sides, borders overhead
    const sky = mix(P.glass, P.white, 0.35);
    b.loose(() => {
      for (let i = 0; i < 3; i++) {
        const z = ZP - 1.6 - i * 2.4;
        b.sym((s) => {
          b.box(1.8, 6.4, 0.08, i % 2 ? tint(P.leafDark, 0.12) : tint(P.leaf, -0.05), { at: [s * (5.4 + i * 0.3), SF, z] });
          b.box(1.8, 1.6, 0.1, tint(P.bark, 0.05), { at: [s * (5.4 + i * 0.3), SF, z + 0.02] });
        });
        b.box(12.6, 1.0, 0.08, tint(sky, -0.05), { at: [0, SF + 6.8, z - 0.2] });
      }
    });
    // the backdrop: sky, hills, water, a pavilion on the shore
    const bdz = ZB + WT + 0.1;
    b.loose(() => {
      b.box(16.0, 8.5, 0.08, sky, { at: [0, SF, bdz] });
      b.extrude([[-8, 0], [-5, 2.2], [-2.6, 1.2], [0.5, 3.0], [3.8, 1.4], [6, 2.4], [8, 1.0], [8, 0]], 0.06, tint(P.leafDark, 0.15), { at: [0, SF + 1.6, bdz + 0.06] });
      b.box(16.0, 1.0, 0.1, tint(P.water, 0.1), { at: [0, SF + 1.0, bdz + 0.04] });
      b.box(16.0, 1.0, 0.12, tint(P.leaf, -0.05), { at: [0, SF, bdz + 0.04] });
      b.box(1.4, 0.9, 0.16, P.lacquerRed, { at: [-3.5, SF + 1.9, bdz + 0.05] });
      b.extrude([[-1.1, 0], [1.1, 0], [0.5, 0.5], [-0.5, 0.5]], 0.16, P.greyTile, { at: [-3.5, SF + 2.8, bdz + 0.06] });
    });
    // two players on the stage
    b.figure({ at: [-1.2, SF, ZP - 1.4], color: P.lacquerRed });
    b.figure({ at: [1.0, SF, ZP - 2.2], color: tint(P.glazeGreen, -0.1) });

    // ------------------------------------------------ the hall: benches, two horseshoe balconies
    b.box(HX * 2 - WT * 2, 0.1, ZS - ZP - 0.5, tint(wood, -0.08), { at: [0, 0.45, (ZS + ZP) / 2], jitter: false });
    b.loose(() => {
      for (let r = 0; r < 10; r++) {
        const z = -0.6 + r * 0.95;
        for (const x of [-3.6, 3.6]) {
          b.box(5.6, 0.45, 0.4, tint(wood, -0.15), { at: [x, 0.55, z] });
          b.box(5.6, 0.5, 0.08, tint(wood, -0.2), { at: [x, 1.0, z + 0.18] });
        }
      }
    });
    tier(b, BAL1, 9.4, 4.1, tint(wood, -0.05), plaster, seat, tint(P.cream, -0.02), gold, iron, 0.55);
    tier(b, BAL2, 9.8, 4.5, tint(wood, -0.05), plaster, seat, tint(P.cream, -0.02), gold, iron, BAL1 + 0.55);
    // boxes for honoured guests either side of the proscenium
    b.sym((s) => {
      b.box(2.2, 0.25, 2.2, tint(wood, -0.05), { at: [s * (IN - 1.1), BAL1 - 0.25, ZP + 1.4] });
      b.box(0.1, 1.0, 2.2, gold, { at: [s * (IN - 2.2), BAL1, ZP + 1.4] });
      b.figure({ at: [s * (IN - 1.0), BAL1, ZP + 1.4], color: P.lacquerBlack });
    });
    // a few in the audience
    for (const [x, z] of [[-2.8, 1.3], [3.1, 2.2], [-4.6, 4.1], [2.2, 5.0], [5.0, 0.3]] as [number, number][]) b.figure({ at: [x, 0.75, z], color: b.pick([P.lacquerBlack, P.glassBlue, P.tungOilWood]) });
    // electric lights hung in the hall
    for (const z of [0, 6]) b.sphere(0.3, P.windowLit, { at: [0, EAVES - 2.0, z], segs: 6 });
    b.light([0, 0.5, 3.0], 7.0, 0xfff0d0);
    b.light([0, SF, ZP - 3], 5.0, 0xfff4e0);

    // ------------------------------------------------ the roofs: whole in the town, lifted when selected
    if (cutaway) {
      for (const z of [ZP + 4, ZP + 8, ZP + 12]) b.box(HX * 2 - WT * 2, 0.35, 0.3, wood, { at: [0, EAVES - 0.35, z] });
      for (const z of [ZB + 3, ZB + 6, ZP - 1.5]) b.box(HX * 2 - WT * 2, 0.3, 0.3, wood, { at: [0, STAGE_TOP - 0.8, z] }); // the fly grid
    } else {
      b.box(HX * 2 - WT * 2, 0.2, ZS - ZP, plaster, { at: [0, EAVES - 0.4, (ZS + ZP) / 2] });
      b.hip(HX * 2 + 0.6, ZS - ZP + 0.3, 3.4, roof, { at: [0, EAVES, (ZS + ZP) / 2], overhang: 0.3 });
      b.box(2.0, 1.0, 2.0, stucco, { at: [0, EAVES + 2.6, (ZS + ZP) / 2] }); // a ventilator
      b.pyramid(2.6, 2.6, 0.8, roof, { at: [0, EAVES + 3.6, (ZS + ZP) / 2], overhang: 0.1 });
      b.gable(HX * 2 + 0.4, ZP - ZB + 0.4, 3.2, roof, { at: [0, STAGE_TOP, (ZP + ZB) / 2], ridge: 'z', overhang: 0.25, wall: brick });
    }

    // ------------------------------------------------ the street: pavement, rickshaws waiting
    b.box(HX * 2 + 6, 0.08, 2.8, tint(P.paving, -0.03), { at: [0, 0, ZF + 1.6], jitter: false });
    rickshaw(b, [-9.5, 0, ZF + 2.0], Math.PI * 0.5);
    rickshaw(b, [-12.0, 0, ZF + 2.2], Math.PI * 0.45, tint(P.lacquerBlack, 0.1));
    rickshaw(b, [10.5, 0, ZF + 2.0], -Math.PI * 0.5);
    b.figure({ at: [-7.6, 0.08, ZF + 2.2], color: P.glassBlue });
    b.figure({ at: [1.4, 0.08, ZF + 1.9], color: P.lacquerBlack });

    b.collider(HX * 2, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
  },
};
