import { sanmachi, winterStreet, mountainVillage, frozenPond, winterHouse, takayamaHills, snowyStreets, bonfire, weathered } from '../takayama.js'
import * as T from 'three'
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js'
import { ball, box, glow, rod, surface, volumetricCone } from '../materials.js'
import { vehicle, sign, machine, machiya, gassho } from '../landmarks.js'
import { stall, stop } from '../shops.js'
import { fuse } from '../kanazawa.js'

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

// 站前北側的濃飛巴士中心：雨庇、四個候車月台和停著的車
function busCenter(town,x,z){
  const g=town.group
  box(g,0x294059,x,3.35,z,5,.22,6.6)
  box(g,surface('snow'),x,3.5,z,5.1,.12,6.7)
  for(const dz of [-3,0,3]) {
    box(g,0x748290,x+2.1,1.65,z+dz,.2,3.3,.2)
    town.solid(x+2.1,z+dz,.24,.24,'上屋')
  }
  sign(g,'高山濃飛バスセンター',x+2.56,3.35,z,4.6,.6,0x22496d,0xffffff,Math.PI/2)
  sign(g,'④番のりば　白川郷・金沢',x+2.2,2.55,z+1.5,2.6,.4,0x22496d,0xffffff,Math.PI/2)
  town.put(vehicle('bus'),x-1.4,z,2.8,6.4).scale.z=.58
}

/** 把投射燈的光先算好，存成自發光，之後不用每幀再算。lamps 是還沒放進場景的投射燈，位置用屋子座標 */
function paintLights(house,lamps){
  house.updateWorldMatrix(true,true)
  const p=new T.Vector3(), n=new T.Vector3(), m=new T.Matrix4(), tint=new T.Color(), to=new T.Vector3()
  const lights=lamps.map(({color,intensity,distance,angle,penumbra,position,target})=>{
    const from=house.localToWorld(position.clone())
    return {color,intensity,distance,from,aim:house.localToWorld(target.position.clone()).sub(from).normalize(),
      edge:Math.cos(angle),core:Math.cos(angle*(1-penumbra))}
  })
  const shade=(out,i)=>{
    tint.setRGB(0,0,0)
    for(const {color,intensity,distance,from,aim,edge,core} of lights){
      const d=Math.max(1,to.copy(from).sub(p).length())
      const cone=T.MathUtils.smoothstep(-to.normalize().dot(aim),edge,core)
      const k=cone*Math.max(0,n.dot(to))*Math.max(0,1-(d/distance)**4)**2*intensity/(d*d*Math.PI)
      tint.r+=color.r*k; tint.g+=color.g*k; tint.b+=color.b*k
    }
    tint.toArray(out,i*3)
  }
  const painted=new Map(), finer=new TessellateModifier(1.1,4)
  house.traverse(mesh=>{
    if(!mesh.isMesh || !mesh.material.isMeshStandardMaterial || mesh.material.transparent) return
    // 大片屋頂只有四個角，光圈落在中間會不見，先切細
    const g=mesh.geometry=mesh.isInstancedMesh ? mesh.geometry.clone() : finer.modify(mesh.geometry)
    const {position,normal}=g.attributes
    if(mesh.isInstancedMesh){
      const glow=new Float32Array(mesh.count*3)
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m)
        m.premultiply(mesh.matrixWorld)
        p.setFromMatrixPosition(m)
        n.set(0,1,0).transformDirection(m)
        shade(glow,i)
      }
      g.setAttribute('lampGlow',new T.InstancedBufferAttribute(glow,3))
    } else {
      const glow=new Float32Array(position.count*3)
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
        n.fromBufferAttribute(normal,i).transformDirection(mesh.matrixWorld)
        shade(glow,i)
      }
      g.setAttribute('lampGlow',new T.BufferAttribute(glow,3))
    }
    if(!painted.has(mesh.material)){
      const lit=mesh.material.clone()
      lit.onBeforeCompile=shader=>{
        shader.vertexShader='attribute vec3 lampGlow;\nvarying vec3 vLamp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=lampGlow;')
        shader.fragmentShader='varying vec3 vLamp;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vLamp*diffuseColor.rgb;')
      }
      lit.customProgramCacheKey=()=>'lamp-glow'
      painted.set(mesh.material,lit)
    }
    mesh.material=painted.get(mesh.material)
  })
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
    index:1,minX:-18,maxX:22,minZ:-44,maxZ:22,spawn:[-8.6,11,-.35],snowy:true,backdrop:null,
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
  // 東口（乗鞍口）朝東：左手（北）是濃飛巴士中心，右手（南）往味藏天國，正前方過宮川是三町
  box(g,0x513324,-14.5,4.75,10,6,.44,10)
  box(g,surface('snow'),-14.5,5.02,10,6.1,.12,10.1)
  for(let z=5.6;z<=14.4;z+=2.2){
    box(g,0x623622,-11.9,2.3,z,.35,4.6,.35)
    town.solid(-11.9,z,.35,.35,'駅柱')
    rod(g,0x915b37,[-11.9,3.2,z],[-14.6,4.6,z],.14)
  }
  box(g,0x3b2a20,-17.2,2.4,10,.2,4.8,10)
  for(const z of [7.6,10,12.4]) box(g,glow(0xffe2b4),-17.06,1.5,z,.04,2.4,1.9)
  sign(g,'JR高山駅　東口（乗鞍口）',-11.4,4.75,10,6.4,.66,0x38251b,0xffffff,Math.PI/2)
  busCenter(town,-13.6,1.4)
  const hotel=town.lodging('takayamaHotel','高山住宿（1/9 待補齊）',-12,-6)
  town.mark('d2_takayama_hotel','高山住宿・寄放行李','hotel',hotel,-8,-6)
  town.side(weathered(machiya('飛驒物産館')),-12,-17,6,5)
  town.side(weathered(machiya('中華そば')),-12,-24,6,5)
  // 從站前往北走時看到，下一面是從鍛冶橋往回走時看到（左手是南）
  rod(g,0x503d31,[-10,3.7,-9],[-2.7,3.7,-9],.06)
  sign(g,'鍛冶橋・三町古街　→',-6.35,3.28,-9,7.3,.78,0x493226)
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
  // 花里町：從東口往南
  town.side(weathered(machiya('味藏天國')),-14,17,6.1,5)
  for(const z of [14.6,19.6]){
    town.put(snowLamp(),-10.6,z,.45,.45)
    box(g,glow(0xff7834),-10.6,.32,z,.5,.12,.5)
    grill(g,-10.6,1,z)
  }
  const ticket=town.side(machine('ticket'),-10.6,17,1.3,1.09)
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
  town.mark('d2_ajikura_ticket','味藏天國・領整理券','kiosk',ticket,-8.6,17,'16:30 飛驒牛晚餐')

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
      // 投射燈從側前方打在茅草屋頂上，屋簷下保持暗。每多一盞燈，畫面上每個像素都要多算一次，
      // 所以只有前排兩棟用真的燈，後排兩棟把燈光直接畫在屋頂上
      const at=[s*(x===12.5?6.4:-5.4),.4,x===12.5?1.6:4.6]
      const near=house.children.find(o=>o.isSpotLight)
      near.target.removeFromParent()
      near.removeFromParent()
      const light=new T.SpotLight(0xffc27a,400,17,.62,.8)
      light.position.set(...at)
      light.target.position.set(0,4.2,0)
      if(x===12) house.add(light,light.target)
      fuse(house)
      paintLights(house,x===12?[near]:[near,light])
      // 雪夜點燈體積光柱
      const beam=volumetricCone(0xffc980,2.8,6.8,.13)
      beam.position.set(at[0],5.2,at[2])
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
  for(const s of [-.65,.65]){
    const headBeam=volumetricCone(0xfff1c4,1.15,4.8,.15)
    headBeam.position.set(s,.68,-2.55)
    headBeam.rotation.x=-Math.PI/2
    taxi.add(headBeam)
  }
  grill(taxi,.65,.2,-2.5)
  night.mark('d2_taxi_return','計程車招呼站（19:50 後備案）','transit',taxi,3,-34)
}
