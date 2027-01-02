import { P, donkey, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, WARD, bx, castle, hole, house, pot, rock, rockH, scrub, skin, straightWay } from './shared';

/** The church of the ward: three aisles between rows of small columns, its apse to the east (local -Z). */
export function church(b: Builder): void {
  const x = -5.4, z0 = -15.4, z1 = -6.4, y = WARD + 0.06, X = 3.9, n = 1.7, h = 3, H = 5, c = tint(P.rubble, 0.05), open = b.cutaway, t = 0.55, zm = (z0 + z1) / 2, L = z1 - z0;
  b.group({ at: [x, 0, 0] }, () => {
    const M = new Mesh();
    M.box(-X, -X + t, y, y + h, z0, z1).box(X - t, X, y, open ? y + 1 : y + h, z0, z1).box(-X + t, -n, y, y + h, z0, z0 + t).box(n, X - t, y, open ? y + 1 : y + h, z0, z0 + t);
    // the front, with its door, and the walls of the raised middle
    M.box(-X + t, -0.65, y, y + h, z1 - t, z1).box(0.65, X - t, y, y + h, z1 - t, z1).box(-0.65, 0.65, y + 2.3, y + h, z1 - t, z1).box(-n - 0.2, n + 0.2, y + h, y + H, z1 - t, z1).box(-n - 0.2, n + 0.2, y + h, y + H, z0, z0 + t);
    M.box(-n - 0.2, -n + 0.2, y + 2.5, y + H, z0 + t, z1 - t);
    if (!open) M.box(n - 0.2, n + 0.2, y + 2.5, y + H, z0 + t, z1 - t);
    else M.box(n - 0.2, n + 0.2, y + 2.5, y + 2.8, z0 + t, z1 - t);
    M.add(b, c);
    skin(b, -X, X, y, y + h, z1, c, { fill: 0.45, seed: 80, bands: [2.55], bandH: 0.14, gaps: [[-1, 1, 0, y + 2.7]] });
    b.group({ at: [0, 0, zm], rotY: -Math.PI / 2 }, () => { skin(b, -L / 2, L / 2, y, y + h, X, c, { fill: 0.4, seed: 81, bands: [1.2], bandH: 0.14 }); for (const k of [-2.6, 0, 2.6]) hole(b, k, y + 1.5, 0.45, 0.9, X, SHADE, P.brickOrange); });
    if (!open) b.group({ at: [0, 0, zm], rotY: Math.PI / 2 }, () => { skin(b, -L / 2, L / 2, y, y + h, X, c, { fill: 0.4, seed: 82, bands: [1.2], bandH: 0.14 }); for (const k of [-2.6, 0, 2.6]) hole(b, k, y + 1.5, 0.45, 0.9, X, SHADE, P.brickOrange); });
    for (const s of open ? [-1] : [-1, 1]) for (const k of [-2.4, 0, 2.4]) b.group({ at: [s * (n + 0.2), 0, zm + k], rotY: (s * Math.PI) / 2 }, () => hole(b, 0, y + 3.95, 0.5, 0.7, 0, SHADE));
    hole(b, 0, y, 1.3, 2.3, z1 - 0.3, P.oakDark);
    bx(b, -0.95, 0.95, y + 2.3, y + 2.6, z1 - 0.1, z1 + 0.08, P.marble);
    hole(b, 0, y + 3.5, 0.6, 0.9, z1, SHADE, P.brickOrange);
    // the apse
    b.cyl(1.6, 3.1, c, { at: [0, y, z0 + 0.1], segs: 12, ...Q });
    b.cone(1.8, 0.8, P.coppi, { at: [0, y + 3.1, z0 + 0.1], segs: 12, ...Q });
    // roofs
    b.shed(X - n, L, 0.9, P.coppi, { at: [-(X + n) / 2 - 0.05, y + h, zm], high: '+x', ...Q });
    if (!open) {
      b.shed(X - n, L, 0.9, P.coppi, { at: [(X + n) / 2 + 0.05, y + h, zm], high: '-x', ...Q });
      b.tileRoof(n * 2 + 0.4, L, 1, P.coppi, { at: [0, y + H, zm], ridge: 'z', system: 'laconian', detail: 'low', overhang: 0.25, wall: c });
    } else {
      bx(b, -X + t, X - t, y, y + 0.06, z0 + t, z1 - t, tint(P.marble, -0.08));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = z0 + 1.7 + i * 1.95; b.cyl(0.13, 2.1, P.marble, { at: [s * n, y, z], segs: 8, ...Q }); bx(b, s * n - 0.2, s * n + 0.2, y + 2.1, y + 2.5, z - 0.2, z + 0.2, tint(P.marble, -0.04)); }
      bx(b, -0.7, 0.7, y, y + 0.95, z0 + 0.8, z0 + 1.5, P.marble);
      b.light([0, y, z0 + 3], 3, 0xffc070);
    }
    b.beam([0, y + H + (open ? 0 : 0.95), z1 - 0.3], [0, y + H + (open ? 1.1 : 2.05), z1 - 0.3], 0.1, 0.1, P.iron, Q);
    b.beam([-0.32, y + H + (open ? 0.75 : 1.7), z1 - 0.3], [0.32, y + H + (open ? 0.75 : 1.7), z1 - 0.3], 0.1, 0.1, P.iron, Q);
  });
  b.collider(X * 2, L + 1.6, { at: [x, 0, zm - 0.7] });
}

export const themeCastle: BuildingDef = {
  id: 'theme-castle',
  name: 'Castle of the general',
  style: 'Middle Byzantine',
  date: 'about AD 960',
  summary:
    'The empire has the Peloponnese in hand again, and Corinth is the seat of its general, the strategos. The people of this empire called themselves Romans; Byzantine is a later word. ' +
    'The walls of the rock were rebuilt in the late ninth or the tenth century, on Greek footings, in rubble with courses of brick. Two square towers now stand close on each side of the gate, and the right-hand one is the Greek tower with a new top. ' +
    'A grating could be dropped half way along the passage. Behind lie a church, houses and cisterns: a small walled town.',
  materials: ['rubble in lime mortar with brick', 'reused poros blocks', 'old marble columns as lintels', 'curved clay tiles', 'oak'],
  lookFor: [
    { label: 'Gate between towers', note: 'The third gate of Acrocorinth. The passage behind the door is seven metres long.', at: [0, 9.4, 0] },
    { label: 'Columns as a lintel', note: 'Old marble columns lie flat over the door, backed with timber: a lintel for nothing.', at: [0, 7.2, 0.1] },
    { label: 'Blind arch', note: 'A shallow arch over the door that carries nothing. It resembles one on a gate of the land walls of Constantinople.', at: [0, 10.2, -0.3] },
    { label: 'Greek tower', note: 'Grey fitted blocks below, rubble above. The front has stood since the fourth century BC.', at: [5, 8, 1.8] },
    { label: 'Church', note: 'Three aisles divided by rows of small columns. Two such rows still stand opposite the third gate; the rest here is restored. Looked at closely, part of the roof is left off.', at: [-5.4, 9.8, -6.6] },
  ],
  modelledOn:
    'The innermost line of the western defences of Acrocorinth, described by Rhys Carpenter and Antoine Bon (Corinth III.2, 1936) and dated by the Greek Ministry of Culture to the Middle Byzantine period. The left-hand tower there is about 13 metres wide and stands 15 metres high; here it is half as wide.',
  revisions: [
    {
      year: 1147,
      note:
        'In 1147 the fleet of Roger II of Sicily plundered the town, and the garrison is said to have given up the rock without a fight. The walls were probably strengthened afterwards, says the Ministry of Culture. The second line, with a gate beside a square tower, is of the same Middle Byzantine period; its year is not known and it is shown from here on.',
    },
  ],
  build(b) {
    rock(b, { ward: tint(P.rendzinaSoil, 0.02) });
    straightWay(b, tint(P.cobble, 0.05));
    church(b);
    const w = tint(P.rubble, 0.04);
    house(b, 5.6, 4.2, 2.8, [-16.6, WARD, -15], { wall: w, seed: 11, windows: [1.8], door: -0.8 });
    house(b, 4.8, 4, 4.4, [-16.8, WARD, -8.6], { wall: w, seed: 12, windows: [-1.3, 1.3], rotY: Math.PI / 2 });
    house(b, 5, 4, 2.8, [3.2, WARD, -15.4], { wall: w, seed: 13, windows: [1.6], door: -0.6 });
    house(b, 4, 3.4, 2.6, [6.6, WARD, -9.2], { wall: w, seed: 14, rotY: -Math.PI / 2 });
    b.cyl(0.6, 0.75, P.marble, { at: [1.8, WARD, -10.6], segs: 10, ...Q });
    b.cyl(0.42, 0.04, SHADE, { at: [1.8, WARD + 0.75, -10.6], segs: 10, ...Q });
    for (const [x, z] of [[-12.8, -12.8], [-12.2, -13.2], [5.4, -13.1]] as const) pot(b, [x, WARD + 0.05, z], 0.35);
    donkey(b, [-11.4, WARD, -9.4], 0.6, { panniers: true });
    b.collider(5.6, 4.2, { at: [-16.6, 0, -15] });
    b.collider(4, 4.8, { at: [-16.8, 0, -8.6] });
    b.collider(5, 4, { at: [3.2, 0, -15.4] });
    scrub(b, rockH(), [[-12, 10.4], [-7, 15], [8, 13], [11, 10], [-15, 12], [6, 4.4], [14, 15], [18, -9], [14, -14], [19, -15]]);
    castle(b, { second: b.since(1147) ? 'old' : false });
  },
};
