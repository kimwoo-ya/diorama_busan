import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { island } from './island'
import { city, forest } from './city'
import { water } from './water'
import { park } from './park'
import { bridges } from './bridge'
import { harbor } from './harbor'
import { harborLights } from './lights'
import { gwangbok } from './street'
import { darkness } from './kit'
import { ships } from './ships'
import { traffic } from './traffic'
import { information, places, streetMap } from './guide'
import { clamp, pi, mix, smooth, sunPosition, type MapData } from './model'

const $ = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector)!
const icons: Record<string, string> = {
  plus: 'M5 12H19M12 5V19',
  minus: 'M5 12H19',
  info: 'M10.8 11H12V17M12 7V7.5M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z',
  fit: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
  walk: 'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5 12L7 8 12 7 16 12 20 12M12 7L10 14 15 17 16 22M10 14L8 18 4 21',
  bridge: 'M2 15H12L17 8M17 15H22M5 18V9M5 10Q8 13 11 13M19 11V18M2 21Q4 19 7 21T12 21T17 21T22 21',
  map: 'M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21',
  close: 'M5 5L19 19M5 19L19 5',
  camera: 'M3 7H7L9 4H15L17 7H21Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 3 7ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  play: 'M7 4V20L20 12Z',
  pause: 'M6 5H9V19H6ZM15 5H18V19H15Z'
}
function icon(el: HTMLElement, key: string) {
  const solid = ['pause', 'play'].includes(key)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML =
    '<path fill="' +
    (solid ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="' +
    icons[key] +
    '"/>'
  el.querySelector('svg')?.remove()
  el.prepend(svg)
}
document.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => icon(el, el.dataset.icon!))
document.querySelectorAll<HTMLElement>('button[aria-label]').forEach((el) => (el.title = el.ariaLabel!))

async function run() {
  const dataURL = $<HTMLLinkElement>('link[rel=alternate]').href
  const response = await fetch(dataURL)
  if (!response.ok) throw Error('지도 데이터를 불러올 수 없습니다.')
  const data: MapData = await response.json()
  const canvas = $<HTMLCanvasElement>('#scene')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 13000)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.14
  controls.screenSpacePanning = false
  controls.minPolarAngle = 0.0001
  controls.maxPolarAngle = 1.35
  controls.zoomToCursor = true
  const sun = new T.DirectionalLight(0xfff0d7, 2.4)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(innerWidth < 760 ? 2048 : 4096)
  sun.shadow.bias = -0.00009
  sun.shadow.normalBias = 0.28
  sun.shadow.radius = 2
  const sky = new T.HemisphereLight(0xeaf6ff, 0xffdece, 1.7)
  scene.add(sky, sun, sun.target)
  const winter = island(scene, data)
  const sea = water(scene, data)
  const blocks = city(scene, data)
  const street = gwangbok(scene, data)
  const trees = forest(scene, data)
  const flowerClock = park(scene)
  const crossing = bridges(scene)
  harbor(scene)
  const fleet = ships(scene, crossing.group)
  const moveTraffic = traffic(scene, crossing.group, data)
  const illuminate = harborLights(scene, data)
  let show = 32,
    returning = false,
    following = false

  let season = 0,
    minutes = 840,
    daylight = 1
  let moving = true,
    lapse = false,
    speed = 1,
    period = 120,
    seconds = 0
  let dirty = true,
    span = 1,
    baseSpan = 1
  let mapScene: T.Scene | undefined,
    inMap = false
  const fog = new T.Fog(0xdce5e6, 5350, 6340)
  scene.fog = fog
  const daylightDir = new T.Vector3()
  const gradientColors = [new T.Color(), new T.Color()]
  const canvasBackground = $('main')
  const solar = $<HTMLInputElement>('#time')
  function light() {
    const hour = minutes / 60
    flowerClock(minutes)
    const { up: alt, east, south } = sunPosition(minutes, season)
    daylight = smooth((alt + 0.13) / 0.39)
    const warm = smooth((alt + 0.13) / 0.18) * (1 - smooth((alt - 0.065) / 0.37))
    const night = alt < -0.05
    gradientColors[0].set(0x0f1a2d).lerp(new T.Color(0xd4e2e4), daylight).lerp(new T.Color(0xe2ad94), warm)
    gradientColors[1].set(0x273850).lerp(new T.Color(0xf4eee6), daylight).lerp(new T.Color(0xffdeb0), warm)
    canvasBackground.style.background =
      'linear-gradient(160deg,#' + gradientColors[0].getHexString() + ',#' + gradientColors[1].getHexString() + ')'
    fog.color
      .set(0x172337)
      .lerp(new T.Color(0xe1e7e7), daylight)
      .lerp(new T.Color(0xefbb93), warm * 0.73)
    daylightDir
      .set(east, Math.max(0.15, alt), south)
      .lerp(new T.Vector3(-0.6, 0.85, 0.22), 1 - smooth((alt + 0.18) / 0.18))
      .normalize()
    sun.color.set(0x8ea5ff).lerp(new T.Color(0xfff3dd), daylight).lerp(new T.Color(0xff9d55), warm)
    sun.intensity = 0.51 + daylight * 2.22
    sky.intensity = 0.64 + daylight * 0.91
    sky.color.set(0x6286c3).lerp(new T.Color(0xecf6ff), daylight)
    sky.groundColor.set(0x28304b).lerp(new T.Color(0xf5dfcb), daylight)
    darkness.value = 1 - daylight
    illuminate(darkness.value)
    blocks.lights.value = darkness.value * 0.74
    sea.daylight.value = daylight
    document.body.classList.toggle('night', night)
    $('#hour').textContent =
      String(Math.floor(hour)).padStart(2, '0') + ':' + String(Math.floor(minutes % 60)).padStart(2, '0')
    solar.value = String(Math.floor(minutes))
    solar.setAttribute('aria-valuetext', $('#hour').textContent!)
    dirty = true
  }
  function shade() {
    const size = span < 580 ? Math.max(190, span * 1.5) : 1610
    const target = size < 1610 ? controls.target : new T.Vector3()
    sun.target.position.copy(target)
    sun.position.copy(daylightDir).multiplyScalar(3000).add(target)
    Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 400, far: 5600 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = size < 400 ? 0.05 : 0.3
    sun.shadow.bias = size < 400 ? -0.000008 : -0.00006
    renderer.shadowMap.needsUpdate = true
  }
  function resize() {
    const aspect = innerWidth / innerHeight
    baseSpan = Math.max(innerHeight < 590 ? 2250 : 1990, 3010 / aspect)
    if (innerWidth < 620 && aspect < 1) baseSpan = 2950 / aspect
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45))
    renderer.setSize(innerWidth, innerHeight, false)
    Object.assign(camera, {
      left: (-baseSpan * aspect) / 2,
      right: (baseSpan * aspect) / 2,
      top: baseSpan / 2,
      bottom: -baseSpan / 2
    })
    controls.minZoom = 0.68
    controls.maxZoom = baseSpan / 18
    camera.updateProjectionMatrix()
    hud()
    dirty = true
  }
  function pose(x: number, y: number, z: number, width: number, angle: number, altitude: number) {
    controls.target.set(x, y, z)
    camera.position.setFromSphericalCoords(5200, pi / 2 - altitude, angle).add(controls.target)
    camera.zoom = width ? baseSpan / width : 1
    camera.updateProjectionMatrix()
    controls.update()
  }
  function hud() {
    span = baseSpan / camera.zoom
    blocks.trim.visible = span < 760
    street.visible = span < 700
    trees.near.visible = span < 920
    trees.far.visible = !trees.near.visible
    document.body.classList.toggle('detail', camera.zoom > 1.12)
    fog.near = 5200 + Math.max(35, 0.35 * span)
    fog.far = fog.near + Math.max(460, 2 * span)
    $('#north svg').style.transform = 'rotate(' + controls.getAzimuthalAngle() + 'rad)'
    const dist = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((v) => (v * innerHeight) / span >= 42) ?? 1000
    $('.scale span').textContent = dist + ' m'
    $('.scale div').style.width = (dist * innerHeight) / span + 'px'
  }
  window.addEventListener('resize', resize)
  controls.addEventListener('change', () => {
    hud()
    dirty = true
  })
  $('#plus').onclick = () => {
    controls.dollyIn(1 / 1.5)
    controls.update()
  }
  $('#minus').onclick = () => {
    controls.dollyOut(1 / 1.5)
    controls.update()
  }
  type Pose = [number, number, number, number, number, number]
  const views: Record<string, Pose> = {
    all: [0, -17, 0, 0, -0.53, 0.566],
    park: [-163, 95, -251, 252, -0.25, 0.45],
    tower: [-198, 171, -321, 46, -2.97, 0.692],
    plaza: [-142, 57, -220, 107, 0.94, 0.64],
    bell: [-110, 54, -203, 39, 0.17, 0.34],
    street: [-184, 13, -54, 69, 1.565, 0.69],
    bridge: [210, 21, 295, 242, -0.85, 0.314],
    lift: [172, 17, 251, 99, -0.79, 0.355],
    market: [-346, 17, 198, 194, 0.48, 0.39],
    boat: [-264, 7, 356, 133, 0.64, 0.38],
    top: [0, 0, 0, 2580, 0, pi / 2 - 0.0001]
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let flight: ((t: number) => boolean) | null = null,
    current = 'all'
  let previous: Pose = views.all,
    previousView = 'all'
  const links = document.querySelectorAll<HTMLButtonElement>('[data-view]')
  function fly([x, y, z, h, az, alt]: Pose, duration = 960) {
    const start = performance.now()
    const pos = controls.target.clone()
    const a = controls.getAzimuthalAngle(),
      b = pi / 2 - controls.getPolarAngle()
    const delta = Math.atan2(Math.sin(az - a), Math.cos(az - a))
    const size = baseSpan / camera.zoom
    const end = h || baseSpan
    flight = (t) => {
      const q = reduced.matches ? 1 : smooth((t - start) / duration)
      const zoom = Math.exp(mix(Math.log(size), Math.log(end), q))
      const hop = Math.sin(q * pi) * Math.min(Math.hypot(x - pos.x, z - pos.z) * 0.36, 420)
      pose(mix(pos.x, x, q), mix(pos.y, y, q), mix(pos.z, z, q), zoom + hop, a + q * delta, mix(b, alt, q))
      return q === 1
    }
  }
  function select(key: string) {
    current = key
    links.forEach((el) => {
      el.ariaPressed = String(el.dataset.view === key)
      if (el.dataset.view === key) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
    context()
  }
  const contextButton = $('#context button')
  function context() {
    $('#context').hidden = current !== 'boat' && current !== 'bridge' && current !== 'lift'
    if (current === 'boat') {
      $('#context span').textContent = '남항 여객선'
      contextButton.textContent = following ? '추적 끄기' : '따라가기'
    } else if (current === 'bridge' || current === 'lift') {
      $('#context span').textContent =
        show === 32
          ? '영도대교'
          : show < 5
            ? '차량 정지'
            : show < 11
              ? '다리가 열립니다'
              : show < 22
                ? '선박 통과'
                : show < 28
                  ? '다리가 닫힙니다'
                  : '차량 출발 준비'
      contextButton.textContent = show === 32 ? '도개 보기' : moving ? '일시정지' : '계속 보기'
    }
  }
  contextButton.onclick = () => {
    if (current === 'boat') {
      following = !following
      if (following) {
        const { x, z } = fleet.position
        fly([x, 4, z, Math.max(59, (70 * innerHeight) / innerWidth), controls.getAzimuthalAngle(), 0.42], 560)
      }
      context()
    } else if (show >= 32) lift.click()
    else toggleMotion()
  }
  function mapMode(enable: boolean) {
    if (enable === inMap) return
    inMap = enable
    controls.enableRotate = !enable
    $('#road').ariaPressed = String(enable)
    $('.legend').hidden = !enable
    document.body.classList.toggle('map', enable)
    flight = null
    if (enable) {
      if (!mapScene) mapScene = streetMap(data)
      const { x, y, z } = controls.target
      previous = [x, y, z, span, controls.getAzimuthalAngle(), pi / 2 - controls.getPolarAngle()]
      previousView = current
      following = false
      select('')
      pose(0, 0, 0, Math.max(2630, (2250 * innerHeight) / innerWidth), 0, pi / 2 - 0.0001)
    } else {
      pose(...previous)
      select(previousView)
    }
    dirty = true
  }
  $('#road').onclick = () => mapMode(!inMap)
  function go(key: string) {
    mapMode(false)
    following = false
    select(key)
    const p: Pose = [...views[key]]
    if (key === 'boat') {
      p[0] = fleet.position.x
      p[2] = fleet.position.z
    }
    if (innerWidth < innerHeight) p[3] *= (innerHeight / innerWidth) * (key === 'tower' ? 0.74 : 1.06)
    fly(p)
  }
  links.forEach((el) => (el.onclick = () => go(el.dataset.view!)))
  $('#fit').onclick = () => go('all')
  $('#north').onclick = () => {
    const { x, y, z } = controls.target
    fly([x, y, z, span, 0, pi / 2 - controls.getPolarAngle()], 500)
  }
  function stopTracking() {
    following = false
    context()
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2) stopTracking()
  })
  controls.addEventListener('start', () => {
    flight = null
    if (!following && current !== 'boat') select('')
  })
  const pointer = new T.Vector2()
  const ray = new T.Raycaster()
  function approach(x: number, y: number) {
    pointer.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects((inMap ? mapScene! : scene).children, true).find((h) => h.point.y >= -0.2)
    if (!hit) return
    const p = hit.point
    stopTracking()
    select('')
    fly(
      [p.x, p.y, p.z, Math.max(19, span * 0.41), controls.getAzimuthalAngle(), pi / 2 - controls.getPolarAngle()],
      560
    )
  }
  let touch = { time: 0, x: 0, y: 0 },
    dragging = false
  canvas.addEventListener('pointerdown', () => {
    dragging = false
  })
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) dragging = true
  })
  canvas.addEventListener('pointerup', (e) => {
    const { clientX: x, clientY: y, timeStamp: time } = e
    if (dragging || e.button !== 0) return
    if (time - touch.time < 340 && Math.hypot(x - touch.x, y - touch.y) < 22) approach(x, y)
    touch = { x, y, time }
  })
  function toggleMotion() {
    last = performance.now()
    moving = !moving
    const el = $('#motion')
    icon(el, moving ? 'pause' : 'play')
    el.title = el.ariaLabel = moving ? '이동 일시정지' : '이동 재생'
    context()
  }
  $('#motion').onclick = toggleMotion
  $('#speed').onclick = () => {
    speed = speed === 1 ? 2 : speed === 2 ? 4 : speed === 4 ? 0.5 : 1
    $('#speed').textContent = speed + '×'
  }
  const lift = $('#lift')
  function liftLabel(active: boolean) {
    lift.ariaPressed = String(active)
    lift.lastChild!.textContent = active ? '도개 중' : '도개 보기'
    context()
  }
  lift.onclick = () => {
    if (!moving) toggleMotion()
    if (show >= 32) {
      last = performance.now()
      show = 0
      returning = !returning
      liftLabel(true)
    }
    go('lift')
  }
  function setSeason(i: number) {
    if (season === 3 || i === 3) winter(i === 3)
    season = i
    blocks.snow.value = i === 3 ? 1 : 0
    trees.setSeason(i)
    document
      .querySelectorAll<HTMLElement>('[data-season]')
      .forEach((el) => (el.ariaPressed = String(i === Number(el.dataset.season))))
    light()
  }
  document
    .querySelectorAll<HTMLElement>('[data-season]')
    .forEach((el) => (el.onclick = () => setSeason(Number(el.dataset.season))))
  function toggleLapse() {
    last = performance.now()
    lapse = !lapse
    const button = $('#lapse')
    icon(button, lapse ? 'pause' : 'play')
    button.title = button.ariaLabel = lapse ? '타임랩스 일시정지' : '타임랩스 재생'
  }
  $('#lapse').onclick = toggleLapse
  $('#period').onclick = () => {
    period = period === 120 ? 300 : period === 300 ? 30 : period === 30 ? 60 : 120
    $('#period').textContent = period < 60 ? '30초' : period / 60 + '분'
    $('#period').title = '하루 재생 시간 ' + $('#period').textContent + ' · 눌러서 변경'
  }
  solar.oninput = () => {
    if (lapse) toggleLapse()
    minutes = +solar.value
    light()
  }
  const dialog = $<HTMLDialogElement>('dialog')
  $('#close').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  }
  function guide(tour: boolean) {
    $('#dialogTitle').textContent = tour ? '항구 산책' : '부산, 항구의 하루'
    const s = $('dialog section')
    s.classList.toggle('places', tour)
    s.innerHTML = tour ? '' : information(data)
    if (!tour) $<HTMLAnchorElement>('dialog [download]').href = dataURL
    if (tour)
      for (const [i, [key, title, description]] of places.entries()) {
        const button = document.createElement('button')
        button.className = 'place'
        button.innerHTML = '<i aria-hidden="true"></i><strong>' + title + '</strong><span>' + description + '</span>'
        button.style.setProperty('--offset', (i % 2) * 100 + '% ' + (Math.floor(i / 2) * 100) / 3 + '%')
        button.onclick = () => {
          dialog.close()
          go(key)
        }
        s.appendChild(button)
      }
    dialog.showModal()
    dialog.scrollTop = 0
  }
  $('#info').onclick = () => guide(false)
  $('#tour').onclick = () => guide(true)
  window.addEventListener('keydown', (e) => {
    if (dialog.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Escape') {
      if (inMap) mapMode(false)
      else stopTracking()
    }
    if (e.code === 'KeyT') toggleLapse()
    if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      toggleMotion()
    }
  })
  $('#save').onclick = () => {
    renderer.render(inMap ? mapScene! : scene, camera)
    const output = document.createElement('canvas')
    output.width = canvas.width
    output.height = canvas.height
    const c = output.getContext('2d')!
    const gradient = c.createLinearGradient(0, 0, 0, output.height)
    const mode = document.body.classList
    gradientColors.forEach((col, i) => gradient.addColorStop(i, '#' + col.getHexString()))
    c.fillStyle = gradient
    c.fillRect(0, 0, output.width, output.height)
    c.drawImage(canvas, 0, 0)
    c.fillStyle = mode.contains('night') ? '#f7f3e6' : '#143838'
    c.font = '13px sans-serif'
    c.fillText('부산 · © OpenStreetMap contributors · Overture Maps · Mapzen', 17, output.height - 15)
    output.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.download =
        '부산-' + ['봄', '여름', '가을', '겨울'][season] + '-' + $('#hour').textContent!.replace(':', '') + '.png'
      a.href = URL.createObjectURL(blob)
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 15000)
    })
  }
  resize()
  pose(...views.all)
  hud()
  setSeason(0)
  let last = performance.now(),
    lastReflect = -1,
    lastShadow = -1,
    lastShow = -1
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
  })
  let shadowDue = true,
    mirrorDue = true
  function frame(now: number) {
    const dt = clamp((now - last) * 0.001, 0, 1.5)
    last = now
    if (moving) {
      seconds += dt * speed
      if (show < 32) {
        show = Math.min(32, show + dt * speed)
        if (show === 32) liftLabel(false)
        dirty = true
      }
    }
    if (Math.floor(show) !== lastShow) {
      lastShow = Math.floor(show)
      context()
    }
    if (moving || dirty) {
      crossing.update(show)
      moveTraffic(seconds, moving ? dt * speed : 0, show, span)
      fleet.move(seconds, show, returning)
    }
    if (following && !flight) {
      const offset = camera.position.clone().sub(controls.target)
      controls.target.copy(fleet.position)
      controls.target.y = 4
      camera.position.copy(controls.target).add(offset)
    }
    if (lapse) {
      const prev = Math.floor(minutes)
      minutes = (minutes + (1440 * dt) / period) % 1440
      if (Math.floor(minutes) !== prev) light()
    }
    if (flight?.(now)) flight = null
    controls.update()
    sea.clock.value = seconds
    if (inMap) {
      if (dirty) renderer.render(mapScene!, camera)
    } else if (moving || dirty || lapse || shadowDue || mirrorDue) {
      if (dirty) shadowDue = mirrorDue = true
      if (shadowDue && (now - lastShadow > 110 || lastShadow < 0)) {
        shade()
        lastShadow = now
        shadowDue = false
      }
      if ((mirrorDue && now - lastReflect > 140) || now - lastReflect > 420) {
        sea.reflect(renderer, camera)
        lastReflect = now
        mirrorDue = false
      }
      renderer.render(scene, camera)
    }
    dirty = false
    requestAnimationFrame(frame)
  }
  frame(last)
  $('.loading').hidden = true
  document.body.classList.add('ready')
}
run().catch((e) => {
  document.body.classList.add('flat')
  $('.loading').textContent = '3D 화면을 열 수 없어 전경 이미지를 표시합니다. WebGL 2 지원을 확인해 주세요.'
  console.error(e)
})
