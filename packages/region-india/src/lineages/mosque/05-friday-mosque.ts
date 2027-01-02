import * as THREE from 'three';
import { P, mix, tint, type Builder, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import { STILL, archOutline, bigDome, curvedRoof, flat, kiosk, turned, oilLamp, pool, rectOutline, strokes, climb } from './shared';

/*
 * The great mosque of 1661, after the Jama Masjid of Mathura: a court on a plinth over shops, a tall
 * gateway up steep steps, four minarets at the corners of the court, and a hall whose three swelling
 * domes are nearly as wide as it is. Everything was once sheathed in panels of coloured tile.
 *
 * Every panel of tile belongs to one of three classes: those that fell in the earthquake of 1803,
 * those lost or plastered over by the repairs of 1876, and the few that remain. Each class is its own
 * set of pieces, drawn last and without jitter, so that a revision moves nothing else.
 */

const C = 4; // height of the court above the street
const X = 26; // half width of the plinth
const Z0 = -29.7;
const Z1 = 21.5;
const HZ = -23; // centre of the hall
const MX = 23.3; // the minarets
const MZ = [-26.6, 18.4] as const;
const GZ = 18; // centre of the gateway

type Pt = [number, number];
interface Panel { x: number; y: number; w: number; h: number; arch?: boolean }
interface Face { panels: Panel[]; at: Vec3; facing: Facing }

/** Radius of a minaret's shaft (to its corners) at height y above the court. */
const shaftR = (y: number) => 2.25 - (y / 29) * 0.6;
const COS = Math.cos(Math.PI / 8);

/** Flat outlines on all eight faces of a tapering minaret, in one piece. */
function onShaft(b: Builder, at: Vec3, outlines: Pt[][], color: number, z: number, faces: number[]): void {
  const pos: number[] = [];
  for (const f of faces) {
    const a = (f * Math.PI) / 4, s = Math.sin(a), c = Math.cos(a);
    for (const pts of outlines)
      for (let i = 1; i + 1 < pts.length; i++)
        for (const [u, y] of [pts[0], pts[i], pts[i + 1]]) {
          const d = shaftR(y) * COS + z;
          pos.push(s * d + c * u, y, c * d - s * u);
        }
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, ...STILL });
}

/** 0 = fell in 1803, 1 = gone by the repairs of 1876, 2 = still there. */
const fate = (i: number): 0 | 1 | 2 => { const h = (i * 7 + ((i * i) % 5) * 3) % 10; return h < 5 ? 0 : h < 8 ? 1 : 2; };
const diamond = (p: Panel, w: number, h: number): Pt[] => {
  const y = p.y + (p.h * (1 - h)) / 2;
  return [[p.x, y], [p.x + (p.w * w) / 2, y + (p.h * h) / 2], [p.x, y + p.h * h], [p.x - (p.w * w) / 2, y + (p.h * h) / 2]];
};

export const fridayMosque: BuildingDef = {
  id: 'friday-mosque',
  name: 'The great Friday mosque',
  style: 'Mughal, Aurangzeb’s reign',
  date: '1661',
  summary:
    'The congregational mosque built by Abd-un-Nabi Khan, the Mughal governor, early in Aurangzeb’s reign. F. S. Growse, collector here in the 1870s, records that he bought part of the ground from butchers and had the rest from a family of judges. The governor was killed in May 1669, according to the court chronicle, fighting a rising of the Jats and other villagers; Growse puts it a year earlier. ' +
    'It stands on a plinth over a row of shops, so it rises above every roof, and by Growse’s account there was little town round it at first: the present streets grew up afterwards and meet at its steps. ' +
    'The builder was a governor, not an emperor, so there is no marble. The walls are brick and red sandstone, and nearly the whole face of gateway, hall and minarets was covered with panels of coloured glazed tile. A Persian inscription names the founder and gives the date.',
  materials: ['brick in lime mortar', 'red sandstone', 'lime plaster', 'mosaic of glazed tile in blue, green, yellow and white', 'gilt finials'],
  modelledOn:
    'The Jama Masjid of Mathura, dated by its inscription to 1660 or 1661. The layout follows a photograph of 1857 by John Murray, a painting of the gateway by E. L. Weeks (about 1895) and an early drawing of the court. The height of the minarets, 132 feet or about 40 m, is the figure usually given and is taken here from street level. Plan sizes are estimates, and the patterns of the tile are simplified.',
  influences: ['arch-and-dome'],
  revisions: [
    { year: 1803, note: 'In the night of 31 August to 1 September 1803 an earthquake centred in the Himalaya shook the town. Growse writes that the gateway was cracked from top to bottom, the upper part of one of the great minarets was thrown down and one of the little corner kiosks of the mosque was destroyed, but the dome was not hurt. Here much of the tile falls as well.' },
    { year: 1876, note: 'In 1875 the Sa’dabad family opened a subscription for repairs. It raised over 5,000 rupees, which Growse spent on rebuilding the fallen minaret and kiosk and the two alcoves at the sides of the court. He also had some of the shops that crowded the approach bought up and pulled down. Only a few panels of tile remained in his day; here the bare walls are finished in plain plaster.' },
    { year: 1995, note: 'By the 1990s the call to prayer comes from loudspeakers on the minarets, tube lights hang on the gateway, the shops under the plinth have steel shutters, and the lower walls are painted white and green.' },
  ],
  lookFor: [
    { label: 'Minaret', note: 'Four eight-sided towers stand at the corners of the court, each in three stages with an open gallery and a small dome on top. For generations they were the tallest things in the town.', at: [23.3, 25.2, 20.9] },
    { label: 'Gateway', note: 'A gatehouse with an arch below and a gallery of three cusped openings above, reached by twenty steep steps from the street.', at: [0, 13.4, 23.3] },
    { label: 'Tile mosaic', note: 'Panels of flowers and geometry in small pieces of coloured glazed tile, set edge to edge in plaster. It is a craft best known from Lahore and the Punjab, though a tomb at Agra, the Chini ka Rauza, was covered with it in the 1630s. The panels show how a building without marble could still be bright.', at: [6.7, 13.3, 22.6] },
    { label: 'Bulbous dome', note: 'The domes swell out beyond the drums they stand on before they close, a shape that came in under Shah Jahan. A collar of petals lies under each finial.', at: [0, 21.4, -18.6] },
    { label: 'Shops in the plinth', note: 'The platform is hollow at the edges. The rent of the shops helped to keep up the mosque, and the bazaar has stayed round its foot ever since.', at: [15.4, 2.2, 21.9] },
    { label: 'Pavilion with a curved roof', note: 'An alcove on each side of the court has the drooping roof of a Bengal hut, copied in brick and plaster. Growse repaired both.', at: [-20.9, 8.4, -4] },
  ],
  build(b) {
    const q1803 = b.since(1803), q1876 = b.since(1876), q1995 = b.since(1995);
    const red = P.sikriRed, frame = tint(red, 0.05);
    const wall = mix(P.chunam, P.ochreWash, 0.3); // lime plaster gone warm, as Weeks painted it
    const cream = P.chunam, dark = tint(red, -0.24), stone = tint(P.sikriRed, 0.03);
    const domeC = mix(P.chunam, P.limewashOld, 0.3);
    const tileBlue = mix(P.glazeBlue, P.chunam, 0.18);
    const faces: Face[] = [];

    // ================================================================ the plinth and its shops
    const L = Z1 - Z0, zm = (Z0 + Z1) / 2;
    b.solid(() => {
      b.box(X * 2, C - 0.25, L, tint(stone, -0.02), { at: [0, 0, zm] });
      b.box(X * 2 + 0.3, 0.25, L + 0.3, frame, { at: [0, C - 0.25, zm] });
      b.box(X * 2 - 0.8, 0.03, L - 0.8, tint(P.ghatStone, 0.1), { at: [0, C, zm] });
    });
    b.deck(X * 2, L, C, { at: [0, 0, zm] });
    b.collider(1.0, 1.0, { at: [MX, 0, MZ[0]] }); // the court itself is open; solid parts follow
    const shopX = [8.6, 12.2, 15.8, 19.4, 23.0], shopZ = [-24, -19, -14, -9, -4, 1, 6, 11, 16];
    const shop = (list: number[], at: Vec3, facing: Facing) => {
      flat(b, list.map((u) => rectOutline(u, 0, 3.1, 3.45)), frame, { at, facing, z: 0.05 });
      flat(b, list.map((u) => archOutline(u, 0.45, 2.5, 2.75)), dark, { at, facing, z: 0.08 });
    };
    // the stone ledge where the shopkeepers sit
    b.sym((s) => b.box(17.4, 0.45, 0.8, P.ghatStone, { at: [s * 15.8, 0, Z1 + 0.4] }));
    b.sym((s) => b.box(0.8, 0.45, 43.4, P.ghatStone, { at: [s * (X + 0.4), 0, -4] }));
    b.solid(() => {
      shop([...shopX.map((x) => -x), ...shopX], [0, 0, Z1], '+z');
      shop(shopZ.map((z) => -z), [X, 0, 0], '+x');
      shop(shopZ, [-X, 0, 0], '-x');
      flat(b, [-22, -16.5, -11, -5.5, 0, 5.5, 11, 16.5, 22].map((x) => archOutline(x, 0.4, 3.6, 2.9)), frame, { at: [0, 0, Z0], facing: '-z' });
    });

    // the steps, between sloping side walls
    const stairZ = Z1 + 8.4;
    b.solid(() => climb(b, 9, C, Z1, stairZ, 20, P.ghatStone));
    b.sym((s) => b.extrude([[Z1, 0], [stairZ, 0], [stairZ, 0.7], [Z1 + 0.8, C + 0.75], [Z1, C + 0.75]], 0.6, wall, { at: [s * 4.8, 0, 0], rotY: -Math.PI / 2 }));
    b.sym((s) => b.collider(0.6, 8.4, { at: [s * 4.8, 0, Z1 + 4.2] }));

    // low parapet round the court
    const pr = 0.95;
    b.sym((s) => {
      b.box(0.35, pr, MZ[1] - MZ[0] - 4, wall, { at: [s * (X - 0.35), C, (MZ[0] + MZ[1]) / 2] });
      b.collider(0.35, MZ[1] - MZ[0], { at: [s * (X - 0.35), 0, (MZ[0] + MZ[1]) / 2] });
      b.box(13.2, pr, 0.35, wall, { at: [s * 14.7, C, Z1 - 0.35] });
      b.collider(18.5, 0.35, { at: [s * 16.7, 0, Z1 - 0.35] });
    });
    b.box(X * 2 - 1, pr, 0.35, wall, { at: [0, C, Z0 + 0.35] });

    // ================================================================ the prayer hall
    const W = 33, D = 11, H = 10, PW = 11, wing = (W - PW) / 2;
    b.group({ at: [0, C, HZ] }, () => {
      b.box(W, H, 1.0, wall, { at: [0, 0, -D / 2 + 0.5] });
      b.sym((s) => b.box(1.0, H, D - 1, wall, { at: [s * (W / 2 - 0.5), 0, 0.5] }));
      b.box(W - 0.4, 0.3, D - 0.6, tint(wall, -0.05), { at: [0, H - 0.3, 0] });
      b.box(W, 1.0, 0.4, wall, { at: [0, H, -D / 2 + 0.2] });
      b.box(W + 0.16, 0.2, 0.56, frame, { at: [0, H + 1.0, -D / 2 + 0.2] });
      b.sym((s) => {
        const cx = s * (PW / 2 + wing / 2);
        // a wide arch, and inside it a wall with its own small door
        b.archway(wing, H + 1.0, wall, { at: [cx, 0, D / 2 - 0.5], t: 1.0, open: 4.8, openH: 7.4, shape: 'four-centred', frame, spandrel: tileBlue, boss: P.glazeTileYellow });
        b.box(5.6, 7.6, 0.4, tint(wall, -0.05), { at: [cx, 0, D / 2 - 2.6] });
        flat(b, [archOutline(cx, 0, 1.9, 3.4)], dark, { at: [0, 0, D / 2 - 2.4] });
        flat(b, [archOutline(cx, 4.4, 1.5, 1.9)], frame, { at: [0, 0, D / 2 - 2.4] });
        b.box(wing, 0.2, 0.5, frame, { at: [cx, H + 1.0, D / 2 - 0.2] });
        b.box(0.4, 1.0, D - 1.4, wall, { at: [s * (W / 2 - 0.2), H, -0.3] });
        const col = [-1, 1].flatMap((u) => [0, 1, 2, 3].map((j) => ({ x: cx + u * 3.45, y: 0.9 + j * 2.15, w: 0.95, h: 1.75, arch: j % 2 === 0 })));
        faces.push({ at: [0, C, HZ + D / 2], facing: '+z', panels: [...col, ...[-3, -1.8, -0.6, 0.6, 1.8, 3].map((u) => ({ x: cx + u, y: 9.55, w: 0.95, h: 0.95 }))] });
        // the ends of the hall
        faces.push({ at: [s * W / 2, C, HZ], facing: s > 0 ? '+x' : '-x', panels: [-3, -1, 1, 3].flatMap((u) => [{ x: u, y: 1.2, w: 1.2, h: 3.4, arch: true }, { x: u, y: 5.4, w: 1.2, h: 3.4, arch: true }]) });
        flat(b, [rectOutline(0, 0.6, 8.6, 8.8)], frame, { at: [s * W / 2, 0, 0], facing: s > 0 ? '+x' : '-x', z: 0.01 });
        // eight-sided corner turrets; the kiosk on each is drawn below
        turned(b, [[1.6, 0], [1.6, H + 1.4]], 8, wall, [s * (W / 2 - 0.1), 0, D / 2 - 0.1]);
        turned(b, [[1.6, 0], [1.85, 0], [1.85, 0.25], [0, 0.25]], 8, frame, [s * (W / 2 - 0.1), H + 1.35, D / 2 - 0.1]);
        turned(b, [[1.3, 0], [1.3, H + 1.5], [0, H + 1.5]], 8, wall, [s * (W / 2 - 0.1), 0, -D / 2 + 0.5]);
        for (const facing of ['+z', s > 0 ? '+x' : '-x'] as const) {
          const off = 1.6 * COS, side = facing !== '+z';
          faces.push({ at: [s * (W / 2 - 0.1) + (side ? s * off : 0), C, HZ + D / 2 - 0.1 + (side ? 0 : off)], facing, panels: [0, 1, 2, 3].map((j) => ({ x: 0, y: 0.9 + j * 2.6, w: 0.85, h: 2.1, arch: true })) });
        }
        kiosk(b, 1.05, 3.0, [s * (W / 2 - 0.1), H + 1.5, -D / 2 + 0.5], { sides: 6, stone: frame, dome: domeC, bulb: true });
      });
      // the middle portal
      b.pishtaq(PW, 14, 3.6, wall, {
        at: [0, 0, D / 2 - 0.7], shape: 'four-centred', open: 6.2, openH: 10.4, recess: 2.5, inside: cream,
        door: { w: 2.3, h: 4.4, shape: 'four-centred', color: dark }, window: false,
        band: cream, spandrel: tileBlue, surround: P.glazeTileYellow,
      });
      flat(b, strokes(0, 12.35, 9.0, 0.85), P.slate, { at: [0, 0, D / 2 + 1.1], z: 0.09 });
      b.kangura(PW - 0.8, 0.9, frame, { at: [0, 14, D / 2 + 0.85], spacing: 1.15 });
      b.sym((s) => turned(b, [[0.36, 0], [0.32, 14.6], [0.5, 14.9], [0.42, 15.5], [0, 16.6]], 8, frame, [s * (PW / 2 - 0.1), 0, D / 2 + 1.0]));
      faces.push({ at: [0, C, HZ + D / 2 + 1.1], facing: '+z', panels: [-1, 1].flatMap((u) => [0, 1, 2, 3, 4].map((j) => ({ x: u * 5.05, y: 0.9 + j * 2.45, w: 0.62, h: 2.0, arch: j % 2 === 1 }))) });
      // the back: a projection behind the prayer niche, and sunk panels
      b.box(5.4, H + 1.5, 0.9, wall, { at: [0, 0, -D / 2 - 0.4] });
      flat(b, [-13, -9.5, -6, 6, 9.5, 13].map((x) => archOutline(x, 1.2, 2.3, 7)), frame, { at: [0, 0, -D / 2], facing: '-z' });
      flat(b, [-13, -9.5, -6, 6, 9.5, 13].map((x) => archOutline(x, 1.45, 1.8, 6.5)), tint(wall, -0.05), { at: [0, 0, -D / 2], facing: '-z', z: 0.05 });
      // the three domes
      const dome = { color: domeC, drumColor: wall, band: P.glazeBlue, lotus: frame, finial: P.kalashGold };
      bigDome(b, 4.9, [0, H, -0.6], { ...dome, drum: 3.7, segs: 20, rows: 5 });
      b.sym((s) => bigDome(b, 3.6, [s * 10.5, H, -0.4], { ...dome, drum: 2.3, segs: 18, rows: 5 }));
    });
    b.collider(W, 7.4, { at: [0, 0, HZ - 1.8] });
    b.sym((s) => b.collider(2.4, 3.6, { at: [s * 4.3, 0, HZ + D / 2 - 0.7] }));

    // ================================================================ the gateway
    const GF = 3.5; // half its depth
    b.group({ at: [0, C, GZ] }, () => {
      b.sym((s) => b.box(3.5, 13, GF * 2, wall, { at: [s * 5.35, 0, 0] }));
      for (const f of [1, -1]) {
        const facing: Facing = f > 0 ? '+z' : '-z', out = f > 0 ? 0.35 : 0.1;
        b.archway(7.2, 7.4, wall, { at: [0, 0, f * (GF + out - 0.6)], facing, t: 1.2, open: 4.0, openH: 5.7, shape: 'four-centred', frame: cream, spandrel: tileBlue, surround: f > 0 ? P.glazeTileYellow : undefined });
        b.arcade(7.2, 3.6, 3, wall, { at: [0, 7.6, f * (GF + out - 0.45)], facing, t: 0.5, shape: 'cusped', cusps: 3, pier: 0.32, openH: 3.1 });
        b.box(7.2, 1.9, 0.7, wall, { at: [0, 11.2, f * (GF + out - 0.35)] });
        b.box(7.4, 0.22, 0.9, frame, { at: [0, 13.0, f * (GF + out - 0.35)] });
        flat(b, strokes(0, 6.2, 5.6, 0.75), P.slate, { at: [0, 0, f * (GF + out)], facing, z: 0.06 });
        flat(b, [rectOutline(0, 6.2, 5.8, 0.8)], cream, { at: [0, 0, f * (GF + out)], facing, z: 0.045 });
      }
      b.archway(7.2, 7.0, tint(wall, -0.1), { at: [0, 0, -0.4], t: 0.5, open: 2.6, openH: 4.4, shape: 'four-centred' });
      b.box(7.2, 0.4, GF * 2, wall, { at: [0, 7.2, 0] });
      b.box(7.2, 0.3, GF * 2, wall, { at: [0, 11.2, 0] });
      // the balcony on its brackets
      b.box(8.0, 0.22, 1.5, frame, { at: [0, 7.4, GF + 0.9] });
      b.box(8.0, 0.9, 0.12, stone, { at: [0, 7.62, GF + 1.55] });
      b.sym((s) => b.box(0.12, 0.9, 1.2, stone, { at: [s * 3.94, 7.62, GF + 0.95] }));
      flat(b, [-3, -2, -1, 0, 1, 2, 3].map((x) => rectOutline(x * 1.12, 7.76, 0.9, 0.6)), tint(stone, -0.12), { at: [0, 0, GF + 1.61] });
      for (let i = 0; i < 7; i++) b.extrude([[0, 0.8], [1.05, 0.8], [1.05, 0.55], [0.4, 0.3], [0, 0]], 0.2, frame, { at: [(i - 3) * 1.18, 6.6, GF + 0.35], rotY: -Math.PI / 2 });
      // the eave
      b.chhajja(7.4, 1.3, frame, { at: [0, 11.35, GF + 0.35], spacing: 0 });
      b.sym((s) => b.chhajja(2.0, 0.9, frame, { at: [s * 4.7, 11.35, GF], spacing: 0 }));
      b.chhajja(11, 0.9, frame, { at: [0, 11.35, -GF - 0.1], facing: '-z', spacing: 0 });
      // corner turrets with their kiosks
      for (const s of [1, -1]) for (const f of [1, -1]) {
        turned(b, [[1.35, 0], [1.35, 13.2]], 8, wall, [s * 6.7, 0, f * (GF - 0.3)]);
        turned(b, [[1.34, 0], [1.6, 0.1], [1.34, 0.3]], 8, frame, [s * 6.7, 7.4, f * (GF - 0.3)]);
        turned(b, [[1.34, 0], [1.6, 0.05], [1.6, 0.25], [0, 0.25]], 8, frame, [s * 6.7, 13.05, f * (GF - 0.3)]);
        kiosk(b, 1.05, 3.3, [s * 6.7, 13.3, f * (GF - 0.3)], { sides: 4, stone: frame, dome: domeC });
      }
      flat(b, [rectOutline(0, 0.5, 4.4, 6.4)], frame, { at: [7.1, 0, 0], facing: '+x' });
      flat(b, [rectOutline(0, 0.5, 4.4, 6.4)], frame, { at: [-7.1, 0, 0], facing: '-x' });
    });
    b.sym((s) => b.collider(4.6, 7.4, { at: [s * 5.6, 0, GZ] }));
    for (const f of [1, -1]) {
      const facing: Facing = f > 0 ? '+z' : '-z';
      faces.push({ at: [0, C, GZ + f * GF], facing, panels: [-1, 1].flatMap((u) => [{ x: u * 4.7, y: 0.6, w: 1.3, h: 1.5 }, { x: u * 4.7, y: 2.4, w: 1.3, h: 2.2, arch: true }, { x: u * 4.7, y: 4.9, w: 1.3, h: 2.2, arch: true }, { x: u * 4.7, y: 8.0, w: 1.3, h: 2.6, arch: true }]) });
      faces.push({ at: [0, C, GZ + f * (GF + (f > 0 ? 0.35 : 0.1))], facing, panels: [-2.7, -1.35, 0, 1.35, 2.7].map((x) => ({ x, y: 11.75, w: 1.15, h: 1.05 })) });
    }
    // the gateway's front turrets, on the faces towards the street
    b.sym((s) => faces.push({ at: [s * 6.7, C, GZ + GF - 0.3 + 1.35 * COS], facing: '+z', panels: [[0.7, 2.6], [3.8, 2.9], [8.2, 2.2], [10.8, 2.0]].map(([y, h]) => ({ x: 0, y, w: 0.78, h, arch: true })) }));
    b.sym((s) => faces.push({ at: [s * 7.1, C, GZ], facing: s > 0 ? '+x' : '-x', panels: [-1, 1].flatMap((u) => [{ x: u * 1.0, y: 0.9, w: 1.5, h: 2.6, arch: true }, { x: u * 1.0, y: 3.9, w: 1.5, h: 2.6, arch: true }, { x: u * 1.0, y: 8.2, w: 1.5, h: 2.6, arch: true }]) }));

    // ================================================================ the court: pool, side alcoves
    pool(b, 8, 5.4, [0, C, -4.5], stone, 0.5);
    b.sym((s) => {
      b.group({ at: [s * 22.7, C, -4], rotY: -s * Math.PI / 2 }, () => {
        b.box(8.6, 0.5, 4.2, stone);
        b.box(8, 3.2, 0.4, wall, { at: [0, 0.5, -1.6] });
        b.sym((e) => b.box(0.4, 3.2, 3.2, wall, { at: [e * 3.8, 0.5, 0] }));
        b.box(8, 3.2, 0.4, wall, { at: [0, 0.5, 1.6] });
        flat(b, [-2.5, 0, 2.5].map((x) => archOutline(x, 0.5, 2.1, 2.7)), frame, { at: [0, 0, 1.8] });
        flat(b, [-2.5, 0, 2.5].map((x) => archOutline(x, 0.5, 1.7, 2.45)), dark, { at: [0, 0, 1.8], z: 0.05 });
        curvedRoof(b, 9.2, 5.0, 1.9, 0.85, domeC, [0, 4.0, 0]);
        b.sym((e) => b.cone(0.13, 0.6, P.kalashGold, { at: [e * 1.1, 5.8, 0], segs: 5 }));
      });
      b.collider(3.8, 8.4, { at: [s * 23, 0, -4] });
    });

    // ================================================================ the four minarets
    const stages: [number, number][] = [[0, 10.2], [10.2, 19.6], [19.6, 27.6]];
    const minaret = (x: number, z: number, part: 'all' | 'stump' | 'top', cap: number, still: boolean) => {
      const at: Vec3 = [x, C, z];
      const prof: Pt[] = [];
      stages.forEach(([y0, y1], i) => {
        const upper = i === 2;
        if ((part === 'stump' && upper) || (part === 'top' && !upper)) return;
        const r1 = shaftR(y1);
        prof.push([shaftR(y0), y0], [r1, y1 - 0.5]);
        // the balcony at the head of the stage
        if (!upper) prof.push([r1 * 1.4, y1 - 0.05], [r1 * 1.4, y1 + 0.18], [r1, y1 + 0.18]);
        // cream plaster fields in a red stone frame, two to a face; the tile lies on them
        const w = r1 * 0.62, m = (y0 + y1) / 2;
        onShaft(b, at, [rectOutline(0, y0 + 0.55, w, m - y0 - 0.8), rectOutline(0, m + 0.15, w, y1 - m - 0.9)], part === 'top' ? cream : wall, 0.02, [0, 1, 2, 3, 4, 5, 6, 7]);
      });
      if (part !== 'stump') prof.push([shaftR(27.6), 27.1], [2.3, 27.6], [2.3, 27.75], [0, 27.75]);
      turned(b, prof, 8, frame, at, still);
      if (part === 'stump') return;
      kiosk(b, 1.75, 7.6, [x, C + 27.7, z], { sides: 8, stone: frame, dome: cap, bulb: true, still, finial: P.kalashGold });
    };
    for (const z of MZ) b.sym((s) => {
      if (s < 0 && z === MZ[0]) return;
      minaret(s * MX, z, 'all', domeC, false);
      b.collider(4, 4, { at: [s * MX, 0, z] });
    });
    b.collider(4, 4, { at: [-MX, 0, MZ[0]] });
    // the south-west one, whose upper part fell in 1803: Murray's photograph of 1857 shows only three
    minaret(-MX, MZ[0], 'stump', domeC, true);
    if (!q1803) minaret(-MX, MZ[0], 'top', domeC, true);
    else if (q1876) minaret(-MX, MZ[0], 'top', P.limewash, true);
    else {
      b.cyl(1.75, 1.3, P.lakhauri, { at: [-MX, C + 19.6, MZ[0]], rTop: 1.5, segs: 7, ...STILL });
      b.cyl(1.0, 0.9, P.lakhauri, { at: [-MX + 0.45, C + 20.9, MZ[0] + 0.3], rTop: 0.5, segs: 5, ...STILL });
      for (const [x, z, r] of [[-20.6, -21.2, 0.7], [-19.8, -19.6, 0.45], [-22.4, -20.6, 0.5]] as const) b.blob(r, P.lakhauri, { at: [x, C + 0.15, z], detail: 0, ...STILL });
    }

    // ================================================================ what the revisions touch
    // the kiosks on the hall's two front turrets: the north one (+X) fell
    const kz = HZ + 5.4, kx = 16.4;
    const hallKiosk = (x: number, cap: number) => kiosk(b, 1.35, 4.0, [x, C + 11.6, kz], { sides: 8, stone: frame, dome: cap, bulb: true, still: true });
    hallKiosk(-kx, domeC);
    if (!q1803) hallKiosk(kx, domeC);
    else if (q1876) hallKiosk(kx, P.limewash);

    // the tile, on the walls and on the minarets
    const bare = q1876 ? P.limewash : mix(P.lakhauri, P.limewashOld, 0.35);
    const COL = [P.glazeTileYellow, P.glazeTileGreen, cream];
    const edge = P.glazeBlue, heart = tint(P.glazeBlue, -0.06);
    const gone = (c: 0 | 1 | 2) => (c === 0 && q1803) || (c === 1 && q1876);
    let n = 0;
    const lay = (panels: Panel[], put: (outs: Pt[][], color: number, z: number) => void) => {
      const cls: { p: Panel; k: number }[][] = [[], [], []];
      for (const p of panels) { cls[fate(n)].push({ p, k: n % 3 }); n++; }
      ([0, 1, 2] as const).forEach((c) => {
        const list = cls[c];
        if (!list.length) return;
        if (gone(c)) { put(list.map(({ p }) => rectOutline(p.x, p.y, p.w, p.h)), bare, 0.05); return; }
        put(list.map(({ p }) => rectOutline(p.x, p.y, p.w, p.h)), edge, 0.05);
        const t = (p: Panel) => Math.min(p.w, p.h) * 0.14;
        for (let k = 0; k < 3; k++) {
          const sub = list.filter((l) => l.k === k);
          put(sub.map(({ p }) => (p.arch ? archOutline(p.x, p.y + t(p), p.w - 2 * t(p), p.h - 2 * t(p)) : rectOutline(p.x, p.y + t(p), p.w - 2 * t(p), p.h - 2 * t(p)))), COL[k], 0.075);
        }
        put(list.map(({ p }) => diamond(p, 0.5, 0.52)), heart, 0.1);
      });
    };
    for (const f of faces) lay(f.panels, (outs, color, z) => flat(b, outs, color, { at: f.at, facing: f.facing, z }));
    for (const z of MZ) for (const s of [1, -1]) {
      const fallen = s < 0 && z === MZ[0] && q1803;
      for (const [y0, y1] of fallen ? stages.slice(0, 2) : stages) {
        const m = (y0 + y1) / 2, w = shaftR(y1) * 0.4;
        // neighbouring faces take different colours; seen from the street a plain field and one flower are enough
        for (const odd of [0, 1])
          lay([{ x: 0, y: y0 + 1.1, w, h: m - y0 - 1.9 }, { x: 0, y: m + 0.65, w, h: y1 - m - 1.9 }], (outs, color, dz) => {
            if ((color === edge && dz < 0.06)) return;
            onShaft(b, [s * MX, C, z], outs, color, dz, [odd, odd + 2, odd + 4, odd + 6]);
          });
      }
    }

    // the crack down the gateway, from 1803 until it is mended
    if (q1803 && !q1876) {
      const c = tint(P.lakhauri, -0.34);
      const jag = (x: number, y0: number, y1: number, w: number): Pt[][] => {
        const out: Pt[][] = [], k = 4, h = (y1 - y0) / k;
        for (let i = 0; i < k; i++) { const a = x + (i % 2 ? 0.28 : 0), d = x + (i % 2 ? 0 : 0.28); out.push([[a, y0 + i * h], [a + w, y0 + i * h], [d + w, y0 + (i + 1) * h], [d, y0 + (i + 1) * h]]); }
        return out;
      };
      flat(b, jag(2.55, 0, 7.3, 0.2), c, { at: [0, C, GZ + GF + 0.35], z: 0.14 });
      flat(b, jag(2.35, 7.7, 11.1, 0.18), c, { at: [0, C, GZ + GF + 0.15], z: 0.14 });
      flat(b, jag(2.0, 11.2, 13.1, 0.26), c, { at: [0, C, GZ + GF + 0.35], z: 0.16 });
      flat(b, jag(-2.7, 0, 13.0, 0.2), c, { at: [0, C, GZ - GF - 0.1], facing: '-z', z: 0.16 });
    }

    // awnings and goods before the shops: thatch until the steel shutters come
    if (!q1995) {
      b.loose(() => {
        for (const x of [-19.4, -12.2, 12.2, 23.0]) b.box(3.2, 0.12, 1.9, P.thatchOld, { at: [x, 3.0, Z1 + 0.95], rot: [0.32, 0, 0], ...STILL });
        for (const [x, c] of [[-15.8, P.wheatRipe], [8.6, P.terracotta], [15.8, P.marigold]] as const) for (const d of [-0.7, 0.1, 0.9]) b.cyl(0.32, 0.3, c, { at: [x + d, 0.45, Z1 + 0.5], rTop: 0.38, segs: 7, ...STILL });
      });
      for (const x of [-19.4, -8.6, 15.8]) oilLamp(b, [x + 1.0, 1.7, Z1 + 0.3], 2.8, 0);
      oilLamp(b, [-1.9, C + 1.7, GZ + GF + 0.5], 3.2, C);
      b.sym((s) => oilLamp(b, [s * 3.4, C + 2, HZ + 6.7], 3.4, C));
    } else {
      flat(b, [rectOutline(-15.2, 0, 20.4, 3.75), rectOutline(15.2, 0, 20.4, 3.75)], P.whiteRender, { at: [0, 0, Z1], z: 0.02 });
      flat(b, [rectOutline(-15.2, 3.45, 20.4, 0.3), rectOutline(15.2, 3.45, 20.4, 0.3)], P.islamicGreen, { at: [0, 0, Z1], z: 0.04 });
      for (const s of [1, -1]) flat(b, [rectOutline(0, 0, W - 24, 1.5)], P.islamicGreen, { at: [s * W / 2, C, HZ], facing: s > 0 ? '+x' : '-x', z: 0.02 });
      flat(b, [-19.4, -12.2, -8.6, 12.2, 19.4].map((x) => rectOutline(x, 0.45, 2.4, 2.2)), P.giSheet, { at: [0, 0, Z1], z: 0.1 });
      b.loose(() => {
        for (const [x, c] of [[-15.8, P.hoardingRed], [15.8, P.tarpBlue], [23, P.hoardingYellow], [8.6, P.tarpBlue], [-23, P.marigold]] as const) b.box(3.0, 0.06, 1.7, c, { at: [x, 2.95, Z1 + 0.85], rot: [0.3, 0, 0], ...STILL });
      });
      for (const x of [-15.8, 15.8, 23, 8.6]) { b.box(1.2, 0.08, 0.08, P.windowLit, { at: [x, 2.7, Z1 + 0.2], ...STILL }); b.light([x, 0, Z1 + 1], 4, 0xdfe8ff); }
      b.sym((s) => b.box(1.2, 0.08, 0.08, P.windowLit, { at: [s * 2.7, C + 5.3, GZ + GF + 0.45], ...STILL }));
      b.sym((s) => b.light([s * 2.7, C, GZ + GF + 0.8], 4.5, 0xdfe8ff));
      b.sym((s) => b.box(1.2, 0.08, 0.08, P.windowLit, { at: [s * 4.6, C + 4.6, HZ + 6.75], ...STILL }));
      b.sym((s) => b.light([s * 4.6, C, HZ + 7.4], 4.5, 0xdfe8ff));
      // loudspeakers on the two front minarets, facing four ways
      b.sym((s) => {
        for (let i = 0; i < 4; i++) b.cyl(0.12, 0.7, P.rccGrey, { at: [s * MX + Math.sin((i * Math.PI) / 2) * 2.1, C + 29.2, MZ[1] + Math.cos((i * Math.PI) / 2) * 2.1], rTop: 0.42, segs: 8, rot: [Math.PI / 2, 0, 0], rotY: (i * Math.PI) / 2, ...STILL });
      });
    }
  },
};
