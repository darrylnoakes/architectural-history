import * as THREE from 'three';
import { P, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { addTris, band, flatPoly, horseshoe, strip, type Pt } from './shared';

/*
 * An arts centre in the new district, standing on its own plot (60 x 50, its glass front and plaza to
 * +Z, toward the lake; service yard and car park at -Z). One long low building under a sweeping metal
 * roof that rises over the grand theatre's fly tower and falls toward both ends; under it a ring of
 * glass walls round a foyer, with the theatre (a bronze-clad drum and its fly tower) at the west end
 * and a block of cinemas at the east. The cut-away lifts the roof and the tops of the halls.
 */

const ZC = -3.0; // centre of the plan, front to back
const RX = 28.0; // half length of the roof
const RZ = 19.0; // half depth of the roof
const GX = 25.6; // half length of the glass wall
const GZ = 16.8; // half depth of the glass wall
const PODIUM = 0.6;
const TX = -8.0; // centre of the grand theatre
const TZ = 4.0; // centre of its auditorium drum
const TR = 9.0; // the drum's radius
const TH = 13.5; // the drum's height
const FZ0 = -12.0; // back of the fly tower
const FZ1 = -3.5; // the proscenium
const FH = 15.0; // fly tower height
const SF = PODIUM + 1.1; // stage floor

/** The roof's height at a point: high over the theatre, falling to both ends and to the front and back. */
function roofY(x: number, z: number): number {
  const h = 10.5 + 11 * Math.exp(-(((x - TX) / 15) ** 2));
  const t = Math.min(1, Math.abs(z - ZC) / RZ);
  return h - (h - 7.5) * 0.5 * t * t;
}

/** A plan outline between a rectangle and an ellipse (a superellipse), n points, anticlockwise from +X. */
function outline(ax: number, az: number, n: number, e = 0.35): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pts.push([ax * Math.sign(c) * Math.abs(c) ** e, ZC + az * Math.sign(s) * Math.abs(s) ** e]);
  }
  return pts;
}

export const artsCentre: BuildingDef = {
  id: 'arts-centre',
  name: 'Culture and arts centre',
  style: 'Contemporary (glass and metal, 2000s)',
  date: '2007',
  summary:
    'The new districts laid out round Chinese cities from the 1990s were given grand cultural buildings to anchor them, often by international architects: a theatre for touring opera, ballet and musicals, cinemas, galleries and restaurants under one roof, set on a plaza by a lake or a park. ' +
    'This one is a long, low building under a sweeping metal roof that swells over the fly tower of the grand theatre, with walls of glass round a great foyer. The theatre sits inside it as a bronze-clad drum; a block of cinemas fills the other end. At night the glass glows and the plaza is lit from the ground. Select it to see in: the roof lifts off.',
  materials: ['steel frame', 'aluminium roof cladding', 'structural glass walls', 'bronze-coloured metal panels', 'granite paving', 'concrete'],
  modelledOn:
    'The Suzhou Culture and Arts Centre, by Paul Andreu, completed in 2007 on the east shore of Jinji Lake in the Suzhou Industrial Park, with a grand theatre, cinemas and galleries under one roof. ' +
    'The arrangement of theatre and cinemas under one sweeping roof behind glass follows it loosely; the shape of the roof, the plan and the halls here are generic.',
  influences: ['industrial-park', 'modern-movement'],
  lookFor: [
    { label: 'Sweeping metal roof', note: 'One roof over everything, rising over the theatre’s fly tower and falling away to the ends, its deep eaves shading the glass.', at: [TX, roofY(TX, ZC) + 0.4, ZC] },
    { label: 'Glass walls', note: 'Walls of glass all round the foyer, so the halls inside stand in view by day and the whole building glows at night.', at: [10.0, 4.0, ZC + GZ + 0.2] },
    { label: 'Grand theatre', note: 'A drum clad in bronze-coloured metal holds the auditorium, horseshoe tiers round a stage with a tall fly tower behind it for the scenery.', at: [TX + TR, 8.0, TZ] },
    { label: 'Cinemas', note: 'A block of cinemas of different sizes at the east end, each a windowless box with raked seats and a screen.', at: [15.0, 9.0, -3.0] },
    { label: 'Plaza and pool', note: 'A paved plaza with a long shallow pool in front, the approach from the lakeside promenade.', at: [0, 0.3, 19.0] },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const metal = tint(b.pick([P.aluminium, P.zinc, tint(P.aluminium, -0.05)]), b.range(-0.02, 0.02));
    const soffit = tint(P.concreteWhite, -0.04);
    const stone = tint(b.pick([P.granite, P.jinshanGranite]), b.range(-0.02, 0.02));
    const bronze = tint(b.pick([P.bronze, mix(P.bronze, P.gold, 0.3)]), b.range(-0.02, 0.02));
    const dark = tint(P.concreteDark, -0.05);
    const seat = tint(P.lacquerRed, -0.08);
    const wood = tint(P.tungOilWood, 0.04);
    const glass = mix(P.glassBlue, P.glass, 0.5);

    // ------------------------------------------------ the podium, the foyer floor
    const roofLine = outline(RX, RZ, 40);
    const glassLine = outline(GX, GZ, 40);
    const podLine = outline(RX - 0.4, RZ - 0.4, 40);
    flatPoly(b, podLine, PODIUM, tint(stone, 0.04));
    strip(b, [...podLine, podLine[0]].map(([x, z]) => [x, z, 0, PODIUM] as [number, number, number, number]), tint(stone, -0.06));
    b.stairs(14.0, PODIUM, 1.6, 4, stone, { at: [0, 0, ZC + RZ + 0.6] });

    // ------------------------------------------------ the glass walls and their mullions
    const gpts = [...glassLine, glassLine[0]];
    const gt: number[] = [];
    for (let i = 0; i < gpts.length - 1; i++) {
      const [x0, z0] = gpts[i];
      const [x1, z1] = gpts[i + 1];
      const t0 = roofY(x0, z0) - 0.7;
      const t1 = roofY(x1, z1) - 0.7;
      gt.push(x0, PODIUM, z0, x1, PODIUM, z1, x1, t1, z1, x0, PODIUM, z0, x1, t1, z1, x0, t0, z0);
    }
    addTris(b, gt, glass, { mat: 'glass', jitter: false });
    for (let i = 0; i < glassLine.length; i++) {
      const [x, z] = glassLine[i];
      const h = roofY(x, z) - 0.9 - PODIUM;
      b.box(0.18, h, 0.18, tint(P.steel, 0.1), { at: [x, PODIUM, z], jitter: false });
    }
    // the ground storey's glass, darker, with the lit foyer behind it by night (some panes lit after dark)
    for (let i = 0; i < glassLine.length; i++) {
      const [x0, z0] = glassLine[i];
      const [x1, z1] = glassLine[(i + 1) % glassLine.length];
      const k = 1 + 0.08 / Math.hypot((x0 + x1) / 2, (z0 + z1) / 2 - ZC);
      const mx = ((x0 + x1) / 2) * k;
      const mz = ZC + ((z0 + z1) / 2 - ZC) * k;
      if (Math.abs(mx) < 6.5 && mz > 0) continue; // the doors
      const len = Math.hypot(x1 - x0, z1 - z0);
      b.box(len - 0.25, 3.4, 0.05, P.glassDark, { at: [mx, PODIUM, mz], rotY: Math.atan2(-(z1 - z0), x1 - x0), jitter: false });
    }
    // the glass doors in the middle of the front
    for (const x of [-4.5, -1.5, 1.5, 4.5]) b.box(2.4, 3.0, 0.12, P.glassDark, { at: [x, PODIUM, ZC + GZ + 0.1], mat: 'glass' });

    // ------------------------------------------------ the grand theatre: drum, fly tower, stage, tiers
    b.group({ at: [TX, 0, 0] }, () => {
      const gap = Math.PI / 5.5;
      b.lathe([[TR, PODIUM], [TR, TH], [TR - 0.5, TH], [TR - 0.5, PODIUM]], bronze, { at: [0, 0, TZ], segs: 28, start: Math.PI + gap, sweep: Math.PI * 2 - gap * 2 });
      // bands round the drum
      for (const y of [5.0, 10.0]) b.lathe([[TR + 0.12, y], [TR + 0.12, y + 0.3], [TR - 0.1, y + 0.3], [TR - 0.1, y]], tint(bronze, -0.15), { at: [0, 0, TZ], segs: 28, start: Math.PI + gap, sweep: Math.PI * 2 - gap * 2 });
      // the fly tower
      const fw = 7.0;
      const fd = FZ1 - FZ0;
      b.sym((s) => b.box(0.5, FH, fd, dark, { at: [s * fw, PODIUM, (FZ0 + FZ1) / 2] }));
      b.box(fw * 2 + 0.5, FH, 0.5, dark, { at: [0, PODIUM, FZ0 + 0.25] });
      b.archWall(fw * 2 - 0.5, FH - PODIUM, 0.5, dark, { at: [0, PODIUM, FZ1], facing: '+z', openings: 1, openW: 12.0, openH: 8.5, sill: SF - PODIUM, shape: 'rect' });
      b.box(fw * 2 - 0.5, SF - PODIUM, fd - 0.5, tint(wood, -0.25), { at: [0, PODIUM, (FZ0 + FZ1) / 2] });
      b.box(12.4, SF - PODIUM, 2.0, tint(wood, -0.2), { at: [0, PODIUM, FZ1 + 1.0] }); // the forestage
      b.box(11.0, 7.0, 0.1, mix(P.glass, P.white, 0.5), { at: [0, SF, FZ0 + 0.6] }); // a lit cyclorama
      b.loose(() => { b.sym((s) => b.box(1.4, 8.0, 0.3, tint(P.lacquerRed, -0.05), { at: [s * 5.6, SF, FZ1 - 0.4] })); });
      for (const [x, c] of [[-1.5, P.white], [0.4, tint(P.glassBlue, 0.1)], [2.0, P.white]] as [number, number][]) b.figure({ at: [x, SF, FZ1 - 2.5 + x * 0.3], color: c });
      // stalls raked toward the back of the drum, two horseshoe balconies above
      const zc = TZ - 1.0;
      for (let r = 0; r < 6; r++) {
        const a = horseshoe(3.0 + r * 0.95, 2.6 + r * 0.95, FZ1 + 1.6, zc, 12);
        const c = horseshoe(3.95 + r * 0.95, 3.55 + r * 0.95, FZ1 + 1.6, zc, 12);
        band(b, a, c, PODIUM + 0.3 + r * 0.32, r % 2 ? seat : tint(seat, -0.06));
      }
      for (const [y, ai] of [[5.8, 6.2], [9.0, 6.8]] as [number, number][]) {
        const edge = horseshoe(ai, ai - 0.4, FZ1 + 2.6, zc, 12);
        const back = horseshoe(TR - 0.6, TR - 1.0, FZ1 + 2.6, zc, 12);
        band(b, edge, back, y, seat);
        strip(b, edge.map(([x, z]) => [x, z, y - 0.4, y + 1.0] as [number, number, number, number]), tint(P.cream, -0.05));
        strip(b, edge.map(([x, z]) => [x, z, y + 0.9, y + 1.05] as [number, number, number, number]), tint(P.gold, -0.05));
      }
      if (!cutaway) {
        b.cyl(TR + 0.3, 0.4, tint(bronze, -0.1), { at: [0, TH, TZ], segs: 28 });
        b.box(fw * 2 + 0.5, 0.5, fd + 0.5, dark, { at: [0, FH, (FZ0 + FZ1) / 2] });
      } else {
        for (const z of [FZ0 + 2.5, FZ0 + 5.0, FZ0 + 7.5]) b.box(fw * 2 - 0.5, 0.3, 0.3, tint(P.steel, -0.1), { at: [0, FH - 1.0, z] }); // the fly grid
      }
    });
    b.light([TX, SF, FZ1 - 2.5], 6.0, 0xfff2e0);
    b.light([TX, PODIUM, TZ], 7.0, 0xffe6c8);

    // ------------------------------------------------ the cinemas: four boxes at the east end
    const cin: [number, number, number, number][] = [
      // centre x, centre z, width, depth
      [10.6, -11.0, 8.6, 9.6],
      [20.0, -10.0, 8.6, 8.0],
      [10.6, 1.0, 8.6, 12.0],
      [20.0, 0.4, 8.6, 10.6],
    ];
    const CH = 8.6;
    for (const [cx, cz, w, d] of cin) {
      const t = 0.3;
      b.sym((s) => b.box(t, CH, d, dark, { at: [cx + s * (w / 2 - t / 2), PODIUM, cz] }));
      b.box(w, CH, t, dark, { at: [cx, PODIUM, cz - d / 2 + t / 2] });
      b.box(w, CH, t, dark, { at: [cx, PODIUM, cz + d / 2 - t / 2] });
      b.box(w - 1.6, 3.4, 0.06, P.white, { at: [cx, PODIUM + 1.4, cz - d / 2 + t + 0.05], jitter: false }); // the screen
      const rows = Math.floor((d - 3.0) / 1.0);
      for (let r = 0; r < rows; r++) {
        const z = cz - d / 2 + 2.6 + r * 1.0;
        const y = PODIUM + r * 0.3;
        b.box(w - t * 2, r * 0.3 + 0.05, 1.0, tint(dark, 0.1), { at: [cx, PODIUM, z], jitter: false });
        b.box(w - 1.6, 0.5, 0.5, seat, { at: [cx, y, z + 0.15] });
      }
      if (!cutaway) b.box(w, 0.3, d, tint(dark, 0.05), { at: [cx, PODIUM + CH, cz] });
    }
    // a lit name board on the cinema block facing the foyer, LED by night
    b.box(6.0, 1.0, 0.1, P.neonBlue, { at: [10.6, 5.4, 7.06], jitter: false });

    // ------------------------------------------------ the roof: a skin of metal over everything, lifted when selected
    if (!cutaway) {
      const rings = 8;
      const top: number[] = [];
      const under: number[] = [];
      const pt = (i: number, k: number): [number, number] => {
        const [x, z] = roofLine[i % roofLine.length];
        const f = k / rings;
        return [x * f, ZC + (z - ZC) * f];
      };
      for (let k = 0; k < rings; k++) {
        for (let i = 0; i < roofLine.length; i++) {
          const q = [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)];
          const v = q.map(([x, z]) => [x, roofY(x, z), z]);
          const w = q.map(([x, z]) => [x, roofY(x, z) - 0.45, z]);
          // the upper surface faces up (anticlockwise seen from above), the soffit down
          top.push(...v[0], ...v[2], ...v[1], ...v[0], ...v[3], ...v[2]);
          under.push(...w[0], ...w[1], ...w[2], ...w[0], ...w[2], ...w[3]);
        }
      }
      addTris(b, top, metal, { jitter: false });
      addTris(b, under, soffit, { jitter: false });
      const edge = [...roofLine, roofLine[0]];
      strip(b, edge.map(([x, z]) => [x, z, roofY(x, z) - 0.45, roofY(x, z)] as [number, number, number, number]), tint(metal, -0.1));
      // seams running across the roof
      for (const x of [-20, -12, -4, 4, 12, 20]) {
        const zr = RZ * Math.max(0, 1 - Math.abs(x / RX) ** (1 / 0.35)) ** 0.35 - 0.3;
        const pts: THREE.Vector3[] = [];
        for (let j = 0; j <= 8; j++) {
          const z = ZC - zr + (2 * zr * j) / 8;
          pts.push(new THREE.Vector3(x, roofY(x, z) + 0.04, z));
        }
        for (let j = 0; j < 8; j++) b.beam(pts[j].toArray() as [number, number, number], pts[j + 1].toArray() as [number, number, number], 0.12, 0.08, tint(metal, -0.12));
      }
    } else {
      // the steel ribs that carry the roof, left in place when it is lifted
      for (const x of [-20, -4, 12]) {
        const zr = RZ * Math.max(0, 1 - Math.abs(x / RX) ** (1 / 0.35)) ** 0.35 - 2.6;
        const pts: [number, number, number][] = [];
        for (let j = 0; j <= 6; j++) {
          const z = ZC - zr + (2 * zr * j) / 6;
          pts.push([x, roofY(x, z) - 0.7, z]);
        }
        for (let j = 0; j < 6; j++) b.beam(pts[j], pts[j + 1], 0.3, 0.5, tint(P.steel, 0.1));
      }
    }

    // ------------------------------------------------ inside the foyer, and the plaza in front
    for (const [x, z] of [[2.0, 9.0], [-1.0, 11.0], [4.5, 12.2], [17.0, 10.0], [-19.0, 6.0], [0.5, -14.0]] as [number, number][]) {
      b.figure({ at: [x, PODIUM, z], color: b.pick([P.lacquerBlack, P.glassBlue, P.white, tint(P.lacquerRed, 0.1)]) });
    }
    b.loose(() => {
      b.box(1.2, 1.1, 1.2, wood, { at: [2.5, PODIUM, 4.0] }); // a ticket desk
      b.box(5.0, 1.1, 1.0, wood, { at: [2.5, PODIUM, 4.0] });
    });
    b.box(46.0, 0.06, 8.4, tint(P.paving, 0.06), { at: [0, 0, ZC + RZ + 5.2], jitter: false });
    b.box(30.0, 0.2, 3.0, stone, { at: [0, 0, ZC + RZ + 5.0] }); // the pool's kerb
    b.box(29.4, 0.06, 2.4, P.water, { at: [0, 0.18, ZC + RZ + 5.0], mat: 'glass', jitter: false });
    b.sym((s) => {
      for (const x of [17.5, 21.5, 25.5]) b.tree(5.5 + b.range(-0.5, 0.5), { at: [s * x, 0, ZC + RZ + 5.6], kind: 'round' });
      // uplights in the plaza paving, LED by night
      for (const x of [3.0, 9.0, 15.0]) {
        b.box(0.3, 0.06, 0.3, P.windowLit, { at: [s * x, 0.04, ZC + RZ + 2.6], jitter: false });
        b.light([s * x, 0, ZC + RZ + 2.6], 3.0, 0xe8f0ff);
      }
    });
    for (const x of [-18, -6, 6, 18]) b.light([x, PODIUM, 6.0], 6.5, 0xfff4e6); // the foyer glowing through the glass

    b.collider(GX * 2, GZ * 2, { at: [0, 0, ZC] });
  },
};
