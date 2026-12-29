import { departureHall, borderHall, gateLounge, compactPanels } from './taoyuan.js'
import { bake } from './fitout.js'
import { escalatorUp, raised } from './levels.js'
import * as T from 'three'
import { box, rod, ball, glow, surface } from './materials.js'
import { baggage, sign } from './landmarks.js'

const ink = 0x152637, milk = 0xeff5f6, blue = 0x1356a8, teal = 0x00888b, amber = 0xffd75a
const sides = [-1, 1]

export function securityLane(title='保安檢查　SECURITY'){
  const g=new T.Group(), steel=surface('metal')
  for(const s of [-1,1]){
    box(g,steel,s*1.17,1.42,0,.32,2.84,1.17)
    box(g,glow(0x32f5c6),s*1.17,1.46,.591,.067,2.37,.015)
    box(g,0x8d9296,s*2.42,.58,0,2.15,1.16,1.92)
    box(g,0x3c4146,s*2.42,.1,0,2.18,.2,1.95)
    for(let i=0;i<13;i++){
      const z=-.864+i*.144
      rod(g,steel,[s*1.39,1.183,z],[s*3.47,1.183,z],.065)
    }
    box(g,0xb9bdbd,s*2.42,1.854,-.356,2.13,1.287,.734)
    box(g,0x0f1828,s*2.42,1.695,.031,1.57,.807,.044)
    for(let i=-3;i<=3;i++) box(g,0x253349,s*2.42+i*.206,1.724,.071,.193,.794,.041)
  }
  box(g,steel,0,2.92,0,2.677,.311,1.17)
  sign(g,title,0,2.92,.614,3.67,.54)
  return g
}

/** 入國審查區的共同自助機（依 2025 年現場照片）：白色立柱、黑色相機面板、直式藍白螢幕與兩側燈片。 */
export function entryKiosk() {
  const g = new T.Group()
  g.name = '共同自助機'
  const shell = 0xc4c5c1
  box(g, 0x3b3d40, 0, .02, 0, .9, .04, .7)
  box(g, shell, 0, .48, -.02, .42, .92, .3)
  box(g, shell, 0, .98, .1, .86, .1, .5)
  for (const s of sides) {
    box(g, shell, s * .39, 1.09, .02, .12, .16, .3)
    box(g, 0x141619, s * .39, 1.1, .18, .08, .09, .02)
    box(g, 0x141619, s * .3, 1.036, .24, .1, .02, .07)
  }
  box(g, 0x141619, -.06, 1.036, .2, .26, .015, .2)
  box(g, 0x8f9496, .2, 1.036, .2, .13, .015, .14)
  const top = new T.Group()
  top.position.set(0, 1.42, .02)
  top.rotation.x = -.08
  g.add(top)
  box(top, shell, 0, 0, 0, .56, .74, .1)
  const status = sign(top, 'Visit Japan Web\nQRコード\n→ 旅券', 0, .02, .056, .34, .58, 0x1f55c8, milk)
  for (const s of sides) box(top, glow(0xe8f6ff), s * .225, 0, .056, .025, .6, .01)
  box(top, 0x141619, 0, .62, 0, .56, .5, .1)
  box(top, glow(0x46e07c), 0, .865, .02, .2, .03, .08)
  ball(top, 0x2a2e33, 0, .6, .055, .03, .09, .01)
  g.setVisualState = ({ completed }) => { if (completed) status.setText('確認完了\nCOMPLETED') }
  return g
}

/** 審查櫃檯：淺木色檯體、透明隔板、上方黑色號碼螢幕。 */
export function immigrationBooth() {
  const g = new T.Group()
  g.name = '審查櫃檯'
  const wood = 0x9a6b3d
  box(g, wood, 0, .55, 0, 1.5, 1.1, 1.9)
  box(g, 0x3a3835, 0, .07, 0, 1.53, .14, 1.93)
  box(g, 0xb4b2ab, 0, 1.14, 0, 1.6, .06, 2)
  for (const s of sides) box(g, 0x7d5630, s * .4, .6, .955, .012, .9, .01)
  for (const s of sides) box(g, new T.MeshStandardMaterial({ color: 0xb8cdd2, transparent: true, opacity: .26, depthWrite: false }), s * .74, 1.55, 0, .03, .76, 1.8)
  box(g, 0x17191c, .25, 1.38, .2, .42, .3, .05)
  return g
}

/** 行李轉盤：行李沿跑道形軌道移動，our-luggage 是兩人的箱子。 */
export function carousel(title) {
  const g = new T.Group()
  g.name = '行李轉盤'
  const half = 3.2, r = 1.5, lap = 4 * half + 2 * Math.PI * r
  const at = d => {
    d = (d % lap + lap) % lap
    if (d < 2 * half) return [d - half, r, 0]
    d -= 2 * half
    if (d < Math.PI * r) return [half + r * Math.sin(d / r), r * Math.cos(d / r), d / r]
    d -= Math.PI * r
    if (d < 2 * half) return [half - d, -r, Math.PI]
    d -= 2 * half
    return [-half - r * Math.sin(d / r), -r * Math.cos(d / r), Math.PI + d / r]
  }
  const steel = surface('metal')
  const slats = 44
  for (let i = 0; i < slats; i++) {
    const [x, z, yaw] = at(i * lap / slats)
    box(g, i % 2 ? 0x1f2123 : 0x292b2e, x, .42, z, lap / slats + .16, .06, 1).rotation.y = yaw
    box(g, 0x8d9194, x, .23, z, lap / slats + .3, .3, .9).rotation.y = yaw
    box(g, 0x18191b, x, .04, z, lap / slats + .2, .08, .8).rotation.y = yaw
  }
  box(g, 0x8f918f, 0, .5, 0, 2 * half, .7, 1.6)
  rod(g, ink, [0, .8, 0], [0, 2.9, 0], .09)
  for (const s of sides) sign(g, title, 0, 3.1, s * .08, 4.4, .8, 0x0a1c2b, amber, s < 0 ? Math.PI : 0)
  const bags = []
  const suitcase = (parent, color, dx = 0) => {
    box(parent, color, dx, .36, 0, .5, .66, .34)
    for (const k of [-.14, 0, .14]) box(parent, 0xffffff, dx + k, .36, .175, .03, .56, .01)
    box(parent, ink, dx, .73, 0, .22, .07, .05)
  }
  for (let i = 0; i < 8; i++) {
    const bag = new T.Group()
    if (i === 0) {
      bag.name = 'our-luggage'
      suitcase(bag, 0xe86f32, -.29)
      suitcase(bag, 0x287978, .29)
    } else suitcase(bag, [0x34445a, 0x7a2f3b, 0x5d6b3a, 0x494066][i % 4])
    compactPanels(bag)
    bag.traverse(o => { o.userData.moving = true })
    g.add(bag)
    bags.push(bag)
  }
  g.tick = (dt, t) => bags.forEach((bag, i) => {
    const [x, z, yaw] = at(t * .45 + i * lap / bags.length)
    bag.position.set(x, .47, z)
    bag.rotation.y = yaw
  })
  g.tick(0, 0)
  g.setVisualState = ({ completed }) => { if (completed) bags[0].visible = false }
  return g
}

/** 海關出口：兩側檢查台，中間通道通往到達大廳。 */
export function customsExit() {
  const g = new T.Group()
  g.name = '海關'
  for (const s of sides) {
    box(g, 0x9a6b3d, s * 2.1, .5, 0, 1.5, 1, 2.2)
    box(g, 0xb4b2ab, s * 2.1, 1.03, 0, 1.6, .07, 2.3)
    box(g, glow(0x36f0a0), s * 1.33, .82, 0, .02, .05, 2)
  }
  box(g, 0x111316, 0, 3.05, 0, 5.9, .84, .3)
  return g
}

/** 重玩捷徑的立牌。 */
export function skipStand() {
  const g = new T.Group()
  g.name = '略過機場立牌'
  for (const s of sides) rod(g, ink, [s * .5, 0, 0], [s * .5, 1.9, 0], .04)
  sign(g, '重玩捷徑\n略過機場 → 關西', 0, 1.35, .125, 1.5, .9, blue, amber)
  return g
}

/** 把 x 範圍內的牆蓋起來，只留中央通道；同時擋住玩家。 */
function wallWithGap(zone, z, halfWidth, gap, height, material, label) {
  const w = halfWidth - gap
  for (const s of sides) {
    box(zone.group, material, s * (gap + w / 2), height / 2, z, w, height, .2)
    zone.solid(s * (gap + w / 2), z, w, .3, label)
  }
}

// 牆的碰撞；看得到的牆面、柱與天花都在 taoyuan.js
function hallShell(zone, { halfWidth, from, to }) {
  const depth = from - to, mid = (from + to) / 2
  for (const s of sides) zone.solid(s * halfWidth, mid, .4, depth, '牆')
  zone.solid(0, to, halfWidth * 2, .4, '牆')
}

/** 牆上的自動門，表示動線繼續往前。 */
function backDoor(group, z, text, bg) {
  box(group, 0x5d6b7a, 0, 1.5, z, 4.4, 3, .1)
  for (const s of sides) box(group, glow(0xbfe6f5), s * 1.02, 1.4, z + .07, 1.9, 2.7, .04)
  for (const x of [-2.1, 0, 2.1]) box(group, 0x34424f, x, 1.45, z + .1, .1, 2.9, .06)
  sign(group, text, 0, 3.5, z + .1, 6.4, .74, bg, 0xffffff)
}

export function buildTaoyuanHall(zone) {
  const { group, put, mark, solid, npc, paving } = zone
  const glass = new T.MeshStandardMaterial({ color: 0x9fd4e6, transparent: true, opacity: .28, depthWrite: false })

  // 車道旁的出境入口：開場站在門外
  box(group, 0x2f3236, 0, .012, 13.4, 36, .02, 4)
  box(group, 0x9b9d9b, 0, 5.2, 4.4, 30, .3, 7)
  for (const x of [-11, -5.5, 5.5, 11]) {
    rod(group, 0x8d9aa7, [x, 0, 6.6], [x, 5.1, 6.6], .16)
    solid(x, 6.6, .4, .4, '柱')
  }
  paving(0, 4, .45, 6)
  wallWithGap(zone, 1, 14, 2.1, 5, glass, '入口玻璃')
  for (let x = -13; x <= 13; x += 2.6) if (Math.abs(x) > 2.1) box(group, 0x6a7988, x, 2.5, 1, .12, 5, .26)
  for (const s of sides) box(group, 0x6a7988, s * 2.1, 1.6, 1, .16, 3.2, .3)
  box(group, 0x6a7988, 0, 3.2, 1, 4.3, .16, .3)
  sign(group, '桃園國際機場　第一航廈', 0, 4.35, 1.2, 9.4, 1, 0x0b2342, 0xffffff)
  sign(group, '出境 DEPARTURES', 0, 3.5, 1.2, 3.8, .46, 0x0b2342, amber)

  hallShell(zone, { halfWidth: 14, from: 1, to: -44 })
  const desk = put(baggage(), -7, -13, 5, 2)
  mark('d1_tpe_checkin', '航空公司報到與託運', 'kiosk', desk, -7, -11.2, '護照、行李')
  const neighbour = put(baggage(), 7, -13, 5, 2)
  neighbour.name = '隔壁航空公司櫃檯'
  for (const s of sides) {
    const x = -7 + s * 2.9
    solid(x, -9.6, .3, 3, '排隊欄杆')
    for (const z of [-8.2, -9.6, -11]) rod(group, 0x33465e, [x, 0, z], [x, 1, z], .042)
    box(group, 0x284fab, x, .945, -9.6, .024, .1, 2.8)
  }
  npc('staff', -7.6, -14.8)
  npc('tourist', 5, -8, 2)
  npc('tourist', 10.5, -19, 2)

  mark('d1_skip_airport', '略過機場流程（重玩用）', 'transit', put(skipStand(), 5.6, -1.6, 1.2, .3, -.5), 4.9, -.3, '直接到關西到達大廳')

  // 第一航廈在 1 樓報到、3 樓安檢，中間搭手扶梯
  // https://www.flypeach.com/tw/lm/ai/airports/airportguide_international/tpe
  const FLOOR = 3.6, foot = -17.5, top = foot - FLOOR / .3
  const climb = escalatorUp(zone, { z: foot, rise: FLOOR })
  zone.setGroundHeight((x, z) => z <= top ? FLOOR : climb(x, z))
  for (const s of sides) solid(s * 7.62, top + .1, 12.75, .3, '3 樓樓板邊')
  const upper = raised(zone, FLOOR)
  wallWithGap(upper, -36, 14, 3.7, 3.4, 0x9c9d9a, '安檢隔牆')
  const lane = upper.put(securityLane('安全檢查・證照查驗'), 0, -36)
  for (const s of sides) solid(s * 2.3, -36, 2.6, 1.85, '安檢輸送帶')
  mark('d1_tpe_security', '安檢與證照查驗', 'gate', lane, 0, -34.4, '3 樓，前往登機門')
  upper.npc('staff', 3.6, -33.6)
  backDoor(upper.group, -43.8, '登機門　GATES', 0x0b2342)
  departureHall(zone, upper, top)
  bake(group)
}

function wingShuttle(group) {
  // Recess the train behind paired glass doors, leaving the centre bay open.
  const glass = new T.MeshStandardMaterial({ color: 0x95d9ed, transparent: true, opacity: .25, depthWrite: false })
  box(group, milk, 0, 1.44, 7.67, 21, 2.72, .26)
  box(group, ink, 0, 1.78, 7.5, 20.9, 1.37, .1)
  box(group, blue, 0, .7, 7.5, 21, .38, .1)
  box(group, ink, 0, 1.33, 7.4, 2.4, 2.66, .12)
  for (const s of sides) {
    box(group, glass, s * 5.9, 1.31, 7.03, 9.2, 2.62, .04)
    box(group, amber, s * 5.9, 1, 6.99, 9.2, .08, .03)
    for (let i = 0; i < 4; i++) {
      const x = s * (1.3 + i * 2.3)
      box(group, glow(0xbce5ef), x + s * 1.15, 1.78, 7.42, 1.85, 1.04, .04)
      box(group, ink, x, 1.34, 7, .11, 2.68, .12)
      box(group, milk, x + s * 1.15, .23, 7, 2.19, .46, .12)
    }
  }
  box(group, ink, 0, 2.87, 7.14, 21, .5, .5)
  box(group, glow(0xfff4d1), 0, 2.69, 6.87, 21, .06, .04)
  sign(group, 'ウイングシャトル 到着客用｜Wing Shuttle → 本館 入国審査・手荷物受取・税関',
    0, 3.46, 6.84, 13, .78, ink, amber, Math.PI)
}

export function buildKansaiEntry(zone) {
  const { group, put, mark, solid, npc, paving } = zone
  hallShell(zone, { halfWidth: 13, from: 8, to: -42 })
  paving(0, -1, .45, 13)
  wingShuttle(group)
  solid(0, 7.35, 22, 1.1, '接駁電車月台門')
  // Approximate in-scene distances from each suspended sign to the next stop.
  for (const [z, text] of [
    [-2, '① 入国審査 Immigration ↑ 8 m → ② 手荷物受取 Baggage'],
    [-14, '② 手荷物受取 Baggage ↖ 8 m → ③ 税関 Customs'],
    [-26, '③ 税関 Customs ↑ 9 m → 1F 到着ロビー Arrivals']
  ]) {
    for (const s of sides) box(group, ink, s * 4, 4.65, z - .06, .04, 1.5, .04)
    sign(group, text, 0, 3.56, z, 10, .76, ink, amber)
  }

  // 1. 共同自助機與審查櫃檯
  const kiosk = put(entryKiosk(), 1.9, -5, .9, .7)
  for (const x of [-7.6, -5.4, -3.2, 4.1, 6.3, 8.5]) put(entryKiosk(), x, -5, .9, .7)
  mark('d1_kix_immigration', '入境審查：掃描護照與 QR code', 'kiosk', kiosk, 1.9, -3.5, 'Visit Japan Web')
  ;[-9.4, -6.2, -3, 3, 6.2, 9.4].forEach(x => put(immigrationBooth(), x, -10.5, 1.6, 2))
  wallWithGap(zone, -13, 13, 2.2, 2.2, 0x8a6138, '審查區隔牆')
  npc('staff', -4.6, -8)

  // 2. 行李轉盤
  const belt = put(carousel('14:40 台北桃園 TPE　手荷物'), -5, -21, 9.6, 4.2)
  mark('d1_kix_baggage', '領取託運行李', 'kiosk', belt, -3.4, -17.6, '核對行李條')
  put(carousel('手荷物受取　2'), 7, -26, 9.6, 4.2, Math.PI / 2).scale.setScalar(.8)
  npc('tourist', 4, -16.4, 1)

  // 3. 海關
  wallWithGap(zone, -35, 13, 3, 5.4, 0x9a9b97, '海關隔牆')
  const exit = put(customsExit(), 0, -35)
  for (const s of sides) solid(s * 2.1, -35, 1.6, 2.3, '檢查台')
  mark('d1_kix_customs', '過海關，前往到達大廳', 'gate', exit, 0, -32.6, '拿好行李')
  npc('staff', -4, -32)
  backDoor(group, -41.8, '到着ロビー　ARRIVALS', 0x123454)
  borderHall(zone)
  gateLounge(group.parent)
  bake(group)
}
