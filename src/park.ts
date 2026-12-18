import * as T from 'three'
import { Kit, lamp, sign, surface } from './kit'
import { pi, tau, random, smooth } from './model'

const ivory = 0xf5f1dc,
  stone = 0xccc5b0,
  vermilion = 0x9e3823,
  jade = 0x226b5b,
  tile = 0x31474c
const rng = random(954)
const polar = (a: number, r: number, y: number) => [Math.sin(a) * r, y, Math.cos(a) * r]

// Curved eaves, hip ridges, individual tile runs and painted wood brackets.
function roof(parent: T.Object3D, sides: number, radius: number, h: number, slope: number, stoneRoof = false) {
  const k = new Kit()
  const half = Math.tan(pi / sides)
  const mid = Math.cos(pi / sides)
  const col = stoneRoof ? 0xd9dbcf : tile
  const count = Math.ceil((2 * radius * half * mid) / 0.38)
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const point = (u: number, v: number, raise = 0) => {
      const d = radius * mid * (1 - 0.94 * v)
      return [
        d * (sn + u * half * cs),
        h + slope * (0.84 * v * v + 0.16 * v) + u * u * radius * 0.093 * (1 - v) ** 2 + raise,
        d * (cs - u * half * sn)
      ]
    }
    const rows = Array.from({ length: 10 }, (_, j) => Array.from({ length: 11 }, (_, q) => point(0.2 * q - 1, j / 9)))
    surface(parent, rows, col)
    for (let j = 0; j < count; j++) {
      const u = (j * 2) / count - 1
      for (let f = 0; f < 6; f++)
        k.bar(
          point(u, f / 6, 0.04),
          point(u, (f + 1) / 6, 0.04),
          j ? 0.068 : 0.22,
          j ? col : stoneRoof ? ivory : 0x263337
        )
      const p = point(u, 0)
      k.orb(p[0], p[1], p[2], 0.092, 0.11, 0.092, stoneRoof ? ivory : tile)
      const next = point(u + 2 / count, 0)
      for (const [dy, c] of [
        [-0.14, stoneRoof ? ivory : tile],
        [-0.31, jade],
        [-0.46, stoneRoof ? 0x9eaf9f : vermilion]
      ]) {
        k.bar([p[0], p[1] + dy, p[2]], [next[0], next[1] + dy, next[2]], 0.17, c, 0.24)
      }
      if (j % 2 === 0) k.bar(point(u, 0, -0.35), point(u, 0.33, -1.52), 0.17, stoneRoof ? ivory : 0x377967)
    }
    k.box(sn * radius * mid * 0.8, h - 0.9, cs * radius * mid * 0.8, radius * half * mid * 1.66, 0.85, 0.6, jade, a)
    for (let j = -4; j <= 4; j++) {
      const b = a + Math.atan((half * j) / 4)
      const d = (radius * mid * 0.84) / Math.cos(b - a)
      k.box(Math.sin(b) * d, h - 0.8, Math.cos(b) * d, 0.35, 0.83, 0.8, stoneRoof ? ivory : 0xbb8b42, b, 0.14)
    }
  }
  for (let i = 0; i < 5; i++)
    k.cyl(0, h + slope + i * 0.27, 0, 0.87 - i * 0.14, 0.65 - i * 0.13, 0.41, i === 0 ? col : ivory, 12)
  k.cyl(0, h + slope + 1.6, 0, 0.15, 0.02, 1.1, ivory)
  k.build(parent)
}

function tower(parent: T.Group) {
  const k = new Kit()
  const glass = 0x254859
  k.box(0, 3.12, 0, 27, 6.2, 20, 0xdedace)
  k.box(0, 6.28, 0, 27.6, 0.42, 20.6, ivory)
  for (const side of [-1, 1]) {
    k.box(0, 2.97, side * 10.04, 25, 4.8, 0.09, glass)
    for (let x = -12; x <= 12; x += 1.5) k.box(x, 3, side * 10.15, 0.15, 5.9, 0.19, ivory)
    k.box(side * 13.51, 3, 0, 0.1, 4.8, 18, glass)
    for (let z = -9; z <= 9; z += 1.5) k.box(side * 13.61, 3, z, 0.17, 5.9, 0.16, ivory)
  }
  k.box(0, 4.14, 11.2, 14, 0.44, 3.25, ivory)
  sign(parent, 'BUSAN TOWER', 0, 5.22, 10.21, 10, 1.6, 0, '#244849')
  k.cyl(0, 8.5, 0, 7.25, 5, 5, ivory, 48)
  k.cyl(0, 54.5, 0, 5.05, 3.95, 88, 0xfffdf2, 64)
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    k.bar(polar(a, 5.04, 11), polar(a, 3.957, 98.5), 0.063, i % 6 === 0 ? 0x908e80 : 0xeee6da)
  }
  for (let j = 0; j < 27; j++) {
    for (const a of [-pi * 0.32, pi * 0.68]) {
      const r = 5.05 - j * 0.038
      k.box(Math.sin(a) * r, 12 + j * 3.13, Math.cos(a) * r, 0.45, 0.93, 0.14, 0x91a5a9, a)
    }
  }
  for (const [lo, hi, r1, r2, c, n] of [
    [98, 100, 3.95, 5, ivory, 48],
    [100, 101, 5, 6.3, 0xdedbc7, 48],
    [101, 103, 6.3, 7.65, ivory, 48],
    [103, 103.55, 7.72, 7.72, 0xe5e1cc, 48],
    [103.55, 105.2, 7.3, 7.35, 0xf3eddf, 48],
    [105.2, 105.65, 7.66, 7.66, 0xaab6b3, 48],
    [105.65, 106.1, 8.63, 8.63, ivory, 8],
    [106.1, 108.1, 8.65, 8.75, vermilion, 8],
    [108.1, 113.55, 8.57, 8.86, glass, 8],
    [113.55, 114.3, 9.05, 9.44, 0xcadbc3, 8],
    [114.3, 114.76, 9.5, 9.5, vermilion, 8]
  ])
    k.cyl(0, (lo + hi) / 2, 0, r1, r2, hi - lo, c, n, pi / n)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      s = Math.sin(a),
      c = Math.cos(a)
    const face = (x: number, y: number, r: number, w: number, h: number, d: number, tint: number, mat?: T.Material) =>
      k.box(s * r + c * x, y, c * r - s * x, w, h, d, tint, a, 0, 0, mat)
    for (const b of [-3.33, 3.33]) face(b, 110.3, 8.08, 0.38, 8.5, 0.42, ivory)
    for (let j = -2; j <= 2; j++) {
      face(j * 1.1, 110.95, 8.17, 0.068, 5, 0.15, 0xdbdbd0)
      face(j * 1.05, 107.2, 8.15, 0.14, 2, 0.13, 0xd5664d)
    }
    for (const y of [106.4, 108, 108.35, 111.56, 113.53]) face(0, y, 8.17, 6.65, 0.12, 0.21, ivory)
    face(0, 113.16, 8.22, 6, 0.08, 0.08, 0xffdf87, lamp)
    face(0, 110, 8.1, 6.32, 0.12, 0.21, 0x778a8c)
    face(0, 114, 8.64, 7.15, 0.11, 0.34, jade)
    k.cyl(Math.sin(a + pi / 8) * 9.66, 114.9, Math.cos(a + pi / 8) * 9.66, 0.21, 0.21, 2.3, ivory, 10)
  }
  k.cyl(0, 119.55, 0, 0.13, 0.04, 1.2, 0xb69258, 10)
  k.orb(0, 120.2, 0, 0.16, 0.18, 0.16, 0xff3826, lamp)
  k.build(parent)
  roof(parent, 8, 10.73, 115.37, 2.7, true)
}

function pavilion(parent: T.Group) {
  const k = new Kit()
  for (let i = 0; i < 3; i++) {
    const h = i * 4.62
    k.cyl(0, h + 2.3, 0, 10, 10, 4.6, i ? vermilion : stone, 8, pi / 8)
    k.cyl(0, h + 4.45, 0, 11.55, 11.55, 0.55, i ? vermilion : ivory, 8, pi / 8)
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8,
        s = Math.sin(a),
        c = Math.cos(a)
      k.box(9.26 * s, h + 2.5, 9.26 * c, 7.38, 2.85, 0.14, 0x45626a, a)
      for (let m = -3; m <= 3; m++) {
        k.box(9.35 * s + c * m, h + 2.5, 9.35 * c - s * m, 0.085, 3, 0.14, ivory, a)
        if (i) k.box(10.62 * s + c * m * 1.3, h + 0.63, 10.62 * c - s * m * 1.3, 0.14, 1.46, 0.14, vermilion, a)
      }
      if (i) k.box(10.62 * s, h + 1.22, 10.62 * c, 8.95, 0.22, 0.22, vermilion, a)
    }
  }
  k.build(parent)
  roof(parent, 8, 13.7, 15.1, 3.65)
}

function bell(parent: T.Group) {
  const k = new Kit()
  k.box(0, 0.6, 0, 16, 1.25, 16, stone)
  for (const s of [-1, 1])
    for (const n of [-5.16, -1.74, 1.74, 5.16]) {
      for (const [x, z] of [
        [s * 5.16, n],
        [n, s * 5.16]
      ]) {
        if (Math.abs(n) > 5 && x !== s * 5.16) continue
        k.cyl(x, 1.36, z, 0.54, 0.46, 0.55, ivory)
        k.cyl(x, 4.32, z, 0.376, 0.3, 5.66, vermilion)
        for (let i = 0; i < 4; i++)
          k.box(x, 6.15 + i * 0.28, z, 0.89 + i * 0.3, 0.28, 0.89 + i * 0.3, i % 2 ? jade : 0xbe8f48)
      }
    }
  k.box(0, 7.04, 0, 11.74, 0.46, 11.74, jade)
  k.cyl(0, 3.68, 0, 1.5, 1.12, 3.42, 0x3c5346, 32)
  k.cyl(0, 5.68, 0, 1.12, 0.38, 0.61, 0x3c5346, 32)
  k.cyl(0, 6.37, 0, 0.15, 0.18, 0.86, 0xa47437)
  for (const h of [2.06, 2.36, 5.25]) k.cyl(0, h, 0, 1.54 - (h - 2) * 0.11, 1.54 - (h - 2) * 0.11, 0.1, 0xb19661, 32)
  for (let i = 0; i < 7; i++) k.box(0, 0.1 + i * 0.18, 10 - i * 0.36, 4.4, 0.22, 0.4, ivory)
  for (const s of [-1, 1]) {
    k.bar([s * 2.3, 0.85, 10], [s * 2.3, 1.98, 7.7], 0.23, ivory)
    for (let i = -7; i <= 7; i++) {
      k.cyl(s * 7.35, 1.69, i, 0.11, 0.11, 1, stone, 8)
      if (Math.abs(i) > 2) k.cyl(i, 1.69, s * 7.35, 0.11, 0.11, 1, stone, 8)
    }
    k.box(s * 7.35, 2.18, 0, 0.24, 0.19, 14.9, ivory)
    for (const m of [-1, 1]) k.box(m * 4.96, 2.18, s * 7.35, 5, 0.19, 0.23, ivory)
  }
  k.build(parent)
  sign(parent, '鐘   閣', 0, 6.41, 7.07, 2.5, 0.87, 0, '#f0c167', '#223b58')
  roof(parent, 4, 11.5, 8.05, 3.92)
}

function palm(k: Kit, x: number, y: number, z: number) {
  const h = 5.7 + rng() * 2.5
  k.cyl(x, y + h / 2, z, 0.25, 0.17, h, 0x624336, 9)
  for (let j = 0; j < 14; j++) {
    const a = (tau * j) / 14,
      s = Math.sin(a),
      c = Math.cos(a)
    const r = rng() * 1.3 + 1.7
    k.bar([x, y + h, z], [x + s * r * 0.58, y + h + 1, z + c * r * 0.58], 0.38, 0x597b35, 0.24)
    k.bar(
      [x + s * r * 0.58, y + h + 1, z + c * r * 0.58],
      [x + s * r, y + h + rng() - 0.57, z + c * r],
      0.53,
      j % 2 ? 0x44702c : 0x71933c,
      0.19
    )
  }
}

function flowerClock(parent: T.Group) {
  const k = new Kit()
  k.cyl(0, 0.29, 0, 6.6, 6.6, 0.6, ivory, 64)
  k.cyl(0, 0.65, 0, 6.35, 6.35, 0.18, 0x528438, 64)
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    k.box(4.43 * Math.sin(a), 1, 4.43 * Math.cos(a), 0.19, 0.18, j % 3 ? 0.66 : 1.17, ivory, a)
  }
  for (let j = 0; j < 300; j++) {
    const a = (j * tau) / 300,
      r = 5.53 + rng() * 0.61
    k.orb(r * Math.sin(a), 0.86, r * Math.cos(a), 0.3, 0.24, 0.31, Math.cos(a * 6) > 0 ? 0xffcc4a : 0xf04d5b)
  }
  k.cyl(0, 1, 0, 0.4, 0.31, 0.91, 0xe5b55b, 12)
  k.build(parent)
  const hands = [3.18, 4.37].map((len) => {
    const hand = new Kit()
    hand.box(0, len * 0.06 + 1, -len * 0.45, 0.24, 0.17, len, 0xfff5d2)
    return hand.build(parent)
  })
  return (m: number) => {
    hands[0].rotation.y = (-m * tau) / 720
    hands[1].rotation.y = (-m * tau) / 60
  }
}

export function park(scene: T.Scene) {
  const root = new T.Group()
  root.position.set(-198, 0, -321)
  root.rotation.y = 0.51225
  scene.add(root)
  const at = (x: number, y: number, z: number) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    root.add(g)
    return g
  }
  tower(at(0, 65.1, 0))
  pavilion(at(20, 65.1, 3))
  bell(at(19.45, 48.3, 146))
  const clock = flowerClock(at(-0.2, 48.21, 153.2))
  const k = new Kit()
  k.box(0, 64.3, 0, 54, 1.65, 41, 0xe6d6ba)
  k.box(0, 52.55, 89.8, 54, 1.26, 70.2, 0xdbcdb9)
  k.box(5, 47.65, 149, 42, 1.12, 22, 0xddd2bc)
  for (let i = -26; i < 27; i += 2) k.box(i, 53.2, 90, 0.074, 0.02, 70, stone)
  for (let i = 56; i < 125; i += 2) k.box(0, 53.2, i, 54, 0.02, 0.074, stone)
  for (const [start, end, low, rise, n] of [
    [20, 55, 53.21, 11.94, 66],
    [124, 138, 48.21, 5, 28]
  ]) {
    for (let j = 0; j < n; j++) {
      const d = (end - start) / n,
        z = start + d * (j + 0.5)
      const y = low + rise * (1 - smooth((j + 0.5) / n)) + 0.27
      k.box(0, y - 0.4, z, 22, 0.8, d + 0.045, ivory)
      for (const x of [-11, 0, 11]) {
        k.box(x, y + 0.14, z, 0.4, 0.46, d + 0.07, stone)
        if (j % 4 === 0) k.cyl(x, y + 0.68, z, 0.055, 0.055, 0.97, 0x646861, 6)
        k.bar(
          [x, low + rise * (1 - smooth(j / n)) + 1.44, z - d / 2],
          [x, low + rise * (1 - smooth((j + 1) / n)) + 1.44, z + d / 2],
          0.09,
          0x6a7477
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let z = 19; z < 55; z += 1.5) {
      const h = 65 - 12 * smooth((z - 21) / 34)
      for (let j = 0; j < 4; j++) {
        const x = (13 + j * 4) * s
        k.orb(x, h + 0.3, z, 2.2, 1.2 + rng() * 2, 2.3, j < 1 ? 0x908675 : j % 2 ? 0x577e32 : 0x6a973e)
      }
    }
    for (let z = 61; z < 124; z += 6) {
      const x = s * 25.6
      k.box(x, 53.52, z, 3, 0.68, 5.9, 0xa59c85)
      k.orb(x, 54.3, z, 1.63, 1.04, 3.41, 0x477539)
      k.orb(x, 54.31, z + 1.1, 1.65, 1.09, 1.86, 0x6c9939)
      if (z % 12 === 1) {
        palm(k, s * 21, 53.21, z)
        k.cyl(s * 18, 55.4, z, 0.084, 0.084, 4.5, 0x434a43, 8)
        k.orb(s * 18, 57.74, z, 0.35, 0.35, 0.35, 0xffe7a1, lamp)
      } else {
        k.box(s * 20, 53.8, z, 0.87, 0.19, 3, 0x976a43)
        k.box(s * 20.4, 54.15, z, 0.15, 0.76, 3, 0x976a43)
        for (const a of [-1, 1]) k.box(s * 20, 53.42, z + a, 0.65, 0.71, 0.16, 0x465054)
      }
    }
  }
  for (const [r, h, c] of [
    [12.3, 0.34, ivory],
    [11.8, 0.44, 0x84aa47],
    [7.7, 0.51, stone],
    [6.4, 0.56, ivory]
  ])
    k.cyl(0, 53.2 + h / 2, 103, r, r, h, c, 48)
  for (let j = 0; j < 32; j++) {
    const a = (tau * j) / 32
    if (Math.abs(Math.sin(a)) < 0.28) continue
    k.orb(9.7 * Math.sin(a), 54.17, 103 + 9.7 * Math.cos(a), 1.18, 1.15, 1.17, 0x4b802d)
  }
  // The stone pedestal and figure in the middle of the plaza.
  for (const [y, w, h] of [
    [54, 7, 0.47],
    [54.66, 5.8, 0.88],
    [55.32, 5.15, 0.48],
    [58.16, 4.45, 5.4],
    [61, 5.1, 0.52],
    [61.45, 4.6, 0.41]
  ])
    k.box(0, y, 103, w, h, w * 0.86, stone)
  sign(root, '忠武公', 0, 58.12, 104.93, 2.22, 1.66, 0, '#ffe69b', '#465349')
  const bronze = 0x365048
  k.cyl(0, 63.26, 103, 0.97, 0.57, 3.22, bronze, 12)
  k.orb(0, 64.8, 103, 0.96, 1.18, 0.6, bronze)
  k.orb(0, 66.17, 103, 0.45, 0.59, 0.46, bronze)
  k.cyl(0, 66.54, 103, 0.63, 0.36, 0.41, bronze, 16)
  for (const s of [-1, 1]) {
    k.bar([s * 0.74, 65.25, 103], [s * 1.04, 64.41, 103.24], 0.45, bronze)
    k.bar([s * 1.04, 64.41, 103.24], [s * 0.47, 64.21, 103.76], 0.39, bronze)
  }
  k.build(root)
  return clock
}
