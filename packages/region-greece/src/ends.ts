import type { StageEnd } from '@ah/kit';

/*
 * The datable events that ended or altered buildings in a city-state of the north-east Peloponnese.
 * Each StageEnd can be given as a stage's `end`, but only where the lineage's next stage follows within
 * a generation or two, or where a long gap is the truth, because a ruined or cleared plot stays so until
 * its next stage. The town planner may also use the year and note of any of them for a plot's `struck`.
 *
 * The last group are dates that altered buildings without ending them: they are `{ year, note }` and can
 * go straight into a building's `revisions`, though a note about the building itself is better.
 *
 * The notes say what dated sources and excavation report, in one tone for every party.
 */

/** A type that was simply rebuilt in the newer manner once it had had its day. */
export const renewedBy = (year: number): StageEnd => ({ year, fate: 'renew' });

/** The burning of the House of the Tiles and its like. */
export const tiles2200: StageEnd = {
  year: -2200, fate: 'ruin',
  note: 'About 2200 BC the House of the Tiles at Lerna burnt and was covered with a low round mound. Several other places in the Argolid burnt within a few generations, not all at once. Raiders, new settlers and drier weather have been proposed; none is proved.',
};
/** The end of the Mycenaean palaces. */
export const palaces1190: StageEnd = {
  year: -1190, fate: 'ruin',
  note: 'About 1200 to 1190 BC the palaces of Mycenae, Tiryns and Midea burnt and were not rebuilt as palaces. The excavators saw the work of an earthquake; a recent study of the ground at Tiryns and Midea doubts it. War and revolt are other suggestions. People went on living at Mycenae and Tiryns for a century more.',
};
/** The Roman sack. */
export const mummius146: StageEnd = {
  year: -146, fate: 'ruin',
  note: 'In 146 BC the Roman consul Lucius Mummius defeated the Achaean League and took Corinth. Ancient writers say that the men were killed, the women and children sold as slaves and the town burnt. Excavation finds buildings stripped and partly pulled down, but little sign of one great fire, and traces of a few people living there afterwards.',
};
/** The earthquake of the seventies. */
export const quake77: StageEnd = {
  year: 77, fate: 'ruin',
  note: 'An earthquake struck Corinth in the 70s, under the emperor Vespasian; the year is usually given as 77. Much of the centre was then rebuilt in marble.',
};
/** The Herulian raid. */
export const herulians267: StageEnd = {
  year: 267, fate: 'ruin',
  note: 'In 267 or 268 the Heruli, a people from north of the Black Sea, raided Greece by sea and land. Late writers name Corinth, Argos and Sparta among the towns taken. At Athens the burnt layers are plain; at Corinth little damage can be tied to the raid.',
};
/** The earthquake of 365. */
export const quake365: StageEnd = {
  year: 365, fate: 'ruin',
  note: 'A very great earthquake off Crete on 21 July 365 was felt over the whole eastern Mediterranean. How much of the damage at Corinth belongs to it, and how much to a shock about ten years later, cannot be told.',
};
/** The earthquake of about 375. */
export const quake375: StageEnd = {
  year: 375, fate: 'ruin',
  note: 'The historian Zosimus tells of an earthquake that shook Greece about 375 and spared Athens. At Kenchreai, the eastern harbour, a building at the edge of the sea was ruined and sank; dates from about 365 to 400 are given for it.',
};
/** The closing of the temples. */
export const temples391: StageEnd = {
  year: 391, fate: 'ruin',
  note: 'The emperor Theodosius forbade sacrifice and visits to temples in laws of 391 and 392. Many had already lost their income, and in this town offerings seem to have ended some years before. The buildings then served as quarries.',
};
/** Alaric's Goths. */
export const alaric396: StageEnd = {
  year: 396, fate: 'ruin',
  note: 'In 396 Alaric led an army of Goths across the Isthmus, and writers of the time say that Corinth and Argos were taken. Fires of about these years are found in houses and shops of Corinth, but few can be given to the Goths with certainty.',
};
/** The plague of Justinian. */
export const plague542: StageEnd = {
  year: 542, fate: 'ruin',
  note: 'Bubonic plague spread through the empire from 541 and 542. The historian Procopius names Corinth among cities broken by earthquakes and says that the plague then carried off about half of those who were left. No count exists: the year is a convention for a town that shrank.',
};
/** The great earthquake in the Gulf. */
export const quake551: StageEnd = {
  year: 551, fate: 'ruin',
  note: 'In 551 or 552 an earthquake in the Gulf of Corinth ruined, by Procopius’ account, eight cities, Patras and Naupactus among them. The excavator of the great basilica at the harbour believed that it fell then; others think it was used for some time longer.',
};
/** Slav settlement. The year is a convention. */
export const slavs585: StageEnd = {
  year: 585, fate: 'ruin',
  note: 'From the 580s Slavs crossed the Danube frontier in numbers and some settled in the Peloponnese. A later text, the Chronicle of Monemvasia, says that the people of Argos and Corinth fled to islands. Excavation shows hand-made pots beside Roman ones at Argos, and a Corinth poorer but still lived in. The year is a convention for a slow change.',
};
/** The Franks take the rock. */
export const sgouros1210: StageEnd = {
  year: 1210, fate: 'ruin',
  note: 'After the Fourth Crusade took Constantinople in 1204, Leo Sgouros, lord of Nafplio, held Acrocorinth against the Franks. He died in 1208 and the rock was given up in 1210. French lords then divided the land.',
};
/** The destruction of the Frankish quarter. */
export const catalans1312: StageEnd = {
  year: 1312, fate: 'ruin',
  note: 'About 1312 the Frankish quarter of Corinth was badly damaged. The excavators connect this with a raid by the Catalan Company, the mercenaries who had just seized Athens; an earthquake in 1300 had already done harm. Pottery shows that people went on using the quarter, but the lower town shrank and stayed small for centuries.',
};
/** The Venetian conquest. */
export const venice1687: StageEnd = {
  year: 1687, fate: 'ruin',
  note: 'In August 1687 the Ottoman garrison left Corinth before the Venetian army of Francesco Morosini, setting fire to stores and houses. Venice held the Morea until 1715.',
};
/** The War of Independence. */
export const war1822: StageEnd = {
  year: 1822, fate: 'ruin',
  note: 'The rock surrendered to the Greeks in January 1822; by the historian George Finlay’s account its Turkish garrison and families were killed while they waited for ships. In July the Ottoman army of Mahmud Dramali Pasha took the town back without a fight, marched on Argos, was beaten at Dervenakia and wasted away at Corinth. The rock was given up for the last time in October 1823. Little of the town was left with a roof.',
};
/** The earthquake of 1858. */
export const quake1858: StageEnd = {
  year: 1858, fate: 'ruin',
  note: 'On 21 February 1858 an earthquake destroyed the old town of Corinth. The government moved it to the shore, where a new town was laid out in square blocks. Some families stayed, and their village is Ancient Corinth today.',
};
/** The earthquake of 1928. */
export const quake1928: StageEnd = {
  year: 1928, fate: 'ruin',
  note: 'On 22 April 1928 an earthquake of magnitude about 6.3 destroyed most of the new town of Corinth. About twenty people died by most accounts, and some 15,000 were left without a home. The town was rebuilt on the same spot.',
};
/** The fire of 1933. */
export const fire1933: StageEnd = {
  year: 1933, fate: 'cleared',
  note: 'In August 1933 fire burnt some five hundred wooden houses and shops in Corinth, put up after the earthquake of 1928, and left about 5,000 people without a home.',
};
/** Houses pulled down for flats. The year is a convention. */
export const flats1965: StageEnd = {
  year: 1965, fate: 'cleared',
  note: 'From the 1950s owners gave old houses and gardens to builders and took flats in the new block as payment, an arrangement called antiparochi. Whole streets were replaced within thirty years. The year stands for the time.',
};
/** The earthquakes of 1981. */
export const quake1981: StageEnd = {
  year: 1981, fate: 'cleared',
  note: 'On the night of 24 February 1981 an earthquake of magnitude 6.7 in the eastern Gulf of Corinth, with strong shocks after it until 4 March, killed about twenty people and destroyed nearly 8,000 houses. At Perachora hardly a house was left whole.',
};

/** A date that altered buildings without ending them. */
export interface Dated {
  year: number;
  note: string;
}

export const caesar44: Dated = {
  year: -44,
  note: 'Julius Caesar founded a Roman colony on the ruins in 44 BC, shortly before he was killed. Most of the settlers were freed slaves, by Strabo’s account. They repaired what still stood before they built anew.',
};
export const normans1147: Dated = {
  year: 1147,
  note: 'In 1147 the fleet of King Roger II of Sicily, under George of Antioch, plundered Corinth and carried away silk weavers with their looms. The town recovered within a few years.',
};
export const ottoman1458: Dated = {
  year: 1458,
  note: 'Sultan Mehmed II besieged Corinth in 1458, and the rock surrendered in August. Most of the Morea was his by 1460; Venice kept Nafplio until 1540.',
};
export const ottoman1715: Dated = {
  year: 1715,
  note: 'In the summer of 1715 an Ottoman army retook the Morea from Venice. The rock surrendered early in July; an explosion in a powder store was followed by a massacre of soldiers and townspeople.',
};
export const revolt1770: Dated = {
  year: 1770,
  note: 'A Greek rising of 1770, encouraged by a Russian fleet, was put down within months. The Albanian troops who did it stayed and plundered the Morea until the Ottoman government drove them out in 1779.',
};
export const kapodistrias1828: Dated = {
  year: 1828,
  note: 'Ioannis Kapodistrias took office as governor of Greece in January 1828. He had towns replanned, and barracks, schools and refugee suburbs built, until he was shot at Nafplio on 9 October 1831.',
};
export const occupation1941: Dated = {
  year: 1941,
  note: 'German parachute troops took the bridge over the canal on 26 April 1941. Italian and German garrisons held the town until October 1944, when the retreating Germans blocked the canal.',
};
export const motorway2017: Dated = {
  year: 2017,
  note: 'The motorway from Athens to Corinth and Patras was finished in 2017, after works that began in 2008 and stopped for some years in the crisis.',
};
