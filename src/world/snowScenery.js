import * as T from 'three'
import { paint } from './materials.js'
import { createSkyDome } from './atmosphere.js'

// 高山、白川鄉、金澤共用的雪景：手繪貼圖的樹、山、天空和路面。
// 遠景用貼圖而不是堆幾何體，一整圈山或一整片林各只要一次繪製。

export function dice(seed=1) {
  return () => (seed=seed*16807%2147483647)/2147483647
}

// index.js 會在建完後把所有不透明網格設成投影。遠景固定關掉，省下陰影那一次的繪製。
export function distant(mesh) {
  for(const key of ['castShadow','receiveShadow'])
    Object.defineProperty(mesh,key,{get:()=>false,set() {}})
  return mesh
}

// 葉片貼圖用十字交叉的平面。正反面各一組、法線朝上，兩面受光才會一樣。
function cards(aspect,flat=false) {
  const position=[],normal=[],uv=[],index=[]
  const w=aspect/2
  const planes=flat ? 1 : 2
  for(let p=0;p<planes;p++) for(const side of [1,-1]) {
    const a=p*Math.PI/2, c=Math.cos(a), s=Math.sin(a), base=position.length/3
    for(const [x,y] of [[-w,0],[w,0],[w,1],[-w,1]]) {
      position.push(x*c,y,x*s)
      normal.push(-s*side*.45,.8,c*side*.45)
      uv.push(x/aspect+.5,y)
    }
    index.push(...(side>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(i=>i+base))
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  return geometry
}

// trees: [x, y, z, 高, 色調]
export function plant(parent,map,trees,{name='雪林',aspect=.5,flat=false,shadow=true}={}) {
  const material=new T.MeshStandardMaterial({map,alphaTest:.42,roughness:1})
  const mesh=new T.InstancedMesh(cards(aspect,flat),material,trees.length)
  const pose=new T.Object3D()
  trees.forEach(([x,y,z,h,tint=0xffffff],i)=>{
    pose.position.set(x,y,z)
    pose.rotation.y=flat?0:i*2.4
    pose.scale.set(h*(.88+.24*Math.abs(Math.sin(i*7))),h,h)
    pose.updateMatrix()
    mesh.setMatrixAt(i,pose.matrix)
    mesh.setColorAt(i,new T.Color(tint))
  })
  mesh.name=name
  if(!shadow) distant(mesh)
  parent.add(mesh)
  return mesh
}

function branch(c,x0,y0,x1,y1,width,colour,sag=0) {
  c.beginPath()
  c.moveTo(x0,y0)
  c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-sag,x1,y1)
  c.lineWidth=width
  c.strokeStyle=colour
  c.stroke()
}

/** 積雪的杉樹：下垂的枝條、深色針葉、枝上一層雪。 */
export function cedarMap(snow=.8,dark=['#1c2926','#26352f','#2f4038']) {
  return paint(256,512,c=>{
    const r=dice(97)
    c.lineCap='round'
    branch(c,128,14,128,510,8,'#3a2f2b')
    for(let i=0;i<92;i++) {
      const t=(i/92)**.92, y=14+t*462, reach=(7+t*112)*(.68+r()*.38)
      for(const s of [-1,1]) {
        const x=128+s*reach, tip=y+reach*(.24+r()*.2)
        branch(c,128,y,x,tip,9+t*7,dark[i%3],reach*.1)
        for(let k=0;k<5;k++) {
          const u=.25+k*.17
          branch(c,128+s*reach*u,y+(tip-y)*u,128+s*reach*(u+.07),y+(tip-y)*u+9+r()*9,4,dark[(i+k)%3])
        }
        if(r()<snow) {
          const from=r()*.4
          branch(c,128+s*reach*from,y+(tip-y)*from-4,128+s*reach*(.86+r()*.12),tip-5,3+t*4+r()*3,r()<.3?'#c3ced8':'#e6ecf0',reach*.09)
        }
      }
    }
  })
}

/** 落葉後的枝幹，枝條上緣積雪。 */
export function bareTreeMap(seed=5) {
  return paint(512,512,c=>{
    const r=dice(seed)
    c.lineCap='round'
    function grow(x,y,angle,length,width,depth) {
      const u=x+Math.cos(angle)*length, v=y-Math.sin(angle)*length
      branch(c,x,y,u,v,width,'#2f2a29',length*.06)
      if(Math.abs(Math.cos(angle))>.3) branch(c,x,y-width*.55,u,v-width*.55,Math.max(1.5,width*.55),'#e4e9ed',length*.06)
      if(!depth) return
      const forks=depth>4?2:3
      for(let i=0;i<forks;i++) {
        const spread=(i/(forks-1)-.5)*1.25+(r()-.5)*.42
        grow(u,v,angle+spread*(depth>4?.85:1)-.06*Math.cos(angle),length*(.7+r()*.16),width*.64,depth-1)
      }
    }
    grow(256,512,1.52,100,21,6)
  })
}

// 一格可左右接續的雪山林；haze 越大越像被雪霧遮住的遠山。
export function forestMap(haze=0,mist='#c9d3dc',veil=0) {
  return paint(1024,512,c=>{
    const r=dice(31)
    const slope=c.createLinearGradient(0,0,0,512)
    slope.addColorStop(0,'#b7c1c9')
    slope.addColorStop(1,'#7d8a92')
    c.fillStyle=slope
    c.fillRect(0,0,1024,512)
    // 稜線與谷的大塊明暗
    for(let i=0;i<26;i++) {
      const x=r()*1024, w=40+r()*110
      const fold=c.createLinearGradient(x-w,0,x+w,0)
      fold.addColorStop(0,'#e9eef200'); fold.addColorStop(.5,i%2?'#eef2f4aa':'#4c5a63aa'); fold.addColorStop(1,'#e9eef200')
      c.fillStyle=fold
      c.fillRect(x-w,0,w*2,512)
    }
    for(let y=4;y<530;y+=7) {
      const h=11+y*.036
      for(let x=(y*5)%9;x<1024;x+=7+r()*8) {
        const cover=.5+.5*Math.sin(x*.0184+2*Math.sin(y*.013))
        if(r()>.55+cover*.42) continue
        const w=h*(.23+r()*.1), tone=r()
        for(const wrap of x<20?[0,1024]:[0]) {
          const px=x+wrap
          c.fillStyle=tone<.4?'#33413f':tone<.75?'#465552':'#59676a'
          c.beginPath(); c.moveTo(px,y-h); c.lineTo(px+w,y); c.lineTo(px-w,y); c.fill()
          c.fillStyle=tone<.5?'#dfe6ebcc':'#c5d0d8aa'
          c.beginPath(); c.moveTo(px,y-h); c.lineTo(px-w*.9,y-h*.12); c.lineTo(px-w*.16,y-h*.42); c.fill()
          c.fillRect(px-w*.2,y-h*.42,w*.8,1.4)
        }
      }
    }
    c.globalAlpha=haze
    c.fillStyle=mist
    c.fillRect(0,0,1024,512)
    c.globalAlpha=1
    // 山腳的霧
    const foot=c.createLinearGradient(0,300,0,512)
    foot.addColorStop(0,mist+'00'); foot.addColorStop(1,mist+'d0')
    c.fillStyle=foot
    c.fillRect(0,300,1024,212)
    // 雪雲蓋住山頂
    if(veil) {
      const cloud=c.createLinearGradient(0,0,0,380)
      cloud.addColorStop(0,mist); cloud.addColorStop(.25,mist); cloud.addColorStop(1,mist+'00')
      c.globalAlpha=veil
      c.fillStyle=cloud
      c.fillRect(0,0,1024,380)
      c.globalAlpha=1
    }
  })
}

/** 環繞場景的一圈山。輪廓邊緣加細碎起伏，看起來才像樹梢。 */
export function ridge(parent,map,{x=0,z=0,rx=70,rz=70,height=20,depth=26,base=-2,seed=3,repeat=7,rough=.3,crest=.5,tint=0xffffff,name='山稜'}) {
  const r=dice(seed), n=240, rows=[0,.22,.5,.78,1], position=[],uv=[],index=[]
  const a0=r()*7,a1=r()*7,a2=r()*7
  for(let i=0;i<=n;i++) {
    const a=(i%n)/n*Math.PI*2
    const top=height*(1+rough*(Math.sin(a*3+a0)*.6+Math.sin(a*5+a1)*.38+Math.sin(a*11+a2)*.2))
    const jag=(i%n?r()-.5:0)*crest
    rows.forEach((f,j)=>{
      const swell=1+.05*Math.sin(a*9+j+a1)
      position.push(x+(rx+f*depth)*swell*Math.cos(a),base+top*f**1.12+(j===4?jag:0),z+(rz+f*depth)*swell*Math.sin(a))
      uv.push(i/n*repeat,f)
      if(i<n&&j<4) {
        const p=i*5+j
        index.push(p,p+5,p+1,p+5,p+6,p+1)
      }
    })
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  map.wrapS=T.RepeatWrapping
  // 霧已經畫在貼圖裡，這裡關掉場景霧，否則 78 公尺外會整片消失。
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,color:tint,side:T.DoubleSide,fog:false}))
  mesh.name=name
  parent.add(distant(mesh))
  return mesh
}

/** 一月雪天的散射光：太陽弱、天光偏藍，雪地才有層次而不是一片死白。 */
export function overcast(group,sun=1.05,ambient=1.12) {
  for(const light of group.children) {
    if(light.isDirectionalLight) light.intensity=sun
    if(light.isHemisphereLight) {
      light.intensity=ambient
      light.color.setHex(0xdfe9f6)
      light.groundColor.setHex(0x9aa1ab)
    }
  }
}

/** 天空漸層。半徑要小於鏡頭遠平面 190。 */
export function skyDome(parent,stops,{x=0,z=0,radius=138,stars=0}={}) {
  if(stars || typeof stops==='string') {
    const dome=createSkyDome(stars?'alps-night':stops,radius)
    dome.position.set(x,0,z)
    if(stars) {
      const r=dice(17), points=[], colors=[]
      for(let i=0;i<stars;i++) {
        const brightness=.25+r()*.6
        points.push(new T.Vector3().setFromSphericalCoords(radius-1,r()*.4*Math.PI,r()*2*Math.PI))
        colors.push(.73*brightness,.81*brightness,brightness)
      }
      const geometry=new T.BufferGeometry().setFromPoints(points)
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      const lights=new T.Points(geometry,new T.PointsMaterial({
        vertexColors:true,size:1.5,sizeAttenuation:false,fog:false,depthWrite:false
      }))
      lights.renderOrder=-99
      dome.add(lights)
    }
    parent.add(dome)
    return dome
  }
  const map=paint(16,512,c=>{
    const g=c.createLinearGradient(0,0,0,512)
    // 球面貼圖上半是天空：0 是天頂，.5 是地平線
    stops.forEach(([at,colour])=>g.addColorStop(at*.5,colour))
    g.addColorStop(1,stops.at(-1)[1])
    c.fillStyle=g
    c.fillRect(0,0,1024,512)
  })
  const mesh=new T.Mesh(new T.SphereGeometry(radius,24,16),new T.MeshBasicMaterial({
    map,side:T.BackSide,fog:false,transparent:true,depthWrite:false
  }))
  mesh.position.set(x,0,z)
  mesh.renderOrder=-1
  mesh.name='天空'
  parent.add(mesh)
  return mesh
}

/** 貼著地面的一張手繪路面。 */
export function sheet(parent,map,x,z,w,d,{y=.004,roughness=.9,color=0xffffff,name='路面',yaw=0}={}) {
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({
    map,color,roughness,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  }))
  mesh.rotation.set(-Math.PI/2,0,yaw)
  mesh.position.set(x,y,z)
  mesh.name=name
  parent.add(mesh)
  return mesh
}

function speckle(c,r,w,h,n,colours,size) {
  for(let i=0;i<n;i++) {
    c.fillStyle=colours[i%colours.length]
    c.fillRect(r()*w,r()*h,size*(.4+r()),size*(.4+r()))
  }
}

function blob(c,r,x,y,a,b,colour) {
  c.fillStyle=colour
  c.beginPath()
  for(let i=0;i<=18;i++) {
    const t=i/18*Math.PI*2, k=.78+.22*Math.sin(t*3+x)+.14*r()
    c.lineTo(x+a*k*Math.cos(t),y+b*k*Math.sin(t))
  }
  c.fill()
}

/** 除過雪的濕柏油：車輪壓乾的兩道、裂縫、水光，兩側殘雪。 */
export function wetAsphaltMap({slush=1,base='#3b3e43',sheen='#aab4bd'}={}) {
  return paint(512,1024,c=>{
    const r=dice(61)
    c.fillStyle=base
    c.fillRect(0,0,512,1024)
    speckle(c,r,512,1024,16000,['#ffffff12','#00000026','#a7adb31c'],3)
    for(let i=0;i<34;i++) {
      const x=80+r()*350,y=r()*1024,a=20+r()*70,b=40+r()*160
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,i%3?sheen+'3a':'#15181c55'); g.addColorStop(1,sheen+'00')
      c.save(); c.translate(x,y); c.scale(a,b); c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore()
    }
    c.strokeStyle='#17191c99'
    for(let i=0;i<20;i++) {
      let x=r()*512,y=r()*1024
      c.lineWidth=1+r()
      c.beginPath(); c.moveTo(x,y)
      for(let k=0;k<9;k++) c.lineTo(x+=(r()-.5)*46,y+=(r()-.3)*52)
      c.stroke()
    }
    for(let i=0;i<150*slush;i++) {
      const edge=r()**2.4*62, x=i%2?edge:512-edge
      blob(c,r,x,r()*1024,8+r()*26,10+r()*34,i%4?'#dfe6ec':'#b4bfc9')
    }
  })
}

/** 踩過的雪地：淺藍陰影、腳印、結冰的灰色小徑。 */
export function troddenSnowMap({tracks=true,dirt=.3,base='#dde4ea'}={}) {
  return paint(1024,1024,c=>{
    const r=dice(43)
    c.fillStyle=base
    c.fillRect(0,0,1024,1024)
    for(let i=0;i<150;i++) {
      const a=30+r()*120, g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,i%2?'#aebfd04d':'#f6f9fb66'); g.addColorStop(1,'#ffffff00')
      c.save(); c.translate(r()*1024,r()*1024); c.scale(a*1.5,a*.6); c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore()
    }
    speckle(c,r,1024,1024,15000,['#ffffff40','#8fa3b61c'],3)
    for(let i=0;i<46*dirt;i++) blob(c,r,r()*1024,r()*1024,10+r()*50,6+r()*26,'#7d7a7626')
    if(tracks) for(let path=0;path<11;path++) {
      let x=r()*1024,y=r()*1024,a=r()*7
      for(let i=0;i<70;i++) {
        a+=(r()-.5)*.24; x+=Math.cos(a)*15; y+=Math.sin(a)*15
        const s=i%2?4:-4
        c.save(); c.translate(x-Math.sin(a)*s,y+Math.cos(a)*s); c.rotate(a)
        c.fillStyle='#8095a985'; c.beginPath(); c.ellipse(0,0,5,2.4,0,0,7); c.fill()
        c.fillStyle='#f5f8faaa'; c.beginPath(); c.ellipse(-1,-2.4,5,1.2,0,0,7); c.fill()
        c.restore()
      }
    }
  })
}
