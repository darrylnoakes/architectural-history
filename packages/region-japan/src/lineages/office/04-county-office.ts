import { P, mix, stoneLantern, tint, type BuildingDef } from '@ah/kit';
import { Soup, flagpole, gatePine, recordStore, type Face, type V3 } from './shared';

/*
 * On the town office's plot (40 x 44), which it takes over with its storehouse and its pine: the
 * street along +Z, a forecourt behind a fence, the office, and a Japanese wing at the back.
 */

export const countyOffice: BuildingDef = {
  id: 'county-office',
  name: 'County office (gun-yakusho)',
  style: 'Early Meiji, pseudo-Western (giyofu)',
  date: 'c. 1880',
  summary:
    'A law of 1878 made the county a unit of government again, and Shiga’s county offices opened in 1879, each with a head appointed by the prefecture. The new state wanted to look Western, and a master carpenter who had learnt his trade on temples and storehouses gave it what he had seen in Kobe or in pictures: two symmetrical storeys, sash windows with shutters, a balcony on slim columns, corner stones. ' +
    'Almost all of it is imitation. The “stone” is plaster on a timber frame, the roof is Japanese tile, and the clerks at the back still worked on mats. ' +
    'County offices were abolished in 1926, and the building was pulled down in 1931 for a new town hall.',
  materials: ['timber frame', 'white lime plaster', 'grey plaster imitating stone', 'painted timber', 'window glass', 'grey clay tiles'],
  lookFor: [
    { label: 'False corner stones (quoins)', note: 'Blocks of grey plaster, long and short in turn, copied from European stone buildings. There is no stone in the walls.', at: [9.2, 4.6, 6.6] },
    { label: 'Balcony over the porch', note: 'Slim turned columns carry a porch with a balcony above it, where the flag was saluted and notices read out.', at: [0, 4.9, 9.2] },
    { label: 'Sash windows and shutters', note: 'Glass, in panes that slide up and down, was new and dear; the louvred shutters painted pale blue came from the treaty ports.', at: [-6.6, 6.0, 6.6] },
    { label: 'Tiled hipped roof', note: 'Under the Western front the roofer went on as before, with grey tiles, stacked ridges and demon-faced end tiles (onigawara).', at: [5.0, 9.3, 3.5] },
    { label: 'Old storehouse', note: 'The magistrate’s fireproof store still holds the registers.', at: [15, 3.9, -12.8] },
  ],
  modelledOn:
    'No single building. In manner it is close to the Hakuunkan at Omihachiman (1877, by a local master carpenter), built as a school and later used in turn as the town office and the office of Gamo county; the Hakuunkan has a drum turret and a curved gable, which this plainer office leaves out',
  influences: ['giyofu'],
  build(b) {
    const white = P.giyofuWhite, blue = P.giyofuBlue;
    const quoin = mix(P.mortarGrey, white, 0.25);
    const W = 18.4, D = 11, H1 = 3.7, H2 = 3.5, base = 0.65;
    const zc = 1.0, zf = zc + D / 2, top = base + H1 + H2;

    // ------------------------------------------------ the block
    b.box(W + 0.4, base, D + 0.4, P.ishigaki, { at: [0, 0, zc], jitter: false });
    b.box(W, H1 + H2, D, white, { at: [0, base, zc], jitter: false });
    const s = new Soup(b);
    s.block(quoin, W + 0.3, 0.26, D + 0.3, [0, base + H1 - 0.13, zc], true);
    s.block(quoin, W + 0.36, 0.16, D + 0.36, [0, base, zc], true);
    // a dentilled cornice under the eave
    s.block(white, W + 0.5, 0.3, D + 0.5, [0, top - 0.3, zc], true);
    for (let i = 0; i < 19; i++) s.block(quoin, 0.26, 0.2, 0.2, [-W / 2 + 0.2 + ((W - 0.4) * i) / 18, top - 0.5, zf + 0.08], true);
    // quoins: long and short in turn, on both faces of each corner
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      for (let i = 0; i < 14; i++) {
        const long = i % 2 === 0;
        const y = base + 0.2 + i * 0.5;
        if (y + 0.46 > top - 0.3) break;
        const a = long ? 0.85 : 0.52, c = long ? 0.52 : 0.85;
        s.block(quoin, a, 0.45, c, [sx * (W / 2 + 0.05 - a / 2), y, zc + sz * (D / 2 + 0.05 - c / 2)], true);
      }
    }
    // windows: sash, two by three panes a side, with open louvred shutters
    const win = (at: V3, face: Face, u: number, v: number, h: number, shutters: boolean) => {
      s.rect(blue, at, face, u, v + h, 1.3, 0.16, 0.12, true);
      s.window(at, face, u, v, 1.1, h, { frame: white, bars: [2, 4], border: 0.09 });
      s.rect(quoin, at, face, u, v - 0.14, 1.4, 0.14, 0.12, true);
      if (!shutters) return;
      for (const e of [-1, 1]) {
        s.rect(blue, at, face, u + e * 0.87, v, 0.58, h, 0.08, true);
        for (let i = 0; i < 5; i++) s.rect(tint(blue, -0.09), at, face, u + e * 0.87, v + 0.12 + ((h - 0.2) * i) / 5, 0.44, 0.09, 0.09);
      }
    };
    const v1 = base + 0.95, v2 = base + H1 + 0.75;
    const f: V3 = [0, 0, zf], bk: V3 = [0, 0, zc - D / 2];
    for (const u of [-6.9, -4.2, 4.2, 6.9]) { win(f, '+z', u, v1, 1.95, true); win(f, '+z', u, v2, 1.85, true); }
    for (const u of [-6.9, -4.2, 0, 4.2, 6.9]) { if (u) win(bk, '-z', u, v1, 1.95, false); win(bk, '-z', u, v2, 1.85, false); }
    for (const e of [1, -1]) for (const u of [-3.2, 0, 3.2]) {
      const at: V3 = [(e * W) / 2, 0, zc];
      const face: Face = e > 0 ? '+x' : '-x';
      win(at, face, u, v1, 1.95, true);
      win(at, face, u, v2, 1.85, true);
    }
    // the middle bay: a double door with a fanlight, narrow lights beside it, glazed doors to the balcony
    s.rect(blue, f, '+z', 0, base, 2.5, 2.95, 0.08, true);
    s.rect(P.oakDark, f, '+z', 0, base, 1.5, 2.15, 0.1);
    for (const e of [-1, 1]) { s.rect(tint(P.oakDark, 0.08), f, '+z', e * 0.37, base + 0.2, 0.5, 0.75, 0.12); s.rect(P.windowDark, f, '+z', e * 0.37, base + 1.1, 0.5, 0.9, 0.12); s.rect(P.windowDark, f, '+z', e * 1.0, base + 0.9, 0.3, 1.2, 0.11); }
    s.arch(P.windowDark, f, '+z', 0, base + 2.2, 1.4, 0.7, 0.11);
    s.rect(blue, f, '+z', 0, base + H1 + 0.12, 2.2, 2.55, 0.08, true);
    for (const e of [-1, 1]) { s.rect(P.windowDark, f, '+z', e * 0.5, base + H1 + 0.75, 0.82, 1.7, 0.1); s.rect(white, f, '+z', e * 0.5, base + H1 + 1.55, 0.82, 0.06, 0.12); }

    // ------------------------------------------------ the porch and its balcony
    const pd = 2.7, pw = 6.0, py = base + H1 - 0.35;
    s.block(P.ishigaki, pw + 0.4, base - 0.05, pd, [0, 0, zf + pd / 2 + 0.2]);
    s.block(white, pw + 0.3, 0.42, pd + 0.1, [0, py, zf + pd / 2], true);
    s.block(blue, pw + 0.5, 0.12, pd + 0.25, [0, py + 0.42, zf + pd / 2], true);
    // balustrade: rails and slim balusters
    const ry = py + 0.54;
    for (const z of [zf + pd - 0.1]) { s.block(blue, pw, 0.09, 0.1, [0, ry + 0.85, z], true); s.block(blue, pw, 0.07, 0.08, [0, ry + 0.12, z], true); for (let i = 0; i < 19; i++) s.block(white, 0.06, 0.72, 0.06, [-pw / 2 + 0.12 + (i * (pw - 0.24)) / 18, ry + 0.16, z]); }
    for (const e of [1, -1]) { s.block(blue, 0.1, 0.09, pd - 0.1, [e * (pw / 2 - 0.05), ry + 0.85, zf + pd / 2], true); s.block(blue, 0.08, 0.07, pd - 0.1, [e * (pw / 2 - 0.05), ry + 0.12, zf + pd / 2], true); for (let i = 0; i < 7; i++) s.block(white, 0.06, 0.72, 0.06, [e * (pw / 2 - 0.05), ry + 0.16, zf + 0.25 + i * 0.34]); s.block(white, 0.24, 1.1, 0.24, [e * (pw / 2 - 0.05), ry, zf + pd - 0.1]); }
    s.flush();
    for (const x of [-2.75, -1.1, 1.1, 2.75]) b.column(0.13, py - base, white, { at: [x, base, zf + pd - 0.15], order: 'tuscan', segs: 7, jitter: false });
    b.stairs(3.4, base - 0.05, 1.2, 4, P.ishigaki, { at: [0, 0, zf + pd + 0.8] });
    // an oil lamp hung in the porch
    b.box(0.3, 0.38, 0.3, P.windowLit, { at: [0, py - 0.72, zf + 1.5], jitter: false });
    b.box(0.04, 0.34, 0.04, P.iron, { at: [0, py - 0.34, zf + 1.5], jitter: false });
    b.light([0, base, zf + 2.4], 4, 0xffb060);

    // ------------------------------------------------ the roof: hipped and tiled, with a small vent gable over the door
    b.curvedRoof(W, D, 3.1, P.ibushiTile, { at: [0, top, zc], form: 'hip', overhang: 0.95, drop: 0.3, sag: 0.1, upturn: 0.05, sweep: 1, ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.45, ridgeColor: P.ibushiTileOld, soffit: white });
    b.chidori(3.4, 3.4, 1.3, P.ibushiTile, { at: [0, top + 0.15, zf - 1.0], facing: '+z', barge: blue, wall: white, soffit: white, gegyo: false, ridge: P.ibushiTileOld });
    b.panel(0.7, 0.7, blue, { at: [0, top + 0.32, zf + 0.25], shape: 'circle', depth: 0.05, jitter: false });
    b.collider(W + 0.4, D + 0.4, { at: [0, 0, zc] });
    for (const x of [-2.75, 2.75]) b.collider(0.4, 0.4, { at: [x, 0, zf + pd - 0.15] });
    b.deck(pw + 0.4, pd, base - 0.05, { at: [0, 0, zf + pd / 2 + 0.2] });

    // ------------------------------------------------ behind: a passage and the clerks' wing, still a Japanese house
    b.group({ at: [-6.2, 0, -14.6] }, () => {
      const w = 15.8, d = 7.0, h = 3.1;
      const k = new Soup(b);
      k.block(P.shikkui, w, h - 0.4, d, [0, 0.4, 0]);
      k.block(P.sugiBoard, w + 0.1, 1.1, d + 0.1, [0, 0.35, 0]);
      k.block(P.black, w - 0.3, 0.4, d - 0.3, [0, 0, 0]);
      for (let i = 0; i <= 8; i++) for (const e of [1, -1]) k.block(P.hinokiAged, 0.15, h, 0.15, [-w / 2 + (w * i) / 8, 0.05, (e * d) / 2]);
      for (const x of [-6.9, -4.95, -2.95, 1.0, 2.95, 4.95, 6.9]) k.shoji([x, 0, d / 2 + 0.06], '+z', 0, 0.55, 1.7, 1.85, P.hinokiAged, 0.02);
      for (const x of [-5.9, -1.97, 1.97, 5.9]) k.shoji([-x, 0, -d / 2 - 0.02], '-z', 0, 1.45, 1.6, 0.9, P.hinokiAged, 0.05, 0.05);
      k.shoji([w / 2, 0, 0], '+x', 0, 1.45, 1.8, 0.9, P.hinokiAged, 0.07, 0.05);
      k.flush();
      b.veranda(w, d, 1.0, P.hinokiAged, { only: ['+z'], h: 0.5, spacing: 2.6 });
      b.curvedRoof(w, d, 2.3, P.ibushiTile, { at: [0, h, 0], form: 'xieshan', overhang: 1.2, drop: 0.36, sag: 0.16, upturn: 0.06, sweep: 1, gableAt: 0.34, verge: 0.6, segs: 2, ridgeEnds: 'oni', ridgeH: 0.38, ridgeColor: P.ibushiTileOld, soffit: P.hinokiAged, barge: P.hinokiAged, wall: P.shikkui });
      b.collider(w, d, { at: [-6.2, 0, -14.6] });
    });
    b.box(2.2, 2.4, 6.0, P.sugiBoard, { at: [0, 0.2, -7.4], jitter: false });
    b.sym((e) => b.panel(3.6, 0.9, P.windowDark, { at: [e * 1.1, 1.3, -7.0], facing: e > 0 ? '+x' : '-x', depth: 0.04 }));
    b.gable(2.2, 6.0, 0.7, P.ibushiTile, { at: [0, 2.6, -7.4], ridge: 'z', overhang: 0.35, thick: 0.12, wall: P.sugiBoard, jitter: false });
    recordStore(b);
    b.collider(5.6, 7, { at: [15, 0, -16.2] });

    // ------------------------------------------------ the forecourt: gravel, a round bed with the flag, fence and gate piers
    b.box(5.0, 0.05, 11.2, P.gravel, { at: [0, 0, 15.6], jitter: false });
    b.box(30, 0.04, 3.4, P.gravel, { at: [0, 0, 12.4], jitter: false });
    gatePine(b);
    flagpole(b, [-8.6, 0, 16.2], 11, { pole: P.white });
    const g = new Soup(b);
    const zg = 20.8, gx = 2.6, ex = 19.3;
    for (const e of [1, -1]) {
      g.block(P.ishigaki, ex - gx, 0.5, 0.45, [(e * (gx + ex)) / 2, 0, zg]);
      g.block(white, ex - gx, 0.08, 0.07, [(e * (gx + ex)) / 2, 0.72, zg], true);
      g.block(white, ex - gx, 0.08, 0.07, [(e * (gx + ex)) / 2, 1.42, zg], true);
      for (let i = 0; i < 29; i++) g.block(white, 0.12, 1.1, 0.05, [e * (gx + 0.4 + (i * (ex - gx - 0.6)) / 28), 0.55, zg]);
      g.block(quoin, 0.75, 2.4, 0.75, [e * gx, 0, zg]);
      g.block(white, 0.95, 0.16, 0.95, [e * gx, 2.4, zg], true);
      b.collider(ex - gx + 0.6, 0.5, { at: [(e * (gx + ex)) / 2, 0, zg] });
      // side boundaries: board fences
      g.block(P.sugiBoard, 0.08, 1.8, 41.6, [e * ex, 0, 0]);
      g.block(P.hinokiAged, 0.2, 0.08, 41.6, [e * ex, 1.8, 0], true);
      b.collider(0.4, 41.6, { at: [e * ex, 0, 0] });
      // gate lamps on the piers
      g.block(P.windowLit, 0.3, 0.42, 0.3, [e * gx, 2.62, zg]);
      g.block(P.iron, 0.4, 0.1, 0.4, [e * gx, 3.04, zg], true);
      b.light([e * gx, 0, zg + 0.5], 4, 0xffb060);
    }
    g.block(P.sugiBoard, ex * 2, 1.8, 0.08, [0, 0, -20.8]);
    g.block(P.hinokiAged, ex * 2, 0.08, 0.2, [0, 1.8, -20.8], true);
    // the office's name on a long board: strokes, not letters
    g.block(P.hinoki, 0.42, 1.7, 0.08, [-gx, 0.5, zg + 0.42], true);
    for (let i = 0; i < 5; i++) g.rect(P.black, [-gx, 0.5, zg + 0.46], '+z', 0, 0.2 + i * 0.28, 0.2, 0.14, 0.01);
    g.flush();
    b.collider(ex * 2, 0.4, { at: [0, 0, -20.8] });
    for (const x of [-15.6, -12.8]) b.tree(6 + (x + 16) * 0.3, { at: [x, 0, 9.6] });
    for (const x of [6.4, 8.6, 10.6]) b.tree(1.2, { at: [x, 0, 17.4], kind: 'bush', color: P.hedge });
    stoneLantern(b, 'kasuga', [6.8, 0, -9.4], { h: 1.7 });
  },
};
