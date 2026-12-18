import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  sunPosition,
  bridgePosition,
  bridgeYaw,
  deckY,
  deckHeight,
  driveLane,
  elevation,
  leafLength,
  pi,
  type MapData,
  type Point
} from '../src/model.ts'
import { ferryPath, moorings } from '../src/ships.ts'

const map: MapData = JSON.parse(readFileSync(new URL('../public/busan.json', import.meta.url), 'utf8'))

test('the map places the tower on land, and the bridge ramps meet the quays', () => {
  const ground = elevation(map.heights)
  assert.equal(map.heights.length, 201 ** 2)
  assert.equal(ground(-198, -321), 65)
  assert.equal(
    map.counts.reduce((n: number, v: number) => n + v, 0),
    map.buildings.length
  )
  assert.equal(deckHeight(-56), ground(150, 181))
  assert.equal(deckHeight(233), ground(228, 459))
  assert.equal(deckHeight(0), deckY)
  assert.equal(deckHeight(leafLength), deckY)
})

test('barrier closes before lifting and the tug clears the raised leaf in either direction', () => {
  assert.equal(bridgePosition(32).angle, 0)
  assert.equal(bridgePosition(32).stop, false)
  for (let t = 0; t < 32; t += 0.025) {
    const p = bridgePosition(t)
    if (p.angle > 0) {
      assert.equal(p.barrier, 1)
      assert.equal(p.stop, true)
    }
    if (Math.abs((p.ship * 2 - 1) * 126) < 26) {
      assert.equal(p.angle, (75 * pi) / 180)
      assert.ok(leafLength * Math.cos(p.angle) + 3 < 19.5 - 4.2)
    }
  }
})

test('both traffic queues clear the leaf at every playback speed without overlap', () => {
  for (const dir of [1, -1])
    for (const dt of [0.025, 0.05, 0.1, 0.2, 0.4, 1, 2, 4, 6]) {
      for (let phase = 0; phase < 72; phase += 0.75) {
        let cars = [0, 72, 144, 216].map((d) => d + phase)
        for (let t = dt; t <= 32; t += dt) {
          const p = bridgePosition(t)
          cars = driveLane(cars, dt * 12.16, p.stop, dir > 0 ? 40 : 184)
          cars.forEach((d, i) => {
            const z = dir === 1 ? d - 55 : 233 - d
            if (p.angle > 0) assert.ok(z + 5 < 0 || z - 5 > leafLength)
            assert.ok((cars[(i + 1) % cars.length] - d + 288) % 288 >= 11.999)
          })
        }
      }
    }
})

test('daylight in Busan changes with season and travels from east to west', () => {
  for (let season = 0; season < 4; season++) {
    assert.ok(sunPosition(540, season).east > 0 && sunPosition(900, season).east < 0)
    assert.ok(sunPosition(745, season).up > 0 && sunPosition(745, season).south > 0)
    assert.ok(sunPosition(0, season).up < 0)
  }
  assert.ok(sunPosition(360, 1).up > 0 && sunPosition(360, 3).up < 0)
  assert.ok(sunPosition(745, 1).up > sunPosition(745, 3).up)
})

function onLand(x: number, z: number) {
  return map.land.some((ring) => {
    let inside = false
    for (let j = 0; j < ring.length; j++) {
      const [a, b] = ring[j],
        [c, d] = ring[(j + 1) % ring.length]
      if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) inside = !inside
    }
    return inside
  })
}

test('moored hulls clear the quay and both sailing corridors remain separate', () => {
  const hulls: Point[] = []
  for (const { x, z, s, yaw } of moorings()) {
    for (const a of [-3.6, 0, 3.6])
      for (const b of [-11, 0, 11]) {
        const u = x + s * (a * Math.cos(yaw) + b * Math.sin(yaw))
        const v = z + s * (b * Math.cos(yaw) - a * Math.sin(yaw))
        assert.ok(!onLand(u, v), 'moored boat on land')
        hulls.push([u, v])
      }
  }
  for (const { x, z } of ferryPath.getSpacedPoints(600)) {
    const lateral = (x - 165.1) * Math.sin(bridgeYaw) + (z - 234.9) * Math.cos(bridgeYaw)
    const along = (x - 165.1) * Math.cos(bridgeYaw) - (z - 234.9) * Math.sin(bridgeYaw)
    const toEnd = Math.max(0, Math.abs(along) - 126)
    assert.ok(Math.hypot(lateral - 19.5, toEnd) > 28, 'ferry intersects the demonstration route')
    assert.ok(
      hulls.every(([a, b]) => (x - a) ** 2 + (z - b) ** 2 > 15 ** 2),
      'ferry hits moored boat'
    )
    for (const a of [-14, 14]) for (const b of [-14, 14]) assert.ok(!onLand(x + a, z + b))
  }
})
