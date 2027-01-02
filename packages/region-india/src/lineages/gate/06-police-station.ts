import { P, mix, neem, roofTank, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, NJ, flagstaff, fr, road } from './shared';

const FH = 3.3; // a storey
const GX = 10.1, GW = 8.6; // the fire station: its middle and width

/** A fire engine of the 1960s, 6 m long, nose toward +Z: bonnet, cab, body, ladder on top. About 250 triangles. */
function engine(b: Builder, at: Vec3) {
  return b.loose(() => {
    const red = P.sindoor;
    b.group({ at }, () => {
      b.box(2.1, 0.7, 1.3, red, { at: [0, 0.6, 2.35], ...NJ });
      b.box(2.2, 1.7, 1.5, red, { at: [0, 0.6, 1.0], ...NJ });
      b.panel(1.8, 0.65, P.windowDark, { at: [0, 1.5, 1.75], facing: '+z', glow: false });
      b.box(2.25, 1.45, 3.1, red, { at: [0, 0.6, -1.3], ...NJ });
      b.box(2.3, 0.12, 3.12, P.white, { at: [0, 1.2, -1.3], ...NJ });
      b.box(1.3, 0.4, 0.08, P.aluminium, { at: [0, 0.75, 3.0], ...NJ });
      b.sym((s) => {
        for (const z of [2.2, -1.7]) b.log(0.45, 0.32, P.black, { at: [s * 0.9, 0, z], segs: 9, ...NJ });
        b.box(0.08, 0.1, 4.6, P.aluminium, { at: [s * 0.35, 2.4, -0.6], ...NJ });
        b.sphere(0.12, 0xe8e2c0, { at: [s * 0.8, 1.05, 3.0], segs: 6, ...NJ });
      });
      for (let i = 0; i < 9; i++) b.box(0.7, 0.05, 0.06, P.aluminium, { at: [0, 2.42, -2.7 + i * 0.52], ...NJ });
      b.box(0.26, 0.2, 0.26, P.tarpBlue, { at: [0, 2.3, 1.2], ...NJ });
    });
  });
}

/** A line of steel crowd barricades along X, painted yellow. */
function barricade(b: Builder, at: Vec3, n: number, rotY = 0) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const T = new Bag(), id = fr([0, 0, 0]);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 2.05;
        for (const k of [-0.95, -0.32, 0.32, 0.95]) T.box(id, x + k - 0.025, x + k + 0.025, 0.1, 1.15, -0.025, 0.025);
        for (const y of [0.2, 1.12]) T.box(id, x - 0.97, x + 0.97, y, y + 0.06, -0.03, 0.03);
        for (const k of [-0.8, 0.8]) T.box(id, x + k - 0.03, x + k + 0.03, 0, 0.06, -0.35, 0.35);
      }
      T.add(b, P.hoardingYellow);
      for (let i = 0; i < n; i++) b.box(1.2, 0.35, 0.04, i % 2 ? P.sindoor : P.doorBlue, { at: [(i - (n - 1) / 2) * 2.05, 0.55, 0.04], ...NJ });
    });
  });
}

export const policeStation: BuildingDef = {
  id: 'police-station',
  name: 'Police station and fire post',
  style: 'State public works, concrete',
  date: 'c. 1964',
  summary:
    'The state’s public works department drew this for the highway: a concrete frame filled with brick, plastered, and washed in government yellow distemper. ' +
    'The decoration is the climate itself. Long concrete sunshades keep the sun off the windows, and a screen of pierced blocks lets air and light into the stair. ' +
    'Beside it, under the same authority, is the fire post, with two garage doors and a tower for hanging hoses to dry and practising with ladders. ' +
    'Compared with the old kotwali it has no veranda and no arches: the span is a beam again, now with steel inside it.',
  materials: ['reinforced concrete', 'brick infill, plastered', 'yellow distemper', 'pierced concrete blocks', 'steel windows and shutters'],
  modelledOn: 'No single building: a generic district police station of Uttar Pradesh in the 1960s. The state fire service, founded in 1944, works under the police. The red and blue band is a common marking of police buildings in northern India, not copied from one station.',
  influences: ['chandigarh'],
  lookFor: [
    { label: 'Continuous sunshade (chhajja)', note: 'A thin concrete slab runs the whole length above the windows. The word is the one used for Mughal stone eaves, and so is the purpose.', at: [-9.2, 3.1, 1.1] },
    { label: 'Pierced block screen (jali)', note: 'Cast concrete blocks with holes, laid like bricks. They ventilate the stair and need no glass.', at: [-4.85, 4.4, 0.55] },
    { label: 'Fire engine bays', note: 'Two tall openings with rolling steel shutters, straight on to the highway.', at: [10.1, 3.5, 0.3] },
    { label: 'Drill and hose tower', note: 'Open floors for ladder practice; wet canvas hoses hang down the middle to dry.', at: [12.9, 9.4, -9.1] },
    { label: 'Red and blue band', note: 'Two stripes round the wall mark a police building from far down the road.', at: [-13.5, 0.85, 0.3] },
  ],
  revisions: [
    { year: 2012, note: 'Festival crowds have grown to hundreds of thousands. The station gains a mast of cameras and floodlights, stacks of steel barricades, a black water tank on the roof, and at the roadside a traffic policeman’s booth under an umbrella.' },
  ],
  build(b) {
    const wall = b.pick([P.pwdYellow, tint(P.pwdYellow, 0.03)]);
    const conc = P.rccGrey, white = P.limewashOld, frame = P.steel;
    const y2012 = b.since(2012);
    road(b, 3.0, -15, 15, P.tarmac);
    b.box(10.6, 0.05, 11, P.concrete, { at: [9.6, 0, 6.6], ...NJ }); // the engines' apron

    // ---- the police station: two storeys, the bays between slender columns
    const px = -9.2, pw = 11.6, pd = 8.0, pz = -3.8; // front face at z = 0.2
    const f0 = 0.45;
    b.box(pw + 0.4, f0, pd + 0.4, conc, { at: [px, 0, pz] });
    b.box(pw, FH * 2, pd, wall, { at: [px, f0, pz] });
    const zf = pz + pd / 2, zb = pz - pd / 2;
    for (let fl = 0; fl < 2; fl++) {
      const y = f0 + fl * FH;
      for (const [zz, face] of [[zf, '+z'], [zb, '-z']] as const) {
        const out = face === '+z' ? 1 : -1;
        const x0 = px - pw / 2;
        for (let i = 0; i < 4; i++) {
          const x = x0 + 1.25 + i * 2.15;
          if (fl === 0 && i === 2 && out > 0) continue; // the door
          b.window(1.6, 1.35, { at: [x, y + 1.0, zz], facing: face, frame, bars: [3, 2], border: 0.06 });
        }
        b.box(pw + 0.3, 0.12, out > 0 ? 1.15 : 0.7, conc, { at: [px, y + 2.55, zz + out * (out > 0 ? 0.55 : 0.33)], ...NJ });
        // the red and blue band
        if (fl === 0) {
          b.box(pw + 0.02, 0.22, 0.04, P.sindoor, { at: [px, f0 + 0.2, zz + out * 0.02], ...NJ });
          b.box(pw + 0.02, 0.22, 0.04, P.doorBlue, { at: [px, f0 + 0.42, zz + out * 0.02], ...NJ });
        }
      }
      for (const z of [-1.8, -5.6]) b.window(1.3, 1.2, { at: [px - pw / 2, y + 1.1, z], facing: '-x', frame, bars: [2, 2], border: 0.06 });
      b.window(1.1, 1.2, { at: [px + pw / 2, y + 1.1, -5.9], facing: '+x', frame, bars: [2, 2], border: 0.06 });
    }
    // the stair bay with its screen
    b.box(2.5, FH * 2 + 1.0, 0.24, white, { at: [-4.85, f0, zf + 0.12], ...NJ });
    b.jali(2.0, FH * 2 - 0.7, conc, { at: [-4.85, f0 + 0.9, zf + 0.25], facing: '+z', pattern: 'brick', cell: 0.5, backing: P.windowDark });
    // entrance: steps, double door, a thin canopy on two raking posts
    const dx = px - pw / 2 + 1.25 + 2 * 2.15;
    b.panel(1.5, 2.15, P.doorGreen, { at: [dx, f0, zf], facing: '+z' });
    b.box(0.04, 2.15, 0.12, P.steel, { at: [dx, f0, zf + 0.02], ...NJ });
    for (let i = 0; i < 3; i++) b.box(2.8, f0 - i * 0.15, 0.35, conc, { at: [dx, 0, zf + 0.3 + i * 0.35], ...NJ });
    b.box(3.2, 0.14, 2.4, conc, { at: [dx, f0 + 2.42, zf + 1.6], ...NJ });
    b.sym((s) => b.beam([dx + s * 1.1, 0, zf + 2.2], [dx + s * 1.4, f0 + 2.45, zf + 2.6], 0.12, 0.12, white));
    b.box(4.4, 0.75, 0.1, P.doorBlue, { at: [px - 3.3, f0 + FH + 2.62 + 0.95, zf + 0.1], ...NJ }); // the board, without a name
    b.box(4.0, 0.75, 0.1, P.sindoor, { at: [px + 0.9, f0 + FH + 2.62 + 0.95, zf + 0.1], ...NJ });
    // roof
    const top = f0 + FH * 2;
    b.box(pw + 0.5, 0.16, pd + 0.5, conc, { at: [px, top, pz], ...NJ });
    b.sym((s) => b.box(pw + 0.1, 0.75, 0.16, wall, { at: [px, top + 0.16, pz + s * (pd / 2 - 0.05)], ...NJ }));
    b.sym((s) => b.box(0.16, 0.75, pd, wall, { at: [px + s * (pw / 2 - 0.05), top + 0.16, pz], ...NJ }));
    b.box(2.6, 2.4, 3.0, wall, { at: [-4.85, top + 0.16, zf - 1.9] });
    b.box(3.0, 0.14, 3.5, conc, { at: [-4.85, top + 2.56, zf - 1.9], ...NJ });
    b.panel(0.85, 1.9, P.doorGreen, { at: [-6.15, top + 0.2, zf - 2.4], facing: '-x' });
    b.box(1.7, 1.3, 1.5, white, { at: [-11.6, top + 1.1, -6.0], ...NJ }); // the masonry tank on its legs
    for (const x of [-12.2, -11.0]) for (const z of [-6.5, -5.5]) b.box(0.18, 1.0, 0.18, conc, { at: [x, top + 0.12, z], ...NJ });

    // ---- the drive between, under one long slab
    b.box(8.4, 0.2, 5.6, conc, { at: [1.2, 4.35, -2.8], ...NJ });
    b.box(8.4, 0.34, 0.14, white, { at: [1.2, 4.3, 0.06], ...NJ });
    for (const x of [-3.15, 5.55]) for (const z of [-0.5, -5.1]) b.box(0.26, 4.35, 0.26, white, { at: [x > 0 ? 5.3 : x, 0, z], ...NJ });

    // ---- the fire post: two bays with rolling shutters, one up
    const gh = 4.6;
    b.sym((s) => b.box(0.35, gh, 8.4, wall, { at: [GX + s * (GW / 2 - 0.175), 0, -4.0] }));
    b.box(GW, gh, 0.3, wall, { at: [GX, 0, -8.05] });
    b.box(0.5, gh, 0.7, wall, { at: [GX, 0, -0.15], ...NJ });
    b.box(GW, 0.75, 0.5, white, { at: [GX, 3.85, -0.05], ...NJ });
    b.box(GW + 0.7, 0.2, 9.2, conc, { at: [GX, gh, -3.9], ...NJ });
    b.sym((s) => b.box(GW + 0.7, 0.4, 0.14, wall, { at: [GX, gh + 0.2, -3.9 + s * 4.53], ...NJ }));
    b.sym((s) => b.box(0.14, 0.4, 9.2, wall, { at: [GX + s * (GW / 2 + 0.28), gh + 0.2, -3.9], ...NJ }));
    b.box(GW + 0.5, 0.12, 1.2, conc, { at: [GX, 3.72, 0.75], ...NJ });
    b.box(4.4, 0.42, 0.06, P.sindoor, { at: [GX, 4.02, 0.22], ...NJ });
    b.box(GW - 0.6, 0.04, 7.9, P.concreteDark, { at: [GX, 0.02, -4.0], ...NJ });
    const bw = GW / 2 - 0.62;
    b.sym((s) => {
      const x = GX + s * (GW / 4 - 0.02);
      const drop = s > 0 ? 3.2 : 0.35; // one shutter nearly down, one rolled up over the engine
      b.box(bw + 0.1, drop, 0.08, P.steel, { at: [x, 3.85 - drop, -0.2], ...NJ });
      for (let i = 1; i < drop / 0.4; i++) b.box(bw + 0.1, 0.05, 0.03, tint(P.steel, -0.08), { at: [x, 3.85 - i * 0.4, -0.145], ...NJ });
      b.box(0.9, 0.25, 0.08, P.sindoor, { at: [x, 3.86, 0.22], ...NJ });
    });
    engine(b, [GX - 2.15, 0.04, -3.6]);
    for (const x of [GX - 2.3, GX + 2.3]) b.window(1.6, 0.9, { at: [x, 2.6, -8.2], facing: '-z', frame, bars: [3, 1], border: 0.06 });
    b.panel(0.95, 2.05, P.doorGreen, { at: [GX, 0.05, -8.2], facing: '-z' });

    // ---- the drill tower: four floors on a concrete frame, a ladder, hoses hung to dry
    b.group({ at: [12.9, 0, -10.6] }, () => {
      const th = 11.6;
      for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) b.box(0.3, th, 0.3, white, { at: [x, 0, z], ...NJ });
      for (const y of [2.9, 5.8, 8.7]) {
        b.box(2.9, 0.16, 1.2, conc, { at: [0, y, -0.85], ...NJ });
        b.box(2.8, 0.75, 0.12, wall, { at: [0, y + 0.16, 1.3], ...NJ });
        b.box(0.12, 0.75, 2.6, wall, { at: [-1.3, y + 0.16, 0], ...NJ });
      }
      b.box(3.4, 0.18, 3.4, conc, { at: [0, th, 0], ...NJ });
      b.box(2.8, th, 0.14, wall, { at: [0, 0, -1.33], ...NJ });
      b.loose(() => {
        for (const x of [-0.7, -0.35, 0, 0.35]) b.box(0.13, 8.6, 0.05, P.gobarPlaster, { at: [x, 2.8, 0.7], ...NJ });
      });
      for (const z of [-0.3, 0.3]) b.box(0.06, th - 0.4, 0.06, P.steel, { at: [1.5, 0, z], ...NJ });
      for (let i = 1; i < 26; i++) b.box(0.05, 0.05, 0.6, P.steel, { at: [1.5, i * 0.43, 0], ...NJ });
    });

    // ---- the yard: a lock-up and store at the back, a low wall, trees, the flag
    b.box(8.0, 2.9, 3.4, wall, { at: [-9.6, 0, -12.6] });
    b.box(8.5, 0.16, 3.9, conc, { at: [-9.6, 2.9, -12.6], ...NJ });
    for (const x of [-11.8, -7.4]) {
      b.panel(1.1, 2.1, P.black, { at: [x, 0.08, -10.9], facing: '+z', depth: 0.03 });
      for (let i = 0; i < 6; i++) b.box(0.04, 2.1, 0.04, P.steel, { at: [x + (i - 2.5) * 0.18, 0.08, -10.84], ...NJ });
      b.panel(0.8, 0.45, P.black, { at: [x, 2.1, -14.3], facing: '-z' });
    }
    b.sym((s) => {
      for (const z of [-14.8]) b.box(12.4, 1.6, 0.22, mix(wall, white, 0.5), { at: [s * 9.7, 0, z] });
      b.box(0.22, 1.6, 29, mix(wall, white, 0.5), { at: [s * 15.7, 0, -0.4] });
      b.box(0.34, 0.1, 29, conc, { at: [s * 15.7, 1.6, -0.4], ...NJ });
    });
    b.box(9.4, 0.9, 0.22, mix(wall, white, 0.5), { at: [-11.0, 0, 14.0] });
    b.box(9.4, 0.1, 0.34, conc, { at: [-11.0, 0.9, 14.0], ...NJ });
    for (const x of [-6.2, -3.6]) b.box(0.5, 1.7, 0.5, white, { at: [x, 0, 14.0] });
    neem(b, 8.5, [-13.2, 0, 9.4]);
    b.tree(2, { at: [-9.6, 0, 11.4], kind: 'bush', color: P.leafDark });
    flagstaff(b, 9, [-6.6, 0, 8.0], [P.saffron, P.white, P.islamicGreen]);
    // a tube light over each door
    for (const [x, y, z] of [[dx, f0 + 2.34, zf + 1.6], [GX, 3.66, 0.8], [1.2, 4.3, -2.8]]) {
      b.box(1.2, 0.06, 0.08, P.windowLit, { at: [x, y, z], ...NJ });
      b.light([x, 0.08, z + 0.6], 4.2, 0xe4f0ff);
    }

    if (y2012) {
      // the mast: cameras half way, floodlights at the top
      b.cyl(0.17, 9.5, P.steel, { at: [-4.2, 0, 10.4], rTop: 0.1, segs: 8, ...NJ });
      b.box(2.0, 0.1, 0.1, P.steel, { at: [-4.2, 9.2, 10.4], ...NJ });
      for (const x of [-0.8, 0, 0.8]) b.box(0.5, 0.36, 0.14, x ? P.windowLit : P.white, { at: [-4.2 + x, 9.3, 10.55], ...NJ });
      b.box(1.3, 0.08, 0.08, P.steel, { at: [-4.2, 6.3, 10.4], ...NJ });
      b.sym((s) => b.box(0.2, 0.2, 0.5, P.white, { at: [-4.2 + s * 0.6, 6.05, 10.55], rot: [0.3, s * 0.5, 0], ...NJ }));
      b.sphere(0.17, P.black, { at: [-4.2, 6.0, 10.4], segs: 7, ...NJ });
      b.light([-3.4, 0.08, 12], 7, 0xf2f6ff);
      barricade(b, [-11.0, 0, 6.2], 4);
      barricade(b, [-11.0, 0, 5.4], 4);
      barricade(b, [-3.55, 0, 6.4], 2, Math.PI / 2);
      roofTank(b, [-8.4, top + 0.16, -6.2]);
      roofTank(b, [-7.0, top + 0.16, -6.2]);
      // the traffic booth: a round stand, a rail and an umbrella
      b.group({ at: [4.7, 0, 13.0] }, () => {
        b.cyl(0.95, 0.4, P.white, { segs: 12, ...NJ });
        b.cyl(0.97, 0.13, P.hoardingRed, { at: [0, 0.14, 0], segs: 12, ...NJ });
        b.loose(() => {
          b.cyl(0.045, 2.6, P.steel, { at: [0, 0.4, 0], segs: 6, ...NJ });
          for (let i = 0; i < 5; i++) b.box(0.05, 0.9, 0.05, P.doorBlue, { at: [Math.sin(i * 0.9 + 1.35) * 0.85, 0.4, Math.cos(i * 0.9 + 1.35) * 0.85], ...NJ });
          for (let i = 0; i < 2; i++) b.lathe([[1.35, 2.55], [0.75, 2.95], [0, 3.15]], i ? P.doorBlue : P.white, { segs: 4, start: i * Math.PI, sweep: Math.PI, ...NJ });
        });
      });
    }

    // ---- walking: the drive is clear from front to back
    b.collider(pw + 0.4, pd + 0.4, { at: [px, 0, pz] });
    b.collider(GW, 8.6, { at: [GX, 0, -4.0] });
    b.collider(3.4, 3.2, { at: [12.9, 0, -10.6] });
    b.collider(8.0, 3.4, { at: [-9.6, 0, -12.6] });
    b.sym((s) => {
      b.collider(0.4, 29, { at: [s * 15.7, 0, -0.4] });
      b.collider(12.4, 0.4, { at: [s * 9.7, 0, -14.8] });
    });
    b.collider(12.4, 0.5, { at: [-9.8, 0, 14.0] });
    if (y2012) b.collider(2, 2, { at: [4.7, 0, 13.0] });
  },
};
