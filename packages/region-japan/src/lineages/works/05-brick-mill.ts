import * as THREE from 'three';
import { P, facingAngle, lamp, linspace, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { goodsVan, ground, signBars, smoke, track, worker } from './shared';

/*
 * A steam cotton mill, about 1896 (stands alone, 72 × 46, east of the railway). The spinning shed has
 * seven teeth of roof running front to back, their glass towards -X: if the front (+Z) looks west to
 * the railway, the glass looks north, as it should. Right: engine house, boiler house and chimney.
 * Left: the girls' dormitory and the office. Behind: a siding. The cut-away takes the roof off the
 * three teeth on the right. The surviving shell is the same in every year; what the revisions of 1958
 * and 2014 take away or add is built last or under `b.since`.
 */

const S = { x0: -18, tooth: 6, n: 7, z0: -14.5, z1: 9.5, h: 4.6, t: 2.7 };
const X1 = S.x0 + S.tooth * S.n;
const D = S.z1 - S.z0;
const ZC = (S.z0 + S.z1) / 2;
const STACK = { x: 31, z: -13.4, h: 25 };

/** The outline of a round-headed opening as one flat sheet, `d` in front of the wall: there are many of them. */
function sheet(b: Builder, w: number, h: number, d: number, color: number): void {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (let i = 0; i <= 8; i++) s.lineTo((Math.cos((i * Math.PI) / 8) * w) / 2, h - w / 2 + (Math.sin((i * Math.PI) / 8) * w) / 2);
  b.add(new THREE.ShapeGeometry(s), color, { at: [0, 0, d], jitter: false });
}

/** A round-headed window with small panes under a brick arch, on a wall facing `facing`. */
function win(b: Builder, x: number, y: number, z: number, facing: Facing, w: number, h: number, arch: number, plain = false): void {
  b.group({ at: [x, y, z], rotY: facingAngle(facing) }, () => {
    if (!plain) sheet(b, w + 0.4, h + 0.2, 0.05, arch);
    sheet(b, w, h, 0.08, P.windowDark);
    b.panel(0.07, h - 0.1, P.white, { depth: 0.1 });
    if (plain) return;
    b.panel(w, 0.07, P.white, { at: [0, h * 0.5, 0], depth: 0.1 });
    b.box(w + 0.5, 0.14, 0.2, P.ishigaki, { at: [0, -0.14, 0.08], jitter: false });
  });
}

export const brickMill: BuildingDef = {
  id: 'brick-mill',
  name: 'Red-brick cotton mill',
  style: 'Meiji industrial, English pattern',
  date: 'c. 1896',
  summary:
    'A spinning mill by the railway, in red brick, on the pattern of the mills of Lancashire: Japanese companies bought their machines, and often the drawings of the mill, from England. ' +
    'One storey of sheds, lit from the north through a saw-tooth roof, is filled with ring frames driven by belts from a steam engine. ' +
    'The hands were mostly girls and young women from farming villages, on contracts of several years, sleeping in a dormitory inside the wall; many mills ran day and night in two shifts of about twelve hours, and tuberculosis was common. A factory law was passed in 1911 and came into force in 1916, and night work for women ended in 1929. ' +
    'Shiga’s first modern silk filature had opened at Hikone in 1878, with women who had learnt the work at the state’s model filature at Tomioka.',
  materials: ['red brick', 'grey tiles', 'timber trusses on cast-iron columns', 'window glass', 'steam engine and line shafts'],
  modelledOn:
    'A type, not one building: the sheds follow the brick cotton mills built round Osaka and in other towns of western Japan from the 1880s. The brickworks at Omihachiman, whose Hoffmann kiln of about 1916 still stands, is a reminder that Shiga later burnt its own',
  influences: ['foreign-engineers', 'railway'],
  revisions: [
    { year: 1958, note: 'Electric motors on each frame have replaced the engine and its shafts, and the boilers are out. The chimney no longer smokes, and lorries have replaced the siding.' },
    { year: 2014, note: 'Spinning has gone abroad. The sheds have been strengthened against earthquakes and reopened as a craft hall with workshops, shops and a cafe, with a glass porch and a garden where the yard was.' },
  ],
  lookFor: [
    { label: 'Saw-tooth roof', note: 'Each tooth has a steep side of glass towards the north, for an even light without sun on the thread, and a long side of tile.', at: [-8.8, 6.6, 9.8] },
    { label: 'Ring frames', note: 'Long machines carrying hundreds of spindles; a girl walked up and down between two of them, joining broken threads. Since 2014 workbenches have stood in their place.', at: [15, 1.7, 2] },
    { label: 'Chimney', note: 'Twenty-five metres of tapering brick, bound with iron: one of the tallest things the town below the castle had yet seen.', at: [STACK.x, 21, STACK.z + 1.3] },
    { label: 'Engine house', note: 'Tall round-headed windows light the hall of the steam engine, which turned every machine in the mill by belts.', at: [30.5, 3.6, 8.2] },
    { label: 'Buttresses', note: 'Piers of brick against the thrust and tremble of the roof and shafting. Plain brick stands up badly to earthquakes, as the Nobi earthquake of 1891 showed.', at: [-6, 3.0, 10.4] },
    { label: 'Dormitory (kishukusha)', note: 'Two storeys of shared rooms in timber, joined to the mill by a covered way.', at: [-26.4, 4.4, -4] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.03), tint(P.brickRed, 0.02)]);
    const arch = tint(brick, -0.1);
    const pale = P.limestone;
    const tile = P.ibushiTile;
    const electric = b.since(1958);
    const craft = b.since(2014);

    ground(b, [[-35.6, 22.6], [-35.6, -22.6], [35.6, -22.6], [35.6, 22.6]], tint(P.gravel, -0.1));

    // ---- the spinning shed: walls following the teeth
    const zig = (): [number, number][] => {
      const pts: [number, number][] = [[S.x0, 0], [X1, 0], [X1, S.h]];
      for (let i = S.n - 1; i >= 0; i--) {
        const x = S.x0 + i * S.tooth;
        pts.push([x + 0.25, S.h + S.t], [x, S.h + S.t]);
        if (i > 0) pts.push([x, S.h]);
      }
      return pts;
    };
    b.extrude(zig(), 0.45, brick, { at: [0, 0, S.z1 - 0.22] });
    b.extrude(zig(), 0.45, brick, { at: [0, 0, S.z0 + 0.22] });
    b.box(0.45, S.h, D - 0.9, brick, { at: [X1 - 0.22, 0, ZC] });
    b.box(0.45, S.h, D - 0.9, brick, { at: [S.x0 + 0.22, 0, ZC] });
    b.box(X1 - S.x0 - 0.9, 0.06, D - 0.9, tint(P.pine, -0.12), { at: [(S.x0 + X1) / 2, 0.03, ZC] });
    b.sym((q) => b.box(X1 - S.x0 + 0.2, 0.7, 0.6, tint(pale, -0.08), { at: [(S.x0 + X1) / 2, 0, q > 0 ? S.z1 - 0.2 : S.z0 + 0.2] }));
    for (let i = 0; i <= S.n; i++) {
      const x = S.x0 + i * S.tooth;
      for (const q of [1, -1]) {
        const z = q > 0 ? S.z1 : S.z0;
        b.box(0.75, S.h - 0.4, 0.7, brick, { at: [x, 0, z + q * 0.25] });
        b.box(0.85, 0.22, 0.85, pale, { at: [x, S.h - 0.4, z + q * 0.25], jitter: false });
      }
    }
    for (let i = 0; i < S.n; i++) {
      const x = S.x0 + (i + 0.5) * S.tooth;
      for (const [q, f] of [[S.z1, '+z'], [S.z0, '-z']] as [number, Facing][]) {
        if (i === 3) {
          if (!(craft && q === S.z1)) {
            b.panel(3.0, 3.5, arch, { at: [x, 0, q], facing: f, shape: 'round', depth: 0.05 });
            b.panel(2.5, 3.2, P.doorGreen, { at: [x, 0, q], facing: f, shape: 'round', depth: 0.1 });
          }
        } else for (const s of [-1.35, 1.35]) win(b, x + s, 1.2, q, f, 1.35, 2.6, arch, q === S.z0);
        if (q === S.z0) continue;
        b.panel(0.9, 0.9, pale, { at: [x - 1.55, S.h + 0.35, q], facing: f, shape: 'circle', depth: 0.05 });
        b.panel(0.66, 0.66, P.windowDark, { at: [x - 1.55, S.h + 0.47, q], facing: f, shape: 'circle', depth: 0.08 });
      }
    }
    for (const z of linspace(5, S.z0 + 3, S.z1 - 3)) win(b, S.x0, 1.2, z, '-x', 1.35, 2.6, arch, true);
    b.box(0.1, S.t, D - 0.4, P.glass, { at: [S.x0 + 0.1, S.h, ZC], mat: 'glass' }); // the outermost row of glass
    // cast-iron columns in the valleys, with the gutter beams they carry
    for (let i = 1; i < S.n; i++) {
      const x = S.x0 + i * S.tooth;
      b.box(0.4, 0.3, D - 0.8, P.oakDark, { at: [x, S.h - 0.3, ZC] });
      // under the closed teeth no one can see them
      if (i >= S.n - 3) for (const z of linspace(4, S.z0 + 4, S.z1 - 4)) b.cyl(0.1, S.h - 0.3, P.castIron, { at: [x, 0, z], segs: 6 });
    }
    // the ring frames under the three teeth on the right (or, in the craft hall, benches and looms)
    for (let i = S.n - 3; i < S.n; i++) {
      const x = S.x0 + (i + 0.5) * S.tooth;
      if (craft) {
        for (const z of linspace(4, S.z0 + 4, S.z1 - 4)) {
          b.loose(() => {
            b.box(2.6, 0.8, 1.1, P.pine, { at: [x, 0.06, z] });
            b.box(1.2, 0.35, 0.5, b.pick([P.norenIndigo, P.shuNuri, P.kawaraBlue, P.hinoki]), { at: [x - 0.4, 0.86, z] });
          });
          worker(b, [x + 0.6, 0.06, z + 1.1], Math.PI, P.cladGrey);
        }
        continue;
      }
      for (const s of [-1.5, 1.5]) {
        b.box(0.75, 0.85, 17, tint(P.cladGreen, -0.12), { at: [x + s, 0.06, ZC] });
        b.box(0.2, 0.75, 16.6, P.castIron, { at: [x + s, 0.9, ZC] });
        for (const y of [1.02, 1.5]) b.box(y > 1.2 ? 0.55 : 0.85, 0.2, 16.4, P.cream, { at: [x + s, y, ZC], jitter: false });
        b.sym((q) => b.box(0.85, 1.35, 0.35, tint(P.cladGreen, -0.2), { at: [x + s, 0.06, ZC + q * 8.6] }));
        if (!electric) b.beam([x + s, 1.0, S.z0 + 2.2], [x + s, S.h - 0.4, S.z0 + 1.6], 0.2, 0.03, P.oak);
      }
      worker(b, [x, 0.06, ZC + 4 - (i % 2) * 7], i % 2 ? 0 : Math.PI, P.norenIndigo);
      worker(b, [x + 0.1, 0.06, ZC - 2 + (i % 2) * 6], Math.PI / 2, P.doorBlue);
    }
    if (!electric) b.log(0.09, X1 - S.x0 - 1, P.steel, { at: [(S.x0 + X1) / 2, S.h - 0.5, S.z0 + 1.6], segs: 6, jitter: false });

    // ---- the engine house and the boiler house
    const ex = 30.2, ew = 9.0;
    const hall = (z0: number, z1: number, h: number, rise: number): void => {
      const zc = (z0 + z1) / 2;
      b.box(ew, h, z1 - z0, brick, { at: [ex, 0, zc] });
      b.box(ew + 0.14, 0.7, z1 - z0 + 0.14, tint(pale, -0.08), { at: [ex, 0, zc] });
      b.box(ew + 0.3, 0.35, z1 - z0 + 0.3, arch, { at: [ex, h - 0.35, zc] });
      b.gable(ew, z1 - z0, rise, tile, { at: [ex, h, zc], ridge: 'z', overhang: 0.4, wall: brick });
    };
    hall(0.2, 8, 6.4, 2.6);
    hall(-10.4, 0.2, 5.2, 2.3);
    for (const x of [-2.7, 0, 2.7]) win(b, ex + x, 1.3, 8, '+z', 1.5, 4.2, arch);
    b.panel(1.1, 1.1, pale, { at: [ex, 7.0, 8], facing: '+z', shape: 'circle' });
    b.panel(0.8, 0.8, P.windowDark, { at: [ex, 7.15, 8], facing: '+z', shape: 'circle', depth: 0.09 });
    for (const z of [2.2, 5.8]) win(b, ex + ew / 2, 1.3, z, '+x', 1.5, 4.2, arch);
    b.panel(2.8, 3.4, P.doorBlack, { at: [ex + ew / 2, 0, -5], facing: '+x', shape: 'segmental' });
    for (const z of [-8.6, -1.6]) win(b, ex + ew / 2, 1.4, z, '+x', 1.4, 2.6, arch);
    b.box(1.4, 0.9, 6, P.oakDark, { at: [ex, 7.1, -5] }); // the ventilator over the boilers
    b.gable(2.0, 6.4, 0.5, tile, { at: [ex, 8.0, -5], ridge: 'z', thick: 0.1, wall: P.oakDark });
    b.box(1.8, 3.6, 3.2, brick, { at: [25.0, 0, 2.6] }); // the rope race through which the drive enters the shed
    // the chimney: a square base, a tapering octagon, iron bands, a corbelled head
    const c = STACK;
    b.box(3.4, 3.6, 3.4, brick, { at: [c.x, 0, c.z] });
    b.box(3.7, 0.35, 3.7, pale, { at: [c.x, 3.6, c.z] });
    b.cyl(1.4, c.h - 4.4, brick, { at: [c.x, 3.95, c.z], rTop: 0.92, segs: 8 });
    b.cyl(0.98, 0.5, arch, { at: [c.x, c.h - 0.9, c.z], rTop: 1.22, segs: 8 });
    b.cyl(1.22, 0.4, arch, { at: [c.x, c.h - 0.4, c.z], segs: 8 });
    for (const y of [8, 13, 18]) b.cyl(1.4 - (y - 3.95) * 0.0233 + 0.05, 0.18, P.castIron, { at: [c.x, y, c.z], segs: 8 });
    b.box(1.2, 1.4, 1.6, brick, { at: [c.x, 0, c.z + 2.3] });

    // ---- the dormitory: two storeys of boarded timber, tiled, and the covered way to the shed
    const dx = -29.6, dw = 8.4, dz0 = -16.5, dz1 = 7, dh = 5.7;
    const dzc = (dz0 + dz1) / 2;
    const boards = P.sugiBoard;
    b.box(dw, dh, dz1 - dz0, boards, { at: [dx, 0, dzc] });
    b.box(dw + 0.04, 0.9, dz1 - dz0 + 0.04, P.shikkuiAged, { at: [dx, 2.35, dzc] });
    b.box(dw + 0.04, 0.55, dz1 - dz0 + 0.04, P.shikkuiAged, { at: [dx, dh - 0.55, dzc] });
    b.box(dw + 0.12, 0.3, dz1 - dz0 + 0.12, P.ishigaki, { at: [dx, 0, dzc] });
    b.curvedRoof(dw, dz1 - dz0, 2.3, tile, { at: [dx, dh, dzc], form: 'xieshan', ridge: 'z', overhang: 0.75, sag: 0.12, upturn: 0, gableAt: 0.3, verge: 0.5, thick: 0.13, ridgeEnds: 'oni', ridgeH: 0.32, ridgeW: 0.26, ridgeColor: P.ibushiTileOld, wall: P.shikkuiAged, segs: 2 });
    for (const q of [1, -1]) for (const y of [0.85, 3.5]) for (const z of linspace(7, dz0 + 2, dz1 - 2)) {
      const wall = { at: [dx + (q * dw) / 2, y, z] as [number, number, number], facing: (q > 0 ? '+x' : '-x') as Facing };
      if (q > 0) b.panel(2.2, 1.5, P.hinokiAged, { ...wall, at: [wall.at[0], y - 0.1, z], depth: 0.05 });
      b.panel(2.0, 1.3, P.windowDark, { ...wall, depth: 0.08 });
      if (q > 0) b.panel(0.08, 1.3, P.hinokiAged, { ...wall, depth: 0.11 });
    }
    b.panel(1.7, 2.1, P.oakDark, { at: [dx + 1.6, 0.1, dz1], facing: '+z' });
    b.beam([dx + 1.6, 2.35, dz1 + 1.3], [dx + 1.6, 2.75, dz1], 3.0, 0.1, tile);
    b.window(1.6, 1.2, { at: [dx, 3.6, dz1], facing: '+z', frame: P.hinokiAged, bars: [2, 1] });
    for (const x of [-24.6, -21.8, -19]) for (const z of [-9.9, -7.7]) b.box(0.12, 2.4, 0.12, boards, { at: [x, 0, z] });
    b.gable(6.6, 2.4, 0.6, tile, { at: [-21.8, 2.4, -8.8], ridge: 'x', overhang: 0.2, thick: 0.1 });

    // ---- the office by the gate: a carpenter's Western house of boards
    const ox = -27.4, oz = 15.8;
    b.box(11, 3.9, 6.4, P.giyofuWhite, { at: [ox, 0, oz] });
    b.box(11.12, 0.45, 6.52, P.ishigaki, { at: [ox, 0, oz] });
    b.sym((q) => b.sym((r) => b.box(0.25, 3.9, 0.25, P.giyofuBlue, { at: [ox + q * 5.42, 0, oz + r * 3.12] })));
    b.hip(11, 6.4, 2.0, tile, { at: [ox, 3.9, oz], overhang: 0.6 });
    for (const x of [-4, -2, 2, 4]) b.window(1.0, 1.9, { at: [ox + x, 1.1, oz + 3.2], facing: '+z', frame: P.giyofuBlue, bars: [2, 3] });
    for (const x of [-3.6, 0, 3.6]) b.panel(1.0, 1.9, P.windowDark, { at: [ox + x, 1.1, oz - 3.2], facing: '-z' });
    b.window(1.0, 1.9, { at: [ox + 5.5, 1.1, oz], facing: '+x', frame: P.giyofuBlue, bars: [2, 3] });
    b.panel(1.4, 2.4, P.doorGreen, { at: [ox, 0.35, oz + 3.2], facing: '+z' });
    b.gable(2.8, 1.7, 0.8, tile, { at: [ox, 3.0, oz + 4.0], ridge: 'z', overhang: 0.15, thick: 0.1, wall: P.giyofuWhite });
    b.sym((q) => b.box(0.18, 3.0, 0.18, P.giyofuBlue, { at: [ox + q * 1.25, 0, oz + 4.6] }));

    // ---- the brick wall on the road, and the gate
    const gx = -12;
    const wall = (x0: number, x1: number): void => {
      b.box(x1 - x0, 2.0, 0.35, brick, { at: [(x0 + x1) / 2, 0, 22.2] });
      b.box(x1 - x0, 0.15, 0.55, pale, { at: [(x0 + x1) / 2, 2.0, 22.2] });
    };
    wall(-35.4, gx - 3);
    wall(gx + 3, 35.4);
    for (const x of [-35.4, 35.4]) b.box(0.35, 2.0, 44.6, brick, { at: [x, 0, 0] });
    b.sym((q) => {
      b.box(1.0, 3.2, 1.0, brick, { at: [gx + q * 3, 0, 22.2] });
      b.box(1.25, 0.25, 1.25, pale, { at: [gx + q * 3, 3.2, 22.2] });
      b.sphere(0.3, craft || electric ? P.white : P.windowLit, { at: [gx + q * 3, 3.75, 22.2], segs: 7 });
    });
    b.light([gx, 0, 22.6], 6, 0xffdca0);
    b.box(0.5, 1.7, 0.08, P.hinoki, { at: [gx - 3, 1.1, 22.74] });
    signBars(b, 0.42, 0.42, P.black, [gx - 3, 1.95, 22.8], '+z', 1);
    signBars(b, 0.42, 0.42, P.black, [gx - 3, 1.35, 22.8], '+z', 1);
    for (const [x, z] of [[-33.8, 10.6], [8, 19.6], [33.4, 13]] as [number, number][]) b.tree(7, { at: [x, 0, z] });

    // ---- the roof of the shed: the glass and the tiles, tooth by tooth
    for (let i = 0; i < S.n; i++) {
      if (b.cutaway && i >= S.n - 3) continue;
      const x = S.x0 + i * S.tooth;
      if (i > 0) b.box(0.1, S.t, D - 0.4, P.glass, { at: [x + 0.1, S.h, ZC], mat: 'glass' });
      for (const z of linspace(5, S.z0 + 0.4, S.z1 - 0.4)) b.box(0.08, S.t, 0.1, P.white, { at: [x + 0.04, S.h, z], jitter: false });
      b.box(0.3, 0.12, D, P.zinc, { at: [x + 0.15, S.h + S.t - 0.02, ZC], jitter: false });
      b.extrude([[x - 0.12, S.h + S.t], [x + S.tooth, S.h - 0.02], [x + S.tooth, S.h + 0.16], [x + 0.1, S.h + S.t + 0.2], [x - 0.12, S.h + S.t + 0.2]], D + 0.5, tile, { at: [0, 0, ZC] });
    }

    b.collider(X1 - S.x0 + 1, D + 1, { at: [(S.x0 + X1) / 2, 0, ZC] });
    b.collider(ew, 18.6, { at: [ex, 0, -1.2] });
    b.collider(3.4, 5, { at: [c.x, 0, c.z + 1] });
    b.collider(dw, dz1 - dz0, { at: [dx, 0, dzc] });
    b.collider(11, 6.4, { at: [ox, 0, oz] });
    b.collider(20.4, 0.4, { at: [-25.2, 0, 22.2] });
    b.collider(44.4, 0.4, { at: [13.2, 0, 22.2] });

    // ---- what the years take away and bring: the siding, the coal and the smoke, then the garden
    if (!electric) {
      track(b, -35.4, 35.4, -19.6);
      goodsVan(b, [-6, 0, -19.6], P.brickDark);
      goodsVan(b, [0.4, 0, -19.6], tint(P.oakDark, 0.05));
      b.loose(() => {
        b.cone(2.4, 1.6, 0x26262a, { at: [22, 0, -17.6], segs: 9 });
        b.cone(1.6, 1.0, 0x2c2b2e, { at: [18.6, 0, -17.4], segs: 8 });
      });
      smoke(b, [c.x, c.h + 0.2, c.z], 1.3, 0x8d8a86, 6, -1);
      b.loose(() => { for (let i = 0; i < 6; i++) b.box(1.3, 0.8, 0.9, P.cream, { at: [2 + (i % 3) * 1.5, 0.8 * Math.floor(i / 3), 11.8] }); }); // bales at the door
      for (const [x, z] of [[-9.6, 14.4], [-8.7, 14.9], [-9.2, 15.6], [-14, 12.6]] as [number, number][]) worker(b, [x, 0, z], 2.8, P.norenBrown);
    } else if (!craft) {
      b.loose(() => {
        for (const x of [2, 10]) {
          b.box(2.1, 1.6, 1.5, P.cladGreen, { at: [x + 3, 0.5, 14], jitter: false });
          b.box(4.4, 1.3, 2.2, tint(P.oak, 0.08), { at: [x, 0.7, 14], jitter: false });
          for (const w of [-1.4, 3]) b.log(0.42, 2.0, 0x1d1d1f, { at: [x + w, 0, 14], axis: 'z', segs: 8, jitter: false });
        }
      });
    } else {
      const px = S.x0 + 3.5 * S.tooth;
      b.box(6.4, 3.7, 3.4, P.glass, { at: [px, 0, S.z1 + 2.1], mat: 'glass', jitter: false });
      b.box(7.2, 0.18, 4.4, P.cladGrey, { at: [px, 3.7, S.z1 + 2.3], jitter: false });
      for (const x of linspace(4, -3.2, 3.2)) b.box(0.1, 3.7, 0.1, P.cladGrey, { at: [px + x, 0, S.z1 + 3.8], jitter: false });
      b.light([px, 0, S.z1 + 4.4], 7, 0xfff0d8);
      for (const [i, x] of [-15, -9, 9, 15, 21].entries()) b.box(1.0, 2.7, 0.06, [P.norenIndigo, P.shuNuri, P.kawaraBlue, P.moss, P.norenBrown][i], { at: [x, 1.1, S.z1 + 0.72], jitter: false });
      ground(b, [[-9, 12.8], [20, 14.6], [30, 12.4], [32, 20.6], [-5, 20.6]], P.grass, { y: 0.03 });
      b.box(6, 0.05, 11, P.paving, { at: [-12, 0.035, 16.6], jitter: false });
      ground(b, [[-34, -16.9], [21, -16.9], [21, -21.6], [-34, -21.6]], P.grass, { y: 0.03 });
      for (const [x, z] of [[9, 16.4], [13, 17.6], [17, 16], [21.4, 17.8]] as [number, number][]) {
        b.cyl(0.55, 0.06, P.white, { at: [x, 0.75, z], segs: 8 });
        b.cyl(0.04, 2.4, P.steel, { at: [x, 0, z], segs: 5 });
        b.cone(1.35, 0.45, P.cream, { at: [x, 2.15, z], segs: 8 });
      }
      for (const [x, z] of [[-1, 15], [2.5, 18.8], [27, 16], [-16, -19.4], [-4, -19.4], [8, -19.4]] as [number, number][]) b.tree(4.5, { at: [x, 0, z] });
      for (const [x, z, r] of [[4.6, 14, 1], [-10.6, 16, 2.6], [-13, 18.6, 0]] as [number, number, number][]) worker(b, [x, 0, z], r, b.pick([P.doorBlue, P.cladRed, P.cladGrey]));
      lamp(b, 'modern', [-7.8, 0, 20.4], Math.PI);
    }
  },
};
