import * as T from 'three'
import { Kit } from './kit'
import {
  bridgePosition,
  deckHeight,
  deckY,
  driveLane,
  elevation,
  mix,
  pi,
  random,
  smooth,
  type MapData,
  type Point
} from './model'

const glass = 0x253841,
  black = 0x1b2226,
  white = 0xfffbec
function vehicle(paint: number, bus = false) {
  const k = new Kit()
  const w = bus ? 2.38 : 1.77,
    l = bus ? 10 : 4.52
  k.box(0, 0.013, 0, w, 0.025, l - 0.24, 0x444248)
  k.box(0, bus ? 0.92 : 0.68, 0, w, bus ? 1.25 : 0.72, l, paint)
  k.box(0, 0.41, 0, w + 0.01, 0.14, l + 0.07, black)
  if (bus) {
    k.box(0, 2, 0, w * 0.99, 1.28, l - 0.1, glass)
    k.box(0, 2.81, 0, w, 0.4, l, paint)
    k.box(0, 3.05, -1.8, 1.66, 0.27, 3.21, white)
    for (let j = -4; j <= 4; j++) k.box(0, 2, j * 1.13, w + 0.01, 1.47, 0.081, 0xd8d9c2)
  } else {
    k.box(0, 1.19, -0.22, 1.65, 0.55, 2.77, glass)
    k.box(0, 1.48, -0.23, 1.61, 0.14, 2.19, paint)
    for (const s of [-1, 1]) {
      k.box(0, 1.22, s * 1.38 - 0.22, 1.57, 0.72, 0.1, glass, 0, 0, -s * 0.7)
      k.box(s * 0.82, 1.17, -0.32, 0.064, 0.64, 0.096, paint)
      k.box(s * 0.99, 1.11, 0.99, 0.23, 0.16, 0.15, paint)
    }
    if (paint === 0xffb236) k.box(0, 1.66, 0, 0.54, 0.22, 0.3, white)
  }
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      const tire = bus ? 0.47 : 0.327
      k.part(wheel, (s * w) / 2, tire, j * l * 0.323, tire, 0.31, tire, black, 0, pi / 2)
      k.part(wheel, s * (w / 2 + 0.118), tire, j * l * 0.323, tire * 0.52, 0.105, tire * 0.52, 0x999e9f, 0, pi / 2)
    }
    k.box(s * w * 0.34, 0.73, l * 0.5, w * 0.21, 0.17, 0.053, 0xfff6b6)
    k.box(s * w * 0.34, 0.79, -l * 0.5, w * 0.24, 0.2, 0.053, 0xcf3a22)
  }
  return k.geometry()
}

function along(points: Point[]) {
  const dist = [0]
  for (let j = 1; j < points.length; j++)
    dist.push(dist[j - 1] + Math.hypot(points[j][0] - points[j - 1][0], points[j][1] - points[j - 1][1]))
  const length = dist[dist.length - 1]
  return {
    length,
    at(d: number, offset: number) {
      const j = dist.findIndex((v) => v > d % length)
      const a = points[j - 1],
        b = points[j]
      const f = ((d % length) - dist[j - 1]) / (dist[j] - dist[j - 1])
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1])
      return { x: mix(a[0], b[0], f) + offset * Math.cos(yaw), z: mix(a[1], b[1], f) - offset * Math.sin(yaw), yaw }
    }
  }
}

const wheel = new T.CylinderGeometry(1, 1, 1, 8)
const material = new T.MeshStandardMaterial({ vertexColors: true })
function instances(parent: T.Object3D, shape: T.BufferGeometry, n: number) {
  const mesh = new T.InstancedMesh(shape, material, n)
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  return mesh
}

export function traffic(scene: T.Scene, bridge: T.Group, map: MapData) {
  const rng = random(625),
    ground = elevation(map.heights)
  const dummy = new T.Object3D()
  const colors = [white, 0xbdbfc3, 0x46545a, 0xffb236, 0x326b93, 0x992e29, 0x3094c6, 0x60a446]
  const models = colors.map((c, i) => vehicle(c, i > 5))
  const cars = models.map((shape) => instances(scene, shape, 240))
  const crossing = models.map((shape) => instances(bridge, shape, 28))
  const streets = map.traffic.flatMap(([id, oneway]) => {
    const [, w, p] = map.roads[id]
    return (oneway ? [1] : [1, -1]).map((sign) => {
      const track = along(sign === 1 ? p : p.slice().reverse())
      return {
        track,
        speed: 8 + rng() * 4,
        vehicles: Array.from({ length: Math.ceil(track.length / 49) }, (_, i) => ({
          d: i * 49 + rng() * 12,
          side: oneway ? (rng() > 0.5 ? 1 : -1) * w * 0.21 : -w * 0.24,
          color: i % 10 === 4 ? 6 + (i % 2) : Math.floor(rng() * 6)
        }))
      }
    })
  })
  const lanes = [-1, 1].flatMap((dir) =>
    [0, 1, 2].map((lane) => ({
      dir,
      x: -dir * (1.57 + lane * 3.12),
      speed: 13.1 - lane * 0.47,
      cars: Array.from({ length: 4 }, (_, i) => i * 72 + rng() * 24),
      kind: Array.from({ length: 4 }, (_, i) => (i === 1 && lane === 2 ? 6 : Math.floor(rng() * 6)))
    }))
  )
  const walkers = pedestrians(scene, map)
  const shops = along(map.street)
  const put = (mesh: T.InstancedMesh, x: number, y: number, z: number, yaw: number, pitch: number) => {
    dummy.position.set(x, y, z)
    dummy.rotation.set(pitch, yaw, 0, 'YXZ')
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count++, dummy.matrix)
  }
  return (time: number, dt: number, t: number, span: number) => {
    for (const mesh of [...cars, ...crossing]) mesh.count = 0
    for (const { track, speed, vehicles } of streets)
      for (const { d, side, color } of vehicles) {
        const { x, z, yaw } = track.at(d + time * speed, side)
        if (Math.abs(x) > 994 || Math.abs(z) > 994) continue
        const h = ground(x, z)
        const slope = (ground(x + Math.sin(yaw) * 2, z + Math.cos(yaw) * 2) - h) / 2
        put(cars[color], x, h + 0.06, z, yaw, -Math.atan(slope))
      }
    for (let i = 0; i < 6; i++) {
      const { x, z, yaw } = shops.at((i * shops.length) / 6 + time * 4.81, 0)
      const pitch = Math.atan((ground(x, z) - ground(x + Math.sin(yaw) * 2, z + Math.cos(yaw) * 2)) / 2)
      put(cars[i], x, ground(x, z) + 0.08, z, yaw, pitch)
    }
    const { stop } = bridgePosition(t)
    for (const lane of lanes) {
      const { dir, x } = lane
      lane.cars = driveLane(lane.cars, dt * lane.speed, stop, dir > 0 ? 40 : 184)
      lane.cars.forEach((d, i) => {
        const z = dir > 0 ? d - 55 : 233 - d
        const pitch = Math.atan((deckHeight(z - 1) - deckHeight(z + 1)) * 0.5) * dir
        put(crossing[lane.kind[i]], x, deckHeight(z) - deckY + 0.09, z, dir > 0 ? 0 : pi, pitch)
      })
    }
    for (const mesh of [...cars, ...crossing]) mesh.instanceMatrix.needsUpdate = true
    walkers(time, span < 700)
  }
}

function pedestrians(scene: T.Scene, map: MapData) {
  const rng = random(193)
  const ground = elevation(map.heights)
  const palette = [0x4e716f, 0xd96345, 0xf5efe3, 0x355087, 0xfbb141]
  const people = palette.map((c) => {
    const k = new Kit()
    k.cyl(0, 1, 0, 0.24, 0.2, 0.71, c, 6)
    k.orb(0, 1.57, 0, 0.195, 0.23, 0.19, 0xe5b08a)
    k.orb(0, 1.71, 0, 0.216, 0.121, 0.224, black)
    for (const s of [-1, 1]) {
      k.bar([s * 0.1, 0.7, 0], [s * 0.12, 0.05, s * 0.18], 0.132, glass)
      k.bar([s * 0.21, 1.31, 0], [s * 0.28, 0.83, -s * 0.18], 0.095, c)
    }
    return instances(scene, k.geometry(), 260)
  })
  const promenades = [
    [
      [-193, -310],
      [-166, -266],
      [-155, -245],
      [-159, -237],
      [-158, -226],
      [-146, -219],
      [-138, -206]
    ],
    [
      [-170, -224],
      [-180, -248],
      [-183, -260]
    ],
    [
      [-417, 223],
      [-334, 204],
      [-276, 202]
    ],
    [
      [-355, 229],
      [-307, 216],
      [-182, 201]
    ],
    [
      [42, 229],
      [67, 242],
      [101, 246],
      [136, 233]
    ],
    [
      [-112, -201],
      [-124, -205],
      [-137, -198]
    ],
    map.street,
    map.street
  ] as Point[][]
  const routes = promenades.map((p, i) => ({
    line: along(p),
    park: i < 2 || i === 5,
    street: i >= 6,
    people: Array.from({ length: i === 4 ? 67 : i >= 6 ? 78 : 34 }, () => ({
      color: Math.floor(rng() * 5),
      start: rng(),
      speed: rng() > 0.45 ? 0.67 + rng() * 0.6 : 0,
      offset: i >= 6 ? (i === 6 ? 1 : -1) * (4 + rng() * 1.7) : (rng() - 0.5) * (i === 4 ? 8 : 3.9)
    }))
  }))
  const obj = new T.Object3D()
  return (t: number, visible: boolean) => {
    people.forEach((m) => {
      m.visible = visible
      m.count = 0
    })
    if (!visible) return
    for (const r of routes)
      for (const p of r.people) {
        const f = (p.start * 2 + (t * p.speed) / r.line.length) % 2
        const { x, z, yaw } = r.line.at(r.line.length * (1 - Math.abs(1 - f)), p.offset)
        const a = (x + 198) * 0.49 + (z + 321) * 0.872
        const y = r.street
          ? ground(x, z) + 0.2
          : !r.park
            ? 4.62
            : a < 21
              ? 65.14
              : a < 55
                ? 65.5 - 12 * smooth((a - 20) / 35)
                : a < 124
                  ? 53.24
                  : a < 138
                    ? 53.51 - 5 * smooth((a - 124) / 14)
                    : 48.26
        obj.position.set(x, y + p.speed * Math.abs(Math.sin(t * 4 + p.start * 7)) * 0.066, z)
        obj.rotation.y = yaw + (f > 1 ? pi : 0)
        obj.updateMatrix()
        const m = people[p.color]
        m.setMatrixAt(m.count++, obj.matrix)
      }
    people.forEach((m) => (m.instanceMatrix.needsUpdate = true))
  }
}
