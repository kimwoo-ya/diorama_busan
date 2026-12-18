import * as T from 'three'
import { bridgeYaw, deckY, leafLength, elevation, random, type MapData } from './model'

export function harborLights(scene: T.Scene, map: MapData) {
  const rng = random(4001)
  const y = elevation(map.heights)
  const pos: number[] = [],
    tint: number[] = [],
    radius: number[] = []
  const light = (x: number, h: number, z: number, c: number, size: number) => {
    pos.push(x, h, z)
    const color = new T.Color(c)
    tint.push(color.r, color.g, color.b)
    radius.push(size)
  }
  const warm = 0xffb152,
    ice = 0x7edbff,
    pearl = 0xffede0
  for (const [kind, width, p] of map.roads) {
    if (kind < 2 || kind === 4) continue
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [u, v] = p[j],
        d = Math.hypot(u - x, v - z)
      for (let i = 5; i < d; i += 16) {
        const w = (rng() < 0.5 ? -1 : 1) * width * 0.42
        const a = x + ((u - x) * i - (v - z) * w) / d,
          b = z + ((v - z) * i + (u - x) * w) / d
        light(a, y(a, b) + 5, b, rng() < 0.86 ? warm : pearl, 10)
      }
    }
  }
  for (const p of map.coast)
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [u, v] = p[j],
        d = Math.hypot(u - x, v - z)
      for (let i = 6; i < d; i += 16) light(x + ((u - x) * i) / d, 6.22, z + ((v - z) * i) / d, pearl, 10)
    }
  for (const s of [-1, 1]) {
    for (let t = leafLength + 0.4; t < 193; t += 3.91) {
      const a = bridgeYaw
      light(
        165.1 + Math.sin(a) * t + 12.62 * s * Math.cos(a),
        deckY - 0.2,
        234.9 + Math.cos(a) * t - 12.62 * s * Math.sin(a),
        0xff7143,
        5.7
      )
    }
    for (let t = 38; t <= 210; t += 5.375) {
      const a = 0.431
      light(
        336.5 + Math.sin(a) * t + 9.78 * s * Math.cos(a),
        23 + 33 * (1 - ((t - 124) / 86) ** 2),
        106 + Math.cos(a) * t - 9.78 * s * Math.sin(a),
        ice,
        8.3
      )
    }
    for (let i = 0; i < 13; i++)
      light(
        -198 + Math.sin(0.51225) * (22 + 2.61 * i) + s * 9.67,
        65.3 - (12 * i) / 12,
        -321 + Math.cos(0.51225) * (22 + 2.61 * i) - s * 5.42,
        warm,
        4.26
      )
    for (let i = 0; i < 17; i++) light(-346 + (8 * i - 64) * 0.986, 8.8, 198 - (8 * i - 64) * 0.163 + 12.45, ice, 9)
  }
  for (const pt of map.trees) if (rng() < 0.14) light(pt[0], y(...pt) + 4.3, pt[1], warm, 7)
  for (const [h, p] of map.buildings) {
    if (h < 33 || rng() > 0.68) continue
    light(p[0][0], y(...p[0]) + h + 1, p[0][1], rng() > 0.33 ? 0xff6431 : ice, 5)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('tint', new T.Float32BufferAttribute(tint, 3))
  geo.setAttribute('radius', new T.Float32BufferAttribute(radius, 1))
  const glow = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { glow, pixels: { value: 1 } },
    vertexShader: `
      attribute vec3 tint; attribute float radius;
      uniform float pixels;
      varying vec3 hue;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        hue=tint;
        gl_PointSize=clamp(radius*pixels*projectionMatrix[1].y*.62,4.,64.);
      }
    `,
    fragmentShader: `
      varying vec3 hue;
      uniform float glow;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float r=dot(p,p);
        gl_FragColor=vec4(hue,glow*(exp(-r*34.)*.4+exp(-r*470.)*1.3));
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending
  })
  const points = new T.Points(geo, material)
  points.onBeforeRender = (r) => (material.uniforms.pixels.value = r.domElement.height)
  scene.add(points)
  return (darkness: number) => {
    points.visible = darkness > 0.01
    glow.value = darkness
  }
}
