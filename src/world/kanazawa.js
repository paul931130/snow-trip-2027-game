import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint } from './materials.js'
import { bareTreeMap, cedarMap, dice, distant, forestMap, plant, ridge, sheet, skyDome, troddenSnowMap } from './snowScenery.js'

// All batches belong to one day and are disposed along with the scene.
function instances(parent, geometry, material, records, name) {
  const mesh = new T.InstancedMesh(geometry, material, records.length)
  mesh.name = name
  records.forEach(([matrix,color],i) => {
    mesh.setMatrixAt(i,matrix)
    if (color !== undefined) mesh.setColorAt(i,new T.Color(color))
  })
  parent.add(mesh)
  return mesh
}

function combine(parent, parts, name) {
  const matrices = parts.map(part => {
    part.updateMatrix()
    part.removeFromParent()
    return [part.matrix]
  })
  if (parts.length) instances(parent,parts[0].geometry,parts[0].material,matrices,name)
}

/**
 * 把一棟建築裡不會動的零件烘成幾個網格：素色零件共用一個頂點色網格，貼圖零件依材質合併。
 * 三角形數不變，繪製次數從幾十次降到幾次。有名字的、會動的、半透明的都原樣保留。
 */
export function fuse(root) {
  root.updateMatrixWorld(true)
  const origin=root.matrixWorld.clone().invert(), groups=new Map()
  const visit=o=>{
    if(o.userData.moving || o.tick && o!==root) return
    const m=o.material
    if(o.isMesh && !o.isInstancedMesh && !o.name && !o.children.length && m.isMeshStandardMaterial && !m.transparent) {
      const plain=!m.map && !m.emissive.getHex() && m.metalness<.3
      const key=plain?'plain':m.map?m.uuid:[m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity,m.metalness].join('/')
      if(!groups.has(key)) groups.set(key,{plain,list:[]})
      groups.get(key).list.push(o)
    }
    o.children.forEach(visit)
  }
  visit(root)
  for(const {plain,list} of groups.values()) {
    if(list.length<2) continue
    const parts=list.map(mesh=>{
      const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
      for(const name of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(name)) g.deleteAttribute(name)
      g.applyMatrix4(origin.clone().multiply(mesh.matrixWorld))
      if(plain) {
        const {r,g:green,b}=mesh.material.color, n=g.attributes.position.count, colours=new Float32Array(n*3)
        for(let i=0;i<n;i++) colours.set([r,green,b],i*3)
        g.setAttribute('color',new T.BufferAttribute(colours,3))
        g.deleteAttribute('uv')
      }
      return g
    })
    const merged=mergeGeometries(parts)
    if(!merged) continue
    parts.forEach(g=>g.dispose())
    list.forEach(mesh=>mesh.removeFromParent())
    const mesh=new T.Mesh(merged,plain?new T.MeshStandardMaterial({vertexColors:true,roughness:.88}):list[0].material)
    mesh.name='合併零件'
    root.add(mesh)
  }
  return root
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

// 霞之池：靠岸結薄冰、中間是深色的水，倒映對岸的樹和雪吊。
function pondMap() {
  return paint(1024,1024,c=>{
    const r=dice(23)
    c.fillStyle='#39434a'; c.fillRect(0,0,1024,1024)
    for(let i=0;i<150;i++) {
      const x=r()*1024, h=90+r()*330, w=6+r()*34
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#141a1c00'); g.addColorStop(.3,i%4?'#141a1ca0':'#8a969d70'); g.addColorStop(1,'#141a1c00')
      c.save(); c.translate(x,r()*700); c.fillStyle=g; c.fillRect(-w/2,0,w,h); c.restore()
    }
    for(let i=0;i<900;i++) {
      c.fillStyle=i%2?'#b5c1c81c':'#0f141626'
      c.fillRect(r()*1024,r()*1024,20+r()*130,1+r()*2)
    }
    // 雪落在薄冰上的淺灰，靠岸最厚
    for(let i=0;i<110;i++) {
      const a=r()*7, q=330+r()*190
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,'#a9b4bbaa'); g.addColorStop(.7,'#98a4ac66'); g.addColorStop(1,'#98a4ac00')
      c.save(); c.translate(512+q*Math.cos(a),512+q*Math.sin(a)); c.rotate(a+1.57); c.scale(60+r()*90,18+r()*40)
      c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore()
    }
  })
}

export function winterPond(pond) {
  // 白天沒有燈光倒影；共用模型的橘色光斑和小石頭改由 winterGarden 的岩石取代。
  for(const part of [...pond.children]) {
    if(part.userData.moving || part.geometry?.type==='SphereGeometry') part.removeFromParent()
  }
  const water=pond.children.find(o=>o.geometry?.type==='CircleGeometry')
  water.material=new T.MeshStandardMaterial({map:pondMap(),roughness:.24})
  return pond
}

// 一叢松葉：放射狀針葉、上緣積雪。
function pineTuftMap() {
  return paint(512,256,c=>{
    const r=dice(71)
    c.lineCap='round'
    for(let i=0;i<1500;i++) {
      const u=(r()-.5)*2, x=256+u*222, y=212-r()*118*(1-u*u*.75), a=-Math.PI*(.08+.84*r()), l=13+r()*19
      c.strokeStyle=['#1d2b22','#2b3d2c','#3a4c33','#4a5a3b'][i%4]
      c.lineWidth=2+r()*1.6
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.8); c.stroke()
    }
    for(let i=0;i<150;i++) {
      const u=(r()-.5)*2, x=256+u*205, top=212-118*(1-u*u*.75)
      c.fillStyle=i%4?'#e8edf0':'#c4ced6'
      c.beginPath(); c.ellipse(x,top+r()*34-4,9+r()*22,3.5+r()*6,(r()-.5)*.4,0,7); c.fill()
    }
  })
}

let tufts
/** 唐崎松：保留共用模型的樹幹、支柱和繩子，把圓球狀的樹冠換成松葉，再加密雪吊繩。 */
export function karasakiPine(tree,{poles=[],extra=40}={}) {
  const pads=[]
  for(const part of [...tree.children]) {
    const colour=part.material?.color?.getHex()
    if(part.geometry?.type==='SphereGeometry') {
      if(colour===0x123b35) pads.push([part.position.clone(),part.scale.x/.69])
      if([0x123b35,0x215747,0xe0a758].includes(colour) || (colour===0xf3faff && part.position.y>.5)) part.removeFromParent()
      else if(colour===0x51382d) part.material=new T.MeshStandardMaterial({color:0x2e2724})
    } else if(colour===0x51382d) part.material=new T.MeshStandardMaterial({color:0x2e2724})
    else if([0xa47845,0xaf7944].includes(colour)) part.material=new T.MeshStandardMaterial({color:0x655a4c})
    else if(part.material?.emissive?.getHex()) {
      // 稻草繩不會發光
      part.material.color.setHex(0xa88f63)
      part.material.emissive.setHex(0)
    }
  }
  const roll=dice(37+pads.length+extra), cards=[]
  for(const [p,r] of pads) for(let k=0;k<3;k++) {
    const a=k*2.1+p.x, d=k?.42*r:0
    cards.push([p.x+d*Math.cos(a),p.y-.42+k*.13,p.z+d*Math.sin(a)*.8,.8*r+roll()*.16,[0xe9eeea,0xc9d2cc,0xffffff][k]])
  }
  plant(tree,tufts??=pineTuftMap(),cards,{name:'松葉與積雪',aspect:1.75})
  // 只靠共用模型的繩子太稀；加細繩和幾支矮一點的吊柱，拼出現場那種一座座繩錐
  const ropes=[], pose=new T.Object3D(), up=new T.Vector3(0,1,0)
  function line(a,b,w,colour) {
    const from=new T.Vector3(...a), dir=new T.Vector3(...b).sub(from)
    pose.position.copy(from).addScaledVector(dir,.5)
    pose.scale.set(w,dir.length(),w)
    pose.quaternion.setFromUnitVectors(up,dir.normalize())
    pose.updateMatrix()
    ropes.push([pose.matrix.clone(),colour])
  }
  for(let i=0;i<extra;i++) {
    const a=i/extra*Math.PI*2, r=2.1+1.1*roll()
    line([.08*Math.cos(a),8.3,.08*Math.sin(a)],[r*Math.cos(a),2.6+roll()*.7,r*.86*Math.sin(a)],.013,i%3?0xa8966f:0x8e7f60)
  }
  for(const [x,z,h] of poles) {
    line([x,0,z],[x,h,z],.07,0x5d5346)
    for(let i=0;i<22;i++) {
      const a=i/22*Math.PI*2, r=1.05+roll()*.35
      line([x+.05*Math.cos(a),h-.15,z+.05*Math.sin(a)],[x+r*Math.cos(a),2.4+roll()*.5,z+r*.85*Math.sin(a)],.012,i%3?0xa8966f:0x8e7f60)
    }
  }
  distant(instances(tree,new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({roughness:.95}),ropes,'細雪吊'))
  // 雪吊繩太細，影子看不出來，省下陰影那一輪
  tree.children.forEach(o=>{ if(o.name==='雪吊縄') distant(o) })
  return fuse(tree)
}

export function sidePine(tree,s) {
  karasakiPine(tree,{extra:34})
  combine(tree,tree.children.filter(o=>o.name==='雪吊縄'),'雪吊・側松')
  tree.scale.set(s>0?.92:.84,1,.82)
  return tree
}

/**
 * 霞ヶ池：從唐崎松旁邊往東展開的大片水面，中間有小島，岸邊的石頭頂著雪。
 * 官方順路上，徽軫燈籠、唐崎松、內橋亭都在這座池邊：https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/course.html
 */
export function kasumiPond({group,solid}) {
  const [cx,cz,rx,rz]=[17.5,-49.5,7.5,8.5]
  const water=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshStandardMaterial({map:pondMap(),roughness:.2}))
  water.rotation.x=-Math.PI/2
  water.scale.set(rx,rz,1)
  water.position.set(cx,.02,cz)
  water.name='霞ヶ池'
  group.add(water)
  const {crown,finish}=scenery(group), roll=dice(77), snow=0xdfe5ea
  for(let i=0;i<46;i++) {
    const a=i*Math.PI/23, r=.32+.5*roll(), wave=1+.03*Math.sin(a*5)
    const x=cx+rx*wave*Math.cos(a), z=cz+rz*wave*Math.sin(a)
    crown(0x2b2a25,x,.06,z,r*1.15,.62*r,r)
    crown(snow,x,.42*r+.04,z,r*1.12,.44*r,r)
    if(i%3===0) crown(snow,x+.5*Math.cos(a),.02,z+.5*Math.sin(a),1.5,.2,1.2)
  }
  // 池中小島：石頭圍一圈，上面是積雪的松
  const [ix,iz]=[19.2,-51]
  crown(0x4a4c45,ix,.02,iz,2.3,.42,1.7)
  crown(snow,ix,.16,iz,2.1,.46,1.5)
  for(let i=0;i<13;i++) {
    const a=i*.483, r=.24+.2*roll()
    crown(0x2b2a25,ix+2.25*Math.cos(a),.08,iz+1.66*Math.sin(a),r*1.2,r,r)
    crown(snow,ix+2.25*Math.cos(a),.08+r*.7,iz+1.66*Math.sin(a),r*1.1,r*.45,r)
  }
  finish()
  plant(group,cedarMap(.75),[[ix-.7,.3,iz,3.4,0xdfe5e8],[ix+.6,.3,iz+.3,2.6,0xb4bec2],[ix+.2,.3,iz-.6,3,0xf4f6f7]],{name:'池中小島的松',shadow:false})
  for(let i=0;i<7;i++) {
    const z=cz-rz+(i+.5)*rz*2/7, half=rx*Math.sqrt(1-((z-cz)/rz)**2)
    solid(cx,z,half*2+.9,rz*2/7,'霞ヶ池')
  }
}

export function winterGarden(group) {
  tufts=undefined
  const {block,crown,finish}=scenery(group)
  const snow=0xdfe5ea, roll=dice(1234)
  skyDome(group,'kanazawa',{x:4,z:-28})
  sheet(group,troddenSnowMap({dirt:.6,base:'#d3dae0'}),4,-28,54,78,{y:.0015,name:'兼六園・踩過的雪'})
  // 金澤的山低，園外先是一圈松林，後面才是卯辰山
  ridge(group,forestMap(.3,'#ccd4da',.3),{x:4,z:-28,rx:46,rz:56,height:11,depth:22,seed:17,repeat:6,rough:.36,crest:1.1,name:'卯辰山雪林'})
  ridge(group,forestMap(.68,'#d2d9de',.5),{x:4,z:-28,rx:68,rz:80,height:24,depth:20,seed:41,repeat:5,name:'醫王山'})
  const cedars=[], bare=[]
  for(let i=0;i<74;i++) {
    const x=i<40?i*1.4-24:33+3*roll(), z=i<40?-67-roll()*5:-66+(i-40)*2
    ;(roll()<.24?bare:cedars).push([x,-.1,z,5.5+roll()*5.5,[0xdfe5e8,0xb4bec2,0xf4f6f7][i%3]])
  }
  for(let i=0;i<34;i++) cedars.push([-25-roll()*4,-.1,-64+i*2.1,5+roll()*6,[0xdfe5e8,0xb4bec2][i%2]])
  // 池畔的枯樹：現場照片裡燈籠後方那一棵。樹幹在霞之池原本的碰撞範圍裡。
  bare.push([-3.3,0,-51.5,6.2,0xe9edf0],[3.5,0,-40.6,5.2,0xdde3e7])
  // 茶屋街盡頭的卯辰山腳：坡上的枯樹比屋頂高，路底才不會空空的
  for(let i=0;i<30;i++) {
    const row=i%3
    bare.push([4+i*1.15,.4+row*2.3,-73-row*3.4,6+roll()*3.5,[0xc3ccd3,0xd2d9de,0xdde2e6][row]])
  }
  plant(group,cedarMap(.75),cedars,{name:'兼六園松杉',shadow:false})
  plant(group,bareTreeMap(9),bare,{name:'兼六園枯樹',aspect:1})
  // 池岸岩石頂著圓厚的雪，避開石橋
  for(let i=0;i<30;i++) {
    const a=i*Math.PI/15, x=3.5*Math.cos(a), z=-46+5.6*Math.sin(a)
    if(Math.abs(z+46)<2) continue
    const r=.3+.34*roll()
    crown(0x24231f,x,.08,z,r,.7*r,r*.83,a)
    crown(snow,x,.5*r+.05,z,r*1.02,.46*r,r*.88)
    if(roll()<.4) crown(0xc2ccd4,x+.4,.06,z+.3,.4,.16,.34)
  }
  for(const x of [-9,0,9]) {
    for(let i=0;i<9;i++) {
      const a=i*2.4,u=x+.64*Math.sin(a),v=(x?-55:-56)+.68*Math.cos(a)
      crown(0x2f3a2c,u,.2,v,.42,.27,.43)
      crown(snow,u,.4,v,.41,.2,.42)
    }
  }
  // 茶屋街盡頭坡下的瓦屋，在可走範圍外
  for(let i=0;i<9;i++) {
    const x=8+i*3.1, z=-69.5+roll()*2, h=2.6+roll()*1.2
    block(i%2?0x4a3a30:0x8a7b66,x,h/2,z,2.8,h,3)
    block(0x4b4f55,x,h+.12,z,3.2,.2,3.5)
    block(snow,x,h+.34,z,3.1,.3,3.3,.03*(i%3-1))
  }
  finish()
}

export function teaHouse(shop,i) {
  const wood=[0x4a2c20,0x38251e,0x33231c,0x573222,0x44291e,0x2c2220,0x40251c,0x50301f][i]
  const plaster=[0xc1a281,0xcebba6,0xa46b51,0xd1bfa4][i%4]
  const cloth=[0x792d30,0x343646,0x243c47,0x7b3822,0x775530,0x405741][i%6]
  const {block,finish}=scenery(shop)
  const dark=0x291e1a
  // 茶屋沒有杉玉和酒樽；大紅燈籠換成小的白紙燈，只留幾盞
  for(const part of [...shop.children]) {
    const p=part.position, x=Math.abs(p.x+2)
    if(!part.isMesh || p.z<2.1) continue
    const ball=part.geometry.type==='SphereGeometry'
    if(x<.4 && p.y>1.75 && p.y<2.95 && (ball || part.geometry.type==='CylinderGeometry')) part.removeFromParent()
    else if(Math.abs(p.x-2.34)<.02 && i%3) part.removeFromParent()
    else if(Math.abs(p.x-2.34)<.02 && ball) part.material.color.setHex(0xf6e3bd),part.material.emissive.setHex(0xe8c58c),part.material.emissiveIntensity=.5
  }
  agedTimber(shop)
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
  return fuse(shop)
}

/** 共用模型的紅漆木格改成經年的深褐色。 */
export function agedTimber(house) {
  const seen=new Map()
  house.traverse(o=>{
    const m=o.material
    if(!o.isMesh || !m?.isMeshStandardMaterial) return
    if(m.name==='lattice') {
      if(!seen.has(m)) {
        const aged=m.clone()
        aged.color.multiply(new T.Color(.32,.5,.62))
        seen.set(m,aged)
      }
      o.material=seen.get(m)
    } else if(m.color.getHex()===0x813725) m.color.setHex(0x3c261d)
    else if(m.color.getHex()===0xa13747) m.color.setHex(0x5b2a2f)
  })
  return house
}

// 融雪後的石板：深褐濕亮，中間映著灰白天空，邊上剩幾塊薄雪。
function wetStoneMap() {
  return paint(512,2048,c=>{
    const r=dice(83)
    c.fillStyle='#4a403c'; c.fillRect(0,0,512,2048)
    for(let y=0;y<2048;y+=32) {
      const shift=(y/32%2)*46
      for(let x=-shift;x<512;x+=92) {
        const k=r()
        c.fillStyle=k<.3?'#51453f':k<.6?'#5d514b':k<.85?'#453b38':'#6a5e57'
        c.fillRect(x+1,y+1,90,30)
        c.fillStyle='#2b2523'; c.fillRect(x,y,92,1.5); c.fillRect(x,y,1.5,32)
      }
    }
    for(let i=0;i<260;i++) {
      const x=256+(r()+r()-1)*150, w=16+r()*80, g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,'#cfd3dc3c'); g.addColorStop(1,'#cfd3dc00')
      c.save(); c.translate(x,r()*2048); c.scale(w,5+r()*16); c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore()
    }
    for(let i=0;i<9000;i++) { c.fillStyle=i%2?'#ffffff0e':'#00000022'; c.fillRect(r()*512,r()*2048,3,2) }
    for(let i=0;i<58;i++) {
      const side=i%2?r()**2*150:512-r()**2*150, y=r()*2048
      c.fillStyle=i%3?'#dfe4ea':'#c0c8d2'
      c.beginPath()
      for(let k=0;k<=14;k++) {
        const t=k/14*6.283, m=.7+.3*Math.sin(t*2+i)+r()*.1
        c.lineTo(side+(14+r()*3+i%5*8)*m*Math.cos(t),y+(7+i%4*4)*m*Math.sin(t))
      }
      c.fill()
    }
  })
}

export function chayaLane(group) {
  const {block,crown,finish}=scenery(group), roll=dice(66)
  sheet(group,wetStoneMap(),20.4,-22.3,4.2,34.5,{y:.006,roughness:.32,name:'茶屋街・濕石板'})
  for(const s of [-1,1]) {
    for(let i=0;i<23;i++) {
      block(i%3?0x3a3532:0x47413d,20.4+s*2.02,.012,-5.9-i*1.5,.2,.014,1.46)
      if(roll()<.6) crown(i%2?0xdbe1e6:0xbac5ce,20.4+s*(2.15+roll()*.1),.02,-5.7-i*1.5,.18+roll()*.16,.1+roll()*.13,.5+roll()*.6)
    }
    // 街上的鑄鐵路燈靠著屋牆，不擋路
    for(let i=0;i<3;i++) {
      const x=20.4+s*2.14, z=(s>0?-11.8:-18.4)-i*10
      block(0x1d1f22,x,1.45,z,.075,2.9,.075)
      block(0x1d1f22,x,.25,z,.17,.5,.17)
      block(0xd9d2bd,x,3.12,z,.2,.36,.2)
      block(0x1d1f22,x,3.34,z,.32,.07,.32)
      crown(0xdfe5ea,x,3.4,z,.17,.07,.17)
    }
  }
  finish()
}
