import { P, donkey, flagMast, mix, tint, type BuildingDef } from '@ah/kit';
import { Sheet, Windows, arched, hole, pane, rect, slab, slope, wall, type Rect, type Side } from './shared';

/*
 * The barracks at Argos, made regular: four wings 8 m deep about a court of 40 x 28 m. It stands alone, 56 x 44 m under
 * the walls on a plot of 60 x 50. The fourth wing, at the back, went up a year after the others and is shown from the start.
 */
export const kapodistriasBarracks: BuildingDef = {
  id: 'kapodistrias-barracks',
  name: 'Barracks of the new state',
  style: 'Plain classicism of the first Greek state',
  date: '1828 to 1830',
  summary:
    'Ioannis Kapodistrias, governor of Greece from January 1828 until he was shot at Nafplio on 9 October 1831, has a country in ruins and an army of irregulars to turn into regiments. He has this shell rebuilt for cavalry: horses below, men above, a court to drill in. ' +
    'The walls are older. It began as a Venetian hospital of the 1690s and was a covered market and post station under Ottoman rule. ' +
    'Remains: three wings still stand at Argos. The model makes them regular and assumes the number of arches and windows. The back wing, for staff and officers, was added in 1830 and is drawn from a guess.',
  materials: ['lime-washed rubble', 'dressed stone round the arches', 'timber floors and roof', 'curved clay tiles'],
  modelledOn:
    'The Kapodistrias barracks at Argos, rebuilt by the architect Lambros Zavos of Ithaca. Corinth had no such building that is known',
  influences: ['french-engineers'],
  lookFor: [
    { label: 'Long plain front', note: 'One arch after another and no ornament. Order itself was the message, in the manner taught to French army engineers.', at: [-14, 3.2, 20.3] },
    { label: 'Drill court', note: 'Closed on all sides, 40 by 28 metres. In May 1899 King George I opened the first farm show of all Greece here.', at: [0, 0.6, 0] },
    { label: 'Horses below', note: 'Broad doors to the court and a stall for each horse. The stalls themselves are assumed.', at: [23.8, 2.0, 6] },
    { label: 'Men above', note: 'One long room to a wing with beds along the walls.', at: [23.5, 5.7, -11] },
    { label: 'Gate passage', note: 'A single way in, wide enough for a horseman and easy to guard.', at: [0, 3.9, 20.3] },
  ],
  revisions: [
    { year: 1894, note: 'A school for a time, since the roof of the town’s own school had fallen in 1893. Stable arches are glazed and benches replace the beds. Soldiers came back in 1905.' },
    { year: 1935, note: 'The back wing is pulled down in the 1930s; the year is a convention. By then the barracks had held Turkish prisoners of the Balkan Wars and, in the 1920s, refugees from Asia Minor. During the occupation of 1941 to 1944 people were questioned and tortured in it.' },
    { year: 1978, note: 'In March 1977 the town council voted to clear the site. Townspeople fought the vote, and in 1978 the state listed the building instead. The west wing is now the Byzantine Museum of the Argolid.' },
  ],
  build(b) {
    const cut = b.cutaway, school = b.since(1894), open = b.since(1935), museum = b.since(1978);
    const X = 28, x1 = 20, ZF = 20, zf = 12, ZB = -24, zb = -16, T = 0.8, F = 4.1, U = 7.9, cz = (ZF + ZB) / 2;
    const lime = P.limewash, trim = tint(P.porosStone, 0.02), wood = P.oak, tile = P.coppi, dk = P.oakDark, LOW = 1.1;

    // ---- ground
    slab(b, rect(-29.6, 29.6, ZB - 0.8, 24.6), 0, 0.05, mix(P.earth, P.gravel, 0.55)); slab(b, rect(-x1, x1, zb, zf), 0.05, 0.03, mix(P.gravel, P.sand, 0.4));
    slab(b, rect(-X, X, zf, ZF), 0, 0.12, P.cobble); b.sym((s) => slab(b, s < 0 ? rect(-X, -x1, ZB, zf) : rect(x1, X, ZB, zf), 0, 0.12, P.cobble));

    // ---- walls. Opened, the right wing loses its outer wall, its roof and the front half of its floor
    const W = (r: Rect, h = U, ops: Parameters<typeof wall>[5] = {}) => wall(b, r, 0, h, lime, ops);
    const gate = [hole('+z', 0, 3.4, 3.6, 0, 'round')];
    W(rect(-X, X, ZF - T, ZF), U, { ops: gate }); W(rect(-x1, x1, zf, zf + T), U, { ops: gate });
    W(rect(-X, -X + T, ZB, ZF - T)); W(rect(-x1 - T, -x1, ZB, zf + T)); W(rect(-X + T, -x1 - T, ZB, ZB + T));
    W(rect(X - T, X, ZB, cut ? zf : ZF - T), cut ? LOW : U); if (cut) { W(rect(X - T, X, zf, ZF - T)); slab(b, rect(X - T, X, ZB, ZB + T), LOW, U - LOW, lime); }
    W(rect(x1, x1 + T, ZB, zf + T)); W(rect(x1 + T, X - T, ZB, ZB + T)); W(rect(x1 + T, X - T, zf, zf + T));
    b.sym((s) => W(s < 0 ? rect(-2.6, -2.1, zf + T, ZF - T) : rect(2.1, 2.6, zf + T, ZF - T), F));
    if (!open) { W(rect(-x1, x1, ZB, ZB + T)); W(rect(-x1, x1, zb - T, zb)); }
    // plinth, string course and eaves
    const mo = new Sheet(), ring = (y: number, h: number, e: number, r: Rect, out: number, skip: string[] = []) => { const q = e * out; if (!skip.includes('+z')) mo.box((r.x0 + r.x1) / 2, y, r.z1 + q / 2, r.x1 - r.x0 + e * 2, h, e, true); if (!skip.includes('-z')) mo.box((r.x0 + r.x1) / 2, y, r.z0 - q / 2, r.x1 - r.x0 + e * 2, h, e, true); if (!skip.includes('-x')) mo.box(r.x0 - q / 2, y, (r.z0 + r.z1) / 2, e, h, r.z1 - r.z0, true); if (!skip.includes('+x')) mo.box(r.x1 + q / 2, y, (r.z0 + r.z1) / 2, e, h, r.z1 - r.z0, true); };
    const all = rect(-X, X, ZB, ZF), skipR = [...(cut ? ['+x'] : []), ...(open ? ['-z'] : [])];
    ring(F, 0.2, 0.12, all, 1, skipR); ring(U - 0.3, 0.3, 0.22, all, 1, skipR);
    if (cut) mo.box(X + 0.06, F, 16, 0.12, 0.2, 8, true).box(X + 0.11, U - 0.3, 16, 0.22, 0.3, 8, true);
    mo.put(b, trim);

    // ---- arches below, windows above
    const wn = new Windows(), ar = new Sheet(), fill = new Sheet(), leaf = new Sheet(), gl = new Sheet(), br = new Sheet();
    const arch = (s: Side, face: number, p: number, w: number, h: number, kind: 'door' | 'glass') => {
      ar.on(s, face, arched(p, 0.05, w + 0.5, h + 0.25, 8), 0.05); fill.on(s, face, arched(p, 0.05, w, h, 8), 0.07);
      if (kind === 'door') { leaf.on(s, face, pane(p - w * 0.25, 0.05, w * 0.47, h - w / 2), 0.1).on(s, face, pane(p + w * 0.25, 0.05, w * 0.47, h - w / 2), 0.1); return; }
      leaf.on(s, face, pane(p, 0.05, w, 0.9), 0.1); gl.on(s, face, arched(p, 0.95, w - 0.12, h - 1.0, 8), 0.09); br.on(s, face, pane(p, 0.95, 0.07, h - 1.1), 0.11).on(s, face, pane(p, h - w / 2, w - 0.12, 0.07), 0.11);
    };
    const front = Array.from({ length: 17 }, (_, i) => (i - 8) * 3.2);
    for (const p of front) { if (p) arch('+z', ZF, p, 1.9, 3.1, school || Math.round(p / 3.2) % 2 ? 'glass' : 'door'); wn.add('+z', ZF, p, F + 0.95, 1.05, 1.8, { leaf: 'open' }); }
    const side = Array.from({ length: 13 }, (_, i) => cz + (i - 6) * 3.3);
    for (const p of side) for (const s of ['-x', '+x'] as const) { if (cut && s === '+x' && p < zf + 0.6) continue; const f = s === '+x' ? X : -X; arch(s, f, p, 1.5, 2.8, 'glass'); wn.add(s, f, p, F + 0.95, 1.05, 1.8, { leaf: 'open' }); }
    for (const p of [-15.4, -11.8, -8.2, -4.6, 4.6, 8.2, 11.8, 15.4]) { arch('-z', zf, p, 2.0, 3.1, 'door'); wn.add('-z', zf, p, F + 0.95, 1.05, 1.8, { sill: false }); if (!open) { arch('+z', zb, p, 2.0, 3.1, school ? 'glass' : 'door'); wn.add('+z', zb, p, F + 0.95, 1.05, 1.8, { sill: false }); } }
    wn.add('-z', zf, 0, F + 0.95, 1.05, 1.8, { sill: false });
    for (const p of [-12.6, -9, -5.4, -1.8, 1.8, 5.4, 9]) for (const s of ['+x', '-x'] as const) { const f = s === '+x' ? -x1 : x1; arch(s, f, p, 2.0, 3.1, museum || (school && p % 3.6 > 0) ? 'glass' : 'door'); wn.add(s, f, p, F + 0.95, 1.05, 1.8, { sill: false }); }
    if (open) b.sym((s) => { for (const p of [s * 22.2, s * 25.8]) { arch('-z', ZB, p, 1.5, 2.8, 'glass'); wn.add('-z', ZB, p, F + 0.95, 1.05, 1.8); } });
    else for (const p of front) { wn.add('-z', ZB, p, F + 0.95, 1.05, 1.8, { leaf: 'open' }); wn.add('-z', ZB, p, 1.3, 1.0, 1.7); }
    ar.put(b, trim); fill.put(b, tint(dk, -0.15), { glow: false }); leaf.put(b, museum ? P.shutterGreen : wood, { glow: false }); gl.put(b, P.windowDark, { mat: 'glass' }); br.put(b, P.white);
    wn.put(b, trim, P.white, museum ? P.shutterGreen : tint(wood, -0.03));
    const gr = new Sheet(), oo = arched(0, 0.05, 4.3, 4.05, 10), ii = arched(0, 0.05, 3.4, 3.55, 10);
    for (const [s, f] of [['+z', ZF], ['-z', zf]] as const) for (let k = 1; k < oo.length; k++) { const n = (k + 1) % oo.length; gr.on(s, f, [ii[k], oo[k], oo[n], ii[n]], 0.07); }
    gr.put(b, trim);
    b.sym((s) => b.box(1.6, 2.9, 0.12, wood, { at: [s * 1.62, 0.1, ZF - T - 0.85], rotY: Math.PI / 2, jitter: false }));
    b.panel(2.6, 0.8, trim, { at: [0, F + 0.05, ZF], depth: 0.1 }); // a blank board where a name or a crown would be

    // ---- upper floors
    slab(b, rect(-X + T, -x1 - T, ZB + T, ZF - T), F - 0.05, 0.25, wood); slab(b, rect(-x1 - T, X - T, zf + T, ZF - T), F - 0.05, 0.25, wood); slab(b, rect(x1 + T, X - T, ZB + T, cut ? -6 : zf), F - 0.05, 0.25, wood); if (!open) slab(b, rect(-x1, x1, ZB + T, zb - T), F - 0.05, 0.25, wood);
    if (cut) { const jo = new Sheet(); for (let z = -5.2; z < zf; z += 1.6) jo.box(24, F - 0.05, z, X - x1 - T - 0.2, 0.22, 0.2, true); jo.put(b, wood); }
    // the right wing: stalls and horses, beds; later desks
    const fu = new Sheet(), bed = new Sheet(), dk2 = new Sheet();
    for (let z = 10.4; z > -22; z -= 2.6) if (!museum) fu.box(26.0, 0.12, z, 2.3, 1.2, 0.1); if (!museum) fu.box(26.9, 0.12, -5.5, 0.5, 0.75, 33);
    const desks = school && !open;
    if (!museum) for (let z = -7.4; z > -22.5; z -= 1.7) { if (desks) { dk2.box(23.0, F + 0.2, z, 2.6, 0.72, 0.4).box(23.0, F + 0.2, z + 0.65, 2.6, 0.42, 0.28); } else { bed.box(22.0, F + 0.55, z, 1.9, 0.18, 0.85); bed.box(26.0, F + 0.55, z, 1.9, 0.18, 0.85); fu.box(22.0, F + 0.2, z, 1.95, 0.35, 0.8).box(26.0, F + 0.2, z, 1.95, 0.35, 0.8); } }
    fu.put(b, wood); b.loose(() => { dk2.put(b, wood); }); b.loose(() => { bed.put(b, P.linenSail); });
    if (desks) { b.box(0.1, 1.2, 2.4, P.black, { at: [21.0, F + 1.1, -14], jitter: false }); }
    const horse = (x: number, z: number, r: number, c: number) => b.group({ at: [x, 0.12, z], scale: 1.32 }, () => donkey(b, [0, 0, 0], r, { color: c }));
    if (!school) { horse(25.4, 9.1, Math.PI / 2, 0x6a4a34); horse(25.4, 3.9, Math.PI / 2, 0x4c3a2e); horse(25.4, -1.3, Math.PI / 2, 0x80604a); horse(-6, -3, 0.4, 0x5c4232); horse(-9, -5, 0.4, 0x7a5a42); }
    if (museum) for (const [x, z, h] of [[23, 8, 1.2], [25, 5, 0.8], [23.4, 1.5, 1.4], [25.4, -2, 1.0]] as const) { b.box(0.9, 0.45, 0.9, P.concreteWhite, { at: [x, 0.12, z], jitter: false }); b.box(0.55, h, 0.22, P.marble, { at: [x, 0.57, z], rotY: 0.5, jitter: false }); }

    // ---- roofs: a ring of hipped wings
    const ov = 0.55, y0 = U + 0.02, rise = 2.1, half = 4, y1 = y0 + rise, R = { y0, y1, color: tile, step: 1.3, under: wood };
    const H = half + ov, xm = 24, zmF = 16, zmB = -20;
    slope(b, '+z', [0, zmF], { ...R, D: H, D1: 0, a: [-X - ov, X + ov], i: [-xm, xm] });
    slope(b, '-z', [0, zmF], { ...R, D: H, D1: 0, a: [-x1 + ov, x1 - ov], i: [-xm, xm] });
    const wing = (s: number) => {
      const oS: Side = s > 0 ? '+x' : '-x', iS: Side = s > 0 ? '-x' : '+x', c: [number, number] = [s * xm, 0];
      slope(b, oS, c, { ...R, D: H, D1: 0, a: [ZB - ov, ZF + ov], i: [zmB, zmF] });
      slope(b, iS, c, { ...R, D: H, D1: 0, a: [open ? ZB - ov : zb + ov, zf - ov], i: [zmB, zmF] });
      if (open) slope(b, '-z', [s * xm, zmB], { ...R, D: H, D1: 0, a: [-H, H], i: [0, 0] });
    };
    wing(-1); if (!cut) wing(1);
    else { // the corner of the front wing closed by its own hip, the trusses of the opened wing
      slope(b, '+x', [xm, 0], { ...R, D: H, D1: 0, a: [zf - ov, ZF + ov], i: [zmF, zmF] });
      const tr = new Sheet(); for (const z of [-18.6, -11.2, -3.8, 3.6]) { tr.box(xm, U - 0.05, z, 8 - T, 0.24, 0.22, true); tr.box(xm, U + 0.19, z, 0.2, rise - 0.3, 0.2); for (const e of [-1, 1]) b.beam([xm + e * 3.8, U + 0.2, z], [xm, y1 - 0.05, z], 0.18, 0.2, wood, { jitter: false }); } tr.put(b, wood);
      for (const z of [-18.6, -11.2, -3.8, 3.6]) b.box(0.24, U - LOW, 0.24, wood, { at: [X - 0.4, LOW, z], jitter: false });
    }
    if (!open) { slope(b, '-z', [0, zmB], { ...R, D: H, D1: 0, a: [-X - ov, cut ? x1 + ov : X + ov], i: [-xm, cut ? x1 + ov : xm] }); slope(b, '+z', [0, zmB], { ...R, D: H, D1: 0, a: [-x1 + ov, x1 - ov], i: [-xm, cut ? x1 + ov : xm] }); }
    const rd = (x: number, z: number, w: number, d: number) => b.box(w, 0.2, d, tint(tile, 0.05), { at: [x, y1 + 0.1, z], jitter: false });
    rd(0, zmF, xm * 2, 0.34); rd(-xm, -2, 0.34, 36); if (!cut) rd(xm, -2, 0.34, 36); if (!open) rd(cut ? -1.7 : 0, zmB, cut ? 44.4 : xm * 2, 0.34);
    for (const [x, z] of [[-12, 17.6], [12, 17.6], [-24.9, -6], ...(open ? [] : [[-8, -21.6], [8, -21.6]])]) { b.box(0.7, 2.6, 0.7, lime, { at: [x, U + 0.7, z], jitter: false }); b.box(0.85, 0.14, 0.85, trim, { at: [x, U + 3.3, z], jitter: false }); }

    // ---- the court: flagstaff, trough; what is left of the back wing
    flagMast(b, 10, [0, 0.08, -4], { color: P.white, pennants: [P.shutterBlueLevant], len: 2 }); b.box(1.6, 0.4, 1.6, trim, { at: [0, 0.08, -4], jitter: false });
    b.box(4.2, 0.6, 0.9, trim, { at: [-14, 0.08, 6], jitter: false }); b.box(3.9, 0.04, 0.6, P.water, { at: [-14, 0.66, 6], jitter: false });
    if (open) { const g = new Sheet(); for (const z of [ZB + 0.4, zb - 0.4]) g.box(0, 0.05, z, 39, 0.16, 0.7); g.put(b, P.rubble); for (const x of [-14, -7, 7, 14]) b.tree(5.5, { at: [x, 0.05, -20], kind: 'round', color: P.citrusLeaf }); }
    if (museum) { b.lasting(() => { for (const [x, z, r] of [[-8, 4, 0.3], [-5, 5, 1.2], [6, 4.5, 0.8], [9, 2, 0], [12, 5, 0.5]] as const) b.box(1.3, 0.55, 0.7, P.marble, { at: [x, 0.08, z], rotY: r, jitter: false }); }); b.lasting(() => { for (const [x, h] of [[-10.5, 1.8], [14.6, 2.4]] as const) b.cyl(0.3, h, P.marble, { at: [x, 0.08, 7], segs: 10, jitter: false }); }); }
    b.light([0, 0, 22], 5, 0xffcf8a); b.light([0, 0, 8], 5, 0xffcf8a);
  },
};
