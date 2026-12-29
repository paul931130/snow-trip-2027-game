import * as T from 'three'
import { paint } from './materials.js'
import { sign } from './landmarks.js'
import { bareTreeMap, cedarMap, dice, forestMap, plant, ridge, sheet, skyDome, troddenSnowMap, wetAsphaltMap } from './snowScenery.js'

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
        type==='globe' ? new T.SphereGeometry(.5,12,8) :
        type==='barrel' ? new T.CylinderGeometry(.5,.5,1,12) : new T.BoxGeometry()
      const mesh = new T.InstancedMesh(geo,type==='lit'||type==='globe'?new T.MeshBasicMaterial():mat,list.length)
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
  const frame=0x1d1817, snow=0xdbe3ea, wood=[0x33251f,0x292221,0x3d2b22][id%3]
  const cloth=[0x243847,0x653225,0xa05b30,0x465340,0x20303e,0x82362c][id]
  const top=[4.87,4.42,5.05,4.51,4.94,4.62][id], sake=text.includes('酒')
  box(wood,0,top/2,0,6.1,top,4.03)
  box(0x585255,0,.16,0,6.1,.32,4.16)
  for(const x of [-3,-.94,.94,3]) box(frame,x,top/2,2.07,.15,top,.18)
  for(const y of [.36,2.48,3.09,top-.07]) box(frame,0,y,2.13,6.1,.15,.18)
  for(const x of [-1.96,0,1.96]) {
    const upper=top-3.37
    // 二樓：土黃色灰泥牆和深色直格子窗交錯
    const plaster=(id+(x>0?1:x<0?2:0))%3!==0
    box(plaster?0xb48a55:0x171415,x,3.22+upper/2,2.05,1.81,upper,.09)
    if(plaster) {
      for(const u of [-.45,.45]) box(frame,x+u,3.22+upper/2,2.13,.09,upper,.1)
      box(frame,x,3.22+upper*.34,2.12,1.81,.07,.08)
    } else for(let i=-8;i<=8;i++) box(wood,x+i*.105,3.22+upper/2,2.16,.05,upper,.16)
    box(frame,x,3.17,2.19,1.91,.1,.34)
    if(!x) continue
    add('lit',id%2?0xe8a45a:0xb9824c,x,1.41,2.06,1.86,1.75,.08)
    const gap=(id+(x>0?1:0))%2 ? .244 : .122
    for(let i=-7;i<=7;i++) if(gap<.2||i%2) box(frame,x+i*.122,1.41,2.18,.06,1.86,.14)
    for(let j=0;j<5;j++) box(wood,x,.49+j*.46,2.24,1.92,.058,.08)
  }
  for(let i=-6;i<=6;i++) box(frame,i*.13,1.17,2.11,.096,2.22,.09)
  for(let i=-2;i<=2;i++) {
    box(cloth,i*.35,1.88,2.29,.34,.96,.04,0,.018*i)
    box(0xe9d7b2,i*.35,1.47,2.32,.31,.024,.01)
  }
  // 屋簷積雪：每段厚薄不同、往外懸出，偶爾有一段已經滑落露出瓦面。
  const roll=dice(311+id*97)
  function thickSnow(y,z,d,a) {
    const low=d<1.5, side=Math.sign(z), run=Math.cos(a), drop=Math.abs(Math.sin(a))
    for(let k=0;k<6;k++) {
      const x=-2.62+k*1.048
      if(low ? roll()<.42 : roll()<.1) continue
      const t=(low?.13:.24)+roll()*(low?.12:.24), reach=d*(.86+roll()*.12)
      box(snow,x,y+t/2,z-side*(d-reach)*.3,1.09,t,reach,a)
      const lip=z+side*reach*.5*run
      add('round',snow,x,y+t*.42-reach*.5*drop,lip,1.24,t*1.35,.46,a)
      if(roll()<.5) add('round',0xc6d2dc,x+.4,y+t*.2-reach*.5*drop,lip+side*.06,.7,t*1.2,.3,a)
    }
  }
  // 雨水管和二樓簷下的橫木
  for(const x of [-3.02,3.02]) {
    box(0x231d1c,x,top/2+.1,2.3,.09,top-.2,.09)
    add('round',0x2a2322,x,top,2.36,.2,.2,.26)
  }
  // 圓形白燈，傍晚街上的主要光點
  if(id%2===0) {
    box(frame,2.55,2.62,2.62,.04,.3,.04)
    add('globe',0xffd595,2.55,2.33,2.62,.36,.36,.36)
  }
  // Deep projecting eaves and the two tiled slopes above the low upper storey.
  for(const [y,z,d,a] of [[top+.38,1.25,2.7,.31],[top+.38,-1.25,2.7,-.31],[2.98,2.39,1.19,.32]]) {
    box(frame,0,y,z,6.32,.15,d,a)
    box(0x42404a,0,y+.09,z,6.33,.11,d,a)
    thickSnow(y+.15,z,d,a)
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
  } else if(id%2) {
    add('lit',0xf3b878,2.41,2.07,2.5,.39,.64,.39)
    for(const y of [1.73,2.41]) box(frame,2.41,y,2.5,.42,.065,.42)
    box(frame,2.41,2.65,2.5,.035,.44,.035)
  }
  return finish()
}

export function winterStreet(group) {
  const {box,add,finish}=kit(group)
  sheet(group,wetAsphaltMap({slush:.45}),13.85,-26.5,3.7,19.48,{y:.006,roughness:.36,name:'三町・濕路面'})
  // 兩側店前的混凝土與石板，雪掃到水溝邊
  for(const s of [-1,1]) for(let i=0;i<13;i++)
    box(i%3?0x77746d:0x86827a,13.85+s*2.43,.004,-17.6-i*1.49,.5,.008,1.46)
  box(0x2b2a2c,14.7,.0085,-19.4,.62,.004,.62)
  for(const s of [-1,1]) {
    const x=13.85+s*2.03
    box(0x15191b,x,.008,-26.35,.36,.008,19.04)
    for(let i=0;i<30;i++) {
      const z=-17.16-i*.634
      for(const d of [-1,1]) box(i%2?0x5b5a58:0x686663,x+d*.233,.036,z,.12,.065,.619)
      box(0x59686d,x+.09*Math.sin(i),.014,z,.014,.002,.23)
      if(i%10<3||Math.sin(i*5.3+s)<-.1) continue
      add('round',i%3?0xd3dde4:0xb9c4cc,x+s*.41,.03,z,.4,.2+.13*Math.sin(i*7),.8)
    }
    for(const z of [-20,-26.34,-32.68]) {
      for(let i=-3;i<=3;i++) box(0x4d3427,x,.066,z+i*.21,.78,.09,.201)
    }
  }
  finish()
}

// 白天城鎮的遠景：東山一帶的雪林離三町很近，街尾抬頭就看得到。
export function takayamaHills(group,{x=2,z=-18,rx=44,rz=52}={}) {
  const sky=skyDome(group,[[0,'#a9b9ca'],[.55,'#c6d0da'],[1,'#dbe1e6']],{x,z})
  const near=ridge(group,forestMap(.16),{x,z,rx,rz,height:23,depth:26,seed:11,repeat:6,rough:.34,crest:.9,name:'東山雪林'})
  const far=ridge(group,forestMap(.6),{x,z,rx:rx+30,rz:rz+26,height:40,depth:24,seed:29,repeat:5,rough:.3,name:'飛驒遠山'})
  const roll=dice(77), trees=[]
  for(let i=0;i<130;i++) {
    const a=i*2.4, r=1+.03*(i%9)+roll()*.05
    trees.push([x+rx*r*.95*Math.cos(a),-1+(i%9)*.75,z+rz*r*.95*Math.sin(a),7+roll()*7,[0xd8dee2,0xb9c4ca,0xf0f3f5][i%3]])
  }
  const cedars=plant(group,cedarMap(),trees,{name:'東山杉木',shadow:false})
  return [sky,near,far,cedars]
}

// 共用的町家模型是新木頭的紅棕色；三町的木料是燻過的深褐色。
export function weathered(house,tint=0x8c7f78) {
  const seen=new Map()
  house.traverse(o=>{
    const m=o.material
    if(!o.isMesh || !m?.isMeshStandardMaterial || !['cedar','lattice'].includes(m.name)) return
    if(!seen.has(m)) {
      const aged=m.clone()
      aged.color.multiply(new T.Color(tint))
      seen.set(m,aged)
    }
    o.material=seen.get(m)
  })
  return house
}

export function snowyStreets(group) {
  sheet(group,troddenSnowMap({dirt:.8,base:'#ced6dd'}),2,-11,48,74,{y:.0015,name:'高山・踩過的雪'})
  // 站前到宮川的主要道路已除雪
  sheet(group,wetAsphaltMap(),-6,2.5,4.6,41,{y:.0045,roughness:.36,name:'站前濕路面'})
  const lane=wetAsphaltMap({slush:.7})
  for(const [x,w] of [[-4.9,6.4],[8.6,5.8]])
    sheet(group,lane,x,-14,4,w,{y:.006,roughness:.36,yaw:Math.PI/2,name:'鍛冶橋通濕路面'})
}

// 夜裡只有燈照得到的地方是亮的。環境光關不掉，所以把這一區的材質調暗，亮部交給聚光燈。
function dimmed(root,amount,tint=0x9fb2e0) {
  const seen=new Map(), shade=new T.Color(tint).multiplyScalar(amount)
  root.traverse(o=>{
    const m=o.material
    if(!o.isMesh || !m.isMeshStandardMaterial || m.emissive.getHex() || m.transparent) return
    if(!seen.has(m)) {
      const dark=m.clone()
      dark.color.multiply(shade)
      seen.set(m,dark)
    }
    o.material=seen.get(m)
  })
  return root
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
  // 茅草屋頂：雪薄、不均勻，草梢從雪裡露出來
  const {add,box,finish}=kit(house)
  const roll=dice(500+side*7+x), slope=Math.atan2(5.45,2.94)
  for(const s of [-1,1]) for(let i=0;i<34;i++) {
    const u=roll(), z=(roll()-.5)*5.7
    const px=s*(.35+u*2.7), py=7.43-u*5.05
    if(i%2) box(0x8d6f47,px,py+.03,z,.5+roll()*.5,.07,.12+roll()*.3,0,-s*slope)
    else add('round',0xe5e9ee,px,py,z,.95,.16,.7+roll()*.5,0,-s*slope)
  }
  finish()
  return dimmed(house,.5)
}

export function frozenPond() {
  const pond=new T.Group()
  pond.name='凍池'
  // 結薄冰的池面：暗橄欖色，中間映著對岸合掌屋和篝火的暖光。
  const map=paint(1024,1024,c=>{
    const r=dice(19)
    c.fillStyle='#10151a'; c.fillRect(0,0,1024,1024)
    for(let i=0;i<60;i++) {
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,i%3?'#38424a30':'#59636855'); g.addColorStop(1,'#38424a00')
      c.save(); c.translate(r()*1024,r()*1024); c.scale(60+r()*190,10+r()*34)
      c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore()
    }
    for(const [x,y,w,h,power] of [[190,330,60,300,1],[300,300,40,210,.6],[740,300,44,240,.7],[850,340,62,310,1],[520,180,30,150,.5]]) {
      for(let k=0;k<120;k++) {
        const t=r(), u=y-h/2+t*h, fade=(1-Math.abs(t-.35))*power
        c.fillStyle=`rgba(${230-t*40|0},${140+r()*40-t*30|0},58,${.12+fade*.34*r()})`
        const span=w*(.3+r())*(.6+t)
        c.fillRect(x-span/2+(r()-.5)*w*.5,u,span,1.5+r()*3)
      }
    }
    for(let i=0;i<34;i++) {
      const a=r()*7, q=390+r()*120
      c.fillStyle='#8f9db350'
      c.beginPath(); c.ellipse(512+q*Math.cos(a),512+q*Math.sin(a),20+r()*66,8+r()*20,a+1.57,0,7); c.fill()
    }
  })
  const surface=new T.Mesh(new T.CircleGeometry(1,80),new T.MeshBasicMaterial({map}))
  surface.rotation.x=-Math.PI/2
  surface.scale.set(5.5,7,1)
  surface.position.y=.031
  pond.add(surface)
  const {add,box,finish}=kit(pond)
  const roll=dice(8)
  for(let i=0;i<74;i++) {
    const a=i*Math.PI/37, x=5.5*Math.cos(a), z=7*Math.sin(a), r=.5+.5*roll()
    add('round',0x1c1f26,x,.04,z,r,.34+r*.2,r)
    if(roll()<.72) add('round',i%3?0x5f6d8c:0x4a566f,x*1.02,.15,z*1.02,r*1.1,.2+.12*roll(),r)
  }
  // 岸邊的低木欄，跟現場一樣橫在池子前（在原本的碰撞範圍內）
  for(let i=-3;i<=3;i++) {
    box(0x3a2419,i*1.22,.33,6.72,.13,.7,.13)
    add('round',0x7b89a8,i*1.22,.71,6.72,.2,.12,.2)
  }
  for(const y of [.3,.58]) box(0x4a2d1f,0,y,6.72,7.6,.08,.07)
  return finish()
}

/** 篝火：鐵籠、柴火和火舌。火光只用兩盞點光，火舌用自發光材質。 */
export function bonfire() {
  const fire=new T.Group()
  fire.name='篝火'
  const {box,add,finish}=kit(fire)
  for(let i=0;i<3;i++) {
    const a=i*2.094
    box(0x16120f,.24*Math.cos(a),.52,.24*Math.sin(a),.045,1.1,.045,.3*Math.sin(a),-.3*Math.cos(a))
  }
  for(let i=0;i<10;i++) {
    const a=i*.628
    box(0x1a1411,.33*Math.cos(a),1.2,.33*Math.sin(a),.03,.52,.03,-.35*Math.sin(a),.35*Math.cos(a))
  }
  for(let i=0;i<6;i++) box(i%2?0x3a1c0e:0x5b2a12,.12*Math.cos(i),1.18+i*.05,.12*Math.sin(i*2),.52,.08,.08,0,.4*Math.sin(i*3))
  add('lit',0xff5a12,0,1.24,0,.4,.16,.4)
  finish()
  const flame=paint(128,256,c=>{
    const r=dice(3)
    for(let i=0;i<70;i++) {
      const t=i/70, x=64+(r()-.5)*70*(1-t), y=250-t*225, w=30*(1-t)+3
      const g=c.createRadialGradient(x,y,0,x,y,w)
      g.addColorStop(0,t<.45?'#fff0b0':'#ffb63c'); g.addColorStop(.45,'#ff7a1899'); g.addColorStop(1,'#ff3a0000')
      c.fillStyle=g; c.fillRect(0,0,128,256)
    }
  })
  const tongues=plant(fire,flame,[[0,1.2,0,1.05]],{name:'火舌',aspect:.5,shadow:false})
  tongues.material.dispose()
  tongues.material=new T.MeshBasicMaterial({map:flame,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const light=new T.PointLight(0xff8a35,26,15,1.7)
  light.position.y=1.7
  fire.add(light)
  fire.tick=(_,t)=>{
    light.intensity=26+5*Math.sin(t*9)+3*Math.sin(t*23)
    tongues.scale.set(1+.1*Math.sin(t*11),1+.14*Math.sin(t*8.3),1)
    tongues.position.y=-.17*Math.sin(t*8.3)
  }
  return fire
}

export function mountainVillage(group) {
  const {add,box,finish}=kit(group)
  const snow=0x65739a, trunk=0x1d1715
  skyDome(group,'alps-night',{z:-17,stars:260})
  sheet(group,troddenSnowMap({dirt:1.4,base:'#c6cfdb'}),0,-17,44,58,{y:.0015,color:0x3d465e,name:'夜間踩過的雪'})
  sign(group,'← 高山駅西口 無料シャトル 19:50 最終　｜　TAXI →',0,3.6,-28.5,6,.56,0x162941,0xffe3ab)
  // 池子後面整片是暗的山，只有靠近燈的樹被照到
  ridge(group,forestMap(.1,'#5f6b83'),{z:-17,rx:35,rz:44,height:20,depth:24,seed:5,repeat:5,rough:.4,crest:1,tint:0x1a2140,name:'松倉山夜影'})
  const roll=dice(41), trees=[]
  for(let i=0;i<120;i++) {
    const a=i*2.4, r=1+.035*(i%8)
    const h=5+roll()*7
    trees.push([32*r*Math.cos(a),-.2+(i%8)*.35,-17+43*r*Math.sin(a),h,[0x3a4668,0x2a3452,0x4b5878][i%3]])
  }
  plant(group,cedarMap(.6),trees,{name:'夜間杉林',shadow:false})
  // 合掌屋旁的枯枝被暖光照亮
  plant(group,bareTreeMap(),[[-15.4,0,-4,6.5],[15.6,0,-5,7],[-13.4,0,-18,6],[13.6,0,-17,6.6],[-6.5,0,-27.4,5]].map(t=>[...t,0xa87c4e]),
    {name:'燈下枯木',aspect:1,shadow:false})
  for(const s of [-1,1]) {
    for(let i=0;i<8;i++) {
      const x=s*6,z=-5-i*1.9
      // 沿池的矮燈，比原本低一截，光也收小
      box(trunk,x,.2,z,.1,.4,.1)
      add('lit',i%2?0xd98f3e:0xf0b05c,x,.5,z,.22,.26,.22)
      box(0x14131a,x,.66,z,.34,.06,.34)
      add('round',snow,x,.7,z,.4,.15,.4)
      add('round',snow,x,.03,z,.62,.22,.53)
    }
    for(let i=0;i<16;i++) {
      const x=s*(3.55+i*.94),z=-28.78
      box(trunk,x,1,z,.35,2.17,.18)
      add('round',snow,x,2.05,z-.18,.98,.36,.6)
    }
    // Snow along the village boundary, leaving the original gate opening clear.
    for(let i=0;i<32;i++) {
      const x=s*(3.65+i*.45),z=-29
      add('round',snow,x,.04,z,1.2,.42+.25*Math.sin(i*4),.38)
    }
  }
  finish()
}
