import { P, mix, orderSize, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Mesh, Q, blocks, bx, pierced, ring, solid, torch, type Arch } from './shared';

const Y = 0.9; // the platform: the road climbs to the forum

/** A chariot as a plain gilt block, with a lower block for the team and one upright for the driver. */
function chariot(b: Builder, x: number, y: number): void {
  const g = P.gold;
  b.box(3.4, 0.25, 2.6, P.marble, { at: [x, y, 0], ...Q });
  b.box(2.5, 1.15, 1.1, g, { at: [x, y + 0.25, 0.55], ...Q });
  b.box(1.3, 0.9, 0.9, tint(g, -0.03), { at: [x, y + 0.25, -0.6], ...Q });
  b.box(0.5, 1.9, 0.5, tint(g, 0.03), { at: [x, y + 0.25, -0.6], ...Q });
}

/** Steps across the whole front, each a slab; `gap` is the width of a ramp left free in the middle. */
function flight(b: Builder, w: number, z0: number, z1: number, n: number, color: number, gap = 0): void {
  const M = new Mesh(), N = new Mesh(), d = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const h = (Y * (i + 1)) / (n + 1), a = z1 - (i + 1) * d;
    const lo = Math.min(a, a + d), hi = Math.max(a, a + d), T = i % 2 ? M : N;
    if (gap) T.box(-w / 2, -gap / 2, 0, h, lo, hi).box(gap / 2, w / 2, 0, h, lo, hi);
    else T.box(-w / 2, w / 2, 0, h, lo, hi);
    for (const s of gap ? [-1, 1] : [0]) b.deck(gap ? (w - gap) / 2 : w, Math.abs(d) + 0.04, h, { at: [s * (w + gap) / 4, 0, a + d / 2] });
  }
  M.add(b, color);
  N.add(b, tint(color, -0.035));
}

export const forumArch: BuildingDef = {
  id: 'forum-arch',
  name: 'The arch over the harbour road',
  style: 'Roman',
  date: 'about AD 15',
  summary:
    'Corinth is a Roman colony, founded again in 44 BC. The land is at peace and the town needs no wall, so its gate is for show. The straight road from the harbour of Lechaion climbs to the forum and ends here. ' +
    'The first arch has three openings and is modest: poros under white stucco. ' +
    'Only its foundations survive, 22 metres wide in all. The openings can be measured from them. The height, the columns and the mouldings are restored after other Roman arches. ' +
    'The real arch was deeper, and the climb to it longer. Both are shortened here.',
  materials: ['poros limestone', 'white lime stucco', 'marble facing', 'hard limestone steps', 'gilt bronze'],
  modelledOn:
    'The arch at the head of the Lechaion Road at Corinth, dug in 1899 and 1900. The two states follow the study by Charles Edwards (Hesperia 63, 1994). Richard Stillwell had put the rebuilding after the earthquake of the seventies and restored the side openings again in the second century. Edwards argues for one high opening from about AD 117. Pausanias describes the gilded chariots in his second book.',
  influences: ['roman-colony'],
  revisions: [
    {
      year: 117,
      note: 'The arch is rebuilt with one opening about seven metres wide, faced with marble. Broad steps replace the ramp, so carts no longer pass. On top stand two gilded chariots. About AD 160 the traveller Pausanias saw them there, one with Helios, the sun, and one with his son Phaethon. Here they are plain blocks.',
    },
  ],
  lookFor: [
    { label: 'Opening', note: 'At first the middle way is nearly four metres wide, with a way of two metres on each side for people on foot. After the rebuilding there is one high arch.', at: [0, 5, 2.2] },
    { label: 'Columns', note: 'They carry nothing but their own piece of the entablature. This is a Roman use of the Greek column.', at: [-3.7, 5.5, 2.5] },
    { label: 'Ramp and steps', note: 'At first carts go up a ramp in the middle and people climb beside it. Later there are only steps.', at: [0, 0.6, 3.8] },
    { label: 'Top of the arch', note: 'From about AD 117 two gilded chariots stand here. No piece of them has been found; we know them from Pausanias alone.', at: [-3, 10.7, 1.7] },
  ],
  build(b) {
    const open = b.cutaway, grand = b.since(117), poros = P.porosStone, marble = P.marble;
    if (!grand) {
      const c = mix(P.stucco, P.porosStone, 0.18), t = tint(c, 0.03), H = 7.9, X = 8.2, D = 1.7, W = 3.7;
      const ways: Arch[] = [{ x: 0, w: W, h: 6 }, { x: -5, w: 2, h: 3.9 }, { x: 5, w: 2, h: 3.9 }];
      // platform, steps at the sides and the ramp between
      bx(b, -X - 0.6, X + 0.6, 0, Y, -2.7, 2.9, tint(poros, 0.02));
      b.deck((X + 0.6) * 2, 5.6, Y, { at: [0, 0, 0.1] });
      flight(b, (X + 0.6) * 2, 2.9, 4.4, 4, poros, W);
      flight(b, (X + 0.6) * 2, -2.7, -4.3, 4, poros, W);
      for (const [z0, z1] of [[2.8, 4.5], [-2.6, -4.4]]) {
        const M = new Mesh(), w = W / 2, y = Y + 0.02;
        if (z1 > z0) M.quad([-w, 0.03, z1], [w, 0.03, z1], [w, y, z0], [-w, y, z0]); else M.quad([w, 0.03, z1], [-w, 0.03, z1], [-w, y, z0], [w, y, z0]);
        for (const s of [-1, 1]) { const p = [s * w, 0, z1] as [number, number, number], q = [s * w, y, z0] as [number, number, number], r = [s * w, 0, z0] as [number, number, number]; M.tri(p, q, r).tri(p, r, q); }
        b.solid(() => M.add(b, P.cobble));
        for (let i = 0; i < 6; i++) b.deck(W, Math.abs(z1 - z0) / 6 + 0.04, (y * (6 - i - 0.5)) / 6, { at: [0, 0, z0 + ((i + 0.5) * (z1 - z0)) / 6] });
      }
      bx(b, -W / 2, W / 2, Y, Y + 0.02, -2.65, 2.85, P.cobble);
      // the body; opened, its right end is bare poros
      const xr = open ? 6.6 : X;
      pierced(b, -X, xr, Y, Y + H, -D, D, ways, c);
      if (open) {
        bx(b, xr, X, Y, Y + 5.6, -D + 0.05, D - 0.05, tint(poros, -0.05));
        blocks(b, xr, X, Y, Y + 5.6, D - 0.05, poros, { course: 0.56, stone: 1.1, seed: 2 });
        b.group({ rotY: Math.PI }, () => blocks(b, -X, -xr, Y, Y + 5.6, D - 0.05, poros, { course: 0.56, stone: 1.1, seed: 3 }));
        b.group({ at: [X, 0, 0], rotY: Math.PI / 2 }, () => blocks(b, -D + 0.05, D - 0.05, Y, Y + 5.6, 0, poros, { course: 0.56, stone: 1.1, seed: 4 }));
      }
      for (const f of [0, Math.PI]) b.group({ rotY: f }, () => {
        for (const w of ways) b.group({ at: [w.x, 0, 0] }, () => ring(b, w.w, Y + w.h - w.w / 2, D, w.x ? 0.3 : 0.45, t, w.x ? 9 : 13));
      });
      const x0 = -X - 0.2, x1 = xr + (open ? 0 : 0.2);
      bx(b, x0, x1, Y, Y + 0.35, -D - 0.12, -D, t);
      for (const [a, e] of [[x0, -6], [-4, -W / 2], [W / 2, 4], [6, x1]]) for (const f of [1, -1]) { bx(b, a, e, Y, Y + 0.4, f > 0 ? D : -D - 0.12, f > 0 ? D + 0.12 : -D, t); bx(b, a, e, Y + 2.75, Y + 2.93, f > 0 ? D : -D - 0.1, f > 0 ? D + 0.1 : -D, t); }
      bx(b, x0 + 0.05, x1 - 0.05, Y + H - 1.5, Y + H - 1.35, -D - 0.1, D + 0.1, t);
      bx(b, x0, x1, Y + H - 0.3, Y + H, -D - 0.35, D + 0.35, t);
      bx(b, -X + 0.2, open ? 4 : X - 0.2, Y + H, Y + H + 1.2, -D + 0.25, D - 0.25, c);
      bx(b, -X + 0.1, open ? 4 : X - 0.1, Y + H + 1.2, Y + H + 1.4, -D + 0.1, D - 0.1, t);
      b.panel(5, 0.75, tint(c, -0.05), { at: [0, Y + H + 0.22, D - 0.24], depth: 0.06 });
      // columns on their podia beside the middle way, towards the road
      const hc = 4.85, z = orderSize(hc, { order: 'corinthian' });
      b.sym((s) => {
        const x = s * 2.85;
        bx(b, x - 0.5, x + 0.5, Y, Y + 1.2, D, D + 0.95, t);
        b.orderColumn(z.r, hc, t, { at: [x, Y + 1.2, D + 0.5], order: 'corinthian', plinth: true, ...Q });
        bx(b, x - 0.42, x + 0.42, Y + 6.05, Y + H - 0.3, D, D + 0.9, t);
        bx(b, x - 0.55, x + 0.55, Y + H - 0.3, Y + H, D, D + 1.05, t);
        solid(b, x - 0.5, x + 0.5, D, D + 0.95);
        for (const [p, q] of [[W / 2, 4], [6, X]]) solid(b, s > 0 ? p : -q, s > 0 ? q : -p, -D, D);
        torch(b, [s * 3.75, Y + 2.6, D + 0.22], [s * 3.4, Y, D + 0.7], 4);
      });
      return;
    }

    // ================================================ from AD 117: one high opening in marble
    const X = 7.2, D = 1.6, R = 3.5, H = 11, step = tint(P.citadelStone, 0.16), hi = tint(marble, 0.02), lo = tint(marble, -0.035), blue = mix(P.citadelStone, marble, 0.35);
    const way: Arch = { x: 0, w: R * 2, h: 10.1 };
    bx(b, -X - 0.8, X + 0.8, 0, Y, -2.9, 2.9, step);
    b.deck((X + 0.8) * 2, 5.8, Y, { at: [0, 0, 0] });
    flight(b, 20.4, 2.9, 4.45, 4, step);
    flight(b, (X + 0.8) * 2, -2.9, -4.4, 4, step);
    b.sym((s) => bx(b, s > 0 ? X + 0.8 : -10.2, s > 0 ? 10.2 : -X - 0.8, 0, Y, -1.4, 2.9, step));
    b.sym((s) => { bx(b, s > 0 ? 10.2 : -10.8, s > 0 ? 10.8 : -10.2, 0, Y + 0.25, -1.4, 4.45, tint(step, 0.03)); solid(b, s > 0 ? 10.2 : -10.8, s > 0 ? 10.8 : -10.2, -1.4, 4.45); });
    const ent = 1.75;
    // opened, the right-hand pier has lost its marble and shows the poros inside
    pierced(b, -X, open ? R + 0.5 : X, Y, Y + H, -D, D, [way], marble);
    if (open) {
      bx(b, R + 0.5, X - 0.2, Y, Y + H, -D + 0.2, D - 0.2, tint(poros, -0.05));
      for (const f of [0, Math.PI]) b.group({ rotY: f }, () => blocks(b, f ? -X + 0.2 : R + 0.5, f ? -R - 0.5 : X - 0.2, Y, Y + H, D - 0.2, poros, { course: 0.58, stone: 1.2, seed: 5 + f }));
      b.group({ at: [X - 0.2, 0, 0], rotY: Math.PI / 2 }, () => blocks(b, -D + 0.2, D - 0.2, Y, Y + H, 0, poros, { course: 0.58, stone: 1.2, seed: 9 }));
      bx(b, R + 0.5, X, Y, Y + 1.5, D - 0.2, D, lo); // a last slab of facing
    }
    const hp = 2.7, hc = H - hp, S = orderSize(hc, { order: 'corinthian' });
    for (const f of [1, -1]) b.group({ rotY: f > 0 ? 0 : Math.PI }, () => {
      ring(b, R * 2, Y + way.h - R, D, 0.6, hi, 17, 0.07);
      for (const s of [-1, 1]) {
        const bare = open && s * f > 0;
        // imposts, on which the arch rests, and panels of coloured marble
        bx(b, s > 0 ? R : -R - (bare ? 0.5 : 0.75), s > 0 ? R + (bare ? 0.5 : 0.75) : -R, Y + way.h - R - 0.32, Y + way.h - R, D, D + 0.12, hi);
        if (!bare) { b.panel(0.85, 4.2, blue, { at: [s * 5.4, Y + 3.6, D], depth: 0.05 }); b.panel(0.85, 1.6, P.marbleRed, { at: [s * 5.4, Y + 8.3, D], depth: 0.05 }); }
        const xs = bare ? [4.45] : [4.45, 6.35];
        const a = s * (bare ? 4.45 : 5.4) - (bare ? 0.62 : 1.6), e = s * (bare ? 4.45 : 5.4) + (bare ? 0.62 : 1.6);
        bx(b, a, e, Y, Y + 0.35, D, D + 1.28, hi);
        bx(b, a + 0.1, e - 0.1, Y + 0.35, Y + hp - 0.25, D, D + 1.16, marble);
        bx(b, a, e, Y + hp - 0.25, Y + hp, D, D + 1.28, hi);
        for (const x of xs) b.orderColumn(S.r, hc, hi, { at: [s * x, Y + hp, D + 0.62], order: 'corinthian', plinth: true, ...Q });
        // the entablature breaks forward over each pair
        const y = Y + H;
        bx(b, a + 0.15, e - 0.15, y, y + ent * 0.6, D, D + 1.05, marble);
        bx(b, a + 0.05, e - 0.05, y + ent * 0.32, y + ent * 0.38, D, D + 1.12, hi);
        bx(b, a - 0.1, e + 0.1, y + ent * 0.6, y + ent, D, D + 1.4, hi);
        if (f > 0) { solid(b, a, e, D, D + 1.28); solid(b, s > 0 ? R : -X, s > 0 ? X : -R, -D, D); } else solid(b, -e, -a, -D - 1.28, -D);
      }
    });
    const y = Y + H, xe = open ? 4.9 : X, ya = y + ent;
    bx(b, -X, xe, y, y + ent * 0.6, -D, D, marble);
    bx(b, -X - 0.05, xe + 0.05, y + ent * 0.32, y + ent * 0.38, -D - 0.06, D + 0.06, hi);
    bx(b, -X - 0.3, xe + 0.3, y + ent * 0.6, ya, -D - 0.35, D + 0.35, hi);
    // the attic, with a panel left blank
    bx(b, -X + 0.1, open ? 5.1 : X - 0.1, ya, ya + 2.2, -D + 0.15, D - 0.15, marble);
    bx(b, -X - 0.05, open ? 5.25 : X + 0.05, ya + 2.2, ya + 2.5, -D - 0.02, D + 0.02, hi);
    b.panel(6.6, 1.35, lo, { at: [0, ya + 0.45, D - 0.14], depth: 0.06 });
    for (const s of [-1, 1]) if (!(open && s > 0)) b.panel(1.7, 1.35, lo, { at: [s * 5.4, ya + 0.45, D - 0.14], depth: 0.06 });
    chariot(b, -3.1, ya + 2.5);
    chariot(b, 3.1, ya + 2.5);
    // carved panels in the passage, left plain
    b.sym((s) => b.panel(2.2, 1.7, lo, { at: [s * (R - 0.01), Y + 3.2, 0], facing: s > 0 ? '-x' : '+x', depth: 0.06 }));
    b.sym((s) => torch(b, [s * 3.75, Y + 2.4, D + 1.5], [s * 3.2, Y, D + 1], 5));
  },
};
