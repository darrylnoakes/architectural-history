import { P, mix, tent, tinHut, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, lampPost, washing, type Batch } from './shared';

/*
 * Stands alone, 60 x 44. Three rows of six dwellings run along x, tents in front, canvas huts behind
 * them, tin huts behind those; the two wooden huts and the clinic stand at the right, the privies
 * along the back and the tap in the middle.
 */
const COL = [-25.2, -18.4, -11.6, -4.8, 2.0, 8.8];
const ROW = { tents: 12.6, canvas: 2.4, tin: -7.8 };
/** The huts still there after 1956, by column. */
const STAY = { tents: [0, 2, 5], canvas: [1], tin: [0, 3, 4] };

export const transitCamp: BuildingDef = {
  id: 'transit-camp',
  name: 'Transit camp (ma’abara)',
  style: 'Emergency housing of the new state',
  date: '1950 to about 1960',
  summary:
    'In its first three and a half years the State of Israel took in about 700,000 people, more than it had Jewish inhabitants at the start. From May 1950 they were sent to transit camps at the edge of towns that might give them work: at the end of 1951 about 227,000 people lived in some 125 of them. ' +
    'A family had one tent or one hut, of canvas, tin or planks, whatever could be bought that month. Water came from a tap shared by many families, and the privies were at the end of the row. ' +
    'Those who lived in these tents had come from Iraq, Romania, Yemen and Morocco, many having left their homes and property behind. Some waited a year or two for a flat, others much longer. ' +
    'The camp stands on bare ground outside a town whose own Arab inhabitants had mostly been expelled in July 1948; the houses they left were already full of immigrants.',
  materials: ['canvas', 'timber frames', 'corrugated sheet', 'boards from northern Europe', 'later asbestos cement'],
  lookFor: [
    { label: 'Ridge tents', note: 'Army canvas on two poles. In the wet winter of 1951 to 1952 many were flooded or blown down.', at: [-11.6, 2.4, 12.6] },
    { label: 'Canvas huts', note: 'Cloth stretched over a frame of laths on a concrete floor: drier than a tent, but as hot in August and as cold in January.', at: [-4.8, 2.9, 2.4] },
    { label: 'Tin huts', note: 'Corrugated sheet on a light frame. One room, of 10 to 15 square metres, for a family of whatever size.', at: [-18.4, 3.0, -7.8] },
    { label: 'The tap', note: 'One tap on a post in a puddle, with tins and jerrycans in line. Fetching water took part of every day.', at: [15.2, 1.2, 7.3] },
    { label: '“Swedish” huts', note: 'Wooden houses sent in sections from northern Europe. They were called Swedish, though most came from Finland.', at: [23.4, 4.45, 3.6] },
    { label: 'Privies', note: 'Rows of plank or tin closets over pits, shared and unlit.', at: [-12, 2.1, -18.6] },
  ],
  modelledOn: 'Generic, after photographs and government reports of the camps of the early 1950s. The numbers of huts are far smaller than in life: a camp held from a few hundred to several thousand families.',
  influences: ['hut-imports'],
  revisions: [
    { year: 1952, note: 'The tents have been replaced by huts of asbestos-cement sheet with small porches, and people have dug vegetable plots beside them.' },
    { year: 1956, note: 'Half the huts have gone. Families move out as their flats are finished, usually those with work and few children first. Concrete floors mark where they lived.' },
  ],
  build(b) {
    const y52 = b.since(1952), y56 = b.since(1956);
    const soil = P.hamraSoil, plank = 0x9a8464;
    batch(b, (m) => {
      m.floor(-30, 30, -22, 22, 0.03, mix(soil, P.rendzinaSoil, 0.45));
      m.floor(-28.6, 28.6, 5.9, 9.1, 0.045, mix(soil, P.rendzinaSoil, 0.7));
      for (const z of [18.2, 20.0]) m.floor(-30, 30, z - 0.22, z + 0.22, 0.05, mix(soil, P.rendzinaSoil, 0.8)); // the track lorries came by
      // duckboards: two long ones between the rows, one across to the privies
      const boards = (x0: number, x1: number, z: number) => { const n = Math.round((x1 - x0) / 0.95); for (let i = 0; i < n; i++) m.box(x0 + (i * (x1 - x0)) / n, x0 + ((i + 0.62) * (x1 - x0)) / n, 0, 0.1, z - 0.5, z + 0.5, tint(plank, (i % 3) * 0.02 - 0.02)); };
      boards(-28, 13, 7.5);
      boards(-28, 13, -2.6);
      for (let i = 0; i < 24; i++) m.box(12.9, 13.9, 0, 0.1, -17.2 + i * 1.02, -16.6 + i * 1.02, tint(plank, (i % 3) * 0.02 - 0.02));
      // the tap: a post, a pipe, a puddle, tins waiting
      const [tx, tz] = [15.2, 7.0];
      m.turn([[1.7, 0.055], [0, 0.06]], 9, tx + 0.3, 0, tz + 0.5, tint(mix(soil, P.rendzinaSoil, 0.45), -0.13));
      m.turn([[0.85, 0.07], [0, 0.075]], 7, tx + 0.5, 0, tz + 0.7, 0x8f8c7c);
      m.box(tx - 0.09, tx + 0.09, 0, 1.25, tz - 0.09, tz + 0.09, P.concrete);
      m.rod([tx, 1.05, tz], [tx, 1.05, tz + 0.4], 0.09, P.iron);
      m.rod([tx, 1.05, tz + 0.38], [tx, 0.85, tz + 0.4], 0.09, P.iron);
      m.loose(() => { for (let i = 0; i < 9; i++) m.box(tx + 0.7 + i * 0.62, tx + 1.0 + i * 0.62, 0.05, 0.45 + (i % 3) * 0.05, tz + 0.5 + (i % 2) * 0.15, tz + 0.72 + (i % 2) * 0.15, [0x5d6348, P.tinSheet, 0x5d6348, 0x7d6a48][i % 4]); });
      // privies along the back
      for (let i = 0; i < 8; i++) {
        const x = -20 + i * 1.9, c = i % 3 === 1 ? P.tinSheet : tint(plank, (i % 2) * 0.03);
        m.box(x - 0.6, x + 0.6, 0, 1.95, -19.8, -18.6, c, { top: false });
        m.slope(x - 0.7, x + 0.7, -19.95, 2.0, -18.4, 2.2, tint(P.tinSheet, -0.03));
        m.pane('+z', -18.6, x - 0.35, x + 0.35, 0.05, 1.75, tint(0x7a6a50, (i % 3) * 0.03), 0.03);
      }
      // a rubbish drum or two, and the only lamp
      m.loose(() => { for (const [x, z] of [[14.8, -4], [-28.6, 7.9]]) m.turn([[0.3, 0], [0.3, 0.85], [0, 0.8]], 7, x, 0.03, z, 0x6d5a4a); });
      lampPost(b, m, 15.4, 9.6, 5.6, 8);
      for (const [x0, x1] of [[15.4, 29]]) { m.rod([x1, 0, 9.6], [x1, 5.6, 9.6], 0.16, 0x7a624a); m.wire([x0, 5.5, 9.6], [x1, 5.5, 9.6], 0.5); }
      // two wooden huts from the north, on short posts
      for (const [i, z] of [3.6, -5.6].entries()) wooden(m, 23.4, z, 4.5, 2.9, i ? 0x9c8a62 : 0x8c6a52);
      // the clinic: a long white hut with a red-painted door and a flag cloth
      const [cx, cz] = [21.4, -15.6];
      m.box(cx - 5, cx + 5, 0, 2.6, cz - 2.6, cz + 2.6, P.whitewash, { top: false });
      m.roof(cx - 5, cx + 5, cz - 2.6, cz + 2.6, 2.6, 1.1, P.asbestosSheet, { ov: 0.3, wall: P.whitewash });
      m.pane('+z', cz + 2.6, cx - 0.5, cx + 0.5, 0.1, 2.1, 0xa5483c, 0.04);
      for (const u of [-3.6, -1.9, 1.9, 3.6]) for (const f of ['+z', '-z'] as const) m.pane(f, f === '+z' ? cz + 2.6 : cz - 2.6, cx + u - 0.45, cx + u + 0.45, 1.1, 1.95, P.windowDark, 0.04);
      m.box(cx - 1.4, cx + 1.4, 0, 0.12, cz + 2.6, cz + 3.8, P.concrete);
    });
    // what is left when a hut has been taken away: its floor
    const pad = (m: Batch, x: number, z: number) => { m.floor(x - 1.9, x + 1.9, z - 2.3, z + 2.3, 0.07, tint(P.concrete, -0.03)); m.floor(x - 1.2, x + 0.3, z - 1.6, z - 0.2, 0.085, tint(P.concrete, -0.09)); };
    COL.forEach((x, i) => {
      const z = ROW.tents + ((i * 7) % 3) * 0.25;
      if (!y52) { tent(b, [x, 0.03, z], Math.PI, { kind: 'ridge', w: 3.8, d: 4.6, h: 2.4, color: tint(P.khakiCanvas, ((i * 5) % 4) * 0.02 - 0.03) }); batch(b, (m) => goods(m, x + 2.3, z - 3.0, i)); return; }
      batch(b, (m) => {
        if (y56 && !STAY.tents.includes(i)) { pad(m, x, ROW.tents); return; }
        asbestos(m, x, ROW.tents, i);
      });
    });
    COL.forEach((x, i) => batch(b, (m) => { if (y56 && !STAY.canvas.includes(i)) pad(m, x, ROW.canvas); else { canvasHut(m, x, ROW.canvas, i); goods(m, x + 2.3, ROW.canvas + 2.9, i + 2); } }));
    COL.forEach((x, i) => {
      if (y56 && !STAY.tin.includes(i)) { batch(b, (m) => pad(m, x, ROW.tin)); return; }
      tinHut(b, [x, 0.03, ROW.tin], 0, { roof: 'pitched', color: tint(P.tinSheet, (i % 3) * 0.025 - 0.03), door: [0x6d7a5c, 0x5f7890, 0x8a5f48][i % 3] });
    });
    batch(b, (m) => {
      const line = (x0: number, x1: number, z: number, k: number) => { m.loose(() => { for (const x of [x0, x1]) m.box(x - 0.05, x + 0.05, 0, 1.95, z - 0.05, z + 0.05, plank); washing(m, [x0, 1.9, z], [x1, 1.9, z], 6, k, 0.75); }); };

      line(-24.4, -19.4, -12.2, 1);
      line(1.6, 6.8, -12.2, 4);
      line(19.6, 26.0, 8.0, 2);
    });
    if (!y52) b.light([-11.6, 0, 8.6], 1.8, 0xffb060);
    // colliders: every dwelling, whatever it is made of
    for (const x of COL) for (const z of [ROW.tents, ROW.canvas, ROW.tin]) {
      const i = COL.indexOf(x), stay = z === ROW.tents ? STAY.tents : z === ROW.canvas ? STAY.canvas : STAY.tin;
      if (!y56 || stay.includes(i)) b.collider(3.7, 4.7, { at: [x, 0, z] });
    }
    for (const z of [3.6, -5.6]) b.collider(9, 5.8, { at: [23.4, 0, z] });
    b.collider(10, 5.2, { at: [21.4, 0, -15.6] });
    b.collider(14.6, 1.3, { at: [-13.35, 0, -19.2] });
  },
};

/** A hut of planks on posts, with a pitched roof and a porch. */
function wooden(m: Batch, x: number, z: number, X: number, Z: number, c: number): void {
  for (const u of [-X + 0.2, 0, X - 0.2]) m.box(x + u - 0.15, x + u + 0.15, 0, 0.45, z - Z + 0.1, z + Z - 0.1, P.concrete);
  m.box(x - X, x + X, 0.4, 3.0, z - Z, z + Z, c, { top: false, under: true });
  for (const f of ['+z', '-z'] as const) for (let i = 1; i < 6; i++) m.pane(f, f === '+z' ? z + Z : z - Z, x - X, x + X, 0.4 + i * 0.43, 0.45 + i * 0.43, tint(c, -0.07), 0.02);
  m.roof(x - X, x + X, z - Z, z + Z, 3.0, 1.35, 0x6f5a50, { ov: 0.45, verge: 0.35, wall: tint(c, 0.02) });
  for (const u of [-3, 2.9]) for (const f of ['+z', '-z'] as const) { const p = f === '+z' ? z + Z : z - Z; m.pane(f, p, x + u - 0.75, x + u + 0.75, 1.15, 2.4, P.whitewash, 0.04); m.pane(f, p, x + u - 0.62, x + u + 0.62, 1.28, 2.28, P.windowDark, 0.055); }
  m.pane('+z', z + Z, x - 0.48, x + 0.48, 0.45, 2.45, 0x5f7462, 0.05);
  m.box(x - 1.0, x + 1.0, 0, 0.4, z + Z, z + Z + 1.0, 0x8d7657);
  m.box(x - 0.7, x + 0.7, 0, 0.2, z + Z + 1.0, z + Z + 1.35, 0x8d7657);
}

/** Canvas on a frame of laths, the frame showing at the corners and round the door. */
function canvasHut(m: Batch, x: number, z: number, i: number): void {
  const c = tint(mix(P.khakiCanvas, P.limePlasterLevant, 0.45), ((i * 3) % 4) * 0.015 - 0.02), lath = 0x7d654a, X = 1.85, Z = 2.3, h = 2.1;
  m.floor(x - 2.1, x + 2.1, z - 2.5, z + 2.9, 0.08, P.concrete);
  m.loose(() => {
    m.box(x - X, x + X, 0.08, h, z - Z, z + Z, c, { top: false });
    m.at(x, 0, z, () => m.roof(-Z, Z, -X, X, h, 0.85, tint(c, 0.03), { ov: 0.15, verge: 0.12, wall: c }), Math.PI / 2);
    for (const s of [-1, 1]) for (const u of [-1, 0, 1]) m.pane(s > 0 ? '+x' : '-x', x + s * X, z + u * (Z - 0.05) - 0.05, z + u * (Z - 0.05) + 0.05, 0.08, h, lath, 0.03);
    for (const s of [-1, 1]) for (const f of ['+z', '-z'] as const) m.pane(f, f === '+z' ? z + Z : z - Z, x + s * (X - 0.05) - 0.05, x + s * (X - 0.05) + 0.05, 0.08, h, lath, 0.03);
    m.pane('+z', z + Z, x - 0.5, x + 0.5, 0.08, 1.95, lath, 0.03);
    m.pane('+z', z + Z, x - 0.42, x + (i % 2 ? 0.42 : 0.05), 0.08, 1.87, SHADE, 0.045);
    if (i % 2 === 0) m.pane('+z', z + Z, x + 0.05, x + 0.42, 0.08, 1.87, tint(c, -0.06), 0.05);
    m.pane('+x', x + X, z - 1.4, z - 0.7, 1.1, 1.65, P.windowDark, 0.03);
  });
}

/** A hut of asbestos-cement sheet with a porch, and its vegetable plot. It faces the path at -z. */
function asbestos(m: Batch, x: number, z: number, i: number): void {
  const c = tint(P.asbestosSheet, 0.07 + (i % 3) * 0.015), X = 2.2, Z = 2.4, h = 2.35;
  m.floor(x - 2.4, x + 2.4, z - 4.1, z + 2.6, 0.07, P.concrete);
  m.box(x - X, x + X, 0.07, h, z - Z, z + Z, c, { top: false });
  m.roof(x - X, x + X, z - Z, z + Z, h, 0.75, P.asbestosSheet, { ov: 0.25, verge: 0.2, wall: c });
  for (const s of [-1, 1]) m.box(x + s * 1.8 - 0.05, x + s * 1.8 + 0.05, 0.07, 2.0, z - 4.0, z - 3.9, 0x8d7657);
  m.slope(x - 2.0, x + 2.0, z - Z, 2.25, z - 4.1, 1.98, P.asbestosSheet, 0.05);
  for (const u of [-1.1, 0, 1.1]) m.pane('+z', z + Z, x + u - 0.03, x + u + 0.03, 0.07, h, tint(c, -0.09), 0.02);
  m.pane('-z', z - Z, x - 0.45, x + 0.45, 0.07, 2.0, [0x5f7890, 0x6d7a5c, 0x8a5f48][i % 3], 0.03);
  m.pane('-z', z - Z, x + 0.95, x + 1.75, 1.05, 1.8, P.windowDark, 0.03);
  m.pane('+z', z + Z, x - 1.0, x - 0.2, 1.05, 1.8, P.windowDark, 0.03);
  m.lasting(() => { for (let k = 0; k < 4; k++) m.box(x - 2.2, x + 2.2, 0, 0.2 + (k % 2) * 0.12, z + 3.3 + k * 1.0, z + 3.75 + k * 1.0, [0x6f8f45, 0x8aa04e, 0x5c8046][(k + i) % 3]); });
}

/** What stands outside a door: a suitcase or crate, a primus tin, a basin. */
function goods(m: Batch, x: number, z: number, i: number): void {
  return m.loose(() => {
    m.box(x - 0.35, x + 0.35, 0.03, 0.5, z - 0.25, z + 0.25, [0x8a6a48, 0x6a4a3a, 0x9a8464][i % 3]);
    if (i % 2) m.turn([[0.22, 0], [0.34, 0.24], [0, 0.18]], 7, x + 0.1, 0.5, z, P.tinSheet);
    else m.box(x + 0.5, x + 0.72, 0.03, 0.42, z - 0.1, z + 0.12, P.tinSheet);
  });
}
