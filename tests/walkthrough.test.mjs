import test from 'node:test'
import { ROUTE } from './route.mjs'
import assert from 'node:assert/strict'
import { buildDayWorld } from '../src/world/index.js'
import { createCampaign } from '../src/game/campaign.js'
import { findStandPoint, isFree, nearestInteractable, resolveMove } from '../src/game/controller.js'

// 七天連續走一遍：每一步都用遊戲的移動規則真的走過去，再互動、換區，不用傳送。
const CELL = .25

/** 從目前位置找一條走得到互動點的路；走到按得出「互動」的地方就停。 */
function pathTo(world, from, item) {
  const queue = [{ x: from.x, z: from.z, back: null }], seen = new Set(['0,0'])
  const [ix, , iz] = item.position
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i], y = world.getGroundHeight(at.x, at.z)
    if (Math.hypot(ix - at.x, iz - at.z) < 1.4 &&
      nearestInteractable(world, { x: at.x, y, z: at.z }, Math.atan2(at.x - ix, at.z - iz)) === item) {
      const path = []
      for (let p = at; p; p = p.back) path.unshift(p)
      return path
    }
    const [cx, cz] = [Math.round((at.x - from.x) / CELL), Math.round((at.z - from.z) / CELL)]
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = `${cx + a},${cz + b}`
      if (seen.has(key)) continue
      seen.add(key)
      const x = from.x + (cx + a) * CELL, z = from.z + (cz + b) * CELL
      if (isFree(world, x, z) && Math.abs(world.getGroundHeight(x, z) - y) <= .3) queue.push({ x, z, back: at })
    }
  }
  return null
}

test('seven days can be walked end to end with the real movement rules', () => {
  const game = createCampaign()
  let last
  for (let day = 1; day <= 7; day++) {
    assert.equal(game.getState().currentDay, day)
    const world = buildDayWorld(day)
    let at = { x: world.spawn.position[0], z: world.spawn.position[2] }
    for (const step of ROUTE[day]) {
      const [id, choice] = [step].flat()
      const item = world.interactables.find(i => i.id === id)
      if (item.zoneId) assert.equal(item.zoneId, world.activeZone, `${id} 不在目前這一區`)
      const path = pathTo(world, at, item)
      assert.ok(path, `Day ${day}：從 ${at.x.toFixed(1)},${at.z.toFixed(1)} 走不到 ${id}`)
      for (const p of path) {
        at = resolveMove(world, at, p.x - at.x, p.z - at.z)
        assert.ok(Math.hypot(at.x - p.x, at.z - p.z) < .02, `${id}：卡在 ${at.x.toFixed(2)},${at.z.toFixed(2)}`)
      }
      last = game.interact(id)
      if (choice !== undefined) {
        assert.equal(last.type, 'modal', id)
        last = game.applyModalAction(id, choice)
      }
      const transit = { d1_leave_room: 'd1_uniqlo_store', d1_return_hotel: 'd1_hearton_room' }[id]
      if (transit) assert.equal(last.nextZone, transit)
      assert.ok(!last.error && (transit || game.getState().completed.includes(id) || id === 'd3_coin_locker'), `${id}：${last.message}`)
      for (const [key, patch] of Object.entries(last.visualUpdates)) world.interactables.find(i => i.id === key)?.setVisualState(patch)
      for (let i = 0; i < 20; i++) world.update(.1, i / 10, game.getState())
      if (last.nextZone) {
        const zone = world.setZone(last.nextZone)
        at = { x: zone.spawn.position[0], z: zone.spawn.position[2] }
        assert.ok(isFree(world, at.x, at.z), `${last.nextZone} 的入口被擋住`)
      }
      if (last.moveTo) at = findStandPoint(world, world.interactables.find(i => i.id === last.moveTo))
    }
    assert.equal(game.getDayReport(day)?.grade, 'S', `Day ${day}`)
    world.dispose()
    game.nextDay()
  }
  assert.equal(last.type, 'tripComplete')
  assert.equal(last.report.grade, 'S')
})
