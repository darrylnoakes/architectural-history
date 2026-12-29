import { P, mix, sheep, tint, waterJars, type BuildingDef } from '@ah/kit';
import { flame, hash } from './shared';

export const broadRoomTemple: BuildingDef = {
  id: 'broad-room-temple',
  name: 'Broad-room temple',
  style: 'Early Bronze Age II to III',
  date: 'about 2900 BC',
  summary:
    'When villages drew together into walled towns, one building grew larger than the houses. It has their plan, a room wider than it is deep and entered in the long side, but it is longer, higher and stands in a court of its own. ' +
    'Such buildings have been excavated at Arad, by Ruth Amiran, and at Megiddo and Ai. None is known at Gezer. ' +
    'No writing survives from these towns. That the buildings were temples is inferred from their plan, from the altar and basin in the court and from the few household things found in them. Which gods were worshipped is not known.',
  materials: ['field stone', 'sun-dried mud brick', 'limewash', 'timber posts, brush and mud roof', 'lime plaster'],
  modelledOn:
    'Generic, after the twin temples at Arad (excavated by Ruth Amiran from 1962) and those at Megiddo and Ai. Only wall footings, floors and benches survive: the height of the walls and the roof are worked out. The wall round the court and the round altar are chosen from different sites.',
  lookFor: [
    { label: 'Door in the long side', note: 'A broad room is entered in the middle of its long wall. The houses of the time are built in the same way, at about half the size.', at: [0, 2.35, -4.35] },
    { label: 'Altar', note: 'A round platform of field stones, two metres across, open to the sky. A stone altar stood in the court of one temple at Arad; one at Megiddo was round and eight metres wide.', at: [-3.6, 1.2, 2.6] },
    { label: 'Plastered basin', note: 'A shallow basin lay beside the altar at Arad. Washing is the usual explanation, and it is a guess.', at: [0.2, 0.4, 3.6] },
    { label: 'Line of posts', note: 'Beams were short, so three wooden posts on flat stones carry the middle of the roof.', at: [3.3, 3.0, -7.8] },
    { label: 'Platform and bench', note: 'A low platform faces the door, and a bench for offerings runs along the back wall. What stood on the platform is not known.', at: [0, 0.75, -9.9] },
  ],
  build(b) {
    const stone = P.fieldStone, lime = mix(P.limePlasterLevant, P.mudPlasterLevant, b.range(0.15, 0.3)), mud = tint(P.mudPlasterLevant, 0.01), q = { jitter: false as const };
    const z1 = -4.6, z0 = -11, t = 0.7, X = 7.2, H = 4.3; // the broad room: 13 by 5 m inside
    const zf = 9.4, C = 10; // the court: 20 by 14 m
    // ---- floors: beaten earth in the court, lime plaster in the room
    b.box(C * 2 - 0.4, 0.06, zf - z1, tint(P.rendzinaSoil, 0.01), { at: [0, 0, (zf + z1) / 2 - 0.1], ...q });
    b.box(X * 2 - t, 0.08, z1 - z0 - t, tint(lime, -0.05), { at: [0, 0, (z0 + z1) / 2], ...q });
    // ---- the room
    const wall = { manner: 'rubble' as const, upper: { from: 0.9, color: lime }, course: 0.34, ...q };
    b.ashlar(X * 2, H, t, stone, { at: [0, 0, z1 - t / 2], ...wall, stones: 90, only: ['+z'], openings: [{ w: 1.35, h: 2.1, through: true }], seed: 3 });
    b.ashlar(X * 2, H, t, stone, { at: [0, 0, z0 + t / 2], ...wall, stones: 90, only: ['-z'], seed: 4 });
    b.sym((s) => b.ashlar(t, H, z1 - z0 - t * 2, stone, { at: [s * (X - t / 2), 0, (z0 + z1) / 2], ...wall, stones: 45, only: [s > 0 ? '+x' : '-x'], openings: [{ side: s > 0 ? '+x' : '-x', sill: 3.2, w: 0.4, h: 0.45, reveal: 0.3, color: tint(mud, -0.4) }], seed: 5 + s }));
    // the timber frame of the door, a stone sill and the leaf standing open
    b.box(2.1, 0.2, t + 0.1, P.cedarBeam, { at: [0, 2.1, z1 - t / 2], ...q });
    b.box(1.6, 0.1, t + 0.5, tint(stone, 0.04), { at: [0, 0.03, z1 - t / 2 + 0.15], ...q });
    b.box(1.25, 1.95, 0.07, P.cedarBeam, { at: [-0.72, 0.12, z1 - t - 0.6], rotY: 1.4, ...q });
    // ---- inside: a bench along the back and the ends, the platform, three posts on flat stones, bowls
    b.box(X * 2 - t * 2, 0.36, 0.5, lime, { at: [0, 0.05, z0 + t + 0.25], ...q });
    b.sym((s) => b.box(0.5, 0.36, 3.6, lime, { at: [s * (X - t - 0.25), 0.05, z0 + t + 2.3], ...q }));
    b.box(2.2, 0.55, 1.3, tint(lime, 0.02), { at: [0, 0.05, z0 + t + 0.65], ...q });
    for (const x of [-3.3, 0, 3.3]) {
      b.box(0.62, 0.14, 0.56, stone, { at: [x, 0.05, -7.8], rotY: x, ...q });
      b.cyl(0.14, H - 0.5, P.cedarBeam, { at: [x, 0.18, -7.8], rTop: 0.12, segs: 7, ...q });
    }
    for (let i = 0; i < 5; i++) b.cyl(0.09, 0.12, P.terracotta, { at: [-5.2 + i * 0.75 + (i > 2 ? 5.2 : 0), 0.41, z0 + t + 0.25], rTop: 0.17, segs: 7, ...q });
    b.box(X * 2 - t * 2, 0.22, 0.26, P.cedarBeam, { at: [0, H - 0.34, -7.8], ...q });
    // ---- the roof of beams, brush and mud; looked at closely it is left off
    if (!b.cutaway) b.mudRoof(X * 2, z1 - z0, mud, { at: [0, H, (z0 + z1) / 2], logs: 0.22, spacing: 0.8, parapet: 0.32, logColor: P.cedarBeam });
    else b.sym((s) => { for (let i = 0; i < 5; i++) b.box(0.16, 0.16, 2.6, P.cedarBeam, { at: [s * (3.9 + i * 0.75), H - 0.12, z0 + 2.0], ...q }); });

    // ---- the wall of the court, with a gate opposite the door
    const cw = { manner: 'rubble' as const, upper: { from: 0.75, color: mud }, course: 0.36, ...q }, ch = 1.9, ct = 0.55;
    b.sym((s) => {
      b.ashlar(C - 0.9, ch, ct, stone, { at: [s * (C + 0.9) / 2, 0, zf - ct / 2], ...cw, stones: 50, only: ['+z'], seed: 7 + s });
      b.ashlar(ct, ch, zf - z1 - ct, stone, { at: [s * (C - ct / 2), 0, (zf + z1 - ct) / 2], ...cw, stones: 70, only: [s > 0 ? '+x' : '-x'], seed: 9 + s });
      b.ashlar(C - X, ch, ct, stone, { at: [s * (C + X) / 2, 0, z1 - ct / 2 - 0.02], ...cw, stones: 16, only: ['-z'], seed: 12 + s });
      b.box(0.24, 2.2, 0.24, P.cedarBeam, { at: [s * 0.88, 0, zf - ct / 2], ...q });
    });
    b.box(2.3, 0.2, 0.3, P.cedarBeam, { at: [0, 2.2, zf - ct / 2], ...q });

    // ---- the altar: three courses of field stones round a core of earth, burnt on top
    const [ax, az] = [-3.6, 2.6];
    b.cyl(0.92, 0.86, tint(stone, -0.12), { at: [ax, 0, az], segs: 14, ...q });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) {
      const a = ((i + j * 0.5) / 13) * Math.PI * 2;
      b.box(0.4 + 0.08 * hash(i, j), 0.28, 0.34, tint(stone, 0.09 * (hash(j, i) - 0.5)), { at: [ax + Math.sin(a) * 0.88, j * 0.295, az + Math.cos(a) * 0.88], rotY: a + 0.12 * (hash(i + 9, j) - 0.5), ...q });
    }
    b.cyl(0.74, 0.05, tint(P.rendzinaSoil, -0.05), { at: [ax, 0.86, az], segs: 12, ...q });
    b.cyl(0.42, 0.04, tint(P.mosaicBlack, 0.1), { at: [ax, 0.905, az], segs: 9, ...q });
    flame(b, [ax, 0.94, az], 1.3, 3.2);
    // two flat stones for steps
    b.box(0.9, 0.3, 0.5, tint(stone, 0.02), { at: [ax + 0.1, 0, az + 1.3], rotY: 0.1, ...q });

    // ---- the basin, sunk between a kerb of stones
    const [px, pz] = [0.2, 3.6];
    b.cyl(0.8, 0.09, P.cisternPlaster, { at: [px, 0, pz], segs: 12, ...q });
    b.cyl(0.66, 0.02, tint(P.nileWater, 0.12), { at: [px, 0.1, pz], segs: 12, ...q });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box(0.43, 0.22 + 0.05 * hash(i, 3), 0.24, tint(stone, 0.08 * (hash(i, 4) - 0.5)), { at: [px + Math.sin(a) * 0.86, 0, pz + Math.cos(a) * 0.86], rotY: a, ...q }); }

    waterJars(b, [6.8, 0.06, -3.6], 0, { kind: 'zir', n: 3 });
    sheep(b, [6.2, 0.06, 4.6], 2.2);
    sheep(b, [7.4, 0.06, 5.6], -1.9, { grazing: true });
    b.box(0.1, 0.7, 0.1, P.cedarBeam, { at: [6.9, 0.06, 6.2], ...q });
    flame(b, [-1.0, 0.62, z0 + t + 0.6], 0.8, 0);
    b.light([0, 0.1, z1 + 0.6], 2.2, 0xffb060);

    // ---- walls are solid; gate, court and room can be walked
    b.sym((s) => {
      b.collider(C - 0.9, ct, { at: [s * (C + 0.9) / 2, 0, zf - ct / 2] });
      b.collider(ct, zf - z1, { at: [s * (C - ct / 2), 0, (zf + z1) / 2] });
      b.collider(C - X, ct, { at: [s * (C + X) / 2, 0, z1 - ct / 2] });
      b.collider(X - 0.68, t, { at: [s * (X + 0.68) / 2, 0, z1 - t / 2] });
      b.collider(t, z1 - z0, { at: [s * (X - t / 2), 0, (z0 + z1) / 2] });
    });
    b.collider(X * 2, t, { at: [0, 0, z0 + t / 2] });
    b.collider(2.2, 1.3, { at: [0, 0, z0 + t + 0.65] });
    b.collider(2.1, 2.1, { at: [ax, 0, az] });
    b.collider(1.9, 1.9, { at: [px, 0, pz] });
  },
};
