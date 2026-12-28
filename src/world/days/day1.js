import * as T from 'three'
import { box, rod, glow, surface } from '../materials.js'
import { sign, vendingMachine, streetLamp } from '../landmarks.js'
import { rack, walkInStore } from '../shops.js'

import { buildWalkableFlightBoarding } from '../cabins.js'
import { buildTaoyuanHall, buildKansaiEntry } from '../airport.js'
import { buildKansaiArrival } from '../kansai.js'

const ink=0x162941, cyan=0x66edff, pink=0xff609c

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


export default function day1(ctx) {
  buildTaoyuanHall(ctx.zone({id:'d1_tpe_hall',title:'桃園機場 T1 入口 → 報到託運 → 安檢・證照查驗',
    index:0,minX:-14,maxX:14,minZ:-31,maxZ:11.5,spawn:[0,9.6,0],snowy:false,backdrop:'flight-day',
    sky:{background:0x7fbdf0,fogColor:0xc4def2,fogNear:34,fogFar:120}}))

  const z0=ctx.zone({id:'d1_tpe_flight',title:'桃園機場 T1 登機門 → 空橋 → 14:40 飛往關西客艙',
    index:1,minX:-9,maxX:9,minZ:-31,maxZ:7,spawn:[0,4.2,0],snowy:false,indoor:true,backdrop:'flight-day',
    sky:{background:0x5ca6eb,fogColor:0xaad4f8,fogNear:28,fogFar:110}})
  buildWalkableFlightBoarding(z0,{night:false,gateText:'桃園國際機場 T1 登機門　14:40 往大阪關西 KIX',
    flightSub:'走進空橋踏入客艙 → 17:55 抵關西',seatId:'d1_board_plane',seatLabel:'入座靠窗座位 14A（起飛）'})
  z0.npc('staff',-4.2,-.5)

  buildKansaiEntry(ctx.zone({id:'d1_kix_entry',title:'17:55 關西機場 → 入境審查 → 領行李 → 海關',
    index:2,minX:-13,maxX:13,minZ:-42,maxZ:8,spawn:[0,5.6,0],snowy:false,indoor:true,
    sky:{background:0xcfdde4,fogColor:0xd6e2e8,fogNear:34,fogFar:110}}))

  buildKansaiArrival(ctx.zone({id:'d1_kix_arrival',title:'關西機場 T1 到達大廳 1F → 2F 連絡通路 → 關西空港站改札',
    index:3,minX:-16,maxX:22,minZ:-64,maxZ:8,spawn:[7,5.6,.32],snowy:false,realistic:true,
    floorType:'arrivaltile',backdrop:'airport-bay',
    light:{sky:0xfff4e7,ground:0x8c857d,ambient:1.4,sun:.3},
    sky:{background:0x161d33,fogColor:0x3f3c3b,fogNear:46,fogFar:190}}))

  const city=ctx.zone({id:'d1_osaka_umeda',title:'JR大阪站西口 → 西梅田街區・哈頓飯店 → UNIQLO 21:00 旗艦店',
    index:4,minX:-18,maxX:24,minZ:-44,maxZ:8,spawn:[-6,4,0],snowy:false,floorType:'stationtile',backdrop:'osaka-night',
    sky:{background:0x101833,fogColor:0x1e294d,fogNear:22,fogFar:88}})
  const {group,put,mark,npc,banner}=city
  banner('JR大阪駅 B2梅北→1F西口（KITTE大阪横・徒歩3分）',0,12,3.7,0x154493,-6,14)
  const asphalt=new T.MeshStandardMaterial({color:0x242937,roughness:.16,metalness:.38})
  box(group,asphalt,3,.01,-7,43,.02,7)
  box(group,asphalt,2,.008,-27,6,.02,33)
  for(let i=0;i<10;i++){
    box(group,0xfafafa,-6,.03,-4-i*.65,5,.015,.34)
    box(group,0xfafafa,-.7+i*.59,.03,-13,.31,.015,4)
  }
  for(const x of [-13,-2,6,20]){
    put(streetLamp(),x,-3,.5,.5)
    put(vendingMachine(),x,-15,1.5,.9)
    sign(group,x<0?'喫茶':'冬市',x,3,-15,1.5,1,ink,x<0?pink:cyan)
  }
  npc('tourist',-11,-8,3)
  npc('tourist',17,-10,3)
  walkInStore(city,-8,-24,14,16,'哈頓西梅田　Hearton Hotel Nishi Umeda',ink,0,true)
  // Guest rooms rise above the lobby, facing the crossing.
  box(group,0x454050,-8,12.2,-24,14,15,16)
  for(let floor=0;floor<5;floor++){
    const y=6.1+floor*2.9
    box(group,ink,-8,y-1.25,-15.9,14,.18,.4)
    for(let col=0;col<6;col++){
      const x=-13.5+col*2.2
      box(group,(floor+col*3)%5<2?glow(0xffcd84):0x243047,x,y,-15.95,1.52,1.7,.15)
      box(group,ink,x,y,-15.85,.07,1.7,.08)
    }
  }
  sign(group,'HEARTON HOTEL',-8,19.6,-15.8,11,1.1,ink,0xffebba)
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
