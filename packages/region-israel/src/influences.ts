import type { Influence } from '@ah/kit';

/**
 * Cross-pollination for Israel: ideas arriving (in), ideas sent out (out), and home-grown turning
 * points (home). `region` names the region these would link to; `at` is where on the globe.
 */
export const influences: Influence[] = [
  {
    id: 'egyptian-rule', year: -1300, dir: 'in', place: 'Egypt', region: 'egypt', at: [25.7, 32.64],
    title: 'The governor from the Nile',
    text: 'Egypt rules Canaan for some three centuries, from the fifteenth to the twelfth BC. In its garrison towns stand square houses of mud brick with a central hall, some on a bed of clean sand as the Egyptians laid it, and stone door frames cut with the titles of officials. Local temples take over a stair, a column or painted plaster, and keep their own plan.',
  },
  {
    id: 'aegean-settlers', year: -1150, dir: 'in', place: 'The Aegean', region: 'greece', at: [37.73, 22.75],
    title: 'Hearths from across the sea',
    text: 'In the twelfth century BC the Philistines settle in the southern plain. Their painted pots, their loom weights and the hearths in the middle of their rooms look back to Greece, Crete and Cyprus, and a study of ancient DNA from Ashkelon published in 2019 also found southern European ancestry. Within a few generations they build much as their neighbours do.',
  },
  {
    id: 'phoenician-ashlar', year: -950, dir: 'in', place: 'Tyre (Lebanon)', at: [33.27, 35.2],
    title: 'Cut stone and cedar for the king',
    text: 'The Book of Kings says that Hiram of Tyre sent cedar and masons to King Solomon. Closely fitted blocks laid in headers and stretchers do appear in royal buildings of Israel and Judah between the tenth and the eighth century BC. Whether the skill came from Phoenicia or grew up on both sides of the border is argued, since little of that age has been dug at Tyre.',
  },
  {
    id: 'volute-capital', year: -850, dir: 'out', place: 'Cyprus and the Aegean', region: 'greece', at: [39.1, 26.55],
    title: 'The capital with two scrolls',
    text: 'More than thirty stone capitals with a pair of large volutes springing from a triangle are known from palaces of Israel and Judah, from about the ninth century BC on. Similar ones stand in tombs on Cyprus, and by about 600 BC Greeks of Lesbos and the coast opposite use the Aeolic capital. A link by way of Phoenicia and Cyprus is likely, though no one has proved it.',
  },
  {
    id: 'assyrian-court', year: -690, dir: 'in', place: 'Assyria (northern Iraq)', at: [36.36, 43.15],
    title: 'Rooms round an open court',
    text: 'After the conquest of 734 to 732 BC official buildings follow a new plan: a large square court with rows of rooms on every side and a reception room with a broad opening. The best examples are at Megiddo, a provincial capital. It is the plan of houses and palaces in Assyria itself, at a smaller size.',
  },
  {
    id: 'greek-plan', year: -150, dir: 'in', place: 'Greece and Alexandria', region: 'greece', at: [31.2, 29.92],
    title: 'Straight streets and plaster like marble',
    text: 'Under the Ptolemies and the Seleucids, towns such as Maresha are laid out in blocks with a market place, and walls are coated in plaster moulded and painted to look like blocks of coloured marble. People of many origins live there and use Greek for business. Their tombs have gabled niches like those of Alexandria.',
  },
  {
    id: 'herod-rome', year: -20, dir: 'in', place: 'Rome and Campania', region: 'italy', at: [40.75, 14.49],
    title: 'Roman rooms without figures',
    text: 'King Herod knows Rome and builds with its concrete, its baths and its wall painting. Rich houses in Jerusalem follow him, with frescoed panels, stucco ceilings and black and white mosaic. Most leave out people and animals, in keeping with the way the commandment on images was then understood, and put stepped ritual baths beside the hot bath.',
  },
  {
    id: 'roman-city', year: 200, dir: 'in', place: 'Rome', region: 'italy', at: [41.9, 12.5],
    title: 'The kit of a Roman city',
    text: 'Roads are paved for the legions, and with the rank of a city come the things a city has: a colonnaded street, a temple on a podium, a basilica, heated baths and an aqueduct. Marble arrives by ship from Asia Minor and red granite from Egypt. The patterns on the mosaic floors are those of North Africa, Antioch and Italy.',
  },
  {
    id: 'basilica', year: 330, dir: 'in', place: 'Rome and Constantinople', region: 'italy', at: [41.9, 12.51],
    title: 'The basilica as church and synagogue',
    text: 'Constantine takes the hall of Roman law courts, with its nave, aisles and apse, for the churches he founds in Rome, Jerusalem and Bethlehem. In time nearly every town has one. From the fifth century many synagogues are built on nearly the same plan, with an apse or a shrine for the scrolls, a chancel screen and a mosaic floor, most of them turned towards Jerusalem.',
  },
  {
    id: 'synagogue-abroad', year: 350, dir: 'out', place: 'Ostia and the Mediterranean', region: 'italy', at: [41.75, 12.29],
    title: 'A hall for reading and prayer',
    text: 'The synagogue, a hall where a congregation meets to hear the scriptures, is known in Egypt from inscriptions of the third century BC and in Judaea from buildings of the first century BC and the first AD. Jewish communities build them all round the Mediterranean, each in the local way. That at Ostia, the port of Rome, has a shrine for the scrolls, added in the fourth century, on the side towards Jerusalem. Church and mosque also gather the people indoors, as most temples did not.',
  },
  {
    id: 'umayyad-mosque', year: 715, dir: 'in', place: 'Damascus (Syria)', at: [33.51, 36.31],
    title: 'The great mosque with a court',
    text: 'The Umayyad caliphs at Damascus build mosques of one kind through Syria and Palestine: a walled court with porticoes, and a wide shallow hall along the side towards Mecca, its roof on rows of columns. Builders and mosaic workers trained in Byzantine ways do much of the work. The White Mosque of Ramla is of the same years as the great mosque of Damascus.',
  },
  {
    id: 'pointed-arch-789', year: 789, dir: 'out', place: 'Egypt, Sicily and beyond', region: 'italy', at: [38.12, 13.36],
    title: 'A pointed arch with a date on it',
    text: 'The underground reservoir at Ramla, dated by its inscription to AH 172, that is 789, is carried on pointed arches throughout. (A study of 2019 argues from its construction for a date a century later.) Slightly pointed ones are older in Syria; here the whole structure depends on them. The form is in use near Cairo by 879, in Tunisia and in Sicily, and at Monte Cassino and Cluny in the late eleventh century. By which road it reached the north is still discussed.',
  },
  {
    id: 'pilgrim-copies', year: 1020, dir: 'out', place: 'Bologna and western Europe', region: 'italy', at: [44.49, 11.35],
    title: 'Holy places built again at home',
    text: 'Pilgrims from the West are on the road through Lydda from the fourth century. They carry home measurements, oil and earth, and later build copies of the tomb of Christ: Santo Stefano at Bologna has one. Saint George, whose tomb they saw at Lydda, becomes a patron of Genoa and Catalonia, and later of England.',
  },
  {
    id: 'french-romanesque', year: 1150, dir: 'in', place: 'Burgundy, Provence and Italy', region: 'france', at: [46.43, 4.66],
    title: 'Masons from the West',
    text: 'The churches of the Kingdom of Jerusalem have the plan of Romanesque churches in Burgundy and Provence: three aisles, three apses, clustered piers and groin vaults. The pointed arch, already used at Cluny, was at home here before the Crusaders came. The roofs are flat terraces of stone, as timber was scarce.',
  },
  {
    id: 'templar-rounds', year: 1185, dir: 'out', place: 'London', region: 'england', at: [51.51, -0.11],
    title: 'Round churches of the Templars',
    text: 'The Knights Templar, who held castles such as Latrun, built some of their churches in Europe with a round nave, after the church of the Holy Sepulchre in Jerusalem. The Temple Church in London was consecrated in 1185 by Heraclius, the patriarch of Jerusalem, who had come to ask for help against Saladin.',
  },
  {
    id: 'crusader-castles', year: 1196, dir: 'out', place: 'France and England', region: 'france', at: [49.24, 1.4],
    title: 'What castle builders took home',
    text: 'Crusaders besieged and built castles in Syria and Palestine for two centuries. Rounded towers, close-set arrow slits and a second ring of walls appear in the West in the same years, as at Richard the Lionheart’s Château Gaillard, built from 1196 to 1198. How much was learned here and how much was thought out at home is debated.',
  },
  {
    id: 'mamluk-manner', year: 1318, dir: 'in', place: 'Cairo and Damascus', region: 'egypt', at: [30.05, 31.26],
    title: 'The sultan’s road',
    text: 'Baybars and his successors rule from Cairo and ride to Damascus through this town. They bring inscriptions in tall letters, a pair of lions as Baybars’s badge, and domed tombs with a porch. The White Tower of 1318 is of the square Syrian kind, with pointed niches that recall Crusader work.',
  },
  {
    id: 'ottoman-manner', year: 1570, dir: 'in', place: 'Istanbul', at: [41.01, 28.97],
    title: 'Forts and fountains from the capital',
    text: 'Orders from Istanbul in the 1570s set up forts along the roads to Egypt and to Mecca, on one plan: a square with corner towers and a small mosque in the yard. The road fort at Ras al-Ayn is one of them. Fountains given by governors follow. The town’s houses take little from the capital.',
  },
  {
    id: 'central-hall', year: 1870, dir: 'in', place: 'Beirut (Lebanon)', at: [33.89, 35.5],
    title: 'The house with three arches',
    text: 'In the middle of the nineteenth century merchants in Beirut build a new kind of house: a hall running through the middle, rooms on either side and a window of three arches at the end. It spreads along the coast to Haifa and Jaffa and then inland with the money from silk and oranges. The triple window is often traced to Venice.',
  },
  {
    id: 'templers', year: 1871, dir: 'in', place: 'Württemberg', region: 'germany', at: [48.78, 9.18],
    title: 'Villages of the Temple Society',
    text: 'The Temple Society, a Protestant movement from Württemberg (no kin of the medieval knights), founds colonies at Haifa in 1868 to 1869, at Sarona in 1871 and at Wilhelma in 1902. Their straight tree-lined streets, tiled stone houses, steam mills and coaches are the nearest pattern for the farming villages that follow. The British interned them during the Second World War and sent many abroad, and few came back.',
  },
  {
    id: 'marseilles-tiles', year: 1880, dir: 'in', place: 'Marseilles', region: 'france', at: [43.36, 5.35],
    title: 'Red roofs off the ship',
    text: 'Interlocking clay tiles pressed by steam in the works round Marseilles are shipped to every port of the Mediterranean. With them comes a roof of light sawn timber that needs no stone vault under it. Arab merchants, German Templers and Jewish colonists all use them, and a town of pale domes begins to turn red.',
  },
  {
    id: 'rothschild', year: 1883, dir: 'in', place: 'Paris', region: 'france', at: [48.87, 2.34],
    title: 'The Baron’s officials',
    text: 'The first Jewish colonies run out of money and water within a year or two, and Baron Edmond de Rothschild in Paris takes on several of them. He sends French gardeners, engineers and managers, who build rows of houses, synagogues, schools and hospitals, plant Bordeaux vines and dig deep cellars for the wine. In 1900 he passes the colonies to another body.',
  },
  {
    id: 'kibbutz', year: 1910, dir: 'home', place: 'The Jordan valley and the plain', at: [32.71, 35.57],
    title: 'A village with one kitchen',
    text: 'In 1910 a group of young workers from eastern Europe at Degania takes on a farm in common, with no wages and no private land. As such groups grow, the kibbutz finds its own plan: a dining hall on a lawn in the middle, children’s houses near it, small dwellings round them, and the farmyard down wind. More than two hundred and fifty have been founded.',
  },
  {
    id: 'garden-suburb', year: 1921, dir: 'in', place: 'Letchworth and London', region: 'england', at: [51.98, -0.23],
    title: 'Town planning by ordinance',
    text: 'A Town Planning Ordinance of 1921 brings English practice to Palestine: plans for whole towns, building lines, zones and garden suburbs with houses in their own plots. Patrick Geddes, and later Clifford Holliday for Lydda, draw schemes. Few are carried out in full, and the roads they drew are often still there.',
  },
  {
    id: 'white-city', year: 1933, dir: 'in', place: 'Dessau and central Europe', region: 'germany', at: [51.84, 12.23],
    title: 'Flat roofs from Europe',
    text: 'In the 1930s architects who had trained in Germany, Belgium, France and Italy, a few at the Bauhaus itself, put up thousands of plain white blocks in Tel Aviv. They cut the large windows down to strips and set balconies in front of them for shade. The colonies and towns of the plain follow at two and three storeys.',
  },
  {
    id: 'police-forts', year: 1941, dir: 'in', place: 'Calcutta and London', region: 'india', at: [22.57, 88.36],
    title: 'The policeman from Bengal',
    text: 'Sir Charles Tegart, formerly head of the police in Calcutta, is sent to Palestine in 1937 and advises a chain of strong police stations. About sixty are built in the early 1940s, in reinforced concrete to a few standard plans by the Public Works Department. Those at Ramla and Latrun are among them.',
  },
  {
    id: 'hut-imports', year: 1950, dir: 'in', place: 'Sweden and Finland', at: [59.33, 18.06],
    title: 'Wooden houses for a hot country',
    text: 'Between 1948 and the end of 1951 the population of Israel doubles. To replace tents quickly thousands of timber huts and houses are bought in sections abroad, many from Finland, though people called them Swedish huts. They came from a land of snow and could be hot in summer, but some outlasted the camps they were bought for.',
  },
  {
    id: 'solar-heater', year: 1955, dir: 'home', place: 'The coastal plain', at: [32.0, 34.8],
    title: 'Hot water from the roof',
    text: 'With fuel short, the engineer Levi Yissar sells the first solar water heaters in the country in the 1950s. After the oil crisis of 1973 the state requires them on new housing, from 1980, usually called the first national rule of the kind. A sloping panel and a white tank for every flat become part of the skyline.',
  },
  {
    id: 'mass-housing', year: 1957, dir: 'in', place: 'France and northern Europe', region: 'france', at: [48.9, 2.45],
    title: 'Blocks by the kilometre',
    text: 'The public housing of the 1950s and 1960s belongs to the same movement as the estates round Paris, Stockholm and Moscow: long parallel blocks in open ground, a few standard flats, and a school and shops to each neighbourhood. The first new towns also borrow from the English ones. From the 1960s whole walls are cast in factories.',
  },
  {
    id: 'drip-irrigation', year: 1965, dir: 'out', place: 'California and India', region: 'usa', at: [36.75, -119.77],
    title: 'Water by the drop',
    text: 'The engineer Simcha Blass and the kibbutz of Hatzerim begin in 1965 to make plastic pipes that let water out drop by drop at each plant. The method uses less water than sprinklers and suits poor soil. It is soon taken up in California, and later in India, Spain and China.',
  },
  {
    id: 'american-mall', year: 1985, dir: 'in', place: 'The United States', region: 'usa', at: [44.88, -93.33],
    title: 'The street moves indoors',
    text: 'The Ayalon Mall at Ramat Gan, opened in 1985, is usually called the first shopping mall in Israel on the American pattern: one floor of shops under one roof, away from the town centre, with its own car park. The Dizengoff Center in Tel Aviv, opened in stages from 1977, is older but stands in the middle of the city. Within some fifteen years most towns have a mall, and the shops of its main street feel it.',
  },
];
