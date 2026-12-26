import { P, type Era } from '@ah/kit';

/**
 * The eras of a town of Braj, on the Yamuna between Delhi and Agra. Early dates are rounded: the levels
 * of Mathura and Sonkh are dated by pottery and coins, and the first year of the Kushan king Kanishka,
 * long argued over, is taken here as about AD 127. From 1192 the boundaries are political events, and
 * building follows them by a generation or so: a house of 1550 still looks like one of 1500.
 */
/*
 * The town moves along the river twice, so the built-up ground is not one round patch about the site's
 * centre: each era lists its own patches in `env.built` ([x, z, radius]): the first town on its mound, the
 * second round the bazaar street from the thirteenth century, the station road and the colonies north of
 * the highway from 1875 and 1947. The civil lines are compounds and gardens and are left as grass.
 * `env.extent` says only how far the farmland reaches from the site's centre.
 */
export const eras: Era[] = [
  {
    id: 'janapada',
    name: 'Iron Age Villages and the Janapadas',
    from: -600,
    to: -322,
    tagline: 'Round huts on the high bank',
    summary:
      'Farmers and herders who use iron and a fine grey pottery painted in black (Painted Grey Ware) live in huts of wattle and mud on the high bank of the river. ' +
      'The country is the land of the Shurasenas, one of the janapadas or tribal states of the north. ' +
      'By about the fourth or third century BC the village has become a town of several square kilometres inside a huge bank of mud, open only to the river.',
    traits: ['Round and square huts of wattle and daub', 'Thatch', 'A mud rampart with a ditch', 'Painted Grey Ware, then glossy black ware', 'Iron tools'],
    materials: ['Posts and bamboo', 'Reed and mud', 'Grass thatch', 'Rammed and heaped earth'],
    color: 0x8f8a5a,
    env: { streets: 'track', treeCover: 0.55, ground: P.earth, fields: P.wheatRipe, extent: 150, built: [[-320, -110, 110]], fieldSize: [14, 18], farmed: 0.35 },
  },
  {
    id: 'maurya',
    name: 'Maurya and Shunga',
    from: -322,
    to: -50,
    tagline: 'Fired brick, ring wells and the first stupas',
    summary:
      'The Maurya emperors rule most of the subcontinent from Pataliputra, today Patna. Ashoka (about 268 to 232 BC) puts up polished stone pillars, plants shade trees and digs wells on the roads, and gives his support to the Buddhists. ' +
      'In the town, houses stand on mud platforms beside wells lined with pottery rings, and fired brick and roof tiles come slowly into use. ' +
      'Under the kings who follow, stone carvers begin to copy timber fences and gateways round the stupas.',
    traits: ['Mud platforms and mud-brick walls', 'Wells of stacked pottery rings', 'Low brick stupas', 'Railings and gateways carved like timber', 'Polished stone pillars, elsewhere'],
    materials: ['Mud and mud brick', 'Large fired bricks', 'Timber and bamboo', 'Roof tiles', 'Sandstone, for shrines only'],
    color: 0xa8763f,
    env: { streets: 'track', treeCover: 0.46, ground: P.earth, fields: P.wheatRipe, extent: 200, built: [[-325, -165, 200]], fieldSize: [16, 22], farmed: 0.6 },
  },
  {
    id: 'kushan',
    name: 'Saka and Kushan',
    from: -50,
    to: 320,
    tagline: 'A capital of stupas and sculptors',
    summary:
      'Saka governors and then the Kushan kings, whose empire stretches from beyond the Oxus to the Ganges plain, make the town their chief seat in India. Its workshops carve images in red spotted sandstone for shrines all over the north, among them some of the first figures of the Buddha. ' +
      'Buddhist and Jain stupas, shrines of nagas and of Vasudeva-Krishna, monasteries and a hall of royal portraits stand in and round it. ' +
      'Streets of brick houses fill the mounds, and the mud rampart is raised again with a smaller fort inside it.',
    traits: ['Stone railings and gateways', 'Stupas on square terraces with tall drums', 'Monasteries of cells round a court', 'Apsidal brick temples', 'Courtyard houses with drains'],
    materials: ['Large baked bricks', 'Red spotted sandstone', 'Lime and mud plaster', 'Timber upper storeys', 'Tiles'],
    color: 0xb35a45,
    env: { streets: 'mud', treeCover: 0.36, ground: P.earth, fields: P.wheatRipe, extent: 300, built: [[-325, -165, 240], [-148, -314, 60]], fieldSize: [18, 26] },
  },
  {
    id: 'gupta',
    name: 'Gupta',
    from: 320,
    to: 550,
    tagline: 'The first stone temples',
    summary:
      'Under the Gupta emperors the town is no longer a capital but its sculptors are at their best. The Chinese pilgrim Faxian, who comes soon after 400, counts twenty monasteries with about three thousand monks. ' +
      'The Hindu temple takes its first lasting form: a small square stone cell with a flat roof and a porch, and by about 500, in other places, a tower over the cell. ' +
      'Many towns of the north are shrinking, and new houses are often built from old bricks.',
    traits: ['Square stone cell with a pillared porch', 'Carved door frames', 'Standing Buddhas in red stone', 'Towers begin, in stone and in brick', 'Reused brick'],
    materials: ['Sandstone laid dry', 'Brick and moulded terracotta', 'Reused Kushan brick', 'Mud'],
    color: 0xc08a4a,
    env: { streets: 'mud', treeCover: 0.38, ground: P.earth, fields: P.wheatRipe, extent: 280, built: [[-325, -165, 230], [-145, -314, 55]], fieldSize: [18, 26] },
  },
  {
    id: 'early-medieval',
    name: 'Harsha and the Pratiharas',
    from: 550,
    to: 1018,
    tagline: 'The curved tower',
    summary:
      'The Chinese pilgrim Xuanzang, here about 635, still finds twenty monasteries but fewer monks, and five temples of the gods; after that the monasteries fade and Krishna’s town grows round its temples. ' +
      'Under the Pratihara kings of Kannauj, in the eighth to tenth centuries, the Nagara temple is perfected: a cell under a curved spire crowned by a ribbed stone disc. ' +
      'Chiefs hold forts of earth and stone. Stone is still built as posts, beams and corbels: the true arch is rare, hidden in a little brickwork, and there is no lime-built dome.',
    traits: ['The curved spire (shikhara) with its amalaka', 'Bases of many mouldings', 'Stepped tanks beside temples', 'Forts of chiefs', 'Monasteries shrinking'],
    materials: ['Red and buff sandstone', 'Iron cramps', 'Mud and reused brick', 'Thatch'],
    color: 0xa06a3a,
    env: { streets: 'mud', treeCover: 0.4, ground: P.earth, fields: P.wheatRipe, extent: 250, built: [[-325, -165, 200]], fieldSize: [18, 26] },
  },
  {
    id: 'rajput',
    name: 'After Mahmud: the Rajput Kingdoms',
    from: 1018,
    to: 1206,
    tagline: 'A holy city sacked and rebuilt',
    summary:
      'In December 1018 the army of Mahmud of Ghazni plunders and burns a city of temples that later historians identify as Mathura. Rajput lines, probably of Bayana, hold the country afterwards. ' +
      'Pilgrims come back and temples rise again: an inscription found on the old mound records a brilliant white one founded in 1150. Jain shrines go on receiving images. ' +
      'In the 1190s the Ghurid armies win northern India, and with them come the mosque, the arch and the dome.',
    traits: ['Temples rebuilt on old mounds', 'Towers with clustered spirelets, elsewhere', 'Pillared halls with corbelled ceilings', 'Forts of Rajput chiefs'],
    materials: ['Sandstone', 'Limewash', 'Mud and reused brick', 'Thatch'],
    color: 0x8a5a4a,
    env: { streets: 'mud', treeCover: 0.42, ground: P.earth, fields: P.wheatRipe, extent: 220, built: [[-320, -165, 170]], fieldSize: [18, 26] },
  },
  {
    id: 'sultanate',
    name: 'Delhi Sultanate',
    from: 1206,
    to: 1526,
    tagline: 'The arch, the dome and lime mortar',
    summary:
      'The Sultans of Delhi rule the plain through garrisons and officers paid from the land tax of a district. Indian masons build the first mosques from old temple columns, with corbelled arches; within a century they are turning true arches and domes in lime mortar. ' +
      'The Tughluqs like plain battered walls under white plaster, the Lodis fine tombs with touches of blue tile, and stepwells. ' +
      'The town is small and little is recorded of it. In the years after 1500 followers of Chaitanya and of Vallabha come to Braj to find the places of Krishna’s childhood.',
    traits: ['Mosques of reused columns', 'Pointed arches, corbelled and then true', 'Low domes on squinches', 'Battered walls', 'Stepwells'],
    materials: ['Rubble in lime mortar', 'Lime plaster', 'Reused sandstone', 'Glazed tile, sparingly', 'Mud and thatch for houses'],
    color: 0x6f7f6a,
    env: { streets: 'mud', treeCover: 0.4, ground: P.earth, fields: P.mustardField, extent: 460, built: [[-325, -150, 240], [0, -180, 250]], fieldSize: [20, 28] },
  },
  {
    id: 'mughal',
    name: 'Mughal',
    from: 1526,
    to: 1707,
    tagline: 'Red sandstone, then white marble',
    summary:
      'The town now lies on the imperial road between Agra and Delhi, with walled inns, wells and pillars at every kos (about 3 to 4 km). Under Akbar (1556 to 1605) the two ways of building become one: stone posts, brackets and deep eaves beside arches and domes, all in red sandstone, for mosques, palaces and temples alike. ' +
      'Shah Jahan’s court prefers white marble and cusped arches. ' +
      'Aurangzeb’s governor builds the great mosque in 1661; in 1669, his court chronicle says, the emperor orders temples pulled down, and in 1670 the greatest one in the town is demolished.',
    traits: ['Domed kiosks (chhatri) and stone eaves (chhajja)', 'Framed portals', 'Vaulted temples', 'Caravanserais and kos minars', 'Stone ghats and gardens by the river'],
    materials: ['Red Sikri sandstone', 'Thin lakhauri bricks in lime', 'Polished lime plaster', 'White Makrana marble, very rarely', 'Glazed tile mosaic'],
    color: 0xa84a3c,
    env: { streets: 'mud', treeCover: 0.34, ground: P.earth, fields: P.mustardField, extent: 500, built: [[27, -175, 300]], fieldSize: [20, 30] },
  },
  {
    id: 'eighteenth',
    name: 'Jats, Marathas and Afghans',
    from: 1707,
    to: 1803,
    tagline: 'Mud forts, tanks and cenotaphs',
    summary:
      'As the empire weakens, the Jats, farmers of this country, build a kingdom at Bharatpur and Deeg behind walls of mud that cannon balls sink into. In 1757 an Afghan army sacks the town and kills many of its people. ' +
      'The Jat rajas, and from the 1780s the Marathas under Mahadji Sindhia, spend heavily on Krishna’s country: tanks, ghats, garden houses and domed cenotaphs in buff and red stone, with curved Bengal roofs and cusped arches.',
    traits: ['Curved bangla roofs', 'Cusped arches in rows', 'Cenotaphs beside tanks', 'Thick mud forts', 'Bulbous domes in plaster'],
    materials: ['Buff and red sandstone', 'Lime stucco', 'Lakhauri brick', 'Mud'],
    color: 0xc79a55,
    env: { streets: 'mud', treeCover: 0.34, ground: P.earth, fields: P.mustardField, extent: 500, built: [[27, -175, 310]], fieldSize: [20, 30] },
  },
  {
    id: 'company',
    name: 'Company Rule',
    from: 1803,
    to: 1858,
    tagline: 'A second town beside the first',
    summary:
      'The East India Company takes the country from Sindhia in 1803 and lays out a cantonment, and from 1832 a district headquarters, on open ground downstream: straight roads, parade ground, thatched bungalows in wide compounds. ' +
      'In the old town, held for a few days by a Maratha army in 1804 and then at peace for fifty years, bankers and temple founders build as never before, in brick faced with buff stone carved like lace. ' +
      'The rising of 1857 burns the offices and some of the houses of the new town.',
    traits: ['Thatched and flat-roofed bungalows', 'Tuscan verandas', 'Barracks', 'Carved stone fronts over shops', 'Temples like mansions round a court'],
    materials: ['Sun-dried and fired brick', 'Lime plaster', 'Thatch', 'Carved Bharatpur sandstone'],
    color: 0xd0b070,
    env: { streets: 'mud', treeCover: 0.32, ground: P.gravel, fields: P.mustardField, extent: 520, built: [[27, -175, 310]], fieldSize: [22, 32] },
  },
  {
    id: 'raj',
    name: 'The Raj',
    from: 1858,
    to: 1919,
    tagline: 'Railway, canal and collectorate',
    summary:
      'The Crown rules through the district officer and his public works. A metre-gauge railway arrives in 1875, an iron bridge over the river in 1884 and the main line from Agra to Delhi in 1904; the Agra Canal waters the fields from 1874. ' +
      'In the 1870s the collector F. S. Growse builds with the town’s own stone carvers, when most officials copy standard plans in red brick. ' +
      'Colleges and stations elsewhere put on Mughal domes, a manner later called Indo-Saracenic. The streets are paved, lit by oil and, from 1916, given piped water.',
    traits: ['Brick arcades and deep verandas', 'Domes and cusps on public buildings', 'Iron girders', 'Standard government plans', 'Ginning mills with chimneys'],
    materials: ['Machine-moulded red brick', 'Carved sandstone', 'Wrought and cast iron', 'Country and flat tiles', 'Corrugated iron'],
    color: 0x9c4f3c,
    env: { streets: 'macadam', treeCover: 0.3, ground: P.gravel, fields: P.wheatGreen, extent: 540, built: [[27, -175, 310], [20, -430, 140]], fieldSize: [22, 34] },
  },
  {
    id: 'late-raj',
    name: 'The Freedom Movement',
    from: 1919,
    to: 1947,
    tagline: 'Cement, electricity and Art Deco',
    summary:
      'Mass campaigns against British rule fill the bazaars, and schools independent of the government train their followers. Building goes on under a declining Raj: cement, steel joists and electric light arrive, and lawyers, doctors and cinema owners choose streamlined corners and stepped fronts from Bombay. ' +
      'Rich industrialists, the Birlas first, begin to build large new temples open to every caste. ' +
      'The war of 1939 to 1945 brings army camps and shortages.',
    traits: ['Art Deco cinemas and houses', 'Flat concrete eaves', 'Electric poles', 'Temples by industrialists', 'National schools'],
    materials: ['Cement render', 'Brick with steel joists', 'Early reinforced concrete', 'Terrazzo', 'Coloured glass'],
    color: 0x5f8f8a,
    env: { streets: 'macadam', treeCover: 0.28, ground: P.gravel, fields: P.wheatGreen, extent: 560, built: [[27, -175, 310], [10, -430, 170]], fieldSize: [22, 34] },
  },
  {
    id: 'republic',
    name: 'Independence and the Planned Economy',
    from: 1947,
    to: 1991,
    tagline: 'Colonies, concrete and the refinery',
    summary:
      'Partition in 1947 brings some twelve thousand refugees to the district, and colonies are built for them. The new republic plans its economy: canals and tube wells, then new wheat seed from the mid 1960s, housing boards, colleges, industrial estates and, in 1982, an oil refinery. ' +
      'Its buildings are concrete frames with brick filling, long sunshades and pierced screens, put up by the public works department on short money. ' +
      'Outside the plans the town grows on its own, house by house.',
    traits: ['Concrete frames and sunshades', 'Brick and concrete screens (jali)', 'Walk-up flats', 'Tube wells and tractors', 'Bus stands'],
    materials: ['Reinforced concrete', 'Exposed or rendered brick', 'Terrazzo', 'Distemper in pale colours', 'Steel grilles'],
    color: 0x8c8f8a,
    env: { streets: 'tarmac', treeCover: 0.2, ground: P.paving, fields: P.wheatGreen, extent: 600, built: [[27, -175, 320], [-60, -440, 280], [380, -480, 160]], fieldSize: [26, 40] },
  },
  {
    id: 'liberalised',
    name: 'After Liberalisation',
    from: 1991,
    to: 2025,
    tagline: 'Marble, mirror glass and cables',
    summary:
      'After the reforms of 1991 private money rebuilds the town: concrete houses of four floors on old plots, showrooms, private colleges, apartment towers, and white marble temples by the highway that draw millions of visitors. An expressway opens on the far bank of the river in 2012. ' +
      'Cables hang over the bazaar and black water tanks stand on the roofs. ' +
      'The river, much of its water taken upstream and replaced by sewage, is too dirty to bathe in safely, and people still bathe.',
    traits: ['Tile and stone cladding', 'Mirror glass and metal panels', 'Marble temples lit at night', 'Overhead cables', 'Rooftop water tanks'],
    materials: ['Reinforced concrete', 'Polished stone slabs', 'Vitrified tile', 'Aluminium composite panel', 'Steel sheet'],
    color: 0xd9822b,
    env: { streets: 'tarmac', treeCover: 0.16, ground: P.paving, fields: P.mustardField, extent: 640, built: [[27, -175, 330], [-60, -450, 330], [430, -470, 220]], fieldSize: [30, 50] },
  },
];
