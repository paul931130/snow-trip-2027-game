import test from 'node:test'
import assert from 'node:assert/strict'
import { createCampaign, DAYS, ICOCA_FARE } from '../src/game/campaign.js'
import { PITFALLS } from '../src/game/pitfalls.js'
import { createPendingStore } from '../src/game/pendingStore.js'
import { SOUND_NAMES, playSound, setMuted, isMuted } from '../src/game/audio.js'
import { buildDayWorld } from '../src/world/index.js'

const CONFIRMED = {
  takayamaHotel: '雪山小屋', kanazawaHotel: '金澤小屋', osakaBayHotel: '灣岸小屋',
  kimonoTime: '09:00', kimonoPrice: 30000
}
const KIMONO_OK = { slot: '09:00', innerwear: 'low_collar' }

// 一步是互動點 id，或 [id, 選項]（先互動開啟 modal，再送出選項）。
const TO_KIX = [['d1_tpe_checkin', 'carry'], 'd1_tpe_security', 'd1_tpe_gate_scan', 'd1_board_plane',
  ['d1_kix_immigration', 'ready'], 'd1_kix_baggage', 'd1_kix_customs']
const OPTIMAL = {
  1: [...TO_KIX, 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', 'd1_leave_room', 'd1_gear_thermal', 'd1_gear_beanie',
    'd1_gear_scarf_gloves', 'd1_gear_socks', 'd1_return_hotel', 'd1_sleep_finish'],
  2: ['d2_hida_arrival', 'd2_takayama_hotel', ['d2_sanmachi_stroll', 'quick'],
    ['d2_ajikura_ticket', 'take'], 'd2_hidanosato_lightup', 'd2_taxi_return'],
  3: [['d3_miyagawa_market', 'quick'], 'd3_bus_to_shirakawa', 'd3_coin_locker', 'd3_observatory_view',
    ['d3_gassho_village', 'return'], 'd3_coin_locker', 'd3_bus_to_kanazawa'],
  4: [['d4_karen_kimono', KIMONO_OK], 'd4_higashi_chaya', 'd4_kenrokuen_yukitsuri',
    ['d4_photo_spot', 'both_yukitsuri'], 'd4_kimono_return'],
  5: ['d5_omicho_brunch', 'd5_walk_to_station', ['d5_icoca_charger', 2000], 'd5_shinkansen_gate', 'd5_shinkansen_train', 'd5_tsuruga_thunderbird', 'd5_thunderbird_train', 'd5_osaka_exit_gate'],
  6: ['d6_kaiyukan_notice', 'd6_metro_ride', 'd6_coupon_counter', 'd6_pick_consumables', 'd6_pick_clothes',
    ['d6_taxfree_register', { checkout: 'separate', coupons: true }]],
  7: ['d7_customs_kiosk', 'd7_baggage_drop', 'd7_security_boarding', 'd7_kix_gate_scan', 'd7_return_flight']
}
const TYPES = ['toast', 'modal', 'dayComplete', 'tripComplete']

function checkOutcome(o) {
  assert.ok(TYPES.includes(o.type), o.type)
  assert.ok(o.title && o.message)
  assert.equal(typeof o.companionSay, 'string')
  assert.ok(SOUND_NAMES.includes(o.sound), 'unknown sound ' + o.sound)
  assert.equal(typeof o.visualUpdates, 'object')
  assert.equal(o.type === 'modal', o.modalSpec !== null)
  return o
}
function run(game, steps) {
  let out
  for (const step of steps) {
    const [id, choice] = Array.isArray(step) ? step : [step]
    out = checkOutcome(game.interact(id))
    if (choice === undefined) continue
    assert.equal(out.type, 'modal', id + ': ' + out.message)
    assert.equal(out.modalSpec.id, id)
    out = checkOutcome(game.applyModalAction(id, choice))
  }
  return out
}
function practice(day, opts, pendingConfig = CONFIRMED) {
  const game = createCampaign({ pendingConfig })
  game.loadDay(day, opts)
  return game
}
const upTo = (day, id) => {
  const steps = OPTIMAL[day]
  return steps.slice(0, steps.findIndex(s => (Array.isArray(s) ? s[0] : s) === id))
}
const hit = (game, id) => game.getState().pitfallsTriggered.includes(id)

test('skipping an activity does not earn its avoidance credit', () => {
  for (const [day, steps, risk] of [
    [1, [...TO_KIX, 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', 'd1_sleep_finish'], 'd1_shopping_with_luggage'],
    [3, OPTIMAL[3].slice(1), 'd3_missed_0950'],
    [6, OPTIMAL[6].slice(1), 'd6_kaiyukan_closed']
  ]) {
    const game = practice(day)
    const { report } = run(game, steps)
    assert.ok(!report.avoided.includes(risk), risk)
    assert.ok(!game.getState().pitfallsAvoided.includes(risk), risk)
    assert.ok(!hit(game, risk), risk)
    assert.ok(report.avoided.length > 0)
  }
})

// ---------- 最佳路線 ----------
for (let day = 1; day <= 7; day++) test(`Day ${day} optimal practice run earns S`, () => {
  const game = practice(day)
  const out = run(game, OPTIMAL[day])
  assert.equal(out.type, day === 7 ? 'tripComplete' : 'dayComplete')
  const report = game.getDayReport(day)
  assert.equal(report.grade, 'S')
  assert.ok([2, 3].includes(report.realityChecks.length))
  assert.ok(report.realityChecks.every(t => typeof t === 'string' && t.trim()))
  assert.equal(report.score, 100)
  const s = game.getState()
  assert.deepEqual(s.pitfallsTriggered, [])
  assert.ok(s.objectives.every(o => o.completed))
  assert.ok(s.stamina > 0 && s.warmth > 0)
})

test('continuous 7-day optimal run ends with an S report card', () => {
  const game = createCampaign({ pendingConfig: CONFIRMED })
  let out
  for (let day = 1; day <= 7; day++) {
    assert.equal(game.getState().currentDay, day)
    out = run(game, OPTIMAL[day])
    assert.equal(game.nextDay(), day < 7)
  }
  assert.equal(out.type, 'tripComplete')
  assert.equal(out.report.grade, 'S')
  assert.equal(out.report.days.length, 7)
  assert.deepEqual(out.report.realityChecks, out.report.days.flatMap(d => d.realityChecks))
  assert.ok(out.report.days.every(d => d.grade === 'S'))
  assert.deepEqual(out.report.pitfalls, [])
  assert.deepEqual(new Set(out.report.avoided.map(p => p.id)), new Set(Object.keys(PITFALLS)))
  assert.equal(game.getState().clock, '22:30')
})

test('key timetable moments match the itinerary', () => {
  const at = (day, id) => {
    const game = practice(day), i = upTo(day, id).length
    run(game, OPTIMAL[day].slice(0, i + 1))
    return game.getState().clock
  }
  assert.equal(practice(1).getState().clock, '12:00')
  assert.equal(at(1, 'd1_board_plane'), '17:55')
  assert.equal(at(1, 'd1_haruka_board'), '19:33')
  assert.equal(at(2, 'd2_hida_arrival'), '12:14')
  assert.equal(at(2, 'd2_sanmachi_stroll'), '16:20')
  assert.equal(at(3, 'd3_bus_to_shirakawa'), '10:40')
  assert.equal(at(3, 'd3_bus_to_kanazawa'), '17:20')
  assert.equal(at(5, 'd5_thunderbird_train'), '18:09')
})

// ---------- 契約 ----------
test('every world interactable is handled on its own day, even when used first', () => {
  for (let day = 1; day <= 7; day++) {
    const w = buildDayWorld(day)
    for (const { id } of w.interactables) {
      const out = checkOutcome(practice(day).interact(id))
      assert.notEqual(out.error, true, id)
      for (const target of Object.keys(out.visualUpdates)) {
        const item = w.interactables.find(i => i.id === target)
        assert.ok(item, target)
        item.setVisualState(out.visualUpdates[target])
      }
    }
    assert.deepEqual(DAYS[day].objectives.map(o => o.id).filter(id => !w.interactables.some(i => i.id === id)), [])
    w.dispose()
  }
})
test('unknown and other-day ids are rejected without changing state', () => {
  const game = practice(5), before = game.getState()
  for (const id of ['nope', 'd1_haruka_board', '__proto__', undefined]) assert.equal(game.interact(id).error, true)
  assert.deepEqual(game.getState(), before)
  for (const n of [0, 8, 1.5, '2']) assert.throws(() => game.loadDay(n), RangeError)
})
test('getState returns a detached snapshot', () => {
  const game = practice(2)
  const s = game.getState()
  s.winterGear.thermal = false
  s.objectives.length = 0
  s.pitfallsTriggered.push('x')
  assert.equal(game.getState().winterGear.thermal, true)
  assert.ok(game.getState().objectives.length)
  assert.deepEqual(game.getState().pitfallsTriggered, [])
})
test('modal actions need the matching open modal and a valid option', () => {
  const game = practice(5)
  assert.equal(game.applyModalAction('d5_icoca_charger', 3000).error, true)
  assert.equal(game.getState().icocaBalance, 1200)
  game.interact('d5_icoca_charger')
  for (const bad of [999, -1000, 'abc', null, undefined, {}]) {
    assert.equal(game.applyModalAction('d5_icoca_charger', bad).error, true)
  }
  assert.equal(game.getState().icocaBalance, 1200)
  game.applyModalAction('d5_icoca_charger', 3000)
  assert.equal(game.getState().icocaBalance, 4200)
  assert.equal(game.applyModalAction('d5_icoca_charger', 3000).error, true)
  game.interact('d5_icoca_charger')
  checkOutcome(game.applyModalAction('d5_icoca_charger', 'cancel'))
  assert.equal(game.getState().icocaBalance, 4200)
})
test('a finished day is locked, and an unfinished one cannot be advanced', () => {
  const game = createCampaign()
  assert.equal(game.nextDay(), false)
  run(game, OPTIMAL[1])
  const before = game.getState()
  assert.equal(game.interact('d1_wrong_train_trap').type, 'toast')
  assert.deepEqual(game.getState(), before)
})
test('repeating a finished stop or a sprung trap has no further cost', () => {
  const game = practice(1)
  run(game, TO_KIX)
  game.interact('d1_wrong_train_trap')
  const trapped = game.getState()
  game.interact('d1_wrong_train_trap')
  assert.deepEqual(game.getState(), trapped)
  run(game, ['d1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', 'd1_gear_socks'])
  const bought = game.getState()
  game.interact('d1_gear_socks')
  assert.deepEqual(game.getState(), bought)
})
test('skipping an objective costs the S grade', () => {
  const game = practice(5)
  run(game, OPTIMAL[5].slice(1))
  assert.equal(game.getDayReport(5).grade, 'A')
  assert.deepEqual(game.getDayReport(5).skipped, ['d5_omicho_brunch'])
})

// ---------- Day 1 ----------
test('Day 1: airport steps run in order and move the luggage', () => {
  const game = practice(1), stored = () => game.getState().luggageStored
  for (const [i, step] of TO_KIX.entries()) {
    const before = game.getState()
    for (const later of [...TO_KIX.slice(i + 1), 'd1_haruka_gate', 'd1_haruka_board', 'd1_wrong_train_trap']) {
      checkOutcome(game.interact([later].flat()[0]))
      assert.deepEqual(game.getState(), before, [later].flat()[0])
    }
    assert.equal(stored(), i >= 1 && i <= 5, 'before ' + [step].flat()[0])
    run(game, [step])
  }
  assert.equal(stored(), false)
  assert.equal(game.getState().clock, '18:35')
  assert.equal(game.interact('d1_haruka_board').title, '順序還沒到')
  const gate = game.interact('d1_haruka_gate')
  assert.equal(gate.nextZone, 'd1_haruka_platform')
  assert.equal(gate.ride, undefined)
  assert.equal(gate.visualUpdates.d1_haruka_gate.open, true)
  assert.equal(game.interact('d1_wrong_train_trap').title, '不需要了')
  assert.equal(game.getState().clock, '18:35')
  const board = game.interact('d1_haruka_board')
  assert.equal(board.nextZone, 'd1_osaka_b2')
  for (const id of ['d1_hotel_hearton', 'd1_go_uniqlo_street', 'd1_return_hotel', 'd1_gear_thermal']) {
    assert.equal(game.interact(id).title, '順序還沒到')
  }
  const exit = game.interact('d1_osaka_umekita_exit')
  assert.equal(exit.nextZone, 'd1_osaka_umeda')
  assert.equal(exit.visualUpdates.d1_osaka_umekita_exit.open, true)
  assert.equal(game.interact('d1_leave_room').title, '順序還沒到')
  function roundTrip(door, destination) {
    const before = game.getState()
    for (let i = 0; i < 2; i++) {
      assert.equal(game.interact(door).nextZone, 'd1_uniqlo_store')
      assert.equal(game.interact('d1_return_hotel').nextZone, destination)
    }
    assert.deepEqual(game.getState(), before)
  }
  roundTrip('d1_go_uniqlo_street', 'd1_osaka_umeda')
  assert.equal(game.interact('d1_hotel_hearton').nextZone, 'd1_hearton_room')
  roundTrip('d1_leave_room', 'd1_hearton_room')
  assert.equal(board.ride.scene, 'city')
})
test('Day 1: power bank in checked bag and missing QR code cost time', () => {
  const game = practice(1)
  run(game, [['d1_tpe_checkin', 'checked']])
  assert.equal(game.getState().clock, '13:05')
  assert.ok(hit(game, 'd1_powerbank_checked'))
  run(game, ['d1_tpe_security', 'd1_tpe_gate_scan', 'd1_board_plane'])
  assert.equal(game.getState().clock, '17:55')
  run(game, [['d1_kix_immigration', 'unready'], ...TO_KIX.slice(5)])
  assert.ok(hit(game, 'd1_vjw_unprepared'))
  assert.equal(game.getState().clock, '18:55')
  game.interact('d1_haruka_gate')
  assert.match(game.interact('d1_haruka_board').title, /19:16/)
  assert.equal(game.getState().clock, '20:03')
})
test('Day 1: UNIQLO stops selling at 21:00', () => {
  const GEAR = OPTIMAL[1].slice(-6, -2)
  const missed = game => game.getState().objectives.filter(o => o.missed).map(o => o.id)
  const best = practice(1)
  run(best, OPTIMAL[1].slice(0, -1))
  assert.equal(best.getState().clock, '20:28')
  // 晚一班車又先放行李，仍能趕在關門前結帳
  const late = practice(1)
  run(late, [...TO_KIX, 'd1_wrong_train_trap', 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', ...GEAR.slice(0, 2)])
  assert.deepEqual(missed(late), [])
  run(late, GEAR.slice(2, 3))
  assert.equal(late.getState().clock, '20:48')
  run(late, [GEAR[3]])
  assert.equal(late.getState().clock, '20:58')
  assert.deepEqual(missed(late), [])
  run(late, ['d1_sleep_finish'])
  assert.ok(!hit(late, 'missing_winter_gear'))
  assert.deepEqual(late.getDayReport(1).skipped, [])
  // 兩個雷都踩，再晚一班車，只剩兩件的時間
  const edge = practice(1)
  run(edge, [...TO_KIX.slice(0, 4), ['d1_kix_immigration', 'unready'], ...TO_KIX.slice(5), 'd1_wrong_train_trap', 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit'])
  assert.equal(edge.getState().clock, '20:33')
  run(edge, GEAR.slice(0, 2))
  assert.equal(edge.getState().clock, '20:53')
  assert.deepEqual(missed(edge), GEAR.slice(2))
  const shut = edge.getState()
  edge.interact(GEAR[2])
  assert.deepEqual(edge.getState(), shut)
  run(edge, ['d1_hotel_hearton', 'd1_sleep_finish'])
  assert.ok(hit(edge, 'missing_winter_gear'))
})
test('Day 1: skipping the airport is free but earns no avoidance credit', () => {
  for (const before of [[], TO_KIX.slice(0, 1)]) {
    const game = practice(1)
    run(game, before)
    const out = game.interact('d1_skip_airport')
    assert.equal(out.nextZone, 'd1_kix_arrival')
    assert.equal(game.getState().clock, '18:35')
    assert.equal(game.getState().luggageStored, false)
    const { report } = run(game, OPTIMAL[1].slice(TO_KIX.length))
    assert.equal(report.score, 100)
    assert.ok(!report.avoided.includes('d1_vjw_unprepared'))
    assert.equal(report.avoided.includes('d1_powerbank_checked'), before.length > 0)
  }
})
test('Day 1: airport trap and shopping with luggage', () => {
  const game = practice(1)
  run(game, TO_KIX)
  game.interact('d1_wrong_train_trap')
  assert.ok(hit(game, 'd1_wrong_train'))
  game.interact('d1_haruka_gate')
  game.interact('d1_haruka_board')
  game.interact('d1_osaka_umekita_exit')
  const a = game.getState()
  assert.equal(a.luggageStored, false)
  game.interact('d1_gear_thermal')
  const b = game.getState()
  assert.ok(hit(game, 'd1_shopping_with_luggage'))
  game.interact('d1_hotel_hearton')
  assert.equal(game.getState().luggageStored, true)
  const c = game.getState()
  game.interact('d1_gear_beanie')
  assert.equal(a.stamina - b.stamina, 2 * (c.stamina - game.getState().stamina))
})
test('Day 1: each gear item raises the warmth cap and dresses the companion', () => {
  const game = practice(1)
  run(game, [...TO_KIX, 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton'])
  let cap = game.getState().warmthMax
  for (const id of ['thermal', 'beanie', 'scarf_gloves', 'socks']) {
    game.interact('d1_gear_' + id)
    assert.ok(game.getState().warmthMax > cap)
    cap = game.getState().warmthMax
  }
  assert.equal(cap, 100)
  assert.deepEqual(game.getState().companionAppearance,
    { hasThermal: true, hasBeanie: true, hasScarfGloves: true, hasSocks: true, wearingKimono: false })
})
test('missing gear carries into the snow days and keeps draining warmth', () => {
  const cold = createCampaign({ pendingConfig: CONFIRMED }), warm = createCampaign({ pendingConfig: CONFIRMED })
  run(cold, OPTIMAL[1].filter(id => id !== 'd1_gear_socks' && id !== 'd1_gear_beanie'))
  run(warm, OPTIMAL[1])
  assert.ok(hit(cold, 'missing_winter_gear'))
  assert.equal(cold.getDayReport(1).grade, 'A')
  for (const g of [cold, warm]) g.nextDay()
  assert.equal(cold.getState().winterGear.socks, false)
  assert.match(cold.interact('d2_hida_arrival').warning, /防寒/)
  assert.equal(warm.interact('d2_hida_arrival').warning, undefined)
  run(cold, OPTIMAL[2].slice(1)); run(warm, OPTIMAL[2].slice(1))
  assert.ok(cold.getState().warmth < warm.getState().warmth - 20)
  assert.ok(cold.getState().stamina < warm.getState().stamina)
})
test('practice snow days give full gear by default but can test missing gear', () => {
  assert.ok(Object.values(practice(2).getState().winterGear).every(Boolean))
  const game = practice(3, { winterGear: false })
  assert.ok(Object.values(game.getState().winterGear).every(v => !v))
  assert.ok(hit(game, 'missing_winter_gear'))
  assert.equal(practice(3, { winterGear: { socks: false } }).getState().winterGear.thermal, true)
})

// ---------- Day 2 ----------
test('Day 2: lingering loses the 16:30 ticket but skipping dinner saves the light-up', () => {
  const game = practice(2)
  run(game, [...OPTIMAL[2].slice(0, 2), ['d2_sanmachi_stroll', 'linger']])
  assert.equal(game.getState().clock, '16:55')
  assert.ok(hit(game, 'd2_late_ajikura'))
  run(game, [['d2_ajikura_ticket', 'skip'], 'd2_hidanosato_lightup'])
  assert.ok(!hit(game, 'd2_missed_lightup'))
  assert.equal(run(game, ['d2_taxi_return']).type, 'dayComplete')
})
test('Day 2: waiting for a late table misses the light-up, day is still finishable', () => {
  const game = practice(2)
  run(game, [...OPTIMAL[2].slice(0, 2), ['d2_sanmachi_stroll', 'linger'], ['d2_ajikura_ticket', 'wait'], 'd2_hidanosato_lightup'])
  assert.ok(hit(game, 'd2_missed_lightup'))
  assert.equal(game.getState().objectives.find(o => o.id === 'd2_hidanosato_lightup').completed, false)
  assert.equal(run(game, ['d2_taxi_return']).type, 'dayComplete')
})
test('Day 2: on-time ticket modal refuses late-only options', () => {
  const game = practice(2)
  run(game, upTo(2, 'd2_ajikura_ticket'))
  game.interact('d2_ajikura_ticket')
  assert.equal(game.applyModalAction('d2_ajikura_ticket', 'wait').error, true)
})
test('Day 2: shuttle requires the light-up stop and is gone after a late dinner', () => {
  const game = practice(2)
  game.interact('d2_night_bus_trap')
  assert.ok(!hit(game, 'd2_night_bus'))
  run(game, [...OPTIMAL[2].slice(0, 2), ['d2_sanmachi_stroll', 'linger'], ['d2_ajikura_ticket', 'wait'], 'd2_hidanosato_lightup'])
  const before = game.getState()
  game.interact('d2_night_bus_trap')
  assert.ok(hit(game, 'd2_night_bus'))
  assert.ok(game.getState().warmth < before.warmth)
})

// ---------- Day 3 ----------
test('Day 3: lingering misses 09:50 and still reaches Shirakawa later', () => {
  const game = practice(3)
  run(game, [['d3_miyagawa_market', 'linger'], 'd3_bus_to_shirakawa'])
  assert.ok(hit(game, 'd3_missed_0950'))
  assert.ok(game.getState().clock > '10:40')
  assert.equal(run(game, OPTIMAL[3].slice(2)).type, 'dayComplete')
  assert.equal(game.getDayReport(3).grade, 'B')
})
test('Day 3: direct Kanazawa trap', () => {
  const game = practice(3)
  game.interact('d3_direct_kanazawa_trap')
  assert.ok(hit(game, 'd3_direct_kanazawa'))
})
test('Day 3: locker toggles and drives the movement multiplier', () => {
  const game = practice(3)
  run(game, upTo(3, 'd3_coin_locker'))
  assert.equal(game.getSpeedMultiplier(), .75)
  assert.equal(game.getSpeedMultiplier({ onSlope: true }), .35)
  assert.equal(game.interact('d3_coin_locker').visualUpdates.d3_coin_locker.stored, true)
  assert.equal(game.getSpeedMultiplier({ onSlope: true }), 1)
  assert.equal(game.interact('d3_coin_locker').visualUpdates.d3_coin_locker.stored, false)
  assert.equal(game.getState().luggageStored, false)
  assert.equal(game.getSpeedMultiplier(), .75)
})
test('Day 3: slope helper warns once, storing luggage in time avoids the pitfall', () => {
  const game = practice(3)
  run(game, upTo(3, 'd3_coin_locker'))
  const before = game.getState().stamina
  assert.match(checkOutcome(game.onSlopeWithLuggage()).companionSay, /寄行李/)
  const after = game.getState().stamina
  assert.ok(after < before)
  assert.equal(game.onSlopeWithLuggage(), null)
  assert.equal(game.getState().stamina, after)
  run(game, OPTIMAL[3].slice(2))
  assert.ok(!hit(game, 'd3_luggage_on_slope'))
  assert.equal(practice(1).onSlopeWithLuggage(), null)
})
test('Day 3: observatory with luggage is a pitfall with a heavy stamina cost', () => {
  const cost = stored => {
    const game = practice(3)
    run(game, upTo(3, 'd3_coin_locker'))
    if (stored) game.interact('d3_coin_locker')
    const before = game.getState().stamina
    game.interact('d3_observatory_view')
    assert.equal(hit(game, 'd3_luggage_on_slope'), !stored)
    return before - game.getState().stamina
  }
  assert.ok(cost(false) >= cost(true) + 20)
})
test('Day 3: the Kanazawa bus will not leave without luggage from the locker', () => {
  const game = practice(3)
  run(game, OPTIMAL[3].slice(0, 5))
  const before = game.getState()
  const out = game.interact('d3_bus_to_kanazawa')
  assert.equal(out.type, 'toast')
  assert.match(out.message, /寄物櫃/)
  assert.equal(game.getState().clock, before.clock)
  assert.equal(run(game, OPTIMAL[3].slice(5)).type, 'dayComplete')
})
test('Day 3: lingering in the village misses 15:55', () => {
  const game = practice(3)
  run(game, [...OPTIMAL[3].slice(0, 4), ['d3_gassho_village', 'linger'], ...OPTIMAL[3].slice(5)])
  assert.ok(hit(game, 'd3_missed_1555'))
  assert.ok(game.getState().clock > '17:20')
})

// ---------- Day 4 ----------
test('Day 4: unconfirmed kimono details trigger the reminder only', () => {
  const game = practice(4, {}, {})
  const out = game.interact('d4_karen_kimono')
  assert.match(out.message, /待確認/)
  assert.ok(hit(game, 'd4_kimono_unconfirmed'))
  const yen = game.getState().yen
  game.applyModalAction('d4_karen_kimono', KIMONO_OK)
  assert.equal(game.getState().yen, yen, 'an unknown price must not be invented')
  run(game, OPTIMAL[4].slice(1))
  assert.equal(game.getDayReport(4).score, 98)
  assert.equal(game.getDayReport(4).grade, 'S')
})
test('Day 4: confirmed slot and price drive clock, modal default and payment', () => {
  const game = practice(4, {}, { ...CONFIRMED, kimonoTime: '10:30', kimonoPrice: 45678 })
  assert.equal(game.getState().clock, '10:00')
  const { modalSpec } = game.interact('d4_karen_kimono')
  assert.equal(modalSpec.fields.find(f => f.key === 'slot').value, '10:30')
  const yen = game.getState().yen
  game.applyModalAction('d4_karen_kimono', { slot: '10:30', innerwear: 'low_collar' })
  assert.equal(yen - game.getState().yen, 45678)
  assert.equal(game.getState().wearingKimono, true)
  assert.equal(game.getState().clock, '11:30')
})
test('Day 4: picking 09:00 or 10:30 always differs by 90 minutes', () => {
  for (const kimonoTime of ['pending', '09:00', '10:30']) {
    const clocks = ['09:00', '10:30'].map(slot => {
      const game = practice(4, {}, { ...CONFIRMED, kimonoTime })
      run(game, [['d4_karen_kimono', { slot, innerwear: 'low_collar' }]])
      return game.getState().clock
    })
    assert.deepEqual(clocks, ['10:00', '11:30'])
  }
})
test('Day 4: high collar, thin shoes and a wrong photo frame', () => {
  const game = practice(4)
  game.interact('d4_thin_shoes_trap')
  assert.ok(hit(game, 'd4_thin_shoes'))
  run(game, [['d4_karen_kimono', { slot: '09:00', innerwear: 'high_collar' }], ...OPTIMAL[4].slice(1, 3)])
  assert.ok(hit(game, 'd4_innerwear_exposed'))
  game.interact('d4_photo_spot')
  assert.equal(game.applyModalAction('d4_photo_spot', 'too_close').type, 'modal')
  assert.equal(game.applyModalAction('d4_photo_spot', 'both_yukitsuri').type, 'toast')
  run(game, ['d4_kimono_return'])
  assert.equal(game.getState().wearingKimono, false)
})
test('Day 4: a late custom slot leads to a late return', () => {
  const game = practice(4, {}, { ...CONFIRMED, kimonoTime: '14:30' })
  run(game, [['d4_karen_kimono', { slot: '14:30', innerwear: 'low_collar' }], ...OPTIMAL[4].slice(1)])
  assert.ok(hit(game, 'd4_late_return'))
})

// ---------- Day 5 ----------
test('Day 5: Osaka fare adjustment works with an empty wallet, then charges once', () => {
  const game = practice(5, { yen: 0 })
  const start = game.getState().clock
  assert.equal(game.interact('d5_shinkansen_train').title, '順序還沒到')
  const entry = game.interact('d5_shinkansen_gate')
  assert.deepEqual(entry.visualUpdates.d5_shinkansen_gate, { completed: true, open: true })
  assert.equal(entry.nextZone, undefined)
  assert.equal(entry.ride, undefined)
  assert.equal(game.getState().clock, start)
  assert.match(entry.companionSay, /2,310/)
  assert.equal(game.interact('d5_tsuruga_thunderbird').title, '順序還沒到')
  assert.equal(game.interact('d5_tsuruga_wrong_exit').title, '順序還沒到')
  const shinkansen = game.interact('d5_shinkansen_train')
  assert.equal(shinkansen.nextZone, 'd5_tsuruga')
  assert.equal(shinkansen.ride.scene, 'snow')
  assert.equal(game.interact('d5_thunderbird_train').title, '順序還沒到')
  const transfer = game.interact('d5_tsuruga_thunderbird')
  assert.equal(transfer.nextZone, undefined)
  assert.equal(transfer.ride, undefined)
  assert.deepEqual(transfer.visualUpdates.d5_tsuruga_thunderbird, { completed: true, open: true })
  assert.equal(game.getState().clock, '16:16')
  assert.equal(game.interact('d5_osaka_exit_gate').title, '順序還沒到')
  const thunderbird = game.interact('d5_thunderbird_train')
  assert.equal(thunderbird.nextZone, 'd5_osaka_arrival')
  assert.equal(thunderbird.ride.scene, 'city')
  assert.equal(game.getState().icocaBalance, 1200)
  const exit = 'd5_osaka_exit_gate'
  for (const amount of [1000, 2000]) {
    const blocked = checkOutcome(game.interact(exit))
    assert.deepEqual(blocked.visualUpdates[exit], { error: true, open: false })
    assert.equal(blocked.modalSpec.id, exit)
    assert.ok(hit(game, 'd5_icoca_short'))
    assert.equal(game.applyModalAction(exit, 500).error, true)
    checkOutcome(game.applyModalAction(exit, amount))
  }
  const end = game.interact(exit)
  assert.equal(end.type, 'dayComplete')
  assert.deepEqual(end.visualUpdates[exit], { completed: true, error: false, open: true })
  game.interact(exit)
  assert.equal(game.getState().icocaBalance, 4200 - ICOCA_FARE)
  assert.ok(game.getState().yen >= 0)
  assert.equal(game.getState().clock, '18:09')
})
test('Day 5: exact fare is enough only charged at Osaka', () => {
  const game = practice(5, { icocaBalance: 2310 })
  assert.equal(game.getState().objectives.find(o => o.id === 'd5_icoca_charger').completed, true)
  run(game, OPTIMAL[5].slice(3, -1))
  assert.equal(game.getState().icocaBalance, 2310)
  assert.equal(game.interact('d5_osaka_exit_gate').type, 'dayComplete')
  assert.equal(game.getState().icocaBalance, 0)
  const short = practice(5, { icocaBalance: 2309 })
  assert.equal(run(short, OPTIMAL[5].slice(3)).type, 'modal')
})
test('Day 5: an empty wallet cannot soft-lock the ICOCA charger', () => {
  const game = practice(5, { yen: 0 })
  run(game, [['d5_icoca_charger', 3000]])
  assert.equal(game.getState().icocaBalance, 4200)
  assert.ok(game.getState().yen >= 0)
})
test('Day 5: wrong Tsuruga exit after the gate', () => {
  const game = practice(5)
  game.interact('d5_tsuruga_wrong_exit')
  assert.ok(!hit(game, 'd5_wrong_exit'))
  run(game, [...OPTIMAL[5].slice(0, 5), 'd5_tsuruga_wrong_exit'])
  assert.ok(hit(game, 'd5_wrong_exit'))
  run(game, ['d5_tsuruga_thunderbird', 'd5_thunderbird_train'])
  assert.equal(game.getState().clock, '18:09')
})

// ---------- Day 6 ----------
test('Day 6: aquarium trap wastes two hours', () => {
  const game = practice(6)
  game.interact('d6_kaiyukan_trap')
  assert.ok(hit(game, 'd6_kaiyukan_closed'))
  assert.equal(game.getState().clock, '12:30')
})
test('Day 6: mixed checkout and unused coupons are separate pitfalls', () => {
  for (const [checkout, coupons] of [['mixed', true], ['separate', false], ['mixed', false]]) {
    const game = practice(6)
    run(game, [...OPTIMAL[6].slice(0, 5), ['d6_taxfree_register', { checkout, coupons }]])
    assert.equal(hit(game, 'd6_mixed_checkout'), checkout === 'mixed')
    assert.equal(hit(game, 'd6_coupons_unused'), !coupons)
  }
})
test('Day 6: coupons must be collected before they can be applied', () => {
  const game = practice(6)
  run(game, ['d6_pick_consumables'])
  assert.equal(game.interact('d6_taxfree_register').type, 'toast')
  run(game, ['d6_pick_clothes'])
  game.interact('d6_taxfree_register')
  assert.equal(game.applyModalAction('d6_taxfree_register', { checkout: 'separate', coupons: true }).error, true)
  game.applyModalAction('d6_taxfree_register', { checkout: 'separate', coupons: false })
  assert.ok(hit(game, 'd6_coupons_unused'))
})

// ---------- Day 7 ----------
test('Day 7: baggage before customs is critical and cannot be undone', () => {
  const game = practice(7)
  assert.equal(game.interact('d7_security_boarding').type, 'toast')
  const out = game.interact('d7_baggage_drop')
  assert.equal(out.severity, 'critical')
  assert.ok(hit(game, 'd7_baggage_before_customs'))
  const end = run(game, ['d7_customs_kiosk', 'd7_security_boarding', 'd7_kix_gate_scan', 'd7_return_flight'])
  assert.equal(end.type, 'tripComplete')
  assert.equal(end.report.grade, 'B')
  assert.ok(end.report.pitfalls.some(p => p.id === 'd7_baggage_before_customs' && p.tip))
  assert.equal(end.report.days.filter(d => d.grade === null).length, 6)
})
test('Day 7: customs first keeps the refund flow clean', () => {
  const game = practice(7)
  game.interact('d7_customs_kiosk')
  assert.equal(game.getState().customsScanned, true)
  game.interact('d7_baggage_drop')
  assert.ok(!hit(game, 'd7_baggage_before_customs'))
  assert.equal(game.getState().luggageStored, true)
})

// ---------- 連續闖關繼承與最差路線 ----------
test('campaign carries money, stamina and pitfalls; loadDay starts fresh', () => {
  const game = createCampaign({ pendingConfig: CONFIRMED })
  run(game, [...TO_KIX, 'd1_wrong_train_trap', ...OPTIMAL[1].slice(TO_KIX.length)])
  const end = game.getState()
  game.nextDay()
  const next = game.getState()
  assert.equal(next.mode, 'campaign')
  assert.equal(next.yen, end.yen)
  assert.ok(next.stamina >= end.stamina)
  assert.ok(hit(game, 'd1_wrong_train'))
  assert.equal(next.luggageStored, false)
  game.loadDay(2)
  assert.equal(game.getState().mode, 'practice')
  assert.deepEqual(game.getState().pitfallsTriggered, [])
  game.startCampaign()
  assert.equal(game.getState().currentDay, 1)
  assert.equal(game.getState().mode, 'campaign')
})
test('worst campaign triggers every pitfall and still finishes with C', () => {
  const game = createCampaign({ pendingConfig: { kimonoTime: '14:30' } })
  const bad = {
    1: [['d1_tpe_checkin', 'checked'], 'd1_tpe_security', 'd1_tpe_gate_scan', 'd1_board_plane', ['d1_kix_immigration', 'unready'],
      'd1_kix_baggage', 'd1_kix_customs', 'd1_wrong_train_trap', 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_gear_socks', 'd1_hotel_hearton', 'd1_sleep_finish'],
    2: ['d2_hida_arrival', ['d2_sanmachi_stroll', 'linger'], ['d2_ajikura_ticket', 'wait'],
      'd2_hidanosato_lightup', 'd2_night_bus_trap', 'd2_taxi_return'],
    3: ['d3_direct_kanazawa_trap', ['d3_miyagawa_market', 'linger'], 'd3_bus_to_shirakawa',
      'd3_observatory_view', ['d3_gassho_village', 'linger'], 'd3_bus_to_kanazawa'],
    4: ['d4_thin_shoes_trap', ['d4_karen_kimono', { slot: '14:30', innerwear: 'high_collar' }], ...OPTIMAL[4].slice(1)],
    5: ['d5_shinkansen_gate', 'd5_shinkansen_train', 'd5_tsuruga_wrong_exit', 'd5_tsuruga_thunderbird', 'd5_thunderbird_train', ['d5_osaka_exit_gate', 3000], 'd5_osaka_exit_gate'],
    6: ['d6_kaiyukan_trap', 'd6_pick_consumables', 'd6_pick_clothes', ['d6_taxfree_register', { checkout: 'mixed', coupons: false }]],
    7: ['d7_baggage_drop', 'd7_security_boarding', 'd7_kix_gate_scan', 'd7_return_flight']
  }
  let out
  for (let day = 1; day <= 7; day++) { out = run(game, bad[day]); game.nextDay() }
  assert.equal(out.type, 'tripComplete')
  assert.equal(out.report.grade, 'C')
  assert.deepEqual(new Set(game.getState().pitfallsTriggered), new Set(Object.keys(PITFALLS)))
  assert.deepEqual(game.getState().pitfallsAvoided, [])
  const s = game.getState()
  for (const v of [s.stamina, s.warmth, s.yen, out.report.score]) assert.ok(v >= 0)
})

// ---------- pendingStore ----------
test('pendingStore edits are visible live in state, dialogue and Day 4 start', () => {
  const map = new Map()
  const storage = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
  const pendingStore = createPendingStore({ storage })
  const game = createCampaign({ pendingStore })
  game.loadDay(4)
  assert.equal(game.getState().pendingCount, 5)
  assert.equal(game.getState().clock, '08:30')
  pendingStore.update({ kimonoTime: '10:30' })
  assert.equal(game.getState().pendingCount, 4)
  assert.equal(game.getState().clock, '10:00')
  game.updatePendingConfig({ kimonoPrice: 40000, takayamaHotel: '測試旅館' })
  assert.equal(pendingStore.unresolvedCount(), 2)
  game.interact('d4_karen_kimono')
  assert.ok(!hit(game, 'd4_kimono_unconfirmed'))
  game.loadDay(2)
  game.interact('d2_hida_arrival')
  assert.match(game.interact('d2_takayama_hotel').message, /測試旅館/)
  assert.equal(createPendingStore({ storage }).get().takayamaHotel.name, '測試旅館')
})
test('campaign accepts the world-config shape as pendingConfig', () => {
  const store = createPendingStore({ storage: null })
  store.update(CONFIRMED)
  assert.equal(createCampaign({ pendingConfig: store.toWorldConfig() }).getState().pendingCount, 0)
})

// ---------- audio ----------
test('audio is a silent no-op without Web Audio', () => {
  assert.equal(globalThis.AudioContext, undefined)
  for (const name of [...SOUND_NAMES, 'nope']) assert.equal(playSound(name), false)
  setMuted(true); assert.equal(isMuted(), true)
  setMuted(false); assert.equal(isMuted(), false)
})
test('audio schedules nodes when available, respects mute, survives failures', t => {
  let started = 0, stopped = 0, broken = false
  const param = () => ({ value: 0, setValueAtTime(v) { assert.ok(Number.isFinite(v)) },
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime(v) { assert.ok(v > 0) } })
  const node = () => ({ connect(n) { return n }, disconnect() {}, gain: param(), frequency: param(), Q: param(),
    start() { started++ }, stop() { stopped++ } })
  globalThis.AudioContext = class {
    currentTime = 0; sampleRate = 8000; state = 'suspended'; destination = {}
    resume() { this.state = 'running'; return Promise.resolve() }
    createGain() { return node() }
    createBiquadFilter() { return node() }
    createBufferSource() { return node() }
    createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) } }
    createOscillator() { if (broken) throw new Error('audio device lost'); return node() }
  }
  t.after(() => { delete globalThis.AudioContext; setMuted(false) })
  for (const name of SOUND_NAMES) {
    const before = started
    assert.equal(playSound(name), true, name)
    assert.ok(started > before, name)
  }
  assert.equal(started, stopped, 'every source is given a stop time')
  assert.equal(playSound('nope'), false)
  setMuted(true)
  const before = started
  assert.equal(playSound('success'), false)
  assert.equal(started, before)
  setMuted(false)
  broken = true
  assert.equal(playSound('success'), false)
})

test('replayDay restores the start of the day and keeps earlier campaign days', () => {
  const c = createCampaign()
  run(c, TO_KIX)
  c.interact('d1_wrong_train_trap')
  c.interact('d1_haruka_gate')
  c.interact('d1_haruka_board')
  c.interact('d1_osaka_umekita_exit')
  c.interact('d1_hotel_hearton')
  c.interact('d1_sleep_finish')
  c.nextDay()
  const start = c.getState()
  for (let i = 0; i < 2; i++) {
    c.interact('d2_hida_arrival')
    c.interact('d2_takayama_hotel')
    assert.deepEqual(c.replayDay(), start)
  }
  assert.equal(start.mode, 'campaign')
  assert.ok(start.pitfallsTriggered.includes('d1_wrong_train'))
  assert.ok(c.getDayReport(1))
})


test('Day 3 & Day 5: boarding transit marks skipped earlier stop un-interactable', () => {
  const d3 = practice(3)
  d3.interact('d3_bus_to_shirakawa')
  assert.equal(d3.getState().clock, '10:40')
  assert.equal(d3.getState().objectives.find(o => o.id === 'd3_miyagawa_market').missed, true)
  const afterBoard = d3.getState()
  const attempt = d3.interact('d3_miyagawa_market')
  assert.equal(attempt.type, 'toast')
  assert.ok(!hit(d3, 'd3_missed_0950'))
  assert.deepEqual(d3.getState(), afterBoard)

  const d5 = practice(5)
  d5.interact('d5_icoca_charger')
  d5.applyModalAction('d5_icoca_charger', 2000)
  d5.interact('d5_shinkansen_gate')
  assert.equal(d5.getState().objectives.find(o => o.id === 'd5_omicho_brunch').missed, true)
  const d5After = d5.getState()
  d5.interact('d5_omicho_brunch')
  assert.deepEqual(d5.getState(), d5After)
})

test('Day 4: late confirmed kimono slot hides past slots and never rolls clock backward', () => {
  const game = practice(4, {}, { ...CONFIRMED, kimonoTime: { status: 'custom', custom: '13:00' } })
  assert.equal(game.getState().clock, '12:30')
  const { modalSpec } = game.interact('d4_karen_kimono')
  const slotField = modalSpec.fields.find(f => f.key === 'slot')
  assert.deepEqual(slotField.options.map(o => o.value), ['13:00'])
  assert.equal(game.applyModalAction('d4_karen_kimono', { slot: '09:00', innerwear: 'low_collar' }).error, true)
  game.applyModalAction('d4_karen_kimono', { slot: '13:00', innerwear: 'low_collar' })
  assert.equal(game.getState().clock, '14:00')
})

test('pendingStore survives SecurityError when globalThis.indexedDB getter throws', t => {
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB')
  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    get() { throw new Error('SecurityError: The operation is insecure.') }
  })
  t.after(() => {
    if (desc) Object.defineProperty(globalThis, 'indexedDB', desc)
    else delete globalThis.indexedDB
  })
  const store = createPendingStore({ storage: null })
  assert.equal(store.imagesPersistent, false)
  assert.equal(store.unresolvedCount(), 5)
})

test('Day 3: optional shuttle requires storage and costs two fares and ten minutes', () => {
  const g = practice(3)
  run(g, OPTIMAL[3].slice(0,2))
  assert.ok(!g.interact('d3_shuttle_bus').moveTo)
  g.interact('d3_coin_locker')
  const before = g.getState()
  const shuttle = g.interact('d3_shuttle_bus')
  assert.equal(shuttle.moveTo, 'd3_observatory_view')
  assert.equal(shuttle.ride.scene, 'snow')
  assert.equal(before.yen - g.getState().yen, 600)
  const minutes = clock => clock.split(':').reduce((h,m) => 60*h + Number(m), 0)
  assert.equal(minutes(g.getState().clock) - minutes(before.clock), 10)
  assert.equal(run(g, OPTIMAL[3].slice(3)).type, 'dayComplete')
})

test('Day 4: reminders are optional and the garden can come first', () => {
  const g = createCampaign({ mutePendingReminders: true })
  g.loadDay(4)
  const out = g.interact('d4_karen_kimono')
  assert.doesNotMatch(out.message + out.companionSay, /待確認|待補齊/)
  g.applyModalAction('d4_karen_kimono', KIMONO_OK)
  const [, street, garden, photo, back] = OPTIMAL[4]
  assert.equal(run(g, [garden, photo, street, back]).report.score, 100)
  g.setMutePendingReminders(false)
  g.loadDay(4)
  g.interact('d4_karen_kimono')
  assert.ok(hit(g, 'd4_kimono_unconfirmed'))
})

test('transit leads to the zone containing the next stop', () => {
  for (const day of [1, 2, 3, 5, 6, 7]) {
    const world = buildDayWorld(day)
    const game = practice(day)
    let zone = world.zones[0].id
    for (const step of OPTIMAL[day]) {
      const id = Array.isArray(step) ? step[0] : step
      assert.equal(world.interactables.find(i => i.id === id).zoneId, zone, id)
      const out = run(game, [step])
      if (out.nextZone) zone = out.nextZone
      if ((out.nextZone && !['d7_security_boarding', 'd1_tpe_security', 'd1_kix_customs', 'd1_haruka_gate', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', 'd1_leave_room', 'd1_return_hotel', 'd5_walk_to_station'].includes(id)) || ['d3_bus_to_kanazawa', 'd7_return_flight'].includes(id)) {
        assert.ok(out.ride.label && ['flight', 'snow', 'city', 'tunnel'].includes(out.ride.scene), id)
      }
    }
    world.dispose()
  }
})


test('tripReport preserves real pendingItems and flags pendingRemindersMuted when muted', () => {
  const game = createCampaign({ mutePendingReminders: true })
  const report = game.getTripReport()
  assert.equal(report.pendingRemindersMuted, true)
  assert.equal(report.pendingItems.length, 5)
  game.setMutePendingReminders(false)
  assert.equal(game.getTripReport().pendingRemindersMuted, false)
})

// ---------- 分界時間與評級門檻 ----------
test('time cutoffs hold right at the boundary', () => {
  // 味藏天國：16:20 收手後再去放行李，16:40 仍是頭批
  const d2 = practice(2)
  run(d2, ['d2_hida_arrival', ['d2_sanmachi_stroll', 'quick'], 'd2_takayama_hotel', ['d2_ajikura_ticket', 'take']])
  assert.equal(d2.getState().clock, '18:15')

  // 15:55 巴士：剛好 15:55 趕上，16:05 錯過
  for (const [toggles, missed] of [[5, false], [7, true]]) {
    const d3 = practice(3)
    run(d3, [...OPTIMAL[3].slice(0, 5), ...Array(toggles).fill('d3_coin_locker'), 'd3_bus_to_kanazawa'])
    assert.equal(hit(d3, 'd3_missed_1555'), missed)
  }

  // 和服 17:00 歸還：12:30 著裝剛好準時，12:31 逾時
  for (const [slot, late] of [['12:30', false], ['12:31', true]]) {
    const d4 = practice(4, {}, { ...CONFIRMED, kimonoTime: slot })
    run(d4, [['d4_karen_kimono', { slot, innerwear: 'low_collar' }], ...OPTIMAL[4].slice(1)])
    assert.equal(hit(d4, 'd4_late_return'), late)
  }
})
test('B and C grades split at 65 points', () => {
  const start = ['d3_direct_kanazawa_trap', ['d3_miyagawa_market', 'linger'], 'd3_bus_to_shirakawa', 'd3_observatory_view']
  for (const [extra, score, grade] of [[['d3_coin_locker', 'd3_coin_locker'], 67, 'B'], [[], 64, 'C']]) {
    const game = practice(3)
    run(game, [...start, ...extra, ['d3_gassho_village', 'return'], 'd3_bus_to_kanazawa'])
    assert.equal(game.getDayReport(3).score, score)
    assert.equal(game.getDayReport(3).grade, grade)
  }
})
