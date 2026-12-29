/** Deterministic pseudo-random number in [0, 1) for repeatable star and window layouts. */
export const random = (seed: number) => Math.abs(Math.sin(seed * 127.1) * 43758.5453) % 1;
