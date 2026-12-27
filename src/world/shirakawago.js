import * as T from 'three'
import { sign } from './landmarks.js'
import { steam } from './heritage.js'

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
    drift: new T.SphereGeometry(1,8,5),
    peak: new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5),
    tip: new T.ConeGeometry(1,1,7)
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

const timber=0x382723, trim=0x241d1b, frost=0xd3e2ef, shade=0x9aafc0
const sides=[-1,1]

function terminal(batch,group) {
  // Keep every ground-level post within the original counter/locker footprints.
  const {block,drift,finish}=batch(group,'白川郷バスターミナル')
  block(0x505861,.3,.006,-10,11.5,.01,16)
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
  block(0x553b29,5.22,2.84,-14.55,1.24,.64,6.72)
  for(let i=0;i<41;i++) block(0x896449,4.57,2.83,-17.79+i*.162,.1,.55,.05)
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
  const wood=[0x523426,0x3e2c26,0x65432e][index%3]
  const wall=2.15, rise=[4.02,3.2,3.56,3.78][index%4], ridge=wall+rise
  const angle=Math.atan2(rise,2.64), length=Math.hypot(rise,2.64)*1.11
  block(0x656363,0,.19,0,5.29,.38,5.65)
  block(wood,0,1.23,0,5.18,1.84,5.6)
  peak(wood,0,wall,0,5.25,rise,5.6)
  for(const s of sides) {
    // Dark, exposed cut thatch below the snow line, with bundled edges.
    block(0x8a663d,s*1.445,wall+rise*.45,0,length,.48,6.16,-s*angle)
    block(frost,s*1.79,wall+rise*.45+.29,0,length+.06,.38,6.24,-s*angle)
    for(let i=0;i<19;i++) {
      const z=-2.96+i*.329
      drift(frost,s*3.18,wall-rise*.1+.32,z,.22,.23+.05*Math.cos(3*i),.32)
      if(i%3===0) tip(0xadcce2,s*3.13,1.77,z,.048,.29+.19*Math.sin(i),.048,Math.PI)
      block(timber,s*2.607,1.25,z*.9,.07,1.8,.04)
      drift(i%2?frost:0xc5d6e6,s*2.76,.13,z*.93,.65,.36+.18*Math.sin(i+index),.59)
    }
    for(let j=0;j<4;j++) {
      block(trim,s*2.64,1.32,j*1.3-1.95,.1,1.08,1.29)
      block(0x958675,s*2.7,1.39,j*1.3-1.95,.032,.78,1.07)
      for(let i=-2;i<=2;i++) block(timber,s*2.73,1.39,j*1.3-1.95+i*.18,.06,.83,.042)
    }
    for(let i=-13;i<=13;i++) {
      const h=rise*(1-Math.abs(i)/14)
      block(i%2?timber:0x73503b,i*.18,wall+h/2,s*2.81,.055,h,.05)
    }
    for(const d of sides) {
      block(trim,d*1.28,wall+rise*.51,s*2.88,Math.hypot(2.55,rise),.16,.18,-d*angle)
      for(let i=0;i<36;i++) block(i%3?0x775331:0xbb9259,d*(.19+i*.08),ridge+.16-i*.08*rise/2.64,s*3.09,.048,.33,.04,-d*angle)
      drift(frost,d*1.88,.17,s*2.88,1.18,.54,.54)
    }
    for(const [y,w,h,n] of [[1.29,4.88,1.22,5],[wall+rise*.255,3.12,.81,3],[wall+rise*.572,1.53,.64,2]]) {
      block(trim,0,y,s*2.855,w+.15,h+.15,.1)
      for(let j=0;j<n;j++) {
        const x=((j+.5)/n-.5)*w
        const door=n===5&&j===2
        block(door?wood:(index+j)%4===0?0xe0b277:0x908476,x,y,s*2.927,w/n-.12,h-.06,.06)
        for(let k=-1;k<=1;k++) block(trim,x+k*w/n*.218,y,s*2.97,.039,h,.046)
      }
      block(timber,0,y,s*2.97,w,.055,.061)
      block(trim,0,y-h*.5,s*2.95,w+.28,.1,.22)
      block(frost,0,y-h*.5+.067,s*3.01,w+.27,.052,.142)
    }
  }
  block(frost,0,ridge+.42,0,.81,.36,6.25)
  for(let i=-5;i<=5;i++) drift(frost,0,ridge+.57,i*.56,.45,.23,.49)
  if(index%3===0) house.add(steam(.1,ridge+.59,0))
  finish()
  return house
}

export function shirakawago(group) {
  const batch=workshop()
  terminal(batch,group)
  return index=>farmhouse(batch,index)
}
