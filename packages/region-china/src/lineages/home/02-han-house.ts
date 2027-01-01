import * as THREE from 'three';
import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { grille, jar, laneSide, pave, vegetables } from './shared';

// the walled compound: x from -XW to XW, z from ZB to ZF
const XW = 5.7;
const ZB = -6.4;
const ZF = 9.6;
const T = 0.5; // the earth walls
const MD = 4.6; // depth of the main range
const MH = 3.0; // its walls
const SW = 3.6; // width of the side range
const SH = 2.7;

/** A row of round end-tiles (wadang) along an eave running along X at height y, line z. */
function endTiles(b: Builder, x0: number, x1: number, y: number, z: number, along: 'x' | 'z' = 'x'): void {
  // each tile a flat disc of six sides (4 triangles), the whole row one piece
  const n = Math.round(Math.abs(x1 - x0) / 0.7);
  const r = 0.1;
  const pos: number[] = [];
  const pt = (p: number, a: number) => {
    const u = p + Math.cos(a) * r;
    const v = y + r + Math.sin(a) * r;
    return along === 'x' ? [u, v, z] : [z, v, u];
  };
  for (let i = 0; i <= n; i++) {
    const p = x0 + ((x1 - x0) * i) / n;
    const h = [0, 1, 2, 3, 4, 5].map((k) => pt(p, (k * Math.PI) / 3));
    for (const [a, c, d] of [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]]) pos.push(...h[a], ...h[c], ...h[d]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, tint(P.greyTile, 0.08), { jitter: false });
}

export const hanHouse: BuildingDef = {
  id: 'han-house',
  name: 'Han house with walled yard',
  style: 'Han, from tomb models',
  date: 'c. 150 BC to AD 200',
  summary:
    'The town is now the seat of a commandery of the Han empire, and a townsman builds the house the pottery models from southern Han tombs show: two ranges in an L round a small yard, closed by an earth wall with a roofed gate. ' +
    'The frame is timber, the walls between its posts are earth plastered over, and the roofs are of grey fired tile, straight from ridge to eave, with round end-tiles along the eaves; there are no bracket sets, which belonged to towers and great halls. ' +
    'A granary on posts and a well with its own little roof stand in the yard. No Han house stands anywhere: this one is built from the tomb models, the best known from Guangzhou, and from excavated foundations.',
  materials: ['timber frame', 'rammed earth and mud plaster', 'grey fired roof tiles with round end-tiles', 'pottery well-head'],
  modelledOn:
    'The L-shaped pottery house models (with a yard walled on the open sides) found in Han tombs of southern China, especially round Guangzhou, and the granary and well models buried with them. Generic, not one model.',
  influences: ['rammed-earth'],
  lookFor: [
    { label: 'Straight tiled roof', note: 'Grey tiles laid in a straight slope with no curve and no lift at the corners: Han roofs in the tomb models are straight.', at: [0, MH + 1.0, ZB + T + MD / 2 + 1.0] },
    { label: 'Round end-tiles (wadang)', note: 'Each row of cover tiles ends in a round disc at the eave, often stamped with a pattern or a lucky phrase.', at: [-2.0, MH - 0.35, ZB + T + MD + 0.95] },
    { label: 'Granary on posts', note: 'Grain is kept off the damp and away from rats in a little raised store; tomb models of granaries are buried with the dead to feed them.', at: [-3.6, 2.4, 6.9] },
    { label: 'Well with a roof', note: 'Han well models have a frame and a small tiled roof over a pulley.', at: [0.6, 2.4, 3.6] },
    { label: 'Walled gate', note: 'An earth wall closes the yard, entered by a gate under its own small roof.', at: [-1.6, 2.8, ZF + 0.4] },
  ],
  build(b) {
    const s = laneSide(b); // which side the second range stands on
    const earth = tint(P.rammedEarth, b.range(-0.03, 0.03));
    const plaster = tint(P.mudPlaster, b.range(-0.02, 0.04));
    const wood = b.pick([P.oakDark, tint(P.oakDark, 0.05), tint(P.tungOilWood, -0.15)]);
    const tile = P.greyTile;
    // straight slopes with no upturn: one row a slope draws them as well as four
    const han = { sag: 0, upturn: 0, overhang: 0.85, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, ridgeH: 0.3, wall: plaster, segs: 1 };

    // ---- the yard of beaten earth, and the lane in front
    pave(b, XW * 2 - T, ZF - ZB - T, tint(P.earth, 0.05), [0, 0, (ZF + ZB) / 2]);

    // ---- the main range across the back: three bays, the door in the middle
    const mz = ZB + T / 2 + MD / 2; // its centre line
    const zf = mz + MD / 2; // its front wall
    b.box(XW * 2, MH, MD, plaster, { at: [0, 0, mz] });
    b.box(XW * 2 + 0.1, 0.35, MD + 0.1, earth, { at: [0, 0, mz] }); // the earth plinth
    const xs = [-XW, -1.6, 1.6, XW];
    for (const x of xs) b.panel(0.22, MH - 0.35, wood, { at: [Math.max(-XW + 0.11, Math.min(XW - 0.11, x)), 0.35, zf], facing: '+z', depth: 0.05 });
    b.panel(XW * 2, 0.22, wood, { at: [0, MH - 0.3, zf], facing: '+z', depth: 0.05 });
    b.panel(1.3, 2.05, tint(wood, -0.1), { at: [0, 0.35, zf], facing: '+z', depth: 0.06 });
    b.panel(0.04, 2.0, tint(wood, -0.25), { at: [0, 0.37, zf], facing: '+z', depth: 0.08 });
    for (const x of [-3.6, 3.6]) b.lattice(1.0, 0.8, wood, { at: [x, 1.3, zf], facing: '+z', pattern: 'grid', cells: [4, 3], backing: P.windowDark });
    // a small window at the back, the rest of the back wall blank
    b.lattice(0.8, 0.6, wood, { at: [-s * 2.4, 1.6, ZB + T / 2], facing: '-z', pattern: 'grid', cells: [3, 2], backing: P.windowDark });
    b.curvedRoof(XW * 2, MD, 1.35, tile, { at: [0, MH, mz], form: 'xuanshan', ...han, verge: 0.55 });
    endTiles(b, -XW - 0.4, XW + 0.4, MH - 0.62, zf + 0.84);
    endTiles(b, -XW - 0.4, XW + 0.4, MH - 0.62, ZB + T / 2 - 0.84);

    // ---- the side range: a kitchen and a byre along one side of the yard, its door on the yard
    const sx = s * (XW - SW / 2);
    const sz0 = zf;
    const sz1 = 5.4;
    const sl = sz1 - sz0;
    const sc = (sz0 + sz1) / 2;
    const inner = s * (XW - SW); // its yard-side wall
    b.box(SW, SH, sl, plaster, { at: [sx, 0, sc] });
    b.box(SW + 0.1, 0.3, sl, earth, { at: [sx, 0, sc] });
    const face = s > 0 ? '-x' : '+x';
    b.panel(1.0, 1.9, tint(wood, -0.1), { at: [inner, 0.3, sc + 1.0], facing: face, depth: 0.06 });
    b.lattice(0.9, 0.7, wood, { at: [inner, 1.2, sc - 1.3], facing: face, pattern: 'grid', cells: [3, 2], backing: P.windowDark });
    for (const z of [sz0 + 0.12, sc - 0.2, sz1 - 0.12]) b.panel(0.2, SH - 0.3, wood, { at: [inner, 0.3, z], facing: face, depth: 0.05 });
    b.curvedRoof(SW, sl, 1.05, tile, { at: [sx, SH, sc], form: 'xuanshan', ridge: 'z', ...han, overhang: 0.7, verge: 0.4 });
    endTiles(b, sz0 + 0.3, sz1 + 0.3, SH - 0.5, inner - s * 0.69, 'z');
    // a chimney hole: a short clay flue through the roof of the kitchen
    b.cyl(0.18, 0.9, tint(earth, -0.05), { at: [sx + s * 0.6, SH + 0.4, sz1 - 1.0], segs: 6 });

    // ---- the earth walls closing the yard: the far side and the front, with a tiled coping
    const wallH = 2.5;
    const wz0 = zf;
    const wsl = ZF - wz0;
    b.box(T, wallH, wsl, earth, { at: [-s * (XW - T / 2), 0, wz0 + wsl / 2] });
    b.coping(wsl, T, tile, { at: [-s * (XW - T / 2), wallH, wz0 + wsl / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    b.box(T, wallH, ZF - sz1, earth, { at: [s * (XW - T / 2), 0, (ZF + sz1) / 2] });
    b.coping(ZF - sz1, T, tile, { at: [s * (XW - T / 2), wallH, (ZF + sz1) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    // the front wall in two lengths either side of the gate
    const gx = -s * 1.6;
    const gw = 2.0;
    const segs: [number, number][] = [[-XW, gx - gw / 2], [gx + gw / 2, XW]];
    for (const [a, c] of segs) {
      b.box(c - a, wallH, T, earth, { at: [(a + c) / 2, 0, ZF - T / 2] });
      b.coping(c - a, T, tile, { at: [(a + c) / 2, wallH, ZF - T / 2], ridge: P.greyTileLight, curl: false });
    }
    // the gate: two posts, a lintel, double doors and its own small tiled roof
    b.sym((k) => b.box(0.3, 2.9, 0.6, wood, { at: [gx + k * (gw / 2 - 0.15), 0, ZF - T / 2] }));
    b.box(gw + 0.4, 0.3, 0.6, wood, { at: [gx, 2.6, ZF - T / 2] });
    b.box(gw - 0.3, 2.2, 0.08, tint(wood, 0.06), { at: [gx, 0, ZF - T / 2] });
    b.box(0.03, 2.2, 0.12, tint(wood, -0.2), { at: [gx, 0, ZF - T / 2], jitter: false });
    b.curvedRoof(gw + 0.4, 1.0, 0.75, tile, { at: [gx, 2.9, ZF - T / 2], form: 'xuanshan', ...han, overhang: 0.45, verge: 0.25, wall: wood });
    endTiles(b, gx - 1.3, gx + 1.3, 2.62, ZF - T / 2 + 0.94);

    // ---- the granary: a little store on four posts in the far front corner, with a ladder
    const gr: [number, number] = [-s * 3.6, 7.1];
    for (const dx of [-0.9, 0.9]) for (const dz of [-0.8, 0.8]) b.box(0.18, 1.1, 0.18, wood, { at: [gr[0] + dx, 0, gr[1] + dz] });
    b.box(2.2, 0.14, 2.0, wood, { at: [gr[0], 1.1, gr[1]] });
    b.box(2.0, 1.7, 1.8, plaster, { at: [gr[0], 1.24, gr[1]] });
    b.panel(0.6, 0.7, tint(wood, -0.05), { at: [gr[0] + s * 0.4, 1.9, gr[1] - 0.9], facing: '-z', depth: 0.05 });
    b.curvedRoof(2.0, 1.8, 0.75, tile, { at: [gr[0], 2.94, gr[1]], form: 'xuanshan', ...han, overhang: 0.4, verge: 0.3 });
    b.loose(() => { b.beam([gr[0] + s * 0.4, 0, gr[1] - 1.9], [gr[0] + s * 0.4, 1.9, gr[1] - 0.95], 0.4, 0.06, tint(wood, 0.1)); });

    // ---- the well: a square earth curb, two posts, a beam with the pulley and a little roof
    const wl: [number, number] = [s * 0.4, 3.6];
    b.box(1.0, 0.55, 1.0, tint(P.greyBrick, 0.05), { at: [wl[0], 0, wl[1]] });
    b.box(0.6, 0.02, 0.6, P.windowDark, { at: [wl[0], 0.55, wl[1]], jitter: false, glow: false });
    b.sym((k) => b.box(0.12, 1.9, 0.12, wood, { at: [wl[0] + k * 0.55, 0, wl[1]] }));
    b.log(0.1, 1.2, wood, { at: [wl[0], 1.5, wl[1]], segs: 6 });
    b.curvedRoof(1.3, 0.9, 0.45, tile, { at: [wl[0], 1.9, wl[1]], form: 'xuanshan', ...han, overhang: 0.25, verge: 0.12, wall: wood });
    jar(b, [wl[0] + s * 0.9, 0, wl[1] + 0.5], 0.28, tint(P.greyBrick, -0.1));
    jar(b, [-s * 4.6, 0, 0.0], 0.32, P.terracotta);
    jar(b, [-s * 4.6, 0, 0.8], 0.26, tint(P.terracotta, -0.06));

    // ---- outside: the beaten lane in front, and behind the house a vegetable plot and mulberries
    pave(b, 13.6, 16 - ZF - 0.2, tint(P.earth, -0.02), [0, 0, (16 + ZF) / 2]);
    vegetables(b, -s * 2.0, -11.2, 8.4, 6.4);
    for (const z of [-8.2, -10.6, -13.0]) b.tree(b.range(3.0, 3.8), { at: [s * 4.8, 0, z + b.range(-0.3, 0.3)], kind: 'round', color: P.mulberry });
    grille(b, 12.6, 1.1, [0, 0, -15.4], '+z', 36, 2, tint(P.bamboo, -0.1), 0, 0.05);
  },
};
