import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paint } from './materials.js'

const black = 0x191c22, steel = 0xc1c7cb, grey = 0x616973, white = 0xfff7de
const half = Math.PI / 2, sides = [-1, 1]
const vec = a => new T.Vector3(...a)

// 先按表面合併單件，再沿指定軸排列整列
function kit() {
  const group = new T.Group(), bins = new Map()
  function add(g, color, x, y, z, type = 'solid') {
    if (g.index) g = g.toNonIndexed()
    g.translate(x, y, z)
    const tint = new T.Color(color), data = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < data.length; i += 3) tint.toArray(data, i)
    g.setAttribute('color', new T.BufferAttribute(data, 3))
    if (!bins.has(type)) bins.set(type, [])
    bins.get(type).push(g)
  }
  function b(c,x,y,z,w,h,d,r=0,t='solid',angle=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d)
    add(g.rotateZ(angle),c,x,y,z,t)
  }
  function rod(a,b,r,c=steel,n=6,open=true) {
    const dir = vec(b).sub(vec(a)), mid = vec(a).lerp(vec(b),.5)
    const g = new T.CylinderGeometry(r,r,dir.length(),n,1,open)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec([0,1,0]),dir.normalize()))
    add(g,c,...mid.toArray(),'metal')
  }
  function screen(w,h,draw) {
    return new T.MeshBasicMaterial({map:paint(w,h,draw),toneMapped:false})
  }
  function face(m,x,y,z,w,h,angle=0) {
    add(new T.PlaneGeometry(w,h).rotateY(angle),0xffffff,x,y,z,m)
  }
  function finish(count=1,axis='x',step=0) {
    for (const [type,parts] of bins) {
      const geo = mergeGeometries(parts)
      const mat = type.isMaterial ? type : type === 'lit'
        ? new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
        : new T.MeshStandardMaterial({vertexColors:true,...({
          metal:{metalness:.48,roughness:.28},
          glass:{transparent:true,opacity:.17,roughness:.1,depthWrite:false}
        }[type])})
      const mesh = count === 1 ? new T.Mesh(geo,mat) : new T.InstancedMesh(geo,mat,count)
      if (count !== 1) for (let i=0; i<count; i++) {
        const p = new T.Vector3()
        p[axis] = (i-(count-1)/2)*step
        mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(p))
      }
      group.add(mesh)
    }
    return group
  }
  return {group,add,b,rod,face,screen,finish}
}

function label(c,text,x,y,size,width) {
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold '+size+'px sans-serif'
  c.fillText(text,x,y,width)
}

export function gateRow(name,count,operator,letter='B') {
  const {group,b,add,screen,face,finish} = kit()
  group.name = name
  const jr = operator === 'JR'
  b(black,0,.065,0,1.54,.13,.19)
  b(steel,0,.51,0,1.71,.8,.234,.047,'metal')
  b(black,0,.924,0,1.64,.075,.245,.025)
  for (const s of sides) {
    b(grey,s*.817,.835,0,.145,.225,.238,.04,'metal',-s*.31)
    b(black,s*.699,.976,0,.315,.06,.225,.023,'solid',-s*.18)
    b(0x188cf2,s*.695,1.009,0,.14,.01,.153,0,'lit',-s*.18)
    b(0xbdffff,s*.695,1.016,0,.084,.005,.096,0,'lit',-s*.18)
    b(0x78d7d6,s*.477,.965,0,.11,.009,.15,0,'lit')
    b(black,s*.899,.827,0,.023,.043,.155)
    b(0xffbf48,s*.912,.818,0,.004,.008,.127,0,'lit')
    b(grey,s*.855,.317,0,.005,.012,.21)
    const m = screen(192,384,c=>{
      c.fillStyle = jr ? '#005392' : '#c32132'
      c.fillRect(0,0,192,384)
      c.fillStyle = s<0 ? '#132d66' : '#cc232c'
      c.fillRect(0,0,192,170)
      label(c,s<0?'←':'−',96,80,156,170)
      if (!jr) return
      c.strokeStyle = 'white'
      c.lineWidth = 6
      c.beginPath()
      c.arc(96,276,74,0,7)
      c.stroke()
      label(c,letter,96,280,106,120)
    })
    face(m,s*.857,.55,0,.18,.36,s*half)
    // 下蓋板退到飾框內，接縫沿機身延伸
    b(grey,0,.317,s*.1175,1.61,.009,.003)
    b(0x929aa1,0,.226,s*.118,1.46,.132,.004)
    for (const edge of sides) {
      b(steel,0,.226+edge*.07,s*.121,1.48,.009,.012,0,'metal')
      b(steel,edge*.735,.226,s*.121,.01,.134,.012,0,'metal')
    }
    const flap = new T.Shape()
    flap.moveTo(0,0)
    flap.lineTo(.27,.043)
    flap.quadraticCurveTo(.297,.048,.297,.076)
    flap.lineTo(.297,.195)
    flap.quadraticCurveTo(.297,.223,.27,.226)
    flap.lineTo(0,.252)
    flap.closePath()
    const g = new T.ExtrudeGeometry(flap,{
      depth:.027,curveSegments:4,bevelSegments:1,bevelSize:.004,bevelThickness:.004
    })
    add(g.translate(0,0,-.0135).rotateY(-s*half),jr?0x19181c:0xd12372,-.21,.724,s*.116)
  }
  return finish(count,'z',1.05)
}

export function ticketMachine(kind) {
  const {b,finish} = kit(), accent = kind==='JR'?0x64ae25:0xd3313c
  b(black,0,.04,0,.54,.08,.93)
  b(0xd2d1c9,-.057,.634,0,.486,1.13,.99,.032,'metal')
  b(steel,-.208,1.41,0,.18,.68,.99,.02)
  b(accent,-.11,1.626,0,.025,.204,.95,0,'lit')
  b(white,-.092,1.626,0,.014,.132,.79,0,'lit')
  const panel = (c,u,v,z,w,h,d,t) =>
    b(c,.075+.819*u-.574*v,1.296+.574*u+.819*v,z,w,h,d,.01,t,.611)
  panel(accent,0,0,0,.132,.53,.98)
  panel(black,.071,0,-.06,.024,.412,.707)
  panel(0xaadcea,.086,0,-.06,.01,.351,.648,'lit')
  for (let i=0; i<4; i++) panel(0x33749b,.094,-.09,i*.154-.29,.008,.086,.128)
  b(steel,.234,1.01,0,.132,.185,.99,.018,'metal')
  for (const z of [-.31,0,.32]) {
    b(black,.302,1.03,z,.034,.084,.194)
    b(z===0?0xffce44:accent,.321,1.045,z,.008,.013,.154,0,'lit')
  }
  b(black,.19,.809,0,.023,.146,.56)
  b(grey,.235,.739,0,.124,.039,.61,.014)
  b(grey,.187,.284,0,.005,.006,.92)
  return finish()
}

export function lampPost() {
  const {rod,add,finish} = kit()
  rod([0,0,0],[0,4.45,0],.052,steel,16,false)
  rod([0,0,0],[0,.24,0],.096,grey,16,false)
  for (const s of sides) {
    rod([0,4.15,0],[s*.42,4.53,0],.029)
    rod([0,4.44,0],[s*.68,4.54,0],.036)
    for (const upper of [true,false]) {
      const g = new T.SphereGeometry(1,20,5,0,Math.PI*2,upper?0:half,half)
      add(g.scale(.32,upper?.126:.075,.174),upper?0xffbd09:0xffefbd,s*.65,4.49,0,upper?'solid':'lit')
    }
    for (let i=-4; i<=4; i++) {
      const f = Math.sqrt(1-(i*.196)**2)
      add(new T.TorusGeometry(1,.044,4,14,Math.PI).rotateY(half).scale(.17,.126,.176*f),
        0xe49e00,s*.65+i*.063,4.49,0)
    }
  }
  return finish()
}

export function airTower() {
  const {b,add,rod,finish} = kit()
  b(black,0,.08,0,1.09,.16,1.09)
  b(0x637f93,0,1.97,0,1.13,3.66,1.13,.044,'metal')
  b(0x94aab5,0,3.816,0,1.15,.168,1.15,.056)
  for (const y of [.52,2.42,3.22,3.73]) b(0x344453,0,y,0,1.134,.012,1.134)
  for (const s of sides) {
    b(black,0,2.82,s*.568,.94,.648,.016)
    for (let i=0; i<13; i++) b(grey,0,2.54+i*.047,s*.583,.93,.022,.043)
    for (const x of [-.29,0,.29]) {
      rod([x,3.469,s*.56],[x,3.469,s*.59],.117,black,16,false)
      add(new T.TorusGeometry(.116,.023,6,16),steel,x,3.469,s*.592,'metal')
    }
  }
  b(black,0,1.73,.574,.66,1.07,.038,.012)
  for (let i=0; i<9; i++) {
    b(0x72bedf,-.233,2.14-i*.1,.595,.058,.054,.006)
    b(steel,-.01+i%3*.04,2.14-i*.1,.595,.31+i%3*.08,.014,.006)
  }
  return finish()
}

export function cartRow(count) {
  const {b,rod,finish} = kit()
  b(grey,0,.216,0,.82,.042,.51)
  for (const s of sides) {
    const z = s*.256
    rod([-.42,.2,z],[.42,.2,z],.022)
    rod([-.25,.206,z],[-.463,1.025,z],.023)
    rod([.12,.22,z],[-.38,.75,z],.017)
    for (const x of [-.29,.32]) {
      rod([x,.073,z-.026],[x,.073,z+.026],.073,black,8,false)
      b(steel,x,.144,z,.056,.098,.065)
    }
    b(steel,-.223,.81,z,.28,.026,.019)
    for (const x of [-.33,-.22,-.09]) b(steel,x,.728,z,.013,.166,.013)
  }
  b(steel,-.222,.643,0,.282,.022,.528)
  for (const y of [.703,.759,.81]) b(steel,-.089,y,0,.016,.012,.53)
  rod([-.462,1.021,-.311],[-.462,1.021,.311],.032,0x155b99,10,false)
  return finish(count,'x',.355)
}

export function benchRow(seats) {
  const {b,rod,add,finish} = kit()
  const curve = new T.Shape()
  curve.moveTo(-.34,.91)
  curve.quadraticCurveTo(-.27,.43,-.171,.42)
  curve.lineTo(.269,.455)
  curve.quadraticCurveTo(.345,.535,.244,.542)
  curve.lineTo(-.129,.509)
  curve.quadraticCurveTo(-.195,.508,-.248,.91)
  curve.quadraticCurveTo(-.294,.99,-.34,.91)
  const shell = new T.ExtrudeGeometry(curve,{depth:.506,curveSegments:5,bevelSegments:1,bevelSize:.014,bevelThickness:.014})
  add(shell.rotateY(half),0x252f40,-.253,0,0)
  b(grey,0,.366,0,.604,.091,.114)
  for (const s of sides) {
    rod([0,.363,0],[0,.026,s*.244],.031)
    b(black,0,.024,s*.244,.107,.048,.105)
    rod([.281,.374,s*.049],[.281,.654,s*.185],.016)
  }
  rod([.281,.654,-.194],[.281,.654,.194],.024,steel,8,false)
  return finish(seats,'x',.604)
}

export function infoKiosk() {
  const {b,screen,face,finish} = kit()
  b(black,0,1.2,0,.5,2.4,3,.035)
  const art = screen(1200,920,c=>{
    c.fillStyle = '#0b1117'
    c.fillRect(0,0,1200,920)
    label(c,'ⓘ Information',236,79,55,396)
    c.fillStyle = '#eef1e8'
    c.fillRect(31,146,410,703)
    for (let i=0; i<6; i++) {
      c.strokeStyle = ['#439da9','#cf8556','#846395'][i%3]
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(56+i*55,163)
      c.lineTo(56+i*55,225+i*31)
      c.lineTo(150+i*51,319+i*31)
      c.lineTo(150+i*51,505)
      c.stroke()
    }
    for (let i=0; i<14; i++) {
      c.fillStyle = i%2?'#becdd0':'#435869'
      c.fillRect(45,531+i*22,379,16)
      c.fillStyle = '#edf1eb'
      for (let j=0; j<7; j++) c.fillRect(97+j*48,531+i*22,4,16)
    }
    let seed = 731
    const rand = () => (seed=seed*16807%2147483647)/2147483647
    c.save()
    c.beginPath()
    c.rect(473,41,701,808)
    c.clip()
    const sky = c.createLinearGradient(0,41,0,849)
    for (const [p,color] of [[0,'#112854'],[.38,'#556fac'],[.62,'#e69a92'],[.75,'#ffd797'],[.76,'#526083'],[1,'#101f3b']]) sky.addColorStop(p,color)
    c.fillStyle = sky
    c.fillRect(473,41,701,808)
    for (const [color,max,width] of [['#77607a',204,24],['#344263',337,49],['#152740',148,68]]) {
      let x = 473
      while (x<1174) {
        const w = 14+Math.floor(rand()*width), y = 614-Math.floor(rand()**2*max)
        c.fillStyle = color
        c.fillRect(x,y,w,657-y)
        if (rand()<.5) c.fillRect(x+w*.22,y-11,w*.52,12)
        c.fillStyle = '#050d243d'
        c.fillRect(x,y,w*.21,657-y)
        for (let j=y+6; j<652; j+=9) for (let k=x+4; k<x+w-5; k+=7) {
          if (rand()<.55) continue
          c.fillStyle = rand()<.7?'#ffdb98':'#a6cfff'
          c.fillRect(k,j,4,3)
        }
        x += w+Math.floor(rand()*6)
      }
    }
    // 逐條倒映岸邊燈光，隨水波水平錯開
    c.globalAlpha = .65
    for (let i=0; i<192; i+=2) {
      c.drawImage(c.canvas,473,655-i,701,2,473+(rand()-.5)*(6+i*.13),657+i,701,2)
    }
    c.restore()
  })
  face(art,-.252,1.2,0,2.944,2.29,-half)
  return finish()
}

export function shopFront() {
  const {group,b,screen,face,finish} = kit()
  b(0xb9b4aa,0,1.55,-1.168,10.6,3.1,.064)
  for (const y of [.024,3.1]) b(0xe4e2da,0,y,-.6,10.6,.048,1.2)
  for (const s of sides) {
    b(0xb9b4aa,s*5.274,1.55,-.568,.052,3.1,1.136)
    b(steel,s*1.1,1.54,-.059,2.2,3.04,.048,0,'glass')
    b(steel,s*3.75,1.54,-.059,3.1,3.04,.048,0,'glass')
    for (const x of [.025,1.1,2.2,3.746,5.25]) b(grey,x*s,1.55,-.051,.049,3.1,.098)
    b(steel,s*.095,1.08,-.015,.03,.57,.03)
    b(0xffdfa5,s*2.65,3.058,-.6,4.81,.028,.424,0,'lit')
  }
  for (const y of [.12,1.33,2.48]) b(steel,0,y,-.048,10.6,.062,.089)
  b(0x0068b7,0,3.45,-.6,10.6,.7,1.2,0,'lit')
  face(screen(2048,144,c=>{
    c.fillStyle = '#0068b7'
    c.fillRect(0,0,2048,144)
    label(c,'LAWSON',1024,71,118,720)
    c.fillRect(0,131,2048,6)
  }),0,3.45,.003,10.59,.695)
  b(0xb9b1a7,3.69,.506,-.433,2.47,.96,.534)
  b(white,3.69,1,-.433,2.54,.066,.591)
  b(black,3.42,1.18,-.486,.434,.297,.104)
  b(0x42332a,0,1.29,-1.13,10.36,2.22,.01)
  const goods = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),90*8)
  const colors = [0xf6ac19,0xb42213,0x133e7c,0xffe6b9,0x006340,0xe15412]
  for (let i=0; i<8; i++) {
    const y = .25+i*.266
    b(0x756657,0,y,-.931,10.36,.036,.39)
    b(0xffd18a,0,y,-.734,10.36,.012,.005,0,'lit')
    for (let j=0; j<90; j++) {
      const h = .134+.018*((j+i*3)%5), k = i*90+j
      goods.setMatrixAt(k,new T.Matrix4().makeScale(.103,h,.155).setPosition((j-44.5)*.114,y+.019+h/2,-.83))
      goods.setColorAt(k,new T.Color(colors[(Math.floor(j/3)+i*5+Math.floor(j/11)*i)%6]))
    }
  }
  group.add(goods)
  return finish()
}

export function signPillar() {
  const {b,screen,face,finish} = kit()
  b(black,0,1.05,0,.75,2.1,.12,.021)
  const art = screen(384,960,c=>{
    c.fillStyle = '#f4e7cf'
    c.fillRect(0,0,384,960)
    c.fillStyle = '#df825e'
    c.beginPath()
    c.arc(225,267,105,0,7)
    c.fill()
    for (let i=0; i<7; i++) {
      c.fillStyle = 'hsl(192 40% '+(67-i*7)+'%)'
      c.beginPath()
      c.moveTo(0,960)
      c.lineTo(0,410+i*77)
      c.bezierCurveTo(173,695+i*52,223,287+i*79,384,355+i*79)
      c.lineTo(384,960)
      c.fill()
    }
  })
  for (const s of sides) face(art,0,1.147,s*.061,.68,1.74,s>0?0:Math.PI)
  return finish()
}

export function ropeLine(length) {
  const {group,add,rod,finish} = kit()
  const n = Math.max(1,Math.ceil(length/2))
  rod([0,.04,0],[0,.942,0],.026,steel,10)
  rod([0,.89,0],[0,1,0],.041,black,10,false)
  add(new T.SphereGeometry(1,16,4,0,Math.PI*2,0,half).scale(.172,.069,.172),steel,0,0,0,'metal')
  finish(n+1,'z',length/n)
  const belt = kit()
  belt.b(0x164789,0,.94,0,.009,.056,length)
  group.add(belt.finish())
  return group
}

const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647

/** 大廳的臨時攤位：長 3.2（x）、深 .95，正面朝 +z；商品是無字的示意盒。 */
export function stall(seed = 7, accent = 0x9b4a3c) {
  const {b,finish} = kit(), rand = random(seed)
  b(black,0,.05,0,3.1,.1,.85)
  b(0xe4dfd5,0,.5,0,3.2,.82,.95,.025)
  b(accent,0,.8,.482,3.2,.12,.012)
  b(0xb99b78,0,.935,0,3.28,.05,1.03,.02)
  for (const s of sides) b(0x4c4f54,s*1.52,1.3,-.4,.04,.7,.04,0,'metal')
  b(0xe9e5dc,0,1.42,-.42,3.04,.44,.03)
  b(white,0,1.665,-.36,3.08,.03,.12,0,'lit')
  const tones = [0xd9c7a6,0x7d2f2b,0x2f4b45,0xe8e2d4,0xb58a45,0x3d4a68]
  for (let row=0; row<3; row++) for (let i=0; i<11; i++) {
    const h = .07+rand()*.13
    b(tones[Math.floor(rand()*6)],-1.4+i*.28+(rand()-.5)*.03,.96+h/2+row*.035,.3-row*.27,.21,h,.17)
  }
  // 正面的層板
  for (let i=0; i<12; i++) b(tones[Math.floor(rand()*6)],-1.4+i*.255,.42,.478,.19,.26,.02)
  return finish()
}

/** 立桿布旗：素色，不寫字。 */
export function clothBanner(color = 0x2f7fa6) {
  const {group,b,rod,add,finish} = kit()
  b(black,0,.03,0,.5,.06,.5,.02)
  rod([0,.05,0],[0,3.5,0],.028,steel,10)
  rod([-.02,3.4,0],[.78,3.4,0],.016,steel,8)
  const cloth = new T.PlaneGeometry(.72,1.7,10,8), p = cloth.attributes.position
  for (let i=0; i<p.count; i++) p.setZ(i,.035*Math.sin(p.getX(i)*13)*(1.1-p.getY(i)*.6))
  cloth.computeVertexNormals()
  const back = cloth.clone()
  back.index.array.reverse()
  back.computeVertexNormals()
  for (const g of [cloth,back]) add(g,color,.41,2.53,0)
  finish()
  return group
}

/** 花台：石色方槽、幾株細幹小樹與低矮灌木。 */
export function planter(w = 2.6, d = 1.4, seed = 11) {
  const {b,rod,add,finish} = kit(), rand = random(seed)
  b(0xa9a49a,0,.24,0,w,.48,d,.04)
  b(0x3a2d22,0,.475,0,w-.16,.03,d-.16)
  const leaf = (x,y,z,size) => {
    const g = new T.OctahedronGeometry(size)
    g.scale(1,.16,.5)
    g.rotateZ((rand()-.5)*1.5)
    g.rotateY(rand()*6.28)
    add(g,[0x3f5b32,0x55733d,0x2f4a2b,0x6b8547][Math.floor(rand()*4)],x,y,z)
  }
  for (let i=0; i<150; i++) leaf((rand()-.5)*(w-.2),.52+rand()*.26,(rand()-.5)*(d-.2),.07+rand()*.05)
  for (let t=0; t<3; t++) {
    const x = (t-1)*w*.32, z = (rand()-.5)*d*.4, top = 1.9+rand()*.5
    rod([x,.45,z],[x+.05,top,z],.024,0x5b4a39,7)
    for (let i=0; i<6; i++) {
      const a = rand()*6.28, y = top-.75+i*.15, r = .3+rand()*.22, ex = x+Math.cos(a)*r, ez = z+Math.sin(a)*r
      rod([x+.03,y-.18,z],[ex,y+.12,ez],.009,0x5b4a39,5)
      for (let j=0; j<13; j++) leaf(ex+(rand()-.5)*.42,y+.12+(rand()-.5)*.3,ez+(rand()-.5)*.42,.06+rand()*.05)
    }
  }
  return finish()
}

/** 往 1F 月台的樓梯口護欄：長 l（x）、寬 w（z），入口朝 -x。 */
export function stairwell(l = 4.6, w = 2.8) {
  const {b,rod,finish} = kit()
  for (const s of sides) {
    b(0x8d8a84,l*.06,.5,s*w/2,l*.88,1,.1)
    b(0x2b2d30,l*.06,.04,s*(w/2+.055),l*.88,.08,.012)
    rod([-l*.38,1.08,s*w/2],[l/2,1.08,s*w/2],.028,steel,8)
    for (let i=0; i<5; i++) rod([-l*.36+i*l*.215,1,s*w/2],[-l*.36+i*l*.215,1.08,s*w/2],.012)
  }
  b(0x8d8a84,l/2,.5,0,.1,1,w+.1)
  b(0x17181a,l*.06,.012,0,l*.88,.012,w-.1)
  b(0xc9962e,-l*.44,.014,0,.3,.014,w-.1)
  return finish()
}

/** 售票處牆上的大時鐘：黑色鑄鐵框，正面朝 +x，中心在原點。 */
export function wallClock() {
  const {add,b,finish} = kit()
  const ring = (r,tube,c,x) => add(new T.TorusGeometry(r,tube,8,36).rotateY(half),c,x,0,0,'metal')
  ring(.46,.05,0x17181b,.04)
  ring(.37,.018,0x3a3c40,.06)
  add(new T.CircleGeometry(.44,36).rotateY(half),0x202226,.03,0,0)
  for (let i=0; i<8; i++) {
    const a = i*Math.PI/4
    add(new T.SphereGeometry(.07,8,6),0x17181b,.04,Math.cos(a)*.52,Math.sin(a)*.52)
  }
  for (let i=0; i<12; i++) {
    const g = new T.BoxGeometry(.008,i%3?.045:.075,.016)
    g.translate(0,.325,0)
    add(g.rotateX(i*Math.PI/6),0xf1ede2,.05,0,0)
  }
  // 18:35，和這一段的抵達時間一致
  for (const [len,w,a] of [[.2,.026,(18.58%12)/12],[.29,.016,35/60]]) {
    const g = new T.BoxGeometry(.008,len,w)
    g.translate(0,len/2-.02,0)
    add(g.rotateX(-a*Math.PI*2),0xf1ede2,.065,0,0)
  }
  b(0xf1ede2,.07,0,0,.01,.04,.04)
  return finish()
}

/** 紅色排隊圍欄：沿 points 折線拉帶子，每個點一根柱。 */
export function queueRope(points) {
  const {b,add,finish} = kit()
  points.forEach(([x,z],i) => {
    add(new T.CylinderGeometry(.16,.18,.035,18),steel,x,.018,z,'metal')
    add(new T.CylinderGeometry(.027,.027,.92,10),steel,x,.48,z,'metal')
    add(new T.CylinderGeometry(.036,.036,.07,10),black,x,.93,z)
    if (!i) return
    const [px,pz] = points[i-1], g = new T.BoxGeometry(Math.hypot(x-px,z-pz),.05,.006)
    add(g.rotateY(-Math.atan2(z-pz,x-px)),0xb3261f,(x+px)/2,.9,(z+pz)/2)
  })
  return finish()
}

/** 寄物／宅配櫃檯：長 l（x），正面朝 +z，後方堆著行李箱。 */
export function baggageCounter(l = 4.4) {
  const {b,finish} = kit(), rand = random(23)
  b(black,0,.05,0,l-.1,.1,.6)
  b(0xe6e2d9,0,.52,0,l,.86,.68,.025)
  b(0xb5113f,0,.8,.345,l,.1,.012)
  b(0x55585c,0,.975,0,l+.08,.05,.76,.015)
  b(black,-l*.28,1.2,-.05,.46,.32,.03)
  b(0x8d9296,-l*.28,1.02,-.05,.16,.05,.14)
  b(0xb9bdc0,l*.3,1.03,.02,.5,.06,.4,.02,'metal')
  const tones = [0x2b4d6b,0x7d2f3a,0x30343a,0xb59a58,0x5d7a6c]
  for (let i=0; i<7; i++) {
    const x = -l/2+.35+i*(l-.6)/6, h = .5+rand()*.22
    b(tones[Math.floor(rand()*5)],x,.08+h/2,-.72,.38,h,.24,.04)
    for (const s of sides) b(black,x+s*.13,.04,-.72,.05,.08,.18)
    b(black,x,.1+h,-.72,.16,.03,.03)
  }
  return finish()
}
