import { P, carob, cisternHead, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, graveBench, lamp, stones, type Bx, type V } from './shared';

/*
 * The front (+Z) looks away from Mecca, so the prayer niche is in the back wall and the graves lie along X.
 * Chamber 8.6 m square outside, centre z = -5.8, its front wall at -1.5; the porch in front of it to z = 4.4.
 */
const CZ = -5.8, W = 8.6, T = 0.8, H = 5.4, PH = 4.5, PW = 9.8, PD = 5.9, PZ = 1.45, DR = 3.55;

export const domedShrine: BuildingDef = {
  id: 'domed-shrine',
  name: 'Saint’s tomb (maqam)',
  style: 'Mamluk, on an older core',
  date: '1274 to today',
  summary:
    'A saint’s tomb of the kind that stood outside most towns and villages of the plain. At Yavne, whose shrine is the model for this one, people came to pray beside the grave of a companion of the Prophet Muhammad, Abu Hurayra, and to ask for help in illness or trouble. Another tomb of the same man is shown at Medina, and he may well lie in neither. ' +
    'Families buried their own dead in the yard to be near him. The graves lie across the direction of Mecca, so that the dead on their right side face it. ' +
    'Jewish travellers from the late 1200s on took the same tomb for that of Rabban Gamaliel, a sage of about AD 100. What is shown here after 1948 is what happened at Yavne, then the village of Yibna: its people fled or were expelled in May and June 1948, and the shrine has since been kept and visited as Gamaliel’s tomb.',
  materials: ['local sandstone and limestone', 'lime plaster over the domes', 'marble columns from older buildings', 'cloth over the cenotaph'],
  modelledOn:
    'The tomb of Abu Hurayra at Yavne, 17 km south-west of Lod. The domed room is older than 1274, when the porch was added for the sultan Baybars by Khalil ibn Shawar, governor of Ramla; more work followed in 1292, for the sultan al-Ashraf Khalil. The yard, the tree and the shape of the vaulting under the dome are typical and not copied.',
  influences: ['mamluk-manner'],
  revisions: [
    { year: 1950, note: 'The old graves in the yard are gone, and the building is a Jewish shrine to Rabban Gamaliel under Israel’s religious authorities, as happened at Yavne. The year is approximate: the graves there were cleared in stages up to the 1960s.' },
  ],
  lookFor: [
    { label: 'Porch of six domes', note: 'Three pointed arches wide and two deep, each bay under its own small dome. It gave pilgrims shade and a place to pray.', at: [1.6, 5.3, 3.0] },
    { label: 'Borrowed columns', note: 'The marble shafts and capitals came from Byzantine buildings several centuries older. Such pieces were prized and often reused.', at: [-1.6, 1.8, 4.4] },
    { label: 'Great dome', note: 'A plastered dome on an eight-sided drum marks the tomb from far across the plain.', at: [-1.4, 8.2, -5.8] },
    { label: 'Cenotaph', note: 'A block over the grave, under a green cloth while the place was a Muslim shrine, with four marble posts at its corners. The body, if there is one, lies in the ground below.', at: [0, 1.2, -5.6] },
    { label: 'Graves in the yard', note: 'Until 1948 the yard at Yavne held low plastered graves with a stone at head and foot, all lying the same way.', at: [8.6, 0.6, -4.4] },
  ],
  build(b) {
    const cut = b.cutaway, c = P.mizziLimestone, wash = P.vaultPlaster, later = b.since(1950);
    // ---- the yard and its wall
    b.box(24.4, 0.07, 26.4, tint(P.rendzinaSoil, 0.09), { at: [0, -0.01, 0], jitter: false });
    b.box(3.0, 0.05, 8.4, tint(c, -0.03), { at: [0, 0.06, 8.8] });
    const w = tint(P.fieldStone, 0.04), wh = 1.7;
    b.ashlar(24.6, wh, 0.55, w, { at: [0, 0, -13.2], manner: 'rubble', only: ['-z'], stones: 70, seed: 2 });
    for (const s of [1, -1]) {
      b.ashlar(0.55, wh, 26.4, w, { at: [s * 12.3, 0, 0], manner: 'rubble', only: [s > 0 ? '+x' : '-x'], stones: 70, seed: 3 });
      b.ashlar(10.6, wh, 0.55, w, { at: [s * 7.0, 0, 13.2], manner: 'rubble', only: ['+z'], stones: 40, seed: 4 });
      b.collider(0.55, 26.4, { at: [s * 12.3, 0, 0] });
      b.collider(10.6, 0.55, { at: [s * 7.0, 0, 13.2] });
    }
    b.collider(24.6, 0.55, { at: [0, 0, -13.2] });
    b.archway(3.6, 3.1, c, { at: [0, 0, 13.2], t: 0.75, shape: 'pointed', open: 1.9, openH: 2.55 });

    // ---- the room of the tomb: a flight of one step, four walls, drum and dome
    b.box(PW + 0.7, 0.16, 15.4, tint(c, -0.02), { at: [0, 0, -2.75], jitter: false });
    const y = 0.16, zf = CZ + W / 2, zb = CZ - W / 2, win = { sill: 1.5, w: 0.8, h: 1.5, color: tint(c, -0.4), reveal: 0.35 };
    b.ashlar(W, H, T, c, { at: [0, y, zb + T / 2], only: ['-z'], stones: 70, seed: 5 });
    b.ashlar(W, H, T, c, { at: [0, y, zf - T / 2], only: ['+z'], stones: 60, seed: 6, openings: [{ w: 1.25, h: 2.3, color: cut ? null : tint(P.cedarBeam, -0.12), through: cut, surround: P.marble, reveal: 0.3 }] });
    b.ashlar(T, H, W - 2 * T, c, { at: [-W / 2 + T / 2, y, CZ], only: ['-x'], stones: 60, seed: 7, openings: [{ side: '-x', ...win }] });
    b.ashlar(T, cut ? 1.1 : H, W - 2 * T, c, { at: [W / 2 - T / 2, y, CZ], only: ['+x'], stones: cut ? 24 : 60, seed: 8, openings: cut ? [] : [{ side: '+x', ...win }] });
    b.collider(W, W, { at: [0, 0, CZ] });
    // a blank marble panel over the door
    b.box(1.7, 0.5, 0.08, P.marble, { at: [0, 2.95, zf + 0.02] });
    const top = y + H, dh = 1.0, dome: [number, number][] = [];
    for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI / 2; dome.push([DR * Math.cos(a), DR * (0.96 * Math.sin(a) + 0.07 * Math.pow(i / 9, 5))]); }
    if (!cut) {
      b.box(W + 0.14, 0.2, W + 0.14, wash, { at: [0, top, CZ] });
      b.indoDome(DR, wash, { at: [0, top + 0.2, CZ], profile: 'hemisphere', rise: 1.03, drum: { h: dh, sides: 8 }, finial: 'none', segs: 24, rows: 9 });
    } else {
      // half of the dome, seen from inside
      const X = W / 2 + 0.07, inn = 0.3, B = new Bag(), In = new Bag(), E = new Bag(), yd = top + 0.2 + dh;
      B.box([-X / 2, top, CZ, X, 0.2, 2 * X]);
      const oc = (r: number, k: number, h: number): V => { const a = Math.PI + (k / 4) * Math.PI; return [Math.sin(a) * r, h, CZ + Math.cos(a) * r]; };
      for (let k = 0; k < 4; k++) {
        B.quad(oc(DR + 0.12, k, top + 0.2), oc(DR + 0.12, k + 1, top + 0.2), oc(DR + 0.12, k + 1, yd), oc(DR + 0.12, k, yd));
        B.quad(oc(DR + 0.12, k, yd), oc(DR + 0.12, k + 1, yd), oc(DR - inn, k + 1, yd), oc(DR - inn, k, yd));
        In.quad(oc(DR - inn, k + 1, top - 0.05), oc(DR - inn, k, top - 0.05), oc(DR - inn, k, yd), oc(DR - inn, k + 1, yd));
      }
      for (const s of [1, -1]) {
        const z = (r: number) => CZ + s * r;
        E.quad([0.01, top, z(DR - inn)], [0.01, top, z(DR + 0.12)], [0.01, yd, z(DR + 0.12)], [0.01, yd, z(DR - inn)]);
        for (let i = 0; i < 9; i++) {
          const [r0, h0] = dome[i], [r1, h1] = dome[i + 1], k = (DR - inn) / DR;
          E.quad([0.01, yd + h0, z(r0)], [0.01, yd + h1, z(r1)], [0.01, yd + h1 * k, z(r1 * k)], [0.01, yd + h0 * k, z(r0 * k)]);
        }
        // the squinch: a small arch thrown across the corner to carry a side of the drum
        const cx = -(W / 2 - T), zz = CZ + s * (W / 2 - T), a = 2.0, n = 6;
        const arc = (i: number, out: number): V => { const t = (i / n) * Math.PI, u = 0.5 - Math.cos(t) * 0.5, h = top - 1.65 + Math.sin(t) * 1.25 + out * 0.3; return [cx + a * (1 - u) + 0.02, Math.min(h, top), zz - s * a * u]; };
        for (let i = 0; i < n; i++) {
          const p = arc(i, 0), q = arc(i + 1, 0);
          In.quad(p, q, [q[0], top, q[2]], [p[0], top, p[2]]);
          B.tri(p, q, [cx + 0.02, top - 1.75, zz - s * 0.02]);
        }
      }
      B.put(b, wash);
      In.put(b, tint(P.limePlasterLevant, 0.02));
      E.put(b, tint(c, -0.03));
      const sw = { segs: 14, start: Math.PI, sweep: Math.PI };
      b.lathe(dome, wash, { at: [0, yd, CZ], ...sw });
      b.lathe(dome.map(([r, h]) => [r * (DR - inn) / DR, h * (DR - inn) / DR]), P.limePlasterLevant, { at: [0, yd, CZ], ...sw });
      // plaster on the walls, the niche, the cenotaph
      const pl = P.limePlasterLevant, ih = H - 0.1, iw = W - 2 * T;
      b.box(iw, 0.05, iw, tint(P.melekeLimestone, -0.02), { at: [0, y, CZ], jitter: false });
      boxes(b, [[-iw / 2 + 0.03, y, CZ, 0.06, ih, iw], [0, y, zb + T + 0.03, iw, ih, 0.06]], pl, { jitter: false });
      b.archway(2.0, 2.9, tint(P.melekeLimestone, 0.02), { at: [0, y, zb + T + 0.16], t: 0.26, shape: 'pointed', open: 1.05, openH: 2.3, blind: tint(pl, -0.14), surround: P.marble });
      const q: Bx[] = [];
      b.box(2.5, 0.95, 1.1, P.marble, { at: [0, y + 0.05, CZ + 0.2] });
      if (!later) b.box(2.42, 0.62, 1.18, P.islamicGreen, { at: [0, y + 0.45, CZ + 0.2] });
      else b.box(2.42, 0.62, 1.18, tint(P.linenSail, -0.02), { at: [0, y + 0.45, CZ + 0.2] });
      for (const sx of [1, -1]) for (const sz of [1, -1]) {
        q.push([sx * 1.3, y, CZ + 0.2 + sz * 0.6, 0.18, 1.3, 0.18]);
        b.sphere(0.17, P.marble, { at: [sx * 1.3, y + 1.42, CZ + 0.2 + sz * 0.6], segs: 7 });
      }
      boxes(b, q, P.marble);
      b.box(2.4, 0.03, 1.4, P.reliefRed, { at: [0, y + 0.05, zb + T + 1.35] });
      lamp(b, [1.9, y + 0.05, CZ + 0.9], 3.2);
      lamp(b, [-0.75, y + 0.05, zb + T + 0.6], 2.4);
    }

    // ---- the porch
    const pf = PZ + PD / 2, bay = PW / 3;
    const ar = { shape: 'pointed' as const, piers: 'round' as const, pierColor: P.marble, openH: 3.75, t: 0.5 };
    b.arcade(PW, PH, 3, c, { ...ar, at: [0, y, pf - 0.25], surround: tint(c, 0.05), surround2: tint(c, -0.09) });
    b.arcade(PW, PH, 3, tint(c, 0.02), { ...ar, at: [0, y, PZ] });
    for (const x of [-PW / 2 + 0.25, -bay / 2, bay / 2, PW / 2 - 0.25]) b.arcade(PD - 0.5, PH, 2, x < 0 ? c : tint(c, 0.01), { ...ar, at: [x, y, PZ - 0.25], facing: x < 0 ? '-x' : '+x' });
    b.box(PW + 0.24, 0.26, PD + 0.1, wash, { at: [0, y + PH, PZ + 0.05] });
    for (let i = 0; i < 6; i++) b.indoDome(1.22, tint(wash, i % 2 ? 0.01 : -0.01), { at: [(i % 3 - 1) * bay, y + PH + 0.26, PZ + (i < 3 ? 1.45 : -1.45)], profile: 'shallow', rise: 0.72, drum: { h: 0.16 }, finial: 'none', segs: 12, rows: 4 });
    lamp(b, [bay, y, PZ + 1.2], 3);

    // ---- the yard: graves, a cistern, a great carob
    if (!later) {
      const G = new Bag(), M = new Bag();
      for (const [x, z, l, r] of [[8.7, -11.2, 2.1, 0.03], [8.6, -9, 2.0, -0.04], [8.9, -6.7, 2.2, 0.02], [8.5, -4.4, 2.0, 0.05], [8.8, -2.2, 1.5, -0.03], [8.6, 0.2, 2.1, 0.02], [-8.6, -11, 2.1, -0.03], [-8.8, -8.8, 1.4, 0.04], [-8.5, -6.6, 2.1, 0.02], [-8.7, -4.2, 2.0, -0.02], [8.4, 2.6, 2.0, 0.04]]) graveBench(G, M, x, z, l, r);
      b.lasting(() => {
        G.put(b, P.limePlasterLevant);
        M.put(b, P.melekeLimestone);
      });
    }
    cisternHead(b, [6.9, 0.06, 8.6], 0, { r: 0.6 });
    carob(b, 8.2, [-7.6, 0, 6.4], { seed: 4 });
    b.collider(1.2, 1.2, { at: [-7.6, 0, 6.4] });
    stones(b, [[-11, 11.4, 0.5], [11, 11.6, 0.45], [10.8, 5.6, 0.4]], P.fieldStone);
  },
};
