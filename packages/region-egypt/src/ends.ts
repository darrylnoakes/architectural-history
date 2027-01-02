import type { StageEnd } from '@ah/kit';

/*
 * The datable events that ended or altered buildings in a town of Upper Egypt. Each StageEnd can be
 * given as a stage's `end`, but only where the lineage's next stage follows within a generation or
 * two, or where a long gap is the truth, because a ruined or cleared plot stays so until its next
 * stage. The town planner may also use the year and note of any of them for a plot's `struck`
 * ({ year: plague1348.year, note: plague1348.note! }).
 *
 * The last group are dates that altered buildings without ending them: they are `{ year, note }` and
 * can go straight into a building's `revisions`, though a note about the building itself is better.
 *
 * The notes say what dated sources report, in one tone for every party, and nothing about the present.
 */

/**
 * A type that was simply rebuilt in the newer manner once it had had its day. With `spread` its plots are rebuilt one by
 * one over so many years, as streets are (how long it took is a typical choice).
 */
export const renewedBy = (year: number, spread?: number): StageEnd => ({ year, fate: 'renew', ...(spread ? { spread } : {}) });

/** The end of the Old Kingdom. The year is a convention. */
export const oldKingdom2160: StageEnd = {
  year: -2160,
  fate: 'ruin',
  note:
    'About 2160 BC the kings at Memphis lost control of the provinces, and local governors ruled and fought on their own account for about a century. Royal building and the pay of officials stopped. ' +
    'How sudden this was, and how much low floods had to do with it, is debated; the year is a convention.',
};

/** The Arab conquest of Egypt, 639 to 642. For the garrison's fort only: towns and churches went on. */
export const conquest641: StageEnd = {
  year: 641,
  fate: 'ruin',
  note:
    'An Arab army under Amr ibn al-As entered Egypt at the end of 639 and took the fortress of Babylon, beside modern Cairo, in April 641; Alexandria surrendered by treaty and was given up in 642. The emperor’s garrisons left. ' +
    'No detailed account tells how the towns of the south passed to the new rulers. Local landowners went on collecting the taxes, now for the governor at Fustat.',
};

/** The destruction of churches in 1321. */
export const churches1321: StageEnd = {
  year: 1321,
  fate: 'ruin',
  note:
    'In 1321, the historian al-Maqrizi writes about a century later, crowds in Cairo and in many other towns, Qus and Aswan among them, attacked churches, most of them on one Friday, and about sixty were wrecked. Fires in Cairo followed, for which Christians were blamed and some were executed. ' +
    'The sultan, al-Nasir Muhammad, had not ordered the attacks. Monasteries were attacked too, and some of them stood empty for a long time.',
};

/** The Black Death in Egypt, 1347 to 1349. */
export const plague1348: StageEnd = {
  year: 1348,
  fate: 'ruin',
  note:
    'Plague reached Alexandria in the autumn of 1347 and went up the Nile in 1348 and 1349. Perhaps a third or more of the people of Egypt died, and it came back again and again for a century and a half. ' +
    'With too few hands to mend dikes and canals, fields in Upper Egypt went out of use and houses stood empty.',
};

/** The end of the pilgrim and spice road through Qus and Aydhab. The year is a convention. */
export const aydhab1370: StageEnd = {
  year: 1370,
  fate: 'ruin',
  note:
    'From the middle of the eleventh century pilgrims for Mecca and merchants of the India trade crossed the desert between Qus and the Red Sea port of Aydhab. After the 1260s most pilgrims could go by Sinai again, and in the later fourteenth century the merchants moved to ports further north. ' +
    'The inns and caravan yards of Qus lost their trade over a generation or two: the year is a convention.',
};

/** The defeat of Sheikh Hammam of the Hawwara, 1769. */
export const hammam1769: StageEnd = {
  year: 1769,
  fate: 'ruin',
  note:
    'Hammam ibn Yusuf, sheikh of the Hawwara, governed Upper Egypt from Farshut almost as a prince. In 1769 Ali Bey, the Mamluk ruler at Cairo, sent an army against him under Muhammad Bey Abu al-Dhahab. Hammam lost, fled south and died within the year, and his fortress near Farshut was destroyed.',
};

/** The French campaign in Upper Egypt, 1799. */
export const french1799: StageEnd = {
  year: 1799,
  fate: 'ruin',
  note:
    'In the first months of 1799 a French division under General Desaix pursued the Mamluk leader Murad Bey up the Nile. Villagers and volunteers from Arabia joined the fighting between Qena and Qift. In March the French besieged a fortified house at Abnud, where some of them had taken cover, for two days, and burnt it and the houses beside it; the artist Vivant Denon was there and described it. ' +
    'In 1800 the French left most of Upper Egypt to Murad by treaty, and in 1801 they left the country.',
};

/** The closing of Muhammad Ali's provincial mills. The year is a convention. */
export const millsClosed1845: StageEnd = {
  year: 1845,
  fate: 'ruin',
  note:
    'Muhammad Ali’s state mills depended on monopolies, conscripted hands and the orders of his army. After the treaties of 1838 to 1841 opened the country to foreign goods and cut the army, the machines wore out and most mills closed in the course of the 1840s: the year is a convention.',
};

/** The clearing of the temples by the Antiquities Service. */
export const clearance1860: StageEnd = {
  year: 1860,
  fate: 'cleared',
  note:
    'In 1858 the viceroy Said put Auguste Mariette in charge of the monuments of Egypt. From about 1860 his workmen, many of them levied by the state, dug Edfu, Dendera and other temples out of the rubbish of a thousand years. ' +
    'At Edfu the houses and stables on the roof were removed, and the families had to move to the ground near by.',
};

/** A date that altered buildings without ending them. */
export interface Dated {
  year: number;
  note: string;
}

/** The imperial laws against the temple cults. */
export const temples392: Dated = {
  year: 392,
  note:
    'In 391 the emperor Theodosius forbade sacrifice and visits to temples in a letter to his officials in Egypt, and in 392 in a law for the whole empire. Many temples had already lost their income and their priests; a few cults, above all at Philae, went on into the fifth century.',
};

/** The seizure of church lands. */
export const waqf1354: Dated = {
  year: 1354,
  note:
    'In 1354, after riots in Cairo, the government of the young sultan Salih took over the endowed lands of the churches and monasteries, some 25,000 feddans by al-Maqrizi’s count, and granted them to emirs and others. Several churches were pulled down. The monasteries had lost much of their income, and in the next century many stood empty.',
};

/** The Ottoman conquest. */
export const ottoman1517: Dated = {
  year: 1517,
  note:
    'In January 1517 the Ottoman sultan Selim I defeated the last Mamluk army outside Cairo, and Egypt became a province ruled from Istanbul. In the south the chiefs of the Hawwara were at first left in charge; from 1576 a governor sat at Girga.',
};

/** Muhammad Ali's reforms of land and trade. */
export const reforms1814: Dated = {
  year: 1814,
  note:
    'In 1811 Muhammad Ali had the leading Mamluks killed at Cairo, and his son Ibrahim drove the rest from Upper Egypt. By 1814 he had ended the private farming of taxes, surveyed the fields and taken over the income of mosque lands. The state now told villages what to sow and bought the crop at its own price.',
};

/** The risings of the early 1820s in the province of Qena. */
export const rising1824: Dated = {
  year: 1824,
  note:
    'Between 1820 and 1824 there were several risings in the province of Qena against conscription, forced labour and taxes. The largest, in 1824, was led by a Sheikh Ahmad and spread over much of the province before the Pasha’s new army put it down.',
};

/** The land reform law. */
export const landReform1952: Dated = {
  year: 1952,
  note:
    'On 9 September 1952, seven weeks after the army took power, a law limited what one owner might hold to 200 feddans, about 84 hectares. The rest was sold in small lots to tenants, who had to join a cooperative. The limit was cut to 100 feddans in 1961 and 50 in 1969.',
};

/** The closing of the Nile at Aswan. */
export const floodEnds1964: Dated = {
  year: 1964,
  note:
    'In May 1964 the Nile was turned aside at the High Dam at Aswan. That summer’s flood was the last to reach the fields here in the old way. Water now comes by canal all year, without the silt that had made both the soil and the bricks.',
};
