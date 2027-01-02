import { P, banyan, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, NJ, bicycle, flagstaff, fr, road } from './shared';

const Z0 = -5.6, Z1 = -0.4; // back and front of the rooms
const VD = 2.3; // the veranda
const X = 10.8; // half the length
const F1 = 0.5, H1 = 4.0, H2 = 3.8; // floor, storey heights
const CARR = 1.75; // half the carriage way
const BAY = (X - CARR - 0.55) / 4;

export const kotwali: BuildingDef = {
  id: 'kotwali',
  name: 'Kotwali, the town police station',
  style: 'Public works brick, the Raj',
  date: 'c. 1905',
  summary:
    'The kotwal was the Mughal officer who kept order in a town; the British kept the word for the chief police station. ' +
    'Since the Police Act of 1861 the police had been a force under each province, with British officers over Indian constables, and the public works department built for them as for everyone, in plain red brick with verandas. ' +
    'A carriage arch leads through the block to a yard at the back with the lock-up and the barrack. Upstairs live the inspector and his family. ' +
    'Yards like this one held the arrested, and the crowds that followed them, in the protests of 1922, 1930 and 1942.',
  materials: ['red brick in lime mortar', 'buff sandstone sills and keystones', 'timber shutters', 'iron bars', 'jack-arch roofs under lime terrace'],
  modelledOn:
    'No single building: a generic district kotwali of the United Provinces about 1900. Mathura had a quarter called Kotwali by the 1880s.',
  lookFor: [
    { label: 'Segmental arches', note: 'Shallow brick arches cut from a small part of a circle: strong, cheap, and laid by the thousand from the department’s standard drawings.', at: [6.1, 3.75, 2.05] },
    { label: 'Veranda', note: 'Two deep shaded floors. Clerks, constables and people with complaints all wait here, out of the sun.', at: [-8.2, 6.6, 1.9] },
    { label: 'Lock-up', note: 'A room with a barred door and one high window, for people held until they are brought before a magistrate.', at: [10.4, 1.8, -9.75] },
    { label: 'Carriage arch', note: 'Wide enough for a cart or a file of mounted police, and easy to close.', at: [0, 4.2, 2.1] },
    { label: 'Banyan and bench', note: 'Outside the wall of rules is the older court: petitioners sit under the tree with a letter-writer until they are called.', at: [-10.9, 0.7, 10.6] },
  ],
  revisions: [
    { year: 1947, note: 'On 15 August 1947 the flag of independent India goes up in place of the Union flag. The force, its law of 1861 and most of its men stay as they were.' },
    { year: 1990, note: 'A wireless mast stands on the roof, and scooters seized as evidence rust in the yard while their cases wait.' },
  ],
  build(b) {
    const br = P.rajBrick, trim = P.buffSandstone, pale = P.limewash, shut = P.doorGreen;
    const dim = tint(br, -0.13);
    road(b, 1.7, -14, 14, P.gravel);
    // the swept yard in front
    b.box(24, 0.02, 9.2, mix(P.earth, P.gravel, 0.5), { at: [0, 0, 7.8], ...NJ });

    // ---- the block: two halves either side of the carriage arch, joined above it
    b.sym((s) => {
      const w = X - CARR, x = s * (CARR + w / 2);
      b.box(w, F1, Z1 - Z0 + VD, tint(br, -0.05), { at: [x, 0, (Z0 + Z1 + VD) / 2] });
      b.box(w, H1 + H2 - 0.3, Z1 - Z0, br, { at: [x, F1, (Z0 + Z1) / 2] });
      // veranda arcades, one over the other
      for (const [y, h] of [[F1, H1], [F1 + H1, H2 - 0.3]] as const) {
        for (let i = 0; i < 4; i++) {
          const bx = s * (CARR + 0.55 + BAY * (i + 0.5));
          b.archway(BAY, h, br, { at: [bx, y, Z1 + VD - 0.2], t: 0.4, shape: 'segmental', open: BAY - 0.5, openH: h - 0.85 });
          b.box(0.2, 0.42, 0.1, trim, { at: [bx, y + h - 0.92, Z1 + VD + 0.02], ...NJ });
          if (y > 1) {
            b.box(BAY - 0.5, 0.08, 0.1, P.castIron, { at: [bx, y + 0.95, Z1 + VD - 0.2], ...NJ });
            const R = new Bag();
            for (let k = 0; k < 6; k++) {
              const rx = bx + (k - 2.5) * 0.29, z = Z1 + VD - 0.2;
              R.quad([rx - 0.03, y, z], [rx + 0.03, y, z], [rx + 0.03, y + 0.95, z], [rx - 0.03, y + 0.95, z]);
            }
            R.add(b, P.castIron);
          }
          // a door or a shuttered window behind each arch
          const door = i === 0 || (i === 2 && y < 1);
          if (door) b.panel(1.1, 2.4, shut, { at: [bx, y + 0.02, Z1], facing: '+z', depth: 0.08 });
          else b.window(1.1, 1.6, { at: [bx, y + 0.9, Z1], facing: '+z', frame: pale, bars: [2, 2] });
        }
        // the arcade returns to the carriage arch and at the ends
        b.box(0.55, h, 0.4, br, { at: [s * (CARR + 0.275), y, Z1 + VD - 0.2], ...NJ });
        b.archway(VD, h, br, { at: [s * (X - 0.2), y, Z1 + VD / 2], facing: s > 0 ? '+x' : '-x', t: 0.4, shape: 'segmental', open: 1.3, openH: h - 0.95 });
      }
      b.box(w, 0.24, VD, P.kotaStone, { at: [x, F1 + H1 - 0.14, Z1 + VD / 2], ...NJ });
      b.box(w + 0.1, 0.2, 0.1, trim, { at: [x, F1 + H1 - 0.1, Z1 + VD + 0.03], ...NJ });
      // steps
      for (let i = 0; i < 3; i++) b.box(2.4, F1 - i * 0.16, 0.34, P.kotaStone, { at: [s * (CARR + 0.55 + BAY / 2), 0, Z1 + VD + 0.17 + i * 0.34], ...NJ });
      // back and end windows
      for (const y of [F1 + 0.95, F1 + H1 + 0.9]) {
        for (let i = 0; i < 3; i++) {
          const wx = s * (3.6 + i * 2.8);
          b.window(1.0, 1.5, { at: [wx, y, Z0], facing: '-z', frame: pale, bars: [2, 2], shape: 'segmental' });
          b.shed(1.5, 0.6, 0.22, pale, { at: [wx, y + 1.62, Z0 - 0.3], high: '+z', ...NJ });
        }
        b.window(1.0, 1.5, { at: [s * X, y, (Z0 + Z1) / 2], facing: s > 0 ? '+x' : '-x', frame: pale, bars: [2, 2], shape: 'segmental' });
      }
      for (const y of [F1 + H1 - 0.1]) b.box(0.08, 0.2, Z1 - Z0, trim, { at: [s * X, y, (Z0 + Z1) / 2], ...NJ });
    });
    // over the carriage way
    const deep = Z1 - Z0 + VD, zc = (Z0 + Z1 + VD) / 2;
    b.archway(CARR * 2 + 0.02, F1 + H1, br, { at: [0, 0, zc], t: deep, shape: 'segmental', open: 3.2, openH: 3.9 });
    b.box(CARR * 2, H2 - 0.3, deep - 0.3, br, { at: [0, F1 + H1, zc - 0.15], ...NJ });
    b.box(4.4, 0.24, 0.12, trim, { at: [0, F1 + H1 - 0.12, Z1 + VD + 0.05], ...NJ });
    b.box(0.34, 0.6, 0.14, trim, { at: [0, 3.82, Z1 + VD + 0.04], ...NJ });
    b.archway(CARR * 2, H2 - 0.3, tint(br, 0.03), { at: [0, F1 + H1, Z1 + VD - 0.12], t: 0.3, shape: 'segmental', open: 2.2, openH: 2.6, blind: dim });
    for (const x of [-0.5, 0.5]) b.window(0.85, 1.9, { at: [x, F1 + H1 + 0.35, Z1 + VD - 0.2], facing: '+z', frame: pale, bars: [2, 4] });
    b.window(1.2, 1.7, { at: [0, F1 + H1 + 0.8, Z0], facing: '-z', frame: pale, bars: [2, 2], shape: 'segmental' });
    b.box(3.7, 0.75, 0.09, P.doorBlue, { at: [0, F1 + H1 - 0.98 + 1.0, Z1 + VD + 0.06], ...NJ }); // the name board, left without a name
    b.box(3.7, 0.16, 0.1, P.sindoor, { at: [0, F1 + H1 - 0.98 + 1.0, Z1 + VD + 0.07], ...NJ });

    // ---- the flat roof behind a parapet with a raised middle
    const top = F1 + H1 + H2 - 0.3;
    b.box(X * 2 + 0.5, 0.2, deep + 0.5, trim, { at: [0, top, zc], ...NJ });
    b.box(X * 2 + 0.1, 0.06, deep + 0.1, P.limewashOld, { at: [0, top + 0.2, zc], ...NJ });
    for (const z of [zc - deep / 2 + 0.1, zc + deep / 2 - 0.1]) b.box(X * 2 + 0.1, 0.75, 0.25, br, { at: [0, top + 0.2, z], ...NJ });
    b.sym((s) => b.box(0.25, 0.75, deep, br, { at: [s * (X - 0.08), top + 0.2, zc], ...NJ }));
    b.extrude([[-2.6, 0], [2.6, 0], [2.6, 0.5], [1.4, 0.8], [0, 1.25], [-1.4, 0.8], [-2.6, 0.5]], 0.28, br, { at: [0, top + 0.95, zc + deep / 2 - 0.1], ...NJ });
    b.box(5.4, 0.12, 0.4, trim, { at: [0, top + 0.93, zc + deep / 2 - 0.1], ...NJ });
    b.box(2.4, 2.3, 2.2, br, { at: [6.6, top + 0.2, Z0 + 1.4] }); // the stair head
    b.box(2.7, 0.16, 2.5, trim, { at: [6.6, top + 2.5, Z0 + 1.4], ...NJ });
    b.panel(0.85, 1.8, shut, { at: [6.6, top + 0.26, Z0 + 2.5], facing: '+z' });

    // ---- the back yard: lock-up on one side, barrack on the other, a wall and a back gate
    const yard = tint(br, 0.015);
    b.group({ at: [10.4, 0, -11.5] }, () => {
      b.box(6.4, 3.4, 3.4, yard);
      b.box(6.7, 0.18, 3.7, trim, { at: [0, 3.4, 0], ...NJ });
      b.box(6.4, 0.4, 3.4, yard, { at: [0, 3.55, 0], ...NJ });
      for (const x of [-1.6, 1.4]) {
        b.panel(1.25, 2.25, P.black, { at: [x, 0.12, 1.7], facing: '+z', shape: 'segmental', depth: 0.03 });
        for (let i = 0; i < 7; i++) b.box(0.045, 2.15, 0.05, P.steel, { at: [x + (i - 3) * 0.17, 0.12, 1.78], ...NJ });
        for (const y of [0.7, 1.5]) b.box(1.2, 0.07, 0.06, P.steel, { at: [x, y, 1.79], ...NJ });
        b.panel(0.7, 0.45, P.black, { at: [x, 2.45, -1.7], facing: '-z' });
      }
      b.shed(6.4, 1.5, 0.45, P.giSheet, { at: [0, 2.6, 2.45], high: '-z', ...NJ });
      for (const x of [-3, 0, 3]) b.box(0.12, 2.65, 0.12, P.castIron, { at: [x, 0, 3.1], ...NJ });
    });
    b.group({ at: [-9.4, 0, -11.6] }, () => {
      b.box(8.4, 3.1, 3.2, yard);
      b.gable(8.4, 3.2, 1.35, P.khaprail, { at: [0, 3.1, 0], overhang: 0.45, wall: yard, thick: 0.14 });
      for (const x of [-2.9, 0, 2.9]) {
        b.panel(0.95, 2.05, shut, { at: [x, 0.1, 1.6], facing: '+z' });
        if (x) b.window(0.8, 1.0, { at: [x * 0.52, 1.1, 1.6], facing: '+z', frame: pale, bars: [2, 2] });
        b.window(0.8, 1.0, { at: [x, 1.2, -1.6], facing: '-z', frame: pale, bars: [2, 2] });
      }
    });
    // wall and gates, front and back
    b.sym((s) => {
      for (const [z, a] of [[13.4, 2.4], [-13.55, 2.2]] as const) {
        b.box(17.1 - a, 1.5, 0.3, br, { at: [(s * (17.1 + a)) / 2, 0, z] });
        b.box(17.1 - a, 0.12, 0.42, trim, { at: [(s * (17.1 + a)) / 2, 1.5, z], ...NJ });
        b.box(0.65, 2.3, 0.65, br, { at: [s * a, 0, z] });
        b.box(0.8, 0.16, 0.8, trim, { at: [s * a, 2.3, z], ...NJ });
        if (z < 0) b.sphere(0.2, trim, { at: [s * a, 2.64, z], segs: 6, ...NJ });
      }
      b.box(0.3, 1.5, 27.1, br, { at: [s * 17.1, 0, -0.15] });
      b.box(0.42, 0.12, 27.1, trim, { at: [s * 17.1, 1.5, -0.15], ...NJ });
      // iron leaves standing open into the yard
      const G = new Bag();
      const f = fr([s * 2.2, 0, 13.2], (-s * Math.PI) / 2);
      for (let i = 0; i <= 6; i++) G.box(f, s > 0 ? -0.15 - i * 0.3 : 0.12 + i * 0.3, s > 0 ? -0.12 - i * 0.3 : 0.15 + i * 0.3, 0.1, 1.9, -0.02, 0.02);
      for (const y of [0.25, 1.65]) G.box(f, s > 0 ? -2.0 : 0.1, s > 0 ? -0.1 : 2.0, y, y + 0.08, -0.03, 0.03);
      G.add(b, P.castIron);
    });

    // ---- under the tree: the bench and the letter-writer's box; the cycles; the whitewashed stones
    banyan(b, 9, [-12.4, 0, 7.6], { platform: 'round', platformColor: P.limewashOld });
    b.loose(() => {
      b.box(2.4, 0.09, 0.45, P.oakDark, { at: [-10.9, 0.46, 10.6], ...NJ });
      for (const x of [-11.9, -9.9]) b.box(0.09, 0.46, 0.4, P.oakDark, { at: [x, 0, 10.6], ...NJ });
      b.box(0.6, 0.4, 0.4, P.oakDark, { at: [-9.2, 0, 10.4], ...NJ });
    });
    b.shed(5.2, 1.9, 0.4, P.giSheet, { at: [13.8, 2.1, 5.4], high: '-z', ...NJ });
    for (const x of [11.4, 16.2]) for (const z of [4.6, 6.2]) b.box(0.08, z < 5 ? 2.4 : 2.12, 0.08, P.castIron, { at: [x, 0, z], ...NJ });
    for (let i = 0; i < 4; i++) bicycle(b, [12.2 + i * 1.0, 0, 5.4], 0.12, i % 2 ? P.doorBlack : P.doorGreen);
    b.sym((s) => {
      for (let i = 0; i < 6; i++) b.blob(0.17, P.limewash, { at: [s * 2.0, 0.1, 3.6 + i * 1.7], detail: 0, ...NJ });
    });
    neem(b, 8.5, [14.4, 0, -4.6]);

    // ---- the lamp at the gate and one under the arch (kerosene, then electric: the same iron)
    for (const [x, y, z] of [[2.4, 2.46, 13.4], [-2.4, 2.46, 13.4]]) {
      b.cyl(0.13, 0.36, P.windowLit, { at: [x, y, z], rTop: 0.2, segs: 4, ...NJ });
      b.cone(0.25, 0.18, P.castIron, { at: [x, y + 0.36, z], segs: 4, ...NJ });
      b.light([x * 0.7, 0.04, z], 3.4, 0xffb060);
    }
    b.cyl(0.13, 0.3, P.windowLit, { at: [0, 3.4, 1.0], rTop: 0.18, segs: 4, ...NJ });
    b.light([0, 0.04, 1.4], 3.6, 0xffb060);

    // ---- the flag, and what came later
    const pole: [number, number, number] = [6.4, 0, 8.2];
    if (b.since(1947)) flagstaff(b, 8.5, pole, [P.saffron, P.white, P.islamicGreen]);
    else {
      flagstaff(b, 8.5, pole, [P.doorBlue]);
      const F = new Bag(), D = new Bag();
      const f = fr([pole[0] + 0.86, 8.7 - 1.05, pole[2]]);
      for (const z of [0.022, -0.022]) {
        const q = (T: Bag, x0: number, x1: number, y0: number, y1: number, k = 1) => T.quad(f(x0, y0, z * k), f(x1, y0, z * k), f(x1, y1, z * k), f(x0, y1, z * k));
        q(F, -0.8, 0.8, 0.37, 0.68);
        q(F, -0.16, 0.16, 0, 1.05);
        q(D, -0.8, 0.8, 0.45, 0.6, 1.4);
        q(D, -0.08, 0.08, 0, 1.05, 1.4);
        for (const m of [1, -1]) F.quad(f(-0.8, m > 0 ? 0 : 1.05, z * 0.9), f(-0.62, m > 0 ? 0 : 1.05, z * 0.9), f(0.8, m > 0 ? 1.05 : 0, z * 0.9), f(0.62, m > 0 ? 1.05 : 0, z * 0.9));
      }
      b.loose(() => {
        F.add(b, P.white);
        D.add(b, P.sindoor);
      });
    }
    if (b.since(1990)) {
      const mx = -7.4, mz = -3.6, y0 = top + 0.26;
      for (const [dx, dz] of [[-0.3, -0.2], [0.3, -0.2], [0, 0.32]]) b.beam([mx + dx, y0, mz + dz], [mx + dx * 0.4, y0 + 9, mz + dz * 0.4], 0.05, 0.05, P.steel, NJ);
      for (let i = 0; i < 8; i++) {
        const k = 1 - (i / 8) * 0.6, y = y0 + 0.6 + i * 1.05;
        b.beam([mx - 0.3 * k, y, mz - 0.2 * k], [mx + 0.3 * k, y + 0.5, mz - 0.2 * k], 0.03, 0.03, P.steel, NJ);
        b.beam([mx + 0.3 * k, y + 0.5, mz - 0.2 * k], [mx, y, mz + 0.32 * k], 0.03, 0.03, P.steel, NJ);
      }
      b.box(1.1, 0.04, 0.04, P.steel, { at: [mx, y0 + 8.6, mz], ...NJ });
      b.box(0.04, 1.6, 0.04, P.steel, { at: [mx, y0 + 8.9, mz], ...NJ });
      // scooters in a row, half sunk in dust
      b.loose(() => {
        for (let i = 0; i < 6; i++) b.group({ at: [-15.9 + (i % 2) * 0.2, -0.04, -9.2 + i * 1.15], rotY: Math.PI / 2 + ((i * 7) % 5) * 0.06 }, () => {
          const c = [P.giSheetRust, P.distemperBlue, P.giSheetRust, P.pwdYellow, P.steel, P.giSheetRust][i];
          for (const z of [-0.55, 0.6]) b.log(0.24, 0.1, P.black, { at: [0, 0, z], segs: 8, ...NJ });
          b.box(0.42, 0.42, 0.75, c, { at: [0, 0.3, -0.45], ...NJ });
          b.box(0.34, 0.08, 0.5, c, { at: [0, 0.26, 0.12], ...NJ });
          b.box(0.4, 0.75, 0.08, c, { at: [0, 0.3, 0.42], rot: [0.2, 0, 0], ...NJ });
          b.box(0.26, 0.12, 0.6, P.black, { at: [0, 0.72, -0.4], ...NJ });
          b.box(0.6, 0.05, 0.05, P.steel, { at: [0, 1.02, 0.42], ...NJ });
        });
      });
    }

    // ---- walking
    b.sym((s) => {
      b.collider(X - CARR + 0.15, deep, { at: [s * (CARR + (X - CARR) / 2), 0, zc] });
      b.collider(15.1, 0.5, { at: [s * 9.8, 0, 13.4] });
      b.collider(15.3, 0.5, { at: [s * 9.7, 0, -13.55] });
      b.collider(0.5, 27, { at: [s * 17.1, 0, 0] });
    });
    b.collider(6.6, 3.6, { at: [10.4, 0, -11.5] });
    b.collider(8.6, 3.4, { at: [-9.4, 0, -11.6] });
    b.collider(3.4, 3.4, { at: [-12.4, 0, 7.6] });
    b.collider(4.4, 1.6, { at: [13.7, 0, 5.4] });
  },
};
