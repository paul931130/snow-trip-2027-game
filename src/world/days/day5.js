import { Group } from 'three'
import { box, rod, surface, glow } from '../materials.js'
import { tsuzumimon, arcadeCanopy, vendingMachine, streetLamp, vehicle, machine, gate, sign } from '../landmarks.js'
import { seafoodShop, marketArcade, stationHall } from '../tsuruga.js'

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

function concourse({group,solid},start,end){
  const lights=glow(0xecfaff), depth=start-end, center=(start+end)/2
  box(group,0xb3c2cc,0,7,center,30,.15,depth)
  for(const x of [-12,-6,0,6,12]) box(group,lights,x,6.49,center,.21,.08,depth)
  for(let z=start;z>=end;z-=4){
    box(group,0xfafafa,0,6.75,z,30,.39,.26)
    for(const x of [-14,14]){
      box(group,0xe4e6ea,x,3.4,z,.46,6.8,.46)
      rod(group,0xffffff,[x,4,z],[x*.81,6.7,z],.15)
      solid(x,z,.5,.5,'柱')
    }
  }
}

function passage({put,solid},world,machineGate,z,x=0){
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

export default function day5({zone,world,ticks}){
  const station={minX:-15,maxX:15,maxZ:8,spawn:[0,4,0],snowy:false}
  const kanazawa=zone({...station,id:'d5_kanazawa',title:'近江町市場 → 金澤駅 鼓門・北陸新幹線',
    offset:[0,0],floorType:'arrivaltile',minZ:-30,backdrop:'alps-snow'})
  const {npc,put,mark,group,side,paving,banner}=kanazawa
  put(arcadeCanopy(14,14),0,0)
  marketArcade(group)
  put(tsuzumimon(),0,-9)
  for(const x of [-5,5]) kanazawa.solid(x,-9,2.6,2.6,'鼓門')
  concourse(kanazawa,-12,-32)
  npc('vendor',3,-2)
  npc('vendor',-3,-6.5)
  npc('staff',5,-17)
  banner('金澤　近江町市場　海鮮通り',1,7,3.8,0x106575)
  let shopIndex=0
  for(const s of [-1,1]) for(const z of [2.2,-2,-6.4]){
    const fish=side(seafoodShop(shopIndex++),s*5,z,4.1,2.2)
    if(s<0 && z===-2) mark('d5_omicho_brunch','近江町海鮮早午餐','shop',fish,-3,z)
  }
  banner('JR 金澤　15:19　北陸新幹線　早特7',-14,8)
  put(vehicle('shinkansen'),-10,-20,3.25,20.2)
  paving(-7.55,-20,.54,20)
  paving(0,-15,.53,12)
  const ic=put(machine('icoca'),3.5,-13,1.35,1.2)
  ticks.push((dt,t,state)=>{
    if(state.icocaBalance!=null) ic.setVisualState({balance:state.icocaBalance})
  })
  mark('d5_icoca_charger','ICOCA 儲值機','kiosk',ic,3.5,-11.9,'確認兩人餘額')
  const jr=passage(kanazawa,world,gate(),-18)
  sign(group,'新幹線eチケット 改札｜15:19 早特7',0,2.96,-18,7,.68)
  mark('d5_shinkansen_gate','新幹線改札','gate',jr,0,-16.05,'新幹線eチケット 改札｜15:19 早特7')

  const transferHall=zone({...station,id:'d5_tsuruga',title:'敦賀駅 3F → 2F 乗換改札 → 1F 特急',
    offset:[260,0],floorType:'stationtile',minZ:-32,indoor:true})
  stationHall(transferHall,true)
  const hall=transferHall.group


  transferHall.banner('↓ 敦賀　TSURUGA　3F → 2F 轉乘大廳',0,8,4.65)
  transferHall.put(escalator(),5,-4,2.5,7.6)
  transferHall.npc('staff',3,-12)
  transferHall.npc('tourist',-6,-9,2)
  transferHall.side(vendingMachine(),12,-11,1.4,1)
  sign(hall,'← 在来線特急 のりかえ　　　一般出口 →',0,3.36,-10,9,.83,0x153d38)
  sign(hall,'特急　サンダーバード　　大阪方面　▼ 1F',0,4.25,-10,9,.83,0x081522,0xffbd44)
  const exit=transferHall.put(gate('一般出口'),5,-17,3.12,2.1)
  exit.setVisualState({label:'東口・西口'})
  sign(hall,'敦賀 東口・西口 一般出口',5,2.96,-17,4,.68,0xd8a62e,0x1a1c23)
  transferHall.mark('d5_tsuruga_wrong_exit','敦賀一般出口','trap',exit,5,-15)
  transferHall.put(vehicle('thunderbird'),-10,-21.5,3.25,20.2)
  transferHall.paving(-7.55,-21.5,.54,20)
  const transfer=passage(transferHall,world,gate('サンダーバード'),-19,-4)
  transfer.setVisualState({label:'特急　大阪'})
  sign(hall,'2F 新幹線乗換改札 → 1F サンダーバード',-4,2.96,-19,6,.68,0x005353)
  transferHall.mark('d5_tsuruga_thunderbird','轉乘雷鳥號','transit',transfer,-4,-17)

  const osaka=zone({...station,id:'d5_osaka_arrival',title:'18:09 JR大阪駅 出口大廳',
    offset:[520,0],floorType:'arrivaltile',minZ:-28,backdrop:'osaka-night',
    sky:{background:0x202b4e,fogColor:0x384462,fogNear:25,fogFar:80}})
  stationHall(osaka,false)
  osaka.banner('18:09　JR大阪駅　OSAKA　出口',-6,8)
  osaka.paving(0,-6,.54,18)
  osaka.npc('staff',-3,-11)
  osaka.npc('tourist',5,-19,2)
  const out=passage(osaka,world,gate('大阪｜¥2,310','残高不足｜精算機 →'),-12)
  osaka.mark('d5_osaka_exit_gate','JR大阪站出站改札','gate',out,0,-10.05,'扣款 敦賀→大阪 ¥2,310')
  osaka.put(machine('icoca'),3.5,-11,1.35,1.2)
  sign(osaka.group,'のりこし精算機（ICOCA不足時精算）',3.5,2.62,-11,4.6,.59,0x995122)
  for(const x of [-6,6]) osaka.put(streetLamp(),x,-17,.55,.55)
  osaka.put(vendingMachine(),-9,-22,1.4,1)
  osaka.lodging('osakaBayHotel','大阪灣住宿（1/12–13 待補齊）',8,-25,0)
}
