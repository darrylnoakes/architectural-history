import { P, car, flagMast, mix, tint, type BuildingDef } from '@ah/kit';
import { Sheet, pane, rect, slab, type Side, type V3 } from './shared';

export const townHall: BuildingDef = {
  id: 'town-hall',
  name: 'Town hall',
  style: 'Concrete of the 1960s, often called Brutalist',
  date: '1967',
  summary:
    'An elected mayor and council run the town from here, under the laws of the State of Israel: rates, water, schools, building permits, rubbish. Three floors of raw concrete stand on eight piers, each floor wider than the one below, so that every storey shades the next and the ground stays open as a shaded square. ' +
    'Records: the municipality was set up again after 1948, when most of the Arab inhabitants had been expelled. In 1967 its counters served immigrants from many countries, among them Morocco, Tunisia, Romania, Bulgaria, Turkey and India, and a smaller number of Arab citizens, both those who had stayed and families moved here from other places.',
  materials: ['reinforced concrete, left as it came from the boards', 'precast concrete sun breakers', 'aluminium windows', 'terrazzo and concrete paving'],
  modelledOn:
    'The town hall of Bat Yam, by Alfred Neumann, Zvi Hecker and Eldar Sharon, won in competition in 1958 and finished about 1963: an upturned stepped pyramid round an inner court, with tall light shafts on the roof, which have since been removed. This one is plainer and has a single wedge on the roof. Lod and Ramla have town halls of their own, and the model is not a record of either',
  influences: [],
  lookFor: [
    { label: 'Floors that grow', note: 'The top floor is the widest. In a hot country a building that leans outward makes its own shade; it also needs heavy beams.', at: [16.2, 13.4, 5] },
    { label: 'Sun breakers', note: 'Pointed fins of precast concrete stand in front of the glass and stop the low sun from east and west. Air-conditioning was still rare.', at: [-6, 9.8, 9.6] },
    { label: 'Inner court', note: 'The offices open on a well in the middle, shaded by a row of concrete blades, which draws the warm air up and out.', at: [0, 16.6, -3] },
    { label: 'Eight piers', note: 'The whole weight comes down on eight stout piers, and the ground between them stays open as a public place.', at: [-8.5, 2.2, 5.4] },
    { label: 'Council chamber', note: 'The wedge on the roof is the council’s meeting room, lit by a tall sloping window at the back.', at: [-10, 18.6, -4.6] },
    { label: 'Pool without water', note: 'Many squares of these years were given a pool. Water was dear, pumps broke, and most were soon dry.', at: [-13, 0.4, 15.5] },
  ],
  revisions: [
    { year: 2008, note: 'By 2008 a glass lift stands against the east side, so that people in wheelchairs can reach every floor, and air-conditioning units are fixed to the fronts.' },
  ],
  build(b) {
    const later = b.since(2008);
    const raw = P.concreteRaw, pale = tint(raw, 0.05), dark = tint(raw, -0.09), q = { jitter: false as const };
    const PL = 0.5, FH = 3.6, Y0 = 4.6, cz = -3;
    // half widths of the three floors
    const hw = [13, 14.5, 16], hd = [8, 9.5, 11], wx = 5.2, wz = 3.2; // wx, wz: the well over the inner court

    // ---- the square: paving in broad bands, the platform, steps and ramp
    slab(b, rect(-24.5, 24.5, -21.5, 21.5), 0.02, 0.05, tint(P.concrete, 0.02));
    const j = new Sheet(); for (let i = 0; i < 9; i++) j.poly([-24.5, 0.08, 20 - i * 4.8], [24.5, 0.08, 20 - i * 4.8], [24.5, 0.08, 19.2 - i * 4.8], [-24.5, 0.08, 19.2 - i * 4.8]);
    j.put(b, tint(P.concrete, -0.05));
    slab(b, rect(-13.5, 13.5, cz - 9, cz + 9), 0, PL, dark); b.deck(27, 18, PL, { at: [0, 0, cz] });
    b.stairs(9, PL, 1.2, 3, pale, { at: [-3, 0, cz + 9.6], ...q });
    const rp = new Sheet(); rp.poly([5, 0.06, cz + 15], [8, 0.06, cz + 15], [8, PL, cz + 9], [5, PL, cz + 9]).poly([5, 0, cz + 15], [5, PL, cz + 9], [5, 0, cz + 9]).poly([8, 0, cz + 15], [8, 0, cz + 9], [8, PL, cz + 9]);
    rp.box(4.9, 0, cz + 12, 0.18, 0.95, 6).box(8.1, 0, cz + 12, 0.18, 0.95, 6); rp.put(b, pale);

    // ---- eight piers, tapering downwards, and the glazed entrance hall round the inner court
    for (const x of [-9.6, -3.6, 3.6, 9.6]) for (const s of [-1, 1]) {
      const z = cz + s * 6.1;
      b.lathe([[0.75, PL], [1.35, Y0]], raw, { at: [x, 0, z], segs: 4, rotY: Math.PI / 4 }); b.collider(1.3, 1.3, { at: [x, 0, z] });
    }
    const hall = new Sheet(), mull = new Sheet();
    const face = (S: Sheet, s: Side, f: number, p: number, y: number, w: number, h: number, out: number) => S.on(s, f, pane(p, y, w, h), out);
    for (const [s, f, p, w] of [['+z', cz + 4.2, 0, 12.6], ['-z', cz - 4.2, 0, 12.6], ['+x', 6.3, cz, 8.4], ['-x', -6.3, cz, 8.4]] as const) { face(hall, s, f, p, PL, w, Y0 - PL, 0); for (let i = 0; i <= 6; i++) face(mull, s, f, p - w / 2 + (w * i) / 6, PL, 0.14, Y0 - PL, 0.04); }
    hall.put(b, P.windowDark, { mat: 'glass' }); mull.put(b, P.white);
    b.collider(12.6, 8.4, { at: [0, 0, cz] });
    b.panel(2.4, 2.5, P.frescoOchre, { at: [-3, PL, cz + 4.2], depth: 0.06 });

    // ---- three floors: a ring of concrete with a band of glass, fins, parapet
    const slabs = new Sheet(), glA = new Sheet(), glB = new Sheet(), fin = new Sheet(), well = new Sheet();
    for (let i = 0; i < 3; i++) {
      const X = hw[i], Z = hd[i], y = Y0 + i * FH;
      // the spandrel of each floor, open over the court
      const w = X - wx, d = Z - wz;
      for (const s of [-1, 1]) { slabs.box(s * (wx + w / 2), y, cz, w, 1.2, wz * 2, true); slabs.box(0, y, cz + s * (wz + d / 2), X * 2, 1.2, d, true); }
      // glass, set back behind the fins
      const gx = X - 0.95, gz = Z - 0.95, gy = y + 1.2, gh = FH - 1.2;
      const nx = 10 + i, nz = 6 + i;
      const row = (s: Side, f: number, c: number, L: number, n: number) => {
        const pitch = L / n;
        for (let k = 0; k < n; k++) face((k * 3 + i * 2 + (s === '+z' ? 0 : 1)) % 5 < 3 ? glA : glB, s, f, c - L / 2 + (k + 0.5) * pitch, gy, pitch, gh, 0);
        const o = s === '+z' || s === '+x' ? 1 : -1, ax = s.endsWith('z');
        for (let k = 0; k <= n; k++) {
          const u = c - L / 2 + k * pitch, a = 0.42, D = 0.95;
          const P3 = (v: number, e: number, yy: number): V3 => (ax ? [u + v * o, yy, f + e * o] : [f + e * o, yy, u - v * o]);
          fin.poly(P3(-a, 0, gy), P3(0, D, gy), P3(0, D, gy + gh), P3(-a, 0, gy + gh)).poly(P3(0, D, gy), P3(a, 0, gy), P3(a, 0, gy + gh), P3(0, D, gy + gh));
        }
      };
      row('+z', cz + gz, 0, gx * 2, nx); row('-z', cz - gz, 0, gx * 2, nx); row('+x', gx, cz, gz * 2, nz); row('-x', -gx, cz, gz * 2, nz);
      // galleries round the well
      for (const [s, f, c, L] of [['-z', cz + wz, 0, wx * 2], ['+z', cz - wz, 0, wx * 2], ['-x', wx, cz, wz * 2], ['+x', -wx, cz, wz * 2]] as const) { face(well, s, f, c, gy, L, gh, 0); if (!i) face(well, s, f, c, PL, L, Y0 - PL, 0); }
    }
    const RY = Y0 + 3 * FH;
    for (const s of [-1, 1]) { slabs.box(s * (wx + (16 - wx) / 2), RY, cz, 16 - wx, 0.9, wz * 2, true); slabs.box(0, RY, cz + s * (wz + (11 - wz) / 2), 32, 0.9, 11 - wz, true); }
    slabs.put(b, raw); fin.put(b, pale); well.put(b, P.windowDark, { mat: 'glass' });
    glA.put(b, P.glassDark, { mat: 'glass', glow: false }); glB.put(b, P.windowDark, { mat: 'glass' });
    b.box(wx * 2, 0.05, wz * 2, pale, { at: [0, PL + 0.02, cz], ...q }); b.box(4, 0.3, 2, P.shutterBlueLevant, { at: [0, PL + 0.05, cz], ...q });

    // ---- on the roof: the wedge of the council chamber, the skylight over the court, tank and stair head
    const RT = RY + 0.9;
    const deck = new Sheet(), br = new Sheet();
    for (const s of [-1, 1]) { const q0 = (x0: number, x1: number, z0: number, z1: number) => deck.poly([x0, RT + 0.03, cz + z1], [x1, RT + 0.03, cz + z1], [x1, RT + 0.03, cz + z0], [x0, RT + 0.03, cz + z0]); if (s > 0) q0(wx + 0.3, 15.5, -10.5, 10.5); else q0(-15.5, -wx - 0.3, -10.5, 10.5); if (s > 0) q0(-wx - 0.3, wx + 0.3, wz + 0.3, 10.5); else q0(-wx - 0.3, wx + 0.3, -10.5, -wz - 0.3); }
    deck.put(b, tint(P.concrete, 0.06));
    // the court is open to the sky under a row of deep concrete blades
    for (let i = 0; i < 6; i++) br.box(-4.4 + i * 1.76, RT - 0.9, cz, 0.16, 1.2, wz * 2 + 0.1, true);
    br.put(b, pale);
    b.extrude([[-4.2, 0], [4.6, 0], [6.4, 4.4], [5.2, 4.4], [-4.2, 1.3]], 9, raw, { at: [-10, RT, cz], rotY: Math.PI / 2, ...q });
    const cg = new Sheet(); cg.poly([-6.0, RT + 0.8, cz - 5.0], [-14.0, RT + 0.8, cz - 5.0], [-14.0, RT + 3.8, cz - 6.22], [-6.0, RT + 3.8, cz - 6.22]); cg.put(b, P.windowDark, { mat: 'glass' });
    b.box(3.2, 2.4, 3, raw, { at: [11, RT, cz - 6], ...q }); b.cyl(1.1, 1.6, P.white, { at: [11, RT + 2.4, cz - 6], segs: 8, ...q });

    // ---- the dry pool, flagpoles, benches, planters
    const pool = new Sheet(); pool.box(-15, 0.05, 11.6, 11, 0.5, 0.4).box(-15, 0.05, 18.2, 11, 0.5, 0.4).box(-20.3, 0.05, 14.9, 0.4, 0.5, 6.2).box(-9.7, 0.05, 14.9, 0.4, 0.5, 6.2).box(-15, 0.05, 14.9, 1.6, 1.3, 1.6);
    for (const x of [12, 16.5, 21]) pool.box(x, 0.05, 12.4, 2.6, 0.45, 0.6);
    pool.put(b, pale); slab(b, rect(-20, -10, 11.9, 18), 0.06, 0.05, mix(P.concrete, P.shutterBlueLevant, 0.22));
    const dry = new Sheet(); for (let i = 0; i < 9; i++) { const x = b.range(-19.4, -11.4), z = b.range(12.2, 17), w = b.range(0.4, 1.4); if (Math.abs(x + 15) < 1.8 && Math.abs(z - 14.9) < 1.8) continue; dry.poly([x, 0.13, z + w * 0.6], [x + w, 0.13, z + w * 0.4], [x + w * 0.8, 0.13, z], [x + 0.1, 0.13, z + 0.1]); }
    dry.put(b, P.mudPlasterLevant);
    const cloth = [P.linenSail, P.shutterBlueLevant, P.linenSail];
    cloth.forEach((c, i) => flagMast(b, 9, [11 + i * 2.6, 0.06, 17.4], { color: P.white, pennants: [c], len: 1.7, r: 0.07 }));
    for (const x of [-8, 0, 8]) b.light([x, PL + 0.1, cz + 7.2], 4, 0xdfeaff);
    b.light([-3, PL, cz + 11], 3.4, 0xdfeaff);
    if (!later) { car(b, 'sixties', P.white, [21.4, 0.06, 2], 0); car(b, 'sixties', P.frescoOchre, [21.4, 0.06, 8], 0); }
    else {
      car(b, 'modern', P.white, [21.4, 0.06, 2], 0);
      // the lift, with a landing to each floor
      const g = new Sheet(), fr = new Sheet(), Lx = 18.2;
      g.box(Lx, 0.05, cz + 2, 2.2, RT + 1.6, 2.4); g.put(b, P.glassDark, { mat: 'glass' });
      for (const u of [-1, 1]) for (const v of [-1, 1]) fr.box(Lx + u * 1.12, 0.05, cz + 2 + v * 1.22, 0.14, RT + 1.7, 0.14);
      for (let i = 0; i < 3; i++) { fr.box(Lx, Y0 + i * FH + 1.0, cz + 2, 2.4, 0.18, 2.6); fr.box((hw[i] - 1 + Lx - 1.1) / 2, Y0 + i * FH + 1.0, cz + 2, Lx - 0.1 - hw[i], 0.2, 1.8); }
      fr.put(b, P.white); b.collider(2.4, 2.6, { at: [Lx, 0, cz + 2] });
      const ac = new Sheet(), fan = new Sheet();
      for (let i = 0; i < 11; i++) { const f = i % 3, x = -11 + i * 2.2; ac.box(x, Y0 + f * FH + 0.3, cz + hd[f] + 0.2, 0.85, 0.6, 0.36, true); fan.on('+z', cz + hd[f] + 0.38, pane(x - 0.12, Y0 + f * FH + 0.38, 0.42, 0.42), 0.02); }
      for (let i = 0; i < 5; i++) ac.box(8 + (i % 3) * 1.6, RT, cz + 4 + (i > 2 ? 2 : 0), 1.1, 1.0, 1.1);
      ac.put(b, P.white); fan.put(b, P.glassDark, { glow: false });
    }
  },
};
