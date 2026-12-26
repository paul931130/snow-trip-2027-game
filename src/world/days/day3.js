import * as T from 'three'
import { box, rod, ball, surface } from '../materials.js'
import { vehicle, gassho, lockers, sign } from '../landmarks.js'
import { stall, stop } from '../shops.js'

function trail({world,group,solid,mark,put}) {
  const path = put(new T.Group(),0,0)
  path.name = '城山展望台'
  const snow = surface('snow'), cedar = surface('cedar')
  // Both rails continue to the viewing deck. The toe is the only entrance.
  const height = z => {
    const t = T.MathUtils.clamp((-z-20)/22,0,1)
    return 6*t*t*(3-2*t)
  }
  world.getGroundHeight = (x,z) => x>=-10 && x<=-5 && z>=-48 ? height(z) : 0
  for(let i=0;i<44;i++) {
    const z = -20-i*.5, y = height(z), next = height(z-.5)
    const angle = Math.atan2(next-y,.5)
    const block = box(path,snow,-7.5,(y+next)/2-.14*Math.cos(angle),
      z-.25-.14*Math.sin(angle),5,.28,Math.hypot(.5,next-y)+.004)
    block.rotation.x=angle
    if(y>.12) box(path,snow,-7.5,y/2-.06,z-.25,4.94,y,.51)
    if(i%2===0) {
      for(const x of [-9.78,-5.22]) {
        ball(path,snow,x,y,z,.41,.23,.38)
        rod(path,0x63412b,[x,y,z],[x,y+.8,z],.065)
        rod(path,0x996442,[x,y+.76,z],[x,height(z-1)+.76,z-1],.045)
      }
    }
  }
  for(const x of [-10,-5]) {
    solid(x,-34,.55,28.4,'步道護欄')
    for(const z of [-42,-44,-46,-48]) {
      box(path,cedar,x,3.52,z,.21,7.04,.21)
      if(z>-48) rod(path,0x684230,[x,.2,z],[x,5.7,z-2],.11)
    }
    box(path,cedar,x,6.85,-45,.19,.17,6)
    box(path,snow,x,6.95,-45,.17,.05,6)
  }
  solid(-7.5,-48,5,.45,'展望台')

  for(let i=0;i<24;i++) box(path,cedar,-7.5,5.87,-42.125-i*.25,5,.26,.243)
  for(const y of [5.65,6.4,6.85]) box(path,cedar,-7.5,y,-48,5,.13,.15)
  sign(path,'城山展望台　荻町集落 ↓',-7.5,6.62,-47.86,3,.45,0x523727)
  sign(path,'↖ 城山展望台',-7.5,2.83,-21,4,.68,0x365849)
  for(const x of [-9.78,-5.22]) rod(path,0x63412b,[x,0,-21],[x,3.18,-21],.083)
  mark('d3_observatory_view','城山展望台','sight',path,-7.5,-46,'俯瞰合掌聚落')
}

export default function day3(ctx) {
  const {group,put,side,banner,mark,lodging,paving} = ctx
  trail(ctx)
  banner('宮川朝市　→ 濃飛巴士中心',-3)
  for(const z of [-1,-6,-11]) {
    const shop = side(stall(z===-6?'snack':'fruit'),-6,z,4,2)
    if(z===-1) mark('d3_miyagawa_market','宮川朝市','shop',shop,-3.6,z)
  }
  put(vehicle('bus'),9,-3,2.8,11)
  paving(6.7,-3,.64,13)
  mark('d3_direct_kanazawa_trap','直達金澤班次','trap',
    put(stop('金澤直達｜不停白川鄉'),5,0,1,1),3.5,0)
  mark('d3_bus_to_shirakawa','濃飛巴士往白川鄉','transit',
    put(stop('09:50 白川郷'),5,-6,1,1),3.5,-6)
  banner('10:40　白川鄉巴士總站　｜　寄物櫃 →',-12)
  mark('d3_coin_locker','大型寄物櫃','kiosk',side(lockers(),5,-16,4,1),3.3,-16)
  sign(group,'← 雪坡步道　｜　合掌村 ↑',0,3.45,-23,5,.69,0x3a5041)
  for(const x of [-2.3,2.3]) {
    box(group,0x473733,x,1.68,-23.12,.16,3.36,.16)
    ctx.solid(x,-23.12,.2,.2,'路標')
  }
  for(const [x,z] of [[8,-27],[7,-37],[8,-47],[-7,-55],[6,-57],[-7,-65]]) {
    const house = put(gassho(),x,z,7,7,-Math.sign(x)*Math.PI/2)
    if(z===-55) mark('d3_gassho_village','合掌村散步道','sight',house,-2.2,-52)
  }
  put(vehicle('bus'),9,-69,2.8,11)
  mark('d3_bus_to_kanazawa','領行李搭車往金澤','transit',
    put(stop('15:55 金澤駅'),5,-66,1,1),3.4,-65)
  lodging('kanazawaHotel','金澤住宿（1/10–11 待補齊）',-6,-73)
}
