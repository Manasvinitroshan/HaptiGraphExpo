/**
 * rng.js — small seeded PRNG so research sessions are reproducible.
 * mulberry32: 32-bit state, adequate for counterbalancing and bandit choices
 * (not for cryptography).
 */

export function mulberry32(seed) {
  let a = (Number(seed) >>> 0) || 0x9e3779b9;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random 32-bit seed for a new session (logged so the session can be replayed). */
export function newSeed() {
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

/** Short random id (not a UUID; enough to tell sessions apart on one device). */
export function randomId(prefix = 'S', rng = Math.random) {
  const part = () => Math.floor(rng() * 36 ** 4).toString(36).padStart(4, '0');
  return `${prefix}-${part()}${part()}`;
}
