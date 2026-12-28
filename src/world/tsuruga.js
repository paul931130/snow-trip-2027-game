import * as T from 'three'
import { sign } from './landmarks.js'
import { kit, boards, bystanders, floorFinish, railSign, infoScreen, joints, speckle, fill, text } from './fitout.js'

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
    if(index===1 && i>=0) {
      // 海鮮丼 at the interactive brunch counter.
      for(const z of [.09,.62]) {
        const y=1.29-.13*z
        oval(0x621b11,x,y,z,.49,.26,.49)
        oval(cream,x,y+.075,z,.46,.18,.46)
        for(let k=-1;k<=1;k++)
          block([0xbe2b24,0xeb8041,0xd4ae4d][k+1],x+k*.106,y+.161,z,.11,.064,.28,.07,-.33,-.04)
        oval(0x539344,x+.112,y+.2,z+.116,.076,.071,.07)
      }
    } else if(index===2 || index===1) {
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

// 依 2024、2026 年現場照片：低拱白天花、深胡桃木弧形梁、兩段式石材柱、
// 橫貫整個大廳的黑色資訊梁，以及地上的轉乘色帶。柱、車廂與改札的碰撞範圍不變。
const walnut = 0x4a3427, slot = 0x17171a, granite = 0x2a2c30, seam = 0x74716c, panelWhite = 0xcdd2cd
export function tsurugaHall(zone) {
  const { group, solid } = zone
  const { slab, lamp, tube, finish } = kit(group, '敦賀轉乘大廳')
  const signs = boards(group, '敦賀導引牌')
  const arch = x => 6.45 - x * x * .0092

  floorFinish(group, { z: -12, w: 38, d: 48, tile: [4.8, 4.8], color: 0x4b4641, roughness: .4, shine: .13,
    draw: c => { speckle(c, 5000, '#ffffff09', '#00000014', 1.4); joints(c, 128, 64, '#2f2b28', 2, 64) } })
  // 右側是通往新幹線側的淺色走道
  floorFinish(group, { x: 10.6, z: -12, w: 6.4, d: 48, tile: [4.8, 4.8], color: 0x8d8475, roughness: .42, y: .006,
    draw: c => { speckle(c, 5000, '#ffffff16', '#00000016'); joints(c, 256, 85, '#6b6458', 2) } })

  for (let z = 8; z >= -32; z -= 4) {
    for (const s of [-1, 1]) {
      solid(s * 14.42, z, 1.38, .53, '柱')
      slab(granite, s * 14.42, 1, z, 1.35, 2, .5)
      slab(0x8b8f93, s * 14.42, .09, z, 1.38, .18, .53, { kind: 'gloss' })
      slab(seam, s * 14.42, 3.4, z, 1.35, 2.8, .48)
      for (let j = 0; j < 6; j++) slab(0x4d4b48, s * 14.42, 2.03 + j * .5, z, 1.36, .018, .49)
      lamp(0xffe2b0, s * 13.735, 4.2, z, .012, .5, .22, { gain: .9 })
    }
    // 梁分七段折線，下緣有黑色凹槽與成對筒燈
    for (let i = 0; i < 7; i++) {
      const a = -15 + i * 30 / 7, b = a + 30 / 7, ya = arch(a), yb = arch(b), rz = Math.atan2(yb - ya, b - a), len = Math.hypot(b - a, yb - ya)
      const x = (a + b) / 2, y = (ya + yb) / 2
      slab(i % 2 ? walnut : 0x523a2b, x, y - .2, z, len - .015, .4, .46, { rz })
      slab(slot, x, y - .43, z, len, .07, .26, { rz })
      if (z > -32) slab(panelWhite, x, y + .06, z - 2, len + .01, .1, 4, { rz })
      if (i % 2) for (const d of [-.2, .2]) lamp(0xfff0d2, x + d, y - .475, z, .2, .03, .2, { gain: 2.2 })
    }
  }
  // 左側整面窗（下午四點的陰天光），右側白牆與站務室
  slab(0x9da3a6, -15.2, 5.1, -12, .16, 2.2, 40)
  lamp(0xb9c6cf, -15.24, 2.5, -12, .05, 3.6, 40, { gain: .92 })
  for (let z = 8; z >= -32; z -= 1.333) slab(0x8f9394, -15.12, 2.5, z, .16, 3.7, .09)
  for (const y of [.35, 3.05, 4.1]) slab(0x8f9394, -15.12, y, -12, .18, y < 1 ? .7 : .09, 40)
  slab(0xa7a59f, 15.12, 3, -12, .14, 6, 40)
  slab(granite, 15.065, 1, -12, .05, 2, 40)
  slab(0x111215, 15, 2.55, -12, .08, .42, 40)
  for (let z = 6; z > -32; z -= 4) {
    slab(0x6d6b66, 15.03, 3.4, z, .02, 5.2, .02)
    lamp(0xe9e4d2, 15.02, 1.55, z - 2, .02, 1, 1.7, { gain: .62 })
  }
  // 盡頭：黑色石牆與紅磚格柵
  slab(granite, 0, 3.4, -32.22, 30, 6.8, .2)
  signs.add((c, w, h) => {
    fill(c, '#241012', 0, 0, w, h)
    for (let row = 0; row < 14; row++) for (let i = -1; i < 26; i++) fill(c, (i + row) % 3 ? '#74352b' : '#5f2a24', (i + row % 2 * .5) * w / 26, (row + .2) * h / 14, w / 26 * .55, h / 14 * .55)
  }, 3.4, 1.65, -32.10, 11, 3, { scale: .5 })
  for (let x = -12; x <= 12; x += 6) lamp(0xffdca4, x, 4.9, -32.09, 1.1, .5, .02, { gain: .32 })
  slab(0xa7a59f, 0, 3.4, 8.2, 30, 6.8, .2)

  // 「1F 特急月台」：雷鳥號停在玻璃隔間後面，範圍等於原本的車廂碰撞體
  for (const x of [-11.62, -8.38]) {
    slab(0x25282c, x, .3, -21.5, .07, .6, 20.2)
    slab(0x25282c, x, 3.5, -21.5, .09, .2, 20.2)
    slab(seam, x, 4.8, -21.5, .1, 2.45, 20.2)
    for (let z = -11.45; z >= -31.6; z -= 2.52) slab(0x25282c, x, 1.8, z, .09, 3.6, .09)
  }
  slab(seam, -10, 4.8, -11.42, 3.3, 2.45, .1)
  slab(0x25282c, -10, 3.5, -11.42, 3.3, .2, .12)
  for (const x of [-11.6, -10, -8.4]) slab(0x25282c, x, 1.8, -11.42, .09, 3.6, .1)
  slab(0x25282c, -10, .3, -11.42, 3.3, .6, .08)

  // 上到 3F 的樓板開口：手扶梯從這裡下來
  slab(0xb4b2ac, 5, 4.98, 3.75, 3.3, 2.4, 8.4)
  slab(0x26282c, 5, 3.76, 3.75, 3.34, .1, 8.44)
  slab(granite, 5, 1.85, -.19, 2.44, 3.7, .06)
  for (const y of [.95, 1.9, 2.85]) slab(0x44474c, 5, y, -.15, 2.4, .012, .03)

  // 原橫幅的兩根立柱位置不動，改成細的導引燈柱
  for (const x of [-11.7, 11.7]) {
    solid(x, -.18, .27, .27, '柱')
    slab(0x2b2d31, x, 1.25, -.18, .24, 2.5, .24)
    signs.add(railSign([{ main: x < 0 ? '1F' : '3F' }]), x, 1.95, -.05, .22, .3, { scale: 2 })
  }
  // 三道黑色資訊梁
  const beam = (z, x, w, y, h) => {
    slab(0x101114, x, y, z, w, h, .34)
    for (let u = x - w / 2 + 1; u < x + w / 2; u += 3.4) tube(0x8f9294, [u, y + h / 2, z], [u, arch(u) - .4, z], .035)
  }
  beam(-1.4, -2.2, 9.2, 3.72, .82)
  signs.add(railSign([
    { w: 3.1, icon: '特', main: '在来線特急のりかえ', sub: 'Limited Express Transfer　特急轉乘' },
    { w: 1.7, bg: '#f4e500', main: '東口・西口', sub: 'Exit　一般出口', arrow: '→' }
  ]), -2.2, 3.72, -1.22, 9, .74)
  beam(-9.6, .9, 12.6, 3.62, .9)
  signs.add(railSign([
    { w: 3, icon: '特', main: '特急 サンダーバード', sub: 'THUNDERBIRD for Osaka　大阪方面', arrow: '←' },
    { w: 1.9, bg: '#f4e500', main: '東口・西口', sub: 'East・West Exit', arrow: '→' }
  ]), .9, 3.62, -9.42, 12.4, .82)
  beam(-16.9, 3.3, 23.2, 3.45, 1.06)
  signs.add(infoScreen('特急・新快速　大阪・名古屋方面', [
    [['サンダーバード', '#ffd24a', .02], ['大 阪', '#ffffff', .52], ['1F のりば', '#8fe3ff', .74]],
    [['しらさぎ', '#ff9f43', .02], ['名古屋', '#ffffff', .52], ['1F のりば', '#8fe3ff', .74]]
  ]), -.2, 3.45, -16.72, 3.7, .92)
  signs.add(railSign([{ icon: '特', main: 'サンダーバード　のりかえ口', sub: '2F 乗換改札 → 1F 特急ホーム' }]), -5, 3.45, -16.72, 5.6, .86)
  signs.add(railSign([{ bg: '#f4e500', main: '東口・西口', sub: 'East・West Exit　一般出口', arrow: '↑' }]), 5, 3.45, -16.72, 4.6, .86)
  signs.add((c, w, h) => { fill(c, '#f6f5ef', 0, 0, w, h); c.strokeStyle = '#222'; c.lineWidth = h * .05; c.beginPath(); c.arc(w / 2, h / 2, h * .4, 0, 7); c.moveTo(w / 2, h * .24); c.lineTo(w / 2, h / 2); c.lineTo(w * .68, h * .6); c.stroke() }, 2.3, 3.45, -16.72, .8, .8)
  signs.add(railSign([{ main: '1F　特急のりば', sub: 'Limited Express Platforms' }]), -10, 3.1, -11.34, 3, .56)
  signs.add(railSign([{ main: '3F　新幹線', sub: 'Shinkansen 11–14', arrow: '↑' }]), 5, 4.6, 8.0, 3, .6, { yaw: Math.PI })
  // 手扶梯背板的構內圖與觀光海報（自製圖樣）
  signs.add((c, w, h) => {
    fill(c, '#e9e6dc', 0, 0, w, h); fill(c, '#1f2a37', 0, 0, w, h * .13)
    text(c, '敦賀駅　構内のご案内', w * .06, h * .068, h * .07, '#fff', { max: w * .88 })
    for (const [i, [label, tone]] of [['3F 新幹線ホーム 11–14', '#cfdcf2'], ['2F 乗換コンコース', '#f3e3a5'], ['1F 特急ホーム', '#cfe6d2']].entries()) {
      fill(c, tone, w * .07, h * (.2 + i * .25), w * .86, h * .2)
      text(c, label, w * .1, h * (.3 + i * .25), h * .062, '#222', { max: w * .8 })
    }
  }, 5, 2, -.13, 1.7, 1.5)
  for (const [i, tone] of ['#7a9bb0', '#a4573f', '#50708a', '#8d8a5a', '#5a6f52'].entries()) signs.add((c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#e8e3d2'); sky.addColorStop(1, tone)
    c.fillStyle = sky; c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffffff66'; c.beginPath(); c.moveTo(0, h * .7); c.lineTo(w * .35, h * .42); c.lineTo(w * .6, h * .62); c.lineTo(w, h * .36); c.lineTo(w, h); c.lineTo(0, h); c.fill()
    text(c, ['若狭湾', '港まち', '冬の味覚', '松原', '越前'][i], w / 2, h * .16, h * .13, '#24303a', { align: 'center' })
  }, 14.95, 1.55, 4 - i * 8, 1.5, .95, { yaw: -Math.PI / 2 })
  signs.add(railSign([{ icon: 'i', main: 'お手洗', sub: 'Restrooms' }]), -4.6, 2.7, -31.9, 1.7, .4)

  // 地面色帶：藍色往雷鳥號，黃色往一般出口
  const route = (color, ink, label, sub) => (c, w, h) => {
    fill(c, color, 0, 0, w, h)
    c.fillStyle = ink; c.beginPath(); c.moveTo(w / 2, h * .04); c.lineTo(w * .78, h * .16); c.lineTo(w * .59, h * .16); c.lineTo(w * .59, h * .25); c.lineTo(w * .41, h * .25); c.lineTo(w * .41, h * .16); c.lineTo(w * .22, h * .16); c.fill()
    const n = label.length
    for (let i = 0; i < n; i++) text(c, label[i], w * .5, h * (.33 + i * .52 / n), Math.min(w * .5, h * .5 / n), ink, { align: 'center' })
    text(c, sub, w / 2, h * .93, w * .13, ink, { align: 'center', max: w * .9 })
  }
  const flat = (draw, x, z, w, d, yaw) => signs.add(draw, x, .013, z, w, d, { pitch: -Math.PI / 2, yaw })
  flat(route('#1f5fd0', '#fff', 'サンダーバード', 'THUNDERBIRD'), -1.9, -6.2, 1.5, 6.6, .3)
  flat(route('#1f5fd0', '#fff', '特急のりかえ', 'LIMITED EXPRESS'), -3.75, -12.8, 1.5, 5.2, .06)
  flat(route('#f0c61c', '#1a1a1a', '東口西口', 'EXIT'), 2.35, -8.4, 1.3, 4.4, -.42)
  signs.finish()

  const back = Math.PI
  bystanders(group, [
    ['case', -3.2, -8.4, back + .2], ['pack', -4.4, -10.2, back], ['stand', -5.1, -10.5, back + .3], ['case', -3.4, -12.6, back - .1],
    ['phone', -6.6, -13.4, back + .9], ['long', -6.1, -14, back - .4], ['stand', .7, -14.6, .3], ['case', 7.6, -12.6, back - .4], ['pack', 8.5, -10.6, back + .3],
    ['phone', 12.6, -3.2, -1.4], ['long', 12.7, -6.2, -1.7], ['stand', -12.7, -4.4, 1.7], ['phone', -12.6, -7.6, 1.2],
    ['pack', 1.6, -24.6, back], ['case', -1.4, -27, .4], ['long', 7.4, -25.6, back + .5], ['stand', 10.4, -21.4, -.4]
  ])
  finish({ mirror: true })
}

// 18:09 的 JR 大阪站：灰白格柵天花、米色石灰岩柱、黑色資訊梁、花崗岩斜拼地磚。
const lime = 0x8f7f63, black = 0x101114
export function osakaGateHall(zone) {
  const { group, solid } = zone
  const { slab, lamp, tube, finish } = kit(group, '大阪站出口大廳')
  const signs = boards(group, '大阪站導引牌')
  floorFinish(group, { z: -10, w: 38, d: 44, tile: [6, 6], color: 0x716f68, roughness: .32, shine: .14,
    draw: c => {
      speckle(c, 9000, '#ffffff24', '#0000002e')
      c.strokeStyle = '#45443f'; c.lineWidth = 2
      for (let i = -512; i <= 1024; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i, 512); c.lineTo(i + 512, 0); c.stroke() }
      c.fillStyle = '#1c1d1f'
      for (const [x, y] of [[128, 128], [384, 384]]) { c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 24, y); c.lineTo(x, y + 24); c.lineTo(x - 24, y); c.fill() }
    } })
  // 改札前後的石柱：貼牆，沿用原本的柱位
  for (let z = 8; z >= -16; z -= 4) for (const s of [-1, 1]) {
    solid(s * 14, z, .5, .5, '柱')
    slab(lime, s * 14.5, 2.4, z, 1.5, 4.8, .5)
    slab(0x2b2825, s * 14.5, .17, z, 1.56, .34, .54)
    for (let y = .9; y < 4.6; y += .75) slab(0x72654e, s * 14.5, y, z, 1.51, .014, .51)
  }
  for (const s of [-1, 1]) {
    slab(0x7d7566, s * 15.16, 2.4, -4, .12, 4.8, 24)
    for (let z = 6; z > -16; z -= 4) {
      slab(black, s * 15.07, 1.75, z, .05, 1.7, 2.5)
      signs.add((c, w, h) => {
        const tone = ['#c9d9e6', '#efe2bd', '#d9c7c2'][Math.abs(z) / 2 % 3 | 0]
        fill(c, tone, 0, 0, w, h); fill(c, '#ffffffaa', w * .08, h * .62, w * .84, h * .3)
        text(c, z % 8 ? '冬の関西めぐり' : '駅ナカ ごちそう便り', w / 2, h * .3, h * .15, '#26313d', { align: 'center', max: w * .86 })
        text(c, z % 8 ? 'KANSAI WINTER' : 'EKI GOURMET', w / 2, h * .76, h * .1, '#26313d', { align: 'center' })
      }, s * 15.03, 1.75, z, 2.35, 1.55, { yaw: -s * Math.PI / 2, scale: .7 })
    }
  }
  // 天花：細鋁格柵、兩道長燈槽、筒燈
  slab(0x6d6f70, 0, 5, -4, 30.4, .1, 24.4)
  for (let i = -50; i <= 50; i++) slab(0x9b9d9d, i * .3, 4.9, -4, .17, .08, 24.2)
  for (const x of [-9.6, -3.4, 3.4, 9.6]) lamp(0xf7f6ee, x, 4.84, -4, .32, .05, 22.8, { gain: 1.5 })
  for (let z = 6; z > -15; z -= 5) for (const x of [-12.6, -6.4, 6.4, 12.6]) lamp(0xfff0cf, x, 4.85, z, .34, .04, .34, { gain: 1.8 })
  slab(0x7d7566, 0, 2.5, 8.2, 30, 5, .2)
  // 改札上方黑色資訊梁
  slab(0x8d8a82, 0, 4.55, -11.7, 30, .8, .5)
  slab(black, 0, 3.62, -11.6, 29.2, 1.12, .44)
  signs.add(railSign([{ main: '中央口', sub: 'Central Gate　중앙 게이트　中央口' }]), 0, 3.62, -11.37, 3.5, .98)
  const departures = (title, rows) => infoScreen(title, rows, { band: '#7a1f1f' })
  signs.add(departures('大阪環状線　天王寺方面', [[['18:14', '#fff', .03], ['普通', '#ffb347', .3], ['環 状', '#fff', .6]], [['18:20', '#fff', .03], ['快速', '#ff6a5a', .3], ['関西空港', '#fff', .6]]]), -4.3, 3.62, -11.37, 4.2, .98)
  signs.add(infoScreen('京都・新大阪方面', [[['18:15', '#fff', .03], ['新快速', '#ffd24a', .3], ['米 原', '#fff', .6]], [['18:18', '#fff', .03], ['普通', '#7fd4ff', .3], ['高 槻', '#fff', .6]]]), 4.6, 3.62, -11.37, 4.2, .98)
  signs.add(railSign([{ bg: '#f4e500', main: '中央南口', sub: 'South Central Exit', arrow: '←' }]), -9.4, 3.62, -11.37, 4.4, .86)
  signs.add(railSign([{ bg: '#f4e500', main: '中央北口', sub: 'North Central Exit', arrow: '→' }]), 9.8, 3.62, -11.37, 4.4, .86)
  // 往前的導引牌（原本橫幅的位置與立柱）
  for (const x of [-11.7, 11.7]) { solid(x, -6.18, .27, .27, '柱'); slab(0x2b2d31, x, 1.25, -6.18, .24, 2.5, .24) }
  slab(black, 0, 3.75, -6.1, 8.8, .74, .2)
  for (const x of [-3.6, 3.6]) tube(0x8f9294, [x, 4.1, -6.1], [x, 4.9, -6.1], .03)
  signs.add(railSign([{ w: 1.6, main: '大阪　OSAKA', sub: '18:09 到著' }, { w: 2.2, bg: '#f4e500', main: '出口', sub: 'Exit　往前刷卡出站', arrow: '↑' }]), 0, 3.75, -5.99, 8.6, .66)
  // 地上的 IC 專用貼紙
  for (const [x, z] of [[-.62, -8.2], [.75, -8.9]]) signs.add((c, w, h) => {
    fill(c, '#5aa9e0', 0, 0, w, h); fill(c, '#eef6fb', w * .06, h * .05, w * .88, h * .9)
    text(c, 'IC', w / 2, h * .36, h * .36, '#d5342f', { align: 'center' }); text(c, 'IC専用', w / 2, h * .72, h * .19, '#1c3d6b', { align: 'center' })
  }, x, .021, z, .85, .95, { pitch: -Math.PI / 2 })
  // 站外夜景：車站大樓的玻璃帷幕（可行走範圍外）
  slab(0x34363a, 0, 6.4, -22.6, 36, .2, 13.4)
  slab(0x55534e, 0, 5.9, -16.1, 36, 1.8, .2)
  for (const s of [-1, 1]) {
    slab(0x4b4841, s * 15.3, 3.2, -22.6, .2, 6.4, 13.4)
    for (let z = -17.6; z > -28; z -= 3.4) lamp(0xffe3b3, s * 15.17, 2.1, z, .04, 2.1, 2.5, { gain: .42 })
  }
  for (const x of [-10, -3.4, 3.4, 10]) lamp(0xfff2d8, x, 6.27, -22.6, .3, .05, 11, { gain: 1.2 })
  slab(0x131824, 0, 4.5, -29.4, 36, 9, .2)
  for (let i = 0; i < 22; i++) for (let j = 0; j < 6; j++) if ((i * 5 + j * 3) % 7 < 4)
    lamp([0xffd79a, 0xcfdcec, 0xffc877][(i + j) % 3], -16.8 + i * 1.6, 1 + j * 1.45, -29.25, 1.4, 1.2, .05, { gain: .3 + (i * j) % 4 * .14 })
  signs.finish()
  const back = Math.PI
  bystanders(group, [
    ['case', -2.3, -7.2, back], ['pack', -3.2, -8.6, back + .1], ['long', 2.4, -7.4, back - .1], ['stand', 3.5, -4.4, back + .2], ['phone', -5.2, -4, back - .5],
    ['phone', -12.4, -1.8, 1.4], ['long', 12.4, -3.6, -1.5], ['case', 12.5, -8.6, -1.2], ['stand', -9.6, -9.6, back],
    ['pack', -2.6, -15.2, .1], ['case', 2.7, -15.6, back], ['long', -4.8, -18.6, back + .4], ['stand', 5, -14.8, -.2], ['phone', -8.7, -19.4, .5], ['pack', 3.2, -20.4, back]
  ])
  finish({ mirror: true })
}
