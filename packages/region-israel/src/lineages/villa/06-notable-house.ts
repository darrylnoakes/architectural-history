import { P, cisternHead, citrusTree, crossVaultSize, donkey, tint, type BuildingDef } from '@ah/kit';
import { hole, oilLamp, op, paving, rect, rim, slab, wall, type Op, type Rect, type Side } from './shared';

const EXPELLED =
  'In July 1948 Israeli forces took the town, and on the army\'s order most of its Arab inhabitants, this family among them, were expelled eastwards. In 1949 the state let the house, room by room, to immigrant families from Bulgaria and North Africa.';

export const notableHouse: BuildingDef = {
  id: 'notable-house',
  name: 'Ottoman notable’s house',
  style: 'Ottoman, courtyard house of the towns of the plain',
  date: 'about 1790',
  summary:
    'The house of a leading Muslim family that collects taxes, holds land and settles disputes. Rank is told by size, by the gate and by the reception room above it; the shallow domes over the upper rooms are only the ordinary way to roof a room where long timber is dear. ' +
    'Animals, stores and servants keep to vaults on the ground. The family lives above, in separate rooms round an open terrace. The walls are bare stone outside and whitewashed within.',
  materials: ['limestone', 'lime mortar and whitewash', 'stone vaults', 'timber lattice'],
  modelledOn:
    'Large houses in the old towns of Ramla and Lod, noted by travellers and photographed in the nineteenth century, most of them altered or lost since. This is the general type; no single house is copied, and the plan is simplified.',
  influences: ['ottoman-manner'],
  lookFor: [
    { label: 'High gate', note: 'A pointed arch tall enough for a loaded camel, with stone benches on both sides for people waiting to be heard.', at: [0, 3.4, 12.3] },
    { label: 'Reception room (diwan)', note: 'Guests were received over the gate. The projecting window catches the breeze and lets those inside see the street without being seen.', at: [0, 6.6, 12.9] },
    { label: 'Vaulted stable', note: 'Two bays of cross vaults open to the court. The same vaults run on as stores.', at: [-2.6, 2.4, -4.4] },
    { label: 'Low domes', note: 'Each upper room is a single vault that swells a little above the roof. Poor houses had the same.', at: [-7.5, 9.6, -8.2] },
    { label: 'Pointed arcade', note: 'An open hall between two rooms looks down into the court. The family sat here in the hot months.', at: [0, 7.2, -4.4] },
    { label: 'Cistern and bitter orange', note: 'Rain from the roofs is kept under the court. The tree gives shade, scent and fruit for preserves.', at: [2.4, 0.9, 1.8] },
  ],
  revisions: [
    { year: 1880, note: 'Glass comes by sea to Jaffa. The windows are glazed and get green louvred shutters, and kerosene lamps replace oil.' },
    { year: 1950, note: EXPELLED + ' A tin lean-to, a partition and washing on the terrace date from then.' },
    { year: 1998, note: 'From the 1990s some large Ottoman houses in the towns of the country were repaired for public use. This one is shown as an arts centre: the additions cleared away, the stone cleaned, lamps set in the court. It stands for the type of repair, not for a known case.' },
  ],
  build(b) {
    const stone = tint(P.mizziLimestone, b.range(-0.02, 0.02)), dressed = P.melekeLimestone, white = P.limePlasterLevant, roofC = tint(P.limePlasterLevant, -0.05);
    const glazed = b.since(1880), crowded = b.since(1950) && !b.since(1998), restored = b.since(1998);
    const X = 11, Z = 12, cx = 5.2, cf = 5, cb = -4.5;
    const vault = { bays: [4, 1] as [number, number], arch: 'pointed' as const, t: 0.8, roof: 'flat' as const, parapet: 0 };
    const vs = crossVaultSize(5.3, 6.7, 3.9, vault), G = vs.roof, U = 4.0; // G: the terrace; U: the height of a room above
    const lay = { manner: 'block' as const, course: 0.46, stone: 0.95 };

    slab(b, rect(-X + 0.2, X - 0.2, cb - 0.1, Z - 0.2), 0, 0.02, tint(P.nariChalk, -0.06));
    paving(b, rect(-cx, cx, cb, cf), 0.02, tint(P.nariChalk, -0.02), 1.3);

    // ---- the ground floor. Behind: four vaulted bays, the middle two a stable open to the court
    b.crossVault(5.3, 6.7, 3.9, stone, { ...vault, at: [0, 0, -Z + vs.d / 2], manner: 'plain', stones: 0, inside: white, floor: tint(P.nariChalk, -0.05), roofColor: roofC, collide: true,
      sides: { '+z': ['wall', 'open', 'open', 'wall'], '-z': 'wall', '+x': 'wall', '-x': 'wall' } });
    b.ashlar(X * 2, G, 0, stone, { ...lay, stones: 54, at: [0, 0, -Z], facing: '-z', jitter: false, openings: [-6, 6].map((x) => ({ side: '-z' as const, x, sill: 2.4, w: 0.5, h: 0.7 })) });
    const small = (s: Side, p: number): Op => op(s, p, 0.5, 0.7, 2.6, { reveal: 0.25 });
    for (const s of [1, -1] as const) {
      const out: Side = s > 0 ? '+x' : '-x', inn: Side = s > 0 ? '-x' : '+x';
      const r = s > 0 ? rect(cx, X, -Z + vs.d, cf) : rect(-X, -cx, -Z + vs.d, cf);
      wall(b, r, 0, G, stone, { ...lay, stones: 34, only: [out], ops: [small(out, -2), small(out, 2.6), op(inn, s > 0 ? -1.6 : 3.2, 1.1, 2.2, 0, { shape: 'segmental', reveal: 0.3 }), op(inn, 1.0, 0.6, 0.8, 1.8, { reveal: 0.25 })] });
      const f = s > 0 ? rect(2.0, X, cf, Z) : rect(-X, -2.0, cf, Z);
      wall(b, f, 0, G, stone, { ...lay, stones: 44, only: ['+z', out], ops: [small('+z', s * 4.6), small('+z', s * 8.4), small(out, 8.4), op('-z', s * 3.6, 1.0, 2.1, 0, { shape: 'segmental', reveal: 0.3 })] });
      b.ashlar(vs.d, G, 0, stone, { ...lay, stones: 16, at: [s * X, 0, -Z + vs.d / 2], facing: out, jitter: false });
    }
    // the passage under the diwan, and the gate
    slab(b, rect(-2, 2, cf, Z), G - 0.45, 0.45, white);
    slab(b, rect(-2, 2, cf, Z + 0.4), 0, 0.08, tint(P.nariChalk, -0.04));
    b.archway(4.0, G - 0.45, white, { at: [0, 0, cf + 0.2], t: 0.4, shape: 'pointed', open: 2.8, openH: 3.5 });
    b.archway(5.0, G + 0.25, dressed, { at: [0, 0, Z - 0.05], t: 0.7, shape: 'pointed', open: 3.0, openH: 4.0, surround: tint(dressed, 0.03), surround2: tint(stone, -0.12), frame: tint(dressed, 0.03) });
    b.sym((s) => { b.box(0.8, 0.55, 1.1, dressed, { at: [s * 1.9, 0, Z + 0.75], jitter: false }); b.box(0.12, 3.2, 1.3, P.oakDark, { at: [s * 1.62, 0.08, Z - 1.1], jitter: false }); });
    b.collider(1.0, 0.7, { at: [-2, 0, Z] }).collider(1.0, 0.7, { at: [2, 0, Z] });

    // ---- the terrace over all, with its walls
    const top = (r: Rect) => { slab(b, r, G, 0.05, roofC); };
    top(rect(-X, X, -Z, cb)); top(rect(-X, -cx, cb, cf)); top(rect(cx, X, cb, cf)); top(rect(-X, X, cf, Z));
    const y = G + 0.05, par = 1.15;
    slab(b, rect(-X, -4.6, Z - 0.35, Z), y, par, stone); slab(b, rect(4.6, X, Z - 0.35, Z), y, par, stone);
    slab(b, rect(-X, -X + 0.35, cb, Z - 0.35), y, par, stone); slab(b, rect(X - 0.35, X, cf - 0.6, Z - 0.35), y, par, stone);
    // round the court, with a gap where the stair comes up
    slab(b, rect(-cx - 0.25, -cx, -1.4, cf + 0.25), y, 0.8, white); slab(b, rect(-cx - 0.25, -cx, cb, -2.6), y, 0.8, white);
    slab(b, rect(-cx, -4.4, cf, cf + 0.25), y, 0.8, white); slab(b, rect(4.4, cx, cf, cf + 0.25), y, 0.8, white);
    slab(b, rect(-3.6, 3.6, cb - 0.25, cb), y, 0.12, dressed);
    b.stairs(1.05, G + 0.05, 5.6, 17, dressed, { at: [-cx + 0.54, 0.02, 1.4] });
    b.box(1.05, 0.2, 1.2, dressed, { at: [-cx + 0.54, G - 0.15, -2.0], jitter: false });
    b.collider(1.05, 5.6, { at: [-cx + 0.54, 0, 1.4] });

    // ---- the rooms above: each a box of stone under a low dome
    const shut = P.doorGreenLevant;
    const pane = (s: Side, p: number, face: number, w = 0.95, h = 1.7, sill = 0.9) => {
      const at: [number, number, number] = s.endsWith('z') ? [p, y + sill, face] : [face, y + sill, p];
      b.window(w, h, { at, facing: s, frame: glazed ? P.limePlasterLevant : P.cedarBeam, bars: glazed ? [2, 2] : [1, 2] });
      if (glazed) for (const q of [1, -1]) { const d = q * (w / 2 + 0.26); b.panel(0.46, h - 0.06, shut, { at: s.endsWith('z') ? [p + d, at[1] + 0.03, face] : [face, at[1] + 0.03, p + d], facing: s, depth: 0.07 }); }
    };
    const room = (r: Rect, h: number, dome: number, ops: Op[], stones: number, only: Side[]) => {
      wall(b, r, y, h, stone, { ...lay, stones, only, ops });
      const m: [number, number] = [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
      slab(b, r, y + h, 0.12, roofC);
      rim(b, r, y + h + 0.12, 0.28, 0.3, stone);
      const e = Math.min(r.x1 - r.x0, r.z1 - r.z0) / 2 - 0.4;
      if (dome) b.dome(e, roofC, { at: [m[0], y + h + 0.06, m[1]], squash: dome, segs: 12 });
    };
    const door = (s: Side, p: number) => op(s, p, 1.0, 2.1, 0, { shape: 'segmental', reveal: 0.3, color: P.oakDark });
    room(rect(-X, -3.6, -Z, cb), U, 0.32, [door('+z', -8.6)], 54, ['-z', '-x', '+z']);
    room(rect(3.6, X, -Z, cb), U, 0.32, [], 44, ['-z', '+x']);
    room(rect(cx, X, cb, cf - 0.6), U - 0.35, 0.32, [door('+z', 7.2)], 34, ['+x', '+z']);
    for (const p of [-8.8, -5.6, 5.6, 8.8]) pane('-z', p, -Z);
    pane('-x', -8.2, -X); pane('+x', -8.2, X); pane('+x', -1.8, X); pane('+x', 1.8, X);
    pane('-x', -2.0, cx); pane('-x', 1.6, cx); pane('+z', -5.4, cb);
    // the open hall between two of them
    b.arcade(7.2, U - 0.3, 3, dressed, { at: [0, y, cb - 0.3], shape: 'pointed', t: 0.45, pier: 0.42, openH: 3.0, surround: tint(dressed, 0.03) });
    slab(b, rect(-3.6, 3.6, -Z + 0.04, cb - 0.05), y + U - 0.3, 0.3, roofC);
    wall(b, rect(-3.6, 3.6, -Z + 0.04, -Z + 0.6), y, U - 0.3, stone, { ...lay, stones: 24, only: ['-z'], ops: [-1.6, 1.6].map((p) => op('-z', p, 0.8, 1.2, 1.3, { shape: 'segmental', reveal: 0.25 })) });
    b.panel(7.2, U - 0.3, white, { at: [0, y, -Z + 0.6], depth: 0.03 });
    rim(b, rect(-3.6, 3.6, -Z + 0.04, cb - 0.05), y + U, 0.25, 0.3, stone, ['-x', '+x']);
    // the diwan over the gate, a little higher than the rest
    const D = rect(-4.4, 4.4, cf, Z);
    room(D, U + 0.35, 0.3, [door('-z', 0)], 48, ['+z', '+x', '-x']);
    b.mashrabiya(2.7, 2.3, 0.85, P.oakDark, { at: [0, y + 0.7, Z], pattern: 'diagonal', cell: 0.42 });
    b.sym((s) => { pane('+z', s * 3.0, Z, 0.95, 1.8, 0.8); pane(s > 0 ? '+x' : '-x', 8.6, s * 4.4, 0.95, 1.7, 0.9); });
    b.box(9.0, 0.16, 0.14, dressed, { at: [0, y - 0.06, Z + 0.06], jitter: false });

    // ---- the court
    cisternHead(b, [2.4, 0.08, 1.8], 0, { r: 0.45, h: 0.75, color: dressed });
    slab(b, rect(0.0, 1.4, -1.9, -0.5), 0.08, 0.22, dressed);
    citrusTree(b, 4.2, [0.7, 0.25, -1.2], { fruit: true, seed: 4 });
    for (let i = 0; i < 3; i++) b.box(0.5, 0.42, 0.5, tint(P.mudBrickCanaan, 0.02), { at: [4.7, 0.08, -3.6 + i * 0.75], jitter: false });
    if (!b.since(1950)) {
      donkey(b, [-2.4, 0.08, -7.4], 0.4);
      donkey(b, [2.6, 0.08, -7.6], -0.3, { panniers: true });
      slab(b, rect(-4.9, -0.8, -11.0, -10.3), 0.05, 0.75, dressed);
    }

    // ---- light at night
    const glow = (at: [number, number, number], r: number) => (b.since(1920) ? (b.box(0.16, 0.2, 0.16, P.windowLit, { at, jitter: false }), b.light([at[0], 0.05, at[2]], r)) : oilLamp(b, at, r));
    glow([0.9, 3.9, cf - 0.15], 2.6);
    glow([-1.95, 2.6, Z + 0.45], 2.4);

    // ---- immigrant families, one to a room
    if (crowded) {
      const tin = 0x9a9c98, block = 0xb9b4a8;
      b.shed(3.2, 2.6, 0.5, tin, { at: [-8.9, y + 2.2, 2.4], high: '-x', jitter: false });
      wall(b, rect(-10.5, -7.3, 1.1, 3.7), y, 2.2, block, { ops: [op('+x', 2.4, 0.8, 1.9, 0), op('-x', 2.4, 0.6, 0.6, 1.2)] });
      slab(b, rect(6.6, 6.8, cf - 0.6, Z - 0.4), y, 2.0, block);
      b.shed(3.0, 1.8, 0.35, tin, { at: [3.5, 2.5, 4.0], high: '+z', jitter: false });
      slab(b, rect(2.0, 4.9, 3.15, 3.27), 0.08, 2.4, block);
      b.panel(0.8, 1.9, 0x6d8796, { at: [3.2, 0.1, 3.15], facing: '-z' });
      const line = (a: [number, number, number], c: [number, number, number], n: number) => {
        b.beam(a, c, 0.03, 0.03, P.iron);
        for (let i = 0; i < n; i++) { const u = (i + 0.7) / (n + 0.4), h = b.range(0.55, 0.95); b.box(0.02 + Math.abs(c[0] - a[0]) / (n + 2), h, 0.02 + Math.abs(c[2] - a[2]) / (n + 2), b.pick([0xf2efe6, 0x8fa9bf, 0xd8c08a, 0xb96f5c]), { at: [a[0] + (c[0] - a[0]) * u, a[1] - h, a[2] + (c[2] - a[2]) * u], jitter: false }); }
      };
      for (const z of [cf + 1.2, 11]) for (const x of [-10.2, -5.0]) b.box(0.09, 2.2, 0.09, P.iron, { at: [x, y, z], jitter: false });
      line([-10.2, y + 2.15, cf + 1.2], [-5.0, y + 2.15, cf + 1.2], 6);
      line([-10.2, y + 2.15, 11], [-5.0, y + 2.15, 11], 6);
      b.lathe([[0.55, 0], [0.55, 1.1], [0, 1.2]], tin, { at: [2.4, y + U, -8.5], segs: 9 });
    }
    // ---- an arts centre
    if (restored) {
      b.sym((s) => { b.box(0.9, 1.9, 0.06, b.pick([0x9c4a3c, 0x3f6e78]), { at: [s * 3.4, 1.3, Z + 0.06], jitter: false }); });
      b.box(1.5, 0.9, 0.08, 0x44525a, { at: [-4.7, 1.0, Z + 0.1], jitter: false });
      for (const x of [-1.6, 3.6]) { b.lathe([[0.4, 0], [0.4, 0.05], [0, 0.06]], 0x44525a, { at: [x, 0.75, 3.6], segs: 9 }); b.box(0.08, 0.7, 0.08, 0x44525a, { at: [x, 0.08, 3.6], jitter: false }); for (const q of [-0.8, 0.8]) b.box(0.4, 0.45, 0.4, 0x9c4a3c, { at: [x + q, 0.08, 3.6], jitter: false }); }
      for (const [x, z] of [[-3.6, 0], [4.6, 0], [-3.4, 4.4]] as const) { b.box(0.14, 0.7, 0.14, P.iron, { at: [x, 0.08, z], jitter: false }); b.box(0.16, 0.14, 0.16, P.windowLit, { at: [x, 0.78, z], jitter: false }); b.light([x, 0.08, z], 2.2); }
      for (const z of [-1.4, 1.2, 3.8]) b.box(0.06, 1.0, 0.06, P.iron, { at: [-4.2, y, z > 3 ? 4.9 : z], jitter: false });
    }
  },
};
