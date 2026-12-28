import test from 'node:test'
import assert from 'node:assert/strict'
import { findStandPoint } from '../src/game/controller.js'
import { buildDayWorld } from '../src/world/index.js'
import { CROWDS } from '../src/world/kansai.js'
import { standingCrowd } from '../src/world/crowd.js'

const LOBBY = [[7, 5.6], [7, 0], [16.3, -4], [16.3, -10.15]]
const STATION = [[0, -14], [0, -30], [1, -39.4], [4, -58.3]]
const away = (x, z, route) => Math.min(...route.slice(1).map(([bx, bz], i) => {
  const [ax, az] = route[i], dx = bx - ax, dz = bz - az
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(x - ax - dx * t, z - az - dz * t)
}))

test('a standing crowd is one light mesh with nobody left out', () => {
  const list = CROWDS.tickets.map(([spec, x, z, yaw]) => [spec, x, 5, z, yaw])
  const mesh = standingCrowd(list), { position } = mesh.geometry.attributes
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(mesh.geometry.index.count / 3 / list.length < 2600, '每人的三角形太多')
  assert.equal(mesh.userData.people.length, list.length)
  for (const [spec, x, , z] of list) {
    let low = Infinity, high = -Infinity
    for (let i = 0; i < position.count; i++) {
      if (Math.hypot(position.getX(i) - x, position.getZ(i) - z) > .3) continue
      low = Math.min(low, position.getY(i))
      high = Math.max(high, position.getY(i))
    }
    assert.ok(Math.abs(low - 5) < .1, `腳底 ${low}`)
    assert.ok(Math.abs(high - 5 - spec.height) < .12, `頭頂 ${high} ${spec.height}`)
  }
})

test('Kansai crowds keep the walking route and the interaction points clear', () => {
  for (const [name, list] of Object.entries(CROWDS)) {
    for (const [, x, z] of list) assert.ok(away(x, z, name === 'lobby' ? LOBBY : STATION) > 1.3, `${name} ${x},${z}`)
  }
  const w = buildDayWorld(1), zone = w.group.getObjectByName('zone-d1_kix_arrival')
  const zn = w.getZone('d1_kix_arrival'), [ox, oz] = zn.offset
  const stands = w.interactables.filter(i => i.zone === zn.id || /d1_(wrong_train_trap|haruka_board)/.test(i.id)).map(i => findStandPoint(w, i))
  assert.ok(stands.length >= 2)
  for (const [name, list] of Object.entries(CROWDS)) for (const [, x, z] of list) {
    for (const p of stands) assert.ok(Math.hypot(x + ox - p.x, z + oz - p.z) > 1, `${name} ${x},${z} 擋到互動點`)
  }
  assert.equal(zone.children.filter(o => o.name.startsWith('crowd-')).length, 3)
  w.dispose()
})
