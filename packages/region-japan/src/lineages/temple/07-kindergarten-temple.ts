import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HALL, HALL_ROOF_Y, parish } from './parish';
import { Tri, onSide, slab } from './shared';

const KG = { x: -17.6, z: 11.6, w: 8.8, d: 14.4 };
const OSS = { x: 18.4, z: -26 };
const MEET = { x: 18.1, z: -2.6, w: 8.6, d: 9.4 };

/** A row of aluminium sash windows on a face (local frame of `onSide`): dark panes with bright frames. */
function sashes(b: Builder, x0: number, x1: number, y: number, h: number, n: number): void {
  const F = new Tri();
  const w = (x1 - x0) / n;
  F.quad([x0 - 0.06, y - 0.06, 0.05], [x1 + 0.06, y - 0.06, 0.05], [x1 + 0.06, y + h + 0.06, 0.05], [x0 - 0.06, y + h + 0.06, 0.05]);
  b.panel(x1 - x0 - 0.06, h, P.windowDark, { at: [(x0 + x1) / 2, y, 0.03], facing: '+z', depth: 0.05 });
  for (let i = 0; i < 2 * n - 1; i++) {
    const k = i % 2 ? 0.04 : 0.02;
    F.quad([x0 + ((i + 1) * w) / 2 - k, y, 0.09], [x0 + ((i + 1) * w) / 2 + k, y, 0.09], [x0 + ((i + 1) * w) / 2 + k, y + h, 0.09], [x0 + ((i + 1) * w) / 2 - k, y + h, 0.09]);
  }
  F.put(b, P.aluminium);
}

export const kindergartenTemple: BuildingDef = {
  id: 'kindergarten-temple',
  name: 'Parish temple with a kindergarten',
  style: 'Edo temple with postwar concrete',
  date: 'c. 1968',
  summary:
    'The same temple, earning its living in a new way. Land reform after the war took the fields that many temples let, and fewer families can keep a priest on offerings alone, so the forecourt has a kindergarten, one of thousands run by temples. ' +
    'It is built like any school of the high-growth years, in painted concrete with steel windows, and has taken the place of the priests’ garden. ' +
    'A concrete ossuary holds the ashes of families with no plot in the graveyard, a plain hall with aluminium windows serves funerals and meetings, and cars stand where the parish once walked in. ' +
    'The old hall, gate, towers and house stay as they were.',
  materials: ['timber and tile of the old hall', 'reinforced concrete', 'aluminium windows', 'sheet metal roofing', 'asphalt'],
  modelledOn: 'No one temple: a kindergarten in the forecourt, an ossuary and a parking place are found at town temples all over Japan. The older buildings are those of the stage before, after Daitsu-ji at Nagahama.',
  lookFor: [
    { label: 'Kindergarten', note: 'Two storeys of reinforced concrete with bright panels, an outside stair and a balcony, facing the playground.', at: [KG.x + KG.w / 2 + 1.3, 4.4, KG.z + 1] },
    { label: 'Playground', note: 'A slide, swings, a climbing frame and a sandpit in front of the hall.', at: [-8.4, 1.6, 9.2] },
    { label: 'Ossuary (nokotsudo)', note: 'A concrete building with shelves for urns: cremation became usual in the twentieth century, and ashes need little room.', at: [OSS.x, 3.0, OSS.z + 3.4] },
    { label: 'Meeting hall', note: 'Mortar walls, a sheet metal roof and wide aluminium windows, for funerals, classes and the women’s association.', at: [MEET.x - MEET.w / 2 - 0.2, 2.0, MEET.z + 1.5] },
    { label: 'The great hall, unchanged', note: 'Behind the new buildings stands the hall of about 1652, still the largest roof in the quarter.', at: [4, HALL_ROOF_Y + 2.9, HALL.z + 4.6] },
  ],
  revisions: [
    { year: 2010, note: 'The great hall has been re-tiled, and new timber panels close some of its bays to stiffen it against earthquakes. Old halls depend on heavy roofs and few walls, and since the Kobe earthquake of 1995 many have been strengthened.' },
  ],
  build(b) {
    parish(b, { bigGate: true, bell: 'new', retiled: b.since(2010), modern: true });

    // ---- the forecourt: beaten sand for the playground, asphalt for the cars
    b.box(8.2, 0.05, 15.6, P.sand, { at: [-8.9, 0, 12.4] });
    b.box(9.4, 0.05, 11.0, P.tarmac, { at: [9.2, 0, 11.4] });
    const L = new Tri();
    for (const x of [5.3, 8.0, 10.7, 13.4]) L.box(x - 0.05, x + 0.05, 0.05, 0.062, 7.2, 12.0);
    L.put(b, P.white);
    car(b, 'sixties', P.white, [6.65, 0.05, 9.4], Math.PI);
    car(b, 'sixties', mix(P.totanBlue, P.white, 0.25), [12.05, 0.05, 9.4], Math.PI);

    // ---- the kindergarten: two storeys, the classrooms opening on a balcony towards the playground
    b.group({ at: [KG.x, 0, KG.z] }, () => {
      const { w, d } = KG, h = 3.15;
      b.box(w, 2 * h, d, P.danchiCream);
      b.box(w + 0.3, 0.3, d + 0.3, P.concreteWhite, { at: [0, 2 * h, 0] });
      b.box(w - 0.5, 0.05, d - 0.5, P.concreteDark, { at: [0, 2 * h + 0.3, 0] });
      b.box(2.4, 1.6, 2.4, P.concreteWhite, { at: [-2, 2 * h + 0.3, -4] });
      // the balcony, its solid parapet painted in blocks of colour
      b.box(1.7, 0.18, d, P.concrete, { at: [w / 2 + 0.85, h - 0.18, 0] });
      const cols = [P.cladYellow, P.cladBlue, P.postRed, P.cladGreen];
      for (let i = 0; i < 4; i++) {
        const z = d / 2 - (i + 0.5) * (d / 4);
        b.box(0.12, 0.95, d / 4 - 0.12, cols[i], { at: [w / 2 + 1.64, h, z] });
        b.box(0.22, h - 0.18, 0.22, P.concreteWhite, { at: [w / 2 + 1.5, 0, z + d / 8 - 0.15] });
      }
      b.box(1.9, 0.14, d + 0.2, P.concreteWhite, { at: [w / 2 + 0.95, 2 * h - 0.05, 0] });
      onSide(b, '+x', w, d, () => {
        for (const y of [0, h]) for (let i = 0; i < 4; i++) {
          const c = -d / 2 + (i + 0.5) * (d / 4);
          sashes(b, c - 1.55, c + 0.55, y + 0.95, 1.45, 2);
          slab(b, c + 1.2, y + 0.05, 0.85, 2.1, 0.06, cols[(i + (y ? 2 : 0)) % 4]);
        }
      });
      onSide(b, '-x', w, d, () => {
        for (const y of [0, h]) for (const c of [-3.6, 3.6]) sashes(b, c - 2.6, c + 2.6, y + 1.2, 1.1, 4);
      });
      for (const s of ['+z', '-z'] as const) onSide(b, s, w, d, () => {
        for (const y of [0, h]) sashes(b, -2.6, 0.6, y + 1.1, 1.2, 3);
        if (s === '+z') for (const [x, y, c] of [[2.6, 4.5, P.postRed], [3.2, 3.6, P.cladYellow], [2.0, 3.5, P.cladBlue]] as const) b.panel(0.8, 0.8, c, { at: [x, y, 0], facing: '+z', shape: 'circle' });
      });
      // the outside stair at the hall end
      b.stairs(1.4, h, 4.4, 9, P.concrete, { at: [w / 2 - 1.0, 0, -d / 2 - 0.75], rotY: -Math.PI / 2 });
      b.box(1.0, 0.18, 1.5, P.concrete, { at: [w / 2 + 1.2, h - 0.18, -d / 2 - 0.75] });
    });
    b.collider(KG.w, KG.d, { at: [KG.x, 0, KG.z] });

    // ---- the playground
    // a slide
    b.group({ at: [-8.6, 0.05, 8.6] }, () => {
      const T = new Tri();
      for (const x of [-0.3, 0.3]) for (const z of [-1.5, -0.8]) T.box(x - 0.04, x + 0.04, 0, 1.6, z - 0.04, z + 0.04, false);
      for (let i = 0; i < 5; i++) T.box(-0.3, 0.3, 0.25 + i * 0.28, 0.31 + i * 0.28, -1.56 - (4 - i) * 0.1, -1.46 - (4 - i) * 0.1);
      T.put(b, P.postRed);
      b.box(0.7, 0.08, 0.8, P.cladBlue, { at: [0, 1.55, -1.15] });
      b.beam([0, 1.58, -0.75], [0, 0.3, 1.6], 0.6, 0.06, P.steel);
      b.sym((s) => b.beam([s * 0.32, 1.7, -0.75], [s * 0.32, 0.42, 1.6], 0.06, 0.2, P.cladBlue));
    });
    // swings
    b.group({ at: [-9.4, 0.05, 17.4] }, () => {
      for (const x of [-1.7, 1.7]) for (const s of [1, -1]) b.beam([x, 0, s * 0.8], [x, 2.2, 0], 0.08, 0.08, P.cladYellow);
      b.box(3.6, 0.09, 0.09, P.cladYellow, { at: [0, 2.16, 0] });
      for (const x of [-0.75, 0.75]) {
        for (const s of [1, -1]) b.box(0.03, 1.75, 0.03, P.steel, { at: [x + s * 0.2, 0.45, 0] });
        b.box(0.5, 0.05, 0.22, P.oak, { at: [x, 0.42, 0] });
      }
    });
    // a climbing frame of steel bars, and a sandpit
    const J = new Tri();
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
      const u = -6.9 + i * 0.9, v = 12.0 + k * 0.9, t = 0.025;
      J.box(u - t, u + t, 0, 1.8, v - t, v + t, false);
      if (i === 0) for (const y of [0.6, 1.2, 1.8]) J.box(-6.9, -5.1, y - t, y + t, v - t, v + t);
      if (k === 0) for (const y of [0.6, 1.2, 1.8]) J.box(u - t, u + t, y - t, y + t, 12.0, 13.8);
    }
    J.put(b, P.cladBlue);
    b.box(2.8, 0.3, 2.6, P.concrete, { at: [-10.6, 0, 13.2] });
    b.box(2.4, 0.06, 2.2, tint(P.sand, 0.05), { at: [-10.6, 0.26, 13.2] });
    // a low painted fence between the playground and the way to the hall
    const R = new Tri();
    for (let i = 0; i < 22; i++) {
      const z = 5.1 + i * 0.72;
      R.quad([-4.56, 0, z + 0.2], [-4.56, 0, z], [-4.56, 0.95, z], [-4.56, 0.95, z + 0.2]);
      R.quad([-4.58, 0, z], [-4.58, 0, z + 0.2], [-4.58, 0.95, z + 0.2], [-4.58, 0.95, z]);
    }
    R.put(b, P.white);
    for (const y of [0.3, 0.72]) b.box(0.06, 0.09, 15.5, P.white, { at: [-4.52, y, 12.75] });

    // ---- the meeting hall under sheet metal
    b.group({ at: [MEET.x, 0, MEET.z] }, () => {
      const { w, d } = MEET, h = 3.0;
      b.box(w + 0.1, 0.3, d + 0.1, P.concrete);
      b.box(w, h - 0.3, d, P.mortarGrey, { at: [0, 0.3, 0] });
      b.gable(w, d, 1.35, P.totanBlue, { at: [0, h, 0], ridge: 'z', overhang: 0.5, thick: 0.1, wall: P.mortarGrey });
      onSide(b, '-x', w, d, () => sashes(b, -4.0, 1.2, 0.55, 1.85, 4));
      onSide(b, '-x', w, d, () => sashes(b, 2.0, 3.8, 0.32, 2.1, 2));
      onSide(b, '+x', w, d, () => sashes(b, -3.5, 3.5, 1.1, 1.1, 4));
      for (const s of ['+z', '-z'] as const) onSide(b, s, w, d, () => sashes(b, -1.6, 1.6, 1.1, 1.2, 2));
      b.box(1.2, 0.1, 2.8, P.aluminium, { at: [-w / 2 - 0.6, 2.62, -2.9] });
      b.box(1.0, 0.18, 2.4, P.concrete, { at: [-w / 2 - 0.5, 0, -2.9] });
    });
    b.collider(MEET.w, MEET.d, { at: [MEET.x, 0, MEET.z] });

    // ---- the ossuary: a concrete box under a thin curved concrete roof with a ball on top
    b.group({ at: [OSS.x, 0, OSS.z] }, () => {
      b.box(6.8, 0.5, 6.8, P.concrete);
      b.box(4.8, 3.2, 4.8, P.concreteWhite, { at: [0, 0.5, 0] });
      for (const x of [2.3, -2.3]) for (const z of [2.3, -2.3]) b.box(0.4, 3.3, 0.4, P.concrete, { at: [x, 0.5, z] });
      b.curvedRoof(4.8, 4.8, 1.5, P.concrete, { at: [0, 3.9, 0], form: 'pyramid', overhang: 0.95, drop: 0.2, sag: 0.3, upturn: 0.12, sweep: 1, horn: 0, segs: 2, thick: 0.22, hips: false, finial: 0 });
      b.cyl(0.3, 0.35, P.concrete, { at: [0, 5.45, 0], segs: 8 });
      b.sphere(0.34, P.gold, { at: [0, 6.0, 0], segs: 7 });
      onSide(b, '+z', 4.8, 4.8, () => {
        slab(b, 0, 0.5, 1.7, 2.3, 0.08, P.steel);
        for (const s of [-1, 1]) slab(b, s * 0.41, 0.56, 0.74, 2.16, 0.11, mix(P.bronze, P.copperGreen, 0.2));
      });
      for (const s of ['+x', '-x'] as const) onSide(b, s, 4.8, 4.8, () => [-1.1, 0, 1.1].forEach((x) => slab(b, x, 1.0, 0.25, 2.0, 0.04, P.glassDark)));
      b.box(2.4, 0.25, 0.8, P.concrete, { at: [0, 0, 3.75] });
    });
    b.collider(4.8, 4.8, { at: [OSS.x, 0, OSS.z] });

    lamp(b, 'modern', [4.1, 0, 18.6], -Math.PI / 2);
  },
};
