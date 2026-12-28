import test from 'node:test'
import assert from 'node:assert/strict'
import { createCampaign } from '../src/game/campaign.js'
import { createSkyBackdrop } from '../src/world/atmosphere.js'
import { createRitualOverlay, ritualFor } from '../src/ui/ritual.js'

test('travel rituals map successful interactions and support playback without a DOM', async () => {
  const interactions = {
    security: ['d1_tpe_security', 'd7_security_boarding'],
    scan_pass: [
      'd1_tpe_gate_scan',
      'd7_kix_gate_scan',
      'd1_kix_immigration',
      'd1_kix_customs',
      'd3_bus_to_shirakawa',
      'd3_bus_to_kanazawa'
    ],
    seatbelt: ['d1_board_plane', 'd7_return_flight'],
    baggage: ['d1_kix_baggage'],
    luggage_drop: ['d1_tpe_checkin', 'd1_hotel_hearton', 'd2_takayama_hotel', 'd7_baggage_drop'],
    locker: ['d3_coin_locker'],
    icoca_gate: [
      'd1_haruka_gate', 'd1_osaka_umekita_exit',
      'd5_shinkansen_gate',
      'd5_tsuruga_thunderbird',
      'd5_osaka_exit_gate'
    ]
  }
  for (const [kind, ids] of Object.entries(interactions)) {
    for (const id of ids) {
      const ritual = ritualFor(id, {})
      assert.equal(ritual?.kind, kind, id)
      assert.ok(ritual.title.trim(), id)
      assert.ok(ritual.subtitle.trim(), id)
    }
  }

  for (const stored of [true, false]) {
    const ritual = ritualFor('d3_coin_locker', { visualUpdates: { d3_coin_locker: { stored } } })
    assert.equal(ritual.stored, stored)
    assert.equal(ritual.title, stored ? '寄放行李' : '取回行李')
  }
  assert.equal(ritualFor('d1_tpe_checkin', { type: 'modal' }), null)
  assert.equal(ritualFor('unknown', {}), null)
  for (const outcome of [{ error: true }, { type: 'modal' }, { pitfall: true }]) {
    assert.equal(ritualFor('d1_tpe_security', outcome), null, JSON.stringify(outcome))
  }

  const overlay = createRitualOverlay(null)
  await overlay.play(ritualFor('d1_tpe_security', {}))
  overlay.skip()
  overlay.dispose()
})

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
  runSteps(game, [['d1_tpe_checkin', 'carry'], 'd1_tpe_security', 'd1_tpe_gate_scan'])
  const flightOut = game.interact('d1_board_plane')
  assert.equal(flightOut.ride?.scene, 'flight')
  runSteps(game, [['d1_kix_immigration', 'ready'], 'd1_kix_baggage', 'd1_kix_customs'])
  assert.equal(game.getState().clock, '18:35')
  const gate = game.interact('d1_haruka_gate')
  assert.equal(gate.nextZone, 'd1_haruka_platform')
  assert.ok(!gate.ride)
  const harukaOut = game.interact('d1_haruka_board')
  assert.equal(harukaOut.nextZone, 'd1_osaka_b2')
  assert.equal(game.interact('d1_osaka_umekita_exit').nextZone, 'd1_osaka_umeda')
  assert.equal(harukaOut.ride?.scene, 'city')
  assert.match(harukaOut.title, /18:46/)
  assert.equal(game.getState().clock, '19:33')
})

test('v3.0 Day 7: return flight uses flight vignette', () => {
  const game = createCampaign({ mutePendingReminders: true })
  game.loadDay(7)
  runSteps(game, ['d7_customs_kiosk', 'd7_baggage_drop', 'd7_security_boarding', 'd7_kix_gate_scan'])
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
  assert.ok(createSkyBackdrop('alps-snow', 64).getObjectByName('instanced-alpine-forest'))
  assert.ok(createSkyBackdrop('osaka-night', 64).getObjectByName('instanced-city-skyline'))
})
