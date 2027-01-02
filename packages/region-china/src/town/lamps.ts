import { P, mix, type Builder } from '@ah/kit';
import { Layers, type Fr } from './small';

/*
 * The street lamps of each age. Electric ones from the start (a power station lit Suzhou's first streets in the 1910s;
 * only Shanghai and a few other ports had gas).
 *
 *   bulb      a bare bulb under a tin shade on a timber pole, from 1912
 *   concrete  a mercury lamp on a short arm on a concrete pole, from 1958
 *   sodium    a steel mast with a curved arm and an orange light, from 1985
 *   led       a slim mast with a flat white head, from about 2012
 *
 * (When the kit's `lampColumn` takes a lamp colour and a pole colour, as in other towns, these can become calls to it.)
 */
export type LampAge = 'bulb' | 'concrete' | 'sodium' | 'led';
const KIND: Record<LampAge, { pole: number; h: number; arm: number; r: number; head: number; light: number; reach: number }> = {
  bulb: { pole: mix(P.oakDark, P.concreteDark, 0.3), h: 5.6, arm: 0.7, r: 0.1, head: 0xffd79a, light: 0xffc87a, reach: 6 },
  concrete: { pole: 0xb4b2a8, h: 7, arm: 1.1, r: 0.13, head: 0xe4f0e8, light: 0xd8ecdf, reach: 8 },
  sodium: { pole: 0x8d9497, h: 8.2, arm: 1.8, r: 0.09, head: 0xffb45e, light: 0xffa94a, reach: 10 },
  led: { pole: 0x6f777b, h: 8.2, arm: 1.5, r: 0.08, head: 0xf3f6ff, light: 0xe9efff, reach: 10 },
};
/** The lamps of a street: `add` each, then `done`. */
export class LampRow {
  private L = new Layers();
  private heads = new Layers();
  constructor(private b: Builder, private age: LampAge) {}
  /** A lamp at the foot of a frame, its arm toward +z. */
  add(f: Fr): void {
    const k = KIND[this.age];
    const foot = f(0, 0, 0);
    this.L.stem(k.pole, foot, f(0, k.h, 0), k.r, k.r * 0.7, 4);
    this.L.wire(k.pole, f(0, k.h - 0.3, 0), f(0, k.h, k.arm), 0.05);
    if (this.age === 'bulb') this.L.box(0x5a5f5c, f, -0.28, 0.28, k.h - 0.06, k.h + 0.06, k.arm - 0.28, k.arm + 0.28);
    else this.L.box(k.pole, f, -0.16, 0.16, k.h - 0.02, k.h + 0.08, k.arm - 0.35, k.arm + 0.35);
    const w = this.age === 'bulb' ? 0.1 : 0.13;
    const l = this.age === 'bulb' ? 0.1 : 0.3;
    const y = k.h - (this.age === 'bulb' ? 0.24 : 0.1);
    this.heads.box(k.head, f, -w, w, y, k.h - 0.03, k.arm - l, k.arm + l, false);
    this.heads.of(k.head).quad(f(-w, y, k.arm - l), f(w, y, k.arm - l), f(w, y, k.arm + l), f(-w, y, k.arm + l));
    this.b.light(f(0, 0, k.arm), k.reach, k.light);
  }
  done(): void {
    this.L.add(this.b);
    this.heads.add(this.b, { glow: true });
  }
}
