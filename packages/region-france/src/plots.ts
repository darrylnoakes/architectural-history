import type { Plot } from '@ah/kit';
import { greatWar } from './ends';
import { ARTISANAT, CITE_JARDIN, ENTREPOTS, NEW_PARIS_ROAD, ROUTE_DE_FLANDRE, ZONE_COMMERCIALE, riverZ } from './site';

const E = Math.PI / 2; // front faces east (+x)
const W = -Math.PI / 2; // front faces west (-x)
const S = 0; // front faces south (+z)
const N = Math.PI; // front faces north (-z)

/** Blown up in June 1940 to slow the German advance, like many bridges of the north. */
const blown1940 = {
  year: 1940,
  note: 'In June 1940 French engineers blew the bridge to slow the German advance. For some years the river was crossed on a makeshift timber bridge built on what was left of it.',
};

/**
 * The town plan. World axes: +x east, +z south. The Grande Rue runs north-south along x = 0 and
 * the road from the west to Reims east-west along z = 0; the river flows west to east along
 * z = 96. The streets, the squares and the ground itself are in `site.ts`.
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
 *    Flanders. The rocade of 1978 (`site.ts`) rings the north.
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

const r3 = (v: number) => Math.round(v * 1000) / 1000;
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A plot beside a street that does not run along an axis, facing it: `s` metres along the street's
 * polyline, on one `side` of it (1 is to the west of a street running south), with its centre
 * `back` metres from the street's centre line.
 */
function beside(pts: [number, number][], s: number, side: 1 | -1, back: number): { x: number; z: number; rotY: number } {
  let left = s;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (left > len && i < pts.length - 2) {
      left -= len;
      continue;
    }
    const dx = (bx - ax) / len;
    const dz = (bz - az) / len;
    const nx = -dz * side;
    const nz = dx * side;
    return { x: r1(ax + dx * left + nx * back), z: r1(az + dz * left + nz * back), rotY: r3(Math.atan2(-nx, -nz)) };
  }
  throw new Error('empty street');
}

/**
 * A works on the north bank where the river bends away below the town: its back on the water, as
 * the lineage wants (the near bank 11 m behind its centre), its front to the street along the gates.
 */
function northBank(x: number): { x: number; z: number; rotY: number } {
  const slope = riverZ(x + 0.5) - riverZ(x - 0.5);
  const len = Math.hypot(1, slope);
  const nx = slope / len;
  const nz = -1 / len;
  return { x: r1(x + nx * 23), z: r1(riverZ(x) + nz * 23), rotY: r3(Math.atan2(nx, nz)) };
}

const CJ = CITE_JARDIN;

export const plots: Plot[] = [
  // --- the cathedral, with its west front on the parvis and the bishop's palace on its north side
  { id: 'cathedrale', lineage: 'cathedrale', x: 60, z: -40, rotY: W, seed: 11, hero: true },
  // (its gate opens on the close along the cathedral's north flank: `CLOSE` in `site.ts`)
  { id: 'eveche', lineage: 'pouvoir', x: 60, z: -79, rotY: S, seed: 12, since: 1180, keep: 'bishops-palace' },

  // --- the town hall on the Grand'Place: the belfry stands from 1260, is ruined in 1915 and rebuilt
  { id: 'pouvoir', lineage: 'pouvoir', x: -32, z: -73, rotY: S, seed: 13, hero: true, skip: ['bishops-palace', 'intendance', 'prefecture', 'cite-administrative', 'civic-centre'], struck: greatWar },
  { id: 'intendance', lineage: 'pouvoir', x: 96, z: -88, rotY: S, seed: 14, since: 1760, keep: 'intendance' },
  { id: 'prefecture', lineage: 'pouvoir', x: 124, z: -37, rotY: N, seed: 15, since: 1835, keep: 'prefecture' },
  { id: 'cite-administrative', lineage: 'pouvoir', x: 86, z: 163.5, rotY: N, seed: 16, since: 1970, keep: 'cite-administrative' },
  { id: 'civic-centre', lineage: 'pouvoir', x: 110, z: 163.5, rotY: N, seed: 17, since: 2012 },

  // --- the abbey outside the east gate, and the castle on its hill to the west
  { id: 'abbaye', lineage: 'abbaye', x: 215, z: -32, rotY: W, seed: 18, hero: true },
  { id: 'chateau-fort', lineage: 'chateau', x: -245, z: -62, rotY: S, seed: 19, hero: true, skip: ['renaissance-chateau', 'classical-chateau'] },
  { id: 'chateau', lineage: 'chateau', x: -36, z: -200, rotY: E, seed: 20, since: 1520, keep: 'classical-chateau' },

  // --- markets: the timber hall in the market place, and what each later century added elsewhere
  { id: 'halles', lineage: 'halles', x: -48, z: 55, rotY: S, seed: 21, hero: true, keep: 'timber-halle' },
  { id: 'halle-au-ble', lineage: 'halles', x: -46, z: 18.5, rotY: N, seed: 22, since: 1767, keep: 'grain-hall' },
  { id: 'passage', lineage: 'halles', x: 16.5, z: 38.5, rotY: W, seed: 23, since: 1826, keep: 'passage' },
  { id: 'marche-couvert', lineage: 'halles', x: 104, z: 71.5, rotY: N, seed: 24, since: 1866, skip: ['grand-magasin', 'hypermarket', 'zone-commerciale'], struck: greatWar },
  { id: 'grand-magasin', lineage: 'halles', x: -16.5, z: 20, rotY: E, seed: 25, since: 1895, keep: 'grand-magasin' },
  { id: 'hypermarche', lineage: 'halles', x: 190, z: 152.5, rotY: N, seed: 26, since: 1969, keep: 'hypermarket' },

  // --- work: the mills on the north bank, the iron mill in the river on the south
  { id: 'atelier', lineage: 'atelier', x: 60, z: 73, rotY: N, seed: 27, hero: true, skip: ['iron-frame-mill'], struck: greatWar },
  { id: 'moulin', lineage: 'atelier', x: -100, z: 119, rotY: S, seed: 28, since: 1872, keep: 'iron-frame-mill' },

  // --- bridges: the old bridge, blown in 1940; the suspension bridge downstream; the footbridge
  { id: 'pont', lineage: 'pont', x: 0, z: 96, rotY: S, seed: 29, hero: true, skip: ['suspension-bridge', 'footbridge'], struck: blown1940 },
  { id: 'pont-suspendu', lineage: 'pont', x: 128, z: 96, rotY: S, seed: 30, since: 1830, skip: ['footbridge'], struck: blown1940 },
  { id: 'passerelle', lineage: 'pont', x: -62, z: 96, rotY: S, seed: 31, since: 2006 },

  // --- spectacles: one plot each, as the town acquired them
  { id: 'theatre', lineage: 'spectacles', x: -112, z: 24, rotY: N, seed: 32, hero: true, keep: 'grand-theatre' },
  { id: 'musee', lineage: 'spectacles', x: 131, z: 159.5, rotY: N, seed: 33, since: 1862, keep: 'museum' },
  { id: 'cirque', lineage: 'spectacles', x: -128, z: 159.5, rotY: N, seed: 34, since: 1889, keep: 'cirque' },
  { id: 'bibliotheque', lineage: 'spectacles', x: -80, z: -165.5, rotY: S, seed: 35, since: 1927, keep: 'carnegie-library' },
  { id: 'maison-de-la-culture', lineage: 'spectacles', x: -176, z: 159.5, rotY: N, seed: 36, since: 1966, keep: 'maison-de-la-culture' },
  { id: 'centre-d-art', lineage: 'spectacles', x: 170, z: 62, rotY: W, seed: 37, since: 2010 },

  // --- food, drink and a bed; the Hôtel-Dieu is a separate foundation and survives
  { id: 'auberge', lineage: 'auberge', x: 16.5, z: -85, rotY: W, seed: 38, hero: true, skip: ['hotel-dieu', 'cafe-restaurant', 'brasserie', 'relais-routier', 'bistro-today'], keep: 'relais-de-poste' },
  { id: 'hotel-dieu', lineage: 'auberge', x: -16.5, z: 64, rotY: E, seed: 39, since: 1445, keep: 'hotel-dieu' },
  { id: 'cafe', lineage: 'auberge', x: -69, z: -28, rotY: E, seed: 40, since: 1785, keep: 'cafe-restaurant' },
  { id: 'brasserie', lineage: 'auberge', x: 37, z: 164, rotY: W, seed: 41, since: 1905, skip: ['relais-routier'] },
  { id: 'relais-routier', lineage: 'auberge', x: -216, z: 152.5, rotY: N, seed: 42, since: 1955, keep: 'relais-routier' },

  // --- gates, changing together with the wall between them (`town-walls.ts`)
  // The outer line: the Gaulish rampart, then the triumphal arches of the open Roman town, one on
  // each main road where the town began. The late Roman wall (290 to 1200) was a much smaller circuit
  // inside (`town-walls.ts`), so the arches were left outside it, falling into ruin, until the wall
  // of 1200 was built on the old line.
  { id: 'porte-nord', lineage: 'remparts', x: 0, z: -128, rotY: N, seed: 43, hero: true, skip: ['castrum-wall'] },
  { id: 'porte-est', lineage: 'remparts', x: 146, z: 0, rotY: E, seed: 44, skip: ['castrum-wall'], keep: 'vauban-gate' },
  { id: 'porte-ouest', lineage: 'remparts', x: -150, z: 0, rotY: W, seed: 45, skip: ['castrum-wall'] },
  // the west gate of the late Roman wall, until that wall came down
  { id: 'porte-du-castrum', lineage: 'remparts', x: -58.5, z: 0, rotY: W, seed: 50, since: 290, until: 1200 },

  // --- the railway
  // the town's station, rebuilt after 1918, stays in use; the high-speed station of 2007 is a new
  // one further along the line, beyond the grand ensemble, as such stations usually were
  { id: 'gare', lineage: 'gare', x: 0, z: 184, rotY: N, seed: 46, hero: true, struck: greatWar, keep: 'reconstruction-station' },
  { id: 'gare-tgv', lineage: 'gare', x: 300, z: 184, rotY: N, seed: 49, since: 2007 },

  // --- the hôtel: each stops at a different century; the villas stand outside
  { id: 'hotel', lineage: 'hotel', x: 40, z: 19, rotY: N, seed: 51, hero: true, keep: 'hotel-particulier' },
  { id: 'hotel-2', lineage: 'hotel', x: 66, z: 18.5, rotY: N, seed: 52, since: 1150, lag: 0.3, keep: 'gothic-hotel' },
  { id: 'hotel-3', lineage: 'hotel', x: -100, z: -18.5, rotY: S, seed: 53, since: 1445, lag: 0.4, keep: 'renaissance-hotel' },
  { id: 'hotel-4', lineage: 'hotel', x: 94, z: 18.5, rotY: N, seed: 54, since: 1625, keep: 'brick-and-stone-hotel' },
  { id: 'hotel-5', lineage: 'hotel', x: -80, z: 18.5, rotY: N, seed: 55, since: 1780, keep: 'neoclassical-hotel' },
  { id: 'villa-1900', lineage: 'hotel', x: -40, z: 154.5, rotY: N, seed: 56, since: 1902, keep: 'art-nouveau-villa' },
  { id: 'villa-moderne', lineage: 'hotel', x: 110, z: -191.5, rotY: N, seed: 57, since: 1930, keep: 'modern-villa' },
  { id: 'maison-serre', lineage: 'hotel', x: 140, z: -191.5, rotY: N, seed: 58, since: 2005 },

  // --- the family home, along the Grande Rue and the cross street
  { id: 'maison-1', lineage: 'maison', x: 14.5, z: 13, rotY: W, seed: 61, hero: true, keep: 'classical-house' },
  { id: 'maison-2', lineage: 'maison', x: 14.5, z: -14, rotY: W, seed: 62, lag: 0.2, skip: ['immeuble-bourgeois', 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-3', lineage: 'maison', x: 14.5, z: -65, rotY: W, seed: 63, lag: 0.3, keep: 'gothic-timber-house' },
  { id: 'maison-4', lineage: 'maison', x: 14.5, z: -112, rotY: W, seed: 65, since: 1140, lag: 0.5, keep: 'renaissance-house' },
  { id: 'maison-5', lineage: 'maison', x: -14.5, z: -112, rotY: E, seed: 66, since: 30, lag: 0.4, skip: OUTSIDE, keep: 'immeuble-bourgeois' },
  { id: 'maison-6', lineage: 'maison', x: -14.5, z: 46, rotY: E, seed: 67, lag: 0.25, skip: [...OUTSIDE, 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-7', lineage: 'maison', x: 14.5, z: 67, rotY: W, seed: 68, lag: 0.45, skip: OUTSIDE, keep: 'gothic-timber-house' },
  { id: 'maison-8', lineage: 'maison', x: -119, z: -14.5, rotY: S, seed: 70, since: 30, lag: 0.3, skip: OUTSIDE, keep: 'classical-house' },
  { id: 'maison-10', lineage: 'maison', x: 36, z: -14, rotY: S, seed: 72, lag: 0.15, keep: 'renaissance-house' },
  { id: 'maison-11', lineage: 'maison', x: 108, z: -14, rotY: S, seed: 73, since: 30, lag: 0.35, skip: [...OUTSIDE, 'immeuble-bourgeois'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-12', lineage: 'maison', x: 122, z: -14, rotY: S, seed: 74, since: 1140, lag: 0.5, keep: 'classical-house' },
  // (no apartment block here first: nobody pulled down a six-storey block of the 1870s for two small houses)
  { id: 'maison-13', lineage: 'maison', x: 118, z: 14.5, rotY: N, seed: 75, since: 1330, lag: 0.6, skip: ['immeuble-bourgeois'], keep: 'maison-1900' },
  // crowded against the south flank of the cathedral
  { id: 'maison-18', lineage: 'maison', x: 50, z: -14, rotY: S, seed: 85, since: 300, lag: 0.4, keep: 'gothic-timber-house' },
  { id: 'maison-19', lineage: 'maison', x: 64, z: -14, rotY: S, seed: 86, since: 1140, lag: 0.2, skip: ['immeuble-bourgeois'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-20', lineage: 'maison', x: 78, z: -14, rotY: S, seed: 87, since: 30, lag: 0.55, keep: 'renaissance-house' },
  // the rue des Moulins, behind the hôtels
  // (these two stand on the line of the late Roman south wall: built on only once it had come down)
  { id: 'maison-21', lineage: 'maison', x: 40, z: 41, rotY: S, seed: 88, since: 1200, lag: 0.5, skip: ['maison-1900'], keep: 'immeuble-bourgeois' },
  { id: 'maison-22', lineage: 'maison', x: 54, z: 41, rotY: S, seed: 89, since: 1200, lag: 0.35, keep: 'classical-house' },
  { id: 'maison-23', lineage: 'maison', x: 68, z: 41, rotY: S, seed: 90, since: 1330, lag: 0.3, skip: ['immeuble-bourgeois', 'maison-1900'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-24', lineage: 'maison', x: 82, z: 41, rotY: S, seed: 98, since: 1330, lag: 0.6, keep: 'gothic-timber-house' },
  // beyond the river: the station quarter
  { id: 'maison-15', lineage: 'maison', x: -14.5, z: 148.5, rotY: E, seed: 77, since: 1868, lag: 0.2, keep: 'immeuble-bourgeois' },
  { id: 'maison-16', lineage: 'maison', x: 14.5, z: 148.5, rotY: W, seed: 78, since: 1903, keep: 'maison-1900' },
  { id: 'maison-17', lineage: 'maison', x: 57, z: 150.5, rotY: N, seed: 79, since: 1924, keep: 'reconstruction-house' },
  // the lotissement of the boom years, and the écoquartier opposite
  { id: 'pavillon-1', lineage: 'maison', x: 25, z: -224.5, rotY: S, seed: 80, since: 1968, keep: 'pavillon' },
  { id: 'pavillon-2', lineage: 'maison', x: 45, z: -224.5, rotY: S, seed: 81, since: 1968, lag: 0.3, keep: 'pavillon' },
  { id: 'pavillon-3', lineage: 'maison', x: 65, z: -224.5, rotY: S, seed: 82, since: 1968, lag: 0.6, keep: 'pavillon' },
  { id: 'eco-1', lineage: 'maison', x: 30, z: -195.5, rotY: N, seed: 83, since: 2014 },
  { id: 'eco-2', lineage: 'maison', x: 50, z: -195.5, rotY: N, seed: 84, since: 2014 },

  // --- the faubourg across the river, and the workers' housing of each later age
  { id: 'faubourg', lineage: 'faubourg', x: -36, z: 122.5, rotY: S, seed: 91, hero: true, keep: 'weavers-houses' },
  { id: 'faubourg-2', lineage: 'faubourg', x: 22, z: 122.5, rotY: S, seed: 92, since: 40, lag: 0.3, skip: ['couree', 'familistere'], struck: greatWar, keep: 'cite-jardin' },
  { id: 'couree', lineage: 'faubourg', x: 52, z: 122.5, rotY: S, seed: 93, since: 1850, keep: 'couree' },
  { id: 'familistere', lineage: 'faubourg', x: 82, z: 122.5, rotY: S, seed: 94, since: 1872, keep: 'familistere' },
  { id: 'cite-jardin', lineage: 'faubourg', x: -70, z: 152.5, rotY: N, seed: 95, since: 1922, keep: 'cite-jardin' },
  { id: 'zup', lineage: 'faubourg', x: 232, z: 149.5, rotY: N, seed: 96, since: 1962 },
  { id: 'zup-2', lineage: 'faubourg', x: 262, z: 149.5, rotY: N, seed: 97, since: 1962, lag: 0.3, keep: 'grand-ensemble' },

  // ================================================================ the railway age, 1840 to 1914
  // --- the spinning mills on the south bank below the town, along the rue des Filatures
  // (the nearest is shelled and rebuilt in concrete, then turned to studios and a concert hall; the
  // second, a brick mill of the 1850s, still stands; the third, an iron mill in the river like the
  // one upstream, is rebuilt in concrete in the 1930s and demolished when the textile trade dies)
  { id: 'filature-1', lineage: 'atelier', x: 168, z: 119, rotY: S, seed: 101, since: 1840, lag: 0.15, skip: ['iron-frame-mill'], struck: greatWar },
  { id: 'filature-2', lineage: 'atelier', x: 210, z: 119, rotY: S, seed: 102, since: 1855, lag: 0.55, keep: 'spinning-mill' },
  { id: 'filature-3', lineage: 'atelier', x: 248, z: 119, rotY: S, seed: 103, since: 1872, lag: 0.3, skip: ['reused-works'], until: 1988 },
  // --- the steam weaving mills of the woollen trade, on dry ground away from the river. The one at
  // the end of the rue des Tisserands stands today, closed in the decline of the 1960s; the one on the
  // rue des Filatures, its back to the railway, was shelled in 1915 and rebuilt in concrete with its
  // war damages in 1924, then pulled down for the ZUP, which took the ground in 1962; the one on the
  // road to Paris by the line ran down after 1950 and was cleared in 1980 for the zone d'activités.
  { id: 'tissage', lineage: 'usine', x: 128, z: 287.5, rotY: N, seed: 221, since: 1884, lag: 0.07, hero: true, keep: 'tissage' },
  { id: 'tissage-2', lineage: 'usine', x: 232, z: 153.5, rotY: N, seed: 222, since: 1892, lag: 0.34, struck: greatWar, until: 1961 },
  { id: 'tissage-3', lineage: 'usine', ...beside(NEW_PARIS_ROAD, 97, 1, 18.5), seed: 223, since: 1888, lag: 0.2, skip: ['tissage-reconstruit'], keep: 'zone-artisanale' },
  // a block of flats at the end of the boulevard, by the suspension bridge: shelled, rebuilt in the 1920s
  { id: 'maison-25', lineage: 'maison', x: 108, z: 122.5, rotY: S, seed: 104, since: 1868, lag: 0.5, skip: ['maison-1900'], struck: greatWar, keep: 'reconstruction-house' },

  // --- the faubourg beyond the line: the rue de la Voie along the tracks, with its courées, the
  // brasserie at the level crossing and the houses of 1900 that filled the gaps between them
  { id: 'couree-voie-1', lineage: 'faubourg', x: -115, z: 225.5, rotY: N, seed: 105, since: 1865, lag: 0.4, skip: COUREE_ONLY, keep: 'couree' },
  { id: 'brasserie-du-faubourg', lineage: 'auberge', x: -78, z: 228.5, rotY: N, seed: 106, since: 1905, lag: 0.3, keep: 'brasserie' },
  // (cleared as a slum in the 1960s for a block of flats, itself replaced in the renewal)
  { id: 'couree-voie-2', lineage: 'faubourg', x: -53, z: 225.5, rotY: N, seed: 107, since: 1865, lag: 0.6, skip: COUREE_ONLY },
  { id: 'maison-voie-1', lineage: 'maison', x: -32, z: 226, rotY: N, seed: 108, since: 1900, lag: 0.2, keep: 'maison-1900' },
  { id: 'maison-voie-2', lineage: 'maison', x: -18, z: 226, rotY: N, seed: 109, since: 1900, lag: 0.6, keep: 'maison-1900' },
  // (behind the station, shelled with it; the Reconstruction put cottages where the courée had been)
  { id: 'couree-voie-3', lineage: 'faubourg', x: 6, z: 225.5, rotY: N, seed: 110, since: 1868, lag: 0.5, skip: ['familistere'], struck: greatWar, keep: 'cite-jardin' },
  { id: 'maison-voie-3', lineage: 'maison', x: 42, z: 226, rotY: N, seed: 111, since: 1900, keep: 'maison-1900' },
  { id: 'couree-voie-4', lineage: 'faubourg', x: 63, z: 225.5, rotY: N, seed: 112, since: 1870, lag: 0.7, skip: COUREE_ONLY, keep: 'grand-ensemble' },
  { id: 'maison-voie-4', lineage: 'maison', x: 84, z: 226, rotY: N, seed: 113, since: 1868, lag: 0.25, keep: 'immeuble-bourgeois' },
  { id: 'maison-voie-5', lineage: 'maison', x: 98, z: 226, rotY: N, seed: 114, since: 1900, lag: 0.45, keep: 'maison-1900' },
  // (cleared in 1968 and left as a car park for the station)
  { id: 'couree-voie-5', lineage: 'faubourg', x: 119, z: 225.5, rotY: N, seed: 115, since: 1880, lag: 0.8, keep: 'couree', until: 1968 },
  { id: 'maison-voie-6', lineage: 'maison', x: 140, z: 226, rotY: N, seed: 116, since: 1900, lag: 0.8, keep: 'maison-1900' },

  // --- the rue du Faubourg, the high street beyond the level crossing: flats over shops, a
  // market hall of iron (1881) and more courées behind the street
  { id: 'maison-fbg-1', lineage: 'maison', x: -109.5, z: 251, rotY: E, seed: 117, since: 1862, lag: 0.3, keep: 'immeuble-bourgeois' },
  { id: 'maison-fbg-2', lineage: 'maison', x: -80.5, z: 251, rotY: W, seed: 118, since: 1862, lag: 0.1, keep: 'immeuble-bourgeois' },
  { id: 'maison-fbg-3', lineage: 'maison', x: -109.5, z: 282, rotY: E, seed: 119, since: 1862, lag: 0.5, keep: 'immeuble-bourgeois' },
  { id: 'maison-fbg-4', lineage: 'maison', x: -109.5, z: 296, rotY: E, seed: 120, since: 1900, lag: 0.3, keep: 'maison-1900' },
  { id: 'halles-du-faubourg', lineage: 'halles', x: -78.5, z: 290, rotY: W, seed: 123, since: 1878, lag: 0.5, keep: 'iron-halles' },
  { id: 'maison-fbg-6', lineage: 'maison', x: -80.5, z: 311, rotY: W, seed: 124, since: 1862, lag: 0.7, keep: 'immeuble-bourgeois' },
  { id: 'maison-fbg-7', lineage: 'maison', x: -80.5, z: 325, rotY: W, seed: 125, since: 1900, lag: 0.5, keep: 'maison-1900' },

  // --- the rue des Tisserands, a street of the 1870s: courées and brick houses, a few lots built
  // on only in the 1920s, and allotments (drawn by the site) on the rest
  { id: 'couree-tiss-1', lineage: 'faubourg', x: -50, z: 256.5, rotY: S, seed: 126, since: 1875, lag: 0.55, keep: 'couree' },
  { id: 'maison-tiss-1', lineage: 'maison', x: -28, z: 256, rotY: S, seed: 127, since: 1900, lag: 0.35, keep: 'maison-1900' },
  { id: 'maison-tiss-2', lineage: 'maison', x: 16, z: 256, rotY: S, seed: 128, since: 1900, lag: 0.85, keep: 'maison-1900' },
  { id: 'couree-tiss-2', lineage: 'faubourg', x: 50, z: 256.5, rotY: S, seed: 129, since: 1875, lag: 0.7, keep: 'couree' },
  { id: 'maison-tiss-3', lineage: 'maison', x: 72, z: 256, rotY: S, seed: 130, since: 1900, lag: 0.15, keep: 'maison-1900' },
  { id: 'maison-tiss-4', lineage: 'maison', x: 140, z: 256, rotY: S, seed: 131, since: 1900, lag: 0.55, keep: 'maison-1900' },
  { id: 'maison-tiss-5', lineage: 'maison', x: -58, z: 284, rotY: N, seed: 132, since: 1900, lag: 0.05, keep: 'maison-1900' },
  { id: 'maison-tiss-6', lineage: 'maison', x: -44, z: 284, rotY: N, seed: 133, since: 1900, lag: 0.75, keep: 'maison-1900' },
  { id: 'couree-tiss-3', lineage: 'faubourg', x: -15, z: 283.5, rotY: N, seed: 134, since: 1875, lag: 0.9, skip: COUREE_ONLY },
  { id: 'maison-tiss-7', lineage: 'maison', x: 44, z: 284, rotY: N, seed: 135, since: 1900, lag: 0.25, keep: 'maison-1900' },
  { id: 'maison-tiss-8', lineage: 'maison', x: 58, z: 284, rotY: N, seed: 136, since: 1924, lag: 0.5, keep: 'reconstruction-house' },
  { id: 'couree-tiss-4', lineage: 'faubourg', x: 85, z: 283.5, rotY: N, seed: 137, since: 1875, lag: 0.6, keep: 'couree' },

  // --- the faubourg on the road to Reims, past the abbey: on the side of the front, so shelled
  { id: 'maison-reims-1', lineage: 'maison', x: 200, z: 14.5, rotY: N, seed: 217, since: 1870, lag: 0.3, skip: ['maison-1900'], struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-reims-2', lineage: 'maison', x: 214, z: 14.5, rotY: N, seed: 218, since: 1900, lag: 0.2, struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-reims-3', lineage: 'maison', x: 228, z: 14.5, rotY: N, seed: 219, since: 1868, lag: 0.6, keep: 'immeuble-bourgeois' },
  { id: 'maison-reims-4', lineage: 'maison', x: 242, z: 14.5, rotY: N, seed: 220, since: 1922, lag: 0.4, keep: 'reconstruction-house' },

  // --- outside the old ramparts, after 1885: blocks of flats and houses of 1900 on the north and
  // west boulevards and the avenue de l'Esplanade, villas in their gardens, and a street behind the
  // château's park filled in the 1920s. Those nearest the old town were shelled with it.
  { id: 'maison-bd-1', lineage: 'maison', x: -141, z: -142.5, rotY: S, seed: 138, since: 1890, lag: 0.75, keep: 'immeuble-bourgeois' },
  { id: 'maison-bd-2', lineage: 'maison', x: -112, z: -142.5, rotY: S, seed: 139, since: 1900, lag: 0.1, struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-bd-3', lineage: 'maison', x: -52, z: -142.5, rotY: S, seed: 140, since: 1900, lag: 0.3, struck: greatWar, keep: 'reconstruction-house' },
  { id: 'maison-bd-4', lineage: 'maison', x: -38, z: -142.5, rotY: S, seed: 141, since: 1890, lag: 0.85, keep: 'immeuble-bourgeois' },
  // (on the town side of the west boulevard: across it the ground is already climbing the castle hill)
  { id: 'maison-bo-1', lineage: 'maison', x: -135.5, z: -105, rotY: W, seed: 142, since: 1890, lag: 0.8, keep: 'immeuble-bourgeois' },
  { id: 'maison-bo-2', lineage: 'maison', x: -164.5, z: -119, rotY: E, seed: 143, since: 1900, lag: 0.4, struck: greatWar, keep: 'reconstruction-house' },
  // the avenue, east side
  { id: 'maison-av-1', lineage: 'maison', x: -113.5, z: -163, rotY: W, seed: 144, since: 1895, lag: 0.85, keep: 'immeuble-bourgeois' },
  { id: 'maison-av-2', lineage: 'maison', x: -113.5, z: -177, rotY: W, seed: 145, since: 1895, lag: 0.9, keep: 'immeuble-bourgeois' },
  { id: 'maison-av-3', lineage: 'maison', x: -113.5, z: -191, rotY: W, seed: 146, since: 1900, lag: 0.2, struck: greatWar, keep: 'reconstruction-house' },
  { id: 'villa-av-1', lineage: 'hotel', x: -109.5, z: -212, rotY: W, seed: 147, since: 1902, lag: 0.3, keep: 'art-nouveau-villa' },
  { id: 'maison-av-4', lineage: 'maison', x: -113.5, z: -259, rotY: W, seed: 148, since: 1900, lag: 0.5, keep: 'maison-1900' },
  { id: 'maison-av-5', lineage: 'maison', x: -113.5, z: -273, rotY: W, seed: 149, since: 1922, lag: 0.3, keep: 'reconstruction-house' },
  { id: 'villa-av-2', lineage: 'hotel', x: -109.5, z: -293, rotY: W, seed: 150, since: 1928, lag: 0.2, keep: 'modern-villa' },
  // the avenue, west side
  { id: 'maison-av-6', lineage: 'maison', x: -142.5, z: -163, rotY: E, seed: 151, since: 1895, lag: 0.8, keep: 'immeuble-bourgeois' },
  { id: 'maison-av-7', lineage: 'maison', x: -142.5, z: -177, rotY: E, seed: 152, since: 1900, lag: 0.4, struck: greatWar, keep: 'reconstruction-house' },
  { id: 'villa-av-3', lineage: 'hotel', x: -146.5, z: -200, rotY: E, seed: 153, since: 1902, lag: 0.7, keep: 'art-nouveau-villa' },
  { id: 'maison-av-8', lineage: 'maison', x: -142.5, z: -226, rotY: E, seed: 154, since: 1922, lag: 0.1, keep: 'reconstruction-house' },
  { id: 'maison-av-9', lineage: 'maison', x: -142.5, z: -240, rotY: E, seed: 155, since: 1922, lag: 0.5, keep: 'reconstruction-house' },
  // (a lot left empty until a pavillon was built on it in the 1970s, and another until 2011)
  { id: 'maison-av-10', lineage: 'maison', x: -142.5, z: -262, rotY: E, seed: 156, since: 1968, lag: 0.4, keep: 'pavillon' },
  { id: 'villa-av-4', lineage: 'hotel', x: -146.5, z: -285, rotY: E, seed: 157, since: 2005, lag: 0.3 },
  // the rue des Jardins, behind the château's park
  { id: 'maison-jardins-1', lineage: 'maison', x: -96, z: -259, rotY: S, seed: 158, since: 1900, lag: 0.6, keep: 'maison-1900' },
  { id: 'maison-jardins-2', lineage: 'maison', x: -82, z: -259, rotY: S, seed: 159, since: 1922, keep: 'reconstruction-house' },
  { id: 'maison-jardins-3', lineage: 'maison', x: -68, z: -259, rotY: S, seed: 160, since: 1922, lag: 0.4, keep: 'reconstruction-house' },
  { id: 'maison-jardins-4', lineage: 'maison', x: -54, z: -259, rotY: S, seed: 161, since: 1900, lag: 0.1, keep: 'maison-1900' },
  { id: 'maison-jardins-5', lineage: 'maison', x: -40, z: -259, rotY: S, seed: 162, since: 1922, lag: 0.7, keep: 'reconstruction-house' },
  { id: 'maison-jardins-7', lineage: 'maison', x: -87, z: -231, rotY: N, seed: 164, since: 1922, lag: 0.2, keep: 'reconstruction-house' },
  { id: 'maison-jardins-8', lineage: 'maison', x: -73, z: -231, rotY: N, seed: 165, since: 1922, lag: 0.6, keep: 'reconstruction-house' },

  // ================================================================ between the wars
  // --- the garden suburb (cité-jardin) of the 1920s beyond the faubourg: pairs of cottages all
  // round a lane that encloses a green
  { id: 'cite-jardin-2', lineage: 'faubourg', x: -22, z: CJ.z0 - 13.5, rotY: S, seed: 166, since: 1922, keep: 'cite-jardin' },
  { id: 'cite-jardin-3', lineage: 'faubourg', x: 12, z: CJ.z0 - 13.5, rotY: S, seed: 167, since: 1922, lag: 0.15, keep: 'cite-jardin' },
  { id: 'cite-jardin-4', lineage: 'faubourg', x: CJ.x1 + 13.5, z: 380, rotY: W, seed: 168, since: 1922, lag: 0.3, keep: 'cite-jardin' },
  { id: 'cite-jardin-5', lineage: 'faubourg', x: CJ.x1 + 13.5, z: 410, rotY: W, seed: 169, since: 1922, lag: 0.45, keep: 'cite-jardin' },
  { id: 'cite-jardin-6', lineage: 'faubourg', x: 12, z: CJ.z1 + 13.5, rotY: N, seed: 170, since: 1922, lag: 0.6, keep: 'cite-jardin' },
  { id: 'cite-jardin-7', lineage: 'faubourg', x: -22, z: CJ.z1 + 13.5, rotY: N, seed: 171, since: 1922, lag: 0.75, keep: 'cite-jardin' },
  { id: 'cite-jardin-8', lineage: 'faubourg', x: CJ.x0 - 13.5, z: 418, rotY: E, seed: 172, since: 1922, lag: 0.9, keep: 'cite-jardin' },
  { id: 'cite-jardin-9', lineage: 'faubourg', x: CJ.x0 - 13.5, z: 372, rotY: E, seed: 173, since: 1922, lag: 0.5, keep: 'cite-jardin' },

  // ================================================================ the Trente Glorieuses
  // --- the zone industrielle on the north bank below the abbey (one works closed and cleared in 1993)
  { id: 'zi-1', lineage: 'atelier', ...northBank(290), seed: 174, since: 1956, lag: 0.9, keep: 'concrete-workshop' },
  { id: 'zi-2', lineage: 'atelier', ...northBank(333), seed: 175, since: 1956, lag: 0.93, keep: 'concrete-workshop' },
  { id: 'zi-3', lineage: 'atelier', ...northBank(376), seed: 176, since: 1956, lag: 0.96, keep: 'concrete-workshop' },
  { id: 'zi-4', lineage: 'atelier', ...northBank(419), seed: 177, since: 1956, lag: 0.99, keep: 'concrete-workshop', until: 1993 },

  // --- the ZUP beyond the tracks, slabs and towers in open ground along two allées. Some stand
  // today, some were replaced in the renewal after 2012, and one was blown up in 2006.
  { id: 'zup-3', lineage: 'faubourg', x: 190, z: 226.5, rotY: S, seed: 178, since: 1962, keep: 'grand-ensemble' },
  { id: 'zup-4', lineage: 'faubourg', x: 225, z: 226.5, rotY: S, seed: 179, since: 1962, lag: 0.3 },
  { id: 'zup-5', lineage: 'faubourg', x: 260, z: 226.5, rotY: S, seed: 180, since: 1962, lag: 0.15, keep: 'grand-ensemble' },
  { id: 'zup-6', lineage: 'faubourg', x: 295, z: 226.5, rotY: S, seed: 181, since: 1962, lag: 0.5, keep: 'grand-ensemble' },
  { id: 'zup-7', lineage: 'faubourg', x: 330, z: 226.5, rotY: S, seed: 182, since: 1962, lag: 0.7, keep: 'grand-ensemble', until: 2006 },
  { id: 'zup-8', lineage: 'faubourg', x: 205, z: 253.5, rotY: N, seed: 183, since: 1962, lag: 0.2 },
  { id: 'zup-9', lineage: 'faubourg', x: 255, z: 253.5, rotY: N, seed: 184, since: 1962, lag: 0.45, keep: 'grand-ensemble' },
  { id: 'zup-10', lineage: 'faubourg', x: 305, z: 253.5, rotY: N, seed: 185, since: 1962, lag: 0.8, keep: 'grand-ensemble' },
  { id: 'zup-11', lineage: 'faubourg', x: 215, z: 313.5, rotY: N, seed: 186, since: 1962, lag: 0.6 },
  { id: 'zup-12', lineage: 'faubourg', x: 265, z: 313.5, rotY: N, seed: 187, since: 1962, lag: 0.9, keep: 'grand-ensemble' },
  { id: 'zup-13', lineage: 'faubourg', x: 315, z: 313.5, rotY: N, seed: 188, since: 1962, lag: 0.35, keep: 'grand-ensemble' },
  { id: 'zup-14', lineage: 'faubourg', x: 177.5, z: 275, rotY: W, seed: 189, since: 1962, lag: 0.1, keep: 'grand-ensemble' },

  // --- the lotissement des Acacias north of the town (1968 onward), and its cul-de-sacs of the 1980s
  { id: 'pavillon-4', lineage: 'maison', x: 12, z: -261, rotY: N, seed: 190, since: 1968, keep: 'pavillon' },
  { id: 'pavillon-5', lineage: 'maison', x: 28, z: -261, rotY: N, seed: 191, since: 1968, lag: 0.1, keep: 'pavillon' },
  { id: 'pavillon-6', lineage: 'maison', x: 44, z: -261, rotY: N, seed: 192, since: 1968, lag: 0.25, keep: 'pavillon' },
  { id: 'pavillon-7', lineage: 'maison', x: 150, z: -261, rotY: N, seed: 193, since: 1968, lag: 0.4, keep: 'pavillon' },
  { id: 'pavillon-8', lineage: 'maison', x: 12, z: -289, rotY: S, seed: 194, since: 1968, lag: 0.05, keep: 'pavillon' },
  { id: 'pavillon-9', lineage: 'maison', x: 28, z: -289, rotY: S, seed: 195, since: 1968, lag: 0.2, keep: 'pavillon' },
  { id: 'pavillon-10', lineage: 'maison', x: 44, z: -289, rotY: S, seed: 196, since: 1968, lag: 0.35, keep: 'pavillon' },
  { id: 'pavillon-11', lineage: 'maison', x: 78, z: -289, rotY: S, seed: 197, since: 1968, lag: 0.15, keep: 'pavillon' },
  { id: 'pavillon-12', lineage: 'maison', x: 94, z: -289, rotY: S, seed: 198, since: 1968, lag: 0.3, keep: 'pavillon' },
  { id: 'pavillon-13', lineage: 'maison', x: 152, z: -289, rotY: S, seed: 199, since: 1968, lag: 0.45, keep: 'pavillon' },
  { id: 'pavillon-14', lineage: 'maison', x: 46, z: -308, rotY: E, seed: 200, since: 1980, lag: 0.6, keep: 'pavillon' },
  { id: 'pavillon-15', lineage: 'maison', x: 46, z: -322, rotY: E, seed: 201, since: 1980, lag: 0.8, keep: 'pavillon' },
  { id: 'pavillon-16', lineage: 'maison', x: 74, z: -308, rotY: W, seed: 202, since: 1980, lag: 0.65, keep: 'pavillon' },
  { id: 'pavillon-17', lineage: 'maison', x: 74, z: -322, rotY: W, seed: 203, since: 1980, lag: 0.7, keep: 'pavillon' },
  { id: 'pavillon-18', lineage: 'maison', x: 106, z: -308, rotY: E, seed: 204, since: 1984, lag: 0.75, keep: 'pavillon' },
  { id: 'pavillon-19', lineage: 'maison', x: 134, z: -308, rotY: W, seed: 205, since: 1984, lag: 0.85, keep: 'pavillon' },
  // --- and the lotissement des Coquelicots, out past the castle hill on the road from the west
  { id: 'pavillon-20', lineage: 'maison', x: -364, z: 2, rotY: E, seed: 206, since: 1970, lag: 0.1, keep: 'pavillon' },
  { id: 'pavillon-21', lineage: 'maison', x: -364, z: -16, rotY: E, seed: 207, since: 1970, lag: 0.2, keep: 'pavillon' },
  { id: 'pavillon-22', lineage: 'maison', x: -364, z: -34, rotY: E, seed: 208, since: 1970, lag: 0.4, keep: 'pavillon' },
  { id: 'pavillon-23', lineage: 'maison', x: -336, z: 2, rotY: W, seed: 209, since: 1970, lag: 0.15, keep: 'pavillon' },
  { id: 'pavillon-24', lineage: 'maison', x: -336, z: -16, rotY: W, seed: 210, since: 1970, lag: 0.3, keep: 'pavillon' },
  { id: 'pavillon-25', lineage: 'maison', x: -336, z: -34, rotY: W, seed: 211, since: 1970, lag: 0.55, keep: 'pavillon' },

  // --- the road to Flanders: a lorry drivers' stop, and by the rocade a second hypermarket
  { id: 'relais-nord', lineage: 'auberge', ...beside(ROUTE_DE_FLANDRE, 182, 1, 21), seed: 212, since: 1956, lag: 0.2, keep: 'relais-routier' },
  { id: 'hypermarche-nord', lineage: 'halles', ...beside(ROUTE_DE_FLANDRE, 146, -1, 21), seed: 213, since: 1985, lag: 0.905, keep: 'hypermarket' },

  // ================================================================ the last fifty years
  // --- the zone d'activités off the road to Paris (1976): small works on the rue de l'Artisanat,
  // and the third weaving mill's ground at its corner (above); one lot is still for sale
  { id: 'za-1', lineage: 'usine', x: -207, z: ARTISANAT.z - 17.75, rotY: S, seed: 224, since: ARTISANAT.since, keep: 'zone-artisanale' },
  { id: 'za-2', lineage: 'usine', x: -165, z: ARTISANAT.z + 17.75, rotY: N, seed: 225, since: ARTISANAT.since, lag: 0.3, keep: 'zone-artisanale' },
  { id: 'za-3', lineage: 'usine', x: -207, z: ARTISANAT.z + 17.75, rotY: N, seed: 226, since: ARTISANAT.since, lag: 0.55, keep: 'zone-artisanale' },
  // --- the zone commerciale (1995) on the road to Flanders, just outside the rocade, facing the
  // second hypermarket across it (lag: built in the year `site.ts` fells the poplars in front of it)
  { id: 'zone-commerciale', lineage: 'halles', ...beside(ROUTE_DE_FLANDRE, ZONE_COMMERCIALE.s, -1, 27.5), seed: 227, since: 1990, lag: 0.28, keep: 'zone-commerciale' },
  // --- the logistics platform (2006) on the rue des Entrepôts, its back to the rocade
  { id: 'plateforme-logistique', lineage: 'usine', x: ENTREPOTS.x + 26.5, z: -56, rotY: W, seed: 228, since: ENTREPOTS.since, lag: 0.05 },
  // --- an écoquartier on the ground of the demolished mill
  { id: 'eco-3', lineage: 'maison', x: 235.5, z: 121.5, rotY: S, seed: 214, since: 2014 },
  { id: 'eco-4', lineage: 'maison', x: 251.5, z: 121.5, rotY: S, seed: 215, since: 2014, lag: 0.25 },
  { id: 'eco-5', lineage: 'maison', x: 267.5, z: 121.5, rotY: S, seed: 216, since: 2014, lag: 0.5 },
];
