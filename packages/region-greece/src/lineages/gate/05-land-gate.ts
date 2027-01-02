import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { HALF, Mesh, Q, along, blocks, bx, clear, leaf, pierced, ring, road, solid, torch, type Arch, type Pt } from './shared';

// the line of the wall, the ditch in front of it, and the bastion on the right-hand side
const ZF = -1.6, ZB = -6.4, DEEP = 2.4, CORD = 3.7, TOP = 5.3, BATTER = 0.16;
const DITCH = { x0: -20.8, x1: 20.8, z1: 9.6 };
const GATE: Arch = { x: 0, w: 3.2, h: 4.4 };
/** The bastion at the level of the cord, from the gate side round its point to the far side. */
const BAST: Pt[] = [[7.6, ZF], [8.4, 1.4], [15.2, 5.4], [20.4, 1.2], [20.9, ZF]];

/** Move a line of faces outwards by d. */
function grow(pts: Pt[], d: number): Pt[] {
  const n = pts.length, nor = (i: number): Pt => { const a = pts[i], c = pts[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; };
  return pts.map((p, i): Pt => {
    if (i === 0 || i === n - 1) return [p[0] + (i ? d : -d), p[1]];
    const u = nor(i - 1), v = nor(i), k = 1 + u[0] * v[0] + u[1] * v[1];
    return [p[0] + ((u[0] + v[0]) / k) * d, p[1] + ((u[1] + v[1]) / k) * d];
  });
}

/** A face that leans back from the foot of the ditch to the cord, with its courses drawn on it. */
function leaning(b: Builder, p: Pt, q: Pt, p0: Pt, q0: Pt, color: number, seed: number): void {
  const M = [new Mesh(), new Mesh(), new Mesh()], J = new Mesh(), n = 13, len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const at = (u: number, v: number, out = 0): Vec3 => {
    const a: Pt = [p0[0] + (p[0] - p0[0]) * v, p0[1] + (p[1] - p0[1]) * v], c: Pt = [q0[0] + (q[0] - q0[0]) * v, q0[1] + (q[1] - q0[1]) * v];
    const dx = -(q[1] - p[1]) / len, dz = (q[0] - p[0]) / len;
    return [a[0] + (c[0] - a[0]) * u + dx * out, -DEEP + (CORD + DEEP) * v, a[1] + (c[1] - a[1]) * u + dz * out];
  };
  J.quad(at(0, 0), at(1, 0), at(1, 1), at(0, 1)).add(b, tint(color, -0.05));
  const m = Math.max(2, Math.round(len / 1.3)), g = 0.02 / len, h = 0.0035;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= m; j++) {
      const s = i % 2 ? 0.5 : 0, a = Math.max(0, (j - s) / m), c = Math.min(1, (j + 1 - s) / m);
      if (c - a < 0.02) continue;
      const k = (i * 7 + j * 5 + seed + ((i * j) % 3)) % 3;
      M[k].quad(at(a + g, i / n + h, 0.025), at(c - g, i / n + h, 0.025), at(c - g, (i + 1) / n - h, 0.025), at(a + g, (i + 1) / n - h, 0.025));
    }
  }
  M.forEach((x, k) => x.add(b, tint(color, [0.03, -0.012, 0.01][k])));
}

/** The rounded cord, half sunk in the face, and the upright parapet over it with gun openings. */
function crown(b: Builder, p: Pt, q: Pt, color: number, cord: number, guns: number[]): void {
  along(b, p, q, (len) => {
    const X = len / 2, M = new Mesh();
    b.log(0.2, len + 0.1, cord, { at: [0, CORD - 0.2, 0.02], axis: 'x', segs: 8, ...Q });
    let x = -X;
    for (const g of guns) { M.box(x, g - 0.45, CORD, TOP, -1.5, 0); M.box(g - 0.45, g + 0.45, CORD, CORD + 0.7, -1.5, 0); x = g + 0.45; }
    M.box(x, X, CORD, TOP, -1.5, 0);
    M.add(b, color);
  });
}

function cannon(b: Builder, x: number, y: number, z: number, rotY: number): void {
  b.group({ at: [x, y, z], rotY }, () => {
    b.box(0.75, 0.45, 1.5, P.oakDark, { at: [0, 0, -0.4], ...Q });
    b.beam([0, 0.72, -1.2], [0, 0.85, 1.2], 0.3, 0.3, P.castIron, Q);
  });
}

export const landGate: BuildingDef = {
  id: 'land-gate',
  name: 'The Venetian land gate',
  style: 'Venetian',
  date: '1708',
  summary:
    'Venice took the Peloponnese from the Ottomans in the 1680s and held it for about thirty years. Its engineers built for cannon: walls are low and thick, their feet slope so that shot glances off, and an angled bastion lets guns fire along the face of the wall. ' +
    'The open town of Corinth had no such wall, only a line of earth forts in the plain. This one belongs to a port like Nafplio, whose Land Gate of 1708 was the only way in from the land side. Its timber bridge was drawn up at sunset, and its ditch was open to the sea. Here the ditch is dry. ' +
    'That gate had a relief of the lion of Saint Mark on top and a coat of arms. We leave the panels blank. The arch and the pairs of pilasters follow descriptions of the gate; the bastion and the wall beside it are a general Venetian form, much smaller than the real ones.',
  materials: ['poros blocks', 'rubble in lime mortar', 'earth fill', 'oak bridge', 'iron cannon', 'curved clay tiles'],
  modelledOn:
    'The Land Gate of Nafplio, dated 1708 by the arms once set on it. The town pulled it down in stages from 1894 to 1897 and filled the ditch. Its footings were dug out in 1973, and the outer face has since been rebuilt. For the sloping wall and its cord: the Venetian works that still stand at Nafplio.',
  influences: ['venetian-bastions'],
  revisions: [
    { year: 1715, note: 'A guardroom with a tiled roof stands behind the wall, beside the gate. In that year the Ottomans took Nafplio back after a short siege, and the gate went on in use. The guardroom is assumed.' },
  ],
  lookFor: [
    { label: 'Gate', note: 'A round arch between pairs of flat pilasters. The large panel above was carved on the real gate.', at: [0, 5.6, ZF + 0.8] },
    { label: 'Sloping foot', note: 'The lower wall leans back. A shot that strikes it glances off, and the wall holds the weight of the earth behind it.', at: [-11, 1, ZF + 0.6] },
    { label: 'Stone cord', note: 'A rounded moulding marks where the slope ends and the upright parapet begins. It also hinders ladders.', at: [-7.4, CORD, ZF + 0.3] },
    { label: 'Bastion', note: 'It stands forward with a sharp angle, so that no part of its foot is hidden from the guns on the wall.', at: [15.2, 4.6, 5.6] },
    { label: 'Bridge', note: 'Fixed timber over most of the ditch. The last span next to the gate can be raised by chains.', at: [0, 0.4, 3.4] },
  ],
  build(b) {
    const open = b.cutaway, stone = tint(P.porosStone, -0.02), plain = tint(mix(P.porosStone, P.rubble, 0.35), 0.02), cord = tint(P.porosStone, 0.05), grass = mix(P.summerGrass, P.winterGrass, 0.35), earth = tint(P.terraRossa, 0.1);
    const cut = open ? -15.5 : -HALF;

    // ---- the ditch: the ground is cut from 2 m behind the wall's face; its ends close inside the plot
    b.dig([[DITCH.x0, ZF - 2.4], [DITCH.x1, ZF - 2.4], [DITCH.x1, DITCH.z1], [DITCH.x0, DITCH.z1]], DEEP, { slope: 1.1, color: mix(P.wadiGravel, P.bathaScrub, 0.4) });
    road(b, DITCH.z1 - 0.3, 11, 3.4, P.wadiGravel);
    road(b, -11, ZB + 0.1, 3.4, P.wadiGravel);

    // ---- the curtain: leaning face, cord, parapet; earth and a walk behind
    const foot = (CORD + DEEP) * BATTER, GX = 4.7;
    const wall = (x0: number, x1: number, seed: number, guns: number[], edge0: number, edge1: number) => {
      leaning(b, [x0, ZF], [x1, ZF], [x0 - edge0, ZF + foot], [x1 + edge1, ZF + foot], plain, seed);
      crown(b, [x0, ZF], [x1, ZF], plain, cord, guns.map((g) => g - (x0 + x1) / 2));
      bx(b, x0, x1, -DEEP, CORD, ZB, ZF - 0.02, plain);
      bx(b, x0, x1, CORD, CORD + 0.06, ZB, ZF - 1.5, grass);
      b.group({ rotY: Math.PI }, () => blocks(b, -x1, -x0, 0, CORD, -ZB, plain, { course: 0.46, stone: 0.95, uneven: 0.6, fill: 0.7, seed: seed + 4 }));
    };
    wall(cut, -GX, 1, open ? [-10] : [-17.6, -10], 0, 0);
    wall(GX, BAST[0][0], 2, [], 0, 0);
    wall(BAST[4][0], HALF, 3, [], 0, 0);
    bx(b, BAST[0][0], BAST[4][0], 0, CORD, ZB, ZF, plain);
    bx(b, BAST[0][0], BAST[4][0], CORD, CORD + 0.06, ZB, ZF, grass);
    b.group({ rotY: Math.PI }, () => blocks(b, -BAST[4][0], -BAST[0][0], 0, CORD, -ZB, plain, { course: 0.46, stone: 0.95, uneven: 0.6, fill: 0.7, seed: 11 }));
    if (open) {
      // cut through: a skin of stone holding a bank of earth
      leaning(b, [-HALF, ZF], [cut, ZF], [-HALF, ZF + foot], [cut, ZF + foot], plain, 6);
      const M = new Mesh(), E = new Mesh();
      M.box(-HALF, cut, -DEEP, CORD, ZF - 1.3, ZF - 0.02);
      for (const x of [-20.8, -17.8]) M.box(x, x + 0.8, 0, CORD - 0.5, ZF - 2.6, ZF - 1.3);
      M.box(-HALF, cut, 0, 2.2, ZB, ZB + 0.7);
      M.add(b, plain);
      for (const [x0, x1, y] of [[-HALF, -19.4, 1.1], [-19.4, -17.2, 1.9], [-17.2, cut, 2.8]]) E.box(x0, x1, 0, y, ZB + 0.7, ZF - 1.3);
      E.add(b, earth);
      b.group({ rotY: Math.PI }, () => blocks(b, -cut, HALF, 0, 2.2, -ZB, plain, { course: 0.46, stone: 0.95, uneven: 0.6, fill: 0.7, seed: 15 }));
    }
    solid(b, -HALF, -GATE.w / 2, ZB, ZF);
    solid(b, GATE.w / 2, HALF, ZB, ZF);

    // ---- the bastion
    const low = grow(BAST, foot);
    for (let i = 0; i < 4; i++) {
      leaning(b, BAST[i], BAST[i + 1], low[i], low[i + 1], plain, 20 + i);
      crown(b, BAST[i], BAST[i + 1], plain, cord, i === 1 ? [-1.6, 1.8] : i === 2 ? [0] : []);
    }
    new Mesh().prism(BAST, 0, CORD + 0.06).add(b, grass);
    cannon(b, 10.9, CORD + 0.06, 1.1, -0.53);
    cannon(b, 13.6, CORD + 0.06, 2.7, -0.53);
    cannon(b, 16.7, CORD + 0.06, 1.6, 0.68);
    if (!open) cannon(b, -17.6, CORD + 0.06, ZF - 1.9, 0);
    cannon(b, -10, CORD + 0.06, ZF - 1.9, 0);
    b.collider(12.6, 3.2, { at: [14.4, 0, 0] });
    b.collider(6, 2.2, { at: [15.4, 0, 2.7] });

    // ---- the gate: a block of cut stone from the ditch up, the arch between pairs of pilasters
    const zg = ZF + 0.75, top = 7.1;
    bx(b, -GX, GX, -DEEP, 0, ZB, zg + 0.25, stone);
    b.group({ at: [0, -DEEP, 0] }, () => blocks(b, -GX, GX, 0, DEEP - 0.1, zg + 0.25, stone, { course: 0.46, stone: 1.1, seed: 30 }));
    pierced(b, -GX, GX, 0, top, ZB, zg, [GATE], stone);
    bx(b, -1.6, 1.6, 0, 0.06, ZB, zg + 0.25, P.cobble);
    b.deck(3.2, zg - ZB + 0.4, 0.06, { at: [0, 0, (ZB + zg) / 2] });
    for (const f of [1, -1]) b.group({ rotY: f > 0 ? 0 : Math.PI }, () => {
      const z = f > 0 ? zg : -ZB;
      blocks(b, -GX, GX, 0, f > 0 ? 5.2 : top - 0.4, z, stone, { course: 0.45, stone: 1, seed: 32 + f, gaps: clear(GATE, 0, 0.5) });
      ring(b, GATE.w, GATE.h - GATE.w / 2, z, 0.5, cord, 13, 0.09);
      b.sym((s) => bx(b, s > 0 ? 1.6 : -2.1, s > 0 ? 2.1 : -1.6, 0, GATE.h - GATE.w / 2, z - 0.1, z + 0.08, cord));
    });
    b.box(0.5, 0.8, 0.3, cord, { at: [0, GATE.h - 0.12, zg + 0.08], ...Q });
    b.sym((s) => {
      for (const x of [2.75, 4]) {
        bx(b, s * x - 0.42, s * x + 0.42, 0, 0.5, zg, zg + 0.3, cord);
        bx(b, s * x - 0.33, s * x + 0.33, 0.5, 4.85, zg, zg + 0.2, cord);
        bx(b, s * x - 0.42, s * x + 0.42, 4.85, 5.15, zg, zg + 0.3, cord);
      }
    });
    bx(b, -GX - 0.05, GX + 0.05, 5.15, 5.5, ZB, zg + 0.28, cord);
    bx(b, -GX - 0.25, GX + 0.25, 5.5, 5.75, ZB, zg + 0.55, tint(cord, 0.02));
    bx(b, -GX, GX, 5.75, top, ZB, zg, stone);
    bx(b, -GX - 0.15, GX + 0.15, top, top + 0.22, ZB - 0.1, zg + 0.2, cord);
    // a raised middle with the blank panel
    bx(b, -2.2, 2.2, top + 0.22, top + 1.9, zg - 1, zg + 0.05, stone);
    bx(b, -2.4, 2.4, top + 1.9, top + 2.15, zg - 1.1, zg + 0.25, cord);
    b.panel(3, 1.25, tint(P.marble, -0.05), { at: [0, top + 0.42, zg + 0.05], depth: 0.08 });
    b.sym((s) => { b.panel(0.95, 0.8, tint(P.marble, -0.05), { at: [s * 3.3, 6, zg], depth: 0.07 }); b.sphere(0.28, cord, { at: [s * 4.2, top + 0.2, zg - 0.3], segs: 8, ...Q }); });
    b.sym((s) => { leaf(b, s * 1.56, 0.08, ZB + 1.2, 1.5, 2.72, s > 0 ? -1 : 1, 1.5, P.oak); torch(b, [s * 1.85, 2.5, zg + 0.35], [s * 1.2, 0.1, zg + 1.1], 4); });

    // ---- the bridge: trestles, planks, a rail, and the span that lifts
    const y = 0.12, z0 = zg + 0.25, zl = z0 + 2.9, z1 = DITCH.z1 + 0.2;
    const planks = (a: number, c: number, col: number) => { const n = Math.round((c - a) / 0.42), A = new Mesh(), B = new Mesh(); for (let i = 0; i < n; i++) (i % 2 ? A : B).box(-1.6, 1.6, y - 0.12, y, a + (i * (c - a)) / n + 0.015, a + ((i + 1) * (c - a)) / n - 0.015); A.add(b, col); B.add(b, tint(col, -0.035)); };
    planks(z0 + 0.03, zl - 0.04, P.oak);
    planks(zl, z1, P.oakSilver);
    b.deck(3.2, z1 - z0 + 0.3, y, { at: [0, 0, (z0 + z1) / 2] });
    b.sym((s) => {
      b.beam([s * 1.2, -0.12, z0], [s * 1.2, -0.12, z1], 0.2, 0.24, P.oakDark, Q);
      for (const z of [zl + 0.1, zl + 2.5, zl + 4.9]) { b.beam([s * 1.5, -DEEP - 0.1, z], [s * 1.2, -0.2, z], 0.22, 0.22, P.oakDark, Q); b.beam([-s * 1.45, -DEEP + 0.35, z], [s * 1.25, -0.4, z], 0.1, 0.14, P.oakDark, Q); }
      for (let i = 0; i < 4; i++) b.box(0.12, 1, 0.12, P.oakSilver, { at: [s * 1.52, y, zl + 0.2 + (i * (z1 - zl - 0.4)) / 3], ...Q });
      b.beam([s * 1.52, y + 1, zl + 0.1], [s * 1.52, y + 1, z1 - 0.1], 0.1, 0.1, P.oakSilver, Q);
      b.beam([s * 1.5, y, zl - 0.2], [s * 1.5, 4.95, zg + 0.1], 0.05, 0.05, P.iron, Q);
      b.collider(0.15, z1 - z0, { at: [s * 1.62, 0, (z0 + z1) / 2] });
    });

    // ---- from 1715: the guardroom against the back of the wall
    if (b.since(1715)) {
      const x0 = -12, x1 = -4.6, d0 = -10.4, d1 = ZB, h = 2.9, c = tint(P.limewash, -0.03), cx = (x0 + x1) / 2, w = x1 - x0;
      const M = new Mesh();
      M.box(x0, x1, 0, h, d0, d0 + 0.5).box(x0, x0 + 0.5, 0, h, d0 + 0.5, d1).box(x1 - 0.5, x1, 0, h, d0 + 0.5, d1);
      M.add(b, c);
      bx(b, x0 + 0.5, x1 - 0.5, 0, 0.05, d0 + 0.5, d1, P.oakSilver);
      b.group({ at: [cx, 0, d0], rotY: Math.PI }, () => {
        for (const x of [-2.3, 2.3]) { b.panel(1, 1.1, cord, { at: [x, 1, 0], depth: 0.06 }); b.panel(0.76, 0.86, P.windowDark, { at: [x, 1.12, 0.03], depth: 0.06 }); }
        b.panel(1.4, 2.3, cord, { at: [0, 0, 0], depth: 0.06, shape: 'round' });
        b.panel(1.05, 2.1, P.oakDark, { at: [0, 0, 0.03], depth: 0.06, shape: 'round' });
      });
      const xr = open ? cx : x1;
      b.tileRoof(xr - x0, d1 - d0, 1.1, P.coppi, { at: [(x0 + xr) / 2, h, (d0 + d1) / 2], form: 'shed', high: '+z', system: 'laconian', detail: 'low', overhang: 0.25, wall: c, ...Q });
      bx(b, x0 + 0.8, x0 + 1.4, h, h + 2, d1 - 0.9, d1 - 0.3, c);
      if (open) {
        for (let i = 0; i < 3; i++) b.beam([cx + 0.9 + i * 1.1, h + 0.1, d0 + 0.2], [cx + 0.9 + i * 1.1, h + 1.05, d1 - 0.1], 0.14, 0.16, P.oak, Q);
        b.loose(() => {
          b.box(2.4, 0.5, 1.4, P.oak, { at: [-6.6, 0.05, d1 - 0.9], ...Q });
          b.box(2.3, 0.1, 1.3, P.linenSail, { at: [-6.6, 0.55, d1 - 0.9], ...Q });
          for (let i = 0; i < 4; i++) b.beam([-5.2, 0.05, -9.4 + i * 0.3], [-5.12, 1.6, -9.4 + i * 0.3], 0.06, 0.06, P.oakDark, Q);
        });
      }
      solid(b, x0, x1, d0, d1);
    }
  },
};
