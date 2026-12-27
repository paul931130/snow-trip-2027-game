import { Group } from 'three'
import { box, rod, ball, glow, surface } from '../materials.js'
import { terminal, baggage, machine, sign } from '../landmarks.js'

function boarding(){
  const g=new Group(), steel=surface('metal')
  for(const s of [-1,1]){
    box(g,steel,s*1.17,1.42,0,.32,2.84,1.17)
    box(g,glow(0x32f5c6),s*1.17,1.46,.591,.067,2.37,.015)
    box(g,0x124272,s*2.42,.58,0,2.15,1.16,1.92)
    for(let i=0;i<13;i++){
      const z=-.864+i*.144
      rod(g,steel,[s*1.39,1.183,z],[s*3.47,1.183,z],.065)
    }
    box(g,0x1d3148,s*2.42,1.854,-.356,2.13,1.287,.734)
    box(g,0x0f1828,s*2.42,1.695,.031,1.57,.807,.044)
    for(let i=-3;i<=3;i++) box(g,0x253349,s*2.42+i*.206,1.724,.071,.193,.794,.041)
  }
  box(g,steel,0,2.92,0,2.677,.311,1.17)
  sign(g,'保安檢查　SECURITY',0,2.92,.614,3.67,.54)
  return g
}

export default function day7({group,put,mark,banner,solid,npc}){
  npc('staff',-4.4,-8)
  npc('tourist',5,-12,2)
  npc('staff',-4.6,-21)
  put(terminal(),0,-13)
  banner('KIX　T1　4F　國際線出發　DEPARTURES',-6,10,5.97)
  banner('⚠️ 荷物を預ける前に税関端末へ（BEFORE BAGGAGE DROP）',-2,11,3.6,0xa33124)
  const main=put(baggage(),0,-8,5,2)
  mark('d7_baggage_drop','航空公司報到與託運','kiosk',main,0,-6.24)
  sign(group,'出發　DEPARTURES　　　航班資訊\n19:55　桃園 TPE　　　報到中',0,4.43,-8.71,7.36,1.74,0x091825,0xffd75a)
  const customs=put(machine('customs'),-7,-6,1.86,1.86,.56)
  sign(group,'税関　CUSTOMS　電子退稅',-7,3.03,-6.5,4.93,.75,0x00685a,0xffffff,.56)
  mark('d7_customs_kiosk','海關電子退稅機台','kiosk',customs,-6.04,-4.48,'掃描護照')
  for(const s of [-1,1]){
    const x=s*2.95
    solid(x,-4.13,.39,4.28,'排隊欄杆')
    for(let i=0;i<3;i++){
      const z=-2.13-i*2
      rod(group,0x33465e,[x,0,z],[x,1,z],.042)
      ball(group,0x172535,x,.056,z,.18,.056,.18)
      if(i<2) box(group,0x284fab,x,.945,z-1,.023,.096,2)
    }
  }
  const security=put(boarding(),0,-21)
  for(const s of [-1,1]) solid(s*2.55,-21,2.15,1.85,'安檢輸送帶')
  mark('d7_security_boarding','通過安檢並登機','gate',security,0,-19.42)
  banner('↑　登機門　BOARDING　19:55 桃園',-27,7,3.55,0x154580)
  for(const s of [-1,1]){
    const x=s*1.57
    box(group,0x165187,x,1.55,-30,.388,3.1,.69)
    box(group,glow(0x7dddff),x,1.6,-29.65,.079,2.46,.013)
    solid(x,-30,.41,.74,'登機門')
  }
  box(group,0x163155,0,3.19,-30,3.54,.34,.69)
}
