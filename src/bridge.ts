import * as T from 'three'
import { Kit, lamp, sign } from './kit'
import { bridgePosition, pi, bridgeYaw, deckY, bridgeLength, leafLength } from './model'

const red = 0xd44929,
  trim = 0xff663b,
  rail = 0x263741,
  stone = 0xbeb8aa,
  white = 0xfff3d9
const road = 0x686b6e

function gateway(k: Kit, z: number) {
  for (const s of [-1, 1]) {
    k.box(10.38 * s, 0.8, z, 0.94, 1.63, 1.22, stone)
    for (const t of [-1, 1]) {
      k.bar([s * 10.4, 1, z + t * 1.07], [s * 10.4, 9.5, z + t * 0.38], 0.21, red)
      k.bar([s * 10.4, 9.43, z + t * 0.38], [s * 7, 10.9, z + t * 0.16], 0.14, red)
      k.bar([s * 10.4, 8.85, z + t * 0.38], [s * 7, 10.35, z + t * 0.16], 0.14, red)
    }
    for (let i = 0; i < 9; i++) {
      k.bar(
        [10.4 * s, 1 + i * 0.91, z - (1 - 0.068 * i)],
        [10.4 * s, 1.91 + i * 0.91, z + (1 - 0.068 * (i + 1))],
        0.092,
        trim
      )
      k.bar(
        [10.4 * s, 1 + i * 0.91, z + (1 - 0.068 * i)],
        [10.4 * s, 1.91 + i * 0.91, z - (1 - 0.068 * (i + 1))],
        0.092,
        red
      )
    }
    for (let i = 0; i < 5; i++) {
      k.bar([s * (10.4 - i * 0.68), 9.43 + i * 0.3, z], [s * (9.72 - i * 0.68), 9.12 + i * 0.3, z], 0.08, trim)
    }
    k.cyl(s * 7, 10.66, z, 0.13, 0.13, 0.82, red, 8)
    k.bar([s * 7, 10.2, z], [s * 7, 8.8, z], 0.059, rail)
    k.box(s * 7, 8.7, z, 0.32, 0.32, 0.42, rail)
  }
  for (const y of [6.09, 7.06]) k.box(0, y, z, 21, 0.16, 0.36, trim)
  for (let i = -10; i < 10; i++) {
    k.bar([i, 6.09, z], [i + 1, 7.06, z], 0.074, red)
    k.bar([i, 7.06, z], [i + 1, 6.09, z], 0.074, red)
  }
}

function deck(k: Kit, start: number, end: number, moving = false) {
  const mid = (start + end) / 2,
    len = end - start
  k.box(0, -0.34, mid, 25.3, 0.68, len, road)
  k.box(0, -0.92, mid, 20, 1.02, len, red)
  for (const s of [-1, 1]) {
    k.box(0.13 * s, 0.026, mid, 0.13, 0.04, len, 0xf5bc43)
    for (const i of [3.15, 6.3])
      for (let a = start + 1; a < end - 1; a += 5) k.box(i * s, 0.022, a, 0.14, 0.04, 2.4, white)
    k.box(9.27 * s, 0.025, mid, 0.16, 0.045, len, 0xffca45)
    k.box(11.06 * s, 0.08, mid, 3.17, 0.25, len, stone)
    k.box(9.52 * s, 0.18, mid, 0.27, 0.38, len, trim)
    for (let i = 0; i < 3; i++) k.box(12.48 * s, 0.53 + i * 0.38, mid, 0.1, 0.1, len, rail)
    for (let a = start; a < end; a += 0.64) k.box(12.48 * s, 0.8, a, 0.058, 1.25, 0.072, rail)
    for (let a = start; a < end; a += 2.56) k.box(12.48 * s, 0.8, a, 0.137, 1.25, 0.16, rail)
    k.box(12.38 * s, -0.41, mid, 0.38, 0.59, len, red)
    k.box(11.56 * s, -2.18, mid, 0.4, 0.37, len, red)
    for (let a = start; a < end - 0.1; a += 3.91) {
      const b = Math.min(end, a + 3.91)
      k.bar([11.56 * s, -2.2, a], [12.38 * s, -0.61, a], 0.24, red)
      k.bar([11.56 * s, -2.2, a], [12.38 * s, -0.61, b], 0.17, trim)
      k.bar([12.38 * s, -0.61, a], [11.56 * s, -2.2, b], 0.17, red)
      k.box(s * 12.62, -0.17, a, 0.12, 0.1, 0.93, 0xffc17c, 0, 0, 0, lamp)
    }
    if (!moving)
      for (let a = start + 10; a < end; a += 19) {
        k.cyl(s * 10.12, 3.36, a, 0.105, 0.068, 6.35, rail, 8)
        k.bar([s * 10.12, 5.98, a], [s * 8.66, 6.55, a], 0.118, rail)
        k.box(s * 8.68, 6.59, a, 0.93, 0.18, 0.29, white, 0, 0, 0, lamp)
        k.box(s * 12.55, 2.11, a, 0.13, 4, 0.13, rail)
        k.orb(s * 12.55, 4.22, a, 0.23, 0.32, 0.23, white, lamp)
      }
  }
  for (let d = start; d < end; d += 3.91) k.box(0, -1.76, d, 23.5, 0.7, 0.37, red)
}

function pier(k: Kit, d: number) {
  k.box(0, -2.53, d, 23.8, 0.93, 2.58, stone)
  for (const x of [-8.8, 0, 8.8]) {
    k.cyl(x, -6.19, d, 1.26, 1.04, 7.74, stone, 12)
    k.cyl(x, -3.66, d, 1.12, 2.34, 1.44, stone, 12)
    k.cyl(x, -9.45, d, 1.78, 1.74, 1.25, 0x847d71, 12)
    k.cyl(x, -8.89, d, 1.79, 1.79, 0.2, 0xe6ab42, 12)
    for (const s of [-1, 1]) k.box(x, -6, d + s * 1.16, 0.52, 4.41, 0.38, rail)
  }
}

export function bridges(scene: T.Scene) {
  const group = new T.Group()
  group.position.set(165.1, deckY, 234.9)
  group.rotation.y = bridgeYaw
  scene.add(group)
  const k = new Kit(),
    leaf = new Kit()
  deck(k, -18.8, 0)
  deck(k, leafLength, bridgeLength - 18.8)
  deck(leaf, 0, leafLength, true)
  for (let i = 0; i <= 6; i++) pier(k, 33.5 + 24.98 * i)
  for (const z of [-5, 36.5]) gateway(k, z)
  k.box(0, -5.69, 0, 25.32, 6.85, 6.04, stone)
  for (const s of [-1, 1]) {
    k.box(s * 11.8, 1.41, -1.6, 1.91, 4.22, 5.52, red)
    for (let i = 0; i < 12; i++) {
      const y = 3 * Math.sin((i * pi) / 24)
      k.box(s * 11.74, y / 2, -11 + i, 1.94, y + 0.38, 1.05, red)
    }
    k.box(s * 11.7, 1.37, 190, 1.5, 2.75, 1.6, stone)
    k.box(s * 11.7, 2.82, 190, 1.72, 0.25, 1.78, white)
    sign(group, '영도대교', 11.7 * s, 1.6, 190.83, 1.41, 0.68, 0, '#f6d384', '#22473e')
    k.box(s * 4.66, 0.042, s < 0 ? -10.5 : 43, 9.25, 0.06, 0.49, white)
    for (let lane = 0; lane < 3; lane++) {
      const x = s * (1.56 + lane * 3.15),
        z = s < 0 ? -14 : 47
      k.box(x, 0.042, z, 0.26, 0.051, 3.4, white)
      for (const m of [-1, 1]) k.bar([x, 0.05, z - 1.8 * s], [x + 0.61 * m, 0.05, z - 0.7 * s], 0.23, white, 0.063)
    }
  }
  // Approach gradients connect the deck to the coastal road.
  for (const [d, dir] of [
    [-18.8, -1],
    [196, 1]
  ]) {
    const r = new Kit()
    deck(r, 0, 37.41, true)
    const g = r.build(group)
    g.rotation.order = 'YXZ'
    g.rotation.y = dir === 1 ? 0 : pi
    g.rotation.x = Math.atan(5.5 / 37)
    g.position.set(0, -0.015, d)
  }
  for (let i = -4; i <= 4; i++) leaf.box(i * 2.43, -1.8, 15.65, 0.42, 1.12, 31.3, red)
  // The white gulls appear on the underside as the leaf rises.
  for (let j = 0; j < 9; j++) {
    const x = ((j % 3) - 1) * 6.7,
      z = 6 + Math.floor(j / 3) * 9 + (j % 2) * 1.58
    for (const s of [-1, 1]) {
      leaf.bar([x, -2.48, z], [x + s * 1.08, -2.48, z + 1.67], 0.34, white, 0.56)
      leaf.bar([x + s * 1.08, -2.48, z + 1.67], [x + s * 2.91, -2.48, z + 2.03], 0.26, white, 0.42)
    }
  }
  const moving = leaf.build(group)
  const arms: T.Group[] = []
  const signal = new T.MeshBasicMaterial({ color: 0x2bb56c })
  for (const [d, dir] of [
    [-7.35, 1],
    [39, -1]
  ]) {
    const boom = new Kit()
    for (let i = 0; i < 16; i++) boom.box((i + 0.5) * 0.6 * dir, 0, 0, 0.61, 0.18, 0.18, i % 2 ? white : red)
    const arm = boom.build(group)
    arm.position.set(-dir * 9.63, 1.36, d)
    arms.push(arm)
    k.box(-9.63 * dir, 0.8, d, 0.59, 1.55, 0.6, red)
    k.box(-dir * 4.3, 5.87, d + dir * 2.39, 1.69, 0.64, 0.61, rail)
    for (let i = 0; i < 3; i++)
      k.orb(-dir * 4.3 + (i - 1) * 0.49, 5.86, d + dir * 2.39 - dir * 0.32, 0.191, 0.194, 0.09, white, signal)
  }
  k.build(group)
  busanArch(scene)
  return {
    group,
    update(t: number) {
      const state = bridgePosition(t)
      moving.rotation.x = -state.angle
      arms.forEach((arm, i) => (arm.rotation.z = (i ? -1 : 1) * (1 - state.barrier) * 1.49))
      signal.color.set(state.stop ? 0xff3218 : 0x2eb774)
    }
  }
}

function busanArch(scene: T.Scene) {
  const k = new Kit()
  const center = new T.Group()
  center.position.set(336.5, 0, 106)
  center.rotation.y = 0.431
  scene.add(center)
  const roadY = 23
  const arch = (z: number) => roadY + 33 * (1 - ((z - 124) / 86) ** 2)
  const viaduct = new Kit()
  const centerLine = [
    [315, 4.5, -164],
    [318.5, 15, 32.3],
    [326.3, 19, 77.2],
    [336.5, 23, 106],
    [450, 23, 353.1],
    [468, 20, 384.5],
    [490, 17, 409],
    [511, 15, 420],
    [704, 4.5, 505]
  ]
  for (let i = 1; i < centerLine.length; i++) {
    const [x, y, z] = centerLine[i - 1],
      [u, h, v] = centerLine[i]
    const yaw = Math.atan2(u - x, v - z),
      tilt = Math.atan2(y - h, Math.hypot(v - z, u - x))
    const len = Math.hypot(u - x, h - y, v - z)
    const span = (offset: number, dy: number, w: number, t: number, c: number) =>
      viaduct.box(
        (x + u) / 2 + Math.cos(yaw) * offset,
        (y + h) / 2 + dy,
        (z + v) / 2 - Math.sin(yaw) * offset,
        w,
        t,
        len + 2.1,
        c,
        yaw,
        0,
        tilt
      )
    span(0, -1.13, 19.3, 2.16, 0xd6dbd1)
    span(0, -0.05, 16.4, 0.21, road)
    span(0, 0.08, 0.24, 0.12, 0xf1c059)
    for (const s of [-1, 1]) span(9.36 * s, 0.49, 0.44, 0.98, white)
    if (i === 4) continue
    const count = Math.ceil(len / 46)
    for (let j = 0; j < count; j++) {
      const f = j / count,
        py = y + (h - y) * f
      viaduct.cyl(x + (u - x) * f, py * 0.5, z + (v - z) * f, 2, 2.34, py - 1, stone, 12)
    }
  }
  viaduct.build(scene)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      const a = 38 + (172 * j) / 32,
        b = 38 + (172 * (j + 1)) / 32
      k.bar([s * 8.77, arch(a), a], [s * 8.77, arch(b), b], 1.76, 0xf0eee2, 1.91)
      if (j % 2 === 0 && j > 0) k.cyl(s * 8.77, (arch(a) + roadY) / 2, a, 0.102, 0.102, arch(a) - roadY, rail, 8)
      if (j % 4 === 0 && j > 0) k.box(0, arch(a), a, 17.6, 0.6, 0.84, white)
      k.orb(s * 9.68, arch(a), a, 0.18, 0.18, 0.18, 0xc5ebff, lamp)
    }
    for (let a = 0; a < 262; a += 9) k.box(s * 4.1, roadY + 0.11, a, 0.17, 0.1, 4.2, white)
  }
  for (const d of [0, 38, 210, 260]) {
    k.box(0, roadY - 2.51, d, 17, 1.48, 4.1, stone)
    for (const s of [-1, 1]) k.cyl(s * 5.65, roadY * 0.48 - 1.6, d, 1.83, 1.4, roadY - 2, stone, 12)
  }
  k.build(center)
}
