import * as T from 'three'
import { box, ball, rod, glow, surface } from '../materials.js'
import { vehicle, sign } from '../landmarks.js'
import { rack, hotel } from '../shops.js'

const ink=0x162941, cyan=0x66edff, pink=0xff609c

function concourseExit() {
  const g = new T.Group()
  const steel=surface('metal')
  for(const s of [-1,1]) {
    box(g,steel,s*1.6,1.62,0,.4,3.24,1)
    box(g,glow(cyan),s*1.4,1.45,.48,.052,2.81,.04)
    box(g,0x344b64,s*.69,1.35,-.27,1.37,2.7,.15)
    box(g,0x89b5c9,s*.69,1.62,-.17,1.24,1.94,.05)
    box(g,ink,s*.69,1.2,-.13,1.34,.125,.04)
  }
  box(g,ink,0,3.11,0,3.92,.78,1.04)
  sign(g,'南海電鐵　難波 →',0,3.096,.539,3.72,.65,0x254da1)
  return g
}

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
  sign(g,'回房休息',0,2.51,.44,1.67,.41,ink)
  return g
}

export default function day1({group,put,side,mark,banner,paving,npc}) {
  npc('staff',-2.3,-10)
  npc('tourist',4,-23,2)
  npc('tourist',-4,-41,1.6)
  banner('關西空港　KIX　17:55　｜　JR 乘車口',1,7.3,3.86)
  const train=put(vehicle('haruka'),-5,-9,3.3,20.3)
  paving(-2.98,-8.9,.56,20)
  mark('d1_haruka_board','搭乘 HARUKA','transit',train,-2.15,-2.6,'大阪・梅田')
  const exit=side(concourseExit(),5,-3,4,1.1)
  mark('d1_wrong_train_trap','南海電鐵・難波方向','trap',exit,3.22,-3)
  banner('JR大阪駅 B2 うめきた地下ホーム → 1F 西口（KITTE大阪・西梅田 徒歩3分）',-9,10,3.56,0x154493)
  sign(group,'うめきた地下口（北側・遠回り）↗',3,2.8,-9,4,.55,0x843726)
  for(let i=0;i<5;i++) box(group,0xe4eaf0,0,.009,-11-i*.57,5,.018,.32)
  const lobby=side(hotel('哈頓西梅田　Hearton Hotel Nishi Umeda'),6.5,-17,7,4)
  mark('d1_hotel_hearton','哈頓西梅田・入住','hotel',lobby,3.15,-17,'寄放大行李')
  // Hanging blade signs and festoons lead from the station into the arcade.
  const blades=['梅\n田','喫\n茶','大\n阪','冬\n市','西\n梅\n田','特\n賣']
  blades.forEach((text,i)=>{
    const s=i%2?1:-1, z=-12-2.22*i, x=s*3.86
    const color=s<0?pink:cyan
    rod(group,ink,[x,6.25,z],[s*6.33,6.25,z],.066)
    sign(group,text,x,4.84,z,1.05,2.64,ink,color,-s*.33)
    box(group,glow(color),x+s*.62,4.84,z,.063,2.79,.063)
  })
  for (const z of [-24,-32,-40]) {
    for(let i=-10;i<=10;i++) {
      const y=4.98+.012*i*i
      ball(group,glow(i%2?pink:cyan),i*.44,y,z,.069)
      if(i<10) rod(group,ink,[i*.44,y,z],[(i+1)*.44,4.98+.012*(i+1)**2,z],.019)
    }
  }
  banner('UNIQLO UMEDA｜21:00 閉店',-24,6,3.62,0xc31625)
  box(group,glow(0xffe4c1),0,3.14,-24,6,.07,.08)
  const vendors=[
    ['thermal','發熱衣',-1,-29],['beanie','針織毛帽',1,-29],
    ['scarf_gloves','手套與圍巾',-1,-36],['socks','羊毛襪',1,-36]
  ]
  for(const [key,label,s,z] of vendors) {
    const shop=side(rack(key),s*3.75,z,3,1)
    mark('d1_gear_'+key,'選購'+label,'shop',shop,s*2.02,z)
    box(group,glow(s<0?pink:cyan),s*3.75,2.67,z,.96,.073,3.08)
  }
  const room=put(roomDoor(),0,-45,3.4,.96)
  mark('d1_sleep_finish','回房休息','hotel',room,0,-43.24)
}
