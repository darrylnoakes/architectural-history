import { P, mix, type BuildingDef } from '@ah/kit';
import { basin, fence, gravel, holyGround, honden, openHall, plainRoof, sideShrine } from './shared';

const HZ = -17.4;
const FZ = -3;

export const nagareShrine: BuildingDef = {
  id: 'nagare-shrine',
  name: 'Flowing-roof shrine',
  style: 'Heian, nagare-zukuri',
  date: 'c. 1080',
  summary:
    'The straight thatch of the old hall has turned into a curve. The front slope runs on past the wall in one long sweep and comes down over the steps, so that whoever climbs them to make an offering is under cover: this is the flowing form, nagare-zukuri, still the commonest shape for a shrine hall in Japan. ' +
    'The roof is now cypress bark, the posts stand on stones instead of in the ground, and a railed veranda goes round three sides. ' +
    'In front stands a hall without walls for those who worship, because nobody but the priest goes into the god’s own hall. ' +
    'Two small shrines to other gods share the ground.',
  materials: ['cypress, unpainted', 'cypress bark', 'white plaster', 'foundation stones'],
  modelledOn:
    'Ujigami Shrine, Uji, south of Kyoto: its main hall, whose timbers are dated by their tree rings to about 1060, is the oldest shrine hall standing. There a wide outer hall in the flowing form covers three small ones; the single three-bay hall here is the ordinary form. Its open worship hall is generic.',
  lookFor: [
    { label: 'Flowing roof (nagare-zukuri)', note: 'Seen from the side the gable is lopsided: the front slope is far longer than the back one and flattens as it goes.', at: [3.95, 5.9, HZ + 0.6] },
    { label: 'Cypress bark (hiwada)', note: 'Thin sheets of bark stripped from living trees, laid many layers deep and pegged with bamboo. The thick rounded edge shows how many.', at: [2.6, 4.3, HZ + 4.7] },
    { label: 'Main hall (honden)', note: 'The house of the god, small, raised and shut. An object such as a mirror stands inside for the god; worshippers never see it.', at: [0, 2.7, HZ + 1.8] },
    { label: 'Worship hall (haiden)', note: 'A floor and a roof with no walls, for prayers, music and offerings, looking straight at the main hall.', at: [3.2, 1.7, FZ + 2.3] },
    { label: 'Torii with curved lintel (myojin)', note: 'The gateway has gained a second lintel, and the ends of the upper one sweep up: a taste learnt from Buddhist building.', at: [1.6, 4.9, 22.3] },
  ],
  influences: ['wayo'],
  build(b) {
    holyGround(b);
    const wood = b.pick([P.hinokiAged, mix(P.hinokiAged, P.hinoki, 0.35)]);

    gravel(b, 0, 14.4, 3.0, 30.8, P.gravel);
    gravel(b, 0, -7, 11.5, 17, mix(P.rakedGravel, P.gravel, 0.55), 0.05);
    gravel(b, 11.1, -12.4, 7.2, 7, mix(P.rakedGravel, P.gravel, 0.75), 0.045);

    honden(b, {
      at: [0, 0, HZ], W: 5.4, D: 3.1, xs: [-2.7, -0.9, 0.9, 2.7], floor: 1.2, wallH: 2.25, rise: 2.15, front: 2.0, kohai: [-2.5, -0.9, 0.9, 2.5], steps: 2.0,
      timber: wood, wall: P.shikkui, door: wood, rail: wood, rafters: 0.55,
    });
    fence(b, [[[-1.2, -11.6], [-5.7, -11.6], [-5.7, -20.9], [5.7, -20.9], [5.7, -11.6], [1.2, -11.6]]], 1.15, wood, { gap: 0.2 });
    sideShrine(b, [9.3, 0, -14.6], wood);
    sideShrine(b, [12.9, 0, -14.6], wood);

    openHall(b, {
      at: [0, 0, FZ], xs: [-3.9, -1.3, 1.3, 3.9], zs: [-2, 0, 2], floor: 0.55, h: 2.55, timber: wood, steps: ['+z', '-z'], rail: wood,
      roof: (at, w, d) => plainRoof(b, { at, w, d, rise: 1.7, overhang: 1.2, edge: 0.22, color: P.hiwada, under: wood, gable: wood, gableAt: 0.28, verge: 0.55, ridge: P.sugiBoard }),
    });
    b.collider(8.2, 4.4, { at: [0, 0, FZ] });

    b.torii(4.0, 5.0, P.shuNuri, { at: [0, 0, 22], cap: P.black, base: P.black });
    basin(b, [4.6, 0, 13], wood);
  },
};
