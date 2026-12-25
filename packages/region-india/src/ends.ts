import type { StageEnd } from '@ah/kit';

/*
 * The datable events that ended or altered buildings in a town of Braj. Each StageEnd can be given as
 * a stage's `end`, but only where the lineage's next stage follows soon, because a ruined or cleared
 * plot stays so until its next stage. The town planner may also use the year and note of any of them
 * for a plot's `struck` ({ year: mahmud1018.year, note: mahmud1018.note! }) or, for a clearance, the
 * year for `until`.
 *
 * The last group are dates that altered buildings without ending them: they are `{ year, note }` and
 * can go straight into a building's `revisions`, though a note about the building itself is better.
 *
 * The notes say what dated sources report, in one tone for every party, and nothing about the present.
 */

/** A type that was simply rebuilt in the newer manner once it had had its day. */
export const renewedBy = (year: number): StageEnd => ({ year, fate: 'renew' });

/** The raid of Mahmud of Ghazni, winter 1018 to 1019 (some older books give 1017). */
export const mahmud1018: StageEnd = {
  year: 1018,
  fate: 'ruin',
  note:
    'In December 1018 the army of Mahmud of Ghazni, on its way to Kannauj, took the fort of a chief called Kulchand and then a holy city of stone houses and temples by the river. Mahmud’s secretary al-Utbi, who was not there, says he admired its great temple and had the temples burnt. ' +
    'Al-Utbi does not name the city; later historians identify it as Mathura.',
};

/** The Ghurid conquest of the Doab: battle of Chandawar 1194, Bayana taken a year or two later. */
export const ghurid1194: StageEnd = {
  year: 1194,
  fate: 'ruin',
  note:
    'In 1192 the Ghurid army from what is now Afghanistan won the battle of Tarain, north of Delhi, and in 1194 that of Chandawar, on the Yamuna below Agra. Bayana, whose rulers probably held this country, fell a year or two later. ' +
    'Garrisons were placed in the towns, and the first mosques were built with columns from older buildings.',
};

/** The demolitions reported of Sikandar Lodi (1489 to 1517). The year is a convention. */
export const sikandarLodi: StageEnd = {
  year: 1500,
  fate: 'ruin',
  note:
    'The Tarikh-i-Daudi, written about a century later, says that Sultan Sikandar Lodi (1489 to 1517) had the temples of Mathura ruined and bathing at its ghats forbidden. It gives no year, and no document of his own time is known: about 1500 is a convention.',
};

/** The demolitions that followed Aurangzeb's order of April 1669. */
export const order1670: StageEnd = {
  year: 1670,
  fate: 'ruin',
  note:
    'In April 1669 the emperor Aurangzeb ordered provincial governors to pull down temples and schools of the Hindus. The court chronicle Maasir-i-Alamgiri records the demolition of the great Keshava Deva temple at Mathura, built by Bir Singh Deo of Orchha about fifty years before, early in 1670. ' +
    'The country round was then in revolt, and its governor had been killed the year before.',
};

/** The sack of Mathura by the army of Ahmad Shah Durrani, about 1 March 1757. */
export const durrani1757: StageEnd = {
  year: 1757,
  fate: 'ruin',
  note:
    'At the beginning of March 1757 a force sent by Ahmad Shah Durrani, the ruler of Afghanistan, broke through the Jats who barred the Delhi road and entered Mathura during the Holi festival. It plundered and burnt the town and killed a great many of its people; Vrindavan and Mahaban suffered in the days after. ' +
    'Cholera then broke out in the Afghan camp, and the army turned back.',
};

/** The Company's conquest from Sindhia, September to December 1803, and what was cleared for the new station. */
export const conquest1803: StageEnd = {
  year: 1803,
  fate: 'cleared',
  note:
    'In the autumn of 1803 the East India Company’s army under Gerard Lake defeated the Maratha ruler Daulat Rao Sindhia, taking Delhi in September and Agra in October. The country between passed to the Company in December, and Mathura became a frontier cantonment.',
};

/** The earthquake of the night of 31 August to 1 September 1803. */
export const quake1803: StageEnd = {
  year: 1803,
  fate: 'ruin',
  note:
    'In the night of 31 August to 1 September 1803 a great earthquake, centred in the Himalaya, shook the plain as far as Calcutta. At Mathura it cracked the domes and gateway of the great mosque of 1661 and threw down houses.',
};

/** The rising of 1857 at Mathura: the night of 29 to 30 May. */
export const rising1857: StageEnd = {
  year: 1857,
  fate: 'ruin',
  note:
    'At the end of May 1857 the sepoys guarding the treasury at Mathura shot their officer, Lieutenant Burlton, and marched for Delhi with the money. The court offices and bungalows were burnt and the station was plundered; the magistrate, Mark Thornhill, had to leave. ' +
    'British rule was restored that autumn, and hangings, shootings and confiscations of villages followed.',
};

/** A date that altered buildings without ending them. */
export interface Dated {
  year: number;
  note: string;
}

/** Independence and Partition, August 1947. */
export const partition1947: Dated = {
  year: 1947,
  note:
    'India became independent on 15 August 1947 and was divided from Pakistan. Millions of Hindus and Sikhs fled east and Muslims west, and some hundreds of thousands, perhaps a million, were killed. ' +
    'The census of 1951 counted 12,299 displaced persons in the district of Mathura, nearly all from West Pakistan.',
};

/** The abolition of the landlords' estates: Act passed in January 1951, in force from July 1952. */
export const zamindari1952: Dated = {
  year: 1952,
  note:
    'The Uttar Pradesh Zamindari Abolition and Land Reforms Act, passed in 1951 and in force from July 1952, ended the estates of the landlords (zamindars) and gave most tenants a direct title from the state. Many large houses lost the rents that had kept them up.',
};

/** The new economic policy of July 1991. */
export const liberalisation1991: Dated = {
  year: 1991,
  note:
    'In July 1991, short of foreign exchange, the government ended most industrial licensing, cut import duties and invited foreign capital. Private cars, cement, tile, glass and bank loans for houses soon became easy to get.',
};
