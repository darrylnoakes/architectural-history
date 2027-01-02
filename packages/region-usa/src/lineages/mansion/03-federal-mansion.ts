import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { balustrade, cornice, doorcase, fence, onFace, sash, type Face } from './shared';

export const federalMansion: BuildingDef = {
  id: 'federal-mansion',
  name: 'Federal mansion',
  style: 'Federal (Adam style)',
  date: 'c. 1803',
  summary:
    'In the young republic the fashionable house grows taller and lighter. Three storeys of red brick with thin white marble lintels, a hipped roof so low that it hides behind a balustrade, slender columns at the door and a fanlight shaped like half an ellipse: the delicate classicism that Robert Adam had made popular in Britain, which Americans call Federal. ' +
    'Inside, rooms are no longer only squares: the best of them is an oval, and it shows on the garden front as a bow rising the full height of the house. ' +
    'The windows are larger and have six panes to a sash instead of twelve, because glass is cheaper and comes in bigger sheets.',
  materials: ['red brick in Flemish bond', 'white marble lintels and steps', 'painted wood trim', 'tin or slate roof'],
  modelledOn:
    'Lemon Hill, Fairmount Park, Philadelphia (built 1799 to 1800 by the merchant Henry Pratt) for the bow on the garden side, which holds three oval parlours one above another. Lemon Hill itself is of stuccoed rubble; the brick front, the portico and the rest are those of a typical Federal town mansion',
  influences: ['adam-style'],
  lookFor: [
    { label: 'Elliptical fanlight', note: 'A half-ellipse of glass over the door and its sidelights, its bars spreading like a fan: the signature of the Federal style.', at: [0, 3.8, 7.3] },
    { label: 'Three-part window', note: 'Over the door, a tall arched window between two narrow ones: a lighter cousin of the Venetian window of the Palladians.', at: [0, 6.6, 7.1] },
    { label: 'Balustrade', note: 'A low rail of turned balusters along the top of the walls hides the shallow roof, so the house looks like a crisp box.', at: [4.0, 11.4, 7.3] },
    { label: 'Bowed oval room', note: 'On the garden side a curved bay rises through all three floors, holding an oval room on each.', at: [1.6, 5.5, -6.8] },
    { label: 'Marble lintels', note: 'Flat white lintels with keystones over every window, sharp against the red brick.', at: [-5.2, 3.8, 7.1] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.03), P.brickOrange]);
    const marble = P.marble;
    const trim = P.white;
    const roofC = b.pick([P.slate, P.tinRoof]);
    const door = b.pick([P.doorBlack, P.doorGreen, P.oakDark]);
    const shutter = b.pick([P.shutterGreen, P.doorBlack]);
    const W = 14;
    const D = 11;
    const zc = 1.5;
    const zf = zc + D / 2;
    const zb = zc - D / 2;
    const base = 0.7;
    const g = 3.8;
    const f = 3.4;
    const t = 2.6;
    const H = base + g + f + t;
    const xs = [-5.2, -2.6, 0, 2.6, 5.2];
    const y1 = base + 0.55;
    const y2 = base + g + 0.5;
    const y3 = base + g + f + 0.45;

    // ---- the block
    b.box(W + 0.12, base, D + 0.12, marble, { at: [0, 0, zc] });
    b.box(W, H, D, brick, { at: [0, 0, zc] });
    b.box(W + 0.1, 0.18, D + 0.1, marble, { at: [0, base + g - 0.05, zc] });
    const winSet = (x: number) => {
      sash(b, x, y1, 1.15, 2.45, { bars: [3, 4], frame: trim, sill: marble, shutters: shutter, shutterKind: 'louvre' });
      b.box(1.6, 0.3, 0.06, marble, { at: [x, y1 + 2.45 + 0.09, 0.03], jitter: false });
      b.box(0.3, 0.4, 0.09, marble, { at: [x, y1 + 2.45 + 0.05, 0.045], jitter: false });
      sash(b, x, y2, 1.15, 2.15, { bars: [3, 4], frame: trim, sill: marble, shutters: shutter, shutterKind: 'louvre' });
      b.box(1.6, 0.28, 0.06, marble, { at: [x, y2 + 2.15 + 0.09, 0.03], jitter: false });
      sash(b, x, y3, 1.15, 1.45, { bars: [3, 3], frame: trim, sill: marble });
    };
    for (const [face, z] of [['+z', zf], ['-z', zb]] as const) {
      onFace(b, face, [0, 0, z], () => {
        for (const x of xs) {
          if (face === '+z' && x === 0) continue;
          if (face === '-z' && Math.abs(x) < 3) continue;
          winSet(x);
        }
      });
    }
    for (const s of [-1, 1] as const) {
      onFace(b, (s > 0 ? '+x' : '-x') as Face, [(s * W) / 2, 0, zc], () => {
        for (const x of [-2.4, 2.4]) winSet(x);
      });
    }

    // ---- the front door: fanlight, sidelights and a little portico of slender columns
    onFace(b, '+z', [0, 0, zf], () => {
      doorcase(b, 0, base, { door, trim, transom: 'fan', sidelights: true, bars: true, w: 1.1, h: 2.35 });
      const pw = 3.6;
      for (const s of [-1, 1]) {
        b.column(0.13, 3.6, trim, { at: [s * (pw / 2 - 0.2), base, 1.8], order: 'ionic', segs: 8 });
        b.box(0.24, 3.6, 0.24, trim, { at: [s * (pw / 2 - 0.2), base, 0.12] });
      }
      b.box(pw + 0.3, 0.36, 2.1, trim, { at: [0, base + 3.6, 1.0] });
      b.box(pw + 0.5, 0.1, 2.3, trim, { at: [0, base + 3.96, 1.05] });
      b.stairs(pw, base, 1.2, 4, marble, { at: [0, 0, 2.4 + 0.6] });
      b.box(pw, base, 2.2, marble, { at: [0, 0, 1.1] });
      // the three-part window over the porch: an arched middle light between two narrow ones
      sash(b, 0, y2, 1.2, 2.5, { bars: [3, 4], frame: trim, shape: 'round', sill: marble });
      for (const s of [-1, 1]) sash(b, s * 1.05, y2, 0.45, 1.85, { bars: [1, 4], frame: trim, border: 0.07 });
      b.box(2.9, 0.16, 0.12, trim, { at: [0, y2 + 1.92, 0.06], jitter: false });
      sash(b, 0, y3, 1.15, 1.45, { bars: [3, 3], frame: trim, sill: marble });
    });

    // ---- the bow on the garden front, full height, with its oval rooms
    const R = 3.1;
    b.lathe([[R, 0], [R, H]], brick, { at: [0, 0, zb], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    b.lathe([[R + 0.08, 0], [R + 0.08, base]], marble, { at: [0, 0, zb], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    b.lathe([[R + 0.07, 0], [R + 0.07, 0.18]], marble, { at: [0, base + g - 0.05, zb], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    for (const th of [-0.95, 0, 0.95]) {
      const px = Math.sin(th) * R;
      const pz = zb - Math.cos(th) * R;
      b.group({ at: [px, 0, pz], rotY: Math.PI - th }, () => {
        sash(b, 0, base + 0.15, 1.05, 2.85, { bars: [3, 5], frame: trim });
        b.box(1.45, 0.28, 0.08, marble, { at: [0, base + 3.1, 0.04], jitter: false });
        sash(b, 0, y2, 1.05, 2.15, { bars: [3, 4], frame: trim, sill: marble });
        sash(b, 0, y3, 1.05, 1.45, { bars: [3, 3], frame: trim, sill: marble });
      });
    }
    // garden steps down from the oval parlour
    b.stairs(2.4, base, 1.2, 4, marble, { at: [0, 0, zb - R - 0.6], rotY: Math.PI });

    // ---- cornice with dentils, balustrade and the low hipped roof
    for (const [face, at, len] of [
      ['+z', [0, 0, zf], W],
      ['-z', [0, 0, zb], W],
      ['+x', [W / 2, 0, zc], D],
      ['-x', [-W / 2, 0, zc], D],
    ] as const) {
      onFace(b, face, at as [number, number, number], () => {
        cornice(b, -len / 2 - 0.05, len / 2 + 0.05, H + 0.02, trim, { out: 0.38, h: 0.32 });
        balustrade(b, -len / 2 + 0.2, len / 2 - 0.2, H + 0.02, trim, { z: 0.15, h: 0.85, step: 0.3, t: 0.22, posts: Math.round(len / 3.5) });
      });
    }
    // the bow's cornice and a flat leaded roof with its own balustrade ring, segment by segment
    b.lathe([[R + 0.35, 0], [R + 0.35, 0.18], [R, 0.32], [0, 0.32]], trim, { at: [0, H - 0.3, zb], start: Math.PI / 2, sweep: Math.PI, segs: 14 });
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI / 2 + (i / 6) * Math.PI;
      const a1 = Math.PI / 2 + ((i + 1) / 6) * Math.PI;
      const p0: [number, number] = [Math.sin(a0) * (R + 0.1), zb + Math.cos(a0) * (R + 0.1)];
      const p1: [number, number] = [Math.sin(a1) * (R + 0.1), zb + Math.cos(a1) * (R + 0.1)];
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const ang = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]) - Math.PI / 2;
      b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: ang }, () => balustrade(b, -len / 2, len / 2, H + 0.02, trim, { h: 0.85, step: 0.3, t: 0.2 }));
    }
    b.hip(W - 0.6, D - 0.6, 2.2, roofC, { at: [0, H + 0.02, zc] });
    // four tall chimneys in the side walls
    for (const s of [-1, 1]) for (const sz of [-1, 1]) b.chimney(0.95, 4.0, 0.75, brick, { at: [s * (W / 2 - 0.55), H - 0.5, zc + sz * 2.7], pots: 0 });

    // ---- the street railing, gate piers with urns, and a garden behind
    const fz = 12.0;
    for (const s of [-1, 1]) {
      b.box(10.5, 0.5, 0.4, marble, { at: [s * 7.2, 0, fz] });
      b.group({ at: [0, 0.5, 0] }, () => fence(b, s * 2.0, fz, s * 12.4, fz, { h: 0.9, color: P.castIron, kind: 'iron' }));
      b.box(0.6, 1.8, 0.6, brick, { at: [s * 1.7, 0, fz] });
      b.box(0.75, 0.14, 0.75, marble, { at: [s * 1.7, 1.8, fz] });
      b.lathe([[0.15, 0], [0.28, 0.12], [0.18, 0.28], [0.3, 0.55], [0.06, 0.62]], marble, { at: [s * 1.7, 1.94, fz], segs: 8 });
    }
    b.box(2.4, 0.04, fz - zf - 2.6, P.paving, { at: [0, 0, (fz + zf + 3.0) / 2] });
    b.box(1.8, 0.04, 2.6, P.gravel, { at: [0, 0, zb - R - 2.4] });
    b.cyl(1.9, 0.08, P.grass, { at: [0, 0, zb - R - 4.6], segs: 12 });
    b.cyl(0.8, 0.5, P.marble, { at: [0, 0, zb - R - 4.6], segs: 10 });
    b.cyl(0.65, 0.02, P.water, { at: [0, 0.5, zb - R - 4.6], segs: 10, mat: 'glass' });
    shadeTree(b, 9, { at: [-8.5, 0, -6.5], kind: 'round', color: P.leafDark });
    shadeTree(b, 8, { at: [8.6, 0, -8.5], kind: 'round' });
    shadeTree(b, 6, { at: [-9.2, 0, 8.4], kind: 'round', color: P.leaf });
  },
};
