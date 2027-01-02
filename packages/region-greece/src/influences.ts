import type { Influence } from '@ah/kit';

/**
 * Cross-pollination for Greece: ideas arriving (in), ideas sent out (out), and home-grown turning
 * points (home). `region` names the region these would link to; `at` is where on the globe.
 */
export const influences: Influence[] = [
  {
    id: 'corridor-houses', year: -2400, dir: 'home', place: 'The Argolid and Aegina', at: [37.55, 22.72],
    title: 'One plan on both sides of the gulf',
    text: 'Great houses with a line of rooms between two corridors are known at Lerna, on Aegina, at Thebes and in Messenia, all of the third millennium BC and all much alike. The type has no known parent abroad, and nothing like it is built after about 2200 BC.',
  },
  {
    id: 'minoan-court', year: -1400, dir: 'in', place: 'Crete', at: [35.3, 25.16],
    title: 'Columns and frescoes from Crete',
    text: 'Mycenaean palaces take their painted plaster, their columns that narrow towards the foot and much of their dress and ritual from Crete. The heart of the plan, a hall with a round hearth on one straight line with its porch, is the mainland’s own.',
  },
  {
    id: 'mycenaean-abroad', year: -1350, dir: 'out', place: 'Egypt, Cyprus and the Levant', region: 'egypt', at: [27.65, 30.9],
    title: 'Painted jars for Pharaoh’s city',
    text: 'Pots from the Argolid went by sea to Cyprus, Syria and Egypt. Hundreds of pieces were found at Amarna, the city of Akhenaten, and tests of the clay show that many were made near Mycenae and Berbati. They probably carried scented oil.',
  },
  {
    id: 'hittite-gates', year: -1250, dir: 'in', place: 'Hattusa (Turkey)', at: [40.02, 34.62],
    title: 'Giants’ walls in two countries',
    text: 'The Hittite capital has walls of huge blocks, corbelled passages and a gate with two lions, a century or so older than those of Mycenae. The two courts wrote to each other. A borrowing is possible but not proved, and the masonry is not the same.',
  },
  {
    id: 'egypt-stone', year: -620, dir: 'in', place: 'Egypt', region: 'egypt', at: [30.9, 30.59],
    title: 'Seen on the Nile',
    text: 'Greeks served and traded in Egypt from the mid seventh century BC and saw halls of stone columns there. Large sculpture and building in cut stone begin in Greece at about that time. Tools and some methods may have been learnt; the Doric order itself has no Egyptian model that scholars agree on.',
  },
  {
    id: 'corinthian-tile', year: -660, dir: 'home', place: 'Corinth and Isthmia', at: [37.91, 22.88],
    title: 'A roof of fired clay',
    text: 'The temple at Corinth of about 675 to 650 BC has the earliest firmly dated roof of fired tiles since the Bronze Age. A tiled roof is heavy and needs stiff walls and a lower pitch, so it helped to change the whole building. Corinth later sold roofs to Delphi and Epidauros.',
  },
  {
    id: 'corinthian-pottery', year: -625, dir: 'out', place: 'Etruria', region: 'italy', at: [42.0, 12.1],
    title: 'Corinthian pots in Etruscan tombs',
    text: 'Small oil flasks and jugs with rows of animals went from the potters’ quarter to every shore of the Mediterranean, and many lie in Etruscan tombs. A Roman story says that Demaratus, a noble of Corinth, settled at Tarquinia with potters; his son became king of Rome.',
  },
  {
    id: 'doric-west', year: -570, dir: 'out', place: 'Syracuse and southern Italy', region: 'italy', at: [37.06, 15.29],
    title: 'The Doric temple goes west',
    text: 'Corinth had founded Syracuse, by tradition in 733 BC. Its temple of Apollo, of the early sixth century BC, is among the first in the west with stone columns all round. The Greek cities of Sicily and Italy then build more and larger Doric temples than most of the old country.',
  },
  {
    id: 'athens-fifth', year: -440, dir: 'in', place: 'Athens', at: [37.97, 23.73],
    title: 'The standard set in Athens',
    text: 'With the money of its league Athens builds in marble on the Acropolis from 447 BC, and its mouldings, its thinner columns and its mixing of Doric and Ionic are studied everywhere. Cities of the Peloponnese, often its enemies, follow in local stone.',
  },
  {
    id: 'macedonian-court', year: -330, dir: 'in', place: 'Macedonia', at: [40.48, 22.32],
    title: 'Kings as builders',
    text: 'After 338 BC the kings of Macedon and their friends bring great houses with columned courts, pebble mosaics and gifts of buildings on a royal scale. The barrel vault built of wedge-shaped stones appears in Macedonian tombs and, at about the same time, in the tunnel of the stadium at Nemea.',
  },
  {
    id: 'mummius-loot', year: -146, dir: 'out', place: 'Rome', region: 'italy', at: [41.9, 12.5],
    title: 'A shipload of statues',
    text: 'Mummius sends bronzes and pictures from Corinth to Rome and to towns in Italy. "Corinthian bronze" becomes a collector’s word. Roman taste for Greek art and Greek architects, already strong, grows with every such cargo.',
  },
  {
    id: 'roman-colony', year: 15, dir: 'in', place: 'Rome and Italy', region: 'italy', at: [41.89, 12.48],
    title: 'The kit of a Roman town',
    text: 'Caesar’s colony brings the podium temple, the basilica as a law court, the triumphal arch, the vaulted shop and later the great bath. Much is built in the local stone by local masons, so that Roman plans stand in Greek blocks.',
  },
  {
    id: 'constantine-basilica', year: 330, dir: 'in', place: 'Rome and the Holy Land', region: 'israel', at: [31.78, 35.23],
    title: 'A hall for the new religion',
    text: 'Constantine’s churches in Rome and Palestine give Christians a public building: the timber-roofed hall with aisles and an apse. The form reaches Greece late. Few churches here can be dated before the middle of the fifth century.',
  },
  {
    id: 'constantinople-marble', year: 510, dir: 'in', place: 'Constantinople and Proconnesus', at: [40.6, 27.6],
    title: 'Churches in a ship’s hold',
    text: 'The quarries of an island near Constantinople cut columns, capitals and screens to standard sizes and ship them all round the Mediterranean. The great basilica at the harbour of Corinth was fitted out with them.',
  },
  {
    id: 'constantinople-dome', year: 1000, dir: 'in', place: 'Constantinople', at: [41.01, 28.98],
    title: 'The dome on four columns',
    text: 'The cross-in-square church, with a dome on four supports and vaults to the four sides, is worked out in the empire’s capital in the ninth and tenth centuries. Greek masons make it smaller and taller, and frame each stone of the wall in brick.',
  },
  {
    id: 'venetian-merchants', year: 1082, dir: 'in', place: 'Venice', region: 'italy', at: [45.44, 12.34],
    title: 'Merchants without customs duty',
    text: 'In 1082, or some years later, the emperor lets Venetians trade in his towns without paying duty, and Corinth is on the list. They ship oil and silk from its two harbours and keep a church there.',
  },
  {
    id: 'silk-to-palermo', year: 1147, dir: 'out', place: 'Palermo', region: 'italy', at: [38.11, 13.36],
    title: 'Weavers carried to Sicily',
    text: 'The Norman fleet of 1147 takes silk workers from Corinth and Thebes to the royal workshop at Palermo. Silk was already made there, so the captives strengthened the craft in Sicily and did not begin it.',
  },
  {
    id: 'frankish-gothic', year: 1230, dir: 'in', place: 'Burgundy and Champagne', region: 'france', at: [47.14, 4.95],
    title: 'A little Gothic',
    text: 'French lords and Cistercian monks bring pointed arches and ribbed vaults to a few abbeys and castles. Greek masons borrow a pointed doorway or a moulding now and then, and go on building domes.',
  },
  {
    id: 'renaissance-scholars', year: 1438, dir: 'out', place: 'Florence', region: 'italy', at: [43.77, 11.26],
    title: 'Greek books for Florence',
    text: 'The philosopher Gemistos Plethon of Mystras lectures on Plato at Florence during the church council of 1439, and other Greeks bring manuscripts and teach the language. Italian architects of the time study Roman ruins, for almost none has seen Greece.',
  },
  {
    id: 'sinan-dome', year: 1570, dir: 'in', place: 'Istanbul and Edirne', at: [41.68, 26.56],
    title: 'One dome on a square',
    text: 'Provincial mosques across the Balkans follow a type settled in the Ottoman capitals: a cube, a single dome, a porch of small domes and a pencil minaret. The Ottoman dome owes a debt to the Byzantine churches of the city.',
  },
  {
    id: 'venetian-bastions', year: 1700, dir: 'in', place: 'Venice', region: 'italy', at: [45.43, 12.35],
    title: 'Walls against guns',
    text: 'Venetian engineers, in the Morea from 1687 to 1715, bring the angled bastion, first worked out in Italy about 1500. Palamidi above Nafplio, built from 1711 to 1714 as a chain of separate forts, is among the last large works of the republic. It fell to the Ottomans the year after.',
  },
  {
    id: 'ottoman-house', year: 1720, dir: 'in', place: 'Istanbul and Bursa', at: [40.18, 29.06],
    title: 'The upper room over the street',
    text: 'From Bosnia to Anatolia well-off families of every faith live in much the same house: stone below, timber and plaster above, a gallery, and rooms that lean out over the lane with windows on three sides.',
  },
  {
    id: 'greek-revival', year: 1762, dir: 'out', place: 'London and Edinburgh', region: 'england', at: [51.51, -0.13],
    title: 'Measured drawings of Greek temples',
    text: 'James Stuart and Nicholas Revett publish the first volume of The Antiquities of Athens in 1762. Their work and that of later travellers, who also drew the columns of Corinth, starts a fashion for the heavy, baseless Greek Doric in Britain.',
  },
  {
    id: 'greek-revival-america', year: 1818, dir: 'out', place: 'Philadelphia', region: 'usa', at: [39.95, -75.15],
    title: 'Temples for banks',
    text: 'William Strickland’s Second Bank of the United States, begun in 1819, copies the Parthenon’s front. Sympathy for the Greek war adds to the taste, and new American towns are given names such as Corinth, Troy and Athens.',
  },
  {
    id: 'french-engineers', year: 1829, dir: 'in', place: 'Paris', region: 'france', at: [48.85, 2.35],
    title: 'Straight lines from the École',
    text: 'Stamatis Voulgaris of Corfu, who had served in the French army, plans the suburb of Pronoia at Nafplio and in 1828 is asked for a plan of Argos; the one followed there, of 1831, is by a German engineer, Rudolf de Borroczyn. Engineers of the French expedition to the Morea of 1828 to 1833 survey the land and rebuild forts, roads and quays.',
  },
  {
    id: 'lancaster-school', year: 1830, dir: 'in', place: 'London and Paris', region: 'england', at: [51.5, -0.1],
    title: 'Pupils who teach pupils',
    text: 'The monitorial school of Joseph Lancaster and Andrew Bell lets one master run a hall of a hundred children, with older ones teaching the rest. Greece takes it over from a French manual and makes it the official method in 1830.',
  },
  {
    id: 'munich-athens', year: 1836, dir: 'in', place: 'Munich, Berlin and Athens', at: [48.14, 11.58],
    title: 'The temple front comes home',
    text: 'King Otto’s architects, Leo von Klenze, Friedrich von Gärtner and the pupils of Schinkel, build the new capital in a Greek manner learnt in Germany. Within a generation local builders put its pilasters, gables and clay antefixes on ordinary houses all over the country.',
  },
  {
    id: 'currants-england', year: 1850, dir: 'out', place: 'Britain', region: 'england', at: [53.41, -2.99],
    title: 'Corinth in the pudding',
    text: 'The word currant comes from "raisins of Corinth". British kitchens take most of the crop in the nineteenth century, and the trade pays for the quays, stores, theatres and villas of the Gulf.',
  },
  {
    id: 'railway-france', year: 1885, dir: 'in', place: 'Germany, Belgium and France', region: 'france', at: [50.63, 3.06],
    title: 'A narrow line round the Peloponnese',
    text: 'In 1882 the government of Charilaos Trikoupis signs a contract for a railway of one metre gauge round the Peloponnese, cheap to lay in hill country. A Greek company builds it. Its first engines come from Krauss in Germany and later ones from Belgium and Alsace, and French engineers design its station in Athens.',
  },
  {
    id: 'suez-panama', year: 1882, dir: 'in', place: 'Suez', region: 'egypt', at: [30.59, 32.27],
    title: 'After Suez, the Isthmus',
    text: 'The Suez Canal, opened in 1869, makes other cuts seem possible. István Türr, a Hungarian general, wins the concession, and work starts in 1882. The company fails, a Greek one finishes in 1893, and the canal proves too narrow for the ships it was meant to earn from.',
  },
  {
    id: 'greeks-to-america', year: 1900, dir: 'out', place: 'New York and Chicago', region: 'usa', at: [41.88, -87.63],
    title: 'Currant growers in America',
    text: 'After the price of currants falls in 1893, hundreds of thousands of people, many from the Peloponnese, leave for the United States before the 1920s. Money sent home pays for new houses in the villages they left.',
  },
  {
    id: 'asia-minor-1922', year: 1923, dir: 'in', place: 'Asia Minor', at: [38.42, 27.14],
    title: 'A million people with what they could carry',
    text: 'Some 1.2 million Orthodox Christians come to Greece from Turkey between 1922 and 1924, and between 350,000 and 400,000 Muslims go the other way under the convention of January 1923. The state and an international commission build streets and villages of small standard houses.',
  },
  {
    id: 'karagiozis', year: 1890, dir: 'in', place: 'Istanbul', at: [41.0, 28.97],
    title: 'A shadow behind a cloth',
    text: 'The Ottoman shadow play of Karagöz becomes the Greek Karagiozis, a hungry barefoot man who outwits the pasha. Players from Patras give it its Greek form about 1890 and take it round the squares and open-air theatres of the towns.',
  },
  {
    id: 'bauhaus-concrete', year: 1932, dir: 'in', place: 'Dessau and Paris', at: [51.84, 12.23],
    title: 'Modern architecture as state policy',
    text: 'Young Greek architects design hundreds of schools in the manner of the Bauhaus and Le Corbusier from 1930. In 1933 the international congress of modern architects meets on a ship bound from Marseilles to Athens. State hotels of the 1950s and 1960s carry the line on in bare concrete.',
  },
  {
    id: 'domino-frame', year: 1955, dir: 'in', place: 'Paris', region: 'france', at: [48.84, 2.27],
    title: 'The frame that anyone can fill',
    text: 'Le Corbusier drew a house as slabs, posts and a stair in 1914. Few Greek builders knew the drawing, but the polykatoikia is just that frame, filled with brick by small contractors to a pattern set by the building code.',
  },
  {
    id: 'marshall-aid', year: 1948, dir: 'in', place: 'Washington', region: 'usa', at: [38.9, -77.04],
    title: 'American money, roads and engineers',
    text: 'American aid from 1947, and the Marshall Plan from 1948, rebuild roads, bridges and ports broken in the war and pay for the army in the civil war. The canal is cleared with the help of American army engineers.',
  },
  {
    id: 'eu-roads', year: 1995, dir: 'in', place: 'Brussels', at: [50.85, 4.35],
    title: 'Roads with a blue sign',
    text: 'Greece joins the European Community on 1 January 1981. Funds for poorer regions pay a large part of its motorways, railways, sewers and culture halls from the late 1980s on.',
  },
];
