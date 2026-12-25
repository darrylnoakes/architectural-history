import { P, type BuildingDef } from '@ah/kit';
export const t: BuildingDef = { id: 'roof-forms-demo', name: '', style: '', date: '', summary: '', materials: [], lookFor: [],
  build(b) {
    b.box(10, 3.2, 8, P.shikkui, { at: [0, 0, 0] });
    b.curvedRoof(10, 8, 3.4, P.ibushiTile, { at: [0, 3.2, 0], overhang: 1.6, sag: 0.25, upturn: 0.15, sweep: 0.5, gableAt: 0.25, verge: 0.7, wall: P.shikkui, ridgeEnds: 'none', ridgeColor: P.ibushiTileOld });
    b.box(10, 3.2, 8, P.shikkui, { at: [17, 0, 0] });
    b.curvedRoof(10, 8, 3.4, P.hiwada, { at: [17, 3.2, 0], form: 'xuanshan', overhang: 1.6, sag: 0.25, thick: 0.35, verge: 0.9, wall: P.shikkui, ridgeEnds: 'none', hips: false });
  } };
