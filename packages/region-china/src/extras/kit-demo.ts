import { P, type BuildingDef } from '@ah/kit';

/** The roof forms side by side: Han straight, Tang gentle, Jiangnan upswept. */
export const roofFormsDemo: BuildingDef = {
  id: 'roof-forms-demo',
  name: 'Roof forms (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary: 'The five roof forms of `b.curvedRoof`, built with Han, Tang and Jiangnan settings. Not a building.',
  materials: ['grey tile'],
  lookFor: [],
  build(b) {
    const body = (x: number, z: number, w: number, d: number, h: number) => b.box(w, h, d, P.whitewash, { at: [x, 0, z] });
    // back row: Jiangnan (Ming-Qing) settings
    const jn = { sag: 0.4, upturn: 1.1, sweep: 0.5, overhang: 1.1, ridgeColor: P.greyTileLight };
    body(-16, -9, 7, 5, 3);
    b.curvedRoof(7, 5, 2.6, P.greyTile, { at: [-16, 3, -9], form: 'hip', ...jn });
    body(-5, -9, 8, 6, 3);
    b.curvedRoof(8, 6, 3, P.greyTile, { at: [-5, 3, -9], form: 'xieshan', ...jn, wall: P.lacquerBrown });
    body(6, -9, 7, 5, 3);
    b.curvedRoof(7, 5, 2.4, P.greyTile, { at: [6, 3, -9], form: 'xuanshan', sag: 0.35, overhang: 0.8, wall: P.whitewash, ridgeColor: P.greyTileLight });
    body(16, -9, 7, 5, 3);
    b.curvedRoof(7, 5, 2.4, P.greyTile, { at: [16, 3, -9], form: 'yingshan', sag: 0.35, overhang: 0.7, wall: P.whitewash, ridgeColor: P.greyTileLight });
    body(26, -9, 4, 4, 3);
    b.curvedRoof(4, 4, 2.6, P.greyTile, { at: [26, 3, -9], form: 'pyramid', sides: 6, ...jn, upturn: 0.8 });
    // middle row: Tang settings (gentle sag and lift, deep eaves, owl-tail ridge ends)
    const tang = { sag: 0.2, upturn: 0.4, sweep: 1, reach: 0.4, overhang: 2.2, ridgeEnds: 'owl' as const, ridgeColor: P.greyTileLight };
    body(-16, 4, 7, 5, 3);
    b.curvedRoof(7, 5, 2.0, P.greyTile, { at: [-16, 3, 4], form: 'hip', ...tang });
    body(-4, 4, 8, 6, 3);
    b.curvedRoof(8, 6, 2.3, P.greyTile, { at: [-4, 3, 4], form: 'xieshan', ...tang, wall: P.whitewash });
    // front row: Han settings (straight slopes, no lift)
    const han = { sag: 0, upturn: 0, overhang: 0.9, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight };
    body(8, 4, 7, 5, 3);
    b.curvedRoof(7, 5, 2.2, P.greyTile, { at: [8, 3, 4], form: 'hip', ...han });
    body(18, 4, 7, 5, 3);
    b.curvedRoof(7, 5, 2.2, P.greyTile, { at: [18, 3, 4], form: 'xuanshan', ...han, wall: P.rammedEarth });
    body(26, 4, 4, 4, 3);
    b.curvedRoof(4, 4, 2.6, P.greyTile, { at: [26, 3, 4], form: 'pyramid', sides: 8, sag: 0.4, upturn: 0.6, overhang: 1 });
  },
};
