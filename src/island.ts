import * as T from 'three'
import { drawTexture, Kit } from './kit'
import { elevation, random, tau, type MapData, type Point } from './model'

function trace(c: CanvasRenderingContext2D, p: Point[], close = false) {
  c.beginPath()
  c.moveTo(...p[0])
  for (let i = 1; i < p.length; i++) c.lineTo(...p[i])
  if (close) c.closePath()
}

export function drawMap(c: CanvasRenderingContext2D, map: MapData, winter = false, diagram = false) {
  const s = c.canvas.width
  c.clearRect(0, 0, s, s)
  c.save()
  c.scale(s / 2000, s / 2000)
  c.translate(1000, 1000)
  if (diagram) {
    c.fillStyle = '#99cad3'
    c.fillRect(-1000, -1000, 2000, 2000)
  }
  const fill = (polys: Point[][], color: string) => {
    c.fillStyle = color
    for (const p of polys) {
      trace(c, p, true)
      c.fill()
    }
  }
  fill(map.land, winter ? '#e9e8e4' : '#c9c3ae')
  const clip = new Path2D()
  for (const p of map.land) {
    clip.moveTo(...p[0])
    p.slice(1).forEach(([x, z]) => clip.lineTo(x, z))
    clip.closePath()
  }
  c.save()
  c.clip(clip)
  fill(map.parks, winter ? '#e6e7da' : '#83a05e')
  fill(map.paving, '#ded5be')
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (!diagram) {
    c.strokeStyle = '#00000024'
    c.lineWidth = 4
    for (const [, p] of map.buildings) {
      trace(c, p, true)
      c.stroke()
    }
    c.fillStyle = '#20380c40'
    for (const [x, z] of map.trees) {
      c.beginPath()
      c.arc(x, z, 3.8, 0, tau)
      c.fill()
    }
    const rnd = random(32)
    for (let i = 0; i < 60000; i++) {
      c.fillStyle = i % 2 ? '#0000000e' : '#ffffff20'
      c.fillRect(rnd() * 2000 - 1000, rnd() * 2000 - 1000, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  } else {
    fill(
      map.buildings.map((b) => b[1]),
      '#f2e9d8'
    )
    c.restore()
    c.save()
  }
  const roads = map.roads.filter(([k]) => k !== 4 || diagram).sort((a, b) => a[0] - b[0])
  for (const pass of [0, 1, 2])
    for (const [k, w, p] of roads) {
      if (pass === 2 && k < 2) continue
      trace(c, p)
      if (pass === 0) {
        c.strokeStyle = k === 0 ? '#948d69' : '#e3dacb'
        c.lineWidth = w + (k === 0 ? 0.6 : 3)
      } else if (pass === 1) {
        c.strokeStyle = diagram
          ? ['#42783a', '#768986', '#68827e', '#106559', '#e35a32'][k]
          : k === 0
            ? '#e4ceb1'
            : k === 1
              ? '#989589'
              : k === 2
                ? '#85847c'
                : '#696d6d'
        c.lineWidth = w
      } else {
        c.lineWidth = diagram ? 1.6 : 0.45
        c.strokeStyle = k > 2 ? '#f4cc78' : '#f4edda'
        c.setLineDash(k === 3 && w < 15 ? [4, 4] : [])
      }
      c.stroke()
      c.setLineDash([])
      if (pass === 2 && w >= 9 && !diagram) {
        const n = Math.round(w / 3.25)
        for (let i = 1; i < p.length; i++) {
          const [x, z] = p[i - 1],
            [u, v] = p[i],
            dist = Math.hypot(x - u, z - v)
          if (dist < 5) continue
          c.save()
          c.translate(x, z)
          c.rotate(Math.atan2(v - z, u - x))
          c.fillStyle = '#f3f0d7'
          for (let j = 1; j < n; j++)
            for (let a = 0; a < dist; a += 6) c.fillRect(a, -w / 2 + (j * w) / n, Math.min(3, dist - a), 0.3)
          if (dist > 60 && i === 1) for (let a = -w * 0.46; a < w * 0.46; a += 1.15) c.fillRect(4, a, 3.5, 0.57)
          c.restore()
        }
      }
    }
  c.restore()
  c.restore()
}

export function island(parent: T.Scene, map: MapData) {
  const kit = new Kit()
  const y = elevation(map.heights)
  // Exposed soil, a brass reveal and a dark plinth beneath the waterline.
  for (const [base, h, size, c] of [
    [-78, 14, 2002, 0x23323a],
    [-64, 2, 2003, 0xcc9a5f],
    [-62, 15, 2000, 0x584944],
    [-47, 19, 2000, 0x886047],
    [-28, 14, 2000, 0xb1875f],
    [-14, 13.8, 1999.8, 0x267c88]
  ]) {
    kit.box(0, base + h / 2, 0, size, h, size, c)
  }
  const paving = drawTexture(4096, 4096, (c) => drawMap(c, map))
  const terrain = new T.PlaneGeometry(2000, 2000, 200, 200).rotateX(-Math.PI / 2)
  const pos = terrain.getAttribute('position')
  map.heights.forEach((h, i) => pos.setY(i, h / 10))
  terrain.computeVertexNormals()
  const floor = new T.Mesh(terrain, new T.MeshStandardMaterial({ map: paving, alphaTest: 0.45, roughness: 1 }))
  floor.receiveShadow = true
  parent.add(floor)
  const walls: number[] = []
  for (const p of map.land)
    for (let j = 0; j < p.length; j++) {
      const a = p[j],
        b = p[(j + 1) % p.length]
      const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 8)
      const at = (i: number) => {
        const x = a[0] + ((b[0] - a[0]) * i) / n,
          z = a[1] + ((b[1] - a[1]) * i) / n
        return [x, y(x, z), z]
      }
      for (let i = 0; i < n; i++) {
        const a = at(i),
          b = at(i + 1),
          u = [a[0], -0.4, a[2]],
          v = [b[0], -0.4, b[2]]
        walls.push(...a, ...b, ...v, ...v, ...u, ...a)
      }
    }
  const sides = new T.BufferGeometry()
  sides.setAttribute('position', new T.Float32BufferAttribute(walls, 3))
  sides.computeVertexNormals()
  const cliff = new T.Mesh(sides, new T.MeshStandardMaterial({ color: 0x998370, side: T.DoubleSide }))
  cliff.receiveShadow = true
  parent.add(cliff)
  for (const p of map.coast)
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [u, v] = p[j]
      const d = Math.hypot(u - x, v - z)
      for (let i = 0; i < d; i += 7) {
        const f = (i + Math.min(7, d - i) * 0.5) / d,
          a = x + (u - x) * f,
          b = z + (v - z) * f
        kit.box(a, 2.15, b, 0.72, 5.1, Math.min(7, d - i) + 0.05, 0x958f7d, Math.atan2(u - x, v - z))
        kit.box(a, 4.6, b, 1.35, 0.35, Math.min(7, d - i) + 0.14, 0xe0dacb, Math.atan2(u - x, v - z))
        if (i % 14 === 0) {
          kit.box(a, 3.65, b, 1.39, 0.46, 2, 0x364149, Math.atan2(u - x, v - z))
          kit.cyl(a, 5, b, 0.28, 0.39, 0.43, 0xe78c32, 8)
        }
      }
    }
  kit.build(parent, false)
  const shadow = drawTexture(512, 512, (c) => {
    for (let i = 60; i >= 0; i--) {
      c.fillStyle = 'rgba(21,26,32,' + (0.002 + 0.032 * (1 - i / 60) ** 3) + ')'
      c.beginPath()
      c.roundRect(61 - i, 61 - i, 390 + 2 * i, 390 + 2 * i, i + 3)
      c.fill()
    }
  })
  const drop = new T.Mesh(
    new T.PlaneGeometry(2625, 2625),
    new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0.85, depthWrite: false })
  )
  drop.rotation.x = -Math.PI / 2
  drop.position.set(4, -79, 12)
  parent.add(drop)
  return (winter: boolean) => {
    drawMap(paving.image.getContext('2d')!, map, winter)
    paving.needsUpdate = true
  }
}
