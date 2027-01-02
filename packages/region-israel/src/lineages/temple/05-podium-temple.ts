import * as THREE from 'three';
import { P, donkey, mix, tint, waterJars, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { flame } from './shared';

const PH = 1.8, CH = 7; // podium and columns

/** A Corinthian column: a stuccoed limestone shaft on a moulded base, a marble capital with two rows of leaves. */
function corinthian(b: Builder, at: Vec3, shaft: number, marble: number): void {
  const q = { jitter: false as const }, r = 0.37, cap = 0.86;
  b.group({ at }, () => {
    b.box(1.04, 0.14, 1.04, marble, q);
    b.lathe([[0.52, 0.14], [0.52, 0.24], [0.43, 0.28], [0.47, 0.36], [r, 0.42]], marble, { segs: 14, ...q });
    b.cyl(r, CH - cap - 0.4, shaft, { at: [0, 0.4, 0], rTop: r * 0.86, segs: 14, ...q });
    const y = CH - cap;
    b.lathe([[r * 0.98, y - 0.05], [r * 0.98, y], [r * 0.84, y + 0.02], [r * 0.9, y + 0.5], [r * 1.35, y + 0.74]], marble, { segs: 12, ...q });
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
      b.group({ at: [0, y + k * 0.26, 0], rotY: ((i + k * 0.5) / 8) * Math.PI * 2 }, () => {
        b.add(new THREE.ConeGeometry(0.15, 0.4, 3).translate(0, 0.2, 0), tint(marble, -0.03), { at: [0, 0, r * 0.84], rot: [0.28, 0, 0], ...q });
      });
    }
    for (let i = 0; i < 4; i++) b.group({ rotY: Math.PI / 4 + (i * Math.PI) / 2 }, () => b.box(0.15, 0.24, 0.2, marble, { at: [0, y + 0.48, r * 1.42], ...q }));
    b.box(1.02, 0.14, 1.02, marble, { at: [0, y + 0.72, 0], ...q });
  });
}

export const podiumTemple: BuildingDef = {
  id: 'podium-temple',
  name: 'Roman podium temple',
  style: 'Roman imperial, Corinthian',
  date: 'about 205',
  summary:
    'In 199 or 200 the emperor Septimius Severus gave Lydda the rank of a city and the name Diospolis, "city of Zeus". Its coins show Zeus, and a temple front of four columns with the goddess of the city’s fortune inside. ' +
    'No temple has been found there. This one is a guess, put together from temples that stand in other cities of the region. ' +
    'It is raised on a podium, has columns only across the front and is approached by one broad stair, as in Italy; Greek temples have steps on every side. Sacrifice was made at the altar outside, and few people went into the room behind the door. ' +
    'Jews, Samaritans and Christians lived in the same town, and their teachers forbade them its rites.',
  materials: ['limestone ashlar', 'marble shipped from abroad', 'stucco', 'timber and roof tiles', 'bronze'],
  influences: ['roman-city'],
  modelledOn:
    'Invented. The type follows the temples at Kedesh and Omrit, both in the far north of the country, reduced to a podium of 11 by 18 m; the temple at Omrit, rebuilt more than once, was 14 to 18 m wide and 20 to 25 m long. The four columns follow the coins of Diospolis, which show a formula and not a portrait. On the coins an arch rises over the middle columns; here the front is plain.',
  revisions: [
    {
      year: 330,
      note: 'Constantine, sole emperor since 324, favours the Christians, and his successors order the temples closed. Here the altar has gone and traders have set up stalls in the court. That is a guess from other cities: nothing is recorded of this one.',
    },
  ],
  lookFor: [
    { label: 'Podium', note: 'A platform of squared stone 1.8 m high with a moulding at its foot and head. It lifts the temple over the street.', at: [5.6, 1.0, -7] },
    { label: 'Corinthian capital', note: 'Two rows of carved acanthus leaves under a square slab. Marble capitals came ready cut by sea from the quarries of Asia Minor.', at: [4.45, 8.5, 1.1] },
    { label: 'Pediment', note: 'The triangle at the end of the roof. Many held sculpture; it is left blank here because nothing is known.', at: [0, 11.0, 1.2] },
    { label: 'Altar', note: 'Animals and incense were burnt here, in the open, in front of the steps.', at: [0, 1.5, 10.4] },
    { label: 'Statue base', note: 'Cities put up statues of emperors and donors. Only a plain block is shown.', at: [6.6, 2.9, 9.6] },
  ],
  build(b) {
    const q = { jitter: false as const }, lime = P.mizziLimestone, fine = P.melekeLimestone, stucco = tint(P.limePlasterLevant, 0.01), marble = mix(P.marble, P.melekeLimestone, 0.25);
    const X = 5.5, Z0 = -16.2, Z1 = 1.8, top = PH + CH, W = 13, zS = -18.4, zN = 18.6;
    // ---- the court: slabs, and a wall all round with a gate to the street
    b.box(W * 2 - 0.6, 0.12, zN - zS - 0.4, tint(P.paving, 0.01), { at: [0, 0, (zN + zS) / 2], ...q });
    for (let i = 0; i < 9; i++) b.box(W * 2 - 1.4, 0.02, 0.07, tint(P.paving, -0.09), { at: [0, 0.115, 3 + i * 1.75], ...q });
    for (let i = 0; i < 11; i++) b.box(0.07, 0.02, 15, tint(P.paving, -0.09), { at: [-11.5 + i * 2.3, 0.117, 10.5], ...q });
    b.sym((s) => {
      b.ashlar(0.6, 2.9, zN - zS, lime, { at: [s * (W - 0.3), 0, (zN + zS) / 2], manner: 'block', course: 0.6, stone: 1.3, stones: 90, only: [s > 0 ? '+x' : '-x', s > 0 ? '-x' : '+x'], ...q, seed: 3 });
      b.box(0.86, 0.2, zN - zS + 0.2, fine, { at: [s * (W - 0.3), 2.9, (zN + zS) / 2], ...q });
      b.ashlar(W - 0.6 - 4.4, 2.9, 0.6, lime, { at: [s * (W - 0.6 + 4.4) / 2, 0, zN - 0.32], manner: 'block', course: 0.6, stone: 1.3, stones: 40, only: ['+z', '-z'], ...q, seed: 4 });
      b.box(W - 0.6 - 4.4, 0.2, 0.86, fine, { at: [s * (W - 0.6 + 4.4) / 2, 2.9, zN - 0.32], ...q });
      // the gate posts
      b.box(1, 3.5, 1, fine, { at: [s * 4.2, 0, zN - 0.5], ...q });
      b.box(1.25, 0.24, 1.25, fine, { at: [s * 4.2, 3.5, zN - 0.5], ...q });
    });
    b.ashlar(W * 2 - 1.2, 2.9, 0.6, lime, { at: [0, 0, zS + 0.3], manner: 'block', course: 0.6, stone: 1.3, stones: 70, only: ['-z'], ...q, seed: 5 });
    b.box(W * 2 - 1, 0.2, 0.86, fine, { at: [0, 2.9, zS + 0.3], ...q });

    // ---- the podium and its stair between two cheek walls
    const D = Z1 - Z0, zm = (Z0 + Z1) / 2;
    b.solid(() => {
      b.ashlar(X * 2, PH - 0.02, D, lime, { at: [0, 0, zm], manner: 'block', course: 0.5, stone: 1.3, stones: 130, only: ['+x', '-x', '-z'], ...q, seed: 6 });
      b.box(X * 2 + 0.44, 0.3, D + 0.44, fine, { at: [0, 0.02, zm], ...q });
      b.box(X * 2 + 0.36, 0.22, D + 0.36, fine, { at: [0, PH - 0.2, zm], ...q });
      b.stairs(X * 2 - 1.8, PH, 4, 10, fine, { at: [0, 0.02, Z1 + 2.18] });
      b.sym((s) => {
        b.box(0.9, PH - 0.35, 4, lime, { at: [s * (X - 0.45), 0, Z1 + 2.15], ...q });
        b.box(1.04, 0.2, 4.1, fine, { at: [s * (X - 0.45), PH - 0.38, Z1 + 2.2], ...q });
      });
    });

    // ---- the closed room, with flat pilasters, behind a porch 4.4 m deep
    const cz = -3, K = X - 0.55, wallH = CH;
    b.ashlar(K * 2, wallH, cz - Z0 - 0.5, stucco, { at: [0, PH, (cz + Z0 + 0.5) / 2], manner: 'block', course: 0.78, stone: 1.7, stones: 150, joint: tint(stucco, -0.07), only: ['+x', '-x', '-z'], ...q, seed: 8 });
    const pil = (x: number, z: number, a: number) => b.group({ at: [x, PH, z], rotY: a }, () => {
      b.box(0.78, 0.36, 0.2, marble, { at: [0, 0, 0.04], ...q });
      b.box(0.62, CH - 0.8, 0.14, fine, { at: [0, 0.3, 0.02], ...q });
      b.box(0.7, 0.5, 0.2, marble, { at: [0, CH - 0.74, 0.04], ...q });
      b.box(0.9, 0.26, 0.28, marble, { at: [0, CH - 0.26, 0.05], ...q });
    });
    b.sym((s) => {
      for (const z of [cz - 0.4, -6.4, -9.3, -12.2, Z0 + 0.95]) pil(s * K, z, (s * Math.PI) / 2);
      pil(s * (K - 0.38), cz, 0);
      pil(s * (K - 0.38), Z0 + 0.5, Math.PI);
      pil(s * 1.6, Z0 + 0.5, Math.PI);
    });
    // the door: bronze leaves in a marble frame with a small cornice
    b.panel(2.9, 4.9, marble, { at: [0, PH, cz], depth: 0.16 });
    b.panel(2.2, 4.5, tint(P.bronze, -0.05), { at: [0, PH, cz], depth: 0.2 });
    b.box(0.06, 4.4, 0.05, tint(P.bronze, -0.18), { at: [0, PH, cz + 0.21], ...q });
    b.sym((s) => { for (let i = 0; i < 3; i++) b.panel(0.76, 1.1, tint(P.bronze, 0.06), { at: [s * 0.55, PH + 0.3 + i * 1.4, cz], depth: 0.24 }); });
    b.box(3.4, 0.28, 0.5, marble, { at: [0, PH + 4.9, cz + 0.2], ...q });

    // ---- four columns across the porch
    for (const x of [-4.5, -1.6, 1.6, 4.5]) corinthian(b, [x, PH, Z1 - 0.75], stucco, marble);

    // ---- entablature, dentils and cornice, the pediment and the tiled roof
    const e = [[0, 0.5, 0.0], [0.5, 0.46, -0.05], [0.96, 0.2, 0.12]] as const, EW = K * 2 + 0.24, EZ0 = Z0 + 0.38, EZ1 = Z1 - 0.28, ED = EZ1 - EZ0, em = (EZ0 + EZ1) / 2;
    e.forEach(([y, h, out], i) => b.box(EW + out * 2, h, ED + out * 2, i === 1 ? tint(fine, -0.02) : fine, { at: [0, top + y, em], ...q }));
    b.box(EW + 0.7, 0.2, ED + 0.7, fine, { at: [0, top + 1.16, em], ...q });
    for (let i = 0; i < 24; i++) b.box(0.2, 0.17, 0.14, fine, { at: [-EW / 2 + (EW * (i + 0.5)) / 24, top + 0.98, EZ1 + 0.17], ...q });
    b.sym((s) => { for (let i = 0; i < 24; i++) b.box(0.14, 0.17, 0.32, fine, { at: [s * (EW / 2 + 0.17), top + 0.98, EZ0 + (ED * (i + 0.5)) / 24], ...q }); });
    const ry = top + 1.36, rise = 2.25;
    b.gable(EW + 0.2, ED - 0.1, rise, P.romanTile, { at: [0, ry, em], ridge: 'z', overhang: 0.3, wall: tint(fine, -0.03), thick: 0.16 });
    // the raking cornices, and the ridges of the cover tiles
    const hw = EW / 2 + 0.4, slope = rise / (EW / 2 + 0.1), rk = (x: number) => ry + rise - Math.abs(x) * slope;
    for (const z of [EZ1 + 0.12, EZ0 - 0.12]) b.sym((s) => b.beam([0, ry + rise + 0.02, z], [s * hw, rk(hw) + 0.02, z], 0.5, 0.26, fine, q));
    b.sym((s) => { for (let i = 0; i < 15; i++) { const z = EZ0 + 0.7 + ((ED - 1.4) * i) / 14; b.beam([s * 0.1, rk(0.1) + 0.2, z], [s * hw, rk(hw) + 0.2, z], 0.16, 0.08, tint(P.romanTile, -0.04), q); } });
    b.box(0.34, 0.18, ED - 0.4, tint(P.romanTile, 0.02), { at: [0, ry + rise + 0.12, em], ...q });
    // plain blocks at the three angles
    b.box(0.5, 0.55, 0.5, marble, { at: [0, ry + rise + 0.12, EZ1 + 0.1], ...q });
    b.sym((s) => b.box(0.5, 0.45, 0.5, marble, { at: [s * (hw - 0.3), ry + 0.12, EZ1 + 0.1], ...q }));

    // ---- statue bases with plain blocks, lamps at the door
    b.sym((s) => {
      const x = s * 6.6;
      b.lasting(() => {
        b.box(1.5, 0.3, 1.5, fine, { at: [x, 0.1, 9.6], ...q });
        b.box(1.1, 1.2, 1.1, marble, { at: [x, 0.4, 9.6], ...q });
        b.box(1.35, 0.18, 1.35, marble, { at: [x, 1.6, 9.6], ...q });
        if (!(s < 0 && b.since(330))) b.box(0.6, 1.1, 0.5, marble, { at: [x, 1.78, 9.6], ...q });
      });
      b.collider(1.5, 1.5, { at: [x, 0, 9.6] });
      flame(b, [s * 1.9, PH + 2.6, cz + 0.32], 1.1, 0);
      b.box(0.16, 0.12, 0.3, P.bronze, { at: [s * 1.9, PH + 2.48, cz + 0.3], ...q });
      b.collider(1, 1, { at: [s * 4.2, 0, zN - 0.5] });
      b.collider(0.6, zN - zS, { at: [s * (W - 0.3), 0, (zN + zS) / 2] });
      b.collider(8, 0.6, { at: [s * 8.4, 0, zN - 0.32] });
      b.collider(0.9, 4, { at: [s * (X - 0.45), 0, Z1 + 2.15] });
    });
    b.light([0, 0.12, 8], 4.2, 0xffb060);
    b.collider(W * 2, 0.6, { at: [0, 0, zS + 0.3] });
    b.collider(K * 2, cz - Z0 - 0.5, { at: [0, 0, (cz + Z0 + 0.5) / 2] });
    b.deck(X * 2, Z1 - cz, PH, { at: [0, 0, (Z1 + cz) / 2] });
    for (let i = 0; i < 10; i++) b.deck(X * 2 - 1.8, 0.4, (PH * (i + 1)) / 10, { at: [0, 0, Z1 + 4.18 - (i + 0.5) * 0.4] });

    // ---- the altar, until about 330; then the stalls of a market
    if (!b.since(330)) {
      b.box(2.8, 0.26, 2.2, fine, { at: [0, 0.1, 10.4], ...q });
      b.box(1.9, 0.95, 1.3, marble, { at: [0, 0.36, 10.4], ...q });
      b.box(2.2, 0.18, 1.6, marble, { at: [0, 1.31, 10.4], ...q });
      b.sym((s) => b.log(0.12, 1.5, marble, { at: [s * 0.95, 1.46, 10.4], axis: 'z', segs: 8, ...q }));
      b.box(1.3, 0.04, 1, tint(P.mosaicBlack, 0.1), { at: [0, 1.49, 10.4], ...q });
      flame(b, [0, 1.52, 10.4], 1.7, 0);
      b.collider(2.2, 1.6, { at: [0, 0, 10.4] });
    } else {
      const cloth = [P.linenSail, P.mosaicOchre, mix(P.frescoRed, P.linenSail, 0.35), P.goatHair, P.linenSail];
      ([[-10.2, 14.4, 1.57], [-10.2, 6.2, 1.57], [10.2, 6.6, -1.57], [10.2, 13.6, -1.57], [-1.2, 11.2, 0]] as const).forEach(([x, z, a], i) => {
        b.group({ at: [x, 0.12, z], rotY: a }, () => {
          b.loose(() => {
            for (const px of [-1.5, 1.5]) { b.box(0.1, 2.5, 0.1, P.cedarBeam, { at: [px, 0, -0.9], ...q }); b.box(0.1, 2.05, 0.1, P.cedarBeam, { at: [px, 0, 0.9], ...q }); }
            b.beam([0, 2.52, -1.1], [0, 2.0, 1.15], 3.4, 0.05, cloth[i], q);
            b.box(2.8, 0.75, 0.8, P.cedarBeam, { at: [0, 0, 0.3], ...q });
            for (let k = 0; k < 4; k++) b.cyl(0.2, 0.18, [P.barleyField, P.oliveLeaf, P.terracotta, P.mosaicRed][(k + i) % 4], { at: [-1 + k * 0.66, 0.75, 0.3], rTop: 0.26, segs: 7, ...q });
          });
        });
        b.collider(i < 4 ? 1.6 : 3, i < 4 ? 3 : 1.6, { at: [x, 0, z] });
      });
      waterJars(b, [4, 0.12, 13.6], 0.2, { kind: 'ballas', n: 6 });
      donkey(b, [3.2, 0.12, 15.6], -1.2, { panniers: true });
    }
  },
};
