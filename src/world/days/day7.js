import { departureHall, boardingLounge } from '../kixReturn.js'
import { MeshPhysicalMaterial, BoxGeometry, InstancedMesh, Object3D } from 'three'
import { box, rod, ball, glow } from '../materials.js'
import { terminal, baggage, machine, sign } from '../landmarks.js'

import { parkedAirliner, buildWalkableFlightBoarding } from '../cabins.js'
import { securityLane } from '../airport.js'

export default function day7(ctx){
  const {group,put,mark,banner,solid,npc}=ctx.zone({
    id:'d7_kix_hall', title:'關西機場 T1 國際線出發・税関 → 托運 → 安檢',
    offset:[0,0], minX:-16,maxX:16,minZ:-28,maxZ:8,spawn:[0,4,0],
    snowy:false,backdrop:'airport-bay'
  })
  departureHall(group)
  put(terminal(),0,-7).scale.x=16/13
  for(const x of [-16,16]) solid(x,-7,.34,40,'帷幕牆')
  const glass=new MeshPhysicalMaterial({color:0xaad9fc,transparent:true,opacity:.16,depthWrite:false})
  solid(0,-27,32,.16,'停機坪玻璃')
  const panes=new InstancedMesh(new BoxGeometry(),glass,20)
  const pane=new Object3D()
  group.add(panes)
  // Follow the terminal's asymmetric roof section.
  for(let i=0;i<=20;i++){
    const x=-16+1.6*i, u=i/20
    const h=7.66+4.48*Math.sin(Math.PI*Math.pow(u,.76))-1.45*u
    box(group,0x435565,x,h/2,-27,.09,h,.12)
    if(i<20) {
      pane.position.set(x+.8,h/2,-27)
      pane.scale.set(1.6,h,.04)
      pane.updateMatrix()
      panes.setMatrixAt(i,pane.matrix)
    }
  }
  for(const y of [1,5]) box(group,0x435565,0,y,-27,32,.07,.12)
  box(group,0x4f5767,0,-.14,-49,100,.24,44)
  put(parkedAirliner(),0,-44,0,0,-.18)
  const edge=glow(0x559eff)
  for(let x=-36;x<=36;x+=3){
    for(const z of [-31,-59]) ball(group,edge,x,.09,z,.12)
    box(group,0xf3bf46,x,.01,-35,2,.02,.14)
  }
  npc('staff',-4.4,-8)
  npc('tourist',5,-12,2)
  npc('staff',-4.6,-21)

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
  const security=put(securityLane(),0,-21)
  for(const s of [-1,1]) solid(s*2.3,-21,2.6,1.85,'安檢輸送帶')
  mark('d7_security_boarding','通過安檢並登機','gate',security,0,-19.42)
  banner('↑　Gate 22　BOARDING　19:55 桃園',-24,7,3.55,0x154580)
  const z1=ctx.zone({
    id:'d7_return_cabin',title:'登機門 Gate 22 → 空橋 → 19:55 返台夜航客艙 → 22:30 桃園',
    index:1,offset:[260,0],minX:-9,maxX:9,minZ:-31,maxZ:7,spawn:[0,4.2,0],
    snowy:false,indoor:true,backdrop:'flight-night',
    sky:{background:0x0b132b,fogColor:0x162244,fogNear:28,fogFar:110}
  })
  const flight=buildWalkableFlightBoarding(z1,{
    night:true,gateText:'關西機場 T1｜Gate 22　19:55 往台北桃園 TPE',
    flightSub:'走進空橋登機 → 22:30 返抵桃園',seatId:'d7_return_flight',
    seatLabel:'入座靠窗座位 14A（起飛返台）'
  })
  boardingLounge(z1.group,flight)
  z1.npc('staff',-4.2,-.5)
}
