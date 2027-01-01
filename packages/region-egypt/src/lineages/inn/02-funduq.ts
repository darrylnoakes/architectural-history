import { P, camel, donkey, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { Bag, RING, arches, archBand, bales, faceOf, fr, parapet, posts, well } from './shared';

/*
 * One square of rooms round a court 16 m across, its gate at +Z, with a yard for the animals behind.
 * CZ is the middle of the court; C half the court; G the line of the doors behind the galleries.
 */
const CZ = 2.7, C = 8, G = 10.3, OX = 15.5, OZ = 16.4;
const F1 = 4.3, TOP = 7.5; // upper floor, roof terrace
const FRONT = CZ + OZ, BACK = CZ - OZ;

export const funduq: BuildingDef = {
  id: 'funduq',
  name: 'Merchants’ and pilgrims’ inn (funduq)',
  style: 'Early Mamluk, Upper Egypt',
  date: 'c. 1270',
  summary:
    'For three centuries pilgrims and the pepper of India crossed the desert between Qus and the Red Sea port of Aydhab, and both needed somewhere to wait for a caravan. ' +
    'A funduq is a square of rooms that looks inward: one gate, shut at night; stores below, where goods could be locked up and taxed; rooms above, let bare, for a merchant or a family of pilgrims. The name goes back to the Greek pandocheion, an inn that takes everyone. ' +
    'The Andalusian traveller Ibn Jubayr passed through Qus in 1183 on his way to Mecca and found it crowded with pilgrims and with traders from Yemen, India and Ethiopia. ' +
    'In 1270 most pilgrims could go by Sinai again, but the spice trade was still on this road.',
  materials: ['fired brick in lime mortar', 'limestone, some of it from older buildings', 'mud and lime plaster', 'palm logs', 'timber doors with iron straps'],
  lookFor: [
    { label: 'One gate', note: 'Everything and everyone passes under this arch, so the keeper can count bales and the tax men can find them. It is tall enough for a loaded camel, and the only part with cut and striped stone.', at: [0, 7.1, 20.5] },
    { label: 'Stores with barred doors', note: 'The ground floor has no windows to the street. Each merchant locks his own store: pepper, cloth, or wheat for Mecca.', at: [-8.6, 2.6, 0.2] },
    { label: 'Gallery of pointed arches', note: 'The way to the rooms upstairs is an open gallery round the court, in brick and plaster. Turned-wood balconies belong to the later inns of Cairo.', at: [7.6, 6.4, 2.7] },
    { label: 'Prayer platform', note: 'A raised floor in the middle with a small niche in a low wall that shows the direction of Mecca. Cairo’s surviving inns of the 1300s and later sometimes have a little mosque on the same spot.', at: [0, 2.6, 0.7] },
    { label: 'Animal yard', note: 'Camels were hired from the desert people for the crossing and did not stay in the inn. Donkeys and a few kneeling camels wait here for loads.', at: [4.6, 1.9, -17.4] },
    { label: 'Roof terrace', note: 'In the hot months guests sleep up here. A wind catcher brings the north breeze down to the rooms below.', at: [-12.9, 9.4, 8.2] },
  ],
  modelledOn:
    'Generic. No medieval inn stands in Qus or anywhere in Upper Egypt; travellers and tax documents mention them, and give no plan. The form follows the oldest inns that do survive or were recorded in Cairo, from the 1300s on, made plainer, smaller and in brick. The Karimi, the great merchants of the spice trade, are said to have had fine ones of their own.',
  influences: ['venice-trade'],
  build(b) {
    const brick = b.pick([mix(P.romanBrickEgypt, P.mudBrickPale, 0.35), mix(P.romanBrickEgypt, P.mudBrickPale, 0.45), mix(P.romanBrickEgypt, P.mudBrickEgypt, 0.35)]);
    const light = tint(brick, 0.05), dark = tint(brick, -0.09);
    const plaster = P.limewashNile, lime = P.cairoLimestone, mud = P.mudPlasterNile;
    const shadow = tint(P.nileMud, -0.16), wood = tint(P.palmLog, -0.14);
    const o = fr([0, 0, 0]);

    // ---- floors
    b.box(C * 2 + 4.6, 0.06, C * 2 + 4.6, tint(P.desertSand, -0.05), { at: [0, 0, CZ], jitter: false });
    b.box(4.4, 0.07, 9.4, P.cobble, { at: [0, 0, FRONT - 3.2], jitter: false });
    b.box(OX * 2, 0.04, 8, tint(P.desertSand, -0.08), { at: [0, 0, BACK - 3.9], jitter: false });

    // ---- the four ranges: outer walls and rooms as solid blocks, a passage through the front one
    const gw = 2.2, gh = 5.3;
    b.sym((s) => {
      b.box(OX - G, TOP, OZ * 2, brick, { at: [(s * (OX + G)) / 2, 0, CZ], jitter: false });
      b.box(G - gw, TOP, OZ - G, brick, { at: [(s * (G + gw)) / 2, 0, CZ + (OZ + G) / 2], jitter: false });
    });
    b.box(gw * 2, TOP - gh, OZ - G, brick, { at: [0, gh, CZ + (OZ + G) / 2], jitter: false });
    b.box(G * 2, TOP, OZ - G, brick, { at: [0, 0, CZ - (OZ + G) / 2], jitter: false });
    // a footing of old stone blocks
    const foot = new Bag();
    for (const side of RING) {
      const { f, len } = faceOf(0, CZ, OX * 2, OZ * 2, side);
      if (side === '+z') for (const s of [-1, 1]) foot.box(f, s > 0 ? 3.4 : -len / 2, s > 0 ? len / 2 : -3.4, 0, 0.75, 0, 0.1);
      else foot.box(f, -len / 2 - 0.1, len / 2 + 0.1, 0, 0.75, 0, 0.1);
    }
    foot.add(b, tint(lime, -0.05), { jitter: true });

    // ---- the galleries: floor and roof slabs on two tiers of arches
    const ring = (y: number, t: number, inner: number, color: number) => {
      const T = new Bag();
      for (const s of [-1, 1]) {
        T.box(o, s > 0 ? inner : -G, s > 0 ? G : -inner, y, y + t, CZ - G, CZ + G, true);
        T.box(o, -inner, inner, y, y + t, s > 0 ? CZ + inner : CZ - G, s > 0 ? CZ + G : CZ - inner, true);
      }
      T.add(b, color);
    };
    ring(F1 - 0.26, 0.26, C - 0.3, tint(wood, 0.08));
    ring(TOP - 0.26, 0.26, C - 0.3, tint(wood, 0.08));
    const n = 5, bay = (C * 2) / n, lowH = F1 - 0.26, upH = TOP - F1 - 0.26;
    const bands = new Bag(), rails = new Bag(), logs = new Bag(), doors = new Bag(), straps = new Bag(), sills = new Bag(), white = new Bag();
    for (const side of RING) {
      const i = RING.indexOf(side), yaw = (i * Math.PI) / 2;
      // the arcade stands on the court's edge and looks inward, so it is placed by the opposite side
      const at = (y: number): [number, number, number] => [-Math.sin(yaw) * (C + 0.22), y, CZ - Math.cos(yaw) * (C + 0.22)];
      const f = fr([-Math.sin(yaw) * C, 0, CZ - Math.cos(yaw) * C], yaw);
      const gate = side === '-z';
      arches(b, C * 2 + 0.88, lowH, n, light, { at: at(0), rotY: yaw, open: 2.3, openH: 3.35, t: 0.44, shape: 'pointed', centres: spread(n, -C + bay / 2, C - bay / 2) });
      arches(b, C * 2 + 0.88, upH, n, plaster, { at: at(F1), rotY: yaw, open: 2.2, openH: 2.55, t: 0.36, shape: 'pointed', centres: spread(n, -C + bay / 2, C - bay / 2) });
      const back = fr([-Math.sin(yaw) * G, 0, CZ - Math.cos(yaw) * G], yaw);
      white.pane(back, 0, F1, G * 2, TOP - F1 - 0.26, 0.02);
      for (let k = 0; k < n; k++) {
        const x = -C + bay * (k + 0.5);
        archBand(bands, f, x, 0, 2.3, 3.35, 0.26, 'pointed', 0.03);
        rails.box(f, x - 1.1, x + 1.1, F1, F1 + 0.8, -0.36, -0.14);
        // a door behind each arch: heavy ones with two iron straps below, plain ones with a small window above
        if (!(gate && k === 2)) {
          doors.arch(back, x, 0, 1.35, 2.35, 0.05, 'segmental');
          for (const y of [0.55, 1.5]) straps.pane(back, x, y, 1.35, 0.13, 0.07);
          straps.pane(back, x + 0.42, 1.02, 0.18, 0.2, 0.08);
        }
        doors.pane(back, x - 0.5, F1, 0.85, 1.85, 0.05);
        sills.pane(back, x + 0.62, F1 + 1.1, 0.5, 0.65, 0.05);
      }
      // ends of the palm logs over the lower arches
      for (const x of spread(20, -C + 0.4, C - 0.4)) logs.pane(f, x, F1 - 0.2, 0.16, 0.16, 0.05);
    }
    bands.add(b, dark);
    rails.add(b, tint(plaster, -0.04));
    white.add(b, tint(mud, -0.06));
    logs.add(b, P.palmLog);
    doors.add(b, wood);
    straps.add(b, P.iron);
    sills.add(b, shadow);

    // ---- roof terrace: mud, a parapet outside and a lower one round the court
    const roof = new Bag();
    for (const s of [-1, 1]) {
      roof.flat(s > 0 ? C : -OX, s > 0 ? OX : -C, TOP + 0.09, BACK, FRONT);
      roof.flat(-C, C, TOP + 0.09, s > 0 ? CZ + C : BACK, s > 0 ? FRONT : CZ - C);
    }
    roof.add(b, mud);
    parapet(b, OX * 2, OZ * 2, 0.95, brick, [0, TOP, CZ], 0.32, false);
    parapet(b, C * 2 + 0.5, C * 2 + 0.5, 0.5, plaster, [0, TOP, CZ], 0.25);

    // ---- small high windows to the outside, only for the rooms upstairs
    const slit = new Bag(), lintel = new Bag();
    for (const side of RING) {
      const { f, len } = faceOf(0, CZ, OX * 2, OZ * 2, side);
      const m = 6;
      for (let k = 0; k < m; k++) {
        const x = -len / 2 + (len * (k + 0.5)) / m;
        if (side === '+z' && Math.abs(x) < 3.8) continue;
        slit.pane(f, x, F1 + 1.35, 0.5, 0.85, 0.03);
        lintel.pane(f, x, F1 + 2.2, 0.9, 0.16, 0.04).pane(f, x, F1 + 1.2, 0.8, 0.15, 0.04);
      }
      // two courses of brick set on edge at the floor and roof lines
      if (side === '+z') for (const s of [-1, 1]) lintel.pane(f, s * 9.45, F1 - 0.1, 12, 0.18, 0.03);
      else lintel.pane(f, 0, F1 - 0.1, len, 0.18, 0.03);
    }
    slit.add(b, shadow);
    lintel.add(b, dark);

    // ---- the gate: a tall block of stone, its arch striped, carried through the range as a passage
    const PH = 9.7, pz = FRONT + 0.55, ow = 3.4, oh = 6.0;
    b.archway(6.8, PH, lime, { at: [0, 0, pz], t: 1.5, open: ow, openH: oh, shape: 'pointed' });
    b.ablaq(6.8, 6.4, P.ablaqCream, P.ablaqRed, { at: [0, 0, pz + 0.76], open: { w: ow, h: oh, shape: 'pointed' }, course: 0.46 });
    b.box(7.1, 0.28, 1.8, tint(lime, 0.03), { at: [0, 6.75, pz] });
    const pf = fr([0, 0, pz + 0.75]);
    const crest = new Bag();
    for (const z of [0, -1.2]) {
      posts(crest, pf, -3.4, 3.4, PH, 0.42, 0.62, 0.3, 0.97, z - 0.15);
      posts(crest, pf, -3.4, 3.4, PH + 0.42, 0.36, 0.3, 0.3, 0.97, z - 0.15);
    }
    crest.add(b, lime);
    const gd = new Bag(), gl = new Bag();
    gd.arch(pf, 0, 7.35, 1.0, 1.5, 0.03, 'pointed').arch(pf, -2.0, 7.35, 0.7, 1.2, 0.03, 'pointed').arch(pf, 2.0, 7.35, 0.7, 1.2, 0.03, 'pointed');
    gd.add(b, shadow);
    // the inner end of the passage
    b.archway(gw * 2, gh, light, { at: [0, 0, CZ + G + 0.2], t: 0.4, open: 3.3, openH: 4.2, shape: 'pointed', facing: '-z' });
    // two leaves folded back, faced with iron, and the keeper's benches
    b.sym((s) => {
      gl.box(o, s * 1.95 - 0.07, s * 1.95 + 0.07, 0.05, 4.3, FRONT - 2.3, FRONT - 0.25);
      b.box(1.5, 0.55, 1.1, tint(lime, 0.04), { at: [s * 2.55, 0, FRONT + 1.85] });
      b.box(0.5, 0.5, 3, tint(plaster, -0.05), { at: [s * 1.9, 0, CZ + G + 2.2] });
    });
    gl.add(b, P.oakDark);
    const lampBox = (x: number, y: number, z: number, r: number) => b.loose(() => {
      b.cyl(0.13, 0.3, P.windowLit, { at: [x, y, z], rTop: 0.2, segs: 6 });
      b.box(0.03, 0.7, 0.03, P.iron, { at: [x, y + 0.3, z], jitter: false });
      b.light([x, 0, z], r, 0xffa050);
    });
    lampBox(0, 3.5, FRONT - 1.4, 4.2);

    // ---- in the court: the prayer platform, the well, goods in and out
    b.box(5.0, 1.0, 5.0, lime, { at: [0, 0, CZ] });
    b.box(5.3, 0.16, 5.3, tint(lime, 0.05), { at: [0, 0.92, CZ] });
    b.stairs(1.4, 1.0, 1.2, 4, lime, { at: [0, 0, CZ + 3.1] });
    b.loose(() => b.box(3.6, 0.04, 3.4, P.reedMat, { at: [0, 1.08, CZ + 0.4], jitter: false }));
    b.box(5.0, 1.05, 0.35, plaster, { at: [0, 1.08, CZ - 2.32] });
    b.box(1.8, 2.3, 0.6, plaster, { at: [0, 1.08, CZ - 2.4] });
    b.panel(0.95, 1.65, P.ablaqRed, { at: [0, 1.12, CZ - 2.1], shape: 'pointed', depth: 0.03 });
    b.panel(0.68, 1.45, tint(P.stuccoIvory, -0.12), { at: [0, 1.12, CZ - 2.07], shape: 'pointed', depth: 0.03 });
    b.sym((s) => b.box(0.14, 0.6, 5.0, plaster, { at: [s * 2.43, 1.08, CZ], jitter: false }));
    well(b, 0.85, [-5.7, 0, CZ + 4.9], lime, { h: 0.8 });
    b.box(2.2, 0.5, 0.8, lime, { at: [-5.6, 0, CZ + 2.6] });
    b.box(1.9, 0.06, 0.5, P.nileWater, { at: [-5.6, 0.47, CZ + 2.6], jitter: false });
    const cloth = [P.linenSail, tint(P.reedMat, -0.08), P.linenSail, P.reliefRed, tint(P.reedMat, 0.02)];
    bales(b, [5.6, 0, CZ + 5.6], 0.2, 7, cloth);
    bales(b, [6.0, 0, CZ - 3.6], Math.PI / 2, 8, [tint(P.reedMat, -0.08), P.linenSail, P.egyptianBlue]);
    bales(b, [-5.4, 0, CZ - 6.1], 0.1, 5, [P.linenSail, tint(P.reedMat, -0.08)]);
    camel(b, [3.6, 0, CZ + 5.3], -2.4, { kneeling: true, load: P.linenSail });
    donkey(b, [-3.5, 0, CZ + 5.4], 0.7, { panniers: true });
    // lamps on the galleries
    for (const [x, z] of [[-9.2, CZ + 3.2], [9.2, CZ - 3.2]] as const) lampBox(x, 2.6, z, 3.2);
    b.loose(() => b.box(0.16, 0.24, 0.16, P.windowLit, { at: [2.9, F1 + 1.5, CZ - G + 0.2], jitter: false }));

    // ---- on the roof: the head of the stair, the wind catcher, mats, jars, washing
    b.box(3.0, 2.3, 3.4, brick, { at: [12.4, TOP, BACK + 2.8] });
    b.box(3.3, 0.2, 3.7, mud, { at: [12.4, TOP + 2.3, BACK + 2.8] });
    b.panel(0.95, 1.8, wood, { at: [12.4, TOP, BACK + 4.5] });
    b.malqaf(1.7, 2.0, plaster, { at: [-12.9, TOP, 8.2], facing: '+z' });
    b.loose(() => {
      for (const [x, z, r] of [[-12.4, 0.6, 0.1], [-12.2, -3.2, -0.15], [12.8, 9.2, 0.08], [12.4, 5.6, 0.2], [-6, 15.6, 1.5]] as const) b.box(1.0, 0.07, 2.0, b.pick([P.reedMat, tint(P.reedMat, -0.06), P.linenSail]), { at: [x, TOP + 0.09, z], rotY: r, jitter: false });
    });
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.lathe([[0.1, 0], [0.26, 0.32], [0.2, 0.6], [0.14, 0.7]], P.terracotta, { at: [13.9 - i * 0.6, TOP, 1.4], segs: 6 });
    });
    b.loose(() => b.box(0.08, 1.8, 0.08, P.palmLog, { at: [4.4, TOP, -11.6] }));
    b.loose(() => b.box(0.08, 1.8, 0.08, P.palmLog, { at: [8.8, TOP, -11.6] }));
    b.loose(() => b.box(4.4, 0.03, 0.03, P.reedMat, { at: [6.6, TOP + 1.7, -11.6], jitter: false }));
    b.loose(() => {
      for (const [x, w, c] of [[5.5, 1.1, P.linenSail], [6.9, 0.9, P.egyptianBlue], [8, 0.8, P.linenSail]] as const) b.box(w, 1.0, 0.04, c, { at: [x, TOP + 0.72, -11.6], jitter: false });
    });

    // ---- the animal yard behind: a mud wall, a stable under mats, troughs
    const Y1 = BACK - 7.7, wall = P.mudBrickEgypt;
    b.box(OX * 2, 2.4, 0.5, wall, { at: [0, 0, Y1 + 0.25] });
    b.box(0.5, 2.4, 7.2, wall, { at: [-OX + 0.25, 0, BACK - 3.6] });
    b.box(0.5, 2.4, 3.6, wall, { at: [OX - 0.25, 0, Y1 + 2.3] });
    b.box(0.5, 2.4, 0.8, wall, { at: [OX - 0.25, 0, BACK - 0.4] });
    b.panel(1.3, 2.3, wood, { at: [-1.6, 0, BACK], facing: '-z', shape: 'segmental' });
    const st = new Bag();
    for (const x of spread(6, -14.4, 0.2)) st.box(o, x - 0.1, x + 0.1, 0, 2.05, Y1 + 3.2, Y1 + 3.4);
    st.box(o, -14.9, 0.8, 2.05, 2.2, Y1 + 3.15, Y1 + 3.45, true);
    st.add(b, P.palmLog);
    b.loose(() => b.beam([-7, 2.62, Y1 + 0.2], [-7, 2.25, Y1 + 3.7], 15.8, 0.13, P.reedMat));
    b.box(13, 0.55, 0.6, mud, { at: [-7.4, 0, Y1 + 0.95] });
    b.loose(() => b.box(12.6, 0.1, 0.36, P.berseemGreen, { at: [-7.4, 0.5, Y1 + 0.95], jitter: false }));
    donkey(b, [-10.8, 0, Y1 + 2.4], Math.PI + 0.1);
    donkey(b, [-6.4, 0, Y1 + 2.4], Math.PI - 0.15);
    camel(b, [4.6, 0, BACK - 3.7], -1.2, { kneeling: true });
    camel(b, [9.4, 0, BACK - 4.4], 0.6, { kneeling: true, load: true });
    b.loose(() => b.blob(1.0, P.wheatStubble, { at: [12.4, 0.4, Y1 + 1.8], stretch: [1.4, 0.9, 1] }));

    // ---- where one can walk
    b.sym((s) => {
      b.collider(OX - G, OZ * 2, { at: [(s * (OX + G)) / 2, 0, CZ] });
      b.collider(G - gw + 0.4, OZ - G + 1.8, { at: [s * ((G + gw) / 2 - 0.2), 0, CZ + (OZ + G) / 2 + 0.9] });
      for (let k = 0; k <= n; k++) {
        b.collider(0.5, 0.9, { at: [s * (C + 0.22), 0, CZ - C + bay * k] });
        b.collider(0.9, 0.5, { at: [-C + bay * k, 0, CZ + s * (C + 0.22)] });
      }
    });
    b.collider(G * 2, OZ - G, { at: [0, 0, CZ - (OZ + G) / 2] });
    b.collider(5.2, 5.2, { at: [0, 0, CZ] });
    b.collider(2.6, 2.6, { at: [-5.7, 0, CZ + 4.9] });
    b.collider(OX * 2, 0.5, { at: [0, 0, Y1 + 0.25] });
    b.collider(0.5, 7.2, { at: [-OX + 0.25, 0, BACK - 3.6] });
    b.collider(0.5, 3.6, { at: [OX - 0.25, 0, Y1 + 2.3] });
  },
};
