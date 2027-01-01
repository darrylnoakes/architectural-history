import { P, car, datePalm, lamp, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { CX, HS, HW, IW, STONE, Tri, cellRow, churchColliders, cross, flatArch, keep, keepColliders, naveColumns, outerWalls, paving, sanctuaryBlock, smallDome } from './shared';
import { LOW_DOMES, lowDomes, mendCornice, mudFront, patches } from './late';

/** A coach of the 1980s on, front to +Z. */
function coach(b: Builder, x: number, z: number, rotY: number, body: number, band: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      b.box(2.5, 2.5, 10.6, body, { at: [0, 0.55, 0], jitter: false });
      b.box(2.54, 0.35, 10.64, band, { at: [0, 1.15, 0], jitter: false });
      b.box(2.55, 0.85, 10, P.glassDark, { at: [0, 1.85, -0.2], jitter: false, glow: false });
      b.box(2.2, 1.2, 0.1, P.glassDark, { at: [0, 1.5, 5.3], jitter: false, glow: false });
      b.box(1.8, 0.25, 3, tint(body, -0.05), { at: [0, 3.05, -1.5], jitter: false });
      for (const zz of [-3.3, 3.4]) for (const s of [1, -1]) b.log(0.48, 0.3, P.tarmac, { at: [s * 1.12, 0, zz], segs: 8, jitter: false });
    });
  });
}

/** The tall square towers of the new church: open concrete stages and a small dome. */
function newTower(b: Builder, x: number, z: number, cream: number, white: number): void {
  const w = 2.7;
  b.box(w, 15, w, cream, { at: [x, 0, z], jitter: false });
  for (const y of [3.2, 7, 10.8]) for (const f of ['+z', '+x', '-x', '-z'] as const) {
    if (f === '-z' && y < 11) continue;
    const d = f === '+z' ? [0, 1] : f === '-z' ? [0, -1] : f === '+x' ? [1, 0] : [-1, 0];
    flatArch(b, 0.6, 2.2, [x + (d[0] * w) / 2, y, z + (d[1] * w) / 2], f === '+z' ? 0 : f === '-z' ? Math.PI : f === '+x' ? Math.PI / 2 : -Math.PI / 2, { frame: white });
  }
  let y = 15;
  for (const [ww, h] of [[2.7, 3.4], [2.3, 3]] as const) {
    b.box(ww + 0.45, 0.3, ww + 0.45, white, { at: [x, y, z], jitter: false });
    for (const sx of [1, -1]) for (const sz of [1, -1]) b.box(0.45, h, 0.45, cream, { at: [x + sx * (ww / 2 - 0.22), y + 0.3, z + sz * (ww / 2 - 0.22)], jitter: false });
    b.box(ww, 0.45, ww, cream, { at: [x, y + h - 0.15, z], jitter: false });
    y += h + 0.3;
  }
  b.cyl(0.5, 0.7, P.bronze, { at: [x, 16.7, z], rTop: 0.2, segs: 8, jitter: false });
  b.box(2.7, 0.25, 2.7, white, { at: [x, y, z], jitter: false });
  smallDome(b, 1.15, 1.6, white, [x, y + 0.25, z], 12, 4);
  cross(b, 1.4, P.windowLit, [x, y + 1.8, z]);
}

export const revivedMonastery: BuildingDef = {
  id: 'revived-monastery',
  name: 'Full again',
  style: 'Contemporary Coptic',
  date: 'AD 1985',
  summary:
    'Monks have come back, and visitors with them. Coptic monastic life, which had dwindled to a few hundred people, grew again from the 1960s under the patriarchs Kyrillos VI and Shenouda III, and many old houses were reopened. ' +
    'The great walls and the small domed church stand as they were. Beside them are a new concrete church with two tall towers and three domes, three floors of guest rooms, and a high wall with a gate like a castle’s. ' +
    'At the saint’s festival, the mulid, families come by coach and stay for days.',
  materials: ['the limestone walls of about 460', 'reinforced concrete and brick, plastered cream', 'brick domes', 'aluminium windows', 'concrete blocks'],
  modelledOn:
    'No single monastery. The new church, towers, guest block and gate are of a kind built at many Coptic monasteries since the 1970s; the old walls continue the model of the White Monastery near Sohag, where the last houses were cleared from the nave in the 1980s.',
  revisions: [
    {
      year: 2005,
      note:
        'The old sanctuary has been restored: domes repaired, walls cleaned, the ruined nave paved and lit. At the Red Monastery near Sohag a team under the American Research Center in Egypt cleaned and conserved the painted sanctuary in about ten years from 2003.',
    },
  ],
  lookFor: [
    { label: 'New church', note: 'Domes and towers on a concrete frame. The forms are taken from older Coptic churches, the size and the height are new.', at: [15.6, 15.4, 12.5] },
    { label: 'Tall bell towers', note: 'Two open-topped towers crowned with crosses that are lit at night and can be seen across the fields.', at: [11.9, 19.2, 27.3] },
    { label: 'The walls of 460', note: 'The same leaning walls and hollow cornice as fifteen centuries ago, with patches from every repair. Pale lengths of cornice are modern.', at: [CX - 5, 11.4, 15.9] },
    { label: 'The small domed church', note: 'Still used for the daily prayers of the monks, inside the open shell of the great one.', at: [CX, 11.6, -20.6] },
    { label: 'Gate like a castle', note: 'Round towers and battlements in concrete, meant to recall the fortified monasteries of the Middle Ages.', at: [CX - 2.6, 7.4, 31] },
  ],
  build(b) {
    const later = b.since(2005);
    const old = tint(mix(STONE, P.mudPlasterNile, 0.18), -0.02);
    const cream = mix(P.stuccoIvory, P.khedivalOchre, 0.18), white = P.concreteWhite;
    const gone = (s: number, i: number) => (s === 0 && i < 2) || (s === 3 && (i > 6 || i === 3)) || (s === 1 && (i === 4 || i === 5)) || (s === 2 && i === 3);

    // ---- the old church, as the ruin of 1400 left it and the repairs of 1910 mended it
    outerWalls(b, { stone: old, doors: P.mashrabiyaWood, missing: gone });
    mendCornice(b);
    patches(b, tint(STONE, 0.05));
    sanctuaryBlock(b, mix(STONE, P.gypsumWhite, 0.35));
    const lost = [1, 4, 6, 10, 11, 15];
    naveColumns(b, (i) => (i === 3 || i === 13 ? 'pier' : !lost.includes(i)));
    cellRow(b, CX + 8.9, 0.1, -1, 3, { w: 3, len: 3.7, walls: 2, h: 1.15 });
    keep(b, { bridge: 'fixed', worn: true, plaster: tint(P.mudPlasterNile, -0.04) });
    datePalm(b, 9, [CX - 2.6, 0, -5]);

    // ---- the new church on the south side, its front in line with the forecourt
    const X = 15.6, W = 10, zb = 1.4, zf = 26, D = zf - zb, zm = (zb + zf) / 2, top = 9.6;
    b.box(W, top, D, cream, { at: [X, 0, zm], jitter: false });
    b.box(W + 0.4, 0.35, D + 0.4, white, { at: [X, top, zm], jitter: false });
    b.box(W + 0.2, 0.9, D + 0.2, P.limestone, { at: [X, 0, zm], jitter: false });
    b.sym((s) => {
      b.box(0.22, 0.9, D, cream, { at: [X + s * (W / 2 - 0.1), top + 0.35, zm], jitter: false });
      for (let i = 0; i < 6; i++) {
        const z = zb + 2.2 + i * 3.7, turn = (s * Math.PI) / 2;
        flatArch(b, 1, 5.2, [X + (s * W) / 2, 2.3, z], turn, { frame: white, edge: 0.24 });
      }
    });
    b.box(W, 0.9, 0.22, cream, { at: [X, top + 0.35, zb + 0.1], jitter: false });
    b.lathe([[2.6, 0], [2.6, 6.6], [1.9, 7.7], [0, 8.4]], cream, { at: [X, 0, zb], start: Math.PI / 2, sweep: Math.PI, segs: 10, jitter: false });
    // three domes in a row, the middle one the largest
    for (const [z, r, dr] of [[5.6, 2, 1.1], [12.5, 3.2, 1.7], [19.4, 2, 1.1]] as const) {
      b.cyl(r * 1.04, dr, cream, { at: [X, top + 0.35, z], segs: 16, jitter: false });
      for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) * (Math.PI / 4);
        flatArch(b, r * 0.22, dr * 0.72, [X + Math.sin(a) * r * 1.03, top + 0.5, z + Math.cos(a) * r * 1.03], a, {});
      }
      smallDome(b, r, r * 0.98, white, [X, top + 0.35 + dr, z], 14, 4);
      cross(b, r * 0.45, P.kalashGold, [X, top + 0.3 + dr + r * 0.98, z]);
    }
    // the front: a tall arch between the towers, steps, a cross
    b.box(5.4, top + 2, 0.7, cream, { at: [X, 0, zf + 0.35], jitter: false });
    b.extrude([[-2.7, 0], [2.7, 0], [2.4, 0.9], [1.5, 1.7], [0, 2.05], [-1.5, 1.7], [-2.4, 0.9]], 0.7, cream, { at: [X, top + 2, zf + 0.35], jitter: false });
    b.panel(3.4, 7.2, white, { at: [X, 0.9, zf + 0.7], shape: 'round', depth: 0.08 });
    b.panel(2.8, 6.6, P.windowDark, { at: [X, 1.1, zf + 0.7], shape: 'round', depth: 0.12 });
    b.panel(2.2, 2.9, P.mashrabiyaWood, { at: [X, 0.9, zf + 0.7], depth: 0.18 });
    cross(b, 1.7, P.windowLit, [X, top + 0.4, zf + 0.78]);
    b.stairs(4.4, 0.9, 1.5, 5, white, { at: [X, 0, zf + 1.55] });
    b.sym((s) => newTower(b, X + s * 3.75, zf - 0.2 + 1.2, cream, white));
    b.collider(W, D, { at: [X, 0, zm] });
    b.sym((s) => b.collider(2.8, 2.8, { at: [X + s * 3.75, 0, zf + 1] }));

    // ---- the guest block in the other corner: three floors of balconies, a walk of arches at the foot
    const gx = -14.9, gw = 11.6, gz = 22.8, gd = 7.4, gh = 10.2;
    b.box(gw, gh, gd, cream, { at: [gx, 0, gz], jitter: false });
    const dark = new Tri(), slab = new Tri();
    for (let f = 0; f < 3; f++) {
      const y = f * 3.4;
      for (let i = 0; i < 4; i++) {
        const x = gx - gw / 2 + ((i + 0.5) * gw) / 4;
        dark.box(x - 0.75, x + 0.75, y + 0.35, y + 2.5, gz + gd / 2 - 0.05, gz + gd / 2 + 0.03);
        dark.box(x - 0.45, x + 0.45, y + 1.2, y + 2.4, gz - gd / 2 - 0.03, gz - gd / 2 + 0.05);
      }
      if (f) {
        slab.box(gx - gw / 2, gx + gw / 2, y - 0.1, y + 0.12, gz + gd / 2, gz + gd / 2 + 1.3);
        slab.box(gx - gw / 2, gx + gw / 2, y + 0.12, y + 1, gz + gd / 2 + 1.2, gz + gd / 2 + 1.3);
      }
    }
    dark.put(b, P.windowDark);
    slab.put(b, white);
    b.archWall(gw, 3.3, 0.3, white, { at: [gx, 0, gz + gd / 2 + 1.15], openings: 4, openW: 2.2, openH: 2.8, jitter: false });
    b.box(gw + 0.3, 0.8, gd + 0.3, white, { at: [gx, gh, gz], jitter: false });
    b.box(2.6, 2.4, 2.6, cream, { at: [gx - 3.6, gh + 0.8, gz - 1.6], jitter: false });
    b.cyl(0.75, 1.5, P.sintexBlack, { at: [gx + 2.4, gh + 1.2, gz - 1], segs: 8, jitter: false });
    b.collider(gw, gd + 1.3, { at: [gx, 0, gz + 0.65] });

    // ---- the high wall and its gate
    const h = 4.3, wc = tint(cream, -0.05), ZF = 31.2, SX = 21.5;
    b.sym((s) => {
      b.box(0.35, h, 61.6, wc, { at: [s * SX, 0, 0.4], jitter: false });
      b.collider(0.4, 61.6, { at: [s * SX, 0, 0.4] });
    });
    for (const [x0, x1, z] of [[-SX, CX - 3.9, ZF], [CX + 3.9, SX, ZF], [-SX, CX - HW + 0.5, -30.3], [CX + HW - 0.5, SX, -30.3]] as const) {
      b.box(x1 - x0, h, 0.35, wc, { at: [(x0 + x1) / 2, 0, z], jitter: false });
      b.collider(x1 - x0, 0.4, { at: [(x0 + x1) / 2, 0, z] });
    }
    b.archWall(3.6, 6.4, 1.5, cream, { at: [CX, 0, 30.6], openings: 1, openW: 2.7, openH: 4.7, jitter: false });
    b.crenel(3.6, 1.5, cream, { at: [CX, 6.4, 30.6], merlonH: 0.6, merlonW: 0.5, t: 0.3 });
    cross(b, 1.2, white, [CX, 5, 31.38]);
    b.sym((s) => {
      b.cyl(1.35, 7.2, cream, { at: [CX + s * 2.65, 0, 30.45], segs: 12, jitter: false });
      b.cyl(1.52, 0.35, white, { at: [CX + s * 2.65, 6.6, 30.45], segs: 12, jitter: false });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        b.box(0.55, 0.65, 0.3, cream, { at: [CX + s * 2.65 + Math.sin(a) * 1.2, 7.2, 30.45 + Math.cos(a) * 1.2], rotY: a, jitter: false });
      }
      b.collider(2.7, 2.7, { at: [CX + s * 2.65, 0, 30.45] });
    });

    // ---- the festival: coaches, stalls under coloured cloth, strings of bulbs
    b.box(17.5, 0.04, 13.5, tint(P.concrete, 0.06), { at: [1.4, 0, 23], jitter: false });
    b.loose(() => coach(b, 7.6, 21.4, 0.05, P.white, P.hajjBlue));
    b.loose(() => coach(b, 4.2, 21.8, 0.03, P.concreteWhite, P.ablaqRed));
    b.collider(6.2, 10.8, { at: [5.9, 0, 21.6] });
    b.loose(() => {
      for (const [x, z, c] of [[-1.2, 18.2, P.ablaqRed], [-1.2, 21, P.hajjBlue], [-7.7, 18.2, P.khedivalOchre]] as const) {
        b.box(2, 0.85, 1.1, P.cedarMast, { at: [x, 0, z], jitter: false });
        b.box(1.8, 0.25, 0.9, x < -5 ? P.reliefYellow : P.marigold, { at: [x, 0.85, z], jitter: false });
        for (const sx of [1, -1]) for (const sz of [1, -1]) b.box(0.07, 2.3, 0.07, P.iron, { at: [x + sx * 1.1, 0, z + sz * 0.9], jitter: false });
        b.gable(2.5, 2.1, 0.5, c, { at: [x, 2.3, z], thick: 0.05, jitter: false });
        b.box(0.14, 0.14, 0.14, P.windowLit, { at: [x, 2.1, z], jitter: false });
        b.light([x, 0.06, z + 0.4], 2.4);
      }
    });
    car(b, 'modern', P.white, [-6.9, 0, 27.2], 0);
    lamp(b, 'modern', [1.2, 0, 25], Math.PI);
    // bulbs from the gate to the old west door
    const wire = (z: number) => 6.2 - 1.5 * Math.sin(((z - 17) / 13) * Math.PI);
    for (let i = 0; i < 8; i++) {
      const z = 17 + (13 * i) / 8, z1 = 17 + (13 * (i + 1)) / 8;
      b.beam([CX, wire(z), z], [CX, wire(z1), z1], 0.04, 0.04, P.iron, { jitter: false });
      b.loose(() => {
        if (i) b.box(0.18, 0.22, 0.18, P.windowLit, { at: [CX, wire(z) - 0.22, z], jitter: false });
      });
    }
    // a garden behind the new church
    b.lasting(() => b.box(9.4, 0.12, 8, P.berseemGreen, { at: [15.9, 0, -25], jitter: false }));
    datePalm(b, 7, [12.6, 0, -23]);

    // ---- the sanctuary, before and after its restoration
    if (!later) {
      b.box(IW * 2, 0.05, 31, tint(P.desertSand, -0.03), { at: [CX, 0, -1.7], jitter: false });
      mudFront(b, P.mudPlasterNile);
      lowDomes(b, mix(P.mudPlasterNile, P.limewashNile, 0.35));
    } else {
      paving(b, tint(P.thebanLimestone, 0.02));
      mudFront(b, P.limewashNile);
      lowDomes(b, tint(P.limewashNile, 0.02));
      for (const [x, z, r] of LOW_DOMES) cross(b, 0.55, P.iron, [CX + x, HS + 1.1 + r * 0.78, z]);
      // low lights along the nave, a rail and an information board without words
      for (const s of [1, -1]) for (const z of [-13, -7, -1, 5]) {
        b.box(0.2, 0.4, 0.2, P.windowLit, { at: [CX + s * 3.6, 0.06, z], jitter: false });
        b.light([CX + s * 3.6, 0.08, z], 2.2);
      }
      b.box(1.5, 1, 0.08, P.hajjBlue, { at: [CX + 3.2, 0.9, 11.6], jitter: false });
      for (const s of [1, -1]) b.box(0.07, 0.95, 0.07, P.iron, { at: [CX + 3.2 + s * 0.6, 0, 11.6], jitter: false });
    }
    churchColliders(b, false);
    keepColliders(b);
  },
};
