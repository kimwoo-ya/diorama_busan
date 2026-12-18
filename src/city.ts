import * as T from 'three'
import { Kit, lamp, sign } from './kit'
import { elevation, random, tau, type MapData, type Point } from './model'

const facades = [
  0xe2d8c1, 0xc6d3cb, 0xb2a99b, 0xf2e6cd, 0xd1c8b9, 0xe9ceb0, 0xce8c6a, 0xd9deda, 0xbcb9ac, 0xf7f5e7, 0xe2bf8f
]
const roofs = [
  0xb5b9b8, 0xa9beb3, 0xbab7a7, 0xa29e90, 0x809b91, 0xcdc9b8, 0xf0e8d4, 0x94a6a4, 0xc27751, 0x549591, 0x5d87a0
]

export function city(scene: T.Scene, data: MapData) {
  const ground = elevation(data.heights),
    rng = random(777)
  const pick = (palette: number[]) => palette[Math.floor(rng() * palette.length)]
  const detail = new Kit(),
    trim = new Kit()
  const verts: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const vertex = (pt: Point, h: number, c: T.Color, u: number, v: number) => {
    verts.push(pt[0], h, pt[1])
    colors.push(c.r, c.g, c.b)
    uv.push(u, v)
  }
  const lights = { value: 0 },
    snow = { value: 0 }
  for (const [height, ring] of data.buildings) {
    const floors = Math.round(height / 3.3)
    const wall = new T.Color(height > 36 && rng() < 0.6 ? 0x95b2bb : pick(facades))
    const cap = new T.Color(height > 32 ? 0xcbd1cf : pick(roofs))
    const points = ring.map((p) => new T.Vector2(...p))
    if (!T.ShapeUtils.isClockWise(points)) {
      points.reverse()
      ring.reverse()
    }
    const heights = ring.map((p) => ground(...p))
    const floor = Math.min(...heights) - 0.55
    const h = Math.max(...heights) + height
    const base = verts.length / 3
    const center = points.reduce((s, p) => s.add(p), new T.Vector2()).divideScalar(points.length)
    const x = center.x,
      z = center.y
    for (const p of ring) vertex(p, h, cap, -1, -1)
    for (const tri of T.ShapeUtils.triangulateShape(points, [])) idx.push(base + tri[0], base + tri[2], base + tri[1])
    const style = height > 40 && rng() < 0.6 ? 3 : Math.floor(rng() * 3)
    const seed = 128 * style
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        b = ring[(j + 1) % ring.length]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1])
      const n = d < 1.65 ? 0 : Math.max(1, Math.round(d / (style === 3 ? 1.9 : 2.8)))
      const k = verts.length / 3
      const low = wall.clone().multiplyScalar(0.61)
      vertex(a, floor, low, seed, -(h - floor - height) / 3.25)
      vertex(b, floor, low, seed + n, -(h - floor - height) / 3.25)
      vertex(b, h, wall, seed + n, floors)
      vertex(a, h, wall, seed, floors)
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
      if (d > 3 && height > 9)
        trim.box(
          (a[0] + b[0]) / 2,
          h + 0.21,
          (a[1] + b[1]) / 2,
          d,
          0.48,
          0.29,
          0xe3ded3,
          Math.atan2(a[1] - b[1], b[0] - a[0])
        )
    }
    const axis = Math.atan2(ring[0][1] - ring[1][1], ring[1][0] - ring[0][0])
    const area = Math.abs(T.ShapeUtils.area(points))
    if (area > 50 && rng() < 0.88) {
      const box = Math.min(8, Math.sqrt(area) * 0.28),
        tall = height > 22 ? 3.3 : 2.2
      detail.box(x, h + tall / 2, z, box, tall, box * 0.77, wall, axis)
      detail.box(x, h + tall, z, box + 0.32, 0.3, box * 0.77 + 0.32, cap, axis)
      if (rng() < 0.37) detail.cyl(x, h + tall + 0.74, z, 0.71, 0.71, 1.48, rng() < 0.55 ? 0x65a0ac : 0xcaba9b, 8)
      if (area > 250)
        for (let j = -1; j <= 1; j++) {
          const dx = box * 0.8,
            dz = 1.55 * j
          const a = x + dx * Math.cos(axis) + dz * Math.sin(axis),
            b = z - dx * Math.sin(axis) + dz * Math.cos(axis)
          trim.box(a, h + 0.62, b, 1.7, 1.22, 1.22, 0xdadbd5, axis)
          trim.box(a, h + 1.24, b, 1.32, 0.09, 0.89, 0x74818a, axis)
        }
      if (height > 45) {
        detail.cyl(x, h + 6, z, 0.18, 0.08, 8, 0x85959c, 6)
        detail.orb(x, h + 10, z, 0.35, 0.35, 0.35, 0xff2b11, lamp)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lightsOn = lights
    shader.uniforms.snow = snow
    shader.vertexShader =
      'varying vec2 wallUV;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwallUV = uv;')
    shader.fragmentShader =
      'varying vec2 wallUV; uniform float lightsOn, snow;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    if (wallUV.x < 0.) {
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.97,.99,1.),snow*.87);
    } else {
      float style = floor(wallUV.x/128.);
      vec2 f = fract(wallUV);
      vec2 aa = clamp(fwidth(wallUV),vec2(.015),vec2(.65));
      vec2 pane = style>2.5?vec2(.45,.43):style>1.5?vec2(.44,.29):style>.5?vec2(.29,.26):vec2(.22,.32);
      if(wallUV.y<1.) pane = vec2(.43,.38);
      vec2 mask = 1.-smoothstep(pane-aa*.5,pane+aa*.5,abs(f-vec2(.5,.52)));
      float windowMask = mask.x*mask.y*step(.0,wallUV.y);
      float lit = fract(sin(dot(floor(wallUV),vec2(75.131,17.271)))*1078.754);
      vec3 glass = mix(vec3(.045,.081,.093),vec3(.24,.42,.51),lit*.6+step(2.5,style)*.27);
      diffuseColor.rgb *= .79+.21*smoothstep(0.,.08+aa.y,f.y);
      diffuseColor.rgb = mix(diffuseColor.rgb,glass,windowMask);
      totalEmissiveRadiance += lightsOn * windowMask * step(.53,lit) * mix(vec3(.95,.42,.09),vec3(1.,.87,.59),lit*lit);
    }`
      )
  }
  const mesh = new T.Mesh(geo, material)
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  // Street-front awnings in the commercial blocks.
  const signs = ['부산어묵', '남포서점', '광복사진관', '국밥', '다방', '부산상회', '꽃집', '분식']
  const colorset = [0xcc5636, 0x236763, 0xb89158, 0x354b60, 0xe78935]
  const front = new Kit()
  let count = 0
  for (const [, p] of data.buildings) {
    if (p[0][0] < -536 || p[0][0] > 98 || p[0][1] < -112 || p[0][1] > 216) continue
    for (let j = 0; j < p.length; j++) {
      const [a, b] = p[j],
        [x, z] = p[(j + 1) % p.length],
        d = Math.hypot(x - a, z - b)
      if (d < 5 || d > 50 || rng() < 0.47) continue
      const yaw = Math.atan2(b - z, x - a)
      const u = (a + x) / 2 + 0.45 * Math.sin(yaw),
        v = (b + z) / 2 + 0.45 * Math.cos(yaw)
      const y = ground(u, v) + 3.2
      const color = pick(colorset)
      front.box(u, y, v, d * 0.88, 0.25, 1.5, color, yaw, 0, 0.21)
      front.box(u, y + 0.7, v, d * 0.85, 1, 0.35, color, yaw)
      if (count < 28 && rng() < 0.09) {
        sign(
          scene,
          signs[count++ % signs.length],
          u + 0.19 * Math.sin(yaw),
          y + 0.7,
          v + 0.19 * Math.cos(yaw),
          Math.min(5, d * 0.77),
          0.92,
          yaw,
          'white'
        )
      }
    }
  }
  front.build(scene)
  detail.build(scene)
  return { lights, snow, trim: trim.build(scene, false) }
}

// A crown built from irregular clusters of leaf sprays, shared by the near trees.
function canopy(pine: boolean) {
  const rand = random(pine ? 582 : 863)
  const vertices: number[] = [],
    normals: number[] = [],
    colors: number[] = []
  const leaf = (x: number, y: number, z: number, size: number, light: number) => {
    const a = rand() * tau,
      s = Math.sin(a),
      c = Math.cos(a)
    const h = (pine ? 0.45 : 0.18) + rand() * 0.74
    const lean = 0.4 + rand() * 0.72
    const points = [
      [x - c * size * 0.51, y - size * 0.32, z + s * size * 0.51],
      [x + s * size * lean, y + h * size, z + c * size * lean],
      [x + c * size * 0.51, y - size * 0.32, z - s * size * 0.51],
      [x - s * size * 0.49, y - 0.38 * size, z - c * size * 0.49]
    ]
    const v = new T.Vector3(x + s * 0.48, y + 0.36, z + c * 0.48).normalize()
    for (const j of [0, 1, 2, 2, 1, 3, 3, 1, 0]) {
      vertices.push(...points[j])
      normals.push(v.x, v.y, v.z)
      const l = light * (j === 1 ? 1.5 : 0.68)
      colors.push(l, l, l)
    }
  }
  for (let i = 0; i < 48; i++) {
    const a = i * 2.39996,
      h = i / 24 - 1
    const r = (0.61 + 0.41 * rand()) * (pine ? 1 - (h + 1) * 0.38 : Math.sqrt(1 - h * h))
    const x = r * Math.cos(a),
      z = r * Math.sin(a)
    for (let j = 0; j < 13; j++) {
      const d = (rand() - 0.5) * 0.57,
        b = rand() * tau
      leaf(
        x + Math.sin(b) * d,
        h + (rand() - 0.5) * 0.48,
        z + Math.cos(b) * d,
        0.14 + rand() * 0.31,
        (0.71 + rand() * 0.62) * (0.92 + h * 0.36)
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return geo
}

export function forest(scene: T.Scene, data: MapData) {
  const rng = random(1854)
  const y = elevation(data.heights)
  type Grove = { kit: Kit; parts: { shape: T.BufferGeometry; type: number; shade: number }[] }
  const overview: Grove = { kit: new Kit(), parts: [] }
  const groves = new Map<string, Grove>()
  const crowns = new T.IcosahedronGeometry(1, 1)
  const seeds = new T.IcosahedronGeometry(1, 0)
  const foliage = new T.MeshStandardMaterial({ roughness: 1, flatShading: true })
  const leaves = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const canopies = [canopy(false), canopy(true)]
  function tree(x: number, z: number, r: number, kind: number) {
    const inPark = x > -280 && x < -17 && z > -400 && z < -60
    const cell = inPark ? 57 : 245
    const key = [cell, Math.floor(x / cell), Math.floor(z / cell)].join(',')
    if (!groves.has(key)) groves.set(key, { kit: new Kit(), parts: [] })
    const { kit, parts } = groves.get(key)!
    const h = y(x, z),
      tall = r * (kind === 2 ? 2.9 : 2.36)
    kit.cyl(x, h + tall * 0.35, z, r * 0.094, r * 0.055, tall * 0.88, 0x765338, 6)
    const t = h + tall * 0.76
    const shade = 0.76 + rng() * 0.4
    const tallScale = kind === 2 ? 1.52 : 1.09
    const core = inPark ? 0.94 : 1
    const rotation = rng() * tau
    overview.kit.part(seeds, x, t, z, r * 1.23, r * tallScale * 1.2, r * 1.23, 0xffffff, rotation, 0, 0, foliage)
    overview.parts.push({ shape: seeds, type: kind, shade })
    kit.part(crowns, x, t, z, r * core, r * tallScale * core, r * core, 0xffffff, rotation, 0, 0, foliage)
    parts.push({ shape: crowns, type: kind, shade })
    if (inPark) {
      const shape = canopies[Number(kind === 2)]
      kit.part(shape, x, t, z, r, r * tallScale, r, 0xffffff, rng() * tau, 0, 0, leaves)
      parts.push({ shape, type: kind, shade: shade * 1.31 })
      return
    }
    const count = r > 2.4 ? 8 : 4
    for (let j = 0; j < count; j++) {
      const a = (j * tau) / count
      const f = rng() * 0.3 + 0.48
      const dr = r * (0.45 + rng() * 0.32)
      kit.part(
        seeds,
        x + Math.cos(a) * r * f,
        t + r * (rng() * 1.3 - 0.45),
        z + r * f * Math.sin(a),
        dr,
        dr * (kind === 2 ? 1.73 : 1.12),
        dr,
        0xffffff,
        a,
        0,
        rng(),
        foliage
      )
      parts.push({ shape: seeds, type: kind, shade: shade * (0.85 + rng() * 0.41) })
    }
  }
  for (const [x, z] of data.trees) {
    if (z > -145 && z < -68 && Math.abs(x + 82) < 5) continue
    const blossom = Math.sin(x * 0.086) + Math.cos(z * 0.084) + rng() > 1.68
    tree(x, z, 2.1 + rng() * 3.4, blossom ? 0 : rng() < 0.4 ? 2 : 1)
  }
  for (const [k, w, p] of data.roads) {
    if (k !== 3) continue
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [u, v] = p[j],
        d = Math.hypot(u - x, v - z)
      for (let a = 9; a < d - 4; a += 13) {
        const m = (w * 0.5 + 1.2) * (rng() < 0.5 ? -1 : 1)
        const px = x + ((u - x) * a - (v - z) * m) / d,
          pz = z + ((v - z) * a + (u - x) * m) / d
        if (Math.abs(px - 165 - (pz - 235) * 0.28) < 18 && pz > 149 && pz < 485) continue
        if (Math.abs(px) < 997 && Math.abs(pz) < 997) tree(px, pz, 1.58 + rng() * 1.42, rng() < 0.17 ? 0 : 1)
      }
    }
  }
  const near = new T.Group()
  scene.add(near)
  const far = overview.kit.build(scene)
  const batches = [
    { group: far, parts: overview.parts },
    ...[...groves.values()].map((g) => ({ group: g.kit.build(near), parts: g.parts }))
  ]
  const palettes = [
    [0xffc3ca, 0x8cbb4b, 0x376d46],
    [0x55a751, 0x669437, 0x2b5e42],
    [0xeb6023, 0xd99a29, 0x606f39],
    [0xe5e8e9, 0xceccc0, 0x688681]
  ]
  function setSeason(season: number) {
    for (const { group, parts } of batches)
      group.children.forEach((child) => {
        const mesh = child as T.InstancedMesh
        if (mesh.material !== foliage && mesh.material !== leaves) return
        let i = 0
        for (const p of parts)
          if (p.shape === mesh.geometry) {
            const col = new T.Color(palettes[season][p.type])
            mesh.setColorAt(i++, col.multiplyScalar(p.shade))
          }
        mesh.instanceColor!.needsUpdate = true
      })
  }
  return { setSeason, near, far }
}
