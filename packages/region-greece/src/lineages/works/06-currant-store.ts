import { P, currantFloor, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, STILL, archBricks, barrels, bars, boxes, fill, grid, ground, people, walls, type Bx, type Gap, type V } from './shared';

export const currantStore: BuildingDef = {
  id: 'currant-store',
  name: 'Currant store',
  style: '19th-century warehouse',
  date: 'about 1870',
  summary:
    'Currants are small black grapes, dried in the sun in August; the word comes from “Corinth”. Growers bring them to stores like this one, where they are sieved, sorted, packed in barrels and boxes and sent to the quay, above all for British puddings and cakes. ' +
    'When disease killed the vines of France, French winemakers bought them as well, and the plain was planted from end to end. Then France recovered and taxed them heavily from about 1892. By 1893 the price had collapsed. ' +
    'Growers were ruined, the state stopped paying its foreign debts that same year, and many families left for America.',
  materials: ['rubble with brick arches', 'fired brick', 'curved clay tiles', 'pine floors'],
  modelledOn:
    'A general type, after the stores of the Gulf coast at Corinth, Kiato and Aigio. The plan, the inside and the machines are assumed.',
  influences: ['currants-england', 'greeks-to-america'],
  revisions: [
    { year: 1925, note: 'In 1925 the state set up the Autonomous Currant Organisation, which bought surplus fruit and kept it off the market. A sign plate goes up over the open door, left blank here.' },
  ],
  lookFor: [
    { label: 'Drying ground', note: 'Beaten earth in strips. The fruit lies here for a week or more; the rolled cloths are pulled over it if rain threatens, for one storm can spoil a year’s work.', at: [-5, 0.6, 9.4] },
    { label: 'Brick arches', note: 'Rough stone for the walls, brick wherever a clean edge is needed.', at: [-5.5, 3.6, 3.7] },
    { label: 'Sorting machine', note: 'Turned by hand. Fruit runs through a drum of wire mesh, and stalks and small berries drop out.', at: [4.2, 2.3, -1.0] },
    { label: 'Chute', note: 'Sorted fruit slides down from the loft to the packing floor.', at: [1.5, 3.4, -6.6] },
    { label: 'Barrels and boxes', note: 'Packed tight, often by treading. The wooden boxes carried coloured labels with the name of the shipper.', at: [10.4, 1.8, 0.8] },
  ],
  build(b) {
    const open = b.cutaway, sign = b.since(1925), stone = mix(P.rubble, P.intonacoOchre, 0.18), brick = P.brickOrange, x0 = -14, x1 = 14, z0 = -12.5, z1 = 3.5, t = 0.6, h1 = 4.3, h2 = 3.5, H = h1 + h2, cut = open ? 0 : x1;
    ground(b, [[-14, 12.5], [14, 12.5], [14, -12.5], [-14, -12.5]], mix(P.rendzinaSoil, P.cobble, 0.3), 0.04);

    // ---- the front: five arches below, five windows above; opened, its right half stands to the sill only
    const bay = 5.6, ax = [-11.2, -5.6, 0, 5.6, 11.2], sp = 2.2, r = 1.15;
    const front = open ? 2 : 5, fw = front * bay;
    b.archWall(fw, h1, t, stone, { at: [x0 + fw / 2, 0, z1 - t / 2], openings: front, openW: r * 2, openH: sp + r, shape: 'round', jitter: false });
    for (let i = 0; i <= front; i++) { const w = i === 0 || i === front ? bay / 2 - r : bay - 2 * r, x = i === 0 ? x0 + w / 2 : i === front ? x0 + fw - w / 2 : x0 + i * bay; b.collider(w, t, { at: [x, 0, z1 - t / 2] }); }
    archBricks(b, ax.slice(0, front).map((x) => [x, sp, z1, r]), brick);
    { const D: Bx[] = [], F: Bx[] = []; for (const [i, x] of ax.slice(0, front).entries()) { if (i === 1) D.push([x - 1.4, 0.04, z1 + 0.09, 1.1, 3.0, 0.08], [x + 1.4, 0.04, z1 + 0.09, 1.1, 3.0, 0.08]); else { D.push([x, 0.04, z1 - 0.4, 2.3, 3.35, 0.08]); F.push([x, 0.04, z1 - 0.34, 0.08, 3.3, 0.06], [x, 2.2, z1 - 0.34, 2.3, 0.1, 0.06]); } } boxes(b, D, P.shutterGreenNile, STILL); boxes(b, F, tint(P.shutterGreenNile, -0.08), STILL); }
    if (open) walls(b, [x0 + fw, x1, z0, z1], 0, 0.8, t, stone, [['+z', 5.6, 2.3, 0.8], ['+z', 11.2, 2.3, 0.8]], { skip: ['-z', '+x', '-x'] });

    // ---- back and ends, both storeys
    const back = [-11.2, -5.6, 0, 5.6, 11.2], side = [-9.2, -4.5, 0.2];
    const low: Gap[] = [...back.map((x) => ['-z', x, 1.1, 1.3, 1.9] as Gap), ...side.map((z) => ['-x', z, 1.1, 1.3, 1.9] as Gap), ...(open ? [] : side.map((z) => ['+x', z, 1.1, 1.3, 1.9] as Gap))];
    walls(b, [x0, x1, z0, z1], 0, h1, t, stone, low, { skip: open ? ['+z', '+x'] : ['+z'], stones: open ? ['-z', '-x'] : ['-z', '+x', '-x'], stone: 1.0, course: 0.54, frame: brick, seed: 5 });
    if (open) walls(b, [x0, x1, z0, z1], 0, 0.8, t, stone, [], { skip: ['+z', '-z', '-x'], stones: ['+x'], stone: 1.0, course: 0.4 });
    const up: Gap[] = [...back.map((x) => ['-z', x, 1.1, 1.6, 0.9] as Gap), ...side.map((z) => ['-x', z, 1.1, 1.6, 0.9] as Gap), ...(open ? [] : side.map((z) => ['+x', z, 1.1, 1.6, 0.9] as Gap))], fr = ax.filter((x) => x < cut - 1).map((x) => ['+z', x, 1.2, 1.7, 0.9] as Gap);
    walls(b, [x0, x1, z0, z1], h1, h2, t, stone, up, { skip: open ? ['+z', '+x'] : ['+z'], stones: open ? ['-z', '-x'] : ['-z', '+x', '-x'], stone: 1.0, course: 0.5, frame: brick, seed: 9 });
    walls(b, [x0, open ? x0 + fw : x1, z0, z1], h1, h2, t, stone, fr, { skip: ['-z', '+x', '-x'], stones: ['+z'], stone: 1.0, course: 0.5, frame: brick, seed: 11 });
    fill(b, [x0, x1, z0, z1], 0, t, low, P.windowDark, P.stuccoIvory); fill(b, [x0, x1, z0, z1], h1, t, [...up, ...fr], P.windowDark, P.stuccoIvory);
    { const S: Bx[] = fr.flatMap(([, x]) => [-0.98, 0.98].map((u) => [x + u, h1 + 0.88, z1 + 0.09, 0.62, 1.74, 0.07] as Bx)); boxes(b, S, P.shutterGreenNile, STILL); }
    const C: Bx[] = [[(x0 + (open ? x0 + fw : x1)) / 2, h1 - 0.12, z1 + 0.03, open ? fw : 28, 0.22, 0.12], [0, h1 - 0.12, z0 - 0.03, 28, 0.22, 0.12], [x0 - 0.03, h1 - 0.12, (z0 + z1) / 2, 0.12, 0.22, 16]]; if (!open) C.push([x1 + 0.03, h1 - 0.12, (z0 + z1) / 2, 0.12, 0.22, 16]);
    boxes(b, C, brick, STILL);

    // ---- roof, or the loft and the packing floor
    if (!open) { b.tileRoof(28, 16, 3.2, P.coppi, { at: [0, H, -4.5], form: 'hip', system: 'laconian', detail: 'low', overhang: 0.4, wall: false, jitter: false }); }
    ground(b, [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]], P.cotto, 0.07);
    if (open) {
      const lx = 0.2; // the loft ends here
      boxes(b, [[(x0 + t + lx) / 2, h1 - 0.1, -4.5, lx - x0 - t, 0.14, 16 - 2 * t]], P.pine, STILL); boxes(b, [[lx - 0.1, h1 - 0.35, -4.5, 0.25, 0.26, 14.6]], P.oak, STILL);
      // brick arches across the store, carrying the loft
      b.group({ at: [-3.2, 0, 0] }, () => { b.archWall(14.6, h1 - 0.12, 0.45, brick, { at: [3.1, 0, -4.5], facing: '+x', openings: 3, openW: 3.6, openH: 3.7, shape: 'round', jitter: false }); }); for (const z of [-11.6, -6.9, -2.1, 2.7]) b.collider(0.45, 1, { at: [-0.1, 0, z] });
      bars(b, [-9, -4.5].map((x) => [[x, H - 0.15, z0 + 0.3], [x, H - 0.15, z1 - 0.3], 0.26] as [V, V, number]), P.oak, STILL);
      // loft: heaps of fruit and bins
      const L = new Bag(); for (const [x, z] of [[-10.5, -8.8], [-10.2, -3.2], [-5.4, -9.6]]) L.turn(x, z, [[1.7, h1 + 0.04], [0.9, h1 + 0.7], [0, h1 + 0.95]], 9); b.loose(() => { L.put(b, P.currantDry, STILL); });
      people(b, [[-7.6, h1 + 0.04, -5.6, 0x6d7f8a], [-4.0, h1 + 0.04, -3.4, P.linenSail, 0xc9b48a]]);
      b.loose(() => { boxes(b, [[-3.6, h1 + 0.04, -1.2, 3.6, 0.8, 1.0]], P.pine, STILL); boxes(b, [[-3.6, h1 + 0.84, -1.2, 3.3, 0.05, 0.8]], P.currantDry, STILL); });
    }
    // the chute from the loft to a bin
    { const B = new Bag(); B.bar([-0.2, 4.35, -6.6], [3.2, 1.35, -6.6], 0.8, 0.07); for (const s of [-0.42, 0.42]) B.bar([-0.2, 4.45, -6.6 + s], [3.2, 1.45, -6.6 + s], 0.05, 0.3); B.box(3.9, 0.07, -6.6, 1.8, 0.95, 1.6); B.put(b, P.pine, STILL); b.loose(() => { boxes(b, [[3.9, 1.0, -6.6, 1.6, 0.05, 1.4]], P.currantDry, STILL); }); }
    // the sorting machine: hopper, mesh drum, wheel, trays
    { const F = new Bag(), D = new Bag(), W = new Bag(); for (const u of [-1.3, 1.3]) for (const s of [-0.55, 0.55]) F.box(4.2 + u, 0.07, -1 + s, 0.12, 1.5, 0.12); F.box(4.2, 0.55, -0.45, 2.7, 0.1, 0.1).box(4.2, 0.55, -1.55, 2.7, 0.1, 0.1).loft([[2.4, -0.4], [3.4, -0.4], [3.4, -1.6], [2.4, -1.6]], 2.3, [[2.7, -0.8], [3.1, -0.8], [3.1, -1.2], [2.7, -1.2]], 1.6); F.put(b, P.oak, STILL); D.roll(4.3, 1.2, -1, 0.5, 2.3, 'x', 10); D.put(b, 0x8d8a80, STILL); W.roll(5.85, 1.25, -1, 0.55, 0.08, 'x', 12).box(5.98, 1.65, -1, 0.3, 0.07, 0.07); W.put(b, P.iron, STILL); boxes(b, [[4.3, 0.07, -1, 2.3, 0.35, 0.9]], P.pine, STILL); b.loose(() => { boxes(b, [[4.3, 0.42, -1, 2.1, 0.03, 0.75]], P.currantDry, STILL); }); }
    b.collider(3.6, 1.5, { at: [4.3, 0, -1] });
    // packing: barrels in rows, boxes stacked to the wall, a treader on a full box
    if (open) barrels(b, [...grid(8.4, 12.4, 6, 0.2, 1.4, 2, 0.07), ...grid(8.8, 12.0, 5, 0.8, 0.8, 1, 0.79)]); b.collider(5, 3, { at: [10.4, 0, 0.5] });
    if (open) { const X: Bx[] = [], L: Bx[] = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) for (let k = 1; k < 2; k++) if (j < 5 - ((i * 7) % 3)) { X.push([7.0 + i * 0.82, 0.07 + j * 0.36, -11.2 + k * 0.62, 0.76, 0.33, 0.56]); if (k) L.push([7.0 + i * 0.82, 0.13 + j * 0.36, -11.2 + k * 0.62 + 0.285, 0.44, 0.2, 0.02]); } b.loose(() => { boxes(b, X, P.pine, STILL); boxes(b, L, 0xc2553f, STILL); }); }
    b.loose(() => { boxes(b, [[9.6, 0.07, -5.4, 4.4, 0.8, 1.1], [7.2, 0.07, -3.2, 0.9, 0.45, 0.7]], P.pine, STILL); boxes(b, grid(7.9, 11.3, 4, -5.4, -5.4, 1, 0.87, 0).map(([x, y, z]) => [x, y, z, 0.6, 0.16, 0.6] as Bx), P.currantDry, STILL); });
    people(b, [[6.7, 0.07, -1.0, 0x6d7f8a], [2.0, 0.07, -0.6, 0x7a5a3a], [7.2, 0.52, -3.2, P.linenSail], [8.4, 0.07, -6.4, 0x8a5560, 0xe0d5bd], [10.0, 0.07, -6.4, 0x5d6f58, 0xc9b48a], [11.4, 0.07, -4.3, 0x6d5a78, 0xe0d5bd], [5.4, 0.07, -5.4, 0x4a5a6a]]);

    // ---- the drying ground and the cart yard
    currantFloor(b, 17.6, 7.4, [-5, 0.05, 8.6], 0, { seed: 4, fresh: 0.25 });
    people(b, [[-7.6, 0.13, 8.4, P.linenSail, 0xe0d5bd], [0.8, 0.13, 10.2, 0x7a4a34]]);
    b.loose(() => { { const K = new Bag(), W = new Bag(); K.box(9.4, 0.85, 7.6, 2.8, 0.12, 1.4).box(9.4, 0.97, 8.27, 2.8, 0.4, 0.07).box(9.4, 0.97, 6.93, 2.8, 0.4, 0.07).bar([8.0, 0.9, 7.1], [5.9, 0.75, 7.25], 0.08).bar([8.0, 0.9, 8.1], [5.9, 0.75, 7.95], 0.08); K.put(b, P.oak, STILL); for (const s of [-0.82, 0.82]) { W.roll(9.6, 0.7, 7.6 + s, 0.7, 0.09, 'z', 12); } W.put(b, P.oakDark, STILL); barrels(b, grid(8.6, 10.3, 3, 7.25, 7.95, 2, 0.97)); b.collider(2.8, 1.7, { at: [9.4, 0, 7.6] }); } });
    donkey(b, [6.5, 0.04, 7.6], -Math.PI / 2); people(b, [[7.0, 0.04, 9.3, 0x3f4d5c]]);
    barrels(b, [...grid(12.4, 13.4, 2, 4.6, 5.8, 2, 0.04)]);

    if (sign) boxes(b, [[-5.6, 3.68, z1 + 0.12, 4.4, 0.4, 0.08]], P.stuccoIvory, STILL);
    if (sign) boxes(b, [3.64, 4.06].map((y) => [-5.6, y, z1 + 0.14, 4.5, 0.07, 0.1] as Bx), P.shutterBlueLevant, STILL);
  },
};
