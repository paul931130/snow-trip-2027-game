import * as T from 'three'
import { ball, box, glow, rod } from '../materials.js'
import { vehicle, sign, machine, machiya, gassho, pond } from '../landmarks.js'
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

export default function day2({group,ticks,put,side,mark,lodging,banner,paving,npc}) {
  npc('staff',-2.2,-11)
  npc('umbrella',2.55,-23,2)
  npc('umbrella',-2.4,-34,2)
  banner('新大阪 新幹線 → 名古屋 09:39 ひだ5号（岐阜スイッチバック）→ 12:14 高山',1,11,3.74,0x70342e)
  const train=put(vehicle('hida'),-5,-9.4,3.3,20.3)
  sign(train,'09:39 名古屋 → 岐阜 ↩ → 12:14 高山',1.57,3.08,5,5,.46,0x70342e,0xffffff,Math.PI/2)
  paving(-2.95,-9,.56,19.74)
  mark('d2_hida_arrival','飛驒號・高山站','transit',train,-2,-1.55)
  const hotel=lodging('takayamaHotel','高山住宿（1/9 待補齊）',6,-8)
  mark('d2_takayama_hotel','高山住宿・寄放行李','hotel',hotel,2.77,-8)
  side(stall('snack'),5.33,-16,4,2)
  banner('三町古街　｜　上三之町',-19,5,3.71,0x4f2f24)
  const streets=[['飛驒地酒','味噌藏','手燒煎餅'],['茶寮','味藏天國','飛驒牛']]
  streets.forEach((row,i)=>row.forEach((text,j)=>{
    const x=(i?1:-1)*6.34, z=-23-j*6.34
    const storefront=side(machiya(text),x,z,6.1,5.08)
    if(i===0 && j===0) mark('d2_sanmachi_stroll','三町老街散步','sight',storefront,-2.43,z)
  }))
  const ticket=side(machine('ticket'),3.09,-29.34,1.3,1.09)
  sign(ticket,'EPARK 16:30 夕食発券機',0,2.54,.53,2.9,.48,0x912c23)
  const sun=group.children.find(o=>o.isDirectionalLight)
  const sky=group.children.find(o=>o.isHemisphereLight)
  ticks.push((dt,t,state)=>{
    if(state.clock!=null || state.queue!=null)
      ticket.setVisualState({clock:state.clock,queue:state.queue})
    const match=/^(\d{1,2}):(\d{2})/.exec(state.clock)
    if(!match) return
    const hour=Number(match[1])+Number(match[2])/60
    const dusk=T.MathUtils.smoothstep(hour,15.5,17.5)
    sun.intensity=2.25-1.34*dusk
    sky.intensity=2.12-1.02*dusk
    sun.color.setHSL(.105-.054*dusk,.76,.91-.19*dusk)
  })
  mark('d2_ajikura_ticket','味藏天國・領整理券','kiosk',ticket,1.39,-29.34,'16:30 飛驒牛晚餐')
  banner('飛驒之里　點燈　17:30 – 20:30',-39.2,6.83,3.53,0x242647)
  // Reflected windows frame the opposite shore; leave the east bank open.
  const ice=put(pond(4.25,4.6),-4.57,-46.83,8.77,9.53)
  mark('d2_hidanosato_lightup','飛驒之里・夜間點燈','sight',ice,1.21,-45.7)
  put(gassho(true),-6.22,-55.39,7.7,7.7,.17)
  put(gassho(true),7.39,-44.38,8.65,8.65,-.48)
  put(gassho(false),2.17,-58.58,7,6.8)
  for(let i=0;i<6;i++){
    const x=.26+.024*(i-2)**2, z=-41.68-i*1.77
    put(snowLamp(),x,z,.46,.46)
  }
  const bus=put(stop('高山駅 行'),-.99,-54.4,1,1)
  mark('d2_night_bus_trap','回程巴士站','trap',bus,-.99,-52.81)
  const taxi=put(vehicle('taxi'),7.55,-54.51,2.25,5.19)
  sign(taxi,'計程車招呼站　TAXI',0,2.72,.13,2.81,.52,0x125144)
  rod(taxi,0x32333d,[1.08,0,.03],[1.08,2.71,.03],.042)
  mark('d2_taxi_return','搭計程車回住宿','transit',taxi,5.11,-53.62)
}
