import { P, neem, tint, type BuildingDef } from '@ah/kit';
import { STILL, archOutline, climb, flat, kiosk, oilLamp, pool, strokes } from './shared';

/*
 * Akbar's years: post and beam and arch and dome in one front. The portal and the dome behind it are
 * arcuate; the two bays on each side are pillars, brackets and beams under a deep stone eave.
 */

const BASE = 1.2;
const PW = 7.4; // width of the portal
const BAY = 4.0;
const HW = PW / 2 + 2 * BAY; // 11.7
const HZ = -13; // centre of the hall
const HD = 8;
const FZ = HZ + HD / 2;
const PH = 4.0; // pillars
const BEAM = 0.5;
const ROOF = BASE + PH + BEAM;

export const akbariMosque: BuildingDef = {
  id: 'akbari-mosque',
  name: 'Red sandstone mosque',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1580',
  summary:
    'A mosque on the imperial road, built when Akbar’s masons were at work on his new city at Fatehpur Sikri, begun about 1571 some 50 km away. Travellers from the inns and the people of the quarter share it. ' +
    'It joins the two ways of building. The tall middle portal is an arch from Iran and Central Asia, with a dome behind it; the wings are an Indian hall of pillars, brackets and flat beams under a deep stone eave. ' +
    'Red sandstone from quarries close by takes the place of plastered rubble, so walls can be thin, crisp and inlaid with paler stone. There are no minarets: the domed kiosks on the roof make the skyline.',
  materials: ['red sandstone', 'buff sandstone inlay', 'lime mortar', 'lime plaster on the domes'],
  modelledOn:
    'An invented building. The parts (portal, bracketed wings, roof kiosks) follow the great mosque of Fatehpur Sikri, finished in the early 1570s; the scale is that of the small mosques attached to Mughal roadside inns.',
  influences: ['akbari-synthesis', 'arch-and-dome'],
  lookFor: [
    { label: 'Framed portal (pishtaq)', note: 'A deep arched recess in a tall rectangular frame, taller than the hall. It shows from across the court which way to face.', at: [0, 8.6, -7.55] },
    { label: 'Bracket pillars', note: 'Square pillars spread into stone arms that carry flat beams. No arch is used in the wings at all.', at: [9.7, 4.9, -8.75] },
    { label: 'Stone eave (chhajja)', note: 'Sloping slabs held on brackets keep the sun and the monsoon rain off the open front.', at: [-8.6, 5.75, -8.0] },
    { label: 'Dome with inverted lotus', note: 'One broad dome covers the bay before the prayer niche. The ring of petals below its finial points downwards.', at: [0, 11.8, -12.6] },
    { label: 'Roof kiosks (chhatris)', note: 'Little domed pavilions, long used in India on palaces and memorials, stand in a row on the parapet.', at: [7.7, 8.3, -8.6] },
  ],
  build(b) {
    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.02), tint(P.sikriRed, -0.02)]);
    const light = tint(red, 0.05), buff = P.buffSandstone, white = P.chunam, shade = tint(red, -0.16);

    // ---- platform and court
    const X = 15.5, z0 = -18, z1 = 14.5, zm = (z0 + z1) / 2, L = z1 - z0;
    b.box(X * 2, BASE - 0.1, L, tint(red, -0.03), { at: [0, 0, zm] });
    b.box(X * 2 + 0.2, 0.1, L + 0.2, tint(buff, -0.05), { at: [0, BASE - 0.1, zm] });
    b.deck(X * 2, L, BASE, { at: [0, 0, zm] });
    flat(b, [-13.3, -10.9, -8.5, -6.1, 6.1, 8.5, 10.9, 13.3].map((x) => archOutline(x, 0.15, 1.1, 0.82)), shade, { at: [0, 0, z1] });

    // ---- the prayer hall: back and end walls with blind arches outside
    const wh = PH + BEAM;
    b.box(HW * 2, wh, 0.7, red, { at: [0, BASE, HZ - HD / 2 + 0.35] });
    b.collider(HW * 2, 0.7, { at: [0, 0, HZ - HD / 2 + 0.35] });
    b.sym((s) => {
      b.box(0.7, wh, HD - 0.7, red, { at: [s * (HW - 0.35), BASE, HZ + 0.35] });
      b.collider(0.7, HD, { at: [s * (HW - 0.35), 0, HZ] });
      flat(b, [-2.2, 0, 2.2].map((x) => archOutline(x, 0.9, 1.5, 2.7)), light, { at: [s * HW, BASE, HZ], facing: s > 0 ? '+x' : '-x' });
      flat(b, [-2.2, 0, 2.2].map((x) => archOutline(x, 1.05, 1.15, 2.3)), shade, { at: [s * HW, BASE, HZ], facing: s > 0 ? '+x' : '-x', z: 0.05 });
    });
    const back = [-10, -7.6, -5.2, 5.2, 7.6, 10];
    flat(b, back.map((x) => archOutline(x, 0.9, 1.5, 2.7)), light, { at: [0, BASE, HZ - HD / 2], facing: '-z' });
    flat(b, back.map((x) => archOutline(x, 1.05, 1.15, 2.3)), shade, { at: [0, BASE, HZ - HD / 2], facing: '-z', z: 0.05 });

    // ---- TRABEATE: the wings. Two bays each side, two deep
    const px = [PW / 2 + 0.05, PW / 2 + BAY, HW - 0.3];
    b.sym((s) => {
      const xs = px.map((x) => s * x);
      b.bracketPillar(0.44, PH, light, { at: [0, BASE, 0], xs, zs: [FZ - 0.25], reach: 1.0, capH: 0.6 });
      b.bracketPillar(0.42, PH, red, { at: [0, BASE, 0], xs: xs.slice(0, 2), zs: [HZ - 0.2], reach: 0.95, capH: 0.55, low: true });
      const cx = s * (PW / 2 + BAY);
      for (const z of [FZ - 0.25, HZ - 0.2]) b.box(BAY * 2, BEAM, 0.42, light, { at: [cx, BASE + PH, z] });
      b.box(0.4, BEAM, HD - 1, light, { at: [cx, BASE + PH, HZ] });
      // roof slab; the right-hand wing is left open when the inside is shown
      if (s < 0 || !b.cutaway) b.box(BAY * 2, 0.3, HD - 0.24, tint(buff, -0.04), { at: [cx, ROOF, HZ] });
      // the eave, its brackets no taller than the beam behind them
      b.chhajja(BAY * 2 + 0.2, 1.35, light, { at: [cx + s * 0.1, ROOF + 0.05, FZ], spacing: 1.35, bracketH: BEAM });
      // parapet of merlons along the front and end
      b.box(BAY * 2, 0.35, 0.4, red, { at: [cx, ROOF + 0.3, FZ - 0.2] });
      b.kangura(BAY * 2, 0.55, red, { at: [cx, ROOF + 0.65, FZ - 0.2], spacing: 0.8 });
      b.box(0.4, 0.75, HD - 0.4, red, { at: [s * (HW - 0.2), ROOF + 0.3, HZ - 0.2] });
      // the row of small kiosks standing on it
      for (const x of [PW / 2 + 1.0, PW / 2 + BAY, HW - 0.7]) {
        b.box(1.25, 1.0, 1.25, red, { at: [s * x, ROOF + 0.3, FZ - 0.66] });
        kiosk(b, 0.6, 1.95, [s * x, ROOF + 1.3, FZ - 0.66], { sides: 4, stone: light, dome: white });
      }
    });
    b.box(HW * 2, 0.75, 0.4, red, { at: [0, ROOF, HZ - HD / 2 + 0.2] });

    // ---- ARCUATE: the domed bay behind the portal
    b.box(PW, 2.0, HD - 1.4, red, { at: [0, ROOF, HZ - 0.4] });
    b.box(PW + 0.2, 0.18, HD - 1.2, light, { at: [0, ROOF + 2.0, HZ - 0.4] });
    b.indoDome(3.0, white, { at: [0, ROOF + 2.18, HZ - 0.4], profile: 'pointed', rise: 0.98, drum: { h: 0.95, sides: 16, color: light }, band: buff, lotus: buff, finial: 'kalash', finialColor: buff, segs: 18, rows: 7 });
    // walls between that bay and the wings
    b.sym((s) => b.box(0.5, wh, 3.0, red, { at: [s * (PW / 2 - 0.2), BASE, HZ - HD / 2 + 2.2] }));

    // the portal, standing forward so that its niche ends in front of the hall
    b.pishtaq(PW, 9.3, 2.5, red, {
      at: [0, BASE, FZ + 0.15], shape: 'four-centred', open: 4.4, openH: 7.2, recess: 1.7,
      door: { w: 1.7, h: 3.0, through: true }, window: false,
      band: buff, spandrel: light, surround: buff, boss: white, inside: light, shafts: light,
    });
    flat(b, strokes(0, BASE + 8.42, 6.2, 0.55), P.sikriRedDark, { at: [0, 0, FZ + 1.4], z: 0.09 });
    b.kangura(PW, 0.7, red, { at: [0, BASE + 9.3, FZ + 1.1], spacing: 0.92 });
    b.sym((s) => kiosk(b, 0.62, 2.0, [s * (PW / 2 - 0.75), BASE + 9.3, FZ - 0.25], { sides: 4, stone: light, dome: white }));
    b.sym((s) => b.collider(2.6, 2.5, { at: [s * (PW / 2 - 1.3), 0, FZ + 0.15] }));

    // ---- the prayer wall inside, and its projection behind
    const zq = HZ - HD / 2 + 0.7;
    b.archway(2.6, 3.7, buff, { at: [0, BASE, zq + 0.12], t: 0.24, open: 1.4, openH: 2.9, shape: 'four-centred', blind: shade, frame: light });
    for (const x of [-9.5, -5.7, 5.7, 9.5]) b.archway(1.9, 3.0, light, { at: [x, BASE, zq + 0.1], t: 0.2, open: 1.1, openH: 2.3, shape: 'four-centred', blind: shade });
    b.stairs(0.9, 1.2, 1.7, 5, buff, { at: [1.95, BASE, zq + 0.95] });
    b.box(3.4, wh + 0.5, 0.6, light, { at: [0, BASE, HZ - HD / 2 - 0.25] });

    // ---- the court wall, with an arched gate and a kiosk at each front corner
    const cw = 2.4;
    b.sym((s) => {
      const len = z1 - 0.3 - FZ;
      // the short wall that joins the hall to the court wall
      b.box(X - 0.4 - HW, cw, 0.5, red, { at: [s * (HW + X - 0.4) / 2, BASE, FZ + 0.25] });
      b.box(X - 0.4 - HW, 0.14, 0.7, light, { at: [s * (HW + X - 0.4) / 2, BASE + cw, FZ + 0.25] });
      b.collider(X - 0.4 - HW, 0.5, { at: [s * (HW + X - 0.4) / 2, 0, FZ + 0.25] });
      flat(b, [archOutline(s * 13.5, 0.35, 1.7, 1.8)], light, { at: [0, BASE, FZ + 0.5] });
      b.box(0.5, cw, len, red, { at: [s * (X - 0.4), BASE, FZ + len / 2] });
      b.collider(0.5, len, { at: [s * (X - 0.4), 0, FZ + len / 2] });
      b.box(0.7, 0.14, len, light, { at: [s * (X - 0.4), BASE + cw, FZ + len / 2] });
      b.box(X - 2.6, cw, 0.5, red, { at: [s * (X / 2 + 1.1), BASE, z1 - 0.45] });
      b.collider(X - 2.6, 0.5, { at: [s * (X / 2 + 1.1), 0, z1 - 0.45] });
      b.box(X - 2.6, 0.14, 0.7, light, { at: [s * (X / 2 + 1.1), BASE + cw, z1 - 0.45] });
      flat(b, [4.4, 6.9, 9.4, 11.9].map((x) => archOutline(s * x, 0.35, 1.7, 1.8)), light, { at: [0, BASE, z1 - 0.2] });
      b.cyl(0.95, cw + 0.4, red, { at: [s * (X - 0.55), BASE, z1 - 0.6], segs: 8, rotY: Math.PI / 8 });
      kiosk(b, 0.85, 2.5, [s * (X - 0.55), BASE + cw + 0.4, z1 - 0.6], { sides: 6, stone: light, dome: white });
    });
    b.archway(5.0, 5.2, red, { at: [0, BASE, z1 - 0.6], t: 1.5, open: 2.3, openH: 3.8, shape: 'four-centred', frame: light, spandrel: light, surround: buff, both: true });
    b.kangura(5.0, 0.55, red, { at: [0, BASE + 5.2, z1 - 0.1], spacing: 0.8 });
    flat(b, strokes(0, 4.45, 3.9, 0.42), buff, { at: [0, BASE, z1 + 0.15] });
    b.sym((s) => b.collider(1.35, 1.5, { at: [s * 1.83, 0, z1 - 0.6] }));
    climb(b, 3.6, BASE, z1, z1 + 2.8, 8, tint(buff, -0.05));

    // ---- the pool in the court, a neem for shade beside it
    pool(b, 5.4, 5.4, [0, BASE, 2.2], light);
    neem(b, 7, [10.4, BASE, 6.4], { detail: 0, seed: 4 });
    b.box(2.2, 0.35, 2.2, buff, { at: [10.4, BASE, 6.4] });
    // a well outside
    b.cyl(1.0, 0.75, P.lakhauri, { at: [-12.2, 0, 18.4], segs: 10 });
    b.cyl(0.74, 0.04, P.water, { at: [-12.2, 0.72, 18.4], segs: 10, ...STILL });

    oilLamp(b, [1.9, BASE + 1.7, z1 + 0.2], 3.4, 0);
    oilLamp(b, [0.95, BASE + 1.8, zq + 0.35], 3.4, BASE);
    b.sym((s) => oilLamp(b, [s * 7.7, BASE + 0.05, FZ - 0.9], 2.6, BASE));
  },
};
