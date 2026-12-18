import * as T from 'three'
import { Kit, sign, surface, lamp } from './kit'
import { random, pi } from './model'

const metal = 0xc8d3d1,
  glass = 0x457689,
  white = 0xfaf4e6,
  steel = 0x43616b
const rng = random(5303)
const shippingColors = [0x3a777a, 0x426482, 0xbb4b32, 0x287690, 0xd57435, 0x8a3627, 0x9caca7]

function anchor(parent: T.Object3D, x: number, y: number, z: number, angle = 0) {
  const obj = new T.Group()
  obj.position.set(x, y, z)
  obj.rotation.y = angle
  parent.add(obj)
  return obj
}

function jagalchi(scene: T.Scene) {
  const market = anchor(scene, -346, 4.52, 198, 0.164)
  const k = new Kit()
  const face = 0x31677e
  k.box(0, 14, 0, 146, 28, 19.9, face)
  for (const s of [-1, 1]) {
    k.box(0, 4, 10 * s, 146, 0.55, 0.69, metal)
    for (let j = 0; j < 7; j++) {
      k.box(0, 4 * j + 0.5, 10 * s, 147, 0.8, 1.45, white)
      if (j < 2) k.box(0, 4 * j + 0.5, 11.67 * s, 147, 0.5, 2.84, metal)
    }
    for (let j = -72; j <= 72; j += 2) k.box(j, 14, 10.02 * s, 0.15, 28, 0.21, metal)
    for (let j = -72; j <= 72; j += 6) k.box(j, 4.2, 12.4 * s, 0.37, 8.4, 0.35, white)
    for (const x of [-69, -24, 24, 69]) {
      k.box(x, 14, s * 10.41, 7, 29, 2.05, metal)
      for (let j = 0; j < 7; j++) k.box(x, 4 * j + 2.4, 11.47 * s, 5, 1.74, 0.16, steel)
    }
  }
  for (const x of [-48, 0, 48]) {
    // Three wings of the market roof lift at the tips, like gulls over the quay.
    const point = (i: number, s: number, h = 0) => [x + i, 28.85 + 6.8 * (i / 24) ** 2 + h + 0.12 * s, s * 13.54]
    const rows = Array.from({ length: 25 }, (_, j) => [point(j * 2 - 24, -1), point(j * 2 - 24, 1)])
    surface(market, rows, 0xe5e8e2)
    for (let j = -24; j < 24; j += 2) {
      const y = point(j, 1)[1]
      k.box(x + j + 1, 27.46 + (y - 27.46) * 0.5, 0, 2.03, y - 27.46, 19.8, glass)
      for (const s of [-1, 1]) k.bar(point(j, s), point(j + 2, s), 0.71, metal, 0.98)
      k.bar(point(j, -1, 0.08), point(j, 1, 0.08), 0.09, metal)
    }
  }
  k.box(0, 18.62, 10.85, 38, 4.8, 1.87, white)
  sign(market, '자 갈 치 시 장', 0, 18.6, 11.83, 28, 4.4, 0, '#144264')
  for (let j = -11; j <= 11; j++) {
    const x = 6.1 * j
    const color = j % 4 === 0 ? 0xe05431 : j % 3 === 0 ? 0xf7b331 : 0x167c83
    k.cyl(x, 2.9, 15.34, 2.65, 0.12, 1.1, color, 8)
    k.cyl(x, 1.28, 15.34, 0.073, 0.073, 2.57, metal, 6)
    k.box(x, 0.47, 15.34, 4.5, 0.91, 1.5, white)
    for (let a = -1; a <= 1; a++) k.cyl(x + a * 1.31, 1, 15.39, 0.5, 0.6, 0.32, 0x4c94ae, 10)
  }
  k.build(market)
}

function department(scene: T.Scene) {
  for (const [x, z, angle, w, d, n] of [
    [190, 127, 0.276, 59, 85, 13],
    [213, 9, 0.81, 144, 66, 11]
  ]) {
    const mall = anchor(scene, x, 4.5, z, angle)
    const k = new Kit()
    const h = n * 4.23
    k.box(0, h * 0.5, 0, w, h, d, 0xe1d9c9)
    for (const s of [-1, 1]) {
      k.box(0, 5, (d / 2) * s, w + 0.15, 9.94, 0.61, glass)
      k.box(w * 0.5 * s, 5, 0, 0.61, 9.94, d, glass)
      for (let j = 0; j < n; j++) {
        const shade = j < 3 || j > n - 4 ? glass : j % 2 ? 0xbcb6aa : 0xd1cdc4
        k.box(0, j * 4.23 + 2, (s * d) / 2, w + 0.5, 2.87, 0.85, shade)
        k.box((s * w) / 2, j * 4.23 + 2, 0, 0.76, 2.87, d + 0.5, shade)
      }
      for (let i = -w * 0.5 + 1; i < w * 0.5; i += 2.5) k.box(i, h * 0.5, (d / 2) * s, 0.31, h, 1.02, metal)
      for (let i = -d * 0.5; i < d * 0.5; i += 3.4) k.box(w * 0.5 * s, h * 0.5, i, 1.1, h, 0.31, 0xe7e3d6)
      k.box(0, h - 8.7, s * (d * 0.5 + 0.68), 32, 6.3, 0.57, white)
      sign(mall, n === 13 ? 'LOTTE' : 'LOTTE MALL', 0, h - 8.7, s * (d * 0.5 + 1), 28, 5.27, s > 0 ? 0 : pi, '#b52930')
    }
    k.box(0, h + 0.36, 0, w + 1, 0.87, d + 1, white)
    k.box(0, h + 0.86, 0, w - 5, 0.17, d - 5, 0x92a965)
    k.box(0, h + 1, 0, w - 12, 0.19, 4, 0xcfb091)
    for (let i = 0; i < 62; i++) {
      const a = (rng() - 0.5) * (w - 9),
        b = (rng() - 0.5) * (d - 11)
      if (Math.abs(b) < 4 || Math.abs(a) < 13) continue
      k.cyl(a, h + 1.82, b, 0.17, 0.16, 2, steel, 6)
      k.orb(a, h + 3.3, b, 1.49, 1.8, 1.42, 0x538144)
    }
    k.cyl(0, h + 2, 0, 11, 11, 3.4, glass, 32)
    k.cyl(0, h + 3.88, 0, 11.6, 11.6, 0.6, white, 32)
    k.box(-w * 0.5 - 1.85, h * 0.46, -9, 6, h * 0.93, 19, glass)
    for (let i = 0; i < n; i++) k.box(-w * 0.5 - 2, i * 3.95 + 2, -9, 6, 0.32, 19.1, metal)
    k.box(-w * 0.5 - 0.63, h - 8, 17, 1.26, 6.6, 25, white)
    sign(mall, 'LOTTE', -w * 0.5 - 1.29, h - 8, 17, 21, 5.42, -pi / 2, '#b52930')
    k.build(mall)
  }
  const k = new Kit()
  k.box(201, 16, 70, 36, 11, 39, glass, 0.39)
  k.box(201, 21.95, 70, 37, 0.93, 39, white, 0.39)
  k.build(scene)
  const site = anchor(scene, 265, 4.5, 82, 0.08)
  k.box(0, 2, 0, 57, 3.95, 111, 0xa39e92)
  for (let i = 0; i < 4; i++) {
    const h = i * 4 + 4
    k.box(0, h, 0, 49, 0.83, 96, metal)
    for (let j = -4; j <= 4; j++)
      for (let a = -2; a <= 2; a++) k.box(a * 11, h + 2, j * 11, 0.7, 4, 0.7, i === 3 ? 0xa36f45 : 0xbab5a9)
  }
  k.box(0, 15, 0, 20, 29, 39, 0xd0caba)
  k.build(site)
  crane(scene, 286, 102, 58, -0.7)
}

function crane(scene: T.Scene, x: number, z: number, h: number, yaw: number) {
  const k = new Kit()
  const yellow = 0xf3b139
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) k.box(s * 1.5, h / 2, t * 1.5, 0.41, h, 0.41, yellow)
    for (let i = 0; i < h - 4; i += 3.5) {
      const offset = Math.round(i / 3.5) % 2 ? 1.5 : -1.5
      k.bar([s * 1.5, i, offset], [s * 1.5, i + 3.5, -offset], 0.25, yellow)
      k.bar([offset, i, s * 1.5], [-offset, i + 3.5, s * 1.5], 0.25, yellow)
    }
    k.box(15, h, s * 1.19, 67, 0.37, 0.34, yellow)
    k.bar([0, h + 10.8, 0], [s * 21.6 + 6, h, s], 0.12, steel)
    for (let i = -18; i < 46; i += 3) {
      k.bar([i, h, 1.2 * s], [i + 1.5, h + 2, 0], 0.23, yellow)
      k.bar([i + 3, h, 1.2 * s], [i + 1.5, h + 2, 0], 0.23, yellow)
    }
  }
  k.box(15, h + 2, 0, 67, 0.31, 0.31, yellow)
  k.box(-15, h - 1, 0, 6, 3, 3.6, 0x918c7f)
  k.box(1.73, h - 2.1, 1.8, 3.5, 2.98, 2.35, white)
  k.box(1.73, h - 1.72, 1.8, 3.55, 1.66, 2.44, glass)
  k.cyl(0, h + 5, 0, 0.86, 0.17, 11, yellow, 5)
  k.cyl(38, h - 9, 0, 0.08, 0.08, 18, steel, 6)
  k.box(38, h - 18, 0, 1.04, 0.97, 0.78, 0xdb4e26)
  k.build(anchor(scene, x, 4.5, z, yaw))
}

export function harbor(scene: T.Scene) {
  jagalchi(scene)
  department(scene)
  for (const [x, z, w, d, yaw] of [
    [427, -267, 10, 6, -0.27],
    [344, -594, 8, 9, 0.083],
    [504, -776, 6, 5, -0.3],
    [615, -516, 9, 4, -0.65],
    [730, -548, 6, 4, -0.65],
    [-849, 787, 5, 12, -0.15],
    [352, 458, 4, 7, 0.18]
  ]) {
    const yard = anchor(scene, x, 4.64, z, yaw)
    const k = new Kit()
    for (let i = 0; i < w; i++)
      for (let j = 0; j < d; j++) {
        const count = rng() * 3.7
        for (let a = 1; a < count; a++) {
          const col = shippingColors[Math.floor(rng() * shippingColors.length)]
          const u = (i - (w - 1) * 0.5) * 10.6,
            v = (j - (d - 1) * 0.5) * 4.2,
            y = 2.6 * (a - 0.5)
          k.box(u, y, v, 9.65, 2.56, 2.48, col)
          k.box(u - 4.83, y, v, 0.04, 2.27, 2.36, metal)
        }
      }
    k.build(yard)
  }
  crane(scene, 459, -229, 32, -0.29)
  crane(scene, 388, -333, 41, 0.29)
  crane(scene, 596, -480, 35, -0.93)
  crane(scene, -843, 582, 33, -0.5)
  const k = new Kit()
  // Waterfront promenade, looking across from the fish market to Yeongdo.
  for (const [x, z, u, v] of [
    [-718, 333, -396, 244],
    [-396, 244, -321, 221],
    [-321, 221, -10, 185],
    [26, 239, 65, 251],
    [65, 251, 124, 242]
  ]) {
    const len = Math.hypot(u - x, v - z)
    for (let j = 0; j < len; j += 3) {
      const a = x + ((u - x) * j) / len,
        b = z + ((v - z) * j) / len - 1
      const yaw = Math.atan2(z - v, u - x)
      k.cyl(a, 5.19, b, 0.068, 0.068, 1.46, steel, 6)
      k.box(a, 5.88, b, 3.09, 0.1, 0.11, metal, yaw)
      k.box(a, 5.39, b, 3.09, 0.1, 0.11, steel, yaw)
      if (j % 18 === 0) {
        k.cyl(a, 7.46, b - 1.56, 0.12, 0.12, 6.1, steel, 8)
        k.orb(a, 10.62, b - 1.56, 0.37, 0.53, 0.37, 0xffdc7e, lamp)
      }
    }
  }
  for (let i = 0; i < 19; i++) {
    const a = pi * 1.17 + i * 0.115
    const x = 85 + 52 * Math.cos(a),
      z = 220 + 24 * Math.sin(a)
    k.cyl(x, 4.85, z, 2.18, 2.3, 0.74, white)
    k.cyl(x, 7, z, 0.25, 0.2, 4, 0x583c2c, 7)
    k.orb(x, 10, z, 2.65, 3.36, 2.41, i % 4 === 0 ? 0x508151 : 0x73a343)
  }
  // The quay and its viewing terrace beside the lifting span.
  for (const [x, z] of [
    [76, 222],
    [129, 221]
  ]) {
    for (let j = 0; j < 4; j++)
      k.cyl(x, 4.53 + j * 0.047, z, 16.1 - j * 2.3, 16.1 - j * 2.3, 0.08, j % 2 ? 0xc7a188 : 0xd8b599, 48)
    for (let j = -3; j < 4; j++) {
      const a = j * 0.37,
        X = x + 13.6 * Math.sin(a),
        Z = z - 13.6 * Math.cos(a)
      k.box(X, 5.09, Z, 4.86, 0.65, 1.1, 0xb89578, -a)
      k.box(X, 5.48, Z, 4.93, 0.18, 1.15, 0x8e5537, -a)
    }
  }
  k.box(129, 5.15, 221, 12, 0.83, 5, 0x687372, -0.21)
  for (let i = -2; i <= 2; i++) {
    const x = 129 + i * 1.68,
      h = 1.9 + 1.36 * rng()
    k.cyl(x, 5.58 + h * 0.31, 221, 0.46, 0.34, h * 0.62, 0x3d574c, 8)
    k.orb(x, 5.58 + h * 0.69, 221, 0.48, h * 0.26, 0.4, 0x3d574c)
    k.orb(x, 5.58 + h, 221, 0.31, 0.37, 0.35, 0x3d574c)
    k.orb(x + 0.58, 5.58 + h * 0.37, 221, 0.43, 0.37, 0.52, 0x556b5b)
  }
  for (let i = 0; i < 22; i++) {
    const x = 176 + i * 5.23,
      z = 222 - i * 1.58 - Math.max(0, i - 12) * 1.61
    k.box(x, 4.75, z, 5.3, 0.46, 3.9, 0xe7ddcb, 0.294)
    if (i % 2 === 0) {
      k.cyl(x, 6.48, z, 0.18, 0.13, 3.8, 0x876a47, 7)
      for (let j = 0; j < 8; j++)
        k.orb(x + rng() * 2 - 1, 9 + rng() * 2.1, z + rng() * 2 - 1, 1.77, 1.61, 1.79, j % 2 ? 0x32664c : 0x799e43)
    } else {
      k.cyl(x, 7.51, z, 0.087, 0.081, 5.54, steel, 8)
      k.orb(x, 10.31, z, 0.34, 0.45, 0.34, white, lamp)
    }
  }
  k.build(scene)
}
