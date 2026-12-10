import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Tri, block, corbel, face, halfSide, polyLathe, polyPrism, polyRailing, rectFlat } from './shared';

const POD = 1.2;
const HALL_W = 16.4;
const HALL_H = 6.0;
const W = [11.6, 10.8, 10.0, 9.2, 8.4];
const H = [4.6, 4.2, 4.0, 3.8, 3.6];
const BAND = 0.6;
const STEP = 1.3; // eave and balcony between storeys

const LEVELS = (() => {
  const out: { y0: number; yW: number; yR: number }[] = [];
  let y0 = POD + HALL_H + STEP;
  for (let i = 0; i < W.length; i++) {
    const yW = y0 + H[i];
    const yR = yW + BAND + 0.45;
    out.push({ y0, yW, yR });
    y0 = yW + BAND + STEP;
  }
  return out;
})();
const TOP = LEVELS[W.length - 1].yW + BAND;

export const steelPagoda: BuildingDef = {
  id: 'steel-pagoda',
  name: 'Rebuilt pagoda on a steel frame',
  style: 'Contemporary reconstruction',
  date: '2002',
  summary:
    'On the plot where the old brick core collapsed, a new pagoda rises over the ruin: an octagonal tower of five storeys on a steel frame, its columns, bracket sets, eaves and tiles all clad in bronze-coloured copper sheet. ' +
    'The ruined base of the old tower is kept inside a hall at its foot, seen through a glass floor; lifts carry visitors to the balconies, and at night the tower is floodlit. ' +
    'It copies the form of a Song pagoda, not its making: the curved eaves are pressed metal, and nothing in it is timber or brick.',
  materials: ['steel frame', 'copper sheet, bronze-coloured', 'glass', 'granite podium'],
  modelledOn:
    'Leifeng Pagoda, Hangzhou: built in 975, its timber burnt in the Jiajing reign, collapsed on 25 September 1924, and rebuilt over its excavated base, opening in October 2002. The new pagoda stands about 72 m from the foot of its base hall to the tip of its spire; this one is smaller, to fit its plot.',
  lookFor: [
    { label: 'Copper cladding', note: 'Eaves, tiles, columns and bracket sets are pressed copper sheet on a steel frame, coloured like bronze.', at: [0, LEVELS[1].yR - 0.8, W[1] / 2 + 1.9] },
    { label: 'Base hall over the ruin', note: 'The broken brick base of the old pagoda is kept inside this hall under a glass floor.', at: face(8, HALL_W, 0)(0, POD + 2.4, 0.15) },
    { label: 'Balconies for visitors', note: 'Every storey has a walkway reached by lift, with a view over the town.', at: [-2.5, LEVELS[2].y0 + 0.6, W[1] / 2 + 0.9] },
    { label: 'Gilded spire', note: 'The rings, canopy and gourd of the spire are gilded, and lit at night.', at: [0.6, TOP + 4 + 3.0, 0] },
  ],
  build(b) {
    const copper = b.pick([P.bronze, mix(P.bronze, P.gold, 0.15)]);
    const roof = tint(copper, -0.08);
    const wall = tint(copper, 0.12);
    const col = mix(copper, P.lacquerRed, 0.35);
    const stone = P.jinshanGranite;
    const glass = P.glassDark;
    const lamp = P.windowLit;
    const sheen = { mat: 'glass' as const };
    // the walls and columns of the storeys are washed by floodlights after dark
    const lit = { mat: 'glass' as const, glow: true };
    const eave = { sides: 8, sag: 0.34, upturn: 0.85, sweep: 0.55, segs: 3, ridgeColor: tint(copper, 0.15), mat: 'glass' as const };

    // ---- the granite podium with a balustrade, steps up the front
    b.terrace(21.4, 21.4, POD, stone, { stairs: [{ side: '+z', w: 6 }], balustrade: P.concreteWhite, railH: 0.9 });

    // ---- the base hall round the old ruin: glazed on four faces, a copper eave and a balcony over it
    polyLathe(b, 8, [[HALL_W, POD], [HALL_W, POD + HALL_H]], wall);
    const hall = new Tri();
    const hallCols = new Tri();
    const hs = halfSide(8, HALL_W);
    for (let k = 0; k < 8; k++) {
      const f = face(8, HALL_W, k);
      if (k % 2 === 0) rectFlat(hall, f, -hs + 0.8, hs - 0.8, POD, POD + HALL_H - 1.2, 0.04);
      block(hallCols, f, hs - 0.3, hs, POD, POD + HALL_H, 0, 0.12, false);
      block(hallCols, f, -hs, -hs + 0.3, POD, POD + HALL_H, 0, 0.12, false);
    }
    hall.put(b, glass, { mat: 'glass' });
    hallCols.put(b, col);
    b.eaveSkirt(HALL_W, HALL_W, 1.8, 1.1, roof, { at: [0, POD + HALL_H - 0.2, 0], ...eave });
    // the ruined brick base inside, seen through the glass
    polyLathe(b, 8, [[11.4, POD], [11.4, POD + 1.1], [10.6, POD + 1.1], [10.6, POD + 1.6], [0, POD + 1.6]], mix(P.greyBrick, P.rammedEarth, 0.5));
    // the hall's roof deck: a balcony round the first storey
    const yh = POD + HALL_H + STEP - 0.18;
    polyPrism(b, 8, HALL_W, POD + HALL_H, yh - POD - HALL_H, wall);

    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      const { y0, yW, yR } = LEVELS[i];
      const below = i === 0 ? HALL_W : W[i - 1];
      // the balcony at the foot of the storey, and the plinth under it
      if (i > 0) polyPrism(b, 8, below, y0 - STEP + 0.4, STEP - 0.58, wall);
      const deckW = i === 0 ? w + 2.6 : below + 0.3;
      polyPrism(b, 8, deckW, y0 - 0.18, 0.18, roof);
      polyRailing(b, 8, deckW - 0.1, y0, 1.1, copper, 1);
      // the wall: copper panels between columns, glazed lattice doors on four faces
      polyLathe(b, 8, [[w, y0], [w, yW + BAND]], wall, lit);
      const cols = new Tri();
      const doors = new Tri();
      const brackets = new Tri();
      const h = halfSide(8, w);
      for (let k = 0; k < 8; k++) {
        const f = face(8, w, k);
        block(cols, f, h - 0.22, h, y0, yW, 0, 0.1, false);
        block(cols, f, -h, -h + 0.22, y0, yW, 0, 0.1, false);
        if (k % 2 === i % 2) rectFlat(doors, f, -1.0, 1.0, y0, y0 + 2.6, 0.04);
        else rectFlat(doors, f, -0.8, 0.8, y0 + 1.0, y0 + 2.4, 0.04);
        for (const x of [-h + 0.2, 0]) corbel(brackets, f, x - 0.22, x + 0.22, yW, yW + BAND, 0.14, 0.5);
      }
      cols.put(b, col, lit);
      doors.put(b, glass, { mat: 'glass' });
      brackets.put(b, copper, sheen);
      if (i < W.length - 1) b.eaveSkirt(w, w, 2.0, 1.1, roof, { at: [0, yR - 1.1, 0], ...eave });
    }

    // ---- the roof and the gilded spire
    const wt = W[W.length - 1];
    b.curvedRoof(wt, wt, 3.8, roof, { at: [0, TOP + 0.2, 0], form: 'pyramid', sides: 8, overhang: 2.0, sag: 0.38, upturn: 0.95, sweep: 0.55, finial: 0, ridgeColor: tint(copper, 0.15), mat: 'glass' });
    const ys = TOP + 3.9;
    b.cyl(0.8, 0.6, P.gold, { at: [0, ys, 0], rTop: 0.5, segs: 8, mat: 'glass' });
    b.cyl(0.12, 8.0, P.gold, { at: [0, ys, 0], segs: 6 });
    for (let k = 0; k < 7; k++) b.cyl(0.6 - k * 0.04, 0.12, P.gold, { at: [0, ys + 1.0 + k * 0.6, 0], segs: 8, mat: 'glass' });
    b.cone(0.8, 0.55, P.gold, { at: [0, ys + 5.4, 0], segs: 8 });
    b.sphere(0.35, P.gold, { at: [0, ys + 6.6, 0], segs: 6, mat: 'glass' });
    b.sphere(0.24, P.gold, { at: [0, ys + 7.3, 0], segs: 6, mat: 'glass' });

    // ---- floodlights on the podium
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const x = Math.sin(a) * 9.6;
      const z = Math.cos(a) * 9.6;
      b.box(0.5, 0.35, 0.5, P.steel, { at: [x, POD, z] });
      b.box(0.36, 0.2, 0.06, lamp, { at: [x - Math.sin(a) * 0.26, POD + 0.1, z - Math.cos(a) * 0.26], rotY: a, jitter: false });
      b.light([x, POD, z], 5);
    }
    b.collider(HALL_W + 1, HALL_W + 1);
  },
};
