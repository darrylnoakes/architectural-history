import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { archPts, balustrade, cornice, onFace, pediment, plate, quads, sash, type Face } from './shared';

export const beauxArtsMansion: BuildingDef = {
  id: 'beaux-arts-mansion',
  name: 'Beaux-Arts town palace',
  style: 'Beaux-Arts classicism',
  date: 'c. 1897',
  summary:
    'Steel has made a new kind of fortune, and its owner wants a palace. Architects trained in Paris, or in American offices that copied the École des Beaux-Arts, give him a symmetrical front of pale limestone on the model of a French or Italian palace: a ground floor cut into heavy horizontal bands (rustication), a grand main floor with paired columns at the centre, a balustrade along the skyline. ' +
    'The plan is just as formal and is made for entertaining. A porte-cochère at one side lets guests step from their carriages under cover, a glass conservatory at the other grows palms and orchids, and the horses and carriages live in a carriage house of their own behind. ' +
    'The windows are now single large panes, one over one.',
  materials: ['Indiana limestone', 'steel and iron beams', 'slate', 'glass and cast iron (conservatory)', 'bronze and painted wood windows'],
  modelledOn:
    'The houses of Horace Trumbauer round Philadelphia in the 1890s, such as Lynnewood Hall at Elkins Park (1897 to 1900) and Elstowe Manor nearby (1898 to 1900), built for the Philadelphia streetcar magnates P. A. B. Widener and William L. Elkins: from them the pale limestone, the strict symmetry and the skyline balustrade; the rusticated base and paired columns are generic Beaux-Arts. This is a much smaller, generic town house in their manner, not a copy of either',
  influences: ['beaux-arts'],
  lookFor: [
    { label: 'Rusticated ground floor', note: 'The stone of the lower storey is cut with deep horizontal joints, so the house seems to stand on a heavy base.', at: [-5.2, 2.6, 7.6] },
    { label: 'Paired columns', note: 'Corinthian columns set in pairs frame the great window of the main floor: a French habit, grander than single columns.', at: [1.9, 7.6, 9.0] },
    { label: 'Skyline balustrade', note: 'A stone balustrade runs round the top of the walls and hides the roof, as on an Italian palace.', at: [-4.6, 12.6, 7.7] },
    { label: 'Porte-cochère', note: 'A covered carriage porch on the side: guests drove through it and stepped out under cover at the side door.', at: [10.8, 4.4, 4.6] },
    { label: 'Conservatory', note: 'An iron and glass house for palms and flowers, heated through the winter by the house’s boilers.', at: [-10.7, 3.6, 4.0] },
  ],
  build(b) {
    const stone = b.pick([P.indianaLimestone, tint(P.indianaLimestone, 0.02), P.limestone]);
    const joint = tint(stone, -0.14);
    const frame = b.pick([P.cream, tint(P.bronze, 0.1)]);
    const roofC = P.slate;
    const door = P.bronze;

    const W = 17;
    const D = 12;
    const zc = 1.5;
    const zf = zc + D / 2;
    const zb = zc - D / 2;
    const plinth = 0.8;
    const g = 4.2;
    const n = 4.4;
    const a = 2.4;
    const yN = plinth + g;
    const yA = yN + n;
    const H = yA + a;

    // ---- the block, with its rusticated base
    b.box(W + 0.3, plinth, D + 0.3, tint(stone, -0.06), { at: [0, 0, zc] });
    b.box(W, H, D, stone, { at: [0, 0, zc] });
    b.box(W + 0.3, 0.4, D + 0.3, stone, { at: [0, yN - 0.1, zc] });
    b.box(W + 0.2, 0.25, D + 0.2, stone, { at: [0, yA - 0.05, zc] });
    const rustic = (len: number) => {
      const r: [number, number, number, number][] = [];
      for (let y = plinth + 0.45; y < yN - 0.2; y += 0.45) r.push([-len / 2, y - 0.03, len / 2, y + 0.03]);
      quads(b, r, 0.012, joint);
    };
    const bays = [-6.6, -3.9, 3.9, 6.6];
    const lowWin = (x: number) => {
      sash(b, x, plinth + 0.8, 1.3, 2.4, { bars: [1, 2], frame, shape: 'segmental', border: 0.1 });
      b.box(0.36, 0.55, 0.12, stone, { at: [x, plinth + 3.05, 0.06], jitter: false });
    };
    const mainWin = (x: number, ped: boolean, rail = true) => {
      sash(b, x, yN + 0.7, 1.4, 2.9, { bars: [1, 2], frame, border: 0.1, sill: stone });
      // architrave, a small balcony rail and a pediment over each window of the main floor
      quads(b, [[x - 0.95, yN + 0.5, x + 0.95, yN + 0.62], [x - 0.95, yN + 3.75, x + 0.95, yN + 3.85]], 0.04, tint(stone, 0.03));
      if (rail) balustrade(b, x - 0.9, x + 0.9, yN + 0.1, stone, { z: 0.2, h: 0.55, step: 0.22, t: 0.24 });
      if (ped) pediment(b, x, yN + 3.85, 2.1, 0.55, stone, 0.22);
      else b.box(2.1, 0.22, 0.3, stone, { at: [x, yN + 3.85, 0.15], jitter: false });
    };
    const atticWin = (x: number) => sash(b, x, yA + 0.55, 1.1, 1.2, { bars: [1, 2], frame, border: 0.08 });
    for (const [f, z] of [['+z', zf], ['-z', zb]] as const) {
      onFace(b, f, [0, 0, z], () => {
        rustic(W);
        for (const x of bays) {
          lowWin(x);
          mainWin(x, Math.abs(x) > 5, f === '+z');
          atticWin(x);
        }
        if (f === '-z') {
          lowWin(0);
          mainWin(0, true);
          atticWin(0);
        }
      });
    }
    for (const s of [-1, 1] as const) {
      onFace(b, (s > 0 ? '+x' : '-x') as Face, [(s * W) / 2, 0, zc], () => {
        rustic(D);
        for (const x of [-3.3, 3.3]) {
          if (!(s > 0 && x > 0)) lowWin(x);
          mainWin(x, false, false);
          atticWin(x);
        }
      });
    }

    // ---- the centre frontispiece: an arched entrance, paired Corinthian columns, a pedimented attic
    const pw = 5.6;
    const pz = zf + 0.8;
    b.box(pw, H, 0.8, stone, { at: [0, 0, zf + 0.4] });
    onFace(b, '+z', [0, 0, pz], () => {
      rustic(pw);
      plate(b, archPts(0, plinth, 2.6, 3.6, 'round', 8), 0.1, tint(stone, -0.04));
      plate(b, archPts(0, plinth, 2.0, 3.3, 'round', 8), 0.04, P.windowDark, 0.1);
      b.box(1.8, 2.6, 0.1, door, { at: [0, plinth, 0.08] });
      b.box(0.42, 0.65, 0.18, stone, { at: [0, plinth + 3.35, 0.09], jitter: false });
      // the great window of the main floor, round-headed, between paired columns
      sash(b, 0, yN + 0.6, 1.7, 3.3, { bars: [2, 3], frame, shape: 'round', border: 0.12 });
      balustrade(b, -1.0, 1.0, yN + 0.1, stone, { z: 0.25, h: 0.6, step: 0.22, t: 0.26 });
      for (const s of [-1, 1]) {
        for (const dx of [1.65, 2.35]) b.column(0.22, n - 0.55, stone, { at: [s * dx, yN + 0.2, 0.35], order: 'corinthian', segs: 8 });
        b.box(1.3, 0.2, 0.75, stone, { at: [s * 2.0, yN, 0.35], jitter: false });
      }
      b.box(pw + 0.4, 0.6, 0.85, stone, { at: [0, yA - 0.35, 0.4] });
      atticWin(0);
      pediment(b, 0, H + 0.1, pw + 0.4, 1.3, stone, 0.5, -0.3);
    });
    // a broad flight of steps to the door
    b.stairs(5.0, plinth, 1.6, 5, tint(stone, -0.03), { at: [0, 0, pz + 0.8] });

    // ---- cornice, skyline balustrade and the hidden roof
    for (const [f, at, len] of [
      ['+z', [0, 0, zf], W],
      ['-z', [0, 0, zb], W],
      ['+x', [W / 2, 0, zc], D],
      ['-x', [-W / 2, 0, zc], D],
    ] as const) {
      onFace(b, f, at as [number, number, number], () => {
        cornice(b, -len / 2, len / 2, H + 0.1, stone, { out: 0.55, h: 0.45, step: f === '+z' ? 0.6 : undefined, block: 0.14 });
        balustrade(b, -len / 2 + 0.25, len / 2 - 0.25, H + 0.1, stone, { z: 0.2, h: 1.0, step: 0.32, t: 0.3, posts: Math.round(len / 3) });
      });
    }
    b.hip(W - 1.0, D - 1.0, 2.6, roofC, { at: [0, H + 0.1, zc] });
    for (const s of [-1, 1]) for (const sz of [-1, 1]) b.chimney(1.0, 4.0, 1.0, stone, { at: [s * 5.8, H, zc + sz * 3.2] });

    // ---- the porte-cochère on the east side, over the drive
    const px0 = W / 2;
    const px1 = W / 2 + 4.1;
    const pcx = (px0 + px1) / 2;
    const pzc = zc + 2.4;
    const pd = 5.0;
    const ph = 4.4;
    for (const sz of [-1, 1]) {
      for (const dx of [-0.3, 0.3]) b.column(0.24, ph, stone, { at: [px1 - 0.45 + dx, 0, pzc + sz * (pd / 2 - 0.45)], order: 'tuscan', segs: 8 });
      b.box(0.6, ph, 0.6, stone, { at: [px0 + 0.3, 0, pzc + sz * (pd / 2 - 0.45)] });
    }
    b.box(px1 - px0 + 0.3, 0.9, pd, stone, { at: [pcx + 0.1, ph, pzc] });
    b.box(px1 - px0 + 0.6, 0.18, pd + 0.3, stone, { at: [pcx + 0.15, ph + 0.9, pzc] });
    onFace(b, '+x', [px1 + 0.25, 0, pzc], () => balustrade(b, -pd / 2, pd / 2, ph + 1.08, stone, { z: -0.15, h: 0.9, step: 0.3, t: 0.26, posts: 2 }));
    for (const sz of [-1, 1]) {
      onFace(b, sz > 0 ? '+z' : '-z', [pcx + 0.15, 0, pzc + sz * (pd / 2)], () => balustrade(b, -(px1 - px0) / 2, (px1 - px0) / 2, ph + 1.08, stone, { z: -0.15, h: 0.9, step: 0.3, t: 0.26 }));
    }
    onFace(b, '+x', [W / 2, 0, pzc], () => {
      plate(b, archPts(0, plinth, 1.9, 3.1, 'round', 8), 0.08, tint(stone, -0.04));
      b.box(1.4, 2.5, 0.1, door, { at: [0, plinth, 0.06] });
      b.stairs(2.0, plinth, 1.0, 4, stone, { at: [0, 0, 0.5] });
    });

    // ---- the conservatory on the west side
    const cx0 = -W / 2 - 4.4;
    const cx1 = -W / 2;
    const ccx = (cx0 + cx1) / 2;
    const czc = zc + 0.5;
    const cd = 7.0;
    const cw = cx1 - cx0;
    const ch = 3.4;
    b.box(cw, 0.7, cd, stone, { at: [ccx, 0, czc] });
    b.box(cw - 0.1, ch - 0.7, cd - 0.1, P.glass, { at: [ccx, 0.7, czc], mat: 'glass' });
    b.vault(cw, cd, P.glass, { at: [ccx, ch, czc], axis: 'z', squash: 0.75, segs: 10, mat: 'glass' });
    const iron = P.castIron;
    for (const z of linspace(6, czc - cd / 2, czc + cd / 2)) {
      for (const x of [cx0, cx1 - 0.05]) b.box(0.08, ch - 0.7, 0.08, iron, { at: [x, 0.7, z] });
      for (let i = 0; i < 6; i++) {
        const t0 = (i / 6) * Math.PI;
        const t1 = ((i + 1) / 6) * Math.PI;
        b.beam([ccx - Math.cos(t0) * cw / 2, ch + Math.sin(t0) * cw * 0.375, z], [ccx - Math.cos(t1) * cw / 2, ch + Math.sin(t1) * cw * 0.375, z], 0.07, 0.07, iron, { jitter: false });
      }
    }
    for (const x of linspace(4, cx0 + 0.6, cx1 - 0.6)) for (const z of [czc - cd / 2, czc + cd / 2]) b.box(0.07, ch - 0.7, 0.08, iron, { at: [x, 0.7, z] });
    b.box(cw + 0.1, 0.12, cd + 0.1, iron, { at: [ccx, ch - 0.06, czc] });
    b.box(0.12, 0.4, cd, iron, { at: [ccx, ch + cw * 0.375 - 0.05, czc] });
    // palms inside
    for (const [x, z] of [[ccx - 0.8, czc - 1.6], [ccx + 0.6, czc + 1.4]]) {
      b.cyl(0.35, 0.5, P.terracotta, { at: [x, 0.7, z], segs: 7 });
      b.cyl(0.06, 1.6, P.bark, { at: [x, 1.2, z], segs: 5 });
      b.blob(0.8, P.leafDark, { at: [x, 2.9, z], stretch: [1.2, 0.5, 1.2], detail: 0 });
    }

    // ---- the carriage house behind, at the end of the drive
    const kx = 7.5;
    const kz = -10.0;
    const kw = 8.0;
    const kd = 6.0;
    b.box(kw, 6.2, kd, tint(stone, -0.03), { at: [kx, 0, kz] });
    b.box(kw + 0.2, 0.3, kd + 0.2, stone, { at: [kx, 6.0, kz] });
    b.hip(kw + 0.6, kd + 0.6, 2.6, roofC, { at: [kx, 6.3, kz] });
    b.box(1.2, 1.2, 1.2, P.white, { at: [kx, 8.0, kz] });
    b.pyramid(1.6, 1.6, 0.9, P.copperGreen, { at: [kx, 9.2, kz] });
    onFace(b, '+z', [kx, 0, kz + kd / 2], () => {
      for (const x of [-2.0, 2.0]) {
        plate(b, archPts(x, 0, 2.8, 3.4, 'segmental', 6), 0.08, stone);
        plate(b, archPts(x, 0, 2.5, 3.2, 'segmental', 6), 0.06, tint(P.oakDark, 0.1), 0.08);
        b.box(0.05, 3.0, 0.16, P.oakDark, { at: [x, 0, 0.1] });
      }
      for (const x of [-2.4, 0, 2.4]) sash(b, x, 4.1, 0.9, 1.3, { bars: [1, 2], frame, border: 0.08 });
    });
    onFace(b, '-x', [kx - kw / 2, 0, kz], () => {
      for (const x of [-1.4, 1.4]) sash(b, x, 4.1, 0.9, 1.3, { bars: [1, 2], frame, border: 0.08 });
      sash(b, 0, 1.0, 1.0, 1.6, { bars: [1, 2], frame, border: 0.08 });
    });

    // ---- forecourt: drive, lawn, gate piers and a stone balustrade to the street
    b.box(3.4, 0.05, 19.8, P.gravel, { at: [pcx + 0.2, 0, 3.3] });
    b.box(8.0, 0.05, 3.2, P.gravel, { at: [kx, 0, kz + kd / 2 + 1.6] });
    b.box(2.4, 0.05, 12.8 - pz - 2.4, P.paving, { at: [0, 0, (12.8 + pz + 2.4) / 2] });
    onFace(b, '+z', [0, 0, 12.8], () => {
      balustrade(b, -12.6, -1.6, 0, stone, { h: 0.9, step: 0.32, t: 0.3, posts: 3 });
      balustrade(b, 1.6, pcx - 2.0, 0, stone, { h: 0.9, step: 0.32, t: 0.3, posts: 2 });
      for (const x of [-1.4, 1.4, pcx - 1.8, pcx + 2.0]) {
        b.box(0.7, 1.8, 0.7, stone, { at: [x, 0, 0] });
        b.lathe([[0.18, 0], [0.32, 0.14], [0.2, 0.3], [0.36, 0.6], [0.06, 0.68]], stone, { at: [x, 1.8, 0], segs: 8 });
      }
    });
    shadeTree(b, 8, { at: [-9.2, 0, 10.0], kind: 'round', color: P.leafDark });
    shadeTree(b, 6, { at: [-10.5, 0, -9.0], kind: 'conifer' });
    shadeTree(b, 7, { at: [-1.5, 0, -10.5], kind: 'round' });
  },
};
