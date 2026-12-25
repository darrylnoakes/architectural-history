import type { BuildingDef } from '@ah/kit';
import { castle } from './site';

export const castleKeep: BuildingDef = {
  id: 'castle-keep',
  name: 'Castle with a three-storey keep',
  style: 'Early Edo castle',
  date: '1606',
  summary:
    'After Sekigahara the Ii, close allies of the Tokugawa, were given this shore to watch the road to Kyoto. Their castle was begun in 1603 or 1604 with labour called in from many domains, and the keep was up within a few years. ' +
    'The keep is small, with three storeys and three roofs, and covered in gables that look playful but give the plain box a face on every side. Nobody lived in it: it was a store, a last refuge and a sign. ' +
    'From the second stage of the works, after 1615, the lord lived and governed in a palace at the foot of the hill, and the two and a half centuries after were peaceful, so its walls were never tested. ' +
    'The keep at Hikone, the model, still stands, with ink inscriptions of 1606 on its timbers.',
  materials: ['rhyolite tuff and granite porphyry, with some chert', 'timber frame, part of it reused', 'lime plaster', 'blackened boards', 'smoked tiles', 'black lacquer and gold leaf'],
  modelledOn:
    'Hikone Castle: its keep and attached turrets, the balance-beam turret (Tenbin-yagura) with its bridge, and the palace whose site is now the museum. The real parts lie along a long ridge; here they are drawn together on three terraces, and the corner turret, storehouse and palace plan are simplified.',
  influences: ['castle-town', 'guns-and-castles'],
  revisions: [
    { year: 1622, note: 'The second stage of the works is complete: plastered walls stand round the terraces, and the palace stands at the foot of the hill, with its entrance hall, audience hall, offices, private rooms and garden.' },
    { year: 1800, note: 'A stage for Noh plays is built in the palace, with a painted pine on its back wall and a bridgeway for the actors.' },
    { year: 1854, note: 'The turret at the bridge is repaired and the wall under its left half is taken down and laid again. The new stones are cut to fit and set corner down, unlike the older courses to the right.' },
  ],
  lookFor: [
    { label: 'Triangular gables (chidori-hafu)', note: 'They sit on the slope of the roof and are there mostly for show, though a few of the keep’s gables hide a small room. The long faces carry a pair below and one above; the short faces carry a different set.', at: [7.6, 17.3, -18.85] },
    { label: 'Undulating gable (karahafu)', note: 'The curved eave, black with gilded fittings, is a mark of rank borrowed from palace gates.', at: [2, 24.1, -20.9] },
    { label: 'Cusped windows (katomado)', note: 'The bell-shaped frames came with Zen temples and are there for looks. The first storey has plain barred windows with shutters instead.', at: [0.85, 18.5, -20.8] },
    { label: 'Burdock-root stonework (gobo-zumi)', note: 'Rough stones are laid with the long end running into the bank, like roots in the ground, so that little shows of each and the wall holds.', at: [-1, 9.5, -18.9] },
    { label: 'Balance-beam turret (Tenbin-yagura)', note: 'A turret at each end of a gallery, like the two loads on a carrying pole, with the gate in the middle. The bridge before it could be cut away in a siege.', at: [22, 7.6, 7.6] },
  ],
  build(b) {
    castle(b, 'edo');
  },
};
