// A tiny seeded random number generator (mulberry32), so a screenshot scene
// and a replayed game come out the same way every time for the same seed.

export function makeRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shuffle a copy of `items` in place order, using `rand` for every pick. */
export function shuffle(items, rand) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const held = items[i];
    items[i] = items[j];
    items[j] = held;
  }
  return items;
}

/** Pick one element of `items` with `rand`. */
export function pick(items, rand) {
  return items[Math.floor(rand() * items.length)];
}
