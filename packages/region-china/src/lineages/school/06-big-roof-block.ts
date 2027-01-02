import { P, spread, tint, type BuildingDef, type Builder } from '@ah/kit';

/*
 * A teaching block of the first Five-Year Plan (stands alone, 44 × 24 m; the front, +Z, faces a
 * forecourt and the campus road). Three storeys of grey brick, symmetrical: a centre block under a
 * big hip-and-gable roof of grey tile on concrete brackets, two wings under lower hipped roofs, steel
 * windows in rows, a porch of square concrete piers.
 */
const PL = 0.6; // plinth
const FH = 3.8; // storey height
const EAV = PL + FH * 3; // the wings' eaves
const CX = 8.8; // half the width of the centre block
const CZ0 = -7.0; // back wall of the centre block
const CZ1 = 7.4; // its front wall
const CTOP = EAV + 1.6; // the centre's walls rise above the wings to an attic band
const WX0 = CX; // the wings run from the centre block ...
const WX1 = 20.4; // ... to here
const WZ0 = -6.0; // back wall of the wings
const WZ1 = 4.6; // their front wall

export const bigRoofBlock: BuildingDef = {
  id: 'big-roof-block',
  name: 'Big-roof teaching block',
  style: 'National form (1950s)',
  date: '1954',
  summary:
    'In 1952 and 1953 the new government reorganised the colleges, the mission colleges among them, and under the first Five-Year Plan (1953 to 1957) built many new teaching blocks for them. ' +
    'With Soviet advice came the demand that architecture be "socialist in content, national in form", and the national form most often meant this: a modern brick block, symmetrical, with steel windows and concrete floors, under a big Chinese roof of grey tile on brackets cast in concrete. ' +
    'It was the third answer in fifty years to what a Chinese public building should look like, after the mission colleges in plain red brick and the Nationalist buildings of the 1930s. ' +
    'In 1955 the campaign against waste condemned the "big roof" as extravagant and backward-looking, and most blocks built after it have flat roofs behind a parapet.',
  materials: ['grey brick', 'cement render bands', 'reinforced-concrete floors and brackets', 'grey tile', 'steel windows', 'terrazzo steps'],
  modelledOn:
    'The type rather than one building: the teaching blocks of the reorganised universities and colleges of 1953 to 1955 in Nanjing, Shanghai and Beijing, of which a few in Suzhou are like it. Proportions and details generic.',
  influences: ['soviet-model', 'chinese-renaissance'],
  lookFor: [
    {
      label: 'The big roof',
      note: 'A hip-and-gable roof of grey tile with turned-up corners and a ridge with curled ends, set on a modern block of three storeys: "national form".',
      at: [0, CTOP + 4.2, (CZ0 + CZ1) / 2 + 3.0],
    },
    {
      label: 'Concrete brackets',
      note: 'Bracket sets (dougong) cast in concrete under the eaves: they carry nothing, as the roof sits on a concrete slab, and they were among the first things the critics of 1955 called waste.',
      at: [0, CTOP + 0.25, CZ1 + 0.3],
    },
    {
      label: 'Lower roofs on the wings',
      note: 'Hipped roofs with a gentle upturn, lower than the centre, so the building climbs to its middle like a palace hall between side halls.',
      at: [14.6, EAV + 2.2, WZ1 - 1.0],
    },
    {
      label: 'Steel windows',
      note: 'Rows of standard steel-framed windows, the same on every floor and every block: the building is a modern frame of brick and concrete underneath the roof.',
      at: [12.0, PL + FH + 1.4, WZ1 + 0.05],
    },
    {
      label: 'Red star and flag',
      note: 'The red star on the attic over the porch and the flag in the forecourt: the college as a work unit of the new state.',
      at: [0, EAV + 0.8, CZ1 + 0.1],
    },
  ],
  build(b) {
    const brick = tint(P.greyBrick, b.range(-0.02, 0.02));
    const render = P.cementRender;
    const conc = P.concrete;
    const frame = P.shutterGreen;
    const tile = P.greyTile;

    // ---- the forecourt and the path
    b.box(44, 0.04, 24, P.grass, { at: [0, 0, 0], jitter: false });
    b.box(14, 0.06, 12 - CZ1 - 3.2, P.paving, { at: [0, 0, (12 + CZ1 + 3.2) / 2], jitter: false });
    b.box(44, 0.06, 1.6, P.paving, { at: [0, 0, 11.2], jitter: false });

    // ---- the centre block: plinth, brick, render bands at the floors, the attic band above
    b.box(CX * 2 + 0.3, PL, CZ1 - CZ0 + 0.3, render, { at: [0, 0, (CZ0 + CZ1) / 2] });
    b.box(CX * 2, CTOP - PL, CZ1 - CZ0, brick, { at: [0, PL, (CZ0 + CZ1) / 2] });
    for (let i = 1; i <= 3; i++) b.box(CX * 2 + 0.14, 0.24, CZ1 - CZ0 + 0.14, render, { at: [0, PL + FH * i - 0.24, (CZ0 + CZ1) / 2] });
    // a painted beam under the brackets (red and green, as on the old halls but in concrete)
    b.box(CX * 2 + 0.2, 0.42, CZ1 - CZ0 + 0.2, P.templeRed, { at: [0, CTOP - 0.42, (CZ0 + CZ1) / 2] });

    // ---- the wings: three storeys under hipped roofs
    b.sym((s) => {
      const cx = s * (WX0 + WX1) / 2;
      const ww = WX1 - WX0;
      b.box(ww + 0.3, PL, WZ1 - WZ0 + 0.3, render, { at: [cx, 0, (WZ0 + WZ1) / 2] });
      b.box(ww, EAV - PL, WZ1 - WZ0, brick, { at: [cx, PL, (WZ0 + WZ1) / 2] });
      for (let i = 1; i <= 3; i++) b.box(ww + 0.14, 0.24, WZ1 - WZ0 + 0.14, render, { at: [cx, PL + FH * i - 0.24, (WZ0 + WZ1) / 2] });
      // steel windows front and back, three floors of five
      for (let i = 0; i < 3; i++) {
        const y = PL + FH * i + 0.9;
        for (const x of spread(5, cx - ww / 2, cx + ww / 2)) {
          b.window(1.8, 2.1, { at: [x, y, WZ1], facing: '+z', frame, bars: [3, 2] });
          b.window(1.8, 2.1, { at: [x, y, WZ0], facing: '-z', frame });
        }
        // the end wall: two windows
        for (const z of spread(2, WZ0, WZ1)) b.window(1.6, 2.1, { at: [s * WX1, y, z], facing: s > 0 ? '+x' : '-x', frame });
      }
      // the wing roof: a cornice and a gentle hip
      b.curvedRoof(ww + 0.2, WZ1 - WZ0, 3.4, tile, {
        at: [cx, EAV, (WZ0 + WZ1) / 2],
        form: 'hip',
        ridge: 'x',
        ridgeLen: ww * 0.5,
        overhang: 0.9,
        sag: 0.18,
        upturn: 0.35,
        sweep: 0.5,
        segs: 3,
        ridgeEnds: 'curl',
      });
      b.box(ww + 0.4, 0.3, WZ1 - WZ0 + 0.4, render, { at: [cx, EAV - 0.3, (WZ0 + WZ1) / 2] });
    });

    // ---- windows of the centre block: front (beside the porch), back, and the attic band
    for (let i = 0; i < 3; i++) {
      const y = PL + FH * i + 0.9;
      for (const x of [-6.6, -4.2, 4.2, 6.6]) b.window(1.6, 2.1, { at: [x, y, CZ1], facing: '+z', frame, bars: [2, 2] });
      for (const x of spread(5, -CX, CX)) b.window(1.8, 2.1, { at: [x, y, CZ0], facing: '-z', frame });
      b.sym((s) => b.window(1.6, 2.1, { at: [s * CX, y, CZ1 - 1.8], facing: s > 0 ? '+x' : '-x', frame }));
    }
    // over the porch: a tall window to the stair hall on the upper floors
    b.window(2.8, FH * 2 - 1.2, { at: [0, PL + FH + 0.6, CZ1], facing: '+z', frame, bars: [3, 5] });

    // ---- the centre roof: concrete brackets and the big hip-and-gable roof
    const bo = { size: 0.3, tiers: 1, spacing: 1.7 } as const;
    b.bracketBand(CX * 2, CZ1 - CZ0, conc, { ...bo, at: [0, CTOP, (CZ0 + CZ1) / 2], only: ['+z', '+x', '-x'] });
    b.bracketBand(CX * 2, CZ1 - CZ0, conc, { ...bo, at: [0, CTOP, (CZ0 + CZ1) / 2], only: ['-z'], spacing: 3.4, corners: false });
    const rY = CTOP + 0.62;
    b.curvedRoof(CX * 2, CZ1 - CZ0, 5.6, tile, {
      at: [0, rY, (CZ0 + CZ1) / 2],
      form: 'xieshan',
      ridge: 'x',
      overhang: 1.3,
      sag: 0.3,
      upturn: 0.7,
      sweep: 0.5,
      segs: 3,
      ridgeEnds: 'curl',
      wall: P.templeRed,
    });

    // ---- the porch: four square piers carrying a flat slab, steps up to it
    const pz = CZ1 + 2.6;
    for (const x of [-3.4, -1.15, 1.15, 3.4]) b.box(0.55, FH - 0.3, 0.55, render, { at: [x, PL, pz] });
    b.box(8.0, 0.4, 3.0, render, { at: [0, PL + FH - 0.3, CZ1 + 1.4] });
    b.box(7.4, 0.9, 0.12, render, { at: [0, PL + FH + 0.1, pz + 0.2] }); // the balcony's parapet
    b.box(8.0, PL, 3.0, render, { at: [0, 0, CZ1 + 1.4] });
    b.stairs(5.6, PL, 1.2, 3, render, { at: [0, 0, CZ1 + 3.5] });
    b.panel(2.2, 2.7, tint(P.oakDark, 0.05), { at: [0, PL, CZ1], facing: '+z', depth: 0.06 });
    b.box(2.4, 0.5, 0.06, P.sloganRed, { at: [0, PL + 2.85, CZ1 + 0.04], jitter: false }); // the name board

    // ---- the red star on the attic over the porch
    star(b, 0, EAV + 0.8, CZ1 + 0.06, 0.62);

    // ---- the flagpole, trees and lamps
    b.box(1.6, 0.4, 1.6, render, { at: [0, 0, 10.0] });
    b.cyl(0.07, 11, P.steel, { at: [0, 0.4, 10.0], segs: 6 });
    b.loose(() => { b.box(2.4, 1.6, 0.04, P.sloganRed, { at: [1.25, 9.6, 10.0], jitter: false }); });
    for (const x of [-15, 15]) b.tree(b.range(6, 8), { at: [x, 0, 8.6] });
    b.sym((s) => {
      b.cyl(0.07, 3.2, P.castIron, { at: [s * 4.6, 0, CZ1 + 4.4], segs: 6, jitter: false });
      b.sphere(0.2, P.windowLit, { at: [s * 4.6, 3.35, CZ1 + 4.4], segs: 6, jitter: false });
      b.light([s * 4.6, 0, CZ1 + 4.4], 5, 0xffe8c0);
    });

    b.collider(CX * 2, CZ1 - CZ0, { at: [0, 0, (CZ0 + CZ1) / 2] });
    b.sym((s) => b.collider(WX1 - WX0, WZ1 - WZ0, { at: [s * (WX0 + WX1) / 2, 0, (WZ0 + WZ1) / 2] }));
  },
};

/** A five-pointed star of radius r, flat against a wall facing +Z. */
function star(b: Builder, x: number, y: number, z: number, r: number): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  b.extrude(pts, 0.08, P.sloganRed, { at: [x, y, z], jitter: false, glow: false });
}
