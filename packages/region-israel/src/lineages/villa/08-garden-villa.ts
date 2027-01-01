import { P, tint, type BuildingDef } from '@ah/kit';
import { Flat, op, paving, rect, rim, slab, wall, type Op, type Rect, type Side } from './shared';

export const gardenVilla: BuildingDef = {
  id: 'garden-villa',
  name: 'Weizmann House, Rehovot',
  style: 'Modern, by Erich Mendelsohn',
  date: '1936',
  summary:
    'Vera and Chaim Weizmann asked the architect Erich Mendelsohn for a house on a hill beside the research institute in Rehovot. Mendelsohn, a German Jew who had left his country in 1933, set low white wings on three sides of a court with a pool, and put a round stair tower in the middle. ' +
    'It borrows from two worlds: the closed walls and shaded court of older houses here, and the smooth forms of modern Europe. Weizmann, a chemist and Zionist leader, became the first president of Israel in 1949 and lived here until his death in 1952. ' +
    'The model is smaller than the house and simplified.',
  materials: ['concrete', 'white plaster', 'steel windows'],
  modelledOn:
    'The house Erich Mendelsohn designed for Vera and Chaim Weizmann, asked for in 1934, built in 1936 and taken over by its owners in January 1937. From 1949 to 1952 it was also the president’s official residence. The arrangement of wings, court, pool, stair tower and portholes follows photographs and descriptions; sizes, rooms and the back are approximate.',
  influences: ['white-city'],
  lookFor: [
    { label: 'Stair tower', note: 'A spiral stair climbs inside a drum lit by tall narrow slits. From the garden it is seen again in the water of the pool.', at: [0, 8.6, -4.2] },
    { label: 'Court with a pool', note: 'The main rooms look inward to the water and out over the plain, as in an old courtyard house opened on one side.', at: [0, 0.5, 5.2] },
    { label: 'Porthole windows', note: 'A row of small round windows high in the wall lets hot air out and keeps the glare off. The shape comes from ships.', at: [14.1, 3.4, 1.6] },
    { label: 'Thin round columns', note: 'Slender posts carry a flat roof over the walk between court and rooms.', at: [-6.9, 2.0, -1.4] },
    { label: 'Large glass doors', note: 'The library on one side and the drawing room on the other open to the pool.', at: [-7.6, 1.8, 3.6] },
    { label: 'Blank outer walls', note: 'Few and small openings face the sun on the outside.', at: [14.1, 2.0, 6.6] },
  ],
  revisions: [
    { year: 1978, note: 'After Vera Weizmann’s death in 1966 the house was kept as it was. In 1978 it opened to visitors, with paths, benches and a ticket hut. Both are buried in the garden.' },
  ],
  build(b) {
    const white = P.whiteCityPlaster, trim = tint(P.whiteCityPlaster, -0.05), roof = 0xd9d6cc, metal = 0x4c5254, open = b.since(1978);
    const X = 14, zb = -13, zm = -5, zf = 7; // wings from the back range to the garden
    const h = 4.1, h2 = 7.3, cx = 7.6;

    // ---- the garden: lawn, paths, cypresses
    slab(b, rect(-21.8, 21.8, -19.8, 19.8), 0, 0.03, tint(P.grass, -0.05));
    paving(b, rect(-cx, cx, zm, zf + 1.5), 0.03, 0xd8d0bd, 1.5);
    slab(b, rect(-1.6, 1.6, zb - 6.8, zb), 0.03, 0.04, P.gravel);
    slab(b, rect(-9, 9, zb - 4.8, zb - 2.2), 0.03, 0.045, P.gravel);
    slab(b, rect(-1.0, 1.0, zf + 5.4, 19.8), 0.03, 0.04, P.gravel);

    // ---- the wings
    const flat = (r: Rect, y: number) => { slab(b, rect(r.x0 + 0.05, r.x1 - 0.05, r.z0 + 0.05, r.z1 - 0.05), y, 0.08, roof); rim(b, r, y, 0.5, 0.22, white); };
    const body = (r: Rect, hh: number, ops: Op[] = []) => { wall(b, r, 0, hh, white, { ops }); flat(r, hh); slab(b, rect(r.x0 - 0.03, r.x1 + 0.03, r.z0 - 0.03, r.z1 + 0.03), 0, 0.3, trim); };
    const small = (s: Side, p: number, y: number, w: number, hh: number): Op => op(s, p, w, hh, y, { reveal: 0.22 });
    body(rect(-X, -cx, zm, zf), h, [small('-x', -2.6, 1.1, 0.7, 1.4), small('-x', 5.2, 1.1, 0.7, 1.4)]);
    body(rect(cx, X, zm, zf), h, [small('+x', -2.6, 1.1, 0.7, 1.4)]);
    // the back range: two storeys, its ends one storey
    body(rect(-X, -9.6, zb, zm), h, [small('-z', -11.8, 1.2, 1.4, 1.2), small('-x', -9, 1.2, 1.4, 1.2)]);
    body(rect(9.6, X, zb, zm), h, [small('-z', 11.8, 1.2, 1.4, 1.2), small('+x', -9, 1.2, 1.4, 1.2)]);
    wall(b, rect(-9.6, 9.6, zb, zm), 0, h2, white, { ops: [...[-7.4, -4.6, 4.6, 7.4].map((p) => small('-z', p, 5.0, 1.5, 1.2)), ...[-7, -4.4, 4.4, 7].map((p) => small('-z', p, 1.5, 0.9, 1.0)), ...[-8.0, -5.2, 5.2, 8.0].map((p) => small('+z', p, 4.9, 1.6, 1.4))] });
    flat(rect(-9.6, 9.6, zb, zm), h2);
    // rows of portholes high in the outer and garden walls
    const port = (at: [number, number, number], s: Side) => { b.panel(0.72, 0.72, trim, { at, facing: s, shape: 'circle', depth: 0.05 }); b.panel(0.52, 0.52, P.windowDark, { at: [at[0], at[1] + 0.1, at[2]], facing: s, shape: 'circle', depth: 0.07 }); };
    for (let i = 0; i < 6; i++) { const z = -3.6 + i * 1.9; port([X, 3.0, z], '+x'); port([-X, 3.0, z], '-x'); }
    for (const x of [-12.2, -10.8, -9.4, 9.4, 10.8, 12.2]) port([x, 3.0, zf], '+z');

    // ---- glass doors to the pool on both sides, and wide windows to the garden
    for (const s of [1, -1] as const) {
      const f: Side = s > 0 ? '-x' : '+x';
      b.panel(6.4, 2.75, metal, { at: [s * cx, 0.12, 3.0], facing: f, depth: 0.05 });
      for (let i = 0; i < 5; i++) b.panel(1.18, 2.6, P.windowDark, { at: [s * cx, 0.2, 0.45 + i * 1.275], facing: f, depth: 0.08 });
      b.panel(2.6, 1.7, metal, { at: [s * 10.8, 0.85, zf], depth: 0.05 });
      for (const q of [-0.63, 0.63]) b.panel(1.18, 1.56, P.windowDark, { at: [s * 10.8 + q, 0.92, zf], depth: 0.08 });
      // the covered walk on thin columns along the back of the court
      const wr = s > 0 ? rect(2.6, cx, zm, zm + 2.6) : rect(-cx, -2.6, zm, zm + 2.6);
      slab(b, wr, 3.05, 0.2, white); slab(b, rect(wr.x0 + 0.1, wr.x1 - 0.1, wr.z0, wr.z1 - 0.1), 3.25, 0.04, roof);
      for (const x of [2.9, 4.9, 6.9]) { b.cyl(0.11, 3.05, white, { at: [s * x, 0.05, zm + 2.4], segs: 9 }); b.collider(0.24, 0.24, { at: [s * x, 0, zm + 2.4] }); }
      b.panel(3.6, 2.4, metal, { at: [s * 5.1, 0.12, zm], depth: 0.05 });
      for (const q of [-1.17, 0, 1.17]) b.panel(1.06, 2.26, P.windowDark, { at: [s * 5.1 + q, 0.19, zm], depth: 0.08 });
    }
    // rails for a terrace over the wings
    for (const s of [1, -1]) b.beam([s * (cx + 0.12), h + 0.95, zm + 0.1], [s * (cx + 0.12), h + 0.95, zf - 0.1], 0.05, 0.05, metal);
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) b.box(0.05, 0.5, 0.05, metal, { at: [s * (cx + 0.12), h + 0.46, zm + 0.2 + i * 2.9], jitter: false });

    // ---- the stair tower
    const R = 2.35, tz = zm + 0.7, H = 9.6;
    b.cyl(R, H, white, { at: [0, 0, tz], segs: 28 });
    b.cyl(R + 0.1, 0.3, trim, { at: [0, 0, tz], segs: 28 });
    b.cyl(R + 0.14, 0.2, white, { at: [0, H, tz], segs: 28 });
    b.cyl(R - 0.1, 0.05, roof, { at: [0, H + 0.2, tz], segs: 20 });
    b.collider(R * 1.8, R * 1.8, { at: [0, 0, tz] });
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.36, r = R * Math.cos(Math.PI / 28) + 0.02;
      b.box(0.26, 5.9, 0.08, P.windowDark, { at: [Math.sin(a) * r, 2.9, tz + Math.cos(a) * r], rotY: a, jitter: false });
    }
    b.panel(1.3, 2.2, metal, { at: [0, 0.12, tz + R - 0.04], depth: 0.09 });
    b.panel(1.1, 2.05, P.windowDark, { at: [0, 0.16, tz + R - 0.04], depth: 0.12 });

    // ---- the pool, flush with the paving
    const pool = rect(-3.0, 3.0, -0.2, 7.6);
    slab(b, pool, 0.09, 0.05, P.water);
    rim(b, rect(-3.35, 3.35, -0.55, 7.95), 0.09, 0.14, 0.35, trim);
    b.collider(6.4, 8.2, { at: [0, 0, 3.7] });

    // ---- the entrance at the back: a flat hood on two columns
    slab(b, rect(-2.8, 2.8, zb - 2.6, zb), 3.0, 0.22, white);
    for (const s of [1, -1]) { b.cyl(0.13, 3.0, white, { at: [s * 2.4, 0.03, zb - 2.2], segs: 9 }); b.collider(0.28, 0.28, { at: [s * 2.4, 0, zb - 2.2] }); }
    b.panel(1.9, 2.4, metal, { at: [0, 0.1, zb], facing: '-z', depth: 0.05 });
    for (const s of [1, -1]) b.panel(0.82, 2.25, P.oakDark, { at: [s * 0.45, 0.12, zb], facing: '-z', depth: 0.09 });
    slab(b, rect(-1.8, 1.8, zb - 1.2, zb), 0.03, 0.12, trim);

    // ---- planting
    for (const [x, z, t] of [[-18.5, -15, 6.5], [-18.8, -8, 7], [-18.4, -1, 6.2], [-18.8, 6, 6.8], [18.6, -15, 7], [18.4, -8, 6.3], [18.8, -1, 6.9], [18.5, 6, 6.4], [-6.4, 12.5, 5.4], [6.4, 12.5, 5.4]] as const) b.tree(t, { at: [x, 0, z], kind: 'cypress' });
    for (const x of [-12.5, -10.5, 10.5, 12.5]) b.tree(0.9, { at: [x, 0, zf + 1.2], kind: 'bush' });
    for (const [x, z] of [[-14, 15.5], [14.5, 14.5]] as const) b.tree(5, { at: [x, 0, z], kind: 'round', color: P.leafDark });

    // ---- light
    for (const [x, z] of [[-6.2, -3.6], [6.2, -3.6], [0, zb - 1.4]] as const) { b.box(0.24, 0.1, 0.24, P.windowLit, { at: [x, 2.94, z], jitter: false }); b.light([x, 0.1, z], 3.2); }

    // ---- open to visitors
    if (open) {
      const f = new Flat();
      f.poly(P.gravel, 0, [[7, 15.5], [21.5, 10.6], [21.5, 12.4], [7.6, 17.2]]).poly(P.gravel, 0, [[1, 15.2], [7, 15.5], [7.6, 17.2], [1, 16.8]]).poly(P.gravel, 0, [[-1, 15.2], [-12, 13.6], [-12, 12.2], [-1, 13.6]]);
      f.put(b, [0, 0.05, 0]);
      // the graves: a plain low slab in a bed of stone
      slab(b, rect(-14.6, -11.6, 11.2, 14.0), 0.03, 0.05, 0xcfc6b2);
      slab(b, rect(-14.0, -13.2, 11.6, 13.6), 0.08, 0.35, P.melekeLimestone); slab(b, rect(-13.0, -12.2, 11.6, 13.6), 0.08, 0.35, P.melekeLimestone);
      b.loose(() => { for (const x of [3.4, -4.6]) { b.box(1.7, 0.08, 0.45, P.oakDark, { at: [x, 0.42, 17.8], jitter: false }); b.sym((s) => b.box(0.1, 0.4, 0.4, metal, { at: [x + s * 0.65, 0.03, 17.8], jitter: false })); } });
      slab(b, rect(17.4, 20.6, 13.4, 15.8), 0.03, 2.5, white); slab(b, rect(17.1, 20.9, 13.0, 16.1), 2.53, 0.14, metal);
      b.panel(1.5, 1.0, P.windowDark, { at: [19, 1.1, 13.4], facing: '-z', depth: 0.05 }); b.collider(3.2, 2.4, { at: [19, 0, 14.6] });
      b.sym((s) => b.box(0.08, 1.7, 0.08, metal, { at: [15 + s * 0.7, 0, 10.6], jitter: false }));
      b.box(1.6, 0.9, 0.07, 0x3f6e78, { at: [15, 0.9, 10.68], jitter: false });
    }
  },
};
