import type { StageEnd } from '@ah/kit';

/*
 * The datable disasters and policies that ended buildings in a castle town of Omi. Each StageEnd can
 * be given as a stage's `end`, but only where the lineage's next stage follows soon, because a ruined
 * or cleared plot stays so until its next stage. The town planner may also use the year and note of
 * any of them for a plot's `struck` ({ year: omiWars.year, note: omiWars.note! }) or, for a clearance,
 * the year for `until`.
 *
 * The last group are dates that altered buildings without ending them: they are `{ year, note }` and
 * can go straight into a building's `revisions`, though a note about the building itself is better.
 */

/** A type that was simply rebuilt in the newer manner once it had had its day. */
export const renewedBy = (year: number): StageEnd => ({ year, fate: 'renew' });

/** Nobunaga's burning of Enryaku-ji and of the Hiyoshi shrine at its foot, 30 September 1571. */
export const hieizanBurnt: StageEnd = {
  year: 1571,
  fate: 'ruin',
  note:
    'In September 1571 Oda Nobunaga’s army burnt the temple of Enryaku-ji on Mount Hiei, which had sided with his enemies, together with the Hiyoshi shrine and the town of Sakamoto below it, and killed many of the people there. ' +
    'Rebuilding began under Hideyoshi in the 1580s.',
};

/** The end of the wars in eastern and northern Omi: Hyakusai-ji burnt in spring, Odani taken in autumn 1573. */
export const omiWars: StageEnd = {
  year: 1573,
  fate: 'ruin',
  note:
    'In the spring of 1573 Nobunaga’s army burnt the temple of Hyakusai-ji, which had supplied his enemies the Rokkaku; in the early autumn it took the Azai family’s castle at Odani. ' +
    'Many temples, shrines and villages of eastern Omi were burnt in these wars between 1568 and 1573, and some were not rebuilt for two generations.',
};

/** The fall of the western side after Sekigahara, October 1600. */
export const sekigahara1600: StageEnd = {
  year: 1600,
  fate: 'ruin',
  note:
    'On 21 October 1600 Tokugawa Ieyasu won the battle of Sekigahara, just over the pass from Omi. Within three days Sawayama, the castle by the lake that belonged to his chief opponent Ishida Mitsunari, was stormed and burnt. ' +
    'It was given up soon after, and stone and timber from it are said to have gone into the new castle at Hikone.',
};

/** The old settlement cleared when the castle town is laid out. */
export const townRefounded: StageEnd = {
  year: 1603,
  fate: 'cleared',
  note:
    'About 1603, three years after the battle of Sekigahara, the new lord’s surveyors laid out a castle and a town together. Moats were dug, the river was banked, and villages, fields and temples in the way were moved. ' +
    'At Hikone, the model for this, a river was led into a new bed, and the work took until about 1622.',
};

/** The disposal of the castles, by the order of January 1873. */
export const castleDisposal: StageEnd = {
  year: 1873,
  fate: 'cleared',
  note:
    'The domains were abolished in August 1871, and in January 1873 the government ordered which castles the army should keep and which should be disposed of. ' +
    'Palaces, turrets and gates all over Japan were sold for their timber and tiles.',
};

/** The Anegawa earthquake, 14 August 1909: for plots the planner strikes, chiefly farms and temples to the north. */
export const anegawaQuake: StageEnd = {
  year: 1909,
  fate: 'ruin',
  note:
    'On 14 August 1909 an earthquake of about magnitude 6.8 struck the north-east shore of the lake. Forty-one people died and nearly a thousand houses collapsed. ' +
    'In the village of Torahime, the worst hit, more than a quarter of the houses fell.',
};

/** Houses pulled down for firebreaks in the last weeks of the war. */
export const firebreak1945: StageEnd = {
  year: 1945,
  fate: 'cleared',
  note:
    'In July 1945 the prefecture ordered houses pulled down to make firebreaks in Otsu, Hikone, Nagahama and other towns: about 760 households were told to leave by the end of the month. ' +
    'Another 2,500 were to follow in August, but the war ended first.',
};

/** Air raids on factories, stations and trains, June and July 1945. */
export const airRaid1945: StageEnd = {
  year: 1945,
  fate: 'ruin',
  note:
    'American aircraft attacked factories, stations and trains round the lake in the summer of 1945. In Hikone ten people were killed on 26 June and six on 25 July; sixteen died at the rayon works in Otsu on 24 July. ' +
    'The towns were not burnt out, as more than sixty other Japanese cities were.',
};

/** The consolidation of the paddies into large fields. */
export const landConsolidation: StageEnd = {
  year: 1974,
  fate: 'cleared',
  note:
    'In the 1970s the small paddies of the plain, some still on the lines of the ancient grid (jori), were joined into large rectangles with straight farm roads, pumped water and concrete ditches, so that machines could work them.',
};

/** A date that altered buildings without ending them. */
export interface Dated {
  year: number;
  note: string;
}

/** The separation of the buddhas from the gods, by orders of March and April 1868. */
export const separation1868: Dated = {
  year: 1868,
  note:
    'In the spring of 1868 the new government ordered Buddhist priests, images and bells out of the shrines, where gods and buddhas had been worshipped together for a thousand years. ' +
    'Within days a crowd led by Shinto priests burnt more than a thousand Buddhist images, scriptures and other objects at the Hiyoshi shrine, across the lake at Sakamoto.',
};

/** The collection of metal for the war. */
export const metalCollection: Dated = {
  year: 1942,
  note:
    'Under an ordinance of 1941, widened in the next two years, bronze and iron were collected for the war: temple bells, altar fittings, statues, railings, gates. Most temples gave up their bells; new ones were cast after 1945.',
};

/** The Building Standards Act of 1950: the last year for new buildings wholly in the old manner in town streets. */
export const buildingLaw: Dated = {
  year: 1950,
  note:
    'The Building Standards Act of 1950 set national rules for structure and fire. A new house now needed footings with its posts tied to them by a sill, and enough braced or solid walls, and in the centre of a town a front that would not catch fire, so the traditional town house, with posts standing free on stones and an open timber front, could no longer be built as before.',
};
