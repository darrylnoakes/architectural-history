import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { alleyGarage, courses, garageSide, modelT, pave, sash, shrub, xFace } from './shared';

export const foursquare: BuildingDef = {
  id: 'foursquare',
  name: 'American Foursquare',
  style: 'Foursquare (catalogue house)',
  date: 'c. 1911',
  summary:
    'The plainest big house America ever built: a two-storey box nearly as deep as it is wide, four rooms to a floor, under a hipped roof with one dormer, and a porch the full width of the front on thick square piers. ' +
    'After the fuss of the Queen Anne it was a relief, cheap to heat and easy to build, and it could be ordered whole from a catalogue: from 1908 Sears, Roebuck sent the plans and every board, nail and can of paint by rail to the station in a boxcar or two, and from about 1916 it cut and numbered the timbers too, as its rival Aladdin had done since 1906.' +
    'The trolley line let a steel company foreman live on a new street at the edge of town, and behind the house, on the alley, stands something new: a garage for the family\'s first car.',
  materials: ['mail-order timber frame', 'clapboards', 'rock-faced concrete block foundation', 'wood shingles', 'one-over-one sash'],
  modelledOn:
    'The foursquare designs of the Sears, Roebuck Modern Homes catalogue (sold 1908 to 1940, some 70,000 houses in all) and of other mail-order firms; the model is a generic foursquare, not a particular catalogue number.',
  influences: ['houses-by-mail'],
  lookFor: [
    { label: 'Hipped roof and dormer', note: 'A roof sloping on all four sides, with one dormer at the front to light the attic.', at: [0, 9.0, 3.0] },
    { label: 'Full-width porch', note: 'The porch runs the whole width of the front, its roof carried on thick square piers.', at: [-2.6, 2.6, 7.4] },
    { label: 'Box plan', note: 'Nearly a cube: four rooms on each floor, with the stair in one corner.', at: [4.4, 4.6, 1.0] },
    { label: 'One-over-one sash', note: 'Each sash is a single sheet of glass, now cheap and made by machine.', at: [2.3, 5.0, 5.05] },
    { label: 'Garage on the alley', note: 'A small wooden garage at the back for the car, reached from the alley that runs behind the houses.', at: [4.9, 2.2, -9.85] },
  ],
  build(b) {
    const gs = garageSide(b);
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the door side
    const finish = b.variant === 0 ? 'clap' : b.pick(['clap', 'clap', 'shingle', 'stucco']);
    const wall = tint(
      finish === 'stucco' ? b.pick([P.stucco, P.pebbledash]) : b.pick([mix(P.leaf, P.clapboardGrey, 0.55), P.clapboardBuff, P.clapboardGrey, P.clapboard, tint(P.clapboardBuff, -0.12)]),
      b.range(-0.03, 0.02),
    );
    const upperWall = finish === 'shingle' ? tint(P.cedarShake, 0.12) : wall;
    const trim = b.pick([P.white, P.cream, tint(P.oakDark, 0.1)]);
    const roof = tint(b.pick([P.cedarShake, P.slate, tint(P.asphaltShingle, 0.04), tint(P.tileRed, -0.1)]), b.range(-0.03, 0.02));
    const door = b.pick([P.oak, P.oakDark, P.doorGreen]);
    const block = tint(P.concrete, -0.04);

    const W = 8.4;
    const D = 8.4;
    const zf = 5.0;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.8;
    const f2 = 3.75;
    const eaves = 6.6;

    // the lot: lawn, a front walk, the alley at the back
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.2, 2.6, P.concrete, [m * 2.3, 0, 8.7]);

    // the box on its rock-faced block foundation
    b.box(W + 0.12, fl, D + 0.12, block, { at: [0, 0, zc] });
    for (let i = 1; i < 3; i++) b.box(W + 0.14, 0.03, D + 0.14, tint(block, -0.08), { at: [0, i * 0.27, zc], jitter: false });
    b.box(W, f2 - fl, D, wall, { at: [0, fl, zc] });
    b.box(W + (finish === 'shingle' ? 0.08 : 0), eaves - f2, D + (finish === 'shingle' ? 0.08 : 0), upperWall, { at: [0, f2, zc] });
    b.box(W + 0.14, 0.2, D + 0.14, trim, { at: [0, f2 - 0.1, zc] });
    if (finish !== 'stucco') {
      for (const [face, len, at] of [['+z', W, [0, 0, zf]], ['-z', W, [0, 0, zb]], ['+x', D, [W / 2, 0, zc]], ['-x', D, [-W / 2, 0, zc]]] as const) {
        const off = finish === 'shingle' ? 0.04 : 0;
        const o: [number, number, number] = [at[0] + (face === '+x' ? off : face === '-x' ? -off : 0), 0, at[2] + (face === '+z' ? off : face === '-z' ? -off : 0)];
        courses(b, len, f2 - fl - 0.1, [at[0], fl, at[2]], face, tint(wall, -0.07), 0.3);
        courses(b, len, eaves - f2 - 0.45, [o[0], f2 + 0.1, o[2]], face, tint(upperWall, -0.08), finish === 'shingle' ? 0.24 : 0.3);
      }
    }
    // wide eaves and the hipped roof, with a hipped dormer to the front
    b.box(W + 0.3, 0.3, D + 0.3, trim, { at: [0, eaves - 0.3, zc] });
    b.box(W + 1.4, 0.12, D + 1.4, trim, { at: [0, eaves, zc] });
    const rise = 2.7;
    b.hip(W + 1.4, D + 1.4, rise + 0.5, roof, { at: [0, eaves + 0.12, zc] });
    const dz = zc + 2.4;
    const dy = eaves + 0.12 + (rise + 0.5) * (1 - (2.4 + 1.0) / ((D + 1.4) / 2)) - 0.05;
    b.box(2.6, 1.15, 2.4, upperWall, { at: [0, dy, dz - 0.4] });
    b.hip(3.2, 3.0, 0.7, roof, { at: [0, dy + 1.15, dz - 0.4] });
    for (const x of [-0.65, 0, 0.65]) sash(b, 0.55, 0.75, [x, dy + 0.2, dz + 0.8], '+z', '1/1', { frame: trim, border: 0.06 });
    b.chimney(0.8, 3.6, 0.8, P.brickRed, { at: [-m * (W / 2 - 0.4), eaves - 0.3, zc - 1.2] });

    // front: the door to one side with a wide window beside it; two windows above
    const dx = m * 2.3;
    const g = { frame: trim, sill: trim, lintel: trim };
    sash(b, 1.9, 1.9, [-m * 1.6, fl + 0.6, zf], '+z', '1/1', g);
    b.panel(1.2, 2.5, trim, { at: [dx, fl, zf], facing: '+z', depth: 0.05 });
    b.panel(0.95, 2.15, door, { at: [dx, fl, zf], facing: '+z', depth: 0.08 });
    b.panel(0.55, 0.9, P.windowDark, { at: [dx, fl + 1.05, zf], facing: '+z', depth: 0.1 });
    for (const x of [-2.3, 2.3]) sash(b, 0.95, 1.8, [x, f2 + 0.35, zf + (finish === 'shingle' ? 0.04 : 0)], '+z', '1/1', g);
    // the porch: full width, square piers on a solid rail wall, a low hipped roof
    const pd = 2.4;
    const pz = zf + pd / 2;
    b.box(W + 0.4, fl, pd, block, { at: [0, 0, pz] });
    b.box(W + 0.5, 0.08, pd + 0.1, tint(P.oakSilver, 0.05), { at: [0, fl, pz] });
    b.stairs(1.6, fl, 1.0, 4, P.concrete, { at: [dx, 0, zf + pd + 0.5] });
    const piers = [-W / 2, -W / 6, W / 6, W / 2].map((x) => x * 0.97);
    for (const x of piers) {
      b.box(0.6, 0.9, 0.6, P.brickRed, { at: [x, fl, zf + pd - 0.35] });
      b.box(0.7, 0.1, 0.7, P.concrete, { at: [x, fl + 0.9, zf + pd - 0.35] });
      b.box(0.42, 1.75, 0.42, trim, { at: [x, fl + 1.0, zf + pd - 0.35] });
    }
    for (let i = 0; i < piers.length - 1; i++) {
      const x0 = piers[i];
      const x1 = piers[i + 1];
      if (dx > Math.min(x0, x1) && dx < Math.max(x0, x1)) continue;
      b.box(Math.abs(x1 - x0) - 0.6, 0.8, 0.22, wall, { at: [(x0 + x1) / 2, fl, zf + pd - 0.35] });
      b.box(Math.abs(x1 - x0) - 0.6, 0.08, 0.32, trim, { at: [(x0 + x1) / 2, fl + 0.8, zf + pd - 0.35] });
    }
    b.box(W + 0.3, 0.4, pd + 0.1, trim, { at: [0, fl + 2.75, pz] });
    b.hip(W + 1.0, pd + 1.0, 0.7, roof, { at: [0, fl + 3.15, pz + 0.05], ridge: W });

    // sides and back: windows in pairs and singles, a side door to the kitchen
    for (const s of [1, -1]) {
      const x = s * (W / 2);
      const o = finish === 'shingle' ? s * 0.04 : 0;
      sash(b, 0.9, 1.8, [x, fl + 0.6, zc + 1.8], xFace(s), '1/1', g);
      sash(b, 0.9, 1.7, [x + o, f2 + 0.35, zc + 1.8], xFace(s), '1/1', g);
      sash(b, 0.9, 1.7, [x + o, f2 + 0.35, zc - 1.8], xFace(s), '1/1', g);
    }
    sash(b, 0.8, 1.2, [m * (W / 2), fl + 1.9, zc - 0.6], xFace(m), '1/1', g); // the stair landing
    b.panel(0.9, 2.1, door, { at: [-m * (W / 2), fl, zc - 2.2], facing: xFace(-m), depth: 0.06 });
    b.stairs(1.1, fl, 1.0, 4, P.concrete, { at: [-m * (W / 2 + 0.5), 0, zc - 2.2], rotY: -m * Math.PI / 2 });
    for (const x of [-2.0, 2.0]) {
      sash(b, 0.9, 1.6, [x, fl + 0.9, zb], '-z', '1/1', g);
      sash(b, 0.9, 1.7, [x, f2 + 0.35, zb - (finish === 'shingle' ? 0.04 : 0)], '-z', '1/1', g);
    }

    // planting, the garage on the alley, and the car
    for (const x of [-3.6, -2.6, 3.4]) shrub(b, [x * m, 0, zf + pd + 0.6], 0.45);
    shadeTree(b, b.range(6.4, 7.0), { at: [-gs * 5.4, 0, -6.6], kind: 'round' });
    pave(b, 1.0, 1.8, P.concrete, [gs * 4.9, 0, -4.1]);
    alleyGarage(b, tint(wall, -0.04), roof, tint(trim, -0.05));
    modelT(b, [gs * 1.9, 0, -7.6], Math.PI);
    pave(b, 2.0, 4.4, P.gravel, [gs * 1.9, 0, -7.6]);
  },
};
