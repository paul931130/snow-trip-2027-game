import * as T from 'three'
import { box, rod, glow, surface, volumetricCone } from '../materials.js'
import { sign, vendingMachine, streetLamp } from '../landmarks.js'
import { benchRow } from '../kansaiProps.js'
import { bake } from '../fitout.js'
import { rack, walkInStore } from '../shops.js'

import { buildWalkableFlightBoarding, buildWalkableTrainCabin } from '../cabins.js'
import { buildTaoyuanHall, buildKansaiEntry } from '../airport.js'
import { buildKansaiArrival } from '../kansai.js'
import { buildUmedaSurroundings, buildHeartonFront } from '../umeda.js'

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

  const city=ctx.zone({id:'d1_osaka_umeda',title:'HARUKA 47 分鐘抵達大阪站 B2 → 1F 西口 → 西梅田街區・哈頓飯店 → UNIQLO 21:00 旗艦店',
    index:5,minX:-18,maxX:24,minZ:-44,maxZ:8,spawn:[-6,4,0],snowy:false,floorType:'stationtile',backdrop:'osaka-night',
    sky:{background:0x101833,fogColor:0x1e294d,fogNear:22,fogFar:88}})
  const {group,put,mark,npc,banner}=city
  banner('JR大阪駅 B2 うめきた地下口 → 1F 西口｜徒歩5〜7分 → ハートンホテル西梅田',0,12,3.7,0x154493,-6,14)
  box(group,glow(0xffdb72),-6,3.2,-.18,13.8,.08,.2)
  // PBR 顆粒濕潤柏油路＋雨夜霓虹倒影光帶
  const asphalt=surface('asphalt',10,10)
  box(group,asphalt,3,.01,-7,43,.02,7)
  box(group,asphalt,2,.008,-27,6,.02,33)
  const puddleMat=(col)=>new T.MeshBasicMaterial({color:col,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false})
  box(group,puddleMat(0xff5268),13,.022,-11,6.5,.01,1.6)
  box(group,puddleMat(0xffc76e),-8,.022,-11,6.2,.01,1.5)
  box(group,puddleMat(0x56c8ff),2,.022,-7.2,12,.01,1.4)
  for(let i=0;i<10;i++){
    box(group,0xfafafa,-6,.03,-4-i*.65,5,.015,.34)
    box(group,0xfafafa,-.7+i*.59,.03,-13,.31,.015,4)
  }
  for(const x of [-13,-2,6,20]){
    put(streetLamp(),x,-3,.5,.5)
    const cone=volumetricCone(0xffd79a,2.1,5.2,.14)
    cone.position.set(x,4.9,-3)
    group.add(cone)
    put(vendingMachine(),x,-15,1.5,.9)
  }
  // Suspend the crossing guide between the existing street lamps.
  rod(group,0x34445a,[-13,3.38,-3],[-2,3.38,-3],.055)
  sign(group,'◀ ハートンホテル西梅田（KITTE西側・過斑馬線）｜UNIQLO UMEDA 21:00 閉店 ▶',-7.5,3.38,-2.84,10.6,.82,0x123454)
  buildUmedaSurroundings(city)
  npc('tourist',-11,-8,3)
  npc('tourist',17,-10,3)
  walkInStore(city,-8,-24,14,16,'ハートンホテル西梅田（哈頓西梅田）',ink,0,true)
  buildHeartonFront(city)
  const desk=new T.Group()
  box(desk,surface('cedar'),0,.54,0,5,1.08,1.2)
  box(desk,glow(0xffdc91),0,1.1,0,5.2,.08,1.3)
  sign(desk,'フロント　CHECK IN',0,.62,.62,3.4,.5,ink)
  mark('d1_hotel_hearton','哈頓西梅田・入住','hotel',put(desk,-11,-23,5.2,1.3),-11,-21.4,'寄放大行李')
  npc('staff',-11,-24.2)
  for(const x of [-7,-3]){
    box(group,surface('cedar'),x,1.9,-30,.35,3.8,3)
    city.solid(x,-30,.35,3,'電梯間')
  }
  mark('d1_sleep_finish','回房休息','hotel',put(roomDoor(),-5,-31,3.4,1),-5,-29.3)
  walkInStore(city,14,-27,14,22,'UNIQLO UMEDA｜21:00 閉店',0xc31625)
  for(const [key,label,s,z] of [
    ['thermal','發熱衣',-1,-23],['beanie','針織毛帽',1,-23],
    ['scarf_gloves','手套與圍巾',-1,-32],['socks','羊毛襪',1,-32]
  ]){
    const display=put(rack(key),14+s*3.6,z,1.3,3.2,-s*Math.PI/2)
    mark('d1_gear_'+key,'選購'+label,'shop',display,14+s*2,z)
  }
}
