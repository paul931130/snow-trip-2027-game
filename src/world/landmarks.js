import * as T from 'three'
import {part,box,ball,rod,softMap,glow,createSignBoard} from './materials.js'
export * from './heritage.js'
export * from './machines.js'

export function place(parent,child,x,y,z,yaw=0){
 child.position.set(x,y,z);child.rotation.y=yaw;parent.add(child);return child
}
export function sign(p,text,x,y,z,w,h,bg,fg,yaw=0){
 return place(p,createSignBoard(text,w,h,bg,fg),x,y,z,yaw)
}
const glass=0x16324a, ivory=0xf8f4e9, steel=0x58677a
// Longitudinal stations specify depth, half beam, sill, roof. Rounded
// rectangular cross sections collapse gradually toward the coupler.
function coachHull(p,m,stations){
 const vertices=[],indices=[],n=32
 const signed=v=>Math.sign(v)*Math.abs(v)**.48
 stations.forEach(([z,w,b,t],i)=>{
 for(let j=0;j<n;j++){
 const a=2*Math.PI*j/n
 vertices.push(w*signed(Math.cos(a)),(b+t+(t-b)*signed(Math.sin(a)))/2,z)
 if(i){
 const k=(i-1)*n+j,l=(i-1)*n+(j+1)%n
 indices.push(k,l,k+n,k+n,l,l+n)
 }
 }
 })
 for(let i=1,last=(stations.length-1)*n;i<n-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals()
 return part(p,g,m,0,0,0)
}
const transit={
 haruka:['特急 はるか  HARUKA',0x2457a9,0x68cbf0,2.6],
 hida:['09:39 ひだ5号 → 12:14 高山',0xa51f39,0xff8227,1.15],
 shuttle:['城山展望台 ¥300',0x167769,0xf4ad41,.32],
 shinkansen:['北陸新幹線  敦賀',0x175199,0xd08b55,5.4],
 thunderbird:['特急 雷鳥  大阪',0x1859ad,0x8996a0,1.85],
 bus:['濃飛バス  NOHI',0x197981,0xcb3836,.32],
 taxi:['空車',0x168171,0xf1c644,1.1]
}
const doorHalf=.75
function openVestibule(p,w,h,base,light){
 const d=doorHalf*2
 // Recessed vestibule between the two coach sections, facing the platform.
 box(p,ivory,0,(h+2.86)/2,0,2*w,h-2.86,d)
 box(p,steel,0,.4,0,2*w,.26,d)
 box(p,ivory,-w+.06,1.69,0,.12,2.34,d)
 box(p,0xe9dbbd,-.58,1.69,0,.1,2.34,d)
 box(p,glass,-.51,1.93,0,.04,.87,1.02)
 box(p,light,.45,2.8,0,1.95,.08,1.35)
 box(p,light,w,2.88,0,.12,.08,d)
 for(const side of [-1,1]){
   box(p,base,w,1.68,side*doorHalf,.12,2.42,.085)
   rod(p,0xffba39,[w-.19,.74,side*.65],[w-.19,2.15,side*.65],.033)
 }
 for(let i=0;i<2;i++){
   box(p,steel,w+i*.22,.43-i*.2,0,.42,.19,d)
   box(p,light,w+.2+i*.22,.49-i*.2,0,.035,.05,d)
 }
}
export function vehicle(type){
 const root=new T.Group(),p=new T.Group();root.add(p);root.name=type
 const [title,base,trim,nose]=transit[type],car=type==='taxi',bus=type==='bus'||type==='shuttle',bullet=type==='shinkansen'
 const w=car?.93:bus?1.23:1.48,h=car?1.64:3.38,L=car?2.4:bus?5.4:10,s=L-nose,b=car?.26:.36
 const light=glow(0xffecaf)
 const boarding=bullet||type==='thunderbird'||type==='haruka'
 if(car){
 coachHull(p,0x13202b,[[-L,.72,b,.8],[-2,w,b,.93],[1.95,w,b,.94],[L,.78,b,.79]])
 coachHull(p,glass,[[-1.78,.83,.84,.95],[-1.12,.8,.84,h],[.6,.8,.84,h],[1.48,.84,.84,.95]])
 box(p,0x182633,0,h,0,1.46,.08,1.6)
 box(p,glow(0xafffc6),0,1.83,0,.78,.31,.31)
 sign(p,title,0,1.83,.17,.72,.29,0x087353)
 for(let i=-3;i<=3;i++)box(p,steel,i*.092,.59,L+.02,.05,.29,.06)
 }else{
 const end=bullet?1.06:bus?3.25:type==='hida'?2.86:1.84
 if(boarding){
   coachHull(p,ivory,[[-L,w,.35,h],[-doorHalf,w,b,h]])
   openVestibule(p,w,h,base,light)
 }
 const start=boarding?[doorHalf,w,b,h]:[-L,w,.35,h]
 coachHull(p,ivory,[start,[s,w,b,h],[s+nose*.38,w*.96,b,h-.15],[s+nose*.75,w*.84,b,end+.42],[L,w*.62,b,end],[L+.08,w*.45,.48,end-.12]])
 if(bullet)coachHull(p,base,[[-L,1.33,2.85,3.44],[s,1.34,2.85,3.44],[s+2,1.23,2.76,3.31],[s+3.8,.67,1.79,1.87]])
 // Raked cab canopy, with an arched brow and two swept windscreen posts.
 const blunt=bus||type==='hida'
 const brow=blunt?L+.12:s+nose*.36
 const lower=blunt?L+.16:s+nose*.81
 const low=blunt?1.62:end+.34
 const high=blunt?2.72:3.39
 coachHull(p,glass,[[brow-.21,w*.61,high-.41,high-.04],
   [brow,w*.72,high-.48,high],[lower,w*.74,low-.22,low+.12],
   [lower+.045,w*.67,low-.16,low]])
 if(blunt) box(p,glass,0,2.12,L+.11,w*1.38,1.12,.095)
 for(const side of [-1,1]){
   rod(p,steel,[side*w*.69,high,brow+.03],[side*w*.72,low,lower+.06],.045)
   rod(p,0x182230,[side*w*.17,low+.02,lower+.075],[side*w*.57,low+.14,lower+.065],.024)
   rod(p,trim,[side*w,1.52,s],[side*w*.91,1.46,s+nose*.55],.049)
   rod(p,trim,[side*w*.91,1.46,s+nose*.55],[side*w*.56,bullet?.88:1.35,L+.035],.049)
 }
 if(!bullet)sign(p,title,0,blunt?2.87:1.56,L+.19,1.92,.36,glass,0xffd368)
 box(p,steel,0,.56,L+.09,.58,.24,.14)
 for(let z=-L+2;z<s-1;z+=4)box(p,steel,0,h+.09,z,1.45,.2,1.75)
 if(!bus){
 for(const x of [-.78,.78])box(root,steel,x,.07,0,.1,.14,L*2)
 for(let z=-L;z<L;z+=.72)box(root,0x483e3a,0,.02,z,2.44,.07,.24)
 }
 }
 for(const side of [-1,1]){
 const x=w*side
 const platformSide=boarding&&side===1
 for(const [from,to] of platformSide?[[-L,-doorHalf],[doorHalf,s]]:[[-L,s]]){
   const center=(from+to)/2,length=to-from
   box(p,base,x,car?.7:1.31,center,.036,car?.14:.27,length)
   box(p,trim,x,car?.8:1.52,center,.039,.077,length)
   if(!car)box(p,glass,x,2.14,center,.024,1.04,length)
 }
 if(!car){
 for(let z=-L+1;z<s-2;z+=1.5){
 if(platformSide&&Math.abs(z)<doorHalf+.59)continue
 box(p,0x41637b,x*1.013,2.16,z,.03,.79,1.18)
 box(p,glow(0xffdda4),x*1.026,2.49,z,.018,.05,1.06)
 box(p,steel,x*1.03,2.12,z,.02,.8,.04)
 }
 box(p,steel,x*1.027,1.66,s-1,.055,2.48,1.23)
 box(p,ivory,x*1.05,1.66,s-1,.05,2.39,1.14)
 box(p,glass,x*1.07,2.12,s-1,.04,1.07,.81)
 sign(p,title,x*1.06,2.89,s-2.6,2.6,.4,glass,0xffda8c,side*Math.PI/2)
 }else for(const z of [-1,-.17,.63])box(p,0x172530,x*.87,1.21,z,.076,.72,.08)
 for(const z of [-L*.68,L*.64]){
 const r=car?.34:.45
 rod(p,0x17212c,[x*.72,r,z],[x*1.02,r,z],r)
 rod(p,steel,[x,r,z],[x*1.04,r,z],r*.58)
 }
 ball(p,light,x*.57,car?.64:.83,L+.05,w*.18,.105,.095)
 if(bus||car)ball(p,glass,x*1.15,h*.67,s-.25,.16,.13,.21)
 }
 root.tick=(_,t)=>p.position.y=.008*Math.sin(13*t)
 return root
}
export function snowfall(width,length,count=1400){
 const a=Float32Array.from({length:count*3},(_,i)=>Math.random()*[width,18,length][i%3]-[width/2,0,length/2][i%3])
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(a,3)
 geo.setAttribute('position',attr)
 const points=new T.Points(geo,new T.PointsMaterial({map:softMap(),color:0xffffff,size:.09,transparent:true,opacity:.91,depthWrite:false}))
 points.tick=(dt,t)=>{
 for(let i=0;i<a.length;i+=3){
 a[i]+=.19*dt*Math.sin(t+i);a[i+1]-=dt*(.62+i%7*.08)
 if(a[i+1]<0)a[i+1]+=18
 }
 attr.needsUpdate=true
 }
 return points
}
export function beacon(){
 const p=new T.Group(),m=new T.MeshBasicMaterial({color:0xffcc66,transparent:true,depthWrite:false,side:T.DoubleSide})
 for(const r of [.53,.68])part(p,new T.RingGeometry(r-.037,r,64),m,0,.035,0).rotation.x=-Math.PI/2
 const wash=new T.MeshBasicMaterial({map:softMap(),transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending})
 wash.color=m.color
 part(p,new T.PlaneGeometry(2,2),wash,0,.028,0).rotation.x=-Math.PI/2
 p.tick=(_,t)=>{m.opacity=.72+.24*Math.sin(t*3);p.scale.setScalar(1+.05*Math.cos(t*3))}
 p.setVisualState=s=>m.color.set(s.error?0xff5959:s.completed||s.purchased?0x41ffbd:0xffcc66)
 return p
}

export function streetLamp(){
  const g = new T.Group(), light = glow(0xffe7aa)
  rod(g, steel, [0,0,0], [0,5,0], .085)
  rod(g, glass, [0,0,0], [0,.62,0], .15)
  rod(g, steel, [0,4,0], [0,4.85,.87], .04)
  box(g, steel, 0,4.85,.65, .12,.12,1.4)
  box(g, glass, 0,4.81,1.26, .52,.16,.86)
  box(g, light, 0,4.71,1.26, .46,.07,.8)
  for(const y of [1.2,1.34]) box(g,0xf6b737,0,y,0,.18,.07,.18)
  return g
}

export function tsuzumimon(){
  const g = new T.Group(), cedar = 0x9f4724, amber = 0xd58242
  for(const side of [-1,1]){
    const x = side*5
    box(g, steel, x,.16,0, 2,.32,2)
    // Interwoven timber follows the waist of a hand drum.
    for(let j=0;j<20;j++){
      const angle = j*Math.PI/10
      const point = i => {
        const t = i/8, a = angle + side*t*1.65
        const radius = .55 + 2.1*(t-.4)**2
        return [x+Math.cos(a)*radius, .3+t*6.3, Math.sin(a)*radius]
      }
      for(let i=0;i<8;i++) rod(g,j%2 ? cedar : amber,point(i),point(i+1),.103)
    }
    for(let i=0;i<3;i++) box(g,cedar,x,6.36+i*.24,0,2.8+i*.85,.22,3+i*.65)
  }
  const rise = x => 7.12 + .016*x*x
  for(let i=-16;i<16;i++){
    const x = (i+.5)*.5
    for(const z of [-1.86,0,1.86]){
      box(g,cedar,x,rise(x),z,.53,.56,.28).rotation.z=Math.atan(.032*x)
    }
    box(g,amber,x,rise(x)+.32,0,.32,.22,4.6)
    box(g,0x403630,x,rise(x)+.5,0,.53,.15,4.8).rotation.z=Math.atan(.032*x)
  }
  return g
}

export function arcadeCanopy(width,length){
  const g = new T.Group(), r = width/2, bays = Math.ceil(length/5)
  const roof = new T.MeshStandardMaterial({
    color:0xbdeaff, transparent:true, opacity:.36, depthWrite:false, side:T.DoubleSide
  })
  const vault = part(g,new T.CylinderGeometry(r,r,length,32,1,true,-Math.PI/2,Math.PI),roof,0,5,0)
  vault.rotation.x = -Math.PI/2
  vault.scale.z = .58
  const lamp = glow(0xfff2cf)
  for(let i=0;i<=bays;i++){
    const z = length*(i/bays-.5)
    const rib = part(g,new T.TorusGeometry(r,.092,6,32,Math.PI),ivory,0,5,z)
    rib.scale.y = .58
    for(const x of [-r,r]) box(g,ivory,x,2.5,z,.22,5,.22)
    if(i%2===1){
      for(const x of [-.34,.34]) rod(g,steel,[x,5+r*.58,z],[x,4.9,z],.018)
      box(g,lamp,0,4.83,z,1.2,.14,.36)
    }
  }
  for(let i=0;i<=8;i++){
    const a = i*Math.PI/8
    box(g,steel,r*Math.cos(a),5+r*.58*Math.sin(a),0,.08,.1,length)
  }
  return g
}
