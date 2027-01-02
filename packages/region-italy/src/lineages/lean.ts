import * as THREE from 'three';
import { facingAngle, type Builder, type BuildingDef, type Lineage } from '@ah/kit';
import { inaCasa, palazzina, umbertine } from './lite';

/*
 * The modern town repeats a few buildings many times over: seventy palazzine, fifty blocks of public housing. A copy
 * seen among its neighbours does without what can only be seen with one's nose against the wall, so that the whole
 * town can be drawn at once. The first of each lineage, its hero plot and the gallery show every building in full.
 */

/** Built by the dozen: after the first few, without glazing bars, joints, slats and the balusters of railings. */
const MASS = new Set([
  'palazzina', 'low-energy-flats', 'villette-a-schiera', 'umbertine-apartments', 'casa-di-ringhiera', 'case-popolari', 'ina-casa',
  'cooperative-flats', 'social-housing-today', 'capannone', 'liberty-villa', 'bar-and-pensione', 'baroque-townhouse', 'renaissance-house', 'casa-a-schiera',
]);
const FULL = 3;
/** The commonest three are drawn again for their copies. */
const LITE: Record<string, (b: Builder) => void> = { palazzina, 'ina-casa': inaCasa, 'umbertine-apartments': umbertine };

/** Panels (windows, shutters, doors, plaques) as single sheets: their edges, a few centimetres deep, and their hidden backs are left out. */
function sheets(b: Builder): void {
  b.panel = function (w, h, color, o) {
    const shape = o?.shape ?? 'rect';
    const depth = o?.depth ?? 0.06;
    if (depth > 0.13) return Object.getPrototypeOf(b).panel.call(b, w, h, color, o);
    if (shape !== 'rect') {
      // an arched one: of the solid that the builder makes, the front alone
      const add = b.add;
      b.add = (g, ...rest) => {
        const n = g.groups[0]?.count ?? 0;
        const front = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) {
          const q = g.getAttribute(k);
          if (q) front.setAttribute(k, new THREE.BufferAttribute((q.array as Float32Array).slice((n / 2) * q.itemSize, n * q.itemSize), q.itemSize));
        }
        return add.call(b, front, ...rest);
      };
      Object.getPrototypeOf(b).panel.call(b, w, h, color, o);
      b.add = add;
      return b;
    }
    const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2, depth);
    return b.add(g, color, { jitter: false, ...o }, facingAngle(o?.facing));
  };
  // (pot plants and bushes with twenty faces in place of eighty)
  b.blob = function (r, color, o) {
    return Object.getPrototypeOf(b).blob.call(b, r, color, r < 1.1 ? { ...o, detail: 0 } : o);
  };
}

/** Leave out the thin sticks and the small change. */
function plain(b: Builder): void {
  const size = new THREE.Vector3();
  const add = b.add;
  b.add = function (g, color, o, turn) {
    g.computeBoundingBox();
    g.boundingBox!.getSize(size);
    const [a, m, l] = [size.x, size.y, size.z].sort((p, q) => p - q);
    if (m < 0.045 || (m < 0.1 && l < 2.5) || l < 0.5 || (a > 0 && a < 0.03 && m < 0.06)) {
      g.dispose();
      return b;
    }
    // a thin upright plate (a shutter, the panel of a balcony) keeps its two faces and loses its edges
    if (g.type === 'BoxGeometry' && g.index && a < 0.13 && m > 0.35 && a !== size.y && !o?.rot) {
      const k = a === size.x ? 0 : 24;
      g.setIndex(Array.from(g.index.array).slice(k, k + 12));
    } else if (g.type === 'BoxGeometry' && g.index && size.y > 0.4 && !o?.rot) {
      // nobody sees what a block stands on
      const all = Array.from(g.index.array);
      g.setIndex([...all.slice(0, 18), ...all.slice(24)]);
    }
    return add.call(b, g, color, o, turn);
  };
  // the ridges of a tiled roof, and other laths, without their undersides and ends
  b.beam = function (p0, p1, w, h, color, o) {
    if (Math.max(w, h) > 0.2) return Object.getPrototypeOf(b).beam.call(b, p0, p1, w, h, color, o);
    const [dx, dy, dz] = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    const l = Math.hypot(dx, dy, dz);
    if (l < 0.5 || (Math.max(w, h) < 0.1 && l < 2.5)) return b;
    const run = Math.hypot(dx, dz);
    b.group({ at: [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], rotY: Math.atan2(dx, dz), rot: [-Math.atan2(dy, run), 0, 0] }, () => {
      const [a, c, e] = [w / 2, h / 2, l / 2];
      const g = new THREE.BufferGeometry();
      const v = [-a, c, e, a, c, e, a, c, -e, -a, c, e, a, c, -e, -a, c, -e, a, -c, e, a, -c, -e, a, c, -e, a, -c, e, a, c, -e, a, c, e, -a, -c, -e, -a, -c, e, -a, c, e, -a, -c, -e, -a, c, e, -a, c, -e];
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      add.call(b, g, color, o);
    });
    return b;
  };
  b.window = function (w, h, o) {
    return Object.getPrototypeOf(b).window.call(b, w, h, { ...o, bars: undefined });
  };
}

export function lean(l: Lineage): Lineage {
  return {
    ...l,
    stages: l.stages.map((s) => {
      const def: BuildingDef = s.def;
      return {
        ...s,
        def: {
          ...def,
          build(b: Builder) {
            if (b.variant > FULL && LITE[def.id]) return LITE[def.id](b);
            if (b.variant > 0) sheets(b);
            if (b.variant > FULL && MASS.has(def.id)) plain(b);
            def.build(b);
          },
        },
      };
    }),
  };
}
