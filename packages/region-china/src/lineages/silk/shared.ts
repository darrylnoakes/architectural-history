import { P, facingAngle, linspace, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Silk Works lineage. The plot is 36 m along the street (X) by 26 m deep (Z),
 * front (+Z) on the street. The first four stages stand on it; the filature, the township workshop
 * and the park factory stand alone on ground of their own, and the state factory of 1958 and the
 * creative park of 2012 are one model (`stateFactory`), built with the same code and numbers so that
 * only what the reuse changes is replaced in the town.
 */

export const PLOT = { W: 36, D: 26 };

/** A plan-view straight wall along X (or Z) from a0 to a1, `t` thick, h high, standing on the ground. */
export function wallX(b: Builder, x0: number, x1: number, z: number, h: number, t: number, color: number): void {
  b.box(x1 - x0, h, t, color, { at: [(x0 + x1) / 2, 0, z] });
}
export function wallZ(b: Builder, z0: number, z1: number, x: number, h: number, t: number, color: number): void {
  b.box(t, h, z1 - z0, color, { at: [x, 0, (z0 + z1) / 2] });
}

/**
 * Abstract brush strokes filling w × h: `n` characters' worth of short bars, in a row or a column.
 * They stand for writing without being writing (no real or fake characters). `at` is the bottom
 * centre of the area on the surface, `facing` the way the surface faces.
 */
export function strokes(
  b: Builder,
  w: number,
  h: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; weight?: number },
): void {
  const n = o.n ?? 3;
  const vertical = o.vertical ?? false;
  const c = vertical ? Math.min(w * 0.85, (h / n) * 0.85) : Math.min(h * 0.85, (w / n) * 0.85);
  const t = c * (o.weight ?? 0.13);
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    for (let i = 0; i < n; i++) {
      const k = i - (n - 1) / 2;
      const cx = vertical ? 0 : (k * w) / n;
      const cy = vertical ? h / 2 - (k * h) / n : h / 2;
      const m = 2 + Math.floor(b.rand() * 3);
      for (let j = 0; j < m; j++) {
        const kind = b.rand();
        let len = c * 0.75;
        let a = 0;
        if (kind < 0.35) len = c * b.range(0.5, 0.8);
        else if (kind < 0.6) {
          a = Math.PI / 2;
          len = c * b.range(0.55, 0.85);
        } else if (kind < 0.85) {
          a = b.pick([0.75, -0.75, 0.55]);
          len = c * b.range(0.35, 0.55);
        } else {
          len = t * 1.3;
          a = 0.6;
        }
        const x = cx + b.range(-0.22, 0.22) * c;
        const y = cy + b.range(-0.25, 0.25) * c;
        b.box(len, t, 0.03, ink, { at: [x, y - t / 2, 0.01], rot: [0, 0, a], jitter: false });
      }
    }
  });
}

/** A signboard or plaque: a framed board with abstract strokes, flat on a wall (`at` its bottom centre on the surface). */
export function plaque(
  b: Builder,
  w: number,
  h: number,
  board: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; frame?: number },
): void {
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.box(w + 0.12, h + 0.12, 0.08, o.frame ?? tint(board, -0.12), { at: [0, -0.06, 0.04] });
    b.box(w, h, 0.04, board, { at: [0, 0, 0.1], jitter: false });
    strokes(b, w * 0.86, h * 0.86, ink, { at: [0, h * 0.07, 0.14], n: o.n, vertical: o.vertical });
  });
}

/** A person at work, seated: the kit figure scaled down, facing local +Z turned by rotY. */
export function seated(b: Builder, at: Vec3, rotY: number, color: number = P.doorBlue): void {
  return b.loose(() => {
    b.group({ at, rotY, scale: 0.72 }, () => b.figure({ color }));
  });
}

/** Raw silk: the pale gold-white of reeled thread and of warps on the loom. */
export const SILK = 0xf1e8cf;

/**
 * A treadle loom with an inclined warp, of the kind carved on Han tomb reliefs: a low frame on the
 * ground, the warp stretched on a frame sloping up away from the weaver, two treadles, a bench.
 * Local frame: the weaver sits at +Z facing -Z.
 */
export function inclinedLoom(b: Builder, at: Vec3, rotY: number, timber: number, warp: number = SILK): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => {
        b.box(0.08, 0.12, 1.9, timber, { at: [s * 0.38, 0, 0] });
        b.box(0.08, 0.95, 0.08, timber, { at: [s * 0.38, 0, -0.35] });
        b.beam([s * 0.38, 0.45, 0.62], [s * 0.38, 1.5, -0.55], 0.08, 0.08, timber);
      });
      b.log(0.07, 0.9, timber, { at: [0, 1.42, -0.55], segs: 6 }); // warp beam
      b.log(0.06, 0.9, timber, { at: [0, 0.4, 0.62], segs: 6 }); // cloth beam
      b.beam([0, 0.53, 0.55], [0, 1.48, -0.48], 0.66, 0.02, warp); // the warp
      b.box(0.76, 0.08, 0.1, timber, { at: [0, 0.98, 0.12] }); // the batten
      for (const x of [-0.12, 0.12]) b.beam([x, 0.03, 0.75], [x, 0.12, -0.15], 0.08, 0.04, tint(timber, -0.06));
      b.box(0.8, 0.42, 0.32, tint(timber, 0.05), { at: [0, 0, 1.08] }); // bench
      seated(b, [0, 0.3, 1.05], Math.PI, P.doorBlue);
    });
  });
}

/**
 * The Chinese drawloom (hualouji, "loom with a flower tower"): a long frame, the warp running nearly
 * level from the warp beam at the back to the weaver at the front, and in the middle the tower on
 * which the drawboy sits pulling the cords of the pattern harness, about four metres up at his head.
 * Local frame: the weaver sits at +Z facing -Z. About 5.8 m long and 1.3 m wide.
 */
export function drawloom(b: Builder, at: Vec3, rotY: number, timber: number, warp: number = SILK, drawboy = true): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const x = 0.62;
      const top = 3.5;
      b.sym((s) => {
        // the side rails on their legs
        b.box(0.1, 0.12, 5.6, timber, { at: [s * x, 0.95, -0.1] });
        for (const z of [-2.7, 0.9, 2.5]) b.box(0.1, 0.95, 0.1, timber, { at: [s * x, 0, z] });
        // the posts of the tower
        for (const z of [-1.4, -0.3]) b.box(0.11, top, 0.11, timber, { at: [s * x, 0, z] });
        b.box(0.1, 0.1, 1.3, timber, { at: [s * x, top - 0.1, -0.85] });
        // the frame of the batten (reed), hung from a bar over the weaver
        b.box(0.08, 1.2, 0.08, timber, { at: [s * x, 1.07, 1.6] });
      });
      b.box(x * 2 + 0.1, 0.1, 0.1, timber, { at: [0, 2.27, 1.6] });
      b.box(x * 2 - 0.1, 0.5, 0.08, tint(timber, -0.08), { at: [0, 0.98, 1.5] }); // the batten
      b.log(0.1, x * 2 + 0.2, timber, { at: [0, 0.92, -2.72], segs: 6 }); // warp beam
      b.log(0.08, x * 2 + 0.2, timber, { at: [0, 0.82, 2.3], segs: 6 }); // cloth beam
      b.beam([0, 1.1, -2.65], [0, 0.98, 2.2], x * 2 - 0.2, 0.02, warp); // the warp
      // the drawboy's seat high in the tower, and the pattern harness of cords hanging from its top
      b.box(x * 2 + 0.1, 0.08, 1.2, tint(timber, 0.04), { at: [0, 2.45, -0.85] });
      b.box(x * 2 + 0.1, 0.1, 0.1, timber, { at: [0, top - 0.1, -1.4] });
      b.box(x * 2 + 0.1, 0.1, 0.1, timber, { at: [0, top - 0.1, -0.3] });
      b.box(x * 2 - 0.3, top - 1.15, 0.03, tint(warp, -0.08), { at: [0, 1.05, -0.3] }); // the harness cords
      b.box(x * 2 - 0.3, 0.85, 0.03, tint(warp, -0.14), { at: [0, 0.12, -0.3] }); // the leashes and their weights below
      b.box(x * 2 - 0.2, 0.08, 0.2, P.iron, { at: [0, 0.08, -0.3] });
      // the weaver's bench and the treadles
      b.box(0.9, 0.5, 0.4, tint(timber, 0.05), { at: [0, 0, 3.05] });
      for (const t of [-0.15, 0.15]) b.beam([t, 0.03, 2.7], [t, 0.15, 1.4], 0.08, 0.05, tint(timber, -0.06));
      seated(b, [0, 0.36, 2.95], Math.PI, P.doorBlue);
      if (drawboy) seated(b, [0, 2.5, -0.95], Math.PI, tint(P.doorBlue, 0.12));
    });
  });
}

/** A rack of round bamboo trays of silkworms on mulberry leaves: four poles and `n` trays. Local, about 1 m square. */
export function trayRack(b: Builder, at: Vec3, rotY: number, n = 5): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) b.cyl(0.035, 0.45 + n * 0.36, P.bamboo, { at: [x, 0, z], segs: 4 });
      for (let i = 0; i < n; i++) {
        const y = 0.35 + i * 0.36;
        b.cyl(0.5, 0.06, tint(P.bamboo, 0.06), { at: [0, y, 0], segs: 9 });
        b.cyl(0.42, 0.02, tint(P.mulberry, 0.12), { at: [0, y + 0.06, 0], segs: 9 });
      }
    });
  });
}

/** A mulberry tree pruned low for picking: a short thick trunk, knuckled heads and a round crown. */
export function mulberryTree(b: Builder, at: Vec3, h = 2.8): void {
  return b.lasting(() => {
    b.cyl(0.14, h * 0.36, P.bark, { at, segs: 5, rTop: 0.12 });
    b.sphere(0.2, P.bark, { at: [at[0], at[1] + h * 0.36, at[2]], segs: 5 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + at[0];
      b.blob(h * 0.2, P.mulberry, { at: [at[0] + Math.cos(a) * h * 0.14, at[1] + h * 0.6 + i * 0.12, at[2] + Math.sin(a) * h * 0.14], stretch: [1, 0.8, 1], detail: 0 });
    }
  });
}

/** A black roadster bicycle along local X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.52, 0.52]) b.log(0.33, 0.04, 0x1d1d1f, { at: [x, 0, -0.02], axis: 'z', segs: 7, jitter: false });
      b.beam([-0.52, 0.33, 0], [-0.1, 0.84, 0], 0.04, 0.04, color);
      b.beam([-0.1, 0.84, 0], [0.45, 0.95, 0], 0.04, 0.04, color);
      b.beam([0.45, 0.95, 0], [0.52, 0.33, 0], 0.04, 0.04, color);
      b.beam([-0.52, 0.33, 0], [0.45, 0.88, 0], 0.04, 0.04, color);
    });
  });
}

/**
 * A lorry, nose toward local +Z. 'bonnet': the Chinese lorry of the 1960s to 1980s (the Jiefang and
 * Dongfeng type), a cab behind a long bonnet and a timber-sided bed. 'cabover': the flat-fronted
 * box van of the 1990s on.
 */
export function lorry(b: Builder, style: 'bonnet' | 'cabover', color: number, at: Vec3, rotY: number, load?: number): void {
  return b.loose(() => {
    const tyre = 0x1d1d1f;
    b.group({ at, rotY }, () => {
      if (style === 'bonnet') {
        b.box(1.9, 0.3, 6.6, 0x26282a, { at: [0, 0.55, -0.2] });
        b.box(1.5, 0.85, 1.6, color, { at: [0, 0.85, 2.15] }); // bonnet
        b.box(1.5, 0.18, 0.12, tint(P.steel, -0.1), { at: [0, 0.9, 2.98] }); // radiator grille
        b.sym((s) => b.box(0.45, 0.25, 1.5, tint(color, -0.08), { at: [s * 0.98, 0.95, 2.2] })); // wings
        b.box(2.1, 1.45, 1.55, color, { at: [0, 0.85, 0.65] }); // cab
        b.box(2.12, 0.08, 1.6, tint(color, -0.08), { at: [0, 2.3, 0.65] });
        b.panel(1.7, 0.6, P.windowDark, { at: [0, 1.55, 1.43], facing: '+z', glow: false });
        b.sym((s) => b.panel(0.8, 0.55, P.windowDark, { at: [s * 1.05, 1.55, 0.75], facing: s > 0 ? '+x' : '-x', glow: false }));
        // the bed, with drop sides of boards
        const bed = tint(P.tungOilWood, -0.04);
        b.box(2.3, 0.12, 3.9, bed, { at: [0, 0.85, -1.85] });
        b.box(2.3, 0.6, 0.08, bed, { at: [0, 0.97, 0.12] });
        b.box(2.3, 0.6, 0.08, bed, { at: [0, 0.97, -3.82] });
        b.sym((s) => b.box(0.08, 0.6, 3.9, bed, { at: [s * 1.12, 0.97, -1.85] }));
        if (load !== undefined) b.box(1.9, 0.8, 3.0, load, { at: [0, 0.97, -1.9] });
        for (const z of [2.1, -1.4, -2.55]) b.sym((s) => b.log(0.48, 0.3, tyre, { at: [s * 0.9, 0, z], segs: 8 }));
      } else {
        b.box(2.2, 0.3, 7.4, 0x26282a, { at: [0, 0.6, -0.3] });
        b.box(2.3, 2.1, 1.7, color, { at: [0, 0.75, 2.45] }); // cab over the engine
        b.panel(2.0, 0.85, P.windowDark, { at: [0, 1.75, 3.3], facing: '+z', glow: false });
        b.box(2.32, 0.2, 0.1, tint(P.steel, -0.15), { at: [0, 0.8, 3.32] });
        b.box(2.45, 2.7, 5.6, load ?? P.cladWhite, { at: [0, 0.9, -1.3] }); // the box
        for (const z of [2.3, -2.1, -3.2]) b.sym((s) => b.log(0.5, 0.32, tyre, { at: [s * 0.95, 0, z], segs: 8 }));
      }
    });
  });
}

/** A flagpole with flags; `flags` are the colours, hung one above the other on separate poles side by side. */
export function flagpoles(b: Builder, at: Vec3, flags: number[], h = 11): void {
  const xs = linspace(flags.length, -(flags.length - 1) * 1.2, (flags.length - 1) * 1.2);
  b.box(flags.length * 2.4 + 0.6, 0.35, 2.2, P.concreteWhite, { at });
  flags.forEach((c, i) => {
    const x = at[0] + xs[i];
    const tall = i === Math.floor(flags.length / 2) ? h : h - 1.2;
    b.cyl(0.06, tall, P.stainless, { at: [x, at[1] + 0.35, at[2]], segs: 6, rTop: 0.04 });
    b.loose(() => b.box(1.45, 0.95, 0.03, c, { at: [x + 0.75, at[1] + tall - 0.75, at[2]], jitter: false }));
  });
}

/** A five-pointed star `r` across its points, flat, upright, facing `facing` at `at` (its centre). */
export function star(b: Builder, r: number, color: number, at: Vec3, facing: Facing = '+z', depth = 0.12): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  b.group({ at, rotY: facingAngle(facing) }, () => b.extrude(pts, depth, color, { jitter: false }));
}

// ------------------------------------------------------------------ the state factory, 1958 and 2012

/** The weaving sheds: column lines, wall height, the teeth of the roof. */
const SHED = { x0: -23, x1: 23, z0: -18.8, z1: -1.6, H: 5.2, teeth: 4, t: 3.0 };
const OFFICE = { x: -14, z: 9, W: 17, D: 8.6, fl: 3.5, n: 3 };
const TOWER = { x: 16.5, z: 7.5 };
const WALL = { x: 24.6, zb: -19.6, zf: 19.4, h: 2.4, gate: 4.2 };

/**
 * A state silk factory of the work-unit years (`reused` false), and the same compound as a creative
 * park after 2012 (`reused` true). The surviving parts are built first, by the same code with the
 * same numbers, and only their colours follow `reused`; what the reuse adds comes after them, and
 * what it takes away (the iron gates, the slogan on the sheds, the black bicycles) is built only
 * when it is false. Stands alone on ground 50 × 40.
 */
export function stateFactory(b: Builder, reused: boolean): void {
  const brick = reused ? tint(P.brickRed, 0.03) : P.brickRed;
  const render = reused ? mix(P.cementRender, P.cladWhite, 0.6) : P.cementRender;
  const roof = tint(P.greyTile, 0.08);
  const shedWall = reused ? 0xe4ddd0 : P.greyBrick;
  const steelSash = reused ? P.castIron : tint(P.doorGreen, 0.05);

  // ---- the ground: an earth and cinder yard, a concrete drive from the gate
  b.box(50, 0.04, 40, reused ? tint(P.paving, -0.03) : tint(P.gravel, -0.06), { at: [0, 0, 0], jitter: false });
  b.box(7, 0.06, WALL.zf - SHED.z1, P.concrete, { at: [0, 0, (WALL.zf + SHED.z1) / 2], jitter: false });

  // ---- the compound wall: brick rendered, with a coping, broken by the gate in the middle of the front
  const wh = WALL.h;
  wallZ(b, WALL.zb, WALL.zf, -WALL.x, wh, 0.3, render);
  wallZ(b, WALL.zb, WALL.zf, WALL.x, wh, 0.3, render);
  wallX(b, -WALL.x, WALL.x, WALL.zb, wh, 0.3, render);
  wallX(b, -WALL.x, -WALL.gate - 0.7, WALL.zf, wh, 0.3, render);
  wallX(b, WALL.gate + 0.7, WALL.x, WALL.zf, wh, 0.3, render);
  for (const [x0, x1] of [[-WALL.x, -WALL.gate - 0.7], [WALL.gate + 0.7, WALL.x]]) {
    b.box(x1 - x0, 0.12, 0.42, tint(render, -0.1), { at: [(x0 + x1) / 2, wh, WALL.zf] });
  }

  // ---- the gate: two piers carrying a beam with the slogan, a red star above
  const gh = 6.2;
  b.sym((s) => {
    b.box(1.3, gh, 1.3, render, { at: [s * (WALL.gate + 0.0), 0, WALL.zf] });
    b.box(1.5, 0.3, 1.5, tint(render, -0.08), { at: [s * WALL.gate, gh, WALL.zf] });
  });
  b.box(WALL.gate * 2 - 1.3, 1.5, 0.5, P.sloganRed, { at: [0, gh - 1.8, WALL.zf] });
  strokes(b, WALL.gate * 2 - 2.2, 1.1, P.white, { at: [0, gh - 1.6, WALL.zf + 0.26], n: 7 });
  strokes(b, WALL.gate * 2 - 2.2, 1.1, P.white, { at: [0, gh - 1.6, WALL.zf - 0.26], facing: '-z', n: 7 });
  b.box(1.4, 0.7, 0.4, P.sloganRed, { at: [0, gh - 0.3, WALL.zf] });
  star(b, 1.0, P.sloganRed, [0, gh + 1.25, WALL.zf], '+z', 0.2);
  star(b, 0.6, P.gold, [0, gh + 1.25, WALL.zf + 0.12], '+z', 0.04);

  // the gatehouse inside the gate, west
  b.box(4.4, 3.0, 3.2, render, { at: [-7.6, 0, WALL.zf - 2.2] });
  b.box(4.8, 0.2, 3.6, tint(render, -0.1), { at: [-7.6, 3.0, WALL.zf - 2.2] });
  b.window(1.6, 1.1, { at: [-7.6, 1.0, WALL.zf - 0.6], facing: '+z', frame: steelSash, bars: [3, 2] });
  b.window(1.4, 1.1, { at: [-5.4, 1.0, WALL.zf - 2.2], facing: '+x', frame: steelSash, bars: [3, 2] });
  b.panel(0.9, 2.1, steelSash, { at: [-7.6, 0, WALL.zf - 3.8], facing: '-z' });
  plaque(b, 0.45, 2.0, P.white, P.black, { at: [-WALL.gate - 0.66, 1.4, WALL.zf + 0.7], facing: '+z', n: 6, vertical: true });

  // ---- the office block: three storeys, symmetrical, a central entrance bay, a flat roof behind a parapet
  const o = OFFICE;
  const oh = o.fl * o.n;
  const of = o.z + o.D / 2;
  b.box(o.W, oh, o.D, brick, { at: [o.x, 0, o.z] });
  b.box(o.W + 0.2, 0.9, o.D + 0.2, render, { at: [o.x, oh, o.z] });
  b.box(o.W + 0.3, 0.12, o.D + 0.3, tint(render, -0.1), { at: [o.x, oh + 0.9, o.z] });
  b.box(o.W + 0.1, 0.5, o.D + 0.1, tint(render, -0.06), { at: [o.x, 0, o.z] });
  b.box(3.6, oh + 1.6, 0.4, render, { at: [o.x, 0, of + 0.2] }); // the entrance bay
  b.box(4.2, 0.2, 2.0, tint(render, -0.08), { at: [o.x, 3.0, of + 1.0] }); // the porch slab
  b.sym((s) => b.box(0.3, 3.0, 0.3, render, { at: [o.x + s * 1.8, 0, of + 1.85] }));
  b.panel(1.8, 2.4, steelSash, { at: [o.x, 0.15, of + 0.4], facing: '+z' });
  const ox = [-6.6, -4.3, -2.0, 2.0, 4.3, 6.6];
  for (let f = 0; f < o.n; f++) {
    const y = f * o.fl + 1.0;
    for (const dx of ox) {
      b.window(1.4, 1.8, { at: [o.x + dx, y, of], facing: '+z', frame: steelSash, bars: [2, 2] });
      b.window(1.4, 1.8, { at: [o.x + dx, y, o.z - o.D / 2], facing: '-z', frame: steelSash });
    }
    if (f > 0) b.window(1.2, 1.8, { at: [o.x, y, of + 0.4], facing: '+z', frame: steelSash, bars: [2, 2] });
    for (const dz of [-2.2, 2.2]) b.window(1.4, 1.8, { at: [o.x + o.W / 2, y, o.z + dz], facing: '+x', frame: steelSash });
  }
  plaque(b, 2.8, 0.55, P.sloganRed, P.gold, { at: [o.x, oh - 0.8, of + 0.4], facing: '+z', n: 5 });

  // ---- the weaving sheds: north-light saw-tooth roofs, the glazing facing north (-Z), away from the sun
  const S = SHED;
  const sw = S.x1 - S.x0;
  const sd = S.z1 - S.z0;
  const step = sd / S.teeth;
  const sxc = (S.x0 + S.x1) / 2;
  const szc = (S.z0 + S.z1) / 2;
  b.box(sw, S.H, sd, shedWall, { at: [sxc, 0, szc] });
  b.box(sw + 0.1, 0.45, sd + 0.1, tint(shedWall, -0.1), { at: [sxc, 0, szc] });
  // the gable ends of the teeth, and the roof slopes
  const tooth: [number, number][] = [];
  for (let k = 0; k < S.teeth; k++) {
    const zn = S.z0 + k * step;
    tooth.push([zn, S.H + S.t], [zn + step, S.H]);
  }
  const prof: [number, number][] = [[S.z0, S.H - 0.01], ...tooth];
  b.sym((s) => b.extrude(prof.map(([z, y]) => [-z, y] as [number, number]), 0.3, shedWall, { at: [s * (sw / 2 - 0.15) + sxc, 0, 0], rotY: Math.PI / 2 }));
  for (let k = 0; k < S.teeth; k++) {
    const zn = S.z0 + k * step;
    b.beam([sxc, S.H + S.t + 0.06, zn - 0.1], [sxc, S.H + 0.06, zn + step + 0.05], sw + 0.3, 0.14, roof);
    // the north light: a band of steel-framed glazing in each upright face
    b.box(sw - 0.8, S.t - 0.35, 0.06, P.glass, { at: [sxc, S.H + 0.1, zn - 0.04], mat: 'glass' });
    for (const x of linspace(8, S.x0 + 0.4, S.x1 - 0.4)) b.box(0.08, S.t - 0.3, 0.1, steelSash, { at: [x, S.H + 0.1, zn - 0.06], jitter: false });
    b.box(sw - 0.6, 0.18, 0.4, steelSash, { at: [sxc, S.H + S.t - 0.22, zn - 0.1], jitter: false });
  }
  // windows along the front of the sheds and doors to the yard
  for (const x of linspace(9, S.x0 + 2.5, S.x1 - 2.5)) {
    if (Math.abs(x) < 1) continue;
    b.window(2.6, 2.2, { at: [x, 1.4, S.z1], facing: '+z', frame: steelSash, bars: [3, 2] });
  }
  b.panel(3.4, 3.4, tint(steelSash, -0.05), { at: [0, 0, S.z1], facing: '+z' });
  for (const z of linspace(3, S.z0 + 2.5, S.z1 - 2.5)) b.sym((s) => b.window(2.4, 2.2, { at: [s * (sw / 2) + sxc, 1.4, z], facing: s > 0 ? '+x' : '-x', frame: steelSash, bars: [3, 2] }));

  // ---- the water tower: a concrete shaft and a round tank
  const t = TOWER;
  b.cyl(1.4, 17, render, { at: [t.x, 0, t.z], segs: 10, rTop: 1.2 });
  b.cyl(3.3, 0.4, tint(render, -0.1), { at: [t.x, 17, t.z], segs: 12 });
  b.cyl(3.1, 4.2, render, { at: [t.x, 17.4, t.z], segs: 12 });
  b.cone(3.3, 1.2, tint(render, -0.12), { at: [t.x, 21.6, t.z], segs: 12 });
  for (const y of [5, 10, 14.5]) b.panel(0.5, 0.9, P.windowDark, { at: [t.x, y, t.z + 1.3], facing: '+z' });
  b.panel(0.9, 2.0, steelSash, { at: [t.x, 0, t.z + 1.38], facing: '+z' });

  // ---- the bicycle shed along the inside of the front wall, east of the gate
  const bz = WALL.zf - 1.6;
  for (const x of linspace(5, 7.5, 22.5)) {
    b.box(0.12, 2.3, 0.12, P.castIron, { at: [x, 0, bz - 1.1] });
    b.box(0.1, 2.05, 0.1, P.castIron, { at: [x, 0, bz + 1.0] });
  }
  b.beam([15, 2.45, bz - 1.5], [15, 2.1, bz + 1.3], 15.8, 0.06, reused ? tint(P.steelRoofBlue, 0.1) : P.concreteWhite);

  // ---- plane trees along the drive
  for (const z of [4, 11]) b.sym((s) => b.tree(8.5, { at: [s * 4.6, 0, z], kind: 'round' }));

  // ================= what only the work unit had
  if (!reused) {
    // iron gates, closed across the opening
    b.sym((s) => {
      for (const x of linspace(9, 0.15, WALL.gate - 0.7)) b.box(0.05, 2.0, 0.05, P.castIron, { at: [s * x, 0, WALL.zf], jitter: false });
      for (const y of [0.25, 1.9]) b.box(WALL.gate - 0.6, 0.08, 0.08, P.castIron, { at: [s * (WALL.gate - 0.6) / 2, y, WALL.zf], jitter: false });
    });
    // a slogan along the front of the sheds
    b.box(26, 1.3, 0.12, P.white, { at: [0, S.H - 1.5, S.z1 + 0.06] });
    strokes(b, 24, 1.0, P.sloganRed, { at: [0, S.H - 1.35, S.z1 + 0.13], n: 12 });
    // black bicycles in the shed
    for (const x of linspace(10, 8.2, 21.8)) bicycle(b, [x, 0, bz - 0.2], Math.PI / 2 + 0.05 * Math.sin(x * 7), P.black);
    // a blackboard of notices by the office
    b.box(2.6, 1.6, 0.1, P.black, { at: [o.x + 6, 0.8, of + 1.8] });
    b.sym((s) => b.box(0.08, 0.8, 0.08, P.castIron, { at: [o.x + 6 + s * 1.2, 0, of + 1.8] }));
    // a loudspeaker on a pole by the drive
    b.cyl(0.08, 6.5, P.castIron, { at: [3.2, 0, 1.0], segs: 6 });
    b.cone(0.35, 0.6, P.aluminium, { at: [3.2, 6.0, 1.3], segs: 8, rot: [Math.PI / 2, 0, 0] });
  }

  // ================= what the creative park adds
  if (reused) {
    // glass let into the gable ends of the sheds, and shopfronts of glass along their front
    b.sym((s) => {
      const gx = s * (sw / 2 + 0.06) + sxc;
      b.box(0.08, S.H - 1.0, sd - 3.0, P.glassDark, { at: [gx, 0.6, szc], mat: 'glass' });
      for (let k = 0; k < S.teeth; k++) {
        const zn = S.z0 + k * step;
        b.extrude([[-(zn + 0.5), S.H + 0.2], [-(zn + step - 0.9), S.H + 0.2], [-(zn + 0.5), S.H + S.t - 0.5]], 0.1, P.glassDark, { at: [s * (sw / 2 + 0.12) + sxc, 0, 0], rotY: Math.PI / 2, mat: 'glass' });
      }
      for (const z of linspace(5, S.z0 + 1.5, S.z1 - 1.5)) b.box(0.16, S.H - 0.9, 0.12, P.castIron, { at: [gx + s * 0.04, 0.55, z] });
    });
    const shop = [-17, -8.5, 8.5, 17];
    for (const x of shop) {
      b.box(6.4, 3.4, 0.08, P.glassDark, { at: [x, 0.5, S.z1 + 0.05], mat: 'glass' });
      b.box(6.8, 0.5, 0.2, P.castIron, { at: [x, 3.9, S.z1 + 0.1] });
      b.box(6.6, 0.2, 1.6, P.castIron, { at: [x, 4.4, S.z1 + 0.8] }); // a thin steel canopy
      b.box(6.0, 0.04, 0.1, P.windowLit, { at: [x, 4.36, S.z1 + 1.2], jitter: false }); // downlights under it
    }
    plaque(b, 3.0, 0.5, P.castIron, P.white, { at: [-8.5, 3.92, S.z1 + 0.22], facing: '+z', n: 4 });
    plaque(b, 3.0, 0.5, tint(P.cladYellow, -0.05), P.black, { at: [8.5, 3.92, S.z1 + 0.22], facing: '+z', n: 4 });
    // café tables and umbrellas in the yard
    const brolly = [P.cladWhite, P.cladGreen, P.cladWhite, P.cladRed];
    b.loose(() => {
      [-12, -6, 6, 12].forEach((x, i) => {
        b.cyl(0.4, 0.72, P.stainless, { at: [x, 0, 0.6], segs: 8, rTop: 0.45 });
        b.cyl(0.04, 2.4, P.stainless, { at: [x, 0, 0.6], segs: 4 });
        b.cone(1.5, 0.55, brolly[i], { at: [x, 2.2, 0.6], segs: 8 });
        b.sym((s) => b.box(0.42, 0.45, 0.42, P.castIron, { at: [x + s * 0.8, 0, 0.6] }));
      });
    });
    // planters along the drive, and timber decking before the sheds
    for (const x of [-20, -3.8, 3.8, 20]) {
      b.box(1.6, 0.6, 1.6, P.concreteDark, { at: [x, 0, -0.2] });
      b.blob(0.8, P.leafDark, { at: [x, 1.0, -0.2], stretch: [1, 0.8, 1] });
    }
    b.box(sw, 0.12, 2.4, P.tungOilWood, { at: [sxc, 0, S.z1 + 1.25], jitter: false });
    // shared bicycles in the shed
    for (const x of linspace(9, 8.6, 21.4)) bicycle(b, [x, 0, bz - 0.2], Math.PI / 2, P.cladYellow);
    // a studio's lettered sign on the water tower, and light strings (LED) over the yard
    b.box(1.0, 6.0, 0.08, P.sloganRed, { at: [t.x, 6, t.z + 1.4] });
    for (const x of [-9, 9]) b.box(0.03, 0.03, 9, P.windowLit, { at: [x, 4.2, -3.2], jitter: false });
    b.light([-9, 0, 0.6], 6, 0xffe6b8);
    b.light([9, 0, 0.6], 6, 0xffe6b8);
  }

  // colliders: the sheds, the office, the gatehouse, the tower, the walls
  b.collider(sw, sd, { at: [sxc, 0, szc] });
  b.collider(o.W, o.D, { at: [o.x, 0, o.z] });
  b.collider(4.4, 3.2, { at: [-7.6, 0, WALL.zf - 2.2] });
  b.collider(2.8, 2.8, { at: [t.x, 0, t.z] });
  b.collider(0.3, WALL.zf - WALL.zb, { at: [-WALL.x, 0, 0] });
  b.collider(0.3, WALL.zf - WALL.zb, { at: [WALL.x, 0, 0] });
  b.collider(WALL.x * 2, 0.3, { at: [0, 0, WALL.zb] });
  b.sym((s) => b.collider(WALL.x - WALL.gate, 1.3, { at: [s * (WALL.x + WALL.gate) / 2, 0, WALL.zf] }));
}

/** Anchors on the state factory for the two cards. */
export const FACTORY = { SHED, OFFICE, TOWER, WALL };
