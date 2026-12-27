import test from 'node:test'
import assert from 'node:assert/strict'
import { createResolutionGovernor } from '../src/game/resolution.js'

const run = (governor, frames, frameTime) => {
  for (let i = 0; i < frames; i++) governor.sample(frameTime(governor.scale))
  return governor.scale
}

test('resolution stays full when frames are fast', () => {
  assert.equal(run(createResolutionGovernor(), 2000, () => 1 / 60), 1)
})

test('resolution drops until a pixel-bound device keeps up, then holds', () => {
  const governor = createResolutionGovernor()
  const cost = scale => 0.004 + 0.034 * scale * scale
  const scale = run(governor, 2000, cost)
  assert.ok(scale < 1 && scale >= 0.5)
  assert.ok(cost(scale) <= 1 / 42)
  assert.equal(run(governor, 2000, cost), scale)
})

test('resolution is restored when lowering it does not help', () => {
  assert.equal(run(createResolutionGovernor(), 2000, () => 1 / 30), 1)
})

test('long pauses are ignored and reset starts over', () => {
  const governor = createResolutionGovernor()
  assert.equal(run(governor, 500, () => 1), 1)
  run(governor, 300, scale => 0.05 * scale * scale)
  assert.ok(governor.scale < 1)
  governor.reset()
  assert.equal(governor.scale, 1)
})
