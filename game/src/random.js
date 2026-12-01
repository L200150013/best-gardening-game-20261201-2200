// random.js — one tiny seeded generator for the whole game. A fixed seed
// makes the weather sequence and every demo scene repeat exactly, so a
// screenshot taken today matches the game a judge opens tomorrow.

export function makeRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return {
    // Next float in [0, 1).
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // Integer in [min, max] inclusive.
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
  };
}

// ---- helpers built on the same generator ----

export function chance(rng, probability) {
  return rng.next() < probability;
}

export function pick(rng, list) {
  return list[Math.floor(rng.next() * list.length)];
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
