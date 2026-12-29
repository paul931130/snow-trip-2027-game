import * as T from 'three'
import { bake, bystanders, boards, fill, floorFinish, infoScreen, joints, kit, railSign, speckle, text } from './fitout.js'
import { sign } from './landmarks.js'

const navy=0x122840, graphite=0x3c4956, alloy=0x9dabb8, ivory=0xebe5d9
const steel=0x677381, brass=0xdfac58, mint=0x73dfc9
const sides=[-1,1]

// A pair of batches for each local frame. Fixtures stay in the owning zone,
// separate from live status boards, the moving belt and interactive meshes.
function fixtures(group) {
  const part=new T.Object3D(), rows=[[],[]]
  function panel(color,x,y,z,w,h,d,angle=0,lit=false) {
    part.position.set(x,y,z)
    part.rotation.z=angle
    part.scale.set(w,h,d)
    part.updateMatrix()
    rows[Number(lit)].push([part.matrix.clone(),new T.Color(color)])
  }
  function light(c,x,y,z,w,h,d) { panel(c,x,y,z,w,h,d,0,true) }
  function beam(c,x,y,x2,y2,z,width,depth) {
    panel(c,(x+x2)/2,(y+y2)/2,z,Math.hypot(x2-x,y2-y),width,depth,Math.atan2(y2-y,x2-x))
  }
  function finish() {
    const geo=new T.BoxGeometry()
    rows.forEach((row,n)=>{
      if(!row.length) return
      const material=n?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.63})
      const batch=new T.InstancedMesh(geo,material,row.length)
      batch.name=n?'照明與螢幕':'航廈構件'
      row.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix); batch.setColorAt(i,color)})
      group.add(batch)
    })
  }
  return {panel,beam,light,finish}
}

// 依 2014、2022 年現場照片：斜面白色百葉天花（弧形遮光板與天窗光縫）、
// 內傾的白色板牆與斜柱、懸挑白色量體、會映出倒影的深灰花崗岩地板。
export function departureHall(zone, upper, edge) {
  const { group } = zone
  // 機艙用的雲海會穿過透明地板，這一區不需要
  group.getObjectByName('backdrop-flight-day')?.removeFromParent()
  const { slab, lamp, bar, tube, finish } = kit(group, '桃園出境大廳')
  const signs = boards(group, '桃園導引牌')
  const ceil = x => 6.4 + (x + 14) * .14
  const white = 0xb6b8b6, shade = 0x9a9c9b
  floorFinish(group, { z: -10, w: 38, d: 50, tile: [4.8, 4.8], color: 0x45474a, roughness: .2, shine: .24,
    draw: c => { speckle(c, 14000, '#ffffff1c', '#00000030', 1.8); joints(c, 170.6, 128, '#313336', 1.5) } })

  // 門外雨庇
  for (let x = -14; x <= 14; x += 2) lamp(0xfff4dc, x, 5.03, 4.4, .16, .04, 5.4, { gain: 1 })
  slab(0x7d8081, 0, 5.2, 7.95, 30, .5, .12)
  slab(white, 0, 6.6, .95, 30, 3.3, .2)
  for (let y = 5.3; y < 8; y += .45) slab(shade, 0, y, 1.06, 30, .02, .02)
  for (const s of [-1, 1]) signs.add((c, w, h) => { fill(c, '#17478f', 0, 0, w, h); text(c, s < 0 ? '出境 Departures' : '航空公司 Airlines', w / 2, h * .54, h * .46, '#fff', { align: 'center', max: w * .9 }) }, s * 6.6, 3.9, 1.14, 4.2, .6)

  // 天花：縱向白梁之間排弧形遮光板，板間漏出天光
  const cells = [], STEP = 2.33
  for (let i = 0; i <= 12; i++) {
    const x = -14 + i * STEP
    slab(0xc2c4c2, x, ceil(x) - .12, -15, .16, .5, 32.4)
  }
  for (let i = 0; i < 12; i++) for (let k = 0; k < 20; k++) {
    const x = -14 + (i + .5) * STEP, z = .4 - k * 1.6
    cells.push([x, ceil(x), z])
    lamp(0xf4f8fb, x, ceil(x) + .42, z - .65, STEP - .16, .03, .4, { gain: 1.1 })
  }
  slab(0xd8dbda, 0, ceil(0) + .72, -15, 28.6, .08, 32.4, { rz: Math.atan(.14) })
  baffles(group, cells, STEP)
  // 左側：白色板牆、內傾斜柱與通往報到櫃台的開口；右側：斜框玻璃牆
  slab(white, -14.1, 6.1, -15, .24, 3.4, 32)
  for (let y = 4.5; y < 7.7; y += .36) slab(shade, -13.97, y, -15, .02, .02, 32)
  slab(white, 14.1, 9.1, -15, .24, 2.6, 32)
  for (let k = 0; k < 7; k++) {
    const z = -1 - k * 5
    bar(white, [-14.05, 0, z], [-13.1, 4.5, z], .34, 1.1)
    for (let j = 1; j < 9; j++) slab(shade, -13.86 + j * .105, j * .5, z, .35, .015, 1.11)
    slab(white, -14.15, 2.2, z - 1.4, .2, 4.4, 1.8)
    if (k < 6) {
      lamp(0xf0b868, -16.1, 2.7, z - 3.4, .03, .6, 3, { gain: .8 })
      slab(0x51361f, -15.6, .55, z - 3.4, .8, 1.1, 2.6)
      slab(white, -14.1, 3.95, z - 3.4, .22, .95, 3.4)
      signs.add((c, w, h) => { fill(c, '#1f2fb8', 0, 0, w, h); text(c, String(k + 5), w / 2, h * .54, h * .74, '#fff', { align: 'center' }) }, -13.96, 3.9, z - 3.4, .8, .6, { yaw: Math.PI / 2 })
      slab(white, -11, 5.7, z - 3.4, 6.2, 1.1, 1.3)
      slab(shade, -11, 5.5, z - 2.745, 6.2, .02, .01)
      for (const x of [-13, -11.5, -10, -8.6]) slab(shade, x, 5.7, z - 2.745, .015, 1.1, .01)
      slab(0x2b2d2f, -11, 5.13, z - 3.4, 6, .05, .3)
    }
    bar(0xa6a9aa, [14.15, 0, z], [13.2, 7.8, z], .2, .45)
  }
  slab(0x2a211a, -16.6, 2.3, -15, .1, 4.6, 33)
  slab(0x3a3128, -15.4, 4.5, -15, 2.6, .1, 33)
  lamp(0xc3d3df, 14.32, 4, -15, .04, 7.6, 32, { gain: .8 })
  for (let y = .8; y < 8; y += 1.15) slab(0x7f8587, 14.16, y, -15, .12, .07, 32)
  for (let z = 1; z > -31; z -= 1.66) slab(0x7f8587, 14.16, 4, z, .1, 7.8, .06)
  // 1 樓盡頭：3 樓樓板下的牆；手扶梯從中間穿上去
  for (const s of [-1, 1]) {
    slab(white, s * 7.7, 1.75, edge - .02, 12.7, 3.5, .16)
    slab(shade, s * 7.7, 3.05, edge + .08, 12.7, .03, .02)
    for (const [i, x] of [3.4, 7.2, 11].entries()) {
      slab(0x23272c, s * x, 1.35, edge + .08, 3.2, 2.3, .04)
      signs.add(infoScreen(['旅客服務', '外幣兌換', '旅行平安保險'][i], [[[['Information', 'Currency Exchange', 'Insurance'][i], '#fff', .06]]], { band: '#17478f' }), s * x, 1.5, edge + .12, 2.9, 1.5, { scale: .7 })
    }
  }
  slab(white, 0, 9, edge - 1.4, 29, 3.2, .2)
  securityFloor(upper, edge)

  // 報到島：白色量體壓在行李櫃台上方
  for (const s of [-1, 1]) {
    const x = s * 7
    slab(white, x, 4.35, -13.8, 6.4, 1.1, 1.8)
    slab(0x2b2d2f, x, 3.78, -13.8, 6.3, .06, 1.6)
    lamp(0xffefd0, x, 3.74, -13.3, 5.6, .03, .22, { gain: 1.5 })
    signs.add(infoScreen(s < 0 ? '關西 KIX　14:40　報到中' : '其他航班　Check-in', [[[s < 0 ? '櫃台' : '東京 NRT', '#fff', .04], [s < 0 ? '以當日看板為準' : '15:05', '#ffd24a', .4]]], { band: '#1f2fb8' }), x, 4.35, -12.88, 3.6, .84)
  }
  // 航班看板：深色直立螢幕併排
  slab(0x14171b, 0, 5, -8.6, 5.3, 1.6, .2)
  for (const x of [-2.2, 2.2]) tube(0x8f9394, [x, 5.7, -8.6], [x, ceil(x) - .2, -8.6], .04)
  signs.add(infoScreen('出境航班　DEPARTURES　第一航廈', [
    [['14:40', '#fff', .02], ['大阪關西 KIX', '#ffd24a', .18], ['報到中', '#7fe3a1', .62], ['T1', '#fff', .88]],
    [['15:05', '#fff', .02], ['東京成田 NRT', '#ffd24a', .18], ['On time', '#9fb4c8', .62], ['T1', '#fff', .88]],
    [['15:20', '#fff', .02], ['曼谷 BKK', '#ffd24a', .18], ['On time', '#9fb4c8', .62], ['T1', '#fff', .88]],
    [['櫃檯・登機門：以當日看板為準', '#c9d3dd', .02]]
  ], { band: '#1f2fb8' }), 0, 5, -8.49, 5.1, 1.44, { scale: 1.2 })
  slab(0x14171b, 0, 3.7, -16.4, 8.6, .86, .16)
  for (const x of [-3.6, 3.6]) tube(0x8f9394, [x, 4.1, -16.4], [x, ceil(x) - .2, -16.4], .04)
  signs.add(railSign([{ w: .8, bg: '#ffd400', main: '3F', sub: '', arrow: '↑' }, { w: 2.2, bg: '#17478f', fg: '#fff', main: '出境安檢・證照查驗', sub: 'Security & Passport Control' }]), 0, 3.7, -16.31, 8.4, .76)
  signs.finish()
  const back = Math.PI
  bystanders(group, [
    ['case', -3.2, 4.6, back], ['long', 3.4, 5.4, back + .3], ['pack', 8.2, 8.4, .4], ['case', 9.4, 9, -.5],
    ['case', -7.5, -8.8, back], ['pack', -6.6, -9.9, back], ['case', -8.1, -10.3, back + .1], ['long', 6.4, -10.6, back], ['case', 7.6, -9.2, back], ['stand', 8.4, -10.2, back],
    ['phone', 12.6, -4.4, -1.4], ['long', 12.4, -7, -1.7], ['case', 12.7, -12.6, -1.5], ['stand', -12, -5.8, 1.4], ['phone', -12.4, -17, 1.6],
    ['pack', -3.4, -20.6, 1.2], ['stand', 4.2, -22.4, back + .2], ['case', 9.6, -25.4, -1.2], ['long', -8.8, -26.8, back],
    ['stand', -15.4, -7.4, 1.5], ['long', -15.4, -12.6, 1.5], ['stand', -15.4, -17.6, 1.5]
  ])
  finish({ mirror: true })
}

/** 3 樓：平天花、白牆，安檢線前面排隊的人。 */
function securityFloor(upper, edge) {
  const { group } = upper, to = -44, mid = (edge + to) / 2, depth = edge - to
  const { slab, lamp, finish } = kit(group, '桃園 3 樓安檢')
  const signs = boards(group, '桃園 3 樓導引牌')
  const white = 0xb6b8b6, shade = 0x9a9c9b
  slab(0x8f9190, 0, -.09, mid, 28.4, .16, depth)
  floorFinish(group, { z: mid, w: 28, d: depth, tile: [4.8, 4.8], color: 0x55575a, roughness: .3,
    draw: c => { speckle(c, 14000, '#ffffff1c', '#00000030', 1.8); joints(c, 170.6, 128, '#3b3d40', 1.5) } })
  slab(0xcfd1cf, 0, 3.55, mid - .6, 28.4, .14, depth - 1.2)
  for (const x of [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5]) lamp(0xffffff, x, 3.46, mid - .6, .18, .04, depth - 2, { gain: 1.3 })
  for (const s of [-1, 1]) {
    slab(white, s * 14.1, 1.75, mid, .24, 3.7, depth)
    slab(shade, s * 13.96, .15, mid, .04, .3, depth)
    slab(0xb9c6ca, s * 7.65, .55, edge + .02, 12.6, 1.1, .04)
    slab(0x8f9496, s * 7.65, 1.12, edge + .02, 12.7, .07, .1)
    slab(white, s * 8.84, 1.7, -35.78, 10.2, 3.4, .06)
    for (let y = .8; y < 3.4; y += .8) slab(shade, s * 8.84, y, -35.74, 10.2, .015, .01)
    signs.add(infoScreen('請先取出 3C 產品', [[['行動電源隨身攜帶', '#ffd24a', .06]], [['液體 100 ml 以下', '#fff', .06]]], { band: '#17478f' }), s * 6.6, 2, -35.7, 3, 1.2)
  }
  slab(white, 0, 1.75, to, 28.4, 3.7, .2)
  slab(0x14171b, 0, 3.02, -32.4, 7.4, .72, .16)
  signs.add(railSign([{ w: 2, bg: '#17478f', fg: '#fff', main: '出境安檢・證照查驗', sub: 'Security & Passport Control' }, { bg: '#ffd400', main: '登機門', sub: 'Gates', arrow: '↑' }]), 0, 3.02, -32.31, 7.2, .64)
  signs.finish()
  const back = Math.PI
  bystanders(group, [['pack', -1.2, -33.4, back], ['case', -2.4, -32.6, back], ['stand', 2.4, -32.8, back + .2], ['long', -5.6, -33.8, back + .4], ['phone', 9.4, -32.4, -1.2], ['case', 1.2, -39.6, back], ['pack', -2.8, -41, back]])
  finish()
}

// 弧形遮光板：每格一片四分之一圓弧，全部一次繪製
function baffles(group, cells, width) {
  const position = [], normal = [], index = [], n = 5
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI / 2, y = -.42 + .9 * Math.sin(a) ** 1.4, z = .74 - 1.18 * (1 - Math.cos(a))
    for (const s of [-.5, .5]) { position.push(s * (width - .12), y, z); normal.push(0, -Math.cos(a) - .2, Math.sin(a)) }
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  g.normalizeNormals()
  const mesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0xc9cbc9, roughness: .9, side: T.DoubleSide }), cells.length)
  mesh.name = '百葉天花'
  const o = new T.Object3D()
  cells.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix) })
  group.add(mesh)
}

// Called once, after the Day 1 flight zone has been assembled.
// Work exclusively in this particular flight's local frame.
export function gateLounge(day) {
  const flight=day?.getObjectByName('zone-d1_tpe_flight')?.getObjectByName('flight-boarding-complex')
  if(!flight) return
  const {panel,light,finish}=fixtures(flight)
  for(let i=0;i<23;i++) panel(alloy,-7.15+i*.65,4.125,2,.08,.1,8.02)
  for(let i=-9;i<=9;i++) panel(0x586c86,i*.8,.023,2,.022,.004,8)
  for(const s of sides) {
    for(let i=0;i<=4;i++) panel(graphite,s*(1.72+i*1.42),2.09,-1.82,.11,4.18,.09)
    for(const y of [.32,1.21,2.79]) panel(alloy,s*4.63,y,-1.77,5.92,.084,.11)
    for(const z of [1.2,3.6]) {
      panel(steel,s*4.6,.31,z,3.2,.11,.12)
      for(let i=0;i<4;i++) {
        const x=s*(3.4+i*.8)
        panel(i===1?0x2a4d56:0x22262b,x,.8,z+.24,.77,.61,.16)
        panel(0x22262b,x,.5,z-.02,.77,.13,.66)
        panel(alloy,x,.18,z,.09,.36,.4)
        panel(alloy,x+s*.36,.64,z,.045,.07,.5)
      }
    }
    panel(navy,s*1.64,1.41,-1.84,.12,2.82,.25)
    light(0xb8f9f6,s*1.64,1.52,-1.7,.04,2.48,.03)
    for(let j=0;j<6;j++) {
      const z=-2.5-j*2
      panel(steel,s*1.59,1.49,z,.06,2.88,.1)
      if(s===1) panel(ivory,0,2.72,z,3.15,.05,.06)
    }
    // Apron visible between the glass mullions.
    panel(0x808b92,s*11,-.045,-8.4,17,.07,17)
    for(let j=0;j<12;j++) panel(brass,s*(2.6+j*.64),.03,-5,.35,.012,.095)
  }
  for(const x of [-3.16,-1.84]) panel(alloy,x,.57,-.71,.06,1.14,.06)
  panel(ivory,-2.5,1.15,-1.1,1.58,.08,.82)
  panel(navy,-2.5,.6,-.68,1.21,.47,.064)
  sign(flight,'登機 BOARDING',-2.5,.6,-.64,1.17,.34,navy,ivory)
  compactPanels(flight)
  const back=Math.PI
  bystanders(flight,[['sit',3.4,1.12,back],['sit',5,1.12,back],['sit',-4.2,1.12,back],['sit',-5.8,3.52,back],['sit',5.8,3.52,back],['case',-.9,-.2,back],['pack',.9,.9,back],['long',1.3,2.7,back]])
  bake(flight)
  finish()
}

// Batch only simple, solid panels in one frame. Text, lamps, chrome,
// dynamic displays and child groups retain their original identities.
export function compactPanels(root) {
  const items=root.children.filter(o=>o.geometry?.type==='BoxGeometry' && !o.name &&
    !o.isInstancedMesh && !o.tick && o.material.isMeshStandardMaterial &&
    !o.material.transparent && !o.material.map && !o.material.emissive.getHex())
  if(items.length<3) return
  const batch=new T.InstancedMesh(items[0].geometry,new T.MeshStandardMaterial(),items.length)
  batch.name='航廈面板'
  items.forEach((m,i)=>{
    m.updateMatrix()
    batch.setMatrixAt(i,m.matrix)
    batch.setColorAt(i,m.material.color)
    m.removeFromParent()
  })
  root.add(batch)
}

// 依 2025 年 3 月新入境審查場的照片：木格柵橫帶、黑底黃字「入国審査」、
// 淺木色審查台、灰色石紋地毯與白色平天花；後段接行李轉盤與海關。
export function borderHall(zone) {
  const { group } = zone
  const { slab, lamp, tube, finish } = kit(group, '關西入境大廳')
  const signs = boards(group, '入境導引牌')
  const wood = 0x8c6239, darkWood = 0x5a3c22, white = 0xb9bab7
  floorFinish(group, { z: -17, w: 34, d: 58, tile: [6, 6], color: 0x5f6163, roughness: .55, shine: .08,
    draw: c => {
      speckle(c, 9000, '#ffffff10', '#00000018', 2.6)
      for (let i = 0; i < 40; i++) fill(c, i % 2 ? '#ffffff07' : '#00000009', (i * 97) % 512, (i * 53) % 512, 170, 42)
      joints(c, 256, 128, '#54565822', 1.5, 128)
    } })
  floorFinish(group, { z: -1.6, w: 26, d: 1.6, tile: [3, 1.6], color: 0x8b8578, roughness: .5, y: .006, draw: c => speckle(c, 4000) })
  floorFinish(group, { z: -7.6, w: 26, d: 1.4, tile: [3, 1.4], color: 0x8b8578, roughness: .5, y: .006, draw: c => speckle(c, 4000) })

  slab(0xc6c8c5, 0, 5.45, -17, 26.4, .12, 50.4)
  for (let x = -12; x <= 12; x += 2.4) slab(0x4a4c4e, x, 5.38, -17, .05, .03, 50)
  for (let z = 6.4; z > -41; z -= 3.2) for (const x of [-9.6, -4.8, 0, 4.8, 9.6]) for (const d of [-.16, .16]) lamp(0xfff6e2, x + d, 5.37, z, .15, .03, .15, { gain: 2.4 })
  for (const s of [-1, 1]) {
    // 前段（審查場）兩側：外側是看得到停機坪的玻璃與白色圓柱
    slab(white, s * 13.1, 2.7, -28, .24, 5.4, 28)
    slab(0x4c4f52, s * 12.96, .16, -28, .05, .32, 28)
    slab(wood, s * 12.97, 4.5, -28, .04, .7, 28)
    lamp(0xb4c4d2, s * 13.25, 2.2, -2.8, .04, 3, 21.6, { gain: .55 })
    slab(0x2f3337, s * 13.2, .5, -2.8, .1, 1, 21.6)
    slab(white, s * 13.1, 4.6, -2.8, .24, 1.7, 21.6)
    for (let z = 7.6; z > -13.5; z -= 1.8) slab(0x74787b, s * 13.12, 2.2, z, .1, 3.4, .07)
    // 審查台上方：白色樓板邊、成對投射燈、木格柵、號碼螢幕
    for (const x of [3, 6.2, 9.4]) {
      slab(0x17191c, s * x, 2.55, -9.7, 1.5, .5, .09)
      for (const d of [-.6, .6]) tube(0x6d7072, [s * x + d, 2.8, -9.7], [s * x + d, 3.3, -9.7], .02)
      signs.add((c, w, h) => { fill(c, '#0f1114', 0, 0, w, h); const n = [3, 6.2, 9.4].indexOf(x) + (s > 0 ? 4 : 1); text(c, String(n), w * .16, h * .54, h * .74, '#ffe14a', { align: 'center' }); text(c, '外国人 Foreign Passports', w * .32, h * .36, h * .27, '#fff', { max: w * .64 }); text(c, '共同キオスク利用者', w * .32, h * .7, h * .24, '#8fe3b0', { max: w * .64 }) }, s * x, 2.55, -9.645, 1.44, .44, { scale: 1.6 })
    }
    slab(wood, s * 12.55, 1.7, -9.7, .9, 3.4, .9)
    // 行李區：牆上的轉盤編號與資訊螢幕、海關前木作
    signs.add((c, w, h) => { fill(c, '#b9bab7', 0, 0, w, h); text(c, s < 0 ? '1' : '2', w / 2, h * .54, h * .95, '#5d7f3a', { align: 'center' }) }, s * 12.95, 2.5, -24, 2, 2, { yaw: -s * Math.PI / 2 })
    slab(0x15171a, s * 12.92, 3.5, -20.6, .08, .9, 2.4)
    signs.add(infoScreen('手荷物　Baggage', [[[s < 0 ? '14:40 台北桃園' : '15:10 ソウル', '#fff', .05]]], { band: '#1f55c8' }), s * 12.87, 3.5, -20.6, 2.3, .8, { yaw: -s * Math.PI / 2 })
    slab(wood, s * 7.94, 4.7, -34.86, 9.9, 1.2, .06)
    slab(0x4c4f52, s * 7.94, .16, -34.86, 9.9, .32, .05)
  }
  const louvre = (z, y, h, gap = 0) => {
    slab(darkWood, 0, y, z - .06, 26, h, .06)
    for (let x = -12.9; x <= 12.9; x += .2) if (Math.abs(x) > gap) slab(wood, x, y, z, .1, h, .08)
  }
  slab(0xc6c8c5, 0, 3.42, -9.75, 26, .26, 4.2)
  louvre(-7.6, 4.35, 1.6)
  for (let x = -11; x <= 11; x += 3.6) for (const d of [-.2, .2]) lamp(0xfff0d0, x + d, 3.28, -7.9, .13, .04, .13, { gain: 2.6 })
  louvre(-12.85, 4.35, 1.6)
  slab(0xb9bab7, 0, 2.7, 8.1, 26.4, 5.4, .2)
  slab(0xb9bab7, 0, 2.7, -42.1, 26.4, 5.4, .2)
  louvre(-41.9, 4.7, .9)

  const board = (parts, y, z, w, h) => { slab(0x0f1114, 0, y, z, w + .1, h + .1, .12); signs.add(railSign(parts), 0, y, z + .07, w, h) }
  board([{ w: 3, icon: '印', iconBg: '#b59a00', main: '入国審査', sub: 'Immigration　入境審查', fg: '#ffe500' }, { w: .7, bg: '#bfe6e2', main: '北', sub: 'North' }], 4.35, -7.48, 7.2, 1.15)
  board([{ icon: '⇩', iconBg: '#b59a00', main: '手荷物受取', sub: 'Baggage Claim　提領行李', fg: '#ffe500', arrow: '↑' }], 4.35, -12.74, 6.4, 1)
  // 入口處的提示：先到自助機
  slab(0x0f1114, 0, 4.4, 2.5, 8.6, .84, .14)
  for (const x of [-3.6, 3.6]) tube(0x6d7072, [x, 4.8, 2.5], [x, 5.4, 2.5], .025)
  signs.add(railSign([{ w: 1.5, main: '共同キオスク', sub: 'Visit Japan Web　QR → 旅券' }, { w: 1.3, main: '入国審査', sub: 'Immigration', fg: '#ffe500', arrow: '↑' }]), 0, 4.4, 2.58, 8.4, .74)
  signs.add(railSign([{ w: 1.4, icon: '税', iconBg: '#00796b', main: '税関', sub: 'Customs　海關' }, { w: 1.6, main: '到着ロビー', sub: 'Arrivals Lobby', fg: '#ffe500', arrow: '↑' }]), 0, 3.05, -34.84, 5.7, .74)
  signs.finish()
  const back = Math.PI
  bystanders(group, [
    ['pack', -7.6, -4, back], ['long', -5.4, -4.05, back], ['stand', 6.3, -4, back], ['pack', 8.5, -4.1, back], ['case', -3.2, -4.1, back],
    ['pack', -6.1, -8.7, back], ['long', -6.3, -7.7, back], ['stand', 6.2, -8.7, back], ['pack', 6, -7.6, back + .1], ['stand', 9.5, -8.6, back], ['long', -9.4, -8.6, back],
    ['stand', -9.8, -17.3, back], ['long', -8.2, -17.5, back], ['case', -11.7, -20.4, 1.5], ['phone', 2.6, -23.4, 1.6], ['case', 2.4, -26.8, 1.5], ['pack', 11.6, -21.2, -1.5], ['stand', 11.5, -26.8, -1.5], ['long', -5.8, -25, 0],
    ['case', 1.2, -30.4, back], ['case', -1.3, -29.2, back]
  ])
  finish({ mirror: true })
}
