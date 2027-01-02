import { P, type Era } from '@ah/kit';
import { trodden } from './town/villages';

/** How much of the ground between the houses of the walled city is trodden or paved, not grass. */
const WORN = 0.72;
/** The west suburb, a long street between two waters. */
const SUBURB: [number, number, number, number][] = [[-270, -210, 62, 0.55], [-270, -110, 72, 0.6], [-270, 90, 72, 0.6], [-270, 195, 62, 0.55]];

/**
 * The eras of a Jiangnan town. The boundaries are those of the lower Yangtze, not of the capital:
 * the Mongols took Suzhou and Hangzhou in 1275 and 1276, Zhu Yuanzhang took Suzhou in 1367, and the
 * Qing armies crossed the Yangtze in 1645.
 */
export const eras: Era[] = [
  {
    id: 'wu-yue',
    name: 'Wu and Yue',
    from: -600,
    to: -221,
    tagline: 'Pile houses in the paddies, and a walled royal city',
    summary:
      'The wet country round Lake Tai has grown rice and built houses raised on piles since the Neolithic. In the sixth century BC it is the kingdom of Wu, ' +
      'which by tradition founds a great walled city here in 514 BC, with land gates and water gates for the boats that are its carts. ' +
      'Yue conquers Wu in 473 BC and Chu conquers Yue in the fourth century. Walls are of rammed earth, halls stand on earth platforms, and ordinary houses are timber and thatch.',
    traits: ['Houses raised on piles (ganlan)', 'Rammed-earth walls and platforms', 'Gates by land and by water', 'Rice paddies and boats', 'Thatch and timber'],
    materials: ['Timber posts and piles', 'Rammed earth', 'Thatch and reed', 'Bamboo'],
    color: 0x7a8f5c,
    env: { streets: 'track', treeCover: 0.7, ground: P.earth, fields: P.meadow, extent: 130, fieldSize: [16, 24], farmed: 0.75, fieldStyle: { wander: 1, edge: 'ditch', edgeWidth: 1.4, furrows: 0.15, headland: 0 }, fieldTones: [0x86a552, 0x8ea49a, 0x7c9d4b, 0x93976a] },
  },
  {
    id: 'qin-han',
    name: 'Qin and Han',
    from: -221,
    to: 220,
    tagline: 'A commandery seat under one empire',
    summary:
      'Qin takes Wu in 222 BC, the year before the First Emperor unifies China, and makes the old capital of Wu the seat of Kuaiji commandery. Under the Han the empire builds in timber frames on ' +
      'platforms with walls of earth, roofs of grey fired tile with round end-tiles, and roofs still straight from ridge to eave. Almost nothing of it stands: ' +
      'what we know comes from pottery models of houses, towers, granaries and farmyards buried in tombs, and from carved and stamped tomb bricks.',
    traits: ['Straight tiled roofs with round end-tiles', 'Timber frames on earth platforms', 'Storeyed watchtowers', 'Walled markets with a drum tower', 'Tomb models of houses and farms'],
    materials: ['Rammed earth and mud plaster', 'Grey fired roof tile', 'Timber', 'Thatch for the poor'],
    color: 0x8f7a55,
    env: { streets: 'mud', treeCover: 0.55, ground: P.earth, fields: P.crop, extent: 330, built: [[-100, -130, 160, 0.5], [100, -130, 160, 0.5], [-100, 110, 160, 0.5], [100, 110, 160, 0.5], ...trodden(-221, 220)], fieldSize: [18, 28], farmed: 0.85, fieldStyle: { wander: 0.9, edge: 'ditch', edgeWidth: 1.3, furrows: 0.2, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x8ea49a, 0x90ae5c, 0xa39b66] },
  },
  {
    id: 'six-dynasties',
    name: 'The Six Dynasties',
    from: 220,
    to: 589,
    tagline: 'Refugees from the north, and the first Buddhist temples',
    summary:
      'When the Han falls, the south becomes a separate world: the Wu state of Sun Quan, then from 317 a line of southern courts at Jiankang (Nanjing) that take in ' +
      'northern aristocrats fleeing the wars. They clear and drain the Jiangnan plain and make it rich. Buddhism, which reached China from India along the Silk Road, ' +
      'takes hold; houses are given to be temples, timber pagodas rise over them, and under Emperor Wu of Liang (502 to 549) the south is full of monasteries. Roof eaves begin to curve.',
    traits: ['Houses given to the Buddha as temples', 'Square timber pagodas', 'The first gardens of scholars and aristocrats', 'Roof lines beginning to curve', 'Drainage of the lake plain'],
    materials: ['Timber frames', 'Grey tile', 'Earth and plaster', 'Lacquer and pigment for temples'],
    color: 0x9c6e4f,
    env: { streets: 'mud', treeCover: 0.5, ground: P.earth, fields: P.crop, extent: 450, built: [[-100, -130, 165, 0.55], [100, -130, 165, 0.55], [-100, 110, 165, 0.55], [100, 110, 165, 0.55], ...trodden(220, 589)], fieldSize: [18, 30], fieldStyle: { wander: 0.8, edge: 'ditch', edgeWidth: 1.5, furrows: 0.2, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a] },
  },
  {
    id: 'sui-tang',
    name: 'Sui and Tang',
    from: 589,
    to: 907,
    tagline: 'The Grand Canal and a city of walled wards',
    summary:
      'The Sui reunite China in 589 and in 610 cut the southern section of the Grand Canal, through this town to Hangzhou: from now on the grain and silk of Jiangnan feed the north by water. ' +
      'Tang cities are divided into walled wards whose gates shut at the evening drum, with trade kept to official markets. Halls are low and broad under deep eaves on large, simple brackets. ' +
      'In 845 the Huichang suppression closes and wrecks most Buddhist monasteries, until the next emperor allows them back from 846.',
    traits: ['The Grand Canal', 'Walled wards and official markets', 'Large simple brackets and deep eaves', 'Low roof pitch', 'Square brick pagodas', 'Timber bridges with red railings'],
    materials: ['Timber painted red-brown', 'White plaster walls', 'Grey tile', 'Brick for pagodas'],
    color: 0xb0543c,
    env: { streets: 'mud', treeCover: 0.4, ground: P.gravel, fields: P.crop, extent: 620, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, ...trodden(589, 907)], fieldSize: [26, 44], fieldStyle: { wander: 0.5, edge: 'ditch', edgeWidth: 2, furrows: 0.2, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a] },
  },
  {
    id: 'song',
    name: 'Wuyue and Song',
    from: 907,
    to: 1276,
    tagline: 'Streets of shops, stone bridges and the Pingjiang map',
    summary:
      'The kingdom of Wuyue (907 to 978) keeps the region at peace, faces the town wall in brick and builds octagonal brick pagodas. Under the Song the ward walls disappear: shops open straight onto streets ' +
      'and canals, and from 1127, with the court soon settled at Hangzhou, Jiangnan is the centre of China. The Jin army burns the city in 1130; rebuilt, it is engraved on stone in 1229 as the Pingjiang map, ' +
      'streets and canals side by side. Roofs grow steeper with strongly upswept corners, and the official building manual, the Yingzao Fashi, is printed in 1103.',
    traits: ['Streets of open shops instead of walled wards', 'Canals beside streets in a double grid', 'Upswept roof corners and slender brackets', 'Lattice doors and windows', 'Stone beam and arch bridges', 'Octagonal pagodas of brick with timber eaves'],
    materials: ['Timber', 'Grey brick and tile', 'Purplish Wukang stone', 'Lime plaster'],
    color: 0x5f8a7a,
    env: { streets: 'paved', treeCover: 0.3, ground: P.cobble, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, ...trodden(907, 1276)], fieldSize: [16, 34], fieldStyle: { wander: 0.45, edge: 'balk', edgeWidth: 0.9, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a, 0xb3a763] },
  },
  {
    id: 'yuan',
    name: 'Yuan',
    from: 1276,
    to: 1368,
    tagline: 'Mongol rule, and walls pulled down',
    summary:
      'The Mongols take Jiangnan in 1275 and 1276 and order the walls of its cities slighted. The cities themselves go on: Marco Polo describes Suzhou as a great silk town full of bridges. ' +
      'Drama flourishes on temple stages. In the rebellions of the 1350s the walls go up again, and from 1356 to 1367 the rebel king Zhang Shicheng rules from this city until Zhu Yuanzhang takes it.',
    traits: ['Town walls slighted, then rebuilt', 'Temple stages for drama', 'Painters and scholars withdraw into gardens', 'Trade by canal and sea'],
    materials: ['Timber', 'Brick', 'Grey tile', 'Wukang stone'],
    color: 0x6b6f8f,
    env: { streets: 'paved', treeCover: 0.3, ground: P.cobble, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, ...trodden(1276, 1368)], fieldSize: [16, 34], fieldStyle: { wander: 0.5, edge: 'balk', edgeWidth: 0.9, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a, 0x9a9566] },
  },
  {
    id: 'ming',
    name: 'Ming',
    from: 1368,
    to: 1645,
    tagline: 'White walls, black tiles and scholars’ gardens',
    summary:
      'The first Ming emperor punishes the city that held out against him, then fixes by law in the 1390s how many bays, what roof and what decoration each rank may have. ' +
      'Jiangnan grows rich on silk and cotton, and its scholar-officials spend it behind blank white walls: on halls, carved gates and gardens of rock, water and pavilions. ' +
      'Brick becomes the ordinary walling, gable walls rise above the roofs as fire breaks, and bracket sets shrink to ornament.',
    traits: ['Whitewashed brick walls and dark grey tiles', 'Gable walls rising above the roof', 'Houses round small skywells', 'Scholars’ gardens', 'Sumptuary limits on bays, roofs and colour', 'Brackets reduced to a decorative band'],
    materials: ['Grey brick, lime-washed', 'Small dark grey tiles', 'Timber, oiled or lacquered dark', 'Lake Tai rock', 'Grey limestone'],
    color: 0x3f4a5c,
    env: { streets: 'paved', treeCover: 0.25, ground: P.cobble, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, ...trodden(1368, 1645)], fieldSize: [14, 32], fieldStyle: { wander: 0.45, edge: 'balk', edgeWidth: 0.8, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a, 0x9db067] },
  },
  {
    id: 'qing',
    name: 'Qing',
    from: 1645,
    to: 1850,
    tagline: 'Silk, guild halls and carved brick',
    summary:
      'The Manchu conquest of 1645 is violent in Jiangnan, but under the Kangxi and Qianlong emperors, both of whom visit the city on their southern tours, it is again the richest in China. ' +
      'Guild halls of merchants from other provinces, pawnshops, academies and the imperial weaving bureau fill the town; gardens are bought, enlarged and renamed. ' +
      'Building is the Ming manner made denser and more ornate, with carved brick gate-towers and granite for bridges and steps.',
    traits: ['Carved brick gate-towers inside the courts', 'Guild halls with stages', 'Pawnshops like keeps', 'High granite arch bridges', 'Teahouses and storytelling'],
    materials: ['Grey brick and whitewash', 'Granite from the hills west of the city', 'Dark timber', 'Grey tile', 'Ochre wash for temples'],
    color: 0x7a5c8f,
    env: { streets: 'paved', treeCover: 0.22, ground: P.cobble, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, ...trodden(1645, 1850)], fieldSize: [13, 30], fieldStyle: { wander: 0.45, edge: 'balk', edgeWidth: 0.8, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a, 0xa8ad62] },
  },
  {
    id: 'late-qing',
    name: 'Taiping War and Treaty Ports',
    from: 1850,
    to: 1912,
    tagline: 'A city burnt, then Shanghai next door',
    summary:
      'The Taiping armies take the city in June 1860 and hold it until December 1863; fighting and fire destroy much of it and the countryside loses most of its people. ' +
      'Rebuilding is plainer and cheaper. Meanwhile Shanghai, opened as a treaty port in 1843, grows into the largest city in China, and its foreign buildings, steam launches and money ' +
      'come up the canals. The town itself is opened to foreign trade in 1896, and the railway from Shanghai arrives in 1906.',
    traits: ['Ruins and rebuilding after 1863', 'Plainer houses and temples', 'Western brick and glass appear', 'Steam launches and customs houses', 'Mission schools', 'The railway'],
    materials: ['Grey brick and whitewash', 'Red brick from Shanghai', 'Window glass', 'Corrugated iron', 'Timber'],
    color: 0x8f4a3c,
    env: { streets: 'paved', treeCover: 0.28, ground: P.cobble, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, [-60, -330, 90], ...trodden(1850, 1912)], fieldSize: [13, 30], fieldStyle: { wander: 0.5, edge: 'balk', edgeWidth: 0.9, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x93976a, 0x8ea49a] },
  },
  {
    id: 'republic',
    name: 'The Republic',
    from: 1912,
    to: 1949,
    tagline: 'Wide streets, lane houses and war',
    summary:
      'After 1912 the town widens main streets for rickshaws and buses, cuts new gates in its wall and builds banks, cinemas and lane houses in the Shanghai manner. Architects trained abroad ' +
      'try to give concrete buildings Chinese roofs, while factories and mills go up by the railway. Japanese aircraft bomb the town in 1937 and it is occupied from November 1937 to 1945; civil war follows until 1949.',
    traits: ['Shikumen lane houses', 'Concrete under a Chinese roof', 'Art Deco cinemas and shopfronts', 'Steam filatures and mills by the railway', 'Straw shanties of migrant workers'],
    materials: ['Red and grey brick', 'Reinforced concrete', 'Cement render', 'Steel windows', 'Glass'],
    color: 0x4a6f8f,
    env: { streets: 'macadam', treeCover: 0.22, ground: P.paving, fields: P.crop, extent: 900, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, [-160, -330, 110], [60, -330, 120], ...trodden(1912, 1949)], fieldSize: [14, 30], fieldStyle: { wander: 0.45, edge: 'balk', edgeWidth: 0.8, furrows: 0.25, headland: 0 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a, 0xb3a763] },
  },
  {
    id: 'mao',
    name: 'The Mao Era',
    from: 1949,
    to: 1978,
    tagline: 'Work units, workers’ villages and a wall pulled down',
    summary:
      'In the 1950s the People’s Republic takes factories, shops and most rented houses into public hands; old houses are shared among many families and the work unit provides housing, canteens and schools. ' +
      'Soviet planning shapes the 1950s, and the “big roof” is condemned as waste in 1955. The town wall is pulled down from 1958 and many canals are filled for roads. ' +
      'From 1966 the Cultural Revolution closes temples and damages carved and painted work across the town.',
    traits: ['Workers’ new villages of three-storey blocks', 'Factories with north-light sheds', 'Brick blocks with gallery access', 'Slogans on walls', 'Courtyard houses divided among families', 'The town wall demolished'],
    materials: ['Grey and red brick', 'Precast concrete', 'Cement render', 'Steel windows', 'Asbestos-cement sheet'],
    color: 0xa63a32,
    env: { streets: 'macadam', treeCover: 0.18, ground: P.paving, fields: P.crop, extent: 950, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, [-170, -380, 150, 0.5], [0, -400, 150, 0.5], [170, -390, 150, 0.5], ...trodden(1949, 1978)], fieldSize: [20, 90], fieldStyle: { wander: 0.06, edge: 'ditch', edgeWidth: 1.1, furrows: 0.35, headland: 2 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x8ea49a] },
  },
  {
    id: 'reform',
    name: 'Reform and Opening',
    from: 1978,
    to: 2000,
    tagline: 'White tile, blue glass and township factories',
    summary:
      'After 1978 land goes back to households and southern Jiangsu grows rich on township and village factories. Farmers build new houses of two and then three storeys; towns build in white ceramic tile ' +
      'and blue mirror glass. The old gardens and temples reopen and are repaired for tourists, and in 1994 an industrial park planned with Singapore begins east of the old city.',
    traits: ['White tile and blue glass', 'Township and village factories', 'Farmers’ new houses', 'Gardens and temples reopened', 'An industrial park on the paddies'],
    materials: ['White ceramic tile', 'Blue reflective glass', 'Concrete frame', 'Aluminium windows', 'Steel roof sheet'],
    color: 0x3c8fa6,
    env: { streets: 'tarmac', treeCover: 0.2, ground: P.paving, fields: P.crop, extent: 950, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, [-170, -400, 180, 0.5], [0, -430, 180, 0.5], [170, -400, 180, 0.5], [330, -200, 130], [500, -270, 120], ...trodden(1978, 2000)], fieldSize: [18, 80], fieldStyle: { wander: 0.1, edge: 'ditch', edgeWidth: 1, furrows: 0.3, headland: 2 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0xb3a763, 0x8ea49a] },
  },
  {
    id: 'contemporary',
    name: 'Contemporary',
    from: 2000,
    to: 2025,
    tagline: 'The tower city and the restored old town',
    summary:
      'In twenty years the town becomes a city of towers in gated compounds, ringed by expressways, with a new district on the drained paddies and a high-speed station far to the north. ' +
      'The old city inside the moat is kept low by planning rules: its streets are restored, its houses turned into hotels and cafés, and a stretch of wall is rebuilt. ' +
      'New public buildings speak a “new Chinese style” of white walls, grey stone lines and abstracted roofs.',
    traits: ['Residential towers in gated compounds', 'Malls and LED screens', 'A high-speed railway station', '“New Chinese style” white walls and grey lines', 'Restored historic streets'],
    materials: ['Reinforced concrete', 'Glass curtain walls', 'Grey stone cladding', 'Aluminium', 'Steel'],
    color: 0x4f9bb0,
    env: { streets: 'tarmac', treeCover: 0.26, ground: P.paving, fields: P.crop, extent: 950, built: [[-100, -130, 170, WORN], [100, -130, 170, WORN], [-100, 110, 170, WORN], [100, 110, 170, WORN], ...SUBURB, [-170, -420, 190, 0.5], [0, -470, 200, 0.5], [170, -430, 200, 0.5], [340, -200, 170, 0.35], [500, -250, 210, 0.35], [620, -180, 180, 0.35], [350, 90, 160, 0.35], [540, 110, 190, 0.35], ...trodden(2000, 2025)], fieldSize: [26, 96], fieldStyle: { wander: 0.05, edge: 'ditch', edgeWidth: 1.2, furrows: 0.35, headland: 3 }, fieldTones: [0x86a552, 0x7c9d4b, 0x90ae5c, 0x759648, 0x9db067, 0xb3a763] },
  },
];
