import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lin, railFence, rise, track } from './shared';

type Face = '+z' | '-z' | '+x' | '-x';
const ANG: Record<Face, number> = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

/**
 * A mill window kept cheap: a segment-headed glazed opening (one extruded outline with a three-point
 * arch), the meeting rail of its two sashes, and on the show fronts a mullion and a stone sill.
 */
function millWindow(b: Builder, x: number, y: number, z: number, facing: Face, w: number, h: number, dress: number, full: boolean) {
  const r = w * 0.16;
  const hs = h - r;
  b.group({ at: [x, y, z], rotY: ANG[facing] }, () => {
    b.extrude(
      [[-w / 2, 0], [w / 2, 0], [w / 2, hs], [w / 4, hs + r * 0.8], [0, h], [-w / 4, hs + r * 0.8], [-w / 2, hs]],
      0.12,
      P.windowDark,
      { at: [0, 0, 0.02], jitter: false },
    );
    b.box(w, 0.07, 0.1, P.cream, { at: [0, h * 0.48, 0.06], jitter: false });
    if (full) {
      b.box(0.06, hs, 0.1, P.cream, { at: [0, 0, 0.06], jitter: false });
      b.box(w + 0.2, 0.12, 0.22, dress, { at: [0, -0.1, 0.08], jitter: false });
    }
  });
}

export const silkMill: BuildingDef = {
  id: 'silk-mill',
  name: 'Silk mill',
  style: 'Late Victorian industrial',
  date: 'c. 1886',
  summary:
    'Silk came to the valley in 1881, when manufacturers from Paterson, New Jersey, came looking for cheaper hands: the wives and daughters of the miners, ironworkers and labourers, who worked the throwing frames and looms for less than the men earned at the furnaces. Local businessmen often raised the money to build a mill to tempt a manufacturer. ' +
    'The mill is a long block of red brick three storeys high, its walls opened up in rows of tall segment-headed windows between brick piers, because the fine thread needs good, even light. ' +
    'A tower on the front holds the stair, out of the way of the work rooms, and a tank of water for fighting fire; an engine and boiler house at the end drives the shafts on every floor, and coal comes by railroad, so a mill no longer needs a river.',
  materials: ['red brick', 'brownstone sills and lintels', 'slate', 'cast iron', 'timber floors'],
  modelledOn:
    'The Adelaide Silk Mill, Allentown (1881), the first silk mill in the Lehigh Valley, built by Allentown businessmen for the Phoenix Manufacturing Company of Paterson. The real mill, once among the largest silk mills in the world, is a three-storey building of three long brick wings; this shows one wing, and the tower and engine house are generic',
  lookFor: [
    { label: 'Segment-headed windows', note: 'Rows of tall windows under shallow brick arches, as large as the wall can carry, to light the work.', at: [-12.0, 6.6, 3.2] },
    { label: 'Stair and tank tower', note: 'The stair is kept in a tower so the floors stay open for machines; the tank at the top held water for fighting fire.', at: [-3.0, 17.0, 7.8] },
    { label: 'Corbelled cornice', note: 'Courses of brick stepped out one over another make a cornice without any stone.', at: [6.0, 12.4, 3.4] },
    { label: 'Boiler house chimney', note: 'The engine and boilers stand in their own house at the end, with a tall round chimney to draw the fires.', at: [16.4, 24.0, -10.0] },
    { label: 'Railroad siding', note: 'Coal and raw silk arrive by rail at the mill’s own siding.', at: [8.0, 0.6, 9.8] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.03), P.brickDark]);
    const dress = P.brownstone;
    const slate = P.slate;

    b.box(40, 0.04, 26, tint(P.gravel, -0.04), { at: [0, 0, 0], jitter: false });

    // ---- the mill: three storeys of brick, eleven bays, a low slate roof behind a corbelled cornice
    const mx = -3.0;
    const mz = -3.6;
    const W = 33.0;
    const D = 13.2;
    const fl = [0, 4.2, 8.1];
    const H = 12.0;
    const front = mz + D / 2;
    const back = mz - D / 2;
    b.box(W + 0.3, 0.7, D + 0.3, dress, { at: [mx, 0, mz] });
    b.box(W, H, D, brick, { at: [mx, 0.7, mz] });
    // the corbelled cornice: three courses stepping out
    for (const [i, y] of [H + 0.1, H + 0.3, H + 0.5].entries()) b.box(W + 0.2 + i * 0.16, 0.2, D + 0.2 + i * 0.16, tint(brick, -0.05), { at: [mx, y, mz] });
    b.gable(W + 0.6, D + 0.6, rise(D, 14), slate, { at: [mx, H + 0.7, mz], overhang: 0.1, wall: brick });
    // the bays: brick piers between windows on both long fronts
    const bays = 11;
    const pitch = W / bays;
    for (let i = 0; i <= bays; i++) {
      const x = mx - W / 2 + i * pitch;
      b.box(0.55, H, 0.18, tint(brick, 0.03), { at: [x, 0.7, front + 0.08] });
      b.box(0.55, H, 0.18, tint(brick, 0.03), { at: [x, 0.7, back - 0.08] });
    }
    for (let i = 0; i < bays; i++) {
      const x = mx - W / 2 + (i + 0.5) * pitch;
      for (const y of fl) {
        if (i === 5 && y === 0) continue; // the tower door
        millWindow(b, x, 0.7 + y + 0.9, front, '+z', 1.7, 2.7, dress, true);
        millWindow(b, x, 0.7 + y + 0.9, back, '-z', 1.7, 2.7, dress, false);
      }
    }
    // the gable ends: three bays of windows each, a round window in the gable
    for (const sx of [-1, 1]) {
      const x = mx + sx * (W / 2);
      const f: Face = sx > 0 ? '+x' : '-x';
      for (const z of lin(3, mz - 4.2, mz + 4.2)) for (const y of fl) millWindow(b, x, 0.7 + y + 0.9, z, f, 1.6, 2.6, dress, sx < 0);
    }
    // floor bands of brownstone between the storeys
    for (const y of [4.6, 8.5]) b.box(W + 0.12, 0.18, D + 0.12, dress, { at: [mx, 0.7 + y, mz] });

    // ---- the stair and water-tank tower on the front
    const tx = mx;
    const tw = 5.0;
    const tz = front + tw / 2 - 0.4;
    const tH = 18.5;
    b.box(tw, tH, tw, brick, { at: [tx, 0.7, tz] });
    b.box(tw + 0.3, 0.7, tw + 0.3, dress, { at: [tx, 0, tz] });
    b.panel(1.8, 3.0, P.doorGreen, { at: [tx, 0.7, tz + tw / 2], facing: '+z', shape: 'segmental' });
    b.panel(2.3, 0.3, dress, { at: [tx, 3.9, tz + tw / 2], facing: '+z' });
    b.panel(2.6, 0.7, dress, { at: [tx, 4.6, tz + tw / 2], facing: '+z' }); // the name stone
    for (const y of [6.4, 10.3]) millWindow(b, tx, y, tz + tw / 2, '+z', 1.0, 2.0, dress, true);
    // the tank room at the top: corbelled out, round windows, a pyramid roof with a finial
    b.box(tw + 0.5, 0.3, tw + 0.5, tint(brick, -0.05), { at: [tx, 0.7 + tH - 3.6, tz] });
    for (const f of ['+z', '-x', '+x'] as Face[]) {
      const o = tw / 2;
      const at: [number, number, number] = f === '+z' ? [tx, 0.7 + tH - 2.8, tz + o] : f === '+x' ? [tx + o, 0.7 + tH - 2.8, tz] : [tx - o, 0.7 + tH - 2.8, tz];
      b.window(1.3, 1.3, { at, facing: f, shape: 'circle', frame: dress });
    }
    b.box(tw + 0.5, 0.4, tw + 0.5, tint(brick, -0.05), { at: [tx, 0.7 + tH, tz] });
    b.pyramid(tw + 0.6, tw + 0.6, 3.2, slate, { at: [tx, 0.7 + tH + 0.4, tz], overhang: 0.2 });
    b.cyl(0.06, 1.4, P.castIron, { at: [tx, 0.7 + tH + 3.5, tz], segs: 5 });
    b.sphere(0.18, P.castIron, { at: [tx, 0.7 + tH + 4.2, tz], segs: 6 });

    // ---- the engine and boiler house at the east end, and its round chimney
    const ex = mx + W / 2 + 3.2;
    const ez = -5.0;
    const EW = 6.4;
    const ED = 9.0;
    const eH = 7.2;
    b.box(EW, eH, ED, brick, { at: [ex, 0, ez] });
    b.box(EW + 0.2, 0.25, ED + 0.2, tint(brick, -0.06), { at: [ex, eH - 0.25, ez] });
    b.gable(EW + 0.2, ED + 0.2, rise(EW, 22), slate, { at: [ex, eH, ez], ridge: 'z', overhang: 0.2, wall: brick });
    b.box(1.6, 1.0, ED * 0.6, P.slate, { at: [ex, eH + rise(EW, 22) - 0.2, ez] }); // a ventilator on the ridge
    for (const z of lin(3, ez - 2.8, ez + 2.8)) millWindow(b, ex + EW / 2, 1.6, z, '+x', 1.4, 3.2, dress, true);
    b.panel(2.6, 3.6, P.doorBlack, { at: [ex, 0, ez + ED / 2], facing: '+z', shape: 'segmental' });
    millWindow(b, ex, 1.4, ez - ED / 2, '-z', 1.4, 3.0, dress, false);
    const cx = ex + 1.0;
    const cz = ez - ED / 2 - 1.6; // keeps clear of the river line at z = -13
    b.box(3.0, 3.4, 3.0, tint(brick, -0.05), { at: [cx, 0, cz] });
    b.cyl(1.2, 27, brick, { at: [cx, 3.4, cz], rTop: 0.8, segs: 12 });
    b.cyl(1.05, 1.0, tint(brick, -0.15), { at: [cx, 29.6, cz], rTop: 1.0, segs: 12 });
    // coal for the boilers
    b.loose(() => {
      b.cone(2.4, 1.6, 0x2a2a2c, { at: [ex + 1.0, 0, ez + ED / 2 + 3.0], segs: 7 });
    });

    // ---- the siding along the street, a boxcar, a loading platform; a fence on the other side
    track(b, -20, 20, 9.8);
    b.box(10, 1.2, 2.4, tint(P.oak, -0.05), { at: [-3.0 + 9, 0, 7.4] });
    b.loose(() => {
      b.group({ at: [-11.0, 0.3, 9.8] }, () => {
        b.box(11.0, 0.5, 2.6, P.timberBlack, { at: [0, 0.6, 0] });
        b.box(11.0, 3.0, 2.8, P.barnRed, { at: [0, 1.1, 0] });
        b.box(11.2, 0.2, 3.0, tint(P.barnRed, -0.1), { at: [0, 4.1, 0] });
        b.panel(1.8, 2.4, tint(P.barnRed, -0.06), { at: [0, 1.3, 1.4], facing: '+z' });
        for (const x of [-4.0, 4.0]) b.sym((s) => b.log(0.42, 0.15, P.timberBlack, { at: [x, -0.3, s * 0.75], axis: 'x', segs: 8 }));
      });
    });
    railFence(b, -19.5, 19.5, -12.6, P.castIron);
    b.tree(8, { at: [-17.5, 0, -9.0], kind: 'round' });

    b.collider(W, D, { at: [mx, 0, mz] });
    b.collider(tw, tw, { at: [tx, 0, tz] });
    b.collider(EW, ED, { at: [ex, 0, ez] });
  },
};
