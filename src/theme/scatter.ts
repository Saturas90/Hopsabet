/** Fester kleiner Zufall für Zeichnungen, damit Sterne und Wolken immer gleich liegen. */
export function scatter(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
