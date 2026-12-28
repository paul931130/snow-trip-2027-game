import * as T from 'three'
import { sign } from './landmarks.js'

// Group all fixed architectural pieces by lighting, independently of shops,
// live signs and interaction anchors.
export function osakaStreet(group) {
  const frames=[], lamps=[], part=new T.Object3D()
  const steel=0x293440, brass=0x946331, tile=0xb5aea0
  function panel(color,x,y,z,w,h,d,angle=0,lit=false) {
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    part.rotation.z=angle
    part.updateMatrix()
    const list=lit?lamps:frames
    list.push([part.matrix.clone(),color])
  }

  // Umeda concourse. The existing columns and tactile strip stay in place.
  for(let i=0;i<18;i++) {
    panel(0x92908c,0,4.824,8-i,44,.04,.949)
    panel(0x706d69,0,.004,8-i,44,.006,.019)
  }
  for(let x=-21;x<=21;x++) {
    panel(steel,x,4.79,-1,.025,.034,19)
    panel(0x706d69,x,.004,-.75,.019,.006,18.5)
    if(x%4===0) panel(0xfff7e3,x,4.728,-1,.29,.05,18.87,0,true)
  }
  for(const s of [-1,1]) {
    for(const z of [5,-2,-9]) {
      const x=s*8
      panel(steel,x,.16,z,.73,.32,.73)
      panel(0xb91b38,x,2.59,z,.73,.19,.73)
      for(let j=1;j<12;j++) panel(0x6e7276,x,.38*j,z,.715,.024,.715)
      sign(group,'梅田\nM16',x,2.02,z+.372,.62,.79,0x282632)
    }
    for(let i=0;i<9;i++) {
      const x=s*(9+i*1.48)
      panel(0x2a353c,x,3.00,-10.7,1.39,.92,.17)
      panel(0x526572,x,2.99,-10.58,1.27,.75,.1)
      panel(0xf8d196,x,2.65,-10.48,1.26,.065,.05,0,true)
    }
    panel(steel,s*15,3.92,-10.68,13.2,1.05,.33)
    panel(0xc6283c,s*15,3.49,-10.49,13,.065,.05)
    sign(group,s<0?'御堂筋線　梅田　M16':'JR 大阪駅　・　百貨店',s*15,3.97,-10.48,6.8,.66,0x182534)
    for(const z of [-1,-7]) {
      panel(steel,s*5,3.9,z,5.03,.76,.17)
      for(const dx of [-2,2]) panel(steel,s*5+dx,4.48,z,.048,.6,.048)
    }
    sign(group,s<0?'御堂筋線　M16　梅田':'出口　JR 大阪駅',s*5,3.9,-.891,4.92,.69,s<0?0x272532:0xeabb39,s<0?0xffffff:0x242128)
    sign(group,s<0?'地下鉄　Subway':'商店街　Shopping',s*5,3.9,-6.89,4.92,.69,0x273138)
  }

  // Recessed ventilation bands and ribbed stone plinths along the concourse.
  for(const s of [-1,1]) {
    for(const x of [2.05,6.1,10.2]) {
      for(let k=0;k<5;k++) panel(0x363c41,s*(x+k*.057),4.77,-1,.028,.025,18.75)
    }
    for(const z of [5,-2,-9]) {
      for(let j=0;j<6;j++) panel(0x5e5751,s*8,.34+j*.048,z,.722,.018,.722)
      panel(0xf5ebcf,s*8,4.38,z,.88,.1,.88,0,true)
      panel(steel,s*8,4.57,z,1,.24,1)
    }
    // Fade the arcade into a second, narrower run beyond the level boundary.
    for(let i=0;i<7;i++) {
      const z=-47.6-i*3.12
      panel(i%2?0x584232:0x342f39,s*5.6,3.1,z,.35,6.2,3.1)
      panel(0x313844,s*5.4,1.65,z,.1,2.94,2.82)
      panel(i%2?0xffbc77:0xbde3ef,s*5.28,3.38,z,.19,.23,2.74,0,true)
      panel(brass,s*5.12,4.5,z,.41,1.32,1.05)
      panel(0xffdea0,s*5.12,4.48,z+.55,.36,.98,.07,0,true)
    }
  }
  panel(0x847d74,0,-.058,-57,12,.1,22)
  panel(0x505961,0,6.3,-57,12,.2,22)
  // Covered arcade, a shallow elliptical barrel vault with paired light rails.
  for(let j=0;j<20;j++) {
    const a=j*Math.PI/20,b=(j+1)*Math.PI/20
    const x=6*Math.cos(a),y=5+3.48*Math.sin(a)
    const dx=6*Math.cos(b)-x,dy=5+3.48*Math.sin(b)-y
    const angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy)
    panel(j%2?0x829698:0xb3c4c1,x+dx/2,y+dy/2,-28,len+.02,.075,36,angle)
    panel(steel,x,y,-28,.07,.12,36)
    for(let k=0;k<=12;k++) panel(0x594839,x+dx/2,y+dy/2-.1,-10-k*3,len+.05,.14,.09,angle)
  }
  for(const s of [-1,1]) {
    for(let i=0;i<12;i++) {
      const z=-11.5-3*i, x=s*5.9
      panel(steel,x,5.13,z,.29,1.12,3)
      panel(0x47332a,x,5.85,z,.45,.4,3)
      panel(brass,x,4.63,z,.61,.16,3)
      panel(0xffda89,s*5.59,4.79,z,.08,.09,2.87,0,true)
      for(let k=-3;k<=3;k++) {
        panel(brass,s*5.72,5.26,z+k*.42,.095,.73,.044)
        panel(0xffc567,s*5.69,5.33,z+k*.42,.16,.2,.2,0,true)
      }
            // Suspended warm-white pendants below the barrel vault.
      if(i%2===0) {
        panel(steel,s*2.2,7.18,z,.036,1.54,.036)
        panel(0x513729,s*2.2,6.38,z,.53,.09,.53)
        panel(0xffdb92,s*2.2,6.19,z,.38,.31,.38,0,true)
      }
      panel(brass,s*4.6,7.04,z,.14,.19,3)
      panel(0xffe2b0,s*4.6,6.91,z,.13,.09,2.9,0,true)
    }
    for(const z of [-34,-32,-28,-24,-20,-18]) {
      panel(steel,s*5.94,1.62,z,.16,3.24,.1)
      panel(brass,s*5.86,1.65,z,.08,3.26,.04)
    }
    for(const z of [-32,-20]) {
      panel(steel,s*5.28,3.04,z,1.34,1.34,.15)
      sign(group,s<0?'薬':'服',s*5.28,3.04,z+.091,1.2,1.19,s<0?0xab2431:0x173556)
    }
    for(let i=0;i<36;i++) {
      panel(i%2?0x826650:0x664a36,s*4.9,.007,-10.5-i,.82,.008,.98)
      panel(brass,s*4.31,.01,-10.5-i,.12,.009,1)
    }
  }
  for(let i=0;i<36;i++) {
    const z=-10.5-i
    for(let j=-4;j<=4;j++) panel((j+i)%3?tile:0x9a9287,j,.004,z,.983,.006,.986)
    if(i%6===0) panel(0x534a45,0,.012,z,8.7,.006,.14)
  }
  const geo=new T.BoxGeometry()
  for(const list of [frames,lamps]) {
    const mat=list===frames?new T.MeshStandardMaterial():new T.MeshBasicMaterial({toneMapped:false})
    const mesh=new T.InstancedMesh(geo,mat,list.length)
    mesh.name=list===frames?'梅田地下街與心斎橋拱廊':'商店街燈帶'
    list.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,new T.Color(color))
    })
    group.add(mesh)
  }
}

// Each interactive shelf retains its own transform and label. Combine solid
// colour variants of the same primitive without touching textured merchandise.
export function displayRack(rack) {
  const byShape=new Map()
  for(const child of rack.children) {
    const mat=child.material
    if(!child.isMesh || child.name || !mat.isMeshStandardMaterial || mat.map ||
       mat.transparent || mat.emissive.getHex() || mat.metalness) continue
    const geo=child.geometry
    const key=geo.type+JSON.stringify(geo.parameters)
    if(!byShape.has(key)) byShape.set(key,[])
    byShape.get(key).push(child)
  }
  for(const parts of byShape.values()) {
    if(parts.length<3) continue
    const mesh=new T.InstancedMesh(parts[0].geometry,new T.MeshStandardMaterial(),parts.length)
    mesh.name='陳列商品'
    parts.forEach((p,i)=>{
      p.updateMatrix()
      mesh.setMatrixAt(i,p.matrix)
      mesh.setColorAt(i,p.material.color)
      p.removeFromParent()
    })
    rack.add(mesh)
  }
  return rack
}
