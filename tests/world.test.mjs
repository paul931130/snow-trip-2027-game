import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { buildDayWorld, createCompanion, createRideVignette } from '../src/world/index.js'
import { findStandPoint, nearestInteractable, nearestView, resolveMove, PLAYER_RADIUS } from '../src/game/controller.js'
import { DynamicSign, surface } from '../src/world/materials.js'
import { checkout } from '../src/world/machines.js'

const ids = [
  'tpe_checkin tpe_security tpe_gate_scan skip_airport kix_immigration kix_baggage kix_customs board_plane haruka_gate haruka_board osaka_umekita_exit wrong_train_trap hotel_hearton leave_room go_uniqlo_street return_hotel gear_thermal gear_beanie gear_scarf_gloves gear_socks sleep_finish',
  'hida_arrival takayama_hotel sanmachi_stroll ajikura_ticket hidanosato_lightup night_bus_trap taxi_return',
  'miyagawa_market bus_to_shirakawa direct_kanazawa_trap coin_locker shuttle_bus observatory_view gassho_village bus_to_kanazawa',
  'karen_kimono thin_shoes_trap higashi_chaya kenrokuen_yukitsuri photo_spot kimono_return',
  'omicho_brunch walk_to_station icoca_charger shinkansen_gate shinkansen_train tsuruga_wrong_exit tsuruga_thunderbird thunderbird_train osaka_exit_gate',
  'kaiyukan_notice metro_ride kaiyukan_trap coupon_counter pick_consumables pick_clothes taxfree_register',
  'customs_kiosk baggage_drop security_boarding kix_gate_scan return_flight'
]
function inBounds(w,x,z,r=.32) {
  if(w.zones?.length) {
    return w.zones.some(zn=>{
      const b=zn.bounds
      return x>=b.minX+r && x<=b.maxX-r && z>=b.minZ+r && z<=b.maxZ-r
    })
  }
  const b=w.bounds
  return x>=b.minX+r && x<=b.maxX-r && z>=b.minZ+r && z<=b.maxZ-r
}
function free(w,x,z,r=.32) {
  return inBounds(w,x,z,r) &&
    !w.colliders.some(c=>x>=c.minX-r && x<=c.maxX+r && z>=c.minZ-r && z<=c.maxZ+r)
}

// Flood-fill the walkable floor per zone (or from spawn), rejecting cliffs as well as obstacles.
function reachable(w, startPos = null) {
  const seeds = startPos ? [startPos] : (w.zones?.length ? w.zones.map(zn=>zn.spawn.position) : [w.spawn.position])
  const queue=[], seen=new Set()
  for(const [sx,,sz] of seeds) {
    const k=sx+','+sz
    if(!seen.has(k)) { seen.add(k); queue.push([sx,sz]) }
  }
  for(const [x,z] of queue) {
    for(const [a,b] of [[x-.25,z],[x+.25,z],[x,z-.25],[x,z+.25]]) {
      const key=a+','+b
      if(seen.has(key) || !free(w,a,b) || Math.abs(w.getGroundHeight(x,z)-w.getGroundHeight(a,b))>.18) continue
      seen.add(key)
      queue.push([a,b])
    }
  }
  return queue
}
function checkGeometry(root) {
  root.updateMatrixWorld(true)
  let count=0
  root.traverse(o=>{
    if(!o.geometry) return
    count++
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    const pos=o.geometry.attributes.position
    assert.ok(pos.count>0 && pos.array.every(Number.isFinite),o.name)
    if(o.isInstancedMesh) assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  })
  assert.ok(count>60)
}
function labels(w) {
  const lines=[]
  w.group.traverse(o=>{if(o instanceof DynamicSign) lines.push(o.userData.text)})
  return lines.join('\n')
}
for(const [i,row] of ids.entries()) test('Day '+(i+1)+' geometry, paths, animation and cleanup',()=>{
  const w=buildDayWorld(i+1)
  assert.equal(w.day,i+1)
  assert.ok(w.group.isGroup && w.sky.fogFar>w.sky.fogNear)
  assert.ok(Number.isFinite(w.spawn.yaw))
  const [sx,sy,sz]=w.spawn.position
  assert.ok(free(w,sx,sz))
  assert.equal(sy,w.getGroundHeight(sx,sz))
  assert.deepEqual(w.interactables.map(o=>o.id).sort(),row.split(' ').map(id=>'d'+w.day+'_'+id).sort())
  for(const c of w.colliders) assert.ok(c.maxX>c.minX && c.maxZ>c.minZ)
  if(w.day===5) {
    for(const id of ['d5_shinkansen_gate','d5_tsuruga_thunderbird']) w.interactables.find(o=>o.id===id).setVisualState({open:true})
    w.update(.7,1)
  }
  const paths=reachable(w)
  for(const item of w.interactables) {
    const [x,y,z]=item.position
    assert.ok(item.mesh.isObject3D && w.group.getObjectById(item.mesh.id) && item.label)
    assert.ok(['transit','hotel','shop','kiosk','trap','sight','photo','gate'].includes(item.kind))
    // The sleep marker is on the bed edge. Check the player's standing position beside it.
    const stand = item.id === 'd1_sleep_finish' ? findStandPoint(w,item) : {x,z}
    assert.ok(stand && free(w,stand.x,stand.z),item.id)
    assert.ok(paths.some(([a,b])=>Math.hypot(a-x,b-z,w.getGroundHeight(a,b)+1.68-y)<item.radius*.6),item.id)
    item.setVisualState({completed:true,purchased:true,open:true})
  }
  w.updatePending({})
  w.update(1/60,1)
  w.update(.1,2,{clock:'16:30',icocaBalance:1200})
  checkGeometry(w.group)
  const resources=new Set()
  w.group.traverse(o=>{
    if(o.geometry) resources.add(o.geometry)
    if(o.material) resources.add(o.material)
    if(o.material?.map) resources.add(o.material.map)
    if(o.isInstancedMesh) resources.add(o)
  })
  for(const r of resources) r.addEventListener('dispose',()=>assert.ok(resources.delete(r)))
  w.dispose()
  assert.equal(resources.size,0)
  w.dispose()
})
test('live hotel and studio signs accept incremental edits and clearing',()=>{
  for(const [day,key] of [[2,'takayamaHotel'],[3,'kanazawaHotel'],[4,'kanazawaHotel'],[5,'osakaBayHotel']]) {
    const w=buildDayWorld(day,{[key]:'測試旅館'})
    assert.match(labels(w),/測試旅館/)
    w.updatePending({[key]:'雪山小屋',kimonoTime:'10:30'})
    w.updatePending({kimonoPrice:12345})
    assert.match(labels(w),/雪山小屋/)
    assert.doesNotMatch(labels(w),/測試旅館/)
    if(day===4) assert.match(labels(w),/10:30\n雙人總額.*12,345/)
    w.updatePending({[key]:'',kimonoTime:'',kimonoPrice:null})
    assert.doesNotMatch(labels(w),/雪山小屋|12,345/)
    w.dispose()
  }
})
test('Shiroyama ascent is continuous, unobstructed and above village',()=>{
  const w=buildDayWorld(3)
  const [x,,z]=w.interactables.find(i=>i.id==='d3_observatory_view').position
  const [vx,,vz]=w.interactables.find(i=>i.id==='d3_gassho_village').position
  let h=w.getGroundHeight(vx,vz)
  assert.ok(w.getGroundHeight(x,z)-h>=5.5)
  for(let a=-19;a>=z;a-=.125) {
    const next=w.getGroundHeight(x,a)
    assert.ok(free(w,x,a) && next>=h && next-h<.06)
    h=next
  }
  const bank=w.interactables.find(i=>i.id==='d3_coin_locker')
  for(const stored of [true,false]) {
    bank.setVisualState({stored})
    assert.equal(bank.mesh.userData.stored,stored)
    assert.match(labels(w),stored?/已寄放/:/可寄放/)
  }
  w.dispose()
})
test('gate changes both hinge angles, LED, screen and collision',()=>{
  const w=buildDayWorld(5)
  const gate=w.interactables.find(o=>o.kind==='gate')
  const [left,right,led]=['flap-left','flap-right','gate-led'].map(name=>gate.mesh.getObjectByName(name))
  gate.setVisualState({error:true,label:'餘額不足'})
  assert.equal(led.material.color.getHex(),0xff3131)
  assert.match(labels(w),/餘額不足/)
  gate.setVisualState({open:true})
  w.update(.025,1)
  assert.ok(Math.abs(left.rotation.y)>0 && Math.abs(left.rotation.y)<1)
  w.update(.7,1.7)
  assert.ok(Math.abs(left.rotation.y)>1.55 && left.rotation.y===-right.rotation.y)
  assert.equal(led.material.color.getHex(),0x39ff96)
  assert.ok(free(w,0,-18))
  gate.setVisualState({open:false})
  w.update(.7,2.4)
  assert.ok(Math.abs(left.rotation.y)<.01 && !free(w,0,-18))
  w.dispose()
})
test('ambient patrols clear stand points and stop after disposal',()=>{
  for(let day=1;day<=7;day++) {
    const w=buildDayWorld(day)
    const people=[]
    w.group.traverse(o=>{ if(o.name.startsWith('ambient-')) people.push(o) })
    assert.ok(people.length>=3)
    const stands=w.interactables.map(item=>findStandPoint(w,item))
    for(const person of people) {
      person.traverse(o=>{if(o.isMesh) assert.ok(o.userData.moving)})
      const {x}=person.getWorldPosition(new T.Vector3())
      const offsetZ=person.parent.getWorldPosition(new T.Vector3()).z
      const [start,end]=person.userData.patrol.map(z=>z+offsetZ)
      const zn=w.getZoneAt?.(x,(start+end)/2,2)
      const localX=zn?x-zn.offset[0]:x
      assert.ok(Math.abs(localX)>1.8)
      if(day===3 && (!zn || zn.offset[0]===0)) assert.ok(x>-5)
      for(const p of stands) assert.ok(Math.hypot(x-p.x,Math.max(start-p.z,p.z-end,0))>1)
      for(let z=start;z<=end;z+=.25) assert.ok(free(w,x,z,.45),day+' '+person.name)
    }
    const pose=()=>people.map(o=>[o.position.z,o.children[0].children[0].rotation.x])
    const before=pose()
    w.update(.1,1)
    const after=pose()
    after.forEach((p,i)=>assert.notDeepEqual(p,before[i]))
    w.dispose()
    w.update(.1,2)
    assert.deepEqual(pose(),after)
  }
})
test('Day 1 opens at the Taoyuan entrance and walks through both airports',()=>{
  const w=buildDayWorld(1)
  assert.deepEqual(w.zones.map(z=>z.id),['d1_tpe_hall','d1_tpe_flight','d1_kix_entry','d1_kix_arrival','d1_haruka_platform','d1_osaka_b2','d1_osaka_umeda','d1_hearton_room','d1_uniqlo_store'])
  assert.equal(w.activeZone,'d1_tpe_hall')
  assert.match(labels(w),/第一航廈/)
  assert.doesNotMatch(labels(w),/Gate B6/)
  // 每一區都要能從自己的入口走到該區所有互動點
  for(const zn of w.zones) {
    const paths=reachable(w,zn.spawn.position)
    for(const item of w.interactables.filter(i=>i.zoneId===zn.id)) {
      const [x,,z]=item.position
      assert.ok(paths.some(([a,b])=>Math.hypot(a-x,b-z)<item.radius*.6),item.id)
    }
  }
  const claim=w.interactables.find(i=>i.id==='d1_kix_baggage')
  const ours=claim.mesh.getObjectByName('our-luggage')
  assert.ok(ours.visible)
  claim.setVisualState({completed:true})
  assert.equal(ours.visible,false)
  w.dispose()
})
test('Kansai T1 arrivals: 1F lobby, escalator up to 2F, red Nankai gates before blue JR gates on the same side',()=>{
  const w=buildDayWorld(1), zn=w.getZone('d1_kix_arrival'), [ox,oz]=zn.offset
  const item=id=>w.interactables.find(i=>i.id===id)
  const nankai=item('d1_wrong_train_trap'), jr=item('d1_haruka_gate')
  assert.equal(w.getGroundHeight(zn.spawn.position[0],zn.spawn.position[2]),0)
  for(const gate of [nankai,jr]) assert.equal(w.getGroundHeight(gate.position[0],gate.position[2]),5)
  // JR 與南海官方構內圖：兩家改札同側相鄰，從航廈過來先到南海
  assert.equal(nankai.position[0],jr.position[0])
  assert.ok(zn.spawn.position[2]>nankai.position[2] && nankai.position[2]>jr.position[2])
  // 用真正的移動規則走一遍：到達口 → 手扶梯 → 連絡通路 → JR 改札
  w.setZone(zn.id)
  let at={x:zn.spawn.position[0],z:zn.spawn.position[2]}, climbed=0
  for(const [x,z] of [[7,0],[16.3,-4],[16.3,-10.15],[3,-10.15],[0,-14],[0,-30],[1,-39.4],[4,-58.3]]) {
    for(let i=0;i<400 && Math.hypot(ox+x-at.x,oz+z-at.z)>.05;i++) {
      const dx=ox+x-at.x, dz=oz+z-at.z, k=Math.min(1,.12/Math.hypot(dx,dz)), before=w.getGroundHeight(at.x,at.z)
      at=resolveMove(w,at,dx*k,dz*k)
      const rise=w.getGroundHeight(at.x,at.z)-before
      assert.ok(rise>-.001 && rise<.12); climbed+=rise
    }
    assert.ok(Math.hypot(ox+x-at.x,oz+z-at.z)<.1,`${x},${z}`)
  }
  assert.ok(Math.abs(climbed-5)<.01)
  // 不能從 1F 直接跨上 2F，也不能從平台掉下去
  const ledge=resolveMove(w,{x:ox+2,z:oz-6},0,-6)
  assert.equal(w.getGroundHeight(ledge.x,ledge.z),0)
  const drop=resolveMove(w,{x:ox+2,z:oz-10.5},0,6)
  assert.equal(w.getGroundHeight(drop.x,drop.z),5)
  w.dispose()
})
test('real-place links appear only near the confusing spots and never load by themselves',()=>{
  const w=buildDayWorld(1), zn=w.getZone('d1_kix_arrival'), paths=reachable(w,zn.spawn.position)
  assert.deepEqual(w.views.map(v=>v.id),['kix_lobby','kix_station','kix_jr_gate'])
  for(const view of w.views) {
    const [x,z]=view.position
    assert.ok(paths.some(([a,b])=>Math.hypot(a-x,b-z)<1),view.id)
    assert.equal(nearestView(w,{x,z}),null)
    w.setZone(zn.id)
    assert.equal(nearestView(w,{x,z}).id,view.id)
    w.setZone('d1_tpe_hall')
    assert.ok(view.cues.length>=3 && view.links.length>=3)
    for(const {url,label,note} of view.links) {
      assert.ok(label && note)
      assert.ok(['commons.wikimedia.org','eki.jr-odekake.net','www.google.com'].includes(new URL(url).hostname))
      assert.equal(new URL(url).protocol,'https:')
    }
  }
  w.dispose()
  for(let day=2;day<=7;day++) { const o=buildDayWorld(day); assert.equal(o.views.length,0); o.dispose() }
})
test('realistic proportions stay in Kansai and indoor lighting includes the room and store',()=>{
  for(let day=1;day<=7;day++) {
    const w=buildDayWorld(day)
    assert.deepEqual(w.zones.filter(z=>z.realistic).map(z=>z.id),day===1?['d1_kix_arrival']:[])
    assert.deepEqual(w.zones.filter(z=>z.light).map(z=>z.id),day===1?['d1_kix_arrival','d1_osaka_b2','d1_hearton_room','d1_uniqlo_store']:[])
    if(day===1) {
      const hemi=w.group.children.find(o=>o.isHemisphereLight), sun=w.group.children.find(o=>o.isDirectionalLight)
      const read=()=>[hemi.color.getHex(),hemi.groundColor.getHex(),hemi.intensity,sun.intensity]
      const before=read()
      w.setZone('d1_kix_arrival')
      assert.notDeepEqual(read(),before)
      w.setZone('d1_osaka_umeda')
      assert.deepEqual(read(),before)
    }
    w.dispose()
  }
  const mate=createCompanion()
  const doll=mate.group.getObjectByName('stride')
  mate.setRealistic(false)
  assert.equal(mate.group.children.length,1)
  mate.setRealistic(true)
  mate.update(1/60,1,{x:0,y:0,z:0},0,()=>0)
  const real=mate.group.getObjectByName('旅伴（真實比例）')
  assert.ok(real.visible && !doll.visible)
  const size=new T.Box3().setFromObject(real).getSize(new T.Vector3())
  assert.ok(size.y>1.5 && size.y<1.8,'身高 '+size.y)
  mate.setRealistic(false)
  assert.ok(!real.visible && doll.visible)
  mate.dispose()
})
test('customs lamps switch exclusively and accept a screen label',()=>{
  const w=buildDayWorld(7)
  const kiosk=w.interactables.find(o=>o.id==='d7_customs_kiosk')
  for(const lamp of ['green','red','idle']) {
    kiosk.setVisualState({lamp,label:'scan-'+lamp})
    assert.match(labels(w),new RegExp('scan-'+lamp))
    for(const key of ['green','red']) {
      const lens=kiosk.mesh.getObjectByName('customs-'+key)
      assert.ok(lens.userData.moving)
      assert.equal(lens.visible,key===lamp)
    }
  }
  w.dispose()
})
test('Osaka exit swings independently of Kanazawa',()=>{
  const w=buildDayWorld(5)
  assert.equal(w.interactables.find(o=>o.kind==='gate').id,'d5_shinkansen_gate')
  const exit=w.interactables.find(o=>o.id==='d5_osaka_exit_gate')
  const {x,z}=exit.mesh.getWorldPosition(new T.Vector3())
  const angle=side=>exit.mesh.getObjectByName('flap-'+side).rotation.y
  exit.setVisualState({open:true})
  w.update(.025,1)
  assert.ok(Math.abs(angle('left'))>0 && Math.abs(angle('left'))<1)
  w.update(.7,1.7)
  assert.ok(Math.abs(angle('left'))>1.55 && angle('left')===-angle('right'))
  assert.ok(free(w,x,z) && !free(w,0,-18))
  exit.setVisualState({open:false})
  w.update(.7,2.4)
  assert.ok(!free(w,x,z) && Math.abs(angle('left'))<.01)
  w.dispose()
})
test('ride without a container completes headlessly',async()=>{
  const ride=createRideVignette(null)
  await ride.play('城山展望台シャトルバス（¥300）')
  ride.skip()
  ride.dispose()
})
test('winter gear, kimono, camera clearance, terrain and anchor',()=>{
  const a=createCompanion({hasBeanie:true})
  checkGeometry(a.group)
  const visible=name=>a.group.getObjectByName(name).visible
  assert.ok(visible('hasBeanie'))
  for(const key of ['hasBeanie','hasThermal','hasSocks','hasScarfGloves']) {
    a.setAppearance({[key]:false})
    assert.equal(visible(key),false)
    a.setAppearance({[key]:true})
    assert.equal(visible(key),true)
  }
  a.setAppearance({wearingKimono:true})
  assert.ok(visible('wearingKimono') && !visible('hasBeanie'))
  a.setAppearance({wearingKimono:false})
  assert.ok(visible('hasBeanie'))
  const player={x:0,y:0,z:0},ground=(x,z)=>x*.1+z*.2+3
  for(let i=0;i<240;i++) {
    if(i<75) player.z-=.04
    a.update(1/60,i/60,player,i<80?0:Math.PI,ground)
    const {x,y,z}=a.group.position
    assert.equal(y,ground(x,z))
    assert.ok(Math.hypot(x-player.x,z-player.z)>.99)
  }
  assert.ok(Math.abs(Math.hypot(a.group.position.x,a.group.position.z-player.z)-1.8)<.02)
  const anchor=new T.Vector3()
  assert.equal(a.getAnchorWorldPosition(anchor),anchor)
  assert.ok(anchor.y>a.group.position.y+1.6)
  a.dispose()
  a.dispose()
})
test('headless materials and unsupported days',()=>{
  assert.equal(typeof document,'undefined')
  for(const key of ['cedar','lattice','thatch','tenji','neon','stone','cobbles','ice','terrazzo']) {
    const m=surface(key)
    assert.ok(m.isMeshStandardMaterial && m.map.isDataTexture)
    m.map.dispose()
    m.dispose()
  }
  for(const day of [0,8,2.5]) assert.throws(()=>buildDayWorld(day),RangeError)
})

test('bridge crest, pine rigging, snowfall and twilight',()=>{
  const garden=buildDayWorld(4)
  assert.equal(garden.getGroundHeight(0,-46),.9)
  for(let x=-4;x<=4;x+=.25) {
    assert.ok(free(garden,x,-46))
    assert.ok(garden.getGroundHeight(x,-46)>=0)
  }
  const sight=garden.interactables.find(o=>o.id==='d4_kenrokuen_yukitsuri')
  const pine=sight.mesh
  const {x,z,yaw}=findStandPoint(garden,sight)
  const player={x,y:garden.getGroundHeight(x,z),z}
  assert.equal(nearestInteractable(garden,player,yaw)?.id,sight.id)
  const canopy=new T.Box3().setFromObject(pine)
  for(const point of [new T.Vector3(...sight.position),new T.Vector3(x,player.y,z)]) {
    assert.ok(canopy.distanceToPoint(point)>PLAYER_RADIUS,'viewpoint must clear the pine canopy')
  }
  const ropes=pine.children.filter(o=>o.name==='雪吊縄')
  assert.ok(ropes.length>=24 && ropes.every(o=>o.scale.y>5))
  garden.dispose()
  const w=buildDayWorld(2)
  const flakes=w.group.children.find(o=>o.isPoints).geometry.attributes.position
  const y=flakes.getY(0)
  const sun=w.group.children.find(o=>o.isDirectionalLight)
  w.update(.05,1,{clock:'12:14'})
  assert.notEqual(flakes.getY(0),y)
  const noon=sun.intensity
  w.update(.05,2,{clock:'18:15',queue:7})
  assert.ok(sun.intensity<noon)
  assert.match(labels(w),/18:15.*候位 7 組/)
  w.dispose()
})

test('Canvas sign redraws in place only when its text changes',()=>{
  const drawn=[]
  const ctx={fillRect(){},strokeRect(){},fillText(text){drawn.push(text)}}
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  try {
    const sign=new DynamicSign('高山駅')
    const map=sign.children[1].material.map
    assert.ok(map.isCanvasTexture)
    const version=map.version
    sign.setText('高山駅')
    assert.equal(map.version,version)
    sign.setText('金澤\n旅館')
    assert.deepEqual(drawn,['高山駅','金澤','旅館'])
    assert.equal(sign.children[1].material.map,map)
    assert.equal(map.version,version+1)
    map.dispose()
    sign.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  } finally {
    delete globalThis.document
  }
})

test('ride consumes skip keys and cleans up on day changes', async t => {
  const ctx = new Proxy({}, { get: () => () => ctx })
  const events = new EventTarget()
  const panels = new Set(), frames = new Set()
  const container = { append: panel => panels.add(panel) }
  const globals = {
    window: events,
    document: { createElement: () => ({
      style: {}, append() {}, getContext: () => ctx, remove() { panels.delete(this) }
    }) },
    requestAnimationFrame(fn) { frames.add(fn); return fn },
    cancelAnimationFrame(fn) { frames.delete(fn) }
  }
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key])
    globalThis[key] = value
  }
  const ride = createRideVignette(container)
  for (const code of ['KeyE', 'Space', null]) {
    const playing = ride.play({ label: 'Transit', scene: 'snow' })
    assert.equal(panels.size, 1)
    if (code) {
      const e = Object.assign(new Event('keydown', { cancelable: true }), { code })
      events.dispatchEvent(e)
      assert.ok(e.defaultPrevented && e.cancelBubble)
    } else ride.skip()
    await playing
    assert.equal(panels.size, 0)
    assert.equal(frames.size, 0)
    assert.ok(events.dispatchEvent(new Event('keydown', { cancelable: true })))
  }
})

test('batching keeps every rounded part at its own size', () => {
  // 以前免稅櫃台上的衣服會被換成櫃台外殼的大小，變成一大塊白盒子
  const surfaceArea = root => {
    const [a, b, c] = [0, 1, 2].map(() => new T.Vector3()), m = new T.Matrix4()
    let total = 0
    root.updateMatrixWorld(true)
    root.traverse(o => {
      if (!o.isMesh) return
      const pos = o.geometry.attributes.position, idx = o.geometry.index
      for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        m.copy(o.matrixWorld)
        if (o.isInstancedMesh) { const i = new T.Matrix4(); o.getMatrixAt(k, i); m.multiply(i) }
        for (let i = 0; i < (idx ?? pos).count; i += 3) {
          [a, b, c].forEach((v, j) => v.fromBufferAttribute(pos, idx ? idx.getX(i + j) : i + j).applyMatrix4(m))
          total += b.sub(a).cross(c.sub(a)).length() / 2
        }
      }
    })
    return total
  }
  const w = buildDayWorld(6), fresh = checkout()
  const counter = w.interactables.find(i => i.id === 'd6_taxfree_register').mesh
  assert.ok(Math.abs(surfaceArea(counter) / surfaceArea(fresh) - 1) < .001)
  w.dispose()
})
test('skies are dark only after sunset', () => {
  const dark = c => new T.Color(c).getHSL({}).l < .35
  const found = []
  for (let day = 1; day <= 7; day++) {
    const w = buildDayWorld(day)
    found.push(...w.zones.filter(z => dark(z.sky.background)).map(z => z.id))
    w.dispose()
  }
  assert.deepEqual(found, ['d1_kix_arrival', 'd1_haruka_platform', 'd1_osaka_b2', 'd1_osaka_umeda', 'd1_hearton_room', 'd1_uniqlo_store', 'd2_hidanosato', 'd5_osaka_arrival', 'd7_return_cabin'])
})

test('Umeda street has buildings on every side and none of them casts shadows', () => {
  const w = buildDayWorld(1), zone = w.zones.find(z => z.id === 'd1_osaka_umeda')
  const root = w.group.getObjectByName('zone-d1_osaka_umeda'), walls = []
  root.traverse(o => { if (o.name.startsWith('facade-')) walls.push(o) })
  assert.ok(walls.length >= 4)
  assert.ok(walls.every(o => !o.castShadow))
  root.updateMatrixWorld(true)
  const { minX, maxX, minZ, maxZ } = zone.bounds, near = { n: 0, s: 0, w: 0, e: 0 }
  for (const o of walls) {
    if (o.parent.name.startsWith('backdrop')) continue
    const p = o.geometry.attributes.position, [ox, oz] = zone.offset
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + ox, z = p.getZ(i) + oz
      if (x < minX && x > minX - 12) near.w++
      if (x > maxX && x < maxX + 12) near.e++
      if (z < minZ && z > minZ - 12) near.n++
      if (z > maxZ && z < maxZ + 12) near.s++
    }
  }
  assert.ok(Object.values(near).every(Boolean), JSON.stringify(near))
  w.dispose()
})
