import { P, car, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bamboo, broadTree, pine, pond, rock, type Pt } from './shared';

const HALF = 15; // the villa's own plot, 30 × 30
const ALU = P.aluminium;
const ROOF = tint(P.greyTile, -0.04);

/**
 * A screen of grey aluminium in a lattice of upright slats and a few rails, standing just proud of a
 * wall facing +z (in its own frame, turned with rotY).
 */
function screen(b: Builder, w: number, h: number, at: [number, number, number], rotY = 0): void {
  b.group({ at, rotY }, () => {
    const n = Math.round(w / 0.3);
    for (let i = 0; i <= n; i++) b.box(0.05, h, 0.08, ALU, { at: [-w / 2 + (i * w) / n, 0, 0], jitter: false });
    for (const y of [0, h / 3, (2 * h) / 3, h - 0.06]) b.box(w + 0.05, 0.06, 0.1, ALU, { at: [0, y, 0], jitter: false });
  });
}

/** Glass to the floor in a run of tall panes with thin grey frames, facing +z in its own frame. */
function glassWall(b: Builder, w: number, h: number, at: [number, number, number], rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.panel(w, h, P.glassDark, { depth: 0.04 });
    const n = Math.max(1, Math.round(w / 1.6));
    for (let i = 0; i <= n; i++) b.box(0.07, h, 0.1, ALU, { at: [-w / 2 + (i * w) / n, 0, 0.02], jitter: false });
    b.box(w, 0.08, 0.1, ALU, { at: [0, h - 0.08, 0.02], jitter: false });
  });
}

function house(b: Builder): void {
  const base = 0.3;
  const g = 3.6;
  const f = 3.4;
  const wall = P.whiteRender;
  // ---- the main block, two storeys, ridge along X
  const [mx, mz, MW, MD] = [1.5, -8.6, 15.0, 8.4];
  b.box(MW + 0.4, base, MD + 0.4, P.qingLimestone, { at: [mx, 0, mz] });
  b.box(MW, g + f, MD, wall, { at: [mx, base, mz] });
  b.box(MW + 0.06, 0.12, MD + 0.06, P.greyTile, { at: [mx, base + g - 0.1, mz] });
  b.gable(MW, MD, 1.1, ROOF, { at: [mx, base + g + f, mz], ridge: 'x', overhang: 0.9, wall, thick: 0.12 });
  b.collider(MW, MD, { at: [mx, 0, mz] });
  const zf = mz + MD / 2;
  glassWall(b, 9.6, g - 0.2, [mx + 2.0, base, zf]);
  glassWall(b, 2.4, 2.4, [mx - 5.0, base + g + 0.4, zf]);
  glassWall(b, 6.0, 2.4, [mx + 2.6, base + g + 0.4, zf]);
  screen(b, 6.4, 2.8, [mx + 2.6, base + g + 0.2, zf + 0.35]);
  // a thin flat canopy over the ground-floor glass
  b.box(10.4, 0.12, 1.6, P.greyTile, { at: [mx + 2.0, base + g - 0.25, zf + 0.8] });
  // back and ends: tall narrow windows
  for (const u of [-5.0, -1.5, 2.0, 5.5]) {
    glassWall(b, 1.0, 2.2, [mx + u, base + 0.5, mz - MD / 2], Math.PI);
    glassWall(b, 1.0, 2.2, [mx + u, base + g + 0.5, mz - MD / 2], Math.PI);
  }
  b.sym((s) => {
    glassWall(b, 1.2, 2.2, [mx + s * (MW / 2), base + g + 0.5, mz], (s * Math.PI) / 2);
    screen(b, 1.8, 2.6, [mx + s * (MW / 2 + 0.3), base + g + 0.3, mz], (s * Math.PI) / 2);
  });
  // ---- the low wing to the west, ridge along Z, its glazed end on the garden
  const [wx, wz, WW, WD] = [-8.4, -4.6, 6.0, 10.4];
  b.box(WW + 0.4, base, WD + 0.4, P.qingLimestone, { at: [wx, 0, wz] });
  b.box(WW, g, WD, wall, { at: [wx, base, wz] });
  b.gable(WW, WD, 0.8, ROOF, { at: [wx, base + g, wz], ridge: 'z', overhang: 0.8, wall, thick: 0.12 });
  b.collider(WW, WD, { at: [wx, 0, wz] });
  glassWall(b, WW - 1.0, g - 0.3, [wx, base, wz + WD / 2]);
  glassWall(b, 6.0, g - 0.4, [wx + WW / 2, base, wz + 0.8], Math.PI / 2);
  screen(b, 3.0, g - 0.4, [wx + WW / 2 + 0.3, base, wz - 3.2], Math.PI / 2);
  // a terrace of pale stone in front of the glass
  b.box(13.0, 0.12, 3.4, P.qingLimestone, { at: [mx + 1.0, 0, zf + 1.7] });
  b.deck(13.0, 3.4, 0.12, { at: [mx + 1.0, 0, zf + 1.7] });
}

/** The pond: a long rectangle with a crisp stone edge, the way the new style draws water. */
const POND8: Pt[] = [
  [-4.2, 1.4], [-4.2, 6.2], [7.4, 6.2], [7.4, 1.4],
];

export const newChineseVilla: BuildingDef = {
  id: 'new-chinese-villa',
  name: 'New Chinese style villa',
  style: '“New Chinese style”',
  date: 'c. 2010',
  summary:
    'After 2000 the rich move again, to gated estates of villas by the lakes on the edge of town, and many want them to look Chinese. The answer is the "new Chinese style": white walls and grey roofs of a very low pitch with thin eaves, as in the old town, but with glass to the floor and screens of grey aluminium cut in the patterns of old lattice. ' +
    'The garden is walled, as gardens always were here, with a long pond and a single rock: the scholar’s garden pared down to a sign.',
  materials: ['concrete frame', 'white render', 'grey aluminium', 'glass', 'grey tiles', 'limestone paving'],
  modelledOn: 'Generic: the villas of the gated estates round Suzhou and the other Jiangnan cities after about 2005. The style owes much to I. M. Pei’s Suzhou Museum (2006)',
  influences: ['new-chinese-style'],
  lookFor: [
    { label: 'Aluminium lattice screens', note: 'Screens of grey aluminium in front of the glass, the old lattice window made in metal.', at: [4.1, 5.6, -4.0] },
    { label: 'Low grey roofs', note: 'Roofs of a very low pitch with thin projecting eaves, a sketch of the old grey tiled roof.', at: [1.5, 8.0, -8.6] },
    { label: 'Glass to the floor', note: 'The ground floor opens on the garden through glass from floor to ceiling.', at: [3.5, 1.8, -4.3] },
    { label: 'Pond and a single rock', note: 'One upright rock beside a long pond with a crisp stone edge: all that is left of the rock mountain.', at: [-5.4, 1.1, 3.6] },
  ],
  build(b) {
    house(b);
    const H = HALF;
    // ---- the garden wall, white with a thin grey coping, a gate and a door to the estate road
    const wallBox = (x0: number, x1: number, z0: number, z1: number) => {
      const alongX = Math.abs(z1 - z0) < 0.01;
      const len = alongX ? x1 - x0 : z1 - z0;
      const at: [number, number, number] = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
      b.box(alongX ? len : 0.3, 2.6, alongX ? 0.3 : len, P.whiteRender, { at });
      b.box(alongX ? len + 0.2 : 0.6, 0.1, alongX ? 0.6 : len + 0.2, P.greyTile, { at: [at[0], 2.6, at[2]] });
      b.collider(alongX ? len : 0.4, alongX ? 0.4 : len, { at });
    };
    wallBox(-H, -1.2, H - 0.2, H - 0.2);
    wallBox(0.6, 7.4, H - 0.2, H - 0.2);
    wallBox(13.0, H, H - 0.2, H - 0.2);
    wallBox(-H, H, -H, -H);
    wallBox(-H, -H, -H, H - 0.2);
    wallBox(H, H, -H, H - 0.2);
    // the door under a thin canopy, the sliding gate of the car port
    b.panel(1.8, 2.3, tint(P.greyTile, -0.1), { at: [-0.3, 0, H - 0.2], facing: '+z', depth: 0.06 });
    b.box(2.6, 0.1, 1.4, P.greyTile, { at: [-0.3, 2.7, H - 0.2] });
    screen(b, 5.6, 1.8, [10.2, 0.05, H - 0.1]);
    // car port inside the gate
    b.box(5.4, 0.05, 6.4, P.qingLimestone, { at: [10.2, 0, H - 3.6] });
    b.box(5.8, 0.15, 6.4, P.greyTile, { at: [10.2, 2.7, H - 3.6] });
    b.sym((s) => b.box(0.14, 2.7, 0.14, ALU, { at: [10.2 + s * 2.7, 0, H - 6.6] }));
    car(b, 'modern', 0xe8e8e8, [10.2, 0, H - 3.6], Math.PI);
    // ---- the garden: the long pond dug into the lawn, its stone edge, a single rock, a few plants
    pond(b, POND8, { depth: 0.8, water: -0.2, rocks: 0 });
    for (const [x0, z0, x1, z1] of [[-4.2, 1.4, 7.4, 1.4], [-4.2, 6.2, 7.4, 6.2], [-4.2, 1.4, -4.2, 6.2], [7.4, 1.4, 7.4, 6.2]]) {
      const alongX = z0 === z1;
      b.box(alongX ? x1 - x0 + 0.5 : 0.5, 0.12, alongX ? 0.5 : z1 - z0 + 0.5, P.qingLimestone, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    }
    b.box(4.0, 0.04, 4.0, P.gravel, { at: [-6.6, 0, 3.6] });
    // a single Lake Tai rock, broad and pitted, laid low on the gravel
    rock(b, [-5.4, 0.45, 3.6], 0.95, [1.6, 0.75, 1.05], 0.3);
    rock(b, [-5.0, 1.05, 3.4], 0.62, [1.25, 1.2, 0.85], 1.4, tint(P.taihuStone, 0.04));
    rock(b, [-6.1, 0.3, 4.1], 0.5, [1.5, 0.6, 1.1], 2.2, tint(P.taihuStone, -0.03));
    slabs(b);
    broadTree(b, 9.6, 0, 3.4, 5.4, P.leafAutumn);
    pine(b, -12.2, 0, 8.6, 5.0, 2011);
    bamboo(b, -13.6, -2.0, 0.9, 5.0, 14, 2012, 5.0);
    bamboo(b, 13.6, -8.0, 0.9, 5.0, 12, 2013, 5.0);
    b.light([-0.3, 2.5, H + 0.3], 5, 0xfff4e0);
    b.light([2.5, 3.2, -2.6], 7, 0xfff4e0);
  },
};

/** Stepping slabs from the door across the lawn, a slab bridge over the pond, and on to the terrace. */
function slabs(b: Builder): void {
  for (let i = 0; i < 7; i++) b.box(1.4, 0.05, 0.6, P.qingLimestone, { at: [-0.3, 0, 13.4 - i * 1.0] });
  b.box(1.4, 0.16, 6.2, P.qingLimestone, { at: [-0.3, 0, 3.8] });
  b.deck(1.4, 6.2, 0.16, { at: [-0.3, 0, 3.8] });
  b.box(1.4, 0.05, 0.6, P.qingLimestone, { at: [-0.3, 0, -0.2] });
}
