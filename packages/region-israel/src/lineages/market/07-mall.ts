import { P, tint, type BuildingDef } from '@ah/kit';
import { Q, TUBE, arc, boxes, cars, flats, floors, mesh, person, plate, type Box6 } from './shared';

const B = { x0: -38, x1: 22, z0: -32.5, z1: 7.5, h: 14 }; // the closed box, 60 x 40
const CP = { x0: 22, x1: 39, z0: -31, z1: 5 }; // the decks for cars at the end of it
const EX = -10, ER = 6.2; // the glass drum at the entrance

export const mall: BuildingDef = {
  id: 'mall',
  name: 'Shopping mall',
  style: 'Commercial, American model',
  date: 'about 1995',
  summary:
    'A street of shops turned outside in. Two storeys of shops face a cooled hall lit from the roof, and the outside is a blind box 60 m long in a tarred car park. It does the work of the vaulted suq, shade, safety and a gate to shut at night, with steel and air conditioning in place of stone. ' +
    'The first closed mall outside a city centre in Israel was the Ayalon Mall in Ramat Gan, opened in 1985 on the American pattern; a city centre complex, Dizengoff Center in Tel Aviv, had opened in stages from the late 1970s. By about 2000 many towns had one, and small shops in the old centres had closed. This one is generic.',
  materials: ['steel and concrete frame', 'enamelled metal panels', 'tinted glass', 'tarmac'],
  lookFor: [
    { label: 'Blind walls', note: 'Shops inside want no windows on the street, so the wall is only a skin of panels. Compare the closed outer walls of a suq.', at: [-29, 8.5, 7.8] },
    { label: 'Glass drum', note: 'The one place where the building opens. In the years around 2000 guards commonly checked bags at the doors.', at: [EX, 9.5, 13.9] },
    { label: 'Skylight over the hall', note: 'A long glass roof lights the inner street and its galleries. It is the suq’s light hole, 40 m long.', at: [-8, 16.6, -13] },
    { label: 'Sign tower', note: 'Meant to be read from a car on the main road. The signs are left blank here.', at: [16.2, 20, 9.8] },
    { label: 'Parking decks', note: 'Parking was free or cheap, which the old streets could not offer. The car park takes more ground than the shops.', at: [31, 7.6, 5.2] },
    { label: 'Cooling plant', note: 'Air conditioning runs all year, since the box has no windows to open.', at: [-30, 15.8, -25] },
  ],
  influences: ['american-mall'],
  modelledOn: 'Generic; the Israeli malls of the late 1980s and 1990s, after the Ayalon Mall of 1985',
  revisions: [
    { year: 2018, note: 'About 2018 a floor of offices is added on the roof, and solar panels cover what is left of it. Building upwards is the cheapest way to get more from land in the crowded centre of the country.' },
  ],
  build(b) {
    const up = b.since(2018);
    const cream = P.shikunPlaster, panel = tint(P.shikunPlaster, 0.09), glass = P.windowDark, steel = P.steel;
    // ---- ground
    floors(b, [[-39.6, 39.6, 5, 32.8]], 0.03, P.asphalt);
    floors(b, [[-39.6, 39.6, -32.9, 5]], 0.028, P.concrete);
    boxes(b, [[-38, 20, 0, 0.14, 7.5, 12.2]], P.paving);
    plate(b, arc(EX, 7.6, 9, 0, Math.PI, 14), 0, 0.15, P.paving);
    // bays painted on the tar: two double rows and one single
    const lines: [number, number, number, number][] = [];
    for (const [z, x0, x1] of [[17.4, -36, 36], [26.8, -36, 36]] as const) { for (let x = x0; x <= x1; x += 5.2) lines.push([x, x + 0.1, z - 2.5, z + 2.5]); }
    floors(b, lines, 0.045, P.whitewash);
    const list: [number, number, boolean?][] = [];
    const taken = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1];
    for (let i = 0; i < 27; i++) { const x = -34.7 + i * 2.6; if (taken[i] && x < 35.5) list.push([x, 17.4]); if (taken[(i * 5 + 3) % 27] && i % 3 !== 0 && x < 35.5) list.push([x, 26.8]); }
    list.push([5, 22.2, true], [-22, 31.4, true]);
    cars(b, list.filter((_, i) => i % 4 !== 2));
    for (const [x, z, along] of list.filter((_, i) => i % 4 !== 2)) b.collider(along ? 4.2 : 1.6, along ? 1.6 : 4.2, { at: [x, 0, z] }); // a walker can just squeeze between two cars

    // ---- the box: panels in tall sheets, a dark plinth, a cornice, one band of tinted glass
    const w = B.x1 - B.x0, d = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
    boxes(b, [[B.x0, B.x1, 0, B.h, B.z0, B.z1]], cream);
    boxes(b, [[B.x0 - 0.1, B.x1, 0, 1.1, B.z0 - 0.1, B.z1 + 0.1]], P.concreteDark);
    boxes(b, [[B.x0 - 0.15, B.x1 + 0.15, B.h - 0.5, B.h + 0.7, B.z1 - 0.1, B.z1 + 0.15], [B.x0 - 0.15, B.x0 + 0.1, B.h - 0.5, B.h + 0.7, B.z0, B.z1], [B.x1 - 0.1, B.x1 + 0.15, B.h - 0.5, B.h + 0.7, B.z0, B.z1], [B.x0 - 0.15, B.x1 + 0.15, B.h - 0.5, B.h + 0.7, B.z0 - 0.15, B.z0 + 0.1]], 0x3f7f8c);
    floors(b, [[B.x0, B.x1, B.z0, B.z1]], B.h + 0.03, P.concrete);
    const F = [cx, 0, B.z1] as [number, number, number], K = [cx, 0, B.z0] as [number, number, number], L = [B.x0, 0, cz] as [number, number, number];
    const sheets = (len: number): [number, number, number, number][] => Array.from({ length: Math.floor(len / 10) }, (_, i) => [-len / 2 + 7.5 + i * 10, 1.1, 5, B.h - 1.6]);
    flats(b, sheets(w), panel, F, '+z', 0.03); flats(b, sheets(w), panel, K, '-z', 0.03); flats(b, sheets(d), panel, L, '-x', 0.03);
    const seams = [4.4, 7.7, 11].map((y): [number, number, number, number] => [0, y, w, 0.08]);
    flats(b, seams, P.cladGrey, F, '+z', 0.05); flats(b, seams, P.cladGrey, K, '-z', 0.05); flats(b, seams.map(([x, y, , h]) => [x, y, d, h]), P.cladGrey, L, '-x', 0.05);
    // glass each side of the entrance, blank boards for the big tenants
    flats(b, [[-2 - 11, 1.1, 8, 3.2], [-2 + 11, 1.1, 8, 3.2], [-2 - 11, 8, 8, 2.8], [-2 + 11, 8, 8, 2.8]], glass, F, '+z', 0.07);
    flats(b, [-15, -11, 7, 11].flatMap((u): [number, number, number, number][] => [[u, 1.1, 0.12, 3.2], [u, 8, 0.12, 2.8]]), P.cladWhite, F, '+z', 0.09);
    boxes(b, [[-35.5, -29.5, 9, 11.6, B.z1, B.z1 + 0.25]], 0x9b2f2b); boxes(b, [[6.6, 13, 9, 11.6, B.z1, B.z1 + 0.25]], 0x3c5a80);
    // ---- delivery doors and dock at the back
    flats(b, [-20, -14.5, -9, 14].map((u): [number, number, number, number] => [u, 1.0, 3.6, 3.8]), P.tinSheet, K, '-z', 0.07);
    flats(b, [[3, 0.05, 1.1, 2.2], [24, 0.05, 1.1, 2.2]], P.doorGreenLevant, K, '-z', 0.12);
    b.collider(w, d, { at: [cx, 0, cz] });

    // ---- the drum
    const wrap = (r: number, y0: number, y1: number, color: number, n: number) => {
      const p: number[] = [], q = arc(EX, B.z1, r, 0, Math.PI, n);
      for (let i = 0; i < n; i++) { const [a, c] = [q[i], q[i + 1]]; p.push(c[0], y0, c[1], a[0], y0, a[1], a[0], y1, a[1], c[0], y0, c[1], a[0], y1, a[1], c[0], y1, c[1]); }
      mesh(b, p, color);
    };
    for (const [y0, y1] of [[0.15, 4.2], [4.2, 7.8], [7.8, 11.4], [11.4, 15]] as const) wrap(ER, y0, y1, glass, 12);
    for (const y of [4.2, 7.8, 11.4]) wrap(ER + 0.06, y, y + 0.3, P.cladWhite, 12);
    plate(b, arc(EX, B.z1, ER + 0.7, 0, Math.PI, 14), 15, 0.6, 0x3f7f8c);
    boxes(b, arc(EX, B.z1, ER + 0.04, 0, Math.PI, 12).slice(1, 12).map(([x, z]): Box6 => [x - 0.07, x + 0.07, 0.15, 15, z - 0.07, z + 0.07]), P.cladWhite);
    boxes(b, [[EX - 3.2, EX + 3.2, 3.3, 3.55, 12.6, 16.2], [EX - 3, EX - 2.85, 0.1, 3.3, 15.8, 15.95], [EX + 2.85, EX + 3, 0.1, 3.3, 15.8, 15.95]], P.cladWhite);
    flats(b, [[0, 0.16, 3.0, 2.6]], TUBE, [EX, 0, B.z1 + ER], '+z', 0.08, { glow: true });
    flats(b, [[0, 0.16, 0.1, 2.6]], steel, [EX, 0, B.z1 + ER], '+z', 0.1);
    b.collider(ER * 1.7, ER * 0.85, { at: [EX, 0, B.z1 + ER * 0.42] });
    b.collider(12, 1.8, { at: [EX, 0, B.z1 + 0.9] }); b.collider(4.4, 1, { at: [EX, 0, B.z1 + 5.5] }); // the rest of its curve
    b.light([EX, 0.15, 16], 9, TUBE); b.light([EX, 0.15, 22], 6, TUBE);

    // ---- the sign tower: panels lit from inside, nothing written on them
    boxes(b, [[14.6, 17.8, 0, 24, 8.4, 9.6]], P.cladGrey);
    for (const [f, z] of [['+z', 9.6], ['-z', 8.4]] as const) { flats(b, [[0, 20.4, 2.6, 3]], P.neonRed, [16.2, 0, z], f, 0.04); flats(b, [[0, 18.6, 2.6, 1.4], [0, 16.8, 2.6, 1.4]], P.windowLit, [16.2, 0, z], f, 0.04); }
    b.collider(3.2, 1.2, { at: [16.2, 0, 9] });

    // ---- the roof: the long skylight, cooling plant; later offices and panels
    const sx0 = -27, sx1 = 11, sz = -13, sw = 4;
    boxes(b, [[sx0, sx1, B.h, B.h + 0.9, sz - sw, sz + sw]], P.cladWhite);
    const y0 = B.h + 0.9, y1 = y0 + 2.2;
    // each pane by itself, so that some are lit at night and some not
    for (let i = 0; i < 8; i++) {
      const a = sx0 + (i * (sx1 - sx0)) / 8, c = sx0 + ((i + 1) * (sx1 - sx0)) / 8;
      mesh(b, [a, y0, sz + sw, c, y0, sz + sw, c, y1, sz, a, y0, sz + sw, c, y1, sz, a, y1, sz], glass);
      mesh(b, [c, y0, sz - sw, a, y0, sz - sw, a, y1, sz, c, y0, sz - sw, a, y1, sz, c, y1, sz], glass);
    }
    mesh(b, [sx1, y0, sz + sw, sx1, y0, sz - sw, sx1, y1, sz, sx0, y0, sz - sw, sx0, y0, sz + sw, sx0, y1, sz], P.cladWhite);
    const bars: number[] = [];
    for (let i = 0; i <= 8; i++) { const x = sx0 + (i * (sx1 - sx0)) / 8, a = x - 0.08, c = x + 0.08, u = 0.05; bars.push(a, y0 + u, sz + sw, c, y0 + u, sz + sw, c, y1 + u, sz, a, y0 + u, sz + sw, c, y1 + u, sz, a, y1 + u, sz, c, y0 + u, sz - sw, a, y0 + u, sz - sw, a, y1 + u, sz, c, y0 + u, sz - sw, a, y1 + u, sz, c, y1 + u, sz); }
    mesh(b, bars, P.cladWhite);
    const plant: Box6[] = [-34, -30, -26].map((x) => [x, x + 2.8, B.h, B.h + 1.8, -27.5, -23.5]);
    boxes(b, plant, P.tinSheet);
    boxes(b, plant.map(([a, c, , y, e, f]): Box6 => [a + 0.5, c - 0.5, y, y + 0.25, e + 0.6, f - 0.6]), P.concreteDark);
    if (up) {
      // offices set back behind the front edge, east of the drum's line
      boxes(b, [[-4, 20, B.h, B.h + 4, -6.5, 4.5]], P.cladWhite);
      boxes(b, [[-4.3, 20.3, B.h + 4, B.h + 4.4, -6.8, 4.8]], P.cladGrey);
      for (const [f, z] of [['+z', 4.5], ['-z', -6.5]] as const) { flats(b, [[0, B.h + 1, 23, 2.2]], glass, [8, 0, z], f, 0.04); flats(b, Array.from({ length: 7 }, (_, i): [number, number, number, number] => [-9 + i * 3, B.h + 1, 0.12, 2.2]), P.cladWhite, [8, 0, z], f, 0.06); }
      flats(b, [[0, B.h + 1, 9.5, 2.2]], glass, [20, 0, -1], '+x', 0.04); flats(b, [[0, B.h + 1, 9.5, 2.2]], glass, [-4, 0, -1], '-x', 0.04);
      // rows of solar panels tipped to the front, which faces south if the planner can manage it
      const m: number[] = [], back: number[] = [];
      const row = (a: number, c: number, z: number, h: number) => { const l = h + 0.25, t = h + 0.95; m.push(a, l, z, c, l, z, c, t, z - 1.7, a, l, z, c, t, z - 1.7, a, t, z - 1.7); back.push(c, l, z - 0.03, a, l, z - 0.03, a, t, z - 1.73, c, l, z - 0.03, a, t, z - 1.73, c, t, z - 1.73); };
      for (let i = 0; i < 4; i++) row(-36, -29.5, 5.4 - i * 3.4, B.h);
      for (let i = 0; i < 4; i++) row(-20, 20, -19.4 - i * 3, B.h);
      for (let i = 0; i < 3; i++) row(-3, 19, 3.6 - i * 3.2, B.h + 4.4);
      mesh(b, m, P.solar); mesh(b, back, P.steel);
    }

    // ---- the parking decks: three slabs, parapets, posts, a ramp behind the front parapet, some cars on top
    const dw = CP.x1 - CP.x0, dd = CP.z1 - CP.z0, dx = (CP.x0 + CP.x1) / 2, dz = (CP.z0 + CP.z1) / 2;
    const deck: Box6[] = [];
    for (const y of [3.0, 5.9, 8.8]) deck.push([CP.x0, CP.x1, y, y + 0.3, CP.z0, CP.z1], [CP.x0, CP.x1, y + 0.3, y + 1.3, CP.z1 - 0.15, CP.z1], [CP.x0, CP.x1, y + 0.3, y + 1.3, CP.z0, CP.z0 + 0.15], [CP.x1 - 0.15, CP.x1, y + 0.3, y + 1.3, CP.z0, CP.z1]);
    boxes(b, deck, P.concreteWhite);
    const posts: Box6[] = [];
    for (let i = 0; i < 6; i++) { const z = CP.z0 + 0.4 + i * 7.04; posts.push([CP.x1 - 0.6, CP.x1 - 0.2, 0, 8.8, z - 0.2, z + 0.2]); }
    for (const x of [24.5, 31]) posts.push([x - 0.2, x + 0.2, 0, 8.8, CP.z1 - 0.6, CP.z1 - 0.2], [x - 0.2, x + 0.2, 0, 8.8, CP.z0 + 0.2, CP.z0 + 0.6]);
    boxes(b, posts, P.concrete);
    boxes(b, [[23.4, 38.2, 0, 8.8, dz - 0.3, dz + 0.3]], P.concreteDark); // the wall of the ramps, which stops the view through
    cars(b, [[28.1, -2], [33.5, -2], [36.2, -20]], 9.12);
    flats(b, [[-3, 2.6, 4, 0.12], [3, 2.6, 4, 0.12]], P.windowLit, [dx, 0, dz + 0.3], '+z', 0.04);
    b.collider(dw, dd, { at: [dx, 0, dz] });

    // ---- palms in tubs, lamp standards, shoppers
    for (const x of [-28, -20, 2]) {
      boxes(b, [[x - 0.7, x + 0.7, 0.1, 1.0, 10, 11.4]], P.concreteWhite);
      b.collider(1.4, 1.4, { at: [x, 0, 10.7] });
      b.tree(5.4, { at: [x, 0.9, 10.7], kind: 'palm' });
    }
    boxes(b, [-24, 0, 24].flatMap((x): Box6[] => [[x - 0.07, x + 0.07, 0, 8.5, 22.05, 22.2], [x - 0.9, x + 0.9, 8.5, 8.62, 22.0, 22.25]]), steel);
    for (const x of [-24, 0, 24]) { boxes(b, [[x - 0.9, x - 0.3, 8.42, 8.5, 22.0, 22.25], [x + 0.3, x + 0.9, 8.42, 8.5, 22.0, 22.25]], P.windowLit); b.light([x, 0.03, 22.1], 9, 0xffe6c0); }
    for (const [x, z, c] of [[-11.4, 17.2, 0x3c5a80], [-8.6, 19.0, 0x9b2f2b], [-9.7, 21.2, 0x5b6066]] as const) person(b, [x, 0.05, z], c, { head: 0x3b2c22 });
  },
};
