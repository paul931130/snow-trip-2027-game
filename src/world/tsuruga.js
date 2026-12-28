import * as T from 'three'
import { sign } from './landmarks.js'
import { box, surface, paint } from './materials.js'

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
      const geometry = list === blocks ? new T.BoxGeometry() : new T.SphereGeometry(.5,7,4)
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
  for(let i=-8;i<=8;i++) block(0x522d1b,i*.23,.48,1.05,.07,.94,.04)
  for (const s of [-1,1]) {
    block(0x432821,s*1.97,1.72,0,.11,3.44,2)
    block(wood,0,1.66+s*.28,-.75,3.93,.08,.38)
    for(let j=0;j<9;j++) {
      const x = (j-4)*.386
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
  // Suspended task lights and chilled counter fronts.
  block(ink,0,2.04,.23,3,.082,.2)
  block(0xfff3cc,0,2.005,.25,2.92,.057,.13)
  block(0x7a8389,0,.86,1.062,3.95,.104,.046)
  block(0x314655,0,.149,1.062,3.95,.145,.045)
  sign(g,label,0,2.73,1.1,3.85,.57,color,cream)
  for(let i=-2;i<=2;i++) {
    const x=i*.766
    block(index===3?wood:0xdde8ea,x,1.07,.38,.74,.13,1.25,.13)
    for(const s of [-1,1]) block(cream,x+s*.354,1.15,.38,.04,.13,1.25,.13)
    block(0xffcc54,x,1.06,1.055,.4,.18,.02)
    // Slanted hand-written label strokes in a clipped display card.
    for(let j=-1;j<=1;j++) block(ink,x+j*.081,1.06,1.07,.038,.097,.01,0,0,-.18+j*.14)
    block(0x237a66,x,1.14,1.043,.73,.04,.034)
    if(index===1 && i>=0) {
      // Rice bowls at the interactive counter.
      for(const z of [.09,.62]) {
        const y=1.29-.13*z
        oval(0x621b11,x,y,z,.49,.26,.49)
        oval(cream,x,y+.075,z,.46,.18,.46)
        for(let k=-1;k<=1;k++) {
          block([0xbe2b24,0xeb8041,0xd4ae4d][k+1],x+k*.106,y+.161,z,.11,.064,.28,.07,-.33,-.04)
        }
        oval(0x539344,x+.112,y+.2,z+.116,.076,.071,.07)
      }
    } else if(index===2 || (index===1 && i<0)) {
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
    for(let i=-36;i<=36;i++) block(0x98a0a1,s*3.5,.01,i*.205,.21,.01,.025)
    for(const z of [-6,-2,2,6]) {
      block(ink,s*3.46,3.75,z,1,.07,.06)
      block(s>0?red:0x19435d,s*3.34,3.27,z,.56,.92,.035)
      block(cream,s*3.34,3.02,z+.02,.53,.03,.01)
      block(cream,s*3.34,3.39,z+.02,.53,.03,.01)
      for(let i=0;i<3;i++) block(cream,s*3.34,3.12+.072*i,z+.023,.28-i*.044,.027,.012)
      block(0x51483e,s*3.49,3.95,z,.1,1.04,.1)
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
      for(let i=-5;i<=5;i++) {
        const x=i*30/11, h=6.67-x*x*.009
        block(wood,x,h-.12,z,2.77,.32,.45,0,0,-x*.018)
        block(0xffecc1,x,h-.29,z,2.42,.04,.15,0,0,-x*.018)
        if(z!==end) block(cream,x,h+.09,z-2,2.78,.12,4,0,0,-x*.018)
      }
    } else {
      block(0xbababa,0,5,z,30,.33,.52)
      block(ink,0,4.79,z,30,.09,.28)
    }
  }
  if(tsuruga) {
    // Warm, staggered deck tiles. Keep the existing ground and guide-strip heights.
    const map=paint(512,512,c=>{
      c.fillStyle='#a38f76'
      c.fillRect(0,0,512,512)
      for(let i=0;i<12;i++) for(let j=-1;j<4;j++) {
        c.fillStyle=['#b8a28d','#c4b29e','#b5a491','#cab9a5'][(i+7*j+8)%4]
        c.fillRect(i*512/12,j*128+i%2*64,41.7,127)
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(8,8)
    box(group,new T.MeshStandardMaterial({map,roughness:.55}),0,.0005,-12,30,.001,40)
    // Entire end glazing lives beyond the z=-32 limit, including the rail.
    for(const z of [8.12,-32.5]) box(group,surface('terracotta',7,5),0,3.5,z,30,7,.15)
    for(let i=-6;i<=6;i++) {
      block(ink,i*2.16,2.4,-32.34,2.1,3.6,.13)
      block(0x799ca8,i*2.16,2.4,-32.22,1.91,3.32,.08)
      block(cream,i*2.16,2.85,-32.13,2.1,.09,.06)
    }
    // Suspended route colours continue from the decision point to each gate.
    for(const [x,z,width,color] of [[-4,-19,6,0x047465],[5,-17,4,0xf5b329]]) {
      block(ink,x,3.75,z,width+.22,.51,.43)
      block(color,x,3.72,z+.24,width,.28,.045)
      for(const d of [-1,1]) {
        block(ink,x+d*width*.41,5,z,.062,2.4,.075)
        block(cream,x+d*width*.41,3.72,z+.266,.19,.12,.02)
      }
    }
    for(const x of [-3.9,3.9]) block(ink,x,5.58,-10.08,.06,2.1,.06)
    for(const s of [-1,1]) {
      const color=s<0?0x126055:0xe2ab31
      for(let j=0;j<6;j++) {
        const x=s*(.85+j*.6),z=-5-j*1.65
        block(color,x,.004,z,1,.006,1.77,0,-s*.35)
        for(const dx of [-1,1]) block(cream,x+dx*.132,.01,z-dx*s*.046,.39,.005,.085,0,-s*.35-dx*.75)
      }
    }
  } else {
    block(0x6c7781,0,5.34,mid,30,.3,depth)
    for(let i=-17;i<=17;i++) {
      block(0x384450,i*.84,5.1,mid,.15,.18,depth)
      if(i%3===0) block(0xfff6cd,i*.84,4.69,mid,.27,.08,depth)
    }
    // Stainless gate portal with a black lintel and twin direction bands.
    for (const x of [-1.18,1.18]) {
      block(0x839399,x,.28,-11.012,.48,.41,.035)
      block(0xfbcc45,x,.57,-10.981,.49,.053,.026)
      block(ink,x,3.93,-12,.074,1.85,.074)
    }
    block(ink,.48,3.56,-12,10.93,.36,.44)
    block(0x256692,.48,3.54,-11.76,10.82,.155,.046)
    block(cream,.48,3.45,-11.74,10.82,.041,.021)
    // Recessed lights on both sides of the central exit and fare adjustment area.
    for (const s of [-1,1]) {
      for(const z of [-4,-8,-12,-16]) {
        block(0x363c43,s*3.73,4.66,z,2.49,.24,.68)
        block(0xffecc0,s*3.73,4.53,z,2.31,.055,.51)
      }
      block(0x8f9aa1,s*3.27,.003,-6,.27,.004,20)
      block(0x384354,s*3.47,.003,-6,.073,.005,20)
    }
    sign(group,'↑  中央口    Central Exit',-.9,2.88,-12,3.7,.72,0xffc337,ink)
    for(const s of [-1,1]) {
      block(ink,s*10,3.46,-12,8,.91,.56)
      sign(group,s<0?'中央口　Central Exit':'精算　Fare Adjustment',s*9.99,3.46,-11.68,7.86,.78,0x192a3c,0xffdc8e)
      // Night-time upper glazing outside the playable area.
      block(ink,s*9,4,-29.2,18,8,.25)
      for(let i=0;i<8;i++) for(let j=0;j<4;j++)
        block((i*3+j)%5<2?0xffd18c:0x455c78,s*(1.1+2.2*i),1+j*1.96,-29,1.99,1.73,.1)
    }
  }
  for(const [x,z] of tsuruga ? [[-4,-19],[5,-17]] : [[0,-12],[3.5,-11]]) {
    for(const s of [-1,1]) block(ink,x+s*1.44,4.1,z-.08,.056,2.9,.056)
    block(ink,x,3.47,z-.08,3.1,.13,.32)
  }
  finish()
}
