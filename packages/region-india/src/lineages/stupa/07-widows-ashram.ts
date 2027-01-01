import { P, linspace, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Tri } from './shared';

// the court building fills the left of the plot; a yard with a neem runs down its right side
const X0 = -16.4, X1 = 7.4; // outer walls
const Z0 = -18.8, Z1 = 17.6;
const F = 5; // depth of the front range
const S = 4.4; // of the side ranges
const HALL = 9; // of the hall at the back
const G = 1.5; // of the galleries
const FL = 0.45; // floor
const H1 = 3.6, H = 7.1; // floor to floor, and the walls from the floor
const CX = (X0 + X1) / 2;

export const widowsAshram: BuildingDef = {
  id: 'widows-ashram',
  name: 'Widows’ house of hymns',
  style: 'Charitable, plastered brick',
  date: 'c. 1916',
  summary:
    'A house where widows live and sing. High-caste custom, above all in Bengal, did not let a widow marry again, although the law had allowed it since 1856, and many were sent to a holy town or chose to leave for one. ' +
    'In Vrindavan merchants paid for halls (bhajan ashrams) where some hundreds of women sang hymns in shifts of several hours, in return for a measure of rice and lentils and a few small coins. ' +
    'The building is as plain as a school: two storeys of small shared rooms round a court, iron-railed galleries, and a big hall at the back. Founding dates and numbers vary from one account to another.',
  materials: ['plastered brick', 'cast and wrought iron, for the galleries', 'timber doors', 'stone floors'],
  modelledOn:
    'The bhajan ashrams of Vrindavan as a type. Their beginnings are put in the early twentieth century, but no founding date could be confirmed; reporters have described the singing, the shifts and the dole from the later twentieth century on, and those accounts are used here.',
  revisions: [
    { year: 1995, note: 'A government home has been added in the side yard: a plain concrete block with a tap on each floor. State pensions existed on paper, but later surveys found that only about a quarter of the women received one.' },
    { year: 2013, note: 'In 2012 the Supreme Court told the state to see to the widows’ food, medical care and funerals, and a charity, Sulabh International, began paying many of them an allowance. In 2013 residents played Holi with coloured powder, which custom had kept from widows. The saris on the line are no longer all white.' },
  ],
  lookFor: [
    { label: 'Hall of hymns', note: 'The women sit in rows on mats and sing in turns, morning and evening. Here the roof is left off so that you can look in.', at: [CX, 5.4, Z0 + HALL + 0.4] },
    { label: 'Iron-railed galleries', note: 'Cast-iron posts and railings, ordered from a foundry, were by now cheaper than stone. The rooms open off them.', at: [X0 + S + G + 0.1, FL + H1 + 0.7, 2.4] },
    { label: 'Shared rooms', note: 'Each door leads to one small room with a shuttered window, shared by several women, each with a trunk and a cooking pot.', at: [X1 - S - 0.1, FL + H1 + 1.2, 5.0] },
    { label: 'Tulsi pot', note: 'Holy basil, sacred to Krishna, is watered each morning and has a lamp lit beside it at dusk.', at: [CX, 1.9, 0.8] },
    { label: 'Saris on the line', note: 'White cotton without a border, the dress custom gave to widows.', at: [CX + 2.4, 2.2, -5.4] },
  ],
  build(b) {
    const wash = P.limewash, trim = P.pwdYellow, door = P.doorGreen;
    const W = X1 - X0, D = Z1 - Z0;
    const cx0 = X0 + S, cx1 = X1 - S, cz0 = Z0 + HALL, cz1 = Z1 - F; // the court inside the ranges
    // ---- plinth and court floor
    const base = new Tri();
    base.box(X0 - 0.12, X1 + 0.12, 0, FL, cz1 - G, Z1 + 0.12);
    base.box(X0 - 0.12, X1 + 0.12, 0, FL, Z0 - 0.12, cz0 + 1.2);
    base.box(X0 - 0.12, cx0 + G, 0, FL, cz0 + 1.2, cz1 - G);
    base.box(cx1 - G, X1 + 0.12, 0, FL, cz0 + 1.2, cz1 - G);
    base.put(b, mix(P.rajBrick, P.sandstone, 0.6));
    b.box(cx1 - cx0 - 2 * G, 0.12, cz1 - cz0 - G - 1.2, P.paving, { at: [CX, 0, (cz0 + 1.2 + cz1 - G) / 2] });

    // ---- the ranges: solid blocks with their doors and windows on them
    const gw = 2.6; // the entrance passage
    const fw = (W - gw) / 2;
    b.sym((s) => b.box(fw, H, F, wash, { at: [CX + s * (gw / 2 + fw / 2), FL, Z1 - F / 2] }));
    b.box(gw, H - 3.0, F, wash, { at: [CX, FL + 3.0, Z1 - F / 2] });
    const L = cz1 - cz0;
    b.sym((s) => b.box(S, H, L, wash, { at: [CX + s * (W / 2 - S / 2), FL, (cz0 + cz1) / 2] }));

    // ---- the street front: a doorway, shuttered windows, a cornice, a parapet
    b.archway(gw + 1.5, 3.9, trim, { at: [CX, FL, Z1 + 0.12], shape: 'segmental', t: 0.3, open: 2.0, openH: 3.0, frame: true });
    b.stairs(3.2, FL, 0.8, 3, P.sandstone, { at: [CX, 0, Z1 + 0.62] });
    for (const x of [-9.4, -6.1, 6.1, 9.4]) for (const y of [0.95, H1 + 0.85]) {
      b.window(0.95, 1.5, { at: [CX + x, FL + y, Z1], frame: trim, glass: door });
    }
    for (const x of [-2.4, 0, 2.4]) b.window(0.95, 1.5, { at: [CX + x, FL + H1 + 0.85, Z1], frame: trim, glass: door });
    const band = new Tri();
    for (const y of [FL + H1 - 0.1, FL + H - 0.12]) {
      band.box(X0 - 0.1, X1 + 0.1, y, y + 0.2, Z1 - 0.1, Z1 + 0.16, true);
      band.box(X1 - 0.1, X1 + 0.14, y, y + 0.2, Z0 - 0.1, Z1 + 0.16, true);
      band.box(X0 - 0.14, X0 + 0.1, y, y + 0.2, Z0 - 0.1, Z1 + 0.16, true);
      band.box(X0 - 0.14, X1 + 0.14, y, y + 0.2, Z0 - 0.14, Z0 + 0.1, true);
    }
    for (const x of [X0 + 0.25, CX - 3.6, CX + 3.6, X1 - 0.25]) band.box(x - 0.25, x + 0.25, FL, FL + H, Z1 - 0.1, Z1 + 0.09);
    band.put(b, trim);
    // small high windows on the two long outer sides and at the back
    for (const z of [-6, -1.2, 3.6, 8.4]) for (const y of [1.4, H1 + 1.2]) {
      b.window(0.7, 0.9, { at: [X1, FL + y, z], facing: '+x', frame: trim, glass: door });
      b.window(0.7, 0.9, { at: [X0, FL + y, z], facing: '-x', frame: trim, glass: door });
    }

    // ---- the hall: brick piers with round arches on the court, windows behind, a flat roof on iron beams
    const hz = Z0 + HALL / 2, hh = H - 1.0;
    b.box(W, hh, 0.5, wash, { at: [CX, FL, Z0 + 0.25] });
    b.sym((s) => b.box(0.5, hh, HALL - 0.5, wash, { at: [CX + s * (W / 2 - 0.25), FL, hz + 0.25] }));
    b.arcade(W - 1, hh, 7, wash, { at: [CX, FL, cz0 - 0.25], t: 0.5, shape: 'round', openH: 4.1, pier: 0.8 });
    for (const x of linspace(6, X0 + 2.6, X1 - 2.6)) b.window(1.1, 2.2, { at: [x, FL + 1.6, Z0], facing: '-z', frame: trim, glass: door });
    b.box(W - 1, 0.08, HALL - 1, P.sandstone, { at: [CX, FL, hz] });
    const mats = new Tri();
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) mats.box(CX + s * 5.4 - 4.2, CX + s * 5.4 + 4.2, FL + 0.08, FL + 0.12, Z0 + 2.6 + j * 1.35, Z0 + 3.35 + j * 1.35);
    b.loose(() => mats.put(b, P.rushMat));
    // a low stage with a harmonium, and a curtained shelf where Krishna's picture hangs
    b.box(3.4, 0.4, 1.6, P.oak, { at: [CX, FL + 0.08, Z0 + 1.4] });
    b.box(0.8, 0.35, 0.45, P.lacquerBrown, { at: [CX - 0.6, FL + 0.48, Z0 + 1.6] });
    b.box(1.8, 1.9, 0.12, P.saffron, { at: [CX, FL + 1.3, Z0 + 0.58] });
    b.box(2.2, 0.14, 0.4, P.oakDark, { at: [CX, FL + 3.2, Z0 + 0.7] });
    b.box(0.2, 0.16, 0.2, P.windowLit, { at: [CX + 1.2, FL + 0.48, Z0 + 1.3], jitter: false });
    b.light([CX, FL + 0.13, cz0 - 3], 6, 0xffb868);
    b.light([CX, FL + 0.02, cz0 + 0.6], 4, 0xffb868);
    const p = new Tri(); // the walls run on above the roof as a parapet
    p.box(X0, X1, FL + hh, FL + H + 0.4, Z0, Z0 + 0.25);
    p.box(X0, X0 + 0.25, FL + hh, FL + H + 0.4, Z0, cz0);
    p.box(X1 - 0.25, X1, FL + hh, FL + H + 0.4, Z0, cz0);
    p.box(X0 + S, X1 - S, FL + hh, FL + H + 0.4, cz0 - 0.25, cz0);
    p.put(b, wash);
    if (!b.cutaway) {
      b.box(W + 0.1, 0.35, HALL + 0.1, P.limewashOld, { at: [CX, FL + hh, hz] });
    } else {
      // the iron beams stay to show how it was spanned
      for (const x of linspace(5, X0 + 4, X1 - 4)) b.box(0.16, 0.3, HALL - 0.6, P.iron, { at: [x, FL + hh - 0.3, hz] });
    }

    // ---- roofs of the ranges: terraces of lime concrete inside a parapet
    const roof = new Tri(), par = new Tri();
    const y = FL + H;
    roof.box(X0, X1, y, y + 0.12, cz1, Z1);
    roof.box(X0, cx0, y, y + 0.12, cz0, cz1);
    roof.box(cx1, X1, y, y + 0.12, cz0, cz1);
    par.box(X0, X1, y, y + 0.95, Z1 - 0.22, Z1);
    par.box(X0, X0 + 0.22, y, y + 0.95, cz0, Z1 - 0.22);
    par.box(X1 - 0.22, X1, y, y + 0.95, cz0, Z1 - 0.22);
    par.box(X0, cx0, y, y + 0.95, cz0, cz0 + 0.22);
    par.box(cx1, X1, y, y + 0.95, cz0, cz0 + 0.22);
    for (const [x0, x1, z0, z1] of [[cx0, cx1, cz1, cz1 + 0.18], [cx0 - 0.18, cx0, cz0, cz1], [cx1, cx1 + 0.18, cz0, cz1]]) par.box(x0, x1, y, y + 0.55, z0, z1);
    roof.put(b, P.limewashOld);
    par.put(b, wash);
    b.box(4.6, 0.75, 0.3, trim, { at: [CX, y + 0.95, Z1 - 0.12] });
    // the head of the stair on the roof
    b.box(2.4, 2.2, 3.2, wash, { at: [X0 + 1.6, y + 0.1, Z1 - 2.6] });
    b.box(2.8, 0.14, 3.6, P.limewashOld, { at: [X0 + 1.6, y + 2.3, Z1 - 2.6] });
    b.panel(0.8, 1.8, door, { at: [X0 + 2.8, y + 0.12, Z1 - 2.6], facing: '+x' });

    // ---- the galleries on three sides of the court: iron posts, a slab, iron rails, a lean-to of sheet
    const iron = P.castIron;
    const slab = new Tri(), I = new Tri(), top = new Tri();
    const gz = cz1 - G, gl = cx0 + G, gr = cx1 - G;
    const y1 = FL + H1;
    slab.box(cx0, cx1, y1 - 0.18, y1, gz, cz1, true);
    slab.box(cx0, gl, y1 - 0.18, y1, cz0, gz, true);
    slab.box(gr, cx1, y1 - 0.18, y1, cz0, gz, true);
    top.box(cx0, cx1, y - 0.55, y - 0.43, gz - 0.25, cz1, true);
    top.box(cx0, gl + 0.25, y - 0.55, y - 0.43, cz0, gz - 0.25, true);
    top.box(gr - 0.25, cx1, y - 0.55, y - 0.43, cz0, gz - 0.25, true);
    const posts: [number, number][] = [];
    for (const x of linspace(5, gl, gr)) posts.push([x, gz]);
    for (const z of linspace(8, cz0 + 0.15, gz).slice(0, -1)) posts.push([gl, z], [gr, z]);
    for (const [x, z] of posts) I.box(x - 0.055, x + 0.055, FL, y - 0.55, z - 0.055, z + 0.055);
    // rails and balusters
    for (const v of [0.12, 0.95]) {
      I.box(gl, gr, y1 + v, y1 + v + 0.05, gz - 0.02, gz + 0.02);
      for (const x of [gl, gr]) I.box(x - 0.02, x + 0.02, y1 + v, y1 + v + 0.05, cz0, gz);
    }
    const bar = (x: number, z: number, ax: 'x' | 'z') => {
      const e = 0.018;
      if (ax === 'x') I.quad([x - e, y1 + 0.14, z], [x + e, y1 + 0.14, z], [x + e, y1 + 0.95, z], [x - e, y1 + 0.95, z]);
      else I.quad([x, y1 + 0.14, z - e], [x, y1 + 0.14, z + e], [x, y1 + 0.95, z + e], [x, y1 + 0.95, z - e]);
    };
    for (let x = gl + 0.24; x < gr; x += 0.3) bar(x, gz, 'x');
    for (let z = cz0 + 0.24; z < gz; z += 0.3) { bar(gl, z, 'z'); bar(gr, z, 'z'); }
    slab.put(b, P.sandstone);
    top.put(b, P.giSheet);
    I.put(b, iron);

    // ---- the doors and little windows of the rooms, on both floors
    const DOOR = new Tri(), FR = new Tri();
    const opening = (x: number, yy: number, z: number, w: number, h: number, f: '+x' | '-x' | '-z') => {
      const q = (T: Tri, hw: number, a: number, c: number, out: number) => {
        if (f === '-z') T.quad([x + hw, a, z - out], [x - hw, a, z - out], [x - hw, c, z - out], [x + hw, c, z - out]);
        else { const s = f === '+x' ? 1 : -1; T.quad([x + s * out, a, z + hw * s], [x + s * out, a, z - hw * s], [x + s * out, c, z - hw * s], [x + s * out, c, z + hw * s]); }
      };
      q(FR, w / 2 + 0.09, yy, yy + h + 0.09, 0.02);
      q(DOOR, w / 2, yy, yy + h, 0.04);
    };
    for (const fy of [FL, y1]) {
      for (const z of linspace(5, cz0 + 2.2, gz - 1.6)) {
        opening(cx0, fy, z, 0.85, 1.9, '+x'); opening(cx1, fy, z, 0.85, 1.9, '-x');
        opening(cx0, fy + 1.0, z + 1.25, 0.6, 0.8, '+x'); opening(cx1, fy + 1.0, z + 1.25, 0.6, 0.8, '-x');
      }
      for (const x of [-5.2, -2.7, 2.7, 5.2]) opening(CX + x, fy, cz1, 0.85, 1.9, '-z');
    }
    opening(CX, y1, cz1, 0.85, 1.9, '-z');
    FR.put(b, trim);
    DOOR.put(b, door);
    // the stair up to the gallery, in the corner of the court
    b.group({ at: [gr - 0.55, 0.1, cz1 - G - 2.2] }, () => b.stairs(1.0, FL + H1 - 0.1, 4.6, 14, P.sandstone, { rotY: Math.PI }));

    // ---- in the court: the tulsi pot, a tap and trough, washing lines, trunks and pots by the doors
    b.box(1.6, 0.35, 1.6, trim, { at: [CX, 0.12, 0.8] });
    b.box(0.85, 1.0, 0.85, wash, { at: [CX, 0.47, 0.8] });
    b.box(1.0, 0.12, 1.0, trim, { at: [CX, 1.47, 0.8] });
    b.lasting(() => b.blob(0.42, P.leaf, { at: [CX, 1.9, 0.8], detail: 0 }));
    b.box(0.16, 0.12, 0.16, P.windowLit, { at: [CX + 0.6, 0.47, 1.4], jitter: false });
    b.light([CX + 0.6, 0.13, 1.5], 2.4, 0xffa850);
    b.box(2.2, 0.5, 0.9, P.cementRender, { at: [cx0 + G + 1.6, 0.12, 5.6] });
    b.box(1.9, 0.03, 0.6, P.water, { at: [cx0 + G + 1.6, 0.6, 5.6], mat: 'glass', jitter: false });
    b.loose(() => {
      for (const [x, z] of [[-4.0, 4.4], [-3.6, 4.8]]) b.sphere(0.2, P.kalashGold, { at: [CX + x, 0.3, z], segs: 6 });
    });
    // lanterns by the hall and in the passage
    b.box(0.2, 0.3, 0.2, P.windowLit, { at: [CX, FL + 2.45, Z1 - 0.7], jitter: false });
    b.light([CX, 0.02, Z1 + 1.2], 3.0, 0xffb060);

    // ---- the yard on the right: a wall, a neem, the kitchen
    const yard = new Tri();
    yard.box(X1, 16.6, 0, 2.1, Z1 - 0.4, Z1 - 0.05);
    yard.box(16.25, 16.6, 0, 2.1, Z0, Z1 - 0.4);
    yard.box(X1, 16.6, 0, 2.1, Z0, Z0 + 0.35);
    yard.put(b, P.limewashOld);
    b.box(1.2, 1.95, 0.06, door, { at: [9.4, 0, Z1 - 0.02] });
    neem(b, 8.5, [12.6, 0, 11.6], { seed: 4 });
    b.group({ at: [12.6, 0, -15.2] }, () => {
      b.box(6.2, 2.8, 5.4, wash);
      b.gable(6.2, 5.4, 1.4, P.khaprail, { at: [0, 2.8, 0], overhang: 0.35, wall: wash });
      b.panel(0.9, 1.9, door, { at: [-1.2, 0, 2.7] });
      b.window(0.8, 0.9, { at: [1.2, 1.1, 2.7], frame: trim, glass: P.lacquerBlack });
      b.collider(6.2, 5.4, { at: [12.6, 0, -15.2] });
    });
    // walls that stop a walker; the court, the hall and the passage are free
    b.sym((s) => b.collider(fw, F, { at: [CX + s * (gw / 2 + fw / 2), 0, Z1 - F / 2] }));
    b.sym((s) => b.collider(S, L, { at: [CX + s * (W / 2 - S / 2), 0, (cz0 + cz1) / 2] }));
    b.collider(W, 0.5, { at: [CX, 0, Z0 + 0.25] });
    b.deck(W, HALL, FL, { at: [CX, 0, hz] });
    b.deck(gw, F, FL, { at: [CX, 0, Z1 - F / 2] });

    // ---- what changes later is built last
    const J = { jitter: false };
    const col = b.since(2013);
    const cloth = col ? [P.distemperPink, P.white, P.marigold, P.distemperGreen, P.sindoor, P.distemperBlue] : [P.white, P.white, 0xf2f0ea, P.white, P.white, 0xf2f0ea];
    for (const [k, z] of [[0, -5.4], [1, -3.6]] as const) {
      b.loose(() => {
        b.beam([gl, 2.75, z], [gr, 2.75, z], 0.03, 0.03, P.iron, J);
        for (let i = 0; i < 3; i++) b.box(1.7, 1.5 + 0.15 * ((i + k) % 2), 0.03, cloth[i + k * 3], { at: [CX - 2.9 + i * 2.55 + k * 0.4, 1.18, z], ...J });
      });
    }
    if (col) {
      const pts: [number, number, number, number][] = [[-2.2, 3.2, 0.8, P.sindoor], [1.9, 4.4, 0.9, P.marigold], [2.6, -0.6, 0.7, P.distemperPink], [-2.6, -1.4, 0.8, P.islamicGreen], [0.4, 6.0, 0.7, P.sindoor], [-0.6, -2.4, 0.6, P.marigold]];
      for (const [x, z, r, c] of pts) b.cyl(r, 0.02, mix(c, P.paving, 0.35), { at: [CX + x, 0.12, z], segs: 9, ...J });
    }
    if (b.since(1995)) {
      // the government home: three storeys of concrete frame and distemper
      b.group({ at: [12.3, 0, -1.6] }, () => {
        const w = 7.0, d = 17, h = 3.0;
        b.box(w, h * 3, d, P.distemperBlue, J);
        for (let i = 1; i <= 3; i++) b.box(w + 0.16, 0.26, d + 0.16, P.rccGrey, { at: [0, i * h - 0.26, 0], ...J });
        const win = new Tri(), sun = new Tri(), dr = new Tri();
        for (let i = 0; i < 3; i++) for (const z of [-6.4, -3.2, 0, 3.2, 6.4]) for (const s of [-1, 1]) {
          const x = s * (w / 2 + 0.02), yy = i * h + 1.0;
          win.quad([x, yy, z + 0.6 * s], [x, yy, z - 0.6 * s], [x, yy + 1.2, z - 0.6 * s], [x, yy + 1.2, z + 0.6 * s]);
          sun.box(s > 0 ? w / 2 : -w / 2 - 0.5, s > 0 ? w / 2 + 0.5 : -w / 2, yy + 1.32, yy + 1.4, z - 0.8, z + 0.8, true);
        }
        dr.quad([-0.6, 0, d / 2 + 0.1], [0.6, 0, d / 2 + 0.1], [0.6, 2.1, d / 2 + 0.1], [-0.6, 2.1, d / 2 + 0.1]);
        win.put(b, P.windowDark, J);
        sun.put(b, P.rccGrey, J);
        dr.put(b, P.doorBlue, J);
        b.jali(1.6, 5.0, P.rccGrey, { at: [0, 3.2, d / 2], pattern: 'brick', ...J });
        const pp = new Tri();
        for (const s of [-1, 1]) {
          pp.box(s * (w / 2 - 0.08) - 0.08, s * (w / 2 - 0.08) + 0.08, h * 3, h * 3 + 0.9, -d / 2, d / 2);
          pp.box(-w / 2, w / 2, h * 3, h * 3 + 0.9, s * (d / 2 - 0.08) - 0.08, s * (d / 2 - 0.08) + 0.08);
        }
        pp.put(b, P.distemperBlue, J);
        for (const z of [-5, -3.4]) {
          b.cyl(0.6, 1.3, P.sintexBlack, { at: [1.4, h * 3 + 0.5, z], segs: 10, ...J });
          b.box(1.3, 0.5, 1.3, P.rccGrey, { at: [1.4, h * 3, z], ...J });
        }
        b.collider(w, d, { at: [12.3, 0, -1.6] });
      });
      // a tube light over its door
      b.box(0.9, 0.07, 0.07, P.windowLit, { at: [12.3, 2.45, 7.1], ...J });
      b.light([12.3, 0.02, 8.4], 3.6, 0xdfeaff);
    }
  },
};
