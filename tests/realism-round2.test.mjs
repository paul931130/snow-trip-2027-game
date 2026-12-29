import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { buildDayWorld } from '../src/world/index.js'
import { createCampaign } from '../src/game/campaign.js'
import { DynamicSign } from '../src/world/materials.js'

function open(t, day, zone) {
  const w = buildDayWorld(day)
  t.after(() => w.dispose())
  if (zone) w.setZone(zone)
  w.group.updateMatrixWorld(true)
  return w
}
const local = (w, id) => {
  const item = w.interactables.find(i => i.id === id), zone = w.getZone(item.zoneId)
  return { zone: item.zoneId, x: item.position[0] - zone.offset[0], z: item.position[2] - zone.offset[1], floor: w.getGroundHeight(item.position[0], item.position[2]) }
}
const texts = w => { const out = []; w.group.traverse(o => { if (o instanceof DynamicSign) out.push(o.userData.text) }); return out.join('\n') }

test('only the zone the player stands in is drawn', t => {
  const w = open(t, 5)
  const shown = () => w.zones.map(z => w.group.getObjectByName('zone-' + z.id)).filter(g => g.visible).map(g => g.name)
  for (const zone of w.zones) { w.setZone(zone.id); assert.deepEqual(shown(), ['zone-' + zone.id]) }
})

test('Taoyuan checks in on 1F and clears security one escalator up on 3F', t => {
  const w = open(t, 1, 'd1_tpe_hall')
  assert.equal(local(w, 'd1_tpe_checkin').floor, 0)
  assert.equal(local(w, 'd1_tpe_security').floor, 3.6)
})

test('the morning market is on the east bank and the bus centre across the river to the west', t => {
  const w = open(t, 3, 'd3_takayama_morning')
  assert.ok(local(w, 'd3_miyagawa_market').x > 3.7)
  assert.ok(local(w, 'd3_bus_to_shirakawa').x < -3.7)
  const [ox, oz] = w.getZone('d3_takayama_morning').offset
  assert.ok(w.getGroundHeight(ox, oz + 1.5) > .5, '鍛冶橋要跨過宮川')
})

test('Takayama station faces east: bus centre to the north, dinner to the south, old town across the river', t => {
  const w = open(t, 2, 'd2_takayama_town')
  assert.ok(local(w, 'd2_ajikura_ticket').z > 14)
  assert.ok(local(w, 'd2_sanmachi_stroll').x > 6)
  assert.match(texts(w), /高山濃飛バスセンター/)
})

test('Omicho is a separate place from Kanazawa station, and the Shinkansen leaves from upstairs', t => {
  const w = open(t, 5)
  assert.equal(local(w, 'd5_omicho_brunch').zone, 'd5_omicho')
  assert.equal(local(w, 'd5_walk_to_station').zone, 'd5_omicho')
  assert.equal(local(w, 'd5_shinkansen_gate').floor, 0)
  assert.ok(local(w, 'd5_shinkansen_train').floor >= 3)
  assert.doesNotMatch(texts(w), /つるぎ/)
  const seat = new Vector3(...w.interactables.find(i => i.id === 'd5_shinkansen_train').position)
  assert.ok(seat.y > 4)
})

test('Umeda and Shinsaibashi are joined by the Midosuji line, which now ends at Minoh-kayano', t => {
  const w = open(t, 6)
  assert.equal(w.zones[0].id, 'd6_umeda')
  assert.equal(local(w, 'd6_metro_ride').zone, 'd6_umeda')
  for (const id of ['d6_coupon_counter', 'd6_taxfree_register']) assert.equal(local(w, id).zone, 'd6_osaka')
  assert.doesNotMatch(texts(w), /千里中央/)
  const game = createCampaign()
  game.loadDay(6)
  const out = game.interact('d6_metro_ride')
  assert.equal(out.nextZone, 'd6_osaka')
  assert.equal(out.ride.scene, 'tunnel')
})

test('the night village stays cheap: four live lamps and merged houses', t => {
  const w = open(t, 2, 'd2_hidanosato')
  let lamps = 0, meshes = 0
  w.group.traverseVisible(o => { if (o.isPointLight || o.isSpotLight) lamps++; if (o.isMesh) meshes++ })
  assert.equal(lamps, 4)
  assert.ok(meshes < 420, `${meshes} 個網格`)
})

test('leaving the market without brunch moves the guidance on to the station', () => {
  const game = createCampaign()
  game.loadDay(5)
  assert.equal(game.interact('d5_walk_to_station').nextZone, 'd5_kanazawa')
  const { objectives } = game.getState()
  assert.equal(objectives.find(o => o.id === 'd5_omicho_brunch').missed, true)
  assert.equal(objectives.find(o => !o.completed && !o.missed).id, 'd5_icoca_charger')
})
