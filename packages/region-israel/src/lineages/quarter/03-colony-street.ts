import { P, donkey, mix, tint, vineRow, type BuildingDef } from '@ah/kit';
import { SHADE, batch, door, lantern, pot, segHead, tree, type Batch } from './shared';

/*
 * Stands alone, 43.6 x 34, so that a row of them shares its fences. The street runs along x at the front; three equal strips of 14.6 m run
 * back from it. Each house is drawn in a frame of its own: the middle of its front at (0, 0).
 */
const XS = [-14.6, 0, 14.6], ZF = 4.6; // front faces
const W = 4.5, D = 8, H = 3.6;
const soil = mix(P.hamraSoil, P.rendzinaSoil, 0.35);

export const colonyStreet: BuildingDef = {
  id: 'colony-street',
  name: 'Street of a farming colony',
  style: 'Moshava, first Jewish colonies',
  date: '1882 to about 1910',
  summary:
    'Three equal houses at equal distances along one broad street, each with a long strip of yard behind it: a plan drawn at a table, for people who had not yet arrived. ' +
    'A colony of this kind (moshava) was a village of Jewish farmers from the Russian empire and Romania, each family on its own land, which had been bought from Arab and other landowners. ' +
    'Rishon LeZion was founded on 31 July 1882 by a group usually counted as ten families, though some counts give seventeen or more, and within a year or so it depended on Baron Edmond de Rothschild of Paris. Ekron, now Mazkeret Batya, was founded with his money in 1883. In both his officials ran the building, the wells and the planting. ' +
    'The walls are local stone. The red tiles, the timber and the glass came by sea, and the houses look more like a village of central Europe than like the vaulted town next door.',
  materials: ['kurkar sandstone and limestone', 'Marseilles roof tiles', 'imported softwood', 'lime mortar'],
  lookFor: [
    { label: 'Red tiled gable', note: 'Machine-made tiles shipped from Marseilles. Before the 1870s hardly a roof in this country had a slope.', at: [-14.6, 5.2, 2.6] },
    { label: 'Segmental heads', note: 'Doors and windows have shallow arched tops of cut limestone, set in walls of the browner coastal stone.', at: [-17.4, 2.75, 4.8] },
    { label: 'Farmyard strip', note: 'House in front, then the well, the stable and vines. A settler was meant to live from his own yard and fields.', at: [0, 0.4, -9] },
    { label: 'Eucalyptus', note: 'An Australian tree, planted along streets and on wet ground from the 1880s because it was believed to drive away malaria.', at: [11, 5.6, 11.2] },
    { label: 'Well shed', note: 'A wheel turned by an animal, and later an engine, lifted the water. Finding it was the first struggle of every colony on the plain.', at: [-19.2, 2.7, -7.2] },
  ],
  modelledOn: 'The first streets of Rishon LeZion (1882) and Mazkeret Batya (1883), simplified. The three houses are generic. The very first at Ekron, of 1884, were different: four long blocks of two storeys, with animals below and families above.',
  influences: ['marseilles-tiles', 'rothschild'],
  revisions: [
    { year: 1905, note: 'The colony has had some good years. The houses have gained wooden verandas to the street and blue louvred shutters.' },
    { year: 1935, note: 'One family has taken off its tiled roof and built a second storey of concrete, to let. The street now has electric light.' },
  ],
  build(b) {
    const wall = [P.kurkarSandstone, tint(P.kurkarSandstone, 0.03), tint(P.kurkarSandstone, 0.015)], trim = P.mizziLimestone;
    const late = b.since(1905), last = b.since(1935);

    const house = (m: Batch, i: number): void => {
      const c = wall[i];
      m.box(-W, W, 0, H, -D, 0, c, { top: false });
      m.box(-W - 0.06, W + 0.06, 0, 0.5, -D - 0.06, 0.06, trim);
      // corner stones, long and short
      for (let k = 0; k < 6; k++) for (const s of [-1, 1]) {
        const l = k % 2 ? 0.34 : 0.6, y = 0.5 + k * 0.5;
        m.pane('+z', 0, s > 0 ? W - l : -W, s > 0 ? W : -W + l, y, y + 0.47, trim, 0.03);
        m.pane('-z', -D, s > 0 ? W - l : -W, s > 0 ? W : -W + l, y, y + 0.47, trim, 0.03);
        m.pane(s > 0 ? '+x' : '-x', s * W, -(0.94 - l), 0, y, y + 0.47, trim, 0.03);
        m.pane(s > 0 ? '+x' : '-x', s * W, -D, -D + 0.94 - l, y, y + 0.47, trim, 0.03);
      }
      // front: a door between two windows
      const open = (u: number, y: number, w: number, h: number, col: number) => {
        m.pane('+z', 0, u - w / 2 - 0.18, u + w / 2 + 0.18, y - (y > 0.6 ? 0.15 : 0), y + h, trim, 0.03);
        segHead(m, 0, u, w + 0.36, y + h, 0.36, trim, 0.03);
        m.pane('+z', 0, u - w / 2, u + w / 2, y, y + h, col, 0.05);
        segHead(m, 0, u, w, y + h, 0.18, col, 0.05);
      };
      open(0, 0.5, 1.05, 2.0, P.doorGreenLevant);
      m.box(-0.8, 0.8, 0, 0.45, 0, 0.75, trim);
      m.box(-0.8, 0.8, 0, 0.22, 0.75, 1.1, trim);
      for (const s of [-1, 1]) { open(s * 2.8, 1.35, 1.0, 1.35, P.windowDark); m.pane('+z', 0, s * 2.8 - 0.03, s * 2.8 + 0.03, 1.35, 2.85, P.whitewash, 0.065); m.pane('+z', 0, s * 2.8 - 0.5, s * 2.8 + 0.5, 2.0, 2.06, P.whitewash, 0.065); }
      // sides and back
      for (const f of ['+x', '-x'] as const) for (const z of [-2.2, -5.8]) { m.pane(f, f === '+x' ? W : -W, z - 0.6, z + 0.6, 1.25, 2.95, trim, 0.03); m.pane(f, f === '+x' ? W : -W, z - 0.42, z + 0.42, 1.4, 2.75, P.windowDark, 0.05); }
      door(m, '-z', -D, 1.6, 0.5, 1.0, 2.1, P.doorGreenLevant, trim);
      m.box(0.9, 2.3, 0, 0.45, -D - 0.8, -D, trim);
      m.pane('-z', -D, -2.7, -1.5, 1.25, 2.95, trim, 0.03);
      m.pane('-z', -D, -2.52, -1.68, 1.4, 2.75, P.windowDark, 0.05);
    };

    const yard = (m: Batch, i: number): void => {
      const s = i === 1 ? -1 : 1, B = -21.3; // back of the strip, in the house's frame
      m.floor(-7.3, 7.3, B, -D, 0.04, soil);
      m.floor(-7.3, 7.3, -D, 5.0, 0.04, tint(soil, 0.03));
      // stable and hay loft across the back
      const [x0, x1] = [s * 3.2 - 3.4, s * 3.2 + 3.4], sc = tint(P.fieldStone, 0.01);
      m.box(x0, x1, 0, 2.7, B + 0.3, B + 4.8, sc, { top: false });
      m.roof(x0, x1, B + 0.3, B + 4.8, 2.7, 1.2, P.marseillesTile, { ov: 0.3, verge: 0.2, wall: sc });
      m.pane('+z', B + 4.8, s * 3.2 - 2.3, s * 3.2 - 0.7, 0.04, 2.1, SHADE, 0.03);
      m.pane('+z', B + 4.8, s * 3.2 + 0.6, s * 3.2 + 1.7, 0.04, 2.0, 0x7a5f45, 0.03);
      m.pane('-z', B + 0.3, s * 3.2 - 0.5, s * 3.2 + 0.5, 1.5, 2.1, SHADE, 0.03);
      // the well under its shed
      const wx = -s * 4.6, wz = -11.8;
      m.turn([[0.9, 0], [0.9, 0.7], [0.65, 0.7], [0.65, 0.45], [0, 0.45]], 8, wx, 0, wz, P.fieldStone);
      for (const u of [-1.3, 1.3]) for (const w of [-1.2, 1.2]) m.box(wx + u - 0.07, wx + u + 0.07, 0, 2.2, wz + w - 0.07, wz + w + 0.07, 0x8a6b4c);
      m.roof(wx - 1.4, wx + 1.4, wz - 1.3, wz + 1.3, 2.2, 0.6, i === 2 ? P.marseillesTile : 0x9a7b58, { ov: 0.2, verge: 0.15, wall: 0x8a6b4c });
      m.rod([wx - 1.3, 1.5, wz], [wx + 1.3, 1.5, wz], 0.16, 0x7a5f45);
      // the privy
      const px = -s * 6.0;
      m.box(px - 0.6, px + 0.6, 0, 2.0, B + 0.4, B + 1.6, 0x9a7b58, { top: false });
      m.slope(px - 0.7, px + 0.7, B + 0.3, 2.3, B + 1.8, 1.95, P.tinSheet);
      m.pane('+z', B + 1.6, px - 0.35, px + 0.35, 0.05, 1.8, 0x7a5f45, 0.03);
      for (let k = 0; k < 2; k++) pot(m, s * 4.2 + k * 0.7, 0.04, -9.2, 0.3);
    };

    batch(b, (m) => {
      m.floor(-21.8, 21.8, 10.2, 17, 0.05, tint(P.kurkarSandstone, -0.02));
      for (const z of [12.6, 14.6]) m.floor(-21.8, 21.8, z - 0.18, z + 0.18, 0.065, tint(P.kurkarSandstone, -0.07));
      // the front wall with a gate to each house, and fences between the strips
      for (const x of XS) {
        for (const s of [-1, 1]) m.box(x + Math.min(s * 0.9, s * 7.1), x + Math.max(s * 0.9, s * 7.1), 0, 0.8, 9.6, 10.0, trim);
        for (const s of [-1, 1]) m.box(x + s * 0.95 - 0.22, x + s * 0.95 + 0.22, 0, 1.35, 9.55, 10.05, trim);
        m.floor(x - 0.7, x + 0.7, 5.6, 9.6, 0.055, P.wadiGravel);
      }
      for (const x of [-21.74, -7.3, 7.3, 21.74]) {
        for (let z = -16.6; z < 9.6; z += 2.62) m.box(x - 0.05, x + 0.05, 0, 1.15, z - 0.05, z + 0.05, 0x8a6b4c);
        for (const y of [0.45, 0.95]) m.box(x - 0.03, x + 0.03, y, y + 0.09, -16.6, 9.6, 0x9a7b58);
      }
      for (const y of [0.45, 0.95]) m.box(-21.8, 21.8, y, y + 0.09, -16.72, -16.66, 0x9a7b58);
      for (let i = 0; i < 6; i++) tree(m, 'gum', -18.6 + i * 7.4, 11.2, 5.6 + ((i * 3) % 4) * 0.5, i);
      for (const [x, z, k] of [[-10.2, -5.5, 1], [4.8, -5.2, 2], [19.6, -4.8, 3]]) tree(m, 'round', x, z, 3.2, k);
    });
    XS.forEach((x, i) => batch(b, (m) => m.at(x, 0, ZF, () => { house(m, i); yard(m, i); })));
    XS.forEach((x, i) => { const s = i === 1 ? -1 : 1; for (let k = 0; k < 2; k++) vineRow(b, 5.6, [x + s * 3.6, 0.04, ZF - 11.6 - k * 1.9], 0, { seed: i * 3 + k, spacing: 1.4 }); });
    donkey(b, [-1.6, 0.04, -9.4], 1.9, { panniers: false });
    // roofs: two keep their tiles, the third loses them in 1935
    XS.forEach((x, i) => { if (i === 2 && last) return; batch(b, (m) => m.at(x, 0, ZF, () => { m.roof(-W, W, -D, 0, H, 2.1, tint(P.marseillesTile, i * 0.012 - 0.01), { ov: 0.45, verge: 0.3, wall: wall[i] }); m.box(1.9, 2.5, H + 0.6, H + 2.7, -5.6, -5.0, trim); })); });
    if (!last) batch(b, (m) => lantern(b, m, 0, 2.5, ZF + 0.3, 2.6));
    if (late) XS.forEach((x, i) => batch(b, (m) => m.at(x, 0, ZF, () => {
      const wood = i === 1 ? P.whitewash : 0x9a7b58;
      m.slope(-W, W, 0.05, 3.35, 2.5, 2.75, i === 1 ? P.tinSheet : tint(P.marseillesTile, -0.02));
      m.box(-W, W, 0, 0.28, 1.12, 2.35, trim);
      for (const s of [-1, 1]) m.box(Math.min(s * 0.82, s * W), Math.max(s * 0.82, s * W), 0, 0.28, 0.06, 1.12, trim);
      for (const u of [-4.3, -1.5, 1.5, 4.3]) m.box(u - 0.07, u + 0.07, 0.28, 2.78, 2.16, 2.3, wood);
      for (const s of [-1, 1]) { for (const y of [0.65, 1.1]) m.box(s * 2.9 - 1.4, s * 2.9 + 1.4, y, y + 0.07, 2.2, 2.26, wood); for (let k = 0; k < 6; k++) m.pane('+z', 2.2, s * 2.9 - 1.2 + k * 0.45, s * 2.9 - 1.15 + k * 0.45, 0.28, 1.1, wood, 0.02); }
      for (const s of [-1, 1]) for (const k of [-1, 1]) m.pane('+z', 0, s * 2.8 + k * 0.95 - 0.27, s * 2.8 + k * 0.95 + 0.27, 1.3, 2.75, P.shutterBlueLevant, 0.07);
      for (const f of ['+x', '-x'] as const) for (const z of [-2.2, -5.8]) for (const k of [-1, 1]) m.pane(f, f === '+x' ? W : -W, z + k * 0.82 - 0.23, z + k * 0.82 + 0.23, 1.35, 2.8, P.shutterBlueLevant, 0.07);
    })));
    if (last) batch(b, (m) => {
      m.at(XS[2], 0, ZF, () => {
        const c = P.whiteCityCream, y = H + 0.2;
        m.box(-W - 0.1, W + 0.1, H, y, -D - 0.1, 0.1, P.concrete, { under: true });
        m.box(-W, W, y, y + 3.6, -D, 0, c, { top: false });
        m.floor(-W, W, -D, 0, y + 3.1, P.concrete);
        m.tray(-3.9, 0.4, y + 0.02, 0, 1.3, 0.95, c);
        m.pane('+z', 0, -2.3, -1.3, y + 0.05, y + 2.2, P.windowDark, 0.04);
        for (const u of [2.6]) m.pane('+z', 0, u - 0.9, u + 0.9, y + 1, y + 2.25, P.windowDark, 0.04);
        for (const f of ['+x', '-x'] as const) for (const z of [-2.2, -5.8]) m.pane(f, f === '+x' ? W : -W, z - 0.6, z + 0.6, y + 1, y + 2.25, P.windowDark, 0.04);
        for (const u of [-2.4, 1.6]) m.pane('-z', -D, u - 0.6, u + 0.6, y + 1, y + 2.25, P.windowDark, 0.04);
        // the outside stair to the new flat
        const n = 9, sy = y / n;
        for (let k = 0; k < n; k++) m.box(W, W + 1.0, 0, sy * (k + 1), -1.4 - (k + 1) * 0.36, -1.4 - k * 0.36, P.concrete);
        m.box(W, W + 1.0, 0, y, -5.9, -1.4 - n * 0.36, P.concrete);
        door(m, '+x', W, -5.2, y, 0.9, 2.05, P.doorGreenLevant, P.concrete);
      });
      for (const x of [-14.6, 0, 14.6]) { m.rod([x + 5.9, 0, 10.5], [x + 5.9, 7, 10.5], 0.2, 0x7a624a); m.box(x + 5.3, x + 6.5, 6.5, 6.6, 10.45, 10.55, 0x7a624a, { under: true }); }
      for (const x of [-8.7, 5.9]) m.wire([x, 6.6, 10.5], [x + 14.6, 6.6, 10.5], 0.5);
      lantern(b, m, 5.9, 5.2, 11.0, 6, 0xffe0b0);
      m.rod([5.9, 5.5, 10.5], [5.9, 5.5, 11.0], 0.07, P.iron);
      for (const x of XS) lantern(b, m, x, 2.45, ZF + 0.3, 3, 0xffe0b0);
    });
    for (const [i, x] of XS.entries()) {
      const s = i === 1 ? -1 : 1;
      b.collider(9, 8, { at: [x, 0, ZF - 4] });
      b.collider(6.8, 4.5, { at: [x + s * 3.2, 0, ZF - 18.75] });
      b.collider(1.8, 1.8, { at: [x - s * 4.6, 0, ZF - 11.8] });
      b.collider(1.2, 1.2, { at: [x - s * 6.0, 0, ZF - 20.3] });
      for (const k of [-1, 1]) b.collider(6.2, 0.4, { at: [x + k * 4, 0, 9.8] });
    }
    for (const x of [-21.74, -7.3, 7.3, 21.74]) b.collider(0.15, 26.2, { at: [x, 0, -3.5] });
  },
};
