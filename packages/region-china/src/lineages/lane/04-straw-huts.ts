import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, boxes, canal, patch, quad, sampan, soup, washing, type BoxSpec } from './shared';

/*
 * Shanties of migrant mill hands on a canal bank outside the walls: low arched huts of bamboo hoops
 * under reed mats, huts of mats and boards with low gable roofs, an old boat turned over on mud
 * walls, a mud-brick stove, drying poles, a plank walk along the muddy bank and a rickshaw.
 */

const EDGE = -3.4; // where the bank starts to fall to the water
const SLOPE = 2.6;

/** An arched hut of mats over bamboo hoops, its door at local +Z. */
function matHut(b: Builder, x: number, z: number, len: number, w: number, rotY: number, mat: number, lamp = false): void {
  const squash = b.range(0.95, 1.1);
  const h = (w / 2) * squash;
  b.group({ at: [x, 0, z], rotY: rotY + b.range(-0.08, 0.08) }, () => {
    b.vault(w, len, mat, { axis: 'z', squash, segs: 7 });
    // patches of newer and older mat, and a strip of tarred paper over the ridge
    for (let i = 0; i < 2; i++) {
      const t = b.range(0.5, 2.6);
      const ang = Math.atan2(Math.cos(t) * h, -Math.sin(t) * (w / 2));
      const pc = b.pick([tint(mat, 0.08), tint(mat, -0.1), mix(mat, P.cream, 0.3)]);
      b.box(0.9, 0.04, b.range(0.7, 1.3), pc, { at: [Math.cos(t) * (w / 2) * 1.01, Math.sin(t) * h * 1.01 - 0.02, b.range(-len / 3, len / 3)], rot: [0, 0, ang] });
    }
    if (b.chance(0.5)) b.box(0.7, 0.04, len * 0.7, mix(P.asphalt, P.mud, 0.2), { at: [0, h - 0.005, b.range(-0.3, 0.3)] });
    // the hoops show as darker ribs, and an end of mats at each end with a low door
    const ribs: BoxSpec[] = [];
    for (const k of [-0.33, 0, 0.33]) ribs.push([0, h + 0.02, k * len, 0.16, 0.04, 0.09]);
    boxes(b, ribs, tint(mat, -0.15));
    const half: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      half.push([Math.cos(a) * (w / 2), Math.sin(a) * h]);
    }
    b.extrude(half, 0.06, tint(mat, -0.06), { at: [0, 0, len / 2 - 0.03] });
    b.extrude(half, 0.06, tint(mat, -0.06), { at: [0, 0, -len / 2 + 0.03] });
    b.panel(0.75, Math.min(1.25, h - 0.15), P.lacquerBlack, { at: [w * 0.12, 0, len / 2], facing: '+z', depth: 0.03, glow: false });
    // a rag of sacking hung as a curtain beside the door
    b.loose(() => { b.panel(0.4, 0.9, mix(P.reed, P.cream, 0.4), { at: [w * 0.12 + 0.5, 0.3, len / 2 + 0.01], facing: '+z', depth: 0.02 }); });
    if (lamp) {
      b.box(0.1, 0.16, 0.1, P.windowLit, { at: [w * 0.12 - 0.5, h - 0.45, len / 2 + 0.06] });
      b.light([w * 0.12, 0, len / 2 + 0.6], 2.6, 0xffb060);
    }
  });
}

/** A hut of reed mats on a bamboo frame, with a low gable roof of mats weighted by bamboo, door at +Z. */
function boxHut(b: Builder, x: number, z: number, w: number, d: number, rotY: number, mat: number, roof: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.box(w, 1.4, d, mat);
    b.gable(w, d, 0.42, roof, { at: [0, 1.4, 0], ridge: 'z', overhang: 0.18, wall: mat, thick: 0.08 });
    // old boards and a sheet of tin nailed over the worst of the mats
    b.panel(w * 0.4, 0.8, mix(P.oakSilver, P.oak, 0.5), { at: [w * 0.15, 0.1, -d / 2], facing: '-z', depth: 0.03 });
    b.panel(d * 0.35, 0.7, P.tinRoof, { at: [w / 2, 0.4, d * 0.1], facing: '+x', depth: 0.03 });
    const posts: BoxSpec[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) posts.push([(sx * w) / 2, 0, (sz * d) / 2, 0.08, 1.45, 0.08]);
    posts.push([0, 1.4 + 0.42, 0, 0.06, 0.06, d + 0.3]);
    boxes(b, posts, P.bamboo);
    b.panel(0.7, 1.25, P.lacquerBlack, { at: [-w * 0.2, 0, d / 2], facing: '+z', depth: 0.03, glow: false });
    b.panel(0.45, 0.35, mix(P.paperWindow, P.reed, 0.3), { at: [w * 0.22, 0.8, d / 2], facing: '+z', depth: 0.03 });
  });
}

export const strawHuts: BuildingDef = {
  id: 'straw-huts',
  name: 'Straw huts by the mills',
  style: 'Republican, shanty settlement',
  date: 'c. 1934',
  summary:
    'The steam filatures, cotton mills and wharves of Shanghai, Wuxi and the canal towns drew in poor migrants, many from the flood- and famine-struck north of Jiangsu (Subei), who could not pay the rent of a room in a lane. ' +
    'They built for themselves on waste ground along creeks and railway lines: long, low arched huts of split bamboo hoops under reed mats, called gundilong (“dragons rolling on the ground”), so low that one stooped to go in; huts of mats and old boards; and old boats hauled ashore and turned over. ' +
    'There was no piped water, no drain and no light but an oil lamp, and fire and flood swept such settlements again and again. The new government of the 1950s began to clear them for workers’ villages, though many lasted into the 1960s.',
  materials: ['split bamboo', 'reed mats', 'old boards and boats', 'mud brick', 'tarred paper'],
  lookFor: [
    { label: 'Arched mat hut (gundilong)', note: 'Bamboo hoops bent into arches and covered with reed mats: the cheapest shelter there was, a long hump with a door at one end.', at: [-8.6, 1.9, 4.4] },
    { label: 'Upturned boat', note: 'A worn-out boat turned keel-up on low mud walls made a dry roof; boat people coming ashore lived in their own.', at: [5.6, 2.2, -1.6] },
    { label: 'Mud-brick stove', note: 'Cooking was done outside on a stove of sun-dried mud brick, burning straw, twigs and coal dust.', at: [-1.8, 1.0, 1.6] },
    { label: 'Plank walk', note: 'Boards laid over the mud of the bank, and a landing out to the water, where the families washed, drew water and emptied their buckets.', at: [3.6, 0.3, -4.6] },
    { label: 'Rickshaw', note: 'Many of the men pulled rickshaws for hire; the rickshaw, brought from Japan in the 1870s, was the work open to anyone with strong legs.', at: [9.8, 1.0, 6.2] },
  ],
  build(b) {
    const mats = [P.reed, P.thatchOld, P.rushMat, mix(P.reed, P.mud, 0.25), tint(P.thatchOld, -0.05)];
    const m = () => b.pick(mats);

    // ---- the ground: trodden mud, cinder paths, and the canal beyond the bank
    canal(b, { edge: EDGE, slope: SLOPE, bed: tint(P.mud, -0.08) });
    patch(b, 25.8, 9 - EDGE - 0.05, mix(P.mud, P.earth, 0.4), [0, (9 + EDGE) / 2], 0.02);
    patch(b, 25.8, 1.2, mix(P.gravel, P.asphalt, 0.45), [0, 7.9], 0.04);
    patch(b, 1.2, 8.5, mix(P.gravel, P.asphalt, 0.35), [1.2, 2.4], 0.035);

    // ---- the huts, packed in two rows with a muddy alley between
    const lampAt = b.variant === 0 ? 1 : Math.floor(b.rand() * 4);
    matHut(b, -8.6, 4.4, 4.2, 2.6, 0, m(), lampAt === 0);
    matHut(b, -5.4, 4.0, 3.6, 2.3, 0, m());
    boxHut(b, -2.0, 4.6, 2.6, 2.8, 0, m(), mix(P.asphalt, P.thatchOld, 0.3));
    matHut(b, 4.2, 4.2, 4.6, 2.7, 0, m(), lampAt === 1);
    matHut(b, 7.4, 4.6, 3.4, 2.2, 0, m());
    boxHut(b, 11.0, 3.4, 2.4, 3.0, -Math.PI / 2, m(), mix(P.asphalt, P.thatchOld, 0.2));
    matHut(b, -10.9, -0.8, 3.8, 2.4, Math.PI / 2, m(), lampAt === 2);
    matHut(b, -7.0, -0.9, 4.4, 2.6, 0, m());
    boxHut(b, -3.6, -0.6, 2.8, 2.4, 0, m(), tint(P.thatchOld, -0.08));
    matHut(b, 10.4, -1.0, 3.6, 2.3, Math.PI, m(), lampAt === 3);

    // ---- the upturned boat on low mud walls
    b.group({ at: [5.6, 0, -1.6] }, () => {
      boxes(b, [[-0.1, 0, 0.66, 3.8, 0.88, 0.3], [-0.1, 0, -0.66, 3.8, 0.88, 0.3], [-2.0, 0, 0, 0.3, 0.88, 1.0]], P.mudPlaster);
      const L = 6.6;
      const hull = mix(P.tungOilWood, P.timberBlack, 0.7);
      // the hull keel-up: sections along it of [x, keel height, half-width of the bottom, gunwale height, half-beam]
      const sec: [number, number, number, number, number][] = [
        [-L / 2, 1.2, 0.22, 1.0, 0.32],
        [-L / 2 + 1.3, 1.72, 0.62, 0.85, 0.92],
        [L / 2 - 1.5, 1.72, 0.62, 0.85, 0.92],
        [L / 2, 1.1, 0.28, 0.98, 0.38],
      ];
      const pos: number[] = [];
      for (let i = 0; i < sec.length - 1; i++) {
        const [x0, t0, b0, g0, h0] = sec[i];
        const [x1, t1, b1, g1, h1] = sec[i + 1];
        quad(pos, [x0, t0, -b0], [x0, t0, b0], [x1, t1, b1], [x1, t1, -b1]);
        quad(pos, [x0, t0, b0], [x0, g0, h0], [x1, g1, h1], [x1, t1, b1]);
        quad(pos, [x0, g0, -h0], [x0, t0, -b0], [x1, t1, -b1], [x1, g1, -h1]);
      }
      for (const [x, t, bw, g, hb] of [sec[0], sec[sec.length - 1]]) quad(pos, [x, g, -hb], [x, g, hb], [x, t, bw], [x, t, -bw]);
      soup(b, pos, hull);
      // the planking along the sides, the rubbing strake, stones to hold it down in a wind
      const strakes: BoxSpec[] = [];
      for (const s of [-1, 1]) {
        strakes.push([-0.1, 0.86, s * 0.93, L - 2.6, 0.08, 0.05]);
        strakes.push([-0.1, 1.3, s * 0.78, L - 2.8, 0.05, 0.04]);
      }
      boxes(b, strakes, tint(hull, 0.12));
      b.box(L - 2.8, 0.06, 0.2, tint(hull, 0.1), { at: [-0.1, 1.72, 0] });
      for (const sx of [-1.2, 0.9]) b.blob(0.22, P.granite, { at: [sx, 1.78, 0], stretch: [1.2, 0.7, 1] });
      b.panel(0.75, 0.85, P.lacquerBlack, { at: [1.85, 0.0, 0], facing: '+x', depth: 0.03, glow: false });
      b.box(0.08, 1.5, 0.08, P.bamboo, { at: [2.3, 0, 0.75] });
    });

    // ---- the stove, a water jar, firewood, a bucket
    b.box(0.95, 0.75, 0.8, P.mudPlaster, { at: [-1.8, 0, 1.6] });
    b.loose(() => { b.cyl(0.32, 0.18, P.castIron, { at: [-1.8, 0.75, 1.6], rTop: 0.38, segs: 7 }); });
    b.cyl(0.08, 0.9, P.greyBrickDark, { at: [-1.5, 0.75, 1.35], segs: 5 });
    b.loose(() => { b.cyl(0.32, 0.65, P.tileBrown, { at: [-0.6, 0, 2.2], rTop: 0.26, segs: 7 }); });
    b.loose(() => { boxes(b, [[-2.9, 0, 1.4, 0.9, 0.35, 0.5], [-2.9, 0.35, 1.4, 0.7, 0.25, 0.45]], mix(P.oak, P.reed, 0.4)); });
    b.loose(() => { b.cyl(0.18, 0.32, P.oak, { at: [2.4, 0, 2.6], rTop: 0.2, segs: 6 }); });

    // ---- drying poles on crossed bamboo props, hung with washing
    const poles: [number, number, number, number, number][] = [
      [-10.2, 7.0, -3.4, 7.0, 1.9],
      [-9.6, 1.6, -6.0, 1.9, 1.8],
      [5.0, 1.6, 9.2, 1.2, 1.8],
    ];
    b.loose(() => {
      for (const [x0, z0, x1, z1, y] of poles) {
        for (const [px, pz] of [[x0, z0], [x1, z1]]) {
          b.beam([px - 0.3, 0, pz], [px, y + 0.1, pz], 0.05, 0.05, P.bamboo);
          b.beam([px + 0.3, 0, pz], [px, y + 0.1, pz], 0.05, 0.05, P.bamboo);
        }
        washing(b, [x0, y, z0], [x1, y, z1], 4, [P.doorBlue, mix(P.doorBlue, P.white, 0.4), P.cream, mix(P.reed, P.white, 0.3), P.leafAutumn]);
      }
    });

    // ---- the plank walk along the top of the bank, and a landing out to the water on posts
    const planks: BoxSpec[] = [];
    for (let x = -12.85; x + 2.2 < 12.9; x += 2.3) planks.push([x + 1.08 + b.range(-0.05, 0.05), 0, EDGE + 0.45, 2.15, 0.07, 0.45]);
    const lx = 3.6;
    const z0 = EDGE - 0.1;
    const z1 = -6.6;
    for (let z = z0; z > z1; z -= 0.5) planks.push([lx, 0.12, z - 0.25, 1.1, 0.06, 0.46]);
    boxes(b, planks, mix(P.oakSilver, P.oak, 0.4));
    const posts: BoxSpec[] = [];
    for (const z of [z0 - 1.4, z0 - 2.4, z1 + 0.2]) for (const s of [-1, 1]) posts.push([lx + s * 0.5, -2.0, z, 0.1, 2.12, 0.1]);
    boxes(b, posts, P.oak);
    b.deck(1.1, z0 - z1, 0.18, { at: [lx, 0, (z0 + z1) / 2] });
    sampan(b, [lx - 3.4, CANAL.water - 0.28, -7.6], 0.08, { awning: tint(P.reed, -0.2) });

    // ---- a rickshaw left in the lane: two big wheels, a seat, a folded hood and the shafts
    b.loose(() => {
      b.group({ at: [9.8, 0, 6.2], rotY: -0.35 }, () => {
        for (const s of [-1, 1]) b.cyl(0.6, 0.05, P.castIron, { at: [s * 0.55, 0.6, 0], rot: [0, 0, Math.PI / 2], segs: 10, jitter: false });
        b.box(0.95, 0.5, 0.7, P.lacquerBlack, { at: [0, 0.7, 0] });
        b.box(0.95, 0.6, 0.12, P.lacquerBlack, { at: [0, 1.2, -0.3] });
        b.vault(1.0, 0.6, tint(P.lacquerBlack, 0.1), { at: [0, 1.5, -0.25], axis: 'x', squash: 0.6, segs: 6 });
        for (const s of [-1, 1]) b.beam([s * 0.45, 0.75, 0.2], [s * 0.4, 0.45, 2.2], 0.05, 0.05, P.oak);
      });
    });

    for (const [x, z, w, d] of [[-8.6, 4.4, 2.6, 4.2], [-5.4, 4.0, 2.3, 3.6], [-2.0, 4.6, 2.6, 2.8], [4.2, 4.2, 2.7, 4.6], [7.4, 4.6, 2.2, 3.4], [11.0, 3.4, 3.0, 2.4], [-10.9, -0.8, 3.8, 2.4], [-7.0, -0.9, 2.6, 4.4], [-3.6, -0.6, 2.8, 2.4], [10.4, -1.0, 2.3, 3.6], [5.6, -1.6, 7.0, 1.9]]) {
      b.collider(w, d, { at: [x, 0, z] });
    }
  },
};
