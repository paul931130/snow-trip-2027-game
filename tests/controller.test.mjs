import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { buildDayWorld, createCompanion } from '../src/world/index.js'
import {
  EYE_HEIGHT, PLAYER_RADIUS, isFree, resolveMove, separatePeople, findStandPoint,
  nearestInteractable, projectPoint, bearingTo, companionAnchor, computePath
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

test('A* detours around a stationary pedestrian and auto-walk reaches its goal', () => {
  const world = room(), person = new T.Group()
  const player = { x: 0, y: 0, z: 3 }
  const path = computePath(world, player, 0, -3, [person])
  assert.ok(path.some(p => Math.abs(p.x) >= .85))
  assert.deepEqual(path.at(-1), { x: 0, z: -3 })
  for (const wp of path) {
    for (let i = 0; i < 30; i++) {
      const dx = wp.x - player.x, dz = wp.z - player.z
      const d = Math.hypot(dx, dz)
      if (d < .32) break
      const next = resolveMove(world, player, .12 * dx / d, .12 * dz / d)
      Object.assign(player, separatePeople(world, player, next, [person], true))
      assert.ok(Math.hypot(player.x, player.z) >= .62)
    }
    assert.ok(Math.hypot(player.x - wp.x, player.z - wp.z) < .32)
  }
})

test('batched travellers use world coordinates and ignore other floors', () => {
  const world = room(), crowd = new T.Group()
  crowd.position.x = 10
  const position = { x: -10, y: 0, z: 0 }
  crowd.userData.people = [{ position }]
  const p = { x: 0, y: 0, z: .7 }
  const step = () => separatePeople(world, p, { x: 0, z: .5 }, [crowd], true)
  const plan = () => computePath(world, { x: 0, z: 3 }, 0, -3, [crowd])
  assert.ok(Math.abs(step().x) > .1)
  assert.ok(plan().some(wp => Math.abs(wp.x) >= .85))
  position.y = 4
  assert.deepEqual(step(), { x: 0, z: .5 })
  assert.ok(plan().every(wp => wp.x === 0))
})

test('auto-walk slides around a newly arrived companion without crossing a wall', () => {
  const world = room([{ minX: .37, maxX: 1, minZ: -2, maxZ: 2 }])
  const companion = new T.Group(), p = { x: 0, y: 0, z: 1 }
  for (let i = 0; i < 30; i++) {
    const next = separatePeople(world, p, resolveMove(world, p, 0, -.12), [companion], true)
    assert.ok(isFree(world, next.x, next.z))
    assert.ok(Math.hypot(next.x, next.z) >= .62 - 1e-6)
    Object.assign(p, next)
  }
  assert.ok(p.x < -.6 && p.z < -.62)
})

test('KIX escalator blocks both sides through the returns and connects both landings', t => {
  const world = buildDayWorld(1)
  t.after(() => world.dispose())
  const [ox, oz] = world.setZone('d1_kix_arrival').offset
  const z = oz - 10.15
  for (const x of [4.3, 5, 9.5, 14, 14.7]) {
    const p = { x: ox + x, z }
    assert.ok(isFree(world, p.x, z))
    for (const side of [-1, 1]) {
      const end = resolveMove(world, p, 0, side * 4)
      assert.ok(Math.abs(end.z - z) < .6)
      assert.ok(isFree(world, end.x, end.z))
    }
  }
  const top = resolveMove(world, { x: ox + 16.3, z }, -13.3, 0)
  assert.ok(Math.abs(top.x - ox - 3) < 1e-6)
  assert.ok(world.getGroundHeight(top.x, z) > 0)
})

test('Tsuruga escalator blocks lateral entry on both sides but leaves the ends clear', t => {
  const world = buildDayWorld(5)
  t.after(() => world.dispose())
  const [ox, oz] = world.setZone('d5_tsuruga').offset
  for (const side of [-1, 1]) {
    for (const z of [-7.8, -4, -.2]) {
      const p = { x: ox + 5 + side * 2, z: oz + z }
      assert.ok(isFree(world, p.x, p.z))
      const end = resolveMove(world, p, -4 * side, 0)
      assert.ok(side * (end.x - ox - 5) > 1.08 + PLAYER_RADIUS)
    }
  }
  for (const z of [-8.4, .4]) {
    const end = resolveMove(world, { x: ox + 3, z: oz + z }, 4, 0)
    assert.ok(Math.abs(end.x - ox - 7) < 1e-6)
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
