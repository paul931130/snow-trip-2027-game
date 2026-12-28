import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDayWorld } from '../src/world/index.js'

const zoneId = 'd3_shirakawago'

function village(t) {
  const world = buildDayWorld(3)
  t.after(() => world.dispose())
  world.setZone(zoneId)
  return world
}

test('白川鄉保留出生點、活動範圍與五個互動位置', t => {
  const world = village(t)
  const zone = world.getZone(zoneId)
  assert.deepEqual(zone.spawn, { position: [1.5, 0, -10], yaw: 0 })
  assert.deepEqual(zone.bounds, { minX: -14, maxX: 18, minZ: -75, maxZ: 6 })
  const stops = world.interactables.filter(i => i.zoneId === zoneId)
  assert.equal(stops.length, 5)
  assert.deepEqual(Object.fromEntries(stops.map(i => [i.id, i.position])), {
    d3_observatory_view: [-7.5, 7.1, -46],
    d3_coin_locker: [3.3, 1.1, -16],
    d3_shuttle_bus: [3.2, 1.1, -21],
    d3_gassho_village: [-2.2, 1.1, -52],
    d3_bus_to_kanazawa: [3.4, 1.1, -65],
  })
})

test('白川鄉的碰撞盒與 b6ec0b2 相同', t => {
  const world = village(t)
  const b = world.getZone(zoneId).bounds
  const boxes = world.colliders
    .filter(c => c.maxX >= b.minX && c.minX <= b.maxX && c.maxZ >= b.minZ && c.minZ <= b.maxZ)
    .map(c => [c.minX, c.maxX, c.minZ, c.maxZ].map(n => +n.toFixed(6)))
  // 以座標比對，允許模型建立順序和名稱變動。
  const expected = [
    [-10.275, -9.725, -48.2, -19.8], [-5.275, -4.725, -48.2, -19.8],
    [-10, -5, -48.225, -47.775], [-5.4, -2.6, -13.5, -2.5],
    [-11.835, -11.565, -12.315, -12.045], [11.565, 11.835, -12.315, -12.045],
    [4.5, 5.5, -18, -14], [4.2, 5.8, -13.95, -11.15],
    [5.825, 8.175, -23.4, -18.6], [4.1, 5.1, -21.5, -20.5],
    [-2.4, -2.2, -23.22, -23.02], [2.2, 2.4, -23.22, -23.02],
    [11.36, 14.64, -40, -20], [11.36, 14.64, -59, -43],
    [4.3, 11.3, -31.5, -24.5], [3.9, 10.9, -40, -33],
    [4.5, 11.5, -50.5, -43.5], [-10.5, -3.5, -58.5, -51.5],
    [2.5, 9.5, -59.5, -52.5], [-10.5, -3.5, -68.5, -61.5],
    [9.5, 16.5, -8.5, -1.5], [-9.5, -2.5, -1.5, 5.5],
    [-13.49, -11.31, -50, -20], [7.6, 10.4, -74.5, -63.5],
    [4.5, 5.5, -66.5, -65.5], [-8, -4, -76.5, -69.5],
  ]
  assert.deepEqual(boxes.sort(), expected.sort())
})

test('城山雪坡保留原高度曲線與平台邊界', t => {
  const world = village(t)
  for (let z = -19; z >= -49; z -= 0.25) {
    const progress = Math.min(1, Math.max(0, (-z - 20) / 22))
    const height = 6 * progress ** 2 * (3 - 2 * progress)
    for (const x of [-10.01, -10, -7.5, -5, -4.99]) {
      const expected = x >= -10 && x <= -5 && z >= -48 ? height : 0
      assert.ok(Math.abs(world.getGroundHeight(x, z) - expected) < 1e-8, `x=${x}, z=${z}`)
    }
  }
})
