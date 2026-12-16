export const motionTokens = {
  duration: {
    fast: 0.16,
    base: 0.26,
    slow: 0.52,
    reveal: 0.7,
  },
  ease: {
    editorial: [0.22, 1, 0.36, 1] as [number, number, number, number],
    outExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  },
  revealDistance: 24,
} as const;
