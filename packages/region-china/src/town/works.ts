import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { boat } from '../lineages/bridge/shared';
import { SLUICES } from './ground';
import { DEPTH, GRAND, WATER } from './plan';
import { INTAKE, river } from './river';
import { Layers, frame } from './small';

/*
 * The works that govern the water, and the traffic that leaves the moat.
 *
 * The city canal is taken off the river at a sluice: a timber frame with stop-logs at first, from 1965 three steel gates
 * in a concrete frame with a winding house on top. (Both dates are a typical choice, not sourced.)
 * In 1986 the Grand Canal is given a new channel south of the town, so that the barge trains no longer pass through
 * the moat: here a cut of 120 m from its south-west corner to the river, with a gate at its head.
 */
const CUT = 1986;
const intake = (style: 'timber' | 'concrete') => (b: Builder): void => {
  const L = new Layers();
  // across the canal, 26 m down from the river, where its banks are straight
  const f = frame(INTAKE[0] + 34, 0, INTAKE[1] + 6.4, 0.17);
  const c = style === 'timber' ? mix(P.oak, P.oakDark, 0.5) : 0xbcbab0;
  const stone = mix(P.jinshanGranite, P.qingLimestone, 0.3);
  for (const s of [-1, 1]) L.box(style === 'timber' ? stone : c, f, -3, 3, -DEPTH, 0.5, s > 0 ? 8 : -12, s > 0 ? 12 : -8);
  const gates = 3;
  const w = 16 / gates;
  for (let i = 0; i <= gates; i++) {
    const z = -8 + i * w;
    if (i > 0 && i < gates) L.box(c, f, -1.6, 1.6, -DEPTH, style === 'timber' ? 3.4 : 5, z - 0.35, z + 0.35);
    else L.box(c, f, -0.5, 0.5, 0.3, style === 'timber' ? 3.4 : 5, z - 0.3, z + 0.3);
  }
  for (let i = 0; i < gates; i++) {
    const z = -8 + (i + 0.5) * w;
    const raised = i === 1 ? 1.2 : 0;
    L.box(style === 'timber' ? tint(c, -0.12) : 0x4f6a72, f, -0.14, 0.14, -1.9 + raised, 0.1 + raised, z - w / 2 + 0.3, z + w / 2 - 0.3);
    L.wire(0x4a4a48, f(0, 0.1 + raised, z), f(0, style === 'timber' ? 3.4 : 5, z), 0.06);
  }
  if (style === 'timber') {
    L.box(c, f, -0.25, 0.25, 3.3, 3.7, -8.6, 8.6);
    L.box(tint(c, 0.05), f, -2.6, -1, 0.5, 0.68, -8.6, 8.6);
  } else {
    L.box(0xe2dfd4, f, -2.2, 2.2, 5, 7.6, -8.8, 8.8);
    L.hip(P.greyTile, f, -2.2, 2.2, -8.8, 8.8, 7.6, 1.2, 0.5);
    for (const s of [1, 3]) for (let i = 0; i < 5; i++) L.face(P.windowDark, f, s, 2.24, -6.8 + i * 3.2, -5.2 + i * 3.2, 5.8, 7);
    L.box(c, f, -3.4, -1.6, 0.5, 0.75, -8.8, 8.8);
  }
  L.add(b);
};

/** The mouth of the new channel: its water lies a hair over the river's shallows and ends on a slant where the river is deep. */
const mouth: SiteProp = {
  id: 'water-grand-canal-1986-mouth',
  since: CUT,
  build(b) {
    const [x0, x1] = GRAND.west;
    const y = WATER + 0.03;
    const L = new Layers();
    L.of(P.water).quad([x0, y, 370], [x1, y, 370], [x1, WATER, 366], [x0, WATER, 366]);
    L.of(P.water).quad([x0, y, 379.5], [x1, y, 386.5], [x1, y, 370], [x0, y, 370]);
    L.add(b, { mat: 'glass' });
  },
};

/** The gate at the head of the new channel: two towers, a bridge for the winding gear, steel gates. */
const head: SiteProp = {
  id: 'sluice-1986',
  since: CUT,
  build(b) {
    const L = new Layers();
    const [x0, x1] = GRAND.west;
    const f = frame((x0 + x1) / 2, 0, SLUICES.south.z);
    const h = (x1 - x0) / 2;
    const c = 0xc4c2b8;
    for (const x of [-h - 1, 0, h + 1]) {
      L.box(c, f, x - 1.3, x + 1.3, -DEPTH, 8.6, -2.2, 2.2);
      L.box(0xe6e3d9, f, x - 2, x + 2, 8.6, 11.4, -2.9, 2.9);
      L.hip(0x4f7f95, f, x - 2, x + 2, -2.9, 2.9, 11.4, 1.1, 0.4);
      for (const s of [0, 2]) L.face(P.windowDark, f, s, 2.94, x - 1.2, x + 1.2, 9.5, 10.8);
    }
    L.box(c, f, -h, h, 7.6, 8.6, -1.1, 1.1);
    for (const s of [-1, 1]) {
      const [a, e] = s < 0 ? [-h + 0.2, -1.3] : [1.3, h - 0.2];
      L.box(0x3f6473, f, a, e, WATER - 0.9, 0.5, -0.35, 0.35);
      for (let x = a + 1.5; x < e; x += 3) L.box(0x36555f, f, x - 0.1, x + 0.1, WATER, 0.5, -0.6, 0.6);
      for (const x of [a + 2, e - 2]) L.wire(0x40464a, f(x, 0.5, 0), f(x, 7.6, 0), 0.07);
    }
    L.add(b);
    for (const x of [-h - 1, h + 1]) b.collider(2.8, 4.6, { at: f(x, 0, 0) });
  },
};

/** Barge trains on the river south of the town from then on, lying along the stream. */
const barges: SiteProp = {
  id: 'boats-river-barges',
  since: CUT,
  build(b) {
    const at = [0.3, 2.2, 3.1, 4.4, 6.5, 8.3];
    const from = river.path.findIndex(([x]) => x === -300);
    at.forEach((k, i) => {
      const n = from + Math.floor(k);
      const [[ax, az], [bx, bz]] = [river.path[n], river.path[n + 1]];
      const t = k % 1;
      const rot = Math.atan2(-(bz - az), bx - ax);
      // (to the right of the stream, and two to a train)
      for (const s of [-6, 6]) {
        const [x, z] = [ax + (bx - ax) * t + Math.cos(rot) * s, az + (bz - az) * t - Math.sin(rot) * s];
        if (Math.abs(x - 300) < 45) continue;
        b.group({ at: [x, 0, z], rotY: rot }, () => boat(b, 'barge', [0, 0, 3.5], i % 2 === 1));
      }
    });
  },
};

export const waterworks: SiteProp[] = [
  { id: 'sluice-intake-timber', since: 1100, until: 1965, build: intake('timber') },
  { id: 'sluice-intake-concrete', since: 1965, build: intake('concrete') },
  head,
  mouth,
  barges,
];
