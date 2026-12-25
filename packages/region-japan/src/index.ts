import type { Region } from '@ah/kit';
import { eras } from './eras';
import { influences } from './influences';
import { plots } from './plots';
import { site } from './site';
import home from './lineages/home';
import nagaya from './lineages/nagaya';
import residence from './lineages/residence';
import shrine from './lineages/shrine';
import temple from './lineages/temple';
import castle from './lineages/castle';
import office from './lineages/office';
import market from './lineages/market';
import works from './lineages/works';
import bridge from './lineages/bridge';
import school from './lineages/school';
import theatre from './lineages/theatre';
import inn from './lineages/inn';
import station from './lineages/station';
import farm from './lineages/farm';
import gate from './lineages/gate';
import bank from './lineages/bank';

export { eras, influences, plots };

export const japan: Region = {
  id: 'japan',
  name: 'Japan',
  location: [35.2, 136.0],
  subtitle: 'A castle town by a lake',
  intro: {
    title: 'A castle town on Lake Biwa',
    text:
      'This is a town of Omi, on the east shore of Lake Biwa, where the road from Kyoto to the east passes between the water and the hills. People have grown rice here since before 300 BC, and have built in timber, thatch, bark and tile on posts that carry everything and walls that slide. ' +
      'About 1603 a lord lays out a castle and a new town round it, and most of what looks old today follows from that plan. ' +
      'Railways, mills, concrete flats and the car remake it after 1870; what fire, law and fashion have spared is now being repaired.',
  },
  start: -300,
  end: 2025,
  eras,
  influences,
  lineages: [home, nagaya, residence, shrine, temple, castle, office, market, works, bridge, school, theatre, inn, station, farm, gate, bank],
  plots,
  site,
};

export default japan;
