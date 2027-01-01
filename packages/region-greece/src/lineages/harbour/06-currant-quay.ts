import { P, caique, donkey, lamp, mix, pitchRise, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, WATER, barrels, blockQuay, boxes, discWheels, hipRoof, hull, onWall, people, rope, sea, type Bx } from './shared';

const Y = 0.5;
/** The custom house, 14 by 10 m. */
const C = { x: -11.6, z: -8.2, w: 14, d: 10, f1: 4.2, h: 8 };
const TRACK = 2.4;

export const currantQuay: BuildingDef = {
  id: 'currant-quay',
  name: 'Custom house and currant quay',
  style: 'Neoclassical, nineteenth-century harbour works',
  date: '1860s',
  summary:
    'The earthquake of 1858 moved the town to the shore, and the new town lives by the currant, a small black raisin whose English name comes from Corinth. ' +
    'After the August harvest the dried crop is packed into barrels and lined up on the quay, and steamers carry it off. Britain was the chief buyer. ' +
    'The state collected its duty in the plastered house with the pediment, the most official building on the shore. ' +
    'The price collapsed in 1893, and in the years after many growers left for America.',
  materials: ['limestone blocks', 'plastered rubble', 'marble', 'curved clay tiles', 'cast iron'],
  modelledOn: 'Generic: the ports of the Gulf of Corinth, Patras first among them. No drawing of the first custom house here was found, so its plan is assumed. The steamer is drawn at 27 m, about half the length of a small cargo ship of the time',
  lookFor: [
    { label: 'Custom house', note: 'Two storeys, a gable like a temple’s and doors in the middle: the plain neoclassical dress of the new Greek state.', at: [-11.6, 9.2, -3.0] },
    { label: 'Barrels in rows', note: 'Currants travelled pressed tight in barrels and, later, in boxes. Each was weighed and its duty paid before it could be shipped.', at: [2.4, 1.5, -2] },
    { label: 'Mooring posts', note: 'Short iron posts with a lip, set in the edge of the quay, hold the ships’ cables.', at: [-3.4, 1.1, 7.2] },
    { label: 'Steamer', note: 'A screw steamer with masts kept for sails, in case the engine failed or the wind was free.', at: [8.2, 3.6, 11.6] },
    { label: 'Caique', note: 'Boats of the coast brought the crop in from small landing places along the gulf.', at: [-15.4, 1.6, 11.6] },
  ],
  influences: ['currants-england'],
  revisions: [
    { year: 1893, note: 'By 1893 rails run along the quay, so that wagons can be pushed beside the ships. The railway had reached the town in 1885. The line on the quay itself is assumed.' },
  ],
  build(b) {
    const open = b.cutaway, rail = b.since(1893);
    b.collider(C.w, C.d, { at: [C.x, 0, C.z] });
    sea(b, -22, 22, 8, 15);
    blockQuay(b, -22, 22, -15, 8, Y, tint(P.limestone, -0.05), { coping: tint(P.citadelStone, 0.06) });
    new Mesh().quad([-22, Y + 0.02, 4.9], [22, Y + 0.02, 4.9], [22, Y + 0.02, -15], [-22, Y + 0.02, -15]).add(b, tint(P.gravel, 0.06));

    // ---- the custom house; opened, its right-hand third loses roof and front
    const ochre = P.intonacoOchre, trim = P.marble, cut = C.w / 2 - 4.7;
    b.group({ at: [C.x, Y, C.z] }, () => {
      const { w, d, h, f1 } = C, t = 0.6, zf = d / 2, xe = open ? cut : w / 2;
      b.box(w + 0.2, 0.7, d + 0.2, tint(P.porosStone, -0.04), { at: [0, 0, 0], ...Q });
      const wall = new Mesh();
      wall.box(-w / 2, xe, 0.7, h, zf - t, zf);
      if (open) wall.box(xe, w / 2, 0.7, 1.7, zf - t, zf);
      wall.box(-w / 2, w / 2, 0.7, h, -zf, -zf + t);
      wall.box(-w / 2, -w / 2 + t, 0.7, h, -zf + t, zf - t);
      wall.box(w / 2 - t, w / 2, 0.7, h, -zf + t, open ? -1 : zf - t);
      if (open) wall.box(w / 2 - t, w / 2, 0.7, 1.7, -1, zf - t);
      wall.add(b, ochre);
      // cornices, corner pilasters and the band between the storeys
      const lines: Bx[] = [[(xe - w / 2) / 2, f1 - 0.05, zf + 0.05, xe + w / 2 + 0.1, 0.22, 0.14], [0, f1 - 0.05, -zf - 0.05, w + 0.2, 0.22, 0.14], [-w / 2 - 0.05, f1 - 0.05, 0, 0.14, 0.22, d], [(xe - w / 2 - 0.3) / 2, h - 0.1, zf + 0.12, xe + w / 2 + 0.3, 0.3, 0.44], [0, h - 0.1, -zf - 0.12, w + 0.6, 0.3, 0.44], [-w / 2 - 0.12, h - 0.1, 0, 0.44, 0.3, d + 0.4]];
      if (!open) lines.push([w / 2 + 0.05, f1 - 0.05, 0, 0.14, 0.22, d], [w / 2 + 0.12, h - 0.1, 0, 0.44, 0.3, d + 0.4]);
      for (const x of open ? [-w / 2 + 0.3] : [-w / 2 + 0.3, w / 2 - 0.3]) lines.push([x, 0.7, zf + 0.05, 0.62, h - 0.8, 0.12]);
      for (const x of [-2.4, 2.4]) if (x < xe) lines.push([x, 0.7, zf + 0.06, 0.5, h - 0.8, 0.14]);
      for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) lines.push([x, 0.7, -zf - 0.05, 0.62, h - 0.8, 0.12]);
      boxes(b, lines, tint(trim, -0.02), true);
      // windows, shutters folded back; a door in the middle under a marble balcony
      const win = (x: number, y: number, ww: number, hh: number, at: Vec3, ry: number, sh: boolean) => {
        const c = Math.cos(ry), s = Math.sin(ry), q: Vec3 = [at[0] + x * c, at[1] + y, at[2] - x * s];
        onWall(b, [[0, -0.14, ww + 0.34, hh + 0.36]], trim, q, ry, 0.03);
        onWall(b, [[0, 0, ww, hh]], P.windowDark, q, ry, 0.05);
        onWall(b, [[0, 0, 0.07, hh], [0, hh * 0.62, ww, 0.07]], P.white, q, ry, 0.07);
        if (sh) onWall(b, [[-ww * 0.77, 0, ww * 0.5, hh], [ww * 0.77, 0, ww * 0.5, hh]], P.shutterGreen, q, ry, 0.08);
      };
      for (const x of [-4.6, 4.6]) if (x + 1 < xe) { win(x, 1.6, 1.15, 2, [0, 0, zf], 0, true); win(x, 5, 1.15, 2, [0, 0, zf], 0, true); }
      for (const x of [-4.6, 0, 4.6]) { win(x, 1.6, 1.1, 1.9, [0, 0, -zf], Math.PI, true); win(x, 5, 1.1, 1.9, [0, 0, -zf], Math.PI, true); }
      for (const z of [-2.6, 2.6]) for (const y of [1.6, 5]) { win(z, y, 1.1, 1.9, [-w / 2, 0, 0], -Math.PI / 2, true); if (!open) win(z, y, 1.1, 1.9, [w / 2, 0, 0], Math.PI / 2, true); }
      onWall(b, [[0, 0, 2, 2.95]], trim, [0, 0.7, zf], 0, 0.04);
      onWall(b, [[-0.41, 0, 0.78, 2.6], [0.41, 0, 0.78, 2.6]], tint(P.shutterGreen, 0.03), [0, 0.7, zf], 0, 0.07);
      onWall(b, [[0, 0, 1.6, 2.5]], trim, [0, 4.5, zf], 0, 0.03);
      onWall(b, [[0, 0, 1.2, 2.3]], P.windowDark, [0, 4.5, zf], 0, 0.05);
      onWall(b, [[0, 0, 0.07, 2.3], [0, 1.6, 1.2, 0.07]], P.white, [0, 4.5, zf], 0, 0.07);
      b.box(3, 0.16, 1.1, trim, { at: [0, f1 + 0.1, zf + 0.55], ...Q });
      for (const x of [-1.1, 1.1]) b.box(0.2, 0.5, 0.7, trim, { at: [x, f1 - 0.4, zf + 0.35], ...Q });
      const bars: Bx[] = [[0, f1 + 1.12, zf + 1.03, 3, 0.06, 0.06], [-1.47, f1 + 1.12, zf + 0.55, 0.06, 0.06, 1], [1.47, f1 + 1.12, zf + 0.55, 0.06, 0.06, 1]];
      for (let i = 0; i < 9; i++) bars.push([-1.47 + i * 0.3675, f1 + 0.26, zf + 1.03, 0.04, 0.88, 0.04]);
      boxes(b, bars, P.castIron, true);
      b.stairs(2.6, 0.7, 1.2, 4, trim, { at: [0, 0, zf + 0.7] });
      // the gable over the three middle bays, and the hipped roof behind it
      const pw = 6.4, rise = pitchRise(pw, 21), px = 0;
      hipRoof(b, -w / 2 - 0.45, w / 2 + 0.45, -zf - 0.45, zf + 0.45, h + 0.2, 2.3, P.coppi, { cut: open ? cut : undefined, ribs: 0.85 });
      if (!open || cut >= pw / 2) b.pediment(pw, rise, trim, { at: [px, h + 0.2, zf + 0.15], d: 0.6, out: 0.35, field: ochre, ledge: true, ornaments: 'palmette', ornament: P.terracotta });
      else new Mesh().tri([-pw / 2, h + 0.2, zf + 0.4], [cut, h + 0.2, zf + 0.4], [cut, h + 0.2 + rise * (1 - Math.max(0, cut) / (pw / 2)), zf + 0.4]).tri([-pw / 2, h + 0.2, zf + 0.4], [cut, h + 0.2 + rise * (1 - Math.max(0, cut) / (pw / 2)), zf + 0.4], [0, h + 0.2 + rise, zf + 0.4]).add(b, ochre);
      const gab = new Mesh();
      for (const s of [-1, 1]) if (s < 0 || !open) gab.quad([s * pw / 2, h + 0.35, zf + 0.5], [0, h + 0.35 + rise, zf + 0.5], [0, h + 0.35 + rise, zf - 4.4], [s * pw / 2, h + 0.35, zf - 0.3]);
      gab.add(b, P.coppi);
      // inside: a floor, the weighing room below, the collector's office above
      if (open) {
        const wood = tint(P.pine, -0.03);
        boxes(b, [[0, 0.62, 0, w - 1.2, 0.12, d - 1.2]], tint(P.terracotta, -0.03));
        b.box(w - 1.2, 0.2, 5.6, wood, { at: [0, f1 - 0.1, -1.6], ...Q });
        b.box(0.2, h - 0.8, d - 1.3, tint(P.whiteRender, -0.02), { at: [cut - 0.2, 0.72, 0], ...Q });
        b.loose(() => {
          boxes(b, [[4.4, f1 + 0.1, -1.4, 1.8, 0.78, 0.9], [4.4, f1 + 0.1, -2.6, 0.5, 0.95, 0.5], [6, f1 + 0.1, -3.9, 0.5, 1.9, 1.2], [3.4, f1 + 0.1, -4.1, 1.4, 1.1, 0.5]], P.oak);
          b.box(0.7, 0.03, 0.5, P.white, { at: [4.5, f1 + 0.89, -1.4], ...Q });
        });
        // a beam scale hung from the floor, and the barrels waiting
        b.loose(() => {
          b.box(0.07, 1.4, 0.07, P.iron, { at: [4.4, f1 - 1.5, 0.4], ...Q });
          b.box(2.2, 0.09, 0.09, P.iron, { at: [4.4, f1 - 1.55, 0.4], ...Q });
          for (const s of [-1, 1]) { b.box(0.03, 1.1, 0.03, P.iron, { at: [4.4 + s, f1 - 2.6, 0.4], ...Q }); b.box(0.8, 0.06, 0.8, P.oak, { at: [4.4 + s, f1 - 2.64, 0.4], ...Q }); }
        });
        barrels(b, [[3.2, 0.74, -3.6], [4.1, 0.74, -3.7], [5, 0.74, -3.6], [5.9, 0.74, -3.7], [3.4, 1.62, 0.4]].map((at) => ({ at: at as Vec3 })), P.pine, 0.36, 0.86);
        people(b, [[4.2, f1 + 0.1, -2, P.black], [6, 0.74, 1.4, 0x55708a]]);
      }
    });

    // ---- the barrels on the quay, in ranks, with a second tier lying on some
    const rows: { at: Vec3; lie?: 'x' | 'z' }[] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) rows.push({ at: [-0.6 + i * 0.82, Y, -4.2 + r * 0.86] });
    for (let i = 0; i < 7; i++) rows.push({ at: [0.2 + i * 0.82, Y + 0.85, -3.4], lie: 'z' });
    for (let i = 0; i < 7; i++) rows.push({ at: [14 + (i % 4) * 0.82 + (i > 3 ? 0.4 : 0), Y + (i > 3 ? 0.62 : 0), -1.4], lie: 'z' });
    barrels(b, rows, mix(P.pine, P.oak, 0.25));
    // a merchant's awning shed at the back right: open-fronted store on posts
    b.group({ at: [12.2, Y, -11] }, () => {
      const w = 15, d = 6.4;
      b.box(w, 3.4, 0.45, tint(P.rubble, 0.03), { at: [0, 0, -d / 2 + 0.22], ...Q });
      b.sym((s) => b.box(0.45, 3.2, d - 0.5, tint(P.rubble, 0.03), { at: [s * (w / 2 - 0.22), 0, 0], ...Q }));
      for (const x of [-4.4, -1.5, 1.5, 4.4]) b.box(0.24, 3.1, 0.24, P.oak, { at: [x, 0, d / 2 - 0.2], ...Q });
      b.box(w, 0.24, 0.26, P.oak, { at: [0, 3.0, d / 2 - 0.2], ...Q });
      b.tileRoof(w + 0.1, d, 1.3, P.coppi, { at: [0, 3.2, 0], form: 'shed', high: '-z', system: 'laconian', detail: 'low', overhang: 0.35, wall: tint(P.rubble, 0.03) });
      const st: { at: Vec3 }[] = [];
      for (let i = 0; i < 7; i++) for (let k = 0; k < 2; k++) st.push({ at: [-5.8 + i * 1.9, 0, -1.7 + k * 0.95] });
      barrels(b, st, P.pine, 0.36, 0.88);
    });

    // ---- ships: a steamer and a caique, bows to the left
    b.loose(() => {
      b.group({ at: [8.2, WATER, 11.75], rotY: -Math.PI / 2 }, () => {
        const black = 0x2b2c2e, red = tint(P.brickRed, -0.04);
        hull(b, [[-13.2, 0.7, 2.9, 0.6], [-12.2, 1.7, 2.7, -0.6], [-8, 2.35, 2.35, -1.3], [0, 2.5, 2.1, -1.35], [7, 2.2, 2.35, -1.35], [11.6, 1.05, 2.8, -1.2], [13.5, 0.07, 3.2, -0.9]], black, mix(black, P.white, 0.06), tint(P.pine, 0.02), { sink: 0.7, flat: 0.75, band: 0.86 });
        onWall(b, [[0, 1.0, 14, 0.1]], red, [2.44, 0, 0], Math.PI / 2, 0.02);
        boxes(b, [[0, 1.45, -4.2, 2.7, 2, 4.6], [0, 1.45, 5.4, 2.2, 0.9, 2.4], [0, 1.45, 1.6, 2.2, 0.6, 2]], P.cream);
        boxes(b, [[0, 3.45, -4.2, 3.2, 0.12, 5.2]], P.pine, true);
        for (const s of [1, -1]) onWall(b, [[-1.5, 2.2, 0.5, 0.5], [0, 2.2, 0.5, 0.5], [1.5, 2.2, 0.5, 0.5]], P.windowDark, [s * 1.35, 0, -4.2], s * Math.PI / 2, 0.02);
        b.cyl(0.55, 4.2, black, { at: [0, 3.2, -3.4], rTop: 0.5, segs: 10, ...Q });
        b.cyl(0.57, 0.6, red, { at: [0, 6, -3.4], segs: 10, ...Q });
        for (const z of [7.8, -8.6]) {
          b.cyl(0.16, 11, P.pine, { at: [0, 1.4, z], rTop: 0.08, segs: 6, ...Q });
          b.beam([-2.1, 8.8, z], [2.1, 8.8, z], 0.1, 0.1, P.pine, Q);
          b.beam([-1.9, 8.98, z], [1.9, 8.98, z], 0.22, 0.2, P.linenSail, Q);
          b.beam([0, 2.8, z - 0.3], [0, 3.6, z - 4], 0.1, 0.1, P.pine, Q);
          for (const s of [1, -1]) b.beam([0, 9.8, z], [s * 2, 2.2, z - 1], 0.04, 0.04, P.black, Q);
        }
        b.beam([0, 2.9, 13], [0, 3.9, 16], 0.13, 0.13, P.pine, Q);
        people(b, [[0.9, 1.5, 3.3, 0x34405a], [-0.8, 3.57, -5.2, 0x34405a]]);
      });
      // the gangway up to her side, with a rail
      b.beam([5.2, Y + 0.05, 6.6], [5.2, 0.95, 9.7], 1.1, 0.1, P.pine, Q);
      for (const s of [-0.5, 0.5]) b.beam([5.2 + s, Y + 0.95, 6.6], [5.2 + s, 1.9, 9.7], 0.05, 0.05, P.oak, Q);
    });
    b.loose(() => { caique(b, [-15.4, WATER, 11.3], -Math.PI / 2, { len: 11.5, color: tint(P.frescoOchre, 0.02), trim: P.white, cargo: P.pine }); });
    for (const x of [-19.8, -11.4, -3.4, 4, 13, 20.6]) b.lathe([[0.2, 0], [0.16, 0.4], [0.28, 0.52], [0.24, 0.66], [0, 0.7]], P.castIron, { at: [x, Y, 7.2], segs: 8, ...Q });
    rope(b, [20.8, 1.3, 10.8], [20.6, Y + 0.45, 7.2], 0.15);
    rope(b, [-3.2, 1.5, 11], [-3.4, Y + 0.45, 7.2], 0.15);
    rope(b, [-10.6, 0.3, 10.9], [-11.4, Y + 0.45, 7.2], 0.12);
    lamp(b, 'gas', [-3, Y, 5.4], 0);
    lamp(b, 'gas', [19.8, Y, 4.8], 0);
    donkey(b, [9.6, Y, -0.6], -1.9, { panniers: true });
    people(b, [[7.6, Y, -2.4, P.white], [3.6, Y, 5.4, 0x55708a], [6.4, Y, 5.2, P.white], [-9, Y, 0.4, P.black], [11, Y, 0.2, 0x8a6a4a], [-15, Y, 5.8, 0x55708a], [16.4, Y, 1, P.white]]);

    if (rail) {
      const L = 44, st = new Mesh(), sl = new Mesh();
      for (const s of [-0.5, 0.5]) st.box(-L / 2, L / 2, Y + 0.02, Y + 0.12, TRACK + s - 0.04, TRACK + s + 0.04);
      for (let i = 0; i < 44; i++) sl.quad([-21.6 + i, Y + 0.05, TRACK + 0.8], [-21.4 + i, Y + 0.05, TRACK + 0.8], [-21.4 + i, Y + 0.05, TRACK - 0.8], [-21.6 + i, Y + 0.05, TRACK - 0.8]);
      sl.add(b, P.oakDark);
      st.add(b, P.steel);
      b.loose(() => {
        for (const x of [-1.4, 3]) {
          boxes(b, [[x, Y + 0.72, TRACK, 3.6, 0.14, 1.7]], P.oak, true);
          discWheels(b, [[x - 1, Y + 0.42, TRACK - 0.5], [x + 1, Y + 0.42, TRACK - 0.5], [x - 1, Y + 0.42, TRACK + 0.5], [x + 1, Y + 0.42, TRACK + 0.5]], 0.32, 'z', P.castIron, 0.1, 10);
          barrels(b, [[-1.2, -0.4], [-0.4, -0.4], [0.4, -0.4], [1.2, -0.4], [-1.2, 0.42], [-0.4, 0.42], [0.4, 0.42]].map(([u, v]) => ({ at: [x + u, Y + 0.86, TRACK + v] as Vec3 })), P.pine);
        }
      });
    }
  },
};
