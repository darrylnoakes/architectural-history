import { P, bullockCart, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { compound, panes, torch, writersMat, yard, EARTH, type Pane } from './shared';

/* One long range: strong room, court, record room, behind a colonnade of twelve Tuscan columns. */
const Z0 = -14; // back wall
const ZW = -4.4; // front wall of the rooms
const ZV = -0.9; // line of the columns
const PL = 0.9;
const H = 5.4; // to the top of the columns
const EW = 5.6; // the closed end blocks
const HL = 20.4; // half the length

export const collectorate: BuildingDef = {
  id: 'collectorate',
  name: 'Collector’s offices',
  style: 'Company classical',
  date: '1832',
  summary:
    'In 1832 the East India Company made the town the seat of a new district under one officer, the Magistrate and Collector, who gathered the land tax, kept the peace and sat as a judge. His offices (the kachahri, or cutcherry) stand outside the old town, among the bungalows. ' +
    'They are a bungalow stretched into an office: one tall storey on a low plinth, a flat roof, and a deep veranda all along the front, where people wait out of the sun. The columns and the pediment are English pattern-book classicism, made of brick and polished lime. ' +
    'The treasury, under a guard of sepoys, is at one end and the land records are at the other. How the first offices here really looked is not recorded.',
  materials: ['brick in lime mortar', 'polished lime plaster (chunam)', 'timber beams under a flat lime terrace', 'green louvred shutters'],
  lookFor: [
    { label: 'Tuscan colonnade', note: 'Twelve plain round columns, the simplest of the classical kinds, built of brick and rounded off in plaster.', at: [-9.6, 4.2, -0.4] },
    { label: 'Pediment over the court', note: 'The low triangular gable marks the room in the middle, where the collector sat to hear cases.', at: [0, 7.6, 1.9] },
    { label: 'Veranda', note: 'Three and a half metres deep, it shades the walls and serves as waiting room, corridor and office for messengers.', at: [9.4, 2.4, -2.2] },
    { label: 'Treasury', note: 'A closed end with barred openings high up, a sentry box and a guardhouse. The money of the whole district lay here.', at: [17.8, 3.0, -0.4] },
    { label: 'Petition writers', note: 'Men who, for a fee, turned a villager’s complaint into the proper form, sitting on mats under the neem trees. Court papers were in Persian until 1837 or so, then in Urdu.', at: [-15.5, 0.8, 9.6] },
  ],
  modelledOn:
    'No single building: the common type of the Company’s district offices in northern India in the 1820s and 1830s. The burning of the real offices at Mathura in 1857, with all their records, is told by F. S. Growse in his Mathura: A District Memoir',
  influences: ['company-classical'],
  build(b) {
    const wash = b.pick([P.chunam, mix(P.chunam, P.pwdYellow, 0.16), mix(P.chunam, P.pwdYellow, 0.08)]);
    const trim = tint(wash, 0.03);
    const inner = tint(wash, -0.07);
    const green = P.doorGreen;
    const terrace = P.limewashOld;
    const zc = (Z0 + ZV) / 2;
    const depth = ZV - Z0;
    const TOP = PL + H;

    // ---- plinth and the body of the building
    b.box(HL * 2 + 1.2, PL, depth + 1.4, tint(P.lakhauri, 0.04), { at: [0, 0, zc] });
    b.box(HL * 2 + 1.3, 0.12, depth + 1.5, P.dholpurBeige, { at: [0, PL - 0.1, zc] });
    b.box(HL * 2, H, ZW - Z0, wash, { at: [0, PL, (Z0 + ZW) / 2] });
    b.collider(HL * 2, ZW - Z0, { at: [0, 0, (Z0 + ZW) / 2] });
    b.deck(HL * 2 + 1.2, depth + 1.4, PL, { at: [0, 0, zc] });
    // the closed ends come forward to the line of the columns
    b.sym((s) => {
      const x = s * (HL - EW / 2);
      b.box(EW, H, ZV - ZW + 0.5, wash, { at: [x, PL, (ZW + ZV) / 2 + 0.2] });
      b.collider(EW, ZV - ZW + 0.5, { at: [x, 0, (ZW + ZV) / 2 + 0.2] });
      // flat corner strips
      for (const u of [-1, 1]) b.box(0.6, H, 0.12, trim, { at: [x + u * (EW / 2 - 0.3), PL, ZV + 0.5] });
    });

    // ---- the colonnade: four columns either side, four more under the pediment
    const cx = [-13.1, -10.55, -8.0, -5.45];
    b.sym((s) => { for (const x of cx) b.column(0.33, H, trim, { at: [s * x, PL, ZV], segs: 10 }); });
    const PZ = 1.55; // the portico stands forward
    b.box(10.6, PL, PZ - ZV + 1.0, tint(P.lakhauri, 0.04), { at: [0, 0, (PZ + ZV) / 2 + 0.6] });
    b.box(10.7, 0.12, PZ - ZV + 1.1, P.dholpurBeige, { at: [0, PL - 0.1, (PZ + ZV) / 2 + 0.6] });
    b.deck(10.6, 3.6, PL, { at: [0, 0, 1] });
    for (const x of [-4.4, -1.55, 1.55, 4.4]) b.column(0.4, H, trim, { at: [x, PL, PZ], segs: 12 });
    b.stairs(9.6, PL, 1.8, 6, P.dholpurBeige, { at: [0, 0, PZ + 1.75] });

    // ---- entablature, cornice, parapet
    b.box(HL * 2 + 0.3, 0.7, depth + 0.8, trim, { at: [0, TOP, zc] });
    b.box(HL * 2 + 1.1, 0.2, depth + 1.6, tint(trim, -0.03), { at: [0, TOP + 0.7, zc] });
    const par = (w: number, d: number, x: number, z: number) => {
      b.box(w, 0.75, d, wash, { at: [x, TOP + 0.9, z] });
      b.box(w + 0.14, 0.1, d + 0.14, trim, { at: [x, TOP + 1.65, z] });
    };
    b.box(HL * 2 - 0.2, 0.06, depth, terrace, { at: [0, TOP + 0.9, zc], jitter: false });
    const zf = ZV + 0.25, zb = Z0 - 0.2;
    par(HL * 2, 0.35, 0, zb);
    b.sym((s) => {
      par(HL - 5.3, 0.35, s * (HL + 5.3) / 2, zf);
      par(0.35, depth + 0.3, s * (HL - 0.1), zc);
    });
    // the portico roof and pediment
    b.box(10.2, 0.7, PZ - ZV + 0.7, trim, { at: [0, TOP, (PZ + ZV) / 2 + 0.05] });
    b.box(11.0, 0.2, PZ - ZV + 1.2, tint(trim, -0.03), { at: [0, TOP + 0.7, (PZ + ZV) / 2 + 0.2] });
    b.gable(10.4, PZ - ZV + 2.6, 1.9, terrace, { at: [0, TOP + 0.9, (PZ + ZV) / 2 - 0.9], ridge: 'z', overhang: 0.25, thick: 0.14, wall: wash });
    b.panel(1.1, 1.1, tint(green, 0.05), { at: [0, TOP + 1.15, PZ + 0.42], shape: 'circle', depth: 0.06 });

    // ---- doors and shutters
    const dark = 0x3d3a34;
    const frames: Pane[] = [], darks: Pane[] = [], leaves: Pane[] = [];
    const opening = (x: number, y: number, z: number, w: number, h: number, f: Pane['f']) => {
      const along = f === '+z' || f === '-z';
      frames.push({ x, y: y - 0.02, z, w: w + 0.36, h: h + 0.2, f });
      darks.push({ x, y, z, w, h, f });
      for (const s of [-1, 1]) leaves.push({ x: along ? x + s * (w * 0.76) : x, y, z: along ? z : z + s * (w * 0.76), w: w * 0.48, h, f });
    };
    for (const x of [-12.0, -8.4, 8.4, 12.0]) opening(x, PL, ZW, 1.4, 3.1, '+z');
    opening(-4.6, PL, ZW, 1.4, 3.1, '+z');
    opening(4.6, PL, ZW, 1.4, 3.1, '+z');
    opening(0, PL, ZW, 2.0, 3.4, '+z');
    for (const x of [-18, -14.4, -10.8, -7.2, 7.2, 10.8]) opening(x, PL + 1.0, Z0, 1.3, 2.3, '-z');
    opening(0, PL, Z0, 1.6, 3.0, '-z');
    b.box(3.4, PL, 1.6, P.dholpurBeige, { at: [0, 0, Z0 - 1.2] });
    for (const z of [-11.4, -7.6]) opening(-HL, PL + 1.0, z, 1.3, 2.3, '-x');
    // record room front: one shuttered window
    opening(-HL + EW / 2, PL + 0.9, ZV + 0.45, 1.5, 2.4, '+z');
    panes(b, frames, trim, { out: 0.03 });
    panes(b, darks, dark, { out: 0.06 });
    panes(b, leaves, green, { out: 0.1 });
    // clerestory vents under the veranda ceiling
    panes(b, [-12, -8.4, -4.6, 0, 4.6, 8.4, 12].map((x) => ({ x, y: PL + 4.2, z: ZW, w: 0.9, h: 0.5, f: '+z' as const })), dark);

    // ---- the treasury: barred slits high up, an iron-bound door from the veranda side
    const tx = HL - EW / 2;
    const slits: Pane[] = [
      ...[-1.4, 1.4].map((u) => ({ x: tx + u, y: PL + 3.4, z: ZV + 0.45, w: 0.7, h: 0.8, f: '+z' as const })),
      ...[-11.4, -8, -3.2].map((z) => ({ x: HL, y: PL + 3.4, z, w: 0.7, h: 0.8, f: '+x' as const })),
      { x: 16.5, y: PL + 3.4, z: Z0, w: 0.7, h: 0.8, f: '-z' as const },
    ];
    panes(b, slits, dark, { glow: false });
    for (const s of slits) for (const u of [-0.2, 0, 0.2]) {
      const along = s.f !== '+x';
      b.box(0.04, 0.8, 0.04, P.iron, { at: [along ? s.x + u : s.x + 0.06, s.y, along ? s.z + (s.f === '+z' ? 0.06 : -0.06) : s.z + u] });
    }
    b.panel(1.5, 2.5, P.bark, { at: [tx, PL, ZV + 0.45], depth: 0.1 });
    for (const y of [0.5, 1.25, 2.0]) b.box(1.5, 0.1, 0.05, P.iron, { at: [tx, PL + y, ZV + 0.58] });
    b.stairs(2.2, PL, 1.4, 5, P.dholpurBeige, { at: [tx, 0, ZV + 1.2] });
    // sentry box and guardhouse
    b.box(1.2, 2.3, 1.2, trim, { at: [15.0, 0, 1.3] });
    b.panel(0.8, 1.95, dark, { at: [15.0, 0, 1.9], shape: 'round', depth: 0.03 });
    b.pyramid(1.2, 1.2, 0.6, green, { at: [15.0, 2.3, 1.3], overhang: 0.12 });
    b.collider(1.2, 1.2, { at: [15, 0, 1.3] });
    b.group({ at: [24.6, 0, 6] }, () => {
      b.box(5.4, 0.3, 8.6, tint(P.lakhauri, 0.04), { at: [-0.4, 0, 0] });
      b.box(4.0, 3.0, 8.0, wash, { at: [0.3, 0.3, 0] });
      for (const z of [-3.8, 0, 3.8]) b.column(0.2, 2.7, trim, { at: [-2.7, 0.3, z], segs: 8 });
      b.hip(5.4, 8.4, 1.8, P.khaprail, { at: [-0.4, 3.15, 0], overhang: 0.4 });
      panes(b, [-2.4, 2.4].map((z) => ({ x: -1.7, y: 0.3, z, w: 1.1, h: 2.1, f: '-x' as const })), green);
      // muskets in a stand
      b.loose(() => {
        for (const z of [-0.7, -0.35, 0, 0.35, 0.7]) b.beam([-3.0, 0.3, z], [-2.5, 1.7, z * 0.5], 0.05, 0.05, P.bark);
      });
      b.collider(5.4, 8.6, { at: [24.6 - 0.4, 0, 6] });
    });

    // ---- the yard: a gravel sweep, trees, writers, carts, the horse shed behind
    const Z = 21.6;
    yard(b, -29.2, 29.2, 3.6, 21.3, EARTH);
    b.box(5, 0.03, 17.6, P.gravel, { at: [0, 0.03, 12.7], jitter: false });
    b.box(34, 0.03, 4, P.gravel, { at: [0, 0.035, 5.8], jitter: false });
    for (const [x, z, h] of [[-15.5, 11.5, 9], [-23.5, 6, 8], [11.5, 14.5, 8.5], [-23, -17, 7.5], [19, -18.4, 7.5]] as const) neem(b, h, [x, 0, z]);
    writersMat(b, [-17.4, 0.05, 9.4], 0.2, P.norenIndigo);
    writersMat(b, [-14.2, 0.05, 9.2], -0.2, P.sand);
    writersMat(b, [-18.4, 0.05, 13], 1.2, P.doorRed);
    bullockCart(b, [10.2, 0, 10.8], 1.9);
    b.group({ at: [-24.6, 0, -8] }, () => {
      b.box(3.6, 2.4, 7.4, tint(P.gobarPlaster, 0.04), { at: [-0.6, 0, 0] });
      b.gable(4.6, 7.4, 1.5, P.thatch, { at: [-0.2, 2.4, 0], ridge: 'z', overhang: 0.4, thick: 0.3, wall: P.gobarPlaster });
      panes(b, [-2, 0.6].map((z) => ({ x: 1.2, y: 0, z, w: 1.0, h: 1.9, f: '+x' as const })), P.bark);
      b.collider(3.6, 7.4, { at: [-24.6 - 0.6, 0, -8] });
    });
    compound(b, { x: 29.5, z0: -22.4, z1: Z, h: 1.3, t: 0.45, color: tint(P.gobarPlaster, 0.05), cap: terrace, gate: 5.6 });
    b.sym((s) => {
      b.box(1.0, 2.5, 1.0, wash, { at: [s * 3.2, 0, Z] });
      b.box(1.3, 0.18, 1.3, trim, { at: [s * 3.2, 2.5, Z] });
      b.sphere(0.36, trim, { at: [s * 3.2, 3.0, Z], segs: 8 });
    });
    torch(b, [16.6, 0, 1.6]);
    // lanterns in the portico
    b.box(0.26, 0.36, 0.26, P.windowLit, { at: [0, PL + 4.0, PZ - 1.4] });
    b.box(0.03, 1.2, 0.03, P.iron, { at: [0, PL + 4.3, PZ - 1.4] });
    b.light([0, PL, PZ], 5);
  },
};
