import test from 'node:test'
import assert from 'node:assert/strict'
import { createResolutionGovernor } from '../src/game/resolution.js'
import { isFree } from '../src/game/controller.js'
import { buildDayWorld, createCompanion } from '../src/world/index.js'

function scene(t, day, id) {
  const world = buildDayWorld(day)
  t.after(() => world.dispose())
  world.setZone(id)
  world.group.updateMatrixWorld(true)
  const zone = world.zones.find(z => z.id === id)
  return { world, zone, free: (x, z) => isFree(world, zone.offset[0] + x, zone.offset[1] + z) }
}

const run = (governor, frames, cost) => { for (let i = 0; i < frames; i++) governor.sample(cost(governor)) }

test('a slow phone gives up the glow before it gives up sharpness', () => {
  const governor = createResolutionGovernor({ effects: true })
  run(governor, 2000, g => g.effects ? 1 / 30 : 1 / 60)
  assert.equal(governor.effects, false)
  assert.equal(governor.scale, 1)
  governor.reset()
  assert.equal(governor.effects, false, '換一天不重新打開，免得又卡一次')
})

test('resolution still drops when turning the glow off is not enough', () => {
  const governor = createResolutionGovernor({ effects: true })
  run(governor, 3000, g => .004 + (g.effects ? .02 : 0) + .034 * g.scale * g.scale)
  assert.equal(governor.effects, false)
  assert.ok(governor.scale < 1 && governor.scale >= .5)
})

test('the glow comes back when the frame rate is simply capped', () => {
  const governor = createResolutionGovernor({ effects: true })
  run(governor, 2000, () => 1 / 30)
  assert.equal(governor.effects, true)
  assert.equal(governor.scale, 1)
})

test('Osaka platform 24: tracks are off limits, the island and the gate approach are not', t => {
  const { world, free } = scene(t, 1, 'd1_osaka_b2')
  for (const z of [-8, -2, 5]) {
    assert.ok(!free(-8, z) && !free(8, z), `軌道不能走 z=${z}`)
    assert.ok(free(3, z), `月台可以走 z=${z}`)
  }
  const exit = world.interactables.find(o => o.id === 'd1_osaka_umekita_exit')
  assert.match(exit.label, /西口改札/)
  assert.ok(free(0, -16))
})

test('Tsuruga transfer gates form a row that only opens at the marked lane', t => {
  const { world, free } = scene(t, 5, 'd5_tsuruga')
  const rows = []
  world.group.traverse(o => { if (o.name.startsWith('乗換改札列')) rows.push(o) })
  assert.ok(rows.length)
  for (let x = 0; x <= 8; x++) assert.ok(!free(x, -19), `x=${x} 有閘門擋著`)
  assert.ok(free(-4, -17.4))
})

test('the companion stays cheap to draw', () => {
  const figure = createCompanion()
  let draws = 0
  figure.group.traverseVisible(o => { if (o.isMesh) draws++ })
  assert.ok(draws <= 60, `旅伴 ${draws} 次繪製`)
  figure.dispose()
})
