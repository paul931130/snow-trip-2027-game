import { Group, ConeGeometry, CylinderGeometry } from 'three'
import { box, ball, part, rod } from './materials.js'
import { place } from './landmarks.js'

// Patrol only along the reserved strip z ± range. No physics bodies.
export function ambientPerson(role,x,z,range) {
  const root=new Group()
  root.name='ambient-'+role
  root.userData.patrol=[z-range,z+range]
  const staff=role==='staff', vendor=role==='vendor', umbrella=role==='umbrella'
  const navy=0x223349, cream=0xfff2dc
  const coat=staff?navy:vendor?0x315e69:x<0?0xb74546:0x287978
  const accent=staff?0xf0bd58:vendor?cream:x<0?0xffcc75:0xf48565
  const body=place(root,new Group(),0,.59,0)
  const head=place(body,new Group(),0,.71,0)
  part(body,new CylinderGeometry(.21,.29,.67,9),coat,0,.25,0)
  ball(head,0xffcfaa,0,.16,0,.235,.246,.225)
  ball(head,staff?navy:accent,0,.31,-.02,.257,.155,.255)
  if(staff) {
    box(head,navy,0,.26,.19,.42,.04,.23)
    box(head,accent,0,.34,.235,.073,.061,.02)
    box(body,cream,.11,.42,.197,.1,.054,.024)
  } else {
    ball(head,cream,0,.46,-.02,.072)
    part(body,new CylinderGeometry(.24,.25,.13,10),accent,0,.58,0)
    box(body,accent,-.085,.42,.232,.116,.29,.06)
    if(vendor) box(body,cream,0,.145,.25,.38,.47,.06)
  }
  const legs=[], arms=[]
  for(const s of [-1,1]) {
    ball(head,navy,s*.086,.15,.21,.022,.034,.018)
    const leg=place(body,new Group(),s*.119,0,0)
    box(leg,navy,0,-.27,0,.158,.53,.17)
    box(leg,0x412f2b,0,-.516,.037,.18,.14,.26)
    const arm=place(body,new Group(),s*.257,.46,0)
    arm.rotation.z=s*.16
    box(arm,coat,0,-.19,0,.145,.43,.173)
    ball(arm,cream,0,-.435,0,.084)
    legs.push(leg)
    arms.push(arm)
  }
  if(umbrella) {
    arms[1].rotation.x=-1.3
    rod(body,navy,[.28,.24,.42],[.28,1.63,.42],.018)
    part(body,new ConeGeometry(.73,.28,10),coat,.28,1.48,.42)
    part(body,new ConeGeometry(.59,.24,10),cream,.28,1.52,.42)
  } else if(role==='tourist') {
    arms[1].rotation.x=.43
    rod(body,navy,[.33,.04,-.18],[.33,-.27,-.51],.024)
    box(body,accent,.33,-.28,-.53,.36,.48,.26)
    for(const dx of [-.12,.12]) ball(body,navy,.33+dx,-.53,-.53,.06)
  }
  root.traverse(o=>{if(o.isMesh) o.userData.moving=true})
  root.tick=(_,t)=>{
    const phase=t*.48+z
    const speed=Math.cos(phase)
    const stride=range ? Math.sin(t*6+x)*Math.abs(speed) : 0
    root.position.z=z+range*Math.sin(phase)
    root.rotation.y=-Math.sign(x)*(range ? Math.acos(Math.tanh(6*speed)) : 1.25)
    body.position.y=.59+.027*stride**2
    head.rotation.x=.11*Math.sin(2*t+x)
    legs[0].rotation.x=.36*stride
    legs[1].rotation.x=-.36*stride
    arms[0].rotation.x=-.29*stride
    if(!range) arms[1].rotation.x=(staff?-1.65:-.87)+.21*Math.sin(2*t+z)
  }
  root.tick(0,0)
  return root
}
