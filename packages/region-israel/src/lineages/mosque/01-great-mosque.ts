import { P, tint, waterJars, type BuildingDef } from '@ah/kit';
import { G, col, firstStub, greatMosque, hangingLamp, mats } from './shared';

export const greatMosqueDef: BuildingDef = {
  id: 'great-mosque',
  name: 'The white mosque',
  style: 'Umayyad',
  date: 'about 720',
  summary:
    'The Friday mosque of the caliphs’ new town, begun when Sulayman ibn Abd al-Malik founded it about 715 and finished under Umar II by about 720. ' +
    'It is an open court inside plain stone walls, with a wide, shallow prayer hall on the south, the side towards Mecca, and a covered walk on the east and west. The round arches, columns and beamed roof are those of the churches of the country; the plan is that of Damascus. ' +
    'The town had no spring, so rain and water from an aqueduct were kept in three vaulted cisterns under the paving. The geographer al-Muqaddasi, writing about 985, thought it finer than the mosque of Damascus. ' +
    'The model is smaller than the original: 57 by 61 m, where the court at Ramla measures about 93 by 84.',
  materials: ['local limestone', 'white lime plaster', 'marble and granite columns from older buildings', 'timber beams', 'waterproof plaster in the cisterns'],
  modelledOn:
    'The White Mosque at Ramla, excavated by Jacob Kaplan in 1949. Taken from it are the walled court, the hall about 12 m deep on the south, the side porticoes and the three cisterns. The number of arches (thirteen here; one account gives twelve), the height of the walls, the dome and the washing place are worked out from other mosques of the time.',
  influences: ['umayyad-mosque'],
  lookFor: [
    { label: 'Prayer hall', note: 'Thirteen round arches open the whole width of the hall to the court. Worshippers stood in long rows, so the hall is far wider than it is deep.', at: [col(9.5), 4.9, G.HF + 0.6] },
    { label: 'Prayer niche and dome', note: 'The niche (mihrab) in the back wall shows the direction of Mecca, here almost due south. The small dome marks its place on the roof.', at: [0, 9.6, -24.2] },
    { label: 'Cistern openings', note: 'Each stone kerb is a hole through the vault of a cistern, for drawing water with a bucket. There are three cisterns, each with three openings here; the real vaults are deeper than the model shows.', at: [12.6, 0.7, 0.6] },
    { label: 'Stair to the water', note: 'Steps lead down to the eastern cistern, so that it could be cleaned and replastered. Look closely and the vault is taken off to show the arches inside.', at: [-12.6, 0.8, 13.6] },
    { label: 'North wall', note: 'Al-Muqaddasi says the caliph Hisham built a beautiful minaret here. No remains are certainly his, so the mosque is shown first without one.', at: [0, 5.2, G.N + 0.3] },
  ],
  revisions: [
    { year: 740, note: 'A low square tower stands inside the north wall. Al-Muqaddasi, writing about 985, credits a minaret here to the caliph Hisham, who ruled from 724 to 743. Its form and place are a guess: nothing found on the site is certainly part of it.' },
  ],
  build(b) {
    greatMosque(b, { hall: 'first', west: 'old', dome: 'first', washing: 'timber', middle: true, paved: 'all', cistern: tint(P.cisternPlaster, 0.06) });
    mats(b, 1, 12);
    for (const k of [1.5, 4.5, 6.5, 8.5, 11.5]) hangingLamp(b, [col(k), 3.6, G.HF - 2.6]);
    hangingLamp(b, [0, 3.6, -27.6], 3);
    waterJars(b, [-20.5, 0.08, 25.5], 0, { kind: 'zir', n: 3 });
    if (b.since(740)) firstStub(b, false);
  },
};
