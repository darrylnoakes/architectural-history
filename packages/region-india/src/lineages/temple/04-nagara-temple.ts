import { P, cow, mix, neem, templeFlag, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, archMesh, crown, grow, niche, oilLamp, plainPlan, prism, spireStages, well, yardWall } from './shared';

const BASE = 1.3;
const W = 4.5, WALL = 3.7, SPIRE = 9.0;
const CZ = -7.5;
const PCZ = CZ + 5.0; // middle of the porch

/** One of the two small shrines. */
function minor(b: Builder, x: number, z: number, stone: number, dark: number) {
  b.group({ at: [x, 0, z] }, () => {
    b.box(3.0, 0.5, 3.4, stone, { at: [0, 0, 0.2] });
    b.box(1.75, 0.3, 1.75, tint(stone, -0.03), { at: [0, 0.5, 0] });
    const T = new Bag();
    prism(T, plainPlan(1.7), 0.8, 2.25, false, false);
    prism(T, grow(plainPlan(1.7), 0.09), 2.25, 2.4);
    T.put(b, stone);
    spireStages(b, { w: 1.7, h: 2.5, stages: 5, top: 0.46, plan: plainPlan(1.7) }, 0, 5, stone, [0, 2.4, 0]);
    crown(b, 0.4, stone, [0, 4.9, 0], stone, 8);
    b.box(1.3, 0.16, 0.8, tint(stone, 0.04), { at: [0, 2.1, 1.1] });
    b.sym((s) => b.box(0.18, 1.6, 0.18, tint(stone, 0.03), { at: [s * 0.52, 0.5, 1.35] }));
    b.panel(0.55, 1.15, dark, { at: [0, 0.5, 0.88], facing: '+z', depth: 0.06 });
    b.stairs(1.1, 0.5, 0.6, 3, stone, { at: [0, 0, 2.2] });
    b.collider(2, 2, { at: [x, 0, z] });
  });
}

export const nagaraTemple: BuildingDef = {
  id: 'nagara-temple',
  name: 'Temple with a curved tower',
  style: 'Pratihara, early Nagara',
  date: 'c. 860',
  summary:
    'The square cell has grown a tower. The curved spire of the north, the shikhara, stands over the god like a mountain peak and tells the whole country where he is. ' +
    'Nothing here is an arch: the walls are blocks laid without mortar, the porch is posts and beams, and the hollow inside the spire is closed by courses that lean in until they meet. ' +
    'The builders worked under the Pratihara kings of Kannauj. Their temples stand in dozens at Bateshwar near Morena, south of the Chambal; at Mathura none is left, and only carved stones show that there were some.',
  materials: ['buff and red sandstone, laid dry', 'iron cramps', 'brick for the yard wall'],
  lookFor: [
    { label: 'Curved tower (latina shikhara)', note: 'The faces rise almost straight and then turn in fast. The upright bands, called latas or creepers, run unbroken to the shoulder and give the type its name.', at: [W / 2 - 0.1, BASE + WALL + 4, CZ + 1.5] },
    { label: 'Ribbed disc (amalaka)', note: 'A flat stone cushion on a neck, named after a fruit, with a stone pot above. Smaller ones mark the corners lower down.', at: [1.1, BASE + WALL + SPIRE - 1.7, CZ + 0.6] },
    { label: 'Mesh of arch motifs', note: 'The horseshoe gable of the old barrel roofs, shrunk to a pattern and linked in a net up the middle of each face.', at: [2.6, BASE + WALL + 2.2, CZ] },
    { label: 'Wall niche', note: 'One on the middle of each face, for the image of a god related to the one inside. Worshippers pass them as they walk round the temple with their right hand to the wall.', at: [2.7, BASE + 2.2, CZ - 0.5] },
    { label: 'Porch', note: 'Four pillars, beams and a stepped roof of slabs: a bay no wider than a stone beam will reach.', at: [1.5, BASE + 3.0, PCZ + 1.6] },
  ],
  modelledOn:
    'The small Pratihara temples of the Bateshwar group near Morena (eighth to tenth centuries), about 130 km south of Mathura, for the tower, porch and mouldings. Teli ka Mandir at Gwalior shows how large, and how different, a temple of the time could be. The two side shrines and the yard are supplied.',
  influences: ['temple-overseas'],
  build(b) {
    const stone = mix(P.buffSandstone, P.sikriRed, b.range(0.1, 0.18));
    const red = mix(P.sikriRed, P.buffSandstone, 0.3);
    const light = tint(stone, 0.04);
    const dark = tint(stone, -0.42);

    // ---- the platform
    b.terrace(8.8, 13.6, BASE, stone, { at: [0, 0, CZ + 2.3], profile: 'sumeru', top: light, stairs: [{ side: '+z', w: 2.6 }] });

    // ---- cell and tower
    b.group({ at: [0, BASE, CZ] }, () => {
      b.shikhara(W, SPIRE, stone, { wall: { h: WALL }, storeys: 7, antefix: red });
      archMesh(b, W, SPIRE, mix(stone, P.sikriRed, 0.45), [0, WALL, 0], 7);
      const f = (W / 2) * 1.12;
      niche(b, 1.05, 1.6, red, [f, 1.5, 0], '+x');
      niche(b, 1.05, 1.6, red, [-f, 1.5, 0], '-x');
      niche(b, 1.05, 1.6, red, [0, 1.5, -f], '-z');
    });

    // ---- the porch, joined to the cell by a short thick wall with the doorway in it
    const front = CZ + W / 2;
    b.box(2.5, 3.1, 1.3, stone, { at: [0, BASE, front + 0.6] });
    b.box(2.9, 0.3, 1.5, light, { at: [0, BASE + 3.1, front + 0.65] });
    const df = front + 1.25;
    b.sym((s) => {
      b.box(0.26, 2.2, 0.18, red, { at: [s * 0.62, BASE, df + 0.09] });
      b.box(0.24, 2.2, 0.1, light, { at: [s * 0.87, BASE, df + 0.05] });
    });
    b.box(2.1, 0.36, 0.22, red, { at: [0, BASE + 2.2, df + 0.1] });
    b.box(0.98, 2.2, 0.05, dark, { at: [0, BASE, df + 0.02], jitter: false });
    b.box(1.6, 0.12, 0.4, light, { at: [0, BASE, df + 0.2] });
    b.bracketPillar(0.38, 2.75, light, { at: [0, BASE, 0], xs: [-1.35, 1.35], zs: [PCZ - 0.6, PCZ + 1.7], section: 'mixed' });
    b.box(3.5, 0.34, 3.2, stone, { at: [0, BASE + 2.75, PCZ + 0.5] });
    b.shikhara(3.9, 1.9, stone, { form: 'phamsana', d: 3.5, at: [0, BASE + 3.09, PCZ + 0.5], storeys: 4 });
    // low seat walls between the pillars
    b.sym((s) => b.box(0.3, 0.7, 1.9, stone, { at: [s * 1.35, BASE, PCZ + 0.55] }));

    minor(b, 8.6, -3.4, mix(stone, red, 0.35), dark);
    minor(b, -8.6, -3.4, stone, dark);

    // ---- the yard
    yardWall(b, 28, 42, 1.4, 0.55, mix(P.kushanBrick, P.sandstone, 0.35), mix(P.kushanBrick, P.sandstone, 0.55), 3.2, [0, 0, 0]);
    b.box(2.4, 0.07, 14.6, tint(stone, -0.02), { at: [0, 0, 13.4] });
    b.box(2.4, 0.06, 1.8, tint(stone, -0.02), { at: [8.6, 0, 1.0] });
    b.box(2.4, 0.06, 1.8, tint(stone, -0.02), { at: [-8.6, 0, 1.0] });
    b.box(19.6, 0.06, 2.2, tint(stone, -0.02), { at: [0, 0, 2.9] });
    // a lamp stone and altar before the steps
    b.box(1.3, 0.5, 1.3, stone, { at: [3.4, 0, 7.4] });
    b.box(1.0, 0.4, 1.0, light, { at: [3.4, 0.5, 7.4] });
    well(b, [9.4, 0, 8.2], stone);
    neem(b, 9.5, [-8.8, 0, 12.8], { detail: 0, seed: 2 });
    cow(b, [5.6, 0, 13], -0.7, { lying: true });
    templeFlag(b, 3, [0.42, BASE + WALL + SPIRE - 2.2, CZ]);

    b.sym((s) => oilLamp(b, [s * 0.72, BASE + 0.12, df + 0.3], 1.8, BASE));
    oilLamp(b, [3.4, 0.9, 7.4], 2.4);
    b.sym((s) => oilLamp(b, [s * 8.6 + 0.4, 0.5, -2.1], 1.4));
    b.collider(W + 0.8, W + 2, { at: [0, 0, CZ + 0.6] });
    b.sym((s) => b.collider(0.4, 2.7, { at: [s * 1.35, 0, PCZ + 0.55] }));
  },
};
