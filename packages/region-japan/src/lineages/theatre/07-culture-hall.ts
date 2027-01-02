import { P, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { arc, nobori, prism, stander } from './shared';

/*
 * A city culture hall of the bubble years, standing alone on 66 x 54 m: the auditorium for 1,200 with its
 * stage tower, a small hall and rehearsal wing at the left, a curved foyer of mirror glass, and in front a
 * paved square with a pool, a steel sculpture and steps. The service yard is behind (-Z).
 */

const TW = 13; // half the width of the stage house
const TZ0 = -22.5;
const TZ1 = -9.5;
const TH = 21.5;
const AZ1 = 9.0; // front of the auditorium
const TER = 0.9; // the raised terrace the hall stands on
const FC: [number, number] = [2, -6]; // centre of the foyer's curve
const FR = 21.0;

export const cultureHall: BuildingDef = {
  id: 'culture-hall',
  name: 'Culture hall',
  style: 'Public building of the bubble years, postmodern',
  date: '1988',
  summary:
    'In the 1970s and 1980s Japanese cities one after another built themselves a culture hall (bunka kaikan): one big auditorium meant to serve for symphony, kabuki, pop singers and coming-of-age day alike, with a small hall and rehearsal rooms beside it. By the late 1980s land prices were soaring, tax revenue ran high and credit was easy, and the money went into pink granite, mirror glass, marble and a sculpture on the square. ' +
    'The biggest thing on the skyline is the stage tower, which must be more than twice as high as the stage opening so that scenery can be hoisted out of sight. ' +
    'What the plans often left out was the yearly cost of running it, once the bubble had burst after 1990 and the town had begun to age.',
  materials: ['reinforced concrete, bush-hammered', 'pink granite cladding', 'mirror glass', 'marble', 'stainless steel', 'granite paving'],
  modelledOn: 'No single building. Shiga has several municipal and prefectural halls of about this date; the plan, with a big multi-purpose hall and a small one off one foyer, is the usual one.',
  revisions: [
    {
      year: 2015,
      note: 'The fountain has been turned off and its pool planted with a few tubs, to save money. A glass lift for wheelchairs stands beside the steps, and with about half the bookings of the best years one wing is let to a day centre for the elderly.',
    },
  ],
  lookFor: [
    { label: 'Fly tower', note: 'The windowless tower over the stage, where painted scenery and lamps hang on wires until they are lowered into view.', at: [0, 19.5, TZ1 + 0.3] },
    { label: 'Mirror-glass foyer', note: 'A curved wall of reflecting glass, the material of office blocks, gives people somewhere bright to be seen in the interval.', at: [12.0, 5.5, 12.6] },
    { label: 'Bush-hammered concrete', note: 'Concrete cast with ribs whose edges are then broken off by hand or machine, so that the stone in it shows: slow, costly work.', at: [16.9, 7.0, -4.0] },
    { label: 'Dry fountain', note: 'Jets in a granite pool on the square ran for the opening and on holidays; pumps and water were the first thing to be cut.', at: [-12, 1.4, 20.2] },
    { label: 'Sculpture', note: 'A piece of public art in polished steel, bought with a fixed share of the building’s budget, a practice of some prefectures and towns from the late 1970s.', at: [16.0, 6.0, 20.8] },
  ],
  build(b) {
    const J = { jitter: false as const };
    const pink = tint(mix(P.gresRose, P.concreteWhite, 0.45), b.range(-0.02, 0.02));
    const pinkDk = tint(pink, -0.09);
    const conc = P.concrete;
    const rib = tint(P.concrete, -0.07);
    const metal = P.stainless;

    // ================================================= the ground: service yard behind, terrace, the square in front
    b.box(65.6, 0.05, 14, P.tarmac, { at: [0, 0, -20] });
    b.box(65.6, 0.08, 40, P.paving, { at: [0, 0, 7], ...J });
    b.box(65.6, 0.02, 0.25, P.granite, { at: [0, 0.08, 26.6], ...J });
    // bands of darker granite across the square
    for (let i = 0; i < 9; i++) b.box(0.5, 0.02, 9.6, pinkDk, { at: [-28 + i * 7, 0.08, 21.8], ...J });
    for (const z of [18.2, 22.0]) b.box(65, 0.02, 0.5, pinkDk, { at: [0, 0.08, z], ...J });
    // the terrace, its edge following the foyer
    const edge = arc(FC[0], FC[1], FR + 2.4, Math.PI * 0.86, Math.PI * 0.14, 18);
    prism(b, [[-29, -9.0], [-29, 9.4], ...edge.filter(([, z]) => z > 4), [30, 4.2], [30, -9.0]], 0, TER, P.granite, J);
    b.deck(40, 16, TER, { at: [2, 0, 6] });
    // the steps in front of the doors
    b.stairs(15, TER, 2.4, 5, pink, { at: [2, 0, FC[1] + FR + 3.3] });
    b.sym((s) => b.box(0.5, 1.2, 3.2, pinkDk, { at: [2 + s * 7.8, 0, FC[1] + FR + 3.0] }));
    for (const s of [-1, 0, 1]) b.beam([2 + s * 5, TER + 0.85, FC[1] + FR + 2.1], [2 + s * 5, 0.85, FC[1] + FR + 4.4], 0.06, 0.06, metal, J);

    // ================================================= the stage house and tower
    const tz = (TZ0 + TZ1) / 2;
    const td = TZ1 - TZ0;
    b.box(TW * 2, TH, td, conc, { at: [0, 0, tz], ...J });
    b.box(TW * 2 + 0.5, 1.0, td + 0.5, pink, { at: [0, TH - 0.6, tz], ...J });
    b.box(TW * 2 - 0.8, 0.06, td - 0.8, P.asphalt, { at: [0, TH + 0.4, tz], ...J });
    // vertical ribs of broken concrete on all four faces, granite corners
    for (let i = 0; i < 13; i++) {
      const x = -TW + 2.0 + (i * (TW * 2 - 4)) / 12;
      b.box(0.55, TH - 1.4, 0.3, rib, { at: [x, 0.4, TZ0 - 0.1], ...J });
      b.box(0.55, TH - 12.4, 0.3, rib, { at: [x, 11.6, TZ1 + 0.1], ...J });
    }
    for (let i = 0; i < 6; i++) b.sym((s) => b.box(0.3, TH - 1.4, 0.55, rib, { at: [s * (TW + 0.1), 0.4, TZ0 + 2 + (i * (td - 4)) / 5], ...J }));
    b.sym((s) => {
      for (const z of [TZ0, TZ1]) b.box(1.5, TH - 0.5, 1.5, pink, { at: [s * (TW - 0.55), 0, z + (z < tz ? 0.55 : -0.55)], ...J });
    });
    // scenery dock, stage door, stair tower at the back
    b.box(5.0, 4.6, 0.2, P.steel, { at: [-5.0, 0.9, TZ0 - 0.28], ...J });
    for (let i = 1; i < 6; i++) b.box(5.0, 0.06, 0.26, P.cladGrey, { at: [-5.0, 0.9 + i * 0.76, TZ0 - 0.28], ...J });
    b.box(6.4, 0.95, 2.2, conc, { at: [-5.0, 0, TZ0 - 1.2] });
    b.box(6.8, 0.3, 2.6, conc, { at: [-5.0, 5.8, TZ0 - 1.3] });
    b.box(4.2, 13.0, 3.0, tint(conc, 0.03), { at: [7.4, 0, TZ0 - 1.4] });
    for (let i = 0; i < 4; i++) b.window(0.9, 1.6, { at: [7.4, 1.8 + i * 3, TZ0 - 2.9], facing: '-z', frame: metal, border: 0.06 });
    b.panel(1.2, 2.1, P.steel, { at: [2.6, 0.1, TZ0], facing: '-z', depth: 0.3 });

    // ================================================= the auditorium: a fan of plain walls, its roof falling to the front
    const fan: [number, number][] = [[-TW, TZ1], [TW, TZ1], [16.6, -2], [16.6, AZ1 - 2], [12, AZ1 + 1.5], [-12, AZ1 + 1.5], [-16.6, AZ1 - 2], [-16.6, -2]];
    prism(b, fan, 0, 11.0, conc, J);
    prism(b, fan.map(([x, z]) => [x * 1.012, z < -9 ? z : z + 0.2] as [number, number]), 10.4, 0.7, pink, J);
    prism(b, fan.map(([x, z]) => [x * 0.96, z < -9 ? z + 0.4 : z - 0.5] as [number, number]), 11.0, 0.12, P.asphalt, J);
    b.shed(23, 14, 2.6, P.zinc, { at: [0, 11.1, -1.6], high: '-z' });
    for (let i = 0; i < 8; i++) b.sym((s) => b.box(0.3, 9.2, 0.5, rib, { at: [s * 16.68, 0.9, -1.4 + i * 1.05], ...J }));

    // ================================================= the foyer: two storeys of mirror glass on a curve
    const a0 = Math.PI * 0.79;
    const a1 = Math.PI * 0.21;
    const n = 14;
    const glassLine = arc(FC[0], FC[1], FR, a0, a1, n);
    const plan: [number, number][] = [[-15.5, 4], ...glassLine, [17.5, 4]];
    prism(b, plan, TER, 0.12, P.marble, J);
    prism(b, plan, 8.4, 0.5, pink, J);
    prism(b, plan.map(([x, z]) => [FC[0] + (x - FC[0]) * 0.985, z - 0.3] as [number, number]), 8.9, 0.08, P.asphalt, J);
    for (let i = 0; i < n; i++) {
      const [xa, za] = glassLine[i];
      const [xb, zb] = glassLine[i + 1];
      const len = Math.hypot(xb - xa, zb - za);
      const rotY = -Math.atan2(zb - za, xb - xa);
      const at = (y: number): [number, number, number] => [(xa + xb) / 2, y, (za + zb) / 2];
      const door = i > 4 && i < 9;
      if (door) {
        b.box(len, 4.5, 0.12, P.glassBlue, { at: at(3.9), rotY, mat: 'glass', ...J });
        b.box(len - 0.3, 2.5, 0.1, P.glassDark, { at: at(TER + 0.1), rotY, mat: 'glass', ...J });
        b.box(len, 0.4, 0.2, metal, { at: at(3.5), rotY, ...J });
      } else b.box(len, 7.4, 0.12, P.glassBlue, { at: at(TER + 0.1), rotY, mat: 'glass', ...J });
      for (const y of [3.4, 5.9]) b.box(len, 0.1, 0.18, metal, { at: at(y), rotY, ...J });
      b.box(0.12, 7.4, 0.24, metal, { at: [xa, TER + 0.1, za], rotY, ...J });
    }
    // the porch: a steel wave on two granite drums
    const pz = FC[1] + FR;
    b.sym((s) => b.cyl(0.65, 4.0, pink, { at: [2 + s * 4.6, TER, pz + 1.6], segs: 14 }));
    const wave: [number, number][] = [];
    for (let i = 0; i <= 14; i++) wave.push([-6.4 + (i * 12.8) / 14, 0.75 * Math.cos((i / 14) * Math.PI * 2 - Math.PI) + 0.75]);
    b.extrude([...wave, ...wave.slice().reverse().map(([x, y]) => [x, y + 0.28] as [number, number])], 4.6, metal, { at: [2, 4.75, pz + 0.7], mat: 'glass', ...J });

    // ================================================= the small hall and rehearsal wing, left; offices, right
    b.box(12.4, 7.6, 16.5, pink, { at: [-22.6, 0, -0.6], ...J });
    b.box(12.8, 0.5, 16.9, pinkDk, { at: [-22.6, 7.4, -0.6], ...J });
    b.box(11.6, 0.06, 15.7, P.asphalt, { at: [-22.6, 7.9, -0.6], ...J });
    b.cyl(5.0, 10.2, conc, { at: [-22.6, 0, 7.0], segs: 20, ...J });
    b.cyl(5.15, 0.6, pink, { at: [-22.6, 10.0, 7.0], segs: 20, ...J });
    b.cone(4.9, 1.7, P.copperGreen, { at: [-22.6, 10.6, 7.0], segs: 20, ...J });
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.22 + i * 0.112);
      b.group({ at: [-22.6 + Math.cos(a) * 5, 0, 7.0 + Math.sin(a) * 5], rotY: Math.PI / 2 - a }, () => b.window(1.3, 5.4, { at: [0, 1.3, 0], frame: metal, glass: P.windowDark, border: 0.08, bars: [1, 3] }));
    }
    for (const z of [-6.4, -3.6, -0.8]) for (const y of [1.6, 4.6]) b.window(1.9, 1.7, { at: [-28.8, y, z], facing: '-x', frame: metal, border: 0.07 });
    for (const x of [-26, -22.6, -19.2]) for (const y of [1.6, 4.6]) b.window(2.2, 1.5, { at: [x, y, -8.85], facing: '-z', frame: metal, border: 0.07 });
    b.box(4.0, 4.6, 9, conc, { at: [-15.4, 0, -4.6], ...J });
    // offices and dressing rooms at the right
    b.box(12, 5.6, 14, conc, { at: [23, 0, -4.4], ...J });
    b.box(12.4, 0.5, 14.4, pink, { at: [23, 5.4, -4.4], ...J });
    b.box(11.2, 0.06, 13.2, P.asphalt, { at: [23, 5.9, -4.4], ...J });
    for (let i = 0; i < 4; i++) for (const y of [1.3, 3.6]) {
      b.window(2.2, 1.3, { at: [18.9 + i * 2.75, y, 2.6], facing: '+z', frame: metal, border: 0.06 });
      b.window(2.2, 1.3, { at: [18.9 + i * 2.75, y, -11.4], facing: '-z', frame: metal, border: 0.06 });
      b.window(2.2, 1.3, { at: [29, y, -9.6 + i * 3.1], facing: '+x', frame: metal, border: 0.06 });
    }
    for (const x of [20.4, 24.4]) b.box(2.6, 1.6, 2.0, P.sidingGrey, { at: [x, 5.96, -7.4] });

    // ================================================= the square: sculpture, trees in tubs, lamps, flagpoles, people
    b.lasting(() => {
      b.group({ at: [16, 0.08, 20.8] }, () => {
        b.box(3.4, 0.7, 3.4, P.granite, J);
        // a twisted ribbon of steel plates closing on itself, a polished ball in its lap
        const N = 16;
        const at = (i: number): [number, number, number] => {
          const t = (i / N) * Math.PI * 2;
          return [Math.sin(t) * 1.9, 3.5 - Math.cos(t) * 2.7, Math.sin(t * 2) * 0.75];
        };
        for (let i = 0; i < N; i++) b.beam(at(i), at(i + 1), 0.95 - 0.35 * Math.cos((i / N) * Math.PI * 2), 0.16, metal, { mat: 'glass', ...J });
        b.sphere(0.62, P.gold, { at: [0, 3.1, 0], segs: 12, mat: 'glass', ...J });
        b.light([0, 0, 0], 4, 0xfff0d8);
      });
    });
    for (const x of [-29, -23.6, 24.4, 29.8]) {
      b.box(2.0, 0.55, 2.0, pink, { at: [x, 0.08, 22.0] });
      b.tree(5.4, { at: [x, 0.5, 22.0], color: P.leafDark });
    }
    for (const x of [-19, -1, 10.5, 27]) lamp(b, 'modern', [x, 0.08, 25.4], Math.PI);
    for (let i = 0; i < 3; i++) {
      b.cyl(0.07, 9, metal, { at: [-30.6, 0.08, 11.6 + i * 1.8], rTop: 0.04, segs: 5 });
      b.loose(() => { b.box(0.04, 1.0, 1.4, [P.white, P.shinkansenBlue, P.glazeGreen][i], { at: [-30.6, 7.9, 12.35 + i * 1.8], ...J }); });
      b.loose(() => { if (i === 0) b.cyl(0.3, 0.08, P.cladRed, { at: [-30.56, 8.4, 12.35], rot: [0, 0, Math.PI / 2], segs: 10, ...J }); });
    }
    for (let i = 0; i < 3; i++) b.box(2.6, 0.45, 0.6, pink, { at: [-16.5 + i * 3.6, 0.08, 25.6], ...J });
    // the yard: a lorry at the dock, staff cars, a hedge
    b.loose(() => {
      b.box(5.0, 2.5, 2.1, P.white, { at: [-10.6, 0.6, -25.4], ...J });
      b.box(1.6, 1.7, 2.0, P.shinkansenBlue, { at: [-7.2, 0.5, -25.4], ...J });
      b.box(0.5, 0.7, 2.04, P.windowDark, { at: [-6.8, 1.4, -25.4], glow: false, ...J });
      for (const x of [-12.2, -7.3]) b.cyl(0.42, 2.14, P.black, { at: [x, 0.42, -26.47], rot: [Math.PI / 2, 0, 0], segs: 10, ...J });
    });
    b.box(0.1, 0.02, 4.6, P.white, { at: [16, 0.05, -19.6], ...J });
    for (let i = 0; i < 5; i++) b.box(0.1, 0.02, 4.6, P.white, { at: [18.7 + i * 2.7, 0.05, -19.6], ...J });
    car(b, 'modern', P.white, [20.1, 0.05, -19.4], 0);
    car(b, 'modern', P.cladGrey, [25.5, 0.05, -19.4], Math.PI);
    car(b, 'modern', P.cladRed, [-20.4, 0.05, -18.6], Math.PI / 2);
    b.lasting(() => { b.box(0.9, 1.1, 13, P.hedge, { at: [-32, 0, -20] }); });
    b.lasting(() => { b.box(0.9, 1.1, 13, P.hedge, { at: [32, 0, -20] }); });
    b.light([2, TER, pz + 2.0], 7, 0xfff0d8);
    b.light([-22.6, 0, 13.4], 4, 0xfff0d8);

    b.collider(TW * 2, td, { at: [0, 0, tz] });
    b.collider(33.2, 22, { at: [0, 0, 1] });
    b.collider(12.4, 16.5, { at: [-22.6, 0, -0.6] });
    b.collider(10, 5, { at: [-22.6, 0, 9.4] });
    b.collider(12, 14, { at: [23, 0, -4.4] });
    b.collider(3.4, 3.4, { at: [16, 0, 20.8] });

    // ================================================= the fountain and what came later (built last)
    const fx = -12;
    const fz = 20.2;
    b.lathe([[4.6, 0], [4.6, 0.6], [4.0, 0.6], [4.0, 0.12]], pink, { at: [fx, 0.08, fz], segs: 24, ...J });
    b.cyl(1.3, 0.75, pinkDk, { at: [fx, 0.08, fz], segs: 12, ...J });
    if (!b.since(2015)) {
      b.cyl(4.0, 0.42, P.water, { at: [fx, 0.08, fz], segs: 24, mat: 'glass', ...J });
      b.cone(0.3, 2.9, P.white, { at: [fx, 0.8, fz], segs: 6, ...J });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        b.cone(0.13, 1.5, P.white, { at: [fx + Math.cos(a) * 2.8, 0.45, fz + Math.sin(a) * 2.8], segs: 5, ...J });
      }
      b.light([fx, 0.4, fz], 5.5, 0xbfe4ff);
      for (const [x, z, c] of [[-1, 21.6, P.cladRed], [0.2, 21.9, P.shinkansenBlue], [5.0, 20.6, P.black], [6.0, 20.9, P.cream], [-18.0, 21.0, P.cladYellow], [9.6, 23.4, P.sidingGrey]] as const) stander(b, [x, 0.08, z], c);
      for (let i = 0; i < 5; i++) nobori(b, [-26 + i * 1.6, 0.08, 16.6], 4, [P.cladRed, P.shinkansenBlue, P.cladYellow, P.glazeGreen, P.cladRed][i], { pole: P.steel });
      return;
    }
    // 2015: the pool drained and planted in tubs, a glass lift by the steps, the day centre's own door
    b.cyl(4.0, 0.14, tint(P.concrete, -0.1), { at: [fx, 0.08, fz], segs: 24, ...J });
    b.lasting(() => {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        b.cyl(0.5, 0.6, P.terracotta, { at: [fx + Math.cos(a) * 2.6, 0.2, fz + Math.sin(a) * 2.6], segs: 7, rTop: 0.62, ...J });
        b.blob(0.6, i % 2 ? P.leaf : P.leafAutumn, { at: [fx + Math.cos(a) * 2.6, 1.05, fz + Math.sin(a) * 2.6], detail: 0, ...J });
      }
    });
    const lx = 2 + 9.4;
    const lz = FC[1] + FR + 2.2;
    for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) b.box(0.12, 3.6, 0.12, metal, { at: [lx + x, 0.08, lz + z], ...J });
    b.box(1.62, 3.3, 0.06, P.glass, { at: [lx, 0.1, lz + 0.85], mat: 'glass', ...J });
    b.sym((s) => b.box(0.06, 3.3, 1.62, P.glass, { at: [lx + s * 0.85, 0.1, lz], mat: 'glass', ...J }));
    b.box(2.0, 0.16, 2.0, P.shinkansenBlue, { at: [lx, 3.66, lz], ...J });
    b.box(0.5, 0.5, 0.06, P.shinkansenBlue, { at: [lx, 2.5, lz + 0.9], glow: true, ...J });
    b.box(1.8, 0.95, 1.6, P.granite, { at: [lx, 0, lz - 1.7], ...J });
    b.box(3.0, 0.14, 1.8, P.moss, { at: [-28.9 - 0.9, 3.4, 3.4], ...J });
    b.panel(1.8, 2.3, P.windowDark, { at: [-28.8, 0.9, 3.4], facing: '-x', ...J });
    b.loose(() => {
      b.box(2.0, 2.0, 4.6, P.white, { at: [-31.6, 0.35, 5.2], ...J }); // the day centre's minibus
      b.box(2.04, 0.6, 3.4, P.windowDark, { at: [-31.6, 1.4, 5.4], glow: false, ...J });
      for (const z of [3.7, 6.7]) b.box(2.06, 0.6, 0.6, P.black, { at: [-31.6, 0.08, z], ...J });
    });
    for (const [x, z] of [[6.4, 21.6], [-18.2, 21.6]] as const) stander(b, [x, 0.08, z], P.sidingGrey);
  },
};
