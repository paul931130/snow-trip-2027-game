import * as T from 'three'
import { sign } from './landmarks.js'
import { box, surface } from './materials.js'

// One batch per primitive in each local space, with per-instance colours.
// Static surfaces only. Gates, beacons, and passengers keep their own transforms.
function details(parent) {
  const blocks = [], rounds = []
  const shape = list => (color,x,y,z,w,h,d,rx=0,ry=0,rz=0) => {
    list.push([color,x,y,z,w,h,d,rx,ry,rz])
  }
  function finish() {
    const material = new T.MeshStandardMaterial({roughness:.72})
    const p = new T.Object3D()
    for (const list of [blocks,rounds]) {
      if (!list.length) continue
      const geometry = list === blocks ? new T.BoxGeometry() : new T.SphereGeometry(.5,8,5)
      const mesh = new T.InstancedMesh(geometry,material,list.length)
      mesh.name = '建築與陳列細節'
      list.forEach(([color,x,y,z,w,h,d,rx,ry,rz],i) => {
        p.position.set(x,y,z)
        p.scale.set(w,h,d)
        p.rotation.set(rx,ry,rz)
        p.updateMatrix()
        mesh.setMatrixAt(i,p.matrix)
        mesh.setColorAt(i,new T.Color(color))
      })
      mesh.receiveShadow = true
      parent.add(mesh)
    }
  }
  return {block:shape(blocks), oval:shape(rounds), finish}
}

const ink = 0x232e39, cream = 0xf3e8cd, wood = 0x995731, red = 0xb32a1c
const shops = [
  ['鮮魚・刺身',0x124461], ['近江町・海鮮丼',red], ['旬のかに',0x692437],
  ['加賀野菜',0x234d37], ['日本海の幸',0x124461], ['寿司・海鮮',0x80422c]
]

export function seafoodShop(index) {
  const g = new T.Group()
  g.name = '近江町・海鮮丼'
  const {block,oval,finish} = details(g)
  const [label,color] = shops[index]
  block(ink,0,1.7,-1,4.09,3.4,.15)
  block(wood,0,.49,.32,4,.96,1.44)
  block(0xb3bec2,0,.97,.32,4.02,.09,1.5)
  for(let i=-10;i<=10;i++) block(0x522d1b,i*.19,.48,1.05,.07,.94,.04)
  for (const s of [-1,1]) {
    block(0x432821,s*1.97,1.72,0,.11,3.44,2)
    block(wood,0,1.66+s*.28,-.75,3.93,.08,.38)
    for(let j=0;j<12;j++) {
      const x = (j-5.5)*.293
      block(j%3?cream:color,x,1.85+s*.28,-.74,.26,.29,.28)
      block(red,x,1.85+s*.28,-.59,.18,.06,.01)
    }
    oval(0xffc662,s*1.68,2.19,.88,.38,.54,.38)
    for(const dy of [-.27,.27]) block(ink,s*1.68,2.19+dy,.88,.19,.07,.18)
  }
  block(color,0,2.81,0,4.08,.14,2.2,.15)
  for(let j=-4;j<=4;j++) {
    block(color,j*.43,2.23,.68,.414,.53,.04)
    block(cream,j*.43,2.04,.71,.414,.03,.02)
  }
  sign(g,label,0,2.73,1.1,3.85,.57,color,cream)
  for(let i=-2;i<=2;i++) {
    const x=i*.766
    block(index===3?wood:0xdde8ea,x,1.07,.38,.74,.13,1.25,.13)
    for(const s of [-1,1]) block(cream,x+s*.354,1.15,.38,.04,.13,1.25,.13)
    block(0xffcc54,x,1.06,1.055,.4,.18,.02)
    for(let j=-2;j<=2;j++) block(ink,x+j*.058,1.06,1.07,.032,.09,.01)
    if(index===2 || (index===1 && i<0)) {
      for(const z of [.12,.68]) {
        const y=1.26-.13*z
        oval(0xc92e19,x,y,z,.32,.155,.27)
        for(const s of [-1,1]) for(let k=-1;k<=1;k++) {
          block(0xe34f22,x+s*.192,y-.025,z+k*.105,.22,.05,.046,0,-k*s*.49)
          block(0xff8845,x+s*.292,y-.064,z+k*.157,.105,.038,.039,0,0,-s*.72)
        }
      }
    } else for(let j=0;j<5;j++) {
      const z = -.06+j*.217, y=1.23-.13*z
      if(index===3) {
        for(let k=-1;k<=1;k++) oval([0xe17828,0x689034,0x9bc55a,0x88274b,cream][i+2],
          x+k*.206,y,z,.2,.2,.22)
      } else {
        oval(i%2?0xed7d48:0x6c95a7,x,y,z,.49,.145,.18)
        for(const s of [-1,1]) oval(0x335064,x+.25,y,z+s*.046,.14,.044,.057,0,-s*.56)
        oval(ink,x-.145,y+.061,z,.038,.02,.038)
      }
    }
  }
  finish()
  return g
}

export function marketArcade(group) {
  const {block,finish} = details(group)
  for (const s of [-1,1]) {
    block(0x392c26,s*5,3.74,0,2.4,1.64,15)
    block(0x946346,s*3.78,3.5,0,.1,1,15)
    for(let i=-15;i<=15;i++) block(0x51301f,s*3.7,3.5,i*.48,.11,1,.09)
    block(0xffebac,s*3.57,3.11,0,.23,.1,15)
    block(ink,s*3.5,.004,0,.19,.007,15)
    for(let i=-60;i<=60;i++) block(0x98a0a1,s*3.5,.01,i*.12,.21,.01,.025)
    for(const z of [-6,-2,2,6]) {
      block(ink,s*3.46,3.75,z,1,.07,.06)
      block(s>0?red:0x19435d,s*3.34,3.27,z,.56,.92,.035)
      block(cream,s*3.34,3.02,z+.02,.53,.03,.01)
    }
  }
  for(const z of [-6,-2,2,6]) {
    block(ink,0,4.5,z,8,.12,.13)
    for(const x of [-2.5,2.5]) block(cream,x,4.4,z,.93,.12,.3)
  }
  finish()
}

// Model the hall around the existing column and gate footprints. The floor
// remains flat, including the compressed view of the limited express.
export function stationHall({group,solid},tsuruga) {
  const {block,finish} = details(group)
  const end=tsuruga ? -32 : -16, mid=(8+end)/2, depth=8-end
  const wall=tsuruga ? 0x944d36 : 0x4d5b65
  for(const s of [-1,1]) {
    block(wall,s*15.12,3.5,mid,.2,7,depth)
    for(let z=6;z>end;z-=4) {
      block(0x243542,s*14.97,2.5,z,.08,3.75,3.52)
      block(0x59798b,s*14.89,2.5,z,.05,3.48,3.34)
      for(const dy of [-1,1]) block(ink,s*14.8,2.5+dy,z,.1,.1,3.52)
    }
  }
  for(let z=8;z>=end;z-=4) {
    for(const x of [-14,14]) {
      solid(x,z,.5,.5,'柱')
      block(0xbfc5c5,x,3.2,z,.46,6.4,.46)
      block(ink,x,.4,z,.5,.8,.5)
    }
    if(tsuruga) {
      // The shallow timber arches recall the sails above the transfer area.
      for(let i=-7;i<=7;i++) {
        const x=i*2, h=6.67-x*x*.009
        block(wood,x,h-.12,z,2.04,.32,.45,0,0,-x*.018)
        block(0xffecc1,x,h-.29,z,1.75,.04,.15,0,0,-x*.018)
        if(z!==end) block(cream,x,h+.09,z-2,2.05,.12,4,0,0,-x*.018)
      }
    } else {
      block(0xbababa,0,5,z,30,.33,.52)
      block(ink,0,4.79,z,30,.09,.28)
    }
  }
  if(tsuruga) {
    for(const z of [8,-32]) box(group,surface('terracotta',7,5),0,3.5,z,30,7,.15)
    for(let i=-6;i<=6;i++) {
      block(ink,i*2.16,2.4,-31.78,2.1,3.6,.13)
      block(0x799ca8,i*2.16,2.4,-31.66,1.91,3.32,.08)
      block(cream,i*2.16,2.85,-31.59,2.1,.09,.06)
    }
    for(const x of [-3.9,3.9]) block(ink,x,5.58,-10.08,.06,2.1,.06)
    for(const s of [-1,1]) {
      const color=s<0?0x126055:0xe2ab31
      for(let j=0;j<6;j++) {
        const x=s*(.85+j*.6),z=-5-j*1.65
        block(color,x,.004,z,1,.006,1.77,0,-s*.35)
        for(const dx of [-1,1]) block(cream,x+dx*.14,.01,z,.43,.005,.085,0,-s*.35-dx*.75)
      }
    }
  } else {
    block(0x6c7781,0,5.34,mid,30,.3,depth)
    for(let i=-17;i<=17;i++) {
      block(0x384450,i*.84,5.1,mid,.15,.18,depth)
      if(i%3===0) block(0xfff6cd,i*.84,4.69,mid,.27,.08,depth)
    }
    sign(group,'↑  中央口    Central Exit',-.9,2.88,-12,3.7,.72,0xffc337,ink)
    for(const s of [-1,1]) {
      block(ink,s*10,3.46,-12,8,.91,.56)
      for(let i=0;i<8;i++) {
        block(0xffdc8e,s*(6.56+i*.99),3.62,-11.7,.87,.085,.05)
        block(0x68d9bc,s*(6.56+i*.99),3.32,-11.7,.87,.085,.05)
      }
      // Night-time upper glazing outside the playable area.
      block(ink,s*9,4,-29.2,18,8,.25)
      for(let i=0;i<11;i++) for(let j=0;j<5;j++)
        block((i*3+j)%5<2?0xffd18c:0x455c78,s*(.8+1.6*i),.89+j*1.56,-29,1.42,1.31,.1)
    }
  }
  for(const [x,z] of tsuruga ? [[-4,-19],[5,-17]] : [[0,-12],[3.5,-11]]) {
    for(const s of [-1,1]) block(ink,x+s*1.44,4.1,z-.08,.056,2.9,.056)
    block(ink,x,3.47,z-.08,3.1,.13,.32)
  }
  finish()
}
