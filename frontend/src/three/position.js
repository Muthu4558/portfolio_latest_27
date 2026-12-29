// The smoothed position of the voyage, written once per frame by <Voyage> and read by everything else.
export const voyage = { at: 0, intro: 0 }

// The height of the sea at a place and time, so floating things ride the waves.
export const swell = (x, z, time) => Math.sin(x * 0.35 + time * 0.9) * 0.07 + Math.cos(z * 0.28 + time * 0.7) * 0.08
