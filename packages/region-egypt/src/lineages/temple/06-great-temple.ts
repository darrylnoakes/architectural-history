import { P, colossus, datePalm, tint, type BuildingDef } from '@ah/kit';
import { Village, enclosure, firstBirthHouse, greatTemple, romanBirthHouse, sacredLake, stoneGate } from './shared';

export const greatTempleDef: BuildingDef = {
  id: 'great-temple',
  name: 'Great late temple',
  style: 'Ptolemaic and Roman Egyptian',
  date: 'c. 100 BC',
  summary:
    'The old temple is taken down and built new on the same spot, larger and all in one plan. The kings who pay for it are the Ptolemies, a Greek family, and after 30 BC the emperors of Rome; the priests who design it are Egyptian and keep to the ancient rules. ' +
    'A closed stone box holds two columned halls, a sanctuary in a ring of chapels, secret rooms in the thickness of the walls and stairs to the roof. A second wall stands round it, so that outsiders see only carved scenes. ' +
    'On New Year’s Day the god’s image was carried up to the kiosk on the roof to meet the sun.',
  materials: ['sandstone', 'gypsum plaster and mineral paints', 'cedar doors with bronze', 'mud brick for the great wall'],
  influences: ['isis-abroad', 'egyptian-hall', 'egyptian-revival-usa'],
  modelledOn:
    'The temple of Hathor at Dendera, begun on 16 July 54 BC under Ptolemy XII, at a little over half its size: the front hall, the roof kiosk, the back wall and the birth houses follow it. The high outer wall with a corridor is taken from Edfu, built from 237 to 57 BC. At Dendera a stone wall round the temple was begun but never finished, and neither it nor this model has a pylon.',
  revisions: [
    {
      year: 35,
      note: 'Under the emperor Tiberius a great front hall (pronaos) is added: twenty-four columns with four-sided capitals, and half-height walls between the first six. The dedication at Dendera, in Greek, dates from his last years.',
    },
    {
      year: 115,
      note: 'Under Trajan the temple has a second and larger birth house, with an open walk of columns. The gate in the brick wall has been built anew; the one at Dendera names Domitian and Trajan.',
    },
  ],
  lookFor: [
    { label: 'Roof kiosk', note: 'Twelve columns and no roof. The image of the goddess was brought here before dawn at the New Year, to be touched by the first light.', at: [4.6, 12.0, -24.2] },
    { label: 'Outer wall and corridor', note: 'A second wall runs round three sides, a passage of two paces behind it. The outside carries scenes of the king and the gods.', at: [-11.6, 7.2, -14] },
    { label: 'Lion spouts', note: 'Rain is rare, but a storm could ruin painted relief. Stone lions’ foreparts throw the water clear of the wall.', at: [12.7, 6.4, -18.5] },
    { label: 'Four-sided capitals', note: 'The columns of the front hall (after AD 35) and the kiosk are topped by a block with the goddess Hathor’s face on each side, and a small shrine above. Here they are plain.', at: [2.15, 7.8, 13.2] },
    { label: 'Screen walls', note: 'From AD 35, low walls between the front columns shut off the hall but let in light and air: the plan of the last great temples.', at: [-7.3, 3.0, 12.6] },
    { label: 'Birth houses', note: 'The small one is more than two and a half centuries older than the temple. The larger, of Roman date, has columns with bunches of different flowers.', at: [15.4, 5.0, 17.8] },
  ],
  build(b) {
    const hall = b.since(35), roman = b.since(115), V = new Village(b), a = Math.PI / 2;
    enclosure(b, 'new');
    sacredLake(b, 'new');
    firstBirthHouse(b, 'new');
    greatTemple(b, 'new', { pronaos: hall });
    // ---- the forecourt: paving, two statues on bases, an altar
    b.box(4, 0.08, 21, P.silsilaSandstone, { at: [0, 0, 24.3] });
    b.sym((s) => {
      b.box(1.9, 1.1, 2.6, P.silsilaSandstone, { at: [s * 4.6, 0, 17.4] });
      colossus(b, 3.4, [s * 4.6, 1.1, 17.3], 0, { pose: 'standing', color: P.greyGranite, band: tint(P.greyGranite, 0.05) });
      b.collider(1.9, 2.6, { at: [s * 4.6, 0, 17.4] });
    });
    // ---- houses of the priests, a bakery and stores of mud brick on the -X side
    V.room(-24.6, 0, -33, 6, 7, 5.6, a, P.mudPlasterNile, { win: 2 }).room(-24.6, 0, -25.6, 6, 7, 3, a, P.limewashNile, { win: 2 }).room(-24.6, 0, -18.4, 6, 7, 5.6, a, P.mudPlasterNile, { win: 2 });
    V.room(-24.6, 0, -8.6, 7, 7.4, 3, a, P.mudPlasterNile, { win: 2 }).room(-24.6, 0, -1.2, 6, 7, 3, a, P.limewashNile, { win: 1 });
    V.wall(-17.6, 2, -17.6, -7, 0, 1.7, P.mudPlasterNile).wall(-17.6, -8.6, -17.6, -14, 0, 1.7, P.mudPlasterNile).wall(-17.6, -14, -21, -14, 0, 1.7, P.mudPlasterNile);
    V.oven(-19.2, 0, -12.8, 0).oven(-20.6, 0, -12.8, 0).stack(-19, 0, 0.6);
    b.collider(7, 34, { at: [-24.6, 0, -17] });
    V.put();
    datePalm(b, 9.5, [-20, 0, 12], { seed: 3 });
    datePalm(b, 8.4, [-25, 0, 26], { seed: 6 });
    // ---- a feast night
    b.sym((s) => {
      for (const z of [15, 43.2]) {
        b.loose(() => {
          b.cyl(0.09, 2.1, P.palmLog, { at: [s * 2.5, 0, z], segs: 5 });
          b.cone(0.2, 0.55, P.reliefYellow, { at: [s * 2.5, 2.05, z], segs: 5, glow: true, jitter: false });
          b.light([s * 2.5, 0.1, z], 4.5, 0xffb066);
        });
      }
    });
    stoneGate(b, 'new', roman);
    if (roman) romanBirthHouse(b, 'new');
  },
};
