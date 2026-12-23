import type { Motion } from '../state';

const ORDER: Motion[] = ['none', 'minimal', 'full'];

/** A frame slower than this (in milliseconds: 20 a second) while the town is changing is too slow. */
const SLOW = 50;
/** A frame at least this quick (28 a second) counts towards trying a richer animation again. */
const QUICK = 36;
/** Quick frames wanted before a first try at the next step up, and the most it is ever made to wait. */
const NEED = 90;
const NEED_MOST = 3600;
/** A step up that lasts this many frames was a good one. */
const PROVEN = 600;

/**
 * Chooses how buildings change when the setting is 'auto': the richest animation the device keeps
 * up with, in this town, at this speed of play.
 *
 * It learns only from frames in which the town is changing. Several slow ones close together and it
 * steps down at once; one long frame alone (a big model being built) is not a slow device. A good
 * run of quick ones and it tries the next step up. If that step is slow again it comes back down and
 * waits twice as long before the next try, so a device that cannot manage a step is not made to
 * stutter through it every few seconds; a step that holds earns the wait back.
 */
export class Pace {
  level: Motion;
  private slow = 0;
  private quick = 0;
  /** Quick frames wanted before the next step up. */
  private need = NEED;
  /** Frames since the last step up, while it holds. */
  private sinceUp = Infinity;
  /** Frames to leave after a step down before judging again, while changes begun the richer way finish. */
  private rest = 0;

  constructor(start: Motion) {
    this.level = start;
  }

  /**
   * Take one frame into account: how long it took, and whether any building was changing in it.
   * Returns the animation to use now.
   */
  frame(ms: number, changing: boolean): Motion {
    if (!changing) return this.level;
    if (++this.sinceUp === PROVEN) this.need = Math.max(NEED, this.need / 2);
    if (this.rest > 0) {
      this.rest--;
      return this.level;
    }
    this.slow = ms > SLOW ? this.slow + 1 : Math.max(0, this.slow - 1);
    const at = ORDER.indexOf(this.level);
    if (at > 0 && this.slow >= 4) {
      if (this.sinceUp < PROVEN) this.need = Math.min(NEED_MOST, this.need * 2);
      this.sinceUp = Infinity;
      this.level = ORDER[at - 1];
      this.slow = this.quick = 0;
      this.rest = 20;
    } else if (at < ORDER.length - 1) {
      this.quick = ms <= QUICK ? this.quick + 1 : Math.max(0, this.quick - 8);
      if (this.quick >= this.need) {
        this.level = ORDER[at + 1];
        this.slow = this.quick = 0;
        this.sinceUp = 0;
      }
    }
    return this.level;
  }
}
