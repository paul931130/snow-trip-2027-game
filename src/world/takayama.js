import * as T from 'three'
import { paint } from './materials.js'
import { sign } from './landmarks.js'

// Batch fixed details within their local frame. Interactive roots stay independent.
function kit(root) {
  const shapes = new Map(), part = new T.Object3D()
  function add(type,color,x,y,z,w,h,d,pitch=0,roll=0) {
    part.position.set(x,y,z)
    part.scale.set(w,h,d)
    part.rotation.set(pitch,0,roll)
    part.updateMatrix()
    if(!shapes.has(type)) shapes.set(type,[])
    shapes.get(type).push([part.matrix.clone(),color])
  }
  function finish() {
    const mat = new T.MeshStandardMaterial({roughness:.88})
    for(const [type,list] of shapes) {
      const geo = type==='round' ? new T.IcosahedronGeometry(.5,1) :
        type==='cone' ? new T.ConeGeometry(.5,1,7) :
        type==='barrel' ? new T.CylinderGeometry(.5,.5,1,12) : new T.BoxGeometry()
      const mesh = new T.InstancedMesh(geo,type==='lit'?new T.MeshBasicMaterial():mat,list.length)
      mesh.name='飛驒・'+type
      list.forEach(([m,c],i)=>{ mesh.setMatrixAt(i,m); mesh.setColorAt(i,new T.Color(c)) })
      root.add(mesh)
    }
    return root
  }
  return {add,box:(...a)=>add('box',...a),finish}
}

export function sanmachi(text,id) {
  const shop=new T.Group()
  shop.name='三町・町家'
  const {box,add,finish}=kit(shop)
  const frame=0x281b16, snow=0xe0eaf2, wood=[0x583323,0x392823,0x6a4434][id%3]
  const cloth=[0x243847,0x653225,0xa05b30,0x465340,0x20303e,0x82362c][id]
  const top=[4.87,4.42,5.05,4.51,4.94,4.62][id], sake=text.includes('酒')
  box(wood,0,top/2,0,6.1,top,4.03)
  box(0x585255,0,.16,0,6.1,.32,4.16)
  for(const x of [-3,-.94,.94,3]) box(frame,x,top/2,2.07,.15,top,.18)
  for(const y of [.36,2.48,3.09,top-.07]) box(frame,0,y,2.13,6.1,.15,.18)
  for(const x of [-1.96,0,1.96]) {
    const upper=top-3.37
    box(id%2?0x292325:0x443431,x,3.22+upper/2,2.05,1.81,upper,.09)
    for(let i=-8;i<=8;i++) box(wood,x+i*.105,3.22+upper/2,2.16,.054,upper,.16)
    box(frame,x,3.17,2.19,1.91,.1,.34)
    if(!x) continue
    add('lit',id%2?0xe1ad71:0xa67b50,x,1.41,2.06,1.86,1.75,.08)
    for(let i=-7;i<=7;i++) box(frame,x+i*.122,1.41,2.18,.068,1.86,.14)
    for(let j=0;j<5;j++) box(wood,x,.49+j*.46,2.24,1.92,.058,.08)
  }
  for(let i=-6;i<=6;i++) box(frame,i*.13,1.17,2.11,.096,2.22,.09)
  for(let i=-2;i<=2;i++) {
    box(cloth,i*.35,1.88,2.29,.34,.96,.04,0,.018*i)
    box(0xe9d7b2,i*.35,1.47,2.32,.31,.024,.01)
  }
  // Deep projecting eaves and the two tiled slopes above the low upper storey.
  for(const [y,z,d,a] of [[top+.38,1.25,2.7,.31],[top+.38,-1.25,2.7,-.31],[2.98,2.39,1.19,.32]]) {
    box(frame,0,y,z,6.32,.15,d,a)
    box(0x42404a,0,y+.09,z,6.33,.11,d,a)
    box(snow,0,y+.19,z,6.31,.14,d-.07,a)
    for(let k=-11;k<=11;k++) box(wood,k*.27,y-.1,z,.08,.12,d-.07,a)
  }
  for(let i=0;i<8;i++) box(wood,0,top+i*.1,0,6.09,.11,4.89-i*.61)
  sign(shop,text,0,2.54,2.44,2.27,.41,0x42281a,0xffe3ab)
  if(sake) {
    box(frame,-1.88,2.61,2.52,.05,.56,.05)
    add('round',0x354622,-1.88,2.05,2.52,.77,.79,.77)
    for(let i=0;i<48;i++) {
      const v=1-(i+.5)/24,r=.34*Math.sqrt(1-v*v)
      add('round',i%2?0x536035:0x3d4c22,-1.88+r*Math.sin(i*2.4),2.05+v*.34,2.52+r*Math.cos(i*2.4),.16,.17,.16)
    }
    for(const x of [-2.51,-1.72]) {
      add('barrel',0xc2a378,x,.43,2.51,.69,.83,.69)
      for(const y of [.12,.21,.65,.74]) add('barrel',0x57402a,x,y,2.51,.72,.042,.72)
    }
  } else {
    add('lit',id%2?0xffc581:0xdc633a,2.41,2.07,2.5,.39,.64,.39)
    for(const y of [1.73,2.41]) box(frame,2.41,y,2.5,.42,.065,.42)
    box(frame,2.41,2.65,2.5,.035,.44,.035)
  }
  return finish()
}

export function winterStreet(group) {
  const {box,add,finish}=kit(group)
  box(0x59565a,13.85,.002,-26.5,5.28,.004,19.48)
  for(const s of [-1,1]) {
    const x=13.85+s*2.03
    box(0x203841,x,.008,-26.35,.36,.008,19.04)
    for(let i=0;i<30;i++) {
      const z=-17.16-i*.634
      for(const d of [-1,1]) box(i%2?0x767573:0x85827e,x+d*.233,.036,z,.12,.065,.619)
      box(0x789095,x+.09*Math.sin(i),.014,z,.014,.002,.23)
      if(i%10<3) continue
      add('round',0xd6e5ed,x+s*.41,.048,z,.49,.21+.09*Math.sin(i*7),.93)
    }
    for(const z of [-20,-26.34,-32.68]) {
      for(let i=-3;i<=3;i++) box(0x665244,x,.066,z+i*.21,.78,.09,.201)
    }
  }
  finish()
}

export function winterHouse(house,side,x) {
  const scale=x===9 ? (side===1 ? .93 : 1) : (side===1 ? .84 : .9)
  house.scale.setScalar(scale)
  // Preserve the original light and steam animation while combining the icicles.
  const ice=house.children.filter(p=>p.geometry?.type==='ConeGeometry')
  if(ice.length) {
    const batch=new T.InstancedMesh(ice[0].geometry,ice[0].material,ice.length)
    ice.forEach((p,i)=>{ p.updateMatrix(); batch.setMatrixAt(i,p.matrix); p.removeFromParent() })
    house.add(batch)
  }
  return house
}

export function frozenPond() {
  const pond=new T.Group()
  pond.name='凍池'
  // Streaked coloured ice with irregular light pools. One draw for the whole surface.
  const map=paint(512,512,c=>{
    c.fillStyle='#273854'; c.fillRect(0,0,512,512)
    for(const x of [47,116,389,480]) {
      c.save(); c.translate(x,157+38*Math.sin(x)); c.scale(.41,1)
      const light=c.createRadialGradient(0,0,0,0,0,246)
      light.addColorStop(0,'#ffd692'); light.addColorStop(.32,'#b37548bc'); light.addColorStop(1,'#d0784400')
      c.fillStyle=light; c.fillRect(-250,-250,500,500); c.restore()
    }
    for(let i=0;i<3500;i++) {
      const x=(i*179.13)%512,y=256+251*Math.sin(i*11.839)
      c.fillStyle=i%2?'#c1d7fb23':'#13193134'
      c.fillRect(x,y,3+22*Math.sin(i*9),.5+i%3*.5)
    }
  })
  const surface=new T.Mesh(new T.CircleGeometry(1,80),new T.MeshBasicMaterial({map}))
  surface.rotation.x=-Math.PI/2
  surface.scale.set(5.5,7,1)
  surface.position.y=.031
  pond.add(surface)
  const {add,finish}=kit(pond)
  for(let i=0;i<74;i++) {
    const a=i*Math.PI/37, x=5.5*Math.cos(a), z=7*Math.sin(a), r=.74+.24*Math.cos(9*a)
    add('round',0x38415a,x,.04,z,r,.44,r)
    add('round',0xe6ecff,x,.19,z,r*.99,.28+.09*Math.sin(i*4),r*.96)
  }
  return finish()
}

export function mountainVillage(group) {
  const {add,box,finish}=kit(group)
  const snow=0xdde8ff, trunk=0x3c2d2b
  // A rising forest beyond the walkable perimeter, framing the pond and gate.
  for(let i=0;i<92;i++) {
    const a=i*2.4, r=30+5*Math.sin(i*5), x=r*Math.cos(a), z=-17+(r+8)*Math.sin(a)
    const h=6+3*Math.cos(i*9)+6*Math.abs(Math.sin(a))
    add('round',0x29374e,x,-2,z,11,h,12)
    box(trunk,x,h*.31,z,.32,h*.68,.32)
    for(let j=0;j<4;j++) {
      const w=h*(.46-j*.075), y=h*(.49+j*.13)
      add('cone',i%2?0x142c36:0x233a47,x,y,z,w,h*.39,w)
      add('cone',i%2?0x99adc6:0xb1bfd7,x,y+h*.064,z,w*.83,h*.33,w*.83)
    }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<8;i++) {
      const x=s*6,z=-5-i*1.9
      box(trunk,x,.35,z,.13,.7,.13)
      add('lit',0xffb253,x,.73,z,.31,.42,.31)
      for(const dx of [-.16,.16]) for(const dz of [-.16,.16]) box(trunk,x+dx,.73,z+dz,.03,.45,.03)
      box(0x242332,x,.98,z,.46,.08,.46)
      add('round',snow,x,1.04,z,.55,.21,.55)
      add('round',snow,x,.04,z,.62,.32,.53)
    }
    for(let i=0;i<16;i++) {
      const x=s*(3.55+i*.94),z=-28.78
      box(trunk,x,1,z,.35,2.17,.18)
      add('round',snow,x,2.05,z-.18,.98,.43,.66)
    }
    // Snow along the village boundary, leaving the original gate opening clear.
    for(let i=0;i<32;i++) {
      const x=s*(3.45+i*.46),z=-28.88
      add('round',snow,x,.04,z,1.31,.52+.29*Math.sin(i*4),1.18)
    }
  }
  finish()
}

