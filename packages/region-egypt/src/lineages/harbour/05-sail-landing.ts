import { P, camel, car, mix, nileBoat, shaduf, tint, waterJars, type BuildingDef, type Builder } from '@ah/kit';
import { DOWN, FOOT, UP, WATER, awning, crop, donkeys, farPalms, gyassa, hull, jars, oars, path, person, plank, quad, reeds, ripple, rope, sacks, shore, soup, steering, through } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.36);

/**
 * A raft made of its own cargo: a frame of palm boughs, a tier of big jars standing on it with their mouths
 * up, a floor of ribs, and a second tier with a lane left for the men. Long poles row and steer it at the
 * lower end. Only the outer jars of the under tier are drawn; nobody can see the rest.
 */
function jarRaft(b: Builder, x: number, z: number, rotY: number): void {
  return b.loose(() => {
    b.group({ at: [x, WATER, z], rotY }, () => {
      const s: number[] = [], mouths: number[] = [];
      const NX = 6, NZ = 12, pitch = 0.7, W = NX * pitch, L = NZ * pitch;
      const drum = (cx: number, cz: number, r0: number, y0: number, r1: number, y1: number): void => {
        const q = (k: number, r: number, y: number): [number, number, number] => [cx + Math.sin((k / 4 + 0.125) * 6.2832) * r, y, cz + Math.cos((k / 4 + 0.125) * 6.2832) * r];
        for (let k = 0; k < 4; k++) quad(s, q(k, r0, y0), q(k + 1, r0, y0), q(k + 1, r1, y1), q(k, r1, y1));
      };
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
        const [cx, cz] = [(i - (NX - 1) / 2) * pitch, (j - (NZ - 1) / 2) * pitch];
        if (i === 0 || i === NX - 1 || j === 0 || j === NZ - 1) drum(cx, cz, 0.2, 0.02, 0.36, 0.44);
        if (i === 2 || i === 3 || j < 1 || j > NZ - 2) continue;
        drum(cx, cz, 0.37, 0.56, 0.16, 1.02);
        quad(mouths, [cx - 0.115, 0.99, cz + 0.115], [cx + 0.115, 0.99, cz + 0.115], [cx + 0.115, 0.99, cz - 0.115], [cx - 0.115, 0.99, cz - 0.115]);
      }
      soup(b, s, tint(P.mudBrickPale, 0.05));
      soup(b, mouths, tint(P.nileMud, -0.05));
      b.box(W + 0.4, 0.3, L + 0.4, tint(P.palmLog, -0.06), { at: [0, -0.24, 0], jitter: false });
      b.box(W + 0.15, 0.12, L + 0.15, P.reedMat, { at: [0, 0.44, 0], jitter: false });
      b.sym((k) => {
        b.box(0.1, 0.1, L + 0.7, P.palmLog, { at: [k * (W / 2 + 0.02), 0.52, 0], jitter: false });
        // the long poles, rough branches worked at the lower end
        for (const zz of [2.4, 3.7]) b.beam([k * 1.0, 1.55, zz], [k * 4.6, -0.12, zz + 0.9], 0.08, 0.08, P.palmLog, { jitter: false });
      });
      person(b, [0.5, 0.56, 2.5], Math.PI / 2, { cloth: P.hajjBlue, head: P.gypsumWhite });
      person(b, [-0.4, 0.56, 3.6], -Math.PI / 2, { cloth: P.linenSail, head: P.gypsumWhite });
    });
  });
}

/** A broad open ferry with low ends for beasts. */
function ferry(b: Builder, x: number, z: number, rotY: number): void {
  hull(b, [x, WATER, z], rotY, { L: 12, W: 4.6, side: 0.7, bow: 0.5, stern: 0.7, curl: 3, tipBow: 0.7, tipStern: 0.7, color: P.oakDark, deck: P.oak, strake: P.doorTurquoise }, (y) => {
    steering(b, 12, y, 1.5);
    oars(b, 4.6, y, [3.6, -2.6], 2.8);
    camel(b, [-0.9, y, 1.4], 0.1, { load: P.linenSail });
    camel(b, [0.9, y, -1.4], -0.15, { kneeling: true, load: P.reedMat });
    donkeys(b, [0.9, y, 2.6], 0.1, 1, P.berseemGreen);
    person(b, [-1.2, y, 4.0], 0, { cloth: P.black, head: P.black, load: P.terracotta });
    person(b, [1.6, y, 3.7], 0, { cloth: P.hajjBlue, head: P.gypsumWhite });
    person(b, [-1.3, y, -1.4], 0.4, { cloth: P.linenSail, head: P.gypsumWhite });
    person(b, [0.6, y, -4.4], 0, { cloth: P.linenSail, head: P.gypsumWhite });
  });
}

export const sailLanding: BuildingDef = {
  id: 'sail-landing',
  name: 'Landing of sail and steam',
  style: 'Late Ottoman to modern',
  date: 'about 1790',
  summary:
    'The old steps are lost under silt, and the town lands its goods once more on a bare slope of mud, with a plank from boat to bank. The boats are the finest the river has had: two-masted gyassas carry grain, sugar cane and stone under yards longer than their hulls. ' +
    'The potteries of Ballas and Qena send their jars down the river as rafts, the jars themselves being the floats, and sell them in Cairo. A wide ferry takes camels, donkeys and passengers across for a copper or two. ' +
    'European travellers hire a houseboat, the dahabiya, for a winter. ' +
    'The plates of the Description de l’Egypte, travellers’ drawings and, from the 1850s, photographs show all of these. Such boats worked the river until the lorry took their loads in the later twentieth century.',
  materials: ['Nile silt', 'acacia and imported pine', 'cotton sailcloth', 'Qena pottery'],
  modelledOn: 'Generic; from the Description de l’Egypte and nineteenth-century photographs of landings between Asyut and Luxor. The raft of jars follows Richard Pococke, who saw them near Girga in the 1730s, and Frederick Eden, who saw them at Ballas about 1870; it is about half the size that they give.',
  lookFor: [
    { label: 'Gyassa', note: 'The cargo boat of the river, broad and shallow, its bow curling up. Bound upstream here it sails east, across the north wind.', at: [2.4, 5.6, 27] },
    { label: 'Plank gangway', note: 'Everything goes ashore on men’s shoulders along one springy board.', at: [-10.8, 0.5, -53.6] },
    { label: 'Raft of jars', note: 'Big jars stand mouth up on a frame of palm boughs, with a floor of ribs over them and a second tier on that. Travellers describe rafts about 18 m by 9 m and two or three jars deep, lying across the stream and steered with long poles of rough branches.', at: [8.6, 0.0, -25] },
    { label: 'Ferry', note: 'Wide, flat and open, with low ends so that animals can walk on. It is the only way across until the railway bridge of the 1890s downstream.', at: [-3, 1.8, -16] },
    { label: 'Dahabiya', note: 'A traveller’s houseboat with cabins aft and a striped awning on their roof. Going downstream the great yard is furled and the crew row or drift.', at: [-6, 5.6, 8] },
  ],
  influences: ['cook-tours'],
  revisions: [
    { year: 1877, note: 'By 1877 a floating pontoon serves a white paddle steamer. Thomas Cook’s firm had been agent for the government’s passenger boats since about 1870, and ran a fleet of its own from 1886. The model shows the steamer at about two thirds of its length.' },
    { year: 1930, note: 'By 1930 the bank is faced with stone pitching against the wash of the steamers, and a motor launch lies at the pontoon.' },
    { year: 1960, note: 'By 1960 a flat motor ferry carries cars and lorries over the river. The passenger steamer has gone: most people travel by train.' },
  ],
  build(b) {
    // only the shed stops a walker
    b.collider(6.6, 5, { at: [10.2, 0, -70.6] });
    const steam = b.since(1877);
    const pitched = b.since(1930);
    const motor = b.since(1960);

    const f = shore(b, { s: -1, land: 64, toe: 43.5, x0: -14.6, x1: 14.6, color: silt, seed: 2 });
    path(b, 1.4, 3.6, -75, -64, tint(silt, 0.05));

    // the cargo boat with its bow in the mud, its plank, and the porters
    gyassa(b, [-11.0, WATER, -44.6], Math.PI, { L: 15, furled: true, load: P.wheatStubble });
    plank(b, [-10.4, 0.0, -50.4], [-10.8, f(-55.6) + 0.12, -56.6], 0.5);
    person(b, [-10.7, 0.12, -54.4], Math.PI, { cloth: P.linenSail, head: P.gypsumWhite, load: P.linenSail });
    person(b, [-9.4, 0.05, -59.2], -2.4, { cloth: P.hajjBlue, head: P.gypsumWhite, load: P.linenSail });
    sacks(b, [-11.2, 0.05, -60.8], 0.1, 4, P.linenSail);
    sacks(b, [-7.6, 0.05, -61.6], -0.2, 3, P.linenSail);
    rope(b, [-11.0, 0.8, -51.8], [-13.4, 0.7, -57.4], 0.2);
    b.cyl(0.12, 0.95, P.palmLog, { at: [-13.4, 0, -57.4], segs: 6 });

    // jars from the potteries, on the bank and afloat
    waterJars(b, [6.0, 0.05, -61.6], 0.1, { kind: 'ballas', n: 7 });
    waterJars(b, [9.0, 0.05, -61.8], -0.05, { kind: 'ballas', n: 7 });
    jarRaft(b, 8.6, -25, 0.2);
    person(b, [7.4, 0.05, -60.2], 2.8, { cloth: P.hajjBlue, head: P.gypsumWhite });

    // a shed of mud and palm, a coffee seller under a mat, women filling jars
    b.group({ at: [10.2, 0, -70.6] }, () => {
      b.batterWall(6.6, 2.8, 5.0, P.mudPlasterNile, { batter: 0.03, door: { w: 1.1, h: 1.95, color: P.doorTurquoise, frame: P.palmLog, cavetto: false } });
      b.mudRoof(6.4, 4.8, P.mudPlasterNile, { at: [0, 2.8, 0], parapet: 0.35, spacing: 1.1 });
      b.panel(0.4, 0.4, tint(P.oakDark, -0.05), { at: [-2.1, 1.7, 2.45], facing: '+z' });
      b.panel(0.4, 0.4, tint(P.oakDark, -0.05), { at: [0, 1.7, -2.45], facing: '-z' });
      b.loose(() => b.box(1.7, 0.45, 1.0, P.caneGreen, { at: [1.6, 2.92, -0.6] }));
    });
    awning(b, [-6.6, 0.0, -68.6], 4.4, 3.4, 2.3, P.reedMat);
    b.box(3.2, 0.42, 0.7, P.mudPlasterNile, { at: [-6.6, 0, -69.6] });
    b.box(0.7, 0.7, 0.7, P.mudBrickEgypt, { at: [-8.1, 0, -67.8] });
    b.loose(() => b.cone(0.13, 0.2, P.windowLit, { at: [-8.1, 0.7, -67.8], segs: 5, jitter: false }));
    b.light([-7.6, 0.05, -67.4], 3, 0xff9a40);
    for (const [x, c] of [[-7.4, P.linenSail], [-6.2, P.hajjBlue]]) person(b, [x, 0.36, -69.5], 0, { cloth: c, head: P.gypsumWhite, sit: true });
    person(b, [2.6, f(-52), -52], 0.2, { cloth: P.black, head: P.black, load: P.terracotta });
    person(b, [4.0, f(-54), -54], Math.PI, { cloth: P.black, head: P.black, load: P.terracotta });
    donkeys(b, [1.0, 0.07, -67.0], 0.1, 1, P.caneGreen);

    // the houseboat drifting down with its awning up, and a cargo boat sailing up
    nileBoat(b, 'dahabiya', [0, WATER, 8], DOWN, { len: 26, sail: false });
    const stripes: number[] = [];
    // stripes over the kit's plain awning, which covers the after part of the cabin roof
    b.group({ at: [0, WATER, 8], rotY: DOWN }, () => {
      const [z0, z1, cw, y] = [-12.06, -4.94, 26 * 0.095 * 0.84, 26 * 0.125];
      for (let i = 0; i < 7; i++) {
        const [a, c] = [z0 + ((i + 0.05) * (z1 - z0)) / 7, z0 + ((i + 0.5) * (z1 - z0)) / 7];
        for (const k of [-1, 1]) quad(stripes, [k * (cw + 0.22), y + 2.28, a], [0, y + 2.64, a], [0, y + 2.64, c], [k * (cw + 0.22), y + 2.28, c]);
      }
      b.loose(() => soup(b, stripes, P.hajjBlue));
      oars(b, 4.2, 1.0, [2.4, 3.9, 5.4, 6.9], 3.4);
      for (const z of [-7, -9]) person(b, [0.4, y + 0.12, z], 1, { cloth: P.gypsumWhite, head: P.oak, sit: true });
    });
    gyassa(b, [1.4, WATER, 27], UP, { L: 17, lee: -1, load: P.thebanLimestone });

    // the far bank: beach, cane, a water wheel, a felucca
    shore(b, { s: 1, land: 61, toe: 47, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 1.5, 1.8, 60, 75, silt);
    crop(b, 4.0, 11.4, 66, 74.4, P.caneGreen, 1.8);
    crop(b, -7.8, 0, 69.8, 74.4, P.berseemGreen, 0.4);
    shaduf(b, [-5.2, 0, 59.4], Math.PI);
    person(b, [-4.6, 0.02, 61.2], Math.PI, { cloth: P.hajjBlue, head: P.gypsumWhite });
    farPalms(b);
    nileBoat(b, 'lateen', [7.4, WATER, 45.0], 0.5, { len: 8, sail: false });
    person(b, [2.6, 0.05, 61.6], Math.PI, { cloth: P.black, head: P.black, load: P.terracotta });
    donkeys(b, [4.6, 0.05, 63.2], -1.6, 1, P.caneGreen);
    for (const [x, z] of [[13.4, 50.2], [-12.6, 50.4], [-10.6, 48.6]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-6, 17], [8, -24], [9, -4], [-8, 38]]) ripple(b, x, z, 2.6);

    // the crossing: the wooden ferry, and from 1960 a flat motor ferry
    if (!motor) ferry(b, -3, -16, 0.12);
    else {
      b.loose(() => {
        b.group({ at: [-3, WATER, -16] }, () => {
          const c = P.hajjBlue;
          b.extrude([[-8.2, 0.9], [-6.6, -0.4], [6.6, -0.4], [8.2, 0.9]], 6.0, c, { rotY: -Math.PI / 2 });
          b.box(5.8, 0.06, 15.4, P.concreteDark, { at: [0, 0.9, 0] });
          b.sym((k) => {
            b.box(0.12, 0.7, 12.4, P.white, { at: [k * 2.9, 0.92, 0] });
            b.beam([0, 0.95, k * 7.8], [0, 2.3, k * 9.6], 4.4, 0.12, P.steel);
          });
          b.box(1.4, 2.3, 2.2, P.white, { at: [2.0, 3.2, 0] });
          for (const kz of [-1, 1]) b.box(0.12, 2.3, 0.12, P.steel, { at: [2.5, 0.92, kz] });
          for (const kz of [-1, 1]) b.box(0.12, 2.3, 0.12, P.steel, { at: [1.5, 0.92, kz] });
          b.box(1.7, 0.1, 2.6, c, { at: [2.0, 5.5, 0] });
          b.sym((k) => b.panel(1.0, 0.8, P.windowDark, { at: [2.0, 4.2, k * 1.1], facing: k > 0 ? '+z' : '-z' }));
          b.panel(1.6, 0.8, P.windowDark, { at: [1.3, 4.2, 0], facing: '-x' });
          car(b, 'sixties', P.cream, [-1.3, 0.96, 3.2], 0);
          // a lorry with sacks
          b.box(2.0, 0.5, 5.2, P.cladBlue, { at: [-0.9, 1.5, -3.0] });
          b.box(2.0, 1.5, 1.5, P.cladBlue, { at: [-0.9, 1.9, -1.1] });
          b.box(1.9, 1.0, 3.2, P.linenSail, { at: [-0.9, 2.0, -3.8] });
          b.panel(1.6, 0.6, P.windowDark, { at: [-0.9, 2.65, -0.35], facing: '+z', glow: false });
          for (const z of [-1.2, -4.4]) b.sym((k) => b.log(0.42, 0.3, P.black, { at: [-0.9 + k * 0.85, 0.94, z], segs: 8 }));
          person(b, [1.0, 0.96, 4.6], 0, { cloth: P.linenSail, head: P.gypsumWhite });
          person(b, [1.4, 0.96, -4.0], 0, { cloth: P.black, head: P.black });
        });
      });
    }

    // the pontoon and the boats of Mr Cook's age
    if (steam) {
      b.box(13, 0.95, 4.6, P.limewashNile, { at: [6.4, WATER - 0.3, -41.6] });
      b.box(13.1, 0.08, 4.7, P.oak, { at: [6.4, WATER + 0.65, -41.6] });
      b.loose(() => {
        for (const x of [0.2, 3.3, 9.5, 12.6]) for (const z of [-43.6, -39.6]) b.cyl(0.06, 2.6, P.shutterGreenNile, { at: [x, WATER + 0.7, z], segs: 5 });
      });
      b.loose(() => b.gable(13.0, 4.4, 0.7, P.linenSail, { at: [6.4, WATER + 3.3, -41.6], thick: 0.06 }));
      b.loose(() => {
        for (const z of [-43.7, -39.5]) b.box(13, 0.3, 0.06, P.reliefRed, { at: [6.4, WATER + 3.05, z], jitter: false });
      });
      b.box(2.2, 1.9, 1.8, P.shutterGreenNile, { at: [10.8, WATER + 0.73, -42.4] });
      for (const [x0, x1] of [[4.0, 4.0]]) {
        b.beam([x0, WATER + 0.72, -43.8], [x1, 0.16, -57.2], 1.5, 0.1, P.oak);
        b.sym((k) => b.beam([x0 + k * 0.75, WATER + 1.7, -43.8], [x1 + k * 0.75, 1.15, -57.2], 0.06, 0.06, P.limewashNile));
        for (const t of [0.05, 0.35, 0.65, 0.95]) b.sym((k) => b.beam([x0 + k * 0.75, WATER + 0.7 + t * 0.65, -43.8 - t * 13.4], [x0 + k * 0.75, WATER + 1.75 + t * 0.6, -43.8 - t * 13.4], 0.06, 0.06, P.limewashNile));
        for (const t of [0.4, 0.62]) b.sym((k) => b.beam([x0 + k * 0.6, FOOT, -43.8 - t * 13.4], [x0 + k * 0.6, WATER + 0.7 + t * 0.65, -43.8 - t * 13.4], 0.14, 0.14, P.palmLog));
      }
      for (const [x, c] of [[1.6, P.gypsumWhite], [2.6, P.cream], [8.0, P.hajjBlue]]) person(b, [x, WATER + 0.73, -41.2], x, { cloth: c, head: P.oak });
      // lamps on the pontoon
      for (const x of [0.2, 12.6]) {
        b.box(0.2, 0.28, 0.2, P.windowLit, { at: [x, WATER + 2.6, -39.45], jitter: false });
        b.light([x, WATER + 0.72, -40.0], 3.5, 0xffc070);
      }
      if (!motor) nileBoat(b, 'steamer', [0.4, WATER, -34.4], UP, { len: 28 });
    }
    if (pitched) {
      // slabs of stone laid on the slope either side of the gangway
      for (const [x0, x1] of [[-14.4, 3.0], [5.0, 14.4]]) {
        const s: number[] = [];
        const g: number[] = [];
        const h = through([[-54.9, 0.18], [-52.05, -0.08], [-49.2, -0.5], [-46.35, -0.9], [-44.6, -1.7]]);
        const zs = [-56.4, -54.9, -52.05, -49.2, -46.35, -44.6];
        for (let i = 0; i < zs.length - 1; i++) quad(s, [x0, h(zs[i]), zs[i]], [x0, h(zs[i + 1]), zs[i + 1]], [x1, h(zs[i + 1]), zs[i + 1]], [x1, h(zs[i]), zs[i]]);
        for (const x of [x0, x1]) quad(s, [x, FOOT, zs[0]], [x, FOOT, zs[5]], [x, h(zs[5]), zs[5]], [x, h(zs[0]), zs[0]]);
        quad(s, [x0, 0, zs[0]], [x1, 0, zs[0]], [x1, h(zs[0]), zs[0]], [x0, h(zs[0]), zs[0]]);
        for (const z of [-53.7, -52.4, -50.9, -49.6, -47.9]) quad(g, [x0, h(z) + 0.02, z], [x0, h(z + 0.09) + 0.02, z + 0.09], [x1, h(z + 0.09) + 0.02, z + 0.09], [x1, h(z) + 0.02, z]);
        for (let x = x0 + 1.4; x < x1; x += 1.7) for (let i = 1; i < 4; i++) quad(g, [x, h(zs[i]) + 0.02, zs[i]], [x, h(zs[i + 1]) + 0.02, zs[i + 1]], [x + 0.08, h(zs[i + 1]) + 0.02, zs[i + 1]], [x + 0.08, h(zs[i]) + 0.02, zs[i]]);
        soup(b, s, P.thebanLimestone);
        soup(b, g, tint(P.thebanLimestone, -0.12));
        b.box(x1 - x0, 0.24, 0.8, tint(P.thebanLimestone, 0.03), { at: [(x0 + x1) / 2, 0, -56.6] });
      }
      // the launch: a slim white hull with a glazed cabin
      hull(b, [-4.7, WATER, -41.6], UP, { L: 9, W: 2.3, side: 0.75, bow: 0.5, stern: 0, tipBow: 0.08, tipStern: 0.8, color: P.white, deck: P.oak, strake: P.doorRed }, (y) => {
        b.box(1.7, 0.7, 4.2, P.oak, { at: [0, y, -0.8] });
        b.box(1.6, 0.65, 4.0, P.windowDark, { at: [0, y + 0.7, -0.8] });
        b.box(2.0, 0.1, 4.8, P.white, { at: [0, y + 1.35, -0.8] });
        b.cyl(0.07, 0.8, P.iron, { at: [0.5, y + 1.4, -2.4], segs: 5 });
      });
    }
  },
};
