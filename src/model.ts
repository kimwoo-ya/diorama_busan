export type Point = [number, number]
export type MapData = {
  land: Point[][]
  coast: Point[][]
  parks: Point[][]
  paving: Point[][]
  roads: [number, number, Point[]][]
  traffic: [number, boolean][]
  buildings: [number, Point[]][]
  heights: number[]
  trees: Point[]
  counts: number[]
  street: Point[]
}

export const pi = Math.PI
export const tau = pi * 2
export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(v, max))
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
export const mix = (a: number, b: number, f: number) => a + (b - a) * f
export function random(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
}

export function elevation(grid: number[]) {
  return (x: number, z: number) => {
    const a = clamp(x / 10 + 100, 0, 199.9999),
      b = clamp(z / 10 + 100, 0, 199.9999)
    const i = Math.floor(a) + Math.floor(b) * 201
    return mix(mix(grid[i], grid[i + 1], a % 1), mix(grid[i + 201], grid[i + 202], a % 1), b % 1) / 10
  }
}

export const bridgeYaw = 0.273,
  deckY = 10,
  bridgeLength = 214.8,
  leafLength = 31.3
export const deckHeight = (d: number) => deckY - 5.5 * clamp(Math.max(-d - 18.8, d - 196) / 37)
export function bridgePosition(seconds: number) {
  const t = clamp(seconds, 0, 32)
  return {
    barrier: smooth((t - 3) / 2) - smooth((t - 28) / 2),
    angle: ((smooth((t - 5) / 6) - smooth((t - 22) / 6)) * 75 * pi) / 180,
    ship: smooth(t / 32),
    stop: t < 30
  }
}

export function driveLane(cars: number[], step: number, halted: boolean, line: number) {
  const length = 288
  // Small advances keep a queue from skipping the stop line when a frame is late.
  const n = Math.ceil(step / 3)
  for (let i = 0; i < n; i++) {
    cars = cars.map((d, j) => {
      const ahead = (cars[(j + 1) % cars.length] - d + length) % length
      const move = Math.min(step / n, Math.max(0, ahead - 12))
      if (halted && d <= line && d + move >= line) return line
      return (d + move) % length
    })
  }
  return cars
}

// Solar time at the centre of the model, on Apr 5, Jul 15, Oct 25 and Jan 15 (KST).
export function sunPosition(minutes: number, season: number) {
  const { sin, cos } = Math,
    lat = (35.0984 * pi) / 180
  const year = (tau * ([95, 196, 298, 15][season] - 1)) / 365
  const correction =
    229.18 *
    (0.000075 + 0.001868 * cos(year) - 0.032077 * sin(year) - 0.014615 * cos(2 * year) - 0.040849 * sin(2 * year))
  const decl =
    0.006918 -
    0.399912 * cos(year) +
    0.070257 * sin(year) -
    0.006758 * cos(2 * year) +
    0.000907 * sin(2 * year) -
    0.002697 * cos(3 * year) +
    0.00148 * sin(3 * year)
  const angle = ((minutes + correction + 4 * 129.0344 - 60 * 9 - 720) * pi) / 720
  return {
    east: -cos(decl) * sin(angle),
    up: sin(lat) * sin(decl) + cos(lat) * cos(decl) * cos(angle),
    south: sin(lat) * cos(decl) * cos(angle) - cos(lat) * sin(decl)
  }
}
