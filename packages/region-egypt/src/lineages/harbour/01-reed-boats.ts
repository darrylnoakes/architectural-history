import { P, cow, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { FOOT, UP, WATER, crop, donkeys, farPalms, grainHeap, hull, jars, oars, path, person, plank, reeds, ripple, rope, sacks, shore, skiff, squareSail, steering, type Line } from './shared';

const silt = mix(P.nileMud, P.desertSand, 0.38);

/** Fish split and hung on lines between forked sticks. */
function fishRack(b: Builder, x: number, y: number, z: number, rotY: number): void {
  return b.loose(() => {
    b.group({ at: [x, y, z], rotY }, () => {
      for (const k of [-1, 0, 1]) for (const s of [-1, 1]) b.beam([k * 1.5, 0, s * 0.45], [k * 1.5, 1.55, -s * 0.06], 0.07, 0.07, P.palmLog);
      b.log(0.04, 3.4, P.palmLog, { at: [0, 1.38, 0], segs: 5 });
      for (let i = 0; i < 7; i++) b.box(0.15, 0.5, 0.05, i % 2 ? 0xb9a58c : 0xa58d74, { at: [-1.35 + i * 0.45, 0.86, 0], jitter: false });
    });
  });
}

/** A shelter of reeds and mats, open toward local +Z. */
function shelter(b: Builder, x: number, z: number, rotY: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.vault(2.8, 3.4, P.reedMat, { at: [0, 0.75, 0], squash: 0.85, segs: 8 });
    b.sym((k) => b.box(0.12, 0.8, 3.3, tint(P.reedMat, -0.05), { at: [k * 1.34, 0, 0] }));
    b.box(2.6, 1.5, 0.1, tint(P.reedMat, -0.08), { at: [0, 0, -1.6] });
    for (const d of [-1.7, 0, 1.7]) b.vault(2.95, 0.12, P.palmLog, { at: [0, 0.76, d], squash: 0.87, segs: 5 });
    b.box(2.3, 0.04, 2.8, tint(P.nileMud, -0.06), { at: [0, 0.03, 0] });
  });
}

export const reedBoats: BuildingDef = {
  id: 'reed-boats',
  name: 'Beach with reed boats',
  style: 'Naqada period and the first dynasties',
  date: 'about 3500 BC',
  summary:
    'The first harbour is a trodden slope of silt. Boats are pushed against it, tied to a stake and unloaded over the bow, and when the flood has gone down the landing is simply made again. ' +
    'Fishermen and herdsmen use skiffs of papyrus, bundled and lashed; heavier goods go in long boats of planks. The river does the work: the current carries a boat down towards the sea and the north wind blows it back. ' +
    'On this bend, where the Nile runs west, a boat bound upstream sails east with the wind on its side. ' +
    'No landing of this age has been found here. The boats are known from pots of the Naqada culture, from the Painted Tomb at Hierakonpolis and from hulls of about 3000 BC buried at Abydos.',
  materials: ['Nile silt', 'bundled papyrus', 'sewn and lashed planks', 'reed matting', 'acacia and palm posts'],
  modelledOn: 'Generic; the boats follow painted Naqada pots and the planked hulls of Abydos',
  lookFor: [
    { label: 'Papyrus skiff', note: 'Bundles of papyrus stems tied tight with rope, the two ends pulled up and bound. It lasts some months and costs nothing but labour.', at: [-7.4, -0.1, -45.3] },
    { label: 'Planked boat with a cabin', note: 'The bigger hull is of short planks sewn together with rope through slots, not nailed. A cabin of matting stands amidships.', at: [2.2, 1.6, -46.6] },
    { label: 'Mooring stake', note: 'A post driven into the silt with a mallet. In later Egyptian "to land at the mooring post" was a phrase for dying.', at: [0.2, 0.8, -53.2] },
    { label: 'Fish rack', note: 'Perch and catfish are split and hung to dry in the sun and wind.', at: [-9.8, 1.5, -61.5] },
    { label: 'Path on the far bank', note: 'The other bank has its own fields and beach. People and cattle cross by boat or swim; there will be no bridge for five thousand years.', at: [1.5, 0.3, 63] },
  ],
  influences: ['cedar'],
  revisions: [
    { year: -2400, note: 'By about 2400 BC a small quay of mud brick stands on the beach, and cargo boats carry a tall square sail on a two-legged mast, as reliefs in Old Kingdom tombs show. Such boats brought grain and stone to the capital at Memphis.' },
    { year: -1950, note: 'By about 1950 BC a grain store stands behind the landing: round silos in a walled yard, filled over the top and emptied at the foot, like those in the wooden models of the time.' },
  ],
  build(b) {
    b.noCollide();
    const quay = b.since(-2400);
    const store = b.since(-1950);
    const f: Line = shore(b, { s: -1, land: 63.5, toe: 43, x0: -14.6, x1: 14.6, color: silt, seed: 2 });
    b.box(4.2, 0.07, 11.6, tint(silt, 0.05), { at: [1.4, 0, -69], jitter: false });

    // two reed skiffs, one drawn up
    skiff(b, [-7.4, WATER, -44.6], 2.75, 5.6);
    skiff(b, [-11.4, f(-54) + 0.18, -54], 0.35, 4.6);
    skiff(b, [6.5, WATER, 8], UP + 0.15, 5.2);
    person(b, [6.9, WATER + 0.3, 8.05], UP, { bare: true, pole: 2.6 });
    person(b, [5.0, WATER + 0.35, 7.8], UP, { bare: true, sit: true });
    b.loose(() => b.beam([-7.1, WATER + 0.7, -47.2], [-7.6, f(-52) + 0.5, -52], 0.04, 0.04, P.reedMat));

    // stakes, with a mallet by one of them
    for (const [x, z] of [[0.2, -53.2], [-7.6, -52.1], [5.4, -53.6]]) b.cyl(0.11, 1.0, P.palmLog, { at: [x, f(z) - 0.2, z], rTop: 0.09, segs: 6, rot: [0.12, 0, 0.05] });
    b.loose(() => b.beam([0.7, f(-53.4) + 0.08, -53.4], [1.4, f(-53.4) + 0.08, -53.1], 0.14, 0.14, P.palmLog));

    // fish, nets, pots and the people of the beach
    fishRack(b, -9.8, 0.05, -61.5, 0.15);
    fishRack(b, -10.4, 0.05, -64.4, 0.05);
    shelter(b, -11.6, -69.6, 0.6);
    shelter(b, 11.6, -71.0, -0.5);
    jars(b, [5.6, 0.05, -62.2], 4, 3, { h: 0.55, r: 0.21, color: 0xa65f45 });
    jars(b, [7.9, 0.05, -62.4], 2, 3, { h: 0.5, r: 0.22, color: 0xb98f6b });
    sacks(b, [3.9, 0.05, -59.4], 0.2, 3, P.reedMat);
    for (const [x, z, r, bare] of [[-8.6, -60.2, 2.6, true], [4.6, -61.2, 0.4, true], [1.7, -56.6, 0.2, false], [-4.4, -57.5, 1.2, true]] as const) person(b, [x, f(z), z], r, { bare, load: x === 1.7 ? P.reedMat : undefined });
    if (!quay) {
      // the long boat of the painted pots: a sickle of planks, two huts of matting, a standard on a pole
      hull(b, [2.2, WATER, -46.2], Math.PI, { L: 13, W: 2.3, side: 0.5, bow: 1.9, stern: 1.9, curl: 2.6, tipBow: 0.08, tipStern: 0.1, color: P.cedarMast, strake: P.reliefRed }, (y) => {
        for (const [z, l] of [[1.0, 1.9], [-1.5, 1.7]]) {
          b.vault(1.7, l, P.reedMat, { at: [0, y + 0.8, z], squash: 0.75, segs: 6 });
          b.sym((k) => b.box(0.08, 0.85, l, tint(P.reedMat, -0.06), { at: [k * 0.8, y, z] }));
          for (const e of [-1, 1]) b.box(1.5, 0.8, 0.06, tint(P.reedMat, -0.1), { at: [0, y, z + (e * (l - 0.1)) / 2] });
        }
        b.cyl(0.06, 3.2, P.palmLog, { at: [0.5, y, -0.25], segs: 5 });
        b.box(0.75, 0.13, 0.1, P.reliefYellow, { at: [0.5, y + 3.0, -0.25] });
        b.sym((k) => b.beam([0.5 + k * 0.2, y + 2.9, -0.25], [0.5 + k * 0.34, y + 2.35, -0.25], 0.09, 0.03, P.reliefRed));
        b.box(0.06, 1.1, 0.5, P.papyrusGreen, { at: [0, y + 1.6, 5.8], rot: [0.5, 0, 0] });
        steering(b, 13, y, 0.7);
        oars(b, 2.3, y, [3.2, 2.4, -3.0, -3.8], 2.4);
        person(b, [0, y + 0.55, -4.9], 0, { bare: true });
      });
    } else {
      // the quay: a block of mud brick with a ramp of rubble, and the sailing boat beside it
      const q = P.mudBrickEgypt;
      b.batterWall(5.6, 0.45 - FOOT, 10.6, q, { at: [9.2, FOOT, -53.6], batter: 0.05, courses: 0.5 });
      b.box(5.5, 0.1, 10.4, tint(q, 0.06), { at: [9.2, 0.42, -53.6] });
      b.shed(3.4, 3.0, 0.5, tint(q, -0.04), { at: [9.2, 0, -60.3], high: '+z' });
      b.deck(5.2, 10.4, 0.5, { at: [9.2, 0, -53.6] });
      for (const [x, z] of [[6.9, -49.2], [6.9, -55]]) b.cyl(0.13, 0.7, P.palmLog, { at: [x, 0.5, z], segs: 6 });
      sacks(b, [10.2, 0.52, -51.4], 0.1, 3, P.wheatStubble);
      jars(b, [10.4, 0.52, -54.4], 3, 3, { h: 0.7, r: 0.2, color: P.terracotta });
      hull(b, [2.2, WATER, -46.2], Math.PI, { L: 14, W: 3.6, side: 0.62, bow: 1.4, stern: 1.6, curl: 3, tipBow: 0.12, tipStern: 0.2, color: P.cedarMast, strake: P.limewashNile }, (y) => {
        b.box(2.2, 1.5, 3.0, P.reedMat, { at: [0, y, -1.8] });
        b.vault(2.3, 3.2, tint(P.reedMat, 0.03), { at: [0, y + 1.5, -1.8], squash: 0.35, segs: 6 });
        for (const z of [-2.9, -1.8, -0.7]) b.sym((k) => b.box(0.06, 1.5, 0.12, P.reliefRed, { at: [k * 1.12, y, z], jitter: false }));
        squareSail(b, 2.2, y, { w: 3.4, topW: 5.0, h: 5.6, mast: 8.2, foot: 1.5, bipod: true, furled: true });
        b.sym((k) => steering(b, 14, y, k * 0.9));
        person(b, [0.4, y + 0.3, -5.2], 0, { bare: true });
      });
      plank(b, [5.2, WATER + 0.65, -49.5], [6.7, 0.48, -50.6]);
    }
    rope(b, [0.2, f(-53.2) + 0.55, -53.2], [1.6, 0.2, -51.8], 0.15);

    if (quay) {
      // another of the same kind under sail, bound upstream with the wind on its side
      hull(b, [-1.5, WATER, -10], UP, { L: 13, W: 3.3, side: 0.6, bow: 1.3, stern: 1.5, curl: 3, tipBow: 0.12, tipStern: 0.2, color: P.cedarMast }, (y) => {
        squareSail(b, 1.8, y, { w: 3.4, topW: 5.0, h: 6.0, mast: 8.4, foot: 1.6, bipod: true, brace: -0.65 });
        b.sym((k) => steering(b, 13, y, k * 0.9));
        b.box(1.9, 0.8, 2.6, P.thebanLimestone, { at: [0, y, -1.2] });
        person(b, [0.2, y + 0.3, -4.9], 0, { bare: true });
        person(b, [-0.5, y, 3.6], 0, { bare: true });
      });
    }
    if (store) {
      const m = P.mudPlasterNile;
      b.group({ at: [9.2, 0, -68.6] }, () => {
        for (const [x, z, w, d] of [[0, -3.3, 9.4, 0.5], [-4.45, 0, 0.5, 6.4], [4.45, 0, 0.5, 6.4], [-3.0, 3.2, 3.4, 0.5], [2.95, 3.2, 3.5, 0.5]]) b.batterWall(w, 1.9 + (z === -3.3 ? 0.2 : 0), d, m, { at: [x, 0, z], batter: 0.04 });
        for (const [x, z, r] of [[-2.5, -1.3, 1.35], [0.4, -1.4, 1.45], [3.0, -1.2, 1.15]]) b.silo(r, r * 2.4, tint(P.mudPlasterNile, 0.04), { at: [x, 0, z] });
        grainHeap(b, [2.2, 0.02, 1.5], 0.95);
        person(b, [0.7, 0, 1.6], 1.4, { bare: true });
        sacks(b, [-2.6, 0.02, 1.8], 0, 2, P.linenSail);
      });
    }
    donkeys(b, [2.0, 0.07, quay ? -65.5 : -67], 0.15, 1, P.reedMat);

    // the far bank: a beach, a path, a herdsman's shelter, barley, palms
    const g = shore(b, { s: 1, land: 61, toe: 45, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 1.5, 1.8, 60, 75, silt);
    crop(b, -7.6, 0, 63.5, 74.4, P.wheatGreen, 0.55);
    crop(b, 3.4, 10.6, 65.5, 74.4, P.wheatStubble, 0.6);
    farPalms(b);
    shelter(b, -11.0, 62.6, 2.6);
    cow(b, [5.6, 0.05, 62.6], -1.9, { color: 0x9a6b4a });
    person(b, [3.4, 0.05, 62.4], 1.9, { bare: true, pole: 1.4 });
    skiff(b, [-2.2, WATER, 45.4], 0.5, 4.8);
    b.cyl(0.1, 1.0, P.palmLog, { at: [0.2, g(51) - 0.2, 51], segs: 5 });
    for (const [x, z] of [[-13.6, -50.5], [13.4, 50.6], [12.2, 48.8], [-12.6, 50.4], [-10.6, 48.6]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-6, 20], [8, -22], [-9, -30], [4, 32], [10, -2]]) ripple(b, x, z, 2.6);
  },
};
