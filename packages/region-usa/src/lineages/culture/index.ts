import type { Lineage } from '@ah/kit';
import { eightSquareSchool } from './01-eight-square-school';
import { oldMain } from './02-old-main';
import { operaHouse } from './03-opera-house';
import { publicLibrary } from './04-public-library';
import { ballpark } from './05-ballpark';
import { moviePalace } from './06-movie-palace';
import { driveIn } from './07-drive-in';
import { arena } from './08-arena';

const lineage: Lineage = {
  id: 'culture',
  name: 'Leisure and Learning',
  kind: 'culture',
  role: 'Where the town is taught and entertained, each on a lot of its own: an eight-sided schoolhouse, the college hall, an opera house, a Carnegie library, a ballpark, a movie palace, a drive-in and a downtown arena.',
  plotSize: [40, 36],
  stages: [
    // eight-sided schools were built by subscription until the Free School Act of 1834 brought township schools
    { from: 1810, builtUntil: 1835, def: eightSquareSchool },
    { from: 1868, def: oldMain },
    // opera houses went up in the towns of the valley from the 1870s; vaudeville houses and then movie theaters took over after 1900
    { from: 1881, builtUntil: 1900, def: operaHouse },
    // Carnegie made his last library grants in 1917, and most of his libraries were built by about 1920
    { from: 1904, builtUntil: 1917, def: publicLibrary },
    { from: 1909, def: ballpark },
    // the movie palaces went up between the war and the Depression; after 1930 almost none were begun
    { from: 1927, builtUntil: 1931, def: moviePalace },
    // the boom in drive-ins ran from the end of the war to the late 1950s; few were opened after the early 1960s
    { from: 1948, builtUntil: 1962, def: driveIn },
    { from: 2014, def: arena },
  ],
};

export default lineage;
