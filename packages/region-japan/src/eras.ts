import { P, type Era } from '@ah/kit';

/*
 * Where the ground is built on and how bare it is: [x, z, radius, how much is trodden]. Without these circles the lots of
 * the town would be meadow. The old settlement by the highway; the castle town; what the railway and the motor roads add.
 */
type Built = NonNullable<Era['env']['built']>;
const VILLAGE: Built = [[8, 80, 62, 0.35]];
const OLD_TOWN: Built = [[8, 80, 60, 0.4], [88, 82, 48, 0.55]];
const WARDS: [number, number, number][] = [
  ...[-196, -150, -104, -58, -12, 34, 80].map((x): [number, number, number] => [x, -112, 40]),
  ...[-190, -144, -98, -52, -6, 40, 86, 132, 178].map((x): [number, number, number] => [x, -45, 28]),
  ...[-150, -196, -242, -288].flatMap((z): [number, number, number][] => [[88, z, 32], [138, z, 34], [184, z, 36]]), [140, -104, 36], [184, -104, 36],
];
const CASTLE_TOWN = (wear: number): Built => [...WARDS.map(([x, z, r]): Built[number] => [x, z, r, wear]), ...[-70, -25, 24].map((x): Built[number] => [x, -205, 40, wear * 0.5]), [88, 60, 30, wear * 0.8], [88, 102, 30, wear * 0.8], [8, 80, 50, 0.3]];
const STATION: Built = [-300, -250, -200, -150, -100, -50].map((z) => [262, z, 36, 0.8]);
const SUBURBS: Built = [[345, -60, 60, 0.45], [430, -80, 60, 0.4], [350, -230, 60, 0.45], [430, -250, 60, 0.45], [350, -310, 50, 0.45], [430, -310, 50, 0.45], [190, 54, 50, 0.5], [88, 140, 40, 0.5], [505, -180, 60, 0.6]];
/** Lots of beaten earth, with a few beds behind the houses; few footpaths show in a town where every house is on a street. */
const LOTS: NonNullable<Era['env']['groundStyle']> = { plots: ['yard', 'yard', 'yard', 'kitchen'], reach: 5, verge: 0.3, paths: 0.5, bounds: 0.35, wear: 0.9 };
const PAVED: NonNullable<Era['env']['groundStyle']> = { plots: ['paved', 'yard', 'paved', 'lawn'], reach: 5, verge: 0.15, paths: 0.6, bounds: 0.5, wear: 1 };

/**
 * The eras of a castle town of Omi (Shiga), on the east shore of Lake Biwa. The boundaries are the
 * usual ones of the Kinai and its neighbours, where dates of the early periods are still argued over:
 * the Yayoi begins centuries before 300 BC in the west of Japan, and the Kofun is taken here from the
 * first great keyhole tombs in the middle of the third century. The Edo period is divided at 1720,
 * when the shogunate begins to encourage tiled roofs and the town takes the look it keeps until 1868.
 */
export const eras: Era[] = [
  {
    id: 'yayoi',
    name: 'Yayoi',
    from: -300,
    to: 250,
    tagline: 'Rice, pit houses and granaries on stilts',
    summary:
      'Rice growing, bronze and iron, brought from the Korean peninsula to Kyushu some centuries earlier, are by now settled on the flat shore of the lake. People live in pit houses, sunk into the ground under a thatched roof, ' +
      'and keep the harvest in granaries raised on posts. Large villages ring themselves with ditches, several deep at Shimonogo, where radiocarbon dates the digging to about the second century BC. ' +
      'By the first and second centuries AD great halls on posts stand apart from the houses, as at the Ise site in Omi, and bronze bells are buried on the hillsides.',
    traits: ['Pit houses with thatch almost to the ground', 'Raised granaries with rat guards', 'Villages ringed with ditches', 'Small banked paddies', 'Bronze bells (dotaku)'],
    materials: ['Round timber posts set in the ground', 'Reed and miscanthus thatch', 'Earth', 'Split boards'],
    color: 0x8a9a55,
    env: { streets: 'track', treeCover: 0.72, ground: P.earth, fields: P.paddyGreen, extent: 90, built: VILLAGE, groundStyle: { verge: 0.15, paths: 0.5 }, fieldSize: [10, 14], farmed: 0.35 },
  },
  {
    id: 'kofun',
    name: 'Kofun',
    from: 250,
    to: 538,
    tagline: 'Keyhole tombs and moated chiefs',
    summary:
      'Chiefs allied with the Yamato court, in what is now Nara, are buried under mounds shaped like a keyhole, faced in stone and ringed with clay cylinders and figures (haniwa). The largest in Omi, at Azuchi, is usually given as 134 metres long and dates from about the middle of the fourth century. ' +
      'Immigrants from the Korean peninsula bring stoneware kilns, horses, new ironworking and the clay cooking stove. ' +
      'Houses are still sunk in the ground and halls still thatched: what we know of the halls comes from house-shaped haniwa and from post-holes.',
    traits: ['Keyhole-shaped burial mounds', 'Haniwa in rows', 'Moated residences of chiefs', 'Clay stoves against the house wall', 'Grey stoneware (Sue ware)'],
    materials: ['Earth and river stones', 'Haniwa clay', 'Timber posts set in the ground', 'Thatch'],
    color: 0xb0744c,
    env: { streets: 'track', treeCover: 0.6, ground: P.earth, fields: P.paddyGreen, extent: 100, built: VILLAGE, groundStyle: { verge: 0.15, paths: 0.5 }, fieldSize: [12, 16], farmed: 0.5 },
  },
  {
    id: 'asuka-nara',
    name: 'Asuka and Nara',
    from: 538,
    to: 794,
    tagline: 'Buddhism, tiled roofs and a state on the Chinese model',
    summary:
      'Buddhism arrives from the Korean kingdom of Paekche in the mid sixth century, and with it stone bases, bracket sets, vermilion paint and the first tiled roofs. The court itself sits beside this lake, at Otsu, from 667 to 672. ' +
      'It copies the Chinese state: provinces and districts with tiled offices, a tax in rice, straight roads with post stations, and fields laid out in a square grid (jori) that can still be traced on the plain. ' +
      'Everyone below the offices and temples goes on living under thatch and boards.',
    traits: ['Pagoda and golden hall inside a cloister', 'Vermilion posts, white walls, green window bars', 'Offices round a court on an axis', 'Straight state roads and bridges', 'A square grid of fields'],
    materials: ['Fired grey roof tile', 'Cypress', 'Vermilion paint and white plaster', 'Rammed earth and stone bases', 'Thatch and board for most people'],
    color: 0xc7512f,
    env: { streets: 'mud', treeCover: 0.48, ground: P.earth, fields: P.paddyGreen, extent: 130, built: OLD_TOWN, groundStyle: { verge: 0.12 }, fieldSize: [20, 22] },
  },
  {
    id: 'heian',
    name: 'Heian',
    from: 794,
    to: 1185,
    tagline: 'Bark roofs, raised floors and gardens with ponds',
    summary:
      'The capital moves to Kyoto, some 60 kilometres away by road and lake, in 794. The continental manner is made over: roofs of cypress bark instead of tile, plain timber instead of paint, raised board floors, verandas, and a second set of rafters hidden above the visible ones, which lets the eaves run low and deep. ' +
      'Nobles live in halls open to a garden with a pond. The provincial office falls out of use about the end of the tenth century as land passes to private estates of nobles and temples, ' +
      'above all to Enryaku-ji on Mount Hiei across the lake.',
    traits: ['Cypress-bark roofs', 'Raised floors and verandas', 'Shinden mansions round a pond', 'Temples in the hills', 'Shrine halls with a long front slope'],
    materials: ['Unpainted cypress', 'Cypress bark', 'White plaster', 'Boards and thatch for houses'],
    color: 0x7f6aa0,
    env: { streets: 'mud', treeCover: 0.46, ground: P.earth, fields: P.paddyGreen, extent: 120, built: OLD_TOWN, groundStyle: { verge: 0.12 }, fieldSize: [20, 22] },
  },
  {
    id: 'kamakura',
    name: 'Kamakura',
    from: 1185,
    to: 1336,
    tagline: 'Warriors, markets and the main halls of Omi',
    summary:
      'Warriors govern from Kamakura, and the Sasaki family holds Omi as its constables. Warriors live behind ditches and plank walls in thatched halls; markets are held on a few fixed days a month, in open stalls like those in the picture scroll of the monk Ippen (1299). ' +
      'Rich hill temples build main halls that join a hall for worshippers to the sanctuary under one bark roof: Omi still has a remarkable number. ' +
      'New building manners come from Song China, one for the rebuilding of Todai-ji after 1181, one with Zen.',
    traits: ['Temple main halls in the Japanese manner (wayo)', 'Three-storey pagodas', 'Warriors’ houses with gate and ditch', 'Markets on fixed days', 'Shrines and temples in one precinct'],
    materials: ['Cypress and zelkova', 'Cypress bark', 'Thatch', 'Boards weighted with stones'],
    color: 0x5b7fa0,
    env: { streets: 'mud', treeCover: 0.42, ground: P.earth, fields: P.paddyGreen, extent: 135, built: OLD_TOWN, groundStyle: { verge: 0.12 }, fieldSize: [20, 22] },
  },
  {
    id: 'muromachi',
    name: 'Muromachi and the Warring States',
    from: 1336,
    to: 1568,
    tagline: 'Self-governing villages and castles on the hilltops',
    summary:
      'The shoguns sit in Kyoto and lose control in the wars from 1467. In Omi villages govern themselves, with their own rules, gates and moats, and pack-traders cross the passes; hill forts of earth and timber become permanent castles, and Kannonji has long stone walls by the middle of the sixteenth century. ' +
      'Indoors the house changes for good: mats wall to wall, sliding paper screens, an alcove for a picture. That is the shoin, the ancestor of the Japanese room. ' +
      'A market below Kannonji is named in 1549 as a free market (rakuichi), the earliest mention known.',
    traits: ['Shoin rooms with tatami, alcove and shelves', 'Dry gardens of raked gravel and rock', 'Village moats and gates', 'Mountain castles', 'Town houses with board roofs and stones'],
    materials: ['Planed timber and paper', 'Tatami', 'Earth plaster', 'Boards, stones and thatch', 'Earthworks and rough stone'],
    color: 0x6f8a6a,
    env: { streets: 'mud', treeCover: 0.4, ground: P.earth, fields: P.paddyGreen, extent: 150, built: OLD_TOWN, groundStyle: { verge: 0.12 }, fieldSize: [18, 22] },
  },
  {
    id: 'momoyama',
    name: 'Azuchi-Momoyama',
    from: 1568,
    to: 1603,
    tagline: 'Guns, stone walls and the first great keeps',
    summary:
      'Oda Nobunaga marches through Omi in 1568. He burns Enryaku-ji and the shrine at its foot in 1571, destroys the Azai at Odani in 1573, and from 1576 builds Azuchi on this shore, with stone walls and a tall gilded keep that is burnt in 1582. ' +
      'His successor Hideyoshi unites the country, and the battle of Sekigahara in 1600, just over the pass, gives it to Tokugawa Ieyasu. ' +
      'Castles, guns made at Kunitomo, gold leaf and bold carving are the mark of these thirty-five years.',
    traits: ['Tall stone walls laid without mortar', 'Keeps with tiled gables', 'Undulating karahafu gables and carving', 'Matchlock guns', 'New castle towns with free markets'],
    materials: ['Unhewn stone', 'Grey tile, some gilded', 'White plaster and black boards', 'Lacquer and gold leaf'],
    color: 0xc79a34,
    env: { streets: 'mud', treeCover: 0.34, ground: P.earth, fields: P.paddyGreen, extent: 160, built: OLD_TOWN, groundStyle: { verge: 0.12 }, fieldSize: [18, 22] },
  },
  {
    id: 'early-edo',
    name: 'Early Edo',
    from: 1603,
    to: 1720,
    tagline: 'A castle and a town laid out new',
    summary:
      'After Sekigahara a trusted lord is given the shore, and from about 1603 a castle and a town are laid out together and largely finished by 1622: a keep on the hill, three rings of moat, a river banked and straightened, samurai inside, merchants by street and trade, temples in a row, foot soldiers on the edge. ' +
      'There is no town wall. Fronts are narrow and plots deep, houses low and mostly roofed with boards or thatch, and rules fix what each rank may build. ' +
      'The highway fills with lords travelling to Edo, bound by law to go every other year from 1635.',
    traits: ['A keep, stone walls and moats', 'A town divided by rank', 'Staggered streets and guarded gates', 'Low machiya with lattice fronts', 'Post-town inns and stroll gardens'],
    materials: ['Fitted stone', 'White plaster', 'Grey tile for castle, temples and rich houses', 'Boards and thatch in the streets', 'Lattice of dark timber'],
    color: 0x3f5f86,
    env: { streets: 'mud', treeCover: 0.28, ground: P.gravel, fields: P.paddyGreen, extent: 210, built: CASTLE_TOWN(0.9), groundStyle: LOTS, fieldSize: [20, 24] },
  },
  {
    id: 'late-edo',
    name: 'Late Edo',
    from: 1720,
    to: 1868,
    tagline: 'Tiled streets, storehouses and Omi merchants',
    summary:
      'A light interlocking tile, by tradition the invention of a tiler of Otsu in 1674, makes a tiled roof possible on an ordinary timber house, and from the 1720s the shogunate encourages tile against fire. Street by street the town turns grey. ' +
      'Merchants of Omi trade all over Japan and keep plain-fronted head houses at home with white storehouses behind. ' +
      'Townspeople pay for festival floats, playhouses and temple gates; the domain opens a school in 1799; famine, debt and the arrival of foreign ships end the quiet.',
    traits: ['Light pantiles (sangawara) on town houses', 'Plastered storehouses', 'Low upper storeys with slotted windows', 'Festival floats and playhouses', 'Schools for samurai and commoners'],
    materials: ['Grey pantiles', 'White and black lime plaster', 'Red-brown stained lattice', 'Reed thatch on farmhouses'],
    color: 0x4a5a6e,
    env: { streets: 'mud', treeCover: 0.26, ground: P.gravel, fields: P.paddyGreen, extent: 225, built: CASTLE_TOWN(0.95), groundStyle: LOTS, fieldSize: [20, 24] },
  },
  {
    id: 'meiji',
    name: 'Meiji',
    from: 1868,
    to: 1912,
    tagline: 'The castle sold, the railway and the West in timber',
    summary:
      'The new government separates Shinto from Buddhism in 1868, abolishes the domains in 1871 and disposes of the castles from 1873: the palace and most turrets go, the keep is spared in 1878. ' +
      'Local carpenters build schools and offices that imitate Western ones in timber and plaster (giyofu). Steamers meet trains at the lake from the 1880s, until the line along the shore is finished in 1889. ' +
      'Red brick, glass, silk filatures and national banks follow; an earthquake wrecks villages to the north in 1909.',
    traits: ['Pseudo-Western carpentry', 'Railway stations and steamers', 'Red brick mills', 'Window glass', 'Town houses with a full upper storey', 'Buddhist buildings cleared from shrines'],
    materials: ['Timber', 'Painted boards and plaster', 'Red brick', 'Window glass', 'Grey tile'],
    color: 0xa24a3c,
    env: { streets: 'macadam', treeCover: 0.25, ground: P.gravel, fields: P.paddyGreen, extent: 250, built: [...CASTLE_TOWN(0.95), ...STATION], groundStyle: LOTS, fieldSize: [20, 24] },
  },
  {
    id: 'taisho-showa',
    name: 'Taisho and Pre-war Showa',
    from: 1912,
    to: 1945,
    tagline: 'Banks, cinemas and an American architect',
    summary:
      'Rayon and cotton mills bring thousands of young women to dormitories round the lake. Concrete arrives with banks, a department store (Hikone’s, in 1933, was the first in the prefecture) and halls faced in scratched tile. William Merrell Vories, who came to Omihachiman to teach English in 1905, designs houses, schools and post offices. ' +
      'The war takes the temple bells and the iron railings. In 1945 the towns of Omi are bombed and strafed but not burnt out as more than sixty other Japanese cities were; ' +
      'houses are pulled down for firebreaks in July, until the surrender stops it.',
    traits: ['Reinforced-concrete banks and halls', 'Mills with dormitories', 'Cinemas and department stores', 'Houses and schools by Vories', 'Firebreaks and metal collection in the war'],
    materials: ['Reinforced concrete', 'Scratched brown tile', 'Stucco', 'Steel windows', 'Timber and grey tile'],
    color: 0x3e7f86,
    env: { streets: 'macadam', treeCover: 0.23, ground: P.paving, fields: P.paddyGreen, extent: 285, built: [...CASTLE_TOWN(0.95), ...STATION], groundStyle: LOTS, fieldSize: [20, 24] },
  },
  {
    id: 'postwar',
    name: 'Occupation and High Growth',
    from: 1945,
    to: 1973,
    tagline: 'Danchi, arcades and the Shinkansen',
    summary:
      'Land reform lets most tenants buy the fields they work. The Building Standards Act of 1950 sets rules for structure and fire, and from the late 1950s much is built anew: concrete flats with a dining-kitchen, fireproof shopping streets, schools of one standard plan. ' +
      'In 1963 the first length of the country’s first expressway opens from Ritto in Shiga; in 1964 it is carried on past this town, and the Shinkansen crosses the plain. Factories stand in the rice fields. ' +
      'Old houses hide their fronts behind mortar and sheet metal; many are simply replaced.',
    traits: ['Danchi: concrete flats in rows', 'Covered shopping arcades', 'Standard concrete schools', 'Factories among the paddies', 'Sheet metal over thatch', 'The Shinkansen viaduct'],
    materials: ['Reinforced concrete', 'Cement mortar on timber', 'Corrugated and folded sheet metal', 'Aluminium windows', 'Steel frame'],
    color: 0xc45a3a,
    env: { streets: 'tarmac', treeCover: 0.2, ground: P.paving, fields: P.paddyGreen, extent: 380, built: [...CASTLE_TOWN(1), ...STATION], groundStyle: PAVED, fieldSize: [22, 28] },
  },
  {
    id: 'bubble',
    name: 'Stable Growth and the Bubble',
    from: 1973,
    to: 1991,
    tagline: 'New suburbs, blue tiles and a tower by the lake',
    summary:
      'After the oil crisis of 1973 growth slows, but the town goes on spreading. Estates of small detached houses spread over former paddies, the fields that remain are joined into large rectangles with concrete ditches, and most families have a car. ' +
      'New earthquake rules take effect in 1981. In the late 1980s land prices and lending soar, and culture halls, resort hotels and marble lobbies are built. ' +
      'At the same time the castle’s palace is rebuilt as a museum (1987) and townspeople save an old black-walled bank (1989).',
    traits: ['Prefabricated and mortar-faced houses', 'Consolidated fields', 'Culture halls and pachinko parlours', 'Resort hotels', 'The first restorations of old streets'],
    materials: ['Glazed blue and brown roof tiles', 'Mortar and factory-made siding', 'Ceramic wall tile', 'Exposed concrete', 'Mirror glass'],
    color: 0xb06aa8,
    env: { streets: 'tarmac', treeCover: 0.21, ground: P.paving, fields: P.paddyGreen, extent: 450, built: [...CASTLE_TOWN(1), ...STATION, ...SUBURBS], groundStyle: PAVED, fieldSize: [30, 60] },
  },
  {
    id: 'heisei',
    name: 'After the Bubble',
    from: 1991,
    to: 2025,
    tagline: 'Malls, shutters and saved streets',
    summary:
      'Land prices fall from 1991 and the population of Japan begins to fall about 2008, though a few towns of southern Shiga, within reach of Kyoto and Osaka by train, go on growing. Trade moves to malls on the ring road; many shutters in the arcade stay down, and some schools and farmhouses fall empty. ' +
      'What is left of the old town is put to new use: machiya become cafés and guesthouses, a street is rebuilt in the Edo manner, and new public buildings show timber again. ' +
      'After the Kobe earthquake of 1995 and that of 2011 much money goes into making buildings safe.',
    traits: ['Shopping centres and car parks', 'Shuttered arcades', 'Machiya as cafés and guesthouses', 'Seismic bracing', 'Timber screens on public buildings', 'Solar panels on former paddies'],
    materials: ['Steel frame and glass', 'Fibre-cement siding', 'Engineered timber', 'Restored plaster and lattice', 'Solar panels'],
    color: 0x4f98a8,
    env: { streets: 'tarmac', treeCover: 0.25, ground: P.paving, fields: P.paddyGreen, extent: 500, built: [...CASTLE_TOWN(1), ...STATION, ...SUBURBS], groundStyle: PAVED, fieldSize: [30, 60] },
  },
];
