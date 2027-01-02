import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { RAIL_H, RING, SZ, Tri, crown, frame, garlands, grove, stoneRailing } from './shared';

const DR = 10.4; // the drum
const DH = 1.7;
const R = 9;
const RISE = 0.84;

export const railedStupa: BuildingDef = {
  id: 'railed-stupa',
  name: 'Stupa with a stone railing',
  style: 'Shunga period, Buddhist or Jain',
  date: 'c. 100 BC',
  summary:
    'The old mound has not been replaced but wrapped: new brickwork laid over it makes a dome 18 m across, with the first stupa untouched inside. ' +
    'The timber fence is now stone, and the masons have copied it exactly. The rails are threaded through slots in the posts as a carpenter would do it, which makes no sense in stone and shows where the design came from. ' +
    'Inscriptions on such railings name the people who paid, a post or a rail each: monks and nuns, merchants, wives, craftsmen. ' +
    'Jains built stupas of just the same form. The large one at Kankali Tila in Mathura was Jain, and only its inscriptions and carvings tell the two apart.',
  materials: ['large fired bricks', 'lime plaster', 'red spotted sandstone, for the railing and gateways', 'flower garlands'],
  modelledOn:
    'The whole follows Bharhut (the railing now in the Indian Museum, Kolkata) and Sanchi, where the stone railings and gateways date from the second and first centuries BC. The stone and the round medallions are those of railing pillars found at Mathura. No complete stupa survives there.',
  lookFor: [
    { label: 'Stone railing (vedika)', note: 'Square posts, three cross-bars shaped like a lens, and a heavy rounded coping. In timber each part has a reason; in stone it is a memory.', at: [Math.sin(0.62) * (RING + 0.2), RAIL_H * 0.6, SZ + Math.cos(0.62) * (RING + 0.2)] },
    { label: 'Gateway (torana)', note: 'Two posts carry three curved beams with rolled ends, like the wooden gates of a town. Carved panels on it tell stories. The Buddha is never shown as a man here, only by signs such as a tree, a wheel or a footprint.', at: [0, 6.5, SZ + RING + 1.2] },
    { label: 'Railed box (harmika)', note: 'A small square railing on top of the dome, like the fence round a sacred tree, with three parasols rising out of it.', at: [0, DH + R * RISE + 1.6, SZ + 2.4] },
    { label: 'Upper path', note: 'Two flights of steps lead to a second path on the drum, so the stupa can be walked round at two levels.', at: [3.6, 1.5, SZ + 11.6] },
    { label: 'Garlands on pegs', note: 'Stone or wooden pegs let into the dome held ropes of flowers on feast days. Reliefs of stupas show them.', at: [5.4, DH + 3.4, SZ + 6.6] },
  ],
  build(b) {
    const stone = P.mathuraSpotted;
    stoneRailing(b, stone, P.sandstone);
    b.group({ at: [0, 0, SZ] }, () => {
      const plaster = mix(P.chunam, P.limewashOld, 0.35);
      // drum, with a moulded foot and lip
      b.solid(() => {
        b.lathe([[DR + 0.25, 0], [DR + 0.25, 0.35], [DR, 0.42], [DR, DH - 0.25], [DR + 0.2, DH - 0.2], [DR + 0.2, DH], [R - 0.5, DH]], tint(P.kushanBrick, 0.03), { segs: 36 });
        b.indoDome(R, plaster, { at: [0, DH, 0], profile: 'hemisphere', rise: RISE, segs: 30, rows: 8, finial: 'none' });
      });
      crown(b, DH + R * RISE - 0.22, 3.0, 4.2, 3, 1.75, stone);
      b.lathe([[R + 0.14, DH], [R + 0.14, DH + 0.4], [R - 0.02, DH + 0.46]], tint(P.sikriRed, 0.05), { segs: 30 });
      garlands(b, R - 0.7, DH + 3.3, 20, 0.8, 0.45, P.marigold);
      // the railing of the upper path: a plainer, lower copy of the great one, open at the steps
      const T = new Tri();
      const n = 28, r = DR + 0.02;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, m = ((i + 0.5) / n) * Math.PI * 2;
        T.slab(frame(Math.sin(a) * r, DH, Math.cos(a) * r, a), -0.1, 0.1, 0, 0.8, -0.1, 0.1, 'fblr');
        if (i === 0 || i === n - 1) continue;
        const f = frame(Math.sin(m) * r, DH, Math.cos(m) * r, m), l = (Math.PI * r) / n;
        for (const y of [0.18, 0.48]) T.slab(f, -l, l, y, y + 0.17, -0.04, 0.04, 'fbt');
        T.slab(f, -l - 0.02, l + 0.02, 0.76, 0.94, -0.13, 0.13, i === 1 || i === n - 2 ? 'fbtlr' : 'fbt');
      }
      T.put(b, stone);
      // the double stair against the drum, facing the main gateway
      const S = new Tri();
      S.box(-1.5, 1.5, 0, DH, DR - 0.6, DR + 1.5);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
        const x0 = 1.5 + i * 0.4, x1 = x0 + 0.4;
        S.box(s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, 0, DH * (1 - (i + 1) / 7), DR - 1.2, DR + 1.5);
      }
      S.put(b, tint(P.sandstone, 0.02));
      b.box(3.0, 0.75, 0.16, stone, { at: [0, DH, DR + 1.42] });
      b.collider(DR * 1.7, DR * 1.7, { at: [0, 0, SZ] });
      b.deck(3, 2.1, DH, { at: [0, 0, SZ + DR + 0.45] });
    });
    // little lamps at the foot of the drum by the gate
    for (const s of [-1, 1]) {
      b.box(0.5, 0.7, 0.5, stone, { at: [s * 2.6, 0.08, SZ + RING - 2.2] });
      b.box(0.18, 0.12, 0.18, P.windowLit, { at: [s * 2.6, 0.78, SZ + RING - 2.2], jitter: false });
      b.light([s * 2.6, 0.1, SZ + RING - 2.2], 2.4, 0xffa850);
    }

    // the monks' quarters: thatched rooms round a yard on the ground where the monastery will stand
    b.box(19, 0.05, 15, P.dungFloor, { at: [0, 0, -14.5] });
    const row = (x: number, z: number, w: number, rotY: number, th: number) => {
      b.group({ at: [x, 0, z], rotY }, () => {
        b.box(w + 0.9, 0.3, 4.6, P.mudWall, { at: [0, 0, 0.3] });
        b.box(w, 2.1, 3, P.gobarPlaster, { at: [0, 0.3, 0] });
        const k = Math.round(w / 2.6);
        for (let i = 0; i < k; i++) b.panel(0.8, 1.7, P.oakDark, { at: [-w / 2 + ((i + 0.5) * w) / k, 0.3, 1.5] });
        b.thatchRoof(w, 3, 1.7, th, { at: [0, 2.35, 0], form: 'kirizuma', thick: 0.3, overhang: 0.75, verge: 0.4, ridge: 'none', wall: P.gobarPlaster });
      });
      b.collider(w, 3, { at: [x, 0, z], rotY });
    };
    row(0, -21.6, 13, 0, P.thatch);
    row(-9.8, -13.6, 9, Math.PI / 2, P.thatchOld);
    row(9.8, -13.6, 9, -Math.PI / 2, mix(P.thatch, P.thatchOld, 0.5));
    // a tree on a square brick platform in the yard, with an empty stone seat: sign enough of the teacher
    b.box(3.4, 0.6, 3.4, P.kushanBrick, { at: [0, 0, -13.6] });
    b.tree(6.5, { at: [0, 0.6, -14], kind: 'round', color: P.leaf });
    b.box(1.5, 0.5, 0.8, stone, { at: [0, 0.6, -12.5] });
    b.box(2, 0.04, 7, P.dungFloor, { at: [0, 0, -4] });
    grove(b, [0, 1, 2, 3]);
  },
};
