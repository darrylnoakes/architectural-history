import type { StageEnd } from '@ah/kit';

/*
 * The datable events that ended or altered buildings in a town where the hills of Judaea meet the
 * plain. Each StageEnd can be given as a stage's `end`, but only where the lineage's next stage
 * follows within a generation or two, or where a long gap is the truth, because a ruined or cleared
 * plot stays so until its next stage. The town planner may also use the year and note of any of them
 * for a plot's `struck` ({ year: quake1927.year, note: quake1927.note! }).
 *
 * The last group are dates that altered buildings without ending them: they are `{ year, note }` and
 * can go straight into a building's `revisions`, though a note about the building itself is better.
 *
 * The notes say what dated sources and excavation report, in one tone for every party, and nothing
 * about the present.
 */

/** A type that was simply rebuilt in the newer manner once it had had its day. */
export const renewedBy = (year: number): StageEnd => ({ year, fate: 'renew' });

/** The end of the first walled towns. The year is a convention. */
export const earlyBronze2500: StageEnd = {
  year: -2500,
  fate: 'ruin',
  note:
    'In the middle of the third millennium BC the walled towns of the southern Levant were left, one after another, and people lived in villages or moved with their flocks. Scholars have proposed drier weather, the loss of trade with Egypt and war; none is proved. The year is a convention.',
};

/** The burning of the Middle Bronze Age towns. The year is a convention. */
export const canaan1550: StageEnd = {
  year: -1550,
  fate: 'ruin',
  note:
    'Many walled towns of Canaan were burnt or left between about 1550 and 1450 BC, as the kings of Egypt took control of the country. At Gezer the excavators blame Thutmose III, who lists the town among his conquests in the fifteenth century. No text describes the fire: the year is a convention.',
};

/** The fires at the end of Egyptian rule. The year is a convention. */
export const bronze1150: StageEnd = {
  year: -1150,
  fate: 'ruin',
  note:
    'Between about 1230 and 1130 BC most towns of this country burnt, not all at once. The Egyptian king Merneptah claims about 1208 BC to have seized Gezer; elsewhere the attackers are unknown. By about 1130 BC the Egyptian garrisons had gone and people of Aegean origin, the Philistines, were settled on the plain.',
};

/** The Assyrian conquest. */
export const assyria733: StageEnd = {
  year: -733,
  fate: 'ruin',
  note:
    'Tiglath-pileser III of Assyria campaigned here between 734 and 732 BC. A relief from his palace at Nimrud, now known from a drawing, shows the siege of a town labelled Gazru, usually taken to be Gezer, where the excavators found the gate and the houses beside it burnt. Assyrian kings deported many of the people they conquered and settled others in their place.',
};

/** The Babylonian campaigns, 604 to 586 BC. */
export const babylon586: StageEnd = {
  year: -586,
  fate: 'ruin',
  note:
    'Nebuchadnezzar of Babylon took the Philistine cities in and after 604 BC and Jerusalem in 587 or 586 BC, and deported part of the people of both. Excavated towns of the plain and the foothills show burnt layers of these years, and many were lived in thinly, if at all, for the next century and more.',
};

/** Simon the Hasmonean takes the town. */
export const simon142: StageEnd = {
  year: -142,
  fate: 'cleared',
  note:
    'The First Book of Maccabees says that Simon the Hasmonean besieged Gazara, that is Gezer, about 142 BC, put its people out, cleansed the houses where there were idols, settled men who kept the Law and built a house there for himself. Boundary stones cut in the rock round the mound, with the words "boundary of Gezer" in Hebrew, are usually dated to the hundred years or so after.',
};

/** The first revolt against Rome: Lydda burnt in 66. */
export const revolt66: StageEnd = {
  year: 66,
  fate: 'ruin',
  note:
    'In the autumn of 66, at the start of the Jewish revolt against Rome, the governor of Syria, Cestius Gallus, marched on Jerusalem by way of Lydda. Josephus writes that he found the town empty, as most of its people were at the feast in Jerusalem, killed fifty who showed themselves and burnt the place. Vespasian occupied it in 68 and settled people there who had submitted.',
};

/** The second revolt, of Bar Kokhba. */
export const revolt135: StageEnd = {
  year: 135,
  fate: 'ruin',
  note:
    'The second Jewish revolt against Rome, led by Simon bar Kosiba, called Bar Kokhba, lasted from 132 to 135 or 136. The Roman historian Cassius Dio gives 985 villages destroyed and 580,000 killed in fighting, figures that historians debate. Excavated villages in the foothills end in these years, many with hiding tunnels cut under the houses. The province was renamed Syria Palaestina.',
};

/** The revolt under Gallus. */
export const gallus352: StageEnd = {
  year: 352,
  fate: 'ruin',
  note:
    'In 351 or 352 there was a revolt, chiefly of Jews in Galilee, against the Caesar Gallus. Jerome, writing a generation later, says that Diospolis, which is Lydda, was among the towns burnt when it was put down. A public building excavated in Lod, with a hoard of coins in its foundations, was destroyed by violence in the fourth century, and its excavators connect it with this revolt.',
};

/** The closing of the temples. */
export const temples391: StageEnd = {
  year: 391,
  fate: 'ruin',
  note:
    'The emperor Theodosius forbade sacrifice and visits to temples in laws of 391 and 392. Many temples had already lost their income. At Gaza, on the coast to the south, the great temple stood until 402, when it was destroyed with the help of soldiers. When the temple of this town went out of use is not known.',
};

/** The great earthquake of the mid eighth century. */
export const quake749: StageEnd = {
  year: 749,
  fate: 'ruin',
  note:
    'A great earthquake, usually dated to 18 January 749, threw down towns along the Jordan valley, Beth Shean and Tiberias among them. Damage on the coastal plain was less, and how much of it belongs to this shock is uncertain.',
};

/** The earthquake of 1033. */
export const quake1033: StageEnd = {
  year: 1033,
  fate: 'ruin',
  note:
    'The earthquake of December 1033 broke down much of Ramla. The sources differ on the dead. The Persian traveller Nasir-i Khusraw, who came in 1047, read in an inscription that many buildings had fallen and nobody had been hurt. A letter written days after by Solomon ben Semah, of the town’s Jewish community, says that many died in the ruins and that the rest had been living in the streets for eight days.',
};

/** The earthquake of 1068. */
export const quake1068: StageEnd = {
  year: 1068,
  fate: 'ruin',
  note:
    'The earthquake of March 1068 struck Ramla harder than that of 1033. Arab chroniclers give 15,000 or 25,000 dead and say that only two houses were left standing; such figures cannot be checked. Excavation shows that whole quarters of the caliphs’ town were not built on again.',
};

/** The order of the caliph al-Hakim against churches. */
export const hakim1009: StageEnd = {
  year: 1009,
  fate: 'ruin',
  note:
    'In 1009 the Fatimid caliph al-Hakim ordered the governor of Ramla to pull down the church of the Holy Sepulchre in Jerusalem, and other churches of the country were destroyed in the same years. The French monk Ademar of Chabannes, writing far away about 1030, names a church of Saint George among them, which is taken to be this one. The next caliphs allowed churches to be built again, and William of Tyre, the Crusaders’ historian, says that a church here was pulled down once more as their army came near in 1099. The model shows one ruin for the whole time.',
};

/** The First Crusade reaches the town. */
export const crusade1099: StageEnd = {
  year: 1099,
  fate: 'ruin',
  note:
    'On 3 June 1099 the army of the First Crusade reached Ramla and found the gates open and the people gone. The Crusaders chose a bishop for Lydda and Ramla, left him a small garrison and went on to Jerusalem, which they took on 15 July. The large town of the caliphs was not filled again: the Crusaders held one corner of it.',
};

/** Saladin's demolitions. */
export const saladin1191: StageEnd = {
  year: 1191,
  fate: 'ruin',
  note:
    'In the autumn of 1191, as Richard of England advanced from the coast, Saladin had the castle of Ramla, the church of Lydda, the castle of Latrun and other strong places taken down so that the Crusaders could not use them. Baha al-Din, a judge in his service, describes the work. The treaty of September 1192 divided the district of Lydda and Ramla between the two sides.',
};

/** The Black Death. */
export const plague1348: StageEnd = {
  year: 1348,
  fate: 'ruin',
  note:
    'Plague came up the coast road from Egypt in 1348. The traveller Ibn Battuta, passing through that year, heard of heavy losses at Gaza. No count survives for this town; for Egypt and Syria as a whole historians reckon a third or more of the people. It came back many times in the next century and a half.',
};

/** The earthquake of 11 July 1927. */
export const quake1927: StageEnd = {
  year: 1927,
  fate: 'ruin',
  note:
    'On the afternoon of 11 July 1927 an earthquake centred near the Dead Sea struck both sides of the Jordan; Lydda, Ramle and Nablus were among the towns worst damaged. Counts of the dead in Lydda run from seventeen to about thirty; counts of the dead in Palestine and Transjordan together run from about 250 to 500. Vaulted houses of rubble suffered most; the government pulled down what was unsafe.',
};

/** The capture of Lydda and Ramle and the expulsion of most of their people. */
export const war1948: StageEnd = {
  year: 1948,
  fate: 'ruin',
  note:
    'Israeli forces took Lydda on 11 July 1948 and Ramle on 12 July. On 12 July there was firing in Lydda, in which many townspeople were killed: some 250 in the Israeli army’s own estimate, 426 in that of the Palestinian historian Aref al-Aref. That day the headquarters of the operation ordered the people of Lydda expelled, and sent a like order for Ramle. Most of both towns, with the refugees in them some 50,000 to 70,000 people, went east within days, on foot or by bus and lorry. About a thousand stayed in each town.',
};

/** The clearing of the old town by the new authorities. The year is a convention. */
export const clearance1958: StageEnd = {
  year: 1958,
  fate: 'cleared',
  note:
    'After 1948 immigrant families lived in the old houses, many of them damaged and without water or drains. In the 1950s the authorities declared much of the old town unsafe and pulled it down, a few streets at a time, and moved the families to new estates. The year stands for the decade.',
};

/** Renewal of the first housing estates. The year is a convention. */
export const renewal2015: StageEnd = {
  year: 2015,
  fate: 'cleared',
  note:
    'Under a scheme called clearance and rebuilding, a block of the 1950s or 1960s is pulled down once a large majority of its owners agree, and each gets a flat in the tower that replaces it. The year stands for the decade.',
};

/** A date that altered buildings without ending them. */
export interface Dated {
  year: number;
  note: string;
}

/** The Persian invasion. */
export const persia614: Dated = {
  year: 614,
  note:
    'In 614 a Persian army took Jerusalem from the Byzantine empire, and held the country until 628. Writers of the time tell of churches burnt. A Syriac chronicle of about 660 has its soldiers at the church of George in Lydda, kept out, it says, by divine power; no source of the time says that the town was burnt, and excavation in the plain shows little damage that can be dated to these years.',
};

/** The Arab conquest. */
export const conquest636: Dated = {
  year: 636,
  note:
    'Arab armies defeated the Byzantines in the south in 634 and on the Yarmuk in 636. The historian al-Tabari, writing some two and a half centuries later, gives the terms on which Lydda submitted: its people kept their lives, goods and churches and paid a poll tax. Lydda was the chief town of the new district of Filastin, perhaps together with Jerusalem, until Ramla was founded about 715.',
};

/** The Mamluk conquest of the coast. */
export const baybars1266: Dated = {
  year: 1266,
  note:
    'Between 1265 and 1268 the Mamluk sultan Baybars took the last Crusader places on this plain. Ramla’s great church became a mosque, probably in these years, a new mosque was built at Lydda, and the post road between Cairo and Damascus was given bridges and stations.',
};

/** The Ottoman conquest. */
export const ottoman1517: Dated = {
  year: 1517,
  note:
    'The Ottoman sultan Selim I defeated the Mamluks in Syria in 1516 and in Egypt in 1517. The new government counted its taxpayers: in 1596 it listed 241 Muslim and 233 Christian households at Lydda.',
};

/** The earthquake of 1546. */
export const quake1546: Dated = {
  year: 1546,
  note: 'An earthquake on 14 January 1546 damaged Jerusalem, Nablus and Ramla. The traveller Pierre Belon, who came through about 1547, wrote that hardly a dozen houses of Ramla were lived in; he does not give the cause.',
};

/** The British conquest. */
export const british1917: Dated = {
  year: 1917,
  note:
    'British and Empire troops took Ramleh and Lydda on 15 November 1917. The army governed at first, and a civil government from July 1920. The mandate of the League of Nations, approved in 1922, was in force from September 1923 until May 1948.',
};

/** Solar water heaters required. */
export const solar1980: Dated = {
  year: 1980,
  note: 'From 1980 building rules required a solar water heater on new blocks of flats of ordinary height: a panel and a white tank for each flat on the roof.',
};

/** Safe rooms required. */
export const safeRoom1992: Dated = {
  year: 1992,
  note: 'From about 1992 every new flat had to have one room of reinforced concrete with a steel shutter. The rooms stand one above another, like a tower set into the block.',
};
