import { P, mix, type Era } from '@ah/kit';

/*
 * Dates before about 650 BC are approximate and argued over. The open ground is dry scrub, green from
 * December to April and straw-coloured in summer: the tones are a middle one. Barley, olives and vines
 * from first to last; currant vines above all from 1830 to 1900; citrus in the plain from the 1950s.
 * Oak and pine draw back to the hills by degrees. Trees are the town plan's.
 */
const OLIVES = mix(P.oliveLeaf, P.rendzinaSoil, 0.35);
const VINES = mix(P.vineLeaf, P.terraRossa, 0.3);
const CITRUS = mix(P.citrusLeaf, P.terraRossa, 0.12);
const LOAM = mix(P.terraRossa, P.rendzinaSoil, 0.5);
const SCRUB = mix(P.bathaScrub, P.summerGrass, 0.4);
/** Trodden ground of a village of mud brick, and of a town of stone. */
const YARD = mix(P.mudbrick, P.rendzinaSoil, 0.45);
const LANE = mix(P.limestoneWarm, P.earth, 0.4);

/** Every field is half bare earth in this light. */
const pale = (c: number, part = 0.36) => mix(c, mix(P.rendzinaSoil, P.limestone, 0.25), part);
const DRY = mix(P.wheatStubble, P.rendzinaSoil, 0.6);
const BARLEY = pale(P.barleyField);
const STUBBLE = pale(P.wheatStubble);
const GROVE = pale(OLIVES, 0.5);
const GRAIN = [BARLEY, STUBBLE, DRY, pale(P.barleyField, 0.6), pale(LOAM, 0.25)];
const MIXED = [BARLEY, GROVE, DRY, STUBBLE, pale(LOAM, 0.25), pale(SCRUB, 0.3)];
const CURRANTS = [pale(VINES, 0.25), DRY, GROVE, BARLEY, pale(LOAM, 0.2)];
const MODERN = [GROVE, DRY, pale(CITRUS, 0.3), STUBBLE, pale(LOAM, 0.2), BARLEY];

/** Where the built-up ground lies in each age: see the plan in town/plan.ts. */
type Built = [number, number, number, number?][];
/** How much of the ground between the houses is trodden or paved: nearly all of it, in this dry air. */
const bare = (l: Built, part = 0.92): Built => l.map(([x, z, r]) => [x, z, r, part]);
const KNOLL: Built = bare([[290, 112, 62], [420, 118, 46]]);
const HAMLETS: Built = bare([[190, 104, 34], [-200, 190, 34], [70, 84, 26]]);
const EAST: Built = bare([[170, 90, 62], [170, 190, 62]]);
const WEST: Built = bare([[-205, 190, 58], [-215, 90, 52]]);
const MIDDLE: Built = bare([[0, 90, 62], [-10, 185, 76], [-95, 160, 62], [-75, 96, 62], [70, 190, 50]]);
const CITY: Built = bare([...EAST, ...WEST, ...MIDDLE]);
const HARBOUR: Built = bare([[20, -290, 62], [-70, -280, 52], [100, -275, 62]]);
const HARBOUR_ROAD: Built = bare([[0, -205, 20], [0, -165, 20], [0, -125, 20], [0, -85, 20]]);
const LATE_CITY: Built = bare([...MIDDLE, [80, 90, 44], [80, 200, 44]]);
const ROCK: Built = bare([[10, 436, 40], [-75, 430, 26]]);
const UNDER_ROCK: Built = bare([[-120, 322, 22], [-70, 326, 22], [-20, 326, 22], [30, 326, 22], [80, 322, 22]]);
const REMNANT: Built = bare([[80, 84, 34]]);
const FORUM_TOWN: Built = bare([[-10, 175, 96], [70, 120, 60], ...EAST, ...UNDER_ROCK]);
const OLD_TOWN: Built = bare([[165, 128, 70], [20, 185, 88], [-90, 185, 66], ...UNDER_ROCK]);
const VILLAGE: Built = bare([[170, 140, 62], [-60, 150, 78]]);
const NEW_TOWN: Built = bare([[30, -240, 74], [118, -240, 74], [206, -240, 74]]);
const SUBURBS: Built = bare([[294, -240, 74], [370, -240, 74], [-60, -230, 62], [-30, -150, 40], [90, -130, 40], [180, -130, 40], [270, -130, 40]]);

export const eras: Era[] = [
  {
    id: 'house-of-tiles', name: 'The House of the Tiles', from: -2700, to: -2000,
    tagline: 'Early Bronze Age: farmers, seals and a tiled roof',
    summary:
      'Villages of farmers and sailors stand along the plain. By about 2500 BC some have a great house of two storeys with corridors down both sides, roofed with fired tiles. ' +
      'The best known, at Lerna, burns about 2200 BC and is covered with a low round mound. ' +
      'The next houses are smaller, and nobody makes roof tiles again for a very long time.',
    traits: ['Herringbone stone footings', 'The corridor house', 'Fired roof tiles', 'Clay sealings on stores'],
    materials: ['Mud brick', 'Field stone', 'Terracotta', 'Reed and clay'], color: 0xb0714a,
    env: { streets: 'track', treeCover: 0.42, ground: YARD, fields: BARLEY, fieldTones: GRAIN, extent: 300, built: KNOLL, fieldSize: [12, 22], farmed: 0.3 },
  },
  {
    id: 'long-houses', name: 'Barrows and Long Houses', from: -2000, to: -1600,
    tagline: 'Middle Bronze Age: a poorer, quieter time',
    summary:
      'People live in small villages of long houses with a porch in front and often a rounded back. ' +
      'The dead are buried among the houses, in stone boxes and jars, or under low mounds. ' +
      'Little is built that needs an architect. Towards 1650 BC a few families at Mycenae begin to be buried with gold.',
    traits: ['Long houses with a rounded end', 'Graves among the houses', 'Burial mounds'],
    materials: ['Mud brick', 'Thatch', 'Field stone', 'Storage jars'], color: 0x8a7a52,
    env: { streets: 'track', treeCover: 0.4, ground: YARD, fields: BARLEY, fieldTones: GRAIN, extent: 280, built: KNOLL, fieldSize: [12, 22], farmed: 0.3 },
  },
  {
    id: 'mycenaean', name: 'Citadels and Palaces', from: -1600, to: -1190,
    tagline: 'Late Bronze Age: walls laid by giants',
    summary:
      'Kings in the Argolid rule from citadels walled with stones so large that later Greeks gave the work to the Cyclopes. ' +
      'Inside is a palace round a hall with a hearth; its clerks list oil, wool and bronze on clay tablets, in an early form of Greek. ' +
      'Roads and bridges for chariots join the strongholds, and rulers lie in domed tombs under earth. About 1200 to 1190 BC the palaces burn. The cause is not known: earthquake, war and revolt have all been proposed.',
    traits: ['Cyclopean walls', 'The megaron with its round hearth', 'Corbelled tombs and galleries', 'Columns narrower at the foot'],
    materials: ['Great limestone boulders', 'Sawn conglomerate', 'Timber-laced rubble', 'Painted plaster'], color: 0x9c5a3c,
    env: { streets: 'track', treeCover: 0.33, ground: YARD, fields: BARLEY, fieldTones: MIXED, extent: 360, built: KNOLL, fieldSize: [15, 26], farmed: 0.6 },
  },
  {
    id: 'early-iron', name: 'After the Palaces', from: -1190, to: -760,
    tagline: 'Villages, iron and painted jars',
    summary:
      'The palaces are not rebuilt and writing is lost. For a time people go on living at Tiryns, even in some number, and then the citadels empty. ' +
      'By 1000 BC there are only hamlets with thatched, round-ended houses, each with its own graves. ' +
      'Trade and wealth come back in the ninth and eighth centuries, and so does the alphabet, borrowed from the Phoenicians. The first small temples look like the houses.',
    traits: ['Oval and round-ended houses', 'Steep thatched roofs', 'Graves beside each hamlet', 'The first temples'],
    materials: ['Mud brick', 'Thatch', 'Timber posts', 'Slabs of stone for graves'], color: 0x6f6b5a,
    env: { streets: 'track', treeCover: 0.4, ground: YARD, fields: BARLEY, fieldTones: GRAIN, extent: 280, built: HAMLETS, fieldSize: [12, 22], farmed: 0.35 },
  },
  {
    id: 'archaic', name: 'Tyrants and the First Stone Temples', from: -760, to: -480,
    tagline: 'Archaic age: the temple finds its form',
    summary:
      'Hamlets under the high rock join into a city that sends out colonies, Syracuse among them, and sells painted pots round the Mediterranean. ' +
      'Tyrants rule Corinth from about 657 to 580 BC: men who took power by force, and built. ' +
      'In two or three generations the temple passes from mud and thatch to cut stone, fired tiles and rows of Doric columns. Timber forms are kept in stone, or so the Greeks themselves explained them.',
    traits: ['The Doric order', 'Fired roof tiles', 'Columns of a single block', 'A paved way for ships'],
    materials: ['Poros limestone', 'White stucco and colour', 'Terracotta', 'Mud brick'], color: 0xc08a3e,
    env: { streets: 'track', treeCover: 0.3, ground: YARD, fields: BARLEY, fieldTones: MIXED, extent: 360, built: [...CITY, ...HARBOUR], fieldSize: [15, 26], farmed: 0.75 },
  },
  {
    id: 'classical', name: 'The City of Citizens', from: -480, to: -338,
    tagline: 'Walls, theatres and houses that hide their wealth',
    summary:
      'The city fights Persia, then Athens, then Sparta, and lives by its harbour and its crafts. ' +
      'Athens now sets the standard in building, and fine marble work is copied here in local stone. ' +
      'Citizens, a minority among women, foreigners and slaves, meet in halls, porches and theatres. Their houses turn a blank wall to the street and open on a court.',
    traits: ['Courtyard houses facing the winter sun', 'City walls in even courses', 'Council halls full of columns', 'Theatres on hillsides'],
    materials: ['Poros ashlar', 'Mud brick', 'Roof tiles', 'Imported marble'], color: 0x4f7d9a,
    env: { streets: 'track', treeCover: 0.24, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 430, built: [...CITY, ...HARBOUR, ...HARBOUR_ROAD], fieldSize: [16, 27], farmed: 0.9 },
  },
  {
    id: 'hellenistic', name: 'Under the Macedonian Garrison', from: -338, to: -146,
    tagline: 'Long porches, great theatres and a foreign guard',
    summary:
      'Philip of Macedon beats the Greek cities in 338 BC, and his successors keep soldiers on the rock, one of the "fetters of Greece", for most of the time until about 196 BC. ' +
      'Kings and rich men pay for building on a scale the cities had not known: a porch 165 metres long, theatres for thousands, guest houses, stadiums. ' +
      'In 243 BC the city joins the Achaean League, is given back to Macedon about twenty years later, and rejoins about 196. The League’s war with Rome ends in 146 BC with the city sacked.',
    traits: ['The long stoa in two orders', 'The great theatre', 'Pebble mosaics', 'The first true arches'],
    materials: ['Poros in white stucco', 'Pebbles', 'Painted plaster', 'Corinthian tiles'], color: 0x7a6aa0,
    env: { streets: 'track', treeCover: 0.21, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 440, built: [...CITY, ...HARBOUR, ...HARBOUR_ROAD], fieldSize: [16, 27], farmed: 0.95 },
  },
  {
    id: 'empty-century', name: 'The Empty City', from: -146, to: -44,
    tagline: 'A century among ruins',
    summary:
      'After the sack the city no longer exists in law, and most of its land is Roman public land or is farmed by neighbours. ' +
      'Excavation shows that it was not wholly bare: some buildings stood, pots were still broken, and a few people lived there. ' +
      'Cicero passed through as a young man and was moved by the sight.',
    traits: ['Roofless porches', 'Cart tracks across the square', 'Farmers among the ruins'],
    materials: ['Fallen stone', 'Reused tiles'], color: 0x857f70,
    env: { streets: 'track', treeCover: 0.24, ground: SCRUB, fields: STUBBLE, fieldTones: GRAIN, extent: 300, built: REMNANT, fieldSize: [16, 27], farmed: 0.5 },
  },
  {
    id: 'roman-colony', name: 'The Roman Colony', from: -44, to: 267,
    tagline: 'Caesar’s refoundation: podiums, arches and marble',
    summary:
      'Julius Caesar founds a colony on the ruins in 44 BC and sends freed slaves and some old soldiers. Its first inscriptions are in Latin; within two centuries most are in Greek. ' +
      'Shops, law courts and temples are set round a paved forum among the old Greek buildings, and marble arrives by the shipload. ' +
      'The apostle Paul stays for a year and a half about AD 50. Hadrian gives an aqueduct 85 kilometres long.',
    traits: ['Temples on a podium', 'Vaults and brick-faced concrete', 'A forum ringed with shops', 'Baths and a covered hall for music'],
    materials: ['Poros and marble', 'Concrete faced with brick', 'Fresco', 'Mosaic'], color: 0xb0483e,
    env: { streets: 'paved', treeCover: 0.2, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 450, built: [...CITY, ...HARBOUR, ...HARBOUR_ROAD], fieldSize: [19, 30] },
  },
  {
    id: 'late-antique', name: 'Raids, Earthquakes and Basilicas', from: 267, to: 600,
    tagline: 'A Christian city inside a shorter wall',
    summary:
      'The Heruli raid Greece in 267, earthquakes strike in the 360s and 370s, and Alaric’s Goths come in 396. ' +
      'The town mends what it can and builds a shorter wall out of its own monuments. Temples close, and between 450 and 530 one of the longest churches in the empire goes up at the harbour. ' +
      'Plague comes in 542 and another great earthquake about 551. From the 580s Slavs settle in the Peloponnese; how many and how violently is still argued.',
    traits: ['Walls of reused stone', 'Timber-roofed basilicas', 'Marble shipped ready cut', 'Small baths'],
    materials: ['Spolia', 'Rubble and brick bands', 'Marble from Proconnesus', 'Mosaic'], color: 0x8b5a83,
    env: { streets: 'paved', treeCover: 0.24, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 400, built: [...LATE_CITY, ...HARBOUR, ...HARBOUR_ROAD], fieldSize: [17, 29], farmed: 0.8 },
  },
  {
    id: 'on-the-rock', name: 'The Town on the Rock', from: 600, to: 960,
    tagline: 'Dark centuries, thinly known',
    summary:
      'For three and a half centuries very little can be dated here. The empire holds the rock and the coast; Slav villages lie inland, and are slowly made its subjects and Christians. ' +
      'Corinth is the seat of a general and a bishop, but its forum is mostly graves, gardens and falling walls. ' +
      'The card for these years is short because the evidence is.',
    traits: ['Life behind the walls of the rock', 'Small chapels in great ruins', 'Few coins, few new buildings'],
    materials: ['Rubble', 'Reused marble', 'Mud mortar'], color: 0x64705f,
    env: { streets: 'track', treeCover: 0.36, ground: SCRUB, fields: STUBBLE, fieldTones: GRAIN, extent: 240, built: [...ROCK, ...REMNANT], fieldSize: [14, 24], farmed: 0.35 },
  },
  {
    id: 'middle-byzantine', name: 'Silk, Glass and Small Domes', from: 960, to: 1210,
    tagline: 'A Byzantine market town',
    summary:
      'With the seas safer after 961 the town fills again. Workshops for pots, glass and silk stand over the old forum, among houses with a well and an oven in the court. ' +
      'Churches are small, domed and carefully made, in stone framed with brick. ' +
      'In 1147 a fleet of the Norman king of Sicily sacks the town and carries off its silk workers. From 1204 a Greek lord, Leo Sgouros, holds the rock against the Crusaders.',
    traits: ['The cross-in-square church', 'Stone framed in brick', 'Court houses with sunken jars', 'Workshops in a crooked lane'],
    materials: ['Squared stone and brick', 'Spolia', 'Glazed bowls', 'Curved tiles'], color: 0xb5662f,
    env: { streets: 'track', treeCover: 0.28, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 360, built: [...FORUM_TOWN, ...ROCK], fieldSize: [16, 27], farmed: 0.75 },
  },
  {
    id: 'franks-despots', name: 'Franks and Despots', from: 1210, to: 1458,
    tagline: 'Pointed arches, and a long retreat',
    summary:
      'The Crusaders take the rock in 1210, and French lords rule from castles with Latin bishops and monks beside them. ' +
      'The lower town prospers until about 1312, when its Frankish quarter is badly damaged. ' +
      'The rock passes to a Florentine banker’s family in 1358, to the Greek despots of Mystras in 1395, to the Knights Hospitaller from 1397 to 1404, and in 1458 to the Ottoman sultan. Plague, raids and Albanian settlers change the countryside.',
    traits: ['A keep on the peak', 'A few pointed arches', 'Churches between two rites', 'Gate before gate'],
    materials: ['Rubble and tile', 'Poros', 'Spolia'], color: 0x5f6f8e,
    env: { streets: 'track', treeCover: 0.32, ground: LANE, fields: BARLEY, fieldTones: GRAIN, extent: 340, built: [...FORUM_TOWN, ...ROCK], fieldSize: [15, 26], farmed: 0.55 },
  },
  {
    id: 'ottoman', name: 'Under the Sultans', from: 1458, to: 1687,
    tagline: 'A garrison above, gardens below',
    summary:
      'Mehmed II takes the rock in 1458 and most of the Morea by 1460. A Muslim garrison and its families live in the castle, with mosques, baths and fountains. ' +
      'Christians keep their churches, low and without domes to be seen, and pay a poll tax as non-Muslims. ' +
      'The lower town is a scatter of houses in gardens and corn. A good deal of what is known comes from travellers such as Evliya Çelebi, in 1668.',
    traits: ['Domed mosques and baths', 'Fountains given for piety', 'Low churches', 'Houses in walled gardens'],
    materials: ['Rubble', 'Lead and tile', 'Timber and plaster', 'Spolia'], color: 0x3f7f72,
    env: { streets: 'track', treeCover: 0.3, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 330, built: [...OLD_TOWN, ...ROCK], fieldSize: [16, 27], farmed: 0.6 },
  },
  {
    id: 'venetian', name: 'The Lion of Saint Mark', from: 1687, to: 1715,
    tagline: 'Twenty-eight years of engineers',
    summary:
      'Venice conquers the Morea from 1685 and has Corinth by 1687. Muslims leave or are baptised, settlers are brought in, and everything is counted and mapped. ' +
      'Its engineers spend heavily on forts: Palamidi above Nafplio is built in 1711 to 1714. ' +
      'In 1715 an Ottoman army retakes the whole country in a hundred days or so. The rock falls that July after a short siege.',
    traits: ['Angled bastions', 'Barracks and naval stores', 'Mosques used as Catholic churches', 'A census and survey maps'],
    materials: ['Squared stone', 'Brick arches', 'Curved tiles'], color: 0xa33b4a,
    env: { streets: 'track', treeCover: 0.29, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 330, built: [...OLD_TOWN, ...ROCK], fieldSize: [16, 27], farmed: 0.6 },
  },
  {
    id: 'beys', name: 'Beys and Kapetans', from: 1715, to: 1821,
    tagline: 'Great estates and a failed rising',
    summary:
      'The Ottomans return, and large estates pass to a few Muslim families and Greek notables. Rich houses carry their upper rooms out over the street. ' +
      'In 1770 a rising encouraged by Russia fails, and Albanian troops plunder the country for nine years. ' +
      'More currants are grown for sale to England. European travellers come to draw the temple. Twelve of its columns stood in 1766; by 1795 there are seven, four of the others pulled down to make room for new buildings.',
    traits: ['Projecting upper rooms', 'The bey’s house and garden', 'Landlords’ farms', 'Khans for mule trains'],
    materials: ['Rubble', 'Timber frame and plaster', 'Curved tiles'], color: 0x9a7b2f,
    env: { streets: 'cobble', treeCover: 0.27, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 360, built: [...OLD_TOWN, ...ROCK], fieldSize: [16, 29], farmed: 0.7 },
  },
  {
    id: 'revolution', name: 'War and a New Kingdom', from: 1821, to: 1858,
    tagline: 'Straight streets on a burnt ground',
    summary:
      'War breaks out in 1821. The rock changes hands three times by October 1823, the town is burnt, and its Muslims are killed or driven out. ' +
      'Ioannis Kapodistrias governs the new state from 1828, mostly from Nafplio, until he is shot in 1831; French and Greek engineers rule streets across the ruins. ' +
      'A Bavarian prince arrives as king in 1833, and with him architects who bring the Greek temple front back to Greece.',
    traits: ['Town plans with squares', 'Barracks and schools first', 'The neoclassical front', 'Mosques turned to other uses'],
    materials: ['Rubble and stucco', 'Curved tiles', 'A little marble'], color: 0x4b78b0,
    env: { streets: 'track', treeCover: 0.23, ground: LANE, fields: BARLEY, fieldTones: MIXED, extent: 360, built: OLD_TOWN, fieldSize: [17, 30], farmed: 0.75 },
  },
  {
    id: 'currants', name: 'Currants, Rails and a Canal', from: 1858, to: 1922,
    tagline: 'A new town on the shore',
    summary:
      'An earthquake on 21 February 1858 destroys the old town, and a new one is laid out in squares by the sea. ' +
      'The plain is planted with currant vines for the puddings of England and, after 1878, the wine of France. The railway comes in 1885 and the canal opens in 1893, the year the price of currants collapses and the state goes bankrupt. ' +
      'Thousands leave for America. American archaeologists begin to dig the old city in 1896.',
    traits: ['Antefixes along every eave', 'Marble balconies', 'The market hall', 'Currant stores and drying grounds'],
    materials: ['Coloured stucco', 'Marble', 'Cast iron', 'Flat tiles from Marseilles'], color: 0x7d3b5e,
    env: { streets: 'macadam', treeCover: 0.16, ground: LANE, fields: mix(P.vineLeaf, P.terraRossa, 0.3), fieldTones: CURRANTS, extent: 460, built: [...NEW_TOWN, ...VILLAGE], fieldSize: [19, 32] },
  },
  {
    id: 'refugees-war', name: 'Refugees, Earthquake and War', from: 1922, to: 1950,
    tagline: 'Concrete corners and rows of small houses',
    summary:
      'Defeat in Asia Minor in 1922 brings some 1.2 million refugees to Greece, and the state builds streets of small houses for them. ' +
      'The earthquake of 22 April 1928 throws down the new town, and it is rebuilt low, with corners of reinforced concrete; a fire in 1933 burns five hundred wooden houses and shops. ' +
      'Italian and German troops hold the town from 1941 to 1944. A civil war follows, from 1946 to 1949.',
    traits: ['Refugee streets', 'Concrete frames after the earthquake', 'Schools of light and air', 'Summer cinemas'],
    materials: ['Reinforced concrete', 'Brick', 'Flat tiles', 'Terrazzo'], color: 0x5b6470,
    env: { streets: 'macadam', treeCover: 0.15, ground: LANE, fields: BARLEY, fieldTones: CURRANTS, extent: 470, built: [...NEW_TOWN, ...SUBURBS, ...VILLAGE], fieldSize: [19, 32] },
  },
  {
    id: 'flats', name: 'Flats for Land', from: 1950, to: 1981,
    tagline: 'The polykatoikia',
    summary:
      'Families leave the hills for the towns. An owner gives his plot to a builder and takes flats in return, and in thirty years whole streets of tiled houses become blocks of five or six floors. ' +
      'The state builds hotels, roads and schools in bare concrete, and officers rule the country from 1967 to 1974. ' +
      'On 24 February 1981, a few weeks after Greece joins the European Community, an earthquake in the Gulf kills about twenty people and destroys some eight thousand houses.',
    traits: ['Blocks of flats with full balconies', 'Awnings and roof aerials', 'State hotels', 'Orange groves on pumped water'],
    materials: ['Concrete frame and brick infill', 'Terrazzo and marble chips', 'Canvas', 'Aluminium'], color: 0xc77b3a,
    env: { streets: 'tarmac', treeCover: 0.14, ground: P.paving, fields: BARLEY, fieldTones: MODERN, extent: 480, built: [...NEW_TOWN, ...SUBURBS, ...VILLAGE], fieldSize: [19, 34] },
  },
  {
    id: 'today', name: 'Motorway, Crisis and After', from: 1981, to: 2025,
    tagline: 'European money, then none',
    summary:
      'European funds pay for roads, halls and new railways, and stricter rules make buildings safer against earthquakes. Holiday flats line the shore. ' +
      'The debt crisis that begins in 2009 and 2010 stops building almost at once: frames stand open and shops shut. ' +
      'The motorway to Patras is finished in 2017. Old neoclassical houses, once pulled down without a thought, are repaired as hotels.',
    traits: ['The motorway and the suburban line', 'Unfinished frames', 'Solar panels', 'Old houses restored'],
    materials: ['Reinforced concrete', 'Glass', 'Steel sheet', 'Solar glass'], color: 0x2f8f9d,
    env: { streets: 'tarmac', treeCover: 0.17, ground: P.paving, fields: BARLEY, fieldTones: MODERN, extent: 480, built: [...NEW_TOWN, ...SUBURBS, ...VILLAGE], fieldSize: [19, 34] },
  },
];
