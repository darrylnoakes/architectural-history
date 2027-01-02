import { P, facingAngle, mix, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { word } from '../auberge/shared';
import { lin } from './shared';

// The mill of 1882 (01-tissage.ts) was shelled in 1915; this one goes up on its ground about 1924.
// The shed keeps the old footprint (SX0..SX1, SZ0..SZ1), and the gate, the porter's lodge, the street
// wall and the yard wall stand where they stood, with the same sizes, so they stay put in the town.
const SX0 = -19.5;
const SX1 = 1.5;
const SZ0 = -13.4;
const SZ1 = 13.0;
const FZ = 8.0; // back of the street block of offices; the sheds run from here to SZ0
const H = 4.6; // the concrete eaves and valley beams
const T = 4; // bays ("sheds")
const PW = (SX1 - SX0) / T; // width of one bay
const TH = 3.4; // rise of each bay
const GR = 1.5; // run of the steep glazed face
const FH = 7.4; // flat roof of the street block
const PAR = 8.0; // top of its parapet
const GX = (SX0 + SX1) / 2; // centre of the street front, its door and its stepped gable
const NAME = 'TISSAGE VERNOT FRERES';
const YEAR = '1924';
const STEEL = P.iron;
const BARS = mix(P.iron, P.voletGris, 0.45); // the painted steel of the window bars

type Face = '+z' | '-z' | '+x' | '-x';

/** A window of rolled-steel sections filling its opening: dark glass divided into many small panes. */
function steelWin(b: Builder, w: number, h: number, at: Vec3, facing: Face, bars: [number, number]): void {
  const [cols, rows] = bars;
  b.group({ at, rotY: facingAngle(facing) }, () => {
    b.panel(w, h, P.windowDark, { depth: 0.05 });
    for (let i = 1; i < cols; i++) b.panel(0.06, h, BARS, { at: [-w / 2 + (w * i) / cols, 0, 0], depth: 0.08 });
    for (let j = 1; j < rows; j++) b.panel(w, 0.06, BARS, { at: [0, (h * j) / rows, 0], depth: 0.08 });
  });
}

/** A power loom of the 1920s with its own electric motor on a bracket at the side. Faces +Z. */
function loom(b: Builder, at: Vec3): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(1.6, 1.1, 1.3, P.castIron);
      b.log(0.16, 1.7, P.oak, { at: [0, 0.75, -0.55], segs: 6 }); // the warp beam
      b.box(1.7, 0.22, 0.22, P.craie, { at: [0, 0.85, 0.55] }); // the cloth
      b.box(0.3, 0.3, 0.4, P.castIron, { at: [0.95, 0, 0.2] }); // the motor's bracket
      b.log(0.2, 0.45, P.doorGreen, { at: [0.95, 0.3, 0.2], axis: 'z', segs: 8 }); // the motor
      b.box(0.05, H - 1.6, 0.05, STEEL, { at: [0.95, 0.7, 0.2], jitter: false }); // its cable down from the roof
    });
  });
}

/** A lorry of the 1920s: a bonnet, a cab with a roof, a platform carrying bales. Nose toward local +Z. */
function lorry(b: Builder, at: Vec3, rotY: number, body: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const tyre = 0x1d1d1f;
      const bale = 0xc9b48a;
      b.box(1.0, 0.25, 6.0, P.castIron, { at: [0, 0.55, -0.2] }); // the chassis
      b.box(1.0, 0.75, 1.3, body, { at: [0, 0.8, 2.25] }); // the bonnet
      b.box(1.05, 0.85, 0.12, P.castIron, { at: [0, 0.72, 2.95] }); // the radiator
      b.sym((s) => b.sphere(0.12, P.aluminium, { at: [s * 0.4, 1.35, 3.0], segs: 6, glow: false }));
      b.sym((s) => b.box(0.4, 0.08, 1.3, P.castIron, { at: [s * 0.78, 0.98, 2.25] })); // the wings
      // the cab: closed to the waist, open sides under a roof
      b.box(1.8, 0.95, 1.2, body, { at: [0, 0.8, 1.0] });
      b.box(1.8, 0.75, 0.08, body, { at: [0, 1.75, 0.44] });
      b.sym((s) => b.box(0.08, 0.75, 0.08, body, { at: [s * 0.86, 1.75, 1.56] }));
      b.panel(1.5, 0.6, P.windowDark, { at: [0, 1.8, 1.58], facing: '+z', glow: false, depth: 0.03 });
      b.box(1.95, 0.08, 1.45, tint(body, -0.15), { at: [0, 2.5, 1.0] });
      // the platform, its low sides, and bales of wool in sacking
      b.box(2.0, 0.12, 3.7, P.oak, { at: [0, 0.8, -1.55] });
      b.sym((s) => b.box(0.06, 0.4, 3.7, P.oakDark, { at: [s * 0.97, 0.92, -1.55] }));
      b.box(2.0, 0.4, 0.06, P.oakDark, { at: [0, 0.92, -3.37] });
      for (const [x, z, y] of [
        [-0.45, -0.5, 0],
        [0.45, -0.5, 0],
        [-0.45, -1.6, 0],
        [0.45, -1.6, 0],
        [-0.45, -2.7, 0],
        [0.45, -2.7, 0],
        [0, -1.05, 0.78],
        [0, -2.2, 0.78],
      ] as const) {
        b.box(0.85, 0.76, 1.0, tint(bale, (x + z) * 0.01), { at: [x, 0.92 + y, z] });
      }
      // wheels on solid rubber tyres, twinned at the back
      b.sym((s) => b.log(0.45, 0.2, tyre, { at: [s * 0.8, 0, 2.25], segs: 10 }));
      b.sym((s) => b.log(0.5, 0.42, tyre, { at: [s * 0.78, 0, -2.0], segs: 10 }));
    });
  });
}

export const tissageReconstruit: BuildingDef = {
  id: 'tissage-reconstruit',
  name: 'Rebuilt weaving mill',
  style: 'Reconstruction: concrete frame and Art Deco',
  date: 'c. 1924',
  summary:
    'Reims and its country were shelled from 1914 to 1918, and many of the woollen mills came out of the war roofless and burnt, their looms wrecked. ' +
    'The law of 17 April 1919, the charter of the war-damaged (charte des sinistrés), gave those whose property the war had damaged or destroyed a right to full reparation from the State: the value of the loss in 1914 and, to those who spent the money on rebuilding, the extra cost of rebuilding at post-war prices as well; so the firm put up a new mill on the old ground and the old lines, but in the materials of the day: a frame of reinforced concrete filled in with brick, steel windows, and north-light roofs ("sheds") of concrete and glass. ' +
    'The looms now run on electric motors fed by an overhead line through a transformer house, so there is no engine house and no great chimney, only a small boiler house with a short stack for heating and steam. ' +
    'Its face to the street is a block of offices with a stepped gable in the new taste later called Art Deco, carrying the firm’s name and the year it was rebuilt. The woollen trade of Reims came back, though it never regained its size before the war.',
  materials: ['reinforced concrete', 'red brick infill', 'rolled-steel windows', 'glass', 'asphalt'],
  lookFor: [
    { label: 'Stepped gable and raised lettering', note: 'Over the door the street front rises in steps, a favourite Art Deco form, with the firm’s name and the year of rebuilding cast in raised letters.', at: [GX, PAR + 1.6, SZ1 + 0.4] },
    { label: 'Concrete frame with brick infill', note: 'Posts and beams of reinforced concrete carry the floors and roofs and show on the face as a pale grid; the brick between them carries nothing.', at: [GX - 7.3, 3.8, SZ1 + 0.4] },
    { label: 'Steel-framed windows', note: 'In a frame the windows can fill the whole space between the posts, with thin rolled-steel bars holding many small panes.', at: [GX + 7.3, 5.4, SZ1 + 0.3] },
    { label: 'North-light roofs ("sheds")', note: 'The saw-tooth roofs come back in concrete, each bay with a long solid slope and a steep glazed face turned to the north, so the looms get an even light without the glare of the sun.', at: [SX0 + 2 * PW - GR / 2 + 0.3, H + 1.9, -3.0] },
    { label: 'Transformer house', note: 'The power came in on an overhead line to this tall brick cabin, where a transformer lowered the voltage for the motors: it does the work of the old engine house and chimney.', at: [17.6, 6.0, 3.0] },
  ],
  influences: ['reinforced-concrete', 'art-deco'],
  build(b) {
    const brick = b.pick([P.briqueNord, P.brickRed, mix(P.briqueNord, P.brickOrange, 0.4)]);
    const conc = mix(P.concrete, P.concreteWhite, 0.45);
    const roofC = tint(P.concrete, -0.03);
    const pale = mix(P.brickYellow, P.craie, 0.45);
    const SD = FZ - SZ0;
    const zc = (SZ0 + FZ) / 2;
    const cut = b.cutaway;

    // the yard as it was, a concrete apron laid over it, the pavement along the street
    b.box(40, 0.04, 28, tint(P.cobble, 0.06), { jitter: false });
    b.box(40, 0.06, 0.9, P.paving, { at: [0, 0, 13.55], jitter: false });
    b.box(17.6, 0.06, 13.6, mix(P.concrete, P.cobble, 0.35), { at: [10.8, 0, 1.0], jitter: false });

    // ---- the weaving shed: four north-light bays on a concrete frame, glass to +X ("north")
    const xo = SX0 + (T - 2) * PW; // the two bays to +X are opened in the cut
    b.box(xo - SX0, H, SD - 0.3, brick, { at: [(SX0 + xo) / 2, 0, zc + 0.15] });
    b.box(0.3, H, SD - 0.3, brick, { at: [SX1 - 0.15, 0, zc + 0.15] });
    b.box(SX1 - xo, 0.08, SD, P.concrete, { at: [(xo + SX1) / 2, 0, zc], jitter: false });
    const L = Math.hypot(TH, GR);
    const nx = (TH / L) * 0.06;
    const ny = (GR / L) * 0.06;
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      const x1 = x0 + PW;
      const xp = x1 - GR;
      const open = cut && i >= T - 2;
      if (!open) {
        b.extrude([[x0, H], [xp, H + TH], [x1, H]], SD - 0.2, roofC, { at: [0, 0, zc + 0.1] });
        b.beam([xp + nx, H + TH + ny, zc + 0.1], [x1 + nx, H + ny, zc + 0.1], SD - 0.9, 0.06, P.glassDark, { mat: 'glass', jitter: false });
        for (const z of lin(8, SZ0 + 0.7, FZ - 0.5)) b.beam([xp + 2 * nx, H + TH + 2 * ny, z], [x1 + 2 * nx, H + 2 * ny, z], 0.07, 0.06, STEEL, { jitter: false });
        b.box(0.3, 0.14, SD - 0.2, conc, { at: [xp, H + TH - 0.04, zc + 0.1], jitter: false }); // the ridge
      } else {
        // the concrete frames, bare in the cut: a rafter up the long slope, a strut down the glazed face
        for (const z of lin(5, SZ0 + 1.6, FZ - 1.6)) {
          b.beam([x0, H, z], [xp, H + TH, z], 0.25, 0.35, conc);
          b.beam([xp, H + TH, z], [x1, H, z], 0.2, 0.25, conc);
          if (i === T - 2) b.box(0.35, H, 0.35, conc, { at: [x1, 0, z] });
        }
        b.box(0.35, 0.55, SD - 0.3, conc, { at: [x0, H - 0.45, zc + 0.15] });
      }
      // the gutter in each valley, cast with the frame
      if (i > 0) b.box(0.5, 0.2, SD - 0.2, conc, { at: [x0, H - 0.02, zc + 0.1], jitter: false });
    }
    // the looms under the open bays, each with its own motor: no line shafts, no belts
    for (let i = T - 2; i < T; i++) {
      const xc = SX0 + (i + 0.5) * PW;
      for (const z of lin(3, SZ0 + 3.0, FZ - 3.0)) {
        loom(b, [xc - 1.15, 0.08, z]);
        loom(b, [xc + 1.15, 0.08, z]);
      }
      b.box(0.1, 0.1, SD - 1.0, STEEL, { at: [xc, H - 0.9, zc], jitter: false }); // the cable tray
    }

    // the long side to -X: posts and ring beam of concrete, brick below, steel windows between
    const zs = lin(7, SZ0 + 0.25, FZ - 0.25);
    for (const z of zs) {
      b.box(0.5, H, 0.5, conc, { at: [SX0 + 0.05, 0, z] });
      b.box(0.5, H, 0.5, conc, { at: [SX1 - 0.05, 0, z] });
    }
    for (const x of [SX0 + 0.05, SX1 - 0.05]) b.box(0.6, 0.55, SD + 0.1, conc, { at: [x, H - 0.55, zc - 0.05] });
    for (let k = 0; k < zs.length - 1; k++) {
      const zm = (zs[k] + zs[k + 1]) / 2;
      steelWin(b, 2.6, 2.7, [SX0, 1.1, zm], '-x', [3, 2]);
      // the side to the yard: a sliding door in one bay
      if (k === 3) {
        b.panel(2.8, 3.4, P.doorGreen, { at: [SX1, 0.08, zm], facing: '+x', depth: 0.1 });
        b.box(0.12, 0.12, 5.6, STEEL, { at: [SX1 + 0.14, 3.55, zm + 1.4], jitter: false });
      } else steelWin(b, 2.6, 2.7, [SX1, 1.1, zm], '+x', [3, 2]);
    }
    // the back end: brick under the saw-tooth outline, concrete posts, copings and a beam
    const outline: [number, number][] = [[SX0, 0], [SX0, H]];
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      outline.push([x0 + PW - GR, H + TH], [x0 + PW, H]);
    }
    outline.push([SX1, 0]);
    b.extrude(outline, 0.4, brick, { at: [0, 0, SZ0 + 0.2] });
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      const xp = x0 + PW - GR;
      b.beam([x0, H, SZ0 + 0.2], [xp, H + TH, SZ0 + 0.2], 0.6, 0.24, conc);
      b.beam([xp, H + TH, SZ0 + 0.2], [x0 + PW, H, SZ0 + 0.2], 0.6, 0.24, conc);
      steelWin(b, 3.2, 2.6, [x0 + PW / 2, 1.1, SZ0], '-z', [4, 2]);
    }
    for (const x of [SX0 + 0.25, ...lin(T - 1, SX0 + PW, SX1 - PW), SX1 - 0.25]) b.box(0.5, H, 0.3, conc, { at: [x, 0, SZ0 - 0.05] });
    b.box(SX1 - SX0, 0.5, 0.36, conc, { at: [GX, H - 0.5, SZ0 - 0.05] });
    b.collider(SX1 - SX0, SZ1 - SZ0, { at: [GX, 0, (SZ0 + SZ1) / 2] });

    // ---- the street block: two storeys of offices, a concrete grid filled with brick and steel windows
    const FD = SZ1 - FZ;
    const fz = (FZ + SZ1) / 2;
    const FW = SX1 - SX0;
    b.box(FW, FH, FD, brick, { at: [GX, 0, fz] });
    b.box(FW - 0.5, 0.06, FD - 0.5, P.asphalt, { at: [GX, FH, fz], jitter: false });
    b.box(FW, PAR - 7.0, 0.3, brick, { at: [GX, 7.0, SZ1 - 0.15] }); // the front parapet
    b.box(FW, PAR - FH, 0.3, brick, { at: [GX, FH, FZ + 0.15] });
    b.sym((s) => b.box(0.3, PAR - FH, FD - 0.6, brick, { at: [GX + s * (FW / 2 - 0.15), FH, fz] }));
    b.box(FW + 0.1, 0.15, 0.45, conc, { at: [GX, PAR, FZ + 0.15], jitter: false });
    b.sym((s) => b.box(0.45, 0.15, FD - 0.6, conc, { at: [GX + s * (FW / 2 - 0.15), PAR, fz], jitter: false }));
    // the grid on the street face
    const xs = lin(8, SX0 + 0.22, SX1 - 0.22);
    for (const x of xs) b.box(0.5, 6.6, 0.25, conc, { at: [x, 0, SZ1 + 0.1] });
    b.box(FW + 0.1, 0.5, 0.2, conc, { at: [GX, 0, SZ1 + 0.08] }); // the plinth
    b.box(FW + 0.1, 0.45, 0.2, conc, { at: [GX, 3.5, SZ1 + 0.08] }); // the first floor
    b.box(FW + 0.2, 0.4, 0.3, conc, { at: [GX, 6.6, SZ1 + 0.1] }); // the top beam
    for (let i = 0; i < xs.length - 1; i++) {
      const x = (xs[i] + xs[i + 1]) / 2;
      if (i !== 3) steelWin(b, 2.1, 2.3, [x, 0.95, SZ1], '+z', [3, 3]);
      steelWin(b, 2.1, 1.95, [x, 4.3, SZ1], '+z', [3, 2]);
    }
    // the door: double doors in a concrete surround under a thin canopy
    b.panel(2.5, 3.0, conc, { at: [GX, 0.15, SZ1], facing: '+z', depth: 0.05 });
    b.panel(1.9, 2.6, P.oakDark, { at: [GX, 0.15, SZ1], facing: '+z', depth: 0.09 });
    b.panel(0.06, 2.6, P.castIron, { at: [GX, 0.15, SZ1], facing: '+z', depth: 0.11 });
    b.box(3.2, 0.18, 0.9, conc, { at: [GX, 3.05, SZ1 + 0.45] });
    b.box(2.6, 0.15, 0.6, conc, { at: [GX, 0, SZ1 + 0.3] });
    // the name in raised letters along the parapet
    word(b, NAME, 0.15, P.concreteWhite, { at: [GX, 7.12, SZ1], facing: '+z', depth: 0.07 });
    // the stepped gable over the door, the year of rebuilding on its top step
    const W1 = 5.0;
    const W2 = 3.5;
    const W3 = 2.0;
    const Y1 = PAR + 0.9;
    const Y2 = Y1 + 0.9;
    const Y3 = Y2 + 0.9;
    b.extrude(
      [[-W1, PAR], [-W1, Y1], [-W2, Y1], [-W2, Y2], [-W3, Y2], [-W3, Y3], [W3, Y3], [W3, Y2], [W2, Y2], [W2, Y1], [W1, Y1], [W1, PAR]],
      0.3,
      brick,
      { at: [GX, 0, SZ1 - 0.15] },
    );
    b.sym((s) => {
      b.box(W1 - W2 + 0.1, 0.15, 0.45, conc, { at: [GX + s * (W1 + W2) / 2, Y1, SZ1 - 0.15], jitter: false });
      b.box(W2 - W3 + 0.1, 0.15, 0.45, conc, { at: [GX + s * (W2 + W3) / 2, Y2, SZ1 - 0.15], jitter: false });
      b.box(FW / 2 - W1, 0.15, 0.45, conc, { at: [GX + s * (W1 + FW / 2) / 2, PAR, SZ1 - 0.15], jitter: false });
      b.box(0.3, Y3 - PAR + 0.3, 0.12, conc, { at: [GX + s * (W3 - 0.15), PAR, SZ1 + 0.06] }); // the fins
    });
    b.box(2 * W3 + 0.1, 0.2, 0.45, conc, { at: [GX, Y3, SZ1 - 0.15], jitter: false });
    b.box(2 * W3 - 0.9, Y3 - Y1 - 0.35, 0.05, conc, { at: [GX, Y1 + 0.05, SZ1 + 0.02], jitter: false });
    word(b, YEAR, 0.16, brick, { at: [GX, Y1 + 0.3, SZ1 + 0.07], facing: '+z', depth: 0.07 });
    // the ends of the block: windows to the side and a door to the yard
    for (const z of [9.7, 11.6]) {
      steelWin(b, 1.4, 2.3, [SX0, 0.95, z], '-x', [2, 2]);
      steelWin(b, 1.4, 1.95, [SX0, 4.3, z], '-x', [2, 2]);
      steelWin(b, 1.4, 1.95, [SX1, 4.3, z], '+x', [2, 2]);
    }
    b.panel(1.2, 2.4, P.doorGreen, { at: [SX1, 0, 9.7], facing: '+x' });
    steelWin(b, 1.4, 2.3, [SX1, 0.95, 11.6], '+x', [2, 2]);
    b.sym((s) => b.box(0.25, 6.6, 0.5, conc, { at: [GX + s * (FW / 2 + 0.05), 0, FZ + 0.3] }));

    // ---- the gate on its old piers' lines, rebuilt in concrete with stepped caps; steel gates
    const gx0 = SX1 + 0.6;
    const gx1 = 7.0;
    for (const x of [gx0, gx1]) {
      b.box(0.9, 3.2, 0.9, conc, { at: [x, 0, 13.1] });
      b.box(1.1, 0.3, 1.1, conc, { at: [x, 3.2, 13.1] });
      b.box(0.7, 0.3, 0.7, conc, { at: [x, 3.5, 13.1] });
    }
    const gw = (gx1 - gx0 - 0.9) / 2;
    for (const [hx, s] of [
      [gx0 + 0.45, 1],
      [gx1 - 0.45, -1],
    ] as const) {
      b.group({ at: [hx, 0, 13.1], rotY: s * 1.1 }, () => {
        for (const y of [0.2, 2.2]) b.box(gw, 0.08, 0.06, STEEL, { at: [(s * gw) / 2, y, 0], jitter: false });
        b.box(gw - 0.1, 0.9, 0.03, STEEL, { at: [(s * gw) / 2, 0.25, 0], jitter: false }); // the sheet below
        for (const x of lin(4, 0.1, gw - 0.1)) b.box(0.05, 2.3, 0.05, STEEL, { at: [s * x, 0.1, 0], jitter: false });
      });
    }

    // ---- the porter's lodge on its old walls, with a flat concrete roof and steel windows
    const lx = 8.9;
    const lz = 11.6;
    b.box(3.4, 3.2, 3.2, brick, { at: [lx, 0, lz] });
    b.box(3.5, 0.4, 3.3, conc, { at: [lx, 0, lz], jitter: false });
    b.box(4.2, 0.22, 4.0, conc, { at: [lx, 3.2, lz] });
    b.box(3.0, 0.3, 2.8, conc, { at: [lx, 3.42, lz] });
    steelWin(b, 1.6, 1.4, [lx, 1.0, lz + 1.6], '+z', [3, 2]);
    steelWin(b, 1.2, 1.4, [lx - 1.7, 1.0, lz + 0.6], '-x', [2, 2]);
    b.panel(0.9, 2.1, P.doorGreen, { at: [lx - 1.7, 0, lz - 0.85], facing: '-x' });
    b.collider(3.4, 3.2, { at: [lx, 0, lz] });
    // an electric lamp on a bracket over the way in
    b.box(0.7, 0.05, 0.05, STEEL, { at: [lx - 2.05, 2.75, lz + 0.6], jitter: false });
    b.cone(0.28, 0.16, P.doorGreen, { at: [lx - 2.4, 2.55, lz + 0.6], segs: 8 });
    b.sphere(0.1, P.windowLit, { at: [lx - 2.4, 2.52, lz + 0.6], segs: 6 });
    b.light([lx - 2.4, 0, lz + 0.6], 6.0, 0xfff1d6);

    // ---- the street wall and the yard wall of 1882, patched and kept
    b.box(19.8 - 10.6, 2.2, 0.4, brick, { at: [(10.6 + 19.8) / 2, 0, 13.1] });
    b.box(19.8 - 10.6 + 0.1, 0.15, 0.55, pale, { at: [(10.6 + 19.8) / 2, 2.2, 13.1], jitter: false });
    for (const x of lin(4, 11.2, 19.5)) b.box(0.6, 2.5, 0.6, brick, { at: [x, 0, 13.1] });
    b.box(0.4, 2.2, 20.3, brick, { at: [19.8, 0, 2.75] });
    b.box(0.55, 0.15, 20.3, pale, { at: [19.8, 2.2, 2.75], jitter: false });
    b.collider(9.6, 0.6, { at: [15.2, 0, 13.1] });
    b.collider(0.6, 20.3, { at: [19.8, 0, 2.75] });
    // a strip of lawn and clipped shrubs behind the street wall
    b.box(8.6, 0.07, 3.2, P.grass, { at: [15.1, 0, 11.0], jitter: false });
    b.lasting(() => { for (const x of [12.4, 15.2, 18.0]) b.blob(0.7, P.hedge, { at: [x, 0.5, 11.2], stretch: [1.3, 0.8, 1.0] }); });

    // ---- the boiler house: low, flat-roofed, a short steel stack for heating and steam
    const bx = 5.8;
    const bz = -10.5;
    const BW = 4.8;
    const BD = 5.8;
    const BH = 4.4;
    b.box(BW, BH, BD, brick, { at: [bx, 0, bz] });
    b.sym((s) => b.box(0.4, BH, 0.4, conc, { at: [bx + s * (BW / 2 - 0.15), 0, bz + BD / 2 - 0.15] }));
    b.box(BW + 0.4, 0.3, BD + 0.4, conc, { at: [bx, BH, bz] });
    b.panel(1.8, 2.8, P.doorGreen, { at: [bx - 0.6, 0, bz + BD / 2], facing: '+z' });
    steelWin(b, 1.0, 1.6, [bx + 1.3, 1.2, bz + BD / 2], '+z', [2, 2]);
    steelWin(b, 1.6, 1.6, [bx + BW / 2, 1.6, bz], '+x', [3, 2]);
    const sx = bx + 1.1;
    const sz = bz - 1.4;
    b.cyl(0.42, 13.6 - BH, tint(STEEL, 0.06), { at: [sx, BH + 0.3, sz], segs: 10 });
    b.cyl(0.52, 0.3, STEEL, { at: [sx, 13.4, sz], segs: 10 });
    b.cyl(0.5, 0.25, STEEL, { at: [sx, 9.0, sz], segs: 10, jitter: false });
    for (const [gx, gz] of [
      [bx - BW / 2 + 0.2, bz - BD / 2 + 0.2],
      [bx - BW / 2 + 0.2, bz + BD / 2 - 0.2],
      [bx + BW / 2 - 0.1, bz + 0.6],
    ] as const) b.beam([sx, 10.2, sz], [gx, BH + 0.3, gz], 0.03, 0.03, P.castIron, { jitter: false });
    b.cone(1.1, 0.9, 0x2a2a2c, { at: [bx - 1.6, 0.06, bz + BD / 2 + 1.4], segs: 7 });
    b.collider(BW, BD, { at: [bx, 0, bz] });

    // ---- the store for wool and pieces: two floors on a concrete frame, a hoist door above
    const mx = 14.75;
    const mz = -9.7;
    const MW = 9.5;
    const MD = 7.4;
    const MH = 7.2;
    const mf = mz + MD / 2;
    b.box(MW, MH, MD, brick, { at: [mx, 0, mz] });
    b.box(MW + 0.2, 0.4, MD + 0.2, conc, { at: [mx, MH, mz] });
    b.box(MW - 0.6, 0.06, MD - 0.6, P.asphalt, { at: [mx, MH + 0.4, mz], jitter: false });
    const ms = lin(4, mx - MW / 2 + 0.2, mx + MW / 2 - 0.2);
    for (const x of ms) {
      b.box(0.45, MH, 0.25, conc, { at: [x, 0, mf + 0.08] });
      b.box(0.45, MH, 0.25, conc, { at: [x, 0, mz - MD / 2 - 0.08] });
    }
    for (const z of [mf + 0.06, mz - MD / 2 - 0.06]) b.box(MW + 0.1, 0.4, 0.2, conc, { at: [mx, 3.4, z] });
    for (let i = 0; i < 3; i++) {
      const x = (ms[i] + ms[i + 1]) / 2;
      if (i === 1) {
        b.panel(2.4, 2.9, P.doorGreen, { at: [x, 0.06, mf], facing: '+z' });
        b.panel(1.3, 2.3, P.doorGreen, { at: [x, 4.1, mf], facing: '+z' });
        b.box(0.14, 0.18, 1.6, STEEL, { at: [x, 6.8, mf + 0.7] }); // the hoist beam
        b.beam([x, 6.8, mf + 1.4], [x, 5.2, mf + 1.4], 0.02, 0.02, P.timberBlack);
        b.box(3.0, 0.15, 1.3, conc, { at: [x, 3.1, mf + 0.65] });
      } else steelWin(b, 2.2, 2.2, [x, 0.9, mf], '+z', [3, 2]);
      if (i !== 1) steelWin(b, 2.2, 2.2, [x, 4.3, mf], '+z', [3, 2]);
      steelWin(b, 2.2, 2.2, [x, 4.3, mz - MD / 2], '-z', [3, 2]);
    }
    for (const z of [mz - 1.6, mz + 1.6]) {
      steelWin(b, 1.6, 2.0, [mx - MW / 2, 4.4, z], '-x', [2, 2]);
      steelWin(b, 1.6, 2.0, [mx + MW / 2, 4.4, z], '+x', [2, 2]);
    }
    b.collider(MW, MD, { at: [mx, 0, mz] });

    // ---- the transformer house: a tall brick cabin where the overhead line comes in
    const tx = 17.6;
    const tz = 1.6;
    const TW = 2.6;
    const TT = 7.6;
    b.box(TW, TT, TW, brick, { at: [tx, 0, tz] });
    for (const x of [tx - TW / 2 + 0.1, tx + TW / 2 - 0.1]) for (const z of [tz - TW / 2 + 0.1, tz + TW / 2 - 0.1]) b.box(0.32, TT, 0.32, conc, { at: [x, 0, z] });
    b.box(TW + 0.5, 0.3, TW + 0.5, conc, { at: [tx, TT, tz] });
    b.box(TW - 0.3, 0.35, TW - 0.3, conc, { at: [tx, TT + 0.3, tz] });
    b.panel(1.0, 2.2, STEEL, { at: [tx - TW / 2, 0.06, tz], facing: '-x' });
    b.panel(0.4, 0.3, P.cladYellow, { at: [tx - TW / 2, 2.5, tz], facing: '-x', depth: 0.08 }); // the warning plate
    for (const z of [tz - 0.6, tz + 0.6]) b.panel(0.4, 0.7, STEEL, { at: [tx - TW / 2, 4.6, z], facing: '-x' }); // louvres
    // the line: three wires from a pole on the pavement to insulators high on the cabin
    const px = 18.6;
    const pz = 13.6;
    b.cyl(0.12, 9.0, P.oak, { at: [px, 0.06, pz], rTop: 0.09, segs: 6 });
    b.box(1.6, 0.12, 0.12, P.oak, { at: [px, 8.5, pz] });
    for (const dx of [-0.6, 0, 0.6]) {
      b.cyl(0.06, 0.22, P.white, { at: [px + dx, 8.62, pz], segs: 5 });
      b.box(0.08, 0.2, 0.3, P.white, { at: [tx + dx, 6.6, tz + TW / 2 + 0.15], jitter: false });
      b.beam([px + dx, 8.84, pz], [tx + dx, 6.9, tz + TW / 2 + 0.3], 0.025, 0.025, P.timberBlack, { jitter: false });
    }
    b.collider(TW, TW, { at: [tx, 0, tz] });

    // ---- a lorry at the store door, bales stacked by it
    lorry(b, [13.6, 0.06, -0.9], 0, b.pick([P.doorBlue, P.doorGreen, 0x5a4636]));
    b.loose(() => {
      for (const [x, z, y] of [
        [10.8, -4.9, 0],
        [11.8, -4.9, 0],
        [11.3, -4.9, 0.76],
      ] as const) b.box(0.85, 0.76, 1.0, 0xc9b48a, { at: [x, 0.06 + y, z] });
    });
  },
};
