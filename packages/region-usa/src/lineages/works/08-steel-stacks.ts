import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { lin } from './shared';
import { SW, steelWorks } from './06-blast-furnaces';

/** A floodlight on a short stand, its coloured lens tilted up at the furnace. */
function floodlight(b: Builder, x: number, y: number, z: number, aim: number, lens: number) {
  b.group({ at: [x, y, z], rotY: aim }, () => {
    b.box(0.3, 0.6, 0.3, P.castIron, { jitter: false });
    b.group({ at: [0, 0.6, 0], rot: [-0.7, 0, 0] }, () => {
      b.box(0.9, 0.6, 0.5, P.castIron, { jitter: false });
      b.box(0.75, 0.48, 0.06, lens, { at: [0, 0.06, 0.26], jitter: false });
    });
  });
}

/** The arts centre: a steel-framed box whose whole north wall is glass, facing the furnaces. */
function artsCentre(b: Builder) {
  const x0 = 10.0;
  const x1 = 29.6;
  const z0 = 4.6;
  const z1 = 17.6;
  const H = 14.6;
  const w = x1 - x0;
  const d = z1 - z0;
  const mx = (x0 + x1) / 2;
  const mz = (z0 + z1) / 2;
  const clad = P.cladGrey;
  const frame = P.castIron;
  // the body, clad in dark metal panels, and the glass north wall in front of it
  b.box(w, H, d - 0.4, clad, { at: [mx, 0, mz + 0.2] });
  b.box(w - 0.2, H - 0.4, 0.2, P.glass, { at: [mx, 0.2, z0 + 0.1], mat: 'glass', jitter: false });
  for (const x of lin(9, x0 + 0.1, x1 - 0.1)) b.box(0.25, H, 0.4, frame, { at: [x, 0, z0 + 0.1], jitter: false });
  for (const y of [0.0, 4.9, 9.7, H - 0.5]) b.box(w, 0.4, 0.45, frame, { at: [mx, y, z0 + 0.1], jitter: false });
  // the glass returns round the north-east corner
  b.box(0.2, H - 0.4, 6.0, P.glass, { at: [x1 + 0.1, 0.2, z0 + 3.2], mat: 'glass', jitter: false });
  for (const z of lin(3, z0 + 0.3, z0 + 6.0)) b.box(0.35, H, 0.25, frame, { at: [x1 + 0.1, 0, z], jitter: false });
  // the street front: ribbon windows in the dark panels, a glazed entrance under a deep canopy
  for (const y of [5.6, 10.4]) b.box(w - 3.0, 1.8, 0.1, P.glassDark, { at: [mx + 1.0, y, z1 + 0.05], mat: 'glass', jitter: false });
  b.box(8.0, 4.2, 0.2, P.glass, { at: [mx - 4.0, 0, z1 + 0.05], mat: 'glass', jitter: false });
  for (const x of lin(5, mx - 8.0, mx)) b.box(0.15, 4.2, 0.3, frame, { at: [x, 0, z1 + 0.1], jitter: false });
  b.box(10.0, 0.4, 2.4, frame, { at: [mx - 4.0, 4.6, z1 + 1.2] });
  for (const x of [mx - 8.6, mx + 0.6]) b.box(0.2, 4.6, 0.2, frame, { at: [x, 0, z1 + 2.2], jitter: false });
  // the west side toward the trestle: panels and two tall slot windows
  for (const z of [mz - 2.5, mz + 2.5]) b.box(0.1, H - 3, 1.4, P.glassDark, { at: [x0 - 0.05, 1.5, z], mat: 'glass', jitter: false });
  // the flat roof: a parapet, a plant room set back, a rust-red band at the top of the glass
  b.box(w + 0.4, 0.8, d + 0.2, tint(clad, -0.06), { at: [mx, H, mz] });
  b.box(7.0, 2.6, 5.0, tint(clad, 0.06), { at: [mx + 3.0, H + 0.8, mz + 2.0] });
  b.box(w + 0.4, 0.9, 0.3, P.rust, { at: [mx, H - 0.9, z0 - 0.15], jitter: false });
  b.collider(w, d, { at: [mx, 0, mz] });
}

/** The outdoor stage in front of the trestle: a platform under a steel canopy cantilevered from two masts. */
function stage(b: Builder) {
  const x = -19.0;
  const z = 17.9;
  b.box(12.0, 1.2, 3.0, P.concreteDark, { at: [x, 0, z] });
  b.box(12.0, 4.0, 0.3, P.castIron, { at: [x, 1.2, z - 1.35] }); // the back wall of the stage
  for (const sx of [-1, 1]) {
    b.box(0.5, 8.0, 0.5, P.castIron, { at: [x + sx * 5.6, 0, z - 1.3] });
    b.beam([x + sx * 5.6, 8.0, z - 1.3], [x + sx * 5.6, 6.2, z + 1.7], 0.4, 0.5, P.castIron);
  }
  b.box(12.6, 0.3, 3.4, P.rust, { at: [x, 7.4, z + 0.2], rot: [0.5, 0, 0] });
  for (const xx of lin(5, x - 4.8, x + 4.8)) b.box(0.4, 0.3, 0.3, 0xf2e6c0, { at: [xx, 6.9, z + 0.6], jitter: false });
}

export const steelStacks: BuildingDef = {
  id: 'steel-stacks',
  name: 'The furnaces kept: SteelStacks',
  style: 'Industrial heritage',
  date: '2011',
  summary:
    'When the furnaces went cold in 1995 the usual course in American steel towns was to clear them. Bethlehem kept them. The stoves, pipes and cast houses were left to rust, the furnaces were made safe, and from 2011 the ground at their feet became SteelStacks, an arts campus run by the non-profit ArtsQuest. ' +
    'It has a concert and arts centre of steel and glass whose whole north wall looks onto the furnaces, an outdoor stage for free summer concerts with the furnaces behind it, and coloured lights that make them glow at night. ' +
    'A casino built on another part of the old works brought money and crowds. Nothing of the furnace is new: it is the same structure as the working plant, only rusted, lit and visited.',
  materials: ['rusting steel of the old furnaces', 'glass curtain wall', 'dark metal cladding', 'concrete', 'planting on the trestle'],
  modelledOn:
    'SteelStacks, Bethlehem: the blast furnaces of Bethlehem Steel kept as a monument, the ArtsQuest Center (Spillman Farmer Architects, 2011) with its glass wall toward them, the Levitt Pavilion stage, the lighting of the furnaces by L’Observatoire International (Hervé Descottes), and the Hoover-Mason Trestle walkway (Wallace Roberts & Todd, opened 2015). The furnace is this plot’s own of 1907; the arts centre and stage are simplified',
  lookFor: [
    { label: 'The furnace kept', note: 'The same furnace, stoves and pipes as the working plant, left to rust: nothing has been rebuilt or painted.', at: [-1.8, 20.0, 0.2] },
    { label: 'Glass wall to the furnaces', note: 'The arts centre turns its whole north side, glass from the ground to the roof, toward the furnaces.', at: [19.8, 8.0, 4.3] },
    { label: 'Outdoor stage', note: 'Free concerts are played here with the lit furnaces as the backdrop.', at: [-19.0, 4.0, 19.6] },
    { label: 'Floodlights', note: 'Coloured lights at the foot of the furnace and stoves wash the rusting steel red, blue and violet after dark.', at: [3.2, 1.2, 4.0] },
    { label: 'Trestle walkway', note: 'From 2015 the old ore trestle carries a public walkway 14 m up, with planting, beside the furnaces.', at: [-22.0, 15.2, 15.5] },
  ],
  revisions: [
    {
      year: 2015,
      note: 'The Hoover-Mason Trestle, the high railroad that brought ore to the furnaces, reopens as a public walkway with planting and a lift, looking straight into the furnaces.',
    },
  ],
  influences: ['industrial-heritage', 'preservation'],
  build(b) {
    b.box(60, 0.04, 33, tint(P.paving, -0.04), { at: [0, 0, 3.5], jitter: false });
    steelWorks(b, { monument: true });

    // ---- the arts centre, the stage, a plaza with trees
    artsCentre(b);
    stage(b);
    for (const [x, z] of [
      [14.0, 1.2],
      [25.0, 1.2],
    ]) shadeTree(b, 7, { at: [x, 0, z], kind: 'round' });
    for (const x of lin(4, 11, 28)) b.box(1.8, 0.45, 0.5, P.larch, { at: [x, 0, 2.6] }); // benches facing the furnaces

    // ---- the floodlights round the furnace and the stoves
    const { fx, fz } = SW;
    const lenses = [P.neonBlue, 0xc04ad8, P.neonRed];
    const toFurnace = (x: number, z: number) => Math.atan2(fx - x, fz - z);
    floodlight(b, 3.2, 0, 4.0, toFurnace(3.2, 4.0), lenses[0]);
    floodlight(b, -11.0, 0, 10.4, toFurnace(-11.0, 10.4), lenses[1]);
    floodlight(b, fx + 9.5, 0, fz - 7.0, toFurnace(fx + 9.5, fz - 7.0), lenses[2]);
    for (const [i, x] of SW.stoves.entries()) floodlight(b, x, 0, -3.0, Math.PI, lenses[i % 3]);
    floodlight(b, SW.dx + 4.5, 0, fz + 5.4, toFurnace(SW.dx + 4.5, fz + 5.4), lenses[0]);
    for (const [dx, dz] of [
      [-8.4, 8.4],
      [8.4, 8.4],
    ]) floodlight(b, fx + dx, SW.topY, fz + dz, Math.atan2(-dx, -dz), lenses[1]);

    // ---- 2015: the walkway on the trestle (built last, so nothing else moves)
    if (b.since(2015)) {
      const tr = SW.trestle;
      const tl = tr.x1 - tr.x0;
      const tmx = (tr.x0 + tr.x1) / 2;
      const q = { jitter: false as const };
      b.box(tl, 0.12, tr.w - 0.2, P.concreteWhite, { at: [tmx, tr.y, tr.z], ...q });
      b.box(tl - 2, 0.5, 0.9, P.hedge, { at: [tmx, tr.y + 0.1, tr.z - 1.0], ...q });
      for (const s of [-1, 1]) {
        b.box(tl, 0.08, 0.08, P.castIron, { at: [tmx, tr.y + 1.15, tr.z + s * (tr.w / 2 - 0.06)], ...q });
        b.box(tl, 0.9, 0.03, tint(P.castIron, 0.2), { at: [tmx, tr.y + 0.15, tr.z + s * (tr.w / 2 - 0.06)], ...q });
        for (const x of lin(13, tr.x0 + 0.2, tr.x1 - 0.2)) b.box(0.08, 1.15, 0.08, P.castIron, { at: [x, tr.y, tr.z + s * (tr.w / 2 - 0.06)], ...q });
      }
      // the lift and stair tower at the east end, with a bridge to the deck
      const ex = tr.x1 + 2.4;
      b.box(3.2, tr.y + 2.4, 3.2, P.glass, { at: [ex, 0, tr.z], mat: 'glass', ...q });
      for (const [dx, dz] of [
        [-1.6, -1.6],
        [1.6, -1.6],
        [1.6, 1.6],
        [-1.6, 1.6],
      ]) b.box(0.25, tr.y + 2.6, 0.25, P.castIron, { at: [ex + dx, 0, tr.z + dz], ...q });
      b.box(3.6, 0.3, 3.6, P.castIron, { at: [ex, tr.y + 2.4, tr.z], ...q });
      b.box(1.0, 0.2, 2.4, P.castIron, { at: [tr.x1 + 0.4, tr.y - 0.1, tr.z], ...q });
      b.deck(tl, tr.w - 0.4, tr.y + 0.12, { at: [tmx, 0, tr.z] });
    }
  },
};
