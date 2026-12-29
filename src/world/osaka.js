import * as T from 'three'
import { kit, boards, gateRow, bystanders, floorFinish, railSign, infoScreen, joints, speckle, fill, text } from './fitout.js'
import { facades } from './facades.js'

// 梅田（M16）和心齋橋（M19）相隔三站，分成兩個場景。依 2014–2025 年現場照片：
// 御堂筋線梅田站的白磚柱與格柵天花，以及心齋橋筋拱廊的深色弧頂、白色扇形肋、兩側連續燈管與直式袖看板。
// 店名都是虛構的通用字樣，不仿真實品牌。
const tile = 0x9f9d96, steel = 0x7d8084, dark = 0x17191c, cream = 0xa9a393

function lightbox(value, bg, fg, sub = '') {
  return (c, w, h) => {
    fill(c, bg, 0, 0, w, h)
    c.strokeStyle = fg; c.lineWidth = w * .03; c.strokeRect(w * .05, w * .05, w * .9, h - w * .1)
    const n = value.length, area = h * (sub ? .78 : .9), size = Math.min(w * .74, area / n * .92)
    for (let i = 0; i < n; i++) text(c, value[i], w / 2, h * .05 + area * (i + .5) / n, size, fg, { align: 'center' })
    if (sub) text(c, sub, w / 2, h * .89, w * .2, fg, { align: 'center', max: w * .84 })
  }
}
const poster = (tone, head, sub, ink = '#fff') => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, tone); g.addColorStop(1, '#ece7da')
  c.fillStyle = g; c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffffff55'; c.beginPath(); c.arc(w * .7, h * .62, h * .3, 0, 7); c.fill()
  text(c, head, w * .07, h * .3, h * .22, ink, { max: w * .86 })
  text(c, sub, w * .07, h * .55, h * .11, ink, { max: w * .86, weight: '600' })
}

/** 梅田駅（M16）地下改札口。往心齋橋要先過這裡的改札、搭三站。 */
export function umedaConcourse(zone) {
  const { group, solid } = zone
  const { slab, lamp, bar, tube, finish } = kit(group, '梅田地下連絡通道')
  const signs = boards(group, '梅田招牌', { density: 120 })

  // —— 梅田地下連絡通道 ——
  const y = .0065
  floorFinish(group, { y, z: -5.75, w: 52, d: 30.5, tile: [5, 5], color: 0x6b645a, roughness: .36, shine: .1,
    draw: c => {
      speckle(c, 9000, '#ffffff18', '#00000026')
      c.strokeStyle = '#463f37'; c.lineWidth = 2
      for (let i = -512; i <= 1024; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i, 512); c.lineTo(i + 512, 0); c.stroke() }
    } })
  slab(0x5f6163, 0, 4.98, -5.75, 52, .14, 30.5)
  for (let i = 0; i < 122; i++) slab(0x8f9190, 0, 4.86, 9.4 - i * .25, 52, .1, .15)
  for (let z = 7.5; z > -20; z -= 3.6) for (const x of [-18, -11.6, -4.2, 4.2, 11.6, 18]) lamp(0xfafaf4, x, 4.79, z, 3.4, .05, .2, { gain: 1.6 })
  for (const z of [5, -2, -9, -16]) slab(0xa8a69e, 0, 4.62, z, 52, .5, .95)
  for (const s of [-1, 1]) {
    for (const z of [5, -2, -9]) {
      const x = s * 8
      solid(x, z, .7, .7, 'Metro')
      slab(tile, x, 2.4, z, .68, 4.8, .68)
      slab(0x2d2b29, x, .12, z, .71, .24, .71)
      for (const a of [-1, 1]) for (const b of [-1, 1]) slab(steel, x + a * .335, 2.4, z + b * .335, .05, 4.8, .05, { kind: 'gloss' })
      for (const y of [1.45, 2.7, 3.9]) slab(0x6f6d67, x, y, z, .69, .012, .69)
      signs.add((c, w, h) => { fill(c, '#c9202b', 0, 0, w, h * .3); fill(c, '#f4f3ee', 0, h * .3, w, h * .7); text(c, 'M16', w / 2, h * .16, h * .19, '#fff', { align: 'center' }); text(c, '梅田', w / 2, h * .54, h * .24, '#222', { align: 'center' }); text(c, 'Umeda', w / 2, h * .81, h * .13, '#222', { align: 'center' }) }, x, 2.08, z + .356, .52, .86)
    }
    // 側牆：小白磚、廣告燈箱、紅色腰帶（可行走範圍外）
    slab(tile, s * 22.3, 2.4, -.75, .2, 4.8, 20.5)
    slab(0x9a2730, s * 22.18, 3.6, -.75, .04, .16, 20.5)
    slab(0x2d2b29, s * 22.18, .15, -.75, .05, .3, 20.5)
    for (let k = 0; k < 4; k++) {
      const z = 6.4 - k * 4.6
      slab(dark, s * 22.16, 1.95, z, .06, 1.75, 3.2)
      signs.add(poster(['#35657f', '#9c3f35', '#4c6b4a', '#7b5a86'][(k + (s > 0 ? 1 : 0)) % 4], ['冬のセール', '年始 初売り', '大阪の味', '夜景クルーズ'][(k + (s > 0 ? 2 : 0)) % 4], ['WINTER SALE', 'NEW YEAR', 'TASTE OSAKA', 'NIGHT VIEW'][(k + (s > 0 ? 2 : 0)) % 4]), s * 22.12, 1.95, z, 3, 1.55, { yaw: -s * Math.PI / 2, scale: .6 })
    }
    // 改札兩側的地下街店面
    slab(cream, s * 14.9, 4, -10.72, 14.6, 1.9, .2)
    slab(0x24211f, s * 14.9, 1.6, -10.74, 14.6, 3.2, .16)
    solid(s * 14.9, -10.72, 14.6, .4, '地下街店面')
    for (let k = 0; k < 5; k++) lamp([0xffe9c4, 0xf3f6ff, 0xffd9a0][(k + (s > 0 ? 1 : 0)) % 3], s * (9 + k * 2.9), 1.35, -10.63, 2.4, 2.3, .03, { gain: .62 })
    slab(dark, s * 14.4, 3.55, -10.6, 15.4, .62, .1)
  }
  slab(tile, 0, 2.4, 9.1, 46, 4.8, .2)
  // 吊掛式燈箱：左藍右白，路線色塊只寫編號
  const metroSign = (c, w, h) => {
    fill(c, '#f3f3ef', 0, 0, w, h); fill(c, '#1c3f9e', 0, 0, w * .27, h)
    text(c, '地下鉄', w * .135, h * .37, h * .34, '#fff', { align: 'center' }); text(c, 'Subway', w * .135, h * .74, h * .22, '#fff', { align: 'center' })
    text(c, '梅田駅　御堂筋線', w * .31, h * .36, h * .36, '#1b1b1b', { max: w * .5 }); text(c, 'Umeda Sta.　Midosuji Line', w * .31, h * .75, h * .2, '#1b1b1b', { max: w * .5 })
    fill(c, '#d6242f', w * .84, h * .14, w * .13, h * .72); text(c, 'M16', w * .905, h * .52, h * .32, '#fff', { align: 'center' })
  }
  const hang = (draw, x, y, z, w, h) => {
    slab(dark, x, y, z, w + .1, h + .1, .2)
    for (const d of [-.42, .42]) tube(steel, [x + d * w, y + h / 2, z], [x + d * w, 4.8, z], .028)
    signs.add(draw, x, y, z + .108, w, h)
  }
  // 原橫幅的柱位不動，柱面做成導引柱
  for (const [x, z] of [[-11.7, .82], [11.7, .82]]) { solid(x, z, .27, .27, '柱'); slab(0x2b2d31, x, 1.5, z, .24, 3, .24) }
  hang(metroSign, 0, 3.85, 1, 6.6, .8)
  hang(railSign([{ w: 1.3, main: '梅田　地下街', sub: 'Umeda Underground' }, { bg: '#f4e500', main: 'JR 大阪駅', sub: 'JR Osaka Sta.', arrow: '→' }]), -5.6, 3.72, -3.9, 5.2, .66)
  hang(railSign([{ main: '御堂筋線　改札', sub: 'Midosuji Line', arrow: '↑' }, { bg: '#f4e500', main: '出口', sub: 'Exit 5–8', arrow: '→' }]), 5.4, 3.72, -3.9, 5.2, .66)
  hang(infoScreen('御堂筋線　次の電車', [[['なかもず', '#fff', .04], ['10:42', '#ffd24a', .62]], [['箕面萱野', '#fff', .04], ['10:44', '#ffd24a', .62]]], { band: '#b3202b' }), 12.8, 3.5, -3.9, 2.8, .95)
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) signs.add((c, w, h) => {
    fill(c, ['#8f2a2a', '#efe9da', '#24506b', '#e8d9b0', '#38553f'][k], 0, 0, w, h)
    text(c, [['くすり', '喫茶', 'めがね', 'お好み焼', '本'], ['みやげ', 'うどん', '靴修理', '甘味処', '花']][s > 0 ? 1 : 0][k], w / 2, h * .53, h * .66, k % 2 ? '#3a2417' : '#fff', { align: 'center', max: w * .9 })
  }, s * (8.4 + k * 3), 3.55, -10.54, 2.8, .56, { scale: .7 })

  // 改札列：左邊往中央線（海遊館方面），右邊往心齋橋
  const row = { slab, lamp }
  for (const s of [-1, 1]) gateRow(row, s * 5.09, s, 2, -9)
  gateRow(row, 2.11, -1, 3, -9)
  slab(0x9fb0b6, -1.68, .6, -9, .84, 1.2, .06)
  solid(0, -9, 15.2, 1.9, '御堂筋線 改札')
  hang(railSign([{ w: 1.5, bg: '#0b6b3a', fg: '#fff', main: '大阪港（海遊館）方面', sub: 'Osakako　本町で中央線のりかえ' }]), -3.6, 3.3, -8.1, 4.4, .7)
  hang(railSign([{ w: .5, bg: '#d6242f', fg: '#fff', main: '1', sub: '' }, { w: 2, main: '心斎橋・なんば方面', sub: 'Shinsaibashi, Namba　3 駅' }]), 3.6, 3.3, -8.1, 4.4, .7)
  // 改札內：盡頭是往兩個月台的樓梯
  slab(tile, 0, 2.4, -20.6, 52, 4.8, .2)
  slab(0x9a2730, 0, 3.6, -20.48, 52, .16, .04)
  for (const [i, x] of [3.8, -3.8].entries()) {
    slab(0x101114, x, 1.35, -20.47, 4.4, 2.7, .04)
    for (let k = 0; k < 6; k++) slab(0x6c6a66, x, .1 + k * .04, -20.4 - k * .01, 4.2, .02, .04)
    signs.add(railSign([{ w: .5, bg: '#d6242f', fg: '#fff', main: String(i + 1), sub: '' }, { w: 2.4, main: i ? '箕面萱野・新大阪方面' : 'なかもず・天王寺方面', sub: i ? 'for Minoh-kayano' : 'for Nakamozu', arrow: '↓' }]), x, 3.05, -20.4, 4.4, .62)
  }
  signs.finish()

  const back = Math.PI
  bystanders(group, [
    ['pack', -2.6, 3.4, back], ['case', 5.4, 2.2, back + .2], ['long', 6.3, -3.4, .3], ['phone', 9.2, -3.6, -.8], ['stand', -10.4, 1.4, 1.2], ['long', -11.2, -4.8, 2.2], ['phone', 13.5, 3.2, -1.6], ['pack', -15.2, 4.8, .9],
    ['pack', 3.2, -12.6, back], ['long', 1.4, -14.8, back], ['case', -4.4, -13.4, back], ['stand', -2.6, -17, .2], ['long', 5.2, -17.8, back]
  ])
  finish({ mirror: true })
}

/** 百貨店一樓的免稅櫃檯：拱廊右側的室內，兩道玻璃牆中間是入口。 */
function taxFreeHall({ slab, lamp, signs, solid }) {
  const [front, rear, near, far, top] = [6.2, 17.2, -35.2, -45.2, 3.1], mid = (near + far) / 2
  const wall = 0xc9c6bd
  slab(0x8b8579, front, 1.55, -34.3, .16, 3.1, 1.8)
  for (const z of [near, far]) {
    slab(wall, (front + rear) / 2, top / 2, z, rear - front, top, .16)
    solid((front + rear) / 2, z, rear - front, .3, '免稅櫃檯側牆')
  }
  slab(wall, rear, top / 2, mid, .16, top, near - far)
  solid(rear, mid, .3, near - far, '免稅櫃檯後牆')
  slab(0xdedcd4, (front + rear) / 2, top + .05, mid, rear - front, .1, near - far)
  slab(0xb9b2a4, (front + rear) / 2, .022, mid, rear - front - .1, .004, near - far - .2)
  for (const x of [8.4, 11.6, 14.8]) for (const z of [-37.4, -40.2, -43]) lamp(0xfffaf0, x, top - .01, z, 1.8, .03, .5, { gain: 1.3 })
  for (const [z, d] of [[-36.8, 3.2], [-43.6, 3.2]]) {
    slab(0x7f98a3, front, 1.5, z, .05, 2.9, d)
    for (const e of [-1, 0, 1]) slab(0x2b2f35, front, 1.5, z + e * d / 2, .09, 3, .07)
    solid(front, z, .3, d, '玻璃牆')
  }
  for (const z of [-36.6, -43.8]) { slab(0x3a3128, 14.6, 1.1, z, 4, 2.2, .5); for (let k = 0; k < 7; k++) slab([0xb5483a, 0x2f6b6b, 0xd9b04a][k % 3], 13 + k * .53, 1.35, z + (z > mid ? -.3 : .3), .34, .42, .14) }
  slab(0x23262b, front - .1, 3.35, mid, .16, .7, 10)
  signs.add((c, w, h) => { fill(c, '#23262b', 0, 0, w, h); text(c, '百貨店 1F　免税カウンター', w * .04, h * .54, h * .56, '#f3efe4', { max: w * .62 }); text(c, 'TAX REFUND', w * .7, h * .54, h * .42, '#ffcf6a', { max: w * .27 }) }, front - .19, 3.35, mid, 9.8, .62, { yaw: -Math.PI / 2 })
  signs.add((c, w, h) => { fill(c, '#a31f35', 0, 0, w, h); text(c, '2026.11〜 新免税（リファンド方式）', w / 2, h * .34, h * .36, '#fff', { align: 'center', max: w * .94 }); text(c, '税込会計・レシート単位判定　TAX REFUND', w / 2, h * .74, h * .22, '#ffe6b8', { align: 'center', max: w * .94 }) }, 9.4, 2.1, far + .1, 5.4, .84)
}

/** 心齋橋筋：從長堀通的地下鐵出口走進拱廊。 */
export function shinsaibashi(zone) {
  const { group, solid } = zone
  const { slab, lamp, bar, tube, finish } = kit(group, '心齋橋筋')
  const signs = boards(group, '心齋橋招牌', { density: 120 })
  const y = .0065

  // 長堀通：柏油路、斑馬線，對面和兩側是大樓
  floorFinish(group, { y, backing: false, z: -2.5, w: 60, d: 17, tile: [6, 6], color: 0x4a4b4d, roughness: .7, draw: c => speckle(c, 12000, '#ffffff16', '#00000026') })
  for (let i = 0; i < 8; i++) slab(0xc9cac6, -4.2 + i * 1.2, .017, -4.2, .6, .012, 3.6)
  slab(0x8f8c86, 0, .02, -8.4, 60, .018, 4.3)
  slab(0x8f8c86, 0, .02, 3.4, 60, .018, 7)
  group.add(facades('shopfront', [
    ...[-1, 1].map(s => ({ x: s * 14.4, z: -10.95, w: 16.6, d: .4, h: 4.7, sides: 's' })),
    { x: 0, z: 14, w: 64, d: 8, h: 4.8, sides: 'n' }
  ]))
  group.add(facades('day', [
    ...[-1, 1].map(s => ({ x: s * 14.4, z: -10.95, w: 16.6, d: .4, y: 4.7, h: 20, sides: 's' })),
    ...[-1, 1].map(s => ({ x: s * 40, z: -20, w: 30, d: 20, h: 34 })),
    { x: 0, z: 14, w: 64, d: 8, y: 4.8, h: 26, sides: 'n' }
  ]))
  // 地下鐵出口
  slab(0x2d3036, -7, 1.3, 3.6, .16, 2.6, 4.4); slab(0x2d3036, -4.4, .55, 3.6, .16, 1.1, 4.4)
  slab(0x1a1c20, -5.7, .03, 3.6, 2.5, .03, 4.2); slab(0x3a3d43, -5.7, 2.72, 3.6, 3, .24, 5)
  for (const z of [1.5, 5.7]) tube(steel, [-4.4, 0, z], [-4.4, 2.6, z], .06)
  for (let k = 0; k < 7; k++) slab(0x6c6a66, -5.7, .05, 1.8 + k * .6, 2.4, .02, .08)
  solid(-5.7, 3.6, 3, 4.6, '地下鐵出口')
  signs.add((c, w, h) => { fill(c, '#1c3f9e', 0, 0, w, h); text(c, 'M19　心斎橋駅', w * .06, h * .38, h * .42, '#fff', { max: w * .7 }); text(c, 'Shinsaibashi Sta.　御堂筋線', w * .06, h * .78, h * .2, '#fff', { max: w * .7 }); fill(c, '#f4e500', w * .8, h * .14, w * .16, h * .72); text(c, '出口', w * .88, h * .53, h * .3, '#1b1b1b', { align: 'center' }) }, -5.7, 2.72, 1.08, 2.9, .6, { yaw: Math.PI })
  signs.add((c, w, h) => { fill(c, '#1c3f9e', 0, 0, w, h); text(c, 'M19　心斎橋駅', w / 2, h * .54, h * .5, '#fff', { align: 'center', max: w * .9 }) }, -4.18, 2.72, 3.6, 3.6, .5, { yaw: Math.PI / 2 })

  floorFinish(group, { y, z: -37, w: 52, d: 52, tile: [6, 6], color: 0x66645f, roughness: .5, shine: .06,
    draw: c => {
      speckle(c, 7000, '#ffffff12', '#00000020'); joints(c, 85.33, 42.67, '#4b4945', 2, 42.67)
      fill(c, '#7d6f5e', 0, 0, 512, 30); fill(c, '#46423e', 0, 30, 512, 4)
    } })
  const eave = [5.95, 5.9], crown = [2.35, 8.35], ridge = [0, 8.8]
  const curve = t => { const a = t * Math.PI / 2; return [crown[0] + (eave[0] - crown[0]) * Math.cos(a) , eave[1] + (crown[1] - eave[1]) * Math.sin(a)] }
  const FROM = -10.6, TO = -61.6, bays = 17
  // 拱廊：深色弧頂、白色扇形肋、兩側連續燈管
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const [x, y] = curve(i / 6), [u, v] = curve((i + 1) / 6)
      slab([0x2f3b3d, 0x344245][i % 2], s * (x + u) / 2, (y + v) / 2, (FROM + TO) / 2, Math.hypot(u - x, v - y) + .02, .05, FROM - TO, { rz: Math.atan2(v - y, s * (u - x)) })
    }
    slab(0x4b5a5c, s * crown[0] / 2, (crown[1] + ridge[1]) / 2, (FROM + TO) / 2, crown[0] + .02, .05, FROM - TO, { rz: -s * Math.atan2(ridge[1] - crown[1], crown[0]) })
    for (let k = 0; k <= bays; k++) {
      const z = FROM - k * 3
      for (const dz of [0, 1.5]) for (let i = 0; i < 4; i++) {
        const [x, y] = curve(i / 4), [u, v] = curve((i + 1) / 4)
        bar(0xb9b5a8, [s * x, y - .05, z - dz], [s * u, v - .05, z - dz], .045)
      }
      for (const dz of [0, .75, 1.5, 2.25]) bar(0x8d918c, [s * crown[0], crown[1] - .04, z - dz], [0, ridge[1] - .04, z - dz], .035)
      // 扇形收邊：每跨一個弧
      for (let i = 0; i < 5; i++) {
        const p = t => [s * (crown[0] - .5 * Math.sin(t * Math.PI) + .1), crown[1] - .02 + .06 * Math.sin(t * Math.PI), z - t * 3]
        bar(0xc9c5b8, p(i / 5), p((i + 1) / 5), .07)
      }
    }
    lamp(0xffffff, s * 5.35, 5.72, (FROM + TO) / 2, .17, .13, FROM - TO, { gain: 1.9 })
    slab(0x8b8d8a, s * 5.55, 5.86, (FROM + TO) / 2, .62, .14, FROM - TO)
    // 二樓立面：每 3 公尺換一種材質
    for (let k = 0; k < bays; k++) {
      const z = FROM - 1.5 - k * 3, store = z < -18 && z > -34
      const low = store ? 4.55 : 3.15, face = [0x8b8579, 0x33302e, 0x9c9a94, 0x5d3a2b, 0x74787b, 0xa08f6c, 0x4a2326][(k * 3 + (s > 0 ? 2 : 0)) % 7]
      slab(face, s * 6.05, (low + 5.9) / 2, z, .16, 5.9 - low, 2.96)
      slab(dark, s * 5.95, low + .04, z, .06, .08, 2.96)
      if (k % 3 !== 1) slab(0x1d2227, s * 5.955, 5.15, z, .03, .7, 2.1)
      if (z < -47) {
        slab(0x24211f, s * 6.1, 1.6, z, .16, 3.2, 3)
        lamp([0xffe9c4, 0xf3f6ff, 0xffd9a0][k % 3], s * 6, 1.35, z, .03, 2.3, 2.5, { gain: .62 })
      }
      // 直式袖看板，兩面都看得到
      const n = k * 2 + (s > 0 ? 1 : 0)
      const [name, bg, fg, sub] = [['くすり', '#f7f7f2', '#c9252d', 'DRUG'], ['眼鏡', '#1f63c4', '#fff', 'OPTICAL'], ['らーめん', '#b5201f', '#fff', ''], ['珈琲', '#3a2a20', '#f2dfb6', 'COFFEE'], ['質', '#f2f0e6', '#1a1a1a', '買取'], ['お茶', '#2f6b45', '#fff', 'TEA'], ['時計', '#14181d', '#e9c97a', 'WATCH'], ['くつ', '#f1c51e', '#1a1a1a', 'SHOES'], ['たこ焼', '#d8412a', '#fff7d6', ''], ['呉服', '#f4efe2', '#5b2350', 'KIMONO'], ['化粧品', '#e67fa6', '#fff', 'COSME'], ['寿司', '#f7f4ea', '#1d2f6b', 'SUSHI']][n * 5 % 12]
      const w = .82, h = name.length > 2 ? 1.9 : 1.55, x = s * 4.72, y = 4.5 - n % 3 * .22, zz = z + (s > 0 ? .7 : -.5)
      slab(0x202327, x, y, zz, w + .07, h + .07, .2)
      slab(0x202327, s * 5.45, y + h * .35, zz, .75, .05, .05)
      slab(0x202327, s * 5.45, y - h * .35, zz, .75, .05, .05)
      if (k < 13) {
        signs.add(lightbox(name, bg, fg, sub), x, y, zz + .104, w, h, { scale: 1.1 })
        signs.add(lightbox(name, bg, fg, sub), x, y, zz - .104, w, h, { yaw: Math.PI, scale: .5 })
      } else lamp(bg, x, y, zz, w, h, .22, { gain: .9 })
    }
    // 兩側橫丁：天花、盡頭店面（可行走範圍外）
    for (const [a, b] of s < 0 ? [[-10.7, -18], [-34, -62]] : [[-10.7, -18], [-45.4, -62]]) {
      slab(0x3a3836, s * 14.6, 4.62, (a + b) / 2, 17, .12, a - b)
      slab(0x5b544a, s * 22.4, 2.3, (a + b) / 2, .2, 4.6, a - b)
      for (let z = a - 1.6; z > Math.max(b, -48); z -= 3.1) {
        lamp(0xffdfae, s * 22.27, 1.35, z, .03, 2.2, 2.5, { gain: .6 })
        slab([0x7a2a2a, 0x27465c, 0x3d5a41][Math.round(-z) % 3], s * 22.2, 2.9, z, .1, .55, 2.7)
        lamp(0xfff1d2, s * 11, 4.54, z, .3, .04, 1.6, { gain: 1.5 })
        lamp(0xfff1d2, s * 18, 4.54, z, .3, .04, 1.6, { gain: 1.5 })
      }
    }
    slab(0x5b544a, s * 14.6, 2.3, -47.3, 16.8, 4.6, .2)
    for (const z of [-15.6, -29, -42.4]) tube(0x555555, [s * 2.6, 6.7, z], [s * 2.6, 8.2, z], .02)
  }
  // 橫跨走道的布旗
  for (const [i, z] of [-15.6, -29, -42.4].entries()) {
    const cloth = (c, w, h) => {
      const [a, b] = [['#c22f2a', '#f7efe0'], ['#1f5b8f', '#f4f1e6'], ['#c22f2a', '#f7efe0']][i]
      fill(c, a, 0, 0, w, h)
      c.fillStyle = b; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(w * (k + .5) / 9, h * .93, w * .035, 0, 7); c.fill() }
      text(c, ['新春 初売り', '冬の大売出し', 'ようこそ 大阪へ'][i], w / 2, h * .42, h * .42, b, { align: 'center', max: w * .9 })
      text(c, ['NEW YEAR SALE', 'WINTER SALE', 'WELCOME TO OSAKA'][i], w / 2, h * .74, h * .13, b, { align: 'center' })
    }
    signs.add(cloth, 0, 5.95, z + .02, 5.4, 1.5, { scale: .8 })
    signs.add(cloth, 0, 5.95, z - .02, 5.4, 1.5, { yaw: Math.PI, scale: .4 })
    tube(0x555555, [-5.9, 6.72, z], [5.9, 6.72, z], .025)
  }
  // 入口橫額
  slab(dark, 0, 5.4, -10.5, 12.2, 1.5, .3)
  for (const s of [-1, 1]) slab(0x8f8a7e, s * 5.95, 2.4, -10.5, .4, 4.8, .5)
  signs.add((c, w, h) => { fill(c, '#23262b', 0, 0, w, h); text(c, '心斎橋筋商店街', w / 2, h * .4, h * .5, '#f3efe4', { align: 'center', max: w * .92 }); text(c, 'SHINSAIBASHI-SUJI', w / 2, h * .82, h * .2, '#d9b46a', { align: 'center' }) }, 0, 5.4, -10.34, 11.8, 1.36)
  taxFreeHall({ slab, lamp, signs, solid })
  // 盡頭：街口的天光
  slab(0x2a2c2e, 0, 7.4, -61.8, 13, 3, .2)
  signs.add((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfe8ee'); g.addColorStop(1, '#a7aeb0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) fill(c, ['#8c949a', '#a9a295', '#77808a'][i % 3], w * i / 14, h * (.25 + i * 7 % 5 * .08), w / 14, h) }, 0, 3, -61.6, 12, 6, { scale: .3 })
  signs.finish()

  const back = Math.PI
  bystanders(group, [
    ['pack', -1.6, -7.6, back], ['long', 4.4, -8.4, 1.4], ['case', 8.6, -7.8, -1.2], ['phone', -9.4, -8.2, .6], ['stand', 7.6, 4.2, back],
    // 商店街：多半背對玩家往前走的方向，也有迎面來的
    ['pack', -1.6, -15.4, back], ['long', -.7, -15.7, back + .1], ['stand', 1.5, -18.6, .1], ['case', -3.5, -18.4, back - .2],
    ['long', 3.3, -20.9, .2], ['phone', -4.1, -21.8, 1.5], ['stand', -1.3, -22.6, back], ['pack', 1, -23.6, back + .15], ['long', 1.9, -23.9, back],
    ['stand', -2.6, -26.4, .1], ['case', 3.7, -27, back + .4], ['phone', 4.2, -29.6, -1.5], ['pack', -.6, -28.8, back], ['long', -3.8, -31.4, back - .3],
    ['stand', 1.9, -32.2, 0], ['long', -1.7, -34.2, back], ['pack', 3, -35.4, back],
    ['stand', -3.2, -45.4, back], ['pack', 2.7, -48.4, .1], ['long', -1.1, -50, back], ['case', 1.2, -51.6, back], ['stand', -2.8, -53, .2], ['phone', 3.4, -54.4, back]
  ])
  finish({ mirror: true })
}

// Each interactive shelf retains its own transform and label. Combine solid
// colour variants of the same primitive without touching textured merchandise.
export function displayRack(rack) {
  const byShape=new Map()
  for(const child of rack.children) {
    const mat=child.material
    if(!child.isMesh || child.name || !mat.isMeshStandardMaterial || mat.map ||
       mat.transparent || mat.emissive.getHex() || mat.metalness) continue
    const geo=child.geometry
    const key=geo.type+JSON.stringify(geo.parameters)
    if(!byShape.has(key)) byShape.set(key,[])
    byShape.get(key).push(child)
  }
  for(const parts of byShape.values()) {
    if(parts.length<3) continue
    const mesh=new T.InstancedMesh(parts[0].geometry,new T.MeshStandardMaterial(),parts.length)
    mesh.name='陳列商品'
    parts.forEach((p,i)=>{
      p.updateMatrix()
      mesh.setMatrixAt(i,p.matrix)
      mesh.setColorAt(i,p.material.color)
      p.removeFromParent()
    })
    rack.add(mesh)
  }
  return rack
}
