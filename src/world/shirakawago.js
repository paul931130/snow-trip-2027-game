import * as T from 'three'
import { sign } from './landmarks.js'
import { steam } from './heritage.js'
import { bareTreeMap, cedarMap, dice, forestMap, plant, ridge, sheet, skyDome, troddenSnowMap, wetAsphaltMap } from './snowScenery.js'

// Unit primitives and a single material per zone. Instance colours let the
// timber, glass and snow share one draw per shape, even across distant rows.
function workshop() {
  const shape = new T.Shape()
  shape.moveTo(-.5,0)
  shape.lineTo(.5,0)
  shape.lineTo(0,1)
  shape.closePath()
  const geometries = {
    block: new T.BoxGeometry(),
    drift: new T.SphereGeometry(1,7,4),
    peak: new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5),
    tip: new T.ConeGeometry(1,1,5)
  }
  const material = new T.MeshStandardMaterial({roughness:.92})
  return function batch(parent,name) {
    const parts = new Map()
    const piece = new T.Object3D()
    function add(type,color,x,y,z,w,h,d,rz=0,rx=0,ry=0) {
      piece.position.set(x,y,z)
      piece.scale.set(w,h,d)
      piece.rotation.set(rx,ry,rz,'YXZ')
      piece.updateMatrix()
      if(!parts.has(type)) parts.set(type,[])
      parts.get(type).push([piece.matrix.clone(),color])
    }
    function finish() {
      for(const [type,list] of parts) {
        const mesh = new T.InstancedMesh(geometries[type],material,list.length)
        mesh.name = name+'-'+type
        list.forEach(([matrix,color],i)=>{
          mesh.setMatrixAt(i,matrix)
          mesh.setColorAt(i,new T.Color(color))
        })
        parent.add(mesh)
      }
    }
    return {block:add.bind(null,'block'),drift:add.bind(null,'drift'),
      peak:add.bind(null,'peak'),tip:add.bind(null,'tip'),finish}
  }
}

const timber=0x332a26, trim=0x211d1c, frost=0xdbe2e8, shade=0xaebac5
const sides=[-1,1]

function terminal(batch,group) {
  // Keep every ground-level post within the original counter/locker footprints.
  const {block,drift,finish}=batch(group,'白川郷バスターミナル')
  sheet(group,wetAsphaltMap({slush:.8}),.3,-10,11.5,16,{y:.006,roughness:.36,name:'總站濕路面'})
  for(const x of [-5.7,-2.3]) block(0xe5e1cf,x,.014,-8,.11,.005,12)
  for(let i=0;i<6;i++) block(0xe5e1cf,-1.8+.62*i,.014,-14,.34,.005,1.35)
  for(const z of [-11.24,-13.84,-14.13,-17.87]) {
    block(timber,4.64,1.52,z,.2,3.04,.21)
    block(0x686458,4.64,.17,z,.25,.34,.25)
    for(const s of sides) block(timber,4.64+s*.45,2.84,z,1.19,.12,.16,s*.67)
  }
  for(const z of [-11.24,-17.87]) {
    block(timber,5.1,1.44,z,.8,2.88,.14)
    for(let i=0;i<8;i++) block(0x79513a,4.74+i*.1,1.32,z,.035,2.64,.21)
  }
  for(const x of [3.36,4.64,5.6,7.17]) block(timber,x,3.12,-14.55,.17,.27,8.7)
  block(0x553b29,5.22,3.1,-14.55,1.24,.64,6.72)
  for(let i=0;i<41;i++) block(0x896449,4.57,3.09,-17.79+i*.162,.1,.55,.05)
  for(const s of sides) {
    const x=5.24+s*1.2
    block(trim,x,3.78,-14.55,2.78,.23,9,-s*.45)
    block(frost,x,3.99,-14.55,2.84,.24,9.06,-s*.45)
    for(let i=0;i<24;i++) {
      block(0x593b2b,x,3.6,-18.89+i*.376,2.74,.17,.1,-s*.45)
      drift(frost,5.24+s*2.43,3.45,-18.88+i*.376,.19,.13+.04*Math.cos(i),.34)
    }
  }
  block(frost,5.24,4.56,-14.55,.42,.22,9.09)
  sign(group,'白川郷バスターミナル',3.22,2.96,-14.56,4.8,.51,0x492f20).rotation.y=-Math.PI/2
  finish()
}

function farmhouse(batch,index) {
  const house=new T.Group()
  house.name='合掌造'
  const {block,drift,peak,tip,finish}=batch(house,'荻町')
  const wood=[0x40342e,0x352c29,0x4a3b32][index%3]
  const roll=dice(907+index*131)
  const wall=2.15, rise=[4.02,3.2,3.56,3.78][index%4], ridge=wall+rise
  const angle=Math.atan2(rise,2.64), length=Math.hypot(rise,2.64)*1.11
  block(0x656363,0,.19,0,5.29,.38,5.65)
  block(wood,0,1.23,0,5.18,1.84,5.6)
  peak(wood,0,wall,0,5.25,rise,5.6)
  for(const s of sides) {
    // Dark, exposed cut thatch below the snow line, with bundled edges.
    block(0x5f4f40,s*1.445,wall+rise*.45,0,length,.56,6.16,-s*angle)
    // 屋頂積雪分段：厚薄不一，靠近屋脊和山牆邊緣會露出茅草
    const nx=Math.sin(angle)*s, ny=Math.cos(angle)
    for(let k=0;k<8;k++) for(let j=0;j<2;j++) {
      const t=.3+roll()*.24, along=(j?.27:-.23)*length, z=-2.62+k*.75
      const off=.3+t/2-.05
      const bared=!j && roll()<.3 ? .35+roll()*.3 : 1
      block(roll()<.25?0xcbd5dd:frost,s*1.445+s*along*Math.cos(angle)+nx*off,wall+rise*.45-along*Math.sin(angle)+ny*off,z,
        length*(j?.53:.5)*bared,t,.77,-s*angle)
    }
    for(let i=0;i<19;i++) {
      const z=-2.96+i*.329
      drift(i%4?frost:0xc3ced8,s*(3.16+roll()*.1),wall-rise*.1+.3,z,.2+roll()*.14,.2+roll()*.2,.3)
      if(i%3===0) tip(0xadcce2,s*3.13,1.77,z,.048,.29+.19*Math.sin(i),.048,Math.PI)
      block(timber,s*2.607,1.25,z*.9,.07,1.8,.04)
      drift(i%2?frost:0xc5d6e6,s*2.76,.13,z*.93,.65,.36+.18*Math.sin(i+index),.59)
    }
    for(let j=0;j<4;j++) {
      block(trim,s*2.64,1.32,j*1.3-1.95,.1,1.08,1.29)
      block(0x9a9c99,s*2.7,1.39,j*1.3-1.95,.032,.78,1.07)
      for(let i=-2;i<=2;i++) block(timber,s*2.73,1.39,j*1.3-1.95+i*.18,.06,.83,.042)
    }
    for(let i=-13;i<=13;i++) {
      const h=rise*(1-Math.abs(i)/14)
      block(i%2?timber:0x51423a,i*.18,wall+h/2,s*2.81,.055,h,.05)
    }
    for(const d of sides) {
      block(trim,d*1.28,wall+rise*.51,s*2.88,Math.hypot(2.55,rise),.16,.18,-d*angle)
      for(let i=0;i<36;i++) block(i%3?0x584838:0x7d6a52,d*(.19+i*.08),ridge+.16-i*.08*rise/2.64,s*3.09,.048,.33,.04,-d*angle)
      drift(frost,d*1.88,.17,s*2.88,1.18,.54,.54)
    }
    for(const [y,w,h,n] of [[1.29,4.88,1.22,5],[wall+rise*.255,3.12,.81,3],[wall+rise*.572,1.53,.64,2]]) {
      block(trim,0,y,s*2.855,w+.15,h+.15,.1)
      for(let j=0;j<n;j++) {
        const x=((j+.5)/n-.5)*w
        const door=n===5&&j===2
        block(door?wood:(index+j)%5===0?0xd9b27c:0xaeb1ae,x,y,s*2.927,w/n-.12,h-.06,.06)
        for(let k=-1;k<=1;k++) block(trim,x+k*w/n*.218,y,s*2.97,.039,h,.046)
      }
      block(timber,0,y,s*2.97,w,.055,.061)
      block(trim,0,y-h*.5,s*2.95,w+.28,.1,.22)
      block(frost,0,y-h*.5+.067,s*3.01,w+.27,.052,.142)
    }
  }
  // 正面的下屋：低矮的木板屋頂，雪壓在上面
  for(const s of sides) {
    block(trim,0,wall+.06,s*3.05,5.5,.09,.95,0,s*.3)
    for(let k=0;k<5;k++) {
      const t=.12+roll()*.16
      if(roll()<.2) continue
      block(frost,-2.16+k*1.08,wall+.12+t/2,s*3.07,1.1,t,.86,0,s*.3)
      drift(frost,-2.16+k*1.08,wall-.06+t/2,s*3.46,.6,t*.8,.17)
    }
  }
  // 橫木與繩結壓住茅草屋脊
  for(let i=-3;i<=3;i++) block(0x4b3c31,0,ridge+.24,i*.86,1.02,.12,.12)
  block(frost,0,ridge+.42,0,.72,.34,6.1)
  for(let i=-5;i<=5;i++) drift(frost,0,ridge+.57,i*.56,.45,.23,.49)
  if(index%3===0) house.add(steam(.1,ridge+.59,0))
  finish()
  return house
}

export function shirakawago(group) {
  const batch=workshop()
  terminal(batch,group)
  valley(batch,group)
  return index=>farmhouse(batch,index)
}

// 可走範圍以外的谷地：田、遠處的合掌屋群、兩側的杉林和被雪霧蓋住的山。
function valley(batch,group) {
  const roll=dice(1009)
  const {block,drift,peak,finish}=batch(group,'荻町遠景')
  block(0xd6dce1,2,-.37,-34,170,.6,205)
  sheet(group,troddenSnowMap({dirt:.4}),2,-34.5,34,83,{y:.0015,name:'踩過的雪地'})
  skyDome(group,'alps-snow',{x:2,z:-34})
  const view={x:2,z:-46}
  ridge(group,forestMap(.16,'#ccd5dd',.45),{...view,rx:44,rz:80,height:21,depth:26,seed:13,repeat:7,rough:.36,crest:1,name:'荻町側杉林'})
  ridge(group,forestMap(.5,'#d5dce3',.96),{...view,rx:62,rz:98,height:42,depth:18,seed:37,repeat:6,rough:.32,crest:.5,name:'庄川谷山腹'})

  // 遠處屋子用低面數外形，離展望台越遠越小，拉出谷地的深度
  function hut(x,y,z,k,yaw,thatched) {
    const w=3.1*k, d=4.2*k, h=1.5*k, rise=(thatched?2.5:1)*k
    const c=Math.cos(yaw), n=Math.sin(yaw)
    const put=(shape,colour,u,v,q,a,b,e,rz=0)=>shape(colour,x+u*c+q*n,y+v,z-u*n+q*c,a,b,e,rz,0,yaw)
    put(block,0x3a302b,0,h/2,0,w,h,d)
    put(peak,0x453a33,0,h,0,w,rise,d)
    const slope=Math.atan2(rise,w/2), length=Math.hypot(rise,w/2)*1.16
    for(const s of sides) {
      put(block,0x54473c,s*w*.27,h+rise*.46,0,length,.2*k,d*1.12,-s*slope)
      put(block,frost,s*w*.29,h+rise*.46+.2*k,0,length,.26*k,d*1.13,-s*slope)
      for(const u of [-.24,.24]) put(block,0x9fa3a1,u*w,h*.55,s*d*.505,w*.26,h*.42,.04)
      if(thatched) put(block,0xa9aba7,0,h+rise*.3,s*d*.51,w*.3,rise*.16,.05)
    }
    put(block,frost,0,h+rise+.15*k,0,.5*k,.26*k,d*1.14)
  }
  for(const s of sides) for(let i=0;i<13;i++) {
    if(roll()<.2) continue
    hut(2+s*(22+roll()*13),0,-86+i*7.4+roll()*2,.9+roll()*.35,roll()*3.1,roll()<.62)
  }
  // 南邊的聚落：沿著路往谷底越來越密
  // 荻町的合掌屋為了讓兩面屋頂都曬得到太陽，屋脊大致都朝南北，從展望台看過去是一排排三角形
  const placed=[]
  for(let i=0;i<400 && placed.length<58;i++) {
    const t=placed.length/58, z=-86-t*42+roll()*3, x=-30+roll()*64, k=1.3-t*.72
    if(placed.some(p=>Math.hypot(p[0]-x,(p[1]-z)*.8)<3.6*(p[2]+k)/1.7)) continue
    placed.push([x,z,k])
    hut(x,t*2.6,z,k,.1+(roll()-.5)*.3,roll()<.8)
  }
  // 田埂和雪堆，讓大片雪地有高低
  for(let i=0;i<70;i++) {
    const s=i%2?1:-1
    drift(i%3?0xd2dae1:0xbdc8d2,2+s*(18.5+roll()*20),-.06,-92+roll()*108,1.5+roll()*3,.2+roll()*.3,.9+roll()*2)
  }
  finish()

  const cedars=[],bare=[]
  for(let i=0;i<150;i++) {
    const a=i*2.4, r=.9+.03*(i%8)
    cedars.push([2+43*r*Math.cos(a),-.6+(i%8)*.5,-46+80*r*Math.sin(a),6+roll()*8,[0xd6dde2,0xaeb9c0,0xf2f5f7][i%3]])
  }
  for(const s of sides) for(let i=0;i<26;i++) {
    const z=-84+i*3.7, spot=[2+s*(17.3+roll()*3.4),-.1,z,(2.6+roll()*(s<0?7:3.4))*(z<-52?.6:1)]
    ;(roll()<.36?bare:cedars).push([...spot,0xe3e8ec])
  }
  for(let i=0;i<16;i++) cedars.push([-26+roll()*60,.2,-80-roll()*40,1.2+roll()*1.8,0xd5dce2])
  // 展望台右前方那棵枝頭積雪的樹
  bare.push([-13.6,-.1,-52.5,11,0xffffff],[-13.9,-.1,-45,9,0xf0f3f5])
  // Bound the rotated card box by its half diagonal (X stretches up to 1.12).
  for(const [row,halfWidth] of [[cedars,.38],[bare,.76]]) for(const tree of row) {
    if(tree[0]<-13 && tree[2]>-80) tree[0]=Math.min(tree[0],-14.1-tree[3]*halfWidth)
  }
  plant(group,cedarMap(),cedars,{name:'荻町杉木',shadow:false})
  plant(group,bareTreeMap(),bare,{name:'積雪枯木',aspect:1,shadow:false})
}

export function snowTrail(path,height) {
  const {block,drift,finish}=workshop()(path,'城山雪道')
  for(const s of sides) {
    for(let i=0;i<44;i++) {
      const z=-20.25-i*.5,y=height(z),x=-7.5+s*(1.92+.12*Math.sin(i*.39))
      const lean=Math.atan2(height(z-.25)-height(z+.25),.5)
      drift(i%4===0?0xc6d7ea:frost,x,y+.05,z,.51,.26+.12*Math.cos(i*.71),.68,0,lean)
      block(0xaab7c2,-7.5+s*.77+.18*Math.sin(i*.23),y+.012,z,.39,.014,.5/Math.cos(lean),0,lean)
      if(i%2===(s>0?1:0)) drift(0x95adbf,-7.5+s*.16+.16*Math.sin(i*.32),y+.01,z,.089,.02,.19,0,lean)
    }
    for(let i=0;i<27;i++) {
      const z=-24-i*1.63
      drift(frost,1.47+s*(1.66+.24*Math.sin(i)),.05,z,.86,.21+.16*Math.cos(i*3),1.59)
    }
  }
  finish()
}

/** 早上的宮川朝市：河邊的路是濕的，雪掃在兩旁，對岸就是山。 */
export function marketScenery(group) {
  skyDome(group,[[0,'#a5b6c9'],[.6,'#c6d0da'],[1,'#dde3e8']],{z:-12})
  sheet(group,troddenSnowMap({dirt:.8,base:'#ced6dd'}),0,-12,40,48,{y:.0015,name:'朝市・踩過的雪'})
  sheet(group,wetAsphaltMap({slush:.7}),-7.4,-11,5,38,{y:.0045,roughness:.36,name:'巴士中心濕路面'})
  sheet(group,wetAsphaltMap({slush:.5,base:'#55534f'}),9.6,-10,5.2,36,{y:.003,roughness:.42,name:'朝市濕石板'})
  ridge(group,forestMap(.18),{z:-12,rx:42,rz:46,height:17,depth:24,seed:23,repeat:6,rough:.34,crest:.9,name:'朝市近山'})
  ridge(group,forestMap(.62),{z:-12,rx:66,rz:68,height:36,depth:22,seed:7,repeat:5,name:'飛驒遠山'})
  const roll=dice(5), trees=[]
  for(let i=0;i<90;i++) {
    const a=i*2.4, r=.95+.03*(i%7)
    trees.push([40*r*Math.cos(a),-.8+(i%7)*.6,-12+44*r*Math.sin(a),6+roll()*6,[0xd8dee2,0xb9c4ca,0xf0f3f5][i%3]])
  }
  plant(group,cedarMap(),trees,{name:'朝市杉木',shadow:false})
}
