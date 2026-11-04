/** PRNG determinista para que la demo sea reproducible entre recargas. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRandom(seed = 20261209) {
  const next = mulberry32(seed);

  return {
    float: () => next(),
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)]!,
    chance: (probability: number) => next() < probability,
    weighted: <T>(items: readonly { value: T; weight: number }[]): T => {
      const total = items.reduce((sum, item) => sum + item.weight, 0);
      let cursor = next() * total;
      for (const item of items) {
        cursor -= item.weight;
        if (cursor <= 0) return item.value;
      }
      return items[items.length - 1]!.value;
    },
  };
}
