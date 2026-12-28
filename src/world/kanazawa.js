import * as T from 'three'

// All batches belong to one day and are disposed along with the scene.
function instances(parent, geometry, material, records, name) {
  const mesh = new T.InstancedMesh(geometry, material, records.length)
  mesh.name = name
  records.forEach(([matrix,color],i) => {
    mesh.setMatrixAt(i,matrix)
    if (color !== undefined) mesh.setColorAt(i,new T.Color(color))
  })
  parent.add(mesh)
}

function combine(parent, parts, name) {
  const matrices = parts.map(part => {
    part.updateMatrix()
    part.removeFromParent()
    return [part.matrix]
  })
  if (parts.length) instances(parent,parts[0].geometry,parts[0].material,matrices,name)
}

function scenery(parent) {
  const pose = new T.Object3D(), blocks = [], crowns = []
  function add(list) {
    return (color,x,y,z,w,h,d,angle=0) => {
      pose.position.set(x,y,z)
      pose.scale.set(w,h,d)
      pose.rotation.z = angle
      pose.updateMatrix()
      list.push([pose.matrix.clone(),color])
    }
  }
  return {
    block:add(blocks), crown:add(crowns),
    finish() {
      const material = new T.MeshStandardMaterial({roughness:.94})
      if (blocks.length) instances(parent,new T.BoxGeometry(),material,blocks,'木構與石板')
      if (crowns.length) instances(parent,new T.SphereGeometry(1,8,5),material,crowns,'植栽與積雪')
    }
  }
}

export function winterPond(pond) {
  // The shared shimmer material still receives the original animation.
  combine(pond,pond.children.filter(o=>o.userData.moving),'霞之池・波光')
  const water = pond.children.find(o=>o.geometry?.type==='CircleGeometry')
  water.material.color.setHex(0x52898a)
  return pond
}

export function winterPine(tree,s=0) {
  // Keep all standing supports inside the original trunk collider. Lift only
  // the low crown and remap rope endpoints to the very same branch tips.
  const up=new T.Vector3(0,1,0)
  const lift=y=>y<1.05 ? y*2.45 : 2.5725+(y-1.05)*(s>0 ? .65 : s<0 ? .74 : 1)
  for (const part of tree.children) {
    if(part.geometry.type==='CylinderGeometry') {
      const delta=up.clone().applyQuaternion(part.quaternion).multiplyScalar(part.scale.y*.5)
      const bottom=part.position.clone().sub(delta)
      const top=part.position.clone().add(delta)
      if(part.material.color.getHex()===0xa47845) {
        // Brace the fork from the upper trunk instead of obstructing the path.
        bottom.set(0,.95,0)
      }
      bottom.y=lift(bottom.y)
      top.y=lift(top.y)
      part.position.lerpVectors(bottom,top,.5)
      part.scale.y=bottom.distanceTo(top)
      part.quaternion.setFromUnitVectors(up,top.sub(bottom).normalize())
    } else if(part.position.y>.15) part.position.y=lift(part.position.y)
  }
  if(!s) return tree
  combine(tree,tree.children.filter(o=>o.name==='雪吊縄'),'雪吊・側松')
  // Smaller projected crowns on the two secondary pines need fewer facets.
  const crown=new T.SphereGeometry(1,9,6)
  for(const part of tree.children) {
    if(part.geometry?.type==='SphereGeometry' && part.geometry.parameters.radius===1)
      part.geometry=crown
  }
  tree.scale.set(s>0?1.18:1.08,1,.96)
  return tree
}

export function winterGarden(group) {
  const {block,crown,finish}=scenery(group)
  const snow=0xe2edf3, wood=0x42382f
  // Leafless branches break up the evergreen skyline beyond the pond.
  function maple(x,y,z,length,a,r,depth) {
    const dx=-Math.sin(a)*length,dy=Math.cos(a)*length
    block(wood,x+dx/2,y+dy/2,z,r,length+.025,r,a)
    if(!depth) return
    for(const s of [-1,1]) {
      maple(x+dx,y+dy,z+r*.21,length*(.68+s*.07),a*.81+s*(.35+.14*Math.sin(x)),r*.6,depth-1)
    }
  }
  for(let i=0;i<12;i++) {
    const x=-16+i*3.85
    maple(x,0,-65.7+.75*Math.cos(i),2.38+.76*Math.sin(i*8),.23*Math.sin(i*4),.24,4)
  }
  // Broken reflections of the dark foliage and the radiating straw ropes.
  for(let i=0;i<64;i++) {
    const z=-51.12+i*.047
    const span=3.65*Math.sqrt(1-((z+46)/6)**2)
    const x=span*.78*Math.sin(i*4.17)
    block(i%9===0?0xb79968:i%3===0?0x21434a:0x375d60,x,.028,z,
      (.13+.06*Math.cos(i*2.8))*span,.002,.018+.011*Math.cos(i))
  }
  // Successive belts of evergreen trees beyond the walkable northern and eastern edges.
  for(let i=0;i<62;i++) {
    const a=i*2.4, x=i<34?i*1.8-22:32+2*Math.cos(a), z=i<34?-68+2*Math.sin(a):-67+(i-34)*1.85
    const h=5.6+2.3*Math.cos(a)+1.4*Math.sin(i*.53)
    crown(0xc3d4d9,x,0,z,4,1.7,4)
    block(wood,x,h*.5,z,.47,h,.46,.13*Math.sin(a))
    for(let j=0;j<4;j++) {
      const u=x+Math.cos(a+j*4)*.72,v=z+Math.sin(a+j*4)*.63,y=h*(.35+j*.205),r=2.6-j*.39
      crown(j%2?0x173e36:0x254d42,u,y,v,r,1.37,r,.16*Math.sin(a+j))
      crown(snow,u,y+.93,v,r*.82,.53,r*.8,.16*Math.sin(a+j))
    }
  }
  // Irregular stone groups occupy the existing water footprint, clear of the arch.
  for(let i=0;i<28;i++) {
    const a=i*Math.PI/14, x=3.44*Math.cos(a),z=-46+5.54*Math.sin(a)
    if(Math.abs(z+46)<2) continue
    const r=.37+.16*Math.sin(i*9)
    crown(0x424a42,x,.08,z,r,.74*r,r*.83,a)
    crown(snow,x,.47*r,z,r,.32*r,r*.83)
  }
  for(const x of [-9,0,9]) {
    for(let i=0;i<9;i++) {
      const a=i*2.4,u=x+.64*Math.sin(a),v=(x?-55:-56)+.68*Math.cos(a)
      crown(0x2c493d,u,.22,v,.42,.31,.43)
      crown(snow,u,.41,v,.39,.18,.4)
    }
  }
  finish()
}

export function teaHouse(shop,i) {
  const wood=[0x743727,0x522e21,0x49291c,0x8d422d,0x663221,0x392825,0x57241b,0x863f28][i]
  const plaster=[0xc1a281,0xcebba6,0xa46b51,0xd1bfa4][i%4]
  const cloth=[0x792d30,0x343646,0x243c47,0x7b3822,0x775530,0x405741][i%6]
  const {block,finish}=scenery(shop)
  const dark=0x291e1a
  shop.scale.y=[1,.91,1.04,.95,.96,.89,1.08,1][i]
  // Plaster above a boarded dado and exposed horizontal beams on each end wall.
  for(const s of [-1,1]) {
    block(plaster,s*2.981,3.85,0,.035,2.76,3.9)
    block(wood,s*2.982,1.41,0,.034,2.16,3.9)
    for(let j=-10;j<=10;j++) block(dark,s*3.007,1.37,j*.188,.039,2.04,.029)
    for(const y of [.37,2.32,2.55,4.9,5.17]) block(dark,s*3.01,y,0,.052,.115,3.97)
    for(const z of [-1.89,-.94,0,.94,1.89]) block(wood,s*3.01,3.73,z,.053,2.44,.088)
    block(0x42352e,s*3.021,3.71,0,.056,1.29,1.8)
    for(let k=-7;k<=7;k++) block(wood,s*3.063,3.71,k*.115,.06,1.3,.047)
    for(const y of [3.02,4.4]) block(dark,s*3.066,y,0,.12,.09,1.94)
  }
  // Timber rainwater chutes, bracket ends and alternating bamboo skirting.
  const end=i%2===0?1:-1
  block(dark,end*2.84,2.45,2.19,.086,4.77,.086)
  for(const y of [.56,2.34,4.46]) block(0x79604a,end*2.84,y,2.18,.115,.037,.216)
  for(let k=-8;k<=8;k++) {
    block(dark,k*.34,2.91,2.46,.098,.107,.78)
    block(wood,k*.34,4.99,2.29,.093,.115,.51)
  }
  if(i%3!==1) for(const s of [-1,1]) {
    for(let k=0;k<18;k++) block(0x967454,s*(1.16+k*.089),.58,2.226,.049,.67,.041)
    for(const h of [.35,.72]) block(0x66452d,s*1.91,h,2.259,1.64,.056,.039)
  }
  // Recessed paper panels and a projecting balustrade at the upper floor.
  for(const x of [-1.9,0,1.9]) {
    block(i%3===0?0xf0c48b:0xb6a78d,x,4.2,2.012,1.74,1.5,.013)
    for(const h of [3.43,3.78]) block(dark,x,h,2.28,1.91,.066,.08)
    for(let j=-6;j<=6;j++) block(wood,x+j*.14,3.59,2.27,.045,.38,.05)
  }
  finish()
  // Leave signs, textured panels, lamps and moving effects independent.
  const shapes=new Map()
  for(const mesh of shop.children) {
    const m=mesh.material
    if(!mesh.isMesh || mesh.isInstancedMesh || mesh.name || mesh.userData.moving ||
       !m.isMeshStandardMaterial || m.map || m.transparent || m.emissive.getHex()) continue
    const key=mesh.geometry.type+JSON.stringify(mesh.geometry.parameters)
    if(!shapes.has(key)) shapes.set(key,[])
    shapes.get(key).push(mesh)
  }
  const timber=new T.MeshStandardMaterial({roughness:.88})
  for(const parts of shapes.values()) {
    if(parts.length<3) continue
    const matrices=parts.map(mesh=>{
      const c=mesh.material.color.getHex()
      mesh.updateMatrix()
      mesh.removeFromParent()
      return [mesh.matrix,c===0x813725?wood:c===0xa13747?cloth:c]
    })
    instances(shop,parts[0].geometry,timber,matrices,'茶屋・格子と瓦')
  }
  return shop
}

export function chayaLane(group) {
  const {block,finish}=scenery(group)
  const stone=[0x655d56,0x746e66,0x5f5b59,0x777069,0x6d665f]
  // Broken courses of cleared paving with snow piled along the drainage cuts.
  for(let i=0;i<74;i++) {
    const z=-5.3-i*.45
    if(z<-18 && z>-26) continue
    for(const s of [-1,1]) {
      const r=.072+.051*Math.cos(i*1.73+s)
      block(0xd6dee0,20.4+s*2.03,r*.42,z,r*1.32,r,.483)
    }
  }
  for(let i=0;i<57;i++) {
    const z=-5.3-i*.59
    for(let j=-2;j<=2;j++) {
      const offset=i%2 ? .046 : -.046
      block(stone[(i*3+j*j+j+5)%5],20.4+j*.82+offset,.005,z,.809,.009,.578)
    }
    for(const s of [-1,1]) {
      block(0x47423f,20.4+s*1.91,.012,z,.113,.007,.58)
      if(i%4===1) for(let k=-3;k<=3;k++) block(0x79716a,20.4+s*1.91,.018,z+.064*k,.121,.005,.027)
    }
  }
  finish()
}
