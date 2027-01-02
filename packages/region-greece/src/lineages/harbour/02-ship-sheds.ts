import { P, mix, tint, trireme, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, SHADE, boxes, people, type Bx } from './shared';

/** From one line of columns to the next. */
const BAY = 6.5;
const W = BAY * 2;
const BACK = -19;
const FRONT = 19;
/** The slip falls from 1 m above the ground at the back to 1.9 m below it at the front, one in thirteen. */
const slip = (z: number) => 1 - ((z - BACK) * 2.9) / (FRONT - BACK);
const TILT = Math.atan(2.9 / 38);
const EAVE = 6.2;
const RISE = 2.7;

export const shipSheds: BuildingDef = {
  id: 'ship-sheds',
  name: 'Sheds for warships',
  style: 'Classical Greek naval building',
  date: 'about 480 BC',
  summary:
    'A warship was built light, and it rotted and grew heavy if it lay in the water. So it was hauled out, stern first, on a stone slip under a roof. ' +
    'Four slips lie side by side here, with lines of plain columns between them and one tiled gable over each pair. ' +
    'Xenophon mentions the roofs of the ship sheds at Lechaion, the harbour of Corinth, in the fighting of 392 BC. No remains of them have been identified, so the form is taken from Zea, a harbour of Athens at Piraeus. ' +
    'Thucydides passes on a report that the first triremes in Greece were built at Corinth.',
  materials: ['poros limestone', 'timber roof', 'fired clay tiles', 'grease on the slips'],
  modelledOn:
    'The ship sheds at Zea, Piraeus (Zea Harbour Project), for the lines of columns about 6.5 m apart. The length of 38 m is set by one ship; sheds at Zea in the fourth century BC reached nearly 89 m and are thought to have held two, end to end. The height, the walls and the tiles are assumed',
  lookFor: [
    { label: 'Slip', note: 'A long ramp of stone running down into the water. Greased timbers laid on it are assumed, to help a crew drag the ship up.', at: [-3.25, 0.5, 4] },
    { label: 'Rows of columns', note: 'Plain shafts without flutes carry the roof and leave each ship just enough room. Taller rows stand under the ridges and lower ones under the gutter.', at: [0, 4, 17.6] },
    { label: 'Ram', note: 'A bronze casing at the waterline, made to break the side of another ship. It was the main weapon of a trireme.', at: [3.25, 0.4, 18] },
    { label: 'Trireme', note: 'About 37 m long, with some 170 rowers on three levels. No wreck of one is known: the model follows the reconstruction Olympias of 1987.', at: [3.25, 3.4, 8] },
    { label: 'One roof to two ships', note: 'Each gable spans a pair of slips, with its ridge over the row of columns between them.', at: [-6.5, 9.1, 18.9] },
  ],
  build(b) {
    b.collider(28, 0.9, { at: [0, 0, BACK + 0.4] });
    b.sym((s) => b.collider(0.8, 38, { at: [s * (W + 0.4), 0, 0] }));
    // the ground falls with the slips; the water comes in to about z = 10
    b.dig([[-14.4, -6], [14.4, -6], [14.4, 20], [-14.4, 20]], 3.1, { slope: 26, color: mix(P.sand, P.water, 0.35), open: [1, 2, 3] });
    new Mesh().quad([-14.4, -1.15, 20], [14.4, -1.15, 20], [14.4, -1.15, 9.4], [-14.4, -1.15, 9.4]).add(b, 0x5f9bb0, { mat: 'glass' });

    const stone = P.porosStone, wood = tint(P.pine, -0.08);
    // ---- the slips, and between them the low walls on which the columns stand
    const ramp = (m: Mesh, x0: number, x1: number, up: number) => {
      const a = slip(BACK) + up, c = slip(FRONT) + up, y = -3.1;
      m.quad([x0, a, BACK], [x0, c, FRONT], [x1, c, FRONT], [x1, a, BACK]);
      m.quad([x0, y, FRONT], [x1, y, FRONT], [x1, c, FRONT], [x0, c, FRONT]);
      m.quad([x0, -0.1, BACK], [x0, y, FRONT], [x0, c, FRONT], [x0, a, BACK]).quad([x1, -0.1, BACK], [x1, y, FRONT], [x1, c, FRONT], [x1, a, BACK]);
    };
    const floor = new Mesh(), base = new Mesh(), keel = new Mesh();
    for (let i = 0; i < 4; i++) {
      const x = -W + BAY * (i + 0.5);
      ramp(floor, x - BAY / 2 + 0.55, x + BAY / 2 - 0.55, -0.3);
      ramp(base, x - 1.5, x + 1.5, 0);
      for (let k = 0; k < 16; k++) {
        const z = BACK + 1.2 + k * 2.3, y = slip(z);
        keel.box(x - 1.25, x + 1.25, y - 0.1, y + 0.05, z - 0.11, z + 0.11);
      }
    }
    floor.add(b, tint(P.rendzinaSoil, 0.02));
    base.add(b, tint(stone, -0.02));
    keel.add(b, tint(P.oak, -0.05));
    const sill = new Mesh();
    for (const x of [-BAY, 0, BAY]) ramp(sill, x - 0.55, x + 0.55, 0.02);
    sill.add(b, tint(stone, 0.04));

    // ---- columns: the rows under the ridges are taller
    const shafts = new Mesh(), caps = new Mesh();
    for (const x of [-BAY, 0, BAY]) {
      const head = x === 0 ? EAVE - 0.25 : EAVE + RISE - 0.75;
      for (let k = 0; k < 11; k++) {
        const z = FRONT - 0.7 - k * 3.6, y = slip(z);
        shafts.turn([[0.36, y - 0.1], [0.29, head - 0.35]], 8, x, z);
        caps.box(x - 0.42, x + 0.42, head - 0.35, head, z - 0.42, z + 0.42, true);
      }
      boxes(b, [[x, head, 0, 0.44, 0.42, 37.8]], wood, true);
    }
    shafts.add(b, tint(stone, 0.05));
    caps.add(b, tint(stone, 0.09));

    // ---- the side and back walls
    b.sym((s) => {
      const m = new Mesh(), x0 = s > 0 ? W : -W - 0.7, x1 = x0 + 0.7;
      m.box(x0, x1, -3.1, EAVE, BACK, FRONT);
      m.add(b, tint(P.stucco, -0.05));
      b.ashlar(37.9, 1.6, 0, stone, { at: [s * (W + 0.71), 0, 0], facing: s > 0 ? '+x' : '-x', manner: 'block', course: 0.8, stone: 1.9 });
    });
    b.box(27.4, EAVE, 0.7, tint(P.stucco, -0.05), { at: [0, 0, BACK - 0.35], ...Q });
    b.ashlar(27.4, 1.6, 0, stone, { at: [0, 0, BACK - 0.71], facing: '-z', manner: 'block', course: 0.8, stone: 1.9 });
    b.panel(1.5, 2.5, SHADE, { at: [-3.25, 0, BACK - 0.72], facing: '-z', glow: false });
    b.panel(1.2, 2.3, tint(P.oak, -0.04), { at: [-3.25, 0, BACK - 0.76], facing: '-z' });

    // ---- the roofs: opened, the right-hand one keeps only its frame
    const roof = (x: number, whole: boolean) => {
      if (whole) b.tileRoof(W + (x > 0 ? 0.5 : 0.5), 38.6, RISE, P.corinthTile, { at: [x, EAVE, -0.1], ridge: 'z', overhang: 0.2, wall: false, rows: 60 });
      const m = new Mesh();
      // the gable at the back is a wall, the one at the front is boarded above the tie beam
      for (const z of whole ? [BACK - 0.5, FRONT - 0.25] : [BACK - 0.5]) m.tri([x - W / 2, EAVE, z], [x + W / 2, EAVE, z], [x, EAVE + RISE, z]);
      m.add(b, z0(whole));
      for (let k = 0; k < 11; k++) {
        const z = FRONT - 0.7 - k * 3.6;
        b.box(W, 0.26, 0.24, wood, { at: [x, EAVE - 0.26, z], ...Q });
        if (!whole) b.sym((s) => b.beam([x + s * (W / 2), EAVE + 0.05, z], [x, EAVE + RISE, z], 0.2, 0.24, wood, Q));
      }
    };
    const z0 = (_: boolean) => tint(P.stucco, -0.08);
    roof(-BAY, true);
    roof(BAY, !b.cutaway);

    // ---- one ship at home, hauled up stern first
    b.group({ at: [BAY / 2, slip(0) + 0.06, 0], rot: [TILT, 0, 0] }, () => {
      b.loose(() => { trireme(b, [0, 0, -0.3], 0, { slip: true }); });
      // props under her bilges
      b.loose(() => { for (const z of [-9, -3, 3, 9]) b.sym((s) => b.beam([s * 2.1, 0, z], [s * 1.62, 1.25, z], 0.16, 0.16, P.oak, Q)); });
    });
    // gear in the empty slips: a windlass at the head of each, oars and a mast along the wall
    const at = (x: number, z: number): Vec3 => [x, slip(z) - 0.28, z];
    for (const x of [-9.75, -3.25]) {
      const [, y] = at(x, BACK + 1.6);
      b.log(0.2, 2.6, P.oak, { at: [x, y + 0.75, BACK + 1.6], segs: 8, ...Q });
      boxes(b, [[x - 1.3, y, BACK + 1.6, 0.2, 1.2, 0.5], [x + 1.3, y, BACK + 1.6, 0.2, 1.2, 0.5]], wood);
    }
    const oars: Bx[] = [];
    for (let i = 0; i < 8; i++) oars.push([-W + 0.35 + (i % 4) * 0.1, 1.2 + Math.floor(i / 4) * 0.14, -11, 0.07, 0.07, 4.4]);
    b.loose(() => { boxes(b, oars, tint(P.pine, 0.04), true); });
    boxes(b, [[-W + 0.5, 0.2, -12.6, 0.6, 1, 0.16], [-W + 0.5, 0.2, -9.4, 0.6, 1, 0.16]], wood);
    people(b, [[-3.9, at(0, 5)[1], 5, P.linenSail], [-2.6, at(0, 6.4)[1], 6.4, 0xb98d5e], [-9.6, at(0, -12)[1], -12, 0x9c5a44], [0.2, slip(12) + 0.04, 11.4, P.linenSail]]);
  },
};
