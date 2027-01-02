import { reserve, reserveLine } from './taken';

/** The first gasworks, and the yard round it. */
export const FIRST_GAS: [number, number] = [81.5, 106.5];

/* The ground of the town wharf, kept before any house along London Road asks for it (see `wharf.ts`). */
export const HOUSE = { x: 31, z: 103.6, w: 9.4, d: 8 };
export const STORE = { x: 94, z: 90.9, w: 12, d: 6.2 };
export const SHED = { x: 79.5, z: 90.9, w: 9, d: 4.2 };
/** The coal and timber yard across the lane, until houses were built on it. */
export const YARD = { x0: 38, x1: 73, z0: 103.6, z1: 123, since: 1770, until: 1860 };

reserve(HOUSE.x, HOUSE.z + HOUSE.d / 2, HOUSE.w, HOUSE.d, 0, 1769);
reserve(HOUSE.x, HOUSE.z + HOUSE.d + 5.5, HOUSE.w, 10, 0, 1769);
reserve((YARD.x0 + YARD.x1) / 2, (YARD.z0 + YARD.z1) / 2, YARD.x1 - YARD.x0, YARD.z1 - YARD.z0, 0, YARD.since, YARD.until);
reserve(81.5, 109.5, 15, 10, 0, 1836, 1867);
reserveLine([[16, 91], [104, 92.5]], 2.6, 1768);
