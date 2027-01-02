import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { doorcase, onFace, pediment, quads, sash, type Face } from './shared';

export const greekRevivalMansion: BuildingDef = {
  id: 'greek-revival-mansion',
  name: 'Greek Revival mansion',
  style: 'Greek Revival',
  date: 'c. 1836',
  summary:
    'The house dressed as a Greek temple. In the 1830s Americans saw in ancient Athens a democracy like their own, and a row of giant white columns became the sign of a serious building, whether a bank, a courthouse or a rich man’s house. ' +
    'Here a colonnade of Doric columns the full height of the house runs across the front and down both sides under a low pediment, sheltering a deep porch. ' +
    'The walls behind are stuccoed and painted to look like stone, and the ground-floor windows reach to the floor so the rooms open on to the porch. The older, plainer house is kept at the back.',
  materials: ['stucco on brick or rubble, scored to look like stone', 'painted wooden columns', 'tin roof', 'marble steps'],
  modelledOn:
    'Andalusia, Bensalem, Bucks County: Thomas U. Walter’s temple front for Nicholas Biddle (about 1834 to 1836), a colonnade of Doric columns modelled on the Theseum at Athens, wrapped round the front and both sides of an older house. Reduced in size and simplified (the model has six columns across the front); the older wings behind are generic',
  influences: ['greek-revival'],
  lookFor: [
    { label: 'Giant Doric colonnade', note: 'Greek columns with plain cushion capitals and no base, rising the full height of two storeys, along the front and both sides.', at: [-4.35, 5.0, 11.5] },
    { label: 'Pediment', note: 'The low triangular gable of a Greek temple, here the end of the roof turned to face the street.', at: [0, 12.2, 11.6] },
    { label: 'Triglyph frieze', note: 'Above the columns, a band divided by grooved blocks (triglyphs): the Doric order, copied from Athenian temples.', at: [4.35, 10.4, 11.7] },
    { label: 'Floor-length windows', note: 'The ground-floor windows run down to the porch floor and open like doors on to the colonnade.', at: [-4.5, 2.6, 9.2] },
    { label: 'The older house behind', note: 'The temple was wrapped round an existing house; its plainer wings still stand at the back.', at: [-6.5, 5.0, -8.6] },
  ],
  build(b) {
    const white = P.white;
    const stucco = b.pick([P.stucco, tint(P.stucco, -0.03), P.limestone]);
    const marble = P.marble;
    const roofC = b.pick([P.tinRoof, tint(P.tinRoof, -0.04)]);
    const door = b.pick([P.doorBlack, P.oakDark, P.doorGreen]);
    const shutter = P.shutterGreen;

    const plat = 0.9; // the stylobate
    const colH = 8.4;
    const top = plat + colH; // underside of the entablature
    const entH = 1.9;
    const X = 7.25; // column centre lines
    const zF = 11.2; // front row
    const zB = -3.2; // last column on the sides
    const sx0 = -8.1;
    const sx1 = 8.1;
    const sz0 = -4.0;
    const sz1 = 12.1;

    // ---- the stylobate and its steps
    b.box(sx1 - sx0, plat, sz1 - sz0, marble, { at: [0, 0, (sz0 + sz1) / 2] });
    b.stairs(8.0, plat, 1.5, 5, marble, { at: [0, 0, sz1 + 0.75] });

    // ---- the house behind the columns: two storeys, stuccoed and scored
    const cx = 6.0;
    const cz0 = -4.0;
    const cz1 = 9.1;
    const czc = (cz0 + cz1) / 2;
    b.box(2 * cx, top + entH - plat, cz1 - cz0, stucco, { at: [0, plat, czc] });
    const g1 = plat + 0.15;
    const g2 = plat + 4.6;
    const scoring = (w: number, y0: number, h: number) => {
      // the scored joints of the stucco, every 0.6 m
      const r: [number, number, number, number][] = [];
      for (let y = y0 + 0.6; y < y0 + h; y += 0.6) r.push([-w / 2, y - 0.015, w / 2, y + 0.015]);
      quads(b, r, 0.008, tint(stucco, -0.1));
    };
    for (const [f, at, w] of [
      ['+z', [0, 0, cz1], 2 * cx],
      ['+x', [cx, 0, czc], cz1 - cz0],
      ['-x', [-cx, 0, czc], cz1 - cz0],
    ] as const) {
      onFace(b, f as Face, at as [number, number, number], () => {
        scoring(w, plat, top - plat);
        const xs = f === '+z' ? [-3.6, -1.8, 1.8, 3.6].map((x) => x * 1.25) : linspace(4, -w / 2 + 2, w / 2 - 2);
        for (const x of xs) {
          sash(b, x, g1, 1.2, 3.3, { bars: [3, 6], frame: white, shutters: shutter, shutterKind: 'louvre' });
          sash(b, x, g2, 1.2, 2.2, { bars: [3, 4], frame: white, sill: white, shutters: shutter, shutterKind: 'louvre' });
        }
        if (f === '+z') {
          doorcase(b, 0, plat, { door, trim: white, transom: 'rect', sidelights: true, w: 1.3, h: 2.8 });
          sash(b, 0, g2, 1.2, 2.2, { bars: [3, 4], frame: white, sill: white });
        }
      });
    }

    // ---- the colonnade: six across the front, six down each side (corners shared)
    const front = linspace(6, -X, X);
    for (const x of front) b.column(0.52, colH, white, { at: [x, plat, zF], order: 'doric', segs: 12 });
    const sideZ = linspace(6, zF, zB).slice(1);
    for (const s of [-1, 1]) for (const z of sideZ) b.column(0.52, colH, white, { at: [s * X, plat, z], order: 'doric', segs: 12 });
    // a pilaster where each side colonnade meets the back of the house
    for (const s of [-1, 1]) b.box(0.9, colH, 0.3, white, { at: [s * X, plat, zB - 0.65] });

    // ---- the entablature: architrave, triglyph frieze and cornice, round three sides
    const eW = 2 * X + 1.3;
    const ez0 = zB - 0.8;
    const eD = zF + 0.65 - ez0;
    const ezc = ez0 + eD / 2;
    b.box(eW, 0.75, eD, white, { at: [0, top, ezc] });
    b.box(eW + 0.05, 0.85, eD + 0.05, tint(white, -0.02), { at: [0, top + 0.75, ezc] });
    b.box(eW + 0.7, 0.3, eD + 0.7, white, { at: [0, top + 0.75 + 0.85, ezc] });
    const glyph = tint(white, -0.14);
    const tri = (f: Face, at: [number, number, number], len: number, n: number) =>
      onFace(b, f, at, () => {
        const r: [number, number, number, number][] = [];
        for (const x of linspace(n, -len / 2 + 0.3, len / 2 - 0.3)) {
          for (const dx of [-0.13, 0, 0.13]) r.push([x + dx - 0.035, top + 0.82, x + dx + 0.035, top + 1.52]);
        }
        quads(b, r, 0.035, glyph);
        // the small drops (guttae) under each triglyph, on the architrave
        const g: [number, number, number, number][] = linspace(n, -len / 2 + 0.3, len / 2 - 0.3).map((x) => [x - 0.2, top + 0.6, x + 0.2, top + 0.72]);
        quads(b, g, 0.01, glyph);
      });
    tri('+z', [0, 0, ezc + eD / 2 + 0.03], eW, 11);
    tri('+x', [eW / 2 + 0.03, 0, ezc], eD, 11);
    tri('-x', [-eW / 2 - 0.03, 0, ezc], eD, 11);

    // ---- the roof: a low gable running back from the pediment, over the colonnade and the house
    const rY = top + entH;
    const rise = 2.7;
    b.gable(eW + 0.5, eD + 0.6, rise, roofC, { at: [0, rY, ezc + 0.2], ridge: 'z', overhang: 0.25, wall: white });
    onFace(b, '+z', [0, 0, ezc + eD / 2 + 0.55], () => {
      pediment(b, 0, rY, eW + 0.5, rise, white, 0.35, -0.3);
      b.box(eW + 1.0, 0.25, 0.4, white, { at: [0, rY - 0.05, -0.05] });
    });
    // the porch ceiling over the colonnade
    b.box(eW - 0.4, 0.12, eD - 0.4, tint(white, -0.05), { at: [0, top - 0.1, ezc] });

    // ---- the older house behind: two plain storeys with a hipped roof and chimneys
    const oz0 = -12.6;
    const oz1 = -4.0;
    const ozc = (oz0 + oz1) / 2;
    const oW = 18.0;
    const oH = 7.2;
    b.box(oW, oH, oz1 - oz0, stucco, { at: [0, 0, ozc] });
    b.hip(oW + 0.6, oz1 - oz0 + 0.6, 3.0, roofC, { at: [0, oH, ozc] });
    b.box(oW + 0.4, 0.3, oz1 - oz0 + 0.4, white, { at: [0, oH - 0.3, ozc] });
    onFace(b, '-z', [0, 0, oz0], () => {
      for (const x of linspace(7, -7.5, 7.5)) {
        if (x === 0) b.box(1.2, 2.3, 0.06, door, { at: [0, 0.3, 0.03] });
        else sash(b, x, 0.9, 1.05, 2.0, { bars: [3, 4], frame: white, sill: white, shutters: shutter, shutterKind: 'panel' });
        sash(b, x, 4.2, 1.05, 1.8, { bars: [3, 4], frame: white, sill: white });
      }
    });
    for (const s of [-1, 1] as const) {
      onFace(b, s > 0 ? '+x' : '-x', [s * oW / 2, 0, ozc], () => {
        for (const x of [-2, 2]) {
          sash(b, x, 0.9, 1.05, 2.0, { bars: [3, 4], frame: white, sill: white });
          sash(b, x, 4.2, 1.05, 1.8, { bars: [3, 4], frame: white, sill: white });
        }
      });
      onFace(b, '+z', [s * 7.55, 0, oz1], () => {
        sash(b, 0, 0.9, 1.05, 2.0, { bars: [3, 4], frame: white, sill: white });
        sash(b, 0, 4.2, 1.05, 1.8, { bars: [3, 4], frame: white, sill: white });
      });
      b.chimney(1.0, 3.6, 0.8, tint(P.brickRed, -0.05), { at: [s * 5.5, oH + 0.8, ozc] });
    }

    // ---- the grounds: a carriage sweep, urns and old trees
    b.box(16, 0.04, 0.8, P.gravel, { at: [0, 0, 13.3] });
    for (const s of [-1, 1]) {
      b.box(1.0, 0.04, 2.5, P.gravel, { at: [s * 7.5, 0, 12.2] });
      b.box(0.6, 0.9, 0.6, marble, { at: [s * 4.6, 0, 13.0] });
      b.lathe([[0.15, 0], [0.32, 0.15], [0.2, 0.32], [0.38, 0.65], [0.08, 0.72]], marble, { at: [s * 4.6, 0.9, 13.0], segs: 8 });
    }
    shadeTree(b, 9, { at: [-9.6, 0, 5.0], kind: 'round', color: P.leafDark });
    shadeTree(b, 9, { at: [9.6, 0, 1.5], kind: 'round' });
    shadeTree(b, 7, { at: [11.2, 0, -10.8], kind: 'conifer' });
  },
};
