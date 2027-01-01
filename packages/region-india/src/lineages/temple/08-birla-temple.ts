import { P, lamp, mix, neem, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, archSlab, clustered, crown, fourfold, grow, plainPlan, prism, spireStages, strokes, yardWall } from './shared';

const FL = 1.5; // marble floor above the garden
const CZ = -14; // middle of the cell
const HZ = -1.5; // middle of the hall
const HW = 19, HD = 15;

export const birlaTemple: BuildingDef = {
  id: 'birla-temple',
  name: 'Industrialist’s temple',
  style: 'Nagara revival (Birla temple)',
  date: '1946',
  summary:
    'The mill-owning Birla family gave temples to city after city, and this is their kind: the old curved spire brought back in smooth concrete, a wide airy hall, and a public garden with lawns and fountains. ' +
    'Its doors were open to every caste from the first day, which older temples were not. The family’s Lakshmi Narayan temple in Delhi had set the pattern: Gandhi opened it in 1939 on that condition. ' +
    'A tall red column in the grounds carries a whole scripture, the Bhagavad Gita, cut in stone for anyone to walk round and read.',
  materials: ['red and buff sandstone facing', 'reinforced concrete spire, painted', 'white marble floor and trim', 'cement plaster', 'brass finials'],
  lookFor: [
    { label: 'Concrete spire', note: 'The outline is that of the tenth century. The surface is smooth and the inside hollow, because concrete is cast in a mould and needs no thickness of stone.', at: [2.6, 16, CZ + 1.5] },
    { label: 'Wide hall', note: 'Slim pillars far apart, on concrete beams. Hundreds can sit on the marble floor and see the image, where an old hall held a few dozen.', at: [6.4, FL + 4.6, HZ + HD / 2 + 0.6] },
    { label: 'Column of the Gita', note: 'A red sandstone pillar with panels of text all round it, some 18 m high at Mathura by one account.', at: [13.6, 8, 11] },
    { label: 'Garden and fountain', note: 'Lawns, seats and a pool are part of the gift. A visit is also an evening out for the family.', at: [0, 1.2, 17.5] },
    { label: 'Rest house', note: 'Plain rooms (a dharamshala) where pilgrims may stay for a small sum.', at: [-15.6, 5.6, -10] },
  ],
  modelledOn:
    'The Gita Mandir on the road from Mathura to Vrindavan, given by Jugal Kishore Birla and usually dated 1946, though some accounts say 1938; its plan is simplified and the sizes are estimates. The Lakshmi Narayan temple, Delhi (1933 to 1939), is the model for the whole family.',
  build(b) {
    const red = tint(P.sikriRed, 0.05);
    const cream = mix(P.makranaAged, P.dholpurBeige, 0.35);
    const white = P.makrana;
    const dark = mix(P.oakDark, P.sikriRedDark, 0.3);
    const lawn = P.grass;

    // ---- the garden: wall, gate, lawns, a marble walk with a pool in the middle
    yardWall(b, 43, 59, 1.5, 0.35, cream, red, 7, [0, 0, 0]);
    b.sym((s) => {
      b.box(1.5, 4.6, 1.5, red, { at: [s * 4.2, 0, 29.2] });
      b.box(1.8, 0.3, 1.8, cream, { at: [s * 4.2, 4.6, 29.2] });
      spireStages(b, { w: 1.3, h: 2.0, stages: 4, top: 0.42, smooth: true, plan: plainPlan(1.3) }, 0, 4, cream, [s * 4.2, 4.9, 29.2]);
      crown(b, 0.3, red, [s * 4.2, 6.85, 29.2], P.kalashGold, 6);
      b.box(1.9, 1.9, 0.08, P.castIron, { at: [s * 2.5, 0.15, 29.0] });
      b.box(13.6, 0.09, 20, lawn, { at: [s * 13.2, 0, 17.6] });
      b.lasting(() => {
        for (let i = 0; i < 3; i++) b.blob(0.8, P.leaf, { at: [s * 5.4, 0.55, 12 + i * 6.4], stretch: [1.2, 0.8, 1.2], detail: 0 });
      });
      b.box(2.2, 0.45, 0.6, white, { at: [s * 8.4, 0, 21] });
      lamp(b, 'gas', [s * 4.4, 0, 8.6], 0);
    });
    b.box(8.6, 0.1, 22, P.paving, { at: [0, 0, 18.2] });
    b.tank(3.4, 9, 0.5, { at: [0, 0, 17.5], landing: 0.2, color: cream });
    const J = new Bag();
    for (const z of [14.6, 17.5, 20.4]) {
      J.box(-0.22, 0.22, -0.4, 0.35, z - 0.22, z + 0.22);
    }
    J.put(b, white);
    b.loose(() => {
      for (const z of [14.6, 17.5, 20.4]) b.cone(0.16, 1.5, tint(P.water, 0.22), { at: [0, 0.35, z], segs: 5 });
    });
    neem(b, 9, [16.6, 0, 22.6], { seed: 5 });
    neem(b, 8, [-15.8, 0, 21.4], { seed: 9 });
    b.tree(6, { at: [-9.5, 0, 25.4], kind: 'cypress' }).tree(6, { at: [9.5, 0, 25.4], kind: 'cypress' });

    // ---- the terrace and steps
    const terrace = (w: number, z0: number, z1: number) => {
      b.box(w, FL - 0.25, z1 - z0, red, { at: [0, 0, (z0 + z1) / 2] });
      b.box(w + 0.3, 0.25, z1 - z0 + 0.3, white, { at: [0, FL - 0.25, (z0 + z1) / 2] });
      b.deck(w, z1 - z0, FL, { at: [0, 0, (z0 + z1) / 2] });
    };
    terrace(24, -21, 7.4);
    b.stairs(9, FL, 2.6, 7, white, { at: [0, 0, 8.7] });
    b.sym((s) => b.box(1.0, 1.2, 2.8, red, { at: [s * 5.0, 0, 8.8] }));

    // ---- the hall: open in front, walls with wide arched windows at the sides
    const H = 6.4, fz = HZ + HD / 2, bz = HZ - HD / 2;
    b.sym((s) => {
      b.box(0.5, H, HD, cream, { at: [s * (HW / 2 - 0.25), FL, HZ] });
      archSlab(b, HD - 0.8, H - 0.9, 2.1, 4.3, red, P.windowDark, [s * (HW / 2), FL, HZ], s > 0 ? '+x' : '-x', { t: 0.22, n: 5 });
      b.collider(0.6, HD, { at: [s * (HW / 2 - 0.25), 0, HZ] });
    });
    b.box(HW, H, 0.5, cream, { at: [0, FL, bz + 0.25] });
    b.collider(HW, 0.6, { at: [0, 0, bz + 0.25] });
    const T = new Bag(), W = new Bag();
    const xs = [-8.7, -5.4, -2.2, 2.2, 5.4, 8.7];
    for (const z of [fz - 0.35, fz - 4.9, fz - 9.5]) for (const x of xs) {
      W.box(x - 0.42, x + 0.42, FL, FL + 0.6, z - 0.42, z + 0.42);
      T.box(x - 0.24, x + 0.24, FL + 0.6, FL + H - 1.2, z - 0.24, z + 0.24);
      W.box(x - 0.7, x + 0.7, FL + H - 1.2, FL + H - 0.9, z - 0.3, z + 0.3);
    }
    T.box(-HW / 2, HW / 2, FL + H - 0.9, FL + H, fz - 0.6, fz);
    for (const z of [fz - 4.9, fz - 9.5]) T.box(-HW / 2, HW / 2, FL + H - 0.9, FL + H, z - 0.25, z + 0.25);
    T.put(b, red);
    W.put(b, white);
    // the porch
    const P1 = new Bag();
    for (const x of [-3.6, 3.6]) {
      P1.box(x - 0.55, x + 0.55, FL, FL + 0.6, fz + 1.0, fz + 2.1 - 0.4);
      P1.box(x - 0.3, x + 0.3, FL + 0.6, FL + H - 0.5, fz + 1.05, fz + 1.65);
    }
    P1.put(b, red);
    b.box(8.6, 0.6, 2.2, red, { at: [0, FL + H - 0.5, fz + 0.9] });
    b.chhajja(8.6, 0.8, white, { at: [0, FL + H + 0.1, fz + 0.9], d: 2.2, only: ['+z', '+x', '-x'], spacing: 2.1, bracketH: 0.35 });
    b.box(8.2, 0.9, 1.8, cream, { at: [0, FL + H + 0.1, fz + 0.8] });
    strokes(b, 5.4, 0.6, P.kalashGold, [0, FL + H + 0.24, fz + 1.71], '+z', 14);
    // roof slab with a white band, and a low stepped middle with a dome
    b.box(HW + 0.4, 0.4, HD + 0.4, cream, { at: [0, FL + H, HZ] });
    b.chhajja(HW, 1.0, white, { at: [0, FL + H - 0.05, HZ], d: HD, only: ['+x', '-x', '+z'], spacing: 3.8, bracketH: 0.4 });
    const M = new Bag();
    const ry = FL + H + 0.4;
    M.box(-HW / 2, HW / 2, ry, ry + 0.8, fz - 0.25, fz);
    for (const s of [-1, 1]) M.box(s * (HW / 2) - 0.13, s * (HW / 2) + 0.13, ry, ry + 0.8, bz, fz);
    M.put(b, red);
    b.box(9, 0.8, 9, cream, { at: [0, ry, HZ - 0.4] });
    b.box(7.6, 0.8, 7.6, red, { at: [0, ry + 0.8, HZ - 0.4] });
    b.indoDome(3.0, cream, { at: [0, ry + 1.6, HZ - 0.4], finialColor: P.kalashGold, segs: 14 });
    // two small spires on the front corners
    b.sym((s) => {
      b.box(2.6, 1.3, 2.6, red, { at: [s * 7.8, ry, fz - 1.7] });
      spireStages(b, { w: 2.3, h: 3.4, stages: 4, top: 0.42, smooth: true, plan: plainPlan(2.3) }, 0, 4, cream, [s * 7.8, ry + 1.3, fz - 1.7]);
      crown(b, 0.5, red, [s * 7.8, ry + 4.65, fz - 1.7], P.kalashGold, 8);
    });

    // ---- the cell and its tall spire
    const q = 3.9, plan = fourfold([[q * 1.32, q * 0.56], [q, q * 0.56], [q, q], [q * 0.56, q], [q * 0.56, q * 1.32]]).map(([x, z]): [number, number] => [x, z + CZ]);
    const R = new Bag(), C = new Bag();
    prism(R, grow(plan, 0.25), FL, FL + 0.7);
    prism(C, plan, FL + 0.7, FL + 7.4, false, false);
    for (const y of [2.6, 4.6, 6.6]) prism(R, grow(plan, 0.1), FL + y, FL + y + 0.3, true);
    prism(R, grow(plan, 0.3), FL + 7.4, FL + 7.8, true);
    R.put(b, red);
    C.put(b, cream);
    b.box(7, 6.6, 5, cream, { at: [0, FL, bz - 1.6] });
    clustered(b, 7.8, 13.4, cream, [0, FL + 7.8, CZ], { stages: 6, smooth: true, crown: red, finial: P.kalashGold });
    templeFlag(b, 3.4, [0.5, FL + 21.6, CZ]);
    archSlab(b, 3.4, 4.6, 1.9, 3.4, red, P.windowDark, [0, FL + 0.9, CZ - q * 1.32], '-z', { t: 0.2 });
    b.sym((s) => archSlab(b, 3.4, 4.6, 1.9, 3.4, red, P.windowDark, [s * q * 1.32, FL + 0.9, CZ], s > 0 ? '+x' : '-x', { t: 0.2 }));
    // inside: the doorway of the cell and a plain marble plinth in shadow
    archSlab(b, 5, 5, 2.8, 3.9, white, dark, [0, FL, bz + 0.5], '+z', { t: 0.3 });
    b.box(2.0, 0.9, 0.5, white, { at: [0, FL, bz + 0.75] });
    b.collider(10.4, 12, { at: [0, 0, CZ] });

    // ---- the column with its panels of text
    b.box(5.4, 0.4, 5.4, white, { at: [13.6, 0, 11] });
    b.box(4.0, 0.5, 4.0, red, { at: [13.6, 0.4, 11] });
    b.box(3.0, 0.9, 3.0, red, { at: [13.6, 0.9, 11] });
    b.cyl(1.25, 12.2, red, { at: [13.6, 1.8, 11], segs: 8, rTop: 1.05, rotY: Math.PI / 8 });
    for (let f = 0; f < 8; f++) for (let i = 0; i < 3; i++) {
      const y = 2.5 + i * 3.8, a = (f * Math.PI) / 4, r = (1.25 - ((y + 1.4 - 1.8) / 12.2) * 0.2) * Math.cos(Math.PI / 8) + 0.03;
      const p: [number, number, number] = [13.6 + Math.sin(a) * r, y, 11 + Math.cos(a) * r];
      b.panel(0.66, 3.1, white, { at: p, facing: a });
      strokes(b, 0.5, 2.8, P.castIron, [p[0], y + 0.15, p[2]], a, 1, 6);
    }
    b.box(3.0, 0.35, 3.0, white, { at: [13.6, 14, 11] });
    b.chhatri(2.2, 3.4, red, { at: [13.6, 14.35, 11], detailed: false, domeColor: cream, finialColor: P.kalashGold });
    b.collider(4, 4, { at: [13.6, 0, 11] });

    // ---- the rest house: two plain storeys with verandas
    const rx = -17.6, rl = 24, rz = -11;
    b.box(5.4, 7.2, rl, cream, { at: [rx, 0, rz] });
    b.collider(6, rl, { at: [rx, 0, rz] });
    for (const y of [0, 3.6]) {
      archSlab(b, rl - 0.4, 3.0, 1.9, 2.5, cream, P.windowDark, [rx + 2.7, y + 0.1, rz], '+x', { t: 0.7, n: 6 });
      b.box(1.1, 0.25, rl, red, { at: [rx + 3.1, y + 3.2, rz] });
    }
    b.box(5.7, 0.7, rl + 0.3, red, { at: [rx, 7.2, rz] });
    b.box(5.2, 0.05, rl - 0.4, cream, { at: [rx, 7.88, rz] });
    for (let i = 0; i < 6; i++) for (const y of [1.2, 4.8]) b.window(0.9, 1.2, { at: [rx - 2.7, y, rz - 10 + i * 4], facing: '-x', frame: P.doorGreen });
    b.box(3.4, 0.09, 26, P.paving, { at: [-12.8, 0, -8] });
    // a drinking-water stand and a shoe rack by the steps
    b.box(2.6, 1.5, 0.8, white, { at: [9.4, 0, 8.6] });
    b.box(2.8, 0.14, 1.0, red, { at: [9.4, 1.5, 8.6] });
    b.loose(() => b.box(3.4, 1.2, 0.5, P.oakDark, { at: [-9.4, 0, 8.6] }));

    // ---- night: lit hall, a string of bulbs round the eaves, a lamp on the summit
    const L = new Bag();
    for (let i = 0; i < 16; i++) L.box(-9 + i * 1.2 - 0.06, -9 + i * 1.2 + 0.06, FL + H - 0.32, FL + H - 0.2, fz + 0.96, fz + 1.08);
    L.put(b, P.windowLit, { jitter: false });
    b.sym((s) => {
      b.box(0.18, 0.18, 2.2, P.windowLit, { at: [s * 6.5, FL + H - 0.25, HZ + 2], jitter: false });
      b.light([s * 4.5, FL + 0.02, HZ + 3], 6, 0xffe6bc);
      b.light([s * 6, 0.12, 10], 5, 0xffdca0);
    });
    b.light([13.6, 0.42, 14.2], 4.5, 0xffe6bc);
    b.light([0, 0.12, 25], 5, 0xffdca0);
  },
};
