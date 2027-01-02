import { P, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { balustrade, onFace, plate, archPts, quads, sash, type Face } from './shared';

/** Paired scroll brackets under deep eaves along one side, in the local face frame (wall at z = 0). */
function brackets(b: Builder, len: number, y: number, out: number, color: number, step = 2.1): void {
  const n = len < 0.1 ? 0 : Math.max(1, Math.round(len / step));
  for (let i = 0; i <= n; i++) {
    const x = n ? -len / 2 + (len * i) / n : 0;
    for (const dx of [-0.16, 0.16]) {
      b.extrude([[0, 0.05], [0, 0.6], [out, 0.6], [out, 0.45]], 0.12, color, { at: [x + dx, y - 0.6, 0], rotY: -Math.PI / 2, jitter: false });
    }
  }
}

/** A deep-eaved hipped roof with a frieze band and paired brackets on all four sides of a w x d block. */
function bracketedRoof(b: Builder, x: number, z: number, w: number, d: number, y: number, rise: number, ov: number, roof: number, trim: number, skip: Face[] = []): void {
  b.box(w + 0.06, 0.55, d + 0.06, trim, { at: [x, y - 0.55, z] });
  b.box(w + 2 * ov, 0.16, d + 2 * ov, trim, { at: [x, y, z] });
  b.hip(w + 2 * ov, d + 2 * ov, rise, roof, { at: [x, y + 0.16, z] });
  for (const [f, at, len] of [
    ['+z', [x, 0, z + d / 2], w],
    ['-z', [x, 0, z - d / 2], w],
    ['+x', [x + w / 2, 0, z], d],
    ['-x', [x - w / 2, 0, z], d],
  ] as const) {
    if (skip.includes(f)) continue;
    onFace(b, f, at as [number, number, number], () => brackets(b, len - 0.3, y, ov - 0.12, trim));
  }
}

export const italianateVilla: BuildingDef = {
  id: 'italianate-villa',
  name: 'Italianate villa',
  style: 'Italianate',
  date: 'c. 1861',
  summary:
    'The fortune now comes from coal and the railroads that carry it, and its owner builds a villa in the Italian manner, the most fashionable style of the 1850s and 1860s. ' +
    'It owes nothing to the symmetrical Georgian box: the house is tall, with a low roof on deep eaves carried by pairs of carved brackets, tall round-headed windows under heavy hoods, a lookout (belvedere) on the roof and a two-storey veranda trimmed with sawn wood. ' +
    'Pattern books such as Samuel Sloan’s The Model Architect (1852) spread the style; a balloon frame or brick walls and machine-sawn ornament made it affordable to copy. The windows are now two-over-two, because large panes of glass have become cheap.',
  materials: ['brick, painted', 'machine-sawn and turned wood ornament', 'standing-seam tin roof painted red'],
  modelledOn:
    'The Asa Packer Mansion, Mauch Chunk (now Jim Thorpe), completed 1861 for the coal and railroad magnate Asa Packer, usually credited to Samuel Sloan and close to a villa in his Model Architect: a central block with a lower one-room wing at each end finished in a bow, an octagonal belvedere on a low roof, bracketed eaves, and verandas and balustraded porches with arched wooden trim. Its windows have ogee heads under Gothic drip moulds, where the model has round heads; it was plain brick, now painted pale yellow. Proportions and details simplified; the colours are generic',
  lookFor: [
    { label: 'Bracketed eaves', note: 'The roof overhangs by a metre, carried on pairs of carved scroll brackets: the mark of the Italianate style.', at: [3.5, 10.6, 6.8] },
    { label: 'Belvedere (cupola)', note: 'A little glazed room on the roof, for the view over the valley and to draw hot air up and out of the house.', at: [0, 13.4, 2.1] },
    { label: 'Round-headed windows', note: 'Tall, narrow windows with arched heads and heavy hood mouldings, of two-over-two panes.', at: [-3.4, 6.5, 6.15] },
    { label: 'Two-storey veranda', note: 'Turned posts, arched valances with sawn lacework, and a lacy railing round the upper porch.', at: [3.0, 7.6, 9.0] },
    { label: 'Bowed side wing', note: 'The lower blocks at each side end in a half-round bay with windows all round.', at: [-11.7, 4.0, -0.4] },
  ],
  build(b) {
    const wall = b.pick([mix(P.cream, P.clapboardBuff, 0.5), P.clapboardBuff, mix(P.cream, P.stucco, 0.5)]);
    const trim = b.pick([tint(P.oakDark, 0.08), mix(P.brownstone, P.oakDark, 0.5), P.brownstone]);
    const roof = P.tinRoofRed;
    const glassFrame = P.white;
    const door = P.oakDark;

    // ---- the central block: three storeys
    const W = 11;
    const D = 12;
    const zc = 0.2;
    const zf = zc + D / 2;
    const base = 0.6;
    const s1 = 3.9;
    const s2 = 3.6;
    const s3 = 2.9;
    const H = base + s1 + s2 + s3;
    b.box(W + 0.15, base, D + 0.15, P.brownstone, { at: [0, 0, zc] });
    b.box(W, H, D, wall, { at: [0, 0, zc] });
    for (const y of [base + s1, base + s1 + s2]) b.box(W + 0.1, 0.16, D + 0.1, trim, { at: [0, y - 0.08, zc] });
    // quoin strips at the corners
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.4, H - base, 0.4, tint(wall, -0.06), { at: [sx * (W / 2 - 0.17), base, zc + sz * (D / 2 - 0.17)] });

    const win3 = (x: number) => {
      sash(b, x, base + 0.6, 1.15, 2.9, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
      sash(b, x, base + s1 + 0.5, 1.05, 2.5, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
      sash(b, x, base + s1 + s2 + 0.5, 0.95, 1.6, { bars: [2, 2], frame: glassFrame, shape: 'segmental', hood: trim, sill: trim });
    };
    for (const [f, at, xs] of [
      ['+z', [0, 0, zf], [-3.4, 0, 3.4]],
      ['-z', [0, 0, zc - D / 2], [-3.4, 0, 3.4]],
      ['+x', [W / 2, 0, zc], [-4.2, 4.2]],
      ['-x', [-W / 2, 0, zc], [-4.2, 4.2]],
    ] as const) {
      onFace(b, f as Face, at as [number, number, number], () => {
        for (const x of xs) {
          if (f === '+z' && x === 0) {
            // double doors under a round transom
            plate(b, archPts(0, base, 1.8, 3.2, 'round', 8), 0.08, trim);
            plate(b, archPts(0, base, 1.5, 3.0, 'round', 8), 0.04, P.windowDark, 0.08);
            b.box(1.5, 2.3, 0.1, door, { at: [0, base, 0.06] });
            b.box(0.04, 2.3, 0.12, tint(door, -0.1), { at: [0, base, 0.07] });
            sash(b, 0, base + s1 + 0.5, 1.05, 2.5, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim });
            sash(b, 0, base + s1 + s2 + 0.5, 0.95, 1.6, { bars: [2, 2], frame: glassFrame, shape: 'segmental', hood: trim, sill: trim });
          } else win3(x);
        }
      });
    }
    bracketedRoof(b, 0, zc, W, D, H, 2.2, 1.1, roof, trim);

    // ---- the belvedere on the roof
    const cy = H + 0.16 + 1.2;
    const cs = 3.4;
    b.box(cs, 2.4, cs, wall, { at: [0, cy, zc] });
    for (const f of ['+z', '-z', '+x', '-x'] as Face[]) {
      const at: [number, number, number] = f === '+z' ? [0, 0, zc + cs / 2] : f === '-z' ? [0, 0, zc - cs / 2] : f === '+x' ? [cs / 2, 0, zc] : [-cs / 2, 0, zc];
      onFace(b, f, at, () => {
        for (const x of [-0.95, 0, 0.95]) sash(b, x, cy + 0.35, 0.6, 1.5, { bars: [1, 2], frame: glassFrame, shape: 'round', border: 0.06 });
      });
    }
    bracketedRoof(b, 0, zc, cs, cs, cy + 2.4 + 0.55, 0.9, 0.6, roof, trim);
    b.cyl(0.08, 0.8, trim, { at: [0, cy + 2.95 + 0.16 + 0.85, zc], segs: 6 });
    b.sphere(0.16, trim, { at: [0, cy + 2.95 + 0.16 + 1.7, zc], segs: 6 });
    // chimneys
    for (const s of [-1, 1]) b.chimney(0.9, 3.4, 0.9, wall, { at: [s * 3.6, H, zc - 3.2] });

    // ---- the lower side blocks, each ending in a bowed bay
    const sw = 2.6;
    const sd = 7.2;
    const szc = zc - 0.6;
    const sH = base + s1 + s2;
    for (const s of [-1, 1] as const) {
      const sxc = s * (W / 2 + sw / 2);
      const R = sd / 2;
      const bx = s * (W / 2 + sw);
      b.box(sw, base, sd, P.brownstone, { at: [sxc, 0, szc] });
      b.box(sw, sH, sd, wall, { at: [sxc, 0, szc] });
      const start = s > 0 ? 0 : Math.PI;
      b.lathe([[R, 0], [R, sH]], wall, { at: [bx, 0, szc], start, sweep: Math.PI, segs: 10 });
      b.lathe([[R + 0.06, 0], [R + 0.06, base]], P.brownstone, { at: [bx, 0, szc], start, sweep: Math.PI, segs: 10 });
      b.lathe([[R + 0.05, 0], [R + 0.05, 0.16]], trim, { at: [bx, base + s1 - 0.08, szc], start, sweep: Math.PI, segs: 10 });
      // frieze, eaves and roof of the bow, then of the straight part
      b.lathe([[R + 0.03, 0], [R + 0.03, 0.55]], trim, { at: [bx, sH - 0.55, szc], start, sweep: Math.PI, segs: 10 });
      b.lathe([[R + 0.8, 0], [R + 0.8, 0.16], [0, 1.5]], roof, { at: [bx, sH, szc], start, sweep: Math.PI, segs: 10 });
      b.box(sw, 0.55, sd + 0.06, trim, { at: [sxc, sH - 0.55, szc] });
      b.box(sw + 0.1, 0.16, sd + 1.6, trim, { at: [sxc, sH, szc] });
      b.gable(sw + 0.1, sd + 1.6, 1.5, roof, { at: [sxc, sH + 0.16, szc], ridge: 'x' });
      // windows round the bow
      for (const th of [-0.95, 0, 0.95]) {
        const a = s > 0 ? th : Math.PI + th;
        const px = bx + Math.cos(a) * R;
        const pz = szc - Math.sin(a) * R;
        b.group({ at: [px, 0, pz], rotY: Math.atan2(Math.cos(a), -Math.sin(a)) }, () => {
          sash(b, 0, base + 0.6, 0.95, 2.8, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
          sash(b, 0, base + s1 + 0.5, 0.9, 2.3, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
        });
        // brackets under the bow's eaves
        const ex = bx + Math.cos(a) * (R + 0.05);
        const ez = szc - Math.sin(a) * (R + 0.05);
        b.group({ at: [ex, 0, ez], rotY: Math.atan2(Math.cos(a), -Math.sin(a)) }, () => brackets(b, 0.01, sH, 0.85, trim, 1));
      }
      for (const [f, z] of [['+z', szc + sd / 2], ['-z', szc - sd / 2]] as const) {
        onFace(b, f, [sxc, 0, z], () => {
          sash(b, 0, base + 0.6, 1.0, 2.8, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
          sash(b, 0, base + s1 + 0.5, 0.95, 2.3, { bars: [2, 2], frame: glassFrame, shape: 'round', hood: trim, sill: trim });
          brackets(b, sw - 0.6, sH, 0.85, trim, 1.4);
        });
      }
    }

    // ---- the two-storey veranda across the front
    const vz = zf + 2.8;
    const vw = W + 1.2;
    const posts = linspace(5, -vw / 2 + 0.15, vw / 2 - 0.15);
    const y2 = base + s1;
    const vTop = base + s1 + s2 - 0.3;
    b.box(vw, base, 2.9, tint(wall, -0.1), { at: [0, 0, zf + 1.45] });
    b.box(vw, 0.25, 2.9, trim, { at: [0, y2 - 0.25, zf + 1.45] });
    b.box(vw + 0.3, 0.3, 3.2, trim, { at: [0, vTop, zf + 1.5] });
    b.shed(vw + 0.3, 3.2, 0.6, roof, { at: [0, vTop + 0.3, zf + 1.5], high: '-z' });
    b.stairs(2.4, base, 1.2, 3, tint(wall, -0.1), { at: [0, 0, zf + 3.5] });
    for (const x of posts) {
      b.cyl(0.11, y2 - 0.25 - base, trim, { at: [x, base, vz - 0.15], segs: 6 });
      b.cyl(0.1, vTop - y2, trim, { at: [x, y2, vz - 0.15], segs: 6 });
    }
    // arched valances with sawn lacework in the spandrels, on both levels
    onFace(b, '+z', [0, 0, vz - 0.1], () => {
      for (let i = 0; i < posts.length - 1; i++) {
        const x0 = posts[i] + 0.1;
        const x1 = posts[i + 1] - 0.1;
        const xm = (x0 + x1) / 2;
        const span = x1 - x0;
        for (const yTop of [y2 - 0.25, vTop]) {
          // the valance: flat along the top, its lower edge a shallow arch from post to post
          const arc: [number, number][] = [];
          for (let k = 0; k <= 10; k++) {
            const u = k / 10;
            arc.push([x0 + span * u, yTop - 0.9 + 0.72 * Math.sin(Math.PI * u)]);
          }
          plate(b, [[x0, yTop], ...arc, [x1, yTop]].reverse() as [number, number][], 0.06, trim);
          const dots: [number, number, number, number][] = [];
          for (const dx of [-span / 2 + 0.25, span / 2 - 0.25]) dots.push([xm + dx - 0.08, yTop - 0.45, xm + dx + 0.08, yTop - 0.25]);
          quads(b, dots, 0.07, tint(trim, -0.15));
        }
        balustrade(b, x0, x1, y2, trim, { z: -0.05, h: 0.85, step: 0.2, t: 0.1 });
      }
    });
    for (const s of [-1, 1]) {
      onFace(b, s > 0 ? '+x' : '-x', [s * (vw / 2 - 0.05), 0, zf + 1.4], () => balustrade(b, -1.2, 1.2, y2, trim, { h: 0.85, step: 0.2, t: 0.1 }));
    }

    // ---- a terrace wall on the street, iron railing, and the hillside garden
    b.box(24.5, 0.7, 0.5, P.fieldstone, { at: [0, 0, 12.6] });
    b.box(24.7, 0.1, 0.6, tint(P.fieldstone, 0.06), { at: [0, 0.7, 12.6] });
    b.box(2.0, 0.04, 12.6 - (zf + 4.1), P.gravel, { at: [0, 0, (12.6 + zf + 4.1) / 2] });
    shadeTree(b, 9, { at: [-9.5, 0, 8.6], kind: 'round', color: P.leafDark });
    shadeTree(b, 6.5, { at: [9.6, 0, 9.0], kind: 'conifer' });
    shadeTree(b, 8, { at: [7.5, 0, -10.0], kind: 'round' });
    shadeTree(b, 7, { at: [-8.0, 0, -10.5], kind: 'conifer' });
  },
};
