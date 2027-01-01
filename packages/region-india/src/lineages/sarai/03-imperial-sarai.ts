import { P, bullockCart, cow, mix, neem, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { arches, blackTank, camel, hearth, kiosk, merlons, voids, well } from './shared';

/*
 * The walled inn. All four sides are built by the same code from these lines (distances from the
 * middle of the court): OUT the outer face of the wall, IN its inner face, DOOR the fronts of the
 * rooms, VER the arcade in front of them. The gates are at +Z and -Z, the mosque on the -X side.
 */
const OUT = 41;
const IN = 39.4;
const DOOR = 36.7;
const VER = 34.6;
const WH = 7.4; // wall walk
const CH = 4.3; // terrace over the rooms
const GW = 8; // half the width of a gate block
const BAY = (VER - GW) / 6;

/** A small oriel on brackets, on a face looking to local +Z. */
function oriel(b: Builder, x: number, y: number, z: number, stone: number, dome: number): void {
  b.group({ at: [x, y, z] }, () => {
    b.sym((s) => b.beam([s * 0.75, -0.9, 0.05], [s * 0.75, 0, 0.8], 0.2, 0.24, stone));
    b.box(2.1, 0.2, 1.1, stone, { at: [0, 0, 0.55] });
    b.box(2.0, 0.6, 0.1, tint(stone, 0.05), { at: [0, 0.2, 1.0] });
    b.sym((s) => {
      b.box(0.1, 0.6, 0.9, tint(stone, 0.05), { at: [s * 0.95, 0.2, 0.5] });
      b.box(0.18, 1.75, 0.18, stone, { at: [s * 0.9, 0.2, 0.95] });
    });
    b.box(1.5, 1.7, 0.05, tint(P.sikriRedDark, -0.16), { at: [0, 0.2, 0.03] });
    b.pyramid(2.2, 1.2, 0.35, stone, { at: [0, 2.05, 0.6], overhang: 0.25 });
    b.dome(0.62, dome, { at: [0, 2.2, 0.55], segs: 8, squash: 0.9 });
  });
}

/** One gate, its rich face to local +Z, standing across the wall. */
function gate(b: Builder, stone: number, buff: number, main: boolean): void {
  const dark = tint(P.sikriRedDark, -0.1);
  const top = 9.6;
  // two piers of rooms and the storey over the passage
  b.sym((s) => b.box(GW - 2.1, top, 8.2, stone, { at: [s * (GW + 2.1) / 2, 0, 38.3] }));
  b.box(4.2, top - 5.6, 8.2, stone, { at: [0, 5.6, 38.3] });
  // the inner face, plain and heavy
  b.archway(5.4, 7.2, tint(stone, -0.02), { at: [0, 0, 34.1], t: 0.6, open: 3.6, openH: 5.4, shape: 'pointed', facing: '-z' });
  b.sym((s) => {
    voids(b, dark, [[s * 5.2, 5.6, 2.0, 2.4], [s * 5.2, 0, 1.3, 2.2]], { at: [0, 0, 34.2], rotY: Math.PI });
  });
  // the outer face: the framed portal between two bays of niches and balconies
  b.pishtaq(8.2, 12, 2.4, stone, {
    at: [0, 0, 43.5], shape: 'four-centred', open: 5.2, openH: 9.6, recess: 1.3, recessForm: 'flat',
    door: { w: 3.5, h: 5.0, through: true }, window: false, spandrel: buff, surround: buff, inside: tint(stone, 0.04), band: buff, boss: P.makranaAged,
  });
  // a row of small windows over the door, inside the great arch
  voids(b, dark, [-1, 0, 1].map((x) => [x * 1.1, 6.0, 0.6, 1.2]), { at: [0, 0, 43.42] });
  b.sym((s) => {
    const x = s * 6.05;
    b.box(3.7, 0.22, 0.14, buff, { at: [x, 4.9, 42.45] });
    b.box(3.7, 0.22, 0.14, buff, { at: [x, 9.1, 42.45] });
    b.panel(2.6, 4.0, buff, { at: [x, 0.6, 42.4], facing: '+z', depth: 0.05 });
    voids(b, dark, [[x, 0.6, 2.0, 3.6]], { at: [0, 0, 42.45] });
    oriel(b, x, 6.0, 42.4, main ? buff : stone, P.chunam);
  });
  merlons(b, 8.2, stone, { at: [0, 12, 44.4], w: 0.8, h: 0.8, t: 0.3, spacing: 1.02 });
  b.sym((s) => {
    merlons(b, 3.8, stone, { at: [s * 6.05, top, 42.2], w: 0.8, h: 0.8, t: 0.3, spacing: 0.95 });
    merlons(b, 8.2, stone, { at: [s * (GW - 0.2), top, 38.3], rotY: Math.PI / 2, w: 1.1, h: 0.8, t: 0.3, spacing: 1.64 });
    b.box(2.9, 0.5, 2.9, stone, { at: [s * 6.1, top, 40.4] });
    kiosk(b, 2.5, 4.2, stone, P.chunam, [s * 6.1, top + 0.5, 40.4]);
    if (main) kiosk(b, 1.7, 2.9, stone, P.chunam, [s * 6.4, top, 35.6]);
  });
  // the timber doors, folded back in the passage, studded
  b.sym((s) => b.box(0.14, 4.0, 1.7, P.oakDark, { at: [s * 1.95, 0, 41.2] }));
}

/** A house of the village that filled the court: mud or brick, later concrete. */
function dwelling(b: Builder, x: number, z: number, w: number, d: number, face: 1 | -1, modern: number): void {
  b.group({ at: [x, 0, z], rotY: face > 0 ? Math.PI / 2 : -Math.PI / 2 }, () => {
    if (!modern) {
      b.box(w, 2.9, d, P.gobarPlaster, { jitter: false });
      b.box(w + 0.16, 0.3, d + 0.16, P.mudWall, { at: [0, 2.9, 0], jitter: false });
      b.panel(1.0, 1.9, P.oakDark, { at: [-w * 0.2, 0, d / 2], facing: '+z' });
      return;
    }
    const h = modern * 3;
    const col = [P.distemperPink, P.distemperBlue, P.distemperGreen, P.cementPatch][(Math.abs(Math.round(x * 3 + z)) + modern) % 4]!;
    b.box(w, h, d, col, { jitter: false });
    b.box(w + 0.5, 0.18, d + 0.7, P.rccGrey, { at: [0, h - 0.16, 0.1], jitter: false });
    if (modern > 1) b.box(w - 0.2, 0.9, 0.9, P.rccGrey, { at: [0, 3, d / 2 + 0.4], jitter: false });
    for (let k = 0; k < modern; k++) {
      b.panel(1.0, 2.0, P.doorBlue, { at: [-w * 0.22, k * 3, d / 2], facing: '+z' });
      b.panel(1.1, 1.1, P.windowDark, { at: [w * 0.24, k * 3 + 1, d / 2], facing: '+z' });
    }
    b.box(w * 0.4, 2.2, d * 0.35, P.rccGrey, { at: [w * 0.2, h, -d * 0.25], jitter: false });
    blackTank(b, [-w * 0.25, h, -d * 0.2]);
  });
}

export const imperialSarai: BuildingDef = {
  id: 'imperial-sarai',
  name: 'Walled inn on the imperial road',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1575',
  summary:
    'A sarai is a walled inn for anyone on the road: merchants, soldiers, pilgrims, and the emperor’s own baggage. The gates were shut at dusk, because the road from Agra to Delhi had robbers; in the next reign a caravan is said to have waited six weeks at Mathura until it was thought strong enough to go on. ' +
    'Round the court run some fifty small vaulted rooms with an arcade before them, and there is a well and a mosque; travellers brought their own bedding and cooked their own food. ' +
    'Sher Shah had such inns built at regular stages in the early 1540s. F. S. Growse, who described the one at Chhata in the 1870s, thought that he could see two dates in its gates: a plain, heavy inner half of Sher Shah’s time and a lighter carved stone front added under Akbar.',
  materials: ['rough local sandstone in lime mortar', 'dressed red and buff sandstone on the gates', 'brick vaults', 'lime plaster', 'studded timber doors'],
  lookFor: [
    { label: 'Framed gate (pishtaq)', note: 'Two tall gates face each other across the court. An arch in a rectangular frame, a form brought from Iran and Central Asia, holds a doorway high enough for a loaded camel.', at: [0, 9.9, 44.9] },
    { label: 'Rooftop kiosks (chhatris)', note: 'Small domed shelters on pillars crown the gates and the corner towers. Growse guessed that the town of Chhata, where they can be seen from far off, was named after them.', at: [6.1, 13.2, 40.4] },
    { label: 'Corner bastion', note: 'An eight-sided tower with merlons, like those of a fort. It was meant for thieves, not for cannon.', at: [-41, 6.5, 43.8] },
    { label: 'Rooms with an arcade', note: 'Each bay is one bare vaulted room for a party of travellers, with its door set back in the shade of a pointed arch. The roof above is a terrace.', at: [-34.3, 3.9, -12] },
    { label: 'Mosque', note: 'A small mosque of three domes stands free in the court. Its back wall, which shows the direction of prayer, is on the west.', at: [-25.2, 5.4, 6] },
    { label: 'Well and ox ramp', note: 'Oxen walk down the slope, hauling a leather bag of water up over a pulley into the trough.', at: [14, 3.0, 8] },
  ],
  modelledOn:
    'The sarai at Chhata, north of Mathura, which still stands: the two gates with kiosks, the battlements and the eight-sided corner towers. Growse gives its walls as 732 by 694 feet (223 by 212 m), so this one is under half as long and wide and the number of rooms is cut to match. The mosque, the well and the mid-wall towers are generic. Its date is argued over: the district gazetteer of 1911 preferred Akbar’s reign, and a recent survey puts the building in 1611 to 1615, under Jahangir.',
  influences: ['arch-and-dome', 'akbari-synthesis'],
  revisions: [
    { year: 1857, note: 'In 1857 landholders in revolt held the sarai at Chhata. The troops that came up in the autumn blew in one of its corner bastions to get in, set the town on fire and shot twenty-two of its leading men.' },
    { year: 1876, note: 'A village now lives inside the walls. In 1876 the magistrate, F. S. Growse, had a broad street laid out from gate to gate, which became the bazaar; the fallen bastion has been built up again, square, and here many of the old arches are closed with mud to make houses, as Growse saw in the sarai at Mathura.' },
    { year: 1990, note: 'Brick and concrete houses of two and three storeys now fill much of the court, with water tanks on their roofs. The walls and gates are a protected monument; people still live in some of the rooms.' },
  ],
  build(b) {
    const rough = mix(P.ghatStone, P.rubble, b.pick([0.45, 0.5, 0.55]));
    const stone = P.sikriRed;
    const buff = P.buffSandstone;
    const plaster = mix(P.limewashOld, P.ghatStone, 0.25);
    const shade = tint(P.mud, -0.12);
    const y1857 = b.since(1857), y1876 = b.since(1876), y1990 = b.since(1990);

    // ---- the court: beaten earth
    b.box(IN * 2, 0.05, IN * 2, mix(P.dungFloor, P.sand, 0.5), { jitter: false });

    // ---- the four sides
    for (let q = 0; q < 4; q++) {
      const gated = q % 2 === 0;
      b.group({ rotY: (q * Math.PI) / 2 }, () => {
        const runs: [number, number, number][] = gated ? [[-GW, -OUT + 1, 6], [GW, OUT - 1, 6]] : [[-OUT + 1, OUT - 1, 14]];
        for (const [x0, x1] of runs) {
          const len = Math.abs(x1 - x0), c = (x0 + x1) / 2;
          // the wall, its outer face battered; profile drawn in (z, y) and run along X
          b.extrude([[IN, 0], [OUT + 0.8, 0], [OUT, WH], [IN, WH]], len, rough, { at: [c, 0, 0], rotY: -Math.PI / 2, });
        }
      });
    }
    // (extrude looks along +Z with x to the right: turned by -90 degrees its x runs along +Z)
    for (let q = 0; q < 4; q++) {
      const gated = q % 2 === 0;
      b.group({ rotY: (q * Math.PI) / 2 }, () => {
        const runs: [number, number, number][] = gated ? [[-VER, -GW, 6], [GW, VER, 6]] : [[-VER, VER, 14]];
        for (const [x0, x1, n] of runs) {
          const len = x1 - x0, c = (x0 + x1) / 2;
          const wl = gated ? OUT - 4 - GW : (OUT - 4) * 2;
          const wc = gated ? Math.sign(c) * (GW + wl / 2) : 0;
          merlons(b, wl, rough, { at: [wc, WH, OUT - 0.25], spacing: 2.6, w: 1.6 });
          b.box(wl, 0.2, 0.16, tint(rough, 0.06), { at: [wc, WH - 0.35, OUT + 0.06] });
          // rooms, veranda and the terrace over both
          b.box(len, CH - 0.3, IN - DOOR, plaster, { at: [c, 0, (IN + DOOR) / 2] });
          b.box(len, 0.3, IN - VER + 0.25, tint(plaster, 0.03), { at: [c, CH - 0.3, (IN + VER) / 2 - 0.12] });
          b.box(len, 0.45, 0.25, plaster, { at: [c, CH, VER - 0.05] });
          b.box(len, 0.14, IN - VER, P.lakhauri, { at: [c, 0, (IN + VER) / 2] });
          const w = len / n;
          arches(b, len, CH - 0.3, n, plaster, { at: [c, 0, VER + 0.1], open: w * 0.72, openH: 3.35, t: 0.55 });
          voids(b, shade, spread(n, x0 + w / 2, x1 - w / 2).map((x) => [-x, 0.14, 1.05, 2.0]), { at: [0, 0, DOOR], rotY: Math.PI });
        }
        // the corner rooms
        b.box(IN - VER, CH, IN - VER, plaster, { at: [(IN + VER) / 2, 0, (IN + VER) / 2] });
        b.box(IN - VER, 0.05, IN - VER, tint(plaster, 0.03), { at: [(IN + VER) / 2, CH, (IN + VER) / 2] });
      });
    }

    // ---- bastions: four eight-sided at the corners, two plain ones half way along the gateless sides
    for (const [sx, sz] of [[-1, 1], [-1, -1], [1, -1], [1, 1]] as const) {
      const at: [number, number, number] = [sx * (OUT - 0.4), 0, sz * (OUT - 0.4)];
      const struck = sx > 0 && sz > 0;
      if (struck && y1857) {
        if (y1876) {
          b.box(7.4, 8, 7.4, tint(rough, 0.05), { at, jitter: false });
          b.box(7.0, 0.5, 7.0, tint(rough, -0.03), { at: [at[0], 8, at[2]], jitter: false });
          for (let q = 0; q < 4; q++) b.group({ at, rotY: (q * Math.PI) / 2 }, () => merlons(b, 7.2, rough, { at: [0, 8.5, 3.3], spacing: 2.4, w: 1.6, h: 0.9 }));
        } else {
          // the stump and the heap that spilled outward
          b.cyl(4, 2.6, rough, { at, rTop: 2.9, segs: 7, jitter: false });
          for (const [x, z, r] of [[1.6, 2.2, 1.5], [2.8, -0.6, 1.2], [-1.6, 3, 1.3], [0.4, 0.2, 2.1], [-3, -2.6, 1.4], [3, 3, 0.8]] as const)
            b.blob(r, tint(rough, -0.04), { at: [at[0] + x * 0.8, r * 0.3 + (r > 2 ? 2 : 0), at[2] + z * 0.8], detail: 0, stretch: [1, 0.6, 1], jitter: false });
        }
        continue;
      }
      b.cyl(4.0, 8.2, rough, { at, rTop: 3.6, segs: 8, rotY: Math.PI / 8 });
      b.cyl(3.78, 0.25, tint(rough, 0.06), { at: [at[0], 7.7, at[2]], segs: 8, rotY: Math.PI / 8 });
      merlons(b, 0, rough, { at: [at[0], 8.2, at[2]], radius: 3.2, count: 8, w: 1.5, h: 1.1 });
      b.box(3.2, 0.5, 3.2, stone, { at: [at[0], 8.2, at[2]] });
      kiosk(b, 2.9, 4.5, stone, P.chunam, [at[0], 8.7, at[2]]);
    }
    b.sym((s) => {
      b.cyl(3.0, 7.9, rough, { at: [s * OUT, 0, 0], rTop: 2.7, segs: 8, rotY: Math.PI / 8 });
      merlons(b, 0, rough, { at: [s * OUT, 7.9, 0], radius: 2.35, count: 7, w: 1.3, h: 1.0 });
    });

    // ---- the two gates
    gate(b, stone, buff, true);
    b.group({ rotY: Math.PI }, () => gate(b, stone, buff, false));

    // ---- stairs up to the terrace, one in each of two corners
    for (const s of [1, -1]) b.stairs(1.6, CH, 6, 12, plaster, { at: [s * (VER - 1), 0, s * -27.5], rotY: s > 0 ? Math.PI : 0 });

    // ---- the mosque on the west side: prayer wall to -X, court and basin to the east
    b.group({ at: [-28, 0, 6], rotY: Math.PI / 2 }, () => {
      const white = P.chunam;
      b.box(14.6, 0.5, 12.4, P.lakhauri, { at: [0, 0, 3.2] });
      b.box(13, 4.4, 0.7, white, { at: [0, 0.5, -2.5] });
      b.box(2.4, 3.6, 0.7, white, { at: [0, 0.5, -3.1] }); // the back of the prayer niche
      b.sym((s) => b.box(0.7, 4.4, 5.2, white, { at: [s * 6.15, 0.5, 0.1] }));
      b.box(13, 0.3, 5.6, tint(white, -0.03), { at: [0, 4.6, 0] });
      arches(b, 13, 4.4, 3, white, { at: [0, 0.5, 2.5], open: 2.9, openH: 3.7, t: 0.6 });
      b.archway(4.6, 5.3, white, { at: [0, 0.5, 2.75], t: 0.6, open: 3.0, openH: 4.0, frame: stone, spandrel: stone });
      b.box(1.3, 2.4, 0.1, tint(white, -0.18), { at: [0, 0.5, -2.12] });
      merlons(b, 13, white, { at: [0, 4.9, 2.6], w: 0.75, h: 0.55, t: 0.2, spacing: 1.3 });
      b.indoDome(1.95, white, { at: [0, 4.9, -0.2], drum: { h: 0.7, sides: 8 }, segs: 12, rows: 5, lotus: false, finialColor: stone });
      b.sym((s) => b.indoDome(1.45, white, { at: [s * 4.3, 4.9, -0.2], drum: 0.35, segs: 8, rows: 4, lotus: false, finialColor: stone }));
      b.box(3.4, 0.35, 2.4, stone, { at: [0, 0.5, 6.6] });
      b.box(2.9, 0.04, 1.9, P.water, { at: [0, 0.84, 6.6], mat: 'glass' });
      b.box(0.3, 0.14, 0.3, P.windowLit, { at: [0, 3.0, 0.4] });
      b.box(0.03, 1.5, 0.03, P.iron, { at: [0, 3.1, 0.4] });
      b.light([0, 0.5, 2], 4, 0xffb868);
    });

    // ---- the well, on a platform with the ramp the oxen haul down
    b.group({ at: [14, 0, 8] }, () => {
      b.box(5, 1.3, 5, rough, {});
      well(b, [0, 1.3, 0.6], 1.2, stone, { kerb: 0.45, frame: P.oakDark });
      b.shed(2.6, 9, 1.3, tint(P.earth, -0.03), { at: [0, 0, -7], high: '+z' });
      b.box(0.9, 0.6, 3.4, rough, { at: [3.2, 0, 0.6] });
      b.box(0.55, 0.04, 3.0, P.water, { at: [3.2, 0.6, 0.6], mat: 'glass' });
    });
    neem(b, 9, [22, 0, -20], { seed: 2 });
    neem(b, 8, [-17, 0, -24], { seed: 4 });
    neem(b, 8.5, [24, 0, 24], { seed: 7 });

    // ---- who is staying: until the road moved out and the village moved in
    if (!y1876) {
      cow(b, [13.4, 0.6, 3.4], Math.PI);
      cow(b, [14.6, 0.6, 3.4], Math.PI);
      const K = [P.norenIndigo, P.sindoor];
      camel(b, [10, 0, -14], 0.5, { sitting: true, load: K[1] });
      camel(b, [13, 0, -15], 0.4, { sitting: true });
      camel(b, [-3.2, 0, 18], 3.3, { load: K[0] });
      camel(b, [-2.6, 0, 22.5], 3.2, { load: K[1] });
      bullockCart(b, [22, 0, 14], -2.2, { team: false, load: P.saffron });
      for (const [x, z] of [[8, -17], [-9, -20], [27, 17], [-14, 26], [28.5, -8]] as const) {
        hearth(b, [x, 0, z]);
        b.light([x, 0, z], 3.2, 0xffa050);
      }
      // bales, and a cloth stretched on poles
      b.loose(() => {
        for (const [x, z, r] of [[11, -18, 0.2], [12.2, -18.4, 0.7], [-15, -17, 0.1], [25, 11.5, 0.4]] as const) b.box(1.1, 0.7, 0.8, P.cob, { at: [x, 0, z], rotY: r });
      });
      b.group({ at: [-15, 0, 24], rotY: 0.2 }, () => {
        b.loose(() => {
          for (const x of [-2.2, 2.2]) b.box(0.1, 2.6, 0.1, P.oakDark, { at: [x, 0, 0] });
          b.gable(4.8, 4.2, 1.7, P.limewash, { at: [0, 0.9, 0], thick: 0.05, wall: P.limewashOld });
        });
      });
    }

    // ---- the village (1876), then its concrete (1990)
    if (y1876) {
      b.box(5.4, 0.08, VER * 2, y1990 ? P.concreteDark : tint(P.sand, -0.05), { jitter: false });
      b.sym((s) => {
        for (const [k, z] of spread(6, -26, 26).entries()) {
          const tall = y1990 && (k + (s > 0 ? 0 : 1)) % 2 === 0;
          b.box(4, tall ? 6.4 : 3.2, 8.6, tall ? [P.distemperPink, P.distemperGreen, P.distemperBlue][k % 3]! : P.limewashOld, { at: [s * 5.4, 0, z], jitter: false });
          for (const dz of [-2.1, 2.1]) b.panel(3, 2.3, tint(P.oakDark, -0.02), { at: [s * 3.4, 0.4, z + dz], facing: s > 0 ? '-x' : '+x' });
          b.beam([s * 2.85, 2.65, z - 4.1], [s * 2.85, 2.65, z + 4.1], 1.3, 0.08, y1990 ? P.giSheet : P.thatchOld, { jitter: false });
          if (tall) {
            for (const dz of [-2.2, 2.2]) b.panel(1.2, 1.4, P.windowDark, { at: [s * 3.4, 4.1, z + dz], facing: s > 0 ? '-x' : '+x' });
            blackTank(b, [s * 6, 6.4, z + 2.5]);
          }
        }
      });
      const houses: [number, number, number, number, 1 | -1, number][] = [
        [14, -28, 8, 5, -1, 2], [21, -29, 7, 5, 1, 0], [28, -21, 7, 6, -1, 3], [13, -16, 8, 6, -1, 0], [15, -5.5, 5, 6, 1, 2],
        [27, -8, 8, 6, -1, 2], [28, 3, 7, 6, -1, 0], [14, 19, 8, 6, 1, 3], [15, 29, 8, 6, -1, 2], [28, 14, 7, 6, -1, 2],
        [-14, -12, 7, 6, 1, 2], [-28, -14, 8, 6, 1, 3], [-27, -24, 7, 6, 1, 2], [-14, 24, 8, 6, 1, 2], [-27, 24, 8, 6, 1, 0],
      ];
      for (const [x, z, w, d, f, m] of houses) dwelling(b, x, z, w, d, f, y1990 ? m : 0);
      // arches closed with mud, a door left in some
      for (let q = 0; q < 4; q++)
        b.group({ rotY: (q * Math.PI) / 2 }, () => {
          const xs = q % 2 ? spread(14, -VER + VER / 14, VER - VER / 14) : [-1, 1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => s * (GW + BAY * (i + 0.5))));
          for (const [i, x] of xs.entries()) {
            if ((i * 7 + q * 3) % 5 < 2) continue;
            b.box(3.7, 2.5 + (i % 2) * 0.5, 0.25, y1990 && i % 3 ? P.rajBrick : P.mudWall, { at: [x, 0.1, VER + 0.12], jitter: false });
            if (i % 2) b.panel(0.95, 1.9, P.oakDark, { at: [x, 0.1, VER], facing: '-z' });
          }
        });
    }

    // torches at the two gates, and what can be walked on or into
    for (const s of [1, -1]) {
      b.sym((k) => b.box(0.18, 0.35, 0.18, P.windowLit, { at: [k * 2.2, 3.1, s * 44.85] }));
      b.light([0, 0, s * 46], 6, 0xffb060);
      b.light([0, 0, s * 31], 4, 0xffb060);
    }
    b.sym((s) => {
      b.collider(IN - DOOR + 2.4, OUT * 2, { at: [s * 38.9, 0, 0] });
      for (const z of [1, -1]) {
        b.collider(OUT - 2, 4.6, { at: [s * (OUT / 2 + 1.1), 0, z * 38.9] });
        b.collider(GW - 2.1, 10, { at: [s * 5, 0, z * 39.4] });
      }
    });
    b.collider(3.5, 13, { at: [-29.4, 0, 6] });
    b.collider(5, 5, { at: [14, 0, 8] });
  },
};
