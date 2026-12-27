import { Group } from 'three'
import { box, rod, surface, glow } from '../materials.js'
import { vehicle, machine, gate, sign } from '../landmarks.js'
import { stall } from '../shops.js'

function escalator() {
  const g = new Group(), steel = surface('metal')
  // Top landing at the Shinkansen end, descending toward the limited express.
  for (let i=0;i<23;i++) {
    const h=.158*(i+1), z=.32*(i-11)
    box(g,steel,0,h/2,z,2,h,.318)
    box(g,0xffcb47,0,h+.003,z-.128,2,.01,.05)
  }
  for(const s of [-1,1]){
    const x=s*1.06
    for(const [offset,r,m] of [[0,.145,steel],[.84,.07,0x243445],[.68,.031,glow(0xa9f3fa)]])
      rod(g,m,[x,.19+offset,-3.61],[x,3.751+offset,3.61],r)
    for(let i=0;i<=11;i++) rod(g,steel,[x,.24+.316*i,-3.52+i*.64],[x,1+.316*i,-3.52+i*.64],.038)
  }
  return g
}

export default function day5({world,group,solid,put,mark,side,lodging,banner,paving,ticks,npc}) {
  npc('vendor',3,-2)
  npc('vendor',-3,-6.5)
  npc('staff',-3,-30)
  npc('tourist',-6.8,-46,2)
  npc('staff',-2.6,-53)
  banner('金澤　近江町市場　海鮮通り',1,7,3.8,0x106575)
  for(const s of [-1,1]) for(const z of [-2,-6.4]){
    const fish=side(stall('fish'),s*5,z,4.1,2.2)
    if(s<0 && z===-2) mark('d5_omicho_brunch','近江町海鮮早午餐','shop',fish,-3,z)
  }
  banner('JR 金澤　15:19　北陸新幹線　早特7',-10,8)
  put(vehicle('shinkansen'),-10,-20,3.25,20.2)
  paving(-7.55,-20,.54,20)
  paving(0,-15,.53,12)
  const ic=put(machine('icoca'),3.5,-13,1.35,1.2)
  ticks.push((dt,t,state)=>{
    if(state.icocaBalance!=null) ic.setVisualState({balance:state.icocaBalance})
  })
  mark('d5_icoca_charger','ICOCA 儲值機','kiosk',ic,3.5,-11.9,'確認兩人餘額')
  function passage(machineGate,z,x=0){
    const jr=put(machineGate,x,z)
    for(const s of [-1,1]) solid(x+1.18*s,z,.64,2.05,'改札')
    const barrier=solid(x,z+.08,1.76,.1,'擋板')
    const swing=jr.tick
    jr.tick=dt=>{
      swing(dt)
      const open=Math.abs(jr.getObjectByName('flap-left').rotation.y)>1.23
      const index=world.colliders.indexOf(barrier)
      if(open && index>=0) world.colliders.splice(index,1)
      if(!open && index<0) world.colliders.push(barrier)
    }
    return jr
  }
  const jr=passage(gate(),-18)
  sign(group,'新幹線eチケット 改札｜15:19 早特7',0,2.96,-18,7,.68)
  mark('d5_shinkansen_gate','新幹線改札','gate',jr,0,-16.05,'新幹線eチケット 改札｜15:19 早特7')
  banner('↓ 敦賀　TSURUGA　2F 轉乘大廳',-26,7,4.65)
  put(escalator(),4,-29,2.5,7.6)
  sign(group,'← 在來線特急 乘換　　　　一般出口 →',0,3.67,-34,9,.9,0x194437)
  const exit=put(gate('一般出口'),5,-39,3.12,2.1)
  exit.setVisualState({label:'東口・西口'})
  sign(group,'敦賀 東口・西口 一般出口',5,2.96,-39,4,.68,0xd8a62e,0x1a1c23)
  mark('d5_tsuruga_wrong_exit','敦賀一般出口','trap',exit,5,-37)
  put(vehicle('thunderbird'),-10,-43.5,3.25,20.2)
  paving(-7.55,-43.5,.54,20)
  const transfer=passage(gate('サンダーバード'),-41,-4)
  transfer.setVisualState({label:'特急　大阪'})
  sign(group,'2F 新幹線乗換改札 → 1F サンダーバード',-4,2.96,-41,6,.68,0x005353)
  mark('d5_tsuruga_thunderbird','轉乘雷鳥號','transit',transfer,-4,-39)
  banner('18:09　JR大阪駅　OSAKA　出口',-48,8)
  const osaka=passage(gate('大阪｜¥2,310','残高不足｜精算機 →'),-53)
  mark('d5_osaka_exit_gate','JR大阪站出站改札','gate',osaka,0,-51.05,'扣款 敦賀→大阪 ¥2,310')
  put(machine('icoca'),3.5,-51,1.35,1.2)
  sign(group,'のりこし精算機（ICOCA不足時精算）',3.5,2.62,-51,4.6,.59,0x995122)
  lodging('osakaBayHotel','大阪灣住宿（1/12–13 待補齊）',8,-61)
}
