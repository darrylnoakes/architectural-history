import { P, ghatRun, lamp, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { boat, boxes, kiosk, pot, sheet, umbrella, type Bx } from './shared';

/*
 * Stands alone, 60 x 30, on the river bank: the river is at +z and its water at y = -1.2.
 *
 * THE BANK. The land's own bank is level up to 26.5 m from the river's centre line and 2.4 m down at 22.2 m
 * (a smooth curve, see `Land.natural`). The model wants the level edge at z = BANK (2), so the river's centre
 * line is at local z = 28.5. The terrace and steps are masonry standing on that slope: the steps begin
 * 2 m beyond the level edge and are everywhere above the ground, and every outer face goes down to
 * y = -2.6, below the river bed. In the town nothing is dug.
 *
 * Shown on its own (or selected) there is no river, so then, and only then (`b.cutaway`), the model digs a
 * copy of the bank and lays its own water, 6 cm below the river's so that the two never fight.
 */
const BANK = 2, TOPZ = 4, TOP = 0.06;
const STEP = { riser: 0.18, tread: 0.38, every: 5, landing: 1.7 };
const DROP = 2.16;
const RUN = ghatRun(DROP, STEP);
const BZ = TOPZ + RUN * 0.55;
const BURJ = [-23, -8.5, 8.5, 23];

export const riverGhat: BuildingDef = {
  id: 'river-ghat',
  name: 'Bathing steps on the river (ghat)',
  style: 'Mughal, with later gifts',
  date: 'c. 1610',
  summary:
    'The town meets its river on stone steps, broad enough for hundreds to bathe at once and reaching below the lowest water. Eight-sided bastions stiffen them against the flood and carry kiosks for shade. ' +
    'At the most sacred landing, where Krishna is said to have rested after killing the tyrant Kansa, priests sit under straw umbrellas on wooden platforms, and at dusk lamps are swung before the river. ' +
    'In the 1870s Growse found the water here swarming with huge turtles, which nearly every visitor fed.',
  materials: ['red sandstone', 'brick', 'lime plaster', 'marble, from the 1700s'],
  modelledOn:
    'Vishram Ghat at Mathura, the middle one of the traditional row of twenty-four. Growse describes its small open court with marble arches facing the water, and buildings put up round it over a century and a half by princely families. The arrangement here is simplified and its first state is a reconstruction.',
  influences: ['akbari-synthesis'],
  revisions: [
    { year: 1790, note: 'In the 1700s princes paid for new work at the ghat: a row of marble arches facing the water, more kiosks, and a gateway of the kind from which a raja was weighed against gold or grain to be given away.' },
    { year: 1925, note: 'About 1925 the municipality added changing rooms for women, iron rails to hold in the current, and electric lamps.' },
    { year: 2018, note: 'By the 2010s this ghat has new red stone, steel railings and floodlights. Pumping stations catch part of the town’s sewage, but some drains still run into the river. Official tests find the water unfit for bathing; pilgrims bathe in it all the same.' },
  ],
  lookFor: [
    { label: 'Steps', note: 'Broad treads broken by landings. In the rains the river climbs most of them; in May it leaves a strip of mud below the last.', at: [-14.5, -0.35, 6.4] },
    { label: 'Bastion (burj)', note: 'A solid eight-sided pier that turns the current away from the steps. Its flat top is a platform for a kiosk.', at: [8.5, -0.3, BZ + 2.4] },
    { label: 'Kiosk (chhatri)', note: 'A dome on eight pillars. On a ghat it is simply shade and a seat above the water.', at: [-8.5, 4.4, BZ] },
    { label: 'Arch of the lamps', note: 'The arch marks the middle of the ghat, where each evening a priest swings a many-wicked brass lamp towards the river. Growse, describing the ghat in the 1870s, does not mention the ceremony, and its age in this form is uncertain.', at: [0, 5.2, 1.9] },
    { label: 'Priests’ platforms', note: 'Wooden seats under umbrellas of straw, passed from father to son. The priest minds the bathers’ clothes and keeps books of the families he serves.', at: [15.5, 1.9, 5.4] },
  ],
  build(b) {
    const marble = b.since(1790), town = b.since(1925), fresh = b.since(2018);
    const stone = fresh ? mix(P.claddingRed, P.ghatStone, 0.45) : P.ghatStone;
    const red = P.sikriRed, plaster = P.limewashOld;

    if (b.cutaway) {
      b.dig([[-30, BANK], [30, BANK], [30, 15], [-30, 15]], 2.4, { slope: 4.3, color: P.riverSand, open: [1, 2, 3] });
      sheet(b, [-30, 30, BANK + 1, 15], -1.26, P.water);
    }

    // ---- the terrace: its paving, and the masonry that closes its ends where the bank falls away
    b.box(60, 0.36, TOPZ + 15, tint(stone, 0.05), { at: [0, TOP - 0.36, (TOPZ - 15) / 2], jitter: false });
    b.deck(60, TOPZ + 15, TOP, { at: [0, 0, (TOPZ - 15) / 2] });
    b.sym((s) => b.box(0.5, 2.6, 2.6, stone, { at: [s * 29.75, -2.6, TOPZ - 1.3], jitter: false }));
    b.ghatSteps(60, DROP, { at: [0, TOP, TOPZ], ...STEP, color: stone, water: 1.2 + TOP, burj: BURJ, burjR: 2.1, burjAt: 0.55, burjTop: 0.35, jitter: false });
    for (const x of BURJ) kiosk(b, 3.0, 4.2, red, [x, TOP + 0.35, BZ], { dome: plaster });

    // ---- the houses behind, their backs to the lane
    const house = (x0: number, x1: number, h: number, c: number, seed: number) => {
      const w = x1 - x0, x = (x0 + x1) / 2, z = -12.2, d = 5.4, zf = z + d / 2;
      b.box(w, h, d, c, { at: [x, 0, z] });
      const D: Bx[] = [], S: Bx[] = [], n = Math.round(w / 2.7);
      for (let i = 0; i < n; i++) {
        const u = x0 + ((i + 0.5) * w) / n, door = (i + seed) % 3 === 0;
        S.push([u, door ? 0.06 : 1.0, zf, door ? 1.5 : 1.25, door ? 2.4 : 1.4, 0.14], [u, 4.0, zf, 1.2, 1.6, 0.14], [u, 4.0, z - d / 2, 1.0, 1.3, 0.12]);
        D.push([u, door ? 0.06 : 1.12, zf + 0.03, door ? 1.05 : 0.9, door ? 2.05 : 1.15, 0.14]);
        b.panel(0.85, 1.3, P.windowDark, { at: [u, 4.12, zf + 0.07], facing: '+z', depth: 0.03 });
        b.panel(0.65, 0.95, P.windowDark, { at: [u, 4.15, z - d / 2 - 0.06], facing: '-z', depth: 0.03 });
      }
      D.push([x, 0, z - d / 2, 1.1, 2.0, 0.1]);
      boxes(b, S, tint(red, 0.04));
      boxes(b, D, mix(P.oakDark, P.doorGreen, 0.35));
      b.chhajja(w, 0.75, red, { at: [x, 3.45, zf], spacing: 0 });
      boxes(b, [[x, h, zf - 0.12, w, 0.8, 0.24], [x, h, z - d / 2 + 0.12, w, 0.8, 0.24], [x0 + 0.12, h, z, 0.24, 0.8, d - 0.48], [x1 - 0.12, h, z, 0.24, 0.8, d - 0.48], [x0 + 1.6, h, z - 1.2, 2.4, 2.2, 2.2]], c);
    };
    house(-30, -17.4, 6.4, plaster, 0);
    house(1.6, 13.6, 7.3, tint(plaster, 0.04), 1);
    house(13.8, 22.4, 6.2, mix(plaster, P.ochreWash, 0.3), 2);

    // the gate of the lane that comes down from the town
    b.archway(3.4, 4.4, red, { at: [-0.1, 0, -10.6], t: 0.8, open: 2.1, openH: 3.4, shape: 'four-centred', frame: true, both: true });
    b.kangura(3.4, 0.5, red, { at: [-0.1, 4.4, -10.6], t: 0.4 });

    // ---- the small temple among them
    {
      const x = -9.6, z = -11.6;
      b.box(11.0, 0.7, 6.4, red, { at: [x, 0, z] });
      b.stairs(2.6, 0.64, 1.0, 3, tint(red, 0.04), { at: [x, TOP, z + 3.7] });
      b.box(7.6, 3.6, 4.0, plaster, { at: [x, 0.7, z - 1.0] });
      b.shikhara(2.4, 4.6, plaster, { at: [x, 4.3, z - 1.1], ratha: 1, storeys: 5, amalaka: red, finialColor: red });
      b.panel(1.1, 2.0, P.doorGreen, { at: [x, 0.7, z + 1.0], facing: '+z' });
      b.bracketPillar(0.3, 2.6, red, { at: [x, 0.7, z + 2.6], xs: [-3.4, -1.15, 1.15, 3.4], zs: [0], low: true, reach: 0.6 });
      b.box(7.4, 0.35, 0.4, red, { at: [x, 3.3, z + 2.6] });
      b.box(7.6, 0.25, 1.9, plaster, { at: [x, 3.65, z + 1.95] });
      b.chhajja(7.6, 0.8, red, { at: [x, 3.75, z + 2.88], spacing: 0 });
      b.box(7.6, 0.5, 0.25, plaster, { at: [x, 3.9, z + 2.75] });
      b.collider(11, 5.4, { at: [x, 0, z - 0.5] });
    }

    // ---- priests' platforms under straw umbrellas, water pots
    const wood: Bx[] = [], legs: Bx[] = [];
    for (const [x, z] of [[-26.6, 1.4], [-18.6, 2.2], [-13.4, 1.6], [13.0, 1.8], [15.5, 2.6], [19.0, 1.6], [26.8, 2.2]] as const) {
      wood.push([x, TOP + 0.42, z, 1.9, 0.09, 1.4]);
      for (const i of [-0.8, 0.8]) for (const k of [-0.55, 0.55]) legs.push([x + i, TOP, z + k, 0.11, 0.42, 0.11]);
      umbrella(b, 1.35, 2.5, [x - 0.5, TOP, z - 0.8], fresh ? b.pick([P.saffron, P.tarpBlue, P.marigold]) : P.thatch);
      pot(b, 0.16, [x + 0.6, TOP + 0.51, z + 0.3], P.bronze, 6);
    }
    b.loose(() => boxes(b, wood, P.oakSilver));
    b.loose(() => boxes(b, legs, P.oakDark));
    neem(b, 9.5, [-23.6, 0, -4.4], { seed: 6 });
    b.cyl(1.9, 0.6, red, { at: [-23.6, 0, -4.4], segs: 8 });

    // ---- boats at the foot of the steps, and turtles
    const wy = -1.22;
    boat(b, 6.6, [-15.5, wy, 13.2], 0.12, P.oak);
    boat(b, 7.4, [2.6, wy, 13.6], Math.PI - 0.1, P.oakDark, { awning: fresh ? P.tarpBlue : P.rushMat });
    boat(b, 6.2, [15.8, wy, 13.1], -0.08, tint(P.oak, -0.05));
    for (const [x, z] of [[-4, 12.6], [-5.3, 13.4], [8.2, 13.9], [-21.5, 13.6]] as const) if (!fresh || x === -4) {
      b.loose(() => {
        b.sphere(0.42, mix(P.algaeGreen, P.mud, 0.5), { at: [x, wy - 0.12, z], segs: 7 });
        b.sphere(0.1, P.mud, { at: [x + 0.5, wy + 0.04, z + 0.1], segs: 5 });
      });
    }

    // ---- small lamps along the top step
    for (let i = -4; i <= 4; i++) b.sphere(0.06, P.windowLit, { at: [i * 1.0, TOP + 0.05, TOPZ - 0.25], segs: 4, jitter: false });
    b.light([0, TOP, TOPZ - 0.4], 5, 0xffa850);
    b.light([-9.6, TOP, -7.4], 3, 0xffa850);
    for (const [x0, x1] of [[-30, -17.4], [1.6, 22.4]]) b.collider(x1 - x0, 5.4, { at: [(x0 + x1) / 2, 0, -12.2] });
    for (const x of BURJ) b.deck(3, 3, TOP + 0.35, { at: [x, 0, BZ] });

    // ================= what the revisions change, built last
    if (!marble) {
      // the first arch: red stone, one opening
      b.archway(5.2, 5.0, red, { at: [0, TOP, 1.2], t: 1.0, open: 3.0, openH: 4.1, shape: 'four-centred', frame: tint(red, 0.05), spandrel: tint(red, 0.05), both: true, jitter: false });
      b.kangura(5.2, 0.55, red, { at: [0, TOP + 5.0, 1.2], t: 0.5, jitter: false });
      b.sym((s) => b.collider(1.1, 1, { at: [s * 2.05, 0, 1.2] }));
    } else {
      const m = P.makranaAged;
      b.sym((s) => {
        b.arcade(5.4, 3.7, 2, m, { at: [s * 4.9, TOP, 1.2], shape: 'cusped', t: 0.5, pier: 0.5, cusps: 5, jitter: false });
        b.box(5.4, 0.25, 0.9, m, { at: [s * 4.9, TOP + 3.7, 1.2], jitter: false });
        kiosk(b, 1.5, 2.3, m, [s * 6.6, TOP + 3.95, 1.2], { sides: 4, bulb: true, jitter: false });
      });
      b.archway(4.4, 5.2, m, { at: [0, TOP, 1.2], t: 1.0, open: 2.7, openH: 4.3, shape: 'cusped', cusps: 7, frame: true, boss: P.sikriRed, jitter: false });
      b.banglaRoof(4.4, 1.3, 1.1, m, { at: [0, TOP + 5.2, 1.2], form: 'do-chala', overhang: 0.35, finials: 0, segs: 5, jitter: false });
      // the weighing gate: two pillars and an arch with a hook for the scales
      b.group({ at: [16.6, TOP, -3.6] }, () => {
        b.box(5.4, 0.35, 2.6, stone, { jitter: false });
        b.archway(4.6, 4.9, m, { at: [0, 0.35, 0], t: 0.8, open: 3.3, openH: 4.1, shape: 'cusped', cusps: 7, frame: true, jitter: false });
        b.kangura(4.6, 0.5, m, { at: [0, 5.25, 0], t: 0.4, jitter: false });
        b.beam([0, 4.4, 0], [0, 3.5, 0], 0.07, 0.07, P.iron, { jitter: false });
      });
      b.sym((s) => kiosk(b, 2.4, 3.5, P.buffSandstone, [s * 27.2, TOP, -2.2], { dome: plaster, bulb: true, jitter: false }));
      b.sym((s) => b.collider(0.8, 1, { at: [s * 1.8, 0, 1.2] }));
    }
    if (town) {
      // changing rooms, rails at the water's edge, lamps
      b.sym((s) => {
        const x = s * 12.4;
        boxes(b, [[x, TOP, -4.2, 4.4, 2.3, 0.2], [x - 2.1, TOP, -3.0, 0.2, 2.3, 2.2], [x + 2.1, TOP, -3.0, 0.2, 2.3, 2.2], [x + 0.6, TOP, -1.9, 3.2, 2.0, 0.2]], fresh ? P.distemperPink : P.rajBrick, { jitter: false });
        b.box(4.8, 0.12, 2.9, fresh ? P.rccGrey : P.giSheet, { at: [x, TOP + 2.3, -3.05], jitter: false });
      });
      const rail = fresh ? P.stainless : P.iron, t = fresh ? 0.07 : 0.05, R: Bx[] = [];
      const z = TOPZ + RUN + 0.1;
      for (const [x0, x1] of [[-19.5, -11.5], [-5.5, 5.5], [11.5, 19.5]]) {
        const n = Math.round((x1 - x0) / 2);
        for (let i = 0; i <= n; i++) R.push([x0 + ((x1 - x0) * i) / n, -2.3, z, t, 2.2, t]);
        for (const y of [-0.6, -0.15]) R.push([(x0 + x1) / 2, y, z, x1 - x0, t, t]);
      }
      if (fresh) for (const x of [-30, -16, 16, 30]) for (let i = 0; i < 6; i++) R.push([x === -30 ? -29.8 : x === 30 ? 29.8 : x, 0.02, TOPZ - 1 - i * 1.6, t, 1.0, t]);
      boxes(b, R, rail, { jitter: false });
      if (!fresh) for (const x of [-11, 10.6, 25]) lamp(b, 'gas', [x, TOP, 0.4], 0);
    }
    // the last house gives way to the pumping station
    if (!fresh) {
      house(22.6, 30, 5.4, tint(plaster, -0.04), 1);
      b.collider(7.4, 5.4, { at: [26.3, 0, -12.2] });
    } else {
      const x = 26.3, z = -12.2;
      b.box(7.2, 1.0, 5.2, P.rccGrey, { at: [x, 0, z], jitter: false });
      b.box(4.4, 3.2, 3.6, P.pwdYellow, { at: [x - 1.2, 1.0, z - 0.6], jitter: false });
      b.box(4.9, 0.18, 4.2, P.rccGrey, { at: [x - 1.2, 4.2, z - 0.6], jitter: false });
      b.panel(1.4, 2.2, P.steelRoofBlue, { at: [x - 2.2, 1.0, z + 1.2], facing: '+z' });
      b.window(1.1, 0.9, { at: [x - 0.1, 2.3, z + 1.2], facing: '+z' });
      for (const u of [1.9, 2.8]) { b.cyl(0.28, 1.3, P.steelRoofBlue, { at: [x + u, 1.0, z - 0.6], segs: 8, jitter: false }); b.beam([x + u, 2.1, z - 0.6], [x + u, 2.1, z + 2.5], 0.3, 0.3, P.steelRoofBlue, { jitter: false }); b.beam([x + u, 2.1, z + 2.4], [x + u, 0.1, z + 2.4], 0.3, 0.3, P.steelRoofBlue, { jitter: false }); }
      b.collider(7.2, 5.2, { at: [x, 0, z] });
      for (const u of [-20.5, 20.5]) {
        b.cyl(0.11, 9, P.steel, { at: [u, TOP, -1.5], rTop: 0.07, segs: 6, jitter: false });
        b.box(1.7, 0.5, 0.2, P.windowLit, { at: [u, 9.0, -1.4], rot: [0.35, 0, 0], jitter: false });
        b.light([u, TOP, 3], 12, 0xe8f0ff);
      }
      b.light([0, TOP, 2.6], 7, 0xffb0d0);
    }
  },
};
