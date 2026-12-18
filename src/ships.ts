import * as T from 'three'
import { Kit, drawTexture } from './kit.ts'
import { bridgePosition, pi, random, deckY } from './model.ts'

const bright = 0xfff6df,
  glass = 0x193d51,
  tomato = 0xe45829,
  dark = 0x253e4a
const colors = [0xb94429, 0x176780, 0x22524f, 0xe38e29, 0xf6edd5, 0x294058]
const baseMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 })

function vessel(color: number, passenger = false, detail = false) {
  const k = new Kit()
  const outline = [
    [0, 11],
    [1.97, 8.45],
    [3.07, 5],
    [3.32, 1],
    [3.32, -7],
    [2.72, -10],
    [-2.72, -10],
    [-3.32, -7],
    [-3.32, 1],
    [-3.07, 5],
    [-1.97, 8.45]
  ]
  const hull = new T.BufferGeometry(),
    pos: number[] = []
  const plate = (p: number[], s: number, h: number) => [p[0] * s, h + Math.max(0, p[1] - 4) * 0.09, p[1] * s]
  for (let j = 0; j < outline.length; j++) {
    const p = outline[j],
      q = outline[(j + 1) % outline.length]
    const a = plate(p, 0.82, -1.18),
      b = plate(q, 0.82, -1.18),
      c = plate(q, 1, 1.86),
      d = plate(p, 1, 1.86)
    pos.push(...a, ...b, ...c, ...a, ...c, ...d, 0, 1.74, 0, ...d, ...c)
    const edge = (y: number, c: number, w: number) => k.bar(plate(p, 1, y), plate(q, 1, y), w, c)
    edge(1.85, bright, 0.16)
    edge(1.32, dark, 0.22)
    if (detail) {
      edge(2.64, bright, 0.071)
      k.bar(d, plate(p, 1, 2.68), 0.083, bright)
      for (let i = 1; i < 4; i++) {
        const z = p[1] + ((q[1] - p[1]) * i) / 4,
          x = p[0] + ((q[0] - p[0]) * i) / 4
        k.bar(plate([x, z], 1, 1.82), plate([x, z], 1, 2.65), 0.048, bright)
      }
    }
  }
  hull.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  k.part(hull, 0, 0, 0, 1, 1, 1, color)
  k.box(0, 1.94, -1, 5.97, 0.2, 14.9, 0x929e8e)
  const width = passenger ? 5.79 : 4.54,
    len = passenger ? 12.8 : 6
  k.box(0, 3.34, -1, width, 2.57, len, bright)
  k.box(0, 3.64, -1, width + 0.09, 1.13, len + 0.1, glass)
  k.box(0, 4.74, -1, width + 0.42, 0.26, len + 0.44, color)
  for (const s of [-1, 1]) {
    for (let j = 0; j <= len; j += 1.49) k.box((width / 2 + 0.06) * s, 3.7, j - 1 - len / 2, 0.16, 1.23, 0.17, bright)
    for (let j = -2; j <= 2; j++) k.box(j * 0.77, 3.68, -1 + s * (len / 2 + 0.06), 0.1, 1.34, 0.14, bright)
    if (!passenger)
      for (let j = -1; j <= 1; j++) {
        k.box(j * 1.38, 2.51, -6.8, 1.29, 0.88, 2.81, j === 1 ? tomato : 0x458aa0)
        k.cyl(j * 1.26, 2.37, 4.23, 0.46, 0.43, 0.68, 0xd79c52, 8)
      }
    if (detail) {
      for (let j = -7; j <= 4; j += 2.2)
        k.part(new T.TorusGeometry(0.37, 0.115, 6, 12), s * 3.43, 1.06, j, 1, 1, 1, dark, pi / 2)
      k.part(new T.TorusGeometry(0.4, 0.097, 6, 12), s * (width / 2 + 0.18), 3, -1, 1, 1, 1, tomato, pi / 2)
    }
  }
  if (passenger) {
    k.box(0, 5.67, 0.96, 4.41, 1.81, 7, bright)
    k.box(0, 5.98, 0.96, 4.56, 1, 7.16, glass)
    k.box(0, 6.68, 0.96, 4.97, 0.3, 7.52, bright)
    for (let j = -1; j <= 1; j++) k.box(j * 1.25, 5.98, 4.56, 0.093, 1.13, 0.08, bright)
  }
  const top = passenger ? 6.85 : 4.94
  k.cyl(0, top + 1.67, 0, 0.15, 0.1, 3.6, bright, 8)
  k.box(0, top + 2.44, 0, 2.83, 0.13, 0.16, bright)
  k.box(0, top + 0.36, 1.38, 1.43, 0.46, 0.48, metal)
  for (const s of [-1, 1]) {
    k.cyl(s * 0.96, top + 0.73, -2.24, 0.46, 0.46, 1.64, tomato, 10)
    k.cyl(s * 0.96, top + 1.51, -2.24, 0.49, 0.49, 0.36, dark, 10)
  }
  if (detail) {
    k.cyl(0, top + 5.1, 0, 0.062, 0.052, 4, bright, 8)
    k.bar([0, top + 5.93, 0], [0, 2.64, 9.61], 0.045, dark)
    k.bar([0, top + 5.93, 0], [0, 2.64, -9], 0.045, dark)
    k.box(0, top + 6.33, -0.84, 0.04, 0.89, 1.68, 0xf3672a)
    for (const s of [-1, 1]) k.box(s * 1.76, top + 0.26, 1.9, 0.46, 0.46, 0.72, bright)
  }
  return k.geometry()
}
const metal = 0xbec4bc

function wake() {
  const rng = random(1306)
  const foam = drawTexture(256, 512, (c) => {
    for (let i = 0; i < 8400; i++) {
      const t = rng()
      const dir = rng() > 0.5 ? 1 : -1
      const delta = rng() * Math.sqrt(t) * 22
      const x = 128 + dir * (5 + 102 * t - delta)
      c.fillStyle = 'rgba(218,249,244,' + (1 - t) * 0.6 + ')'
      c.fillRect(i % 4 ? x : 128 + (rng() - 0.5) * 45, 512 * t, 1 + rng() * 3, 1 + rng() * 5)
    }
  })
  const geo = new T.PlaneGeometry(31, 56)
    .rotateX(-pi / 2)
    .rotateY(pi)
    .translate(0, 0.13, -17.5)
  return new T.Mesh(geo, new T.MeshBasicMaterial({ map: foam, transparent: true, depthWrite: false }))
}

const route = [
  [-210, 308],
  [2, 339],
  [88, 350],
  [55, 415],
  [-60, 393],
  [-260, 396],
  [-436, 523],
  [-566, 643],
  [-611, 516],
  [-529, 364],
  [-405, 327]
]
export const ferryPath = new T.CatmullRomCurve3(
  route.map(([x, z]) => new T.Vector3(x, 0, z)),
  true
)

export function moorings() {
  const rng = random(266)
  const berths = []
  for (const [x, z, dx, dz, n, scale] of [
    [-714, 363, 13.2, -3.91, 15, 1.04],
    [-277, 232, 12, -1.48, 14, 0.83],
    [-786, 405, -1.61, 13, 15, 0.96],
    [-691, 468, -2, 11.87, 16, 0.86],
    [-644, 480, -2.03, 13, 13, 1.07],
    [-648, 898, 12.78, -0.08, 17, 1.05],
    [-283, 477, -3.7, 11.8, 8, 0.93],
    [-176, 444, 10, -2.35, 7, 0.83],
    [178, 583, -3.23, -11.05, 13, 1.05],
    [416, 360, 11.85, -8.6, 10, 1.3],
    [601, 250, 12.41, -4.6, 22, 1.25],
    [531, -462, 10.9, 7.78, 13, 1.17],
    [389, -375, 13.74, 4.13, 7, 1],
    [433, -169, 11.73, 2.97, 6, 1]
  ]) {
    const yaw = Math.atan2(-dz, dx)
    for (let i = 0; i < n; i++) {
      if (rng() < 0.17) continue
      const s = scale * (0.68 + rng() * 0.46)
      berths.push({
        x: x + i * dx,
        z: z + i * dz,
        s,
        kind: Math.floor(rng() * colors.length),
        yaw: yaw + (rng() - 0.5) * 0.16 + (rng() < 0.3 ? pi : 0)
      })
    }
  }
  for (const [x, z, yaw, s] of [
    [824, -427, -0.64, 4.44],
    [697, -306, 0.91, 3.6],
    [425, -38, 1.26, 2.72],
    [478, 36, -0.28, 2.33],
    [-463, 291, 1.85, 2.27],
    [-768, 677, -0.18, 2.77]
  ]) {
    berths.push({ x, z, s, yaw, kind: -1 })
  }
  return berths
}

export function ships(scene: T.Scene, bridge: T.Group) {
  const kit = new Kit(),
    boats = colors.map((c) => vessel(c))
  const ferry = vessel(0x237584, true)
  for (const { kind, x, z, s, yaw } of moorings())
    kit.part(kind < 0 ? ferry : boats[kind], x, 0.1, z, s, kind < 0 ? s * 0.68 : s, s, 0xffffff, yaw, 0, 0, baseMat)
  kit.build(scene)
  const ship = new T.Mesh(vessel(0x16799c, true, true), baseMat)
  ship.receiveShadow = true
  ship.scale.setScalar(1.19)
  const trail = wake()
  const pilot = new T.Mesh(vessel(0xc74623, false, true), baseMat)
  pilot.receiveShadow = true
  const pilotTrail = trail.clone()
  pilotTrail.material = trail.material.clone()
  pilot.scale.setScalar(1.24)
  bridge.add(pilot, pilotTrail)
  scene.add(ship, trail)

  const bird = new Kit()
  bird.orb(0, 0, 0, 0.12, 0.13, 0.51, bright)
  for (const s of [-1, 1]) {
    bird.bar([0, 0, 0], [s * 0.42, 0.32, -0.09], 0.13, bright, 0.23)
    bird.bar([s * 0.42, 0.32, -0.09], [s * 0.99, 0.14, -0.32], 0.09, bright, 0.18)
  }
  const gulls = new T.InstancedMesh(bird.geometry(), baseMat, 32)
  gulls.frustumCulled = false
  scene.add(gulls)
  const dummy = new T.Object3D()
  function move(t: number, show: number, returning: boolean) {
    const d = (t / 197 + 0.022) % 1
    const pos = ferryPath.getPointAt(d),
      dir = ferryPath.getTangentAt(d)
    ship.position.copy(pos)
    ship.rotation.order = 'YXZ'
    ship.rotation.set(0.018 * Math.sin(t * 1.7), Math.atan2(dir.x, dir.z), 0.035 * Math.sin(t * 1.15))
    trail.position.copy(pos)
    trail.rotation.y = ship.rotation.y
    const progress = bridgePosition(show).ship
    const side = returning ? -1 : 1
    pilot.position.set((progress * 2 - 1) * 126 * side, -deckY + 0.1 * Math.sin(t * 1.63), 19.5)
    pilot.rotation.order = 'YXZ'
    pilot.rotation.set(0.024 * Math.sin(t * 1.7), pi * 0.5 * side, 0.04 * Math.sin(t * 1.34))
    pilotTrail.position.set(pilot.position.x, -deckY, 19.5)
    pilotTrail.rotation.y = pilot.rotation.y
    pilotTrail.material.opacity = Math.sin(progress * pi)
    for (let i = 0; i < gulls.count; i++) {
      const a = i * 7.348 + t * (0.067 + i * 0.002)
      const r = (i % 5) * 12 + 12
      dummy.position.set(
        (i < 12 ? 174 : i < 22 ? -345 : 32) + r * Math.cos(a),
        24 + 9 * Math.sin(a * 2 + i) + i * 0.23,
        (i < 12 ? 284 : i < 22 ? 258 : 342) + r * Math.sin(a)
      )
      dummy.rotation.set(0, -a, 0.35 * Math.sin(t + i))
      dummy.scale.set(1.23, 1 + 0.31 * Math.sin(t * 7 + i), 1.12)
      dummy.updateMatrix()
      gulls.setMatrixAt(i, dummy.matrix)
    }
    gulls.instanceMatrix.needsUpdate = true
  }
  return { move, position: ship.position }
}
