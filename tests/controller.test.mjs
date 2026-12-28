import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { buildDayWorld, createCompanion } from '../src/world/index.js'
import {
  EYE_HEIGHT, PLAYER_RADIUS, isFree, resolveMove, separatePeople, findStandPoint,
  nearestInteractable, projectPoint, bearingTo, companionAnchor
} from '../src/game/controller.js'

function room(colliders = [], getGroundHeight = () => 0) {
  return { bounds: { minX: -5, maxX: 5, minZ: -5, maxZ: 5 }, colliders, getGroundHeight, interactables: [] }
}
const wall = { minX: -5, maxX: 5, minZ: -1.1, maxZ: -1 }

test('manual steps skirt a person in a translated zone and yield in a tight aisle', () => {
  const zone = new T.Group(), person = new T.Group()
  zone.position.x = 10
  person.position.x = -10
  zone.add(person)
  for (const width of [5, .38]) {
    const world = room()
    world.bounds.minX = -width
    world.bounds.maxX = width
    let p = { x: 0, y: 0, z: 1 }
    for (let i = 0; i < 30; i++) {
      const next = separatePeople(world, p, resolveMove(world, p, 0, -.1), [person])
      assert.ok(isFree(world, next.x, next.z))
      if (width === 5) assert.ok(Math.hypot(next.x, next.z) >= .68 - 1e-6)
      Object.assign(p, next)
    }
    assert.ok(p.z < -.68)
  }
})

test('constants', () => {
  assert.equal(EYE_HEIGHT, 1.68)
  assert.equal(PLAYER_RADIUS, 0.36)
})

for (let day = 1; day <= 7; day++) {
  test(`day ${day}: every interactable has a usable stand point`, () => {
    const world = buildDayWorld(day)
    for (const item of world.interactables) {
      const p = findStandPoint(world, item)
      assert.ok(isFree(world, p.x, p.z), item.id + ' free')
      assert.ok(Math.hypot(p.x - item.position[0], p.z - item.position[2]) <= 1.6 + 1e-6, item.id + ' near')
      assert.ok(Number.isFinite(p.yaw))
      const player = { x: p.x, y: world.getGroundHeight(p.x, p.z), z: p.z }
      assert.equal(nearestInteractable(world, player, p.yaw)?.id, item.id)
    }
    world.dispose()
  })
}

test('resolveMove stops at walls, slides and does not tunnel', () => {
  const w = room([wall])
  for (const distance of [1, 3, 40]) {
    const p = resolveMove(w, { x: 0, z: 0 }, 0, -distance, PLAYER_RADIUS)
    assert.ok(p.z > wall.maxZ + PLAYER_RADIUS && p.z < wall.maxZ + PLAYER_RADIUS + 0.01)
  }
  const slid = resolveMove(w, { x: 0, z: 0 }, 2, -2)
  assert.ok(Math.abs(slid.x - 2) < 1e-9)
  assert.ok(isFree(w, slid.x, slid.z))
})

test('resolveMove clamps to bounds and rereads colliders', () => {
  const w = room()
  const out = resolveMove(w, { x: 0, z: 0 }, 100, 100)
  assert.ok(isFree(w, out.x, out.z))
  assert.ok(out.x > 4.6 && out.z > 4.6)
  w.colliders.push(wall)
  assert.ok(resolveMove(w, { x: 0, z: 0 }, 0, -3).z > -1)
  w.colliders.pop()
  assert.ok(Math.abs(resolveMove(w, { x: 0, z: 0 }, 0, -3).z + 3) < 1e-9)
})

test('resolveMove escapes a collider or out of bounds start', () => {
  const w = room([{ minX: -1, maxX: 1, minZ: -1, maxZ: 1 }])
  for (const start of [{ x: 0.2, z: 0.1 }, { x: 20, z: 0 }]) {
    const p = resolveMove(w, start, 0, 0)
    assert.ok(isFree(w, p.x, p.z))
  }
  const p = resolveMove(w, { x: 0.9, z: 0 }, 1, 0)
  assert.ok(p.x > 2)
})

test('collider height range is honoured', () => {
  const at = extra => isFree(room([{ minX: -1, maxX: 1, minZ: -1, maxZ: 1, ...extra }]), 0, 0)
  assert.equal(at({}), false)
  assert.equal(at({ minY: 3 }), true)
  assert.equal(at({ maxY: -1 }), true)
})

test('day 3 slope is climbable from the toe only', () => {
  const world = buildDayWorld(3)
  let p = { x: -7.5, z: -18 }
  for (let i = 0; i < 300 && p.z > -46; i++) p = resolveMove(world, p, 0, -0.12)
  assert.ok(p.z <= -46)
  assert.ok(world.getGroundHeight(p.x, p.z) > 5.9)
  // 拿掉護欄後，光靠高低差也要擋得住
  const bare = { ...world, colliders: [] }
  const up = resolveMove(bare, { x: -3, z: -40 }, -4, 0)
  assert.ok(up.x >= -5)
  assert.equal(bare.getGroundHeight(up.x, up.z), 0)
  const down = resolveMove(bare, { x: -7.5, z: -40 }, 4, 0)
  assert.ok(down.x <= -5 && bare.getGroundHeight(down.x, down.z) > 4)
  world.dispose()
})

test('nearestInteractable prefers the faced point and respects radius and height', () => {
  const w = room()
  const item = (id, x, z, y = 1.1) => ({ id, position: [x, y, z], radius: 3 })
  w.interactables = [item('front', 0, -2), item('back', 0, 1.5), item('high', 0, -1, 4)]
  assert.equal(nearestInteractable(w, { x: 0, y: 0, z: 0 }, 0).id, 'front')
  assert.equal(nearestInteractable(w, { x: 0, y: 0, z: 0 }, Math.PI).id, 'back')
  assert.equal(nearestInteractable(w, { x: 4, y: 0, z: 4 }, 0), null)
})

test('projectPoint hides points behind the camera without mutating input', () => {
  const camera = new T.PerspectiveCamera(68, 2, 0.08, 180)
  camera.updateMatrixWorld()
  const ahead = new T.Vector3(0, 0, -5)
  const front = projectPoint(ahead, camera, 800, 400)
  assert.equal(front.visible, true)
  assert.ok(Math.abs(front.x - 400) < 1e-6 && Math.abs(front.y - 200) < 1e-6)
  assert.equal(front.distance, 5)
  assert.deepEqual(ahead.toArray(), [0, 0, -5])
  assert.equal(projectPoint(new T.Vector3(0, 0, 5), camera, 800, 400).visible, false)
})

test('bearingTo signs', () => {
  const from = { x: 0, z: 0 }
  assert.equal(bearingTo(from, 0, [0, 0, -3]), 0)
  assert.ok(Math.abs(bearingTo(from, 0, [3, 0, 0]) - Math.PI / 2) < 1e-9)
  assert.ok(Math.abs(bearingTo(from, 0, [-3, 0, 0]) + Math.PI / 2) < 1e-9)
  // 左轉 90 度後面向 -X，-Z 方向在右手邊
  assert.ok(Math.abs(bearingTo(from, Math.PI / 2, [0, 0, -3]) - Math.PI / 2) < 1e-9)
  assert.ok(Math.abs(Math.abs(bearingTo(from, 0, [0, 0, 3])) - Math.PI) < 1e-9)
})

test('companion stands in a free spot at the requested place and faces the player', () => {
  for (let day = 1; day <= 7; day++) {
    const world = buildDayWorld(day)
    for (const item of world.interactables) {
      const p = findStandPoint(world, item)
      const player = { x: p.x, y: world.getGroundHeight(p.x, p.z), z: p.z }
      const { spot, position, yaw } = companionAnchor(world, player, p.yaw)
      const mate = createCompanion()
      mate.update(1 / 60, 0, position, yaw, world.getGroundHeight)
      const { x, z } = mate.group.position
      assert.ok(Math.hypot(x - spot.x, z - spot.z) < 1e-6)
      const facing = Math.atan2(player.x - x, player.z - z) - mate.group.rotation.y
      assert.ok(Math.abs(Math.sin(facing)) < 1e-6 && Math.cos(facing) > 0)
      mate.dispose()
    }
    world.dispose()
  }
})

test('companion never stands on the far side of a wall or window', () => {
  // 玩家貼著薄牆：右前方和左前方的位置都在牆外，只能選同一側
  const w = room([{ minX: -5, maxX: 5, minZ: -1.5, maxZ: -1.4 }])
  const { spot } = companionAnchor(w, { x: 0, y: 0, z: -0.8 }, 0)
  assert.ok(spot.z > -1.4, JSON.stringify(spot))
})
