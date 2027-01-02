import { P, car, mix, spread, tint, type BuildingDef, type Builder, type Facing } from '@ah/kit';
import { shadeTree } from '../../thin';
import { Flat, flagpole, pave, rectCollider, steps, type V3 } from './helpers';

/** The block: x -X..X, z Z0..Z1; a granite base, three storeys of limestone, an attic band. */
const X = 17;
const Z0 = -11;
const Z1 = 5;
const POD = 1.2;
const F2 = 6.6;
const F3 = 10.1;
const TOP = 13.6;
const ATTIC = 15.6;
/** The recessed middle of the front: seven bays between eight flat piers. */
const MID = 10.4;
const RECESS = 0.7;
const PIERS = spread(8, -MID, MID);
const STEP_Z = Z1 + 4.6;

/** A stylised eagle with raised, squared-off wings, in the manner of the 1930s, facing local +Z. */
function eagle(b: Builder, at: V3, s: number, color: number, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.box(0.7 * s, 0.25 * s, 0.5 * s, color, { jitter: false });
    b.extrude([[-0.22, 0], [0.22, 0], [0.18, 0.9], [0.1, 1.15], [-0.1, 1.15], [-0.18, 0.9]].map(([x, y]) => [x * s, y * s] as [number, number]), 0.38 * s, color, { at: [0, 0.25 * s, 0], jitter: false });
    b.box(0.2 * s, 0.24 * s, 0.32 * s, color, { at: [0, 1.38 * s, 0.08 * s], jitter: false });
    b.extrude([[0, 0], [0.1, 0.06], [0, 0.12]].map(([x, y]) => [x * s, y * s] as [number, number]), 0.1 * s, color, { at: [0, 1.45 * s, 0.24 * s], rotY: -Math.PI / 2, jitter: false });
    for (const k of [-1, 1]) {
      // each wing a stack of straight feathers, stepping up and out
      b.extrude(
        [[0.12, 0.45], [0.7, 0.55], [1.25, 0.8], [1.4, 1.1], [1.15, 1.08], [1.25, 1.35], [0.95, 1.32], [1.0, 1.58], [0.66, 1.5], [0.2, 1.15]].map(([x, y]) => [k * x * s, y * s] as [number, number]),
        0.2 * s,
        color,
        { at: [0, 0.25 * s, -0.05 * s], jitter: false },
      );
    }
  });
}

export const federalBuilding: BuildingDef = {
  id: 'federal-building',
  name: 'United States Post Office and Courthouse',
  style: 'Stripped Classical (PWA Moderne)',
  date: '1934',
  summary:
    'In the Depression almost nobody builds but the federal government, which spends on public works to make jobs. The Treasury’s architects put up new post offices in hundreds of towns, and in cities where the federal courts sat, a courtroom over the post office. ' +
    'The style is classicism with the ornament stripped away: the rhythm of a colonnade is kept, but the columns have become flat fluted piers with no capitals or bases, and the pediment has gone. ' +
    'Decoration is concentrated where it can be afforded: bronze doors and window grilles, eagles, and lettering cut into the stone. Inside, the public lobby often had a mural of local history, painted under the Treasury’s art programme (the Section of Painting and Sculpture, later the Section of Fine Arts, set up in October 1934).',
  materials: ['Indiana limestone', 'granite base and steps', 'bronze doors, grilles and spandrel panels', 'steel frame', 'terrazzo and marble inside'],
  lookFor: [
    { label: 'Fluted piers', note: 'Flat pillars with vertical grooves but no capitals or bases: a colonnade reduced to its rhythm.', at: [PIERS[2], 9, Z1 - RECESS + 0.5] },
    { label: 'Bronze spandrel panels', note: 'Cast bronze panels fill the wall between the windows of one floor and the next, so each bay reads as one tall opening.', at: [(PIERS[4] + PIERS[5]) / 2, F3 - 0.5, Z1 - RECESS + 0.2] },
    { label: 'Eagles', note: 'Stylised eagles with squared-off wings, the emblem of the federal government, guard the steps and stand over the door.', at: [-MID - 1.2, POD + 2.1, STEP_Z - 1.4] },
    { label: 'Lettering in the attic', note: 'The name of the building is cut into the stone band along the top, where an older building would have had a carved frieze.', at: [4, TOP + 1.1, Z1 + 0.2] },
    { label: 'Bronze doors', note: 'Three tall doors of bronze and glass at the top of the steps lead into the post office lobby.', at: [0, POD + 2.2, Z1 - RECESS + 0.2] },
  ],
  influences: ['art-deco'],
  build(b) {
    const stone = tint(P.indianaLimestone, b.range(-0.015, 0.015));
    const line = tint(stone, -0.1);
    const gran = mix(P.granite, P.concreteDark, 0.2);
    const bronze = tint(P.bronze, -0.04);
    const f = new Flat(b);
    const W = X * 2;
    const D = Z1 - Z0;
    const zc = (Z0 + Z1) / 2;

    // ---------------------------------------------------------- grounds
    pave(b, -21.8, 21.8, Z1, 21.8, mix(P.paving, P.concrete, 0.3), 0, 0.05);
    for (const s of [-1, 1]) pave(b, s * 14.5 - 5.5, s * 14.5 + 5.5, Z1 + 2, 19, tint(P.grass, 0.02), 0, 0.08);
    for (const s of [-1, 1]) shadeTree(b, 7, { kind: 'round', at: [s * 15, 0, 14] });
    flagpole(b, [-7.5, 0, 14], 14, { w: 2.8, h: 1.6 });
    b.box(1.6, 0.5, 1.6, gran, { at: [-7.5, 0, 14] });

    // ---------------------------------------------------------- the block, with its middle set back
    b.box(W + 0.3, POD, D + 0.3, gran, { at: [0, 0, zc] });
    b.box(W, TOP - POD, D - RECESS, stone, { at: [0, POD, zc - RECESS / 2] });
    for (const s of [-1, 1]) b.box(X - MID - 0.6, TOP - POD, RECESS + 0.01, stone, { at: [s * (X + MID + 0.6) / 2, POD, Z1 - RECESS / 2] });
    // the attic band and a thin cornice: no projecting entablature
    b.box(W + 0.1, ATTIC - TOP, D + 0.1, stone, { at: [0, TOP, zc] });
    b.box(W + 0.5, 0.35, D + 0.5, stone, { at: [0, TOP - 0.35, zc], jitter: false });
    b.box(W + 0.3, 0.25, D + 0.3, stone, { at: [0, ATTIC - 0.25, zc], jitter: false });
    b.box(W - 0.6, 0.2, D - 0.6, P.concreteDark, { at: [0, ATTIC - 0.1, zc], jitter: false });
    // the lettering, as a row of incised marks, spaced in words
    const words = [6, 6, 4, 6, 3, 5, 5];
    const total = words.reduce((a, n) => a + n, 0) + words.length - 1;
    let u = -total * 0.29;
    for (const n of words) {
      for (let i = 0; i < n; i++) {
        f.rect(tint(line, -0.12), [0, TOP + 0.55, Z1 + 0.05], '+z', u + 0.29, 0, 0.3, 0.55, 0.02);
        u += 0.58;
      }
      u += 0.58;
    }

    // fluted piers between the bays of the recessed middle
    for (const x of PIERS) {
      b.box(1.1, TOP - POD - 0.35, RECESS - 0.05, stone, { at: [x, POD, Z1 - RECESS / 2 - 0.02] });
      for (const k of [-0.33, 0, 0.33]) f.rect(line, [x, POD, Z1 - 0.07], '+z', k, 0.3, 0.12, TOP - POD - 0.9, 0.04);
    }
    // the bays: tall steel windows with bronze spandrels; the middle three are doors below
    const bayW = (PIERS[1] - PIERS[0]) - 1.1;
    const fz = Z1 - RECESS;
    for (let i = 0; i < 7; i++) {
      const x = (PIERS[i] + PIERS[i + 1]) / 2;
      const at: V3 = [x, 0, fz];
      if (i >= 2 && i <= 4) {
        f.rect(bronze, at, '+z', 0, POD, bayW - 0.2, 3.6, 0.04);
        f.rect(P.glassDark, at, '+z', 0, POD + 0.1, bayW - 0.9, 3.0, 0.06);
        f.rect(bronze, at, '+z', 0, POD + 0.1, 0.08, 3.0, 0.08);
        // the grille over the door
        f.rect(bronze, at, '+z', 0, POD + 3.8, bayW - 0.2, 1.5, 0.04);
        for (const k of spread(5, -(bayW - 0.6) / 2, (bayW - 0.6) / 2)) f.rect(tint(bronze, -0.15), at, '+z', k, POD + 3.9, 0.06, 1.3, 0.06);
      } else {
        f.rect(bronze, at, '+z', 0, POD + 0.9, bayW - 0.2, 4.4, 0.03);
        f.rect(P.glassDark, at, '+z', 0, POD + 1.0, bayW - 0.4, 4.2, 0.05);
        for (const k of [1.4, 2.8]) f.rect(bronze, at, '+z', 0, POD + 1.0 + k, bayW - 0.4, 0.06, 0.07);
      }
      f.rect(bronze, at, '+z', 0, F2 - 0.3, bayW - 0.2, 1.0, 0.03); // spandrel
      f.rect(P.glassDark, at, '+z', 0, F2 + 0.7, bayW - 0.4, 2.5, 0.05);
      f.rect(bronze, at, '+z', 0, F3 - 0.4, bayW - 0.2, 1.0, 0.03); // spandrel
      f.rect(P.glassDark, at, '+z', 0, F3 + 0.6, bayW - 0.4, 2.6, 0.05);
      for (const v of [F2 + 1.5, F3 + 1.5]) f.rect(bronze, at, '+z', 0, v, bayW - 0.4, 0.06, 0.07);
    }
    // the solid end bays: one window to a floor, framed in a flat band
    const plain = (at: V3, fc: Facing) => {
      f.rect(P.glassDark, at, fc, 0, POD + 1.3, 1.6, 3.2, 0.05);
      f.rect(P.glassDark, at, fc, 0, F2 + 0.8, 1.6, 2.4, 0.05);
      f.rect(P.glassDark, at, fc, 0, F3 + 0.7, 1.6, 2.4, 0.05);
      f.rect(line, at, fc, 0, F2 - 0.15, 1.6, 0.5, 0.04);
      f.rect(line, at, fc, 0, F3 - 0.15, 1.6, 0.5, 0.04);
    };
    for (const s of [-1, 1]) {
      plain([s * (X + MID + 0.6) / 2, 0, Z1], '+z');
      for (const z of spread(4, Z0 + 2.2, Z1 - 2.2)) plain([s * X, 0, z], s > 0 ? '+x' : '-x');
    }
    for (const x of spread(9, -X + 2, X - 2)) plain([x, 0, Z0], '-z');
    eagle(b, [0, ATTIC, Z1 - 0.3], 1.7, stone);

    // ---------------------------------------------------------- steps, eagles on pedestals
    const sw = MID * 2 - 1;
    steps(b, sw, POD, STEP_Z - Z1, 6, gran, [0, 0, (Z1 + STEP_Z) / 2]);
    b.box(MID * 2 + 1, POD, RECESS + 0.02, gran, { at: [0, 0, Z1 - RECESS / 2] });
    b.deck(MID * 2, RECESS, POD, { at: [0, 0, Z1 - RECESS / 2] });
    for (const s of [-1, 1]) {
      const px = s * (MID + 1.2);
      b.box(1.8, POD + 1.6, STEP_Z - Z1, stone, { at: [px, 0, (Z1 + STEP_Z) / 2] });
      b.box(2.0, 0.25, 2.0, stone, { at: [px, POD + 1.6, STEP_Z - 1.4] });
      eagle(b, [px, POD + 1.85, STEP_Z - 1.4], 1.3, bronze);
      b.collider(1.8, STEP_Z - Z1, { at: [px, 0, (Z1 + STEP_Z) / 2] });
    }

    // ---------------------------------------------------------- the mail dock at the back
    b.box(14, 1.1, 3.0, P.concrete, { at: [0, 0, Z0 - 1.5] });
    b.box(15, 0.25, 4.2, tint(stone, -0.04), { at: [0, 4.2, Z0 - 2.1] });
    for (const x of [-7, 7]) b.box(0.25, 4.2, 0.25, P.steel, { at: [x, 0, Z0 - 4.0] });
    for (const x of [-4.5, 0, 4.5]) f.rect(P.steel, [x, 0, Z0], '-z', 0, 1.1, 2.8, 2.7, 0.04);
    car(b, 'thirties', 0x3b4a3a, [9.5, 0, Z0 - 5], Math.PI / 2);
    f.flush();

    // ---------------------------------------------------------- colliders
    rectCollider(b, -X - 0.2, X + 0.2, Z0 - 0.2, Z1 - RECESS);
    for (const s of [-1, 1]) rectCollider(b, s > 0 ? MID + 0.5 : -X - 0.2, s > 0 ? X + 0.2 : -MID - 0.5, Z1 - RECESS, Z1 + 0.2);
    for (const x of PIERS) b.collider(1.1, RECESS, { at: [x, 0, Z1 - RECESS / 2] });
    b.collider(14, 3.0, { at: [0, 0, Z0 - 1.5] });
    b.collider(1.6, 1.6, { at: [-7.5, 0, 14] });
    b.collider(4.4, 1.8, { at: [9.5, 0, Z0 - 5] });
  },
};
