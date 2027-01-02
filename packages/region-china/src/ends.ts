import type { StageEnd } from '@ah/kit';

/*
 * The datable disasters and policies that ended buildings in a Jiangnan town. Each is a StageEnd: give
 * it as a stage's `end` only where the lineage's next stage follows soon, because a ruined or cleared
 * plot stays so until its next stage. The town planner may also use the year and note of any of them
 * for a plot's `struck` ({ year: taipingWar.year, note: taipingWar.note! }).
 */

/** A type that was simply rebuilt in the newer manner once it had had its day, house by house over `spread` years. */
export const renewedBy = (year: number, spread?: number): StageEnd => ({ year, fate: 'renew', ...(spread ? { spread } : {}) });

/** The Huichang suppression of Buddhism (842 to 846; the great closure of monasteries was in 845). */
export const huichang: StageEnd = {
  year: 845,
  fate: 'ruin',
  note:
    'In 845 the Tang emperor Wuzong ordered most Buddhist monasteries closed, their monks and nuns returned to lay life, their land taken and their bronze melted down. ' +
    'His successor allowed temples to be rebuilt from 846, but many stood empty for years.',
};

/** The Jin army's sack of Pingjiang (Suzhou), early in 1130. */
export const jinSack: StageEnd = {
  year: 1130,
  fate: 'ruin',
  note:
    'Early in 1130 a Jin army from the north, pursuing the Song emperor, took the city, plundered it and set it on fire. ' +
    'Much of it burnt. The Song court, settled at Hangzhou, rebuilt it over the following decades, and in 1229 the rebuilt city was engraved on stone as the Pingjiang map.',
};

/** The slighting of the walls of Jiangnan after the Mongol conquest. */
export const yuanRazing: StageEnd = {
  year: 1276,
  fate: 'cleared',
  note:
    'After the Mongol conquest of the south in 1275 and 1276 the new Yuan government had the walls of Jiangnan cities pulled down or left to decay, so that no city could hold out against it. ' +
    'This city stood open for some seventy years until its wall was rebuilt in 1351, during the rebellions that ended Mongol rule.',
};

/** The Taiping war in Jiangnan: the city held by the Taiping from June 1860 to December 1863. */
export const taipingWar: StageEnd = {
  year: 1860,
  fate: 'ruin',
  note:
    'In June 1860 the Taiping army took the city; Qing troops had already burnt the suburbs to deny them cover. The Taiping held it until December 1863, when Qing and foreign-officered forces retook it. ' +
    'Fighting, fire and looting left much of the town in ruins, and the war killed or drove out most of the people of the countryside around.',
};

/** The Japanese bombing of the town in the autumn of 1937, before its occupation on 19 November. */
export const bombing1937: StageEnd = {
  year: 1937,
  fate: 'ruin',
  note:
    'From August 1937 Japanese aircraft bombed the town and its railway, destroying many houses and shops. ' +
    'Japanese troops occupied it on 19 November 1937 and held it until 1945.',
};

/** The demolition of the town wall, begun in 1958. */
export const wallDemolished: StageEnd = {
  year: 1958,
  fate: 'cleared',
  note:
    'In 1958, the year of the Great Leap Forward, the town began pulling down its wall, seen as an obstacle to traffic and a relic of the old society, and took the bricks for building. ' +
    'Most of the circuit was gone within twenty years; the moat was kept.',
};

/** The opening of the Cultural Revolution, August 1966: the campaign against the “four olds”. */
export const culturalRevolution: StageEnd = {
  year: 1966,
  fate: 'ruin',
  note:
    'In August 1966 Red Guards began a campaign against the “four olds”: old ideas, culture, customs and habits. Temples, shrines and ancestral halls were closed and their images smashed, ' +
    'carved gates and inscriptions defaced, and many buildings turned into workshops, stores or schools. Religious buildings began to reopen from about 1979.',
};
