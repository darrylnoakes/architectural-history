import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, SOUTH, altar, arch, bell, cross, doorWall, lamp, pane, paving, rect, shaft, wallX, wallZ, type Pt } from './shared';

/* The church stands to the south (middle CX) and the tower by itself at the north-west corner. */
const CX = 1.9, W1 = 9, W2 = 6.6, W3 = 4.9, Z0 = -13.4, Z1 = 11.4, ZP = 14, ZD = -2.6, RD = 4.9, H1 = 4.9, H2 = 8.2, H3 = 9.9, T = 0.35;
const WALL = mix(P.concreteWhite, P.porosStone, 0.55), EDGE = tint(WALL, 0.05), SEAM = tint(WALL, -0.07), RED = P.marseillesTile;

export const concreteCathedral: BuildingDef = {
  id: 'concrete-cathedral',
  name: 'Cathedral with a concrete dome',
  style: 'Modern Greek church on Byzantine lines',
  date: 'middle 1930s',
  summary:
    'The town fell in 1928 and was built again under strict new rules. The new cathedral is a frame of reinforced concrete made to stand an earthquake. Plain blocks step up to one wide dome on a ring of windows. The dome and the arched porch recall the early churches, and Hagia Sophia in Constantinople is said to have been the model. The long upright windows belong to the 1930s. ' +
    'The town says that Aristotelis Zachos drew the plans in 1930 and that Nikolaos Kotseronis of Corinth worked on them from 1935; others name Kotseronis alone. Some date the building to 1932 to 1934, others to 1936 and 1937.',
  materials: ['reinforced concrete', 'stone-coloured facing', 'marble', 'clay tiles on the dome', 'steel windows'],
  modelledOn:
    'The cathedral of Saint Paul in Corinth, much reduced: the real one fills a town block and its tower is about 30 metres high. Church guides say that the tower is all that is left of the older church. An old postcard shows towers of another shape, so it is modelled as new.',
  influences: ['bauhaus-concrete', 'constantinople-dome'],
  lookFor: [
    { label: 'Wide dome', note: 'A thin concrete shell under red tiles. It spans the whole middle of the church with no columns under it.', at: [CX, 14.6, ZD] },
    { label: 'Ring of windows', note: 'Many small windows close together under the dome, in the manner of Hagia Sophia.', at: [CX, 11.4, 2.4] },
    { label: 'Arched porch', note: 'Three round arches on columns before the doors.', at: [CX + 2.7, 2.6, 14] },
    { label: 'Tall slots', note: 'Narrow windows from floor to roof, set between thin ribs of concrete.', at: [CX, 7.6, 11.5] },
    { label: 'Tower apart', note: 'The bell tower stands clear of the church, so that neither can strike the other in an earthquake. That reason is a guess.', at: [-9, 15, 14.4] },
  ],
  build(b) {
    const cut = b.cutaway;
    const seams = (w: number, h: number, at: [number, number, number], f: number, y0 = 0.9) => b.group({ at, rotY: f }, () => { for (let y = y0; y < h - 0.3; y += 1.1) b.box(w, 0.04, 0.03, SEAM, { at: [0, y, 0], ...Q }); });
    /** A row of tall slots between ribs. */
    const slots = (n: number, h: number, at: [number, number, number], f: number, p = 0.62) => b.group({ at, rotY: f }, () => {
      pane(b, n * p, h, P.windowDark, [0, 0, 0.03], 0, 0);
      for (let i = 0; i <= n; i++) b.box(0.2, h, 0.16, EDGE, { at: [(i - n / 2) * p, 0, 0.04], ...Q });
    });
    b.group({ at: [CX, 0, 0] }, () => {
      b.box(W1 * 2 - 0.1, FL + 0.1, ZP - Z0, tint(P.concrete, 0.05), { at: [0, 0, (ZP + Z0) / 2], ...Q });
      for (let i = 0; i < 3; i++) b.box(8.6, 0.1 * (3 - i), 0.42, P.marble, { at: [0, 0, ZP + 0.2 + i * 0.42], ...Q });
      const F = FL + 0.1;
      // ---- the low outer aisles
      for (const s of [1, -1]) {
        const open = cut && s > 0, x = s * (W1 - T / 2);
        wallZ(b, rect(Z0 + 1.6, Z1, 0, open ? 1 : H1), x, T, WALL);
        if (!open) {
          for (const z of [-7.8, -2.6, 2.6, 7.6]) slots(5, 2.7, [s * W1, 1.3, z], s * SOUTH);
          seams(Z1 - Z0 - 1.6, H1, [s * W1, 0, (Z1 + Z0 + 1.6) / 2], s * SOUTH, 0.6);
          b.box(W1 - W2 + 0.2, 0.3, Z1 - Z0 - 1.5, EDGE, { at: [s * (W1 + W2) / 2, H1, (Z1 + Z0 + 1.6) / 2], ...Q });
        }
        for (const z of [Z0 + 1.6 + T / 2]) wallX(b, s > 0 ? rect(W2, W1, 0, open ? 1 : H1) : rect(-W1, -W2, 0, H1), z, T, WALL);
        // ---- middle storey
        const x2 = s * (W2 - T / 2), pts: Pt[] = doorWall(Z0, Z1, open ? 5.6 : H2, [-7.7, 3, 7.6].map((z) => arch(z, F, 3.4, 4)).concat([arch(ZD, F, 5.6, 4.6)]).sort((p, q) => p[0][0] - q[0][0]));
        wallZ(b, pts, x2, T + 0.1, tint(WALL, 0.02));
        if (!open) { for (const z of [-9.4, 7.6]) slots(3, 1.9, [s * W2, 5.7, z], s * SOUTH); b.box(0.5, 0.25, Z1 - Z0 + 0.2, EDGE, { at: [s * W2, H2, (Z0 + Z1) / 2], ...Q }); }
        // the arm of the cross: a higher block beside the dome
        if (!open) { b.box(1.5, H3 - H1 - 0.3, 8, WALL, { at: [s * (W2 + 0.2), H1 + 0.3, ZD], ...Q }); b.box(1.8, 0.25, 8.3, EDGE, { at: [s * (W2 + 0.2), H3, ZD], ...Q }); slots(7, 3, [s * (W2 + 0.95), 5.9, ZD], s * SOUTH); }
      }
      // flat roofs of the middle storey
      const roof = (z0: number, z1: number) => b.box(cut ? W2 + 0.6 : W2 * 2, 0.25, z1 - z0, tint(P.concrete, 0.03), { at: [cut ? -(W2 - 0.6) / 2 : 0, H2 - 0.05, (z0 + z1) / 2], ...Q });
      roof(Z0, ZD - 4.8); roof(ZD + 4.8, Z1);
      // ---- the west front
      const wx = [-3, 0, 3];
      wallX(b, doorWall(-W1, cut ? W2 : W1, H1, wx.map((x) => arch(x, F, 1.9, 3.5))), Z1 - T / 2, T, WALL);
      if (cut) wallX(b, rect(W2, W1, 0, 1), Z1 - T / 2, T, WALL);
      for (const x of wx) pane(b, 1.9, 3.5, mix(P.oak, P.brickRed, 0.3), [x, F, Z1 - 0.2]);
      for (const s of cut ? [-1] : [1, -1]) slots(4, 2.7, [s * 6.9, 1.3, Z1], 0);
      b.box(W3 * 2, H3 - H1, 1, WALL, { at: [0, H1, Z1 - 0.5], ...Q });
      b.box(W3 * 2 + 0.3, 0.25, 1.3, EDGE, { at: [0, H3, Z1 - 0.5], ...Q });
      seams(W3 * 2, H3 - H1, [0, H1, Z1], 0);
      slots(7, 3.4, [0, 5.7, Z1], 0, 0.6);
      for (const s of [1, -1]) {
        b.box(1.5, H3 - H1 - 0.5, 1.4, WALL, { at: [s * (W3 - 0.4), H1, Z1 - 0.35], ...Q });
        pane(b, 0.8, 2.3, P.gold, [s * (W3 - 0.4), 6.2, Z1 + 0.37]);
        pane(b, 0.4, 1.7, s > 0 ? P.frescoRed : P.egyptianBlue, [s * (W3 - 0.4), 6.2, Z1 + 0.39]);
      }
      cross(b, 0.9, P.marble, [0, H3 + 0.25, Z1 - 0.5]);
      // ---- porch
      wallX(b, [[-4.7, 2.6], ...[-2.75, 0, 2.75].flatMap((x) => arch(x, 2.6, 2.35, 1.18, 1.17, 5)), [4.7, 2.6], [4.7, 4.5], [-4.7, 4.5]], ZP - 0.3, 0.45, WALL);
      for (const x of [-1.375, 1.375]) shaft(b, 0.2, 2.6 - F, P.marble, [x, F, ZP - 0.3], 10);
      for (const s of [1, -1]) b.box(0.75, 2.6, 0.45, WALL, { at: [s * 4.33, 0, ZP - 0.3], ...Q });
      b.box(9.8, 0.3, ZP - Z1 + 0.3, EDGE, { at: [0, 4.5, (ZP + Z1) / 2], ...Q });
      for (let i = 0; i < 14; i++) b.box(0.16, 0.2, 0.3, EDGE, { at: [-4.5 + (i * 9) / 13, 4.3, ZP + 0.05], ...Q });
      // ---- east end
      wallX(b, doorWall(-W2, W2, cut ? 5.6 : H2, [arch(0, F, 5.4, 6)]).map(([x, y]) => [x, y] as Pt), Z0 + T / 2, T, WALL);
      const half = { start: SOUTH, sweep: Math.PI, segs: 10, ...Q };
      b.lathe([[2.7, F], [2.7, 6.8], [3, 6.8], [3, 0]], WALL, { at: [0, 0, Z0], ...half });
      b.lathe([[3.15, 6.75], [3.15, 6.95], [1.6, 8], [0, 8.3]], RED, { at: [0, 0, Z0], ...half });
      for (const a of [-0.7, 0, 0.7]) pane(b, 0.5, 3, P.windowDark, [Math.sin(a) * 3.02, 2.6, Z0 - Math.cos(a) * 3.02], Math.PI - a, 0);
      // ---- four arches of the frame, the square they carry, the ring of windows and the dome
      const a = 5, y3 = H3 + 0.2;
      for (const z of [ZD - a, ZD + a]) wallX(b, [[-a - 0.3, F], ...arch(0, F, a * 2 - 0.9, 8.6, a - 0.45, 8), [a + 0.3, F], [a + 0.3, y3], [-a - 0.3, y3]], z, 0.6, tint(WALL, 0.02));
      for (const s of [1, -1]) wallZ(b, [[ZD - a, F], ...arch(ZD, F, a * 2 - 0.9, 8.6, a - 0.45, 8), [ZD + a, F], [ZD + a, y3], [ZD - a, y3]], s * a, 0.6, tint(WALL, 0.02));
      const sq: Pt[] = rect(-a - 0.3, a + 0.3, -a - 0.3, a + 0.3), ring = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8) * (RD - 0.3), Math.sin((i * Math.PI) / 8) * (RD - 0.3)] as Pt);
      b.extrude(sq, 0.3, EDGE, { at: [0, y3 + 0.15, ZD], rot: [-SOUTH, 0, 0], holes: [ring], ...Q });
      const n = 20, y = y3 + 0.3, dh = 1.75, full = { at: [0, y, ZD] as [number, number, number], segs: n, start: Math.PI / n, ...Q };
      b.lathe([[RD - 0.25, 0], [RD, 0], [RD, dh]], WALL, full);
      for (let i = 0; i < n; i++) { const t = (i * 2 * Math.PI) / n; pane(b, 0.72, 1.25, P.windowDark, [Math.sin(t) * (RD + 0.01), y + 0.3, ZD + Math.cos(t) * (RD + 0.01)], t, 0); }
      const dome: Pt[] = Array.from({ length: 6 }, (_, i) => { const t = (i / 6) * SOUTH; return [(RD + 0.15) * Math.cos(t), dh + 0.2 + 3.3 * Math.sin(t)] as Pt; });
      b.lathe([[RD, dh - 0.2], [RD + 0.4, dh - 0.05], [RD + 0.4, dh + 0.15], ...dome, [0, dh + 3.5]], RED, full);
      for (let i = 0; i < n; i++) { const t = ((i + 0.5) * 2 * Math.PI) / n; for (let k = 0; k < 4; k++) { const [r0, h0] = dome[k], [r1, h1] = dome[k + 1]; b.beam([Math.sin(t) * r0, y + h0, ZD + Math.cos(t) * r0], [Math.sin(t) * r1, y + h1, ZD + Math.cos(t) * r1], 0.12, 0.12, tint(RED, 0.05), Q); } }
      b.cyl(0.55, 0.45, EDGE, { at: [0, y + dh + 3.4, ZD], rTop: 0.35, segs: 10, ...Q });
      cross(b, 1.5, P.marble, [0, y + dh + 3.85, ZD]);
      if (cut) {
        paving(b, -4.4, 4.4, -7, 10, F + 0.02, 2.1, P.marble, mix(P.marble, P.slate, 0.4));
        const zs = -8.6;
        b.box(8.6, 2.9, 0.22, P.marble, { at: [0, F, zs], ...Q });
        for (const x of [-3.5, -2.4, -1.3, 1.3, 2.4, 3.5]) { pane(b, 0.8, 1.6, P.gold, [x, F + 0.95, zs + 0.125]); pane(b, 0.42, 1.1, [P.frescoRed, P.egyptianBlue, P.frescoOchre][Math.abs(Math.round(x)) % 3], [x, F + 0.95, zs + 0.14]); }
        pane(b, 1.2, 2.4, P.bronze, [0, F, zs + 0.125]);
        altar(b, 0, -11.6, 1.7, F);
        b.loose(() => { for (let i = 0; i < 6; i++) for (const s of [1, -1]) { b.box(2.7, 0.45, 0.42, P.oak, { at: [s * 2.35, F, -4.4 + i * 1.7], ...Q }); b.box(2.7, 0.45, 0.08, P.oak, { at: [s * 2.35, F + 0.45, -4.2 + i * 1.7], ...Q }); } });
        // the great chandelier
        b.loose(() => {
          b.cyl(0.95, 0.1, P.gold, { at: [0, 5.4, ZD], segs: 12, ...Q });
          for (let i = 0; i < 8; i++) b.box(0.12, 0.22, 0.12, P.windowLit, { at: [Math.sin(i * 0.785) * 0.9, 5.5, ZD + Math.cos(i * 0.785) * 0.9], ...Q });
          b.box(0.05, 7.6, 0.05, P.iron, { at: [0, 5.5, ZD], ...Q });
        });
        lamp(b, [0, 3.4, zs + 1], 4.6);
      }
      b.light([0, 0, ZP + 1.6], 3.4, 0xffe0b0);
    });
    // ---- the tower
    const tw = 3.3, h1 = 15;
    b.group({ at: [-9.05, 0, 12.8] }, () => {
      b.box(tw + 0.5, 1.2, tw + 0.5, tint(WALL, -0.04), { at: [0, 0, 0], ...Q });
      b.box(tw, h1, tw, WALL, { at: [0, 0, 0], ...Q });
      b.box(tw + 0.5, 0.3, tw + 0.5, EDGE, { at: [0, h1, 0], ...Q });
      b.box(tw - 0.1, 3.2, tw - 0.1, WALL, { at: [0, h1 + 0.3, 0], ...Q });
      b.box(tw + 0.6, 0.3, tw + 0.6, EDGE, { at: [0, h1 + 3.5, 0], ...Q });
      for (const f of [0, SOUTH, Math.PI, -SOUTH]) b.group({ rotY: f }, () => {
        for (const x of [-0.95, 0, 0.95]) pane(b, 0.68, 2.3, 0x2c2a2a, [x, h1 + 0.6, (tw - 0.1) / 2 + 0.03]);
        slots(2, 9, [0, 3, tw / 2], 0, 0.55);
        b.cyl(0.55, 0.08, P.concreteWhite, { at: [0, h1 - 1.4, tw / 2], rot: [SOUTH, 0, 0], segs: 12, ...Q });
        b.box(0.05, 0.4, 0.03, P.iron, { at: [0, h1 - 1.4, tw / 2 + 0.09], ...Q });
        b.box(0.3, 0.05, 0.03, P.iron, { at: [0.12, h1 - 1.42, tw / 2 + 0.09], ...Q });
      });
      bell(b, 0.4, [0, h1 + 1.5, tw / 2 + 0.02]);
      b.cyl(1.15, 1.7, WALL, { at: [0, h1 + 3.8, 0], segs: 12, ...Q });
      for (let i = 0; i < 6; i++) { const t = (i * Math.PI) / 3; pane(b, 0.5, 1.2, 0x2c2a2a, [Math.sin(t) * 1.16, h1 + 4, Math.cos(t) * 1.16], t); }
      b.cyl(1.4, 0.2, EDGE, { at: [0, h1 + 5.5, 0], segs: 12, ...Q });
      b.cone(1.25, 0.9, RED, { at: [0, h1 + 5.7, 0], segs: 12, ...Q });
      cross(b, 1.2, P.marble, [0, h1 + 6.5, 0]);
    });
    b.collider(W1 * 2, ZP - Z0 + 3, { at: [CX, 0, (ZP + Z0 - 3) / 2] }).collider(tw + 0.5, tw + 0.5, { at: [-9.05, 0, 12.8] });
  },
};
