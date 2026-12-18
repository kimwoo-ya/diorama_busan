import * as T from 'three'
import { drawTexture } from './kit'
import type { MapData } from './model'

export function water(scene: T.Scene, data: MapData) {
  const shallows = drawTexture(1024, 1024, (c) => {
    c.fillStyle = 'black'
    c.fillRect(0, 0, 1024, 1024)
    c.translate(512, 512)
    c.scale(0.512, 0.512)
    c.strokeStyle = 'white'
    c.lineJoin = 'round'
    for (const path of data.coast) {
      c.beginPath()
      c.moveTo(...path[0])
      path.slice(1).forEach(([x, z]) => c.lineTo(x, z))
      for (let i = 90; i > 0; i -= 4) {
        c.lineWidth = i
        c.globalAlpha = i < 5 ? 0.56 : 0.059
        c.stroke()
      }
    }
  })
  const mirror = new T.OrthographicCamera()
  const reflection = new T.WebGLRenderTarget(896, 624)
  const clock = { value: 0 },
    matrix = { value: new T.Matrix4() },
    daylight = { value: 1 }
  const waterMaterial = new T.MeshStandardMaterial({ roughness: 0.37, color: 0x128c9a })
  waterMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      clock,
      daylight,
      mirrorMatrix: matrix,
      reflection: { value: reflection.texture },
      shore: { value: shallows }
    })
    shader.vertexShader =
      'varying vec2 sea; varying vec4 mirrorUV; uniform mat4 mirrorMatrix;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      sea = position.xz;
      mirrorUV = mirrorMatrix * vec4(position,1.);
      `
      )
    shader.fragmentShader =
      `
    varying vec2 sea;
    varying vec4 mirrorUV;
    uniform sampler2D reflection, shore;
    uniform float clock, daylight;
    float hash(vec2 p){
      vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
      a += dot(a, a.yzx + 33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec2 flow = vec2(clock*.51,-clock*.23);
      vec2 ocean = sea*vec2(.148,.57);
      float bank = texture2D(shore,sea*vec2(.0005,-.0005)+.5).r;
      float n = noise(ocean + flow);
      float ripple = noise(ocean*1.86 + n - flow*1.48);
      float fine = noise(ocean*4.22 + flow*1.8);
      float swell = noise(sea*.014+flow*.054);
      float r = .48*n+.36*ripple+.16*fine;
      float glow = smoothstep(.69,.89,r);
      diffuseColor.rgb = mix(vec3(.012,.172,.224),vec3(.035,.393,.421),.15+swell*.55+bank*.86);
      diffuseColor.rgb += vec3(.028,.082,.093)*(r-.38)+vec3(.18,.2,.17)*bank*bank;
      `
        )
        .replace(
          '#include <opaque_fragment>',
          `
      vec2 coord = mirrorUV.xy*.5+.5+vec2((ripple-.5)*.007,(r-.5)*.045);
      vec4 reflected = texture2D(reflection,coord);
      outgoingLight=mix(outgoingLight,reflected.rgb,reflected.a*.34);
      outgoingLight+=vec3(.7,.9,1.)*(.16+.84*daylight)*(.4*glow*glow+.04*smoothstep(.57,.76,n));
      #include <opaque_fragment>
      `
        )
  }
  const surface = new T.Mesh(new T.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2), waterMaterial)
  surface.receiveShadow = true
  scene.add(surface)
  const above = new T.Plane(new T.Vector3(0, 1, 0), -0.1)
  function reflect(renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
    mirror.copy(camera)
    mirror.position.y *= -1
    mirror.up.set(0, -1, 0)
    const v = camera.getWorldDirection(new T.Vector3())
    v.y *= -1
    mirror.lookAt(v.add(mirror.position))
    mirror.updateMatrixWorld()
    matrix.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    const clip = renderer.clippingPlanes
    renderer.clippingPlanes = [above]
    surface.visible = false
    renderer.setRenderTarget(reflection)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    surface.visible = true
    renderer.clippingPlanes = clip
  }
  return { clock, daylight, reflect }
}
