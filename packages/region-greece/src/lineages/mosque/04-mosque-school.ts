import { P, tint, type BuildingDef } from '@ah/kit';
import { BAYS, D, Q, STONE, domedMosque } from './shared';

export const mosqueSchool: BuildingDef = {
  id: 'mosque-school',
  name: 'Mosque turned school',
  style: 'Ottoman mosque reused',
  date: '1831',
  summary:
    'The old domed mosque is now a school for boys. The arches of its porch are walled up and have sash windows, and only the square base of the minaret is left. At Nafplio some two hundred children were once taught in this one room by the mutual method: the teacher taught the older boys, and each of them taught a bench of younger ones. ' +
    'The Muslims of the town took refuge on the rock in 1821. They surrendered in January 1822 on terms that they might leave for Asia Minor. George Finlay, who joined the war in 1823 and wrote its history, says that they were attacked and killed while they waited for ships at Kenchreai. After the last Ottoman garrison left the rock in 1823 no Muslim community lived here, and the building passed to the state.',
  materials: ['soft local limestone', 'bands of brick', 'clay tiles', 'plastered infill', 'timber benches'],
  modelledOn:
    'The old mosque of Nafplio, now the Trianon. A charitable society ran a school in it from about 1823. A state school is usually said to have worked there from 1831 until 1884, though one local account starts it in 1833. The town moved it out because the building was thought unhealthy. Its porch arches are walled up today, with half-round lights and doors; when that was done was not found. The bell, the yard and the loss of the minaret by 1831 are assumed. The furniture follows the printed handbooks of the mutual method.',
  lookFor: [
    { label: 'Windows in the arches', note: 'The open porch became a closed room. The old columns show in the wall.', at: [-3.55, 2.6, 5.75] },
    { label: 'Cut minaret', note: 'Only the base stands, under a small tiled cap. The door to the stair is still there.', at: [6.45, 3, 2.4] },
    { label: 'School bell', note: 'It hangs on a post in the yard.', at: [4.3, 2.9, 8.1] },
    { label: 'Rows of benches', note: 'One older boy, the monitor, stood at the end of each row. The youngest wrote with a finger in a tray of sand.', at: [0, 1.3, -3] },
    { label: 'Prayer niche', note: 'It was left in the wall behind the teacher’s desk.', at: [0, 3, -7.2] },
  ],
  build(b) {
    const FL = D.FL, plaster = tint(P.stucco, 0.02);
    domedMosque(b, { use: 'school', minaret: 'base', blocked: true, porch: plaster });
    const z = D.PZ - 0.32;
    for (const x of [BAYS[0], BAYS[2]]) {
      b.window(1.5, 1.75, { at: [x, FL + 0.8, z], facing: '+z', frame: P.white, bars: [3, 4] });
      b.window(1.5, 0.75, { at: [x, FL + 2.65, z], facing: '+z', shape: 'round', frame: P.white, bars: [3, 1] });
    }
    b.panel(1.35, 2.3, tint(P.shutterGreen, 0.04), { at: [0, FL, z], facing: '+z', depth: 0.06 });
    b.window(1.5, 0.75, { at: [0, FL + 2.65, z], facing: '+z', shape: 'round', frame: P.white, bars: [3, 1] });
    if (b.cutaway) {
      const zq = D.B + D.T + 0.05;
      niche(b, zq);
      // the teacher's platform, the sand table in front, then the rows
      b.box(3.4, 0.35, 1.5, P.oak, { at: [0, FL, zq + 1.2], ...Q });
      b.loose(() => {
        b.box(1.4, 0.75, 0.65, P.oakDark, { at: [0, FL + 0.35, zq + 1.4], ...Q });
        b.box(1.5, 1.1, 0.07, P.windowDark, { at: [-3, FL + 0.95, zq + 0.55], ...Q });
        for (const s of [1, -1]) b.box(0.08, 2.1, 0.08, P.oakDark, { at: [-3 + s * 0.75, FL, zq + 0.55], ...Q });
        b.box(6.4, 0.7, 0.55, tint(P.oak, 0.06), { at: [0, FL, zq + 2.6], ...Q });
      });
      b.loose(() => { b.box(6.2, 0.03, 0.4, P.sand, { at: [0, FL + 0.7, zq + 2.6], ...Q }); });
      for (let i = 0; i < 4; i++) {
        const y = zq + 3.6 + i * 1.12;
        b.loose(() => {
          b.box(6.4, 0.06, 0.38, tint(P.oak, 0.03), { at: [0, FL + 0.7, y], ...Q });
          for (const x of [-2.9, 0, 2.9]) b.box(0.08, 0.7, 0.3, P.oakDark, { at: [x, FL, y], ...Q });
          b.box(6.4, 0.42, 0.24, P.oakDark, { at: [0, FL, y + 0.45], ...Q });
          for (let k = 0; k < 7; k++) b.box(0.28, 0.02, 0.2, P.windowDark, { at: [-2.7 + k * 0.9, FL + 0.76, y], ...Q });
        });
      }
    }
    // ---- the yard: bell on its post, pupils' benches, a tree
    b.box(4.4, 0.07, 4.4, tint(P.citadelStone, 0.05), { at: [0, 0, 9.2], ...Q });
    b.box(0.16, 3.3, 0.16, P.oakSilver, { at: [4.3, 0, 8], ...Q });
    b.box(0.8, 0.12, 0.14, P.oakSilver, { at: [4.62, 3.1, 8], ...Q });
    b.lathe([[0.2, 0], [0.13, 0.12], [0.11, 0.26], [0, 0.32]], P.bronze, { at: [4.85, 2.74, 8], segs: 8, ...Q });
    for (const [x, zz] of [[-5.6, 8.2], [-5.6, 10.4], [7.4, 9.9]]) {
      b.loose(() => {
        b.box(2.4, 0.08, 0.34, P.oak, { at: [x, 0.42, zz], ...Q });
        for (const s of [1, -1]) b.box(0.1, 0.42, 0.3, P.oakSilver, { at: [x + s * 0.95, 0, zz], ...Q });
      });
    }
    b.tree(9.4, { at: [8.7, 0, -10.8], kind: 'cypress' });
    b.tree(4.6, { at: [-7.9, 0, 5.2], kind: 'olive' });
    b.light([0, 0, 7.6], 1.8, 0xffc890);
  },
};

/** The prayer niche whitened over and left in the wall. */
export function niche(b: Parameters<typeof domedMosque>[0], zq: number): void {
  b.group({ at: [0, D.FL, zq] }, () => {
    b.panel(2.2, 3.3, tint(P.stucco, -0.02), { at: [0, 0, 0], depth: 0.12 });
    b.panel(1.1, 2.4, tint(STONE, -0.1), { at: [0, 0, 0.1], shape: 'pointed', depth: 0.04 });
  });
}
