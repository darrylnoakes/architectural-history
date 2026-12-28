import { P, type Lineage } from '@ah/kit';
import { babylon586, bronze1150, earlyBronze2500, quake1068, renewedBy, revolt135 } from '../../ends';
import { ovalHouse } from './01-oval-house';
import { broadRoomHouse } from './02-broad-room-house';
import { courtyardHouse } from './03-courtyard-house';
import { pillaredHouse } from './04-pillared-house';
import { ritualBathHouse } from './05-ritual-bath-house';
import { archedHouse } from './06-arched-house';
import { vaultedHouse } from './07-vaulted-house';
import { centralHallHouse } from './08-central-hall-house';
import { balconyBlock } from './09-balcony-block';

const lineage: Lineage = {
  id: 'home',
  kind: 'home',
  name: 'Town House',
  role: 'What an ordinary family lived in, from an oval hut on the mound to a vaulted house in the old town and a flat with a long balcony.',
  plotSize: [12, 16],
  ground: P.rendzinaSoil,
  stages: [
    { from: -3300, end: renewedBy(-2900), def: ovalHouse },
    { from: -2900, end: earlyBronze2500, def: broadRoomHouse },
    { from: -1750, builtUntil: -1200, end: bronze1150, def: courtyardHouse },
    { from: -1050, builtUntil: -600, end: babylon586, def: pillaredHouse },
    { from: -140, end: revolt135, def: ritualBathHouse },
    { from: 300, builtUntil: 1030, end: quake1068, def: archedHouse },
    { from: 1270, builtUntil: 1900, def: vaultedHouse },
    { from: 1895, builtUntil: 1930, def: centralHallHouse },
    // stands alone, on a plot of 18 × 20
    { from: 1934, def: balconyBlock },
  ],
};

export default lineage;
