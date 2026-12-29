import { P, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, desk, flag, lantern, rails, teacher, tree, type Hole, type Side, type V } from './shared';

/* An L about a court: three storeys across the back, two along the left side, the galleries on the inner faces. */
const XE = 14.6, BAY = (XE * 2) / 8, ZB = -12.5, ZR = -6.4, ZG = -4.4; // back block: half length, bay, back, room front, gallery front
const WX = -8.8, WG = -6.9, ZW = 7.6, WBAY = (ZW - ZG) / 3; // side block: room front, gallery front, street end, bay
const FL = 3.4, G = 0.2, C = 0.2, TB = G + FL * 3, TW = G + FL * 2; // storey, floor, half a column, roofs
const gx = (i: number) => -XE + i * BAY, gz = (i: number) => ZG + i * WBAY;

export const frameSchool: BuildingDef = {
  id: 'frame-school',
  name: 'School of concrete frames',
  style: 'State standard type, reinforced concrete',
  date: 'c. 1976',
  summary:
    'Children stayed at school longer, families were moving into the towns, and the state had to build fast. From 1962 this was the work of the Schools Building Organisation, which used standard types over and over, in every kind of place. ' +
    'The parts are few: a frame of concrete posts and beams left bare, thin brick walls between them, classrooms all alike in a row, and outside galleries instead of corridors. A student study made at Athens in 2012 says that in the 1960s a row of rooms on an outside gallery was the only plan the Organisation would accept, though Takis Zenetos won an exception for a round school. New types came in during the 1970s, but the rooms inside changed little. ' +
    'This one is an example of the kind, not one school.',
  materials: ['bare reinforced concrete', 'hollow brick, plastered', 'steel windows and rails', 'asphalt'],
  modelledOn: 'Generic, after the schools built by the Schools Building Organisation in the 1960s and 1970s. The arrangement round the court is assumed.',
  influences: ['domino-frame'],
  lookFor: [
    { label: 'Bare frame', note: 'Posts and beams carry everything. The walls between them hold up nothing and could be placed anywhere.', at: [gx(6), 5.4, ZG + 0.05] },
    { label: 'Outside galleries', note: 'Every classroom opens on one. In a mild climate this saves the cost of a closed corridor.', at: [gx(4) + BAY / 2, G + FL * 2 + 0.6, ZG] },
    { label: 'Basketball court', note: 'Playground, sports hall and assembly place in one, laid in asphalt because that is cheap. It is a little smaller here than a full court.', at: [13, 3.2, 4.8] },
    { label: 'Rows of equal rooms', note: 'Each classroom takes two bays of the frame, about 7 m, with a door at one end and windows on both sides.', at: [gx(1), G + FL * 2 + 1, -9.4] },
    { label: 'Open stair', note: 'In the last bay, with no walls round it. A school had to empty quickly.', at: [gx(7) + BAY / 2, 4.6, -5.4] },
  ],
  revisions: [
    { year: 1982, note: 'On the night of 24 February 1981 an earthquake of magnitude 6.7 struck the eastern Gulf of Corinth. Here walls of new concrete fill some bays of the frame from the ground to the roof, to stop it from swaying. That a school was strengthened in this way is assumed; it is a usual method, not a record from one building.' },
    { year: 2010, note: 'The bare concrete was repaired and the school painted in bright colours, as many schools were in these years. The colours and the date are assumed.' },
  ],
  build(b) {
    const cut = b.cutaway, braced = b.since(1982), painted = b.since(2010);
    const raw = P.concreteRaw, fill = P.whitewashAged, bar = P.steel, wood = P.pine, green = 0x5f8a78;
    batch(b, (m) => {
      m.floor(-14.8, 14.8, -12.8, 12.8, 0.03, P.concrete);
      m.floor(-6.2, 14.6, -3.6, 12.4, 0.05, P.asphalt);
      m.box(-XE, XE, 0, G, ZB, ZG, raw); m.box(-XE, WG, 0, G, ZG, ZW, raw);
      // ---- the frame: posts, floor slabs, edge beams
      for (let i = 0; i <= 8; i++) for (const z of [ZB + C, ZR, ZG - C]) { const x = Math.max(-XE + C, Math.min(XE - C, gx(i))); m.box(x - C, x + C, G, TB, z - C, z + C, raw); }
      for (let i = 1; i <= 3; i++) for (const x of [-XE + C, WX, WG - C]) { const z = Math.min(ZW - C, gz(i)); m.box(x - C, x + C, G, TW, z - C, z + C, raw); }
      for (let f = 1; f <= 3; f++) {
        const y = G + f * FL, off = cut && f === 3;
        if (!off) m.box(-XE, gx(7), y - 0.22, y, ZB, ZG, raw, { under: true });
        if (!off) m.box(gx(7), XE, y - 0.22, y, f === 3 ? ZB : ZB, f === 3 ? ZG : ZR - 0.1, raw, { under: true });
        for (const z of [ZB, ZG - 0.3]) m.box(-XE, XE, y - 0.5, y - 0.22, z, z + 0.3, raw, { under: true, top: off });
        for (const x of [-XE, XE - 0.3]) m.box(x, x + 0.3, y - 0.5, y - 0.22, ZB, ZG, raw, { under: true, top: off });
        if (f === 3) continue;
        const offW = cut && f === 2;
        if (!offW) m.box(-XE, WG, y - 0.22, y, ZG, ZW, raw, { under: true });
        for (const x of [-XE, WG - 0.3]) m.box(x, x + 0.3, y - 0.5, y - 0.22, ZG, ZW, raw, { under: true, top: offW });
        m.box(-XE, WG, y - 0.5, y - 0.22, ZW - 0.3, ZW, raw, { under: true, top: offW });
      }
      if (!cut) { m.rim(-XE, XE, ZB, ZG, TB, TB + 0.35, 0.15, raw); m.rim(-XE, WG, ZG, ZW, TW, TW + 0.35, 0.15, raw, ['-z']); }
      // ---- brick infill a little behind the frame, windows on both sides of every room
      const room = (axis: 'x' | 'z', p: number, u0: number, u1: number, y: number, inner: boolean, out: Side, top = false) => {
        const hs: Hole[] = inner ? [[u0 + 0.35, u0 + 1.35, y, y + 2.15], [u0 + 1.7, (u0 + u1) / 2 + 0.7, y + 1.7, y + 2.65], [(u0 + u1) / 2 + 1, u1 - 0.35, y + 1.7, y + 2.65]] : [[u0 + 0.35, (u0 + u1) / 2 - 0.25, y + 0.95, y + 2.65], [(u0 + u1) / 2 + 0.25, u1 - 0.35, y + 0.95, y + 2.65]];
        m.wall(axis, p, p + 0.18, u0, u1, y, y + FL - 0.22, hs, fill);
        for (const h of hs) if (h[2] > y) m.glaze(axis, p + 0.09, h, bar, 2, inner ? 0 : 1, cut && top ? {} : { only: out[0] === '+' ? 0 : 1 }); else m.pane(out, p + 0.09, h[0], h[1], h[2], h[3], green, 0.02);
      };
      for (let f = 0; f < 3; f++) {
        const y = G + f * FL;
        for (const [i, k] of [[0, 2], [2, 4], [4, 6], [6, 7]]) {
          const a = gx(i) + (i ? 0 : 0.1), e = gx(k);
          if (k - i === 2) { room('x', ZB + 0.1, a, e, y, false, '-z', f === 2); if (f > 1 || i > 0) room('x', ZR - 0.1, a, e, y, true, '+z', f === 2); else m.wall('x', ZR - 0.1, ZR + 0.08, a, e, y, y + FL - 0.22, [], fill); }
          else { m.wall('x', ZB + 0.1, ZB + 0.28, a, e, y, y + FL - 0.22, [[a + 0.6, e - 0.6, y + 1.7, y + 2.5]], fill); m.glaze('x', ZB + 0.19, [a + 0.6, e - 0.6, y + 1.7, y + 2.5], bar, 2, 0, cut && f === 2 ? {} : { only: 1 }); m.wall('x', ZR - 0.1, ZR + 0.08, a, e, y, y + FL - 0.22, [[a + 0.4, a + 1.4, y, y + 2.15]], fill); m.pane('+z', ZR, a + 0.4, a + 1.4, y, y + 2.15, green, 0.02); }
          m.wall('z', e - 0.09, e + 0.09, ZB + 0.28, ZR - 0.1, y, y + FL - 0.24, [], fill);
        }
        m.wall('z', -XE + 0.1, -XE + 0.28, ZB + 0.28, ZG - 0.1, y, y + FL - 0.22, [], fill);
        if (f) { rails(m, [gx(0) + 0.3, y, ZG - 0.12], [gx(7), y, ZG - 0.12], 1.05, 0.5, bar); }
        if (f === 2) continue;
        room('z', -XE + 0.1, gz(0), gz(3) / 2 + gz(0) / 2, y, false, '-x', f === 1); room('z', -XE + 0.1, gz(3) / 2 + gz(0) / 2, ZW - 0.1, y, false, '-x', f === 1);
        room('z', WX - 0.1, gz(0) + 0.1, gz(3) / 2 + gz(0) / 2, y, true, '+x', f === 1); room('z', WX - 0.1, gz(3) / 2 + gz(0) / 2, ZW - 0.1, y, true, '+x', f === 1);
        const mid = (gz(0) + gz(3)) / 2;
        m.wall('x', mid - 0.09, mid + 0.09, -XE + 0.28, WX - 0.1, y, y + FL - 0.24, [], fill);
        m.wall('x', ZW - 0.28, ZW - 0.1, -XE + 0.1, WX + 0.08, y, y + FL - 0.22, [], fill);
        if (f) { rails(m, [WG - 0.12, y, ZG], [WG - 0.12, y, ZW - 0.3], 1.05, 0.5, bar); rails(m, [WX + 0.2, y, ZW - 0.12], [WG - 0.2, y, ZW - 0.12], 1.05, 0.5, bar); }
      }
      // ---- the open stair in the last bay: two flights to a storey
      for (let f = 0; f < 2; f++) for (let i = 0; i < 20; i++) {
        const y = G + f * FL + ((i + 1) * FL) / 20, up = i < 10, k = up ? i : 19 - i, z = ZR + 0.1 - k * 0.3;
        m.box(up ? gx(7) + 0.35 : gx(7) + 1.95, up ? gx(7) + 1.75 : XE - 0.35, y - 0.2, y, z - 0.3, z, raw, { under: true });
      }
      for (let f = 0; f < 2; f++) m.box(gx(7) + 0.3, XE - 0.3, G + (f + 0.5) * FL - 0.2, G + (f + 0.5) * FL, ZB + 0.3, ZR - 2.9, raw, { under: true });
      for (let f = 1; f < 3; f++) { m.box(gx(7), XE, G + f * FL - 0.22, G + f * FL, ZR - 0.1, ZG, raw, { under: true }); rails(m, [gx(7), G + f * FL, ZG - 0.12], [XE - 0.3, G + f * FL, ZG - 0.12], 1.05, 0.5, bar); }
      // ---- the top rooms, seen when the roofs are off
      if (cut) {
        const y = G + FL * 2 + 0.02, yw = G + FL + 0.02;
        for (const i of [1, 3, 5]) {
          m.at(gx(i) + 0.4, y, (ZB + ZR) / 2, Math.PI / 2, () => { for (let r = 0; r < 3; r++) for (const u of [-1.8, 0, 1.8]) desk(m, u, r * 1.25 - 0.8, 0, 1.2, wood, true); });
          m.at(gx(i) - 2.4, y, (ZB + ZR) / 2, Math.PI / 2, () => teacher(m, 0, 0, 0, wood));
          m.pane('+x', gx(i - 1) + (i > 1 ? 0.09 : 0.28), -11, -8, y + 0.9, y + 2.1, 0x33493d, 0.03);
        }
        m.box(gx(6) + 0.5, gx(7) - 0.6, y, y + 0.76, -10.4, -9.5, wood);
        const mid = (gz(0) + gz(3)) / 2;
        for (const z of [(gz(0) + mid) / 2, (mid + ZW) / 2]) {
          m.at((-XE + WX) / 2, yw, z + 0.2, 0, () => { for (let r = 0; r < 3; r++) for (const u of [-1.7, 0, 1.7]) desk(m, u, r * 1.15 - 0.6, 0, 1.2, wood, true); });
          m.at((-XE + WX) / 2, yw, z - 2.1, 0, () => teacher(m, 0, 0, 0, wood));
          m.pane('+z', z < 1 ? ZG + 0.05 : mid + 0.09, -13.2, -10.2, yw + 0.9, yw + 2.1, 0x33493d, 0.03);
        }
        m.wall('x', ZG - 0.1, ZG + 0.05, -XE + 0.28, WX - 0.1, yw, yw + FL - 0.3, [], fill);
      }
      // ---- the court: lines and two posts
      const line = P.white, Y = 0.065, [x0, x1, z0, z1] = [-4.6, 13.8, -0.4, 10];
      for (const z of [z0, z1 - 0.1]) m.floor(x0, x1, z, z + 0.1, Y, line);
      for (const x of [x0, x1 - 0.1, (x0 + x1) / 2 - 0.05]) m.floor(x, x + 0.1, z0, z1, Y, line);
      const zc = (z0 + z1) / 2, arc = (cx: number, r: number, a0: number, a1: number, n: number) => {
        for (let i = 0; i < n; i++) { const p = (k: number, q: number): V => { const a = a0 + ((a1 - a0) * k) / n; return [cx + Math.sin(a) * q, Y, zc + Math.cos(a) * q]; }; m.face([p(i, r), p(i + 1, r), p(i + 1, r - 0.1), p(i, r - 0.1)], line); }
      };
      arc((x0 + x1) / 2, 1.6, 0, Math.PI * 2, 16);
      for (const s of [-1, 1]) {
        const xe = s < 0 ? x0 : x1, xi = xe - s * 4.6, lo = Math.min(xe, xi), hi = Math.max(xe, xi);
        for (const z of [zc - 1.8, zc + 1.7]) m.floor(lo, hi, z, z + 0.1, Y, line);
        m.floor(xi - 0.05, xi + 0.05, zc - 1.8, zc + 1.8, Y, line);
        arc(xi, 1.6, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : Math.PI, 8);
        // a bent steel post, the board and the ring
        const px = xe + s * 0.3, bx = xe - s * 0.8;
        m.rod([px, 0, zc], [px, 3, zc], 0.2, bar); m.rod([px, 2.95, zc], [bx, 3.35, zc], 0.16, bar);
        m.box(bx - 0.05, bx + 0.05, 2.85, 3.95, zc - 0.9, zc + 0.9, P.white, { under: true });
        m.pane(s > 0 ? '-x' : '+x', bx + (s > 0 ? -0.05 : 0.05), zc - 0.3, zc + 0.3, 3.05, 3.5, P.cladRed, 0.01);
        for (let i = 0; i < 8; i++) { const p = (k: number): V => [bx - s * 0.36 + Math.sin(k * 0.785) * 0.24, 3.05, zc + Math.cos(k * 0.785) * 0.24]; m.rod(p(i), p(i + 1), 0.045, P.cladRed); }
      }
      // ---- the street side: low wall, high rail, gate; taps, trees, flag
      for (const [a, e] of [[-14.8, -5], [-1.6, 14.8]]) { m.box(a, e, 0, 0.7, 12.5, 12.8, raw); rails(m, [a, 0.7, 12.65], [e, 0.7, 12.65], 1.6, 0.45, green); }
      for (const x of [-5.1, -1.5]) m.box(x - 0.2, x + 0.2, 0, 2.5, 12.4, 12.85, raw);
      rails(m, [-4.9, 0.05, 12.6], [-4.6, 0.05, 11], 2.1, 0.25, green); rails(m, [-1.7, 0.05, 12.6], [-2, 0.05, 11], 2.1, 0.25, green);
      m.box(14.5, 14.8, 0, 1.9, -4.4, 12.5, raw);
      m.box(-14.8, -14.5, 0, 1.9, 7.6, 12.5, raw);
      m.box(-13.2, -9.4, 0, 1.1, 8.2, 8.4, raw); m.box(-13.1, -9.5, 0, 0.55, 8.4, 8.9, raw); m.floor(-13, -9.6, 8.47, 8.83, 0.56, P.water);
      for (let i = 0; i < 6; i++) m.box(-12.8 + i * 0.6, -12.73 + i * 0.6, 0.85, 0.93, 8.4, 8.65, P.bronze, { under: true });
      tree(m, 'pine', -11.8, 10.9, 5.6, 1); tree(m, 'mulberry', -7.8, 10.7, 4.6, 2);
      for (const x of [2, 7]) bench(m, x, 11.6, 3, raw);
      flag(m, -5.6, 9.6, 8.5, P.white);
      lantern(b, m, gx(5), G + 2.6, ZG - 0.9, 4.5, 0xe8f0ff);
    });
    // ---- 1982: bays filled with concrete from the ground to the roof; 2010: paint
    batch(b, (m) => {
      const fresh = painted ? [0x3f7fae, 0xe0a83a, 0xd9704a] : [0xc4c1b9, 0xc4c1b9, 0xc4c1b9];
      const top = (y: number, c: number) => (cut ? y - 0.5 : y) - c;
      if (braced) {
        for (const [i, k] of [[2, 0], [6, 1]]) m.box(gx(i) - 0.02, gx(i + 1) + 0.02, 0, top(TB, 0.02), ZG - 0.42, ZG + 0.04, fresh[k]);
        m.box(WG - 0.42, WG + 0.04, 0, top(TW, 0.02), gz(1) - 0.02, gz(2) + 0.02, fresh[2]);
        m.box(XE - 0.36, XE + 0.04, 0, top(TB, 0.02), ZR - 0.2, ZB + 0.38, fresh[1]);
      }
      if (painted) {
        // broad fields of colour on the end wall to the street and along the back gallery
        const [a, e] = [-XE + C * 2, WX - C];
        for (const [y0, cs] of [[G, [0x3f7fae, 0x5b9bc4, 0x7fb6d2]], [G + FL, [0xe9c25a, 0xe0a83a, 0xd9704a]]] as const) cs.forEach((c, i) => m.pane('+z', ZW - 0.1, a + ((e - a) * i) / 3, a + ((e - a) * (i + 1)) / 3, y0, y0 + FL - 0.5, c, 0.02));
        for (let f = 1; f <= 3; f++) m.pane('+z', ZG, -XE, XE, G + f * FL - 0.5, G + f * FL - 0.22, P.cream, 0.02);
        for (let f = 1; f <= 2; f++) { m.pane('+x', WG, ZG, ZW, G + f * FL - 0.5, G + f * FL - 0.22, P.cream, 0.02); m.pane('+z', ZW, -XE, WG, G + f * FL - 0.5, G + f * FL - 0.22, P.cream, 0.02); }
        for (let i = 3; i <= 8; i++) { const x = Math.min(XE - C, gx(i)); m.box(x - C - 0.02, x + C + 0.02, G, G + 1.5, ZG - C * 2 - 0.02, ZG + 0.03, [0x3f7fae, 0xe0a83a, 0xd9704a][i % 3], { top: false }); }
      }
    });
    b.collider(XE * 2 - BAY, ZR - ZB, { at: [-BAY / 2, 0, (ZB + ZR) / 2] });
    b.collider(WX + XE, ZW - ZG, { at: [(WX - XE) / 2, 0, (ZG + ZW) / 2] });
    for (let i = 3; i <= 8; i++) b.collider(0.4, 0.4, { at: [Math.min(gx(i), XE - C), 0, ZG - C] });
    for (let i = 1; i <= 3; i++) b.collider(0.4, 0.4, { at: [WG - C, 0, Math.min(gz(i), ZW - C)] });
    if (braced) { b.collider(BAY, 0.5, { at: [gx(2.5), 0, ZG - 0.2] }); b.collider(BAY, 0.5, { at: [gx(6.5), 0, ZG - 0.2] }); b.collider(0.5, WBAY, { at: [WG - 0.2, 0, gz(1.5)] }); }
    b.collider(9.8, 0.3, { at: [-9.9, 0, 12.65] });
    b.collider(16.4, 0.3, { at: [6.6, 0, 12.65] });
    b.collider(0.3, 16.9, { at: [14.65, 0, 4.05] });
  },
};
