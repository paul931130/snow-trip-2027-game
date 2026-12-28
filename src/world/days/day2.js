import { sanmachi, winterStreet, mountainVillage, frozenPond, winterHouse, takayamaHills, snowyStreets, bonfire, weathered } from '../takayama.js'
import * as T from 'three'
import { ball, box, glow, rod, volumetricCone } from '../materials.js'
import { vehicle, sign, machine, machiya, gassho } from '../landmarks.js'
import { stall, stop } from '../shops.js'

function snowLamp() {
  const g=new T.Group()
  rod(g,0x54352b,[0,0,0],[0,.63,0],.075)
  box(g,glow(0xffb355),0,.73,0,.31,.42,.31)
  for(const x of [-.16,.16]) for(const z of [-.16,.16])
    box(g,0x462f2c,x,.73,z,.028,.45,.028)
  box(g,0x26273a,0,.965,0,.465,.097,.465)
  ball(g,0xf1faff,0,1.039,0,.266,.082,.266)
  return g
}

import { buildRiverBridge } from '../cabins.js'
import { timberGate, exposeRiver } from '../heritage.js'

function grill(g,x,y,z) {
  const mist=new T.MeshBasicMaterial({color:0xfff6dc,transparent:true,opacity:.19,depthWrite:false})
  for(let i=0;i<6;i++){
    const puff=ball(g,mist,x,y,z,.1)
    puff.userData.moving=true
    puff.tick=(_,t)=>{
      const u=(i/6+t*.45)%1
      puff.position.set(x+.32*u*Math.sin(t+u),y+u*1.7,z+.18*u)
      puff.scale.setScalar(.035+.22*Math.sin(Math.PI*u))
    }
  }
}

export default function day2({world,group,ticks,zone,npc}) {
  const rail=zone({
    id:'d2_nagoya_hida',title:'名古屋轉乘月台 → 特急飛驒 5 號觀景車廂',
    index:0,snowy:false,backdrop:'city-day',floorType:'terrazzo',minZ:-23
  })
  const platform=rail.group
  box(platform,0x59616d,1,5,-8,9,.25,30)
  for(let z=5;z>=-22;z-=5){
    box(platform,0x465363,1,4.7,z,9,.35,.23)
    box(platform,glow(0xfff6e1),0,4.49,z,3,.09,.15)
    for(const x of [2.7,5]){
      box(platform,0x52616e,x,2.4,z,.21,4.8,.21)
      rail.solid(x,z,.25,.25,'月台柱')
    }
  }
  sign(platform,'新大阪 新幹線 → 名古屋 09:39 特急ひだ5号\n岐阜（方向転換） → 12:14 高山',-.35,3.85,-2,5.6,1.15,0x171e23,0xffbc45)
  npc('staff',-2.2,-8)
  const train=rail.put(vehicle('hida'),-5,-9.4,3.3,20.3)
  sign(train,'09:39 名古屋 → 岐阜（換向） → 12:14 高山',1.57,3.08,5,5,.46,0x70342e,0xffffff,Math.PI/2)
  rail.paving(-2.95,-9,.56,27)
  rail.mark('d2_hida_arrival','飛驒號・高山站','transit',train,-2,-3)

  const town=zone({
    id:'d2_takayama_town',title:'高山站前 → 鍛冶橋（宮川） → 三町古街 → 返回站前・味藏天國',
    index:1,minX:-18,maxX:22,minZ:-44,maxZ:8,spawn:[-6,4,0],snowy:true,backdrop:null,
    sky:{background:0xc6d0da,fogColor:0xd3dae1,fogNear:22,fogFar:110}
  })
  const g=town.group
  const scenery=takayamaHills(g)
  snowyStreets(g)
  // Keep snow and patrols in world space with the day-level animation actors.
  const flakes=g.children.find(o=>o.isPoints)
  flakes.position.x+=town.ox
  group.add(flakes)
  npc('umbrella',town.ox+12,-25,2)
  npc('umbrella',town.ox+15,-28,2)
  box(g,0x513324,-8,4.75,4,13,.44,6)
  for(let x=-14;x<=-3;x+=2.75){
    box(g,0x623622,x,2.3,6,.35,4.6,.35)
    town.solid(x,6,.35,.35,'駅柱')
    rod(g,0x915b37,[x,3,6],[x,4.6,2],.14)
  }
  sign(g,'JR高山駅 東口（乗鞍口）｜右行 1〜3分 味蔵天国・隣 濃飛バスセンター 4番のりば（白川郷）',-8,3.9,1,12.6,.9,0x38251b,0xffffff)
  const hotel=town.lodging('takayamaHotel','高山住宿（1/9 待補齊）',-12,-6)
  town.mark('d2_takayama_hotel','高山住宿・寄放行李','hotel',hotel,-8,-6)
  town.side(weathered(machiya('飛驒物産館')),-12,-17,6,5)
  town.side(weathered(machiya('中華そば')),-12,-24,6,5)
  // Outbound from the hotel, then westbound from the bridge (left is +Z).
  rod(g,0x503d31,[-10,3.7,-9],[-2.7,3.7,-9],.06)
  sign(g,'↙ JR高山駅・味藏天國（徒歩1分）｜鍛冶橋・三町古街 ↗',-6.35,3.28,-9,7.3,.78,0x493226)
  sign(g,'← 高山駅・味藏天國　EPARK 16:30',-9.2,3.5,-16,5.4,.78,0x493226,0xffffff,Math.PI/2)
  const bridge=buildRiverBridge(town,{x:2,z:-14,spanAxis:'x',width:4.4,span:7.4,riverLength:70,woodColor:0x85827b,waterColor:0x2f4a50,label:'鍛冶橋・宮川'})
  town.setGroundHeight(bridge.heightAt)
  exposeRiver(bridge)
  town.banner('三町古街　｜　上三之町',-16,5,3.71,0x4f2f24,13.5,5.8)
  const streets=[['飛驒地酒','味噌藏','手燒煎餅'],['茶寮','酒蔵','飛驒牛']]
  streets.forEach((row,i)=>row.forEach((text,j)=>{
    const x=i?19:8.7, z=-20-j*6.34
    const storefront=town.put(sanmachi(text,i*3+j),x,z,5.08,6.1,i?-Math.PI/2:Math.PI/2)
    if(!i && !j) town.mark('d2_sanmachi_stroll','三町老街散步','sight',storefront,13.5,z)
  }))
  winterStreet(g)
  const sushi=town.side(stall('snack'),18,-12,4,2)
  sign(sushi,'飛驒牛にぎり',0,2.6,1,3,.48,0x722722)
  grill(sushi,0,1.1,1.12)
  // Face the station road, just before the hotel. Keep the pavement clear.
  town.side(weathered(machiya('味藏天國')),-14,1,6.1,5)
  for(const z of [-1.6,3.6]){
    town.put(snowLamp(),-10.6,z,.45,.45)
    box(g,glow(0xff7834),-10.6,.32,z,.5,.12,.5)
    grill(g,-10.6,1,z)
  }
  const ticket=town.side(machine('ticket'),-10.6,1,1.3,1.09)
  sign(ticket,'EPARK 16:30 夕食発券機',0,2.54,.53,2.9,.48,0x912c23)

  const twilight=new T.Color(0x6f86bd)
  const sun=group.children.find(o=>o.isDirectionalLight)
  const sky=group.children.find(o=>o.isHemisphereLight)
  ticks.push((dt,t,state)=>{
    // 夜間合掌村只留一點月光，其餘交給篝火和投射燈
    if(world.activeZone==='d2_hidanosato') {
      sun.intensity=.16
      sky.intensity=.3
      sun.color.set(0xa9bcf0)
      sky.color.set(0x7f93d0)
    }
    if(state.clock!=null || state.queue!=null)
      ticket.setVisualState({clock:state.clock,queue:state.queue})
    const match=/^(\d{1,2}):(\d{2})/.exec(state.clock)
    if(!match || world.activeZone==='d2_hidanosato') return
    const hour=Number(match[1])+Number(match[2])/60
    const dusk=T.MathUtils.smoothstep(hour,15.5,17.5)
    // 白天是陰天的散射光，沒有很硬的影子；一月 17 點左右天色轉藍
    sun.intensity=1.05-.85*dusk
    sky.intensity=1.62-1.16*dusk
    sun.color.setHSL(.105-.054*dusk,.5,.91-.19*dusk)
    sky.color.setHex(0xe6edf6).lerp(twilight,dusk)
    for(const part of scenery) {
      const tone=part.isInstancedMesh ? .24 : .27
      part.material.color.setRGB(1-(1-tone*.8)*dusk,1-(1-tone*.95)*dusk,1-(1-tone*1.5)*dusk)
    }
    const fog=group.parent?.fog
    if(fog && world.activeZone==='d2_takayama_town') fog.color.set(world.sky.fogColor).multiplyScalar(1-.72*dusk)
  })
  town.mark('d2_ajikura_ticket','味藏天國・領整理券','kiosk',ticket,-8.6,1,'16:30 飛驒牛晚餐')

  const night=zone({
    id:'d2_hidanosato',title:'飛驒之里・冬季合掌村夜間點燈',
    index:2,minX:-18,maxX:18,minZ:-42,maxZ:8,spawn:[0,4,0],snowy:true,
    floorType:'snow',backdrop:null,
    sky:{background:0x131b36,fogColor:0x222c4f,fogNear:16,fogFar:74}
  })
  night.banner('飛驒之里　點燈　17:30 – 20:30',0,6.83,3.53,0x242647,0,9)
  mountainVillage(night.group)
  const ice=night.put(frozenPond(),0,-13,11,14)
  night.mark('d2_hidanosato_lightup','飛驒之里・夜間點燈','sight',ice,0,-4)
  for(const s of [-1,1]){
    for(const [x,z] of [[12,-8],[12.5,-23]]){
      const house=night.put(winterHouse(gassho(true),s,x),s*x,z,8,8,-s*(x===12.5 ? 1.02 : .79))
      // 投射燈從側前方打在茅草屋頂上，屋簷下保持暗
      const light=new T.SpotLight(0xffc27a,400,17,.62,.8)
      light.position.set(s*(x===12.5?6.4:-5.4),.4,x===12.5?1.6:4.6)
      light.target.position.set(0,4.2,0)
      house.add(light,light.target)
      // 雪夜點燈體積光柱
      const beam=volumetricCone(0xffc980,2.8,6.8,.13)
      beam.position.set(light.position.x,5.2,light.position.z)
      house.add(beam)
    }
    for(let i=0;i<8;i++) night.solid(s*6,-5-i*1.9,.46,.46,'')
    const fire=bonfire()
    fire.position.set(s*4.75,.1,-6.7)
    night.group.add(fire)
    box(night.group,0x1d171c,s*11,1,-29,16,2,.4)
    night.solid(s*11,-29,16,.4,'村塀')
  }
  timberGate(night,0,-29)
  box(night.group,0x14171f,0,.009,-36,35,.016,12)
  for(let i=-15;i<=15;i+=3) box(night.group,0x4d5264,i,.02,-39,.09,.01,6)
  const bus=night.put(stop('無料シャトル 最終 19:50'),-5,-36,1,1)
  night.mark('d2_night_bus_trap','免費夜間接駁車站牌（末班 19:50）','transit',bus,-5,-34)
  const taxi=night.put(vehicle('taxi'),5,-36,2.25,5.19)
  sign(taxi,'計程車招呼站　TAXI',0,2.72,.13,2.81,.52,0x125144)
  rod(taxi,0x32333d,[1.08,0,.03],[1.08,2.71,.03],.042)
  taxi.add(new T.PointLight(0xffcc86,5,5))
  taxi.children.at(-1).position.set(0,1.7,1.7)
  for(const s of [-.65,.65]){
    const headBeam=volumetricCone(0xfff1c4,1.15,4.8,.15)
    headBeam.position.set(s,.68,-2.55)
    headBeam.rotation.x=-Math.PI/2
    taxi.add(headBeam)
  }
  grill(taxi,.65,.2,-2.5)
  night.mark('d2_taxi_return','計程車招呼站（19:50 後備案）','transit',taxi,3,-34)
}
