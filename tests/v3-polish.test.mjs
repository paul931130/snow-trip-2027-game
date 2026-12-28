import test from 'node:test'
import assert from 'node:assert/strict'
import { createCampaign } from '../src/game/campaign.js'
import { createSkyBackdrop } from '../src/world/atmosphere.js'

function runSteps(game, steps) {
  let out
  for (const step of steps) {
    if (Array.isArray(step)) {
      game.interact(step[0])
      out = game.applyModalAction(step[0], step[1])
    } else {
      out = game.interact(step)
    }
  }
  return out
}

test('v3.0 Day 2: catching 19:50 free night shuttle completes Day 2 with ¥0 and snow vignette', () => {
  const game = createCampaign({ mutePendingReminders: true })
  game.loadDay(2)
  runSteps(game, [
    'd2_hida_arrival',
    'd2_takayama_hotel',
    ['d2_sanmachi_stroll', 'quick'],
    ['d2_ajikura_ticket', 'take'],
    'd2_hidanosato_lightup'
  ])
  const before = game.getState()
  assert.ok(before.clock <= '19:50', `expected clock <= 19:50, got ${before.clock}`)
  const out = game.interact('d2_night_bus_trap')
  assert.equal(out.type, 'dayComplete')
  assert.equal(out.ride?.scene, 'snow')
  assert.equal(game.getState().money, before.money, 'free shuttle should cost ¥0')
  assert.ok(!game.getState().pitfallsTriggered.includes('d2_night_bus'))
  assert.equal(game.getDayReport(2).grade, 'S')
})

test('v3.0 Day 2: arriving after 19:50 misses free shuttle and triggers d2_night_bus pitfall', () => {
  const game = createCampaign({ mutePendingReminders: true })
  game.loadDay(2)
  runSteps(game, [
    'd2_hida_arrival',
    'd2_takayama_hotel',
    ['d2_sanmachi_stroll', 'linger'],
    ['d2_ajikura_ticket', 'wait'],
    'd2_hidanosato_lightup'
  ])
  assert.ok(game.getState().clock > '19:50', `expected clock > 19:50, got ${game.getState().clock}`)
  const out = game.interact('d2_night_bus_trap')
  assert.equal(out.type, 'toast')
  assert.ok(game.getState().pitfallsTriggered.includes('d2_night_bus'))
  // Taxi backup still completes Day 2 cleanly
  assert.equal(game.interact('d2_taxi_return').type, 'dayComplete')
})

test('v3.0 Day 1: HARUKA takes 47 min (18:46 -> 19:33) and flight uses flight vignette', () => {
  const game = createCampaign({ mutePendingReminders: true })
  game.loadDay(1)
  runSteps(game, [['d1_tpe_checkin', 'carry'], 'd1_tpe_security'])
  const flightOut = game.interact('d1_board_plane')
  assert.equal(flightOut.ride?.scene, 'flight')
  runSteps(game, [['d1_kix_immigration', 'ready'], 'd1_kix_baggage', 'd1_kix_customs'])
  assert.equal(game.getState().clock, '18:35')
  const harukaOut = game.interact('d1_haruka_board')
  assert.match(harukaOut.title, /18:46/)
  assert.equal(game.getState().clock, '19:33')
})

test('v3.0 Day 7: return flight uses flight vignette', () => {
  const game = createCampaign({ mutePendingReminders: true })
  game.loadDay(7)
  runSteps(game, ['d7_customs_kiosk', 'd7_baggage_drop', 'd7_security_boarding'])
  const out = game.interact('d7_return_flight')
  assert.equal(out.type, 'tripComplete')
  assert.equal(out.ride?.scene, 'flight')
})

test('v3.0 Atmosphere: createSkyBackdrop includes gradient sky dome with vertex colors', () => {
  for (const preset of ['alps-snow', 'alps-night', 'osaka-sunset', 'flight-day']) {
    const backdrop = createSkyBackdrop(preset, 64)
    const dome = backdrop.getObjectByName('sky-dome')
    assert.ok(dome, `sky-dome missing for ${preset}`)
    assert.ok(dome.geometry.attributes.color, `sky-dome should have vertex colors for ${preset}`)
  }
})
