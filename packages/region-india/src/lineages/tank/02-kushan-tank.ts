import { P, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, pot, strokes, type Bx } from './shared';

/*
 * The tank is centred at z = 4, 14 m square at the top. Water at y = -2.4, floor at -3.4; dug 3.8 m deep
 * over 18 x 18 m, under the brick paving round it.
 */
const TZ = 4;

export const kushanTank: BuildingDef = {
  id: 'kushan-tank',
  name: 'Brick tank with a serpent shrine',
  style: 'Saka and Kushan',
  date: 'c. AD 80',
  summary:
    'Water is now a gift with a name on it. A donor has had a square tank built of the big flat bricks of the age, its walls stepped inwards as they go down so that the earth behind cannot push them over, and a slab at the edge records the good deed. ' +
    'On the bank a platform with a stone railing holds an upright stone with a cobra’s hood: the serpent spirit, or naga, who guards the water and sends the rain. ' +
    'An inscription of the time of the governor Sodasa, about the beginning of our era, tells of the wife of his treasurer, a Brahmin, who gave a tank, a well, a garden and a hall.',
  materials: ['large fired bricks', 'red spotted sandstone', 'timber', 'clay tiles'],
  modelledOn:
    'A general reconstruction from the inscribed gifts of tanks at Mathura, the brick tanks reported from Kankali Tila and beside the royal shrine at Mat, and the carved serpent stones in the museum there. The hall is imagined from the reliefs.',
  lookFor: [
    { label: 'Stepped walls', note: 'Each few courses of brick are set back a little from those below, which makes the wall thicker towards the bottom, where the earth presses hardest.', at: [-5.6, -1.2, 4] },
    { label: 'Ramp', note: 'A slope of brick along one wall, for people with full jars and for cleaning out the mud.', at: [5.0, -0.8, 6.5] },
    { label: 'Serpent stone', note: 'A slab with the outline of a cobra’s spread hood. Shrines of the nagas stood beside many tanks here, among Buddhist, Jain and Brahmanical ones.', at: [0, 3.6, -11.6] },
    { label: 'Stone railing (vedika)', note: 'Posts and lens-shaped rails cut in stone but fitted together like a wooden fence. It marks the platform as holy ground.', at: [3.2, 2.1, -8.4] },
    { label: 'Donor’s slab', note: 'A stone set up for all to read, saying who paid and in whose reign. The marks on this one are only strokes.', at: [-3.4, 1.5, 13.5] },
  ],
  build(b) {
    const brick = P.kushanBrick, stone = P.mathuraSpotted;
    b.tank(14, 14, 3.4, { at: [0, 0, TZ], color: brick, riser: 0.48, tread: 0.27, every: 0, water: 2.4, paving: tint(brick, 0.05), waterColor: mix(P.water, P.algaeGreen, 0.3) });
    // ---- the ramp: a wedge against the +x wall, from the front paving down to the floor
    {
      const T = new Bag(), S = new Bag();
      const x0 = 3.6, x1 = 7.0, za = TZ + 7, zb = TZ - 5.2, yb = -3.4;
      T.quad([x0, 0.08, za], [x1, 0.08, za], [x1, yb, zb], [x0, yb, zb]);
      S.tri([x0, 0.08, za], [x0, yb, zb], [x0, yb, za]);
      S.quad([x0, yb, za], [x1, yb, za], [x1, 0.08, za], [x0, 0.08, za]);
      T.put(b, tint(brick, 0.06));
      S.put(b, tint(brick, -0.03));
      // ribs of brick on edge, to give a foothold
      const R: Bx[] = [];
      for (let i = 1; i < 16; i++) { const t = i / 18; R.push([(x0 + x1) / 2, 0.08 + (yb - 0.08) * t - 0.03, za + (zb - za) * t, x1 - x0, 0.09, 0.14]); }
      boxes(b, R, tint(brick, -0.05));
      for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; b.deck(3.4, 1.6, 0.08 + (yb - 0.08) * t, { at: [5.3, 0, za + (zb - za) * t] }); }
    }

    // ---- the railed platform and the serpent stone, behind the tank
    const pz = -11.6, ph = 0.9;
    b.box(9.4, ph, 7.2, P.limewashOld, { at: [0, 0, pz] });
    b.box(9.6, 0.14, 7.4, tint(P.limewashOld, 0.04), { at: [0, ph - 0.02, pz] });
    b.stairs(2.4, ph + 0.1, 1.3, 4, tint(P.limewashOld, -0.03), { at: [0, 0, pz + 4.25] });
    const y = ph + 0.12, v = { medallions: tint(stone, 0.08), spacing: 1.05 };
    b.vedika(8.8, 1.15, stone, { at: [0, y, pz - 3.3], ...v });
    b.sym((s) => {
      b.vedika(6.3, 1.15, stone, { at: [s * 4.4, y, pz - 0.1], rotY: Math.PI / 2, ...v });
      b.vedika(2.9, 1.15, stone, { at: [s * 2.85, y, pz + 3.2], ...v });
    });
    // four posts and a slab over the stone
    b.box(3.2, 0.3, 3.0, stone, { at: [0, y, pz - 0.4] });
    b.bracketPillar(0.26, 2.5, stone, { at: [0, y + 0.3, pz - 0.4], xs: [-1.25, 1.25], zs: [-1.15, 1.15], section: 'octagon', arms: 'x', reach: 0.5, capH: 0.28 });
    b.box(3.3, 0.24, 3.1, tint(stone, 0.03), { at: [0, y + 2.8, pz - 0.4] });
    b.box(2.5, 0.2, 2.3, stone, { at: [0, y + 3.04, pz - 0.4] });
    b.box(1.6, 0.18, 1.4, tint(stone, 0.03), { at: [0, y + 3.24, pz - 0.4] });
    b.extrude([[-0.38, 0], [0.38, 0], [0.42, 1.05], [0.78, 1.35], [0.8, 1.75], [0.46, 2.1], [0, 2.24], [-0.46, 2.1], [-0.8, 1.75], [-0.78, 1.35], [-0.42, 1.05]], 0.26, tint(stone, -0.05), { at: [0, y + 0.3, pz - 0.7] });
    b.extrude([[-0.12, 0], [0.12, 0], [0.16, 1.1], [0.42, 1.5], [0.3, 1.85], [0, 1.95], [-0.3, 1.85], [-0.42, 1.5], [-0.16, 1.1]], 0.1, tint(stone, 0.04), { at: [0, y + 0.36, pz - 0.54] });
    for (const x of [-0.7, 0.75]) pot(b, 0.14, [x, y + 0.3, pz + 0.5]);

    // ---- the donor's slab at the edge of the paving
    b.box(1.5, 0.25, 0.7, stone, { at: [-3.4, 0, 13.5] });
    b.box(1.15, 1.5, 0.22, tint(stone, 0.03), { at: [-3.4, 0.25, 13.5] });
    strokes(b, 0.95, 0.95, 4, [-3.4, 0.6, 13.62], tint(stone, -0.18));

    // ---- the assembly hall: timber posts on a brick floor, a tiled roof
    const hx = -14.4, hz = -3;
    b.box(7.2, 0.5, 11, brick, { at: [hx, 0, hz] });
    b.stairs(2.2, 0.5, 0.8, 2, tint(brick, 0.04), { at: [hx + 4.0, 0, hz], rotY: Math.PI / 2 });
    const P0: Bx[] = [];
    for (const z of [-4.8, -2.4, 0, 2.4, 4.8]) for (const x of [-3, 3]) P0.push([hx + x, 0.5, hz + z, 0.24, 2.7, 0.24], [hx + x * 0.98, 3.0, hz + z, 0.26, 0.2, 0.9]);
    boxes(b, P0, P.oak);
    boxes(b, [[hx - 3, 3.2, hz, 0.26, 0.24, 10.4], [hx + 3, 3.2, hz, 0.26, 0.24, 10.4], [hx, 3.2, hz - 4.8, 6.2, 0.24, 0.24], [hx, 3.2, hz + 4.8, 6.2, 0.24, 0.24]], P.oak);
    b.box(0.2, 2.7, 9.6, P.gobarPlaster, { at: [hx - 3, 0.5, hz] });
    b.hip(6.4, 10.2, 2.3, P.khaprail, { at: [hx, 3.42, hz], overhang: 0.75 });
    b.box(0.3, 0.2, 4.0, tint(P.khaprail, -0.06), { at: [hx, 5.65, hz] });

    // ---- a well and a garden on the other side
    const gx = 14.2;
    b.cyl(0.85, 0.75, brick, { at: [gx, 0, 8.6], segs: 12 });
    b.cyl(0.6, 0.02, P.black, { at: [gx, 0.75, 8.6], segs: 12, jitter: false });
    boxes(b, [[gx - 0.95, 0, 8.6, 0.16, 2.2, 0.16], [gx + 0.95, 0, 8.6, 0.16, 2.2, 0.16], [gx, 2.1, 8.6, 2.3, 0.14, 0.14]], P.oak);
    const beds: Bx[] = [], plants: Bx[] = [];
    for (const z of [-8.5, -5, -1.5, 2]) for (const x of [-1.6, 1.6]) { beds.push([gx + x, 0, z, 2.6, 0.14, 2.8]); plants.push([gx + x, 0.14, z, 2.0, 0.4, 0.5], [gx + x, 0.14, z + 0.85, 2.0, 0.32, 0.45], [gx + x, 0.14, z - 0.85, 2.0, 0.36, 0.45]); }
    boxes(b, beds, P.soil);
    b.lasting(() => boxes(b, plants, P.leaf));
    for (const [x, z, s] of [[-14.6, 11.5, 2], [13.6, -14.4, 5], [-10, -15, 6]] as const) neem(b, b.range(7.5, 9.5), [x, 0, z], { seed: s });

    // ---- lamps at the serpent's stone
    for (const x of [-0.35, 0.35]) b.sphere(0.07, P.windowLit, { at: [x, y + 0.4, pz + 0.55], segs: 5, jitter: false });
    b.light([0, y, pz + 0.6], 3.5, 0xffa850);

    b.collider(9.6, 7.4, { at: [0, 0, pz] });
    b.collider(0.4, 9.6, { at: [hx - 3, 0, hz] });
    b.collider(1.8, 1.8, { at: [gx, 0, 8.6] });
  },
};
