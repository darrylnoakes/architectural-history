import type { Lineage } from '@ah/kit';
import { hakim1009, renewedBy, saladin1191 } from '../../ends';
import { martyrBasilica } from './01-martyr-basilica';
import { crusaderCathedral } from './02-crusader-cathedral';
import { tombChapel } from './03-tomb-chapel';
import { friarsHospice } from './04-friars-hospice';
import { rebuiltChurch } from './05-rebuilt-church';
import { latinChurch } from './06-latin-church';

const lineage: Lineage = {
  id: 'church',
  kind: 'monastery',
  name: 'Church and Convent',
  role: 'The church over a martyr’s tomb, built, pulled down and built again, and the friars who lodged pilgrims on the road.',
  plotSize: [32, 60],
  stages: [
    { from: 490, end: hakim1009, def: martyrBasilica },
    { from: 1155, builtUntil: 1187, end: saladin1191, def: crusaderCathedral },
    { from: 1290, end: renewedBy(1872), def: tombChapel },
    { from: 1400, end: renewedBy(1902), def: friarsHospice },
    { from: 1872, def: rebuiltChurch },
    { from: 1902, def: latinChurch },
  ],
};

export default lineage;
