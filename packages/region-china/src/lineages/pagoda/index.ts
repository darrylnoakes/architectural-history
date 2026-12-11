import type { Lineage } from '@ah/kit';
import { renewedBy } from '../../ends';
import { stupaTower } from './01-stupa-tower';
import { timberPagoda } from './02-timber-pagoda';
import { tangBrickPagoda } from './03-tang-brick-pagoda';
import { brickTimberPagoda } from './04-brick-timber-pagoda';
import { bareCore } from './05-bare-core';
import { qingGalleries } from './06-qing-galleries';
import { steelPagoda } from './07-steel-pagoda';

/*
 * Three pagodas that are rebuilt outright (timber burns), then one octagonal tower of 961 whose brick
 * core (shared.ts) outlives three sets of timber: the Song eaves and balconies, none at all (burnt in
 * the sixteenth century), and the Qing galleries of 1900. The steel pagoda of 2002 stands on another
 * pagoda plot, one the planner strikes in 1924 when its bare core falls and which skips
 * `qing-galleries`; the hero plot keeps `qing-galleries`.
 */
const lineage: Lineage = {
  id: 'pagoda',
  name: 'Pagoda',
  kind: 'monastery',
  role: 'The Indian stupa turned Chinese tower: timber pagodas, then an octagonal brick tower that loses its timber eaves, stands bare for centuries and gains new ones, and in another place falls and is rebuilt on a steel frame.',
  plotSize: [26, 26],
  stages: [
    { from: 250, def: stupaTower, end: renewedBy(520) },
    { from: 520, def: timberPagoda, end: renewedBy(700) },
    { from: 700, def: tangBrickPagoda, end: renewedBy(961) },
    // brick-and-timber pagodas were still being built in the Southern Song (Liuhe's core, 1165)
    { from: 961, builtUntil: 1280, def: brickTimberPagoda },
    // other towers lost their timber to fire or rot over the following century
    { from: 1550, builtUntil: 1650, def: bareCore },
    { from: 1900, builtUntil: 1910, def: qingGalleries },
    { from: 2002, def: steelPagoda },
  ],
};

export default lineage;
