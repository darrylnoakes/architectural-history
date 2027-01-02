import { P, charpoy, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { acUnit, arches, blackTank, dish, hearth, kiosk, merlons, voids, well } from './shared';

/*
 * Three storeys round a court, wall to wall between its neighbours: the carved front at +Z, the lane
 * side walls blank, a yard with a second gate behind. The galleries are one arcade a storey on each
 * side of the court.
 */
const X = 11, ZF = 13, ZB = -12; // the block
const CX = 5.6, CZF = 5.4, CZB = -6.4; // the court, inside the arcades
const GAL = 1.7; // depth of the galleries
const PL = 0.9;
const ST = 3.6;
const TOP = PL + 3 * ST;
const CZ = (CZF + CZB) / 2;

/** A stone balcony: a floor on brackets, slender posts, a cusped front and a curved cap. */
function balcony(b: Builder, x: number, y: number, stone: number, light: number, dark: number): void {
  b.group({ at: [x, y, ZF] }, () => {
    const w = 2.3, d = 1.0;
    for (const s of [-0.9, 0, 0.9]) {
      b.box(0.2, 0.3, 0.75, stone, { at: [s, -0.3, 0.37] });
      b.box(0.18, 0.3, 0.4, stone, { at: [s, -0.6, 0.2] });
    }
    b.box(w + 0.2, 0.16, d + 0.1, light, { at: [0, 0, d / 2] });
    voids(b, dark, [[0, 0.16, 1.2, 2.05]], { at: [0, 0, 0.02] });
    b.jali(w, 0.7, light, { at: [0, 0.16, d - 0.02], facing: '+z', pattern: 'diagonal', backing: tint(stone, -0.18), border: 0.08 });
    b.sym((s) => {
      b.box(0.1, 0.7, d, light, { at: [s * (w / 2 - 0.05), 0.16, d / 2] });
      b.box(0.14, 2.1, 0.14, light, { at: [s * (w / 2 - 0.08), 0.16, d - 0.1] });
    });
    arches(b, w, 0.75, 3, light, { at: [0, 1.62, d - 0.1], open: 0.62, openH: 0.55, t: 0.12, shape: 'point' });
    b.banglaRoof(w + 0.1, d + 0.2, 0.5, stone, { at: [0, 2.35, d / 2], overhang: 0.22, finials: 0, segs: 6, thick: 0.1 });
  });
}

export const dharamshala: BuildingDef = {
  id: 'dharamshala',
  name: 'Merchant’s dharamshala',
  style: 'Braj carved stone, nineteenth century',
  date: 'c. 1850',
  summary:
    'A rest house for pilgrims, built by a rich merchant as a gift that earned religious merit and a public name. Behind a front of carved buff sandstone, three storeys of arcaded galleries and some forty bare rooms look into a court with a well, hearths and a shrine. ' +
    'Lodging was free, commonly for up to three days, and pilgrims brought bedding and pots and cooked for themselves. Many such houses took only people of the giver’s own community, or shut out the castes treated as untouchable. ' +
    'Pilgrims came by the thousand, and more after the railway arrived in 1875. The district gazetteer of 1911 lists two dharamshalas of the merchants of Hathras and Mathura, finished in 1901 and 1904 at some 60,000 and 70,000 rupees.',
  materials: ['carved buff sandstone', 'thin lakhauri brick', 'lime plaster', 'stone slab floors', 'teak doors'],
  lookFor: [
    { label: 'Cusped gateway', note: 'A wide arch with a scalloped edge, tall enough for a bullock cart. The manager’s desk stood just inside, with the register of names, villages and castes.', at: [0, 4.9, ZF + 0.6] },
    { label: 'Stone balconies', note: 'Small balconies on brackets with pierced parapets and a drooping Bengal roof, the pride of Mathura’s carvers in the 1800s.', at: [-6.9, PL + ST + 2.3, ZF + 1.1] },
    { label: 'Arcaded galleries', note: 'Three storeys of galleries lead to the rooms. A room had a door, a niche for a lamp and nothing else.', at: [-CX, PL + ST + 2.6, -1] },
    { label: 'Well', note: 'Drinking water from a pot on a rope. Who might draw from which well was a matter of caste.', at: [2.4, 2.6, -2.6] },
    { label: 'Shrine', note: 'A small shrine in the court with a ribbed spire, tended by a paid priest.', at: [-2.8, 4.1, -3.9] },
    { label: 'Cooking hearths', note: 'Each family made up its own fire along the wall of the court, apart from the others.', at: [4.7, 1.6, 3.2] },
  ],
  modelledOn: 'Generic: the carved fronts of the merchants’ houses and temples of Mathura of the 1830s to 1870s. No one dharamshala is copied.',
  revisions: [
    { year: 1930, note: 'Iron railings now guard the galleries, a block of latrines stands in the back yard, and electric lamps hang in the court.' },
    { year: 2005, note: 'Half the rooms have been tiled and given bathrooms and air-conditioning, and are let by the day through a trust. The rest are still cheap, and full at the festivals.' },
  ],
  build(b) {
    const y1930 = b.since(1930), y2005 = b.since(2005);
    const stone = b.pick([P.buffSandstone, mix(P.buffSandstone, P.dholpurBeige, 0.5), tint(P.buffSandstone, -0.03)]);
    const light = tint(stone, 0.05);
    const red = P.sikriRed;
    const plaster = b.pick([P.limewashOld, mix(P.limewashOld, P.pwdYellow, 0.18), mix(P.limewashOld, P.lakhauri, 0.12)]);
    const dark = tint(P.oakDark, -0.08);

    // ---- the four ranges, storey by storey: solid behind, the gallery open to the court
    b.box(X * 2 + 0.4, PL, ZF - ZB + 0.4, P.ghatStone, { at: [0, 0, (ZF + ZB) / 2] });
    const rx = CX + GAL, rzf = CZF + GAL, rzb = CZB - GAL;
    const GATE = 1.7; // half the width of the passage
    for (let k = 0; k < 3; k++) {
      const y = PL + k * ST;
      b.sym((s) => b.box(X - rx, ST, ZF - ZB, plaster, { at: [s * (X + rx) / 2, y, (ZF + ZB) / 2] }));
      b.box(rx * 2, ST, rzb - ZB, plaster, { at: [0, y, (ZB + rzb) / 2] });
      if (k) b.box(rx * 2, ST, ZF - rzf, plaster, { at: [0, y, (ZF + rzf) / 2] });
      else b.sym((s) => b.box(rx - GATE, ST, ZF - rzf, plaster, { at: [s * (rx + GATE) / 2, y, (ZF + rzf) / 2] }));
      // the gallery's floor (the roof of the one below) all round
      const fy = y + ST - 0.25;
      b.sym((s) => b.box(GAL + 0.1, 0.25, rzf - rzb, light, { at: [s * (CX + GAL / 2 - 0.05), fy, (rzf + rzb) / 2] }));
      b.box(CX * 2, 0.25, GAL + 0.1, light, { at: [0, fy, CZF + GAL / 2 - 0.05] });
      b.box(CX * 2, 0.25, GAL + 0.1, light, { at: [0, fy, CZB - GAL / 2 + 0.05] });
      // arcades
      const shape = k === 0 ? 'cusp' : 'point';
      const ah = ST - 0.25;
      const L = CZF - CZB;
      b.sym((s) => arches(b, L, ah, 5, stone, { at: [s * (CX + 0.12), y, CZ], rotY: Math.PI / 2, open: L / 5 - 0.45, openH: 2.8, t: 0.26, shape }));
      arches(b, CX * 2 + 0.5, ah, 4, stone, { at: [0, y, CZB - 0.12], open: (CX * 2) / 4 - 0.45, openH: 2.8, t: 0.26, shape });
      arches(b, CX * 2 + 0.5, ah, 3, stone, { at: [0, y, CZF + 0.12], open: 2.9, openH: 2.95, t: 0.26, shape });
      // doors of the rooms
      b.sym((s) => voids(b, dark, spread(5, -4.7, 4.7).map((z) => [z, 0, 0.95, 1.95]), { at: [s * rx, y, CZ], rotY: s > 0 ? -Math.PI / 2 : Math.PI / 2, square: true }));
      voids(b, dark, spread(4, -4.2, 4.2).map((x) => [x, 0, 0.95, 1.95]), { at: [0, y, rzb], square: true });
      if (k) voids(b, dark, [-3.6, 0, 3.6].map((x) => [x, 0, 0.95, 1.95]), { at: [0, y, rzf], rotY: Math.PI, square: true });
      // parapets of the upper galleries: low stone, or iron rails above it after 1930
      if (k) {
        const rail = (len: number, at: [number, number, number], rotY: number) => {
          b.box(len, 0.4, 0.12, light, { at, rotY });
          if (y1930) {
            for (const h of [0.6, 0.98]) b.box(len, 0.05, 0.05, P.castIron, { at: [at[0], at[1] + h, at[2]], rotY, jitter: false });
            b.group({ at: [at[0], at[1] + 0.4, at[2]], rotY }, () => {
              for (const x of spread(Math.round(len / 0.95), -len / 2, len / 2)) b.box(0.035, 0.6, 0.035, P.castIron, { at: [x, 0, 0], jitter: false });
            });
          }
        };
        b.sym((s) => rail(L, [s * (CX + 0.12), y, CZ], Math.PI / 2));
        rail(CX * 2, [0, y, CZB - 0.12], 0);
        rail(CX * 2, [0, y, CZF + 0.12], 0);
      }
    }
    // an eave over the top arcade
    b.sym((s) => b.beam([s * (CX + 0.05), TOP - 0.22, CZ], [s * (CX - 0.85), TOP - 0.5, CZ], CZF - CZB, 0.08, red));
    b.beam([0, TOP - 0.22, CZB - 0.05], [0, TOP - 0.5, CZB + 0.85], CX * 2 - 1.6, 0.08, red);
    b.beam([0, TOP - 0.22, CZF + 0.05], [0, TOP - 0.5, CZF - 0.85], CX * 2 - 1.6, 0.08, red);

    // ---- the roof: a terrace with a parapet, a stair head, sleeping cots
    const R = 0.95;
    b.sym((s) => {
      b.box(0.3, R, ZF - ZB, plaster, { at: [s * (X - 0.15), TOP, (ZF + ZB) / 2] });
      b.box(0.16, 0.6, CZF - CZB + 0.4, light, { at: [s * (CX + 0.12), TOP, CZ] });
    });
    b.box(X * 2 - 0.6, R, 0.3, plaster, { at: [0, TOP, ZB + 0.15] });
    for (const z of [CZB - 0.12, CZF + 0.12]) b.box(CX * 2 + 0.3, 0.6, 0.16, light, { at: [0, TOP, z] });
    b.box(3, 2.5, 3.6, plaster, { at: [-8.8, TOP, -8.6] });
    b.box(3.4, 0.2, 4, light, { at: [-8.8, TOP + 2.5, -8.6] });
    voids(b, dark, [[0, 0, 0.95, 1.95]], { at: [-7.3, TOP, -8.6], rotY: Math.PI / 2, square: true });

    b.sym((s) => kiosk(b, 1.9, 2.9, stone, light, [s * (X - 1.4), TOP, ZF - 1.6]));
    for (const [x, z, r] of [[-3, 9.4, 0.1], [-0.6, 9.8, -0.1], [2.2, 9.2, 0.2], [9, -2, 1.5], [9, 1.2, 1.6]] as const) charpoy(b, [x, TOP, z], r);

    // ---- the carved front
    b.sym((s) => b.box(X - 3.2, 0.35, 0.3, red, { at: [s * (X + 3.2) / 2, PL, ZF + 0.1] }));
    b.sym((s) => {
      b.box(X - 3.0, 3 * ST, 0.25, stone, { at: [s * (X + 3.0) / 2, PL, ZF - 0.02] });
      for (const x of [3.4, X - 0.35]) b.box(0.55, 3 * ST, 0.42, light, { at: [s * x, PL, ZF + 0.02] });
      // ground-floor niches, one blind arch between shafts in each bay
      for (const x of [5.4, 8.5]) {
        b.archway(2.2, 2.9, light, { at: [s * x, PL + 0.35, ZF + 0.16], t: 0.14, open: 1.3, openH: 2.3, shape: 'cusped', cusps: 5, blind: tint(stone, -0.05) });
        voids(b, P.windowDark, [[s * x, PL + 1.5, 0.55, 0.75]], { at: [0, 0, ZF + 0.2], square: true });
      }
      balcony(b, s * 6.9, PL + ST + 0.35, red, light, P.windowDark);
      for (const x of [5.0, 6.9, 8.8]) {
        b.archway(1.6, 2.6, light, { at: [s * x, PL + 2 * ST + 0.35, ZF + 0.14], t: 0.12, open: 0.9, openH: 2.1, shape: 'pointed' });
        voids(b, P.windowDark, [[s * x, PL + 2 * ST + 0.9, 0.8, 1.5]], { at: [0, 0, ZF + 0.12] });
      }
    });
    // the gate: a tall cusped arch through the front, with a window storey over it
    b.archway(6.4, 6.2, stone, { at: [0, PL - 0.9, ZF + 0.1], t: 0.7, open: 3.3, openH: 4.9, shape: 'cusped', frame: light, spandrel: red, boss: light });
    b.box(6.4, PL + ST - 0.1 - 5.0 + 0.6, 0.02, stone, { at: [0, 5.0, ZF - 0.3] });
    b.box(6.4, TOP - 5.3, 0.4, stone, { at: [0, 5.3, ZF - 0.02] });
    arches(b, 5.6, 2.7, 5, light, { at: [0, PL + 2 * ST + 0.3, ZF + 0.2], open: 0.8, openH: 2.1, t: 0.16, shape: 'cusp' });
    voids(b, P.windowDark, spread(5, -2.24, 2.24).map((x) => [x, 0, 0.8, 2.0]), { at: [0, PL + 2 * ST + 0.3, ZF + 0.18] });
    for (const y of [PL + ST - 0.05, PL + 2 * ST - 0.05]) b.sym((s) => b.box(X - 3.2, 0.24, 0.5, light, { at: [s * (X + 3.2) / 2, y, ZF + 0.08] }));
    b.box(6.6, 0.24, 0.55, light, { at: [0, PL + 2 * ST - 0.05, ZF + 0.08] });
    b.chhajja(X * 2, 0.95, light, { at: [0, TOP - 0.1, ZF + 0.1], facing: '+z', spacing: 1.55, bracketH: 0.55 });
    b.box(X * 2, 0.7, 0.32, stone, { at: [0, TOP, ZF - 0.06] });
    merlons(b, X * 2, light, { at: [0, TOP + 0.7, ZF - 0.06], w: 0.62, h: 0.6, t: 0.2, spacing: 0.74 });
    // the giver's inscription: strokes on a marble tablet
    b.box(1.9, 0.75, 0.1, P.makranaAged, { at: [0, 6.45, ZF + 0.2], jitter: false });
    for (const y of [6.6, 6.78, 6.96]) b.box(1.5, 0.06, 0.03, P.sikriRedDark, { at: [0, y, ZF + 0.26], jitter: false });
    // steps, the raised seats either side of the door, the passage and the desk
    b.stairs(3.6, PL, 1.4, 5, P.ghatStone, { at: [0, 0, ZF + 1.1] });
    b.sym((s) => b.box(1.6, 0.75, 0.95, P.ghatStone, { at: [s * 2.9, 0, ZF + 0.7] }));
    b.box(GATE * 2, 0.04, ZF - rzf + 0.4, P.ghatStone, { at: [0, PL, (ZF + rzf) / 2], jitter: false });
    b.box(1.1, 0.55, 0.6, P.oak, { at: [-1.05, PL, 9.2] });
    b.sym((s) => b.box(0.12, 3.6, 1.55, P.oakDark, { at: [s * 1.6, PL, ZF - 1.2] }));

    // ---- the lane sides are blank but for ventilators; the back has a door to the yard
    b.sym((s) => voids(b, P.windowDark, [0, 1, 2].flatMap((k) => spread(5, -9, 9).map((z) => [z, PL + k * ST + 2.3, 0.45, 0.5] as [number, number, number, number])), { at: [s * X, 0, 0.5], rotY: (s * Math.PI) / 2, square: true }));
    voids(b, P.windowDark, [0, 1, 2].flatMap((k) => spread(5, -8.6, 8.6).map((x) => [x, PL + k * ST + 1.5, 0.7, 1.1] as [number, number, number, number])), { at: [0, 0, ZB], rotY: Math.PI, square: true });
    b.panel(1.2, 2.1, P.oakDark, { at: [2.2, PL, ZB], facing: '-z' });
    b.box(1.8, PL, 1.0, P.ghatStone, { at: [2.2, 0, ZB - 0.6] });
    // the yard wall
    b.box(X * 2, 2, 0.3, P.lakhauri, { at: [0, 0, -17.6] });
    b.sym((s) => b.box(0.3, 2, 5.5, P.lakhauri, { at: [s * (X - 0.15), 0, -14.85] }));
    b.box(X * 2 - 0.6, 0.04, 5.3, P.dungFloor, { at: [0, 0, -14.9], jitter: false });

    // ---- the court
    b.box(CX * 2, 0.04, CZF - CZB, y2005 ? P.kotaStone : P.ghatStone, { at: [0, PL, CZ], jitter: false });
    well(b, [2.4, PL, -2.6], 0.8, light, { kerb: 0.65, frame: red });
    b.loose(() => {
      b.sphere(0.17, P.kalashGold, { at: [2.4, PL + 1.2, -2.6], segs: 6 }); // the brass pot
    });
    b.group({ at: [-2.8, PL, -3.9] }, () => {
      b.box(1.7, 0.4, 1.7, red);
      b.box(1.25, 1.5, 1.25, P.chunam, { at: [0, 0.4, 0] });
      voids(b, dark, [[0, 0.4, 0.6, 1.1]], { at: [0, 0, 0.64] });
      b.box(1.5, 0.12, 1.5, light, { at: [0, 1.9, 0] });
      b.lathe([[0.72, 0], [0.7, 0.4], [0.56, 0.9], [0.28, 1.35], [0.3, 1.5], [0.06, 1.62], [0.1, 1.72], [0, 2.0]], P.chunam, { at: [0, 2.0, 0], segs: 8, rotY: Math.PI / 8 });
      b.box(0.14, 0.12, 0.1, P.windowLit, { at: [0, 0.75, 0.68] });
      b.light([0, 0, 1.2], 2.4, 0xffb060);
    });
    for (const z of [2.4, 3.4, 4.4]) hearth(b, [4.9, PL, z], z !== 3.4);
    b.light([4.4, PL, 3], 2.6, 0xffa050);
    b.box(0.9, 0.9, 0.9, P.ghatStone, { at: [-4.7, PL, 4.5] });
    b.lasting(() => {
      b.blob(0.42, P.leafDark, { at: [-4.7, PL + 1.25, 4.5] }); // the tulsi on its stand
    });

    // ---- lamps: niches with oil, then bulbs
    b.sym((s) => b.box(0.14, 0.2, 0.1, y1930 ? P.white : P.windowLit, { at: [s * 2.35, 2.5, ZF + 0.5], glow: true }));
    b.light([0, 0, ZF + 2.4], y1930 ? 6 : 4, y1930 ? 0xffe2b0 : 0xffb060);
    if (y1930) {
      for (const [x, z] of [[-5.3, -5.9], [5.3, -5.9], [-5.3, 4.9], [5.3, 4.9]] as const) b.sphere(0.15, P.windowLit, { at: [x, PL + ST - 0.5, z], segs: 6 });
      b.light([0, PL, CZ], 6, 0xffe2b0);
      b.box(6.4, 2.7, 2.4, P.limewash, { at: [-6.6, 0, -16.1], jitter: false });
      b.box(6.8, 0.16, 2.8, P.cementRender, { at: [-6.6, 2.7, -16.1], jitter: false });
      voids(b, P.doorGreen, spread(4, -2.3, 2.3).map((x) => [x, 0, 0.8, 1.9]), { at: [-6.6, 0, -14.9], square: true });
      b.box(1.8, 1.1, 1.3, P.giSheet, { at: [7.6, TOP, -9.8], jitter: false });
    }
    if (y2005) {
      for (const k of [1, 2]) for (const x of [-8.6 + 1.2, -4.3 + 1.2, 4.3 + 1.2]) acUnit(b, [x, PL + k * ST + 0.7, ZB], '-z');
      acUnit(b, [-10.1, PL + ST + 1, ZF + 0.2], '+z');
      acUnit(b, [10.1, PL + ST + 1, ZF + 0.2], '+z');
      for (const [x, z] of [[-9, -4], [-9, -2.4], [9, -5], [9, 8.5], [7.4, 8.5]] as const) blackTank(b, [x, TOP, z]);
      dish(b, [8.8, TOP, 4.6], 0.6);
      dish(b, [-8.8, TOP, 9], 0.6);
      b.box(5.0, 0.9, 0.16, P.hoardingYellow, { at: [0, 5.1, ZF + 0.62], jitter: false, glow: true });
      b.box(4.2, 0.24, 0.04, P.sindoor, { at: [0, 5.45, ZF + 0.72], jitter: false });
    }

    b.collider(X * 2, rzb - ZB + 0.2, { at: [0, 0, (ZB + rzb) / 2] });
    b.sym((s) => {
      b.collider(X - rx, ZF - ZB, { at: [s * (X + rx) / 2, 0, 0.5] });
      b.collider(rx - GATE, ZF - rzf, { at: [s * (rx + GATE) / 2, 0, (ZF + rzf) / 2] });
    });
    b.deck(X * 2, ZF - ZB, PL, { at: [0, 0, (ZF + ZB) / 2] });
  },
};
