import * as T from 'three'
import { box, ball, rod, surface, glow, createSignBoard } from './materials.js'

const tau = 2 * Math.PI
const sides = [-1, 1]
const bark = 0x51382d
const ink = 0x262535
const frost = 0xf3faff

function model(name) {
  const group = new T.Group()
  group.name = name
  return group
}

function sculpt(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function frustum(g, mat, y, base, cap, height, sides = 8) {
  return sculpt(g, new T.CylinderGeometry(cap, base, height, sides), mat, 0, y, 0)
}

// A filled gable avoids light leaking around the loft from rear views.
function gable(g, mat, width, depth, y, h, crosswise = false) {
  const triangle = new T.Shape()
  triangle.moveTo(-width / 2, 0)
  triangle.lineTo(width / 2, 0)
  triangle.lineTo(0, h)
  triangle.closePath()
  const geometry = new T.ExtrudeGeometry(triangle, { depth, bevelEnabled: false })
  geometry.translate(0, 0, -depth / 2)
  sculpt(g, geometry, mat, 0, y, 0).rotation.y = crosswise ? Math.PI / 2 : 0
}

function paperLantern(g, x, y, z, paper) {
  rod(g, ink, [x,y+.32,z], [x,2.94,z], .016)
  ball(g, paper, x,y,z, .215,.37,.215)
  for (let i = -4; i <= 4; i++) {
    const r = .217 * Math.sqrt(1 - (i * .205) ** 2)
    rod(g, 0x9c3c20, [x,y+i*.075,z], [x,y+i*.075+.013,z], r)
  }
  for (const d of sides) rod(g, ink, [x,y+d*.34,z], [x,y+d*.4,z], .108)
}

export function machiya(text, red = false) {
  const g = model(red ? '東茶屋・木虫籠' : '三町・町家')
  const timber = surface(red ? 'lattice' : 'cedar')
  const frame = red ? 0x813725 : 0x38241d
  const pane = glow(red ? 0xffb36b : 0xffd397)
  box(g, surface('stone'), 0,.16,0, 6,.32,4)
  box(g, timber, 0,2.78,0, 5.94,5,3.92)
  gable(g, timber, 3.9,5.94,5.27,.94,true)
  for (const x of [-2.88,-.91,.91,2.88]) box(g,frame,x,2.7,2, .14,5.36,.18)
  for (const y of [.37,2.58,3.25,5.17]) box(g,frame,0,y,2, 5.96,.16,.21)
  for (const y of [1.53,4.2]) {
    for (const x of [-1.9,0,1.9]) {
      const count = red ? 16 : 10
      box(g,pane,x,y,1.98, 1.75,1.53,.05)
      for (let i=1; i<count; i++) {
        box(g,frame,x+1.76*(i/count-.5),y,2.05, red?.052:.079,1.56,.09)
      }
      for (const h of [-.78,-.47,.47,.78]) box(g,frame,x,y+h,2.09,1.77,.066,.08)
    }
  }

  // Two pitched tile courses and an independent projecting shop awning.
  for (const [y,z,run,rise] of [[6.24,0,2.5,1.17],[6.24,0,-2.5,1.17],[3.36,1.85,.99,.46]]) {
    const slope = Math.atan(rise/run)
    const span = Math.hypot(run,rise)
    box(g,frame,0,y-rise/2,z+run/2, 6,.15,span).rotation.x=slope
    box(g,ink,0,y-rise,z+run, 6.04,.19,.12)
    for (let i=-14; i<=14; i++) {
      const x=i*.208
      rod(g,0x475266,[x,y+.08,z],[x,y-rise+.08,z+run],.09)
      if (i%2===0) ball(g,frost,x,y-rise+.2,z+run-.04,.26,.105,.145)
    }
    box(g,frost,0,y-rise/2+.19,z+run/2, 6.04,.14,span-.1).rotation.x=slope
  }
  rod(g,ink,[-3,6.38,0],[3,6.38,0],.17)
  rod(g,frost,[-3,6.49,0],[3,6.49,0],.135)
  box(g,frame,0,1.35,2.15,1.65,2.3,.1)
  box(g,surface('stone'),0,.13,2.25,1.92,.25,.56)
  rod(g,bark,[-1,2.42,2.31],[1,2.42,2.31],.033)
  for (let i=-2;i<=2;i++) {
    const panel=box(g,red?0xa13747:0x243953,i*.35,2.03,2.33,.326,.78,.043)
    panel.rotation.z=i*.025
    ball(g,0xffeed0,i*.35,2.05,2.36,.096,.096,.01)
    box(g,red?0xa13747:0x243953,i*.35,2.05,2.38,.09,.09,.01).rotation.z=Math.PI/4
    box(g,0xffeed0,i*.35,1.73,2.36,.32,.018,.01)
  }
  const sign=createSignBoard(text,2.55,.47,0x40251e,0xffdf99)
  sign.position.set(0,2.69,2.41)
  g.add(sign)
  paperLantern(g,2.34,2,2.48,glow(0xff6531))
  rod(g,bark,[-2,2.91,2.47],[-2,2.31,2.47],.025)
  ball(g,0x464c26,-2,2.16,2.47,.355,.36,.355)
  for (let i=0;i<26;i++) {
    const y=2*(i+.5)/26-1, r=.32*Math.sqrt(1-y*y)
    ball(g,i%2?0x5b6930:0x414c23,-2+r*Math.cos(i*2.4),2.16+y*.32,2.47+r*Math.sin(i*2.4),.11,.12,.11)
  }
  return g
}

export function gassho(lit = false) {
  const g=model('合掌造')
  const wood=surface('cedar'), straw=surface('thatch')
  const pane=glow(lit?0xffac43:0xeebb7f)
  box(g,surface('stone'),0,.24,0,5.16,.48,5.65)
  box(g,wood,0,1.55,0,5.08,2.24,5.58)
  gable(g,wood,5.15,5.58,2.64,4.82)
  for (const s of sides) {
    for (const [y,w,count] of [[1.5,4.56,5],[3.55,3.02,3],[5.04,1.41,2]]) {
      box(g,bark,0,y-.54,s*2.84,w+.37,.14,.19)
      box(g,bark,0,y+.54,s*2.84,w+.23,.14,.19)
      for(let i=0;i<count;i++){
        const x=w*((i+.5)/count-.5)
        if(count===5 && i===2) {
          box(g,wood,x,1.1,s*2.91,.96,2.2,.18)
          box(g,pane,x,1.72,s*3.01,.49,.49,.025)
          continue
        }
        box(g,pane,x,y,s*2.8,w/count-.13,.95,.055)
        box(g,ink,x,y,s*2.84,.044,1,.057)
        box(g,ink,x,y,s*2.85,w/count,.05,.06)
      }
    }
    for (const x of [-2.39,-.54,.54,2.39]) box(g,bark,x,1.44,s*2.82,.12,2.57,.16)
    for (const d of sides) rod(g,bark,[0,7.4,s*2.88],[d*2.55,2.56,s*2.88],.104)

    const slope=Math.atan2(5.45,2.94)
    box(g,straw,s*1.47,4.81,0,6.2,.54,6.08).rotation.z=-s*slope
    box(g,frost,s*1.79,4.99,0,6.19,.31,6.11).rotation.z=-s*slope
    for (let i=-6;i<=6;i++) {
      ball(g,frost,s*3.22,2.34,i*.46,.18,.17+.09*Math.sin(i*4),.33)
      ball(g,frost,s*(2.56+.16*Math.cos(i)),.05,i*.45,.7,.37+.15*Math.cos(i*3),.58)
    }
    for(const d of sides) ball(g,frost,d*1.98,.1,s*2.88,1.07,.35,.45)
  }
  rod(g,straw,[0,7.56,-3.11],[0,7.56,3.11],.36)
  rod(g,frost,[0,7.76,-3.12],[0,7.76,3.12],.29)
  for (let i=-3;i<=3;i++) for(const d of sides) {
    rod(g,bark,[d*.4,7.26,i*.89],[-d*.24,8.1,i*.89],.05)
  }
  if(lit){
    const icicle=new T.ConeGeometry(.065,1,5)
    const ice=new T.MeshStandardMaterial({color:0xbfeaff})
    icicle.rotateZ(Math.PI)
    for(const s of sides) for(let i=-6;i<=6;i++){
      const length=.29+.16*Math.cos(i*7.7)
      sculpt(g,icicle,ice,s*3.22,2.24-length/2,i*.46).scale.y=length
    }
    box(g,ink,1,6.75,-1,.48,1.94,.48)
    box(g,frost,1,7.75,-1,.62,.11,.62)
    const puffs=Array.from({length:4},()=>{
      const smoke=new T.MeshBasicMaterial({color:0xffeee2,transparent:true,depthWrite:false})
      const puff=ball(g,smoke,1,7.86,-1,.22)
      puff.userData.moving=true
      return puff
    })
    const spot=new T.SpotLight(0xffac52,105,12,.72,.72)
    spot.position.set(3.8,.51,4.2)
    spot.target.position.set(.85,3.7,.52)
    g.add(spot,spot.target)
    g.tick=(_,t)=>{
      spot.intensity=105+3*Math.sin(t*2.6)
      puffs.forEach((puff,i)=>{
        const u=(t*.22+i/4)%1
        puff.position.set(1+u*u,7.86+2.4*u,-1+.13*Math.sin(6*u))
        puff.scale.setScalar(.14+.46*u)
        puff.material.opacity=.4*(1-u)
      })
    }
  }
  return g
}

export function yukitsuri() {
  const g=model('唐崎松・雪吊')
  const gold=glow(0xe4ad53)
  const trunk=[[0,0,0],[-.42,1.1,.04],[.14,2,-.2],[.26,3,.07],[-.18,4,.15],[.05,5,0]]
  for(let i=1;i<trunk.length;i++){
    const r=.38-i*.05
    rod(g,bark,trunk[i-1],trunk[i],r)
    ball(g,bark,...trunk[i],r,r,r)
  }
  rod(g,0xaf7944,[0,0,0],[0,8.53,0],.084)
  for(const y of [8.18,8.26,8.34]) {
    sculpt(g,new T.TorusGeometry(.154,.031,6,24),gold,0,y,0).rotation.x=Math.PI/2
  }
  ball(g,frost,0,8.55,0,.14,.09,.14)
  // Each rope meets an actual branch tip. Adjacent anchors share a fork.
  for(let i=0;i<16;i++){
    const a=i*tau/16
    const r=2.88+.43*Math.cos(a*3)+.32*Math.sin(a*5)
    const h=2.08+.51*Math.sin(a*3)+.25*Math.cos(a*7)
    const fork=[.63*r*Math.cos(a),h-.32,.52*r*Math.sin(a)]
    rod(g,bark,trunk[1+i%2],fork,.107)
    for(const d of sides) {
      const b=a+d*tau/64
      const x=r*Math.cos(b), z=r*.84*Math.sin(b), y=h+d*.13
      rod(g,bark,fork,[x,y,z],.051)
      rod(g,gold,[.15*Math.cos(b),8.24,.15*Math.sin(b)],[x,y+.13,z],.014).name='雪吊縄'
      ball(g,0xe0a758,x,y+.08,z,.044,.095,.044)
    }
    pinePad(g,.84*r*Math.cos(a),h,.7*r*Math.sin(a),.91,a)
    if(i%2===0){
      const x=1.57*Math.sin(a), z=1.42*Math.cos(a), y=3.55+.4*Math.sin(3*a)
      rod(g,bark,trunk[3],[x,y,z],.09)
      pinePad(g,x,y,z,.88,a)
    }
  }
  pinePad(g,-.21,4.58,0,1.08,1)
  pinePad(g,.09,5,.03,.7,2)
  return g
}

function pinePad(g,x,y,z,r,a) {
  for(let i=0;i<3;i++){
    const px=x+r*.39*Math.cos(a+i*tau/3), pz=z+r*.39*Math.sin(a+i*tau/3)
    const py=y+.081*i
    ball(g,i===0?0x123b35:0x215747,px,py,pz,.69*r,.235*r,.55*r)
    ball(g,frost,px,py+.156*r,pz,.65*r,.142*r,.5*r)
  }
}

export function kotojitoro() {
  const g=model('徽軫燈籠'), stone=surface('stone')
  for(const d of sides) {
    const h=d===1?.32:0
    if(h) ball(g,stone,.56,.02,0,.46,.38,.4)
    rod(g,stone,[d*.57,h,0],[d*.22,.92,0],.128)
    rod(g,stone,[d*.22,.92,0],[d*.2,1.09,0],.13)
  }
  frustum(g,stone,1.12,.44,.67,.18,6)
  frustum(g,stone,1.25,.68,.68,.09,6)
  frustum(g,glow(0xffc464),1.58,.324,.324,.55,6)
  for(let i=0;i<6;i++){
    box(g,stone,.33*Math.cos(i*tau/6),1.58,.33*Math.sin(i*tau/6),.081,.6,.085)
  }
  frustum(g,stone,1.91,.42,.84,.13,6)
  frustum(g,stone,2.08,.84,.21,.22,6)
  frustum(g,surface('snow'),2.15,.79,.19,.2,6)
  frustum(g,stone,2.28,.18,.12,.12)
  ball(g,stone,0,2.41,0,.13,.14,.13)
  frustum(g,stone,2.55,.089,.001,.14)
  return g
}

export const archHeight = x => .9*(1-(x/4)**2)

export function bridge() {
  const g=model('石橋'), stone=surface('stone')
  for(let i=0;i<24;i++){
    const x=i/3-4, next=(i+1)/3-4, y=archHeight(x), rise=archHeight(next)-y
    const angle=Math.atan(3*rise)
    box(g,stone,x+1/6+.16*Math.sin(angle),y+rise/2-.16*Math.cos(angle),0,
      Math.hypot(1/3,rise),.32,2.6).rotation.z=angle
    for(const d of sides){
      for(const h of [.44,.82]) rod(g,bark,[x,y+h,d*1.23],[next,y+rise+h,d*1.23],.05)
      rod(g,frost,[x,y+.87,d*1.23],[next,y+rise+.87,d*1.23],.041)
    }
  }
  for(let i=-4;i<=4;i++) for(const d of sides) {
    box(g,bark,i,archHeight(i)+.42,d*1.23,.13,.96,.13)
    ball(g,frost,i,archHeight(i)+.93,d*1.23,.109,.07,.109)
  }
  return g
}

export function pond(rx,rz) {
  const g=model('凍池')
  const ice=sculpt(g,new T.CircleGeometry(1,80),surface('ice'),0,.026,0)
  ice.rotation.x=-Math.PI/2
  ice.scale.set(rx,rz,1)
  for(let i=0;i<38;i++) {
    const a=i*tau/38
    const x=rx*Math.cos(a), z=rz*Math.sin(a)
    const r=.29+.13*Math.sin(5*a)
    ball(g,0x536478,x,.032,z,r,.19,r*.81)
    ball(g,frost,x,.144,z,r*.95,.124,r*.77)
  }
  // Fragmented bands of reflected lamplight across the frozen surface.
  const shimmer=new T.MeshBasicMaterial({color:0xffcc82,transparent:true,opacity:.47,depthWrite:false})
  for(let i=-1;i<=1;i++) for(let j=0;j<17;j++){
    const x=rx*(i*.44+.03*Math.sin(23*j+i))
    const z=rz*(-.65+.065*j)
    box(g,shimmer,x,.033,z,rx*(.09+.07*Math.sin(8*j+i)),.003,rz*.022).userData.moving=true
  }
  g.tick=(_,t)=>{ shimmer.opacity=.48+.11*Math.sin(1.65*t) }
  return g
}
