/** Repeatable noise from -1 to 1, so a sound is the same every time it's made. */
export function noiseSource(seed: number): () => number {
  let state = (seed * 7919 + 1) % 2147483647
  return () => {
    state = (state * 48271) % 2147483647
    return (state / 2147483647) * 2 - 1
  }
}
