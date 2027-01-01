import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { BANK, BED, WATER, archWindow, germanRoof, heap, lin, millRace, railFence, rise, water, waterwheel, type Pt } from './shared';

/** A sunken tan pit: a plank-lined vat let into the ground, full of dark tan liquor. */
function tanPit(b: Builder, x: number, z: number) {
  b.box(2.0, 0.25, 1.6, P.oakDark, { at: [x, 0, z] });
  b.box(1.7, 0.03, 1.3, 0x5a3e24, { at: [x, 0.24, z], mat: 'glass', jitter: false });
}

/** A horse-driven bark mill: a stone edge-runner rolling round a circular trough, drawn by a sweep. */
function barkMill(b: Builder, x: number, z: number, stone: number) {
  b.cyl(2.6, 0.5, stone, { at: [x, 0, z], segs: 14 });
  b.cyl(2.2, 0.05, 0x8a5a36, { at: [x, 0.5, z], segs: 14, jitter: false }); // crushed bark in the trough
  b.cyl(0.6, 0.6, stone, { at: [x, 0.5, z], segs: 8 });
  b.cyl(0.14, 2.4, P.oak, { at: [x, 0.5, z], segs: 6 });
  b.group({ at: [x, 0, z], rotY: 0.7 }, () => {
    b.log(0.85, 0.45, tint(stone, 0.05), { at: [1.5, 0.5, 0], axis: 'x', segs: 12 }); // the runner stone on its edge
    b.box(5.2, 0.18, 0.18, P.oak, { at: [1.6, 1.5, 0] }); // the axle and the sweep the horse pulls
    b.beam([4.2, 1.6, 0], [4.2, 1.0, 0], 0.12, 0.12, P.oak);
  });
}

export const waterworks: BuildingDef = {
  id: 'waterworks',
  name: 'Waterworks and tannery',
  style: 'Colonial, Moravian (Pennsylvania German)',
  date: '1761 to 1762',
  summary:
    'The settlement grew into a town of craftsmen, and its trades moved down to the water. ' +
    'The waterworks is a small square house of limestone rubble built over the race: inside, an undershot wheel works three pumps that force spring water up through pipes of bored logs to a tower on the hill, from where it runs down to cisterns in the town. ' +
    'Beside it stands the tannery, three storeys of limestone with an attic where hides were hung to dry, and the tan pits where they soaked for months in liquor made from crushed oak bark. ' +
    'Both are built the German way: thick walls, small windows under arches of brick, and steep roofs whose eaves kick out at the bottom. Select the waterworks to see its wheel and pumps.',
  materials: ['limestone rubble', 'brick window arches', 'red clay roof tiles', 'wood shingles', 'oak', 'bored hemlock log pipes', 'iron pumps'],
  modelledOn:
    'The Waterworks of 1762 (by the Danish millwright Hans Christoph Christensen) and the Tannery of 1761 in the Colonial Industrial Quarter, Bethlehem: the waterworks, about 7.3 m square, two and a half storeys, with its red tile roof and three pumps, follows the original closely; the tannery is shown in its main lines, and the yard is generic',
  lookFor: [
    { label: 'Pump house over the race', note: 'The waterworks straddles the race so the river turns its wheel; believed to be the oldest pumped public water supply in what is now the United States.', at: [11.0, 6.0, -8.8] },
    { label: 'Undershot wheel and pumps', note: 'The wheel turns cranks that work three iron pumps, forcing spring water up the hill to the town.', at: [14.6, 2.0, -14.0] },
    { label: 'Kicked eaves and clipped gable', note: 'The steep tile roof flares out over the eaves and is clipped back at the top of each gable, a German form.', at: [7.4, 7.2, -12.6] },
    { label: 'Log water pipes', note: 'Hemlock logs bored through end to end and fitted together carried the water; burst pipes were often replaced.', at: [12.0, 0.5, -0.5] },
    { label: 'Tannery and tan pits', note: 'Hides soaked for months in pits of oak-bark liquor, then dried on the airy upper floors of the stone tannery.', at: [-5.0, 0.8, -7.0] },
  ],
  influences: ['pennsylvania-germans'],
  build(b) {
    const lime = b.pick([P.limestone, tint(P.limestone, -0.04), P.fieldstoneWarm]);
    const brick = P.brickRed;
    const tile = P.tileRed;
    const shingle = P.cedarShake;

    b.box(40, 0.04, 26, tint(P.earth, 0.1), { at: [0, 0, 0], jitter: false });
    const wz = BANK - 2.4;
    const rc = millRace(b, -2, 19.5, { wallZ: wz, stone: lime });

    // ---- the waterworks: limestone rubble, straddling the race, two and a half storeys under a tile roof
    const wx = 11.0;
    const W = 7.3;
    const zf = -8.9; // front wall, on the land
    const zb = wz - 0.6; // back wall, standing on the crib wall in the river
    const D = zf - zb;
    const zc = (zf + zb) / 2;
    const eave = 5.4;
    const t = 0.6;
    const ob = BANK + 0.05; // the race runs under the building between ob and wz
    const oTop = 0.0;
    // front and back walls
    b.box(W, eave - BED, t, lime, { at: [wx, BED, zf - t / 2] });
    b.box(W, eave - BED, t, lime, { at: [wx, BED, zb + t / 2] });
    // the side walls: a pier on the land, the lintel over the race, a pier on the crib wall
    const side = (sx: number) => {
      const x = wx + sx * (W / 2 - t / 2);
      b.box(t, eave - BED, zf - ob - t, lime, { at: [x, BED, (zf - t + ob) / 2] });
      b.box(t, eave - oTop, ob - wz, lime, { at: [x, oTop, (ob + wz) / 2] });
      b.box(t, eave - BED, wz - zb - t, lime, { at: [x, BED, (wz + zb + t) / 2] });
      b.panel(ob - wz + 0.5, 0.45, brick, { at: [x + sx * t * 0.5, oTop - 0.05, (ob + wz) / 2], facing: sx > 0 ? '+x' : '-x', depth: 0.04 });
    };
    const cut = b.cutaway;
    side(-1);
    if (!cut) side(1);
    else b.box(t, 0.6, zf - ob - t, lime, { at: [wx + W / 2 - t / 2, 0, (zf - t + ob) / 2] });
    // the floors: the pump floor on the land side, and the upper floor
    b.box(W - 2 * t, 0.12, zf - ob - t, P.oak, { at: [wx, 0, (zf - t + ob) / 2] });
    b.box(W - 2 * t, 0.18, D - 2 * t, P.oak, { at: [wx, 2.9, zc] });
    // the roof: red tile, steep, with kicked eaves and clipped gables
    const rH = rise(D, 52);
    germanRoof(b, W, D, rH, tile, { at: [wx, eave, zc], kick: 0.55, clip: 1.1, rotY: 0 });
    const gpts: Pt[] = [[-D / 2, 0], [D / 2, 0], [(D / 2) * (1.1 / rH), rH - 1.1], [-(D / 2) * (1.1 / rH), rH - 1.1]];
    b.extrude(gpts, 0.3, lime, { at: [wx - W / 2 + 0.15, eave, zc], rotY: Math.PI / 2 });
    if (!cut) b.extrude(gpts, 0.3, lime, { at: [wx + W / 2 - 0.15, eave, zc], rotY: Math.PI / 2 });
    // doors on three sides; the side door is higher up because the ground slopes
    b.panel(1.2, 2.1, P.oakDark, { at: [wx - 1.4, 0, zf], facing: '+z' });
    b.panel(1.6, 0.4, brick, { at: [wx - 1.4, 2.1, zf], facing: '+z', shape: 'segmental', depth: 0.03 });
    archWindow(b, 0.9, 1.1, [wx + 1.6, 1.0, zf], '+z', { arch: brick, frame: P.oak, bars: [2, 3] });
    archWindow(b, 0.9, 1.1, [wx - 1.4, 3.4, zf], '+z', { arch: brick, frame: P.oak, bars: [2, 3] });
    archWindow(b, 0.9, 1.1, [wx + 1.6, 3.4, zf], '+z', { arch: brick, frame: P.oak, bars: [2, 3] });
    b.panel(1.1, 2.0, P.oakDark, { at: [wx - W / 2, 1.0, zf - 1.4], facing: '-x' });
    b.stairs(1.4, 1.0, 1.4, 4, lime, { at: [wx - W / 2 - 0.7, 0, zf - 1.4], rotY: -Math.PI / 2 });
    archWindow(b, 0.9, 1.1, [wx - W / 2, 3.4, zc - 1.2], '-x', { arch: brick, frame: P.oak, bars: [2, 3] });
    if (!cut) {
      b.panel(1.1, 2.0, P.oakDark, { at: [wx + W / 2, 0, zf - 1.6], facing: '+x' });
      archWindow(b, 0.9, 1.1, [wx + W / 2, 3.4, zc - 1.0], '+x', { arch: brick, frame: P.oak, bars: [2, 3] });
    }
    for (const x of [wx - 1.6, wx + 1.6]) archWindow(b, 0.9, 1.1, [x, 3.4, zb], '-z', { arch: brick, frame: P.oak, bars: [2, 3] });
    archWindow(b, 0.7, 0.7, [wx, eave + 0.6, zf], '+z', { arch: brick, frame: P.oak, bars: [2, 2] });
    // the wheel in the race under the building, and the pumps it works
    waterwheel(b, { at: [wx, WATER + 2.35, rc], r: 2.74, width: 0.9, paddles: 16, spokes: 8, spin: b.rand(), axle: 3.6, axleDir: 1 });
    const pz = BANK + 1.7;
    for (const [i, x] of [wx - 0.9, wx, wx + 0.9].entries()) {
      b.cyl(0.22, 2.0, P.castIron, { at: [x, 0.1, pz], segs: 8 });
      b.cyl(0.3, 0.15, P.castIron, { at: [x, 2.0, pz], segs: 8 });
      b.box(0.06, 0.9 + i * 0.2, 0.06, P.steel, { at: [x, 2.1, pz], jitter: false });
    }
    b.box(2.4, 0.12, 0.14, P.oakDark, { at: [wx, 2.55, pz], jitter: false });
    b.log(0.14, 2.6, P.castIron, { at: [wx, 0.25, pz - 0.6], segs: 6 }); // the crankshaft from the wheel
    // the spring water: a plank-lined channel from the spring to the pump pit
    b.box(0.8, 0.3, 7.4, P.oakDark, { at: [wx + 2.4, 0, zf + 3.7] });
    water(b, 0.55, 7.3, [wx + 2.4, 0.26, zf + 3.7]);
    b.cyl(1.0, 0.6, lime, { at: [wx + 2.4, 0, zf + 8.0], segs: 10 });
    water(b, 1.5, 1.5, [wx + 2.4, 0.56, zf + 8.0]);
    // the rising main to the town: bored logs laid end to end, and a stack of new ones
    // (they lay in a trench; here the last lengths are still open to view)
    b.box(0.9, 0.05, 20.4, tint(P.soil, -0.05), { at: [wx + 1.0, 0, zf + 10.8], jitter: false });
    for (const z of lin(6, zf + 2.4, 12.0 - 1.7)) b.log(0.2, 3.4, P.bark, { at: [wx + 1.0, -0.18, z], axis: 'z', segs: 6 });
    b.loose(() => {
      for (let i = 0; i < 6; i++) b.log(0.2, 4.0, tint(P.bark, 0.05), { at: [17.0 + (i % 3) * 0.42 + (i > 2 ? 0.21 : 0), i > 2 ? 0.36 : 0, 0.0], axis: 'z', segs: 6 });
    });

    // ---- the tannery: three storeys and an attic of limestone, steep shingled roof, dormers
    const tx = -8.0;
    const tz = 3.2;
    const TW = 20.0;
    const TD = 10.7;
    const tH = 8.7;
    const tf = tz + TD / 2;
    const tb = tz - TD / 2;
    b.box(TW, tH, TD, lime, { at: [tx, 0, tz] });
    const tr = rise(TD, 45);
    germanRoof(b, TW, TD, tr, shingle, { at: [tx, tH, tz], kick: 0.7, wall: lime });
    const bays = lin(5, tx - TW / 2 + 2.6, tx + TW / 2 - 2.6);
    for (const [i, x] of bays.entries()) {
      for (const y of [0.9, 3.8, 6.7]) {
        if (i === 2 && y < 1) continue;
        archWindow(b, 1.0, 1.4, [x, y, tf], '+z', { arch: brick, frame: P.white, bars: [2, 3] });
        archWindow(b, 1.0, 1.4, [x, y, tb], '-z', { arch: brick, frame: P.white, bars: [2, 2] });
      }
    }
    b.panel(1.4, 2.3, P.doorGreen, { at: [tx, 0, tf], facing: '+z' });
    b.panel(1.9, 0.45, brick, { at: [tx, 2.3, tf], facing: '+z', shape: 'segmental', depth: 0.03 });
    b.box(2.4, 0.1, 0.9, shingle, { at: [tx, 2.95, tf + 0.45], rot: [0.3, 0, 0] });
    b.panel(1.4, 2.2, P.oakDark, { at: [tx + 2.6, 0, tb], facing: '-z' });
    for (const sx of [-1, 1]) {
      const x = tx + sx * (TW / 2);
      for (const z of [tz - 2.4, tz + 2.4]) for (const y of [0.9, 3.8, 6.7]) archWindow(b, 0.9, 1.3, [x, y, z], sx > 0 ? '+x' : '-x', { arch: brick, bars: [2, 2] });
      // louvred openings in the gable where hides were hung to dry
      for (const y of [tH + 0.6, tH + 2.6]) b.panel(1.0, 1.0, P.oakSilver, { at: [x + sx * 0.32, y, tz], facing: sx > 0 ? '+x' : '-x' });
    }
    // small gabled dormers on both slopes
    for (const x of lin(3, tx - 5.5, tx + 5.5)) {
      for (const s of [1, -1]) {
        const dz = tz + s * (TD / 2 - 1.6);
        const dy = tH + 1.6 * Math.tan(Math.PI / 4) - 0.2;
        b.box(1.4, 1.4, 1.4, P.cedarShake, { at: [x, dy, dz] });
        b.gable(1.4, 1.8, 0.8, shingle, { at: [x, dy + 1.4, dz + s * 0.2], ridge: 'z', overhang: 0.12, wall: P.oakSilver });
        b.window(0.6, 0.8, { at: [x, dy + 0.3, dz + s * 0.7], facing: s > 0 ? '+z' : '-z', frame: P.white, bars: [2, 3] });
      }
    }
    b.chimney(1.0, 2.2, 1.0, lime, { at: [tx + 6.0, tH + tr - 1.6, tz] });

    // ---- the tan yard: pits between the tannery and the river, the bark mill, heaps of bark
    for (const x of lin(4, -15.0, -5.6)) for (const z of [-6.0, -8.6]) tanPit(b, x, z);
    barkMill(b, 0.8, -6.2, tint(lime, -0.05));
    heap(b, [-17.6, 0, -9.6], 2.0, 1.6, 0x7a5236);
    heap(b, [-17.0, 0, -6.6], 1.6, 1.3, 0x8a5e3a);
    // hides drying on a rack, a beam for scraping them
    for (const x of lin(3, 2.6, 6.4)) b.box(0.1, 1.9, 0.1, P.oak, { at: [x, 0, -10.6] });
    b.box(4.0, 0.1, 0.1, P.oak, { at: [4.5, 1.9, -10.6] });
    b.loose(() => {
      for (const x of lin(4, 3.0, 6.0)) b.box(0.7, 1.1, 0.04, b.pick([0xc9a27a, 0xb58a62, 0xd1b48e]), { at: [x, 0.75, -10.6] });
      b.beam([-2.6, 0.0, -1.8], [-1.0, 0.9, -1.8], 0.35, 0.35, P.oak);
    });
    railFence(b, -19.5, 2.4, 12.4);
    railFence(b, 6.4, 19.5, 12.4);
    b.tree(8, { at: [16.8, 0, 9.5], kind: 'round' });

    b.collider(TW, TD, { at: [tx, 0, tz] });
    b.collider(W, D, { at: [wx, 0, zc] });
    b.collider(5.4, 5.4, { at: [0.8, 0, -6.2] });
  },
};
