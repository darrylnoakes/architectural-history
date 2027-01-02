import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { soup } from './shared';

/*
 * A museum in white walls and grey stone lines (stands alone, 50 × 50 m; the entrance, +Z, faces the
 * street). A front court behind a white wall and gate; the entrance hall on the axis under a faceted
 * roof with a glass lantern; galleries to west and east; behind them a garden court with a pool, a
 * zigzag stone bridge, a pavilion of glass and steel and a "mountain" of split stone slabs set
 * against the white north wall.
 */
const H = 25; // half the plot
const NW = -24.0; // the north wall's face
const FW = 23.4; // the front wall
const HZ0 = 4.0; // back of the entrance hall and the gallery fronts
const HZ1 = 14.0; // front of the entrance hall (the court's north side)
const WX = 16.0; // inner face of the long side galleries
const OX = 24.6; // their outer face

export const museum: BuildingDef = {
  id: 'museum',
  name: 'Museum',
  style: 'New Chinese style',
  date: '2006',
  summary:
    'The town’s museum, given a building of its own in the old town after decades in borrowed halls. It answers once more the question the mission college and the big-roof block had answered: what a Chinese public building should look like. ' +
    'The answer here is neither a Western block nor a Chinese roof on one, but the old town’s own materials, abstracted: white walls like the houses, lines of dark grey stone where the tiles and timbers used to run, roofs cut into facets of stone and glass instead of curved tile, and a garden court with water, a bridge and rocks. ' +
    'It is modelled on the Suzhou Museum, designed by I. M. Pei and opened in 2006 next to the Humble Administrator’s Garden; developers soon copied the look for villas and offices as the "new Chinese style".',
  materials: ['white render', 'dark grey granite', 'steel and glass roofs', 'split stone slabs', 'bamboo'],
  modelledOn:
    'The Suzhou Museum (I. M. Pei with Pei Partnership Architects, opened 2006), much reduced: the entrance hall and its lantern, the galleries, the garden court and the stone-slab "mountain" are in the same arrangement; sizes and the number of galleries are not. Its roofs are of dark granite instead of fired tile.',
  influences: ['new-chinese-style'],
  lookFor: [
    {
      label: 'Faceted roof and lantern',
      note: 'The entrance hall’s roof is a cut pyramid of dark grey stone with a lantern of glass on top: the shape of a Chinese roof turned into geometry, and a way to light the hall from above.',
      at: [0, 9.8, 9.0],
    },
    {
      label: 'White walls, grey lines',
      note: 'White rendered walls edged with bands of dark grey stone, as the white houses of the town are edged with grey tile: the old palette, without the old forms.',
      at: [-12.0, 6.4, HZ1 + 0.05],
    },
    {
      label: 'Stone-slab mountain',
      note: 'Instead of a rockery of Taihu stones, flat slabs of stone are set upright against the white north wall in layers, darker in front, so that they read like a landscape painted in ink.',
      at: [-4.0, 3.0, NW + 1.2],
    },
    {
      label: 'Pool and zigzag bridge',
      note: 'A pool fills the garden court, crossed by a flat stone bridge that turns as it goes, as in the old gardens, so the view changes at every turn.',
      at: [-1.5, 0.4, -8.5],
    },
    {
      label: 'Glass pavilion',
      note: 'A garden pavilion made of steel and glass under the same faceted roof: a pavilion by the water, as in every Suzhou garden.',
      at: [9.5, 3.0, -10.0],
    },
  ],
  build(b) {
    const white = P.whiteRender;
    const edge = tint(P.greyBrickDark, -0.1);
    const roof = tint(P.slate, -0.04);
    const pave = P.paving;

    // ---- ground: the courts paved, grass by the side galleries
    // grass in the garden court round the pool (not over it), and outside the galleries
    for (const [x, z, w, d] of [
      [0, -21.0, 32, 6],
      [0, 1.5, 32, 5],
      [-14, -9.5, 4, 17],
      [14, -9.5, 4, 17],
    ] as [number, number, number, number][]) b.box(w, 0.04, d, P.grass, { at: [x, 0, z], jitter: false });
    b.box(2 * OX, 0.06, FW - HZ1, pave, { at: [0, 0, (FW + HZ1) / 2], jitter: false });
    b.box(2 * WX, 0.06, 5.0, pave, { at: [0, 0, HZ0 - 2.5], jitter: false });
    b.box(2 * WX, 0.06, 5.4, pave, { at: [0, 0, NW + 2.7], jitter: false });

    // ---- the front wall and gate, and the court's side walls
    b.sym((s) => {
      const x0 = 4.2;
      const len = OX - x0;
      block(b, s * (x0 + len / 2), FW - 0.2, len, 0.4, 3.6, white, edge);
      block(b, s * (OX - 0.2), (FW + HZ1) / 2, 0.4, FW - HZ1, 3.6, white, edge);
    });
    // the gatehouse: a white block with an opening, under a little faceted roof
    block(b, 0, FW - 0.8, 8.4, 3.2, 4.4, white, edge);
    b.box(4.0, 3.2, 3.3, P.windowDark, { at: [0, 0, FW - 0.8], jitter: false });
    frustum(b, 0, 4.4, FW - 0.8, 9.0, 3.8, 3.4, 1.0, 1.4, roof);
    b.box(3.0, 0.5, 0.06, edge, { at: [0, 3.4, FW + 0.82] }); // the name-board

    // ---- the entrance hall: white, edged in grey, under a faceted roof with a glass lantern
    block(b, 0, (HZ0 + HZ1) / 2, 16, HZ1 - HZ0, 6.4, white, edge);
    b.box(6.0, 3.6, 0.1, P.glassDark, { at: [0, 0, HZ1 + 0.02], mat: 'glass', jitter: false });
    b.box(6.4, 0.2, 0.14, edge, { at: [0, 3.6, HZ1 + 0.04] });
    b.box(8.0, 4.2, 0.1, P.glassDark, { at: [0, 0, HZ0 - 0.02], mat: 'glass', jitter: false }); // to the garden
    frustum(b, 0, 6.4, 9.0, 16.6, 10.6, 7.0, 4.4, 2.8, roof);
    lanternRoof(b, 0, 9.2, 9.0, 7.0, 4.4, edge);

    // ---- the galleries: west and east fronts on the court, two storeys on the west
    b.sym((s) => {
      const cx = s * 12.0;
      const hh = s < 0 ? 8.4 : 6.0;
      block(b, cx, (HZ0 + HZ1) / 2, 8.0, HZ1 - HZ0, hh, white, edge);
      // a horizontal stone line across the front, and a square window framed in grey
      b.box(8.04, 0.18, 0.1, edge, { at: [cx, 3.2, HZ1 + 0.02] });
      b.box(2.2, 2.2, 0.1, edge, { at: [cx, 0.8, HZ1 + 0.02] });
      b.box(1.8, 1.8, 0.1, P.glassDark, { at: [cx, 1.0, HZ1 + 0.05], mat: 'glass' });
      frustum(b, cx, hh, (HZ0 + HZ1) / 2, 8.6, HZ1 - HZ0 + 0.6, 3.0, 4.4, 2.0, roof);
      lanternRoof(b, cx, hh + 2.0, (HZ0 + HZ1) / 2, 3.0, 4.4, edge);
    });
    // the long side galleries, from the front court to the north wall, with ridged skylights
    b.sym((s) => {
      const cx = s * (WX + OX) / 2;
      const w = OX - WX;
      const z0 = NW - 0.4;
      const z1 = HZ1;
      block(b, cx, (z0 + z1) / 2, w, z1 - z0, 5.4, white, edge);
      for (const z of [-19.0, -11.0, -3.0, 5.0]) {
        frustum(b, cx, 5.4, z, w - 1.4, 6.0, 0.4, 5.0, 1.6, roof);
        b.box(0.5, 0.25, 5.2, P.glass, { at: [cx, 7.0, z], mat: 'glass', jitter: false });
      }
      // windows framed in grey on the garden side: a square and a hexagon
      const fx = s * WX;
      const face = s > 0 ? '-x' : '+x';
      b.panel(2.4, 2.4, edge, { at: [fx, 0.9, -7.0], facing: face, depth: 0.08 });
      b.panel(2.0, 2.0, P.glassDark, { at: [fx, 1.1, -7.0], facing: face, depth: 0.12, mat: 'glass' });
      b.panel(2.2, 2.2, edge, { at: [fx, 1.0, -15.0], facing: face, depth: 0.08, shape: 'circle' });
      b.panel(1.8, 1.8, P.glassDark, { at: [fx, 1.2, -15.0], facing: face, depth: 0.12, shape: 'circle', mat: 'glass' });
      b.box(0.1, 0.18, 20, edge, { at: [fx - s * 0.02, 3.4, -12.0] });
    });

    // ---- the north wall: tall, white, plain, with a grey coping
    block(b, 0, NW - 0.2, 2 * WX, 0.4, 6.2, white, edge);

    // ---- the stone-slab mountain against it: three layers, lighter behind, darker in front
    const layers: [number, number, [number, number][]][] = [
      [NW + 0.4, 0.12, [[-14, 0], [-14, 2.2], [-11.5, 3.4], [-9, 2.6], [-6.5, 4.6], [-4, 5.2], [-1.5, 3.8], [1, 4.4], [4, 3.0], [7, 3.6], [10, 2.2], [13, 2.8], [14, 0]]],
      [NW + 1.0, 0.0, [[-12, 0], [-12, 1.6], [-9.5, 2.4], [-7, 1.8], [-4.5, 3.6], [-2.5, 3.0], [0, 2.2], [3, 2.8], [5.5, 1.8], [8, 2.2], [10, 1.2], [10, 0]]],
      [NW + 1.6, -0.12, [[-9, 0], [-9, 0.9], [-7, 1.5], [-5, 1.1], [-3.5, 1.9], [-1.5, 1.2], [1.5, 1.6], [4, 0.9], [6, 1.2], [6, 0]]],
    ];
    for (const [z, k, pts] of layers) b.extrude(pts, 0.3, tint(P.qingLimestone, k), { at: [0, 0, z] });

    // ---- the pool, its stone kerb, the zigzag bridge and the pavilion
    const px0 = -12, px1 = 12, pz0 = -18, pz1 = -1;
    b.dig([[px0, pz1], [px1, pz1], [px1, pz0], [px0, pz0]], 1.0, { slope: 1.0, color: tint(P.water, -0.25) });
    b.box(px1 - px0 - 1.0, 0.04, pz1 - pz0 - 1.0, P.water, { at: [0, -0.42, (pz0 + pz1) / 2], mat: 'glass', jitter: false });
    for (const [x, z, w, d] of [
      [0, pz1 - 0.25, px1 - px0, 0.5],
      [0, pz0 + 0.25, px1 - px0, 0.5],
      [px0 + 0.25, (pz0 + pz1) / 2, 0.5, pz1 - pz0],
      [px1 - 0.25, (pz0 + pz1) / 2, 0.5, pz1 - pz0],
    ] as [number, number, number, number][]) b.box(w, 0.12, d, P.jinshanGranite, { at: [x, -0.05, z], jitter: false });
    // the bridge: three flat slabs on low piers, turning as it crosses
    const legs: [number, number, number, number][] = [
      [-1.5, -0.5, -1.5, -7.0],
      [-1.5, -7.0, -5.5, -11.0],
      [-5.5, -11.0, -5.5, -18.6],
    ];
    for (const [x0, z0, x1, z1] of legs) {
      const len = Math.hypot(x1 - x0, z1 - z0) + 1.2;
      const rotY = Math.atan2(x1 - x0, z1 - z0);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      b.box(1.5, 0.22, len, P.jinshanGranite, { at: [mx, 0.0, mz], rotY });
      b.box(0.9, 0.6, 0.9, P.jinshanGranite, { at: [mx, -0.55, mz], rotY, jitter: false });
      b.deck(1.5, len, 0.22, { at: [mx, 0, mz], rotY });
    }
    // the pavilion: a stone platform reaching from the east bank, glass walls on steel posts, faceted roof
    const vx = 9.5, vz = -10.0;
    b.box(6.6, 0.85, 5.6, P.jinshanGranite, { at: [vx + 0.6, -0.6, vz] });
    b.deck(6.6, 5.6, 0.25, { at: [vx + 0.6, 0, vz] });
    b.box(4.0, 2.7, 3.6, P.glass, { at: [vx, 0.25, vz], mat: 'glass', jitter: false });
    for (const [x, z] of [[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8]]) b.box(0.14, 2.8, 0.14, P.steel, { at: [vx + x, 0.25, vz + z], jitter: false });
    frustum(b, vx, 3.05, vz, 5.2, 4.8, 1.8, 1.6, 1.1, roof);
    lanternRoof(b, vx, 4.15, vz, 1.8, 1.6, edge);

    // ---- bamboo against the white walls, a pine in the court
    for (const [x, z] of [[-14.0, -22.0], [13.5, -22.0], [-14.0, 1.5], [14.0, 17.0], [-14.0, 17.0]] as [number, number][]) bamboo(b, x, z);
    b.lasting(() => {
      b.blob(1.8, P.leafDark, { at: [8.0, 3.2, -21.0], stretch: [1.6, 0.5, 1.0], detail: 0 });
      b.cyl(0.18, 3.0, P.bark, { at: [8.0, 0, -21.0], segs: 5 });
    });

    // ---- lights and colliders
    b.light([0, 0, 18.0], 7, 0xfff0d8);
    b.light([0, 0, 1.5], 6, 0xfff0d8);
    b.collider(16, HZ1 - HZ0, { at: [0, 0, (HZ0 + HZ1) / 2] });
    b.sym((s) => {
      b.collider(8, HZ1 - HZ0, { at: [s * 12, 0, (HZ0 + HZ1) / 2] });
      b.collider(OX - WX, HZ1 - NW, { at: [s * (WX + OX) / 2, 0, (HZ1 + NW) / 2] });
    });
    b.collider(2 * WX, 0.4, { at: [0, 0, NW - 0.2] });
    void H;
  },
};

/** A white block w × d, h high, with a band of grey stone along the top and grey strips at the corners. */
function block(b: Builder, x: number, z: number, w: number, d: number, h: number, white: number, edge: number): void {
  b.box(w, h - 0.36, d, white, { at: [x, 0, z] });
  b.box(w + 0.08, 0.36, d + 0.08, edge, { at: [x, h - 0.36, z] });
  b.box(w + 0.06, 0.3, d + 0.06, edge, { at: [x, 0, z] });
  if (w > 2 && d > 2) b.box(w - 0.6, 0.02, d - 0.6, P.concreteDark, { at: [x, h, z], jitter: false });
  if (w > 2 && d > 2) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.22, h - 0.36, 0.22, edge, { at: [x + sx * (w / 2 - 0.08), 0, z + sz * (d / 2 - 0.08)], jitter: false });
  }
}

/** A cut pyramid: w × d at the foot (y), w2 × d2 at the top, h high. */
function frustum(b: Builder, x: number, y: number, z: number, w: number, d: number, w2: number, d2: number, h: number, color: number): void {
  const a = w / 2, c = d / 2, a2 = w2 / 2, c2 = d2 / 2, t = y + h;
  const v = (px: number, py: number, pz: number) => [x + px, py, z + pz];
  const quad = (p0: number[], p1: number[], p2: number[], p3: number[]) => [...p0, ...p1, ...p2, ...p0, ...p2, ...p3];
  const pos = [
    ...quad(v(-a, y, c), v(a, y, c), v(a2, t, c2), v(-a2, t, c2)),
    ...quad(v(a, y, c), v(a, y, -c), v(a2, t, -c2), v(a2, t, c2)),
    ...quad(v(a, y, -c), v(-a, y, -c), v(-a2, t, -c2), v(a2, t, -c2)),
    ...quad(v(-a, y, -c), v(-a, y, c), v(-a2, t, c2), v(-a2, t, -c2)),
    ...quad(v(-a2, t, c2), v(a2, t, c2), v(a2, t, -c2), v(-a2, t, -c2)),
    // the underside of the eaves
    ...quad(v(-a, y, c), v(-a, y, -c), v(a, y, -c), v(a, y, c)),
  ];
  soup(b, pos, color);
}

/** A glass lantern on the flat top of a faceted roof: a low cut pyramid of glass, framed in grey. */
function lanternRoof(b: Builder, x: number, y: number, z: number, w: number, d: number, edge: number): void {
  b.box(w, 0.16, d, edge, { at: [x, y - 0.02, z] });
  const g = Math.min(w, d);
  frustum(b, x, y + 0.14, z, w - 0.3, d - 0.3, (w - 0.3) * 0.35, (d - 0.3) * 0.35, g * 0.32, P.glass);
  b.box(0.12, 0.1, d - 0.3, edge, { at: [x, y + 0.14, z], jitter: false });
  b.box(w - 0.3, 0.1, 0.12, edge, { at: [x, y + 0.14, z], jitter: false });
}

/** A clump of bamboo: thin canes and two light crowns. */
function bamboo(b: Builder, x: number, z: number): void {
  const canes: [number, number, number][] = [[0, 0, 5.2], [0.5, 0.3, 4.6], [-0.4, 0.4, 4.9], [0.3, -0.5, 5.6], [-0.5, -0.3, 4.2], [0.8, -0.1, 3.8]];
  for (const [dx, dz, h] of canes) b.cyl(0.05, h, P.bamboo, { at: [x + dx, 0, z + dz], segs: 3, jitter: false });
  b.blob(1.1, tint(P.leaf, 0.06), { at: [x, 4.6, z], stretch: [1.0, 1.3, 1.0], detail: 0 });
  b.blob(0.8, tint(P.leaf, 0.1), { at: [x + 0.4, 3.6, z - 0.3], detail: 0 });
}
