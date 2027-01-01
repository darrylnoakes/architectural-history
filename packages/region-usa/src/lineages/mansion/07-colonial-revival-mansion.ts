import { P, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { balustrade, dormer, georgianHouse, onFace, quads, sash } from './shared';

/** An open touring car of the 1910s, about 3.9 m long, nose toward local +Z. */
function touringCar(b: Builder, color: number, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      for (const z of [-1.25, 1.25]) for (const s of [-1, 1]) b.log(0.4, 0.12, tyre, { at: [s * 0.72, 0, z], segs: 10 });
      b.box(1.5, 0.12, 3.4, 0x18181a, { at: [0, 0.38, 0] });
      b.box(1.3, 0.6, 2.2, color, { at: [0, 0.5, -0.5] });
      b.box(0.9, 0.5, 1.2, color, { at: [0, 0.55, 1.2] });
      b.box(0.9, 0.55, 0.08, P.steel, { at: [0, 0.5, 1.82] });
      // seats, windscreen and the folded hood
      b.box(1.1, 0.3, 0.5, P.oakDark, { at: [0, 1.0, 0.0] });
      b.box(1.1, 0.3, 0.5, P.oakDark, { at: [0, 1.0, -1.2] });
      b.box(1.2, 0.5, 0.04, P.glass, { at: [0, 1.1, 0.55], mat: 'glass' });
      b.box(1.3, 0.25, 0.4, 0x2a2a2a, { at: [0, 1.1, -1.7] });
      for (const s of [-1, 1]) {
        b.box(0.3, 0.05, 2.2, 0x18181a, { at: [s * 0.78, 0.38, 0.1] });
        b.sphere(0.12, P.gold, { at: [s * 0.42, 1.0, 1.8], segs: 6 });
      }
    });
  });
}

export const colonialRevivalMansion: BuildingDef = {
  id: 'colonial-revival-mansion',
  name: 'Colonial Revival mansion',
  style: 'Colonial Revival',
  date: 'c. 1914',
  summary:
    'America looks back at itself. After the Centennial of 1876 the houses of the colonial gentry came to stand for good taste and old American roots, and by 1914 the rich were building them again. Set it beside the stone house of 1768: the same five bays, centre door, pediment, cornice, three dormers and paired end chimneys. ' +
    'But it is larger, by half again, and built of brick with white trim and a slate roof, its six-over-six windows bigger and dressed with louvred green shutters on every window. ' +
    'Modern life fills the old shape: steel beams, electric light and central heating inside, a glazed sun porch where the kitchen wing used to be, a porte-cochère for the motor car at the other end, and behind it a garage with a flat above for the chauffeur.',
  materials: ['red brick', 'limestone lintels and sills', 'painted wood trim', 'slate', 'glass'],
  influences: ['centennial', 'georgian-pattern-books'],
  lookFor: [
    { label: 'The Georgian front again', note: 'Five bays, a centre door with a pediment, a modillion cornice and three dormers: the plan of the 1768 house, repeated on purpose.', at: [0, 5.6, 7.1] },
    { label: 'Sun porch', note: 'A room walled with windows for sitting in the sun, a favourite of the 1910s, with a railed roof above.', at: [-10.8, 2.4, 3.9] },
    { label: 'Porte-cochère', note: 'Built for the motor car as much as the carriage: the drive passes under it to the side door.', at: [10.7, 3.9, 4.3] },
    { label: 'Garage with chauffeur’s flat', note: 'The car lives in a garage on the drive; the driver who maintained it lived in the rooms above.', at: [7.5, 5.3, -6.9] },
    { label: 'Six-over-six sash and shutters', note: 'Larger panes than the colonists could buy, and louvred shutters on every window, as the revival imagined colonial houses.', at: [-6.6, 2.4, 7.1] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.04), P.brickDark]);
    const lime = P.indianaLimestone;
    const trim = P.white;
    const roof = b.pick([P.slate, P.slateBlue]);
    const door = b.pick([P.doorBlack, P.doorGreen, P.doorRed]);
    const shutter = P.shutterGreen;
    const W = 18;
    const D = 12;
    const zc = 1.0;
    // ---- the house itself: the 1768 house, half as big again, in brick
    const r = georgianHouse(b, {
      W,
      D,
      xc: 0,
      zc,
      base: 0.6,
      g: 3.6,
      f: 3.4,
      wall: brick,
      plinth: lime,
      dressing: lime,
      trim,
      roof,
      roofH: 4.3,
      door,
      bars: [3, 4],
      winW: 1.2,
      quoins: false,
      patchCount: 0,
      chimney: brick,
      shutters: shutter,
      shutterKind: 'louvre',
      shuttersLow: false,
      dormerW: 0.95,
      sideBays: 2,
    });
    void r;

    // ---- the sun porch on the west end: one storey of windows, a railed roof
    const sx0 = -W / 2 - 3.6;
    const sx1 = -W / 2;
    const sxc = (sx0 + sx1) / 2;
    const sd = 6.4;
    const sH = 3.6;
    b.box(sx1 - sx0, 0.6, sd, lime, { at: [sxc, 0, zc] });
    b.box(sx1 - sx0 - 0.1, sH - 0.6, sd - 0.1, brick, { at: [sxc, 0.6, zc] });
    for (const [f, at, len] of [
      ['+z', [sxc, 0, zc + sd / 2], sx1 - sx0],
      ['-z', [sxc, 0, zc - sd / 2], sx1 - sx0],
      ['-x', [sx0, 0, zc], sd],
    ] as const) {
      onFace(b, f, at as [number, number, number], () => {
        const n = Math.max(2, Math.round(len / 1.3));
        const w = len / n;
        for (const x of linspace(n, -len / 2 + w / 2, len / 2 - w / 2)) sash(b, x, 1.0, w - 0.3, 2.1, { bars: [3, 4], frame: trim, border: 0.1 });
        const piers: [number, number, number, number][] = linspace(n + 1, -len / 2, len / 2).map((x) => [x - 0.12, 0.6, x + 0.12, sH]);
        quads(b, piers, 0.09, trim);
      });
    }
    b.box(sx1 - sx0 + 0.4, 0.3, sd + 0.4, trim, { at: [sxc, sH, zc] });
    for (const [f, at, len] of [
      ['+z', [sxc, 0, zc + sd / 2], sx1 - sx0],
      ['-z', [sxc, 0, zc - sd / 2], sx1 - sx0],
      ['-x', [sx0, 0, zc], sd],
    ] as const) {
      onFace(b, f, at as [number, number, number], () => balustrade(b, -len / 2, len / 2, sH + 0.3, trim, { z: 0.05, h: 0.8, step: 0.3, t: 0.18, posts: 2 }));
    }

    // ---- the porte-cochère on the east end, over the drive
    const px0 = W / 2;
    const px1 = W / 2 + 3.6;
    const pd = 5.0;
    const ph = 3.6;
    for (const sz of [-1, 1]) {
      for (const dx of [-0.25, 0.25]) b.column(0.18, ph, trim, { at: [px1 - 0.35 + dx, 0, zc + sz * (pd / 2 - 0.35)], order: 'tuscan', segs: 8 });
      b.box(0.4, ph, 0.4, trim, { at: [px0 + 0.2, 0, zc + sz * (pd / 2 - 0.35)] });
    }
    b.box(px1 - px0 + 0.2, 0.55, pd + 0.2, trim, { at: [(px0 + px1) / 2 + 0.1, ph, zc] });
    onFace(b, '+x', [px1 + 0.15, 0, zc], () => balustrade(b, -pd / 2, pd / 2, ph + 0.55, trim, { z: -0.1, h: 0.8, step: 0.3, t: 0.18, posts: 2 }));
    for (const sz of [-1, 1]) onFace(b, sz > 0 ? '+z' : '-z', [(px0 + px1) / 2 + 0.1, 0, zc + sz * (pd / 2 + 0.05)], () => balustrade(b, -1.8, 1.8, ph + 0.55, trim, { z: -0.1, h: 0.8, step: 0.3, t: 0.18 }));
    onFace(b, '+x', [px0, 0, zc], () => {
      b.box(1.2, 2.4, 0.06, door, { at: [0, 0.6, 0.03] });
      b.stairs(1.8, 0.6, 0.8, 3, lime, { at: [0, 0, 0.4] });
    });
    touringCar(b, b.pick([P.black, P.doorGreen, tint(P.doorRed, -0.1)]), [(px0 + px1) / 2 + 0.2, 0, zc + 0.4], 0);

    // ---- the garage with the chauffeur's flat, on the drive behind
    const gx = 7.0;
    const gz = -10.2;
    const gw = 8.0;
    const gd = 6.0;
    const gH = 5.6;
    b.box(gw, gH, gd, brick, { at: [gx, 0, gz] });
    b.box(gw + 0.2, 0.25, gd + 0.2, trim, { at: [gx, gH - 0.2, gz] });
    b.gable(gw + 0.3, gd + 0.6, 2.6, roof, { at: [gx, gH, gz], ridge: 'x', overhang: 0.2, wall: brick });
    onFace(b, '+z', [gx, 0, gz + gd / 2], () => {
      for (const x of [-1.9, 1.9]) {
        b.box(2.9, 2.6, 0.08, trim, { at: [x, 0, 0.04] });
        b.box(2.6, 2.45, 0.1, tint(P.white, -0.08), { at: [x, 0, 0.06] });
        const r: [number, number, number, number][] = [];
        for (const dx of [-0.65, 0, 0.65]) r.push([x + dx - 0.02, 0, x + dx + 0.02, 2.45]);
        r.push([x - 1.3, 1.6, x + 1.3, 1.64]);
        quads(b, r, 0.12, tint(P.white, -0.25));
        quads(b, [[x - 1.2, 1.75, x - 0.2, 2.3], [x + 0.2, 1.75, x + 1.2, 2.3]], 0.12, P.windowDark);
      }
      for (const x of [-2.4, 0, 2.4]) sash(b, x, 3.3, 1.0, 1.6, { bars: [3, 4], frame: trim, sill: lime, lintel: lime });
    });
    onFace(b, '+z', [gx, 0, gz + gd / 2 - 0.8], () => dormer(b, 0, gH + 0.5, { w: 0.9, h: 1.0, cheek: trim, roof, trim, bars: [3, 2], depth: 1.6 }));
    onFace(b, '-x', [gx - gw / 2, 0, gz], () => {
      b.box(1.0, 2.2, 0.06, door, { at: [1.5, 0, 0.03] });
      sash(b, -1.2, 3.3, 1.0, 1.6, { bars: [3, 4], frame: trim, sill: lime, lintel: lime });
    });
    onFace(b, '-z', [gx, 0, gz - gd / 2], () => {
      for (const x of [-1.8, 1.8]) sash(b, x, 3.3, 1.0, 1.6, { bars: [3, 4], frame: trim, sill: lime, lintel: lime });
    });
    b.chimney(0.7, 2.6, 0.6, brick, { at: [gx + 2.8, gH + 0.8, gz - 1.2] });

    // ---- the grounds: drive, lawn, clipped hedge on the street, electric lamp posts at the gate
    const drX = (px0 + px1) / 2 + 0.1;
    b.box(3.0, 0.05, 20.8, P.gravel, { at: [drX, 0, 2.6] });
    b.box(gw, 0.05, 2.6, P.gravel, { at: [gx, 0, gz + gd / 2 + 1.3] });
    b.box(2.0, 0.04, 13.0 - (zc + D / 2) - 1.6, P.paving, { at: [0, 0, (13.0 + zc + D / 2 + 1.6) / 2] });
    for (const [x0, x1] of [[-12.6, -1.4], [1.4, drX - 2.0]]) {
      b.lasting(() => {
        b.box(x1 - x0, 0.9, 0.7, P.hedge, { at: [(x0 + x1) / 2, 0, 13.0] });
      });
    }
    for (const x of [-1.3, 1.3]) {
      b.box(0.5, 1.2, 0.5, brick, { at: [x, 0, 13.0] });
      b.cyl(0.05, 1.3, P.castIron, { at: [x, 1.2, 13.0], segs: 6 });
      b.sphere(0.22, P.windowLit, { at: [x, 2.65, 13.0], segs: 8 });
    }
    b.tree(9, { at: [-9.5, 0, -7.5], kind: 'round', color: P.leafDark });
    b.tree(6, { at: [-10.5, 0, 10.0], kind: 'conifer' });
    b.tree(5, { at: [1.5, 0, -11.0], kind: 'round' });
  },
};
