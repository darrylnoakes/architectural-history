import { P, camel, mix, shaduf, tint, type BuildingDef, type Builder } from '@ah/kit';
import { FOOT, UP, WATER, awning, crop, donkeys, farPalms, grainHeap, hull, jars, path, person, plank, quad, reeds, ripple, rope, sacks, shore, skiff, soup, squareSail, steering } from './shared';

const stone = P.silsilaSandstone;
const silt = mix(P.nileMud, P.desertSand, 0.36);
const T = 0.85;
/** The face of the quay. */
const Z = -51.4;

/** A stone with a hole through it, jutting from the quay wall, for a mooring rope. */
function pierced(b: Builder, x: number): void {
  const hole: [number, number][] = Array.from({ length: 5 }, (_, i) => [0.42 + Math.cos((i / 5) * 6.283) * 0.13, 0.3 + Math.sin((i / 5) * 6.283) * 0.13]);
  b.extrude([[-0.2, 0], [0.55, 0.08], [0.72, 0.3], [0.55, 0.55], [-0.2, 0.62]], 0.34, tint(stone, 0.06), { at: [x, 0.05, Z], rotY: -Math.PI / 2, holes: [hole] });
}

/** A flight down the face of the quay, running along it from x0 (top) toward x1. */
function wallStair(b: Builder, x0: number, x1: number): void {
  const n = 9;
  const run = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const top = T - ((i + 1) * (T - WATER + 0.35)) / n;
    b.box(Math.abs(run) + 0.02, top - FOOT, 1.35, tint(stone, i % 2 ? 0.02 : -0.02), { at: [x0 + (i + 0.5) * run, FOOT, Z + 0.62] });
  }
}

export const riverPort: BuildingDef = {
  id: 'river-port',
  name: 'Graeco-Roman river port',
  style: 'Roman Egypt',
  date: 'about 50 BC',
  summary:
    'The quay is now for trade. A long straight wall of sandstone, much of it taken from older buildings, lets several barges lie side on and unload at once, whatever the height of the river. ' +
    'On this bend, at Coptos, the desert road from the Red Sea met the Nile. Pepper, incense, pearls and cotton cloth came in on camels, were weighed and taxed, and went down the river to Alexandria; wine and oil in jars went the other way. ' +
    'Letters and accounts on papyrus and potsherds name the carriers, the soldiers and the shippers. ' +
    'The port of Coptos itself has not been excavated; quay walls of the age stand at Philae and Elephantine.',
  materials: ['reused sandstone blocks', 'mud brick, plastered', 'fired brick and lime mortar', 'timber and rope'],
  modelledOn: 'Generic for a port on the Coptos road; wall, stairs and pierced stones follow the quays of Philae and Elephantine',
  lookFor: [
    { label: 'Quay wall', note: 'Squared blocks in level courses, 26 m long in the model. A few still carry carving and paint from the buildings they came from.', at: [-3.2, 0.1, -51.2] },
    { label: 'Pierced mooring stone', note: 'A block juts from the wall with a hole through it for a rope. They are set at different heights because the river rose and fell by some seven metres in a year.', at: [3.6, 0.5, -50.7] },
    { label: 'Vaulted stores', note: 'A row of mud-brick barrel vaults side by side, each holding the next one up: cool, cheap and hard to burn.', at: [-7.6, 3.4, -65.8] },
    { label: 'Customs house', note: 'Goods from the East paid a quarter of their value at the border of the empire, and there were lesser tolls on the road. An inscription of AD 90 from Coptos lists the charges for each kind of traveller.', at: [9.4, 4.4, -66.4] },
    { label: 'Crane', note: 'Two poles lashed at the head, a rope and a pulley, and a winch at the foot swing a load from boat to quay.', at: [6.4, 5.2, -53.2] },
    { label: 'Square-sailed barge', note: 'The sail hangs from one yard across the mast, as it had for three thousand years. The three-cornered lateen comes to the Nile later.', at: [-2.0, 3.5, -46.8] },
  ],
  influences: ['monsoon-road'],
  revisions: [
    { year: 650, note: 'By about AD 650 half the quay is lost behind silt and the oriental trade is small. Barges load grain on account of the tax: after the conquest of 641 part of Egypt’s grain went to Arabia, by a canal from the Nile to the Red Sea that Amr ibn al-As had reopened in the early 640s.' },
  ],
  build(b) {
    // only the buildings stop a walker
    b.collider(13.8, 8.4, { at: [-7.6, 0, -69.8] });
    b.collider(10.4, 7.2, { at: [9, 0, -70.2] });
    const late = b.since(650);

    // the wall: coursed blocks, here and there one with old paint, a coping, and paving behind
    b.batterWall(27, T - FOOT, 7.2, stone, { at: [0, FOOT, Z - 3.6], batter: { front: 0.03, back: 0, side: 0 }, courses: 0.5 });
    b.box(27.1, 0.2, 1.1, tint(stone, 0.05), { at: [0, T - 0.02, Z - 0.52] });
    b.box(27, 0.12, 6.4, tint(stone, -0.02), { at: [0, T - 0.04, Z - 4.1] });
    b.box(27, T + 0.02, 5.2, tint(P.mudBrickEgypt, 0.02), { at: [0, 0, -61] });
    b.shed(5, 3.4, T, tint(silt, 0.05), { at: [1.4, 0, -65.2], high: '+z' });
    b.deck(27, 12, T + 0.08, { at: [0, 0, -57.4] });
    const joints: number[] = [];
    for (let i = 0; i < 13; i++) for (let k = 0; k < 3; k++) {
      const x = -13 + i * 2.05 + (k % 2) * 1.0;
      const y = -1.15 + k * 0.5 + 0.02;
      const z = Z + 0.04 - 0.03 * (y - FOOT);
      quad(joints, [x, y, z], [x + 0.05, y, z], [x + 0.05, y + 0.46, z], [x, y + 0.46, z]);
    }
    soup(b, joints, tint(stone, -0.12));
    for (const [x, y, c] of [[-11.4, -0.6, P.reliefRed], [-3.6, -0.1, P.egyptianBlue], [1.2, -0.62, P.reliefYellow], [9.0, -0.1, P.reliefRed]] as const) b.box(0.95, 0.34, 0.05, mix(c, stone, 0.45), { at: [x, y, Z - 0.05] });
    for (const x of [-12.2, -6.2, -1.6, 3.6, 12.6]) pierced(b, x);
    wallStair(b, -7.0, -11.6);
    wallStair(b, 7.0, 11.6);
    for (const x of [-9.2, -4, 2.2, 7.8]) b.cyl(0.2, 0.75, tint(stone, -0.04), { at: [x, T + 0.1, Z - 0.75], rTop: 0.16, segs: 7 });

    // stores: four brick vaults side by side
    b.box(13.8, 0.12, 9.4, silt, { at: [-7.6, 0, -69.8], jitter: false });
    b.brickVault(3.3, 8.0, 3.6, P.mudBrickEgypt, { at: [-7.6, 0.1, -69.8], n: 4, walls: 1.7, front: { kind: 'door', w: 1.2, h: 2.1, color: P.oakDark }, back: 'wall', wallColor: P.mudPlasterNile });
    // customs house: two storeys, plastered, a porch of stone columns, a flat roof lived on
    b.group({ at: [9.0, 0, -70.2] }, () => {
      const w = P.limewashNile;
      b.batterWall(10.4, 3.4, 7.2, w, { batter: 0.015, door: { w: 1.3, h: 2.5, color: P.cedarMast, frame: stone, cavetto: true } });
      b.batterWall(6.4, 2.9, 7.0, tint(w, -0.02), { at: [-1.9, 3.4, 0], batter: 0.015 });
      b.mudRoof(3.7, 6.8, P.mudPlasterNile, { at: [3.2, 3.4, 0], parapet: 0.6, logs: 0 });
      b.mudRoof(6.3, 6.9, P.mudPlasterNile, { at: [-1.9, 6.3, 0], parapet: 0.55, spacing: 1.2 });
      b.box(10.4, 0.6, 0.05, P.reliefRed, { at: [0, 0, 3.6], jitter: false });
      for (const x of [-4.0, -2.2, 0.2]) b.window(0.6, 0.85, { at: [x, 4.7, 3.47], facing: '+z', frame: stone, glass: tint(P.oakDark, -0.05) });
      for (const z of [-1.6, 1.4]) b.window(0.6, 0.7, { at: [-5.02, 4.7, z], facing: '-x', frame: stone, glass: tint(P.oakDark, -0.05) });
      for (const x of [-3.6, 0]) b.window(0.6, 0.7, { at: [x, 4.7, -3.47], facing: '-z', frame: stone, glass: tint(P.oakDark, -0.05) });
      b.stairs(1.0, 3.4, 4.6, 12, P.mudPlasterNile, { at: [4.8, 0, -1.0 - 0.2], rotY: Math.PI });
      // porch
      b.box(8.0, 0.2, 2.6, stone, { at: [0, 0, 4.8] });
      for (const x of [-3.3, -1.3, 1.3, 3.3]) b.column(0.2, 2.65, tint(stone, 0.06), { at: [x, 0.2, 5.75], order: 'tuscan', segs: 6 });
      b.box(7.4, 0.35, 0.42, tint(stone, 0.04), { at: [0, 2.85, 5.75] });
      b.box(7.9, 0.24, 2.75, P.mudPlasterNile, { at: [0, 3.2, 4.85] });
      // the balance and the clerk
      b.loose(() => b.cyl(0.06, 1.9, P.oakDark, { at: [2.3, 0.2, 5.0], segs: 5 }));
      b.loose(() => b.box(1.5, 0.07, 0.07, P.bronze, { at: [2.3, 2.0, 5.0] }));
      b.loose(() => {
        b.sym((k) => { b.box(0.03, 0.8, 0.03, P.bronze, { at: [2.3 + k * 0.7, 1.2, 5.0] }); b.cyl(0.26, 0.06, P.bronze, { at: [2.3 + k * 0.7, 1.16, 5.0], segs: 7 }); });
      });
      person(b, [-1.8, 0.2, 5.0], 0.4, { cloth: P.gypsumWhite, sit: true });
      // a lamp in the porch
      b.loose(() => b.cone(0.08, 0.16, P.windowLit, { at: [0.95, 1.7, 3.72], segs: 5, jitter: false }));
      b.light([0.9, 0.22, 4.4], 3, 0xffa048);
    });

    // the crane: sheer legs leaning over the water, a winch, a load in its sling
    const wood = P.cedarMast;
    b.sym((k) => b.beam([5.9 + k * 1.3, T, Z - 1.7], [5.9, 6.2, Z + 1.7], 0.18, 0.18, wood));
    b.beam([5.9, 6.1, Z + 1.7], [5.9, T, Z - 6.0], 0.06, 0.06, P.reedMat);
    b.loose(() => b.beam([5.9, 6.1, Z + 1.75], [5.9, 1.95, Z + 1.75], 0.05, 0.05, P.reedMat));
    b.loose(() => b.box(1.1, 0.7, 0.9, P.linenSail, { at: [5.9, 1.25, Z + 1.75], rotY: 0.3 }));
    b.log(0.16, 1.9, wood, { at: [5.9, T + 0.55, Z - 1.6], segs: 7 });
    for (const a of [0, 1.05, 2.1]) b.box(0.07, 1.2, 0.07, wood, { at: [6.75, T + 0.71 - 0.6 * Math.cos(a), Z - 1.6 + 0.6 * Math.sin(a) * -1], rot: [a, 0, 0] });
    b.box(0.3, 0.75, 0.3, stone, { at: [5.9, T, Z - 6.0] });

    // goods on the quay
    const y = T + 0.08;
    jars(b, [-1.6, y, -57.4], 5, 3, { h: 1.0, r: 0.19, color: 0xb9805c, pitch: 0.42 });
    jars(b, [-12.2, y, -60.6], 3, 3, { h: 0.95, r: 0.2, color: 0xa86d4b, pitch: 0.44 });
    sacks(b, [2.6, y, -60.4], 0.1, 4, P.linenSail);
    sacks(b, [-6.0, y, -61.6], -0.1, 4, P.reedMat);
    b.loose(() => b.box(1.2, 0.8, 0.8, P.oak, { at: [2.0, y, -56.6], rotY: 0.2 }));
    b.loose(() => b.box(0.9, 0.6, 0.7, P.oakDark, { at: [3.4, y, -56.9], rotY: -0.2 }));
    camel(b, [9.6, y, -59.6], -1.9, { kneeling: true, load: P.linenSail });
    camel(b, [12.2, y, -60.8], -1.5, { load: P.reedMat });
    for (const [x, z, r, l] of [[4.0, -55.2, 0, undefined], [-3.6, -55.6, 2.2, 0xa86d4b], [-8.4, -57.8, 1.4, undefined], [8.4, -57.2, 2.4, undefined], [0.4, -64.4, 0.2, P.linenSail]] as const) person(b, [x, z < -63 ? 0.45 : y, z], r, { cloth: [P.linenSail, P.reliefYellow, P.gypsumWhite][Math.abs(Math.round(x)) % 3], load: l });
    donkeys(b, [-1.0, 0.08, -71.0], 0, 1, 0xb9805c);

    // the far bank: a ferry punt at its landing, a shaduf, fields
    shore(b, { s: 1, land: 61, toe: 47, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 1.5, 1.8, 60, 75, silt);
    hull(b, [1.5, WATER, 43.6], 0, { L: 9, W: 3.2, side: 0.55, bow: 0.5, stern: 0.4, tipBow: 0.75, tipStern: 0.7, color: P.cedarMast }, (d) => {
      steering(b, 9, d, 0.9);
      person(b, [-0.5, d, 1.2], 0.2, { cloth: P.reliefYellow });
      person(b, [0.6, d, 0.4], -0.3, { cloth: P.linenSail, load: P.reedMat });
      person(b, [0.1, d + 0.1, -3.2], 0, { bare: true, pole: 3 });
    });
    crop(b, 4.0, 11.4, 66, 74.4, P.wheatStubble, 0.6);
    crop(b, -7.8, 0, 69.5, 74.4, P.berseemGreen, 0.4);
    shaduf(b, [-5.2, 0, 59.4], Math.PI);
    person(b, [-4.6, 0.02, 61.2], Math.PI, { bare: true });
    farPalms(b);
    person(b, [3.6, 0.05, 63], Math.PI, { cloth: P.gypsumWhite });

    // boats: a barge at the quay, another under sail upstream, a skiff
    hull(b, [-3.2, WATER, -47.4], UP, { L: 17, W: 5.0, side: 0.85, bow: 1.2, stern: 1.6, curl: 3.2, tipBow: 0.16, tipStern: 0.35, color: P.cedarMast, strake: late ? P.oakDark : P.reliefYellow }, (d) => {
      squareSail(b, 1.4, d, { w: 7.4, h: 5.2, mast: 7.4, foot: 1.9, furled: true });
      b.sym((k) => steering(b, 17, d, k * 1.5));
      b.box(2.8, 1.9, 3.0, P.stuccoIvory, { at: [0, d, -5.0] });
      b.vault(3.0, 3.2, P.reedMat, { at: [0, d + 1.9, -5.0], squash: 0.3, segs: 6 });
      if (late) {
        b.box(3.2, 0.7, 3.6, P.wheatStubble, { at: [0, d, -1.3] });
        b.box(2.6, 0.6, 2.4, P.wheatStubble, { at: [0, d, 4.0] });
      } else {
        jars(b, [0, d, -1.4], 4, 5, { h: 0.95, r: 0.19, color: 0xb9805c, pitch: 0.56 });
        b.box(2.0, 0.8, 2.0, P.linenSail, { at: [0, d, 4.0] });
      }
      person(b, [1.2, d, 2.4], 1, { cloth: P.linenSail });
    });
    plank(b, [-3.4, WATER + 1.0, -49.8], [-3.4, T + 0.24, -52.2], 0.8);
    rope(b, [-10.8, 0.4, -47.8], [-9.2, T + 0.75, -52.1], 0.2);
    rope(b, [4.6, 0.5, -47.8], [3.6, 0.35, -50.95], 0.15);
    hull(b, [0, WATER, 4], UP, { L: 14.5, W: 4.0, side: 0.75, bow: 1.1, stern: 1.6, curl: 3, tipBow: 0.14, tipStern: 0.3, color: tint(P.cedarMast, -0.03), strake: P.reliefRed }, (d) => {
      squareSail(b, 1.0, d, { w: 7.0, h: 5.8, mast: 8.2, foot: 1.8, brace: -0.65 });
      b.sym((k) => steering(b, 14.5, d, k * 1.2));
      b.box(2.2, 1.6, 2.4, P.stuccoIvory, { at: [0, d, -4.0] });
      person(b, [0.4, d, 4], 0, { cloth: P.linenSail });
    });
    skiff(b, [6.5, WATER, 27], 2.2, 4.8);
    person(b, [6.5, WATER + 0.3, 27], 2.2, { bare: true });

    // last, what the silt has done by 650
    if (late) {
      shore(b, { s: -1, land: 51.8, toe: 41.5, x0: 4.6, x1: 14.6, color: silt, seed: 1 });
      b.box(7.8, 1.5, 0.8, silt, { at: [9.3, FOOT + 1.0, -51.3] });
      grainHeap(b, [0.2, y, -54.8], 1.3);
      skiff(b, [10, WATER, -40.4], 1.2, 4.8);
      for (const [x, z] of [[7, -43], [11, -44.6], [13.4, -46]]) reeds(b, x, z, 10);
    } else {
      awning(b, [-9.4, y, -55.8], 4.2, 3.0, 2.3, P.linenSail, P.reliefRed);
    }
    for (const [x, z] of [[-13.8, 50.6], [13.4, 50.6], [-9.6, 52.4]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-6, 15], [8, -22], [-9, -30], [4, 34], [9, 10]]) ripple(b, x, z, 2.6);
  },
};
