import { P, camel, datePalm, donkey, sycamoreFig, tint, waterJars, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { STILL, T, Sheet, arched, crescent, flat, hangingLamp, rect, slab, tombChamber } from './shared';

/*
 * A saint's tomb with its prayer hall and festival yard, 42 x 47 m. The chamber (`T`, shared.ts) is
 * kept by the state mosque of 1948, on the same spot.
 */

/** A festival tent of patterned cloth: a ridge on two poles, the front open. */
function tent(b: Builder, w: number, d: number, h: number, at: Vec3, rotY: number, a: number, c: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const A = new Sheet(), C = new Sheet(), n = 6, e = h * 0.55;
      for (let i = 0; i < n; i++) {
        const x0 = -w / 2 + (w * i) / n, x1 = x0 + w / n, S = i % 2 ? A : C;
        for (const s of [1, -1]) S.poly([x0, e, (s * d) / 2], [x1, e, (s * d) / 2], [x1, h, 0], [x0, h, 0]);
        S.poly([x0, 0, -d / 2], [x1, 0, -d / 2], [x1, e, -d / 2], [x0, e, -d / 2]);
      }
      for (const x of [-w / 2, w / 2]) A.poly([x, 0, -d / 2], [x, 0, d / 2], [x, e, d / 2], [x, h, 0], [x, e, -d / 2]);
      A.put(b, a); C.put(b, c);
      for (const x of [-w / 2, 0, w / 2]) b.box(0.08, e, 0.08, P.palmLog, { at: [x, 0, d / 2] });
    });
  });
}

export const saintShrine: BuildingDef = {
  id: 'saint-shrine',
  name: 'Saint’s shrine',
  style: 'Upper Egyptian vernacular',
  date: 'c. 1760',
  summary:
    'The tomb of a scholar and holy man, east of the town by the desert road. A whitewashed cube of mud brick carries an egg-shaped dome that travellers can see from far off; beside it is a low prayer hall roofed with palm logs. ' +
    'For most of the year it is quiet: people come to say a prayer at the grave, to draw water and to rest under the old fig tree. Once a year the walled yard fills with tents, swings and visitors for the saint’s festival (mulid). ' +
    'The builders are the same men who build the houses of the town, and the whitewash is renewed every year.',
  materials: ['mud brick', 'mud plaster and whitewash', 'palm logs and reed', 'green cloth'],
  modelledOn:
    'The setting is that of Abd al-Rahim al-Qenawi, a scholar from the far west of North Africa who settled at Qena, died there about 1195 (592 AH) by most accounts, and is the town’s patron. His mosque is said to have been renewed and endowed by the Hawwara princes, among them Sheikh Hammam, who died in 1769; that building was pulled down in 1948. This model is a generic shrine of the region, not a copy of it.',
  lookFor: [
    { label: 'Saint’s dome', note: 'A tall egg-shaped dome of mud brick, laid in rings that close inwards without timber support. It rests on eight sides over the square room, and a crescent stands on top.', at: [T.x, 10.2, T.z + 2.4] },
    { label: 'Grave marker', note: 'Inside, a wooden frame draped in green cloth stands over the grave. Visitors walk round it and leave gifts and candles.', at: [T.x, 1.6, T.z + 4.0] },
    { label: 'Prayer hall', note: 'A long low room with a flat roof of palm logs, reed and mud, and a small niche towards Mecca.', at: [3.5, 3.3, -8.0] },
    { label: 'Festival tents and swings', note: 'Tents of patterned cloth and boat-shaped swings go up for the week of the festival, held every year on dates of the Islamic calendar.', at: [-13.5, 3.2, 12.8] },
    { label: 'Well and fig tree', note: 'A well and shade make the shrine a halt on the road. The sycamore fig may be older than the dome.', at: [-8.5, 1.6, -1.5] },
  ],
  build(b) {
    const mud = P.mudPlasterNile, white = P.limewashNile, dark = tint(mud, -0.4);
    // ---- the chamber; its parapet, eight sides and dome, which the state mosque replaces
    tombChamber(b);
    const { x, z, w, h } = T;
    slab(b, x - w / 2, x + w / 2, z - w / 2, z + w / 2, h, h + 0.35, white);
    for (const i of [-1, 1]) for (const j of [-1, 1]) b.lathe([[0.36, 0], [0.3, 0.5], [0, 0.95]], white, { at: [x + i * 3.35, h + 0.35, z + j * 3.35], segs: 6 });
    b.cyl(3.3, 1.5, white, { at: [x, h + 0.35, z], rTop: 3.15, segs: 8, rotY: Math.PI / 8 });
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, r = 3.25 * Math.cos(Math.PI / 8); flat(b, [arched(0, 0.35, 0.55, 0.85, 'round')], dark, { at: [x + Math.sin(a) * r, h + 0.35, z + Math.cos(a) * r], facing: a, z: 0.02 }); }
    b.lathe([[2.95, 0], [3.0, 0.6], [2.85, 1.7], [2.45, 2.9], [1.8, 3.9], [1.0, 4.65], [0.35, 5.0], [0, 5.1]], white, { at: [x, h + 1.85, z], segs: 18 });
    crescent(b, [x, h + 6.85, z], 1.9);
    // green paint round the door, green flags on the roof
    flat(b, [rect(x, 2.35, 2.0, 0.3), rect(x - 0.85, 0, 0.3, 2.35), rect(x + 0.85, 0, 0.3, 2.35)], P.islamicGreen, { at: [0, 0, z + w / 2] });
    flat(b, [-2.3, 2.3].map((u) => arched(x + u, 2.6, 0.7, 1.2, 'round')), dark, { at: [0, 0, z + w / 2] });
    flat(b, [-2, 0, 2].map((u) => arched(u, 2.8, 0.6, 1.0, 'round')), dark, { at: [x + w / 2, 0, z], facing: '+x' });
    flat(b, [0].map((u) => arched(-x + u, 2.8, 0.6, 1.0, 'round')), dark, { at: [0, 0, z - w / 2], facing: '-z' });
    for (const s of [-1, 1]) {
      b.box(0.08, 3.4, 0.08, P.palmLog, { at: [x + s * 3.3, h + 0.35, z + 3.3 + 0.32] });
      b.box(1.3, 0.8, 0.05, P.islamicGreen, { at: [x + s * 3.3 + 0.68, h + 2.8, z + 3.62] });
    }

    // ---- the prayer hall beside it
    const hx0 = -4.4, hx1 = x - w / 2, hz0 = z - w / 2, hz1 = -8.3;
    slab(b, hx0, hx1, hz0, hz1, 0, 3.2, tint(white, -0.02), { solid: true });
    b.mudRoof(hx1 - hx0, hz1 - hz0, mud, { at: [(hx0 + hx1) / 2, 3.2, (hz0 + hz1) / 2], only: ['+z'], spacing: 0.7, parapet: 0.4 });
    flat(b, [-2.6, 1.4, 5.4, 9.4].map((u) => arched(u, 0, u === 1.4 ? 1.3 : 1.0, 2.2, 'round')), dark, { at: [0, 0, hz1] });
    flat(b, [arched(1.4, 0, 1.15, 2.05, 'round')], P.doorTurquoise, { at: [0, 0, hz1], z: 0.05 });
    flat(b, [-9, -5, -1, 2.5].map((u) => rect(u, 1.9, 0.5, 0.6)), dark, { at: [0, 0, hz0], facing: '-z' });
    b.lathe([[0.85, 0], [0.8, 2.2], [0, 2.6]], white, { at: [3.5, 0, hz0 + 0.05], start: Math.PI / 2, sweep: Math.PI, segs: 7 });
    // a porch of reed on palm posts in front of it
    for (const u of [-3.6, 0.2, 4, 7.8, 11]) b.box(0.2, 2.6, 0.2, P.palmLog, { at: [u, 0, -5.4] });
    b.box(15.6, 0.14, 3.2, P.reedMat, { at: [3.6, 2.62, -6.8], rot: [0.05, 0, 0] });
    b.box(9, 0.45, 0.6, mud, { at: [6.6, 0, -7.9] });

    // ---- yard wall, uneven, and the gate
    const YX = 21, Z0 = -21, Z1 = 23;
    for (let i = 0; i < 5; i++) {
      const a = -YX + (i * 2 * YX) / 5, c = a + (2 * YX) / 5;
      slab(b, a, c, Z0, Z0 + 0.6, 0, 2.3 + (i % 2) * 0.12, tint(mud, i % 2 ? 0.01 : -0.01), { solid: true });
      const za = Z0 + 0.6 + (i * (Z1 - Z0 - 1.2)) / 5, zc = za + (Z1 - Z0 - 1.2) / 5;
      for (const s of [1, -1]) slab(b, s > 0 ? YX - 0.6 : -YX, s > 0 ? YX : -YX + 0.6, za, zc, 0, 2.25 + ((i + (s > 0 ? 1 : 0)) % 2) * 0.14, tint(mud, i % 2 ? -0.012 : 0.008), { solid: true });
    }
    b.sym((s) => slab(b, s > 0 ? 2.6 : -YX, s > 0 ? YX : -2.6, Z1 - 0.6, Z1, 0, 2.35 + s * 0.05, mud, { solid: true }));
    b.archway(5.2, 4.3, white, { at: [0, 0, Z1 - 0.4], t: 0.9, open: 2.4, openH: 3.2, shape: 'round', surround: P.islamicGreen });
    b.sym((s) => { b.lathe([[0.4, 0], [0.3, 0.45], [0, 0.95]], white, { at: [s * 2.2, 4.3, Z1 - 0.4], segs: 6 }); b.collider(1.4, 0.9, { at: [s * 1.9, 0, Z1 - 0.4] }); });

    // ---- well, fig tree with a bench round it, graves of those who wished to lie near
    b.lathe([[1.1, 0], [1.05, 0.8], [0.75, 0.8], [0.75, 0.3]], mud, { at: [-8.5, 0, -1.5], segs: 10 });
    b.cyl(0.76, 0.02, tint(mud, -0.45), { at: [-8.5, 0.32, -1.5], segs: 10, ...STILL });
    b.sym((s) => b.box(0.18, 2.3, 0.18, P.palmLog, { at: [-8.5 + s * 1.15, 0, -1.5] }));
    b.log(0.1, 2.7, P.palmLog, { at: [-8.5, 2.25, -1.5], axis: 'x', segs: 5 });
    b.collider(2.2, 2.2, { at: [-8.5, 0, -1.5] });
    b.lathe([[2.4, 0], [2.4, 0.45], [0.4, 0.45]], mud, { at: [-13, 0, -10], segs: 10 });
    sycamoreFig(b, 9.5, [-13, 0.3, -10], { seed: 3 });
    b.collider(1.4, 1.4, { at: [-13, 0, -10] });
    b.lasting(() => {
      for (const [gx, gz] of [[4, -18.6], [8, -18.8], [16.5, -18.3], [-2, -18.5]]) { b.box(2.1, 0.3, 1, mud, { at: [gx, 0, gz] }); b.box(1.6, 0.35, 0.55, white, { at: [gx, 0.3, gz] }); }
    });
    datePalm(b, 9, [18.3, 0, -3.5]);
    datePalm(b, 7.5, [17.2, 0, -1.8]);
    waterJars(b, [10.4, 0, -4.4], 0, { kind: 'zir', n: 3, roof: true });

    // ---- the festival: tents, swing boats, strings of lamps, visitors' beasts
    tent(b, 6.5, 4.5, 3.4, [-14.5, 0, 11], Math.PI / 2, P.reliefRed, P.linenSail);
    tent(b, 5.5, 4, 3.1, [-14.8, 0, 18], Math.PI / 2, P.egyptianBlue, P.linenSail);
    tent(b, 6, 4.2, 3.2, [15.2, 0, 13.5], -Math.PI / 2, P.islamicGreen, P.linenSail);
    b.loose(() => {
      b.group({ at: [13.6, 0, 5.2], rotY: -0.25 }, () => {
        for (const u of [-3, 0, 3]) for (const s of [-1, 1]) b.beam([u, 0, s * 1.5], [u, 4.2, 0], 0.13, 0.13, P.palmLog);
        b.log(0.1, 6.4, P.palmLog, { at: [0, 4.15, 0], axis: 'x', segs: 5 });
        for (const [u, sw] of [[-1.5, 0.45], [1.5, -0.3]]) {
          const dy = 4.2 - Math.cos(sw) * 3.2, dz = Math.sin(sw) * 3.2;
          for (const s of [-1, 1]) b.beam([u + s * 0.4, 4.2, 0], [u + s * 0.4, dy + 0.3, dz], 0.05, 0.05, P.iron);
          b.extrude([[-0.95, 0.55], [-0.55, 0], [0.55, 0], [0.95, 0.55]], 0.9, u > 0 ? P.reliefYellow : P.reliefRed, { at: [u, dy - 0.2, dz], rotY: Math.PI / 2 });
        }
      });
    });
      const line = (a: Vec3, c: Vec3, n: number) => b.loose(() => {
        b.beam(a, c, 0.03, 0.03, P.iron);
        for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.box(0.16, 0.22, 0.16, P.windowLit, { at: [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - 0.24, a[2] + (c[2] - a[2]) * t], ...STILL }); }
      });
    b.loose(() => {
      b.sym((s) => { for (const pz of [14, 5]) b.box(0.14, 4.2, 0.14, P.palmLog, { at: [s * 4, 0, pz] }); line([s * 4, 4.1, 5], [s * 4, 4.1, 14], 5); });
    });
    b.loose(() => line([-4, 4.1, 14], [4, 4.1, 14], 4));
    b.light([-4, 0.1, 9.5], 5.5, 0xffb066);
    b.light([4, 0.1, 9.5], 5.5, 0xffb066);
    donkey(b, [-6.5, 0, 18.5], 0.6, { panniers: true });
    camel(b, [8.2, 0, 18.8], -0.7, { kneeling: true });
    hangingLamp(b, [T.x, 2.9, T.z + 1.8], 3);
    hangingLamp(b, [1.4, 2.35, hz1 + 0.3], 3.2);
  },
};
