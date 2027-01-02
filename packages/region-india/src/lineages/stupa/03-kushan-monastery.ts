import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { DOME_TOP, FLOOR, SZ, TANK, TERR, TERR_H, T1, V, VOTIVES, VZ, bathingTank, grove, kushanStupa, precinctWall, stoneRailing, vihara, votive } from './shared';

export const kushanMonastery: BuildingDef = {
  id: 'kushan-monastery',
  name: 'Stupa and monastery',
  style: 'Kushan',
  date: 'c. AD 130',
  summary:
    'The town is now a chief seat of the Kushan kings, and gifts pour in. The same stupa has been encased again: a square terrace with a stair, a tall drum in two tiers with rows of niches, and a smaller dome under seven parasols, so that it rises like a tower where it used to swell like a hill. The old railing still stands round it. ' +
    'Behind it is a monastery (vihara): rows of small brick cells round a court, one door to each, with a shrine facing the gate. King Huvishka gave one at Mathura; a pillar base found there records a monk’s gift to Huvishka’s vihara in the year 47, about AD 173 if the era began, as many now think, in 127. ' +
    'Buddhist and Jain communities lived side by side here, and their stupas looked alike.',
  materials: ['large flat Kushan bricks', 'lime plaster', 'red spotted sandstone', 'timber and beaten earth, for the roofs'],
  modelledOn:
    'The stupa’s elevation follows a Jain stone slab in the Government Museum, Mathura, given by a woman called Vasu, which shows a high terrace with a stair, a gateway and tall pillars beside a slender stupa. The plan of the monastery is the usual one of brick viharas in northern India; Huvishka’s own, usually placed at the Jamalpur mound, is known from inscriptions and loose finds, not from a plan.',
  lookFor: [
    { label: 'Drum in two tiers', note: 'Rows of niches between flat pilasters. Carved figures stood in such places; the first images of the Buddha as a man belong to the first and second centuries AD. They are left plain here.', at: [0, TERR_H + 1.7, SZ + T1.r + 0.4] },
    { label: 'Seven parasols', note: 'One parasol honoured a king. The row grows with each rebuilding, and in East Asia it will become the spire of the pagoda.', at: [0, DOME_TOP + 4.6, SZ + 0.8] },
    { label: 'Square terrace and stair', note: 'The path round the stupa is now a platform, reached by a flight of steps in line with the main gateway.', at: [2.4, TERR_H + 0.4, SZ + TERR / 2 + 0.8] },
    { label: 'Monks’ cells', note: 'Each is about 2.5 m square with one door and a brick bench to sleep on. Here the roof is left off one side so that you can look in.', at: [V / 2 - 2.2, FLOOR + 3.4, VZ + 1.6] },
    { label: 'Court and shrine', note: 'A veranda on stone columns runs round the court. Opposite the gate is the shrine, higher than the cells, with a plain seat inside.', at: [0, FLOOR + 5.2, VZ - V / 2 + 4.3] },
    { label: 'Stone parasol', note: 'The monk Bala had an image from Mathura set up at Sarnath under a carved stone parasol, in the third year of Kanishka. The image’s place is marked by a plain block.', at: [-21.8, 3.8, -1.4] },
  ],
  influences: ['hellenistic-gandhara', 'buddha-image', 'stupa-to-china'],
  build(b) {
    const stone = P.mathuraSpotted;
    stoneRailing(b, stone, P.sandstone);
    kushanStupa(b, { body: mix(P.chunam, P.limewashOld, 0.4), trim: mix(P.kushanBrick, P.limewashOld, 0.35), niche: tint(P.kushanBrick, -0.1), stone, terrace: P.kushanBrick });
    vihara(b, { brick: P.kushanBrick, plaster: mix(P.limewashOld, P.gobarPlaster, 0.3), roof: P.gobarPlaster, stone });
    bathingTank(b, mix(P.kushanBrick, P.sandstone, 0.35), P.water);
    for (const [x, z, r] of VOTIVES) votive(b, x, z, r, mix(P.limewashOld, P.kushanBrick, r > 1 ? 0.1 : 0.35), stone);
    precinctWall(b, tint(P.kushanBrick, -0.03));
    grove(b, [0, 1, 2, 3]);

    // the great stone parasol on its shaft, over the plain block that stands for an image
    b.group({ at: [-21.8, 0, -1.4] }, () => {
      b.box(2.2, 0.35, 2.2, P.sandstone);
      b.box(0.9, 1.9, 0.5, stone, { at: [0, 0.35, 0] });
      b.lathe([[0.13, 0.35], [0.11, 3.6]], stone, { at: [0, 0, -0.5], segs: 8 });
      b.lathe([[0, 3.6], [1.3, 3.6], [1.34, 3.72], [0.5, 3.86], [0, 3.92]], tint(stone, 0.05), { at: [0, 0, -0.5], segs: 16 });
    });
    // paving between the gate of the monastery and the stupa
    b.box(3.4, 0.06, 4.0, P.sandstone, { at: [0, 0, -2.6] });
    // robes drying on the edge of the tank
    b.loose(() => {
      b.box(1.6, 0.03, 0.9, P.saffron, { at: [TANK[0] - 5.9, 0.18, TANK[2] + 2] });
      b.box(1.6, 0.03, 0.9, mix(P.saffron, P.kiln, 0.4), { at: [TANK[0] - 5.9, 0.18, TANK[2] + 0.4] });
    });
  },
};
