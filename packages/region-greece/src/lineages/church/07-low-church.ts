import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, SOUTH, altar, arch, doorWall, frescoes, lamp, pane, pitch, rect, semantron, wallX, wallZ } from './shared';

const WALL = mix(P.limewash, P.limewashOld, 0.45), STONE = mix(P.rubble, P.porosStone, 0.4);
const HX = 2.6, Z0 = -5.6, Z1 = 6.2, T = 0.75, H = 2.75, HR = 4.05, R = 1.35;

export const lowChurch: BuildingDef = {
  id: 'low-church',
  name: 'Church without a dome',
  style: 'Post-Byzantine vaulted chapel',
  date: 'about 1600',
  summary:
    'Under Ottoman rule Christians kept their churches and their law courts under a bishop, and paid a tax for it. New churches needed leave and were built low, without a dome or a bell to be seen from the street. This one is a single room under a stone vault and one tiled roof, 13 metres long. ' +
    'A wooden board struck with a mallet calls people to prayer. From outside it could be a barn. Inside, the walls are painted.',
  materials: ['rubble and limewash', 'stone vault', 'clay tiles', 'reused marble round the door'],
  modelledOn:
    'Saint John the Theologian in the old forum of Corinth, rebuilt smaller with a barrel vault by 1639, when a traveller saw it, and used until 1935; and the little chapel of Saint Demetrius on Acrocorinth, perhaps of the late 17th century. This one is not a copy of either. The paintings, the tree and the board are assumed.',
  revisions: [
    { year: 1720, note: 'The roof is laid again with new tiles, and a low bench is built along the wall. No dated repair is known: this one is assumed, as the kind of patching such a church had every few generations.' },
  ],
  lookFor: [
    { label: 'One low roof', note: 'Apse, room and porch end lie under roofs no higher than a house. No cross or bell is shown outside.', at: [-1.4, 3.7, 1] },
    { label: 'Wooden board', note: 'The semantron. It is hung from a branch and struck in a rhythm in place of a bell.', at: [-4.2, 1.8, 7.3] },
    { label: 'Slit windows', note: 'Narrow openings without glass. The thick walls carry the push of the vault.', at: [-2.6, 1.8, -2.4] },
    { label: 'Niche over the door', note: 'A small arched niche holds a painted saint, shown here as a field of colour. The chapel on Acrocorinth has one.', at: [0, 3, 6.2] },
    { label: 'Painted room', note: 'Rows of holy figures would cover walls and vault. They are shown as plain fields of colour.', at: [-1.8, 1.9, 0] },
  ],
  build(b) {
    const cut = b.cutaway, newer = b.since(1720), IH = 3.3, iw = HX - T;
    b.box(HX * 2 + 0.3, FL, Z1 - Z0 + 0.3, tint(STONE, -0.03), { at: [0, 0, (Z0 + Z1) / 2], ...Q });
    // side walls: rubble foot, limewash above
    for (const s of [1, -1]) {
      const open = cut && s > 0, x = s * (HX - T / 2), wz = [-2.4, 2.6];
      wallZ(b, rect(Z0, Z1, 0, open ? 0.95 : H), x, T, WALL, open ? [] : wz.map((z) => arch(z, 1.35, 0.26, 0.95)));
      if (!open) for (const z of wz) { pane(b, 0.26, 0.95, P.windowDark, [x + s * 0.2, 1.35, z], s * SOUTH); }
      b.ashlar(Z1 - Z0, 0.75, 0, STONE, { at: [s * HX, 0, (Z0 + Z1) / 2], facing: s * SOUTH, manner: 'rubble', course: 0.3, stones: 60, seed: 4 + s, ...Q });
      if (!open) for (const [z, y, w] of [[-4.2, 1.2, 0.9], [0.6, 0.95, 1.2], [4.6, 1.7, 0.7]]) b.box(0.08, 0.4, w, z > 0 && z < 1 ? P.marble : P.porosStone, { at: [s * (HX + 0.01), y, z], ...Q });
    }
    // ends
    const door = arch(0, FL, 1.05, 2.05);
    wallX(b, [...doorWall(-HX, HX, H, [door]).slice(0, -1), [0, HR], [-HX, H]], Z1 - 0.3, 0.6, WALL);
    wallX(b, [...doorWall(-HX, HX, H, [arch(0, FL, R * 2 - 0.3, 2.6)]).slice(0, -1), [0, HR], [-HX, H]], Z0 + 0.3, 0.6, WALL);
    pane(b, 1.05, 2.05, tint(P.oak, -0.08), [0, FL, Z1 - 0.28]);
    for (const s of [1, -1]) b.box(0.2, 1.5, 0.12, P.marble, { at: [s * 0.64, FL, Z1 + 0.02], ...Q });
    b.box(1.6, 0.2, 0.18, tint(P.marble, -0.04), { at: [0, FL + 2.06, Z1 + 0.03], ...Q });
    pane(b, 0.56, 0.72, tint(P.limewashOld, -0.12), [0, 2.62, Z1 + 0.012]);
    pane(b, 0.42, 0.6, P.egyptianBlue, [0, 2.66, Z1 + 0.03]);
    pane(b, 0.2, 0.42, P.frescoOchre, [0, 2.68, Z1 + 0.045]);
    // apse
    b.lathe([[R - 0.55, FL], [R - 0.55, 2], [R, 2.35], [R, 0]], WALL, { at: [0, 0, Z0], start: SOUTH, sweep: Math.PI, segs: 8, ...Q });
    b.lathe([[R + 0.18, 2.3], [R + 0.18, 2.42], [0.6, 3], [0, 3.1]], P.coppi, { at: [0, 0, Z0], start: SOUTH, sweep: Math.PI, segs: 8, ...Q });
    pane(b, 0.24, 0.8, P.windowDark, [0, 1.2, Z0 - R - 0.02], Math.PI);
    // vault: the north half always, the south half only when closed
    const V = new Array(9).fill(0).map((_, i) => (i / 8) * Math.PI).map((a) => [Math.cos(a) * iw, 1.75 + Math.sin(a) * (IH - 1.75)] as [number, number]);
    const line = cut ? V.slice(4) : V;
    wallX(b, [...line, ...line.map(([x, y]) => [x * 1.09, y + 0.16] as [number, number]).reverse()], (Z0 + Z1) / 2, Z1 - Z0 - 1.2, tint(WALL, -0.02));
    for (const s of [1, -1]) if (!(cut && s > 0)) pitch(b, 'x', s * (HX + 0.28), H - 0.1, 0, HR, Z0 - 0.15, Z1 + 0.18, P.coppi, 0.42);
    b.box(0.22, 0.14, Z1 - Z0 + 0.3, tint(P.coppi, 0.04), { at: [0, HR + 0.12, (Z0 + Z1) / 2], ...Q });
    if (cut) {
      frescoes(b, 10.2, 1.45, [-iw + 0.01, FL + 0.75, 0.3], SOUTH, 11, 1);
      frescoes(b, 1.05, 1.6, [-1.28, FL + 0.4, Z0 + 0.61], 0, 1, 2, 3);
      // the wooden screen before the altar
      const zs = -3.1;
      b.box(iw * 2 - 0.1, 0.85, 0.1, tint(P.oak, -0.05), { at: [0, FL, zs], ...Q });
      b.box(iw * 2 - 0.1, 0.16, 0.14, tint(P.oak, 0.02), { at: [0, FL + 1.95, zs], ...Q });
      for (const x of [-1.7, -0.5, 0.5, 1.7]) b.box(0.1, 1.95, 0.12, tint(P.oak, 0.02), { at: [x, FL, zs], ...Q });
      for (const x of [-1.1, 1.1]) pane(b, 0.8, 0.95, x < 0 ? P.gold : P.frescoOchre, [x, FL + 0.92, zs + 0.03], 0, 0);
      altar(b, 0, -4.6, 1, FL);
      lamp(b, [0, 2.2, -1], 0.9);
      b.loose(() => { b.box(1, 0.45, 0.35, P.oakSilver, { at: [-1.3, FL, 4.6], rotY: SOUTH, ...Q }); });
    }
    // the tree and the board
    b.tree(5.2, { at: [-5.6, 0, 6.4] });
    b.beam([-5.55, 2.6, 6.45], [-3.6, 2.9, 7.6], 0.13, 0.13, P.oakSilver, Q);
    semantron(b, [-4.2, 1.7, 7.25], 0.98, -0.53);
    b.light([0, 0, Z1 + 0.9], 1.8, 0xffc890);
    b.collider(HX * 2, Z1 - Z0 + 1.4, { at: [0, 0, (Z0 + Z1) / 2 - 0.7] });
    if (newer) {
      b.box(0.45, 0.45, 5, tint(WALL, 0.02), { at: [-HX - 0.24, 0, 2.6], ...Q });
      const N = [[-4.6, -1.2], [1.4, 5]];
      for (const [p, q] of N) pitch(b, 'x', -(HX + 0.3), H - 0.06, -0.12, HR + 0.02, p, q, tint(P.coppi, 0.07), 0.42);
    }
  },
};
