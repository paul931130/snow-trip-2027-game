import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { suitcaseParts } from '../people.js'
import { gate } from '../machines.js'
import { box, ball, rod, glow, surface } from '../materials.js'
import { sign, vendingMachine, vehicle } from '../landmarks.js'
import { benchRow } from '../kansaiProps.js'
import { bake } from '../fitout.js'
import { rack, walkInStore } from '../shops.js'

import { buildWalkableFlightBoarding, buildWalkableTrainCabin } from '../cabins.js'
import { buildTaoyuanHall, buildKansaiEntry } from '../airport.js'
import { buildKansaiArrival } from '../kansai.js'
import { buildUmedaStreet } from '../umeda.js'

const ink=0x162941

function roomDoor() {
  const g=new T.Group()
  box(g,surface('cedar'),0,1.4,0,3.36,2.8,.55)
  for(const s of [-1,1]) {
    box(g,ink,s*.87,1.33,.32,.14,2.65,.18)
    box(g,glow(0xffd390),s*1.33,1.77,.32,.14,.78,.18)
  }
  box(g,0x78554b,0,1.24,.31,1.56,2.48,.09)
  box(g,ink,.57,1.1,.387,.16,.39,.07)
  rod(g,0xf7c688,[.36,1.07,.465],[.63,1.07,.465],.035)
  sign(g,'客室 ↑ ELEVATOR',0,2.51,.44,1.67,.41,ink)
  return g
}


function harukaPlatform(zone) {
  const {group,side,solid,paving}=zone
  const steel=0x526576, light=glow(0xfff5dc)
  box(group,0x91a0ae,0,5.6,-8,22,.2,38)
  for(let z=8;z>=-24;z-=8) {
    box(group,steel,0,5.33,z,22,.34,.24)
    for(const x of [-10,6]) {
      box(group,steel,x,2.6,z,.36,5.2,.36)
      solid(x,z,.36,.36,'月台柱')
      for(const s of [-1,1]) rod(group,steel,[x,4,z],[x+s*1.6,5.3,z],.08)
    }
    for(const x of [-4,2]) box(group,light,x,5.1,z,.22,.09,5.6)
  }
  for(const x of [-3.6,3.6]) rod(group,steel,[x,4,-2],[x,5.5,-2],.035)
  sign(group,'4番のりば　JR特急はるか HARUKA　大阪・新大阪・京都',0,3.6,-2,9,.88,0x124586)
  side(benchRow(5),5,-5,3.1,.8)
  side(vendingMachine(),5,-10,1.4,1)

  // Keep the track bed off the walking surface, including beyond both ends of the train.
  box(group,0x30363d,-9,.008,-8,6.3,.016,40)
  for(const center of [7,-23]) {
    solid(-9,center,6.3,10,'軌道')
    for(let i=-4.5;i<=4.5;i+=.75) box(group,0x514d48,-7.5,.038,center+i,2.55,.05,.21)
    for(const x of [-8.2,-6.8]) box(group,steel,x,.1,center,.1,.11,10)
  }
  box(group,0xf3f1e5,-5.76,.012,-8,.18,.024,36)
  paving(-5.28,-8,.56,36)
  for(const z of [-4,-2]) box(group,0x1977bd,-4.18,.016,z,1.62,.03,.1)
  buildWalkableTrainCabin(zone,{
    x:-7.5,z:-8,livery:'haruka',carLabel:'4號車 指定席',seatCode:'7A',
    seatId:'d1_haruka_board',seatLabel:'入座 HARUKA 4號車 7A（往大阪）',seatSub:'大阪方面・每小時 :16／:46 發車'
  })
  bake(group)
}

export default function day1(ctx) {
  buildTaoyuanHall(ctx.zone({id:'d1_tpe_hall',title:'桃園機場 T1 入口 → 報到託運 → 安檢・證照查驗',
    index:0,minX:-14,maxX:14,minZ:-31,maxZ:11.5,spawn:[0,9.6,0],snowy:false,backdrop:'flight-day',
    sky:{background:0x7fbdf0,fogColor:0xc4def2,fogNear:34,fogFar:120}}))

  const z0=ctx.zone({id:'d1_tpe_flight',title:'桃園機場 T1 登機門 → 空橋 → 14:40 飛往關西客艙',
    index:1,minX:-14,maxX:14,minZ:-24,maxZ:7,spawn:[0,4.2,0],snowy:false,indoor:true,backdrop:'flight-day',
    sky:{background:0x5ca6eb,fogColor:0xaad4f8,fogNear:28,fogFar:110}})
  buildWalkableFlightBoarding(z0,{night:false,gateText:'桃園國際機場 T1 登機門　14:40 往大阪關西 KIX',
    flightSub:'走進空橋踏入客艙 → 17:55 抵關西',seatId:'d1_board_plane',seatLabel:'入座靠窗座位 14A（起飛）'})
  z0.npc('staff',-4.2,-.5)

  buildKansaiEntry(ctx.zone({id:'d1_kix_entry',title:'17:55 關西機場 → 入境審查 → 領行李 → 海關',
    index:2,minX:-13,maxX:13,minZ:-42,maxZ:8,spawn:[0,5.6,0],snowy:false,indoor:true,
    sky:{background:0xcfdde4,fogColor:0xd6e2e8,fogNear:34,fogFar:110}}))

  buildKansaiArrival(ctx.zone({id:'d1_kix_arrival',title:'關西機場 T1 到達大廳 1F → 2F 連絡通路 → 關西空港站改札・HARUKA 每小時 :16／:46 發車',
    index:3,minX:-16,maxX:22,minZ:-64,maxZ:8,spawn:[7,5.6,.32],snowy:false,realistic:true,
    floorType:'arrivaltile',backdrop:'airport-bay',
    light:{sky:0xfff4e7,ground:0x8c857d,ambient:1.4,sun:.3},
    sky:{background:0x161d33,fogColor:0x3f3c3b,fogNear:46,fogFar:190}}))

  harukaPlatform(ctx.zone({id:'d1_haruka_platform',title:'關西空港站 JR 4 番線月台 → 特急 HARUKA',
    index:4,minX:-14,maxX:12,minZ:-26,maxZ:10,spawn:[0,6,0],snowy:false,floorType:'stationtile',backdrop:'airport-bay',
    sky:{background:0x161d33,fogColor:0x26324d,fogNear:34,fogFar:130}}))

  umekita(ctx.zone({id:'d1_osaka_b2',title:'JR大阪駅 B2 うめきた地下月台 → 手扶梯上 1F 西口',
    index:5,minX:-12,maxX:12,minZ:-26,maxZ:8,spawn:[0,5,0],floorType:'stationtile',indoor:true,
    sky:{background:0x111a2c,fogColor:0x1a263e,fogNear:28,fogFar:100}}))

  buildUmedaStreet(ctx.zone({id:'d1_osaka_umeda',title:'JR大阪駅 1F 西口 → KITTE 大阪 → 哈頓西梅田大廳',
    index:6,minX:-18,maxX:24,minZ:-44,maxZ:8,spawn:[0,6,0],floorType:'stationtile',backdrop:'osaka-night',
    sky:{background:0x101833,fogColor:0x1e294d,fogNear:22,fogFar:88}}))

  heartonRoom(ctx.zone({id:'d1_hearton_room',title:'哈頓西梅田・雙人客房',
    index:7,minX:-5.5,maxX:5.5,minZ:-6,maxZ:5,spawn:[0,1.5,0],indoor:true,backdrop:'osaka-night',
    floorType:'cedar',light:{sky:0xffe5c6,ground:0x966448,ambient:1.65,sun:.25}}))

  uniqlo(ctx.zone({id:'d1_uniqlo_store',title:'UNIQLO UMEDA｜21:00 閉店',
    index:8,minX:-13,maxX:13,minZ:-26,maxZ:8,spawn:[0,5,0],floorType:'terrazzo',backdrop:'osaka-night',
    light:{sky:0xffffff,ground:0xe2e6ef,ambient:2.1,sun:.4}}))
}

function umekita({group,put,solid,mark,paving,setGroundHeight}) {
  const slate=0x293745, led=glow(0xc6efff)
  setGroundHeight((x,z)=>z<=-12 ? 3 : Math.abs(x)<=1.1 ? Math.max(0,(-2-z)*.3) : 0)
  box(group,slate,0,7,-9,25,.3,35)
  for(const z of [8.1,-26.1]) box(group,slate,0,3.5,z,25,7,.2)
  for(const s of [-1,1]){
    box(group,slate,s*12.1,3.5,-9,.2,7,34)
    for(const z of [5,-2,-9,-16,-23]){
      const x=s*4.5
      box(group,slate,x,3.4,z,.72,6.8,.72)
      box(group,led,x,6.45,z,1,.1,1)
      solid(x,z,.72,.72,'月台柱')
      box(group,led,s*2.6,6.8,z,.19,.08,6.6)
    }
  }
  const train=vehicle('haruka')
  delete train.tick
  put(train,-8,-2,0,0,0,-.38)
  box(group,0x171e29,-9,.01,-2,6,.02,20)
  solid(-9,-2,6,20,'HARUKA 軌道')
  paving(-5.55,-2,.42,20)
  for(const x of [-3,3]) rod(group,slate,[x,3.8,-1],[x,6.9,-1],.035)
  sign(group,'JR大阪駅 B2 うめきた地下月台｜エスカレーターで 1F 西口へ ↑',0,3.42,-1,8.8,.86,ink)

  box(group,slate,0,1.4,-19,24,2.8,14)
  box(group,surface('stationtile',8,5),0,2.9,-19,24,.2,14)
  const glass=new T.MeshStandardMaterial({color:0x96eaff,transparent:true,opacity:.38,depthWrite:false})
  const slope=Math.atan(.3), length=Math.hypot(10,3)
  for(const s of [-1,1]){
    const x=s*1.25
    box(group,glass,x,2,-7,.16,1,length).rotation.x=slope
    rod(group,slate,[x,1,-2],[x,4,-12],.085)
    rod(group,led,[x,.12,-2],[x,3.12,-12],.036)
    solid(x,-7,.2,10,'手扶梯玻璃護欄')
    // Close the exposed landing edge on both sides of the escalator.
    box(group,glass,s*6.625,3.5,-12,10.75,1,.12)
    box(group,slate,s*6.625,4,-12,10.75,.08,.14)
    solid(s*6.625,-12,10.75,.16,'上層平台護欄')
  }
  for(let i=0;i<40;i++){
    const y=(i+.5)*.075,z=-2-(i+.5)*.25
    box(group,0x52616d,0,y-.065,z,2.35,.13,.25)
    box(group,0xfcc533,0,y+.003,z+.1,2.28,.008,.035)
  }
  bake(group)
  const exit=put(gate('うめきた地下口｜1F西口へ'),0,-18,3,2,0,3)
  mark('d1_osaka_umekita_exit','JR大阪站 梅北地下口改札','gate',exit,0,-16)
}

function heartonRoom({group,put,solid,mark}) {
  const oak=surface('cedar'), plaster=0xe4d5c2, amber=glow(0xffbb60)
  box(group,plaster,0,3.25,-.9,11.2,.2,10.5)
  box(group,0x786153,0,.006,-1,9,.012,6.8)
  box(group,oak,0,.42,-6,11,.84,.24)
  box(group,oak,0,3,-6,11,.4,.24)
  for(const s of [-1,1]){
    box(group,plaster,s*5.5,1.6,-.9,.2,3.2,10.5)
    box(group,plaster,s*3.55,1.6,4.2,3.9,3.2,.2)
    for(let i=0;i<8;i++) box(group,0x846456,s*(4+i*.18),1.58,-5.76,.2,3.16,.24+i%2*.16)
  }
  solid(0,4.2,11,.55,'入口牆')
  box(group,plaster,0,3,4.2,3.36,.4,.2)
  const door=put(roomDoor(),0,4.2,0,0,Math.PI)
  mark('d1_leave_room','出門前往 UNIQLO 梅田街區（徒歩 5 分）','transit',door,0,3)
  for(const x of [-3.9,-1.3,1.3,3.9]) box(group,ink,x,1.8,-6,.07,2,.16)
  // Indoor zones omit the automatic horizon. Build a lit skyline beyond the sill.
  const city=new T.Group(), cool=glow(0xaadfff)
  for(let i=-12;i<=12;i++){
    const x=i*1.7,z=-12-Math.abs(i*7%5),top=1.3+Math.abs(i*13%9)*.57
    box(city,0x17213b,x,top-5,z,1.62,10,1.8)
    for(let j=0;j<15;j++) for(let k=-1;k<=1;k++){
      if((j*7+i+k*3)%5===0 || (i+j+k)%3===0) continue
      box(city,(i+j)%2?amber:cool,x+k*.43,top-.3-j*.43,z+.91,.25,.14,.02)
    }
  }
  bake(city)
  city.traverse(o=>{o.userData.unshaded=true})
  group.add(city)

  for(const z of [-2.5,.4]){
    const bed=new T.Group()
    box(bed,oak,-1.45,.68,0,.12,1.36,1.92)
    box(bed,0x52423c,0,.24,0,2.86,.46,1.62)
    box(bed,0xfffcf6,0,.55,0,2.9,.28,1.7)
    box(bed,0xffffff,.32,.74,0,2.32,.19,1.78)
    box(bed,0xded8cc,-.74,.85,0,.26,.06,1.78)
    ball(bed,0xffffff,-1.09,.82,0,.35,.15,.62)
    box(bed,0x385564,1.05,.85,0,.46,.04,1.8)
    put(bed,-2.2,z,3.06,1.92)
    if(z===-2.5) mark('d1_sleep_finish','回房休息（結束 Day 1）','hotel',bed,-.4,z)
    const side=z-1.21
    box(group,oak,-3.24,.32,side,.81,.64,.5)
    solid(-3.24,side,.81,.5,'床頭櫃')
    rod(group,ink,[-3.24,.64,side],[-3.24,1.1,side],.04)
    rod(group,amber,[-3.24,.95,side],[-3.24,1.28,side],.21)
    const lamp=new T.PointLight(0xffb65c,2,3)
    lamp.position.set(-3.05,1.13,side)
    group.add(lamp)
  }
  box(group,oak,4.75,.78,-1.6,1.2,.1,3.6)
  for(const z of [-3.3,.1]) box(group,oak,4.75,.39,z,1.15,.78,.1)
  solid(4.75,-1.6,1.2,3.6,'書桌')
  box(group,0x151619,5.28,1.83,-1.6,.14,1.36,2.38)
  box(group,0x22354d,5.2,1.83,-1.6,.03,1.24,2.26)
  for(const x of [3.15,4.95]) box(group,oak,x,.3,3.45,.09,.6,.8)
  for(let i=0;i<5;i++) box(group,oak,4.05,.6,3.12+i*.16,1.9,.08,.12)
  solid(4.05,3,2,1.8,'行李架與行李箱')
  for(const s of [-1,1]){
    const parts=suitcaseParts(s<0?0xa14a41:ink)
    const bag=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true}))
    parts.forEach(p=>p.dispose())
    bag.scale.setScalar(1.45)
    put(bag,4.05+s*.38,2.46,0,0,Math.PI)
  }
}

function uniqlo(zone) {
  const {group,put,mark}=zone
  const red=glow(0xff1827), white=glow(0xf6fbff)
  const store=walkInStore(zone,0,-12,22,24,'UNIQLO UMEDA｜21:00 閉店',0xd40919)
  bake(store)
  for(const y of [3.18,4.54]) box(group,red,0,y,.14,22,.07,.12)
  for(let x=-9;x<=9;x+=3) box(group,white,x,4.44,-12,.09,.05,23)
  for(let z=-1.5;z>-24;z-=3) box(group,white,0,4.44,z,21,.05,.09)
  for(const [key,label,s,z] of [
    ['thermal','發熱衣',-1,-6],['beanie','針織毛帽',1,-6],
    ['scarf_gloves','手套與圍巾',-1,-16],['socks','羊毛襪',1,-16]
  ]){
    const display=rack(key)
    bake(display)
    put(display,s*4.5,z,1.3,3.2,-s*Math.PI/2)
    mark('d1_gear_'+key,'選購'+label,'shop',display,s*2.9,z)
  }
  const exit=new T.Group()
  const glass=new T.MeshStandardMaterial({color:0x87b9cf,transparent:true,opacity:.26,depthWrite:false})
  box(exit,ink,0,3.15,0,26,.24,1.2)
  for(const s of [-1,1]){
    box(exit,glass,s*7.3,1.5,0,11.4,3,.1)
    zone.solid(s*7.3,6.2,11.4,.15,'出口玻璃牆')
    for(const x of [4.4,7.2,10,12.8]) box(exit,ink,s*x,1.5,0,.08,3,.16)
    box(exit,ink,s*1.54,1.5,0,.15,3,.25)
    box(exit,0x456175,s*.74,1.35,0,1.44,2.7,.09)
    box(exit,white,s*.18,1.18,.09,.04,.56,.05)
  }
  sign(exit,'出口 EXIT　ハートンホテル西梅田へ',0,2.85,.14,3.2,.53,ink)
  put(exit,0,6.2,3.2,.3,Math.PI)
  mark('d1_return_hotel','提戰利品回哈頓西梅田','transit',exit,0,4.6)
}
