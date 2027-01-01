import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { band, flatOpening, letters, strip, type Pt } from './shared';

// Plan (front at +Z): a brick block of shops at street level with the hall upstairs, the stage house behind.
const HX = 9.0; // half width
const ZF = 15.0; // street front
const ZP = -8.0; // proscenium wall
const ZB = -15.0; // back of the stage house
const ZS = 11.4; // partition between the stair hall at the front and the auditorium
const FLOOR = 4.8; // the hall floor, upstairs
const EAVES = 12.0;
const STAGE_TOP = 15.5;
const WT = 0.5; // wall thickness
const BAL_Y = FLOOR + 3.6; // balcony floor
const BAL_C = 5.0; // where the straight sides of the horseshoe turn into its curve

/** The horseshoe: straight along the side walls from the stage end, curving round at the back of the hall. */
function horseshoe(ax: number, az: number, segs = 10): Pt[] {
  const pts: Pt[] = [[ax, -3.2]];
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI;
    pts.push([ax * Math.cos(t), BAL_C + az * Math.sin(t)]);
  }
  pts.push([-ax, -3.2]);
  return pts;
}

export const operaHouse: BuildingDef = {
  id: 'opera-house',
  name: 'Opera house',
  style: 'Victorian commercial (Italianate)',
  date: '1881',
  summary:
    'Every town of any ambition in the 1880s built an "opera house", a name that sounded more respectable than theatre. Little opera was sung in it: it housed touring plays, lectures, concerts, minstrel shows, graduations, political meetings and, later, vaudeville and the first moving pictures. ' +
    'It is a brick block on the main street like the stores beside it, with shops or a market at street level to help pay for it and the hall upstairs, reached by a broad stair: tall round-arched windows, a bracketed cornice and the name across the front. ' +
    'Inside there is a flat floor of seats, a horseshoe balcony on iron columns and a proscenium with a painted drop curtain. Select it to see in: the roof over the hall lifts off.',
  materials: ['red brick', 'brownstone trim', 'cast-iron shopfront', 'slate roof', 'pine floors and plaster'],
  modelledOn:
    'The Mauch Chunk Opera House, Jim Thorpe (Addison Hutton; cornerstone laid 1881, opened 1882), built with a farmers’ market on the ground floor and a hall of about 900 seats above. ' +
    'The arrangement of market below and hall above follows it; the front, the balcony and the curtain are generic.',
  lookFor: [
    {
      label: 'Hall upstairs',
      note: 'The tall round-arched windows light the auditorium on the upper floor; the street level is let to shops or a market to help pay for it.',
      at: [-HX - 0.2, FLOOR + 3.0, 2.6],
    },
    {
      label: 'Cast-iron shopfront',
      note: 'Slender iron columns carry the brick front over wide sheets of plate glass, ordered from a foundry catalogue.',
      at: [-5.4, 2.4, ZF + 0.3],
    },
    {
      label: 'Bracketed cornice and name',
      note: 'A deep cornice on scrolled brackets, the name in the frieze, and a pediment with the date: the hall advertises itself to the street.',
      at: [0, EAVES + 0.2, ZF + 0.5],
    },
    {
      label: 'Horseshoe balcony',
      note: 'A gallery of seats on slender iron columns wraps round the back and sides of the hall, bringing more people close to the stage.',
      at: [-6.6, BAL_Y + 0.9, 3.0],
    },
    {
      label: 'Painted drop curtain',
      note: 'A canvas painted with a landscape, rolled up and down in front of the stage between the acts; often covered in advertisements for local stores.',
      at: [0, FLOOR + 4.5, ZP + 0.3],
    },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const brick = tint(b.pick([P.brickRed, P.brickDark, tint(P.brickRed, -0.04)]), b.range(-0.02, 0.02));
    const brickDk = tint(brick, -0.08);
    const trim = tint(b.pick([P.brownstone, P.sandstone]), b.range(-0.02, 0.02));
    const iron = b.pick([P.castIron, tint(P.shutterGreen, -0.05)]);
    const slate = tint(P.slate, b.range(-0.02, 0.02));
    const glass = P.windowDark;
    const red = tint(P.doorRed, 0.06);
    const gold = tint(P.gold, -0.06);
    const ivory = tint(P.cream, 0.02);
    const pine = tint(P.pine, -0.08);

    /** A round-headed window with a stone hood and keystone, two-over-two. */
    const arched = (x: number, y: number, z: number, facing: number, w: number, h: number) => {
      b.group({ at: [x, y, z], rotY: facing }, () => {
        flatOpening(b, w + 0.5, h + 0.3, trim, { at: [0, -0.05, 0], facing: 0, shape: 'round', depth: 0.1 });
        flatOpening(b, w, h, glass, { at: [0, 0.05, 0], facing: 0, shape: 'round', depth: 0.14 });
        b.box(w, 0.07, 0.1, tint(P.white, -0.1), { at: [0, h * 0.5, 0.15], jitter: false });
        b.box(0.32, 0.45, 0.2, trim, { at: [0, h + 0.05, 0.05], jitter: false }); // keystone
        b.box(w + 0.6, 0.15, 0.22, trim, { at: [0, -0.15, 0.05], jitter: false }); // sill
      });
    };

    // ------------------------------------------------ the shell
    const zm = (ZF + ZP) / 2;
    const d = ZF - ZP;
    b.box(HX * 2 + 0.2, 0.5, ZF - ZB + 0.2, trim, { at: [0, 0, (ZF + ZB) / 2] }); // foundation
    b.sym((s) => b.box(WT, EAVES, d, brick, { at: [s * (HX - WT / 2), 0, zm] }));
    b.box(HX * 2, EAVES, WT, brick, { at: [0, 0, ZF - WT / 2] });
    b.box(HX * 2 - WT * 2, FLOOR, d - WT, brickDk, { at: [0, 0, zm - WT / 2] }); // the ground floor, solid below the hall
    b.box(HX * 2 - WT * 2, 0.2, d - WT, tint(pine, 0.05), { at: [0, FLOOR, zm - WT / 2] }); // the hall floor
    b.box(HX * 2 - WT * 2, EAVES - FLOOR, 0.3, tint(P.plaster, -0.05), { at: [0, FLOOR, ZS] }); // stair-hall partition
    for (const x of [-4.5, 4.5]) b.panel(1.6, 2.6, P.oakDark, { at: [x, FLOOR + 0.2, ZS - 0.15], facing: '-z' });
    // pilasters down the sides, a belt course at the hall floor, and the cornice all round
    b.sym((s) => {
      const f = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      for (let i = 0; i <= 6; i++) {
        const z = ZP + 0.4 + i * ((d - 0.8) / 6);
        b.box(0.7, EAVES - 0.5, 0.25, brickDk, { at: [s * (HX + 0.1), 0.5, z] });
      }
      for (let i = 0; i < 6; i++) {
        const z = ZP + 0.4 + (i + 0.5) * ((d - 0.8) / 6);
        // the market's segmental windows below, the hall's tall arches above
        if (i === 4) b.panel(1.6, 2.6, P.oakDark, { at: [s * HX, 0.5, z], facing: f, shape: 'segmental' });
        else flatOpening(b, 1.5, 2.4, glass, { at: [s * HX, 1.0, z], facing: f, shape: 'round', depth: 0.1 });
        if (i < 5) arched(s * HX, FLOOR + 1.2, z, f, 1.5, 4.6);
      }
    });
    b.box(HX * 2 + 0.3, 0.3, d + 0.3, trim, { at: [0, FLOOR - 0.15, zm] });
    // the cornice: a ring round the top of the walls (the hall inside stays open when the roof is lifted)
    b.sym((s) => b.box(0.9, 0.45, d + 0.6, trim, { at: [s * (HX - 0.15), EAVES - 0.45, zm] }));

    // ------------------------------------------------ the front: shopfront below, arches above, cornice, pediment
    const fz = ZF;
    // cast-iron shopfront across the whole width
    const bays = [-7.0, -3.6, 0, 3.6, 7.0];
    for (const x of [-8.7, -5.3, -1.8, 1.8, 5.3, 8.7]) b.box(0.32, 4.2, 0.32, iron, { at: [x, 0.5, fz + 0.16] });
    b.box(HX * 2 + 0.2, 0.55, 0.5, iron, { at: [0, 4.2, fz + 0.2] }); // iron lintel
    for (const x of bays) {
      if (x === 0) {
        b.panel(2.6, 3.0, tint(P.oak, -0.08), { at: [0, 0.5, fz], depth: 0.06 });
        b.panel(0.06, 3.0, P.oakDark, { at: [0, 0.5, fz], depth: 0.1 });
        b.panel(2.8, 0.6, glass, { at: [0, 3.55, fz], depth: 0.06 });
        b.box(3.2, 0.5, 1.0, trim, { at: [0, 0, fz + 0.5] }); // doorstep
      } else {
        b.box(3.0, 0.7, 0.2, iron, { at: [x, 0.5, fz + 0.1] }); // stallboard
        b.box(3.0, 2.6, 0.1, glass, { at: [x, 1.2, fz + 0.05], mat: 'glass' });
        b.box(3.0, 0.08, 0.14, iron, { at: [x, 3.25, fz + 0.07] });
        // a striped awning on iron arms
        b.loose(() => {
          b.shed(3.1, 1.4, 0.7, x < 0 ? tint(P.shutterGreen, 0.1) : tint(P.doorRed, 0.1), { at: [x, 3.35, fz + 0.75], high: '-z' });
        });
      }
    }
    // the hall front: five tall arches between brick piers
    for (const x of bays) arched(x, FLOOR + 1.0, fz, 0, x === 0 ? 1.9 : 1.6, 4.8);
    for (const x of [-8.7, -5.3, -1.8, 1.8, 5.3, 8.7]) b.box(0.6, EAVES - 4.75, 0.2, brickDk, { at: [x, 4.75, fz + 0.1] });
    // frieze with the name, the bracketed cornice
    b.box(HX * 2 + 0.2, 1.1, 0.25, tint(iron, 0.02), { at: [0, EAVES - 1.5, fz + 0.12] });
    letters(b, 'OPERA HOUSE', 0.75, tint(P.gold, -0.1), { at: [0, EAVES - 1.35, fz + 0.25], depth: 0.08 });
    b.box(HX * 2 + 1.2, 0.5, 1.2, tint(trim, -0.05), { at: [0, EAVES, fz - 0.1] });
    for (let i = 0; i < 13; i++) b.box(0.25, 0.65, 0.8, tint(trim, -0.08), { at: [-HX + 0.2 + i * ((HX * 2 - 0.4) / 12), EAVES - 0.62, fz + 0.3] });
    // the parapet and pediment standing above the roof
    b.box(HX * 2, 1.4, 0.5, brick, { at: [0, EAVES + 0.5, fz - 0.25] });
    b.extrude([[-5.2, 0], [5.2, 0], [0, 2.8]], 0.5, brick, { at: [0, EAVES + 1.9, fz - 0.25] });
    b.extrude([[-5.8, 0], [-5.2, 0], [0, 2.85], [5.2, 0], [5.8, 0], [0, 3.2]], 0.7, tint(trim, -0.05), { at: [0, EAVES + 1.9, fz - 0.2] });
    b.box(HX * 2 + 0.4, 0.25, 0.8, tint(trim, -0.05), { at: [0, EAVES + 1.9, fz - 0.2] });
    b.panel(1.6, 0.7, tint(trim, 0.08), { at: [0, EAVES + 2.35, fz], depth: 0.06 }); // the date stone: 1881
    b.sym((s) => {
      b.box(0.8, 2.2, 0.8, brickDk, { at: [s * (HX - 0.4), EAVES + 0.5, fz - 0.3] });
      b.cone(0.5, 0.9, tint(trim, -0.05), { at: [s * (HX - 0.4), EAVES + 2.7, fz - 0.3], segs: 4, rotY: Math.PI / 4 });
    });

    // ------------------------------------------------ the stage house behind
    const sz = (ZP + ZB) / 2;
    const sd = ZP - ZB;
    b.box(HX * 2, STAGE_TOP, sd, brick, { at: [0, 0, sz] });
    b.box(HX * 2 + 0.5, 0.4, sd + 0.5, trim, { at: [0, STAGE_TOP - 0.4, sz] });
    b.gable(HX * 2 + 0.4, sd + 0.4, 2.6, slate, { at: [0, STAGE_TOP, sz], overhang: 0.2, wall: brick });
    b.panel(3.4, 4.2, tint(P.oak, -0.12), { at: [0, 0.5, ZB], facing: '-z' }); // scenery door
    for (const x of [-5.5, 5.5]) {
      flatOpening(b, 1.2, 2.0, glass, { at: [x, 2.0, ZB], facing: '-z', shape: 'round' });
      flatOpening(b, 1.2, 2.0, glass, { at: [x, 8.0, ZB], facing: '-z', shape: 'round' });
    }
    b.sym((s) => {
      b.panel(1.4, 2.4, P.oakDark, { at: [s * HX, 0.5, ZB + 2.0], facing: s > 0 ? '+x' : '-x' }); // stage door
      for (const z of [ZB + 2, ZB + 5]) flatOpening(b, 1.0, 1.6, glass, { at: [s * HX, 9.0, z], facing: s > 0 ? '+x' : '-x', shape: 'round' });
    });
    b.chimney(1.0, 4.0, 1.0, brick, { at: [HX - 1.2, STAGE_TOP - 0.5, ZB + 1.4] });

    // ------------------------------------------------ inside: the stage, proscenium and curtain
    b.box(HX * 2 - WT * 2, 1.0, 2.0, pine, { at: [0, FLOOR, ZP + 0.9] }); // the forestage apron
    b.panel(11.2, 7.6, gold, { at: [0, FLOOR + 0.6, ZP + WT / 2], facing: 0, shape: 'segmental', depth: 0.08 });
    b.panel(10.0, 6.6, P.windowDark, { at: [0, FLOOR + 1.0, ZP + WT / 2], facing: 0, shape: 'segmental', depth: 0.1 });
    // the painted drop: sky, distant hills, a lake and a foreground of trees
    b.loose(() => {
      b.panel(9.4, 5.6, mix(P.glass, P.white, 0.3), { at: [0, FLOOR + 1.0, ZP + WT / 2], facing: 0, depth: 0.12 });
      b.panel(9.4, 1.6, tint(P.leafDark, 0.08), { at: [0, FLOOR + 2.6, ZP + WT / 2], facing: 0, depth: 0.14 });
      b.panel(9.4, 0.9, tint(P.water, 0.05), { at: [0, FLOOR + 1.7, ZP + WT / 2], facing: 0, depth: 0.15 });
      b.panel(9.4, 0.7, tint(P.leaf, -0.05), { at: [0, FLOOR + 1.0, ZP + WT / 2], facing: 0, depth: 0.16 });
      b.panel(9.6, 0.5, red, { at: [0, FLOOR + 6.2, ZP + WT / 2], facing: 0, depth: 0.15 }); // valance
    });
    b.box(HX * 2 - WT * 2, EAVES, WT, brick, { at: [0, 0, ZP] }); // the proscenium wall
    b.sym((s) => b.box(0.9, 4.2, 0.6, ivory, { at: [s * 6.6, FLOOR + 1.0, ZP + 0.5] })); // the stage boxes
    b.sym((s) => b.box(1.0, 0.2, 0.8, gold, { at: [s * 6.6, FLOOR + 5.2, ZP + 0.6] }));

    // ------------------------------------------------ the floor seats and the horseshoe balcony
    for (let r = 0; r < 10; r++) {
      const z = -4.6 + r * 1.0;
      for (const x of [-3.4, 3.4]) b.box(5.2, 0.5, 0.5, r % 2 ? red : tint(red, -0.05), { at: [x, FLOOR + 0.2, z] });
    }
    const front = horseshoe(6.9, 4.9);
    const back = horseshoe(HX - WT, ZS - BAL_C);
    band(b, front, back, BAL_Y, tint(pine, -0.05));
    band(b, front, back, BAL_Y - 0.25, tint(P.plaster, -0.1));
    strip(b, front.map(([x, z]) => [x, z, BAL_Y - 0.25, BAL_Y + 0.9] as [number, number, number, number]), ivory);
    strip(b, front.map(([x, z]) => [x, z, BAL_Y + 0.75, BAL_Y + 0.9] as [number, number, number, number]), gold);
    // stepped seats on the balcony: a second, higher band set back
    const mid = horseshoe(7.7, 5.7);
    band(b, mid, back, BAL_Y + 0.5, tint(red, -0.08));
    strip(b, mid.map(([x, z]) => [x, z, BAL_Y, BAL_Y + 0.5] as [number, number, number, number]), tint(red, -0.12));
    // slender iron columns under the balcony front
    for (let k = 0; k < front.length; k += 2) b.cyl(0.09, BAL_Y - FLOOR - 0.25, iron, { at: [front[k][0], FLOOR + 0.2, front[k][1]], segs: 6 });

    // ------------------------------------------------ the roof over the hall: whole in the town, lifted off when selected
    if (cutaway) {
      for (const z of [ZP + 4, ZP + 10, ZP + 16]) b.box(HX * 2 - WT * 2, 0.35, 0.3, pine, { at: [0, EAVES - 0.35, z] });
    } else {
      b.box(HX * 2 - WT * 2, 0.2, d - WT, tint(P.plaster, -0.08), { at: [0, EAVES - 0.4, zm - WT / 2] });
      b.gable(HX * 2 + 0.4, d - 0.5, 3.6, slate, { at: [0, EAVES, zm - 0.25], ridge: 'z', overhang: 0.25, wall: brick });
      b.box(1.6, 1.2, 1.6, tint(P.tinRoof, 0.05), { at: [0, EAVES + 3.2, 2.0] }); // a ventilator on the ridge
      b.pyramid(2.0, 2.0, 0.8, tint(P.tinRoof, -0.05), { at: [0, EAVES + 4.4, 2.0] });
    }

    // ------------------------------------------------ the sidewalk
    b.box(HX * 2 + 2, 0.08, 2.6, tint(P.paving, -0.04), { at: [0, 0, ZF + 1.3], jitter: false });

    b.collider(HX * 2, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
  },
};
