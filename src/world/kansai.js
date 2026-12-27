import * as T from 'three'
import { box, rod, ball, glow, surface, paint } from './materials.js'
import { traveller } from './people.js'
import { KANSAI_VIEWS } from './realViews.js'

/**
 * 關西機場 T1 到達大廳（1F）→ 手扶梯 → 2F 連絡通路 → 關西空港站改札（2F）。
 *
 * 依據：
 * - JR 西日本構內圖（2025-03-15）https://eki.jr-odekake.net/premises/0622602_8f02dfc2-8d5c-4f53-ab76-4a33728b7ca6.pdf
 * - 南海立體構內圖（2019-03-29）https://www.nankai.co.jp/sites/default/files/imce/pdf/library/traffic/jikoku/pdf/kansaiairport/kansaiairport_190329.pdf
 * - Wikimedia Commons 現場照片（連結見 realViews.js）
 * 相對位置照圖；平面圖沒有標尺寸，樓高與距離是目測並縮短過的。
 */
const F2 = 5
const TOP = 5, FOOT = 14 // 手扶梯頂端／底端的 x
const LANE = [-11.1, -9.2]
const GATE_X = 6.4
const NAVY = '#1b2a4e', RED = '#d8332a', JR = '#1450a3', JR_LIGHT = '#1c8fd6', YELLOW = '#f2b705'

export function kansaiGround(x, z) {
  if (z < -14) return F2
  if (z > LANE[1]) return 0
  if (x <= TOP) return F2
  return x < FOOT ? F2 * (FOOT - x) / (FOOT - TOP) : 0
}

const FONT = '"Noto Sans CJK JP","Yu Gothic","Hiragino Sans","Microsoft JhengHei",sans-serif'
/** 印刷看板。items: [文字, x 比例, y 比例, 字高比例, 顏色, 對齊]；blocks: [顏色, x, y, w, h]（皆為 0–1）。 */
function printed(w, h, bg, items = [], blocks = [], repeat = 1) {
  const k = Math.min(260, 2048 / w)
  const map = paint(Math.round(w * k), Math.round(h * k), c => {
    const W = c.canvas.width, H = c.canvas.height
    c.fillStyle = bg
    c.fillRect(0, 0, W, H)
    for (const [color, x, y, bw, bh] of blocks) { c.fillStyle = color; c.fillRect(x * W, y * H, bw * W, bh * H) }
    c.textBaseline = 'middle'
    for (const [text, x, y, size, color = '#fff', align = 'left', max = 1] of items) {
      c.font = `bold ${Math.round(size * H)}px ${FONT}`
      c.fillStyle = color
      c.textAlign = align
      c.fillText(text, x * W, y * H, max * W)
    }
  })
  const m = new T.MeshBasicMaterial({ map, color: 0xdadada, toneMapped: false })
  m.name = items.map(i => i[0]).join('｜')
  return m
}
function board(p, w, h, bg, items, x, y, z, yaw = 0, blocks = []) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  p.add(g)
  box(g, 0x23262b, 0, 0, -.05, w + .06, h + .06, .09)
  const face = new T.Mesh(new T.PlaneGeometry(w, h), printed(w, h, bg, items, blocks))
  face.name = 'sign:' + face.material.name
  g.add(face)
  return g
}
/** 沿 z 延伸、斷面是圓弧的板；文字由 -z 讀向 +z（人面向 +x 看）。 */
function arc(p, material, cx, cy, r, from, to, z0, z1, segments = 14) {
  const pos = [], uv = [], index = []
  for (let i = 0; i <= segments; i++) {
    const a = from + (to - from) * i / segments, x = cx - r * Math.cos(a), y = cy + r * Math.sin(a)
    pos.push(x, y, z0, x, y, z1)
    uv.push(0, i / segments, 1, i / segments)
    if (i) { const k = i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  p.add(mesh)
  return mesh
}
const pane = (color = 0x9fc6cf, opacity = .2) => new T.MeshStandardMaterial({ color, transparent: true, opacity, roughness: .08, metalness: .2, depthWrite: false, side: T.DoubleSide })
const wall = (type, w, h) => surface(type, Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 4)))

/** 自動改札機一台：走道方向是 x。 */
function gateMachine(color, flap) {
  const g = new T.Group()
  box(g, 0xb9bbbd, 0, .5, 0, 1.75, 1, .24)
  box(g, 0x24272c, 0, 1.02, 0, 1.8, .06, .28)
  for (const s of [-1, 1]) {
    box(g, color, s * .86, .62, 0, .06, .62, .26)
    box(g, 0x24272c, s * .5, 1.06, 0, .34, .035, .2)
    box(g, glow(0x3fe6b4), s * .895, .8, 0, .012, .1, .1)
  }
  for (const s of [-1, 1]) box(g, flap, s * .42, .74, .26, .05, .42, .3)
  return g
}
function gateRow(name, count, color, flap) {
  const g = new T.Group()
  g.name = name
  for (let i = 0; i < count; i++) {
    const m = gateMachine(color, flap)
    m.position.z = (i - (count - 1) / 2) * 1.05
    g.add(m)
  }
  return g
}
function ticketMachine(p, x, z, color) {
  box(p, 0xd4d6d6, x, F2 + .95, z, .55, 1.9, 1)
  box(p, color, x + .285, F2 + 1.72, z, .02, .26, .96)
  box(p, glow(0x7fd0ff), x + .285, F2 + 1.3, z, .02, .42, .62)
  box(p, 0x2a2d31, x + .29, F2 + .85, z, .04, .24, .7)
}

function lobby(k) {
  const g = k.group
  const clay = (w, h) => wall('terracotta', w, h)
  // 大廳往左一路延伸：玩家走不到的部分只做視覺縱深
  box(g, surface('arrivaltile', 16, 8), -45, -.16, -3, 51, .32, 26)
  // 對面牆：上方是整片磚紅大板，中間開口接 2F 連絡通路
  box(g, clay(20, 9), 15.8, 12, -14.3, 23.6, 14, .5)
  box(g, clay(9, 9), 15.8, 2.5, -14.3, 23.6, 5, .5)
  box(g, clay(40, 14), -34, 9.5, -14.3, 60, 19, .5)
  box(g, clay(8, 9), 0, 13.7, -14.3, 8.2, 10.6, .5)
  k.solid(15.8, -14.1, 23.6, .3, '到達大廳牆面')
  // 入境側：到達口與磚紅牆
  box(g, clay(16, 14), 15.6, 9.5, 8.4, 13.6, 19, .6)
  box(g, clay(60, 14), -28, 9.5, 8.4, 66, 19, .6)
  box(g, clay(4, 11), 7, 11.2, 8.4, 4.2, 15.6, .6)
  for (const s of [-1, 1]) {
    box(g, 0x4c5157, 7 + s * 1.95, 1.7, 8.1, .12, 3.4, .16)
    box(g, pane(0xcfe6ea, .35), 7 + s * .95, 1.6, 8.1, 1.85, 3.2, .05)
  }
  board(g, 5.6, .8, NAVY, [['国際線到着', .05, .36, .42], ['International Arrivals', .05, .76, .24, '#cfd6e6'], ['出口', .95, .36, .42, '#f2c200', 'right'], ['EXIT', .95, .76, .24, '#f2c200', 'right']], 7, 3.95, 7.98, Math.PI)
  // 大柱與跨越大廳的空橋
  for (const [x, z, w, d] of [[-4.6, 5.4, 4.4, 4.4], [18.8, 5.8, 4, 4], [-26, 5, 5, 5], [-40, 5, 5, 5]]) box(g, clay(w, 17), x, 9, z, w, 18, d)
  k.solid(-4.6, 5.4, 4.4, 4.4, '結構柱')
  k.solid(18.8, 5.8, 4, 4, '結構柱')
  for (const [x, y] of [[-15, 8.2], [-15, 12.6], [-33, 8.2], [-33, 12.6], [-48, 10]]) {
    box(g, clay(4, 1), x, y, -3, 4, 1.3, 23)
    for (const s of [-1, 1]) {
      box(g, pane(0xbfe0dc, .28), x + s * 1.95, y + 1.25, -3, .04, 1.2, 22.6)
      box(g, 0xd6d9da, x + s * 1.95, y + 1.88, -3, .07, .06, 22.6)
    }
  }
  // 屋頂：桁架＋長條天窗（18:35 的一月，天已經黑了）
  box(g, surface('ribbed', 12, 6), -20, 19.4, -3, 94, .3, 24)
  const night = new T.MeshStandardMaterial({ color: 0x33405e, emissive: 0x4a5c86, emissiveIntensity: .75, roughness: .3 })
  const steel = 0xc9ccce
  for (let x = 20; x > -62; x -= 9) {
    for (const z of [-9.5, -6.7, -3.9, -1.1]) for (const dx of [-2, 0, 2]) box(g, night, x - 4.5 + dx, 19.2, z, 1.75, .12, 1.3)
    rod(g, steel, [x, 17.2, -14], [x, 17.2, 8], .11)
    rod(g, steel, [x, 18.9, -14], [x, 18.9, 8], .08)
    for (let z = -14; z < 8; z += 3.6667) rod(g, steel, [x, 17.2, z], [x, 18.9, z + 1.8333], .05)
    rod(g, steel, [x, 17.2, -3], [x - 9, 18.9, -8.5], .05)
    rod(g, steel, [x, 17.2, -3], [x - 9, 18.9, 2.5], .05)
  }
  // 現場很好認的兩樣：藍色空調塔、黃色燈頭的路燈
  for (const [x, z] of [[-9, .2], [19.2, -5.6], [-21, -7], [-30, -1]]) {
    box(g, 0x2f6fa3, x, 1.9, z, 1.15, 3.8, 1.15)
    box(g, 0x24567f, x, 3.88, z, 1.25, .18, 1.25)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box(g, 0x1c3f5d, x + s * .585, 3.05 + i * .11, z, .02, .05, .82)
    k.solid(x, z, 1.15, 1.15, '空調塔')
  }
  for (const [x, z] of [[-10.6, 3], [2.2, -5.4], [16.2, 1.4], [-24, 1], [-38, 0]]) {
    rod(g, 0x74787c, [x, 0, z], [x, 4.6, z], .07)
    for (const s of [-1, 1]) {
      rod(g, 0x74787c, [x, 4.45, z], [x + s * .75, 4.75, z], .035)
      ball(g, 0xf0b90b, x + s * .95, 4.72, z, .36, .1, .22)
      box(g, glow(0xfff1cf), x + s * .95, 4.62, z, .5, .03, .28)
    }
    k.solid(x, z, .3, .3, '燈柱')
  }
  // 導盲帶：沿大廳長向走，再岔向手扶梯
  k.paving(-19, -3.4, 82, .32)
  k.paving(7, 2.2, .32, 11)
  k.paving(16.6, -6.9, .32, 6.7)
  k.paving(15.6, -10.15, 1.7, .32)

  // 2F 樓板下方：便利商店門面
  box(g, 0xe9e7e0, -.4, 1.9, -9.55, 10.6, 3.8, .3)
  box(g, 0x1d63ad, -.4, 3.25, -9.36, 10.6, .62, .06)
  board(g, 4.2, .5, '#1d63ad', [['LAWSON', .5, .54, .74, '#fff', 'center']], -.4, 3.25, -9.28)
  box(g, glow(0xc9bda4), -.4, 1.42, -9.38, 7.6, 2.6, .04)
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) box(g, [0xc65a3a, 0x3f7f5a, 0xd9b44a, 0x3b5f96][(i * 3 + j) % 4], -3.7 + i * .95, .55 + j * .55, -9.34, .72, .3, .05)
  k.solid(-10.2, -11.7, 11.8, 4.6, '商店')
  box(g, clay(14, 5), -11, 2.4, -9.5, 10.6, 4.8, .3)
  board(g, 1.05, 1.5, NAVY, [['トイレ', .5, .8, .13, '#fff', 'center'], ['Toilets', .5, .92, .08, '#fff', 'center'], ['←  WC', .5, .4, .26, '#fff', 'center']], -8, 2.2, -9.28)

  // 手推車、旅客椅
  for (let i = 0; i < 7; i++) {
    const x = -8.4 - i * .42
    box(g, 0x9aa0a4, x, .32, -5.8, .06, .06, .9)
    box(g, 0x9aa0a4, x, .62, -5.42, .34, .72, .05)
    box(g, 0x2d5f8f, x, 1.02, -5.34, .06, .07, .8)
  }
  k.solid(-9.7, -5.7, 3.3, 1, '行李推車')
  for (const x of [11.2, 13.1]) {
    for (let i = 0; i < 3; i++) {
      box(g, 0x343a42, x - .56 + i * .56, .45, 4.9, .5, .07, .48)
      box(g, 0x343a42, x - .56 + i * .56, .78, 5.16, .5, .56, .06).rotation.x = -.16
    }
    box(g, 0xa4a8ab, x, .38, 4.95, 1.7, .05, .07)
    for (const s of [-1, 1]) box(g, 0xa4a8ab, x + s * .7, .19, 4.95, .06, .38, .5)
    k.solid(x, 4.95, 1.75, .7, '候機椅')
  }
  // 走不到的兩端用伸縮圍欄收邊
  for (const x of [-15.6, 21.6]) {
    for (let z = -8; z <= 6; z += 2) { rod(g, 0x8e9498, [x, 0, z], [x, .98, z], .035); rod(g, 0x5d6266, [x, 0, z], [x, .04, z], .17) }
    box(g, 0x1c4f86, x, .9, -1, .02, .07, 14)
  }

  // 牆面：航班看板與大幅燈箱
  board(g, 3.6, 1.7, '#0d1016', [['到着 Arrivals', .04, .14, .15, '#f2c200'], ...[0, 1, 2, 3].flatMap(i => [[['17:55', '18:05', '18:20', '18:35'][i], .05, .36 + i * .17, .12, '#fff'], ['国際線 T1', .34, .36 + i * .17, .11, '#cfd6e6'], [['到着', '到着', '到着', '予定'][i], .95, .36 + i * .17, .12, i < 3 ? '#6fe08b' : '#f2c200', 'right']])], -4.6, 2.6, 3.14)
  board(g, 7.4, 2.9, '#24506b', [['関西国際空港', .06, .34, .2], ['KANSAI INTERNATIONAL AIRPORT', .06, .62, .1, '#d6e4ec']], 11.6, 11.4, -13.98)
  box(g, 0x3a4148, 17.2, .55, 3.4, .5, 1.1, 2.6)
  box(g, 0xd9d4c8, 17.2, 1.12, 3.4, .62, .06, 2.8)
  board(g, 2.6, .5, NAVY, [['ⓘ 案内 Information', .5, .53, .56, '#fff', 'center']], 16.9, 2.35, 3.4, -Math.PI / 2)
  k.solid(17.2, 3.4, .7, 2.8, '案內櫃檯')

  // 懸吊指標（深藍底白字，鐵道在 2F）
  const hang = (x, y, z, ...rest) => {
    for (const s of [-1, 1]) rod(g, 0x55595d, [x + s * 1.9, y + .4, z - .05], [x + s * 1.9, 8, z - .05], .025)
    return board(g, 4.9, .82, NAVY, ...rest)
  }
  hang(9.4, 4.25, -3.2, [['鉄道', .2, .36, .46], ['Railways  2F', .2, .77, .25, '#cfd6e6'], ['↗', .05, .5, .8], ['バス・タクシー', .95, .36, .3, '#fff', 'right'], ['Bus / Taxi  1F', .95, .77, .23, '#cfd6e6', 'right']], 9.4, 4.25, -3.2)
  board(g, 3.4, .74, NAVY, [['↖ 2F', .04, .5, .62, '#f2c200'], ['鉄道 Railways', .36, .34, .36], ['JR・南海', .36, .74, .28, '#cfd6e6']], 15.8, 3.2, -13.95)
}

function escalator(k) {
  const g = k.group
  const run = FOOT - TOP, length = Math.hypot(run, F2), slope = Math.atan2(F2, run)
  const mid = [(FOOT + TOP) / 2, F2 / 2]
  const skirt = surface('terracotta', 2, 1)
  const slab = (m, z, y, h, d, extra = .3) => { const b = box(g, m, mid[0], mid[1] + y, z, length + extra, h, d); b.rotation.z = -slope; return b }
  slab(0x2a2d31, -11.2, -.34, .5, 4.1)
  const lanes = [(LANE[0] + LANE[1]) / 2, -12.25]
  for (const z of lanes) {
    // 踏階：頂面貼著地面高度，走起來腳不會懸空
    const steps = 26
    for (let i = 0; i < steps; i++) {
      const x = TOP + (i + .5) * run / steps, y = kansaiGround(x, -10)
      box(g, 0x3b4046, x, y - .1, z, run / steps, .2, 1.3)
      box(g, 0xd9b021, x + run / steps / 2 - .015, y + .002, z, .03, .012, 1.3)
    }
  }
  for (const z of [LANE[1] - .04, -11.22, -13.25]) {
    slab(pane(0xb9dcdc, .3), z, .62, .86, .03)
    slab(0x8c2f2a, z, 1.06, .09, .1, .5)
    slab(0xb9bdbf, z, .16, .16, .24)
  }
  slab(skirt, LANE[1] + .1, -.62, 1.15, .14)
  // 側裙下方的三角形磚紅牆，從 1F 看不到樓梯底下
  for (let i = 0; i < 9; i++) {
    const x = TOP + i + .5, h = Math.max(.1, kansaiGround(x, -10) - .55)
    box(g, surface('terracotta', 1, 1), x, h / 2, LANE[1] + .08, 1, h, .16)
  }
  k.solid((TOP + FOOT) / 2 - .2, LANE[1] - .04, run - .5, .16, '手扶梯扶手')
  k.solid((TOP + FOOT) / 2, -12.55, run, 2.8, '下行手扶梯')
  box(g, 0x9b9fa2, FOOT + .55, .012, lanes[0], 1.1, .02, 1.5)
  box(g, 0x9b9fa2, FOOT + .55, .012, lanes[1], 1.1, .02, 1.5)
  board(g, .62, 1.5, '#e8cdb9', [['NO CARTS', .5, .3, .07, '#6a2a1c', 'center'], ['カートは', .5, .52, .07, '#6a2a1c', 'center'], ['ご遠慮ください', .5, .62, .055, '#6a2a1c', 'center']], FOOT + .9, .95, -11.2, Math.PI / 2)
  k.solid(FOOT + .9, -11.2, .25, .5, '手扶梯告示')

  // 2F 平台
  box(g, surface('arrivaltile', 3, 2), .5, F2 - .16, -11.6, 9, .32, 4.9)
  box(g, surface('terracotta', 3, 1), .5, F2 - .5, LANE[1] + .02, 9.2, 1.05, .2)
  box(g, pane(0xbfe0dc, .28), .5, F2 + .55, LANE[1], 9, 1.05, .04)
  box(g, 0xd6d9da, .5, F2 + 1.1, LANE[1], 9, .06, .08)
  k.solid(.4, LANE[1], 9.2, .2, '2F 欄杆')
  k.solid(-4.15, -11.6, .3, 5, '2F 牆')
  box(g, surface('terracotta', 1, 1), -4.2, F2 + 2, -11.6, .3, 4, 5)
  k.paving(.2, -14, .32, 0.1)
  box(g, surface('tenji', 8, .5), 2.4, F2 + .012, -10.15, 5, .014, .32)
  box(g, surface('tenji', .5, 32), 0, F2 + .012, -21.8, .32, .014, 23)
}

function bridge(k) {
  const g = k.group
  box(g, surface('stationtile', 3, 5), 0, F2 - .16, -22, 8, .32, 16.4)
  box(g, surface('ribbed', 2, 5), 0, F2 + 3.55, -22, 8.3, .2, 16.2)
  box(g, 0x11141a, 0, .03, -40, 120, .04, 50)
  for (const s of [-1, 1]) {
    box(g, 0x8f9396, s * 3.95, F2 + .25, -22, .2, .5, 16)
    box(g, pane(0x7d9db5, .22), s * 3.98, F2 + 1.9, -22, .05, 2.9, 16)
    for (let z = -14.6; z >= -29.6; z -= 2.5) box(g, 0xb9bcbe, s * 3.94, F2 + 1.8, z, .16, 3.6, .14)
    box(g, 0xb9bcbe, s * 3.86, F2 + 1, -22, .08, .06, 16)
    box(g, glow(0xfff2d8), s * 1.9, F2 + 3.42, -22, .22, .05, 15.4)
    k.solid(s * 4.05, -22, .35, 16.4, '連絡通路玻璃')
  }
  board(g, 6.4, .86, NAVY, [['↑', .04, .5, .8], ['鉄道のりば', .14, .36, .44], ['Railways  JR / NANKAI', .14, .78, .25, '#cfd6e6'], ['ホテル・エアロプラザ', .97, .36, .28, '#fff', 'right'], ['第2ターミナル T2', .97, .76, .26, '#cfd6e6', 'right']], 0, F2 + 2.95, -14.35)
}

function station(k) {
  const g = k.group
  const grey = (w, h) => wall('greypanel', w, h)
  const H = 6.6
  box(g, surface('stationtile', 10, 11), 0, F2 - .16, -47, 32.4, .32, 34)
  for (const x of [-7.4, 3.4]) box(g, 0x5d5750, x, F2 + .006, -46.6, 1.05, .012, 32.5)
  box(g, surface('tenji', .5, 50), 0, F2 + .014, -46, .32, .014, 32)
  box(g, surface('tenji', 9, .5), 2.9, F2 + .014, -53.2, 5.6, .014, .32)
  box(g, surface('tenji', 9, .5), 2.9, F2 + .014, -39.4, 5.6, .014, .32)

  // 天花板＋中央菱形天窗
  const lid = surface('ribbed', 5, 8)
  box(g, lid, -11.2, F2 + H, -47, 10, .2, 34)
  box(g, lid, 9.4, F2 + H, -47, 13.6, .2, 34)
  const vault = new T.MeshStandardMaterial({ color: 0xb9bec4, roughness: .55, side: T.DoubleSide })
  const mast = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) => {
    const q = new T.BufferGeometry()
    q.setAttribute('position', new T.Float32BufferAttribute([ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz], 3))
    q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
    q.setIndex([0, 1, 2, 0, 2, 3])
    q.computeVertexNormals()
    g.add(new T.Mesh(q, vault))
  }
  const y0 = F2 + H - .1, y1 = F2 + H + 3, cx = -1.8
  mast(-6.2, y0, -31, -6.2, y0, -63, cx - .1, y1, -58, cx - .1, y1, -35)
  mast(2.6, y0, -63, 2.6, y0, -31, cx + .1, y1, -35, cx + .1, y1, -58)
  mast(-6.2, y0, -31, 2.6, y0, -31, cx + .1, y1, -35, cx - .1, y1, -35)
  mast(2.6, y0, -63, -6.2, y0, -63, cx - .1, y1, -58, cx + .1, y1, -58)
  const cool = new T.MeshStandardMaterial({ color: 0xdfe8f2, emissive: 0xb9c9e2, emissiveIntensity: .7 })
  for (let i = 0; i < 24; i++) {
    const t = (i + .5) / 24, half = 1.25 * (t < .6 ? t / .6 : (1 - t) / .4)
    for (const s of [-1, 1]) {
      const rib = box(g, cool, cx + s * half * .5, y1 - .12 - half * .34, -35.6 - t * 21.6, Math.max(.05, half), .05, .42)
      rib.rotation.z = -s * .62
    }
  }
  rod(g, 0xe3e5e6, [cx, y1 - .06, -35], [cx, y1 - .06, -58], .07)
  const lamp = glow(0xfff0d6)
  for (const x of [-14, -11, -8, 4.4]) for (let z = -33; z >= -62; z -= 4) box(g, lamp, x, F2 + H - .12, z, .4, .04, .4)
  for (const x of [9, 12, 15]) for (let z = -33; z >= -62; z -= 4) box(g, lamp, x, F2 + 4.05, z, .34, .04, .34)

  // 右側：橫跨兩家的弧形看板。先紅（南海），再藍（JR）
  const ax = GATE_X + 1.35, ay = F2 + 4.35, r = 1.75
  const shell = new T.MeshStandardMaterial({ color: 0xb4b8bb, roughness: .34, metalness: .35, side: T.DoubleSide })
  arc(g, shell, ax, ay, r, -.95, 1.25, -63, -32.4, 18)
  for (let z = -61.4; z < -33; z += 2.55) arc(g, new T.MeshStandardMaterial({ color: 0x6f7376 }), ax, ay, r + .004, -.95, 1.25, z, z + .025, 12)
  const band = (z0, z1, bg, items) => {
    const m = arc(g, printed(z1 - z0, 1.3, bg, items), ax, ay, r + .012, -.3, .44, z0, z1, 10)
    m.name = 'sign:' + m.material.name
  }
  band(-46.6, -32.6, RED, [
    ['NANKAI', .04, .5, .42, '#fff', 'left', .16], ['なんば・新今宮・天下茶屋・和歌山市（泉佐野のりかえ）方面', .23, .33, .25, '#fff', 'left', .55],
    ['for NAMBA, SHIN-IMAMIYA, TENGACHAYA, WAKAYAMASHI (Change at IZUMISANO)', .23, .7, .17, '#fff', 'left', .55],
    ['南海線のりば', .82, .33, .3, '#fff', 'left', .15], ['NANKAI LINE', .82, .7, .2, '#fff', 'left', .15]])
  band(-62.8, -46.6, JR, [
    ['JR線のりば', .04, .33, .32], ['JR Line', .04, .7, .23], ['京都・新大阪・大阪・和歌山（日根野のりかえ）方面', .19, .33, .26], ['for Kyoto, Shin-Osaka, Osaka, Wakayama (Transfer at Hineno)', .19, .7, .19],
    ['JR', .8, .47, .72], ['JR西日本', .9, .5, .3]])
  box(g, 0x3a3d41, ax + 4.2, F2 + 4.1, -47.7, 8.8, .12, 31)
  box(g, grey(31, 3), GATE_X + 1.5, F2 + 5.2, -47.7, .12, 2.6, 31)
  // 弧形板下緣的入口牌
  const under = (z, w, bg, items, blocks) => board(g, w, .62, bg, items, GATE_X + .16, F2 + 2.6, z, -Math.PI / 2, blocks)
  under(-58.3, 5.2, '#f4f4f2', [['入口 Entrance', .03, .52, .42, '#222'], ['B  GATE  B', .7, .54, .8, '#fff', 'center']], [[JR_LIGHT, .4, 0, .6, 1]])
  under(-49.4, 5.2, '#f4f4f2', [['A  GATE  A', .3, .54, .8, '#fff', 'center'], ['入口 Entrance', .97, .52, .42, '#222', 'right']], [[JR_LIGHT, 0, 0, .6, 1]])
  under(-39.4, 4.6, '#f4f4f2', [['南海線 入口', .05, .52, .5, '#c22a22'], ['NANKAI Entrance', .96, .52, .36, '#333', 'right']])
  for (const z of [-32.6, -46.6, -63]) {
    rod(g, 0xa9adb0, [GATE_X + .5, F2, z], [GATE_X + .5, F2 + H, z], .55)
    k.solid(GATE_X + .5, z, 1.1, 1.1, '圓柱')
  }
  for (const x of [-6.9]) for (const z of [-36, -57]) { rod(g, 0xa9adb0, [x, F2, z], [x, F2 + H, z], .42); k.solid(x, z, .84, .84, '圓柱') }

  // 改札內：同一片地坪，看得到往 1F 月台的指標
  box(g, grey(31, 4), 15.9, F2 + 2, -47, .2, 4.2, 33)
  box(g, grey(10, 4), 11.4, F2 + 2, -46.6, 9, 4, .18)
  board(g, 3.6, 2.3, '#17191d', [['3・4', .5, .2, .24, '#fff', 'center'], ['はるか HARUKA', .5, .46, .13, '#8fd0ff', 'center'], ['天王寺・大阪・京都方面', .5, .63, .1, '#fff', 'center'], ['↓ のりば 1F', .5, .84, .13, '#f2c200', 'center']], 13.4, F2 + 2.3, -54, -Math.PI / 2)
  board(g, 3.2, 2.1, RED, [['1・2', .5, .22, .26, '#fff', 'center'], ['なんば方面', .5, .52, .16, '#fff', 'center'], ['↓ のりば 1F', .5, .8, .14, '#fff', 'center']], 12.4, F2 + 1.5, -39.4, -Math.PI / 2)
  for (const [z, w, color] of [[-34.6, 2.6, RED], [-44.4, 2.8, RED]]) {
    box(g, grey(3, 3), GATE_X + .6, F2 + 1.3, z, 1, 2.6, w)
    board(g, w - .3, 1.7, color, [['きっぷうりば', .5, .3, .15, '#fff', 'center'], ['窓口はこちら', .5, .62, .14, '#fff', 'center']], GATE_X + .06, F2 + 1.5, z, -Math.PI / 2)
  }
  box(g, 0x16181c, GATE_X + .5, F2 + 1.25, -53.9, .5, 2.5, 3)
  board(g, 1.7, 1.3, '#1f6fae', [['JR 特急はるか', .5, .28, .16, '#fff', 'center'], ['天王寺・大阪・京都', .5, .52, .12, '#fff', 'center'], ['HARUKA', .5, .77, .18, '#cfeaff', 'center']], GATE_X + .22, F2 + 1.55, -53.4, -Math.PI / 2)
  board(g, .9, 1.9, '#16181c', [['ⓘ', .5, .3, .2, '#fff', 'center'], ['Information', .5, .6, .09, '#fff', 'center'], ['地図・時刻表', .5, .72, .09, '#fff', 'center']], GATE_X + .22, F2 + 1.3, -54.85, -Math.PI / 2)
  k.solid(GATE_X + .6, -47.8, 2, 30.6, '改札')

  const red = gateRow('南海改札', 5, 0xc9cdd0, 0xe0568d)
  red.position.set(GATE_X, F2, -39.4)
  g.add(red)
  const farGate = gateRow('JR改札 A', 3, 0x1c69b5, 0x22252a)
  farGate.position.set(GATE_X, F2, -49.4)
  g.add(farGate)
  const blue = gateRow('JR改札 B', 5, 0x1c69b5, 0x22252a)
  blue.position.set(GATE_X, F2, -58.3)
  g.add(blue)
  for (const z of [-57.2, -59.4]) {
    const decal = new T.Mesh(new T.PlaneGeometry(.95, .95), printed(1, 1, '#23262b', [['QR', .5, .55, .5, '#fff', 'center']]))
    decal.rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
    decal.position.set(4.1, F2 + .012, z)
    g.add(decal)
  }

  // 改札內盡頭是一排窗，看得到外面的夜色
  box(g, grey(10, 1), 11.2, F2 + .55, -63.5, 9.6, 1.1, .25)
  box(g, grey(10, 1), 11.2, F2 + 3.5, -63.5, 9.6, 1.4, .25)
  box(g, 0x24364f, 11.2, F2 + 1.95, -63.6, 9.6, 1.8, .06)
  for (let x = 7; x < 16; x += 1.8) box(g, 0xa4a8aa, x, F2 + 1.95, -63.45, .1, 1.8, .16)

  // 左側：售票處。靠航廈是南海，往裡是 JR
  box(g, grey(34, 7), -12.2, F2 + H / 2, -46.8, .4, H, 33.6)
  const office = (z, w, color, title, sub) => {
    box(g, 0x2b2e33, -11.95, F2 + 1.6, z, .1, 3, w)
    box(g, glow(0xf3f0e6), -11.88, F2 + 1.45, z, .04, 1.5, w - .5)
    box(g, 0xe3dfd6, -11.6, F2 + .5, z, .7, 1, w - .3)
    board(g, w, .62, color, [[title, .03, .52, .56], [sub, .97, .52, .4, '#fff', 'right']], -11.72, F2 + 3.2, z, Math.PI / 2)
  }
  office(-42.2, 7.6, '#9c1f22', 'きっぷうりば', 'NANKAI Tickets')
  board(g, 7.6, 1.7, RED, [['OSAKA', .04, .24, .16], ['to NAMBA!', .04, .58, .42], ['南海電鉄　なんば行き', .97, .84, .13, '#fff', 'right']], -11.96, F2 + 4.5, -42.2, Math.PI / 2)
  office(-51.4, 8.4, '#15428c', 'JRのきっぷの購入はこちら', 'Tickets')
  board(g, 8.4, 1.7, '#1b84c7', [['Direct access to Osaka, Kyoto', .04, .28, .2], ['JR 特急はるか HARUKA', .04, .64, .3], ['天王寺・大阪・新大阪・京都', .97, .88, .13, '#fff', 'right']], -11.96, F2 + 4.5, -51.4, Math.PI / 2)
  for (const z of [-48.6, -49.8, -51, -52.2, -53.4]) ticketMachine(g, -11.4, z, 0x3f9b46)
  board(g, 4.4, .8, '#4aa53c', [['みどりの窓口', .05, .36, .42], ['JR Ticket Office', .05, .78, .27], ['受取 Pick-up', .96, .5, .3, '#fff', 'right']], -11.9, F2 + 3.1, -59, Math.PI / 2)
  box(g, pane(0xcfe8dc, .3), -11.9, F2 + 1.35, -59, .06, 2.7, 4.4)
  k.solid(-11.7, -46.8, 1.3, 33.6, '售票處')
  // 南海服務中心：靠航廈的轉角，外牆分別指 T1 / T2
  box(g, grey(5, 6), -9.6, F2 + H / 2, -33, 5.2, H, 4.6)
  k.solid(-9.6, -33, 5.2, 4.6, '南海服務中心')
  board(g, 4.3, 1.5, '#f5f3f0', [['NANKAI', .5, .3, .36, '#1d1d1f', 'center'], ['TICKET INFORMATION', .5, .82, .22, '#fff', 'center']], -6.94, F2 + 3.8, -33, Math.PI / 2, [[RED, 0, .64, 1, .36]])
  box(g, glow(0xf3f0e6), -6.97, F2 + 1.35, -33, .04, 2.1, 3.8)

  // 靠航廈側：回頭看是 Terminal 1
  for (const s of [-1, 1]) box(g, grey(11, 6), s * 10.1, F2 + H / 2, -30.1, 12.2, H, .3)
  box(g, grey(8, 3), 0, F2 + 5.1, -30.1, 8.1, 3, .3)
  k.solid(-10.1, -30.1, 12.2, .35, '車站外牆')
  k.solid(10.1, -30.1, 12.2, .35, '車站外牆')
  board(g, 6, 1.5, '#0c1220', [['Terminal 1', .5, .24, .34, '#fff', 'center'], ['← 国際線', .17, .74, .22, '#fff', 'center'], ['↑ 国内線', .5, .74, .22, '#fff', 'center'], ['国際線 →', .83, .74, .22, '#fff', 'center']], 0, F2 + 4.5, -30.35, Math.PI, [['#17a6b8', .01, .52, .32, .44], ['#2a3f8f', .34, .52, .32, .44], ['#17a6b8', .67, .52, .32, .44]])

  // 盡頭：飯店・Aeroplaza・T2 方向
  box(g, grey(18, 7), -2.5, F2 + H / 2, -63.6, 19.6, H, .3)
  k.solid(-2.5, -63.5, 19.6, .5, '車站盡頭')
  board(g, 6.4, .95, YELLOW, [['T2', .1, .5, .56, '#1d1d1f', 'center'], ['第2ターミナル', .2, .34, .38, '#1d1d1f'], ['Terminal 2', .2, .76, .25, '#1d1d1f'], ['エアロプラザ', .94, .34, .34, '#1d1d1f', 'right'], ['Hotel / Aeroplaza', .94, .76, .24, '#1d1d1f', 'right']], -3, F2 + 4.4, -63.4)
  board(g, 4.8, 2.1, '#c8174b', [['BAGGAGE DELIVERY', .5, .22, .19, '#fff', 'center'], ['手荷物一時預かり・配送', .5, .46, .13, '#fff', 'center'], ['AIRPORT ⇄ HOTEL', .5, .8, .16, '#1d1d1f', 'center']], -5.6, F2 + 1.5, -63.4, 0, [['#ffffff', 0, .64, 1, .36]])
}

const TRAVELLERS = [
  // [造型, x, z, 來回範圍, 站立朝向, 是否在 2F]
  [{ coat: 0x3a3f47, backpack: 0x20242a, height: 1.74 }, -12.4, 1.4, 4.5, 0, false],
  [{ coat: 0x7d6a55, longHair: true, suitcase: 0xb9a13c, height: 1.6 }, 4.4, 1.2, 2.6, 0, false],
  [{ coat: 0x24344f, uniform: 0x24344f, cap: 0x1b2740, hair: 0x1a1a1a, height: 1.7 }, 19.4, .4, 0, -1.8, false],
  [{ coat: 0x6d2f36, longHair: true, pants: 0x30333c, height: 1.58 }, -6.8, -7.4, 0, .5, false],
  [{ coat: 0x41525f, backpack: 0x7c3b2c, height: 1.79 }, -14, -4.2, 2.4, 0, false],
  [{ coat: 0xa58f7a, longHair: true, height: 1.56 }, 13.4, 1.6, 0, 2.6, false],
  [{ coat: 0x20242b, suitcase: 0x2f3338, height: 1.76 }, 2.6, -21, 5, 0, true],
  [{ coat: 0x5b3f4e, longHair: true, suitcase: 0xc2c5c8, height: 1.61 }, -2.6, -22, 4.6, 0, true],
  [{ coat: 0x2b2f38, backpack: 0x44515f, height: 1.8 }, -5.4, -42, 2.6, 0, true],
  [{ coat: 0x8b7355, height: 1.68 }, -9.8, -51.4, 0, -1.4, true],
  [{ coat: 0x37423a, longHair: true, height: 1.6 }, 4.9, -52.4, 0, 1.4, true],
  [{ coat: 0x17191e, suitcase: 0x23364e, height: 1.75 }, 2.6, -59.4, 0, 1.2, true],
  [{ coat: 0x54665a, backpack: 0x333a2c, height: 1.68 }, -2.8, -36.4, 4, 0, true],
  [{ coat: 0xb8b2a6, longHair: true, suitcase: 0x3b6a8c, height: 1.62 }, -4.8, -50, 5.6, 0, true],
  [{ coat: 0x272c35, suitcase: 0x9a2f2f, height: 1.77 }, 2, -46.2, 3.2, 0, true],
  [{ coat: 0x1c5f86, uniform: 0x12344c, height: 1.63, longHair: true }, 5, -62, 0, -1.9, true],
  [{ coat: 0x8fa3b8, uniform: 0x2b3a52, height: 1.72 }, 5, -36, 0, -1.4, true],
  [{ coat: 0x4a4038, height: 1.7 }, -10.2, -49.8, 0, -1.57, true],
  [{ coat: 0x30465e, longHair: true, height: 1.59 }, -10.2, -42.6, 0, -1.57, true]
]

export function buildKansaiArrival(k) {
  k.setGroundHeight(kansaiGround)
  lobby(k)
  escalator(k)
  bridge(k)
  station(k)
  const g = k.group
  k.mark('d1_wrong_train_trap', '南海改札・難波方向', 'trap', g.getObjectByName('南海改札'), 4.2, -39.4, '紅色看板')
  k.mark('d1_haruka_board', 'JR 改札・搭 HARUKA', 'transit', g.getObjectByName('JR改札 B'), 4.2, -58.3, '藍色看板・往大阪')
  for (const [spec, x, z, range, yaw, upstairs] of TRAVELLERS) k.put(traveller(spec, x, z, range, yaw), x, z, 0, 0, 0, upstairs ? F2 : 0)
  k.views(KANSAI_VIEWS)
}
