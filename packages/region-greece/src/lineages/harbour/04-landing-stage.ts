import { P, donkey, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { BED, Mesh, Q, SHADE, WATER, amphorae, boxes, lateenBoat, people, rope, sea, type Bx } from './shared';

/** The beach falls from the grass at z = 1 to the bed at z = 13. */
const SHORE = 0;
const RUN = 13;
const beach = (z: number) => (z <= SHORE ? 0 : -Math.min(1, (z - SHORE) / RUN) * 2.8);
/** The store: 10 by 6 m. */
const S = { x: 11.4, z: -8.6, w: 10, d: 6, h: 3.2 };

export const landingStage: BuildingDef = {
  id: 'landing-stage',
  name: 'Landing on the beach',
  style: 'Middle Byzantine, plain building',
  date: 'about 1080 to 1100',
  summary:
    'The old basins have silted up, and boats are drawn up on the open beach or unload at a timber stage. ' +
    'The Byzantine emperor let Venetians trade without paying duty, under a grant usually dated 1082, and their contracts name Corinth more than any other town of the Peloponnese. ' +
    'The contracts seldom name the goods; those named are mostly produce of the land. The Venetians had a church of Saint Nicholas in the town by 1146. ' +
    'No quay or store of this time has been found on the shore, so the stage and the store are assumed. Nothing is shown for the centuries between about 600 and 1080, because we found no harbour works of that time.',
  materials: ['rubble', 'reused blocks', 'timber', 'fired clay tiles'],
  modelledOn: 'Generic: a beach landing worked out from written contracts. Nothing of it is known from excavation',
  lookFor: [
    { label: 'Boats on the sand', note: 'Small ships of shallow draught are run ashore and hauled up on rollers. The yard for a three-cornered sail lies lowered along the boat.', at: [-9.2, 1.4, 4.2] },
    { label: 'Timber stage', note: 'Boards on driven posts reach out to water deep enough for a loaded boat. Such work rots and leaves little to find.', at: [2, 0.75, 11] },
    { label: 'Plain store', note: 'Rubble in lime mortar with one strong door. The corner blocks were taken from ruins of the Roman harbour.', at: [8.2, 2.2, -5.5] },
    { label: 'Tolls bench', note: 'An officer of the emperor taxed what crossed the beach. Others paid; the Venetians had their grant to show.', at: [2.4, 1.0, -3.6] },
    { label: 'Bales and jars', note: 'A contract of the time names cotton sent from Corinth to Constantinople. Silk was made in the town as well. Oil travelled in jars.', at: [5.6, 0.9, -1.6] },
  ],
  influences: ['venetian-merchants'],
  build(b) {
    const open = b.cutaway;
    b.collider(S.w, S.d, { at: [S.x, 0, S.z] });
    sea(b, -22, 22, SHORE, 15, { behind: 0, slope: RUN, water: 4.6 });
    // sand over the slope, with a line of weed and gravel at the water's edge
    const sand = new Mesh(), wet = new Mesh();
    const zs = [-2.6, 0, 1, 2.5, 4, 5.6, 7.4];
    const wob = (x: number, i: number) => Math.sin(x * 0.55 + i * 1.7) * (i === 0 ? 0.7 : 0);
    for (let i = 0; i + 1 < zs.length; i++) for (let k = 0; k < 11; k++) {
      const x0 = -22 + k * 4, x1 = x0 + 4;
      const p = (x: number, j: number): Vec3 => [x, beach(zs[j]) + (j === 0 ? 0.03 : 0.08), zs[j] + wob(x, j)];
      (i >= 4 ? wet : sand).quad(p(x0, i), p(x0, i + 1), p(x1, i + 1), p(x1, i));
    }
    sand.add(b, P.sand);
    wet.add(b, tint(P.sand, -0.12));

    // ---- the stage, 3 by 14 m
    const wood = tint(P.oakSilver, -0.04), y = 0.45, posts: Bx[] = [], m = [new Mesh(), new Mesh()];
    for (let i = 0; i < 28; i++) m[i % 2].box(0.5 + b.range(-0.06, 0.06), 3.5 + b.range(-0.06, 0.06), y, y + 0.1, 0.8 + i * 0.5, 0.8 + i * 0.5 + 0.44, true);
    m[0].add(b, wood);
    m[1].add(b, tint(wood, -0.05));
    for (let i = 0; i < 6; i++) for (const x of [0.75, 3.25]) {
      const z = 1.6 + i * 2.5, tall = i === 5 || i === 3 ? 0.9 : 0;
      posts.push([x, BED, z, 0.24, y - BED + tall, 0.24]);
    }
    boxes(b, posts, tint(P.oak, -0.05));
    boxes(b, [[0.75, y - 0.22, 7.8, 0.16, 0.2, 13.6], [3.25, y - 0.22, 7.8, 0.16, 0.2, 13.6]], tint(P.oak, -0.02), true);
    b.beam([2, 0.02, 0], [2, y + 0.06, 1], 2.4, 0.1, wood, Q);
    b.deck(3, 14, y + 0.1, { at: [2, 0, 7.8] });

    // ---- one boat at the stage, two on the sand with rollers under them
    lateenBoat(b, [6.2, WATER, 9.6], Math.PI, 10.5, tint(P.oak, 0.02), P.frescoRed, { sail: true });
    rope(b, [4.6, 0.1, 6.6], [3.25, y + 0.7, 9.1], 0.1);
    const pitch = Math.atan(2.8 / RUN), rolls = new Mesh();
    for (const [x, z, len, c, s, heel, turn] of [[-9.2, 3.2, 11.5, mix(P.oak, P.pine, 0.4), P.egyptianBlue, 0.05, 0.08], [-16.2, 2.6, 9.5, tint(P.oak, -0.06), P.frescoOchre, -0.1, -0.1]] as const) {
      lateenBoat(b, [x, beach(z) + len * 0.06 + 0.24, z], turn, len, c, s, { heel, pitch: z > 0 ? pitch * 0.9 : 0 });
      for (const k of [-3, 0, 2.6]) rolls.roll(0.12, 3, 6, [x, beach(z + k) + 0.19, z + k], 'x');
      b.loose(() => { for (const e of [-1, 1]) b.beam([x + e * len * 0.2, beach(z) + 0.05, z], [x + e * len * 0.135, beach(z) + len * 0.115, z], 0.13, 0.13, P.oak, Q); });
    }
    b.loose(() => { rolls.add(b, P.pine); });

    // ---- the store
    const rub = P.rubble, t = 0.65;
    b.group({ at: [S.x, 0, S.z] }, () => {
      const { w, d, h } = S;
      b.ashlar(w, h, t, rub, { at: [0, 0, d / 2 - t / 2], manner: 'rubble', stones: 150, only: ['+z'], openings: [{ x: -1.6, w: 1.7, h: 2.3, color: open ? null : SHADE, through: open, reveal: 0.3 }, { x: 2.6, sill: 1.7, w: 0.6, h: 0.7, color: SHADE }] });
      b.ashlar(w, h, t, rub, { at: [0, 0, -d / 2 + t / 2], manner: 'rubble', stones: 90, only: ['-z'], seed: 4 });
      b.sym((s) => {
        b.ashlar(d - t * 2, h, t, rub, { at: [s * (w / 2 - t / 2), 0, 0], facing: s > 0 ? '+x' : '-x', manner: 'rubble', stones: 80, only: ['+z'], seed: 6 });
        new Mesh().tri([s * (w / 2), h, d / 2], [s * (w / 2), h, -d / 2], [s * (w / 2), h + 1.5, 0]).tri([s * (w / 2 - t), h, d / 2], [s * (w / 2 - t), h, -d / 2], [s * (w / 2 - t), h + 1.5, 0]).add(b, tint(rub, 0.02));
      });
      // squared blocks from the old harbour at the front corners, one of them a drum
      for (let i = 0; i < 4; i++) b.sym((s) => b.box(i % 2 ? 0.7 : 1.05, 0.72, 0.5, tint(P.porosStone, i % 2 ? 0.02 : 0.06), { at: [s * (w / 2 + 0.03 - (i % 2 ? 0.35 : 0.52)), i * 0.76, d / 2 - 0.2], ...Q }));
      b.box(2.3, 0.35, 0.3, tint(P.marble, -0.04), { at: [-1.6, 2.3, d / 2 - 0.08], ...Q });
      const timber = tint(P.oak, 0.02);
      for (const x of [-3.2, -1, 1.2, 3.4]) {
        b.box(0.2, 0.22, d - 0.4, timber, { at: [x, h, 0], ...Q });
        b.sym((s) => b.beam([x, h - 0.12, s * (d / 2 + 0.15)], [x, h + 1.3, 0], 0.14, 0.18, timber, Q));
      }
      b.beam([-w / 2, h + 1.3, 0], [w / 2, h + 1.3, 0], 0.18, 0.2, timber, Q);
      // opened, the front slope is off
      if (!open) b.tileRoof(w + 0.1, d, 1.5, P.coppi, { at: [0, h, 0], system: 'laconian', detail: 'low', overhang: 0.35, wall: false });
      else b.tileRoof(w + 0.1, d / 2, 1.5, P.coppi, { at: [0, h, -d / 4], form: 'shed', high: '+z', system: 'laconian', detail: 'low', overhang: 0.3, wall: false });
      b.box(w - 1.3, 0.06, d - 1.3, P.terraRossa, { at: [0, 0, 0], ...Q });
      const jars: Vec3[] = [];
      for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) jars.push([0.9 + i * 0.5, 0.06, -1.9 + k * 0.5]);
      amphorae(b, jars, tint(P.terracotta, -0.03), 0.85);
      b.loose(() => { boxes(b, [[-3.6, 0.06, -1.5, 1.1, 0.7, 0.8], [-2.4, 0.06, -1.6, 1.1, 0.7, 0.8], [-3.1, 0.76, -1.55, 1.1, 0.7, 0.8], [3.6, 0.06, 1.2, 0.9, 0.6, 1.2]], tint(P.linenSail, -0.04)); });
    });

    // ---- the toll officer's bench under a sheet, a balance, a chest
    b.loose(() => {
      b.group({ at: [2.4, 0, -4.4] }, () => {
        for (const x of [-1.5, 1.5]) for (const z of [-1.1, 1.1]) b.box(0.1, z > 0 ? 2.2 : 2.5, 0.1, P.oak, { at: [x, 0, z], ...Q });
        new Mesh().quad([-1.75, 2.18, 1.4], [1.75, 2.18, 1.4], [1.75, 2.56, -1.3], [-1.75, 2.56, -1.3]).add(b, tint(P.linenSail, -0.02));
        boxes(b, [[0, 0.72, 0.3, 2.1, 0.08, 0.8], [-0.9, 0, 0.3, 0.1, 0.72, 0.7], [0.9, 0, 0.3, 0.1, 0.72, 0.7], [0, 0.4, -0.6, 1.7, 0.08, 0.35], [-0.7, 0, -0.6, 0.1, 0.4, 0.3], [0.7, 0, -0.6, 0.1, 0.4, 0.3]], P.oak, true);
        b.box(0.05, 0.5, 0.05, P.bronze, { at: [0.5, 0.8, 0.3], ...Q });
        b.box(0.6, 0.03, 0.03, P.bronze, { at: [0.5, 1.28, 0.3], ...Q });
      });
    });
    b.loose(() => {
      boxes(b, [[5.1, 0, -1.7, 1.1, 0.7, 0.8], [6.3, 0, -1.6, 1.1, 0.7, 0.8], [5.7, 0.7, -1.65, 1.1, 0.7, 0.8]], tint(P.linenSail, -0.05));
      boxes(b, [[5.1, 0.02, -1.29, 0.08, 0.7, 0.02], [6.3, 0.02, -1.19, 0.08, 0.7, 0.02], [5.7, 0.72, -1.24, 0.08, 0.7, 0.02]], P.frescoRed);
    });
    amphorae(b, [[7.6, 0, -1.8], [7.95, 0, -1.6], [7.7, 0, -1.4], [8.1, 0, -2]], P.terracotta, 0.85);
    donkey(b, [-2.8, 0, -2.6], 1.2, { panniers: true });
    people(b, [[2.2, 0, -5, 0x6d3a5c], [1.4, 0, -2.6, 0x9c5a44], [2.3, y + 0.1, 6.4, 0xb98d5e], [-5.4, beach(3) + 0.08, 3, P.linenSail], [-4.8, 0.05, -2.2, 0x55708a], [8.2, 0, -4.4, 0xb98d5e]]);
    // the old harbour is a marsh behind the beach
    const reeds = new Mesh();
    for (let i = 0; i < 34; i++) {
      const x = b.range(-21, -10), z = b.range(-14, -8.4), h = b.range(0.9, 1.7), a = b.range(0, 3);
      reeds.tri([x - Math.cos(a) * 0.18, 0, z - Math.sin(a) * 0.18], [x + Math.cos(a) * 0.18, 0, z + Math.sin(a) * 0.18], [x + 0.15, h, z]).tri([x, 0, z - 0.2], [x, 0, z + 0.2], [x - 0.2, h * 0.85, z + 0.1]);
    }
    b.lasting(() => { reeds.add(b, mix(P.reed, P.bathaScrub, 0.5)); });
    b.box(2.4, 0.6, 1.1, tint(P.porosStone, -0.06), { at: [-13, 0, -10.6], rotY: 0.4, ...Q });
    b.box(1.9, 0.45, 1, tint(P.porosStone, -0.03), { at: [-17.2, 0, -11.8], rotY: -0.3, ...Q });
    b.lasting(() => { b.cyl(0.42, 1.1, tint(P.porosStone, 0.02), { at: [-10.8, 0, -8.8], segs: 9, ...Q }); });
  },
};
