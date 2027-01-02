import { P, linspace, tint, type BuildingDef } from '@ah/kit';
import { Quads, boardRoof, boardFence, horse, posts, screens, well } from './shared';

/*
 * A post station of the state road. The road runs past the front (+Z). Inside the fence: the long
 * stable down the left side, the officials' hall at the back with the one board roof, the kitchen
 * on the right, a raised store in the back corner, the well and the fodder in the open yard.
 */
export const postStation: BuildingDef = {
  id: 'post-station',
  name: 'Post station',
  style: 'Nara period, state road',
  date: 'c. 720',
  summary:
    'The new state joined its capital to the provinces by straight roads, with a station (umaya) about every 16 kilometres where an official carrying a bronze travel bell could change horses, eat and sleep. ' +
    'This one stands on the Tosando, the road to the east. Station households appointed for the duty kept the horses and worked rice land set aside to pay for them. ' +
    'It is a fenced yard rather than an inn: a long stable, a hall, a kitchen and a store, on posts set straight into the ground. Ordinary travellers were not lodged and slept where they could. ' +
    'No station building of this road survives above ground, so the layout is a reconstruction from the laws, a list of 927 and excavated official sites elsewhere.',
  materials: ['posts set in the ground', 'reed thatch', 'split boards', 'earth and wattle walls', 'brushwood and boards for the fence'],
  lookFor: [
    { label: 'Long stable', note: 'Stalls for the station’s horses. The Engishiki, the rule book of 927, gives Seta, by the great bridge, 30 horses; other stations of Omi on this road had fewer.', at: [-6.5, 1.5, 3.5] },
    { label: 'Officials’ hall', note: 'The only building with a raised floor and a roof of boards: messengers, governors and tax officers rested here.', at: [0.8, 2.2, -5.2] },
    { label: 'Raised store', note: 'Rice from the station’s own fields paid for horses, fodder and meals. It is kept off the damp ground on tall posts.', at: [9.0, 2.4, -7.6] },
    { label: 'Yard gate', note: 'Two posts and a crossbar. The number of horses a traveller might take depended on his rank and was marked on his bell.', at: [0, 3.0, 13.4] },
    { label: 'Fodder stacks', note: 'Straw and cut grass heaped round poles; a station with fifteen horses needed a great deal of it.', at: [8.9, 1.8, 9.3] },
  ],
  influences: ['grid-capital'],
  build(b) {
    const wood = P.hinokiAged;
    const dark = P.sugiBoard;
    const wall = P.tsuchikabe;
    b.box(23.5, 0.04, 28.4, tint(P.earth, 0.04), { at: [0, 0, -0.3], jitter: false });

    // ---- the fence, with the gate in the middle of the front
    const fence = tint(P.sugiBoard, -0.03);
    b.sym((s) => {
      boardFence(b, 9.9, 1.6, [s * 6.75, 0, 13.6], '+z', fence);
      boardFence(b, 28, 1.6, [s * 11.7, 0, -0.4], '+x', fence);
      b.cyl(0.17, 3.1, wood, { at: [s * 1.7, 0, 13.4], segs: 7 });
      b.box(1.55, 2.0, 0.08, dark, { at: [s * 1.62, 0.12, 12.55], rotY: s * 1.45 });
    });
    boardFence(b, 23.4, 1.6, [0, 0, -14.4], '-z', fence);
    b.box(4.3, 0.24, 0.2, wood, { at: [0, 2.75, 13.4] });

    // ---- the stable: open along the yard side
    const sx = -9.0, sz = -0.2, sd = 21, sw = 3.7;
    b.box(0.12, 2.2, sd, wall, { at: [sx - sw / 2, 0, sz] });
    for (const s of [1, -1]) b.box(sw, 2.2, 0.12, wall, { at: [sx, 0, sz + (s * sd) / 2] });
    b.box(sw - 0.1, 0.06, sd - 0.1, tint(P.kayaThatchOld, 0.03), { at: [sx, 0, sz] });
    const bays = linspace(9, sz - sd / 2, sz + sd / 2);
    const q = new Quads();
    for (const z of bays) {
      q.slab(sx + sw / 2 - 0.1, sx + sw / 2 + 0.1, 0, 2.3, z - 0.1, z + 0.1);
      q.slab(sx - sw / 2, sx + sw / 2, 0.55, 0.65, z - 0.05, z + 0.05).slab(sx - sw / 2, sx + sw / 2, 1.05, 1.15, z - 0.05, z + 0.05);
    }
    q.slab(sx + sw / 2 - 0.09, sx + sw / 2 + 0.09, 2.15, 2.35, sz - sd / 2 - 0.2, sz + sd / 2 + 0.2);
    b.add(q.geometry(), wood);
    b.box(0.5, 0.45, sd - 0.4, dark, { at: [sx + sw / 2 - 0.35, 0.35, sz] });
    b.thatchRoof(sw, sd, 2.5, P.kayaThatchOld, { at: [sx, 2.3, sz], thick: 0.45, overhang: 0.75, ridge: 'boards' });
    const coats = [P.bark, tint(P.oak, 0.05), P.timberBlack, tint(P.cedar, -0.12)];
    bays.slice(0, -1).forEach((z, i) => {
      if (i === 3) return;
      horse(b, coats[i % 4], [sx + 0.95, 0, z + 1.3], Math.PI / 2, { legs: false });
    });

    // ---- the officials' hall: raised floor, veranda, board roof
    const hx = 0.8, hz = -9.2, hw = 9.6, hd = 5.0, fl = 0.65;
    b.raisedFloor(hw, hd, fl, wood, { at: [hx, 0, hz], r: 0.13, postsTo: 3.2, postColor: wood });
    b.veranda(hw, hd, 1.1, wood, { at: [hx, 0, hz], h: fl - 0.05, stones: null, steps: [{ side: '+z', at: 0, w: 1.8, kind: 'timber' }] });
    b.box(hw - 0.2, 2.5, 0.1, P.shikkuiAged, { at: [hx, fl, hz - hd / 2] });
    b.sym((s) => b.box(0.1, 2.5, hd - 0.1, dark, { at: [hx + (s * hw) / 2, fl, hz] }));
    b.box(hw - 0.2, 2.5, 0.1, dark, { at: [hx, fl, hz + hd / 2 - 0.05] });
    for (const x of [-3.2, 3.2]) b.box(1.5, 1.8, 0.12, tint(wood, 0.04), { at: [hx + x, fl, hz + hd / 2 - 0.02] });
    b.box(1.9, 1.9, 0.12, P.black, { at: [hx, fl, hz + hd / 2 - 0.02], jitter: false });
    b.box(hw + 0.4, 0.2, 0.2, wood, { at: [hx, 3.1, hz + hd / 2] });
    b.box(hw + 0.4, 0.2, 0.2, wood, { at: [hx, 3.1, hz - hd / 2] });
    b.sym((s) => b.box(0.2, 0.2, hd, wood, { at: [hx + (s * hw) / 2, 3.1, hz] }));
    boardRoof(b, hw, hd, 1.55, [hx, 3.3, hz], { overhang: 1.2, stones: false, wall: dark, color: tint(P.sugiBoard, 0.05) });
    // the travel bells hang from the lintel over the door
    for (const x of [-0.35, 0, 0.35]) b.cyl(0.075, 0.13, P.bronze, { at: [hx + x, 2.62, hz + hd / 2 + 0.12], rTop: 0.05, segs: 6 });

    // ---- the kitchen: earth walls, an open door, thatch with smoke gables
    const kx = 8.2, kz = 0.6;
    b.box(4.6, 2.2, 6.2, wall, { at: [kx, 0, kz] });
    posts(b, linspace(4, -3.02, 3.02), 2.2, wood, [kx - 2.3, 0, kz], '-x', { ys: [2.1] });
    posts(b, linspace(3, -2.24, 2.24), 2.2, wood, [kx, 0, kz + 3.1], '+z', { ys: [2.1] });
    posts(b, linspace(3, -2.24, 2.24), 2.2, wood, [kx, 0, kz - 3.1], '-z', { ys: [2.1] });
    b.panel(1.3, 1.85, P.black, { at: [kx - 2.3, 0, kz + 0.2], facing: '-x' });
    screens(b, 1.4, 0.6, wood, [kx, 1.1, kz + 3.1], '+z', { leaves: 1, cells: [7, 1], pane: P.black });
    b.thatchRoof(4.6, 6.2, 2.6, P.kayaThatchOld, { at: [kx, 2.2, kz], form: 'irimoya', thick: 0.45, overhang: 0.7, ridge: 'boards' });
    for (let i = 0; i < 3; i++) b.log(0.1, 1.6, P.bark, { at: [kx - 2.7, (i % 2) * 0.17, kz - 1.8 + i * 0.12], axis: 'z', segs: 5 });

    // ---- the raised store in the back corner
    const gx = 9.0, gz = -9.8;
    b.raisedFloor(3.4, 3.0, 1.7, wood, { at: [gx, 0, gz], r: 0.14, guards: dark, ladder: { side: '+z' } });
    b.box(2.8, 1.7, 2.4, tint(dark, 0.03), { at: [gx, 1.7, gz] });
    const l = new Quads();
    for (let i = 1; i < 6; i++) l.slab(-1.43, 1.43, 1.7 + i * 0.28, 1.74 + i * 0.28, -1.23, 1.23);
    b.add(l.geometry(), tint(dark, -0.06), { at: [gx, 0, gz] });
    b.panel(0.8, 1.2, P.oakDark, { at: [gx, 1.72, gz + 1.2] });
    b.thatchRoof(2.8, 2.4, 1.5, P.kayaThatch, { at: [gx, 3.4, gz], form: 'kirizuma', verge: 0.5, overhang: 0.5, thick: 0.35, sag: 0, ridge: 'boards', wall: dark });

    // ---- the yard: well, fodder, a hitching rail, horses ready to go
    well(b, [2.6, 0, 1.6]);
    for (const [x, z, h] of [[9.0, 8.6, 2.3], [6.6, 10.2, 1.9]] as const) {
      b.loose(() => {
        b.cyl(1.05, h * 0.6, P.kayaThatch, { at: [x, 0, z], rTop: 0.95, segs: 9 });
        b.cone(1.25, h * 0.6, tint(P.kayaThatch, -0.04), { at: [x, h * 0.55, z], segs: 9 });
        b.cyl(0.05, h + 0.6, P.bark, { at: [x, 0, z], segs: 5 });
      });
    }
    b.sym((s) => b.cyl(0.08, 1.1, wood, { at: [-2.4 + s * 1.5, 0, 5.2], segs: 5 }));
    b.log(0.06, 3.4, wood, { at: [-2.4, 0.95, 5.2], segs: 5 });
    horse(b, P.bark, [-3.1, 0, 6.7], Math.PI, { saddle: P.lacquerRed });
    horse(b, tint(P.oak, 0.06), [-1.7, 0, 6.6], Math.PI + 0.1, { saddle: P.doorGreen });
    horse(b, P.timberBlack, [1.0, 0, 9.4], 0.3, { load: P.rushMat });
    b.tree(6.5, { at: [4.2, 0, -12.9], kind: 'round' });

    b.collider(sw + 0.3, sd, { at: [sx, 0, sz] });
    b.collider(hw, hd, { at: [hx, 0, hz] });
    b.collider(4.8, 6.4, { at: [kx, 0, kz] });
    b.collider(3, 2.6, { at: [gx, 0, gz] });
    b.collider(1.3, 1.3, { at: [2.6, 0, 1.6] });
    b.collider(23.4, 0.2, { at: [0, 0, -14.4] });
    b.sym((s) => {
      b.collider(9.9, 0.2, { at: [s * 6.75, 0, 13.6] });
      b.collider(0.2, 28, { at: [s * 11.7, 0, -0.4] });
    });
  },
};
