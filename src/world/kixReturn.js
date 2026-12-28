import * as T from 'three'
import { bystanders, boards, fill, floorFinish, infoScreen, joints, kit, railSign, speckle, text } from './fitout.js'

const navy=0x172944, alloy=0x586677, silver=0x98a9bd, light=0xe8f3ff
const sides=[-1,1]

// Keep local transforms separate for the hall and the gate (260 m apart).
function fittings(group,name) {
  const geo=new T.BoxGeometry(), object=new T.Object3D(), rows=[[],[]]
  function slab(color,x,y,z,w,h,d,angle=0,lit=false) {
    object.position.set(x,y,z)
    object.scale.set(w,h,d)
    object.rotation.z=angle
    object.updateMatrix()
    rows[+lit].push([object.matrix.clone(),color])
  }
  function finish() {
    rows.forEach((row,i)=>{
      const material=i?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial()
      const mesh=new T.InstancedMesh(geo,material,row.length)
      mesh.name=name+(i?'燈光':'結構')
      row.forEach(([matrix,color],index)=>{
        mesh.setMatrixAt(index,matrix)
        mesh.setColorAt(index,new T.Color(color))
      })
      group.add(mesh)
    })
  }
  return {slab,finish}
}

// 依 2025 年現場照片：深灰屋頂、成對三角桁架、桁架間的白色弧形膜面、
// 會反光的米灰地磚、黑底黃字的字母燈柱。兩側牆的碰撞線就是報到櫃台的檯面。
export const departureRoof = x => { const u = Math.min(1, Math.max(0, (x + 20) / 40)); return 8.2 + 4.2 * Math.sin(Math.PI * u ** .8) - 1.6 * u }
export function departureHall(zone) {
  const { group, solid } = zone
  const { slab, lamp, tube, finish: done } = kit(group, '國際出發大廳')
  const signs = boards(group, '出發大廳導引牌')
  const roof = departureRoof
  floorFinish(group, { z: -8, w: 42, d: 42, tile: [7.2, 7.2], color: 0x716a5e, roughness: .22, shine: .2,
    draw: c => { speckle(c, 5000, '#ffffff10', '#00000014'); joints(c, 85.33, 85.33, '#57524a', 1.5) } })

  // 屋頂：深灰板、桁架、白色膜面
  const X = i => -20 + i * 2.5
  for (let i = 0; i < 16; i++) {
    const [x, u] = [X(i), X(i + 1)], [y, v] = [roof(x), roof(u)], rz = Math.atan2(v - y, 2.5)
    slab(i % 2 ? 0x46484c : 0x3f4145, (x + u) / 2, (y + v) / 2 + .15, -8, Math.hypot(2.5, v - y) + .03, .1, 44, { rz })
  }
  const TRUSS = [9, 1, -7, -15, -23]
  for (const z of TRUSS) for (let i = 0; i < 16; i++) {
    const x = X(i), u = X(i + 1), m = (x + u) / 2, low = roof(m) - 1.35
    for (const d of [-.8, .8]) {
      tube(0x9a9c9e, [x, roof(x) - .1, z + d], [u, roof(u) - .1, z + d], .07)
      tube(0x85888a, [x, roof(x) - .1, z + d], [m, low, z], .035)
      tube(0x85888a, [u, roof(u) - .1, z + d], [m, low, z], .035)
    }
    if (i < 15) tube(0xa6a8a9, [m, low, z], [m + 2.5, roof(m + 2.5) - 1.35, z], .1)
  }
  for (const z of TRUSS) for (const s of [-1, 1]) {
    tube(0x9a9c9e, [s * 19.6, 0, z], [s * 17.2, roof(s * 17.2) - 1.2, z], .2)
    tube(0x9a9c9e, [s * 19.6, 3, z], [s * 19.6, roof(s * 19.6), z], .14)
  }
  sails(group, roof)

  // 兩側報到櫃台：檯面貼著原本的牆線，站務與螢幕都在後面
  for (const s of [-1, 1]) {
    slab(0x5a5d61, s * 16.15, .52, -8, .5, 1.04, 33)
    slab(0x9ea0a0, s * 16.1, 1.08, -8, .66, .07, 33)
    slab(0x9c2f5c, s * 15.89, .09, -8, .02, .05, 33)
    slab(0x787a7c, s * 19.9, 2, -8, .2, 4, 33)
    slab(0x4f7f97, s * 17.9, 4.15, -8, .9, .36, 33)
    slab(0x2b2d30, s * 16.9, 3.35, -8, .16, .95, 33)
    for (let k = 0; k < 11; k++) {
      const z = 7 - k * 3
      slab(0x34373b, s * 17.3, .5, z, 1.6, 1, .1)
      slab(0x17191c, s * 16.6, 1.36, z - 1.4, .05, .36, .5)
      const n = k + (s > 0 ? 11 : 0), tone = ['#1f4f9c', '#a02c3c', '#22704c', '#6a4b8f'][Math.floor(n / 3) % 4]
      signs.add((c, w, h) => {
        fill(c, '#0c1220', 0, 0, w, h); fill(c, tone, 0, 0, w, h * .3)
        text(c, n % 4 ? 'Check-in' : 'Bag Drop', w * .06, h * .16, h * .19, '#fff', { max: w * .6 }); text(c, `${s < 0 ? 'C' : 'D'}${k + 1}`, w * .94, h * .16, h * .2, '#ffe14a', { align: 'right' })
        for (let i = 0; i < 3; i++) fill(c, i ? '#9fb4c8' : '#e9d27a', w * .06, h * (.42 + i * .18), w * (.8 - i * .14), h * .08)
      }, s * 16.8, 3.35, z - 1.4, 2.1, .84, { yaw: -s * Math.PI / 2, scale: .55 })
    }
  }
  // 入口側的帷幕牆與夕陽
  lamp(0xf0c9a0, 0, 4, 12.1, 40, 7, .05, { gain: .8 })
  for (let x = -20; x <= 20; x += 2) slab(0x6c7074, x, 4, 12, .12, 8, .14)
  for (const y of [.4, 3, 5.4, 7.6]) slab(0x6c7074, 0, y, 12, 40, .1, .16)

  // 原橫幅的六根柱位，做成大廳裡的燈桿
  for (const z of [-2.18, -6.18, -24.18]) for (const x of [-11.7, 11.7]) {
    solid(x, z, .27, .27, '柱')
    tube(0x8d9092, [x, 0, z], [x, 4.4, z], .1)
    slab(0x9ea1a2, x, 4.45, z, .9, .1, .34)
    lamp(0xfff1d0, x, 4.38, z, .8, .04, .26, { gain: 1.6 })
  }
  // 黑色字母燈柱：立在排隊欄杆的位置上，2.2 公尺以上才放寬
  for (const s of [-1, 1]) {
    slab(0x15171a, s * 2.95, 1.2, -6.05, .3, 2.4, .3)
    slab(0x15171a, s * 2.95, 4, -6.05, 1, 3.2, .3)
    for (const yaw of [0, Math.PI]) signs.add((c, w, h) => {
      fill(c, '#121417', 0, 0, w, h); fill(c, '#ffe500', w * .14, h * .04, w * .72, h * .22)
      text(c, s < 0 ? 'C' : 'D', w / 2, h * .153, h * .19, '#111', { align: 'center' })
      fill(c, '#1b4d86', w * .1, h * .32, w * .8, h * .28); text(c, 'TPE', w / 2, h * .42, h * .09, '#fff', { align: 'center' }); text(c, '19:55', w / 2, h * .53, h * .08, '#ffe14a', { align: 'center' })
      for (let i = 0; i < 5; i++) fill(c, '#6d7f92', w * .14, h * (.66 + i * .06), w * (.7 - i % 2 * .16), h * .022)
    }, s * 2.95, 4, -6.05 + (yaw ? -.16 : .16), .94, 3.1, { yaw, scale: yaw ? .5 : .9 })
  }
  // 導引牌
  const hang = (parts, x, y, z, w, h) => {
    slab(0x101114, x, y, z, w + .1, h + .08, .2)
    for (const d of [-.42, .42]) tube(0x8d9092, [x + d * w, y + h / 2, z], [x + d * w, roof(x + d * w) - 1.2, z], .025)
    signs.add(railSign(parts), x, y, z + .108, w, h)
  }
  hang([{ bg: '#ffe500', main: '国際線出発', sub: '4F International Departures', w: 1.5 }, { main: 'T1　關西國際機場', sub: 'Kansai International Airport' }], 0, 6.7, -2, 10, 1.05)
  hang([{ main: '先刷護照，再託運行李', sub: '荷物を預ける前に税関端末へ　Customs kiosk BEFORE baggage drop', bg: '#d8412a', fg: '#fff', arrow: '↙' }], -6.4, 4.7, -3.2, 6.2, .8)
  hang([{ icon: '税', iconBg: '#00796b', main: '税関　CUSTOMS', sub: '電子退稅　Tax-free export' }], -7.2, 3.15, -6.6, 4.2, .74)
  signs.add(infoScreen('出發　DEPARTURES　國際線', [
    [['19:55', '#fff', .02], ['台北 桃園 TPE', '#ffd24a', .2], ['Gate 22', '#fff', .6], ['報到中', '#7fe3a1', .82]],
    [['20:10', '#fff', .02], ['ソウル ICN', '#ffd24a', .2], ['Gate 11', '#fff', .6], ['On time', '#9fb4c8', .82]],
    [['20:35', '#fff', .02], ['香港 HKG', '#ffd24a', .2], ['Gate 31', '#fff', .6], ['On time', '#9fb4c8', .82]],
    [['21:20', '#fff', .02], ['バンコク BKK', '#ffd24a', .2], ['Gate 26', '#fff', .6], ['On time', '#9fb4c8', .82]]
  ]), 0, 4.6, -8.68, 4.5, 1.7, { scale: 1.1 })
  slab(0x101114, 0, 4.6, -8.8, 4.7, 1.85, .2)
  for (const x of [-2.31, 2.31]) slab(0x2a2d31, x, 1.8, -8.82, .14, 3.6, .14)
  // 安檢入口的整面黑色資訊梁（2.9 公尺以上）
  slab(0x55585c, 0, 4.1, -21.2, 40, 2, .3)
  slab(0x101114, 0, 3.55, -21, 24, .86, .16)
  signs.add(railSign([{ w: 2, icon: '✓', main: '国際線　保安検査場', sub: 'Security Check　出境審查' }, { w: 1.6, main: '19:55 桃園　Gate 22', sub: 'Boarding　往登機門', arrow: '↑' }]), 0, 3.55, -20.91, 14, .8)
  // 風力雕塑
  for (const [x, z, c] of [[-5, -4.6, 0xd8b92a], [-3.8, -5, 0x2f7fb0], [6.2, -3, 0xd8b92a], [7.4, -3.6, 0x2f7fb0], [1.4, -12, 0xd8b92a], [8.8, -12.6, 0x2f7fb0]]) {
    slab(c, x, 7.9, z, 1.1, .02, .5, { ry: x, rz: .35 }); slab(c, x + .5, 7.6, z + .4, .7, .02, .4, { ry: -x, rz: -.3 })
    tube(0xb0b2b3, [x, 8, z], [x + .4, roof(x) - .6, z], .015)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) lamp(0xede8cb, s * (3 + i), .04, -39, .38, .02, 1.45, { gain: .8 })
  signs.finish()
  const back = Math.PI
  const row = []
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) row.push([['stand', 'long', 'phone'][k % 3], s * 17.3, 5.4 - k * 3.1, -s * Math.PI / 2])
  bystanders(group, [...row,
    ['case', -.9, -3.4, back], ['pack', .8, -2.6, back + .1], ['case', 1.4, -4.6, back - .1],
    ['case', 6.6, -.4, 1.4], ['long', 7.4, -.9, 1.8], ['pack', 9.2, -5.6, 1.6], ['case', 10.4, -6.4, 1.5], ['phone', 13.2, -8.4, 1.6], ['case', 14, -11.6, 1.6], ['stand', 13.6, -14.2, 1.5],
    ['case', -10.2, -1, -1.5], ['pack', -13.2, -4, -1.6], ['long', -13.8, -4.8, -1.5], ['case', -14.2, -9.6, -1.6], ['phone', -12.6, -12.6, -1.4], ['stand', -9, -13.4, .4],
    ['pack', -1.4, -16.8, back], ['case', 1.6, -17.6, back], ['long', .4, -15.4, back],
    ['case', -5, 9.6, back], ['long', -3.9, 10, back], ['pack', 5.4, 9.8, back + .3], ['case', 11, 9.4, back - .3]
  ])
  done({ mirror: true })
}

// 白色膜面：桁架之間的弧形寬帶，下緣有投射燈往上打的漸層
function sails(group, roof) {
  const position = [], normal = [], color = [], index = [], nx = 18, nz = 6
  for (const z of [5, -3, -11, -19]) {
    const base = position.length / 3
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const x = -18.5 + i * 35 / nx, v = j / nz * 2 - 1
      position.push(x, roof(x) - .75 - .5 * (1 - v * v), z + v * 2.35)
      normal.push(0, -1, 0)
      const warm = Math.exp(-(((x + 9) / 7) ** 2)), k = .62 + .3 * warm - .1 * v * v + (j % 2 ? .012 : 0)
      color.push(k, k * (.965 - .03 * warm), k * (.9 - .1 * warm))
      if (i < nx && j < nz) { const a = base + i * (nz + 1) + j, b = a + nz + 1; index.push(a, b, a + 1, b, b + 1, a + 1) }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.setIndex(index)
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.name = '天花膜面'
  group.add(mesh)
  // 地板裡的倒影
  const flip = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color().setScalar(.55), vertexColors: true, side: T.DoubleSide, transparent: true }))
  flip.name = '膜面倒影'
  flip.scale.y = -1
  flip.renderOrder = -2
  group.add(flip)
}

export function boardingLounge(group,flight) {
  const {slab,finish}=fittings(group,'回程候機室與夜航客艙')
  // The stock accordion collar is a solid visual slab across the open aisle.
  // Refit only this flight's copy as a lintel with two side jambs.
  const collar=flight.children.find(o=>o.geometry?.type==='BoxGeometry' &&
    o.position.z===-13 && o.scale.x===3.6 && o.scale.y===3.2)
  if(collar) {
    collar.position.y=2.75
    collar.scale.y=.8
    for(const s of sides) slab(0x232933,s*1.6,1.17,-13,.4,2.36,.55)
  }
  for(let j=0;j<50;j++) slab(j%3?0x7b6249:0x6d5640,-7.35+j*.3,.026,2,.296,.01,8)
  for(let j=0;j<13;j++) slab(alloy,0,4.115,-1.9+j*.66,15,.05,.038)
  for(const s of sides) {
    for(let j=0;j<=4;j++) slab(alloy,s*(1.76+j*1.43),2.09,-1.82,.093,4.18,.115)
    for(const y of [.22,1.08,2.86]) slab(alloy,s*4.64,y,-1.82,5.86,.064,.09)
    for(const z of [1.2,3.6]) {
      for(let j=0;j<4;j++) {
        const x=s*(3.41+.79*j)
        slab(0x1b1d21,x,.82,z+.24,.77,.61,.16)
        slab(0x1b1d21,x,.5,z-.02,.77,.13,.66)
        slab(alloy,x,.22,z,.12,.44,.43)
        slab(alloy,x+.35,.65,z,.045,.075,.55)
      }
    }
    slab(navy,s*1.57,1.42,-1.89,.16,2.84,.16)
    for(let i=0;i<5;i++) slab(silver,s*1.6,1.48,-3.5-2*i,.11,2.57,.09)
    for(let i=0;i<44;i++) {
      const z=-5-i*.58
      slab(i%4?0x71caff:0xffc464,s*(5+i%6),.19,z,.12,.12,.12,0,true)
    }
    slab(0x243044,s*10.7,.088,-14,14,.11,24)
    // A curved lining inside the stock bin envelope, with individual hatches.
    for(let row=0;row<8;row++) {
      const z=-15.2-1.75*row
      slab(0x617692,s*1.265,2.51,z,.12,.51,1.72,s*.18)
      slab(0xb5c4d2,s*1.215,2.51,z,.09,.45,1.68,s*.18)
      slab(navy,s*1.18,2.39,z,.08,.051,.32,s*.18)
      slab(0x8195b5,s*1.08,2.793,z,.47,.09,1.73,s*.4)
      slab(0x81cfff,s*.812,2.855,z,.11,.06,1.67,0,true)
      for(const dx of [1.35,2.3]) {
        const x=s*dx
        for(const side of sides) {
          slab(0x283755,x+side*.35,.712,z,.078,.095,.61)
          slab(0x415882,x+side*.292,1.27,z-.12,.097,.31,.22)
        }
        slab(0x263654,x,.96,z-.162,.51,.39,.047)
        slab(0x324d79,x,.96,z-.131,.44,.31,.027)
        slab(silver,x,1.086,z-.11,.128,.033,.019)
      }
    }
  }
  // One instanced liner per rectangular opening, 1 cm inside the wall.
  const frame=new T.Shape()
  frame.moveTo(-.51,-.29)
  frame.lineTo(.51,-.29)
  frame.lineTo(.51,.29)
  frame.lineTo(-.51,.29)
  frame.closePath()
  const opening=new T.Path()
  opening.absellipse(0,0,.213,.244,0,Math.PI*2,true)
  frame.holes.push(opening)
  const windows=new T.InstancedMesh(new T.ShapeGeometry(frame,6),
    new T.MeshStandardMaterial({color:0xc3cdd9,roughness:.82}),20)
  windows.name='客艙舷窗內襯'
  for(let i=0;i<20;i++) {
    const s=i<10?-1:1
    windows.setMatrixAt(i,new T.Matrix4().makeRotationY(-s*Math.PI/2)
      .setPosition(s*3.18,1.5,-14-(i%10)*1.6))
  }
  group.add(windows)
  const signs=boards(group,'登機門標示')
  const gateNo=(c,w,h)=>{fill(c,'#141517',0,0,w,h);text(c,'22',w/2,h*.54,h*.78,'#ffe500',{align:'center'})}
  slab(0x141517,4.99,2.75,-1.67,1.5,1.2,.17)
  signs.add(gateNo,4.99,2.75,-1.575,1.4,1.1)
  slab(0x141517,-4.91,2.5,-1.67,2.7,1.2,.12)
  signs.add(infoScreen('搭乘　BOARDING',[[['19:55','#fff',.05],['台北 桃園','#ffd24a',.4]],[['Gate 22','#fff',.05],['登機中','#7fe3a1',.4]]]),-4.91,2.5,-1.6,2.56,1.08)
  signs.finish()
  const back=Math.PI
  bystanders(group,[['sit',3.4,1.12,back],['sit',5,1.12,back],['sit',-4.2,1.12,back],['sit',-5.8,3.52,back],['sit',-3.4,3.52,back],['sit',5.8,3.52,back],
    ['case',-.9,-.2,back],['pack',.9,.9,back],['long',1.3,2.7,back],['stand',6.8,-1,back]])
  finish()
}
