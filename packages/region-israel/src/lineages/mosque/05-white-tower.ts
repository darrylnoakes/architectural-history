import { P, camel, tint, type BuildingDef } from '@ah/kit';
import { G, STILL, STONE, WHITE_TOWER, greatMosque, mats, newDoor, towerHeights, whiteTower } from './shared';
import { lateCourt } from './03-sultans-mosque';

const H = towerHeights(WHITE_TOWER), Z = G.TOWER[2], F = Z + WHITE_TOWER.r;

export const whiteTowerDef: BuildingDef = {
  id: 'white-tower',
  name: 'The white tower',
  style: 'Mamluk, Syrian manner',
  date: '1318',
  summary:
    'The same mosque with a new minaret at the middle of its north wall. An inscription over the door names the sultan al-Nasir Muhammad and the year 1318; he ruled from Cairo, and Ramla lay on his road to Damascus. ' +
    'The tower is square, as minarets in Syria and Palestine had been from the start, while those of Cairo change shape from storey to storey. The pointed niches and the buttresses at the corners are close to Crusader work of the century before, and many European travellers took it for a church tower. ' +
    'It looks out over the coastal plain, and is thought to have served as a watchtower as well as for the call to prayer.',
  materials: ['smooth-cut limestone', 'marble for the inscription', 'the older mosque of plastered stone'],
  modelledOn:
    'The White Tower at Ramla, which stands: five storeys, about 27 m high (some give 30) and about 7 m square. The number of its steps is given as 119 or 125. The tower here is close to full size, while the court is much reduced, so it looks larger beside the mosque than it does at Ramla.',
  influences: ['mamluk-manner'],
  lookFor: [
    { label: 'Five storeys', note: 'A thin projecting course of stone marks each floor. The walls lean in slightly towards the top.', at: [2.5, WHITE_TOWER.sh * 3 + 0.1, F] },
    { label: 'Pointed niches', note: 'Three tall niches in every face of every storey. They make the wall lighter and give it a pattern of shadow; the middle one holds a pair of windows that light the stair.', at: [0, WHITE_TOWER.sh * 1.55, F] },
    { label: 'Buttresses', note: 'Piers clasp the corners of the three lower storeys, stepping back as they rise. They may owe something to Crusader churches near by.', at: [3.5, 9.4, F + 0.2] },
    { label: 'Balcony and lantern', note: 'The call to prayer was given from the balcony at the top, which rests on stone brackets. The stair comes out through the small round lantern, which a guidebook of 1907 says was added in the 1600s.', at: [0, H.floor + 1.2, F + 0.9] },
    { label: 'Dated inscription', note: 'Abstract strokes on a marble slab stand for the text over the door, with the sultan’s name and the year.', at: [0, 3.9, F + 0.1] },
  ],
  revisions: [
    { year: 1408, note: 'The cistern was coated with fresh waterproof plaster. An inscription found on its wall gives the date.' },
  ],
  build(b) {
    const re = b.since(1408);
    greatMosque(b, { hall: 'vaulted', west: 'new', dome: 'stone', washing: 'stone', middle: false, paved: 'half', cistern: re ? P.limePlasterLevant : tint(P.cisternPlaster, -0.02) });
    lateCourt(b);
    mats(b, 2, 11);
    newDoor(b);
    whiteTower(b);
    b.box(1.8, 0.2, 1.0, STONE, { at: [0, 0, F + 0.4] });
    // oil lamps on the gallery and by the door
    for (const s of [-1, 1]) b.box(0.24, 0.32, 0.24, P.windowLit, { at: [s * 2.6, H.floor + 1.05, Z + 3.85], ...STILL });
    b.box(0.2, 0.28, 0.2, P.windowLit, { at: [1.5, 2.4, F + 0.15], ...STILL });
    b.light([1.2, 0.1, F + 1], 3.2, 0xffb066);
    camel(b, [-7.6, 0, G.N + 0.9], Math.PI / 2, { kneeling: true });
  },
};
