import * as T from 'three'
import { Kit, lamp, sign } from './kit'
import { elevation, random, pi, type MapData } from './model'

// Shop façades face the one-way stretch of Gwangbok-ro.
export function gwangbok(scene: T.Scene, data: MapData) {
  const ground = elevation(data.heights),
    rnd = random(1996)
  const k = new Kit(),
    signs = new T.Group()
  const metal = 0x434b48,
    white = 0xfff8e5
  const curbs = [0xb69b87, 0xdbbfa9, 0xada9a3, 0xcfc6b9]
  for (let i = 1; i < data.street.length; i++) {
    const [x, z] = data.street[i - 1],
      [u, v] = data.street[i]
    const yaw = Math.atan2(u - x, v - z),
      dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    const length = Math.hypot(u - x, v - z)
    const pos = (d: number, side: number) => {
      const a = x + d * dx + side * dz,
        b = z + d * dz - side * dx
      return [a, ground(a, b), b]
    }
    for (let s = -1; s <= 1; s += 2)
      for (let d = 0.25; d < length; d += 1.8) {
        for (let j = 0; j < 3; j++) {
          const [a, y, b] = pos(d, s * (2.88 + j * 1.65))
          const slope = Math.atan2(pos(d - 1, s * (2.88 + j * 1.65))[1] - pos(d + 1, s * (2.88 + j * 1.65))[1], 2)
          k.box(a, y + 0.024, b, 1.69, 0.28, 1.87, curbs[(j + Math.floor(d / 1.8)) % 4], yaw, 0, slope)
        }
        const [cx, cy, cz] = pos(d, s * 2.05)
        k.box(cx, cy + 0.12, cz, 0.26, 0.21, 1.87, white, yaw)
        if (d < 6 || d > length - 4) continue
        const [a, y, b] = pos(d, s * 3.1)
        if (Math.floor(d / 1.8) % 9 === 0) {
          k.cyl(a, y + 3.66, b, 0.106, 0.083, 7.31, metal, 8)
          k.cyl(a, y + 7.42, b, 0.57, 0.57, 0.21, metal, 8)
          k.cyl(a, y + 7.18, b, 0.33, 0.48, 0.3, white, 8, 0, lamp)
          k.box(
            a + dx * 0.58,
            y + 5.12,
            b + dz * 0.58,
            0.94,
            2.42,
            0.058,
            rnd() > 0.4 ? 0x267d81 : 0xd16a44,
            yaw + pi / 2
          )
          k.bar([a, y + 6.39, b], [a + dx * 1.18, y + 6.39, b + dz * 1.18], 0.062, metal)
        } else if (Math.floor(d / 1.8) % 5 === 0) {
          k.cyl(a, y + 0.47, b, 0.67, 0.79, 0.73, white, 10)
          k.cyl(a, y + 2.39, b, 0.134, 0.089, 4, 0x74523d, 7)
          for (let j = 0; j < 11; j++)
            k.orb(
              a + rnd() * 1.65 - 0.82,
              y + 3 + rnd() * 2.24,
              b + rnd() * 1.65 - 0.82,
              0.9,
              0.92,
              1.04,
              j % 2 ? 0x638a36 : 0x498043
            )
        } else if (Math.floor(d / 1.8) % 2 === 0) {
          k.cyl(cx, cy + 0.54, cz, 0.119, 0.093, 0.86, metal, 8)
          k.cyl(cx, cy + 0.84, cz, 0.12, 0.12, 0.088, 0xe2b33f, 8)
        }
      }
  }
  const names = [
    '광복서점',
    '어묵',
    '골목다방',
    '부산상회',
    '항구사진관',
    '남포안경',
    '꽃집',
    '밀면',
    '광복양복점',
    '빵집',
    '신발가게',
    '부산극장',
    '책방',
    '구두',
    '소품가게',
    '찻집',
    '단팥죽',
    '양품점'
  ]
  const colors = [0x22555c, 0xb84431, 0xc18742, 0x2a4761, 0x428276, 0x9f6059]
  let n = 0
  for (const [height, p] of data.buildings) {
    if (p[0][0] < -277 || p[0][0] > -73 || p[0][1] < -138 || p[0][1] > 28) continue
    for (let j = 0; j < p.length; j++) {
      const [x, z] = p[j],
        [u, v] = p[(j + 1) % p.length],
        len = Math.hypot(x - u, z - v)
      if (len < 4 || len > 32) continue
      const a = (x + u) / 2,
        b = (z + v) / 2,
        offset = b - (-52.8 + (a + 181.8) * 0.462)
      const yaw = Math.atan2(z - v, u - x)
      if (
        a < -251 ||
        a > -112 ||
        Math.abs(offset) > 12 ||
        Math.cos(yaw) * offset > 0 ||
        Math.abs(Math.sin(yaw + 0.424)) > 0.26
      )
        continue
      const y = ground(a, b)
      const face = (h: number, dist: number, w: number, t: number, c: number) =>
        k.box(a + Math.sin(yaw) * dist, y + h, b + Math.cos(yaw) * dist, w, t, 0.19, c, yaw)
      const color = colors[n % colors.length]
      face(1.71, 0.21, len - 0.13, 3.32, 0x38525d)
      face(3.97, 0.46, len - 0.15, 1.47, color)
      face(3.23, 0.72, len, 0.16, white)
      face(2.76, 0.34, len, 0.18, 0xffdd8a)
      for (let l = -len * 0.5; l < len * 0.5; l += 1.47)
        k.box(
          a + Math.cos(yaw) * l + Math.sin(yaw) * 0.36,
          y + 1.51,
          b - Math.sin(yaw) * l + Math.cos(yaw) * 0.36,
          0.086,
          3.32,
          0.12,
          white,
          yaw
        )
      sign(
        signs,
        names[n++ % names.length],
        a + Math.sin(yaw) * 0.57,
        y + 3.98,
        b + Math.cos(yaw) * 0.57,
        Math.min(6, len - 0.34),
        1.27,
        yaw,
        '#fff8dd'
      )
      if (height < 10) continue
      const tx = x + Math.sin(yaw) * 1.03,
        tz = z + Math.cos(yaw) * 1.03
      k.box(tx, y + 6.68, tz, 0.4, 4.74, 1.52, color, yaw)
      for (let m = -1; m <= 1; m++) {
        k.box(tx, y + 6.68 + m * 1.2, tz, 0.45, 0.68, 0.68, white, yaw)
        k.box(tx, y + 6.68 + m * 1.2, tz, 0.47, 0.32, 0.32, color, yaw)
      }
    }
  }
  k.build(signs)
  escalator(signs, ground)
  scene.add(signs)
  return signs
}

function escalator(group: T.Group, ground: (x: number, z: number) => number) {
  const k = new Kit()
  const path = [
    [-85.8, -20],
    [-78.5, -59.2],
    [-79.7, -79.7],
    [-80.3, -97.2],
    [-83.2, -120.9],
    [-89.2, -134.4],
    [-99.5, -154]
  ]
  const rail = 0xc2cecb
  for (let j = 1; j < path.length; j++) {
    const [x, z] = path[j - 1],
      [u, v] = path[j]
    const dist = Math.hypot(u - x, v - z),
      yaw = Math.atan2(u - x, v - z)
    const point = (t: number, offset: number, h: number) => {
      const a = x + t * (u - x),
        b = z + t * (v - z)
      return [a + Math.cos(yaw) * offset, ground(a, b) + h, b - Math.sin(yaw) * offset]
    }
    const n = Math.ceil(dist / 0.37)
    for (let i = 0; i < n; i++) {
      const [a, h, b] = point((i + 0.5) / n, 0, 0.1)
      k.box(a, h, b, 3.56, 0.43, 0.4, i % 2 ? 0x949fa2 : 0x92999a, yaw)
      for (const side of [-1, 0, 1]) {
        const p = point(i / n, side * 1.72, 1.23),
          q = point((i + 1) / n, side * 1.72, 1.23)
        k.bar(p, q, 0.09, 0x243f48)
        if (i % 6 === 0) k.bar(point(i / n, side * 1.72, 0.32), p, 0.086, rail)
      }
    }
    if (j > 4) continue
    const frames = Math.ceil(dist / 3)
    for (let i = 0; i < frames; i++)
      for (let b = -3; b <= 3; b++) {
        const offset = b * 0.59
        const h = 3.58 - (0.24 * b * b) / 3
        const p = point(i / frames, offset, h),
          q = point((i + 1) / frames, offset, h)
        k.bar(p, q, 0.65, b % 3 ? 0x327778 : 0x497d79, 0.22)
        if (b !== 3) k.bar(p, point(i / frames, offset + 0.59, 3.58 - 0.08 * (b + 1) ** 2), 0.12, rail)
        else k.bar(p, point(i / frames, offset, 0.28), 0.15, rail)
        if (b === -3) k.bar(p, point(i / frames, offset, 0.28), 0.15, rail)
      }
  }
  k.build(group)
  sign(group, '용두산공원', -85.8, ground(-85.8, -20) + 3.19, -19.72, 3.47, 0.73, -0.165, '#f6ecd0', '#135c5e')
}
