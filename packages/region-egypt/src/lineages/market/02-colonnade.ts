import { P, camel, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, amphora, awning, bales, basket, boxes, flame, flats, floors, hangings, heap, jarRow, leaves, mesh, person, pierced, poles, roofFloor, rubble, sack, turn, type Box6, type Hole } from './shared';

/*
 * The street runs through the plot along Z, open at both ends: carriageway x -4 to 4, columns at
 * x = ±4.6, covered walks behind them and five shops a side. In the middle the colonnades break off
 * for the four tall columns. The bay that has fallen by 550 is at the back on the right.
 */
const X = 4.6, XW = 8.2, XB = 14.8, Z = 19.4, H = 6;
const PITCH = 7.76;
const SHOP_Z = [-2, -1, 0, 1, 2].map((i) => i * PITCH);
const ROWS = [5.3, 8.1, 10.9, 13.7, 16.5, 19.0];

/** A column of the street: base, shaft and a leafy capital cut plain, 6 m high: about 65 triangles. */
function column(b: Builder, x: number, y: number, z: number, h: number, r: number, shaft: number, cap: number): void {
  boxes(b, [[x - r * 1.45, x + r * 1.45, y, y + h * 0.035, z - r * 1.45, z + r * 1.45]], cap);
  turn(b, x, z, y + h * 0.035, y + h * 0.08, r * 1.35, r * 1.02, cap, 6);
  turn(b, x, z, y + h * 0.08, y + h * 0.86, r, r * 0.84, shaft, 6);
  turn(b, x, z, y + h * 0.86, y + h * 0.965, r * 0.9, r * 1.45, cap, 6);
  b.box(r * 2.8, h * 0.035, r * 2.8, cap, { at: [x, y + h * 0.965, z], ...Q });
}

export const colonnade: BuildingDef = {
  id: 'colonnade',
  name: 'Colonnaded street',
  style: 'Roman imperial, provincial',
  date: 'about AD 130',
  summary:
    'A straight paved street with a roofed walk on either side, so that people can shop out of the sun. Rows of columns were the fashion of the whole eastern empire, and a district capital that wished to look like a Greek city might well want one. ' +
    'Behind the stone front the shops are the old thing: mud brick, palm logs and flat roofs. ' +
    'The evidence comes from Hermopolis and Antinoopolis in Middle Egypt, whose main streets were far wider and longer; Antinoopolis was founded by the emperor Hadrian in 130. At both, groups of four tall columns marked the crossings. ' +
    'Nothing of the kind has been found on this bend. If the town had such a street it was shorter and smaller, as here.',
  materials: ['limestone', 'granite column shafts', 'lime plaster', 'mud brick', 'palm logs', 'wooden shutters'],
  lookFor: [
    { label: 'Four-columned monument (tetrastylon)', note: 'Four columns on pedestals, taller than the rest, set where streets met. Those of Hermopolis are named in papyri. The blocks on top stand for statues.', at: [3.5, 7.2, 3.6] },
    { label: 'Covered walk', note: 'Columns 6 m high carry a beam and a sloping roof. The walk kept off the sun, and later it was easy to fill with stalls.', at: [-6.4, 6.9, 11.2] },
    { label: 'Granite shafts', note: 'Pink and grey shafts from Aswan stand among pale limestone ones. A finished shaft came down river by boat in one piece.', at: [-4.6, 3.2, 13.7] },
    { label: 'Shop counter', note: 'A wide opening with a counter across most of it and boards to close it at night, with a small room over the shop. The same shop is found from Syria to Spain.', at: [-7.6, 1.5, 15.5] },
    { label: 'Fountain basin', note: 'Water had to be lifted from wells or the river into tanks, so a street fountain in Egypt was a luxury a town paid for.', at: [-6.2, 1.5, 0] },
    { label: 'Mud brick behind', note: 'Only the street side is dressed up. From the lane at the back the block is like any other house of the town.', at: [14.9, 4.6, 7.8] },
  ],
  modelledOn: 'The colonnaded streets and four-columned monuments of Hermopolis and Antinoopolis, reduced; details generic',
  influences: ['greek-town'],
  revisions: [
    { year: 550, note: 'By about 550 lean-to booths of boards and mats fill the spaces between the columns, one bay has fallen and lies where it fell, and carts and beasts use what is left of the paving. The same happened in many cities of the empire.' },
  ],
  build(b) {
    const late = b.since(550);
    const stone = P.thebanLimestone, plaster = P.stuccoIvory, mud = P.mudPlasterNile;
    // ---- paving: big slabs, a gutter down each side, the walks raised one step
    b.box(8.2, 0.06, 40, tint(P.cliffLimestone, -0.05), { at: [0, 0, 0], ...Q });
    floors(b, Array.from({ length: 24 }, (_, i): [number, number, number, number] => { const z = -19.9 + i * 1.66; return [-3.9, 3.9, z, z + 0.07]; }), 0.068, tint(P.cliffLimestone, -0.16));
    floors(b, Array.from({ length: 46 }, (_, i): [number, number, number, number] => { const z = -19.8 + Math.floor(i / 2) * 1.66, x = (i % 2 ? 1.6 : -1.7) + (Math.floor(i / 2) % 2 ? 0.8 : 0); return [x, x + 0.07, z, z + 1.6]; }), 0.068, tint(P.cliffLimestone, -0.16));
    b.sym((s) => {
      b.box(XW - 4 + 0.2, 0.26, 39.6, tint(stone, -0.03), { at: [s * (4 + XW) / 2, 0, 0], ...Q });
      floors(b, [[Math.min(s * 3.6, s * 3.95), Math.max(s * 3.6, s * 3.95), -19.9, 19.9]], 0.072, P.nileMud);
      b.deck(XW - 4, 39.6, 0.26, { at: [s * (4 + XW) / 2, 0, 0] });
    });

    // ---- the columns, their beam and the roof of the walk, in four lengths
    const shafts = [stone, P.aswanGranite, stone, P.greyGranite, stone, P.aswanGranite];
    b.sym((s) => b.sym((e) => {
      const fallen = late && s > 0 && e < 0;
      ROWS.forEach((z, i) => {
        b.collider(1.1, 1.1, { at: [s * X, 0, e * z] }); // the base of each column, and of the two stumps
        if (fallen && (i === 3 || i === 4)) {
          b.box(1.1, 0.24, 1.1, stone, { at: [s * X, 0.26, e * z], ...Q });
          b.cyl(0.38, i === 3 ? 1.5 : 0.6, tint(shafts[i], -0.03), { at: [s * X, 0.5, e * z], segs: 8, ...Q });
          return;
        }
        column(b, s * X, 0.26, e * z, H - 0.26, 0.38, shafts[(i + (s > 0 ? 1 : 0)) % 6], stone);
      });
      const len = (z0: number, z1: number) => {
        const m = (e * (z0 + z1)) / 2, l = z1 - z0;
        b.box(0.72, 0.5, l, plaster, { at: [s * X, H, m], ...Q });
        b.box(0.8, 0.12, l, P.reliefRed, { at: [s * X, H + 0.5, m], ...Q });
        b.box(1.1, 0.22, l + 0.2, stone, { at: [s * (X - 0.06), H + 0.62, m], ...Q });
        // the roof: palm logs and mud, falling a little to the street
        const y0 = H + 0.84, y1 = H + 1.45, xo = X - 0.35;
        const p: number[] = [], [za, zc] = [m - l / 2, m + l / 2];
        p.push(s * xo, y0, za, s * xo, y0, zc, s * XW, y1, zc, s * xo, y0, za, s * XW, y1, zc, s * XW, y1, za);
        mesh(b, p, tint(mud, 0.02));
        for (const z of [za, zc]) mesh(b, [s * xo, H + 0.62, z, s * XW, H + 0.62, z, s * XW, y1, z, s * xo, H + 0.62, z, s * XW, y1, z, s * xo, y0, z], tint(mud, -0.05));
        boxes(b, Array.from({ length: Math.round(l / 2.4) }, (_, i): Box6 => { const z = za + (i + 0.5) * (l / Math.round(l / 2.4)); return [Math.min(s * X, s * XW), Math.max(s * X, s * XW), H + 0.42, H + 0.6, z - 0.08, z + 0.08]; }), P.palmLog);
      };
      if (fallen) { len(4.85, 11.35); len(18.6, 19.5); } else len(4.85, 19.5);
    }));

    // ---- the shops: five a side, mud brick with a plastered face, a small room over each
    const face = [plaster, tint(P.khedivalOchre, 0.08), plaster, mix(P.reliefRed, plaster, 0.55), plaster];
    b.sym((s) => SHOP_Z.forEach((z, i) => {
      const f = s > 0 ? '-x' : '+x', fb = s > 0 ? '+x' : '-x';
      const h = 7.75 + ((i * 2 + (s > 0 ? 1 : 0)) % 3) * 0.45, w = PITCH;
      const col = face[(i + (s > 0 ? 2 : 0)) % 5];
      const holes: Hole[] = [{ x: s * 1.0, w: 3.7, h: 3.1, head: 'flat' }, { x: s * -2.55, w: 1.15, h: 2.5, head: 'flat' }];
      pierced(b, -w / 2, w / 2, h, 0.45, col, holes, [s * XW, 0, z], f, { skin: true });
      b.group({ at: [s * XW, 0, z], rotY: f === '-x' ? -Math.PI / 2 : Math.PI / 2 }, () => {
        flats(b, [[0, 0, w, 0.9]], mix(P.reliefRed, P.mudBrickEgypt, 0.35), [0, 0.26, 0], '+z', 0.015);
        // the floor, the back wall and the sides of the room
        floors(b, [[-w / 2 + 0.2, w / 2 - 0.2, -3.4, 0.02]], 0.27, mud);
        flats(b, [[0, 0, w - 0.4, 3.5]], SHADE, [0, 0.2, -3.4], '+z', 0);
        const side: number[] = [];
        for (const x of [-w / 2 + 0.25, w / 2 - 0.25]) side.push(x, 0.2, 0, x, 0.2, -3.4, x, 3.6, -3.4, x, 0.2, 0, x, 3.6, -3.4, x, 3.6, 0);
        const a = w / 2 - 0.2;
        side.push(-a, 3.6, 0, a, 3.6, 0, a, 3.6, -3.4, -a, 3.6, 0, a, 3.6, -3.4, -a, 3.6, -3.4);
        mesh(b, side, tint(SHADE, 0.05));
        // counter, lintels, the boards of the shutter stacked beside it
        const cx = s * 1.0;
        boxes(b, [[cx - 1.85, cx + 1.1, 0.26, 1.2, -0.32, 0.18]], tint(col, 0.03));
        boxes(b, [[cx - 1.9, cx + 1.15, 1.2, 1.3, -0.36, 0.24]], stone);
        boxes(b, [[cx - 2.1, cx + 2.1, 3.1, 3.34, -0.2, 0.07], [-cx * 2.55 - 0.85, -cx * 2.55 + 0.85, 2.5, 2.7, -0.2, 0.07]], P.cedarMast);
        const sh: number = [P.cedarMast, P.shutterGreenNile, P.palmLog][i % 3];
        boxes(b, [1].map((k): Box6 => { const x = s * (3.05 + k * 0.17); return [x - 0.14, x + 0.14, 0.26, 2.9, 0.03, 0.18]; }), sh);
        leaves(b, 1.1, 2.24, sh, [-cx * 2.55, 0.26, -0.3], '+z');
        flats(b, [[cx, 4.2, 0.9, 0.8], [-cx * 2.55, 4.2, 0.7, 0.8]], SHADE, [0, 0, 0]);
        // what each one sells
        const g = (i + (s > 0 ? 3 : 0)) % 5, y = 1.3;
        if (g === 0) { jarRow(b, cx - 1.6, cx + 1.2, 3, 0.27, -2.9, 1.15, 0xa66a48); [0, 1, 2].forEach((k) => heap(b, [cx - 1.4 + k * 0.85, y, -0.06], 0.24, 0x7a4a34, 0.5)); }
        else if (g === 1) { hangings(b, cx - 1.7, cx + 1.7, 2.95, -0.7, [P.reliefRed, P.linenSail, P.egyptianBlue, P.reliefYellow, P.linenSail, P.reliefGreen], 1.3); b.loose(() => boxes(b, [[cx - 1.2, cx - 0.3, y, y + 0.24, -0.3, 0.1]], P.egyptianBlue)); }
        else if (g === 2) { b.loose(() => { for (let k = 0; k < 4; k++) b.cone(0.22, 0.18, k % 2 ? 0xb98a50 : 0xc79b5e, { at: [cx - 1.5 + k * 0.45, y, -0.05], segs: 6, ...Q }); }); turn(b, cx + 0.6, -2.4, 0.27, 1.5, 0.95, 0.45, P.mudBrickPale, 7); }
        else if (g === 3) { [P.faienceBlue, P.terracotta, 0xb9cfc0].forEach((c, k) => amphora(b, [cx - 1.4 + k * 0.8, y, -0.05], 0.4, c)); }
        else { [P.wheatRipe, P.reliefRed, 0x5a4632, P.wheatStubble].forEach((c, k) => heap(b, [cx - 1.4 + k * 0.7, y, -0.05], 0.27, c, 0.7)); sack(b, [cx - 0.6, 0.27, -1.6], P.linenSail); sack(b, [cx + 0.4, 0.27, -1.9], P.linenSail, 0.6); }
        if ((i + (s > 0 ? 1 : 0)) % 2 === 0) person(b, [cx - 0.3, 0.27, -1.0], [P.linenSail, P.reliefYellow, P.shutterGreenNile][i % 3]);
        // the lamps: one in each second shop
        if ((i + (s > 0 ? 1 : 0)) % 2 === 0) flame(b, [cx + 0.95, 1.3, -0.1], 2.4, 0.27);
      });
      // the block behind: plain mud brick, windows small and high, a door to the lane
      const br = tint(i % 2 ? P.mudBrickEgypt : mud, ((i * 3) % 4) * 0.012 - 0.02), D = XB - XW;
      const p: number[] = [];
      const [xa, xc] = [s * (XW + 0.02), s * XB], [za, zc] = [z - w / 2 + 0.01, z + w / 2 - 0.01], t = 0.16;
      const xt = s * (XB - t);
      p.push(xc, 0, za, xc, 0, zc, xt, h, zc, xc, 0, za, xt, h, zc, xt, h, za);
      for (const zz of [za, zc]) p.push(xa, 0, zz, xc, 0, zz, xt, h, zz, xa, 0, zz, xt, h, zz, xa, h, zz);
      mesh(b, p, br);
      const rx0 = Math.min(s * XW, xt), rx1 = Math.max(s * XW, xt);
      roofFloor(b, rx0, rx1, za, zc, h - 0.02, 0.4 + (i % 2) * 0.15, br, tint(mud, 0.03), 0.3);
      flats(b, [-3, -1.8, -0.6, 0.6, 1.8, 3].map((u): [number, number, number, number] => [u, h - 0.55, 0.17, 0.17]), P.palmLog, [s * (XB - 0.14), 0, z], fb, 0.07);
      const wins: [number, number, number, number][] = [[-2.3, 4.6, 0.6, 0.7], [1.9, 4.9, 0.6, 0.7], [0.2, 1.9, 0.4, 0.5]];
      flats(b, wins, SHADE, [s * (XB - 0.08), 0, z], fb, 0.07);
      flats(b, wins.map(([u, v, a, c]): [number, number, number, number] => [u, v + c, a + 0.3, 0.14]), P.palmLog, [s * (XB - 0.08), 0, z], fb, 0.09);
      if (i % 2 === 0) { leaves(b, 1.0, 1.9, P.cedarMast, [s * XB, 0.05, z - 1.6], fb, 0.04); flats(b, [[0, 1.95, 1.4, 0.18]], P.palmLog, [s * XB, 0.05, z - 1.6], fb, 0.07); }
      // the life of the roof
      const ry = h, rx = s * (XW + D / 2);
      const q = (i + (s > 0 ? 1 : 0)) % 3;
      if (q === 0) { jarRow(b, rx - 1.6, rx - 0.8, 2, ry, z - 2.6, 0.8, 0xa66a48); b.loose(() => floors(b, [[rx - 1.4, rx + 1.4, z, z + 2]], ry + 0.05, P.wheatRipe)); }
      else if (q === 1) { awning(b, rx - 1.6, rx + 1.6, z - 2, ry + 2.0, z + 1.2, ry + 1.7, P.reedMat, { posts: ry, sag: 0.1 }); b.loose(() => poles(b, [[rx - 1.5, ry, z - 1.95, 2.0], [rx + 1.5, ry, z - 1.95, 2.0]])); }
      else { b.box(2.0, 1.9, 2.2, br, { at: [rx - s * 1.2, ry, z - 2] }); flats(b, [[0, 0.05, 0.8, 1.6]], SHADE, [rx - s * 1.2, ry, z - 0.9], '+z', 0.03); heap(b, [rx + s * 0.9, ry, z + 1.8], 0.8, P.wheatStubble, 0.6); }
      b.collider(XB - XW, w, { at: [s * (XW + XB) / 2, 0, z] });
    }));

    // ---- the four tall columns in the middle
    b.sym((s) => b.sym((e) => {
      const at: Vec3 = [s * 3.5, 0, e * 3.6];
      b.collider(1.75, 1.75, { at });
      b.box(1.75, 0.3, 1.75, stone, { at });
      b.box(1.35, 1.35, 1.35, tint(stone, 0.02), { at: [at[0], 0.3, at[2]] });
      b.box(1.65, 0.2, 1.65, stone, { at: [at[0], 1.65, at[2]] });
      column(b, at[0], 1.85, at[2], 7.4, 0.5, P.aswanGranite, stone);
      b.box(1.5, 0.45, 1.5, stone, { at: [at[0], 9.25, at[2]], ...Q });
      // a plain block for a statue
      b.lasting(() => b.box(0.62, 0.95, 0.42, tint(P.marble, -0.04), { at: [at[0], 9.7, at[2]], ...Q }));
      b.lasting(() => b.cyl(0.3, 0.75, tint(P.marble, -0.04), { at: [at[0], 10.65, at[2]], rTop: 0.2, segs: 6, ...Q }));
      b.lasting(() => b.blob(0.18, tint(P.marble, -0.04), { at: [at[0], 11.55, at[2]], detail: 0, ...Q }));
    }));

    // ---- the fountain, before the middle shop on the left
    b.lathe([[1.15, 0], [1.2, 0.85], [1.0, 0.85], [0.98, 0.55], [0, 0.55]], stone, { at: [-6.1, 0.26, 0], segs: 10, ...Q });
    b.cyl(0.98, 0.03, P.water, { at: [-6.1, 0.88, 0], segs: 10, ...Q });
    b.cyl(0.16, 1.15, stone, { at: [-6.1, 0.6, 0], segs: 6, ...Q });
    b.cyl(0.2, 0.14, stone, { at: [-6.1, 1.75, 0], rTop: 0.45, segs: 8, ...Q });
    b.collider(2.2, 2.2, { at: [-6.1, 0, 0] }); // a little inside the round rim, so the walk behind it stays open

    // ---- the street
    if (!late) camel(b, [1.5, 0.06, -9.6], 3.3, { load: P.reliefRed });
    for (const [x, z, c, h] of [[-2.6, 9.2, P.linenSail, 0x2b2320], [0.7, -8.0, P.reliefYellow, 0x2b2320], [2.4, 12.6, P.linenSail, P.linenSail], [1.6, 12.3, P.egyptianBlue, P.egyptianBlue], [-1.6, 1.0, P.linenSail, P.reliefRed], [-6.3, -12.6, P.linenSail, P.linenSail], [1.0, 3.0, tint(P.linenSail, -0.08), 0x2b2320]] as const) person(b, [x, Math.abs(x) > 4 ? 0.26 : 0.06, z], c, { head: h });
    bales(b, [[6.9, 0.26, 14.2, 0.9, 0.7, 1.2], [6.9, 0.96, 14.3, 0.8, 0.5, 1.0]], P.linenSail);
    basket(b, [-7.4, 0.26, -14.2], 0.36, P.reliefYellow);

    if (late) {
      // booths of boards and mats between the columns, on the walks and out into the street
      const booth = (s: 1 | -1, z: number, c: number, k: number) => {
        const x0 = 4.0, x1 = 6.6, d = 2.0;
        b.collider(x1 - x0 + 0.5, d, { at: [s * (x0 - 0.5 + x1) / 2, 0, z] }); // counter and side boards; the walk runs behind
        boxes(b, [[Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), 0.26, 2.3, z - d / 2, z - d / 2 + 0.1], [Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), 0.26, 2.3, z + d / 2 - 0.1, z + d / 2], [Math.min(s * (x0 - 0.5), s * x0), Math.max(s * (x0 - 0.5), s * x0), 0.06, 1.05, z - d / 2, z + d / 2]], c);
        mesh(b, [s * 2.7, 2.15, z - 1.15, s * 2.7, 2.15, z + 1.15, s * 6.8, 2.75, z + 1.15, s * 2.7, 2.15, z - 1.15, s * 6.8, 2.75, z + 1.15, s * 6.8, 2.75, z - 1.15], tint(P.reedMat, (k % 3) * 0.04 - 0.04));
        poles(b, [[s * 2.8, 0, z - 1.05, 2.17], [s * 2.8, 0, z + 1.05, 2.17]]);
        [P.wheatRipe, P.reliefRed, P.leaf].forEach((q, i) => heap(b, [s * 3.75, 1.06, z - 0.6 + i * 0.6], 0.24, tint(q, k * 0.01), 0.7));
      };
      const zs: [1 | -1, number][] = [[-1, 9.5], [-1, 12.3], [1, 15.1], [-1, -6.7], [-1, -9.5]];
      b.loose(() => zs.forEach(([s, z], k) => booth(s, z, tint(P.palmLog, (k % 3) * 0.03), k)));
      // the fallen bay
      for (const [x, z, r, l, c] of [[3.0, -14.4, 0.5, 2.6, P.greyGranite], [1.9, -16.9, 1.2, 1.7, stone], [3.6, -12.3, 2.2, 1.4, stone]] as const) b.group({ at: [x, 0.05, z], rotY: r }, () => b.log(0.36, l, c, { segs: 8, ...Q }));
      b.box(0.7, 0.5, 2.6, plaster, { at: [2.6, 0.06, -18.2], rotY: 0.5, ...Q });
      b.lathe([[0.36, 0], [0.4, 0.25], [0.56, 0.5]], stone, { at: [1.4, 0.36, -13.2], rot: [1.4, 0, 0.4], segs: 8, ...Q });
      rubble(b, 6.5, -14.9, 1.4, 1.0, mud);
      b.collider(3.2, 4.2, { at: [6.6, 0, -15.3] }); // the fallen roof lies across the walk; the drums in the street can be stepped over
      for (let i = 0; i < 4; i++) b.beam([5.0 + i * 0.4, 0.4 + (i % 2) * 0.3, -17.2 + i * 0.5], [7.8, 1.2 + (i % 3) * 0.7, -16.4 + i * 1.1], 0.15, 0.15, P.palmLog, Q);
    }
  },
};
