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
  // Packed snow overhanging the lower canopy and upper roof.
  for(let j=-8;j<=8;j++) {
    const x=j*.35, h=.14+.09*Math.sin(j*5+id)
    for(const [y,z] of [[top+.19,2.51],[3.00,2.92]])
      add('round',snow,x,y,z,.59,.18+h,.35)
  }
  for(const d of [-1,1]) {
    box(0x2c2523,d*2.82,1.48,2.29,.084,2.82,.091)
    for(let k=0;k<6;k++) box(wood,d*1.91,.55+k*.083,2.35,1.63,.051,.11)
  }
  // Small wood signs stand perpendicular to the dark facades, beneath the eaves.
  const side=id%2 ? -1 : 1
  box(wood,side*1.32,2.62,2.53,.087,.082,.74)
  box(0xa27749,side*1.32,2.16,2.58,.08,.73,.48)
  sign(shop,sake?'酒':text.charAt(0),side*1.374,2.17,2.58,.42,.61,0x523521,0xffdfaa,side*Math.PI/2)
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
  // Darkened slush, wheel tracks and granular snow along the drains.
  const road=paint(256,1024,c=>{
    c.fillStyle='#5a5a5f'; c.fillRect(0,0,256,1024)
    for(let i=0;i<5500;i++) {
      const x=(i*155.79)%256, y=(i*217.24)%1024, side=Math.abs(x-128)
      const edge=77+4*Math.sin(y*.045)+6*Math.sin(y*.123)
      c.fillStyle=side>edge?'#dee4ebbd':Math.abs(side-43)<9?'#24262b48':i%2?'#828c9744':'#333b4139'
      c.fillRect(x,y,1+Math.abs(Math.sin(i*9))*6,2+18*Math.abs(Math.cos(i*11)))
    }
    for(let i=0;i<140;i++) {
      c.fillStyle='#c1c9cd27'
      c.fillRect(56+i*177.52%123,13+i*161.71%988,3+7*Math.sin(i),1.5)
    }
  })
  const lane=new T.Mesh(new T.PlaneGeometry(5.28,19.48),new T.MeshStandardMaterial({map:road,roughness:.27}))
  lane.rotation.x=-Math.PI/2
  lane.position.set(13.85,.005,-26.5)
  group.add(lane)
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
    // Fragmented reflections of the two rear gables and warm window rows.
    for(const side of [-1,1]) {
      for(let y=0;y<165;y+=2) {
        const center=256+side*152+7*Math.sin(y*4.72)
        const width=(165-y)*.48
        c.fillStyle=y<65?'#d79b5ca1':'#edc48187'
        c.fillRect(center-width,y+57,width*2,1.6)
        if(y%10<8) {
          c.fillStyle='#ffdd88bc'
          for(let k=-2;k<=2;k++) c.fillRect(center+k*width*.36,y+57,width*.135,1.5)
        }
      }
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
  // Cold blue snow with amber spill near the original lamps. Keep the
  // lighting baked in a local surface so background brightness stays stable.
  const floor=group.children.find(p=>p.material?.name==='snow' && p.geometry?.type==='BoxGeometry')
  if(floor) {
    const snowMap=paint(512,640,c=>{
      c.fillStyle='#627998'; c.fillRect(0,0,512,640)
      for(let i=0;i<12000;i++) {
        c.fillStyle=i%2?'#e3edff18':'#26345016'
        c.fillRect(i*79.157%512,i*139.543%640,2,1)
      }
      for(const s of [-1,1]) {
        for(let i=0;i<8;i++) {
          const x=256+s*6*512/44, z=(17+i*1.9)*640/58
          const tint=c.createRadialGradient(x,z,0,x,z,21)
          tint.addColorStop(0,'#ffce83'); tint.addColorStop(1,'#ffcc8100')
          c.fillStyle=tint; c.fillRect(x-21,z-21,42,42)
        }
      }
    })
    floor.material=new T.MeshBasicMaterial({map:snowMap})
  }
  // A rising forest beyond the walkable perimeter, framing the pond and gate.
  for(let i=0;i<92;i++) {
    // Intersect a radial ray with an expanded rectangle. Even the full hill
    // footprint (5.5 by 6 m radii) stays clear of the playable corners.
    const a=i*2.4, c=Math.cos(a), s=Math.sin(a)
    const r=1/Math.max(Math.abs(c)/24,Math.abs(s)/31.5)+2.5*(1+Math.sin(i*5))
    const x=r*c, z=-17+r*s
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
    // Leafless branches, entirely over the existing back wall.
    for(let k=0;k<4;k++) {
      const x=s*(4.92+k*3.76), h=3.5+1.3*Math.sin(k*2)
      box(trunk,x,h/2,-29,.14,h,.14)
      for(let j=0;j<8;j++) {
        const d=j%2 ? 1 : -1
        const y=h*(.46+.063*j)
        box(trunk,x+d*.33,y+.49,-29,.069,1.23,.077,0,-d*.59)
        box(snow,x+d*.37,y+.55,-28.96,.037,.84,.034,0,-d*.59)
        box(trunk,x+d*.57,y+1.15,-29,.037,.54,.045,0,d*.4)
      }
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
