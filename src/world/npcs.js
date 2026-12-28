import { createFigure } from './people.js'

// The route, turn time, facing and patrol envelope match the original NPC.
export function ambientPerson(role,x,z,range=0) {
  const staff=role==='staff', vendor=role==='vendor', umbrella=role==='umbrella'
  const variant=Math.abs(Math.round(x*11+z*3))%4
  const palette=[0x76493c,0x42675f,0x504b5e,0x465366]
  const {root,pose}=createFigure({
    coat:staff?0x24374d:vendor?0x295257:palette[variant],
    cap:staff?0x26384f:null,
    uniform:staff?0x73333a:null,
    apron:vendor?0xd7c5a3:null,
    scarf:staff||vendor?null:[0xb6744a,0xad5a54,0x9c9168,0xbba486][variant],
    umbrella:umbrella?[0x804848,0x55747b,0x68465b,0x334a5e][variant]:null,
    suitcase:role==='tourist'?0xac593f:null,
    height:[1.63,1.72,1.68,1.76][variant],
    longHair:!staff && variant%2===0,
    skin:[0xdbab8b,0xe6b38c,0xc8906b,0xedc3a0][variant]
  })
  root.name='ambient-'+role
  root.userData.patrol=[z-range,z+range]
  root.tick=(_,t)=>{
    const phase=t*.48+z
    const speed=Math.cos(phase)
    root.position.z=z+range*Math.sin(phase)
    root.rotation.y=-Math.sign(x)*(range?Math.acos(Math.tanh(6*speed)):1.25)
    pose(range?Math.abs(speed):0,t*6+x,t+x)
  }
  root.tick(0,0)
  return root
}
