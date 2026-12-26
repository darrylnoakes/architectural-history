import { P, type Lineage } from '@ah/kit';
import { publicBath } from './01-public-bath';
import { hammam } from './02-hammam';
import { sabilKuttab } from './03-sabil-kuttab';
import { missionSchool } from './04-mission-school';
import { stateSchool } from './05-state-school';
import { museum } from './06-museum';

const lineage: Lineage = {
  id: 'school',
  kind: 'culture',
  name: 'Bath, School and Museum',
  role: 'Where people wash, learn and look: a Roman bath, a hammam, a school over a fountain, classrooms of missions and ministries, a museum by the river.',
  plotSize: [32, 36],
  ground: P.desertSand,
  stages: [
    {
      from: 120,
      builtUntil: 300,
      end: {
        year: 550,
        fate: 'ruin',
        note: 'By about 550 the bath had closed. Public baths of this size cost more in fuel and repair than a shrinking town could find. For centuries afterwards people dug here for fired bricks, which were worth carrying away; the year is a convention.',
      },
      def: publicBath,
    },
    {
      from: 1150,
      builtUntil: 1700,
      end: {
        year: 1900,
        fate: 'ruin',
        note: 'About 1900 the fire went out for good. Families who could afford it now had water at home, and doctors and officials distrusted shared tubs. The domes fell in one after another; the year is a convention.',
      },
      def: hammam,
    },
    { from: 1690, builtUntil: 1880, def: sabilKuttab },
    { from: 1890, def: missionSchool },
    { from: 1927, def: stateSchool },
    { from: 1975, def: museum },
  ],
};

export default lineage;
