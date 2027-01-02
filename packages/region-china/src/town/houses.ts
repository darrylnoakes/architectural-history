import { P, tint } from '@ah/kit';
import { Layers, frame, parked, pick, tree, type Fr, type Rng } from './small';

/*
 * The plain houses of the country and the suburbs, each facing +z of its frame, and the small things that stand in
 * their yards. A house has a front of one of several kinds, and windows, doors and sheds on its other sides too.
 * 40 to 220 triangles each.
 */
const GLASS = P.windowDark;
// (the kit lights its dark panes at night, here and there)
const TILE = [0x4b5054, 0x555a5d, 0x444a4f];
const WHITE = [0xeeede6, 0xe3e0d5, 0xd5d2c6, 0xe9e6dc];
const WOOD = [0x6b4c38, 0x5d4333, 0x7a5840];
const THATCH = [P.thatch, P.thatchOld, 0xb09858];
const MUD = [0x9a7d5c, 0xa58a66, 0x8d7352];
const DARK = 0x3a2f27;
const STONE = 0x8a8d8c;

export type HouseSort = 'hut' | 'cottage' | 'shop' | 'box' | 'villa' | 'brickrow' | 'slab' | 'tower' | 'office' | 'shed' | 'greenhouse' | 'square' | 'carpark' | 'beds' | YardSort;
/** What stands in yards and on the ground between houses. */
export type YardSort = 'patch' | 'pen' | 'rick' | 'yard' | 'lean' | 'nets' | 'cloth' | 'hull' | 'bikes' | 'court' | 'garages' | 'bays' | 'hoarding' | 'heap';
/** The ground each takes, width and depth. */
export const LOT: Record<HouseSort, [number, number]> = {
  hut: [10, 9], cottage: [12, 11], shop: [5, 11], box: [12, 14.6], villa: [14, 15.8], brickrow: [34, 8], slab: [40, 18], tower: [30, 24], office: [34, 24], shed: [28, 18], greenhouse: [7, 32], square: [24, 18], carpark: [26, 17], beds: [20, 14],
  patch: [9, 7], pen: [7, 6], rick: [6, 4], yard: [10, 7], lean: [5, 4], nets: [10, 3], cloth: [8, 5], hull: [7, 3], bikes: [13, 4], court: [15, 11], garages: [20, 6.5], bays: [14, 7], hoarding: [12, 2.5], heap: [6, 5],
};

/** A roof of grey tile between two gable walls that end flush with it, with a dark ridge. */
function tiled(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, wall: number, tile: number): void {
  L.gable(tile, wall, f, x0, x1, z0, z1, y, rise, false, 0.4);
  const m = (z0 + z1) / 2;
  L.box(tint(tile, -0.05), f, x0 - 0.2, x1 + 0.2, y + rise - 0.06, y + rise + 0.18, m - 0.14, m + 0.14);
}
/** A roof of one slope, its high edge at the back (z0). */
const slope = (L: Layers, color: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): void => L.of(color).quad(f(x0, y1, z1), f(x1, y1, z1), f(x1, y0, z0), f(x0, y0, z0));
const flat = (L: Layers, color: number, f: Fr, x0: number, x1: number, z0: number, z1: number, y = 0.04): void => L.of(color).quad(f(x0, y, z1), f(x1, y, z1), f(x1, y, z0), f(x0, y, z0));
/** Something flat seen from both sides: cloth on a line, a wattle fence. */
const sheet = (L: Layers, color: number, f: Fr, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number): void => {
  const T = L.of(color);
  T.quad(f(x0, y0, z0), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z0));
  T.quad(f(x1, y0, z1), f(x0, y0, z0), f(x0, y1, z0), f(x1, y1, z1));
};

/** Paving laid in front of a building, with a low hedge at its outer edge. */
function paved(L: Layers, f: Fr, x0: number, x1: number, z0: number, z1: number): void {
  flat(L, 0xb3b0a6, f, x0, x1, z0, z1, 0.05);
  for (const [a, b] of [[x0, -3], [3, x1]]) L.box(0x58803f, f, a, b, 0, 0.8, z1 - 0.9, z1);
}

/** Draw a house as it was built in a year. */
export function house(L: Layers, f: Fr, sort: HouseSort, r: Rng, year: number): void {
  /** A window (or any flat piece) on a side: 0 front, 1 right, 2 back, 3 left, `at` the distance of that wall from the middle. */
  const win = (side: number, at: number, u: number, y: number, w = 0.9, h = 1.1, color: number = GLASS) => L.face(color, f, side, at + 0.03, u - w / 2, u + w / 2, y, y + h);
  const post = (x: number, z: number, y0: number, y1: number, color: number, t = 0.09) => L.stem(color, f(x, y0, z), f(x, y1, z), t, t, 3);
  const k = Math.floor(r() * 5);
  switch (sort) {
    case 'hut': {
      const wall = pick(r, MUD);
      const roof = pick(r, THATCH);
      const wood = 0x6a5138;
      if (year < -200 && k < 3) {
        // a pile house: the floor at the height of a man's chest, walls of split bamboo, a ladder of one notched log
        for (const x of [-3.4, 0, 3.4]) for (const z of [-2.1, 2.1]) post(x, z, -0.3, 1.5, wood, 0.14);
        L.box(tint(wood, 0.05), f, -4.1, 4.1, 1.35, 1.55, -2.6, 3.5);
        L.box(k === 1 ? 0xa18f5c : wall, f, -3.5, 3.5, 1.55, 3.4, -2.3, 2, false);
        L.gable(roof, roof, f, -3.5, 3.5, -2.3, 2, 3.2, 2.7, false, 1);
        win(0, 2, k === 0 ? 1.2 : -0.9, 1.55, 1, 1.6, DARK);
        win(1, 3.5, 0, 2.2, 0.8, 0.6, DARK);
        win(2, 2.3, 1.2, 2.2, 0.8, 0.6, DARK);
        L.wire(wood, f(k === 0 ? 1.2 : -0.9, 0, 5), f(k === 0 ? 1.2 : -0.9, 1.5, 3.4), 0.13);
        return;
      }
      const [w, tall] = k === 2 ? [4.6, 2] : [4, 2.2];
      L.box(wall, f, -w, k === 1 ? 1.4 : w, -0.2, tall, -2.6, 2.4, false);
      if (k === 3) L.hip(roof, f, -w, w, -2.6, 2.4, tall - 0.1, 2.5, 0.7);
      else L.gable(roof, wall, f, -w, w, -2.6, 2.4, tall - 0.1, 2.3, false, 0.7);
      if (k === 1) {
        // one bay left open for work
        for (const z of [-2.4, 2.2]) post(w - 0.2, z, 0, tall, wood);
        L.box(0x9a7f50, f, 2.1, 3.4, 0, 1, -2, -0.8);
      }
      if (k === 2) {
        // a kitchen across the front corner
        L.box(tint(wall, -0.05), f, -w, -w + 2.8, -0.2, 1.9, 2.4, 4.6, false);
        L.gable(roof, wall, f, -w, -w + 2.8, 1.6, 4.6, 1.8, 1.2, true, 0.45);
      }
      if (k === 4) {
        // a lean-to for the pig and the tools behind
        L.box(tint(wall, 0.05), f, -w, 0.5, 0, 1.3, -4.1, -2.6, false);
        slope(L, roof, f, -w - 0.3, 0.8, -4.5, -2.5, 1.2, 2.2);
      }
      const d = k === 1 ? -1.4 : k === 2 ? 0.6 : -0.05;
      win(0, 2.4, d, 0, 1.1, 1.9, 0x463629);
      win(0, 2.4, k === 1 ? 0.4 : d - 2, 0.9, 0.8, 0.7);
      win(1, k === 1 ? 1.4 : w, 0, 1, 0.7, 0.5, DARK);
      win(3, w, -0.4, 1, 0.7, 0.5, DARK);
      if (k !== 4) win(2, 2.6, 1, 0, 0.9, 1.7, 0x4d3c2e);
      return;
    }
    case 'cottage': {
      const wall = pick(r, WHITE);
      const tile = pick(r, TILE);
      const wood = pick(r, WOOD);
      const tall = k === 1 || k === 4;
      const h = tall ? 5.2 : 3;
      const w = tall ? 4.4 : 5.2;
      L.box(STONE, f, -w - 0.05, w + 0.05, -0.2, 0.45, -3.1, 3.05, false);
      if (k !== 3) flat(L, pick(r, [0xa19a8a, 0x9a8663, 0xaaa494]), f, -w * 0.7, w * 0.7, 3, 5.6); // flags or stamped earth before the door
      L.box(wall, f, -w, w, 0.4, h, -3, 3, false);
      tiled(L, f, -w, w, -3, 3, h, 1.9, wall, tile);
      if (k === 2) {
        // the middle bay set back behind two posts, boarded
        win(0, 3, 0, 0.4, w * 0.72, 2.5, wood);
        win(0, 3.02, 0, 0.4, 1.3, 2.2, DARK);
        for (const u of [-1, 1]) win(0, 3.02, u * 1.3, 1.1, 0.8, 1.2, P.paperWindow);
      } else {
        win(0, 3, 0, 0, 1.5, 2.2, 0x4a382c);
        win(0, 3.02, 0, 2.25, 1.9, 0.22, STONE);
      }
      for (const u of [-w * 0.66, w * 0.66]) win(0, 3, u, 1, 1.2, 1.1);
      if (tall) {
        if (k === 1) for (const u of [-w * 0.6, 0, w * 0.6]) win(0, 3, u, 3.5, 1.1, 1);
        else {
          // a boarded upper floor of lattices under the eaves, over a skirt of tiles
          win(0, 3, 0, 3.15, w * 1.9, 1.9, wood);
          for (const u of [-2.6, 0, 2.6]) win(0, 3.02, u, 3.7, 1.9, 1.1, P.paperWindow);
          slope(L, tile, f, -w, w, 3, 3.9, 3.15, 2.7);
        }
      }
      if (k === 0) {
        // gable walls stepped up above the roof against fire
        for (const s of [-1, 1]) {
          const [a, b] = s > 0 ? [w, w + 0.3] : [-w - 0.3, -w];
          L.box(wall, f, a, b, 0, h + 1.1, -3.2, 3.2, false);
          L.box(wall, f, a, b, h + 1.1, h + 2.4, -1.2, 1.2, false);
          for (const [z0, z1, y] of [[-3.4, 3.4, h + 1.1], [-1.4, 1.4, h + 2.4]]) L.box(tile, f, a - 0.1, b + 0.1, y, y + 0.16, z0, z1);
        }
      }
      if (k === 3) {
        // a kitchen wing forward on one side, with its chimney
        L.box(wall, f, -w, -w + 3, -0.2, 2.5, 3, 5.4, false);
        L.gable(tile, wall, f, -w, -w + 3, 2.6, 5.4, 2.5, 1.1, true, 0.3);
        win(0, 5.4, -w + 1.5, 1, 0.9, 0.8);
        L.box(0x9a958a, f, -w + 0.4, -w + 0.9, 2.5, 4.4, 3.2, 3.7);
      }
      // the sides and the back
      for (const s of [1, 3]) win(s, k === 0 ? w + 0.3 : w, 0.6, tall ? 3.7 : 1.7, 0.7, 0.7);
      win(2, 3, w * 0.5, 1.3, 0.8, 0.7);
      win(2, 3, -w * 0.45, 0.2, 1, 2, wood);
      if (tall) win(2, 3, w * 0.5, 3.7, 0.8, 0.7);
      if (k === 1 || k === 2) {
        L.box(tint(wall, -0.06), f, 0.4, w, -0.2, 2, -4.7, -3, false);
        slope(L, tile, f, 0.2, w + 0.2, -5, -2.9, 1.9, 2.8);
      }
      return;
    }
    case 'shop': {
      // a shop house four metres wide, its neighbour's wall on each side
      const wall = pick(r, WHITE);
      const wood = pick(r, WOOD);
      const T = pick(r, TILE);
      const brick = year >= 1867 && k === 4;
      const h = k === 2 ? 3.4 : k === 3 ? 6 : 5.6;
      // (the stone flags before the shop, under the edge of the street's pavement)
      flat(L, pick(r, [0xa8a498, 0xa19d92, 0x9b988e]), f, -2.52, 2.52, 4.5, 8.1, 0.025);
      L.box(wall, f, -2.5, 2.5, -0.2, h, -5.2, 4.6, false);
      tiled(L, f, -2.5, 2.5, -5.2, 4.6, h, 2.3, wall, T);
      if (brick) {
        // a front of grey and red brick with an arched shop window, from the new ports
        L.box(0x8b8d88, f, -2.5, 2.5, 0, h + 1.3, 4.6, 4.9);
        for (const y of [2.9, h + 0.2]) win(0, 4.9, 0, y, 5, 0.3, 0xa3604a);
        win(0, 4.9, -0.7, 0.5, 2.6, 2.1);
        win(0, 4.9, 1.6, 0, 1, 2.5, 0x4d3a30);
        for (const u of [-1.2, 1.2]) win(0, 4.9, u, 3.7, 1, 1.5);
      } else if (k === 3) {
        // a plastered front with a door and one window: a dwelling or a doctor's
        win(0, 4.6, -1.1, 0, 1.3, 2.3, wood);
        win(0, 4.6, 1.1, 1.1, 1.2, 1.1, P.paperWindow);
        for (const u of [-1.1, 1.1]) win(0, 4.6, u, 3.6, 1.1, 1.2);
        slope(L, T, f, -2, -0.2, 4.6, 5.3, 2.9, 2.6);
      } else {
        // open boards below, lattices above
        win(0, 4.64, 0, 0.1, 4.8, h - 0.2, wood);
        win(0, 4.68, 0, 0.3, 3.8, 2, 0x2b241f);
        win(0, 4.72, k === 0 ? 1.2 : -1, 0.3, 1.5, 0.95, tint(wood, 0.1)); // the counter
        if (h > 4) {
          if (k === 1) {
            // a gallery on brackets over the street
            L.box(wood, f, -2.5, 2.5, 2.7, 2.9, 4.6, 5.7);
            L.box(tint(wood, 0.06), f, -2.5, 2.5, 2.9, 3.7, 5.6, 5.7);
          } else slope(L, T, f, -2.5, 2.5, 4.6, 5.6, 3.1, 2.55);
          for (const u of [-1.2, 1.2]) win(0, 4.68, u, 3.6, 1.9, 1.3, P.paperWindow);
        }
        // the shop's sign hung out at one side
        if (r() < 0.5) L.box(pick(r, [0x8a2f24, 0x2c2a28, 0xc9a34a]), f, 2.1, 2.2, 2.9, 4.6, 4.8, 5.5);
      }
      win(2, 5.2, -0.9, 0, 1, 2, wood);
      win(2, 5.2, 1, 1.4);
      if (h > 4) for (const u of [-1, 1]) win(2, 5.2, u, 3.7, 0.9, 1);
      return;
    }
    case 'box': {
      // the farmer's house of the 1980s: two storeys of brick, rendered or tiled in front, most with a balcony
      const wall = pick(r, [0xd9d4c8, 0xe7e4dc, 0xc9c4b6, 0xcfd6d3]);
      const face = k === 1 ? 0xdfe5e2 : k === 3 ? 0xb98d76 : wall;
      L.box(wall, f, -5, 5, -0.2, 6.2, -4, 4, false);
      flat(L, 0xb0ada2, f, -5.2, 5.2, 4, 7.4); // cement, to dry the grain on
      if (face !== wall) win(0, 4, 0, 0, 10, 6.2, face); // small glazed tiles, or bare brick
      win(0, 4.02, 0, 2.95, 10, 0.25, 0xbfc0b8);
      const door = k === 2 ? 0 : 1.75;
      win(0, 4.02, door, 0, 1.3, 2.2, pick(r, [0x6a4a3a, 0x3f6a5c, 0x8a3a2e]));
      if (k === 0 || k === 1) L.box(0xdcdad2, f, -4.9, 1.8, 2.95, 3.9, 4, 5);
      if (k === 2) {
        // a recessed gallery the whole width of the upper floor
        win(0, 4.02, 0, 3.2, 9.6, 2.7, 0x6f7270);
        L.box(0xdcdad2, f, -5, 5, 3, 3.9, 4, 4.9);
        for (const x of [-4.8, 0, 4.8]) post(x, 4.7, 3.9, 6.2, 0xdcdad2, 0.14);
        slope(L, 0x9a9a92, f, -5, 5, 4, 5.1, 6.2, 6.1);
      }
      if (k === 3) {
        // the stairs in a tower of their own, and a flat roof to dry the grain on
        L.box(wall, f, 2.2, 5, 0, 8.4, 4, 5.4);
        win(0, 5.4, 3.6, 3.9, 0.7, 3.4);
      }
      for (const y of [0.9, 4]) for (const u of k === 2 ? [-3.2, 3.2] : k === 3 ? [-3.4, -0.6] : [-3.4, -0.4, 3.7]) win(0, 4.05, u, y, 1.5, 1.4);
      for (const s of [1, 3]) {
        const q = s === 1 ? 1 : -1;
        L.face(0xbfc0b8, f, s, 5.02, -4, 4, 2.95, 3.2);
        L.face(0x9a968c, f, s, 5.02, -4, 4, 0, 0.5);
        for (const y of [1.1, 4.2]) for (const u of [1.9, -1.7]) win(s, 5, u * q, y, u > 0 ? 1 : 1.3, u > 0 ? 1.1 : 1.3);
      }
      for (const y of [1, 4]) for (const u of [-3, 0.4]) win(2, 4, u, y, 1.2, 1.2);
      win(2, 4, 3.2, 0, 1, 2, 0x54605c);
      // the kitchen of one storey behind, with its flue
      L.box(tint(wall, -0.05), f, -5, -1.4, -0.2, 2.6, -5.4, -4);
      L.box(0x9c6a58, f, -4.6, -4.1, 2.6, 4.2, -5.2, -4.7);
      if (k !== 3 && r() < 0.75) tiled(L, f, -5, 5, -4, 4, 6.2, 1.9, wall, pick(r, [...TILE, 0x8a4a3a]));
      else {
        flat(L, 0x9a9a92, f, -5, 5, -4, 4, 6);
        L.box(0xc8ccce, f, -3.6, -2, 6, 7.1, -2.6, -1);
      }
      return;
    }
    case 'villa': {
      // three storeys and a tiled roof, each to the owner's taste
      const wall = pick(r, [0xe9e4d6, 0xdccdb0, 0xe7d9c4, 0xf0eee8]);
      const grey = k === 4; // white walls and grey tiles again, as the county asked for from the 2000s
      const body = grey ? 0xf0efea : wall;
      const roof = grey ? 0x4b5054 : pick(r, [0x9a4a36, 0x46607c, 0x7f3a30, 0x51565c]);
      const trim = grey ? 0x5d6164 : tint(wall, 0.08);
      const h = k === 2 ? 6.4 : 9.2;
      flat(L, 0xb3b0a6, f, -5.8, 5.8, 4.2, 8);
      L.box(0x9c968a, f, -5.5, 5.5, -0.2, 0.6, -4.7, 4.3, false);
      L.box(body, f, -5.4, 5.4, 0.5, h, -4.6, 4.2, false);
      for (const y of h > 7 ? [3.35, 6.35] : [3.35]) for (const [s, at, u0, u1] of [[0, 4.2, -5.4, 5.4], [1, 5.4, -4.2, 4.6], [2, 4.6, -5.4, 5.4], [3, 5.4, -4.6, 4.2]]) L.face(trim, f, s, at + 0.02, u0, u1, y, y + 0.2);
      if (k === 1 || k === 4) L.gable(roof, body, f, -5.4, 5.4, -4.6, 4.2, h, 2.6, false, 0.6);
      else L.hip(roof, f, -5.4, 5.4, -4.6, 4.2, h, 2.3, 0.6);
      const floors = h > 7 ? [0.9, 4, 7] : [0.9, 4];
      if (k === 0 || k === 4) {
        // a bay thrown forward on the left
        L.box(body, f, -5.4, -1.2, -0.2, 6.2, 4.2, 5.8, false);
        if (k === 4) L.gable(roof, body, f, -5.4, -1.2, 3.2, 5.8, 6.2, 1.3, true, 0.3);
        else L.hip(roof, f, -5.4, -1.2, 4.2, 5.8, 6.2, 0.9, 0.3);
        for (const y of [0.9, 4]) win(0, 5.8, -3.3, y, 2.2, 1.6);
        if (h > 7) win(0, 4.2, -3.3, 7.3, 1.6, 1.2);
      } else {
        for (const y of floors) win(0, 4.2, -3.6, y, 1.7, 1.5);
      }
      if (k === 1) {
        // a porch of two tall columns with a terrace on it
        for (const x of [-1.6, 2.6]) post(x, 5.9, 0, 3.4, 0xf2f0ea, 0.28);
        L.box(0xf2f0ea, f, -2, 3, 3.4, 4.3, 4.2, 6.2);
      }
      if (k === 2 || k === 3) {
        L.box(0xe8e6df, f, -5.2, 2, 3.2, 4.1, 4.2, 5.5);
        for (const x of [-5, 1.8]) post(x, 5.3, 0, 3.2, 0xe8e6df, 0.16);
      }
      for (const y of floors) win(0, 4.2, 3.6, y, 1.7, 1.5);
      for (const y of floors.slice(1)) win(0, 4.2, 0.6, y, 1.5, 1.5);
      win(0, 4.2, 0.6, 0.3, 1.5, 2.3, pick(r, [0x5a3a2a, 0x6f5a3a]));
      for (const s of [1, 3]) for (const y of floors) for (const u of [-2, 2.2]) win(s, 5.4, u, y + 0.2, u < 0 ? 0.9 : 1.4, 1.2);
      for (const y of floors) for (const u of [-3.4, 2.8]) win(2, 4.6, u, y + 0.1, 1.5, 1.3);
      win(2, 4.6, -0.3, 0.3, 1.1, 2.1, 0x54605c);
      if (floors.length > 2) win(2, 4.6, -0.3, 4.4, 1, 3.2); // the stairs
      // the machines of the air conditioners, and a wall round the yard
      for (const [s, u, y] of [[1, 0.4, 4.2], [3, -0.4, 7]] as const) if (y < h - 1) L.box(0xe4e6e4, f, s === 1 ? 5.4 : -5.8, s === 1 ? 5.8 : -5.4, y, y + 0.7, u - 0.45, u + 0.45);
      return;
    }
    case 'brickrow': {
      const wall = pick(r, [0x9c6a58, 0x8f8f8a, 0xa67462]);
      L.box(wall, f, -16, 16, -0.2, 3, -3, 3, false);
      tiled(L, f, -16, 16, -3, 3, 3, 1.7, wall, pick(r, [0x8a4b3b, 0x5a5e60]));
      for (let i = 0; i < 8; i++) {
        const u = -14 + i * 4;
        win(0, 3, u, 0, 0.9, 2.1, pick(r, [0x4d6a5c, 0x6a4a3a, 0x44596c]));
        win(0, 3, u + 1.5, 1, 1, 1.1);
        win(2, 3, u + 0.6, 1.3, 0.9, 0.9);
      }
      // kitchens the families put up against the back, and the numbers on the ends
      for (let i = 0; i < 8; i++) if (r() < 0.45) {
        const x = -14 + i * 4;
        L.box(pick(r, [0x8f8f8a, 0xa67462, 0xb0a896]), f, x - 1.3, x + 1.1, 0, 1.9, -4.3, -3, false);
        slope(L, 0x6a6e70, f, x - 1.5, x + 1.3, -4.5, -3, 1.85, 2.3);
      }
      for (const s of [1, 3]) win(s, 16, 0, 1.2, 1, 1.1);
      return;
    }
    case 'slab': {
      // a block of flats: six floors, two staircases, balconies glazed in by the people who live there
      const n = k === 3 ? 5 : 6;
      const h = n * 2.9 + 0.6;
      const wall = pick(r, [0xd8d3c5, 0xcfc4b2, 0xe2d8c6, 0xc9cdc9]);
      const band = pick(r, [0xb7bdb9, 0xc8b49a, 0xa8705c]);
      L.box(wall, f, -18, 18, -0.2, h, -5.4, 5, false);
      for (const u of [-9, 9]) {
        L.box(band, f, u - 1.5, u + 1.5, 0, h + 1.8, -6, -5.4);
        win(2, 6, -u, 1, 1, h - 2);
        L.box(0x9a9a92, f, u - 1.3, u + 1.3, 2.3, 2.5, -7.2, -6); // the porch of each stair
      }
      for (const u of [-14.6, -4.4, 4.4, 14.6]) {
        L.box(k === 1 ? band : tint(wall, -0.06), f, u - 2.6, u + 2.6, 0, h - 0.4, 5, 6.2);
        for (let i = 0; i < n; i++) win(0, 6.21, u, 1.1 + i * 2.9, 4.8, 1.5, P.glassDark);
      }
      for (let i = 0; i < n; i++) for (const u of [-14, -5, 5, 14]) win(2, 5.41, u, 1 + i * 2.9, 3, 1.3);
      for (const s of [1, 3]) for (let i = 0; i < n; i++) win(s, 18, 0, 1.1 + i * 2.9, 1, 1.2);
      // (the roofs of many were given a slope and tiles about the turn of the century)
      if (k === 2 || k === 4) L.hip(0x8a4a3a, f, -18, 18, -5.4, 5, h, 2.2, 0.5);
      else {
        flat(L, 0xa3a39c, f, -18, 18, -5.4, 5, h - 0.1);
        for (const u of [-16, 3]) L.box(0xcfd3d6, f, u, u + 1.6, h, h + 1.2, -2, 0);
      }
      paved(L, f, -18, 18, 5, 8.8);
      return;
    }
    case 'tower': {
      const n = 22 + Math.floor(r() * 9);
      const h = n * 3;
      const wall = pick(r, [0xd9d2c4, 0xcbb9a2, 0xe2ded4, 0xb9a48c]);
      L.box(wall, f, -12, 12, -0.2, h, -6.5, 6.5);
      L.box(tint(wall, 0.05), f, -4, 4, 0, h + 4, -8, 8);
      paved(L, f, -14, 14, 8, 11.8);
      // the first two floors in stone
      L.box(tint(wall, -0.2), f, -12.15, 12.15, -0.2, 6, -6.65, 6.65, false);
      // bays of windows from top to bottom, cut by the bands of the floors
      for (const s of [0, 2]) for (const u of [-9.6, -6.2, 6.2, 9.6]) for (let i = 0; i < n; i += 2) win(s, 6.66, u, 1 + i * 3, 2.4, 4.4, P.glassDark);
      for (const s of [0, 2]) for (let i = 0; i < n; i += 2) win(s, 8.01, 0, 1 + i * 3, 5.2, 4.4, P.glassDark);
      for (const s of [1, 3]) for (let i = 0; i < n; i += 2) win(s, 12.16, 0, 1 + i * 3, 1.4, 4.4, P.glassDark);
      return;
    }
    case 'office': {
      // offices of the new century: bands of glass and stone on a taller ground floor
      const n = 5 + Math.floor(r() * 8);
      const stone = pick(r, [0xd4d6d4, 0xb9b2a6, 0xe6e6e2, 0x9ea6aa]);
      const h = 5 + n * 3.8;
      const w = 13;
      L.box(stone, f, -w, w, -0.2, h, -8, 6);
      for (let i = 0; i < n; i++) for (const s of [0, 1, 2, 3]) {
        const at = s === 0 ? 6 : s === 2 ? 8 : w;
        L.face(pick(r, [P.glassDark, P.glassBlue]), f, s, at + 0.05, s % 2 ? (s === 1 ? -5.6 : -7.6) : -w + 0.5, s % 2 ? (s === 1 ? 7.6 : 5.6) : w - 0.5, 5.6 + i * 3.8, 8.2 + i * 3.8);
      }
      L.face(P.glassDark, f, 0, 6.05, -w + 1, w - 1, 0.3, 4.4);
      for (const s of [1, 3]) win(s, w, 0, 0.3, 8, 3.6, P.glassDark);
      win(2, 8, 4, 0, 4, 3.6, 0x6b7377); // the delivery door
      L.box(0xe9e9e6, f, -5, 5, 4.2, 4.6, 6, 9.4);
      L.box(0x8f9597, f, -6, 4, h, h + 2.6, -5, 1);
      paved(L, f, -16, 16, 6, 11.6);
      return;
    }
    case 'shed': {
      const wall = pick(r, [0xd6d3c8, 0xb9bdbb, 0xa67462, 0xc7ccd0]);
      L.box(wall, f, -13, 13, -0.2, 6, -8, 8, false);
      for (const z of [-8, 0]) tiled(L, f, -13, 13, z, z + 8, 6, 1.7, wall, pick(r, [0x5f7f9a, 0x8a8f92, 0x8a4b3b]));
      for (let u = -11; u < 11; u += 4.4) for (const s of [0, 2]) L.face(GLASS, f, s, 8.03, u, u + 2.8, 2.6, 4.4);
      win(0, 8.03, 0, 0, 4, 4, 0x5b6a70);
      for (const s of [1, 3]) {
        win(s, 13, -3.6, 0, 3, 3.6, 0x5b6a70);
        win(s, 13, 3.4, 2.6, 2.6, 1.6);
      }
      return;
    }
    case 'square': {
      // a little public garden between the blocks: paths, clipped hedges, a few trees
      const path = 0xbdb9ac;
      flat(L, path, f, -11.5, 11.5, -1.1, 1.1, 0.05);
      flat(L, path, f, -1.1, 1.1, 1.1, 8.5, 0.05);
      flat(L, path, f, -1.1, 1.1, -8.5, -1.1, 0.05);
      for (const u of [-1, 1]) for (const v of [-1, 1]) {
        const [a, b] = u < 0 ? [-11, -2] : [2, 11];
        L.box(0x58803f, f, a, b, 0, 0.7, v * 2.1 - 0.35, v * 2.1 + 0.35);
        const s = r();
        const at = f(u * (5 + r() * 4), 0, v * (5 + r() * 2.4));
        tree(L, r, s < 0.35 ? 'round' : s < 0.6 ? 'plum' : s < 0.8 ? 'camphor' : 'redwood', at[0], at[1], at[2], s < 0.6 && s > 0.35 ? 4.2 : 6 + r() * 3);
      }
      return;
    }
    case 'carpark': {
      flat(L, 0x4b4f54, f, -12.5, 12.5, -8, 8, 0.05);
      for (const v of [-1, 1]) for (let i = 0; i <= 8; i++) flat(L, 0xdcdcd6, f, -11.5 + i * 2.8, -11.4 + i * 2.8, v > 0 ? 2.9 : -7.6, v > 0 ? 7.6 : -2.9, 0.075);
      for (const v of [-1, 1]) for (let i = 0; i < 8; i++) if (r() < 0.42) car(L, f, -10.1 + i * 2.8, v * 5.2, year, r);
      for (const u of [-1, 1]) L.box(0x58803f, f, u * 12.6 - 0.3, u * 12.6 + 0.3, 0, 0.8, -8, 8);
      return;
    }
    case 'beds': {
      // vegetable beds of the factory families, with a tool hut and a water jar
      for (let i = 0; i < 6; i++) bed(L, f, -9, 6, -5.6 + i * 2.2, r);
      L.box(0x8d7a5e, f, 7.2, 9.4, 0, 2, -5.6, -3.4, false);
      slope(L, 0x6a6e70, f, 7, 9.6, -5.9, -3.1, 1.9, 2.2);
      return;
    }
    case 'greenhouse': {
      const T = L.of(0xdfe7e6);
      const arc: [number, number][] = [[-3, 0], [-2.5, 1.5], [0, 2.5], [2.5, 1.5], [3, 0]];
      for (let i = 0; i < 4; i++) T.quad(f(arc[i][0], arc[i][1], -15), f(arc[i][0], arc[i][1], 15), f(arc[i + 1][0], arc[i + 1][1], 15), f(arc[i + 1][0], arc[i + 1][1], -15));
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) {
        const [a, b] = s > 0 ? [arc[i + 1] ?? arc[i], arc[i]] : [arc[i], arc[i + 1]];
        T.tri(f(0, 0, 15 * s), f(a[0], a[1], 15 * s), f(b[0], b[1], 15 * s));
      }
      return;
    }
    default:
      return yard(L, f, sort, r, year);
  }
}

/** A car standing at a place of a frame, nose to the front or the back. */
function car(L: Layers, f: Fr, x: number, z: number, year: number, r: Rng): void {
  const [o, e] = [f(x, 0.05, z), f(x, 0.05, z + 1)];
  parked(L, frame(o[0], o[1], o[2], Math.atan2(e[0] - o[0], e[2] - o[2]) + (r() < 0.5 ? Math.PI : 0)), year < 2005 ? 'nineties' : 'modern', r);
}
/** A raised bed with two rows of greens. */
function bed(L: Layers, f: Fr, x0: number, x1: number, z: number, r: Rng): void {
  L.box(0x77684c, f, x0, x1, 0, 0.16, z - 0.75, z + 0.75);
  const c = pick(r, [0x5f8f45, 0x7aa552, 0x86a04a, 0x4f7d3f]);
  for (const q of [-0.4, 0.4]) L.box(c, f, x0 + 0.3, x1 - 0.3, 0.16, 0.45 + r() * 0.35, z + q - 0.17, z + q + 0.17);
}

const CLOTH = { old: [0x3f5878, 0x4d6688, 0xcfc9b8, 0x6d5a78], mao: [0x4a5f7c, 0x5c6b5a, 0xd8d6cc, 0x7a8796], now: [0xd9534a, 0xe8e6df, 0x5b86b0, 0xe0b04a, 0x7c8a92] };
const cloths = (year: number) => (year < 1950 ? CLOTH.old : year < 1985 ? CLOTH.mao : CLOTH.now);

/** The small things of yards, 12 to 130 triangles. */
function yard(L: Layers, f: Fr, sort: YardSort, r: Rng, year: number): void {
  const wood = 0x7a6244;
  const post = (x: number, z: number, h: number, color = wood, t = 0.07) => L.stem(color, f(x, -0.1, z), f(x, h, z), t, t, 3);
  const line = (x0: number, x1: number, z: number, y: number, n: number) => {
    for (const x of [x0, x1]) post(x, z, y + 0.15);
    L.wire(wood, f(x0, y, z), f(x1, y, z), 0.025);
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) if (r() < 0.8) sheet(L, pick(r, cloths(year)), f, x0 + i * step + 0.2, z, x0 + (i + 0.8) * step, z, y - 0.7 - r() * 0.7, y);
  };
  switch (sort) {
    case 'patch': {
      // a vegetable plot in a wattle fence: beds of unequal length, poles for beans
      const n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) bed(L, f, -3.8 + r(), 2 + r() * 1.8, -2.3 + i * 1.8, r);
      if (r() < 0.6) for (let i = 0; i < 4; i++) L.wire(wood, f(-3 + i * 1.7, 0, 2.3), f(-2.4 + i * 1.7, 2.1, 2.7), 0.05);
      if (year < 1990) {
        sheet(L, 0x97835a, f, -4.3, -3.3, 4.2, -3.2, 0, 0.9);
        sheet(L, 0x97835a, f, 4.2, -3.2, 4.3, 2.4, 0, 0.9);
      }
      return;
    }
    case 'pen': {
      // pigs or ducks, a shelter of thatch
      const wattle = 0x8d784f;
      flat(L, 0x7a6547, f, -3.2, 3, -2.6, 2.6, 0.03);
      for (const [a, b, c, d] of [[-3.2, -2.6, 3, -2.6], [3, -2.6, 3.1, 2.6], [3.1, 2.6, -1, 2.7], [-3.2, 2.5, -3.2, -2.6]]) sheet(L, wattle, f, a, b, c, d, 0, 0.9);
      for (const x of [-2.9, -0.6]) for (const z of [-2.3, -0.5]) post(x, z, z < -1 ? 1.4 : 1.8);
      slope(L, year < 1950 ? P.thatchOld : 0x6a6e70, f, -3.3, -0.2, -2.9, 0, 1.35, 1.9);
      const pig = r() < 0.6;
      for (let i = 0; i < 3; i++) {
        const [x, z, l] = [r() * 2.6 - 0.2, r() * 3.6 - 1.8, pig ? 0.55 : 0.18];
        L.box(pig ? 0x332e2b : 0xe6e2d4, f, x - l, x + l, 0.1, pig ? 0.68 : 0.4, z - l * 0.45, z + l * 0.45);
      }
      return;
    }
    case 'rick': {
      // two ricks of rice straw on their poles
      for (const [x, z, s] of [[-1.3, 0.2, 1], [1.4, -0.2, 0.75]]) {
        const c = pick(r, [0xc2a65c, 0xb39a58, 0xcbb26c]);
        L.stem(c, f(x, 0, z), f(x, 1.7 * s, z), 1.1 * s, 1.35 * s, 6);
        L.stem(tint(c, -0.05), f(x, 1.7 * s, z), f(x, 3.1 * s, z), 1.5 * s, 0.1, 6);
      }
      return;
    }
    case 'yard': {
      // trodden earth: jars, a wood pile, washing on a pole
      const T = L.of(year < 1985 ? 0x9a8663 : 0xaaa698);
      const c = f(0, 0.03, 0);
      const ring = Array.from({ length: 7 }, (_, i) => f(Math.sin(i * 0.898) * 4.6 * (0.8 + r() * 0.25), 0.03, Math.cos(i * 0.898) * 3.1 * (0.8 + r() * 0.25)));
      ring.forEach((p, i) => T.tri(c, p, ring[(i + 1) % 7]));
      for (let i = 0; i < 2 + r() * 2; i++) L.stem(0x5d4a3c, f(-3.2 + i * 0.95, 0, -1.9), f(-3.2 + i * 0.95, 0.8, -1.9), 0.3, 0.36, 5);
      if (r() < 0.6) L.box(0x8a6e4a, f, 1.2, 3.4, 0, 1, -2.3, -1.5);
      line(-3, 2.6, 0.9, 1.9, 4);
      return;
    }
    case 'lean': {
      // a shed of odds and ends with a roof of one slope
      const wall = year < 1400 ? pick(r, MUD) : pick(r, [0xa08a68, 0xb0a896, year > 1900 ? 0x9c6a58 : 0x8d7352]);
      L.box(wall, f, -2, 2, -0.1, 1.9, -1.5, 1.3, false);
      slope(L, year < 1400 ? P.thatchOld : year < 1950 ? 0x555a5d : pick(r, [0x6a6e70, 0x7f8f96, 0x8a5a48]), f, -2.3, 2.3, -1.8, 1.7, 1.9, 2.5);
      for (const s of [1, 3]) L.face(wall, f, s, 2, s === 1 ? -1.3 : -1.5, s === 1 ? 1.5 : 1.3, 1.9, 2.15);
      L.face(DARK, f, 0, 1.33, -1.4, 0.1, 0, 1.8);
      L.face(wall, f, 0, 1.3, -2, 2, 1.9, 2.35);
      return;
    }
    case 'nets': {
      for (const x of [-4.6, 0, 4.6]) post(x, 0, 2.8);
      for (const [a, b] of [[-4.5, -0.1], [0.1, 4.5]]) if (r() < 0.85) sheet(L, pick(r, [0x6d5b48, 0x87765c, 0x5c5348]), f, a, 0, b, 0.4, 0.3 + r() * 0.5, 2.7);
      return;
    }
    case 'cloth':
      for (const z of [-1.6, 1.6]) line(-3.6, 3.6, z, 2.4, 3);
      return;
    case 'hull': {
      // a boat turned over on trestles to be caulked
      const c = pick(r, [0x6b5038, 0x7d6247, 0x59452f]);
      const T = L.of(c);
      const [a, b] = [f(-3.2, 0.6, 0), f(3.2, 0.6, 0)];
      const [p, q, s, t] = [f(-1.9, 0.5, 0.85), f(1.9, 0.5, 0.85), f(1.9, 0.5, -0.85), f(-1.9, 0.5, -0.85)];
      const [u, v] = [f(-1.9, 1.25, 0), f(1.9, 1.25, 0)];
      T.quad(p, q, v, u);
      T.quad(s, t, u, v);
      T.tri(a, p, u);
      T.tri(t, a, u);
      T.tri(q, b, v);
      T.tri(b, s, v);
      for (const x of [-1.5, 1.5]) L.box(wood, f, x - 0.1, x + 0.1, 0, 0.6, -0.8, 0.8);
      return;
    }
    case 'bikes': {
      // a bicycle shed: a light roof on posts, the machines in a row under it
      flat(L, 0xa9a69b, f, -6.2, 6.2, -1.8, 1.8);
      for (const x of [-5.8, 0, 5.8]) post(x, -1.3, 2.1, 0x8d9497);
      slope(L, pick(r, [0x7f9aa6, 0x8a8f92, 0x6f8f80]), f, -6.3, 6.3, -1.7, 1.6, 2.05, 2.45);
      slope(L, 0x6b6f70, (x, y, z) => f(-x, y, z), -6.3, 6.3, -1.7, 1.6, 2.03, 2.43);
      for (let i = 0; i < 11; i++) if (r() < 0.75) sheet(L, year < 1990 ? 0x26282a : pick(r, [0x26282a, 0x7a2f2c, 0x35566f, 0x4d5a52]), f, -5.4 + i * 1.05, -0.9, -5.3 + i * 1.05, 0.9, 0.1, 0.95);
      return;
    }
    case 'court': {
      // a yard of concrete slabs: a ping-pong table of brick, a bench, washing lines
      flat(L, 0xb0ada2, f, -7, 7, -5, 5);
      flat(L, 0xa5a298, f, -2.4, 2.3, -5, 5, 0.05);
      L.box(0x8f8f8a, f, -4.8, -3.6, 0, 0.74, -0.6, 0.6, false);
      L.box(0x9fb3a8, f, -5.6, -2.8, 0.7, 0.78, -0.8, 0.8);
      L.box(0xc3bfb2, f, 2, 4, 0, 0.45, -4.4, -3.9);
      line(1.4, 6.4, 1.4, 2, 4);
      line(1.4, 6.4, 3.6, 2, 4);
      return;
    }
    case 'garages': {
      const wall = pick(r, [0xc9c4b6, 0xd6d3c8, 0xa67462]);
      L.box(wall, f, -9.6, 9.6, -0.1, 2.9, -3, 2.6);
      for (let i = 0; i < 6; i++) L.face(pick(r, [0x7c8b94, 0x93a0a2, 0x5f7f78, 0xb0b4b4]), f, 0, 2.63, -9.2 + i * 3.12, -6.6 + i * 3.12, 0, 2.3);
      return;
    }
    case 'bays': {
      // a few places for cars, half of them taken
      flat(L, 0x8f918e, f, -6.8, 6.8, -3.3, 3.3);
      for (let i = 0; i <= 5; i++) flat(L, 0xdcdcd6, f, -6.55 + i * 2.6, -6.45 + i * 2.6, -3, 3, 0.06);
      for (let i = 0; i < 5; i++) if (r() < 0.4) car(L, f, -5.2 + i * 2.6, 0, year, r);
      return;
    }
    case 'hoarding': {
      for (const x of [-4, 0, 4]) L.stem(0x7f8688, f(x, -0.2, 0), f(x, 7, 0), 0.16, 0.13, 3);
      const c = pick(r, [0x3f78a8, 0xc8463a, 0xe0b04a, 0x4f8f6a]);
      L.box(0x9aa0a2, f, -5.6, 5.6, 3, 7.2, -0.2, 0.2);
      L.face(c, f, 0, 0.23, -5.4, 5.4, 3.2, 7);
      L.face(0xf0eee6, f, 0, 0.26, -4.6, 1, 5.2, 6.2);
      L.face(0xf0eee6, f, 0, 0.26, -4.6, -0.6, 4, 4.5);
      L.face(tint(c, 0.15), f, 0, 0.26, 2, 4.8, 3.6, 6.6);
      return;
    }
    case 'heap': {
      // building sand, bricks and a stack of pipes
      L.stem(0xc2ad84, f(-1.4, 0, 0.4), f(-1.4, 1.1, 0.4), 1.5, 0.1, 6);
      L.box(0xa3604a, f, 0.6, 2.4, 0, 1, -1.6, -0.5);
      L.box(0x8f9597, f, 0.3, 2.7, 0, 0.5, 0.6, 1.5);
      return;
    }
  }
}
