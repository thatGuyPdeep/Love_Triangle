export function seededUnitRandom(seed: string, key: string): number {
  let hash = 0;
  const input = `${seed}:${key}`;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return (hash % 10000) / 10000;
}

export function pickWeightedIndex(seed: string, key: string, weights: number[]): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) {
    return 0;
  }

  let roll = seededUnitRandom(seed, key) * total;
  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) {
      return i;
    }
  }

  return weights.length - 1;
}
