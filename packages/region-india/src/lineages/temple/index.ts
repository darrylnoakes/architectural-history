import type { Lineage } from '@ah/kit';
import { mahmud1018, renewedBy, sikandarLodi } from '../../ends';
import { treeShrine } from './01-tree-shrine';
import { apsidalTemple } from './02-apsidal-temple';
import { cellTemple } from './03-cell-temple';
import { nagaraTemple } from './04-nagara-temple';
import { rajputTemple } from './05-rajput-temple';
import { redTemple } from './06-red-temple';
import { mansionTemple } from './07-mansion-temple';
import { birlaTemple } from './08-birla-temple';
import { marbleTemple } from './09-marble-temple';

const lineage: Lineage = {
  id: 'temple',
  name: 'Hindu Temple',
  kind: 'worship',
  role: 'The house of a god: a stone under a tree, a brick hall, a flat-roofed cell, the curved tower, the vaulted red temple of Akbar’s reign, a temple hidden in a mansion, and the white marble of today.',
  plotSize: [30, 46],
  stages: [
    { from: -150, def: treeShrine, end: renewedBy(130) },
    { from: 120, def: apsidalTemple, end: renewedBy(460) },
    { from: 430, def: cellTemple, end: renewedBy(880) },
    { from: 860, def: nagaraTemple, end: mahmud1018 },
    { from: 1150, def: rajputTemple, end: sikandarLodi },
    { from: 1590, def: redTemple },
    // the last three each stand alone, on new ground
    { from: 1814, def: mansionTemple },
    { from: 1946, def: birlaTemple },
    { from: 2012, def: marbleTemple },
  ],
};

export default lineage;
