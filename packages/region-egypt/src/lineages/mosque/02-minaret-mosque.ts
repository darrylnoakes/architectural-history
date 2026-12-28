import { P, donkey, tint, waterJars, type BuildingDef } from '@ah/kit';
import { BRICK, F, OUTER, PLASTER, arched, backTomb, crest, flat, fridayCore, hangingLamp, nicheDome, pulpit, rect, rim, slab, star, strokes } from './shared';

/*
 * The Fatimid Friday mosque, 24 x 30 m on the ground of the first one, with its brick minaret beside
 * the door. Court, arcades and minaret come from shared.ts: the Mamluk mosque keeps them.
 */

const { X, Q, HF, FZ, ROOF, MIN } = F;

export const minaretMosque: BuildingDef = {
  id: 'minaret-mosque',
  name: 'Fatimid mosque and minaret',
  style: 'Fatimid, Upper Egyptian',
  date: 'c. 1085',
  summary:
    'The town is a busy river port again, on the road that takes pilgrims and spices between the Nile and the Red Sea, and it has rebuilt its Friday mosque in brick on the old ground. ' +
    'Keel-shaped arches stand on columns brought from temples, churches and Roman halls; the hall is four aisles deep, with a small dome in front of the prayer niche. ' +
    'What everyone sees first is new: a brick minaret some 20 metres high, one of a family that rose in the towns of the far south in the late eleventh century.',
  materials: ['fired brick', 'mud brick, plastered and limewashed', 'reused marble and granite columns', 'carved stucco', 'palm logs', 'teak'],
  modelledOn:
    'The minaret follows the one at Esna, dated by its inscription to 474 AH (1081 to 1082), whose mosque was pulled down in the twentieth century, about 1960 by one account, and the one beside the mosque of Abu al-Haggag on Luxor temple. The plan is a small version of the al-Amri mosque at Qus, where a Kufic inscription is dated 473 AH (1080 to 1081) and the wooden pulpit was given in 1155 to 1156 by al-Salih Talai, governor there and then vizier.',
  influences: ['fatimid-minaret', 'pointed-arch-west'],
  lookFor: [
    { label: 'Fatimid minaret', note: 'A square brick base, a tapering round shaft, a timber gallery and a little domed lantern open on all sides. The type belongs to Upper Egypt; the capital had nothing quite like it.', at: [MIN[0], 12.6, MIN[1] + 1.9] },
    { label: 'Keel arch', note: 'The sides rise in a curve and then run nearly straight to a point, like the keel of a boat turned over. It is the favourite arch of the Fatimid period.', at: [0, 4.9, HF + 0.4] },
    { label: 'Reused columns', note: 'Shafts of marble, granite and limestone with capitals that do not match them. They come from older temples, churches and Roman halls, as in most early mosques in Egypt.', at: [-1.7, 2.2, HF + 0.45] },
    { label: 'Dome before the niche', note: 'A small brick dome on the roof marks the bay in front of the prayer niche, the place of honour.', at: [0, ROOF + 2.6, -12.4] },
    { label: 'Timber in the brickwork', note: 'Beams laid flat in the base of the minaret tie the bricks together and spread the load.', at: [MIN[0], 3.8, FZ + 0.15] },
  ],
  revisions: [{ year: 1172, note: 'A domed brick tomb has been built against the back of the prayer wall. Qus has one with an inscription of 568 AH (1172 to 1173): a cube, eight sides over it, and a ribbed dome with star-shaped openings.' }],
  build(b) {
    const roofC = P.mudPlasterNile, dark = tint(P.mudPlasterNile, -0.38);
    fridayCore(b);
    // ---- the hall: outer walls and roof
    slab(b, -X, X, Q, Q + 0.7, 0, ROOF, OUTER, { solid: true });
    b.sym((s) => slab(b, s > 0 ? X - 0.6 : -X, s > 0 ? X : -X + 0.6, Q + 0.7, HF, 0, ROOF, OUTER, { solid: true }));
    slab(b, -X, 0, Q, HF, ROOF, ROOF + 0.3, roofC);
    if (!b.cutaway) {
      slab(b, 0, X, Q, HF, ROOF, ROOF + 0.3, roofC);
      rim(b, 0, X, Q, HF + 0.25, ROOF + 0.3, 0.5, OUTER, 'nes');
    } else slab(b, 0, 2.1, Q, -12.4, ROOF, ROOF + 0.3, roofC);
    rim(b, -X, 0, Q, HF + 0.25, ROOF + 0.3, 0.5, OUTER, 'nws');
    // rims of the galleries
    slab(b, -X, -X + 0.25, HF + 0.25, FZ, ROOF + 0.3, ROOF + 0.8, OUTER);
    slab(b, X - 0.25, X, HF + 0.25, MIN[1] - 2.35, ROOF + 0.3, ROOF + 0.8, OUTER);
    crest(b, X + 7.2, 0.6, PLASTER, { at: [(7.2 - X) / 2, ROOF + 0.3, FZ - 0.15], pitch: 0.96 });
    // ---- the dome before the niche
    nicheDome(b);
    // ---- windows with stucco grilles, high up
    const wins = (xs: number[]) => xs.flatMap((x) => [arched(x, 3.5, 0.9, 1.5, 'keel')]);
    const bars = (xs: number[]) => xs.flatMap((x) => star(x, 4.15, 0.3));
    const back = [-9.6, -6.4, -3.2, 9.6], side = [-13.5, -10, -6.5];
    for (const [facing, at, xs] of [['-z', [0, 0, Q], back], ['+x', [X, 0, 0], side.map((z) => -z)], ['-x', [-X, 0, 0], side]] as const) {
      flat(b, wins([...xs]), dark, { at: [...at], facing });
      flat(b, bars([...xs]), P.stuccoIvory, { at: [...at], facing, z: 0.05 });
    }
    // the swelling of the niche at the back
    b.lathe([[1.15, 0], [1.1, 3.4], [0, 3.9]], OUTER, { at: [0, 0, Q + 0.05], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    // ---- the door: a keel arch in a shallow projecting block, stucco strokes over it
    b.archway(4.4, 5.2, BRICK, { at: [0, 0, FZ + 0.4], t: 0.8, open: 2.0, openH: 3.7, shape: 'keel', surround: P.stuccoIvory });
    flat(b, [rect(0, 4.35, 4.0, 0.5)], P.stuccoIvory, { at: [0, 0, FZ + 0.8] });
    flat(b, strokes(0, 4.35, 3.8, 0.5), tint(BRICK, -0.1), { at: [0, 0, FZ + 0.8], z: 0.045 });
    b.sym((s) => {
      flat(b, [arched(s * 1.75, 1.1, 0.5, 2.0, 'keel')], tint(BRICK, -0.14), { at: [0, 0, FZ + 0.8] });
      b.box(1.0, 2.9, 0.09, P.cedarMast, { at: [s * 1.05, 0.06, FZ - 1.1], rotY: s * -1.35 });
      b.collider(1.2, 0.8, { at: [s * 1.6, 0, FZ + 0.4] });
    });
    b.box(2.6, 0.12, 0.7, P.thebanLimestone, { at: [0, 0, FZ + 1.1] });
    // blind arches along the street wall
    flat(b, [-10.2, -7.6, -5].map((x) => arched(x, 0.9, 1.5, 3.4, 'keel')), tint(OUTER, -0.07), { at: [0, 0, FZ] });
    // ---- inside: niche, pulpit, lamps
    b.archway(3.0, 4.2, P.stuccoIvory, { at: [0, 0.06, Q + 0.9], t: 0.35, open: 1.4, openH: 2.9, shape: 'keel', blind: tint(P.stuccoIvory, -0.12), frame: true });
    flat(b, strokes(0, 3.4, 2.7, 0.45), P.reliefGreen, { at: [0, 0, Q + 1.09], z: 0.06 });
    pulpit(b, [2.6, 0.06, Q + 1.15], P.cedarMast);
    for (const [x, z] of [[0, Q + 3], [-6.8, -7.2], [6.8, -7.2], [0, -3.7]]) hangingLamp(b, [x, 3.4, z], 3.4);
    hangingLamp(b, [0, 3.3, FZ - 1.4], 3);
    // ---- the court: a fountain for washing, jars in the shade; a stair head on the roof
    b.lathe([[1.7, 0], [1.7, 0.7], [1.4, 0.7], [1.4, 0.4]], P.thebanLimestone, { at: [0, 0.06, 4.2], segs: 8 });
    b.cyl(1.42, 0.03, P.water, { at: [0, 0.5, 4.2], segs: 8, mat: 'glass' });
    for (const [x, z] of [[-1.25, 2.95], [1.25, 2.95], [-1.25, 5.45], [1.25, 5.45]]) b.box(0.2, 2.6, 0.2, P.palmLog, { at: [x, 0.06, z] });
    b.pyramid(3.0, 3.0, 1.0, P.palmLog, { at: [0, 2.66, 4.2], overhang: 0.25 });
    b.collider(3, 3, { at: [0, 0, 4.2] });
    waterJars(b, [-10.4, 0.06, 6], Math.PI / 2, { kind: 'zir', n: 3 });
    slab(b, -X + 0.6, -X + 2.6, 3, 6, ROOF + 0.3, ROOF + 2.3, OUTER);
    flat(b, [rect(0, 0, 0.9, 1.75)], P.cedarMast, { at: [-X + 1.6, ROOF + 0.3, 6] });
    donkey(b, [-6.2, 0, FZ + 1.7], 1.4, { panniers: true });
    if (b.since(1172)) backTomb(b);
  },
};
