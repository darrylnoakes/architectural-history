import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { fence, georgianHouse, onFace, patches, sash } from './shared';

export const georgianMansion: BuildingDef = {
  id: 'georgian-mansion',
  name: 'Georgian stone mansion',
  style: 'Georgian',
  date: 'c. 1768',
  summary:
    'Thirty years after the Lenape were forced out, the richest man in the new county builds in stone in the English Georgian manner: five equal bays, the door in the middle, everything mirrored about it. ' +
    'The form comes from London pattern books by way of the master carpenters of Philadelphia; the walls are the grey fieldstone of the valley, dressed only at the corners and over the windows. ' +
    'Twelve-over-twelve sash windows, a cornice of small carved brackets and a pediment over the door are the marks of a gentleman’s house; the cooking is done in a lower stone wing at the side, out of the way of the rooms where guests are received.',
  materials: ['fieldstone (rubble masonry)', 'dressed sandstone quoins and lintels', 'cedar shingles', 'painted pine trim'],
  modelledOn:
    'The George Taylor House, Catasauqua (built 1768 for George Taylor, later a signer of the Declaration of Independence), and Trout Hall, Allentown (1768 to 1770, for James Allen). From the Taylor House: the size, the two storeys over a raised basement and the five-bay stone front; from Trout Hall, the dormers. The Taylor House is lime-stuccoed white, under a truncated hipped roof, and its kitchen wing was added about 1800; Trout Hall is four bays wide. The exposed fieldstone and the details are generic',
  influences: ['georgian-pattern-books'],
  lookFor: [
    { label: 'Five-bay front', note: 'Five evenly spaced openings on each floor with the door in the middle: the strict symmetry of the Georgian house.', at: [2.5, 5.6, 6.2] },
    { label: 'Pedimented doorway', note: 'Pilasters, an entablature and a triangular pediment frame the door, with a glazed transom above it to light the hall.', at: [2.5, 4.6, 6.4] },
    { label: 'Twelve-over-twelve sash', note: 'Two sliding sashes of twelve small panes each: glass still came in small sheets, and the panes tell the date.', at: [-0.28, 2.6, 6.15] },
    { label: 'Modillion cornice', note: 'A deep wooden cornice carried on a row of little blocks (modillions) runs along the eaves.', at: [7.5, 7.0, 6.5] },
    { label: 'Kitchen wing', note: 'A lower stone wing with its own big cooking chimney keeps the heat, smells and servants of the kitchen apart from the house.', at: [-8.5, 4.2, 3.9] },
  ],
  build(b) {
    const stone = b.pick([P.fieldstone, P.fieldstoneWarm, tint(P.fieldstone, 0.03)]);
    const dressing = tint(P.sandstone, 0.08);
    const trim = b.pick([P.white, P.cream]);
    const roof = b.pick([P.cedarShake, tint(P.cedarShake, -0.04)]);
    const door = b.pick([P.doorGreen, P.oakDark, P.doorRed]);
    const shutter = b.pick([P.shutterGreen, tint(P.doorRed, -0.05), P.oakDark]);

    // ---- the house
    const xc = 2.5;
    const zc = 1.0;
    const r = georgianHouse(b, {
      W: 15,
      D: 10,
      xc,
      zc,
      base: 0.9,
      g: 3.2,
      f: 3.0,
      wall: stone,
      plinth: tint(stone, -0.06),
      dressing,
      trim,
      roof,
      roofH: 3.6,
      door,
      bars: [3, 8],
      winW: 1.0,
      quoins: true,
      patchCount: 48,
      chimney: stone,
      shutters: shutter,
      shutterKind: 'panel',
      shuttersLow: true,
      sideBays: 2,
      blindEnd: -1,
    });
    void r;

    // ---- the kitchen wing against the west end, lower and plainer
    const kx0 = -12.2;
    const kx1 = xc - 7.5;
    const kw = kx1 - kx0;
    const kxc = (kx0 + kx1) / 2;
    const kd = 7.0;
    const kzc = 0.2;
    const kH = 5.0;
    b.box(kw, kH, kd, stone, { at: [kxc, 0, kzc] });
    b.box(kw + 0.1, 0.18, kd + 0.1, dressing, { at: [kxc, 2.6, kzc] });
    b.gable(kw + 0.2, kd + 0.5, 2.9, roof, { at: [kxc, kH, kzc], ridge: 'x', overhang: 0.2, wall: stone });
    for (const [f, z] of [['+z', kzc + kd / 2], ['-z', kzc - kd / 2]] as const) {
      onFace(b, f, [kxc, 0, z], () => {
        patches(b, kw, kH - 0.2, 0, stone, 34, (px, py) => Math.abs(px) < 2.6 && py > 0.4);
        // a plank door under a little hood, and a window each side
        if (f === '+z') {
          b.box(1.05, 2.15, 0.06, P.oakDark, { at: [0.3, 0, 0.03] });
          b.box(1.6, 0.1, 0.8, roof, { at: [0.3, 2.4, 0.4], rot: [0.25, 0, 0] });
          for (const s of [-1, 1]) b.beam([0.3 + s * 0.7, 1.9, 0.02], [0.3 + s * 0.7, 2.4, 0.7], 0.08, 0.08, trim);
          sash(b, -2.0, 0.85, 0.85, 1.5, { bars: [3, 6], frame: trim, sill: dressing, lintel: dressing });
          sash(b, 2.2, 0.85, 0.85, 1.5, { bars: [3, 6], frame: trim, sill: dressing, lintel: dressing });
        } else {
          sash(b, -1.2, 0.85, 0.85, 1.5, { bars: [3, 6], frame: trim, sill: dressing, lintel: dressing });
          b.box(1.0, 2.1, 0.06, P.oakDark, { at: [1.6, 0, 0.03] });
        }
        for (const x of [-1.6, 1.6]) sash(b, x, 3.05, 0.8, 1.25, { bars: [3, 4], frame: trim, sill: dressing });
      });
    }
    onFace(b, '-x', [kx0, 0, kzc], () => patches(b, kd, kH - 0.2, 0, stone, 18, (px) => Math.abs(px) < 1.3));
    // the wide cooking-hearth chimney at the outer end
    b.chimney(2.0, kH + 2.9 + 1.0 - 1.0, 1.0, tint(stone, -0.03), { at: [kx0 + 0.6, 1.0, kzc] });
    b.box(2.2, 1.0, 1.2, tint(stone, -0.03), { at: [kx0 + 0.6, 0, kzc] });

    // ---- a slanting cellar door against the east end
    b.group({ at: [xc + 7.5 + 0.8, 0, zc + 1.2] }, () => {
      b.box(1.6, 0.35, 1.6, tint(stone, -0.05));
      b.shed(1.6, 1.4, 0.55, P.oakDark, { at: [0, 0.35, 0], high: '-x' });
    });

    // ---- the grounds: a paling fence and gate on the street, a path, shade trees, a kitchen garden and a well
    const fz = 12.2;
    fence(b, -12.5, fz, xc - 1.0, fz, { h: 1.1, color: trim });
    fence(b, xc + 1.0, fz, 12.5, fz, { h: 1.1, color: trim });
    for (const s of [-1, 1]) b.box(0.3, 1.5, 0.3, trim, { at: [xc + s * 1.1, 0, fz] });
    b.box(1.6, 0.04, fz - 6.0 - 1.7, P.gravel, { at: [xc, 0, (fz + 6.0 + 1.7) / 2] });
    shadeTree(b, 10, { at: [-8.6, 0, 8.4], kind: 'round', color: P.leafDark });
    shadeTree(b, 9, { at: [10.2, 0, -3.5], kind: 'round' });
    // kitchen garden behind the wing: raised beds and a gravel walk
    for (let i = 0; i < 3; i++) {
      for (const sz of [0, 1]) {
        b.box(2.6, 0.22, 2.0, P.soil, { at: [-10.4 + i * 3.2, 0, -6.8 - sz * 3.0] });
        for (let k = 0; k < 4; k++) b.blob(0.28, b.pick([P.leaf, P.leafDark, P.hedge]), { at: [-11.2 + i * 3.2 + k * 0.55, 0.3, -6.8 - sz * 3.0], detail: 0 });
      }
    }
    // the well, with a little roof on two posts
    b.cyl(0.75, 0.8, stone, { at: [6.5, 0, -8.0], segs: 10 });
    b.cyl(0.55, 0.02, P.windowDark, { at: [6.5, 0.8, -8.0], segs: 10 });
    for (const s of [-1, 1]) b.box(0.14, 2.2, 0.14, P.oak, { at: [6.5 + s * 0.8, 0, -8.0] });
    b.gable(2.0, 1.4, 0.6, roof, { at: [6.5, 2.2, -8.0], ridge: 'x', overhang: 0.1 });
    b.log(0.1, 1.6, P.oak, { at: [6.5, 1.7, -8.0] });
    shadeTree(b, 7, { at: [-1.5, 0, -11.0], kind: 'round', color: P.leaf });
    b.collider(15.2, 10.2, { at: [xc, 0, zc] });
    b.collider(kw, kd, { at: [kxc, 0, kzc] });
  },
};
