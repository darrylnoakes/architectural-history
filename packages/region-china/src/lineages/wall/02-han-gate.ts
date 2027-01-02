import { P, bays, bracketBandHeight, mix, tint, type BuildingDef } from '@ah/kit';
import { EARTH, outerParapet } from './curtain';
import { CANAL, EP_TOP, EW, ROAD_X, WZ, along, earthGateway, sampan, waterGrid, type XY } from './shared';

const H = EARTH.h;

export const hanGate: BuildingDef = {
  id: 'han-gate',
  name: 'Earth wall with a timber gate tower',
  style: 'Qin and Han to the Six Dynasties',
  date: 'c. 200 BC to AD 900',
  summary:
    'Under the Qin and Han the old capital of Wu became a commandery seat, and its earth wall was kept up and repaired for a thousand years. ' +
    'The top was finished with a parapet of crenels capped with grey fired tiles against the rain, and a two-storey timber tower stood on the platform over the gate, with a balcony for the watch and a drum to mark the hours. ' +
    'Roofs stayed straight until the Southern Dynasties and the Tang, when eaves began to curve. ' +
    'No gate of this age survives anywhere in China: the tower is drawn from Han tomb models, reliefs and paintings, mostly from the north.',
  materials: ['rammed earth', 'mud plaster', 'grey fired tiles', 'timber, painted red-brown'],
  influences: ['rammed-earth'],
  modelledOn: 'Generic, after the gate towers shown on Han tomb reliefs and pottery tower models (mostly from the Central Plain and Sichuan), set on the earth wall of the previous stage.',
  lookFor: [
    { label: 'Gate tower', note: 'Two storeys of timber on the gate platform, the upper one ringed by a balcony, under a straight hipped roof of tiles.', at: [ROAD_X - 4.3, H + 5.6, WZ + 3.1] },
    { label: 'Bracket arms', note: 'Short arms of timber on the column tops carry the upper eave out; in the Han only towers and great halls had them.', at: [ROAD_X + 3.6, H + 6.9, WZ + 2.7] },
    { label: 'Tile-capped crenels', note: 'The parapet along the outer edge is cut into crenels, each capped with fired tiles to keep the rain off the earth.', at: [17, H + 1.7, 0.2] },
    { label: 'Straight roofs', note: 'Han roofs run straight from ridge to eave, with no upturned corners: the curve came centuries later.', at: [CANAL.x, H + 3.4, WZ + 2.6] },
    { label: 'Water gate', note: 'The timber frame over the canal, now roofed; the grid hangs raised to let boats through by day.', at: [CANAL.x + 3.6, 1.6, WZ + 1.2] },
  ],
  build(b) {
    const timber = mix(P.lacquerBrown, P.lacquerRed, 0.35);
    const plaster = mix(P.mudPlaster, P.whitewash, 0.45);
    earthGateway(b, 'han', timber);

    // the crenellated parapet round the platform, open where the wall walks come in
    const t = EP_TOP;
    along(b, [t.x0, t.z1], [t.x1, t.z1], H, (L) => outerParapet(b, 'han', L));
    for (const [a, c] of [[[t.x0, -0.6], [t.x0, t.z1]], [[t.x1, t.z1], [t.x1, -0.6]]] as [XY, XY][]) {
      along(b, a, c, H, (L) => outerParapet(b, 'han', L));
    }

    // ---------------------------------------------------------------- the gate tower
    const xs = bays([2.4, 3.0, 2.4]).map((x) => x + ROAD_X);
    const zs = bays([2.6, 2.6]).map((z) => z + WZ);
    const W = xs[3] - xs[0];
    const D = zs[2] - zs[0];
    const h1 = 3.4;
    // ground storey: plastered walls between the posts, a door to the walks either side
    b.box(W + 0.2, 0.25, D + 0.2, tint(timber, -0.1), { at: [ROAD_X, H, WZ] });
    for (const x of xs) for (const z of [zs[0], zs[2]]) b.box(0.3, h1, 0.3, timber, { at: [x, H + 0.25, z] });
    b.box(W, h1 - 0.3, D, plaster, { at: [ROAD_X, H + 0.25, WZ] });
    b.sym((s) => {
      b.panel(1.0, 2.0, tint(timber, -0.12), { at: [ROAD_X + s * (W / 2), H + 0.25, WZ - 0.4], facing: s > 0 ? '+x' : '-x' });
      // narrow barred windows on the front and back
      for (const f of [1, -1] as const) b.lattice(0.8, 0.9, timber, { at: [ROAD_X + s * 2.7, H + 1.6, WZ + f * (D / 2)], facing: f > 0 ? '+z' : '-z', pattern: 'bars', backing: P.windowDark, cells: [5, 1] });
    });
    b.panel(1.4, 2.2, tint(timber, -0.12), { at: [ROAD_X, H + 0.25, WZ + D / 2], facing: '+z' });
    // beams round the top of the ground storey
    for (const z of [zs[0], zs[2]]) b.box(W + 0.5, 0.3, 0.32, tint(timber, -0.06), { at: [ROAD_X, H + 0.25 + h1 - 0.3, z] });
    // the balcony: a floor projecting on joists, a railing of posts and rails, under the lower eave
    const fy = H + 0.25 + h1;
    const bal = 1.1;
    b.box(W + bal * 2, 0.2, D + bal * 2, tint(timber, -0.04), { at: [ROAD_X, fy, WZ] });
    for (const [w, d, x, z] of [[W + bal * 2, 0.08, 0, D / 2 + bal], [W + bal * 2, 0.08, 0, -D / 2 - bal], [0.08, D + bal * 2, W / 2 + bal, 0], [0.08, D + bal * 2, -W / 2 - bal, 0]] as const) {
      b.box(w, 0.08, d, timber, { at: [ROAD_X + x, fy + 0.9, WZ + z] });
      b.box(w, 0.06, d, timber, { at: [ROAD_X + x, fy + 0.45, WZ + z] });
    }
    for (const x of [-W / 2 - bal, -W / 4, 0, W / 4, W / 2 + bal]) for (const z of [D / 2 + bal, -D / 2 - bal]) b.box(0.1, 0.9, 0.1, timber, { at: [ROAD_X + x, fy, WZ + z], jitter: false });
    // upper storey, set in, with bracket arms on the posts and a straight hipped roof
    const W2 = W - 1.0;
    const D2 = D - 0.8;
    const h2 = 2.7;
    const uy = fy + 0.2;
    b.box(W2, h2, D2, plaster, { at: [ROAD_X, uy, WZ] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.28, h2, 0.28, timber, { at: [ROAD_X + sx * W2 / 2, uy, WZ + sz * D2 / 2] });
    b.sym((s) => {
      for (const f of [1, -1] as const) b.lattice(1.1, 1.0, timber, { at: [ROAD_X + s * 1.6, uy + 0.9, WZ + f * (D2 / 2)], facing: f > 0 ? '+z' : '-z', pattern: 'bars', backing: P.windowDark, cells: [6, 1] });
    });
    // a drum hung in the middle of the front
    b.loose(() => { b.cyl(0.42, 0.5, P.lacquerRed, { at: [ROAD_X, uy + 0.7, WZ + D2 / 2 + 0.55], segs: 10, rot: [Math.PI / 2, 0, 0] }); });
    const bracket = { size: 0.3, tiers: 1, spacing: 2.0 };
    b.bracketBand(W2, D2, timber, { at: [ROAD_X, uy + h2, WZ], ...bracket });
    const ry = uy + h2 + bracketBandHeight(bracket);
    b.curvedRoof(W2, D2, 1.9, P.greyTile, { at: [ROAD_X, ry, WZ], form: 'hip', overhang: 1.1, sag: 0, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, segs: 3 });
    // the lower eave over the balcony, straight like the roof
    b.eaveSkirt(W, D, bal + 0.4, 0.9, P.greyTile, { at: [ROAD_X, fy + 1.45, WZ], sag: 0, upturn: 0, segs: 2 });
    // ladder-stair up from the walk on the town side
    b.group({ at: [ROAD_X + W / 2 + 0.9, H, t.z0 + 0.9] }, () => {
      b.sym((s) => b.beam([s * 0.3, 0, 1.6], [s * 0.3, h1 + 0.25, -0.2], 0.08, 0.1, timber));
      for (let i = 1; i < 10; i++) b.box(0.6, 0.06, 0.08, timber, { at: [0, (i / 10) * (h1 + 0.25), 1.6 - (i / 10) * 1.8], jitter: false });
    });

    // ---------------------------------------------------------------- the water gate, now roofed
    const dz = (EW.rows[0] + EW.rows[1]) / 2;
    waterGrid(b, timber, 2.2);
    const sw = EW.posts[3] - EW.posts[0];
    for (const x of [EW.posts[0], EW.posts[3]]) for (const z of EW.rows) b.box(0.22, 2.4, 0.22, timber, { at: [x, H + 0.12, z] });
    b.curvedRoof(sw, EW.rows[1] - EW.rows[0], 1.5, P.greyTile, { at: [CANAL.x, H + 2.52, dz], form: 'xuanshan', overhang: 0.7, verge: 0.5, sag: 0, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 2 });

    sampan(b, CANAL.x - 1.6, -9.5, 7, P.tungOilWood, true);
    sampan(b, CANAL.x + 1.8, 9, 6.5, tint(P.tungOilWood, -0.05), false);
    b.tree(7, { kind: 'round', at: [17.8, 0, -11] });
    b.tree(6, { kind: 'round', at: [-17.6, 0, 10.8] });
  },
};
