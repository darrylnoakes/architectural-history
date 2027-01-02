import { P, mix, type Era } from '@ah/kit';

/*
 * Dates before 664 BC follow Shaw (ed.), The Oxford History of Ancient Egypt, and are approximate.
 * The fields are flooded each summer and sown once, in November, with wheat (emmer, then durum), barley, flax and clover.
 * On this stretch the basins lasted until the barrage of 1930; before that only land with a pump or a well on it had water all
 * year, for cane from the 1860s. Since then canals bring it to every field, and the last flood came in 1964.
 * Tree cover is low throughout: the palms, acacias and figs are planted by the town plan.
 */
/** Wet black mud, not yet green: a little lighter than the silt itself, so that no field is a hole in the ground. */
const SILT = mix(P.floodSilt, P.wheatStubble, 0.32);
/** The sand of the rise where it is walked on: a little darker, with ash and dung in it. */
const TRODDEN = mix(P.desertSand, P.nileMud, 0.42);
/** The trodden ground of the first hamlet: about its clusters of huts, along the path between them, by the vats. */
const HAMLET: [number, number, number][] = [
  [12, -72, 27], [16, -46, 28], [-14, -50, 26], [-36, 16, 27], [-8, 8, 26], [18, 20, 28], [74, -38, 27], [75, 6, 28], [76, 28, 26], [126, 2, 28], [166, 14, 27],
];
const EMMER = [P.wheatStubble, P.papyrusGreen, SILT, P.wheatRipe, P.wheatGreen];
const BASIN = [P.berseemGreen, P.wheatGreen, P.wheatRipe, SILT, P.wheatStubble];
const COTTON = [P.berseemGreen, P.wheatGreen, P.cottonField, P.caneGreen, P.wheatRipe];
const CANE = [P.caneGreen, P.caneGreen, P.berseemGreen, P.wheatGreen, P.wheatStubble];

export const eras: Era[] = [
  {
    id: 'predynastic',
    name: 'Before the Kings: Naqada',
    from: -3500,
    to: -3000,
    tagline: 'Reeds, posts and river mud',
    summary:
      'Farmers and herders live in huts of reed and mud at the edge of the flood plain, and bury their dead in the desert behind. This stretch of the valley gives its name to their culture: Naqada. ' +
      'Some of their villages grow into towns with brewers, potters and stone-workers, chiefs with large timber halls, and shrines of bent poles and matting. ' +
      'Boats carry goods the length of the Nile. By about 3000 BC one line of kings from the south rules the whole country.',
    traits: ['Sunken huts of posts and daub', 'Shrines of poles and matting', 'Pillared timber halls', 'Pit graves in the gravel', 'Vats and kilns set in mud'],
    materials: ['Reeds and matting', 'Nile mud', 'Acacia and tamarisk posts', 'The first sun-dried bricks'],
    color: 0x8f7a4e,
    env: { streets: 'track', treeCover: 0.16, ground: TRODDEN, fields: P.wheatStubble, fieldTones: EMMER, extent: 80, built: HAMLET, fieldSize: [24, 30], farmed: 0.45 },
  },
  {
    id: 'early-dynastic',
    name: 'The First Kings',
    from: -3000,
    to: -2686,
    tagline: 'Mud brick and the niched wall',
    summary:
      'Egypt is now one state, ruled from Memphis in the north, with early royal graves at Abydos, further downstream. Sun-dried mud brick replaces reed for houses, stores, shrines and tombs. ' +
      'The grandest walls are folded into deep recesses and painted like hangings of mat: a manner that resembles older building in Mesopotamia. The great tomb at Naqada is one of the first. ' +
      'Writing, taxes and sealed jars bind the towns to the crown.',
    traits: ['Niched "palace facade" walls', 'Large flat-topped tombs', 'Thick double enclosure walls', 'Small shrines on clean sand', 'Round silos'],
    materials: ['Mud brick', 'White gypsum and mud plaster', 'Palm logs and reed mats', 'A little limestone and granite'],
    color: 0xa8763e,
    env: { streets: 'track', treeCover: 0.14, ground: P.mudBrickPale, fields: P.wheatStubble, fieldTones: EMMER, extent: 90, built: [[10, -22, 108], [-110, 14, 46], [166, 14, 26]], fieldSize: [30, 36], farmed: 0.6 },
  },
  {
    id: 'old-kingdom',
    name: 'Old Kingdom',
    from: -2686,
    to: -2160,
    tagline: 'A walled town and a small pyramid',
    summary:
      'While the great pyramids rise near Memphis, this is a provincial capital inside a thick mud-brick wall, with round silos and a governor who answers to the king. About 2600 BC a small solid step pyramid is put up on the desert edge, one of seven along the valley; nobody knows quite why. ' +
      'The temple is still a modest shrine of brick. Officials build flat-topped tombs with a stone false door, through which the dead take their offerings. ' +
      'By 2200 BC the governors hold their posts from father to son.',
    traits: ['Town walls with round bastions', 'Mastaba tombs with false doors', 'A provincial step pyramid', 'Governors’ palaces with wooden columns', 'Round silos on platforms'],
    materials: ['Mud brick', 'Local limestone in clay mortar', 'Wooden columns on stone bases', 'Mud-brick vaults'],
    color: 0xc79a4b,
    env: { streets: 'track', treeCover: 0.14, ground: P.mudBrickPale, fields: P.wheatStubble, fieldTones: EMMER, extent: 105, built: [[14, -22, 118], [-110, 8, 66], [166, 14, 34]], fieldSize: [40, 44], farmed: 0.75 },
  },
  {
    id: 'first-intermediate',
    name: 'The Nomarchs',
    from: -2160,
    to: -2055,
    tagline: 'Every province for itself',
    summary:
      'The kings at Memphis lose control, and the governors of the provinces, the nomarchs, rule and fight on their own account. One of them, Ankhtifi, boasts in his tomb south of Thebes that he fed the hungry while others starved; how general the famine was is debated. ' +
      'Two houses contend for the crown, one from Herakleopolis in the north and one from Thebes, two days upstream from here. ' +
      'Little new is built except tombs, and they are many. About 2055 BC the Thebans win.',
    traits: ['Tombs of local rulers', 'Rock tombs behind rows of pillars', 'Painted wooden coffins and slabs', 'Older buildings patched'],
    materials: ['Mud brick', 'Rock cut from the cliff', 'Painted plaster'],
    color: 0x9a6a44,
    env: { streets: 'track', treeCover: 0.13, ground: P.mudBrickPale, fields: P.wheatStubble, fieldTones: EMMER, extent: 95, built: [[14, -22, 118], [-110, 8, 66], [166, 14, 34]], fieldSize: [40, 44], farmed: 0.6 },
  },
  {
    id: 'middle-kingdom',
    name: 'Middle Kingdom',
    from: -2055,
    to: -1550,
    tagline: 'Pillars, porticoes and planned rows',
    summary:
      'Kings from Thebes reunite the country. They give the towns of the south temples of fine limestone, above all under Senwosret I, with square and fluted pillars. ' +
      'The state lays out whole towns on a grid, with mansions for officials and rows of small houses for everyone else. From Koptos expeditions of thousands go out to the quarries and the Red Sea. ' +
      'After about 1650 BC a line of foreign kings holds the north; Thebes keeps the south, and finally drives them out.',
    traits: ['Limestone temples with pillared porticoes', 'Planned towns in straight rows', 'Rock tombs behind a porch', 'Columned halls for mayors', 'Mud-brick vaults over rooms'],
    materials: ['Fine limestone', 'Mud brick', 'Slim painted wooden columns', 'Cut rock'],
    color: 0xd2b26b,
    env: { streets: 'mud', treeCover: 0.15, ground: P.mudBrickPale, fields: P.wheatStubble, fieldTones: EMMER, extent: 115, built: [[14, -22, 118], [-110, 8, 66], [166, 14, 34]], fieldSize: [44, 50], farmed: 0.8 },
  },
  {
    id: 'new-kingdom',
    name: 'New Kingdom',
    from: -1550,
    to: -1069,
    tagline: 'The house of the god',
    summary:
      'Egypt is an empire, and Thebes, two days upstream, its religious capital. The town’s old temple is rebuilt in sandstone from Gebel el-Silsila: a pylon with flagstaffs, an open court, a hall of papyrus columns, and a dark room for the god. ' +
      'A quay joins it to the river, down which the god travels at festivals. The rich live in white villas with pools and gardens; ordinary houses are narrow, with a higher middle room lit from above the roof. ' +
      'The shaduf, a pole with a bucket and a weight, first lifts water to gardens.',
    traits: ['The pylon and its flagstaffs', 'Papyrus-bud columns', 'Halls lit by high side windows', 'Villas with chapels and pools', 'Roof vents facing north'],
    materials: ['Silsila sandstone', 'Aswan granite', 'Lebanese cedar', 'Mud brick, whitewashed', 'Blue and green faience'],
    color: 0x2f7f93,
    env: { streets: 'mud', treeCover: 0.18, ground: P.mudBrickPale, fields: P.wheatStubble, fieldTones: EMMER, extent: 140, built: [[14, -22, 140], [-110, -10, 90], [140, 0, 90]], fieldSize: [48, 56], farmed: 0.9 },
  },
  {
    id: 'late',
    name: 'Libyans, Kushites, Saites and Persians',
    from: -1069,
    to: -332,
    tagline: 'The great wavy wall',
    summary:
      'For seven centuries power shifts: kings of Libyan descent, kings from Kush in the Sudan, a dynasty from Sais in the Delta, and twice the Persians, first in 525 BC. Koptos stays the head of the desert road. ' +
      'Town houses rise three and four floors on platforms of brick cells. The last native kings, Nectanebo I and II (380 to 343 BC), build at temples all over the land: here a huge enclosure of mud brick in rising and falling courses, a stone gate and the first birth house.',
    traits: ['Enclosure walls in waving courses', 'Tower houses on cellular bases', 'The first birth houses', 'Tall stone gates with a hollow cornice'],
    materials: ['Mud brick in vast quantities', 'Sandstone', 'Hard dark stones', 'Palm-log ties in the walls'],
    color: 0x7a6a8e,
    env: { streets: 'mud', treeCover: 0.17, ground: P.mudBrickEgypt, fields: P.wheatStubble, fieldTones: EMMER, extent: 135, built: [[14, -22, 140], [-110, -10, 90], [140, 0, 90]], fieldSize: [48, 56], farmed: 0.85 },
  },
  {
    id: 'ptolemaic',
    name: 'Ptolemaic Egypt',
    from: -332,
    to: -30,
    tagline: 'Greek rulers, Egyptian gods',
    summary:
      'Alexander takes Egypt in 332 BC, and the family of his general Ptolemy rules it from Alexandria for three hundred years. Greek is the language of the office, and the south rises more than once against its kings. ' +
      'Yet they pay for the largest temples since the New Kingdom, in the Egyptian manner: Edfu, then, from 54 BC, Dendera. ' +
      'The ox-driven waterwheel spreads, and durum wheat replaces emmer in the fields.',
    traits: ['Screen walls between columns', 'Composite plant capitals', 'Temple roofs with kiosks and stairs', 'Nilometers', 'The ox-driven waterwheel'],
    materials: ['Silsila sandstone', 'Mud brick', 'Painted plaster', 'Bronze and iron tools'],
    color: 0x3f6fa0,
    env: { streets: 'mud', treeCover: 0.19, ground: P.mudBrickEgypt, fields: P.wheatRipe, fieldTones: BASIN, extent: 160, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [48, 60] },
  },
  {
    id: 'roman',
    name: 'Roman Egypt',
    from: -30,
    to: 395,
    tagline: 'Baths, columns and the road to India',
    summary:
      'Rome takes Egypt in 30 BC and ships its wheat to feed the capital. The town is now a metropolis, the Greek word for a district capital, with a colonnaded street, a bath of fired brick and, from about 200, a council. The great temple is still being finished in the old style. ' +
      'Pepper and incense come over the desert from the Red Sea, guarded by small forts. In the 290s Koptos revolts and, the chronicles say, is razed, and Diocletian plants garrisons along the valley. ' +
      'In the 320s, on this bend, Pachomius gathers monks into the first ordered monasteries.',
    traits: ['Colonnaded street with shops', 'Vaulted baths with heated floors', 'Desert road stations', 'A walled fort with round towers', 'Tall houses on vaulted cellars'],
    materials: ['Fired red brick and lime mortar', 'Sandstone and limestone', 'Aswan granite columns', 'Mud brick', 'Window glass, rarely'],
    color: 0xb04f3c,
    env: { streets: 'paved', treeCover: 0.2, ground: P.mudBrickEgypt, fields: P.wheatRipe, fieldTones: BASIN, extent: 205, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [48, 60] },
  },
  {
    id: 'late-antique',
    name: 'Christian Egypt',
    from: 395,
    to: 641,
    tagline: 'The temple closed, the basilica built',
    summary:
      'Laws of 391 and 392 forbid sacrifice, though many temples had already emptied. Dendera’s stands closed, and in time a church is built beside it; at Philae, far to the south, the old rites last into the fifth century or later. ' +
      'Great basilicas rise on the desert edge: the White Monastery about 450, the mother house at Pbow by 459, plain and sloping outside like temples and carved with shells and vines within. Most people are now Christian, and after 451 most reject the emperor’s church. ' +
      'Persian armies hold Egypt from 619 to 629; Arab armies enter it in 639.',
    traits: ['Basilicas of reused stone', 'Three-apsed sanctuaries with shell niches', 'Walled monasteries', 'Domed tomb chapels', 'Dwellings in and round old temples'],
    materials: ['Blocks and columns from older buildings', 'Fired and mud brick', 'Painted plaster', 'Timber roofs'],
    color: 0x8a3f5c,
    env: { streets: 'paved', treeCover: 0.18, ground: P.mudBrickEgypt, fields: P.wheatRipe, fieldTones: BASIN, extent: 180, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [46, 56] },
  },
  {
    id: 'early-islamic',
    name: 'The Caliphs’ Governors',
    from: 641,
    to: 969,
    tagline: 'A first mosque in a Christian town',
    summary:
      'By 642 Egypt is a province of the caliphs, governed from the new city of Fustat. Taxes in the south are still raised for two or three generations by Christian landowners, and Coptic is the common speech; Arab settlers are few at first. ' +
      'The first mosques are probably plain halls of palm trunks and reused columns. Revolts against taxes, by Copts and by Arab settlers, are put down in the 700s and 800s. ' +
      'The town shrinks on its mound, and huts are built on the roof of the buried temple.',
    traits: ['Mosques of reused columns, without minarets', 'Tall narrow houses', 'Keeps in the monasteries', 'Houses inside the old temple', 'Sugar cane arrives'],
    materials: ['Mud brick', 'Palm trunks', 'Columns from temples and churches', 'Carved stucco'],
    color: 0x5f7d57,
    env: { streets: 'mud', treeCover: 0.17, ground: P.mudBrickEgypt, fields: P.wheatRipe, fieldTones: BASIN, extent: 145, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [46, 56], farmed: 0.85 },
  },
  {
    id: 'fatimid',
    name: 'Fatimid and Ayyubid',
    from: 969,
    to: 1250,
    tagline: 'Brick minarets and domed tombs',
    summary:
      'The Fatimids found Cairo in 969. After famine and war in the 1060s their vizier Badr al-Jamali restores order in the south, and mosques there gain tall tapering minarets of brick: the one at Esna is dated 1081. Domed tombs spread along the desert edge. ' +
      'Pilgrims from Egypt and the west now go to Mecca by way of Qus and the port of Aydhab, and pepper comes back the same road. In 1183 the traveller Ibn Jubayr finds Qus crowded with merchants. ' +
      'Saladin ends Fatimid rule in 1171.',
    traits: ['Minarets of square base and tapering shaft', 'Keel arches', 'Domes on drums with horned corners', 'Covered market streets', 'Domes over the altars of churches'],
    materials: ['Fired brick with timber courses', 'Mud brick', 'Carved stucco', 'Teak and acacia'],
    color: 0x3d8a6b,
    env: { streets: 'mud', treeCover: 0.18, ground: P.mudBrickEgypt, fields: P.wheatGreen, fieldTones: BASIN, extent: 170, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [46, 56] },
  },
  {
    id: 'mamluk',
    name: 'Mamluk',
    from: 1250,
    to: 1517,
    tagline: 'Pepper, pilgrims, sugar and plague',
    summary:
      'Under the Mamluk sultans, soldiers bought as boys and trained for war, Qus is the seat of the governor of the south and is counted the second city of Egypt. Law schools, inns and sugar presses fill it, built in stripes of red and pale stone. ' +
      'Crowds pull down churches in many towns in 1321, and in 1354 the state takes the churches’ lands. In 1347 to 1349 plague kills perhaps a third or more of the people, and it returns for generations. ' +
      'From about 1360 the trade moves to other ports. By about 1410 much of the town stands empty.',
    traits: ['Striped masonry (ablaq)', 'Stalactite portals', 'Carved and ribbed domes', 'Four-hall law schools', 'Inns round a court', 'Sugar presses'],
    materials: ['Limestone and fired brick in stripes', 'Marble panels', 'Turned wood', 'Mud brick'],
    color: 0x9c4a3a,
    env: { streets: 'mud', treeCover: 0.18, ground: P.mudBrickEgypt, fields: P.wheatGreen, fieldTones: [P.berseemGreen, P.wheatGreen, P.caneGreen, P.wheatRipe, P.floodSilt], extent: 175, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [46, 56] },
  },
  {
    id: 'ottoman',
    name: 'Ottoman',
    from: 1517,
    to: 1805,
    tagline: 'Sheikhs, kashifs and pigeon towers',
    summary:
      'Egypt becomes a province of the Ottoman empire in 1517. From 1576 a bey at Girga governs the south, with officers called kashifs under him; in practice the Hawwara sheikhs often rule, above all Hammam ibn Yusuf, until his defeat in 1769. ' +
      'The town is mud brick, with carved doors, boxes of turned wood over the lanes and fountains with a school above. White pigeon towers stand over every village. ' +
      'In 1799 a French army under Desaix fights its way up the valley, with artists behind it who draw the temples.',
    traits: ['Mashrabiya: windows of turned wood', 'Wikala: warehouse and lodging round a court', 'Fountain with a school above', 'Pigeon towers', 'Quarter gates shut at night'],
    materials: ['Mud brick', 'Fired brick with timber courses', 'Turned wood', 'Palm logs', 'Limewash'],
    color: 0x4a7f8c,
    env: { streets: 'mud', treeCover: 0.2, ground: P.mudBrickEgypt, fields: P.berseemGreen, fieldTones: BASIN, extent: 170, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45]], fieldSize: [44, 54] },
  },
  {
    id: 'khedival',
    name: 'Muhammad Ali and the Khedives',
    from: 1805,
    to: 1882,
    tagline: 'Mills, barracks and the first tourists',
    summary:
      'Muhammad Ali, an Ottoman officer who makes himself master of Egypt, takes over the land, the crops and the trade. He builds mills and barracks and conscripts villagers; risings in this province in the early 1820s are put down by the new army. ' +
      'Long-staple cotton and then cane spread along new canals. Ismail, who rules from 1863 and is khedive from 1867, borrows heavily for palaces, railways and sugar works. ' +
      'Steamers bring travellers in winter, and from about 1860 the Antiquities Service digs out the temples and moves the houses off their roofs.',
    traits: ['Long plastered ranges with shutters', 'State mills and barracks', 'Estate hamlets in rows', 'Steam pumps', 'Temples cleared of sand and houses'],
    materials: ['Plastered mud brick', 'Fired brick', 'Imported iron and glass', 'Painted shutters'],
    color: 0xc48a3c,
    env: { streets: 'mud', treeCover: 0.23, ground: P.mudBrickEgypt, fields: P.berseemGreen, fieldTones: COTTON, extent: 195, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45], [300, 0, 90]], fieldSize: [44, 60] },
  },
  {
    id: 'occupation',
    name: 'Occupation and Kingdom',
    from: 1882,
    to: 1952,
    tagline: 'Railway, sugar and barrage',
    summary:
      'British troops occupy Egypt in 1882, and British engineers, many of them from India, remake the river. The railway arrives in 1896 to 1897, a French-built sugar factory works at Nag Hammadi from the same years, and a barrage crosses the Nile in 1930. ' +
      'New streets of fired brick run from the station to the old town, with a police post, schools, a cathedral and a winter hotel. Greek, Italian and Levantine families keep many of the shops. ' +
      'Egypt becomes a kingdom, formally independent, in 1922, though British troops stay. Large estates grow much of the cane.',
    traits: ['Fired-brick public buildings with verandas', 'Neo-Mamluk mosques and palaces', 'Neo-Pharaonic schools', 'Twin-towered churches', 'Art Deco shops and cinemas', 'Factory chimneys'],
    materials: ['Fired brick and stucco', 'Iron and steel trusses', 'Louvred shutters', 'The first reinforced concrete'],
    color: 0x8f5a3a,
    env: { streets: 'macadam', treeCover: 0.24, ground: P.mudPlasterNile, fields: P.caneGreen, fieldTones: CANE, extent: 270, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45], [310, -30, 150], [-335, -255, 62], [225, 90, 70]], fieldSize: [40, 80] },
  },
  {
    id: 'republic',
    name: 'The Republic and the High Dam',
    from: 1952,
    to: 1974,
    tagline: 'The last flood',
    summary:
      'Army officers overthrow the king in July 1952, and in September a law limits what one owner may hold: the great estates are broken up. The state builds flats, schools, clinics and a governorate in plain concrete, and takes over the sugar company. ' +
      'The High Dam at Aswan, built with Soviet engineers and money, turns the river aside in May 1964, and that summer’s flood is the last here; about a hundred thousand Nubians, far to the south, are moved from their homes. ' +
      'For the first time a house can stand safely on the fields.',
    traits: ['Concrete frames and sun breakers', 'Walk-up flats in rows', 'Cooperatives', 'Canals full all year', 'The first houses on the fields'],
    materials: ['Reinforced concrete', 'Red brick from field silt', 'Pale paint', 'Terrazzo'],
    color: 0x5a7fa6,
    env: { streets: 'tarmac', treeCover: 0.24, ground: P.mudPlasterNile, fields: P.caneGreen, fieldTones: CANE, extent: 340, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45], [310, -30, 170], [-335, -255, 62], [225, 90, 80], [400, 50, 90], [-290, 80, 60]], fieldSize: [36, 90] },
  },
  {
    id: 'open-door',
    name: 'The Open Door and After',
    from: 1974,
    to: 2025,
    tagline: 'Red brick, bare concrete and rods in the sky',
    summary:
      'From 1974 the economy is opened to private and foreign money, and millions of Egyptians go to work in Libya, Iraq and the Gulf. They send home the price of a house: a concrete frame filled with red brick, built one floor at a time, with steel left standing for the next. ' +
      'The town doubles and doubles again, over the fields and along every road. Beside it are an aluminium works in the desert, a university, cruise boats at the quay and, from 2000, a new town on the plateau. ' +
      'The temple’s black ceilings are cleaned, and found to be blue.',
    traits: ['Unfinished frames with red-brick infill', 'Satellite dishes and roof tanks', 'Mosques under blocks of flats', 'Cruise boats moored side by side', 'State housing in the desert', 'Tuk-tuks'],
    materials: ['Reinforced concrete', 'Hollow red brick', 'Ceramic tile', 'Aluminium windows', 'Blue glass'],
    color: 0xb8623f,
    env: { streets: 'tarmac', treeCover: 0.22, ground: P.mudPlasterNile, fields: P.caneGreen, fieldTones: CANE, extent: 430, built: [[20, -22, 170], [-110, -10, 105], [130, 0, 120], [80, -122, 70], [-112, -485, 45], [310, -30, 185], [-335, -255, 62], [225, 90, 90], [410, 30, 130], [-290, 70, 70], [360, -232, 75], [-60, -150, 70], [-60, -240, 40]], fieldSize: [30, 90] },
  },
];
