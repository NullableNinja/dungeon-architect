/** Deterministic 32-bit FNV-1a seed derivation and Mulberry32 PRNG. No global random state. */
export interface SeededRng {
  nextUint32(): number;
  nextFloat(): number;
}

function seedHash(seed: string, stream: string): number {
  // Length prefix disambiguates arbitrary seed and stream strings.
  const key = `${seed.length}:${seed}${stream.length}:${stream}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function createRng(seed: string, stream = 'default'): SeededRng {
  let state = seedHash(seed, stream);
  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };
  return {
    nextUint32,
    nextFloat: () => nextUint32() / 0x1_0000_0000,
  };
}
