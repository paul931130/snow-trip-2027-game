import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDayWorld } from '../src/world/index.js'
import { isFree, nearestInteractable, resolveMove } from '../src/game/controller.js'

const cabins = [
  { day: 1, zoneId: 'd1_haruka_platform', id: 'd1_haruka_board', seat: '7A', center: [-7.5, -8] },
  { day: 5, zoneId: 'd5_kanazawa', id: 'd5_shinkansen_train', seat: '12E', center: [-7.2, -42], gate: [0, -18] },
  { day: 5, zoneId: 'd5_tsuruga', id: 'd5_thunderbird_train', seat: '9D', center: [-10, -26], gate: [-4, -19] }
]

for (const { day, zoneId, id, seat, center, gate } of cabins) {
  test(`${zoneId} has a walkable train cabin and seat ${seat}`, t => {
    const world = buildDayWorld(day)
    t.after(() => world.dispose())
    const zone = world.setZone(zoneId)
    assert.ok(zone)
    const [x, z] = center.map((value, axis) => value + zone.offset[axis])
    const item = world.interactables.find(entry => entry.id === id)
    assert.ok(item)
    assert.equal(item.zoneId, zoneId)
    assert.ok(item.label.includes(seat), item.label)
    assert.deepEqual([item.position[0], item.position[2]], [x, z - 3.5])

    const doorZ = z + 5
    const inside = resolveMove(world, { x: x + 2.35, z: doorZ }, -2.35, 0)
    assert.ok(Math.hypot(inside.x - x, inside.z - doorZ) < .02, 'the +X door admits the player')
    const atSeat = resolveMove(world, inside, 0, -8.5)
    assert.ok(Math.hypot(atSeat.x - x, atSeat.z - (z - 3.5)) < .02, 'the aisle reaches the seat')
    const y = world.getGroundHeight(x, z - 3.5)
    assert.equal(nearestInteractable(world, { ...atSeat, y }, 0), item)

    for (const side of [-1, 1]) {
      assert.equal(isFree(world, x + side * 1.8, z), false, 'side wall')
      assert.equal(isFree(world, x + side, z - 3.5), false, 'seat bank')
    }
    assert.equal(isFree(world, x, z + 6.4), false, 'front partition')
    assert.ok(world.colliders.some(c => c.minX < x && c.maxX > x &&
      c.minZ <= z - 9.9 && c.maxZ >= z - 9.9), 'rear partition')

    if (gate) {
      const [gateX, gateZ] = gate.map((value, axis) => value + zone.offset[axis])
      const stopped = resolveMove(world, { x: gateX, z: gateZ + 1.4 }, 0, -2.8)
      assert.ok(stopped.z > gateZ, 'the closed gate blocks entry to the platform')
    }
  })
}
