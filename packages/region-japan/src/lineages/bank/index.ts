import type { Lineage } from '@ah/kit';
import { merchantHouse } from './01-merchant-house';
import { nationalBank } from './02-national-bank';
import { blackBankDef } from './03-black-bank';
import { postOffice } from './04-post-office';
import { columnBank } from './05-column-bank';
import { glassBank } from './06-glass-bank';
import { glassShop } from './07-glass-shop';
import { renewedBy } from '../../ends';

/*
 * merchant-house, national-bank and black-bank share the 20 x 30 plot in the merchants' quarter, street
 * on +Z. black-bank (1900) and glass-shop (1989) are one building, built in shared.ts; the plot that
 * has it must skip the three stages between, which are different buildings that stand alone:
 * post-office (16 x 20), column-bank (20 x 24) and glass-bank (24 x 24), each with its street on +Z.
 */
const lineage: Lineage = {
  id: 'bank',
  name: 'Storehouse, Bank and Office',
  kind: 'office',
  role: 'Where money is kept: an Omi merchant’s head house and its storehouses, a national bank in plaster, the black-walled bank that the townspeople saved, a post office and a stone-fronted hall.',
  plotSize: [20, 30],
  stages: [
    { from: 1706, builtUntil: 1850, def: merchantHouse },
    { from: 1879, builtUntil: 1890, end: renewedBy(1930), def: nationalBank },
    { from: 1900, builtUntil: 1912, def: blackBankDef },
    { from: 1921, builtUntil: 1924, def: postOffice },
    { from: 1925, builtUntil: 1935, def: columnBank },
    { from: 1968, builtUntil: 1980, def: glassBank },
    { from: 1989, def: glassShop },
  ],
};

export default lineage;
