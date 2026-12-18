import * as T from 'three'

const cube = new T.BoxGeometry()
const ball = new T.IcosahedronGeometry(1, 1)
const cylinders = new Map<string, T.CylinderGeometry>()
const flat = new T.MeshStandardMaterial({ roughness: 0.81 })
export const darkness = { value: 0 }
flat.onBeforeCompile = (shader) => {
  shader.uniforms.night = darkness
  shader.vertexShader =
    'varying vec3 atWorld;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    atWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  `
    )
  shader.fragmentShader =
    'varying vec3 atWorld; uniform float night;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
    #include <color_fragment>
    if(night>.0) {
      vec3 p=atWorld;
      vec3 light=vec3(0.);
      if(distance(p.xz,vec2(-198.,-321.))<36. && p.y>66.) {
        light=vec3(1.,.45,.15)*.75;
        if(p.y>82.)light=mix(vec3(.12,.73,1.),vec3(.6,.26,1.),smoothstep(92.,162.,p.y));
        if(p.y>168.)light=vec3(1.,.72,.41);
        if(p.y>173. && p.y<178.7)totalEmissiveRadiance+=night*vec3(.84,.45,.12);
      }
      if(p.x>122. && p.x<313. && p.z>-72. && p.z<197. && p.y>8.) {
        light=vec3(.32,.22,.14);
        if(fract((p.y-4.5)/4.23)<.17)light=vec3(.94,.48,.22);
      }
      if(p.x>138. && p.x<258. && p.z>218. && p.z<415. && p.y>6.)
        light=vec3(1.,.45,.28)*smoothstep(.22,.61,diffuseColor.r);
      if(p.x>315. && p.z>87. && p.z<370. && p.y>18.)light=vec3(.16,.56,1.)*.62;
      if(p.x< -269. && p.x> -425. && p.z>160. && p.z<227.)light=vec3(.29,.67,.92)*.8;
      totalEmissiveRadiance+=light*diffuseColor.rgb*night;
    }
    `
    )
}
export const lamp = new T.MeshBasicMaterial({ color: 0xfff3c3 })
const up = new T.Vector3(0, 1, 0)
const temp = new T.Object3D()

// Batch the same parts together, including the variations in colour.
export class Kit {
  private batches = new Map<T.BufferGeometry, Map<T.Material, { matrix: T.Matrix4; color: T.Color }[]>>()
  add(shape: T.BufferGeometry, c: T.ColorRepresentation, mat: T.Material = flat) {
    if (!this.batches.has(shape)) this.batches.set(shape, new Map())
    const materials = this.batches.get(shape)!
    if (!materials.has(mat)) materials.set(mat, [])
    temp.updateMatrix()
    materials.get(mat)!.push({ matrix: temp.matrix.clone(), color: new T.Color(c) })
  }
  part(
    shape: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: T.ColorRepresentation,
    yaw = 0,
    roll = 0,
    pitch = 0,
    mat?: T.Material
  ) {
    temp.position.set(x, y, z)
    temp.rotation.set(pitch, yaw, roll, 'YXZ')
    temp.scale.set(w, h, d)
    this.add(shape, color, mat)
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: T.ColorRepresentation,
    yaw = 0,
    roll = 0,
    pitch = 0,
    mat?: T.Material
  ) {
    this.part(cube, x, y, z, w, h, d, color, yaw, roll, pitch, mat)
  }
  orb(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: T.ColorRepresentation,
    mat?: T.Material
  ) {
    this.part(ball, x, y, z, w, h, d, color, 0, 0, 0, mat)
  }
  cyl(
    x: number,
    y: number,
    z: number,
    rb: number,
    rt: number,
    h: number,
    color: T.ColorRepresentation,
    n = 16,
    yaw = 0,
    mat?: T.Material
  ) {
    const key = n + ':' + (rt / rb).toFixed(3)
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(rt / rb, 1, 1, n))
    this.part(cylinders.get(key)!, x, y, z, rb, h, rb, color, yaw, 0, 0, mat)
  }
  bar(a: number[], b: number[], width: number, c: T.ColorRepresentation, depth = width) {
    const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    temp.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    temp.scale.set(width, v.length(), depth)
    temp.quaternion.setFromUnitVectors(up, v.normalize())
    this.add(cube, c)
  }
  // One draw per moving fleet, including the coloured parts of each vehicle.
  geometry() {
    const geo = new T.BufferGeometry()
    const positions: number[] = [],
      colors: number[] = [],
      indices: number[] = []
    const v = new T.Vector3()
    for (const [shape, materials] of this.batches)
      for (const pieces of materials.values()) {
        const points = shape.getAttribute('position')
        for (const { matrix, color } of pieces) {
          const base = positions.length / 3
          for (let i = 0; i < points.count; i++) {
            v.fromBufferAttribute(points, i).applyMatrix4(matrix)
            positions.push(v.x, v.y, v.z)
            colors.push(color.r, color.g, color.b)
          }
          if (shape.index) for (const i of shape.index.array) indices.push(base + i)
          else for (let i = 0; i < points.count; i++) indices.push(i + base)
        }
      }
    geo.setIndex(indices)
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }
  build(parent: T.Object3D, shadow = true) {
    const group = new T.Group()
    for (const [geo, materials] of this.batches)
      for (const [material, parts] of materials) {
        const mesh = new T.InstancedMesh(geo, material, parts.length)
        parts.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix)
          mesh.setColorAt(i, color)
        })
        mesh.castShadow = shadow && material !== lamp
        mesh.receiveShadow = true
        group.add(mesh)
      }
    this.batches.clear()
    parent.add(group)
    return group
  }
}

export function drawTexture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function sign(
  parent: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
  color: string,
  background?: string
) {
  const map = drawTexture(512, 128, (c) => {
    if (background) {
      c.fillStyle = background
      c.fillRect(0, 0, 512, 128)
    }
    c.fillStyle = color
    c.font = 'bold 92px "Apple SD Gothic Neo", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, 256, 70, 476)
  })
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  )
  mesh.rotation.y = yaw
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

export function surface(parent: T.Object3D, rows: number[][][], color: number, roughness = 0.8) {
  const geo = new T.BufferGeometry()
  const indices: number[] = []
  const width = rows[0].length
  for (let y = 1; y < rows.length; y++)
    for (let x = 1; x < width; x++) {
      const i = y * width + x
      indices.push(i - width - 1, i - width, i, i - width - 1, i, i - 1)
    }
  geo.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide }))
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
