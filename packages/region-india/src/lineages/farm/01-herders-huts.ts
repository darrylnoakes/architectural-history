import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { opening, pot, thorns } from '../home/shared';
import { Q, SHADE, Soup, bunds, crop, crops, hearth, mirror, oneOf, trait, type Crop, type Mirror, type Rect } from './shared';
import type { Builder } from '@ah/kit';

/** A round hut of reeds and mud, its doorway toward angle `door` (0 is the front): about 150 triangles. */
function hut(b: Builder, m: Mirror, x: number, z: number, r: number, turn: number, mud: number, thatch: number): void {
  const [wall, rise, over] = [1.85, r * 1.05, 0.6];
  b.group({ at: m.p(x, 0, z), rotY: m.r(turn) }, () => {
    b.cyl(r + 0.45, 0.12, P.dungFloor, { segs: 11, ...Q });
    b.lathe([[r + 0.04, 0.1], [r, wall]], mud, { segs: 11, rotY: Math.PI / 11, ...Q });
    const f = r * Math.cos(Math.PI / 11);
    opening(b, 0.95, 1.5, 'flat', SHADE, [0, 0.12, f + 0.03], '+z', 0.03);
    for (const k of [0.52, -0.52]) b.box(0.1, 1.55, 0.12, P.oakDark, { at: [k, 0.1, f + 0.05], ...Q });
    b.box(1.3, 0.1, 0.14, P.oakDark, { at: [0, 1.62, f + 0.05], ...Q });
    const e = r + over;
    const y = wall - over * (rise / e) + 0.05;
    b.lathe([[e - 0.12, y - 0.16], [e, y], [e * 0.5, y + rise * 0.54], [0, y + rise + 0.2]], thatch, { segs: 11, ...Q });
    b.lathe([[e * 0.62, y + rise * 0.47], [e * 0.3, y + rise * 0.82], [0.1, y + rise + 0.4], [0, y + rise + 0.4]], tint(thatch, 0.05), { segs: 11, ...Q });
  });
  b.collider(r * 2, r * 2, { at: m.p(x, 0, z) });
}

/** c. 580 BC: herders who also plant, on the edge of the forest. Nothing above the floors is evidence. */
export const herdersHuts: BuildingDef = {
  id: 'herders-huts',
  name: 'Herders’ huts and cattle pen',
  style: 'Iron Age farmstead (Painted Grey Ware)',
  date: 'c. 580 BC',
  summary:
    'A few huts of reeds plastered with mud, a ring of cut thorn for the cattle at night, and small plots of grain scratched out of the grass at the edge of the forest. ' +
    'Cattle are the family’s wealth. The old Sanskrit word vraja means a cattle pen, or a herders’ station, and the name of this country, Braj, comes from it. ' +
    'Digging at places of this age in the plain has turned up post-holes, lumps of mud marked by reeds, storage pits, and grains of rice, wheat and barley. No hut survives, so everything standing here is a reconstruction.',
  materials: ['wooden posts and reeds', 'mud mixed with chaff', 'grass thatch', 'cut branches of thorny acacia'],
  lookFor: [
    { label: 'Cattle pen', note: 'Thorn branches heaped in a ring hold the herd at night and keep leopards and wolves out. When it rots, another is cut.', at: [9.2, 0.9, 6.7] },
    { label: 'Humped cattle', note: 'The zebu of India, with its hump and loose skin, stands heat well. It gave milk, dung for fuel and plaster, and a pair to pull the plough.', at: [10.4, 1.6, 1.4] },
    { label: 'Wattle and daub', note: 'Reeds tied between posts and plastered with mud inside and out. A round wall stiffens itself, and the poles of the roof lean together at the top.', at: [-8.4, 1.2, 8.9] },
    { label: 'Grain pit', note: 'A pit with a clay rim and a lid of wattle. Dry grain sealed in the ground keeps through the monsoon.', at: [-2.2, 0.35, 9.2] },
    { label: 'Clearings', note: 'Small plots of barley and rice, not yet long strips: the forest is close and people are few.', at: [-9, 0.5, -8] },
  ],
  modelledOn: 'A generic homestead. Floors, post-holes and pits of this age are known from Mathura, Sonkh and Atranjikhera; the last also gave rice, wheat and barley.',
  build(b) {
    const m = mirror(b);
    const mud = oneOf(b, 'mud', [P.mudWall, tint(P.mudWall, 0.05), P.gobarPlaster]);
    const thatch = oneOf(b, 'thatch', [P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5)]);
    const hero = b.variant === 0;

    // trodden ground between the huts, and the way out to the lane
    b.cyl(7.2, 0.05, tint(P.dungFloor, 0.03), { at: m.p(-7, 0, 6.6), segs: 14, ...Q });
    m.flat([[-5, -3, 10, 17]], 0.045, tint(P.dungFloor, 0.03));

    // two round huts or three, and a square one or none
    const n = hero ? 2 : 2 + Math.floor(trait(b, 'huts') * 2);
    hut(b, m, -8.4, 6.4, 2.35, 0.15, mud, thatch);
    hut(b, m, -12.6, 11, 1.8, 1.2, tint(mud, 0.03), tint(thatch, -0.04));
    if (n > 2) hut(b, m, -2.4, 3.2, 1.7, -0.5, tint(mud, -0.02), tint(thatch, 0.03));
    if (n < 3 || trait(b, 'square') < 0.5) {
      b.group({ at: m.p(-13, 0, 2.4), rotY: m.r(0.35) }, () => {
        b.box(3.4, 0.12, 3.0, P.dungFloor, Q);
        b.box(2.9, 1.7, 2.5, tint(mud, 0.02), { at: [0, 0.1, 0], ...Q });
        opening(b, 0.85, 1.45, 'flat', SHADE, [m.s * 0.5, 0.12, 1.25], '+z', 0.03);
        b.gable(2.9, 2.5, 1.5, tint(thatch, -0.02), { at: [0, 1.8, 0], overhang: 0.5, thick: 0.28, wall: mud, ...Q });
      });
      m.solid(-14.5, -11.5, 1, 3.8);
    }

    // the grain pit, its lid, and the pots at the hearth
    b.lathe([[0.72, 0], [0.58, 0.2], [0.44, 0.2], [0.42, 0.06]], mud, { at: m.p(-2.2, 0.02, 9.2), segs: 8, ...Q });
    b.cyl(0.42, 0.06, 0x3a2f26, { at: m.p(-2.2, 0.04, 9.2), segs: 8, ...Q });
    b.cyl(0.55, 0.05, P.wattle, { at: m.p(-1.5, 0.4, 9.5), segs: 8, rot: [0.9, 0, 0], ...Q });
    hearth(b, m, -5.6, 10.6, mud);
    pot(b, m.p(-6.6, 0.05, 10.9), 0.27, P.terracotta);
    pot(b, m.p(-6.9, 0.05, 10.3), 0.2, 0x8f918e);

    // the pen: a low bank of old brush in a ring and fresh branches bristling over it
    const [px, pz, pr] = [9.8, 2.2, 4.5];
    const k = 16;
    const ring = Array.from({ length: k }, (_, i): [number, number] => {
      const a = 0.2 + ((Math.PI * 2 - 0.42) * i) / (k - 1);
      return [m.s * px - Math.sin(a) * pr * m.s, pz + Math.cos(a) * pr];
    });
    const S = new Soup();
    for (let i = 0; i + 1 < k; i++) {
      const [[ax, az], [cx, cz]] = [ring[i], ring[i + 1]];
      const o = (x: number, z: number, f: number, y: number): [number, number, number] => [m.s * px + (x - m.s * px) * f, y, pz + (z - pz) * f];
      for (const f of [0.92, 1.08]) S.quad(o(ax, az, f, 0), o(cx, cz, f, 0), o(cx, cz, 1, 0.55), o(ax, az, 1, 0.55));
    }
    S.add(b, 0x6b5f45);
    thorns(b, ring, 9, 1.5, 0x7d6c4c, 'thorn');
    thorns(b, ring, 5, 1.3, 0x5f6442, 'leafy');
    b.beam(m.p(px - 0.95, 0.75, pz + pr), m.p(px + 1, 0.8, pz + pr), 0.08, 0.08, P.oak, Q);
    b.cyl(pr * 0.94, 0.03, tint(P.dungFloor, -0.05), { at: m.p(px, 0, pz), segs: 14, ...Q });
    b.collider(pr * 2, pr * 2, { at: m.p(px, 0, pz) });
    const herd = hero ? 4 : 2 + Math.floor(trait(b, 'herd') * 4);
    const spots: [number, number][] = [[0.6, -0.8], [-1.8, 1], [1.9, 1.5], [-1.4, -2], [2.3, -2.2]];
    for (let i = 0; i < herd; i++) cow(b, m.p(px + spots[i][0], 0.03, pz + spots[i][1]), trait(b, `cow${i}`) * 6, { lying: i > 0 && trait(b, `lie${i}`) < 0.4, color: [0xd9d2c4, 0xb48a66, 0xc8b8a0, 0x8d6a50, 0xe6e1d6][(i + Math.floor(trait(b, 'hide') * 5)) % 5] });

    // small plots at odd sizes, one of them wet rice, and the forest edge
    const plots: Rect[] = [[-15.5, -8.6, -12, -4.6], [-7.6, -1.4, -14.6, -6.2], [2.2, 8, -13.4, -7.4]];
    crops(b, 'plots', ['barley', 'rice', 'gram', 'ploughed'] as Crop[], 3).forEach((c, i) => {
      if (i === 2 && !hero && trait(b, 'third') < 0.4) return;
      const r = plots[i];
      crop(b, m, r, c, b.seed + i);
      bunds(b, m, [[r[0], r[2], r[1], r[2]], [r[0], r[3], r[1], r[3]], [r[0], r[2], r[0], r[3]], [r[1], r[2], r[1], r[3]]], 0.16, 0.5);
    });
    neem(b, 7.5, m.p(13, 0, -12.5), { seed: b.seed });
    if (!hero && trait(b, 'tree') < 0.7) neem(b, 6, m.p(13.6, 0, 13), { seed: b.seed + 3, color: tint(P.leafDark, 0.05) });
    b.lasting(() => {
      for (const [x, z, h] of [[10, -9, 1], [14.8, -7, 1.3], [-14.8, -15, 1.2]]) b.blob(h * 0.8, tint(P.olive, -0.12), { at: m.p(x, h * 0.4, z), stretch: [1.2, 0.8, 1.1], detail: 0, ...Q });
    });
  },
};
