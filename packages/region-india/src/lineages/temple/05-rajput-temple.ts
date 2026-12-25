import { P, mix, templeFlag, tint, type BuildingDef } from '@ah/kit';
import { Bag, balcony, clustered, fourfold, grow, niche, oilLamp, pipal, prism, yardWall } from './shared';

const BASE = 1.7;
const W = 4.6, WALL = 4.4, SPIRE = 10.4;
const CZ = -10.2; // the cell
const HZ = -0.6, HW = 8.6; // the hall
const HH = 4.4; // floor to roof slab

export const rajputTemple: BuildingDef = {
  id: 'rajput-temple',
  name: 'White temple of the Rajput age',
  style: 'Later Nagara',
  date: '1150',
  summary:
    'More than a century after Mahmud’s raid a great temple stands here again. An inscription dated 1150, from Mahaban across the river, praises a temple of Vishnu built by a nobleman named Jajja, “brilliantly white and touching the clouds”. The king’s name was first read as Vijayapala and then, from a better copy, as Ajayapala. ' +
    'It says nothing of the plan, so this one follows temples of the time in eastern Rajasthan. The tower now has smaller towers leaning on it, and before it stands a closed hall where people gather out of the sun. ' +
    'The hall is still built of posts, beams and stones that lean inward. The true arch and dome are forty years away.',
  materials: ['sandstone', 'burnished lime plaster over the whole outside', 'iron cramps'],
  lookFor: [
    { label: 'Clustered tower (shekhari)', note: 'Half-spires lean on the middle of each face, so the tower looks like a mountain with its foothills.', at: [3.0, BASE + WALL + 4.6, CZ + 0.4] },
    { label: 'Stepped roof (phamsana)', note: 'A low pyramid of slabs over the hall. It is kept lower than the spire, so the roofline climbs towards the god.', at: [-3.2, BASE + HH + 1.5, HZ + 3.0] },
    { label: 'Corbelled ring ceiling', note: 'Seen with the corner of the roof taken off: each ring of stone reaches a little further in than the one below, until a single slab closes the gap. It looks like a dome and works like a stack of shelves.', at: [1.9, BASE + HH + 1.0, HZ + 1.9] },
    { label: 'Balcony with sloping seat-back', note: 'A stone bench whose back leans outward (kakshasana), under a deep eave. It gives the hall light and air without windows.', at: [HW / 2 + 1.4, BASE + 2.2, HZ] },
    { label: 'Limewash', note: 'The stone is covered in fine lime plaster, polished until it shines. The “brilliantly white” of the inscription may mean this.', at: [-2.9, BASE + 3.0, CZ + 2.2] },
  ],
  modelledOn: 'No single building. The date and the whiteness come from the inscription of Samvat 1207 (1150). It was first published as a find from the Katra mound at Mathura, but its editor, Georg Bühler, then showed that the same stone had been copied at Mahaban some years before; tower, hall and balconies follow temples of the eleventh and twelfth centuries in eastern Rajasthan.',
  build(b) {
    const white = P.chunam;
    const light = tint(white, 0.02);
    const shade = P.limewashOld;
    const stone = P.buffSandstone;
    const dark = mix(P.oakDark, P.sikriRedDark, 0.4);
    const open = b.cutaway;

    // ---- the platform, stepping in twice
    b.box(12.4, 0.5, 23, shade, { at: [0, 0, CZ + 7.2] });
    b.terrace(11, 21.4, BASE - 0.5, white, { at: [0, 0.5, CZ + 7.2], profile: 'sumeru', top: tint(stone, 0.03) });
    b.deck(11, 21.4, BASE, { at: [0, 0, CZ + 7.2] });
    const sf = CZ + 7.2 + 11.5;
    b.stairs(3.2, BASE, 3.4, 10, shade, { at: [0, 0, sf + 0.9] });
    b.sym((s) => b.box(0.45, 0.9, 3.0, white, { at: [s * 1.85, 0, sf + 0.7] }));

    // ---- cell and clustered tower
    b.group({ at: [0, BASE, CZ] }, () => {
      // the walls: a square with a broad projection on each face to carry the half-spires
      const q = W / 2, plan = fourfold([[q * 1.32, q * 0.56], [q, q * 0.56], [q, q], [q * 0.56, q], [q * 0.56, q * 1.32]]);
      const T = new Bag(), M = new Bag();
      prism(T, grow(plan, 0.3), 0, 0.4);
      prism(M, grow(plan, 0.16), 0.4, 0.75);
      prism(T, plan, 0.75, WALL, false, false);
      prism(M, grow(plan, 0.08), 2.55, 2.75, true);
      prism(M, grow(plan, 0.2), WALL - 0.45, WALL - 0.2, true);
      prism(M, grow(plan, 0.1), WALL - 0.2, WALL);
      T.put(b, white);
      M.put(b, light);
      clustered(b, W, SPIRE - 1.7, white, [0, WALL, 0], { stages: 11, crown: shade });
      const f = q * 1.32;
      niche(b, 1.0, 1.7, shade, [f, 1.7, 0], '+x');
      niche(b, 1.0, 1.7, shade, [-f, 1.7, 0], '-x');
      niche(b, 1.0, 1.7, shade, [0, 1.7, -f], '-z');
    });

    // ---- the passage between cell and hall
    const p0 = CZ + 2.6, p1 = HZ - HW / 2 + 0.2;
    b.box(3.6, HH - 0.3, p1 - p0, white, { at: [0, BASE, (p0 + p1) / 2] });
    b.box(4.0, 0.5, p1 - p0, light, { at: [0, BASE + HH - 0.3, (p0 + p1) / 2] });

    // ---- the hall: walls in steps, open where the balconies and the porch are
    const w = HW / 2;
    const mould = (cx: number, cz: number, lx: number, lz: number) => {
      b.box(lx + 0.4, 0.35, lz + 0.4, shade, { at: [cx, BASE, cz] });
      b.box(lx + 0.2, 0.25, lz + 0.2, light, { at: [cx, BASE + 0.35, cz] });
      b.box(lx, HH - 0.6, lz, white, { at: [cx, BASE + 0.6, cz] });
      b.box(lx + 0.16, 0.14, lz + 0.16, light, { at: [cx, BASE + HH * 0.62, cz] });
    };
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      mould(sx * (w - 1.15), HZ + sz * (w - 0.3), 2.3, 0.6);
      mould(sx * (w - 0.3), HZ + sz * (w - 1.35), 0.6, 1.5);
    }
    mould(0, HZ - w + 0.3, 4.0, 0.6);
    b.box(1.3, 2.4, 0.08, dark, { at: [0, BASE, HZ - w + 0.64], jitter: false });
    b.sym((s) => balcony(b, 4.0, 3.5, white, [s * (w - 0.05), BASE + 0.9, HZ], s > 0 ? '+x' : '-x', { bays: 3, depth: 1.2, dark, back: false }));
    b.sym((s) => b.box(0.5, 0.9, 4.0, white, { at: [s * (w - 0.3), BASE, HZ] }));
    // four pillars in the middle, and the beams that carry the ceiling
    b.box(HW - 1, 0.04, HW - 1, tint(stone, -0.03), { at: [0, BASE, HZ] });
    b.bracketPillar(0.42, HH - 0.4, light, { at: [0, BASE, HZ], xs: [-1.75, 1.75], zs: [-1.75, 1.75], section: 'mixed' });
    for (const s of [1, -1]) {
      b.box(HW - 0.4, 0.4, 0.42, light, { at: [0, BASE + HH - 0.4, HZ + s * 1.75] });
      b.box(0.42, 0.4, HW - 0.4, light, { at: [s * 1.75, BASE + HH - 0.42, HZ] });
    }

    // ---- the ceiling of rings and the stepped roof. The front right-hand quarter is left off to show them
    const y = BASE + HH;
    const slab = (half: number, y0: number, h: number, color: number) => {
      if (!open) {
        b.box(half * 2, h, half * 2, color, { at: [0, y0, HZ] });
        return;
      }
      // three quarters of a square, hollow in the middle where the rings are
      const c = Math.max(0.05, 2.42 - (0.95 * (y0 - y)) / 1), T = new Bag();
      prism(T, [[0, half], [-half, half], [-half, -half], [half, -half], [half, 0], [c, 0], [c, -c], [-c, -c], [-c, c], [0, c]], 0, h);
      T.put(b, color, { at: [0, y0, HZ] });
    };
    if (open) {
      const rings: [number, number][] = [[2.0, 0], [1.6, 0.42], [1.2, 0.84], [0.8, 1.22], [0.4, 1.56]];
      rings.forEach(([r, h], i) => {
        const next = rings[i + 1]?.[1] ?? 1.9;
        b.lathe([[r + 0.45, next - 0.01], [r + 0.45, h], [r + 0.08, h], [r - 0.06, h + 0.1], [r, next]], i % 2 ? light : tint(stone, 0.05), { at: [0, y + 0.02, HZ], segs: 15, start: 0.0, sweep: Math.PI * 1.5, rotY: Math.PI / 2 });
      });
      b.lathe([[0, 1.72], [0.4, 1.9]], P.sindoor, { at: [0, y, HZ], segs: 8 });
    }
    // roof slabs lie outside the rings; each step has a lip
    const tiers = 6, top = 1.0;
    for (let i = 0; i < tiers; i++) {
      const h = w + 0.55 - ((w + 0.55 - top) * i) / tiers;
      slab(h, y + i * 0.42, 0.2, light);
      slab(h - 0.24, y + i * 0.42 + 0.2, 0.22, i % 2 ? shade : white);
    }
    const ty = y + tiers * 0.42;
    b.lathe([[0.95, 0], [0.95, 0.15], [1.15, 0.2], [1.1, 0.5], [0.8, 0.85], [0.35, 1.05], [0.3, 1.15]], white, { at: [0, ty, HZ], segs: 14 });
    b.lathe([[0.3, 0], [0.42, 0.2], [0.18, 0.4], [0.24, 0.52], [0, 1.0]], shade, { at: [0, ty + 1.13, HZ], segs: 8 });

    // ---- the porch
    const pz = HZ + w + 1.5;
    b.bracketPillar(0.4, 3.0, light, { at: [0, BASE, 0], xs: [-1.55, 1.55], zs: [pz + 0.8], section: 'mixed' });
    b.box(4.0, 0.36, 3.1, white, { at: [0, BASE + 3.0, pz - 0.2] });
    b.chhajja(4.0, 0.7, light, { at: [0, BASE + 3.36, pz - 0.2], d: 3.1, only: ['+z', '+x', '-x'], spacing: 1.3, bracketH: 0.34 });
    b.shikhara(3.6, 1.5, white, { form: 'phamsana', d: 2.8, at: [0, BASE + 3.4, pz - 0.2], storeys: 3 });
    b.sym((s) => b.box(0.35, 0.75, 1.9, white, { at: [s * 1.55, BASE, pz - 0.2] }));

    // ---- the yard: whitewashed wall with a plain gate of two posts and a beam, an altar, a tree
    yardWall(b, 28.6, 44, 1.7, 0.55, shade, white, 3.6, [0, 0, 0]);
    b.sym((s) => b.box(0.7, 3.2, 0.7, white, { at: [s * 2.1, 0, 21.7] }));
    b.box(5.6, 0.4, 0.8, light, { at: [0, 3.2, 21.7] });
    b.box(4.4, 0.25, 0.6, white, { at: [0, 3.6, 21.7] });
    b.box(3, 0.08, 14, stone, { at: [0, 0, 14.6] });
    b.box(1.6, 0.6, 1.6, shade, { at: [4.4, 0, 14.4] });
    b.box(1.2, 0.35, 1.2, white, { at: [4.4, 0.6, 14.4] });
    b.box(3.4, 0.6, 3.4, shade, { at: [-8.8, 0, 14.2] });
    pipal(b, 9.5, [-8.8, 0.5, 14.2]);
    templeFlag(b, 3.4, [0.45, BASE + WALL + SPIRE - 2.2, CZ], { color: P.saffron });

    b.sym((s) => {
      oilLamp(b, [s * 1.85, 0.9, sf + 1.7], 2.2);
      oilLamp(b, [s * 1.3, BASE, pz + 0.2], 2, BASE);
      oilLamp(b, [s * 1.2, BASE, HZ - 1.2], 2.2, BASE);
    });
    oilLamp(b, [4.4, 0.95, 14.4], 2);

    b.collider(6.6, 7.6, { at: [0, 0, CZ + 0.4] });
    for (const sx of [1, -1]) {
      for (const sz of [1, -1]) b.collider(2.3, 0.7, { at: [sx * (w - 1.15), 0, HZ + sz * (w - 0.3)] });
      b.collider(0.7, HW, { at: [sx * (w - 0.3), 0, HZ] });
    }
  },
};
