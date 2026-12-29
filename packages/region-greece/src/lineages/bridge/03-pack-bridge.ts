import { P, donkey, goat, mix, type BuildingDef } from '@ah/kit';
import { WAY, boulders, decks, oleander, packArch, packRoad, reeds, strip, torrent } from './shared';

export const packBridge: BuildingDef = {
  id: 'pack-bridge',
  name: 'The humpbacked bridge',
  style: 'Ottoman-period masons’ building',
  date: 'about 1640',
  summary:
    'For more than a thousand years no bridge is known here, and travellers use the ford. Under the sultans travelling masons put up high single arches like this one, for mules, flocks and people on foot. ' +
    'One arch from bank to bank keeps every support out of the flood, and a high arch lets tree trunks through. The price is a steep climb. ' +
    'It is too narrow and too steep for wheels, but hardly anyone on these roads has a cart.',
  materials: ['grey limestone rubble', 'dressed thin arch stones', 'lime mortar', 'cobbles'],
  modelledOn:
    'Generic, after the masons’ bridges of Arcadia and Epirus. A small Ottoman bridge survives near Lyrkeia in the Argolid, on an old cobbled road: grey limestone wedged with small stones, and an arch of thinner stones in much mortar. It is not dated closely, and the size and the year here are ours',
  lookFor: [
    { label: 'Steep hump', note: 'The way climbs about 4 m to clear the arch and comes straight down again.', at: [0, 4.35, 0] },
    { label: 'Thin ring', note: 'Narrow dressed stones on edge form the arch. The rest of the wall is rough stone and only loads it down.', at: [1.55, 3.0, 2.9] },
    { label: 'Cobbles in steps', note: 'Lines of raised stones across the way give hooves a hold. A cobbled mule road is called a kalderimi, from the Turkish word for pavement.', at: [0.4, 2.6, 7.2] },
    { label: 'Edge stones', note: 'There is no parapet, only a row of low stones. Wide loads on a mule would catch on anything higher.', at: [1.25, 2.85, 6.6] },
  ],
  influences: ['ottoman-house'],
  build(b) {
    b.noCollide();
    torrent(b, { X: 8, toe: 5.2, trickle: (x) => -0.8 + Math.sin(x * 0.45) * 0.7 });
    decks(b, 2.4, packRoad, -17.4, 17.4, 26);
    packArch(b, b.cutaway);
    for (const s of [-1, 1]) strip(b, -1.1, 1.1, [s * 17.2, s * 17.9].sort((p, q) => p - q), () => 0.04, WAY);
    boulders(b, [[4.6, 1.6, 0.5], [6.6, -2.6, 0.55], [-4.2, 2.6, 0.45], [-6.8, -3.0, 0.6], [-3.4, -3.6, 0.35], [3.2, -4.2, 0.4], [7.2, 4.8, 0.45], [-6.2, 4.9, 0.42]], 5.2);
    oleander(b, 5.0, 8.0, 2.1);
    oleander(b, -4.6, -8.4, 1.8);
    oleander(b, -6.6, 8.8, 1.5);
    reeds(b, 6.0, 0.4, 6);
    reeds(b, -6.6, 0.2, 6);
    b.group({ at: [-0.1, packRoad(-3.8) + 0.05, -3.8], rot: [-0.25, 0, 0] }, () => donkey(b, [0, 0, 0], 0, { panniers: P.goatHair, saddle: P.frescoRed }));
    goat(b, [4.6, 0.03, 12.6], 1.1, { grazing: true });
    goat(b, [5.6, 0.03, 14.0], 2.6, { grazing: true });
    goat(b, [-4.8, 0.03, 12.2], -0.6, { color: mix(P.limewash, P.earth, 0.3) });
  },
};
