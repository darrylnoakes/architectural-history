import { P, bays, bracketBandHeight, spread, tint, type BuildingDef } from '@ah/kit';

/**
 * Small demonstrations of the Chinese kit methods (see docs/BUILDING_GUIDE.md, "Chinese roofs and
 * details"). They are test pieces, not buildings of the town: read jiangnan-hall.ts first.
 */

/** A Song-style octagonal pagoda: a brick core with a skirt of eaves and a band of brackets at every storey. */
export const pagodaDemo: BuildingDef = {
  id: 'pagoda-demo',
  name: 'Octagonal pagoda (kit demo)',
  style: 'Kit demonstration',
  date: 'Song manner',
  summary: 'An octagonal brick pagoda built with `eaveSkirt` and `bracketBand` at each storey and a `curvedRoof` pyramid with a spire on top. A test piece, not a building of the town.',
  materials: ['grey brick', 'whitewash', 'grey tile'],
  lookFor: [],
  build(b) {
    const storeys = 5;
    let y = 0;
    let wf = 7.2; // across the flats of the core
    // an octagonal plinth (a lathe with 8 sides, turned so its flats face the axes like the skirts)
    const r8 = (w: number) => w / 2 / Math.cos(Math.PI / 8);
    b.lathe([[r8(wf + 3), 0], [r8(wf + 3), 0.9], [r8(wf + 2.6), 0.9], [0, 0.9]], P.jinshanGranite, { segs: 8, start: Math.PI / 8 });
    y = 0.9;
    for (let i = 0; i < storeys; i++) {
      const h = i === 0 ? 4.2 : 3.1 - i * 0.12;
      // the brick core of the storey, plastered white with brick piers at the corners
      b.cyl(r8(wf), h, P.whitewash, { at: [0, y, 0], segs: 8, rotY: Math.PI / 8 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        b.box(0.35, h, 0.35, P.greyBrick, { at: [Math.sin(a) * r8(wf), y, Math.cos(a) * r8(wf)], rotY: a });
      }
      // doors on four faces, blind lattice windows on the other four
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const at: [number, number, number] = [Math.sin(a) * (wf / 2), y + 0.2, Math.cos(a) * (wf / 2)];
        if (k % 2 === 0) b.panel(1.0, 1.9, P.lacquerRed, { at, facing: a, shape: 'round' });
        else b.lattice(0.9, 1.1, P.lacquerRed, { at: [at[0], y + 0.8, at[2]], facing: a, pattern: 'bars', backing: P.windowDark });
      }
      y += h;
      // brackets under the eave, then the eave skirt, then the floor of the next storey stepped in
      const bracket = { sides: 8, size: 0.26, tiers: 2, spacing: 1.6 };
      b.bracketBand(wf, wf, P.lacquerRed, { at: [0, y, 0], ...bracket });
      y += bracketBandHeight(bracket);
      b.eaveSkirt(wf, wf, 1.6, 1.1, P.greyTile, { at: [0, y - 0.3, 0], sides: 8, sag: 0.35, upturn: 0.7, ridgeColor: P.greyTileLight });
      y += 0.8;
      wf -= 0.75;
    }
    // the top: an eight-sided pyramid and a spire of rings on a mast
    b.curvedRoof(wf + 0.75, wf + 0.75, 2.6, P.greyTile, { at: [0, y - 0.8, 0], form: 'pyramid', sides: 8, overhang: 1.4, sag: 0.4, upturn: 0.7, ridgeColor: P.greyTileLight, finial: 0 });
    const top = y - 0.8 + 2.6;
    b.cyl(0.08, 4.2, P.iron, { at: [0, top - 0.3, 0], segs: 6 });
    for (let k = 0; k < 6; k++) b.cyl(0.42 - k * 0.04, 0.08, P.bronze, { at: [0, top + 0.6 + k * 0.42, 0], segs: 8 });
    b.sphere(0.28, P.gold, { at: [0, top + 3.6, 0], segs: 8 });
  },
};

/** A garden corner: a terrace with a balustrade, a moon gate, lattice windows, a house with fire gables and a veranda. */
export const gardenWallDemo: BuildingDef = {
  id: 'garden-wall-demo',
  name: 'Garden wall and house end (kit demo)',
  style: 'Kit demonstration',
  date: 'Ming-Qing manner',
  summary: 'A garden wall with a moon gate and lattice windows (`moonGate`, `lattice`, `coping`), a house with a stepped fire gable at one end and a curved one at the other (`stepGable`, `curvedRoof` flush gable), a veranda (`eaveSkirt` on one side, `pillars`) and a terrace with a balustrade (`terrace`). A test piece, not a building of the town.',
  materials: ['whitewash', 'grey brick', 'grey tile', 'granite'],
  lookFor: [],
  build(b) {
    // the garden wall, running along X at the front, with a round gate and two leak windows
    b.moonGate(9, 3.2, 0.32, P.whitewash, { at: [-3, 0, 7], open: 2.3, surround: P.greyBrick, coping: P.greyTile });
    b.sym((s) => b.lattice(1.1, 1.1, P.greyBrick, { at: [-3 + s * 3.1, 1.3, 7.16], facing: '+z', shape: 'circle', pattern: s > 0 ? 'ice' : 'grid', backing: null }));
    b.moonGate(4, 3.2, 0.32, P.whitewash, { at: [5, 0, 7], shape: 'vase', open: 1.1, openH: 2.2, coping: P.greyTile });
    b.moonGate(3, 3.2, 0.32, P.whitewash, { at: [9.2, 0, 5.4], facing: '+x', shape: 'octagon', open: 1.6, sill: 0.5, coping: P.greyTile, surround: P.greyBrickDark });
    b.lattice(1.0, 1.2, P.greyBrick, { at: [-6.1, 1.3, 7.16], facing: '+z', pattern: 'diamond', backing: null });

    // the house: three bays, flush gables, a veranda along its front
    const hx = 0, hz = -1.5, HW = 10, HD = 6, eave = 3.6, rise = 2.6;
    b.box(HW, eave, HD, P.whitewash, { at: [hx, 0, hz] });
    b.curvedRoof(HW, HD, rise, P.greyTile, { at: [hx, eave, hz], form: 'yingshan', overhang: 0.6, sag: 0.35, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: P.whitewash });
    b.stepGable(HD, eave, eave + rise, P.whitewash, { at: [hx + HW / 2 - 0.15, 0, hz], facing: '+x', steps: 5 });
    b.stepGable(HD, eave, eave + rise, P.whitewash, { at: [hx - HW / 2 + 0.15, 0, hz], facing: '-x', form: 'guanyin' });
    const xs = bays([3.0, 4.0, 3.0]);
    b.terrace(HW + 1.2, 2.4, 0.45, P.jinshanGranite, { at: [hx, 0, hz + HD / 2 + 0.9], stairs: [{ side: '+z', w: 2.4 }], balustrade: P.jinshanGranite });
    b.pillars(xs, [hz + HD / 2 + 1.5], 0.14, 2.75, P.lacquerBrown, { at: [0, 0.45, 0] });
    b.eaveSkirt(HW, HD, 2.2, 0.75, P.greyTile, { at: [hx, 0.45 + 2.75 - 0.05, hz], only: ['+z'], sag: 0.3 });
    for (const x of spread(8, -HW / 2 + 0.3, HW / 2 - 0.3)) {
      b.lattice((HW - 0.6) / 8 - 0.06, 2.6, P.lacquerBrown, { at: [hx + x, 0.45, hz + HD / 2], facing: '+z', pattern: 'ice', lower: 0.35, seed: 3 });
    }
    // a raised terrace beside it, moulded, with steps on two sides and a balustrade
    b.terrace(6, 5, 1.1, P.qingLimestone, { at: [-12, 0, 0], profile: 'sumeru', stairs: ['+z', { side: '+x', w: 1.6, at: 1 }], balustrade: tint(P.qingLimestone, 0.05), top: P.greyBrick });
    b.curvedRoof(3.2, 3.2, 1.9, P.greyTile, { at: [-12, 1.1 + 2.6, -0.4], form: 'pyramid', sides: 6, overhang: 0.9, sag: 0.4, upturn: 0.7, ridgeColor: P.greyTileLight });
    b.cyl(1.85, 2.6, P.whitewash, { at: [-12, 1.1, -0.4], segs: 6, rTop: 1.85, rotY: Math.PI / 6 });
  },
};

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
    b.cyl(2 / Math.cos(Math.PI / 6), 3, P.whitewash, { at: [26, 0, -9], segs: 6, rotY: Math.PI / 6 });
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
    b.cyl(2 / Math.cos(Math.PI / 8), 3, P.whitewash, { at: [26, 0, 4], segs: 8, rotY: Math.PI / 8 });
    b.curvedRoof(4, 4, 2.6, P.greyTile, { at: [26, 3, 4], form: 'pyramid', sides: 8, sag: 0.4, upturn: 0.6, overhang: 1 });
  },
};
