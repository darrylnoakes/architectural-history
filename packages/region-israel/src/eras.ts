import { P, mix, type Era, type FieldStyle, type GroundStyle } from '@ah/kit';

/*
 * Dates before about 700 BC are approximate and argued over. The open ground is scrub and stony
 * pasture, green from December to April and straw-coloured for the rest of the year: the tones here
 * are a middle one. Fields are wheat and barley, olives and vines from first to last; sesame, cotton
 * and sugar in the Middle Ages; orange groves above all from 1880 to 1960. The hills lose their oaks
 * by degrees until about 1900, and pine forest is planted from the 1920s. Trees are the town plan's.
 */
/** Olive orchard, vineyard and orange grove seen from above: leaf over pale or red earth. */
const OLIVES = mix(P.oliveLeaf, P.rendzinaSoil, 0.35);
const VINES = mix(P.vineLeaf, P.terraRossa, 0.3);
const GROVE = mix(P.citrusLeaf, P.hamraSoil, 0.12);
const LOAM = mix(P.hamraSoil, mix(P.soil, P.rendzinaSoil, 0.5), 0.55);
/** Trodden lanes of a town of mud brick on limestone, and of one of stone. */
const TELL = mix(P.mudBrickCanaan, P.nariChalk, 0.3);
const LANE = mix(P.mizziLimestone, P.earth, 0.35);

/** Every field has some of the bare earth in it: this is dry country, and a field is sown thin. */
const dry = (l: number[], t = 0.3): number[] => l.map((c) => mix(c, P.rendzinaSoil, t));
const GRAIN = dry([P.barleyField, P.wheatRipe, OLIVES, P.wheatGreen, P.summerGrass], 0.36);
const MIXED = dry([P.wheatRipe, OLIVES, VINES, P.wheatStubble, P.summerGrass, LOAM], 0.36);
const MEDIEVAL = dry([P.wheatRipe, OLIVES, P.wheatStubble, P.cottonField, P.summerGrass, LOAM], 0.38);
const GROVES = dry([mix(GROVE, P.wheatStubble, 0.45), P.wheatStubble, OLIVES, P.wheatRipe, P.summerGrass, LOAM], 0.3);
const STATE = dry([P.cottonField, GROVE, P.wheatRipe, P.wheatGreen, LOAM], 0.18);

/** Where the built-up ground lies in each age: the mound, the quarter at the crossroads, the caliphs' square, the colony, the estates. */
type Built = [x: number, z: number, r: number, trodden?: number][];
/** The ground of a town lived in for centuries: trodden bare to the last corner. Of the estates and the colony: half so. */
const worn = (l: Built, t = 0.9): Built => l.map(([x, z, r]) => [x, z, r, t]);

/** Old fields are small and crooked, each with the stones picked out of it heaped along its edge; those of the plain since 1948 are wide and ruled. */
const STONY: FieldStyle = { wander: 0.95, edge: 'wall', edgeWidth: 1.1, furrows: 0.3, headland: 0 };
const BALKS: FieldStyle = { wander: 0.8, edge: 'balk', edgeWidth: 1, furrows: 0.35, headland: 0 };
const HEDGED: FieldStyle = { wander: 0.45, edge: 'hedge', edgeWidth: 1.6, furrows: 0.3, headland: 2 };
const WIDE: FieldStyle = { wander: 0.25, edge: 'balk', edgeWidth: 1.4, furrows: 0.45, headland: 4 };
/** Nothing stays green round a house here but what is watered. */
const DRY = { earth: mix(P.rendzinaSoil, P.nariChalk, 0.35), lawn: mix(P.summerGrass, P.rendzinaSoil, 0.45), path: mix(P.rendzinaSoil, P.nariChalk, 0.55) };
const OLD: GroundStyle = { ...DRY, plots: ['yard', 'dust', 'yard'], wear: 1, verge: 0.6, paths: 0.6, bounds: 0.15 };
const MOUND_TOWN: GroundStyle = { ...DRY, plots: ['dust', 'yard'], wear: 1, verge: 0.6, paths: 0.5, bounds: 0.1, reach: 10 };
const GARDENS: GroundStyle = { ...DRY, lawn: mix(P.grass, P.summerGrass, 0.55), plots: ['yard', 'kitchen', 'dust', 'yard'], wear: 0.8, verge: 0.5, paths: 0.6, bounds: 0.35 };
const MODERN: GroundStyle = { ...DRY, lawn: mix(P.grass, P.summerGrass, 0.4), plots: ['lawn', 'yard', 'paved', 'rough'], wear: 0.5, verge: 0.5, paths: 0.8, bounds: 0.3 };
const HILLTOP: Built = worn([[172, -20, 58], [215, -20, 66], [262, -20, 58]]);
const CROSSROADS: Built = worn([[14, -100, 62], [16, -30, 64], [14, 44, 58]]);
const SQUARE: Built = worn([[-74, -112, 56], [-154, -108, 56], [-74, -30, 58], [-154, -30, 58], [-74, 44, 56], [-154, 44, 56], [-36, -70, 46], [-36, 10, 46]]);
const KNOT: Built = worn([[-60, -112, 62], [-150, -100, 60], [-70, -20, 62], [-150, -20, 60], [-70, 54, 58], [-150, 50, 56], [16, 30, 56], [10, -110, 48], [44, -92, 46], [46, -30, 46], [6, -40, 44]]);
const COLONY: Built = worn([[-408, 224, 46], [-344, 224, 52], [-284, 224, 44]], 0.45);
const STATION: Built = worn([[-452, -86, 40], [-400, -160, 34], [-226, -158, 38]], 0.7);
const SOUTH: Built = worn([[-190, 420, 50], [-110, 420, 52], [-190, 500, 56], [-110, 500, 56], [-50, 470, 46], [-180, 575, 44], [-90, 575, 46], [30, 430, 46], [90, 430, 46], [150, 440, 46], [80, 480, 44], [180, 490, 40], [84, 585, 50], [250, 505, 34]], 0.5);
const ESTATES: Built = worn([[-190, 150, 66], [-100, 150, 66], [-10, 150, 66], [60, 150, 56], [-190, 250, 70], [-100, 250, 70], [-10, 250, 70], [60, 250, 60], [-190, 330, 60], [-100, 330, 60], [-10, 330, 60], [-270, 20, 60], [-270, 110, 60]], 0.4);
export const eras: Era[] = [
  {
    id: 'early-bronze', name: 'The First Walled Towns', from: -3300, to: -2500,
    tagline: 'Early Bronze Age: broad rooms and thick walls',
    summary:
      'Farmers on a hill above a spring grow wheat, olives and vines, and bury their dead in caves. Their houses are first oval, then square-cornered, entered in the long side. ' +
      'Oil and wine go down to Egypt, whose traders live among them for a while. ' +
      'About 3000 BC many villages draw together into towns with stone walls and temples. By 2500 BC the towns have been left, and nobody is sure why.',
    traits: ['Oval houses, then broad rooms', 'Walls of field stone with rounded towers', 'Temples like large houses', 'Burial caves used for generations', 'Treading floors cut in the rock'],
    materials: ['Field stone', 'Mud brick', 'Brushwood and mud roofs', 'Lime plaster'], color: 0x9c8052,
    env: { streets: 'track', treeCover: 0.34, ground: TELL, fields: P.wheatStubble, fieldTones: GRAIN, extent: 110, built: HILLTOP, fieldSize: [14, 24], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.35 },
  },
  {
    id: 'intermediate', name: 'The Empty Mound', from: -2500, to: -2000,
    tagline: 'Intermediate Bronze Age: herders and shaft tombs',
    summary:
      'For some five centuries there are almost no towns in the country. People live in hamlets and camps, keep flocks and plant a little grain. ' +
      'What they leave is mostly graves: hundreds of shafts cut in the chalk, each with a small chamber and usually one body. ' +
      'The old town on the hill falls in and grass grows over it.',
    traits: ['Ruined walls under grass', 'Shaft tombs, one burial in each', 'Tents and small huts'],
    materials: ['Goat-hair cloth', 'Rock cut with a pick', 'Field stone'], color: 0x8b8a5e,
    env: { streets: 'track', treeCover: 0.38, ground: mix(P.bathaScrub, P.summerGrass, 0.4), fields: P.wheatStubble, fieldTones: GRAIN, extent: 60, built: [], fieldSize: [14, 22], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.1 },
  },
  {
    id: 'middle-bronze', name: 'Canaanite City-States', from: -2000, to: -1550,
    tagline: 'Middle Bronze Age: earth ramparts and standing stones',
    summary:
      'Towns return, each under its own ruler, in the land its neighbours call Canaan. They are shut in by huge banks of earth with a plastered slope, a stone tower and a deep gate. ' +
      'Inside are a palace, houses round yards, and a temple as thick-walled as a fort. ' +
      'At Gezer ten tall stones are set up in a row, and a stepped tunnel is cut down through the rock, probably in this age, to reach water.',
    traits: ['Plastered earth ramparts', 'Gates with three pairs of piers', 'Arches of mud brick', 'Tower temples', 'Rows of standing stones'],
    materials: ['Beaten earth and chalk', 'Mud brick', 'Huge undressed stones', 'Lime plaster'], color: 0xb08a55,
    env: { streets: 'track', treeCover: 0.3, ground: TELL, fields: P.wheatRipe, fieldTones: GRAIN, extent: 135, built: HILLTOP, fieldSize: [15, 26], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.6 },
  },
  {
    id: 'late-bronze', name: 'Under Egypt', from: -1550, to: -1150,
    tagline: 'Late Bronze Age: Pharaoh’s vassals',
    summary:
      'From the fifteenth century BC, for some three hundred years, Canaan belongs to the kings of Egypt. The local rulers stay, pay tribute and complain of one another: about a dozen letters from rulers of Gezer were found in the Egyptian archive at Amarna. ' +
      'Few towns build new walls. The rich have fine houses with pillars, and Egyptian officials live in square houses of mud brick in the manner of the Nile. ' +
      'After about 1230 BC town after town burns, and by 1130 the Egyptians have gone.',
    traits: ['Few new town walls', 'Pillared houses of two storeys', 'Egyptian governors’ residences', 'Temples with a raised holy place'],
    materials: ['Mud brick', 'Cedar for a few', 'Painted plaster', 'Imported pottery'], color: 0xc09a4e,
    env: { streets: 'track', treeCover: 0.27, ground: TELL, fields: P.wheatRipe, fieldTones: GRAIN, extent: 130, built: HILLTOP, fieldSize: [15, 26], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.65 },
  },
  {
    id: 'iron-1', name: 'Philistines and Hill Villages', from: -1150, to: -980,
    tagline: 'Early Iron Age: a new people on the plain',
    summary:
      'On the coastal plain live the Philistines, whose pottery and cooking show that some of them came from the Aegean world. In the hills are hundreds of new small villages, usually linked with the early Israelites. ' +
      'The town lies between the two. ' +
      'A new kind of house appears, with rows of stone pillars, that will be built for the next five hundred years.',
    traits: ['The pillared house', 'Grain pits lined with stone', 'Small towns on old ruins'],
    materials: ['Field stone', 'Monolithic stone pillars', 'Mud brick', 'Beams and rolled mud'], color: 0x9e6b4a,
    env: { streets: 'track', treeCover: 0.26, ground: TELL, fields: P.wheatRipe, fieldTones: GRAIN, extent: 115, built: HILLTOP, fieldSize: [15, 25], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.55 },
  },
  {
    id: 'iron-2', name: 'Israel and Judah', from: -980, to: -733,
    tagline: 'The chambered gate and the pillared house',
    summary:
      'Two kingdoms, Israel in the north and Judah in the south, rule the hills, and this town lies near the border of both. It is given a gate with six chambers, a wall of two skins with rooms between, and a building of cut stone for its governor. ' +
      'The Book of Kings says that Solomon built at Gezer; archaeologists have long argued whether such gates belong to the tenth century BC or the ninth, and recent radiocarbon dates at Gezer favour the tenth. ' +
      'In 734 to 732 BC the Assyrians take the town.',
    traits: ['Gates of four and six chambers', 'Casemate walls', 'Cut stone for the crown alone', 'Pillared storehouses', 'Horned altars'],
    materials: ['Ashlar limestone', 'Field stone', 'Mud brick', 'Cedar beams for the king'], color: 0xa9763f,
    env: { streets: 'track', treeCover: 0.24, ground: TELL, fields: P.wheatRipe, fieldTones: MIXED, extent: 145, built: HILLTOP, fieldSize: [16, 27], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.75 },
  },
  {
    id: 'empires', name: 'Assyria, Babylon and Persia', from: -733, to: -332,
    tagline: 'Governors, olive oil and an empty century',
    summary:
      'The plain comes under Assyria, part as provinces and part under local kings who pay tribute. Its officials live in houses round an open court, and two contracts in cuneiform, of 651 and 649 BC, come from Gezer. ' +
      'Nearby Ekron presses olive oil on a scale not seen before. Babylon’s armies end that between 604 and 586 BC and deport many people. ' +
      'Under the Persians, from 539 BC, some return to the district round Jerusalem, now called Yehud. Whether it reached as far as this town is argued; the mound is only thinly lived on.',
    traits: ['Buildings round an open court', 'Oil presses with beams and weights', 'Square forts', 'Rock tombs with benches'],
    materials: ['Mud brick', 'Field stone', 'Pressing stones', 'Chalk cut underground'], color: 0x8d6d58,
    env: { streets: 'track', treeCover: 0.23, ground: TELL, fields: P.wheatRipe, fieldTones: MIXED, extent: 110, built: HILLTOP, fieldSize: [17, 28], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.55 },
  },
  {
    id: 'hellenistic', name: 'Greeks and Hasmoneans', from: -332, to: -63,
    tagline: 'Plaster, cellars in the chalk and a conquest',
    summary:
      'After Alexander the country is ruled first from Alexandria and then from Antioch. Greek coins, wine jars and plastered walls arrive, and under the houses rooms are cut in the soft chalk for presses, pigeons and water. ' +
      'In 167 BC a revolt breaks out at the nearby village of Modi’in. Its leaders’ family, the Hasmoneans, become rulers of Judaea, and about 142 BC Simon takes this town, puts its people out and settles Jews who keep the Law. ' +
      'Stepped baths for ritual washing appear in its houses.',
    traits: ['Rooms cut underground', 'Painted and moulded plaster', 'Added towers on old walls', 'The first ritual baths'],
    materials: ['Chalk', 'Drafted limestone blocks', 'Lime plaster'], color: 0x5f8a94,
    env: { streets: 'track', treeCover: 0.21, ground: TELL, fields: P.wheatRipe, fieldTones: MIXED, extent: 150, built: HILLTOP, fieldSize: [17, 28], fieldStyle: STONY, groundStyle: MOUND_TOWN, farmed: 0.8 },
  },
  {
    id: 'early-roman', name: 'Herod and the Revolts', from: -63, to: 135,
    tagline: 'Down from the mound, and two wars',
    summary:
      'Rome takes the country in 63 BC and lets Herod rule it as king from 37 to 4 BC. The town moves down to the crossroads, where Lydda is a busy market of weavers and scholars. ' +
      'The first synagogue buildings known in the country and rock tombs with rolling stones belong to this time. ' +
      'Two revolts against Rome, from 66 to 70 and from 132 to 135, end in defeat. Lydda is burnt in 66 and rebuilt, and after the second many villages in the foothills are not lived in again.',
    traits: ['Benched halls for assembly', 'Ritual baths and stone vessels', 'Ornament without figures', 'Hiding tunnels under houses', 'Blocks with a sunk margin'],
    materials: ['Drafted ashlar', 'Rock-cut chalk', 'Fresco and stucco', 'Plain mosaic'], color: 0xb48e5c,
    env: { streets: 'track', treeCover: 0.2, ground: LANE, fields: P.wheatRipe, fieldTones: MIXED, extent: 190, built: CROSSROADS, fieldSize: [17, 29], fieldStyle: STONY, groundStyle: OLD, farmed: 0.9 },
  },
  {
    id: 'late-roman', name: 'A Roman City', from: 135, to: 324,
    tagline: 'Columns, baths and a mosaic floor',
    summary:
      'In 199 or 200 the emperor Septimius Severus makes Lydda a city under the name Diospolis, the city of Zeus. It strikes its own coins. Little of its plan has been dug, but such cities had paved streets, a temple, a basilica and baths. ' +
      'The rabbis have a school here, and Christians are mentioned too. ' +
      'About AD 300 someone rich lays a mosaic of animals, fish and ships on the floor of his hall, without a single human figure.',
    traits: ['Colonnaded streets', 'A temple on a podium', 'Heated baths under vaults', 'Mosaics of animals and ships', 'Milestones on paved roads'],
    materials: ['Limestone ashlar', 'Marble shipped from abroad', 'Mosaic', 'Mortared rubble vaults', 'Roof tiles'], color: 0xb0574a,
    env: { streets: 'paved', treeCover: 0.18, ground: LANE, fields: P.wheatRipe, fieldTones: MIXED, extent: 230, built: CROSSROADS, fieldSize: [19, 32], fieldStyle: STONY, groundStyle: OLD },
  },
  {
    id: 'byzantine', name: 'A Christian Province', from: 324, to: 636,
    tagline: 'Basilicas, synagogues and wine for export',
    summary:
      'Under the Christian emperors the country is the Holy Land, with pilgrims from as far as Gaul on its roads. The tomb of Saint George at Lydda draws them, and the city is even called Georgiopolis. ' +
      'Jews and Samaritans build halls with mosaic floors like those of the churches. ' +
      'The population is probably the highest of ancient times. Great presses in the foothills and on the coast fill jars with wine, and such jars have been found in Gaul and Britain.',
    traits: ['Basilicas with an apse to the east', 'Mosaic carpets', 'Synagogues facing Jerusalem', 'Winepresses with a screw', 'Tiled timber roofs'],
    materials: ['Reused columns', 'Mosaic', 'Limestone', 'Timber trusses and tiles'], color: 0x7a5c94,
    env: { streets: 'paved', treeCover: 0.16, ground: LANE, fields: P.wheatRipe, fieldTones: MIXED, extent: 250, built: CROSSROADS, fieldSize: [18, 30], fieldStyle: STONY, groundStyle: OLD },
  },
  {
    id: 'early-islamic', name: 'The Caliphs’ New Town', from: 636, to: 1099,
    tagline: 'A capital laid out on the sand',
    summary:
      'Arab armies take the country in the 630s, and Lydda is the first capital of the district of Filastin. About 715 the prince Sulayman, soon to be caliph, founds a new one beside it: Ramla, with straight streets, a white mosque, a palace, markets and hundreds of cisterns. ' +
      'Its reservoir, dated 789 by an inscription, is among the earliest buildings carried on pointed arches throughout. The geographer al-Muqaddasi praises its bread, fruit and markets in 985. ' +
      'Earthquakes in 1033 and 1068 and war leave much of it in ruins.',
    traits: ['The mosque with a court', 'Cisterns under every yard', 'Pointed arches', 'Streets of shops by trade', 'Floors in geometric mosaic'],
    materials: ['Small limestone blocks', 'Hard grey plaster', 'Reused marble columns', 'Stucco'], color: 0x4f8a6d,
    env: { streets: 'mud', treeCover: 0.15, ground: LANE, fields: P.wheatRipe, fieldTones: MEDIEVAL, extent: 265, built: [...SQUARE, ...CROSSROADS], fieldSize: [18, 32], fieldStyle: BALKS, groundStyle: OLD, farmed: 0.9 },
  },
  {
    id: 'crusader', name: 'Crusaders and Ayyubids', from: 1099, to: 1260,
    tagline: 'Pointed vaults and castle towers',
    summary:
      'The army of the First Crusade finds Ramla empty in 1099, and it becomes the seat of a lordship, and with Lydda of a bishopric, in the Kingdom of Jerusalem. Masons from the West build a cathedral over Saint George’s tomb and a large church at Ramla, with groin vaults on clustered piers. ' +
      'Saladin takes the district in 1187 and has the cathedral and the castles pulled down in 1191 as Richard of England approaches. ' +
      'For seventy years the plain changes hands by treaty and by war.',
    traits: ['Groin vaults on pointed arches', 'Three apses in a row', 'Two-storey stone keeps', 'Diagonal tooling and masons’ marks'],
    materials: ['Finely dressed limestone', 'Rubble and mortar cores', 'Reused columns'], color: 0x9b4a4a,
    env: { streets: 'mud', treeCover: 0.15, ground: LANE, fields: P.wheatRipe, fieldTones: MEDIEVAL, extent: 170, built: KNOT, fieldSize: [20, 34], fieldStyle: BALKS, groundStyle: OLD, farmed: 0.65 },
  },
  {
    id: 'mamluk', name: 'Mamluk', from: 1260, to: 1516,
    tagline: 'A bridge, a khan and a tall minaret',
    summary:
      'The Mamluk sultans rule Egypt and Syria from Cairo, and this town lies on the road between their two capitals. Baybars builds a mosque at Lydda in 1269 and a bridge in 1273; al-Nasir Muhammad raises the square White Tower at Ramla in 1318. ' +
      'Riders carry the sultan’s post, and merchants sleep in walled khans. ' +
      'After the plague of 1348 the town shrinks slowly among its ruins.',
    traits: ['The square minaret in storeys', 'Striped masonry', 'Domed tombs of saints', 'Khans round a court', 'Carved inscriptions and lions'],
    materials: ['Dressed limestone', 'Stones from Crusader churches', 'Plastered rubble vaults'], color: 0x3f7f8c,
    env: { streets: 'mud', treeCover: 0.14, ground: LANE, fields: P.wheatRipe, fieldTones: MEDIEVAL, extent: 175, built: KNOT, fieldSize: [20, 34], fieldStyle: BALKS, groundStyle: OLD, farmed: 0.7 },
  },
  {
    id: 'ottoman', name: 'Ottoman', from: 1516, to: 1856,
    tagline: 'Vaulted houses among old stones',
    summary:
      'For three centuries the town is a small market in the Ottoman province of Damascus, known for olive oil, soap and cotton yarn. Houses are cross-vaulted rooms of stone round a yard, their roofs swelling into low domes. ' +
      'Pilgrims lodge with the Franciscans on the way to Jerusalem, and in March 1799 so does Napoleon. ' +
      'Egypt’s army holds the country from 1831 to 1840. There are no wheeled carts and few glass windows.',
    traits: ['Cross-vaulted rooms with domed roofs', 'Upper rooms by an outside stair', 'Blank walls to the lane', 'Soap works and oil mills', 'Prickly-pear hedges'],
    materials: ['Rubble limestone', 'Lime plaster', 'Mud brick in the poor quarter'], color: 0x9a7f3e,
    env: { streets: 'mud', treeCover: 0.12, ground: LANE, fields: P.wheatRipe, fieldTones: MEDIEVAL, extent: 175, built: KNOT, fieldSize: [18, 34], fieldStyle: BALKS, groundStyle: OLD, farmed: 0.65 },
  },
  {
    id: 'late-ottoman', name: 'Reform, Colonies and the Railway', from: 1856, to: 1917,
    tagline: 'Red tiles, orange groves and a train',
    summary:
      'Ottoman reforms open the country to trade, consuls and missions. A carriage road joins Jaffa and Jerusalem in the late 1860s and a railway in 1892. Orange groves spread, and their owners build houses with a central hall, triple arches and roofs of red tiles from Marseilles. ' +
      'German Templers and, from the 1880s, Jews from eastern Europe found farming colonies on land they have bought. ' +
      'Churches and convents put up bell towers again.',
    traits: ['The central-hall house', 'Triple arches and iron balconies', 'Colony streets of equal houses', 'Bell towers', 'Stone railway stations'],
    materials: ['Sawn limestone and kurkar', 'Iron beams', 'Marseilles tiles', 'Glass and shutters'], color: 0xc0683e,
    env: { streets: 'macadam', treeCover: 0.13, ground: LANE, fields: GROVE, fieldTones: GROVES, extent: 235, built: [...KNOT, ...COLONY, ...STATION], fieldSize: [26, 42], fieldStyle: HEDGED, groundStyle: GARDENS, farmed: 0.8 },
  },
  {
    id: 'mandate', name: 'British Mandate', from: 1917, to: 1948,
    tagline: 'Concrete, white walls and a junction',
    summary:
      'British troops take the town in November 1917, and Britain rules Palestine until 1948, from the early 1920s under a mandate of the League of Nations. Lydda becomes the chief railway junction and has an airport from 1936. ' +
      'An earthquake in 1927 brings down many old vaults. Reinforced concrete is everywhere, and architects trained in central Europe bring flat roofs and long balconies. ' +
      'Arab and Jewish towns grow side by side and apart; after the riots of the 1920s and the Arab revolt of 1936 to 1939 come police forts and stockades.',
    traits: ['The International Style', 'Long balconies and ribbon windows', 'Rough-faced public buildings', 'Concrete police forts', 'Stockade settlements'],
    materials: ['Reinforced concrete', 'Cement block and white plaster', 'Rough-faced limestone', 'Steel and corrugated iron'], color: 0x6f8f9f,
    env: { streets: 'macadam', treeCover: 0.17, ground: LANE, fields: GROVE, fieldTones: GROVES, extent: 330, built: [...KNOT, ...COLONY, ...STATION, [-476, 60, 48], [-395, 44, 34]], fieldSize: [30, 46], fieldStyle: HEDGED, groundStyle: GARDENS, farmed: 0.95 },
  },
  {
    id: 'state', name: 'The New State', from: 1948, to: 1977,
    tagline: 'Tents, huts and walk-up blocks',
    summary:
      'The State of Israel is declared in May 1948. In July its army takes Lydda and Ramle, and on its orders most of their Arab inhabitants are expelled; about a thousand stay in each. ' +
      'Jewish immigrants, survivors of the Holocaust in Europe and people from Arab countries among them, move into the emptied houses and into camps of tents and huts. ' +
      'The state then builds housing by the thousand flats, with schools, factories, a town hall and water piped from the north. Much of the old town is pulled down.',
    traits: ['Transit camps', 'Long walk-up blocks', 'Bare concrete and sun breakers', 'A synagogue for each community', 'Solar heaters'],
    materials: ['Hollow block and sprayed plaster', 'Raw concrete', 'Asbestos and tin sheet', 'Silicate brick'], color: 0x7d8a92,
    env: { streets: 'tarmac', treeCover: 0.2, ground: P.gravel, fields: P.cottonField, fieldTones: STATE, extent: 430, built: [...HILLTOP, ...KNOT, ...COLONY, ...STATION, ...ESTATES, [-476, 60, 48], [-460, -222, 70]], fieldSize: [42, 68], fieldStyle: WIDE, groundStyle: MODERN },
  },
  {
    id: 'today', name: 'Towers and Motorways', from: 1977, to: 2025,
    tagline: 'Stone cladding, safe rooms and a fast train',
    summary:
      'A motorway passes the town from 1978, malls and office parks follow, and in 2018 a fast railway. Immigrants from the former Soviet Union and Ethiopia settle here in the 1990s. ' +
      'New flats must have a solar water heater from 1980 and a reinforced safe room from about 1992. ' +
      'Towers replace the first estates. The old minaret, the churches and the khan stand among them, and the mound is a national park.',
    traits: ['Towers with stacks of safe rooms', 'Thin stone cladding', 'Red tiles on private houses', 'The mall in its car park', 'Excavated ruins in a park'],
    materials: ['Reinforced concrete', 'Sawn stone cladding', 'Glass and aluminium'], color: 0x5b7fa6,
    env: { streets: 'tarmac', treeCover: 0.24, ground: P.gravel, fields: P.cottonField, fieldTones: STATE, extent: 520, built: [...HILLTOP, ...KNOT, ...COLONY, ...STATION, ...ESTATES, ...SOUTH, [-476, 60, 48], [-460, -222, 70], [347, -200, 48], [-560, 110, 52]], fieldSize: [46, 74], fieldStyle: WIDE, groundStyle: MODERN },
  },
];
