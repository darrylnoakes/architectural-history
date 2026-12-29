import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, dish, heater, parked, tree, type Batch } from './shared';

/*
 * Stands alone, 56 x 40. One slab lies across the back at the left, the other runs from back to
 * front at the right; a low row of shops joins them. The wing of 1992 fills the front left. A slab
 * is drawn along x in its own frame, its balconies toward local +z.
 */
const L = 30, D = 12, FH = 2.8, ST = 3.0; // length, depth, storey, stilts
const A = { x: -12, z: -12, rot: 0 }, B2 = { x: 20.5, z: 4, rot: -Math.PI / 2 }, C = { x: -16.5, z: 9.5, rot: 0 };
interface Slab { len: number; dep: number; n: number; stilts: boolean; body: number; end: number }

export const slabEstate: BuildingDef = {
  id: 'slab-estate',
  name: 'Prefabricated slabs',
  style: 'Industrialised public housing',
  date: '1965 to about 1985',
  summary:
    'Two slabs of eight storeys stand at right angles on concrete legs. The walls and floors were cast flat in a factory with the windows already in them, brought by lorry and lifted into place by a crane, so a storey took days, not weeks. The joints between the panels show as a grid over the whole front. ' +
    'The housing ministry turned to cast panels in the 1960s, because building workers were scarce and the lists were long. ' +
    'With lifts the blocks could go higher than the walk-ups, and the flats, of 70 to 85 square metres, were half as large again. The first families came from the older estates, from the rooms of the old town, and from among the immigrants of the 1960s and early 1970s: from Morocco, Romania, and Georgia and other parts of the Soviet Union.',
  materials: ['precast concrete panels', 'exposed aggregate', 'cast concrete stilts and lift shafts', 'aluminium windows', 'plastic shutters'],
  lookFor: [
    { label: 'Panel joints', note: 'Each rectangle is one cast piece as high as a storey. The seams between them were filled with mastic, and leaked when it dried.', at: [-18, 14.2, -5.95] },
    { label: 'Strips of balcony', note: 'Cast in one piece and hung on the front, one above another.', at: [-6, 9.4, -4.6] },
    { label: 'Exposed aggregate', note: 'The end panels were washed while the concrete was still soft, so that the pebbles show. It needs no paint.', at: [23.6, 13, 19.1] },
    { label: 'Stilts', note: 'The ground is left open for shade, prams and cars. By the 1970s there were more cars than legs to park between.', at: [14.4, 1.6, 8] },
    { label: 'Row of shops', note: 'A grocer, a hairdresser, a clinic of the sick fund: what an estate at the edge of a town had to have.', at: [8.7, 3.4, -5.9] },
    { label: 'Lift head', note: 'The machine room above the lift, with the tanks beside it.', at: [-12, 28, -14] },
  ],
  modelledOn: 'Generic: slabs of this kind stand in nearly every town in the country.',
  influences: ['mass-housing'],
  revisions: [
    { year: 1992, note: 'A third, shorter slab has been added. Between the end of 1989 and 1992 some 400,000 immigrants came from the Soviet Union and the states that followed it, and the government had flats built at speed.' },
    { year: 2010, note: 'The fronts have been repainted in bands of colour, and nearly every flat has an air-conditioner on the wall.' },
  ],
  build(b) {
    const y92 = b.since(1992), y10 = b.since(2010);
    const main: Slab = { len: L, dep: D, n: 8, stilts: true, body: P.concreteWhite, end: mix(P.concrete, P.wadiGravel, 0.6) };
    const wing: Slab = { len: 18, dep: 12, n: 5, stilts: false, body: tint(P.stoneCladding, 0.01), end: tint(P.stoneCladding, -0.02) };
    batch(b, (m) => {
      m.floor(-28, 28, -20, 20, 0.03, mix(P.summerGrass, P.grassDry, 0.55));
      // parking, paths, a play patch
      m.floor(0.5, 14, -4.6, 20, 0.045, P.asphalt);
      m.floor(-27.5, 28, -19.6, -4.4, 0.04, P.paving);
      m.floor(13.6, 27.6, -11.4, 19.6, 0.05, P.paving);
      for (let i = 0; i < 7; i++) m.floor(1.0, 5.6, -1.8 + i * 2.9, -1.68 + i * 2.9, 0.06, P.white);
      // shops in a low link: glazed fronts under a blank fascia
      const [x0, x1, z0, z1] = [3.2, 14.3, -16.5, -7.4];
      m.box(x0, x1, 0, 3.5, z0, z1, tint(P.shikunPlaster, 0.03));
      m.box(x0, x1, 2.85, 3.05, z1, z1 + 1.9, P.concrete, { under: true });
      m.box(x0, x1, 3.05, 3.75, z1 + 1.75, z1 + 1.9, P.concrete, { under: true });
      for (let i = 0; i < 4; i++) {
        const u = x0 + 0.3 + i * 2.68;
        m.pane('+z', z1, u, u + 2.4, 0.3, 2.6, i === 2 ? P.tinSheet : P.windowDark, 0.03);
        m.pane('+z', z1 + 1.9, u + 0.1, u + 2.3, 3.12, 3.68, [0x3f6f9c, 0xb5443a, 0x4f7d6b, 0xd0a040][i], 0.03);
        m.box(u + 2.44, u + 2.6, 0, 2.85, z1 + 1.5, z1 + 1.66, P.concrete);
      }
      for (let i = 0; i < 3; i++) m.pane('-z', z0, x0 + 1.4 + i * 3.4, x0 + 2.6 + i * 3.4, 0.1, 2.2, 0x6c7568, 0.03);
      for (const [x, z, h, k] of [[-25.4, -1.6, 7.4, 1], [-3, 16.4, 8, 2], [-5.6, 0.4, 6.6, 3], [25.6, -15.6, 7.6, 4]]) tree(m, 'pine', x, z, h, k);
      for (const [x, z] of [[-15, -2.6], [-0.6, 10]]) { m.rod([x, 0, z], [x, 6.4, z], 0.16, P.steel); m.box(x - 0.2, x + 0.2, 6.3, 6.5, z - 0.3, z + 0.3, P.windowLit, { under: true }); b.light([x, 0, z], 8, 0xe4ecff); }
    });
    for (const p of [A, B2]) batch(b, (m) => m.at(p.x, 0, p.z, () => slab(m, main), p.rot));
    b.light([8.7, 0, -4.6], 4.5, 0xe8f0ff);
    b.light([-12, 0, -12], 6, 0xe8f0ff);
    const cars = [0xb8bcc0, 0x7d2f2a, 0x46617a, 0xd9d2bd];
    const lot: [number, number][] = [[3.4, 0.6], [3.4, 6.4], [3.4, 12.2], [-22, -11.2]];
    batch(b, (m) => lot.forEach(([x, z], i) => parked(m, x, 0.055, z, cars[i % 4], y92)));
    // the ground at the front left: grass and a climbing frame, and then the wing of 1992
    batch(b, (m) => {
      if (y92) { m.at(C.x, 0, C.z, () => slab(m, wing), C.rot); return; }
      m.floor(-23, -10, 4, 14, 0.045, P.sand);
      for (const u of [-1, 1]) for (const w of [-1, 1]) m.rod([-16.5 + u * 1.3, 0, 9 + w * 1.3], [-16.5 + u * 0.8, 2.3, 9 + w * 0.8], 0.1, 0xb5443a);
      for (const w of [-1, 1]) { m.rod([-17.3, 2.3, 9 + w * 0.8], [-15.7, 2.3, 9 + w * 0.8], 0.1, 0x3f6f9c); m.rod([-16.5 + w * 0.8, 2.3, 8.2], [-16.5 + w * 0.8, 2.3, 9.8], 0.1, 0x3f6f9c); }
      m.box(-12.6, -12.2, 0, 0.45, 6, 8.2, P.concrete);
    });
    if (y10) for (const [p, s, k] of [[A, main, 0], [B2, main, 1], [C, wing, 2]] as const) batch(b, (m) => m.at(p.x, 0, p.z, () => paint(m, s, k), p.rot));
    // the legs block the way, the ground between them does not
    for (const p of [A, B2]) {
      const turn = p.rot !== 0;
      for (let i = 0; i < 6; i++) for (const w of [-4.6, 4.6]) { const u = -13.5 + i * 5.4; b.collider(turn ? 1.6 : 0.5, turn ? 0.5 : 1.6, { at: turn ? [p.x - w, 0, p.z + u] : [p.x + u, 0, p.z + w] }); }
      b.collider(turn ? 5 : 6, turn ? 6 : 5, { at: turn ? [p.x + 1, 0, p.z] : [p.x, 0, p.z - 1] });
    }
    b.collider(11.1, 9.1, { at: [8.75, 0, -11.95] });
    if (y92) b.collider(18, 12, { at: [C.x, 0, C.z] });
  },
};

/** Where the panels with balconies are: in groups of three, counted from the left. */
const balcony = (i: number, n: number): boolean => (n === 10 ? (i > 0 && i < 4) || (i > 5 && i < 9) : i > 1 && i < n - 2);

function slab(m: Batch, s: Slab): void {
  const X = s.len / 2, Z = s.dep / 2, y0 = s.stilts ? ST : 0.3, top = y0 + s.n * FH, k = Math.round(s.len / 3), joint = tint(s.body, -0.16);
  m.box(-X, X, y0, top + 0.6, -Z, Z, s.body, { top: false, under: true });
  m.floor(-X, X, -Z, Z, top + 0.05, P.concrete);
  if (s.stilts) {
    for (let i = 0; i < 6; i++) for (const w of [-4.6, 4.6]) m.box(-13.75 + i * 5.4, -13.25 + i * 5.4, 0, ST, w - 0.8, w + 0.8, P.concreteRaw, { top: false });
    m.box(-3, 3, 0, ST, -3.5, 1.5, tint(P.shikunPlaster, 0.02), { top: false });
    m.pane('+z', 1.5, -1.3, 1.3, 0.05, 2.4, P.windowDark, 0.03);
  } else {
    m.box(-X, X, 0, 0.3, -Z, Z, P.concreteDark, { top: false });
    m.pane('+z', Z, -1.1, 1.1, 0.05, 2.5, P.windowDark, 0.07);
    m.box(-1.8, 1.8, 2.6, 2.8, Z, Z + 1.6, P.concrete, { under: true });
  }
  // end walls of pebbled concrete, and the joints on all four faces
  for (const f of ['+x', '-x'] as const) {
    m.pane(f, f === '+x' ? X : -X, -Z, Z, y0, top + 0.6, s.end, 0.02);
    for (let j = 1; j <= s.n; j++) m.pane(f, f === '+x' ? X : -X, -Z, Z, y0 + j * FH - 0.04, y0 + j * FH + 0.04, joint, 0.035);
    for (const u of [-2, 2]) m.pane(f, f === '+x' ? X : -X, u - 0.04, u + 0.04, y0, top, joint, 0.035);
    for (let j = 0; j < s.n; j++) m.pane(f, f === '+x' ? X : -X, -0.5, 0.5, y0 + j * FH + 1, y0 + j * FH + 2.1, P.windowDark, 0.05);
  }
  for (const f of ['+z', '-z'] as const) {
    const p = f === '+z' ? Z : -Z;
    for (let j = 1; j <= s.n; j++) m.pane(f, p, -X, X, y0 + j * FH - 0.04, y0 + j * FH + 0.04, joint, 0.02);
    for (let i = 1; i < k; i++) m.pane(f, p, -X + i * 3 - 0.04, -X + i * 3 + 0.04, y0, top, joint, 0.02);
    for (let i = 0; i < k; i++) for (let j = 0; j < s.n; j++) {
      const u = -X + 1.5 + i * 3, y = y0 + j * FH;
      if (f === '+z' && !s.stilts && j === 0 && Math.abs(u) < 2) continue;
      if (f === '+z' && balcony(i, k)) { m.pane(f, p, u - 1.0, u + 1.0, y + 0.05, y + 2.2, P.windowDark, 0.03); continue; }
      const small = f === '-z' && i % 3 === 1;
      m.pane(f, p, u - (small ? 0.4 : 0.75), u + (small ? 0.4 : 0.75), y + (small ? 1.4 : 0.95), y + 2.15, P.windowDark, 0.03);
    }
  }
  // the strips of balcony
  for (let j = 0; j < s.n; j++) for (let i = 0; i < k; i++) if (balcony(i, k) && !balcony(i - 1, k)) {
    let e = i; while (balcony(e + 1, k)) e++;
    if (!s.stilts && j === 0) continue;
    m.tray(-X + i * 3 + 0.1, -X + (e + 1) * 3 - 0.1, y0 + j * FH, Z, 1.35, 0.98, tint(s.body, -0.03), tint(s.body, 0.03));
  }
  // the roof: lift head, tanks, heaters
  m.box(-3, 3, top + 0.05, top + 3.0, -4.6, -0.4, s.body);
  m.pane('+z', -0.4, 0.8, 1.7, top + 0.05, top + 2.1, 0x7a8076, 0.03);
  for (const u of [-1, 1]) for (let i = 0; i < (s.len > 20 ? 4 : 2); i++) heater(m, u * (4.6 + i * 2.1), top + 0.05, 2.2);
  for (const u of [-1, 1]) m.box(u * 5 - 0.9, u * 5 + 0.9, top + 0.4, top + 1.8, -4, -2.4, tint(P.concrete, 0.04), { under: true });
  dish(m, X - 1.4, top + 0.05, -3);
}

/** The repainting of 2010: bands of colour laid over the panels, and air-conditioners. */
function paint(m: Batch, s: Slab, key: number): void {
  const X = s.len / 2, Z = s.dep / 2, y0 = s.stilts ? ST : 0.3, k = Math.round(s.len / 3);
  const hue = [0xc58a5f, 0x8fa9a0, 0xcaa765][key];
  for (const f of ['+z', '-z'] as const) for (let i = 0; i < k; i++) if (f === '-z' ? i % 3 === 1 : !balcony(i, k) && i > 0 && i < k - 1)
    for (let j = 0; j < s.n; j++) if (s.stilts || j) for (const [a, d] of [[0.08, 0.86], [2.24, FH - 0.08]]) m.pane(f, f === '+z' ? Z : -Z, -X + i * 3 + 0.08, -X + i * 3 + 2.92, y0 + j * FH + a, y0 + j * FH + d, hue, 0.027);
  for (let j = 0; j < s.n; j++) for (let i = 0; i < k; i++) if (balcony(i, k) && !balcony(i - 1, k) && (s.stilts || j)) {
    let e = i; while (balcony(e + 1, k)) e++;
    m.pane('+z', Z + 1.35, -X + i * 3 + 0.1, -X + (e + 1) * 3 - 0.1, y0 + j * FH + 0.55, y0 + j * FH + 0.9, hue, 0.02);
  }
  for (const u of [-1, 1]) m.pane(u > 0 ? '+x' : '-x', u * X, u * 3.4 - 1.1, u * 3.4 + 1.1, y0 + 0.1, y0 + s.n * FH, hue, 0.045);
  for (let j = 0; j < s.n; j++) for (let i = 0; i < k; i++) if ((i * 3 + j * 5 + key) % 4 === 0) { const u = -X + i * 3 + 0.45, y = y0 + j * FH + 0.25; m.box(u - 0.36, u + 0.36, y, y + 0.55, -Z - 0.36, -Z, 0xdcdcd6, { under: true }); }
}
