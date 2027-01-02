import england from '@ah/england';
import france from '@ah/france';
import italy from '@ah/italy';
import usa from '@ah/usa';
import china from '@ah/china';
import japan from '@ah/japan';
import india from '@ah/india';
import egypt from '@ah/egypt';
import israel from '@ah/israel';
import greece from '@ah/greece';
import { TimeScale, formatYear } from '@ah/engine';
import type { Region } from '@ah/kit';

/** A region on the world map: either built, or planned and shown as a marker only. */
export interface RegionInfo {
  id: string;
  name: string;
  /** The place the story is told through, e.g. "A market town on a river". */
  subtitle: string;
  /** Rough span of the story, for the list. */
  span: string;
  /** [latitude, longitude]. */
  location: [number, number];
  status: 'ready' | 'planned';
  /** One or two sentences on what this region would show. */
  blurb: string;
}

/** A region has a town to visit once its plots are laid out. */
function hasTown(region: Region | undefined): region is Region {
  return !!region && region.plots.length > 0;
}

/**
 * Regions whose content is built and loaded. A region joins the list when its town plan is laid out;
 * until then its buildings can be worked on in the gallery without showing here.
 */
export const REGIONS: Record<string, Region> = Object.fromEntries([england, italy, france, usa, china, japan, india, egypt, israel, greece].filter(hasTown).map((r) => [r.id, r]));

const scales = new Map<string, TimeScale>();
/** The timeline of a region: its eras laid out on a 0..1 bar. */
export function scaleOf(region: Region): TimeScale {
  let s = scales.get(region.id);
  if (!s) scales.set(region.id, (s = new TimeScale(region.eras)));
  return s;
}

function built(region: Region, blurb: string): RegionInfo {
  return {
    id: region.id,
    name: region.name,
    subtitle: region.subtitle,
    span: `${formatYear(region.start)} to today`,
    location: region.location,
    status: hasTown(region) ? 'ready' : 'planned',
    blurb,
  };
}

/**
 * Every region on the map. The planned ones are the places England's story already points to (see
 * the `region` field of its cross-pollination entries) and the other great building traditions.
 */
export const REGION_LIST: RegionInfo[] = [
  built(england, 'Roundhouses, a Roman town and its ruin, Saxon timber, Norman stone, Gothic, Tudor, Georgian, Victorian and modern, all on the same plots.'),
  built(italy, 'Etruscan and Roman beginnings, the classical orders at their source, the communes and their towers, the Renaissance, the Baroque and after: a city that was never abandoned.'),
  built(france, 'A Gaulish stronghold and a Gallo-Roman town, the birthplace of Gothic, châteaux and Vauban’s bastions, the Revolution, a centre shelled in 1914 and rebuilt in Art Deco, and the slab blocks of the boom years.'),
  built(usa, 'A Lenape hamlet of bark houses, a colonial town on a grid, Greek temples and a coal canal, iron and steel, the skyscraper, the suburb, the strip and the mall, and what a city does when its mills close.'),
  built(greece, 'A house of tiles at the dawn of the Bronze Age, a cyclopean citadel and its beehive tomb, the first tiled temple and a Doric one, porches, a great theatre, a Roman colony, basilicas, small domed churches, a castle with three gates, a bey’s house, currant villas, a canal and the block of flats.'),
  {
    id: 'germany',
    name: 'Germany',
    subtitle: 'A free trading town',
    span: 'AD 50 to today',
    location: [51.2, 10.4],
    status: 'planned',
    blurb: 'Roman frontier, Romanesque cathedrals, brick Gothic and timber-framed streets, Baroque, the Bauhaus and post-war rebuilding.',
  },
  built(china, 'Houses on piles and rammed-earth walls, the timber hall and the courtyard, roofs and brackets dynasty by dynasty, pagodas, gardens and stone bridges, the Taiping war, treaty-port Shanghai, the work unit, white tile and the tower city.'),
  built(japan, 'Pit houses and raised granaries, a keyhole tomb, shrines and temples in timber, bark and tile, the castle and its planned town, machiya and storehouses, Meiji westernising, danchi and the Shinkansen, and the shuttered arcade.'),
  built(india, 'Round huts and mud ramparts, stupas and the first Buddhas, the temple tower, Sultanate arches and Mughal domes, a caravanserai, ghats and carved havelis, the bungalow and the railway, refugee colonies, a refinery and marble temples on the highway.'),
  built(egypt, 'Reed huts and niched mud brick, a small step pyramid, one temple rebuilt, closed, buried and dug out, a Roman street and the first monasteries, Fatimid minarets, the spice road, pigeon towers, a sugar factory and a barrage, and the red-brick town on the fields.'),
  built(israel, 'Earth ramparts and standing stones, a six-chambered gate and pillared houses, rock tombs and the first synagogues, a Roman city’s mosaics, basilicas, the caliphs’ white mosque, Crusader vaults, a Mamluk bridge and minaret, orange groves and farming colonies, the kibbutz, transit camps and the towers of today.'),
  {
    id: 'mesoamerica',
    name: 'Mesoamerica',
    subtitle: 'A ceremonial city',
    span: '1000 BC to today',
    location: [19.4, -99.1],
    status: 'planned',
    blurb: 'Platform mounds and pyramids, the ball court and the plaza, then the Spanish colonial grid and the modern Mexican city.',
  },
];

/** Every lineage of every loaded region, with its region, for the library and the compare view. */
export function allLineages() {
  return Object.values(REGIONS).flatMap((region) => region.lineages.map((lineage) => ({ region, lineage })));
}
