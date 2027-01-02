import { P, type Era, mix } from '@ah/kit';

export const eras: Era[] = [
  {
    id: 'lenapehoking',
    name: 'Lenapehoking',
    from: 1000,
    to: 1630,
    tagline: 'Bark houses on the river terraces',
    summary:
      'The valley is part of the homeland of the Lenape, which their descendants call Lenapehoking. They live in small unwalled hamlets on the ' +
      'terraces above the river, moving with the seasons between fishing places, gardens and hunting camps. Houses are frames of bent saplings ' +
      'covered with sheets of bark: round or oval wigwams for one family, longer houses for several related families. Nothing is built to outlast ' +
      'its poles, and nothing needs to. The most durable things the Lenape make are their paths, and some of those are roads today.',
    traits: ['Frames of bent saplings covered with bark', 'Wigwams and small longhouses', 'Unwalled hamlets, moved as soil and firewood ran out', 'Gardens of maize, beans and squash', 'Fish weirs and dugout canoes'],
    materials: ['Saplings and bark cord', 'Elm and chestnut bark', 'Rush mats', 'Stone, bone and fired clay'],
    color: 0x7f9461,
    env: { streets: 'track', treeCover: 0.9, ground: P.earth, fields: P.meadow, extent: 90, built: [[0, 45, 85]], fieldSize: [26, 30], farmed: 0.12 },
  },
  {
    id: 'contact',
    name: 'Between Two Worlds',
    from: 1630,
    to: 1737,
    tagline: 'Trade goods, new diseases and the first log houses',
    summary:
      'Dutch, Swedish and then English colonies appear on the lower Delaware: New Sweden in 1638, William Penn’s Philadelphia in 1682. Up here the ' +
      'houses stay the same, but brass kettles, iron axes, cloth and guns come up the paths in exchange for furs, and so do diseases that kill a ' +
      'large part of the people. The newcomers’ own first shelters matter for what follows: Swedes and Finns build in notched logs, as later ' +
      'frontiers will. In 1737 Penn’s sons use a doubtful old deed and three hired runners to claim the whole valley: the Walking Purchase.',
    traits: ['The same bark houses, with iron tools and brass kettles', 'Fur traders’ log posts', 'Log building arrives on the Delaware', 'Fewer and smaller hamlets', 'Land sold, and land taken'],
    materials: ['Saplings and bark', 'Trade iron, brass and cloth', 'Notched logs', 'Clay and stone'],
    color: 0x9a8f5c,
    env: { streets: 'track', treeCover: 0.9, ground: P.earth, fields: P.meadow, extent: 90, built: [[0, 50, 85]], fieldSize: [26, 30], farmed: 0.12 },
  },
  {
    id: 'colonial',
    name: 'Colonial',
    from: 1737,
    to: 1783,
    tagline: 'Log, fieldstone and a town on a grid',
    summary:
      'The Lenape are ordered out and a town is surveyed on their land: straight streets crossing at a central square, the plan William Penn gave ' +
      'Philadelphia. The settlers are German-speaking farmers and craftsmen, Scots-Irish and English Quakers. They build first in hewn logs, then ' +
      'in the grey fieldstone the plough turns up, with steep roofs, small windows and often a pent eave across the front. The few public ' +
      'buildings follow English pattern books: symmetrical Georgian fronts with sash windows and a cupola.',
    traits: ['A grid of streets round a central square', 'Hewn log houses notched at the corners', 'Fieldstone walls, pent eaves and door hoods', 'Georgian symmetry and small-paned sash windows', 'German house plans round a central chimney'],
    materials: ['Hewn oak and chestnut logs', 'Fieldstone in lime mortar', 'Brick laid in Flemish bond', 'Oak and cedar shingles'],
    color: 0xa58a62,
    env: { streets: 'mud', treeCover: 0.55, ground: P.earth, fields: P.crop, extent: 260, built: [[0, 0, 95], [0, 80, 50], [40, 90, 40]], fieldSize: [44, 60], farmed: 0.6 },
  },
  {
    id: 'federal',
    name: 'The Federal Period',
    from: 1783,
    to: 1825,
    tagline: 'Brick rows, fanlights and steeples for a new republic',
    summary:
      'Independence changes taste slowly. The style of the new republic is the lighter, flatter classicism of Robert Adam, learned from British ' +
      'books and immigrant craftsmen: elliptical fanlights, slender columns, thin glazing bars and delicate swags. Houses now line the streets in ' +
      'brick rows with marble steps. Congregations that met in log build in stone and brick and add a steeple, and turnpike companies lay stone ' +
      'roads and throw long timber bridges, boarded and roofed against the weather, across the rivers.',
    traits: ['Fanlights and sidelights round the door', 'Six-over-six sash windows', 'Brick row houses with marble steps', 'Steepled churches', 'Covered bridges and turnpike inns'],
    materials: ['Red brick', 'Marble sills, lintels and steps', 'White-painted woodwork', 'Cedar shingles', 'Heavy timber trusses'],
    color: 0xb9654a,
    env: { streets: 'mud', treeCover: 0.3, ground: P.earth, fields: P.crop, extent: 420, built: [[0, -20, 130], [-80, 20, 90], [70, 70, 60]], fieldSize: [50, 70], farmed: 0.85 },
  },
  {
    id: 'canal',
    name: 'The Canal Age',
    from: 1825,
    to: 1855,
    tagline: 'Greek temples, anthracite and iron',
    summary:
      'Americans see their republic as the heir of ancient Greece, and the temple becomes the fashion for everything: banks, courthouses, churches ' +
      'and houses put on columns, pediments and white paint. In 1829 a canal reaches the town, bringing anthracite coal down from the mountains; ' +
      'from 1840 that coal smelts iron in tall stone furnaces on the river bank, and the iron company builds rows of houses for its men. Far to ' +
      'the west carpenters begin nailing houses together from thin sawn studs, the balloon frame, though builders here keep to brick, stone and heavy timber.',
    traits: ['Temple fronts with columns and pediments', 'White paint and green shutters', 'Houses turned gable end to the street', 'Canal locks and coal boats', 'Stone blast furnaces and company houses'],
    materials: ['Brick, often painted or stuccoed', 'Marble and granite', 'White pine boards', 'Cast iron', 'The first local slate'],
    color: 0xd8d2bd,
    env: { streets: 'mud', treeCover: 0.25, ground: P.gravel, fields: P.crop, extent: 480, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110]], fieldSize: [50, 70] },
  },
  {
    id: 'railroad',
    name: 'The Railroad Age',
    from: 1855,
    to: 1876,
    tagline: 'Brackets, mansards and cast iron',
    summary:
      'The railroad arrives in 1855 and the canal begins its long decline. Machine-sawn timber, machine-made nails, cast iron and plate glass come ' +
      'by train, and builders choose styles from books: the Italianate, with bracketed eaves and tall hooded windows; the Gothic, for churches ' +
      'and colleges; and after the Civil War the French mansard roof for anything meant to look up to date. Main Street fills with three-storey ' +
      'brick blocks whose shopfronts are cast iron and glass.',
    traits: ['Deep cornices on brackets', 'Tall narrow windows under hoods', 'Mansard roofs with iron cresting', 'Cast-iron shopfronts and plate glass', 'Gothic Revival churches and colleges', 'Towers and cupolas'],
    materials: ['Pressed brick', 'Brownstone', 'Cast iron', 'Plate glass', 'Slate, often in coloured bands'],
    color: 0x8a5a48,
    env: { streets: 'cobble', treeCover: 0.2, ground: P.gravel, fields: P.crop, extent: 520, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90]], fieldSize: [50, 70] },
  },
  {
    id: 'gilded',
    name: 'The Gilded Age',
    from: 1876,
    to: 1900,
    tagline: 'Turrets, porches and the first steel',
    summary:
      'The Centennial Exhibition of 1876 in Philadelphia shows Americans the newest machinery and reminds them of their own colonial past.' +
      'Houses grow irregular and ornamental: turrets, wraparound porches and shingles cut in patterns, all made cheap by the balloon frame and ' +
      'the jigsaw. Fortunes from iron, coal and silk build stone mansions, and thousands of families newly arrived from central and southern ' +
      'Europe fill rows of brick houses beside the mills. In Chicago and New York the steel frame and the elevator produce the first ' +
      'skyscrapers, much of their steel rolled in Pennsylvania.',
    traits: ['Asymmetry, turrets and wraparound porches', 'Patterned shingles and turned spindlework', 'Round arches in rough-faced stone', 'Brick row houses by the hundred', 'Electric streetcars from the 1890s'],
    materials: ['Balloon frames of sawn lumber', 'Pressed brick and terracotta', 'Rock-faced stone', 'Slate', 'Steel beams'],
    color: 0xa0704a,
    env: { streets: 'setts', treeCover: 0.15, ground: mix(P.gravel, P.grass, 0.25), fields: P.crop, extent: 560, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50]], fieldSize: [50, 70] },
  },
  {
    id: 'steel',
    name: 'The City of Steel',
    from: 1900,
    to: 1929,
    tagline: 'Skyscrapers, bungalows and the motor car',
    summary:
      'The town is now a city, and from 1908 its mill rolls the wide-flange beams that make tall buildings cheaper everywhere. Since the Chicago ' +
      'fair of 1893 public buildings have been white classical palaces in the manner of the Paris École des Beaux-Arts: city halls, libraries, banks and stations. ' +
      'Office buildings pass ten storeys and by the late 1920s reach a stepped Art Deco tower. Families move out along the streetcar lines to ' +
      'foursquares and bungalows, some delivered by rail as kits, and the first garages appear on the back alleys.',
    traits: ['Steel-framed office buildings', 'Beaux-Arts classicism for anything public', 'Foursquares and bungalows', 'Concrete factories that are all window', 'Movie palaces', 'The first garages and gas stations'],
    materials: ['Steel frames', 'Terracotta and Indiana limestone', 'Reinforced concrete', 'Tapestry brick', 'Asphalt shingles'],
    color: 0x7f8b94,
    env: { streets: 'macadam', treeCover: 0.15, ground: mix(P.gravel, P.grass, 0.35), fields: P.crop, extent: 580, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50], [-120, 230, 100], [0, 250, 100], [110, 240, 90], [200, 250, 70], [300, 290, 60], [390, 350, 55], [-130, -270, 95], [0, -280, 70], [-40, -340, 50]], fieldSize: [50, 70] },
  },
  {
    id: 'depression',
    name: 'Depression and War',
    from: 1929,
    to: 1945,
    tagline: 'Streamlines and public works',
    summary:
      'Private building all but stops in the early 1930s. What gets built is paid for by the federal government: post offices and courthouses in a stripped, ' +
      'modern classicism, schools, bridges, parks and the first public housing. What private money there is goes into small things with a ' +
      'streamlined look borrowed from trains and aeroplanes: diners, gas stations, shopfronts faced in glass and enamel. European modernists ' +
      'arrive as refugees and begin to teach. From 1940 the mills run day and night for the war.',
    traits: ['Stripped classicism with eagles and murals', 'Streamlined curves and stainless steel', 'Glass block, neon and porcelain enamel', 'Flat-roofed public housing round open courts', 'Diners and gas stations'],
    materials: ['Limestone', 'Stainless steel and aluminium', 'Glass block and coloured structural glass', 'Porcelain-enamelled steel', 'Concrete'],
    color: 0x6f9a9a,
    env: { streets: 'tarmac', treeCover: 0.15, ground: mix(P.gravel, P.grass, 0.4), fields: P.crop, extent: 580, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50], [-120, 230, 100], [0, 250, 100], [110, 240, 90], [200, 250, 70], [300, 290, 60], [390, 350, 55], [-130, -270, 95], [0, -280, 70], [-40, -340, 50]], fieldSize: [50, 70] },
  },
  {
    id: 'postwar',
    name: 'The Postwar Boom',
    from: 1945,
    to: 1973,
    tagline: 'Suburbs, highways and the mall',
    summary:
      'Veterans’ mortgages, cheap land and the car move the middle class out of town. Builders such as Levitt put up houses by the thousand on ' +
      'farmland, dozens a day, and shops, motels, drive-ins and hamburger stands follow along the highway, each with a sign big enough to read ' +
      'at speed. The new suburbs are for white families: lenders’ rules and builders’ covenants keep most Black families out. Downtown answers ' +
      'the shopping mall with urban renewal: whole blocks cleared for parking, glass office slabs and concrete civic plazas.',
    traits: ['Ranch and split-level houses with a picture window and a lawn', 'The strip: signs larger than buildings', 'Glass-walled office slabs', 'Shopping centers in a sea of parking', 'Blocks of the old town cleared'],
    materials: ['Platform frames and plywood', 'Aluminium siding', 'Plate glass and curtain walls', 'Concrete block', 'Asphalt'],
    color: 0xd49a4a,
    env: { streets: 'tarmac', treeCover: 0.15, ground: mix(P.gravel, P.grass, 0.6), fields: P.crop, extent: 580, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50], [-120, 230, 100], [0, 250, 100], [110, 240, 90], [200, 250, 70], [300, 290, 60], [390, 350, 55], [-130, -270, 95], [0, -280, 70], [-40, -340, 50], [80, -380, 90], [190, -420, 120], [80, -490, 70], [-150, -490, 75], [270, -470, 70], [270, 20, 80], [355, 45, 85], [420, 0, 50]], fieldSize: [60, 80] },
  },
  {
    id: 'rust-belt',
    name: 'After the Mills',
    from: 1973,
    to: 2000,
    tagline: 'Closures, big boxes and second thoughts',
    summary:
      'The oil shock of 1973 and cheaper foreign steel end the long boom. The mills cut back, and in 1995 the blast furnaces go cold. Shopping ' +
      'moves to the mall and then to big windowless stores beside the highway, and Main Street empties. But the wrecking of old downtowns has ' +
      'made preservation popular: the Bicentennial of 1976 and tax credits for restoring old buildings begin to bring them back. Architects from ' +
      'Philadelphia argue that buildings may have ornament, memory and jokes again, which the world comes to call Postmodernism.',
    traits: ['Enclosed malls and big-box stores', 'Postmodern gables, arches and colour', 'Historic districts and restored fronts', 'Large houses with many gables and a three-car garage', 'Churches the size of arenas', 'Empty mills'],
    materials: ['Steel deck and concrete block', 'Synthetic stucco', 'Vinyl siding', 'Brick veneer', 'Mirror glass'],
    color: 0x9c6b57,
    env: { streets: 'tarmac', streetLine: 0xd9a92e, treeCover: 0.17, ground: mix(P.gravel, P.grass, 0.65), fields: P.crop, extent: 580, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50], [-120, 230, 100], [0, 250, 100], [110, 240, 90], [200, 250, 70], [300, 290, 60], [390, 350, 55], [-130, -270, 95], [0, -280, 70], [-40, -340, 50], [80, -380, 90], [190, -420, 120], [80, -490, 70], [-150, -490, 75], [270, -470, 70], [270, 20, 80], [355, 45, 85], [420, 0, 50], [335, -130, 95], [430, -140, 65]], fieldSize: [60, 80] },
  },
  {
    id: 'contemporary',
    name: 'Contemporary',
    from: 2000,
    to: 2025,
    tagline: 'Reuse, warehouses and five storeys of timber',
    summary:
      'The city finds new uses for what industry left. The blast furnaces are kept as a monument and a stage, mills become apartments and the ' +
      'old railroad a walking trail. The valley’s place between New York and Philadelphia makes it a centre for online shopping, and warehouses ' +
      'the size of villages line the highways. New housing is the five-storey timber apartment block over a concrete ground floor, built the ' +
      'same way from coast to coast, and offices and an arena come back downtown behind glass.',
    traits: ['Industrial buildings reused', 'Five-over-one apartment blocks', 'Giant logistics sheds', 'Glass walls with sun shading', 'Solar panels and planted roofs', 'White board-and-batten “modern farmhouse”'],
    materials: ['Light timber frames and engineered wood', 'Fibre-cement panels', 'Tilt-up concrete', 'Low-energy glass', 'Weathering steel'],
    color: 0x4f9bb0,
    env: { streets: 'tarmac', streetLine: 0xd9a92e, treeCover: 0.2, ground: mix(P.gravel, P.grass, 0.65), fields: P.crop, extent: 580, built: [[0, -40, 150], [-120, -60, 110], [120, -60, 110], [-120, -150, 100], [120, -150, 100], [0, -150, 120], [0, 170, 90], [-120, 170, 90], [120, 170, 90], [215, 170, 50], [-120, 230, 100], [0, 250, 100], [110, 240, 90], [200, 250, 70], [300, 290, 60], [390, 350, 55], [-130, -270, 95], [0, -280, 70], [-40, -340, 50], [80, -380, 90], [190, -420, 120], [80, -490, 70], [-150, -490, 75], [270, -470, 70], [270, 20, 80], [355, 45, 85], [420, 0, 50], [335, -130, 95], [430, -140, 65], [-130, -550, 60]], fieldSize: [60, 80] },
  },
];
