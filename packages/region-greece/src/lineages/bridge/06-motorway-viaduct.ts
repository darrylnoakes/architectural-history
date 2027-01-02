import { P, bus, car, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, WAY, band, boulders, boxSoup, decks, oleander, packArch, packRoad, quad, reeds, soup, steps, strip, torrent } from './shared';

const E = 30;
const ROAD = 8.2;
const DW = 12.4;
const CX = 7.8; // the middle of each deck: 3.2 m of air between them
const ZP = 9.6; // the piers
const ZA = 24; // the faces of the end walls
const SOFFIT = ROAD - 0.32;
const BEAM = 1.15;
const OUT = CX + DW / 2;

export const motorwayViaduct: BuildingDef = {
  id: 'motorway-viaduct',
  name: 'Motorway over the torrent',
  style: 'Prestressed concrete',
  date: '2008 to 2017',
  summary:
    'The motorway does not come down to the torrent at all. Two separate decks, one for each direction, stay level 8 m up on round piers, and the flood passes far below. ' +
    'A new road from Athens to Corinth opened in the early 1960s and was later made into a motorway. A contract that took effect in August 2008 gave a private company the work of finishing it to Patras in return for the tolls. Work stopped in 2011, when the banks held back their loans, and began again after December 2013. The road opened in April 2017, and the last works were finished later that year. ' +
    'European Union funds paid a share. An old humpbacked bridge has been left underneath.',
  materials: ['prestressed concrete beams', 'reinforced concrete piers', 'asphalt', 'aluminium and clear plastic screens'],
  modelledOn: 'Generic, of the kind on the motorway from Corinth to Patras. It is a short sample, 60 m long, cut off at both ends through the banks of rolled earth on which the road runs on',
  lookFor: [
    { label: 'Twin decks', note: 'Each direction has its own bridge. One can be closed for repair while the other carries the traffic.', at: [0, 8.6, -12] },
    { label: 'Round piers', note: 'Round columns give a flood no edge to pile against. A heavy cross-beam on top gathers the load of the beams.', at: [12.0, 3.4, ZP] },
    { label: 'Row of beams', note: 'Opened, the slab is off one bay. The beams are cast on land with tight steel cables inside, then lifted into place side by side.', at: [12.6, 7.9, 17] },
    { label: 'Noise screen', note: 'Solid below and clear above, on the sides towards houses.', at: [-14.1, 9.8, 6] },
    { label: 'The old bridge', note: 'A mason’s bridge of about 1640 for mules, now with nowhere to go. No real place is meant.', at: [1.4, 3.7, 4] },
  ],
  influences: ['eu-roads'],
  build(b) {
    const c = P.concrete, open = b.cutaway;
    torrent(b, { X: 16, toe: 5.0, trickle: (x) => -0.6 + Math.sin(x * 0.25) * 0.8 });
    // the old bridge, in the light between the decks
    packArch(b);
    decks(b, 2.4, packRoad, -17.4, 17.4, 20);
    for (const s of [-1, 1]) strip(b, -1.1, s > 0 ? 15.6 : 1.1, [s * 18.2, s * 20.2].sort((p, q) => p - q), () => 0.05, WAY);
    for (const s of [-1, 1]) strip(b, -1.1, 1.1, [s * 17.2, s * 18.3].sort((p, q) => p - q), () => 0.05, WAY);
    strip(b, -15.6, -1.1, [-20.2, -18.2], () => 0.05, WAY);

    for (const s of [-1, 1]) {
      // the end of the bank, held by walls of concrete panels
      const y1 = SOFFIT - BEAM - 0.1;
      b.solid(() => {
        b.box(OUT * 2, ROAD - 0.3, E - ZA - 0.6, tint(c, -0.04), { at: [0, 0, s * (ZA + 0.6 + (E - ZA - 0.6) / 2)], jitter: false });
        b.box(OUT * 2 + 0.1, y1, 1.4, tint(c, -0.01), { at: [0, 0, s * (ZA + 0.7)], jitter: false });
      });
      const J: number[] = [];
      const face = s * (ZA - 0.03);
      for (let j = 1; j < 5; j++) quad(J, [-OUT, j * 1.35, face], [OUT, j * 1.35, face], [OUT, j * 1.35 + 0.05, face], [-OUT, j * 1.35 + 0.05, face]);
      for (let i = 1; i < 14; i++) { const x = -OUT + (i * OUT * 2) / 14; quad(J, [x - 0.025, 0, face], [x + 0.025, 0, face], [x + 0.025, y1, face], [x - 0.025, y1, face]); }
      for (const k of [-1, 1]) {
        const x = k * (OUT + 0.08);
        for (let j = 1; j < 6; j++) quad(J, [x, j * 1.35, s * ZA], [x, j * 1.35, s * E], [x, j * 1.35 + 0.05, s * E], [x, j * 1.35 + 0.05, s * ZA]);
        for (const z of [ZA + 2, ZA + 4]) quad(J, [x, 0, s * z], [x, 0, s * z + 0.05], [x, ROAD - 0.4, s * z + 0.05], [x, ROAD - 0.4, s * z]);
      }
      b.solid(() => soup(b, J, tint(c, -0.16)));
      // where the sample is cut: rolled earth between the walls, and the layers of the road on top
      const end = s * (E + 0.02), bands: [number, number, number][] = [[ROAD - 1.0, ROAD - 0.55, P.gravel], [ROAD - 0.55, ROAD - 0.32, tint(P.gravel, -0.1)]];
      for (let j = 0; j < 8; j++) bands.push([j * 0.9, (j + 1) * 0.9, tint(mix(P.terraRossa, P.wadiGravel, 0.62), j % 2 ? 0.02 : -0.02)]);
      for (const [y0, y2, col] of bands) {
        const F: number[] = [];
        quad(F, [-OUT + 0.25, y0, end], [OUT - 0.25, y0, end], [OUT - 0.25, y2, end], [-OUT + 0.25, y2, end]);
        b.solid(() => soup(b, F, col));
      }
      b.collider(OUT * 2, E - ZA, { at: [0, 0, s * (ZA + (E - ZA) / 2)] });
      for (const k of [-1, 1]) {
        for (const x of [-3.6, 3.6]) {
          b.cyl(0.75, SOFFIT - BEAM - 1.05 - FOOT, tint(c, 0.02), { at: [k * CX + x, FOOT, s * ZP], segs: 14, jitter: false });
          b.collider(1.5, 1.5, { at: [k * CX + x, 0, s * ZP] });
        }
        b.box(11.4, 1.05, 1.7, c, { at: [k * CX, SOFFIT - BEAM - 1.08, s * ZP], jitter: false });
      }
    }

    // the decks: six beams each, a slab, the road
    const [oz0, oz1] = [12.4, 22.4], ox = CX + 0.4; // the bay laid open
    for (const k of [-1, 1]) {
      const cx = k * CX, bm: number[] = [];
      for (let i = 0; i < 6; i++) {
        const x = cx - 5.2 + i * 2.08;
        boxSoup(bm, x - 0.14, x + 0.14, SOFFIT - BEAM, SOFFIT, -ZA - 0.4, ZA + 0.4, true);
        boxSoup(bm, x - 0.34, x + 0.34, SOFFIT - BEAM, SOFFIT - BEAM + 0.24, -ZA - 0.4, ZA + 0.4, true);
        boxSoup(bm, x - 0.45, x + 0.45, SOFFIT - 0.14, SOFFIT, -ZA - 0.4, ZA + 0.4, true);
      }
      soup(b, bm, tint(c, -0.03));
      const S: number[] = [], R: number[] = [];
      const slab = (x0: number, x1: number, z0: number, z1: number) => {
        boxSoup(S, x0, x1, SOFFIT, ROAD - 0.05, z0, z1, true);
        const [a, e] = [Math.max(x0, cx - DW / 2 + 0.4), Math.min(x1, cx + DW / 2 - 0.4)];
        if (e > a) quad(R, [a, ROAD, z0], [a, ROAD, z1], [e, ROAD, z1], [e, ROAD, z0]);
      };
      const [x0, x1] = [cx - DW / 2, cx + DW / 2];
      if (open && k > 0) { slab(x0, x1, -E, oz0); slab(x0, x1, oz1, E); slab(x0, ox, oz0, oz1); } else slab(x0, x1, -E, E);
      soup(b, S, P.concreteWhite);
      soup(b, R, P.tarmac);
      b.deck(DW - 0.8, E * 2, ROAD, { at: [cx, 0, 0] });
      // edge beams, posts and rails
      for (const e of [-1, 1]) {
        const x = cx + e * (DW / 2 - 0.2), gap = open && k > 0 && e > 0;
        const p: number[] = [];
        for (const [z0, z1] of gap ? [[-E, oz0], [oz1, E]] : [[-E, E]]) {
          boxSoup(p, x - 0.2, x + 0.2, SOFFIT - 0.12, ROAD + 0.2, z0, z1, true);
          band(b, x - e * 0.1, 0.08, z0, z1, () => ROAD + 0.55, () => ROAD + 0.87, P.giSheet, 1);
        }
        soup(b, p, P.concreteWhite);
        const q: number[] = [];
        for (const z of steps(20, -E + 0.4, E - 0.4)) if (!(gap && z > oz0 && z < oz1)) boxSoup(q, x - 0.05, x + 0.05, ROAD + 0.2, ROAD + 0.85, z - 0.06, z + 0.06);
        soup(b, q, P.steel);
      }
      // lines: two lanes and a hard shoulder on the outside
      const L: number[] = [], u = (m: number) => cx + k * (m - DW / 2), gone = (z: number, x: number) => open && k > 0 && x > ox && z > oz0 - 1 && z < oz1 + 1;
      for (let z = -28.5; z < 29; z += 5) { const x = u(4.9); if (!gone(z, x)) quad(L, [x - 0.07, ROAD + 0.02, z - 1.2], [x - 0.07, ROAD + 0.02, z + 1.2], [x + 0.07, ROAD + 0.02, z + 1.2], [x + 0.07, ROAD + 0.02, z - 1.2]); }
      for (const m of [1.1, 8.7]) { const x = u(m); for (const [z0, z1] of open && k > 0 && x > ox ? [[-E, oz0], [oz1, E]] : [[-E, E]]) quad(L, [x - 0.09, ROAD + 0.02, z0], [x - 0.09, ROAD + 0.02, z1], [x + 0.09, ROAD + 0.02, z1], [x + 0.09, ROAD + 0.02, z0]); }
      soup(b, L, P.white);
    }

    // screens: the whole of one side, part of the other
    for (const [k, z0, z1] of [[-1, -E, E], [1, -E, -6]]) {
      const x = k * (OUT - 0.08), p: number[] = [];
      for (const z of steps(Math.round((z1 - z0) / 3), z0 + 0.1, z1 - 0.1)) boxSoup(p, x - 0.09, x + 0.09, ROAD + 0.2, ROAD + 3.1, z - 0.09, z + 0.09);
      soup(b, p, P.steel);
      band(b, x, 0.1, z0, z1, () => ROAD + 0.2, () => ROAD + 1.6, mix(P.oliveLeaf, P.cladGrey, 0.6), 1);
      b.box(0.04, 1.35, z1 - z0, P.glassGreen, { at: [x, ROAD + 1.65, (z0 + z1) / 2], mat: 'glass', glow: false, jitter: false });
    }
    // lamps between the decks
    for (const z of [-20, 0, 20]) {
      const x = CX - DW / 2 + 0.2;
      b.cyl(0.13, 9.5, P.giSheet, { at: [x, ROAD + 0.2, z], rTop: 0.07, segs: 6, jitter: false });
      for (const k of [-1, 1]) {
        const y = ROAD + 9.5;
        b.beam([x, y - 0.1, z], [x + k * 2.6, y + 0.25, z], 0.08, 0.08, P.giSheet, { jitter: false });
        b.box(0.9, 0.08, 0.34, P.aluminium, { at: [x + k * 2.9, y + 0.25, z], jitter: false });
        b.box(0.7, 0.04, 0.26, P.windowLit, { at: [x + k * 2.9, y + 0.21, z], jitter: false });
        b.light([k * 5.5, ROAD + 0.03, z], 7, 0xffe2b0);
      }
    }
    boulders(b, [[8.5, 2.0, 0.55], [12.8, -2.6, 0.5], [-9.6, 2.7, 0.5], [-13.4, -2.0, 0.6], [4.4, -3.2, 0.4], [-4.0, 3.1, 0.5], [14.6, 4.9, 0.45], [-7.8, -4.9, 0.4]], 5);
    for (const [x, z] of [[13.6, 0.8], [6.4, -1.6], [-6.2, 0.4], [-14.0, 1.0]]) reeds(b, x, z, 6);
    oleander(b, 13.6, 8.4, 2.2);
    oleander(b, -14.0, -8.6, 2.0);
    oleander(b, 5.0, 19.6 - 4.6, 1.6);
    oleander(b, -5.4, -14.6, 1.8);
    for (const [x, z] of [[10.6, 14], [-11.4, 13.4], [11.2, -14.6], [-3.4, 16.4]]) b.blob(0.55, tint(GROUND, -0.08), { at: [x, 0.15, z], stretch: [1.3, 0.7, 1.1], detail: 0 });

    // traffic keeps right
    const r = ROAD + 0.02;
    car(b, 'modern', P.white, [CX + 0.3, r, -11], Math.PI);
    car(b, 'modern', P.cladGrey, [CX - 3.3, r, 4], Math.PI);
    bus(b, [-CX - 0.6, r, 9], 0, { modern: true, color: mix(P.shutterBlueLevant, P.white, 0.3) });
    car(b, 'modern', P.doorRed, [-CX + 3.3, r, -13], 0);
  },
};
