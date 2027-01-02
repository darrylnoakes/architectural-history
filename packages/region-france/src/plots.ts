import type { Plot } from '@ah/kit';
import { greatWar } from './ends';
import { GATES } from './town/circuit';
import { CASTLE_HILL, PASSERELLE, PONT, PONT_SUSPENDU, STATION, TGV, addPads, natural, streetAt } from './town/plan';
import {
  ALLEE_DES_PEUPLIERS, ALLEE_DES_TILLEULS, ARTISANAT, AVENUE_ESPLANADE, BOULEVARD, BOULEVARD_DE_LA_GARE, CITE_JARDIN_RING, ENTREPOTS, GRANDE_RUE_NORD, GRANDE_RUE_SUD,
  IMPASSE_CHARMES, IMPASSE_ERABLES, NEW_PARIS, OLD_PARIS, ROUTE_DE_FLANDRE, ROUTE_DE_REIMS, ROUTE_DE_REIMS_EST, RUE_BASSE, RUE_DE_LA_VOIE, RUE_DE_L_OUEST, RUE_DE_PARIS, RUE_DES_ACACIAS,
  RUE_DES_COQUELICOTS, RUE_DES_FILATURES, RUE_DES_JARDINS, RUE_DES_LILAS, RUE_DES_MOULINS, RUE_DES_TISSERANDS, RUE_DU_FAUBOURG, RUE_DU_PONT_NEUF,
} from './town/roads';
import { boxOf, boxed, stays } from './town/sizes';
import { fixed, on, wharf } from './town/taken';

const E = Math.PI / 2; // front faces east (+x)
const W = -Math.PI / 2; // front faces west (-x)
const S = 0; // front faces south (+z)
const N = Math.PI; // front faces north (-z)

/** Blown up in June 1940 to slow the German advance, like many bridges of the north. */
const blown1940 = {
  year: 1940,
  note: 'In June 1940 French engineers blew the bridge to slow the German advance. For some years the river was crossed on a makeshift timber bridge built on what was left of it.',
};
/** The old bridge went up in the retreat of 1914 as well, and was built again on its piers after the war. */
const blown1914 = {
  year: 1914,
  note: 'In the first days of September 1914 the bridge was blown up in the retreat to the Marne. The army laid a timber bridge over what was left, which the town used until the arches were built again in 1920.',
  rebuilt: 1920,
  again: blown1940,
};

/**
 * The town plan. World axes: +x east, +z south; the land is in `town/plan.ts` and the streets in `town/roads.ts`. The old
 * core stands where it always has, inside the late Roman wall. Everything else is set along its street: `on` takes a
 * street, a side of it and a place wanted, and finds the nearest free ground there; `wharf` sets a works on the water.
 *
 * Three things shape which plot holds what. Some plots stop at a durable building (`keep`), as in
 * any old town. Later stages of each lineage stand on new plots (`since`): the abbey outside the
 * walls, the château at the end of its avenue, the station quarter, the estates of the 1960s.
 * And the plots marked `struck: greatWar` were shelled between 1914 and 1918: whatever stood on
 * them is a ruin from 1915 until the Reconstruction rebuilds it in the 1920s.
 *
 * After 1840 the town grows out of its walls on new ground, in the order such towns did:
 *  - the railway age: spinning mills on the south bank below the town (the rue des Filatures);
 *    beyond the line, a workers' faubourg of courées, flats over shops, houses of 1900 and an iron
 *    market hall along the rue du Faubourg, the rue de la Voie and the rue des Tisserands; a few
 *    houses on the road to Reims; and after 1885, where the western and northern ramparts were,
 *    the bourgeois blocks, houses and villas of the boulevards and the avenue de l'Esplanade.
 *    From the 1880s steam weaving mills, which need coal and not the river, go up on dry ground:
 *    one on the rue des Filatures with its back to the railway, one at the end of the rue des
 *    Tisserands, one on the road to Paris by the line west of the faubourg.
 *    The plots of these quarters nearest the old town, and on the road to Reims, were shelled too
 *    (and the weaving mill on the rue des Filatures, which was never rebuilt).
 *  - between the wars: the Reconstruction's houses on the rue des Jardins and the empty lots of
 *    the avenue, cottages where a shelled courée had been, and a garden suburb on a green.
 *  - the Trente Glorieuses: the zone industrielle on the north bank below the abbey; the ZUP of
 *    slabs and towers beyond the tracks; courées cleared for blocks of flats; the lotissements of
 *    pavillons to the north and out past the castle hill; a lorry drivers' stop on the road to
 *    Flanders. The rocade of 1978 (`town/motorways.ts`) goes round the west and the north.
 *  - the last fifty years: cul-de-sacs off the lotissement; a zone d'activités of small coloured
 *    sheds off the road to Paris, on the ground of the closed weaving mill there and beside it; a
 *    second hypermarket by the rocade, and a zone commerciale of big boxes facing it across the
 *    rocade on the road to Flanders; a logistics platform by the rocade where it meets the road to
 *    Reims; slabs replaced by low housing or blown up, an écoquartier on the ground of a
 *    demolished mill, and a glass house on the last empty lot of the avenue.
 */
/**
 * For house plots outside the late Roman wall: when the town shrank behind it after 275 they were
 * left in ruin, and nobody built on them again until the Franks did.
 */
const OUTSIDE = ['late-roman-house'];

/** For courées that are cleared for a block of flats in the 1960s, not rebuilt in the 1870s or the 1920s. */
const COUREE_ONLY = ['familistere', 'cite-jardin'];

export const plots: Plot[] = [
  // --- the cathedral, with its west front on the parvis and the bishop's palace on its north side
  fixed({ id: 'cathedrale', lineage: 'cathedrale', x: 60, z: -40, rotY: W, seed: 11, hero: true }),
  // (its gate opens on the close along the cathedral's north flank: `CLOSE` in `site.ts`)
  fixed({ id: 'eveche', lineage: 'pouvoir', x: 60, z: -79, rotY: S, seed: 12, since: 1180, keep: 'bishops-palace' }),

  // --- the town hall on the Grand'Place: the belfry stands from 1260, is ruined in 1915 and rebuilt
  fixed({ id: 'pouvoir', lineage: 'pouvoir', x: -32, z: -73, rotY: S, seed: 13, hero: true, skip: ['bishops-palace', 'intendance', 'prefecture', 'cite-administrative', 'civic-centre'], struck: greatWar }),
  fixed({ id: 'intendance', lineage: 'pouvoir', x: 96, z: -88, rotY: S, seed: 14, since: 1760, keep: 'intendance' }),
  fixed({ id: 'prefecture', lineage: 'pouvoir', x: 124, z: -37, rotY: N, seed: 15, since: 1835, keep: 'prefecture' }),
  on(BOULEVARD_DE_LA_GARE, 1, [106, 150], { id: 'cite-administrative', lineage: 'pouvoir', seed: 16, since: 1970, keep: 'cite-administrative' }),
  on(BOULEVARD_DE_LA_GARE, 1, [140, 150], { id: 'civic-centre', lineage: 'pouvoir', seed: 17, since: 2012 }),

  // --- the abbey outside the east gate, and the castle on its hill to the west
  fixed({ id: 'abbaye', lineage: 'abbaye', x: 286, z: -16, rotY: W, seed: 18, hero: true }),
  fixed({ id: 'chateau-fort', lineage: 'chateau', x: CASTLE_HILL.x, z: CASTLE_HILL.z, rotY: S, seed: 19, hero: true, skip: ['renaissance-chateau', 'classical-chateau'] }),
  fixed({ id: 'chateau', lineage: 'chateau', x: 24, z: -204, rotY: W, seed: 20, since: 1520, keep: 'classical-chateau' }),

  // --- markets: the timber hall in the market place, and what each later century added elsewhere
  fixed({ id: 'halles', lineage: 'halles', x: -51, z: 64, rotY: S, seed: 21, hero: true, keep: 'timber-halle' }),
  fixed({ id: 'halle-au-ble', lineage: 'halles', x: -46, z: 18.5, rotY: N, seed: 22, since: 1767, keep: 'grain-hall' }),
  on(RUE_BASSE, 1, [24, 37], { id: 'passage', lineage: 'halles', seed: 23, since: 1826, keep: 'passage' }, { kind: 'lane' }),
  on(RUE_DU_PONT_NEUF, -1, [133, 42], { id: 'marche-couvert', lineage: 'halles', seed: 24, since: 1866, skip: ['grand-magasin', 'hypermarket', 'zone-commerciale'], struck: greatWar }),
  fixed({ id: 'grand-magasin', lineage: 'halles', x: -16.5, z: 20, rotY: E, seed: 25, since: 1895, keep: 'grand-magasin' }),
  on(RUE_DES_FILATURES, 1, [196, 151], { id: 'hypermarche', lineage: 'halles', seed: 26, since: 1969, keep: 'hypermarket' }),

  // --- work: the mills on the north bank, the iron mill in the river on the south
  wharf(60, 93, -1, { id: 'atelier', lineage: 'atelier', seed: 27, hero: true, skip: ['iron-frame-mill'], struck: greatWar }),
  wharf(-96, 145, -1, { id: 'moulin', lineage: 'atelier', seed: 28, since: 1872, keep: 'iron-frame-mill' }),

  // --- bridges: the old bridge, blown in 1914 and in 1940; the suspension bridge downstream; the footbridge
  fixed({ ...PONT, id: 'pont', lineage: 'pont', seed: 29, hero: true, skip: ['suspension-bridge', 'footbridge'], struck: blown1914 }),
  fixed({ ...PONT_SUSPENDU, id: 'pont-suspendu', lineage: 'pont', seed: 30, since: 1830, skip: ['footbridge'], struck: blown1940 }),
  fixed({ ...PASSERELLE, id: 'passerelle', lineage: 'pont', seed: 31, since: 2006 }),

  // --- spectacles: one plot each, as the town acquired them
  on(RUE_DE_L_OUEST, -1, [-130, 9], { id: 'theatre', lineage: 'spectacles', seed: 32, hero: true, keep: 'grand-theatre' }),
  on(BOULEVARD_DE_LA_GARE, 1, [-40, 163], { id: 'musee', lineage: 'spectacles', seed: 33, since: 1862, keep: 'museum' }),
  on(BOULEVARD, -1, [-148, -80], { id: 'cirque', lineage: 'spectacles', seed: 34, since: 1889, keep: 'cirque' }),
  on(BOULEVARD, -1, [-78, -128], { id: 'bibliotheque', lineage: 'spectacles', seed: 35, since: 1927, keep: 'carnegie-library' }, { gap: 10 }),
  on(BOULEVARD, 1, [-150, -72], { id: 'maison-de-la-culture', lineage: 'spectacles', seed: 36, since: 1966, keep: 'maison-de-la-culture' }),
  on(BOULEVARD, -1, [-160, 64], { id: 'centre-d-art', lineage: 'spectacles', seed: 37, since: 2010 }),

  // --- food, drink and a bed; the Hôtel-Dieu is a separate foundation and survives
  fixed({ id: 'auberge', lineage: 'auberge', x: 16.5, z: -85, rotY: W, seed: 38, hero: true, skip: ['hotel-dieu', 'cafe-restaurant', 'brasserie', 'relais-routier', 'bistro-today'], keep: 'relais-de-poste' }),
  on(GRANDE_RUE_SUD, 1, [2, 79], { id: 'hotel-dieu', lineage: 'auberge', seed: 39, since: 1445, keep: 'hotel-dieu' }),
  fixed({ id: 'cafe', lineage: 'auberge', x: -69, z: -28, rotY: E, seed: 40, since: 1785, keep: 'cafe-restaurant' }),
  fixed({ id: 'brasserie', lineage: 'auberge', x: 57, z: 183, rotY: W, seed: 41, since: 1905, skip: ['relais-routier'] }),
  on(NEW_PARIS, 1, [-126, 338], { id: 'relais-routier', lineage: 'auberge', seed: 42, since: 1955, keep: 'relais-routier' }),

  // --- gates, changing together with the wall between them (`town/circuit.ts`)
  // The outer line: the Gaulish rampart, then the triumphal arches of the open Roman town, one on
  // each main road where the town began. The late Roman wall (290 to 1200) was a much smaller circuit
  // inside (`town/circuit.ts`), so the arches were left outside it, falling into ruin, until the wall
  // of 1200 was built on the old line.
  fixed({ ...GATES.nord, id: 'porte-nord', lineage: 'remparts', seed: 43, hero: true, skip: ['castrum-wall'] }),
  fixed({ ...GATES.est, id: 'porte-est', lineage: 'remparts', seed: 44, skip: ['castrum-wall'], keep: 'vauban-gate' }),
  fixed({ ...GATES.ouest, id: 'porte-ouest', lineage: 'remparts', seed: 45, skip: ['castrum-wall'] }),
  // the west gate of the late Roman wall, until that wall came down
  fixed({ id: 'porte-du-castrum', lineage: 'remparts', x: -58.5, z: 0, rotY: W, seed: 50, since: 290, until: 1200 }),

  // --- the railway
  // the town's station, rebuilt after 1918, stays in use; the high-speed station of 2007 is a new
  // one further along the line, beyond the grand ensemble, as such stations usually were
  fixed({ id: 'gare', lineage: 'gare', x: STATION.x, z: STATION.z, rotY: N, seed: 46, hero: true, struck: greatWar, keep: 'reconstruction-station' }),
  fixed({ id: 'gare-tgv', lineage: 'gare', x: TGV.x, z: STATION.z, rotY: N, seed: 49, since: 2007 }),

  // --- the hôtel: each stops at a different century; the villas stand outside
  fixed({ id: 'hotel', lineage: 'hotel', x: 40, z: 19, rotY: N, seed: 51, hero: true, keep: 'hotel-particulier' }),
  fixed({ id: 'hotel-2', lineage: 'hotel', x: 66, z: 18.5, rotY: N, seed: 52, since: 1150, lag: 0.3, keep: 'gothic-hotel' }),
  on(RUE_DE_L_OUEST, 1, [-104, 3], { id: 'hotel-3', lineage: 'hotel', seed: 53, since: 1445, lag: 0.4, keep: 'renaissance-hotel' }),
  fixed({ id: 'hotel-4', lineage: 'hotel', x: 94, z: 18.5, rotY: N, seed: 54, since: 1625, keep: 'brick-and-stone-hotel' }),
  on(RUE_DE_L_OUEST, -1, [-84, 1], { id: 'hotel-5', lineage: 'hotel', seed: 55, since: 1780, keep: 'neoclassical-hotel' }),
  on(AVENUE_ESPLANADE, -1, [-104, -156], { id: 'villa-1900', lineage: 'hotel', seed: 56, since: 1902, keep: 'art-nouveau-villa' }),
  on(RUE_DES_LILAS, 1, [104, -260], { id: 'villa-moderne', lineage: 'hotel', seed: 57, since: 1930, keep: 'modern-villa' }, { kind: 'lane' }),
  on(RUE_DES_LILAS, 1, [140, -249], { id: 'maison-serre', lineage: 'hotel', seed: 58, since: 2005 }, { kind: 'lane' }),

  // --- the family home, along the Grande Rue and the cross street
  fixed({ id: 'maison-1', lineage: 'maison', x: 14.5, z: 13, rotY: W, seed: 61, hero: true, keep: 'classical-house' }),
  fixed({ id: 'maison-2', lineage: 'maison', x: 14.5, z: -14, rotY: W, seed: 62, lag: 0.2, skip: ['immeuble-bourgeois', 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' }),
  fixed({ id: 'maison-3', lineage: 'maison', x: 14.5, z: -65, rotY: W, seed: 63, lag: 0.3, keep: 'gothic-timber-house' }),
  on(GRANDE_RUE_NORD, 1, [0, -113], { id: 'maison-4', lineage: 'maison', seed: 65, since: 1140, lag: 0.5, keep: 'renaissance-house' }),
  on(ROUTE_DE_REIMS, -1, [148, 4], { id: 'maison-5', lineage: 'maison', seed: 66, since: 30, lag: 0.4, skip: OUTSIDE, keep: 'immeuble-bourgeois' }),
  on(GRANDE_RUE_SUD, 1, [0, 51], { id: 'maison-6', lineage: 'maison', seed: 67, lag: 0.25, skip: [...OUTSIDE, 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' }),
  on(GRANDE_RUE_SUD, -1, [1, 54], { id: 'maison-7', lineage: 'maison', seed: 68, lag: 0.45, skip: OUTSIDE, keep: 'gothic-timber-house' }),
  on(RUE_DE_L_OUEST, 1, [-140, 11], { id: 'maison-8', lineage: 'maison', seed: 70, since: 30, lag: 0.3, skip: OUTSIDE, keep: 'classical-house' }),
  fixed({ id: 'maison-10', lineage: 'maison', x: 36, z: -14, rotY: S, seed: 72, lag: 0.15, keep: 'renaissance-house' }),
  fixed({ id: 'maison-11', lineage: 'maison', x: 108, z: -14, rotY: S, seed: 73, since: 30, lag: 0.35, skip: [...OUTSIDE, 'immeuble-bourgeois'], struck: greatWar, keep: 'reconstruction-house' }),
  fixed({ id: 'maison-12', lineage: 'maison', x: 122, z: -14, rotY: S, seed: 74, since: 1140, lag: 0.5, keep: 'classical-house' }),
  // (no apartment block here first: nobody pulled down a six-storey block of the 1870s for two small houses)
  on(ROUTE_DE_REIMS, 1, [118, 1], { id: 'maison-13', lineage: 'maison', seed: 75, since: 1330, lag: 0.6, skip: ['immeuble-bourgeois'], keep: 'maison-1900' }),
  // crowded against the south flank of the cathedral
  fixed({ id: 'maison-18', lineage: 'maison', x: 50, z: -14, rotY: S, seed: 85, since: 300, lag: 0.4, keep: 'gothic-timber-house' }),
  fixed({ id: 'maison-19', lineage: 'maison', x: 64, z: -14, rotY: S, seed: 86, since: 1140, lag: 0.2, skip: ['immeuble-bourgeois'], struck: greatWar, keep: 'reconstruction-house' }),
  fixed({ id: 'maison-20', lineage: 'maison', x: 78, z: -14, rotY: S, seed: 87, since: 30, lag: 0.55, keep: 'renaissance-house' }),
  // the rue des Moulins, behind the hôtels
  // (these two stand on the line of the late Roman south wall: built on only once it had come down)
  on(RUE_DES_MOULINS, -1, [45, 69], { id: 'maison-21', lineage: 'maison', seed: 88, since: 1200, lag: 0.5, skip: ['maison-1900'], keep: 'immeuble-bourgeois' }, { kind: 'lane' }),
  on(RUE_DES_MOULINS, -1, [59, 67], { id: 'maison-22', lineage: 'maison', seed: 89, since: 1200, lag: 0.35, keep: 'classical-house' }, { kind: 'lane' }),
  on(RUE_DES_MOULINS, -1, [73, 67], { id: 'maison-23', lineage: 'maison', seed: 90, since: 1330, lag: 0.3, skip: ['immeuble-bourgeois', 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' }, { kind: 'lane' }),
  on(RUE_DES_MOULINS, 1, [92, 68], { id: 'maison-24', lineage: 'maison', seed: 98, since: 1330, lag: 0.6, keep: 'gothic-timber-house' }, { kind: 'lane' }),
  // beyond the river: the station quarter
  on(RUE_DE_PARIS, 1, [16.5, 141], { id: 'maison-15', lineage: 'maison', seed: 77, since: 1868, lag: 0.2, keep: 'immeuble-bourgeois' }),
  on(RUE_DE_PARIS, -1, [16.5, 141], { id: 'maison-16', lineage: 'maison', seed: 78, since: 1903, keep: 'maison-1900' }),
  on(BOULEVARD_DE_LA_GARE, 1, [78, 150], { id: 'maison-17', lineage: 'maison', seed: 79, since: 1924, keep: 'reconstruction-house' }),
  // the lotissement of the boom years, and the écoquartier opposite
  on(RUE_DES_LILAS, -1, [0, -267], { id: 'pavillon-1', lineage: 'maison', seed: 80, since: 1968, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_LILAS, -1, [22, -264], { id: 'pavillon-2', lineage: 'maison', seed: 81, since: 1968, lag: 0.3, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_LILAS, -1, [44, -262], { id: 'pavillon-3', lineage: 'maison', seed: 82, since: 1968, lag: 0.6, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_LILAS, 1, [58, -262], { id: 'eco-1', lineage: 'maison', seed: 83, since: 2014 }, { kind: 'lane' }),
  on(RUE_DES_LILAS, 1, [74, -262], { id: 'eco-2', lineage: 'maison', seed: 84, since: 2014 }, { kind: 'lane' }),

  // --- the faubourg across the river, and the workers' housing of each later age
  on(BOULEVARD_DE_LA_GARE, 1, [-76, 175], { id: 'faubourg', lineage: 'faubourg', seed: 91, hero: true, keep: 'weavers-houses' }),
  on(BOULEVARD_DE_LA_GARE, -1, [46, 151], { id: 'faubourg-2', lineage: 'faubourg', seed: 92, since: 40, lag: 0.3, skip: ['couree', 'familistere'], struck: greatWar, keep: 'cite-jardin' }),
  on(BOULEVARD_DE_LA_GARE, -1, [74, 151], { id: 'couree', lineage: 'faubourg', seed: 93, since: 1850, keep: 'couree' }),
  on(BOULEVARD_DE_LA_GARE, -1, [101, 151], { id: 'familistere', lineage: 'faubourg', seed: 94, since: 1872, keep: 'familistere' }),
  on(OLD_PARIS, -1, [20, 340], { id: 'cite-jardin', lineage: 'faubourg', seed: 95, since: 1922, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(RUE_DES_FILATURES, 1, [236, 161], { id: 'zup', lineage: 'faubourg', seed: 96, since: 1962 }),
  on(RUE_DES_FILATURES, 1, [265, 168], { id: 'zup-2', lineage: 'faubourg', seed: 97, since: 1962, lag: 0.3, keep: 'grand-ensemble' }),

  // ================================================================ the railway age, 1840 to 1914
  // --- the spinning mills on the south bank below the town, along the rue des Filatures
  // (the nearest is shelled and rebuilt in concrete, then turned to studios and a concert hall; the
  // second, a brick mill of the 1850s, still stands; the third, an iron mill in the river like the
  // one upstream, is rebuilt in concrete in the 1930s and demolished when the textile trade dies)
  wharf(178, 123, 1, { id: 'filature-1', lineage: 'atelier', seed: 101, since: 1840, lag: 0.15, skip: ['iron-frame-mill'], struck: greatWar }),
  wharf(219, 130, 1, { id: 'filature-2', lineage: 'atelier', seed: 102, since: 1855, lag: 0.55, keep: 'spinning-mill' }),
  wharf(252, 142, 1, { id: 'filature-3', lineage: 'atelier', seed: 103, since: 1872, lag: 0.3, skip: ['reused-works'], until: 1988 }),
  // --- the steam weaving mills of the woollen trade, on dry ground away from the river. The one at
  // the end of the rue des Tisserands stands today, closed in the decline of the 1960s; the one on the
  // rue des Filatures, its back to the railway, was shelled in 1915 and rebuilt in concrete with its
  // war damages in 1924, then pulled down for the ZUP, which took the ground in 1962; the one on the
  // road to Paris by the line ran down after 1950 and was cleared in 1980 for the zone d'activités.
  on(RUE_DES_TISSERANDS, 1, [128, 283], { id: 'tissage', lineage: 'usine', seed: 221, since: 1884, lag: 0.07, hero: true, keep: 'tissage' }, { kind: 'lane' }),
  on(RUE_DES_FILATURES, 1, [236, 161], { id: 'tissage-2', lineage: 'usine', seed: 222, since: 1892, lag: 0.34, struck: greatWar, until: 1961 }),
  on(NEW_PARIS, 1, [-149, 256], { id: 'tissage-3', lineage: 'usine', seed: 223, since: 1888, lag: 0.2, skip: ['tissage-reconstruit'], keep: 'zone-artisanale' }),
  // a block of flats at the end of the boulevard, by the suspension bridge: shelled, rebuilt in the 1920s
  on(BOULEVARD_DE_LA_GARE, -1, [146, 150], { id: 'maison-25', lineage: 'maison', seed: 104, since: 1868, lag: 0.5, skip: ['maison-1900'], struck: greatWar, keep: 'reconstruction-house' }),

  // --- the faubourg beyond the line: the rue de la Voie along the tracks, with its courées, the
  // brasserie at the level crossing and the houses of 1900 that filled the gaps between them
  on(RUE_DE_LA_VOIE, 1, [-122, 231], { id: 'couree-voie-1', lineage: 'faubourg', seed: 105, since: 1865, lag: 0.4, skip: COUREE_ONLY, keep: 'couree' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [-80, 231], { id: 'brasserie-du-faubourg', lineage: 'auberge', seed: 106, since: 1905, lag: 0.3, keep: 'brasserie' }, { kind: 'lane' }),
  // (cleared as a slum in the 1960s for a block of flats, itself replaced in the renewal)
  on(RUE_DE_LA_VOIE, 1, [-54, 230], { id: 'couree-voie-2', lineage: 'faubourg', seed: 107, since: 1865, lag: 0.6, skip: COUREE_ONLY }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [-32, 229], { id: 'maison-voie-1', lineage: 'maison', seed: 108, since: 1900, lag: 0.2, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [-18, 228], { id: 'maison-voie-2', lineage: 'maison', seed: 109, since: 1900, lag: 0.6, keep: 'maison-1900' }, { kind: 'lane' }),
  // (behind the station, shelled with it; the Reconstruction put cottages where the courée had been)
  on(RUE_DE_LA_VOIE, 1, [4, 227], { id: 'couree-voie-3', lineage: 'faubourg', seed: 110, since: 1868, lag: 0.5, skip: ['familistere'], struck: greatWar, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [42, 227], { id: 'maison-voie-3', lineage: 'maison', seed: 111, since: 1900, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [63, 228], { id: 'couree-voie-4', lineage: 'faubourg', seed: 112, since: 1870, lag: 0.7, skip: COUREE_ONLY, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [84, 229], { id: 'maison-voie-4', lineage: 'maison', seed: 113, since: 1868, lag: 0.25, keep: 'immeuble-bourgeois' }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [98, 229], { id: 'maison-voie-5', lineage: 'maison', seed: 114, since: 1900, lag: 0.45, keep: 'maison-1900' }, { kind: 'lane' }),
  // (cleared in 1968 and left as a car park for the station)
  on(RUE_DE_LA_VOIE, 1, [119, 230], { id: 'couree-voie-5', lineage: 'faubourg', seed: 115, since: 1880, lag: 0.8, keep: 'couree', until: 1968 }, { kind: 'lane' }),
  on(RUE_DE_LA_VOIE, 1, [140, 230], { id: 'maison-voie-6', lineage: 'maison', seed: 116, since: 1900, lag: 0.8, keep: 'maison-1900' }, { kind: 'lane' }),

  // --- the rue du Faubourg, the high street beyond the level crossing: flats over shops, a
  // market hall of iron (1881) and more courées behind the street
  on(RUE_DU_FAUBOURG, 1, [-92, 256], { id: 'maison-fbg-1', lineage: 'maison', seed: 117, since: 1862, lag: 0.3, keep: 'immeuble-bourgeois' }),
  on(RUE_DU_FAUBOURG, -1, [-91, 262], { id: 'maison-fbg-2', lineage: 'maison', seed: 118, since: 1862, lag: 0.1, keep: 'immeuble-bourgeois' }),
  on(RUE_DU_FAUBOURG, 1, [-92, 298], { id: 'maison-fbg-3', lineage: 'maison', seed: 119, since: 1862, lag: 0.5, keep: 'immeuble-bourgeois' }),
  on(RUE_DU_FAUBOURG, 1, [-95, 314], { id: 'maison-fbg-4', lineage: 'maison', seed: 120, since: 1900, lag: 0.3, keep: 'maison-1900' }),
  on(RUE_DU_FAUBOURG, -1, [-95, 306], { id: 'halles-du-faubourg', lineage: 'halles', seed: 123, since: 1878, lag: 0.5, keep: 'iron-halles' }),
  on(RUE_DU_FAUBOURG, -1, [-101, 330], { id: 'maison-fbg-6', lineage: 'maison', seed: 124, since: 1862, lag: 0.7, keep: 'immeuble-bourgeois' }),
  on(RUE_DU_FAUBOURG, -1, [-105, 346], { id: 'maison-fbg-7', lineage: 'maison', seed: 125, since: 1900, lag: 0.5, keep: 'maison-1900' }),

  // --- the rue des Tisserands, a street of the 1870s: courées and brick houses, a few lots built
  // on only in the 1920s, and allotments (drawn by the site) on the rest
  on(RUE_DES_TISSERANDS, -1, [-62, 289], { id: 'couree-tiss-1', lineage: 'faubourg', seed: 126, since: 1875, lag: 0.55, keep: 'couree' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, -1, [-36, 292], { id: 'maison-tiss-1', lineage: 'maison', seed: 127, since: 1900, lag: 0.35, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, -1, [12, 292], { id: 'maison-tiss-2', lineage: 'maison', seed: 128, since: 1900, lag: 0.85, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, -1, [58, 288], { id: 'couree-tiss-2', lineage: 'faubourg', seed: 129, since: 1875, lag: 0.7, keep: 'couree' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, -1, [80, 285], { id: 'maison-tiss-3', lineage: 'maison', seed: 130, since: 1900, lag: 0.15, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, -1, [140, 283], { id: 'maison-tiss-4', lineage: 'maison', seed: 131, since: 1900, lag: 0.55, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [-62, 289], { id: 'maison-tiss-5', lineage: 'maison', seed: 132, since: 1900, lag: 0.05, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [-48, 291], { id: 'maison-tiss-6', lineage: 'maison', seed: 133, since: 1900, lag: 0.75, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [-14, 292], { id: 'couree-tiss-3', lineage: 'faubourg', seed: 134, since: 1875, lag: 0.9, skip: COUREE_ONLY }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [46, 290], { id: 'maison-tiss-7', lineage: 'maison', seed: 135, since: 1900, lag: 0.25, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [60, 288], { id: 'maison-tiss-8', lineage: 'maison', seed: 136, since: 1924, lag: 0.5, keep: 'reconstruction-house' }, { kind: 'lane' }),
  on(RUE_DES_TISSERANDS, 1, [86, 284], { id: 'couree-tiss-4', lineage: 'faubourg', seed: 137, since: 1875, lag: 0.6, keep: 'couree' }, { kind: 'lane' }),

  // --- the faubourg on the road to Reims, past the abbey: on the side of the front, so shelled
  on(ROUTE_DE_REIMS_EST, 1, [270, 32], { id: 'maison-reims-1', lineage: 'maison', seed: 217, since: 1870, lag: 0.3, skip: ['maison-1900'], struck: greatWar, keep: 'reconstruction-house' }),
  on(ROUTE_DE_REIMS_EST, 1, [285, 31], { id: 'maison-reims-2', lineage: 'maison', seed: 218, since: 1900, lag: 0.2, struck: greatWar, keep: 'reconstruction-house' }),
  on(ROUTE_DE_REIMS_EST, 1, [300, 30], { id: 'maison-reims-3', lineage: 'maison', seed: 219, since: 1868, lag: 0.6, keep: 'immeuble-bourgeois' }),
  on(ROUTE_DE_REIMS_EST, 1, [315, 24], { id: 'maison-reims-4', lineage: 'maison', seed: 220, since: 1922, lag: 0.4, keep: 'reconstruction-house' }),

  // --- outside the old ramparts, after 1885: blocks of flats and houses of 1900 on the north and
  // west boulevards and the avenue de l'Esplanade, villas in their gardens, and a street behind the
  // château's park filled in the 1920s. Those nearest the old town were shelled with it.
  on(BOULEVARD, -1, [-108, -118], { id: 'maison-bd-1', lineage: 'maison', seed: 138, since: 1890, lag: 0.75, keep: 'immeuble-bourgeois' }, { gap: 5 }),
  on(BOULEVARD, -1, [-86, -126], { id: 'maison-bd-2', lineage: 'maison', seed: 139, since: 1900, lag: 0.1, struck: greatWar, keep: 'reconstruction-house' }, { gap: 5 }),
  on(BOULEVARD, -1, [-51, -137], { id: 'maison-bd-3', lineage: 'maison', seed: 140, since: 1900, lag: 0.3, struck: greatWar, keep: 'reconstruction-house' }, { gap: 5 }),
  on(BOULEVARD, -1, [-118, -106], { id: 'maison-bd-4', lineage: 'maison', seed: 141, since: 1890, lag: 0.85, keep: 'immeuble-bourgeois' }, { gap: 5 }),
  // (on the town side of the west boulevard: across it the ground is already climbing the castle hill)
  on(BOULEVARD, 1, [-176, 10], { id: 'maison-bo-1', lineage: 'maison', seed: 142, since: 1890, lag: 0.8, keep: 'immeuble-bourgeois' }, { gap: 5 }),
  on(BOULEVARD, -1, [-128, -98], { id: 'maison-bo-2', lineage: 'maison', seed: 143, since: 1900, lag: 0.4, struck: greatWar, keep: 'reconstruction-house' }, { gap: 1, reach: 70 }),
  // the avenue, east side
  on(AVENUE_ESPLANADE, 1, [-100, -146], { id: 'maison-av-1', lineage: 'maison', seed: 144, since: 1895, lag: 0.85, keep: 'immeuble-bourgeois' }),
  on(AVENUE_ESPLANADE, 1, [-103, -160], { id: 'maison-av-2', lineage: 'maison', seed: 145, since: 1895, lag: 0.9, keep: 'immeuble-bourgeois' }),
  on(AVENUE_ESPLANADE, 1, [-106, -174], { id: 'maison-av-3', lineage: 'maison', seed: 146, since: 1900, lag: 0.2, struck: greatWar, keep: 'reconstruction-house' }),
  on(AVENUE_ESPLANADE, 1, [-112, -196], { id: 'villa-av-1', lineage: 'hotel', seed: 147, since: 1902, lag: 0.3, keep: 'art-nouveau-villa' }),
  on(AVENUE_ESPLANADE, 1, [-117, -262], { id: 'maison-av-4', lineage: 'maison', seed: 148, since: 1900, lag: 0.5, keep: 'maison-1900' }),
  on(AVENUE_ESPLANADE, 1, [-116, -277], { id: 'maison-av-5', lineage: 'maison', seed: 149, since: 1922, lag: 0.3, keep: 'reconstruction-house' }),
  on(AVENUE_ESPLANADE, 1, [-112, -299], { id: 'villa-av-2', lineage: 'hotel', seed: 150, since: 1928, lag: 0.2, keep: 'modern-villa' }),
  // the avenue, west side
  on(AVENUE_ESPLANADE, -1, [-112, -200], { id: 'maison-av-6', lineage: 'maison', seed: 151, since: 1895, lag: 0.8, keep: 'immeuble-bourgeois' }),
  on(AVENUE_ESPLANADE, -1, [-114, -215], { id: 'maison-av-7', lineage: 'maison', seed: 152, since: 1900, lag: 0.4, struck: greatWar, keep: 'reconstruction-house' }),
  on(AVENUE_ESPLANADE, -1, [-117, -236], { id: 'villa-av-3', lineage: 'hotel', seed: 153, since: 1902, lag: 0.7, keep: 'art-nouveau-villa' }),
  on(AVENUE_ESPLANADE, -1, [-118, -256], { id: 'maison-av-8', lineage: 'maison', seed: 154, since: 1922, lag: 0.1, keep: 'reconstruction-house' }),
  on(AVENUE_ESPLANADE, -1, [-117, -270], { id: 'maison-av-9', lineage: 'maison', seed: 155, since: 1922, lag: 0.5, keep: 'reconstruction-house' }),
  // (a lot left empty until a pavillon was built on it in the 1970s, and another until 2011)
  on(AVENUE_ESPLANADE, -1, [-112, -304], { id: 'maison-av-10', lineage: 'maison', seed: 156, since: 1968, lag: 0.4, keep: 'pavillon' }),
  on(AVENUE_ESPLANADE, -1, [-100, -330], { id: 'villa-av-4', lineage: 'hotel', seed: 157, since: 2005, lag: 0.3 }),
  // the rue des Jardins, behind the château's park
  on(RUE_DES_JARDINS, -1, [-100, -247], { id: 'maison-jardins-1', lineage: 'maison', seed: 158, since: 1900, lag: 0.6, keep: 'maison-1900' }, { kind: 'lane' }),
  on(RUE_DES_JARDINS, -1, [-86, -249], { id: 'maison-jardins-2', lineage: 'maison', seed: 159, since: 1922, keep: 'reconstruction-house' }, { kind: 'lane' }),
  on(ROUTE_DE_FLANDRE, -1, [-34, -212], { id: 'maison-jardins-3', lineage: 'maison', seed: 160, since: 1922, lag: 0.4, keep: 'reconstruction-house' }),
  on(ROUTE_DE_FLANDRE, -1, [-40, -228], { id: 'maison-jardins-4', lineage: 'maison', seed: 161, since: 1900, lag: 0.1, keep: 'maison-1900' }),
  on(RUE_DES_JARDINS, 1, [-62, -256], { id: 'maison-jardins-5', lineage: 'maison', seed: 162, since: 1922, lag: 0.7, keep: 'reconstruction-house' }, { kind: 'lane' }),
  on(RUE_DES_JARDINS, 1, [-92, -248], { id: 'maison-jardins-7', lineage: 'maison', seed: 164, since: 1922, lag: 0.2, keep: 'reconstruction-house' }, { kind: 'lane' }),
  on(ROUTE_DE_FLANDRE, -1, [-29, -194], { id: 'maison-jardins-8', lineage: 'maison', seed: 165, since: 1922, lag: 0.6, keep: 'reconstruction-house' }),

  // ================================================================ between the wars
  // --- the garden suburb (cité-jardin) of the 1920s beyond the faubourg: pairs of cottages all
  // round a lane that encloses a green
  on(CITE_JARDIN_RING, -1, [63, 367], { id: 'cite-jardin-2', lineage: 'faubourg', seed: 166, since: 1922, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [93, 367], { id: 'cite-jardin-3', lineage: 'faubourg', seed: 167, since: 1922, lag: 0.15, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [121, 388], { id: 'cite-jardin-4', lineage: 'faubourg', seed: 168, since: 1922, lag: 0.3, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [116, 412], { id: 'cite-jardin-5', lineage: 'faubourg', seed: 169, since: 1922, lag: 0.45, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [89, 426], { id: 'cite-jardin-6', lineage: 'faubourg', seed: 170, since: 1922, lag: 0.6, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [59, 424], { id: 'cite-jardin-7', lineage: 'faubourg', seed: 171, since: 1922, lag: 0.75, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [40, 412], { id: 'cite-jardin-8', lineage: 'faubourg', seed: 172, since: 1922, lag: 0.9, keep: 'cite-jardin' }, { kind: 'lane' }),
  on(CITE_JARDIN_RING, -1, [38, 383], { id: 'cite-jardin-9', lineage: 'faubourg', seed: 173, since: 1922, lag: 0.5, keep: 'cite-jardin' }, { kind: 'lane' }),

  // ================================================================ the Trente Glorieuses
  // --- the zone industrielle on the north bank below the abbey (one works closed and cleared in 1993)
  wharf(312, 110, -1, { id: 'zi-1', lineage: 'atelier', seed: 174, since: 1956, lag: 0.9, keep: 'concrete-workshop' }),
  wharf(353, 96, -1, { id: 'zi-2', lineage: 'atelier', seed: 175, since: 1956, lag: 0.93, keep: 'concrete-workshop' }),
  wharf(392, 68, -1, { id: 'zi-3', lineage: 'atelier', seed: 176, since: 1956, lag: 0.96, keep: 'concrete-workshop' }),
  wharf(436, 46, -1, { id: 'zi-4', lineage: 'atelier', seed: 177, since: 1956, lag: 0.99, keep: 'concrete-workshop', until: 1993 }),

  // --- the ZUP beyond the tracks, slabs and towers in open ground along two allées. Some stand
  // today, some were replaced in the renewal after 2012, and one was blown up in 2006.
  on(ALLEE_DES_PEUPLIERS, -1, [192, 248], { id: 'zup-3', lineage: 'faubourg', seed: 178, since: 1962, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [232, 246], { id: 'zup-4', lineage: 'faubourg', seed: 179, since: 1962, lag: 0.3 }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [268, 248], { id: 'zup-5', lineage: 'faubourg', seed: 180, since: 1962, lag: 0.15, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [304, 256], { id: 'zup-6', lineage: 'faubourg', seed: 181, since: 1962, lag: 0.5, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [350, 290], { id: 'zup-7', lineage: 'faubourg', seed: 182, since: 1962, lag: 0.7, keep: 'grand-ensemble', until: 2006 }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, 1, [205, 248], { id: 'zup-8', lineage: 'faubourg', seed: 183, since: 1962, lag: 0.2 }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, 1, [255, 248], { id: 'zup-9', lineage: 'faubourg', seed: 184, since: 1962, lag: 0.45, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, 1, [306, 256], { id: 'zup-10', lineage: 'faubourg', seed: 185, since: 1962, lag: 0.8, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [212, 337], { id: 'zup-11', lineage: 'faubourg', seed: 186, since: 1962, lag: 0.6 }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [260, 341], { id: 'zup-12', lineage: 'faubourg', seed: 187, since: 1962, lag: 0.9, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_PEUPLIERS, -1, [318, 334], { id: 'zup-13', lineage: 'faubourg', seed: 188, since: 1962, lag: 0.35, keep: 'grand-ensemble' }, { kind: 'lane' }),
  on(ALLEE_DES_TILLEULS, 1, [214, 295], { id: 'zup-14', lineage: 'faubourg', seed: 189, since: 1962, lag: 0.1, keep: 'grand-ensemble' }, { kind: 'lane' }),

  // --- the lotissement des Acacias north of the town (1968 onward), and its cul-de-sacs of the 1980s
  on(RUE_DES_ACACIAS, 1, [0, -320], { id: 'pavillon-4', lineage: 'maison', seed: 190, since: 1968, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, 1, [18, -320], { id: 'pavillon-5', lineage: 'maison', seed: 191, since: 1968, lag: 0.1, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, 1, [36, -320], { id: 'pavillon-6', lineage: 'maison', seed: 192, since: 1968, lag: 0.25, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, 1, [140, -320], { id: 'pavillon-7', lineage: 'maison', seed: 193, since: 1968, lag: 0.4, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [0, -320], { id: 'pavillon-8', lineage: 'maison', seed: 194, since: 1968, lag: 0.05, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [18, -320], { id: 'pavillon-9', lineage: 'maison', seed: 195, since: 1968, lag: 0.2, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [34, -320], { id: 'pavillon-10', lineage: 'maison', seed: 196, since: 1968, lag: 0.35, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [70, -320], { id: 'pavillon-11', lineage: 'maison', seed: 197, since: 1968, lag: 0.15, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [86, -320], { id: 'pavillon-12', lineage: 'maison', seed: 198, since: 1968, lag: 0.3, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [150, -320], { id: 'pavillon-13', lineage: 'maison', seed: 199, since: 1968, lag: 0.45, keep: 'pavillon' }, { kind: 'lane' }),
  on(IMPASSE_ERABLES, -1, [53, -340], { id: 'pavillon-14', lineage: 'maison', seed: 200, since: 1980, lag: 0.6, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_ACACIAS, -1, [122, -312], { id: 'pavillon-15', lineage: 'maison', seed: 201, since: 1980, lag: 0.8, keep: 'pavillon' }, { kind: 'lane' }),
  on(IMPASSE_ERABLES, 1, [54, -342], { id: 'pavillon-16', lineage: 'maison', seed: 202, since: 1980, lag: 0.65, keep: 'pavillon' }, { kind: 'lane' }),
  on(IMPASSE_ERABLES, 1, [51, -360], { id: 'pavillon-17', lineage: 'maison', seed: 203, since: 1980, lag: 0.7, keep: 'pavillon' }, { kind: 'lane' }),
  on(IMPASSE_CHARMES, -1, [117, -335], { id: 'pavillon-18', lineage: 'maison', seed: 204, since: 1984, lag: 0.75, keep: 'pavillon' }, { kind: 'lane' }),
  on(IMPASSE_CHARMES, 1, [118, -342], { id: 'pavillon-19', lineage: 'maison', seed: 205, since: 1984, lag: 0.85, keep: 'pavillon' }, { kind: 'lane' }),
  // --- and the lotissement des Coquelicots, out past the castle hill on the road from the west
  on(RUE_DES_COQUELICOTS, 1, [-150, -284], { id: 'pavillon-20', lineage: 'maison', seed: 206, since: 1970, lag: 0.1, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_COQUELICOTS, 1, [-178, -267], { id: 'pavillon-21', lineage: 'maison', seed: 207, since: 1970, lag: 0.2, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_COQUELICOTS, 1, [-194, -236], { id: 'pavillon-22', lineage: 'maison', seed: 208, since: 1970, lag: 0.4, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_COQUELICOTS, -1, [-150, -284], { id: 'pavillon-23', lineage: 'maison', seed: 209, since: 1970, lag: 0.15, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_COQUELICOTS, 1, [-191, -250], { id: 'pavillon-24', lineage: 'maison', seed: 210, since: 1970, lag: 0.3, keep: 'pavillon' }, { kind: 'lane' }),
  on(RUE_DES_COQUELICOTS, 1, [-184, -198], { id: 'pavillon-25', lineage: 'maison', seed: 211, since: 1970, lag: 0.55, keep: 'pavillon' }, { kind: 'lane' }),

  // --- the road to Flanders: a lorry drivers' stop, and by the rocade a second hypermarket
  on(ROUTE_DE_FLANDRE, -1, [-48, -300], { id: 'relais-nord', lineage: 'auberge', seed: 212, since: 1956, lag: 0.2, keep: 'relais-routier' }),
  on(ROUTE_DE_FLANDRE, 1, [-38, -352], { id: 'hypermarche-nord', lineage: 'halles', seed: 213, since: 1985, lag: 0.905, keep: 'hypermarket' }),

  // ================================================================ the last fifty years
  // --- the zone d'activités off the road to Paris (1976): small works on the rue de l'Artisanat,
  // and the third weaving mill's ground at its corner (above); one lot is still for sale
  on(ARTISANAT.pts, 1, [-236, 282], { id: 'za-1', lineage: 'usine', seed: 224, since: ARTISANAT.since, keep: 'zone-artisanale' }, { kind: 'lane' }),
  on(ARTISANAT.pts, -1, [-176, 288], { id: 'za-2', lineage: 'usine', seed: 225, since: ARTISANAT.since, lag: 0.3, keep: 'zone-artisanale' }, { kind: 'lane' }),
  on(ARTISANAT.pts, -1, [-222, 284], { id: 'za-3', lineage: 'usine', seed: 226, since: ARTISANAT.since, lag: 0.55, keep: 'zone-artisanale' }, { kind: 'lane' }),
  // --- the zone commerciale (1995) on the road to Flanders, just outside the rocade, facing the
  // second hypermarket across it (lag: built in the year `site.ts` fells the poplars in front of it)
  on(ROUTE_DE_FLANDRE, 1, [-38, -545], { id: 'zone-commerciale', lineage: 'halles', seed: 227, since: 1990, lag: 0.28, keep: 'zone-commerciale' }, { gap: 4 }),
  // --- the logistics platform (2006) on the rue des Entrepôts, its back to the rocade
  on(ENTREPOTS.pts, 1, [341, -55], { id: 'plateforme-logistique', lineage: 'usine', seed: 228, since: ENTREPOTS.since, lag: 0.05 }),
  // --- an écoquartier on the ground of the demolished mill
  on(RUE_DES_FILATURES, -1, [240, 163], { id: 'eco-3', lineage: 'maison', seed: 214, since: 2014 }),
  on(RUE_DES_FILATURES, -1, [257, 168], { id: 'eco-4', lineage: 'maison', seed: 215, since: 2014, lag: 0.25 }),
  on(RUE_DES_FILATURES, -1, [274, 169], { id: 'eco-5', lineage: 'maison', seed: 216, since: 2014, lag: 0.5 }),
];

/** (no cutting or bank is deeper than this at a house) */
const near = (mid: number, street: number) => Math.max(mid - 1.2, Math.min(mid + 1.2, street));
// level ground under each of them where the land slopes: the terrace, the valley side, the plateau
addPads(
  plots
    .filter((p) => p.lineage !== 'pont' && p.lineage !== 'remparts')
    .map((p) => {
      const boxes = stays(p).map((s) => boxOf(p.lineage, s.stage));
      const box = [0, 1, 2, 3].map((i) => (i % 2 ? Math.max(...boxes.map((b) => b[i])) : Math.min(...boxes.map((b) => b[i])))) as [number, number, number, number];
      const b = boxed(p.x, p.z, box, p.rotY);
      // (a house on a street stands at its level, and its yard is cut into the slope or built up behind)
      const front = box[3] + 0.5;
      const street = streetAt(p.x + Math.sin(p.rotY) * front, p.z + Math.cos(p.rotY) * front, 7);
      return { x: b.x, z: b.z, w: b.w * 2 - 0.1, d: b.d * 2 + 0.3, rotY: p.rotY, ...(street ? { h: near(natural(b.x, b.z), street.h) } : {}) };
    }),
);
