import { P, linspace, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, lorry, panes, posts, pots, scatter, sign, type Bx, type V } from './shared';

/*
 * Stands alone, 60 x 46, its gate on the road at +z. Two rows of three sheds face each other over a
 * lane along z. The roof lights look to -z, which must be NORTH, so the gate faces south. In front of
 * the right-hand row, a yard where printed saris dry. Shed 5 (front right) is opened in the cut-away.
 */
const ZS = [-14.8, -1.6, 11.6], SD = 12.4, SX = 17.2, SW = 17, H = 4.3;
const SARI = [P.hoardingRed, P.saffron, P.marigold, P.cladGreen, 0xb8437c, P.tarpBlue, P.sindoor];

export const industrialEstate: BuildingDef = {
  id: 'industrial-estate',
  name: 'Industrial estate',
  style: 'Planned-economy modern',
  date: 'c. 1968',
  summary:
    'In the planned economy after 1947 big industry was the business of the state and large firms, and small workshops were to be helped in their own way: government laid out plots, roads and power, put up standard sheds and let them cheaply. ' +
    'The sheds are concrete, with a saw-tooth roof that lets in the even light of the north and keeps out the sun. Under them the trades of the town go on: brass taps, printed saris, silver-plated ornaments. ' +
    'Each shed holds one small firm, often one family with a dozen hired hands.',
  materials: ['reinforced concrete frames and shell roofs', 'brick with cement plaster and distemper', 'steel windows', 'corrugated iron', 'barbed wire'],
  modelledOn:
    'A general example of the small-industry estates that the states of India built from the late 1950s on. Taps and pipe fittings, sari printing and silver ornaments are trades of present-day Mathura; the layout, the date and the individual firms here are not those of a particular estate.',
  influences: ['indian-modernism'],
  revisions: [
    { year: 1995, note: 'After 1991 there were more customers and more competitors. Every firm has a painted signboard and a diesel generator for the hours without mains power, and a small effluent plant has been built by the gate. In estates like this such plants were often short of money and power and did not always run.' },
  ],
  lookFor: [
    { label: 'North-light roof', note: 'Each tooth is a thin curved concrete shell with its glass turned away from the sun. The shape came from European mills and suits the heat here even better.', at: [-17.2, 6.9, -4.6] },
    { label: 'Office box', note: 'A flat-roofed front room with a concrete sunshade and a screen of open bricks: the owner sits here, the noise stays behind.', at: [-6.4, 3.5, 11.6] },
    { label: 'Printed saris', note: 'Cloth is printed by hand with screens on long padded tables, washed, and hung out on bamboo to dry.', at: [19, 3.4, 21.2] },
    { label: 'Tea stall', note: 'A brick counter, a stove and two benches: canteen, labour exchange and post office in one.', at: [-7.4, 2.9, 20.4] },
    { label: 'Acid waste', note: 'Brass castings and plated ornaments are cleaned in acid. Here the spent acid goes into an open pit behind the shed, and from there into the ground.', at: [-28.0, 0.8, -1.6] },
    { label: 'Substation', note: 'A transformer behind a fence. Cheap power was the estate’s main attraction, and power cuts its main complaint.', at: [-25.6, 3.4, 20.4] },
  ],
  build(b) {
    const later = b.since(1995), open = b.cutaway;
    ground(b, [[-29.6, -22.6], [29.6, -22.6], [29.6, 22.8], [-29.6, 22.8]], mix(P.dungFloor, P.gravel, 0.35));
    b.box(8.6, 0.06, 45.2, P.tarmac, { at: [0, 0.02, 0.1] });

    const walls = [P.distemperGreen, P.limewashOld, P.distemperBlue, P.pwdYellow, P.distemperPink, P.limewashOld];
    const conc = P.concrete;
    for (const [n, side] of ([[0, -1], [1, 1]] as const)) for (const [k, z] of ZS.entries()) {
      const i = n * 3 + k, x = side * SX, cut = open && i === 5, fx = side * (SX - SW / 2), col = walls[i];
      // ---- the shed: four walls, a frame of concrete posts, two teeth of roof
      boxes(b, [[x, 0, z - SD / 2 + 0.12, SW, H, 0.24], [x, 0, z + SD / 2 - 0.12, SW, cut ? 1.1 : H, 0.24], [x - SW / 2 + 0.12, 0, z, 0.24, H, SD], [x + SW / 2 - 0.12, 0, z, 0.24, H, SD]], col);
      const fr: Bx[] = [];
      for (const u of [-8.4, -2.8, 2.8, 8.4]) for (const s of [1, -1]) if (!(cut && s > 0)) fr.push([x + u, 0, z + s * (SD / 2 - 0.05), 0.32, H, 0.34]);
      if (!cut) fr.push([x, H - 0.3, z + SD / 2 - 0.06, SW + 0.1, 0.3, 0.32]);
      fr.push([x, H - 0.3, z - SD / 2 + 0.06, SW + 0.1, 0.3, 0.32]);
      boxes(b, fr, conc);
      if (cut) b.box(SW - 0.4, 0.1, SD - 0.4, P.cementPatch, { at: [x, 0.02, z] });
      else for (const c of [z - SD / 4, z + SD / 4]) {
        const L = SD / 2, top = 2.3, pr: [number, number][] = [[-L / 2, 0], [L / 2, 0], [L / 2 - 0.45, top], [L / 2 - 0.75, top + 0.12]];
        for (const q of linspace(6, 0.12, 1)) pr.push([L / 2 - 0.75 - (L - 0.75) * q, (top + 0.12) * Math.cos((q * Math.PI) / 2)]);
        b.extrude(pr, SW, conc, { at: [x, H, c], rotY: Math.PI / 2 });
        // the glass, tipped back under the lip of the shell and looking north
        const zb = c - L / 2, G = new Bag(), F: [V, V, number][] = [];
        for (const u of linspace(5, x - 6.6, x + 6.6)) G.quad([u - 1.5, H + 0.3, zb + 0.0], [u + 1.5, H + 0.3, zb + 0.0], [u + 1.5, H + 2.05, zb + 0.34], [u - 1.5, H + 2.05, zb + 0.34]);
        for (const u of linspace(6, x - 8.25, x + 8.25)) F.push([[u, H + 0.2, zb], [u, H + 2.15, zb + 0.38], 0.14]);
        G.put(b, P.windowDark, { jitter: false }); bars(b, F, P.concreteWhite);
      }
      // windows down the outer wall, a door and chimney where the shed needs them
      panes(b, [-4, 0, 4].map((v) => [[side * (SX + SW / 2), 1.6, z + v], 2.6, 1.3] as [V, number, number]), side > 0 ? '+x' : '-x', P.concreteWhite);
      panes(b, [-4, 0, 4].map((v) => [[side * (SX + SW / 2), 1.72, z + v], 2.36, 1.06] as [V, number, number]), side > 0 ? '+x' : '-x', P.windowDark, { out: 0.085, jitter: false });

      // ---- the office box on the lane, and the shed's own door beside it
      const ox = fx - side * 1.7, oz = z + 2.0;
      b.box(3.4, 3.0, 6.4, tint(col, 0.03), { at: [ox, 0, oz] });
      b.box(3.6, 0.2, 6.6, conc, { at: [ox, 3.0, oz] });
      b.box(1.0, 0.1, 6.2, conc, { at: [ox - side * 2.1, 2.45, oz] });
      const lane = side > 0 ? '-x' : '+x', lx = ox - side * 1.7;
      panes(b, [[[lx, 0.06, oz + 2.2], 1.0, 2.1]], lane, i % 2 ? P.doorBlue : P.doorGreen);
      panes(b, [[[lx, 1.0, oz], 1.9, 1.2]], lane, P.concreteWhite); panes(b, [[[lx, 1.1, oz], 1.7, 1.0]], lane, P.windowDark, { out: 0.085, jitter: false });
      b.jali(1.5, 1.6, conc, { at: [lx, 0.8, oz - 2.2], facing: lane, pattern: 'brick', cell: 0.5 });
      panes(b, [[[fx, 0.04, z - 3.7], 3.2, 3.3]], lane, i % 2 ? P.steel : P.doorGreen);
      boxes(b, [[lx - side * 0.12, 2.62, oz + 2.2, 0.12, 0.1, 1.0]], P.windowLit, { jitter: false });
      b.light([lx - side * 1.6, 0, oz + 2.2], 3.6, 0xdfeaff);
      b.collider(SW, SD, { at: [x, 0, z] }); b.collider(3.4, 6.4, { at: [ox, 0, oz] });
    }

    // ---- inside the print shop, seen when its roof and side are off: long padded tables, colour pots
    if (open) {
      const x = SX, z = ZS[2];
      for (const [j, dz] of [-3.6, -0.4, 2.8].entries()) {
        b.loose(() => {
          boxes(b, [[x + 0.4, 0.85, z + dz, 13.4, 0.12, 1.5]], P.pine);
          boxes(b, linspace(6, x - 6, x + 6.8).map((u) => [u, 0.12, z + dz, 0.1, 0.75, 1.3] as Bx), P.steel);
          boxes(b, [[x - 1.8 - j * 0.8, 0.98, z + dz, 7.2, 0.03, 1.25]], SARI[j * 2], { jitter: false });
          boxes(b, linspace(9, x - 5 - j * 0.8, x + 1.4 - j * 0.8).map((u) => [u, 1.02, z + dz, 0.22, 0.015, 1.2] as Bx), P.marigold, { jitter: false });
          boxes(b, [[x + 2.6 - j * 0.8, 1.02, z + dz, 1.0, 0.1, 1.45]], P.oakDark);
        });
      }
      pots(b, [[x + 7.4, 0.12, z + 4.6], [x + 6.8, 0.12, z + 4.9]], 0.3, P.tarpBlue); pots(b, [[x + 7.6, 0.12, z + 3.8]], 0.3, P.hoardingRed);
      boxes(b, linspace(3, x - 5.6, x + 5.6).map((u) => [u, H - 0.25, z, 0.16, 0.2, SD - 0.5] as Bx), conc);
    }

    // ---- each trade spills into the lane and the back yards
    // brass taps: castings in crates, sand, a cupola stack
    b.cyl(0.4, 5.4, P.rust, { at: [-23.6, H, -4.7], segs: 8 }); b.cone(0.6, 0.4, P.rustDark, { at: [-23.6, H + 5.6, -4.7], segs: 8 });
    b.loose(() => {
      boxes(b, [[-3.6, 0.08, -4.4, 1.1, 0.5, 0.8], [-3.5, 0.08, -5.6, 1.1, 0.5, 0.8], [-3.6, 0.58, -4.9, 1.0, 0.45, 0.8]], P.pine);
      scatter(b, -3.55, -4.45, 0.45, 0.3, 14, 0.09, 0xc79a3c, 0.58); scatter(b, -3.55, -4.9, 0.4, 0.3, 12, 0.09, 0xc79a3c, 1.03);
    });
    heap(b, -27.6, -8.0, 0.9, 0.6, P.soil);
    // the pit of spent acid, a low brick basin behind the plating shop
    boxes(b, [[-28.0, 0.05, -4.2, 2.0, 0.4, 0.25], [-28.0, 0.05, 1.0, 2.0, 0.4, 0.25], [-28.9, 0.05, -1.6, 0.25, 0.4, 5], [-27.1, 0.05, -1.6, 0.25, 0.4, 5]], P.brickRed);
    b.box(1.6, 0.06, 5, 0x8fae3e, { at: [-28.0, 0.24, -1.6], mat: 'glass', jitter: false });
    // drums
    const D = (l: [number, number, number][], c: number): void => { const B = new Bag(); for (const [x, y, z] of l) B.cyl(x, y, z, 0.3, 0.86, 8); B.put(b, c); };
    b.loose(() => {
      D([[-28.4, 0.05, 3.0], [-27.7, 0.05, 3.2], [-28.2, 0.05, 3.9], [3.5, 0.08, -11.2]], P.tarpBlue); D([[-27.6, 0.05, 4.2], [3.6, 0.08, -10.4], [3.1, 0.08, -10.8]], P.rust);
    });
    b.loose(() => boxes(b, [[27.6, 0.05, -14, 1.6, 1.3, 4], [27.7, 0.05, 1.6, 1.4, 0.9, 3]], P.gobarPlaster));
    // a handcart and a lorry
    b.loose(() => {
      b.box(1.2, 0.1, 2.6, P.pine, { at: [2.9, 0.7, 2.6], rotY: 0.2 }); for (const s of [0.7, -0.7]) b.log(0.42, 0.08, P.oakDark, { at: [2.9 + s, 0.08, 2.6], segs: 8, rotY: 0.2 });
      boxes(b, [[2.9, 0.8, 2.5, 0.9, 0.45, 1.4]], 0xb8437c);
    });
    lorry(b, P.saffron, P.doorBlue, [-1.6, 0.08, -13.5], 0, { load: P.gobarPlaster });

    // ---- the front strip: substation, tea stall, the sari yard
    b.box(6.6, 0.15, 3.6, conc, { at: [-25.6, 0.02, 20.4] });
    b.box(2.2, 2.0, 1.4, P.cladGrey, { at: [-26.4, 0.17, 20.4] });
    boxes(b, [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8].flatMap((u) => [1, -1].map((s) => [-26.4 + u, 0.4, 20.4 + s * 0.85, 0.1, 1.5, 0.35] as Bx)), tint(P.cladGrey, -0.06));
    bars(b, [[[-26.4, 2.1, 20.4], [-26.4, 3.0, 20.4], 0.12], [[-23.6, 0.1, 19.6], [-23.6, 7.4, 19.6], 0.22], [[-23.6, 0.1, 21.4], [-23.6, 7.4, 21.4], 0.22], [[-23.6, 6.6, 19.2], [-23.6, 6.6, 21.8], 0.16], [[-26.4, 2.9, 20.2], [-23.6, 6.6, 20.0], 0.05], [[-26.4, 2.9, 20.6], [-23.6, 6.6, 21.0], 0.05]], P.steel);
    const fence: [V, V, number][] = [];
    for (const y of [0.7, 1.4, 2.1]) fence.push([[-29, y, 18.6], [-22.2, y, 18.6], 0.04], [[-29, y, 22.2], [-22.2, y, 22.2], 0.04], [[-22.2, y, 18.6], [-22.2, y, 22.2], 0.04]);
    for (const x of [-29, -26.7, -24.4, -22.2]) fence.push([[x, 0, 18.6], [x, 2.3, 18.6], 0.08], [[x, 0, 22.2], [x, 2.3, 22.2], 0.08]);
    bars(b, fence, P.steel);
    // tea stall
    const T: V = [-7.4, 0, 20.4];
    boxes(b, [[T[0], 0.05, T[2] + 0.6, 2.8, 0.95, 0.6], [T[0] - 1.3, 0.05, T[2] - 0.2, 0.3, 0.95, 1.2]], P.brickRed);
    posts(b, [[T[0] - 1.8, T[2] - 1.3], [T[0] + 1.8, T[2] - 1.3], [T[0] - 1.8, T[2] + 1.5], [T[0] + 1.8, T[2] + 1.5]], 2.3, 0.06, P.bamboo);
    b.beam([T[0], 2.62, T[2] - 1.7], [T[0], 2.2, T[2] + 2.0], 4.2, 0.08, P.giSheetRust);
    b.loose(() => {
      b.box(0.5, 0.06, 0.4, 0xe8762c, { at: [T[0] - 0.8, 1.0, T[2] + 0.6], glow: true, jitter: false });
      pots(b, [[T[0] - 0.8, 1.05, T[2] + 0.6], [T[0] + 0.3, 1.0, T[2] + 0.6]], 0.17, P.aluminium);
      boxes(b, [[T[0] + 3.2, 0.42, T[2] + 0.6, 0.35, 0.06, 1.8], [T[0] + 3.2, 0.05, T[2] - 0.1, 0.3, 0.37, 0.08], [T[0] + 3.2, 0.05, T[2] + 1.3, 0.3, 0.37, 0.08]], P.oakSilver);
    });
    b.box(0.12, 0.2, 0.12, P.windowLit, { at: [T[0], 2.0, T[2] + 0.4], jitter: false }); b.light([T[0], 0, T[2] + 1.4], 3.6, 0xffc070);
    // saris on bamboo
    const SP: [V, V, number][] = [];
    for (const z of [19.8, 21.6]) { for (const x of [8.4, 13.7, 19, 24.3, 28.6]) SP.push([[x, 0, z], [x, 3.3, z], 0.09]); SP.push([[8.2, 3.2, z], [28.8, 3.2, z], 0.07]); }
    b.loose(() => bars(b, SP, P.bamboo));
    for (const [j, z] of [19.8, 21.6].entries()) for (let i = 0; i < 9; i++) {
      const x = 9.7 + i * 2.25 + j * 0.3, c = SARI[(i * 3 + j * 4) % SARI.length], B = new Bag(), low = 0.5 + ((i + j) % 3) * 0.2;
      if (i === 4 && j) continue;
      b.loose(() => {
        B.quad([x - 0.75, 3.24, z], [x + 0.75, 3.24, z], [x + 0.8, low, z + 0.22], [x - 0.8, low, z + 0.22]).quad([x - 0.75, 3.24, z], [x + 0.75, 3.24, z], [x + 0.8, low + 0.3, z - 0.2], [x - 0.8, low + 0.3, z - 0.2]);
        B.put(b, c, { jitter: false });
        boxes(b, [[x, low + 0.02, z + 0.21, 1.6, 0.22, 0.05]], P.marigold, { jitter: false });
      });
    }

    // ---- boundary wall, gate posts, street lamps, trees
    const W: Bx[] = [[-17.4, 0, 22.8, 24.6, 1.5, 0.25], [17.4, 0, 22.8, 24.6, 1.5, 0.25], [0, 0, -22.7, 59.4, 1.8, 0.25], [-29.7, 0, 0, 0.25, 1.8, 45.4], [29.7, 0, 0, 0.25, 1.8, 45.4]];
    boxes(b, W, P.limewashOld);
    boxes(b, [-5, 5].map((x) => [x, 0, 22.8, 0.8, 2.9, 0.8]), conc);
    b.box(10.8, 0.7, 0.3, P.doorBlue, { at: [0, 4.0, 22.8] }); boxes(b, [-5, 5].map((x) => [x, 2.9, 22.8, 0.16, 1.7, 0.16]), P.steel);
    boxes(b, [-3.2, -1.6, 0, 1.6, 3.2].map((u) => [u, 4.2, 23.0, 1.0, 0.24, 0.04]), P.white, { jitter: false });
    for (const [x, z] of [[-4.7, -8.2], [4.7, 5.0], [-4.7, 17.6]] as [number, number][]) {
      bars(b, [[[x, 0, z], [x, 6.4, z], 0.16], [[x, 6.3, z], [x * 0.68, 6.6, z], 0.08]], P.concreteDark);
      b.box(1.0, 0.1, 0.24, P.windowLit, { at: [x * 0.62, 6.5, z], jitter: false }); b.light([x * 0.6, 0, z], 7, 0xdfeaff);
    }
    neem(b, 7.5, [-16.6, 0, 20.4], { seed: 6 });
    for (const [x, , z, w, , d] of W) b.collider(w, d, { at: [x, 0, z] });
    b.collider(4.2, 2.6, { at: T }); b.collider(6.8, 3.6, { at: [-25.6, 0, 20.4] });

    // ================= signboards, generators and the effluent plant
    if (later) {
      const pal: [number, number][] = [[P.hoardingRed, P.white], [P.hoardingYellow, P.hoardingRed], [P.tarpBlue, P.white], [P.white, P.hoardingRed], [P.cladGreen, P.hoardingYellow], [P.hoardingYellow, P.tarpBlue]];
      for (const [n, side] of ([[0, -1], [1, 1]] as const)) for (const [k, z] of ZS.entries()) {
        const [c, m] = pal[n * 3 + k], lx = side * (SX - SW / 2 - 3.4);
        sign(b, 5.6, 1.3, c, m, [lx + side * 0.3, 3.2, z + 2.0], side > 0 ? -Math.PI / 2 : Math.PI / 2);
        b.box(1.0, 1.3, 2.0, n ? P.cladYellow : P.cladGreen, { at: [side * (SX - SW / 2 - 0.9), 0.05, z - 5.3 + 3.6], jitter: false });
        b.beam([side * (SX - SW / 2 - 0.9), 1.3, z - 1.2], [side * (SX - SW / 2 - 0.9), 3.4, z - 1.2], 0.12, 0.12, P.rust, { jitter: false });
      }
      for (const x of [-20.3, -12.6]) {
        new Bag().turn(x, 20.5, [[1.65, 0], [1.65, 1.5], [1.45, 1.5], [1.45, 1.1]], 14).put(b, conc, { jitter: false });
        new Bag().turn(x, 20.5, [[1.46, 1.15], [0, 1.15]], 14).put(b, 0x6b6a4a, { jitter: false, mat: 'glass' });
      }
      bars(b, [[[-18.7, 0.9, 21.6], [-14.2, 0.9, 21.6], 0.18], [[-20.3, 1.6, 18.9], [-20.3, 1.6, 22.1], 0.12]], P.tarpBlue, { jitter: false });
    }
  },
};
