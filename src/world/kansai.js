import * as T from 'three'
import { box, rod, part, glow, paint, softMap, disposeTree } from './materials.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { gateRow, ticketMachine, lampPost, airTower, cartRow, benchRow, infoKiosk, shopFront, signPillar, ropeLine, stall, clothBanner, planter, stairwell, wallClock, queueRope, baggageCounter } from './kansaiProps.js'
import { traveller } from './people.js'
import { standingCrowd } from './crowd.js'
import { KANSAI_VIEWS } from './realViews.js'
import { loadKansaiModel } from './kansaiModel.js'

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
    if (bg === '#24506b') {
      c.fillStyle = '#edbe91'
      c.beginPath()
      c.arc(W * .78, H * .3, H * .14, 0, 7)
      c.fill()
      for (let j = 0; j < 4; j++) {
        c.fillStyle = ['#78999e', '#587e89', '#376176', '#153b53'][j]
        c.beginPath()
        c.moveTo(0, H)
        for (let i = 0; i <= 60; i++) c.lineTo(i * W / 60, H * (.72 + j * .09 + .08 * Math.sin(i * .24 + j) - .004 * i))
        c.lineTo(W, H)
        c.fill()
      }
    }
    c.textBaseline = 'middle'
    for (const [text, x, y, size, color = '#fff', align = 'left', max = 1] of items) {
      c.font = `bold ${Math.round(size * H)}px ${FONT}`
      c.fillStyle = color
      c.textAlign = align
      if (/^[AB]  GATE/.test(text)) {
        c.strokeStyle = '#fff'
        c.lineWidth = H * .035
        c.textAlign = 'center'
        for (const offset of [-.22, .22]) {
          c.beginPath()
          c.arc((x + offset) * W, H / 2, H * .39, 0, 7)
          c.stroke()
          c.fillText(text[0], (x + offset) * W, H * .52, H * .53)
        }
        c.fillText('GATE', x * W, H * .52, W * .27)
        continue
      }
      c.fillText(text, x * W, y * H, max * W)
    }
  })
  const m = new T.MeshBasicMaterial({ map, color: 0xededed, toneMapped: false })
  m.name = items.map(i => i[0]).join('｜')
  return m
}
function board(p, w, h, bg, items, x, y, z, yaw = 0, blocks = []) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  g.userData.printedFrame = true
  p.add(g)
  box(g, 0x23262b, 0, 0, -.025, w + .026, h + .026, .046)
  const face = new T.Mesh(new T.PlaneGeometry(w, h), printed(w, h, bg, items, blocks))
  face.name = 'sign:' + face.material.name
  g.add(face)
  return g
}
/** 沿 z 延伸、斷面是圓弧的板；文字由 -z 讀向 +z（人面向 +x 看）。 */
function arc(p, material, cx, cy, r, from, to, z0, z1, segments = 48) {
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
// 看板位於各自的局部座標，將固定鋁框轉回區域座標後合批
function mergeFrames(g) {
  const frames = []
  for (const group of g.children) {
    if (!group.userData.printedFrame) continue
    const frame = group.children[0]
    group.updateMatrix()
    frame.updateMatrix()
    frames.push(frame.geometry.applyMatrix4(frame.matrix).applyMatrix4(group.matrix))
    group.remove(frame)
    frame.material.dispose()
  }
  part(g, mergeGeometries(frames), 0x23262b, 0, 0, 0)
}

function place(g, prop, x, z, y = 0) {
  prop.position.set(x, y, z)
  g.add(prop)
}

// 各區獨立的反射環境，燈列集中在接近地平線的仰角
function finishes(station) {
  const envMap = paint(1024, 512, c => {
    const sky = c.createLinearGradient(0, 0, 0, 512)
    sky.addColorStop(0, '#34363b')
    sky.addColorStop(.43, station ? '#494947' : '#292e39')
    sky.addColorStop(.45, station ? '#e0dace' : '#b88a79')
    sky.addColorStop(.51, '#969393')
    sky.addColorStop(1, '#454648')
    c.fillStyle = sky
    c.fillRect(0, 0, 1024, 512)
    for (const y of [82, 149, 194, 218]) for (let x = 16; x < 1024; x += station ? 32 : 64) {
      const light = c.createRadialGradient(x, y, 3, x, y, 15)
      light.addColorStop(0, '#fff9e7')
      light.addColorStop(1, '#ffe7ba00')
      c.fillStyle = light
      c.fillRect(x - 15, y - 15, 30, 30)
    }
  })
  envMap.mapping = T.EquirectangularReflectionMapping
  envMap.colorSpace = T.SRGBColorSpace
  const satin = new T.MeshStandardMaterial({ color: 0xd2d3d2, envMap, envMapIntensity: 1.15, roughness: .3, metalness: .46, side: T.DoubleSide })
  const pane = (color, opacity) => new T.MeshStandardMaterial({ color, opacity, envMap, transparent: true, roughness: .09, metalness: .24, depthWrite: false, side: T.DoubleSide })
  const floor = (w, d) => grid(station ? 0xb4a996 : 0xa8abad, w, d, station ? .9 : .6, station ? .9 : .6, envMap)
  return { satin, pane, floor }
}

function grid(color, w, h, a, b, envMap = null, joint = '#999') {
  const map = paint(512, 512, c => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = joint
    c.fillRect(0, 0, 512, joint === '#999' ? 2 : 5)
    c.fillRect(0, 0, 1, 512)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / a, h / b)
  return new T.MeshStandardMaterial({ color, map, envMap, roughness: envMap ? .145 : .74, envMapIntensity: 1.05 })
}
const clay = (w, h) => grid(0x945d4e, w, h, 4, 1.2, null, '#6b6b6b')

function ribs(color, rows) {
  const map = paint(32, 128, c => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 32, 128)
    c.fillStyle = '#dedede'
    for (let i = 0; i < 128; i += 16) c.fillRect(0, i, 32, 4)
  })
  map.wrapT = T.RepeatWrapping
  map.repeat.y = rows / 8
  return new T.MeshStandardMaterial({ color, map })
}

function paving(g, x, z, w, d, y = 0) {
  const map = paint(64, 64, c => {
    c.fillStyle = '#ddd'
    c.fillRect(0, 0, 64, 64)
    for (const [dy, color] of [[3, '#999'], [0, '#fff']]) {
      c.fillStyle = color
      c.beginPath()
      c.arc(32, 32 + dy, 17, 0, 7)
      c.fill()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w * 16, d * 16)
  box(g, new T.MeshStandardMaterial({ color: 0xc9962e, map, bumpMap: map, bumpScale: .012 }), x, y + .012, z, w === .32 ? .27 : w, .012, d === .32 ? .27 : d)
}

function lighting(g) {
  const lens = glow(0xfff2db)
  const fade = paint(8, 128, c => {
    const gradient = c.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, '#0000')
    gradient.addColorStop(.8, '#120d0948')
    gradient.addColorStop(1, '#120d09b8')
    c.fillStyle = gradient
    c.fillRect(0, 0, 8, 128)
  })
  const layers = [fade, softMap(), softMap()].map((map, i) => ({
    parts: [], material: new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide,
      color: i === 2 ? 0xffdcad : 0x17100b, opacity: [1, .5, .24][i] })
  }))
  function shade(x, y, z, w, d, type = 0, yaw = 0) {
    layers[type].parts.push(new T.PlaneGeometry(w, d).rotateX(type === 2 ? 0 : -Math.PI / 2).rotateY(yaw).translate(x, y, z))
  }
  function down(x, y, z) {
    rod(g, 0x58595b, [x, y, z], [x, y - .025, z], .174)
    rod(g, 0xc9c6bc, [x, y - .025, z], [x, y - .037, z], .158)
    rod(g, lens, [x, y - .037, z], [x, y - .045, z], .136)
  }
  function finish() {
    for (const { parts, material } of layers) g.add(new T.Mesh(mergeGeometries(parts), material))
  }
  return { shade, down, finish }
}

function lobby(k, { floor, pane, satin }, { shade, down }) {
  const g = k.group
  // 大廳往左一路延伸：玩家走不到的部分只做視覺縱深
  box(g, floor(93, 22.4), -24, -.155, -3, 93, .32, 22.4)
  shade(-19, .008, 7.65, 82, .9)
  shade(-19, .008, -13.6, 82, .9, 0, Math.PI)
  shade(-5, .008, -9, 21, .8, 0, Math.PI)
  for (const x of [-4.6, 18.8, -26, -40]) shade(x, .009, 5.2, 9, 9, 1)
  // 對面牆：上方是整片磚紅大板，中間開口接 2F 連絡通路
  box(g, clay(23.6, 14), 15.8, 12, -14.3, 23.6, 14, .5)
  box(g, clay(23.6, 5), 15.8, 2.5, -14.3, 23.6, 5, .5)
  box(g, clay(60, 19), -34, 9.5, -14.3, 60, 19, .5)
  box(g, clay(8, 9), 0, 13.7, -14.3, 8.2, 10.6, .5)
  k.solid(15.8, -14.1, 23.6, .3, '到達大廳牆面')
  // 入境側：到達口與磚紅牆
  box(g, clay(13.6, 19), 15.6, 9.5, 8.4, 13.6, 19, .6)
  box(g, clay(66, 19), -28, 9.5, 8.4, 66, 19, .6)
  box(g, clay(4, 11), 7, 11.2, 8.42, 4.2, 15.6, .6)
  // 玻璃門後：看得到一小段明亮的通道
  box(g, 0xc9c5bc, 7, 1.7, 11.6, 5.4, 3.5, .1)
  for (const s of [-1, 1]) box(g, 0xb7b3aa, 7 + s * 2.6, 1.7, 10.1, .1, 3.5, 3)
  box(g, 0x8f8c86, 7, 3.45, 10.1, 5.3, .1, 3)
  for (const x of [6, 8]) box(g, glow(0xfff2dc), x, 3.38, 10.1, .3, .04, 2.6)
  box(g, 0x2c3340, 7, 1.15, 11.5, 2.2, 2.3, .06)
  for (const s of [-1, 1]) {
    box(g, 0x4c5157, 7 + s * 1.95, 1.7, 8.1, .12, 3.4, .16)
    box(g, pane(0xcfe6ea, .35), 7 + s * .95, 1.6, 8.1, 1.85, 3.2, .05)
  }
  board(g, 5.6, .8, NAVY, [['国際線到着', .05, .36, .42], ['International Arrivals', .05, .76, .24, '#cfd6e6'], ['出口', .95, .36, .42, '#f2c200', 'right'], ['EXIT', .95, .76, .24, '#f2c200', 'right']], 7, 3.95, 7.98, Math.PI)
  // 大柱與跨越大廳的空橋
  for (const [x, z, w, d] of [[-4.6, 5.4, 4.4, 4.4], [18.8, 5.8, 4, 4], [-26, 5, 5, 5], [-40, 5, 5, 5]]) box(g, clay(w, 18), x, 9, z, w, 18, d)
  k.solid(-4.6, 5.4, 4.4, 4.4, '結構柱')
  k.solid(18.8, 5.8, 4, 4, '結構柱')
  for (const [x, y] of [[-15, 8.2], [-15, 12.6], [-33, 8.2], [-33, 12.6], [-48, 10]]) {
    box(g, clay(4, 1), x, y, -3, 4, 1.3, 23)
    for (const s of [-1, 1]) {
      box(g, pane(0xbfe0dc, .28), x + s * 1.95, y + 1.25, -3, .04, 1.2, 22.6)
      const px = x + s * 1.95
      rod(g, satin, [px, y + 1.87, -14], [px, y + 1.87, 8], .045)
      for (let z = -14; z <= 8; z += 2) rod(g, satin, [px, y + .65, z], [px, y + 1.87, z], .026)
      for (let z = -13; z < 8; z += 3) down(x + s, y - .65, z)
    }
    shade(x, .01, -3, 11, 34, 1)
    shade(x, y - .66, 7.5, 4, 1.2)
    shade(x, y - .66, -13.45, 4, 1.2, 0, Math.PI)
    shade(x, y - 2, -14.03, 6, 5, 2)
  }
  box(g, ribs(0x414347, 310), -20, 19.4, -3, 94, .3, 24)
  const dusk = paint(32, 256, c => {
    const sky = c.createLinearGradient(0, 0, 0, 256)
    sky.addColorStop(0, '#102545')
    sky.addColorStop(.6, '#385c88')
    sky.addColorStop(1, '#7994ad')
    c.fillStyle = sky
    c.fillRect(0, 0, 32, 256)
  })
  const night = new T.MeshBasicMaterial({ map: dusk, side: T.DoubleSide })
  const slot = new T.Shape()
  slot.absarc(0, 4, .69, 0, Math.PI)
  slot.absarc(0, -4, .69, Math.PI, 2 * Math.PI)
  const skylight = new T.ShapeGeometry(slot, 8).rotateX(Math.PI / 2)
  const uv = skylight.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, .5, .5 + uv.getY(i) / 9.4)
  const windows = new T.InstancedMesh(skylight, night, 36)
  g.add(windows)
  let n = 0
  const steel = 0xdadcdc
  for (let x = 20; x > -61; x -= 9) {
    for (const dx of [-3, -1, 1, 3]) windows.setMatrixAt(n++, new T.Matrix4().makeTranslation(x - 4.5 + dx, 19.21, -4))
    for (let z = -8; z <= 0; z++) box(g, steel, x - 4.5, 19.17, z, 7.6, .06, .04)
    rod(g, steel, [x + .64, 18.9, -14], [x + .64, 18.9, 8], .08)
    for (let z = -14; z < 7.9; z += 11 / 3) for (const dx of [0, .64]) {
      rod(g, steel, [x, 17.2, z + 11 / 6], [x + dx, 18.9, z], .053)
      rod(g, steel, [x, 17.2, z + 11 / 6], [x + dx, 18.9, z + 11 / 3], .053)
    }
    rod(g, steel, [x, 17.2, -14], [x, 17.2, 8], .11)
    rod(g, steel, [x, 18.9, -14], [x, 18.9, 8], .08)
    rod(g, steel, [x, 17.2, -3], [x - 9, 18.9, -8.5], .05)
    rod(g, steel, [x, 17.2, -3], [x - 9, 18.9, 2.5], .05)
  }
  for (const x of [-60, 22.4]) {
    const s = Math.sign(x)
    box(g, 0x283853, x + s * 4, 9.5, -3, .2, 19, 23)
    box(g, pane(0x90bace, .36), x, 9.5, -3, .04, 19, 23)
    for (let z = -14; z <= 8; z += 2) {
      box(g, satin, x, 9.5, z, .12, 19, .075)
      for (const y of [3, 8, 13]) box(g, glow(0xffcf91), x + s * 3, y, z, .16, .23, 1.55)
    }
    for (let y = 1; y < 19; y += 2) box(g, satin, x, y, -3, .12, .075, 22)
  }
  for (const [x, z] of [[-9, .2], [19.2, -5.6], [-21, -7], [-30, -1]]) {
    place(g, airTower(), x, z)
    k.solid(x, z, 1.15, 1.15, '空調塔')
  }
  for (const [x, z] of [[-10.6, 3], [2.2, -5.4], [16.2, 1.4], [-24, 1], [-38, 0]]) {
    place(g, lampPost(), x, z)
    k.solid(x, z, .3, .3, '燈柱')
  }
  // 導盲帶：沿大廳長向走，再岔向手扶梯
  paving(g, -19, -3.4, 82, .32)
  paving(g, 7, 2.2, .32, 11)
  paving(g, 16.6, -6.9, .32, 6.7)
  paving(g, 15.6, -10.15, 1.7, .32)

  // 2F 樓板下方：便利商店門面
  place(g, shopFront(), -.4, -9.4)
  k.solid(-10.2, -11.7, 11.8, 4.6, '商店')
  box(g, clay(14, 5), -11, 2.4, -9.5, 10.6, 4.8, .3)
  board(g, 1.05, 1.5, NAVY, [['トイレ', .5, .8, .13, '#fff', 'center'], ['Toilets', .5, .92, .08, '#fff', 'center'], ['←  WC', .5, .4, .26, '#fff', 'center']], -8, 2.2, -9.28)

  // 手推車、旅客椅
  place(g, cartRow(7), -9.7, -5.7)
  k.solid(-9.7, -5.7, 3.3, 1, '行李推車')
  for (const x of [11.2, 13.1]) {
    place(g, benchRow(3), x, 4.95)
    k.solid(x, 4.95, 1.75, .7, '候機椅')
  }
  // 走不到的兩端用伸縮圍欄收邊
  for (const x of [-15.6, 21.6]) {
    place(g, ropeLine(14), x, -1)
  }
  for (const x of [-10.6, -.6]) {
    place(g, signPillar(), x, 2.7)
    k.solid(x, 2.7, .9, .6, '指標')
  }
  // 手扶梯側的臨時攤位、布旗與花台（照片有，確切位置未能確認）
  for (const [x, z, accent] of [[6.9, -5.7, 0x9b4a3c], [11, -5.7, 0x3d5f73], [6.9, -7.7, 0x6b7a4a], [11, -7.7, 0x9b7a3c]]) {
    place(g, stall(Math.round(x * 13 - z * 7), accent), x, z)
    k.solid(x, z, 3.3, 1.05, '攤位')
    shade(x, .014, z, 4.4, 2.1, 1)
  }
  for (const [x, z, color] of [[4.4, -5, 0x2f7fa6], [-4.6, -8.2, 0xa8475c], [-12.6, -7.9, 0x2f7fa6], [-20, -6, 0xa8475c], [-25, -6, 0x2f7fa6]]) {
    place(g, clothBanner(color), x, z)
    if (x > -16) k.solid(x, z, .5, .5, '布旗')
  }
  place(g, planter(), 20.2, -9)
  k.solid(20.2, -9, 2.7, 1.5, '花台')
  shade(20.2, .014, -9, 3.8, 2.6, 1)
  place(g, benchRow(4), -9, 5)
  k.solid(-9, 5, 2.6, .8, '候機椅')
  place(g, cartRow(5), -1, 5)
  k.solid(-1, 5, 2.6, 1, '行李推車')

  // 牆面：航班看板與大幅燈箱
  board(g, 3.6, 1.7, '#0d1016', [['到着 Arrivals', .04, .14, .15, '#f2c200'], ...[0, 1, 2, 3].flatMap(i => [[['17:55', '18:05', '18:20', '18:35'][i], .05, .36 + i * .17, .12, '#fff'], ['国際線 T1', .34, .36 + i * .17, .11, '#cfd6e6'], [['到着', '到着', '到着', '予定'][i], .95, .36 + i * .17, .12, i < 3 ? '#6fe08b' : '#f2c200', 'right']])], -4.6, 2.6, 3.14, Math.PI)
  board(g, 7.4, 2.9, '#24506b', [['関西国際空港', .06, .34, .2], ['KANSAI INTERNATIONAL AIRPORT', .06, .62, .1, '#d6e4ec']], 11.6, 11.4, -13.98)
  place(g, infoKiosk(), 17.2, 3.4)
  board(g, 2.6, .5, NAVY, [['ⓘ 案内 Information', .5, .53, .56, '#fff', 'center']], 16.9, 2.67, 3.4, -Math.PI / 2)
  k.solid(17.2, 3.4, .7, 2.8, '案內櫃檯')

  // 懸吊指標（深藍底白字，鐵道在 2F）
  const hang = (x, y, z, ...rest) => {
    for (const s of [-1, 1]) rod(g, 0x55595d, [x + s * 1.9, y + .4, z - .05], [x + s * 1.9, 8, z - .05], .025)
    return board(g, 4.9, .82, NAVY, ...rest)
  }
  hang(9.4, 4.25, -3.2, [['鉄道', .2, .36, .46], ['Railways  2F', .2, .77, .25, '#cfd6e6'], ['↗', .05, .5, .8], ['バス・タクシー', .95, .36, .3, '#fff', 'right'], ['Bus / Taxi  1F', .95, .77, .23, '#cfd6e6', 'right']], 9.4, 4.25, -3.2)
  board(g, 3.4, .74, NAVY, [['↖ 2F', .04, .5, .62, '#f2c200'], ['鉄道 Railways', .36, .34, .36], ['JR・南海', .36, .74, .28, '#cfd6e6']], 15.8, 3.2, -13.95)
}

function escalator(k, { satin, pane, floor }) {
  const g = k.group
  const run = FOOT - TOP, length = Math.hypot(run, F2), slope = Math.atan2(F2, run)
  const mid = [(FOOT + TOP) / 2, F2 / 2]
  const tread = ribs(0x30353b, 110)
  tread.map.rotation = Math.PI / 2
  tread.map.wrapS = T.RepeatWrapping
  tread.map.repeat.set(110 / 8, 1)
  const slab = (m, z, y, h, d, extra = .3) => { const b = box(g, m, mid[0], mid[1] + y, z, length + extra, h, d); b.rotation.z = -slope; return b }
  slab(0x2a2d31, -11.2, -.34, .5, 4.1)
  const lanes = [(LANE[0] + LANE[1]) / 2, -12.25]
  for (const z of lanes) {
    // 踏階：頂面貼著地面高度，走起來腳不會懸空
    const steps = 26
    for (let i = 0; i < steps; i++) {
      const x = TOP + (i + .5) * run / steps, y = kansaiGround(x, -10)
      box(g, tread, x, y - .1, z, run / steps, .2, 1.3)
      box(g, 0xd9b021, x + run / steps / 2 - .015, y + .002, z, .03, .012, 1.3)
    }
  }
  const rails = []
  const glass = pane(0xb9dcdc, .24)
  const strip = glow(0xfff6e8)
  for (const z of [LANE[1] - .04, -11.22, -13.25]) {
    // Include the curved returns at both ends and the full width of the metal base.
    k.solid(mid[0], z, run + 2 * .8, .32, '手扶梯扶手')
    slab(glass, z, .6, .76, .024, 0)
    slab(strip, z, .986, .024, .056, 0)
    slab(satin, z, .12, .12, .32, 0)
    const point = (x, y) => new T.Vector3(x, y, z)
    for (const [x, y, s] of [[TOP, F2, -1], [FOOT, 0, 1]]) {
      const end = x + s * .32
      box(g, glass, x + s * .16, y + .56, z, .32, .87, .024)
      box(g, satin, x + s * .2, y + .1, z, .4, .12, .32)
      const bend = new T.CubicBezierCurve3(point(end, y + 1.05), point(end + s * .57, y + 1.05), point(end + s * .57, y + .16), point(end, y + .16))
      rails.push(new T.TubeGeometry(bend, 18, .047, 8))
      rod(g, 0x141518, [x, y + 1.05, z], [end, y + 1.05, z], .047)
    }
    const path = new T.LineCurve3(point(TOP, F2 + 1.05), point(FOOT, 1.05))
    rails.push(new T.TubeGeometry(path, 2, .047, 8))
  }
  part(g, mergeGeometries(rails), 0x141518, 0, 0, 0)
  // 側板：沿踏階斜度到地面的整片三角牆
  const panel = new T.BufferGeometry()
  panel.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, run, 0, 0, 0, F2, 0], 3))
  panel.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2))
  panel.computeVertexNormals()
  part(g, panel, clay(run, F2), TOP, 0, LANE[1] + .09)
  for (const z of lanes) for (const [x, y, s] of [[TOP, F2, -1], [FOOT, 0, 1]]) {
    box(g, satin, x + s * .55, y + .01, z, 1.1, .012, 1.5)
    box(g, tread, x + s * .1, y + .019, z, .2, .005, 1.3)
    box(g, 0xd9b021, x, y + .022, z, .022, .004, 1.3)
  }
  k.solid((TOP + FOOT) / 2, -12.55, run, 2.8, '下行手扶梯')
  board(g, .62, 1.5, '#e8cdb9', [['NO CARTS', .5, .3, .07, '#6a2a1c', 'center'], ['カートは', .5, .52, .07, '#6a2a1c', 'center'], ['ご遠慮ください', .5, .62, .055, '#6a2a1c', 'center']], FOOT + .9, .95, -11.2, Math.PI / 2)
  k.solid(FOOT + .9, -11.2, .25, .5, '手扶梯告示')

  // 2F 平台
  box(g, floor(9, 4.9), .5, F2 - .16, -11.6, 9, .32, 4.9)
  box(g, clay(9, 1), .5, F2 - .5, LANE[1] + .02, 9.2, 1.05, .2)
  box(g, pane(0xbfe0dc, .28), .5, F2 + .55, LANE[1], 9, 1.05, .04)
  box(g, 0xd6d9da, .5, F2 + 1.1, LANE[1], 9, .06, .08)
  k.solid(.4, LANE[1], 9.2, .2, '2F 欄杆')
  k.solid(-4.15, -11.6, .3, 5, '2F 牆')
  box(g, clay(5, 4), -4.2, F2 + 2, -11.6, .3, 4, 5)
  paving(g, 2.4, -10.15, 5, .32, F2)
  paving(g, 0, -20.2, .32, 19.6, F2)
}

function bridge(k, { pane, floor, satin }) {
  const g = k.group
  box(g, floor(8, 15.95), 0, F2 - .16, -22.025, 8, .32, 15.95)
  box(g, ribs(0x77787a, 250), 0, F2 + 3.55, -22, 8.3, .2, 16.2)
  box(g, 0x11141a, 0, .03, -40, 120, .04, 50)
  for (const s of [-1, 1]) {
    box(g, 0x8f9396, s * 3.95, F2 + .25, -22, .2, .5, 16)
    box(g, pane(0x7d9db5, .22), s * 3.98, F2 + 1.9, -22, .05, 2.9, 16)
    for (let z = -14.6; z >= -29.6; z -= 2.5) box(g, 0xb9bcbe, s * 3.94, F2 + 1.8, z, .09, 3.6, .075)
    rod(g, satin, [s * 3.86, F2 + 1, -14], [s * 3.86, F2 + 1, -30], .038)
    box(g, 0x101928, s * 6, 6.6, -22.4, .1, 6, 15.2)
    box(g, glow(0xfff2d8), s * 1.9, F2 + 3.42, -22, .22, .05, 15.4)
    k.solid(s * 4.05, -22, .35, 16.4, '連絡通路玻璃')
  }
  board(g, 6.4, .86, NAVY, [['↑', .04, .5, .8], ['鉄道のりば', .14, .36, .44], ['Railways  JR / NANKAI', .14, .78, .25, '#cfd6e6'], ['ホテル・エアロプラザ', .97, .36, .28, '#fff', 'right'], ['第2ターミナル T2', .97, .76, .26, '#cfd6e6', 'right']], 0, F2 + 2.95, -14.35)
}

function station(k, { floor, pane, satin }, { shade, down }) {
  const g = k.group
  const grey = (w, h) => grid(0xa39f97, w, h, 2.4, 1.45)
  const H = 6.6
  box(g, floor(32.4, 34), 0, F2 - .16, -47, 32.4, .32, 34)
  for (const x of [-7.4, 3.4]) box(g, 0x5d5750, x, F2 + .006, -46.6, 1.05, .012, 32.5)
  paving(g, 0, -46, .32, 32, F2)
  for (const z of [-53.2, -39.4]) paving(g, 2.9, z, 5.6, .32, F2)
  shade(-11.52, F2 + .004, -47, 32, .96, 0, -Math.PI / 2)
  shade(-2, F2 + .004, -62.9, 20, 1.1, 0, Math.PI)
  shade(6.8, F2 + .005, -48, 5, 44, 1)
  shade(-11.5, F2 + H - .11, -47, 33, 1, 0, -Math.PI / 2)
  const lid = ribs(0x848587, 540)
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
  for (const s of [-1, 1]) {
    box(g, 0xd9dcdd, cx + s * 4.72, y0, -47, .72, .14, 34)
    box(g, 0xd9dcdd, cx, y0, -47 + s * 16.5, 8.8, .14, 1.02)
    for (let i = 1; i < 16; i++) rod(g, 0x969fa8, [cx + s * 4.4, y0 - .006, -31 - i * 2], [cx + s * .1, y1 - .006, -35 - i * 23 / 16], .009)
  }
  const sky = new T.MeshBasicMaterial({ color: 0xdce9fa, side: T.DoubleSide })
  for (const s of [-1, 1]) {
    const panel = new T.BufferGeometry()
    panel.setAttribute('position', new T.Float32BufferAttribute([cx,y1,-35, cx,y1,-58, cx+s*1.36,y1-1,-46.5], 3))
    g.add(new T.Mesh(panel, sky))
    for (let i = 1; i < 58; i++) {
      const z = -35 - i * 23 / 58, half = 1.36 * (1 - Math.abs(i / 29 - 1))
      rod(g, 0xffffff, [cx, y1 - .07, z], [cx + s * half, y1 - .07 - half / 1.36, z], .034)
    }
  }
  rod(g, glow(0xfaffff), [cx, y1 - .06, -35], [cx, y1 - .06, -58], .073)
  for (const x of [-11, -8, 4.4, 9, 12, 15]) for (let z = -33; z >= -62; z -= 3) {
    down(x, x > 8 ? F2 + 4.04 : y0, z)
    if (x === -11) shade(-11.99, F2 + 5.6, z, 3.6, 4, 2, Math.PI / 2)
  }

  // 右側：橫跨兩家的弧形看板。先紅（南海），再藍（JR）
  const ax = GATE_X + 1.35, ay = F2 + 4.35, r = 1.75
  arc(g, satin, ax, ay, r, -.95, 1.25, -63, -32.4)
  const seams = new T.MeshStandardMaterial({ color: 0x686969 })
  const lines = []
  for (let z = -61.4; z < -33; z += 2.55) {
    const line = arc(g, seams, ax, ay, r + .022, -.95, 1.25, z, z + .02)
    lines.push(line.geometry)
    g.remove(line)
  }
  g.add(new T.Mesh(mergeGeometries(lines), seams))
  for (let z = -46; z < -33; z += .59) {
    if (Math.abs(z + 39.4) < 2.5) continue
    box(g, 0x242628, ax - 1.765 * Math.cos(.64), ay - 1.765 * Math.sin(.64), z, .03, .28, .28).rotation.z = .64
  }
  const band = (z0, z1, bg, items) => {
    const m = arc(g, printed(z1 - z0, 1.3, bg, items), ax, ay, r + .012, -.3, .44, z0, z1, 28)
    m.name = 'sign:' + m.material.name
  }
  band(-46.6, -32.6, RED, [
    ['NANKAI', .04, .5, .42, '#fff', 'left', .16], ['なんば・新今宮・天下茶屋・和歌山市（泉佐野のりかえ）方面', .23, .33, .25, '#fff', 'left', .55],
    ['for NAMBA, SHIN-IMAMIYA, TENGACHAYA, WAKAYAMASHI (Change at IZUMISANO)', .23, .7, .17, '#fff', 'left', .55],
    ['南海線のりば', .82, .33, .3, '#fff', 'left', .15], ['NANKAI LINE', .82, .7, .2, '#fff', 'left', .15]])
  band(-62.8, -46.6, JR, [
    ['JR線のりば', .04, .33, .32], ['JR Line', .04, .7, .23], ['京都・新大阪・大阪・和歌山（日根野のりかえ）方面', .19, .33, .26], ['for Kyoto, Shin-Osaka, Osaka, Wakayama (Transfer at Hineno)', .19, .7, .19],
    ['JR', .8, .47, .72], ['JR西日本', .9, .5, .3]])
  box(g, 0x6f6b65, ax + 4.2, F2 + 4.1, -46.7, 8.8, .12, 33)
  for (const x of [8.4, 10.2, 12, 13.8]) for (let z = -61.8; z < -33.5; z += 1.9) down(x, F2 + 4.03, z)
  box(g, grey(31, 3), GATE_X + 1.5, F2 + 5.2, -47.7, .12, 2.6, 31)
  // 弧形板下緣的入口牌
  const under = (z, w, bg, items, blocks) => {
    const face = arc(g, printed(w, .88, bg, items, blocks), ax, ay, r + .012, -.8, -.3, z - w / 2, z + w / 2)
    face.name = 'sign:' + face.material.name
  }
  under(-58.3, 5.2, '#f4f4f2', [['入口 Entrance', .03, .52, .36, '#222', 'left', .34], ['B  GATE  B', .7, .54, .8, '#fff', 'center']], [[JR_LIGHT, .4, 0, .6, 1]])
  under(-49.4, 5.2, '#f4f4f2', [['A  GATE  A', .3, .54, .8, '#fff', 'center'], ['入口 Entrance', .97, .52, .36, '#222', 'right', .34]], [[JR_LIGHT, 0, 0, .6, 1]])
  under(-39.4, 4.6, '#f4f4f2', [['南海線 入口', .04, .52, .42, '#c22a22', 'left', .42], ['NANKAI Entrance', .96, .52, .3, '#333', 'right', .46]])
  for (const z of [-32.6, -46.6, -63.3]) {
    column(GATE_X + .5, z, .55)
    k.solid(GATE_X + .5, z, 1.1, 1.1, '圓柱')
  }
  function column(x, z, radius) {
    part(g, new T.CylinderGeometry(radius, radius, H, 32), satin, x, F2 + H / 2, z)
    for (const h of [.1, 2.5, H - .15]) rod(g, 0x777a7c, [x, F2 + h, z], [x, F2 + h + .014, z], radius * 1.06)
    rod(g, satin, [x, y0 - .06, z], [x, y0, z], radius + .13)
    shade(x, F2 + .008, z, 3, 3, 1)
    shade(x, y0 - .01, z, 3, 3, 1)
  }
  for (const x of [-6.9]) for (const z of [-36, -57]) {
    column(x, z, .42)
    k.solid(x, z, .84, .84, '圓柱')
  }

  // 改札內：同一片地坪，看得到往 1F 月台的指標
  box(g, grey(31, 4), 15.9, F2 + 2, -47, .2, 4.2, 33)
  box(g, grey(10, 4), 11.4, F2 + 2, -46.6, 9, 4, .18)
  board(g, 3.6, 2.3, '#17191d', [['3・4', .5, .2, .24, '#fff', 'center'], ['はるか HARUKA', .5, .46, .13, '#8fd0ff', 'center'], ['天王寺・大阪・京都方面', .5, .63, .1, '#fff', 'center'], ['↓ のりば 1F', .5, .84, .13, '#f2c200', 'center']], 13.4, F2 + 2.3, -54, -Math.PI / 2)
  board(g, 3.2, 2.1, RED, [['1・2', .5, .22, .26, '#fff', 'center'], ['なんば方面', .5, .52, .16, '#fff', 'center'], ['↓ のりば 1F', .5, .8, .14, '#fff', 'center']], 12.4, F2 + 1.5, -39.4, -Math.PI / 2)
  for (const [z, w, color] of [[-34.6, 2.6, RED], [-44.4, 2.8, RED]]) {
    box(g, grey(3, 3), GATE_X + .6, F2 + 1.3, z, 1, 2.6, w)
    // 上方紅底窗口牌，下方亮著燈的窗口與檯面
    board(g, w - .3, .56, color, [['きっぷうりば', .04, .5, .42, '#fff', 'left', .5], ['窓口はこちら', .96, .5, .3, '#fff', 'right', .38]], GATE_X + .06, F2 + 2.24, z, -Math.PI / 2)
    box(g, 0x24272b, GATE_X + .085, F2 + 1.42, z, .03, .96, w - .3)
    box(g, glow(0xd9cdb6), GATE_X + .066, F2 + 1.42, z, .012, .86, w - .42)
    for (const s of [-1, 0, 1]) box(g, satin, GATE_X + .05, F2 + 1.42, z + s * (w - .36) / 2, .03, .94, .045)
    box(g, satin, GATE_X - .06, F2 + .92, z, .34, .05, w - .2)
    box(g, 0x24272b, GATE_X + .07, F2 + .09, z, .06, .18, w)
  }
  place(g, infoKiosk(), GATE_X + .5, -53.9, F2)
  // 改札內：下樓往月台的樓梯口與牆面燈箱（畫面為示意）
  for (const z of [-59, -50, -37.6]) {
    place(g, stairwell(), 12.4, z, F2)
    shade(12.4, F2 + .016, z, 7, 4.6, 1)
  }
  const art = (z, w, a, b) => {
    const face = new T.Mesh(new T.PlaneGeometry(w, 1.7), new T.MeshBasicMaterial({ toneMapped: false, color: 0xd6d6d6, map: paint(512, 256, c => {
      const fill = c.createLinearGradient(0, 0, 0, 256)
      fill.addColorStop(0, a)
      fill.addColorStop(1, b)
      c.fillStyle = fill
      c.fillRect(0, 0, 512, 256)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = ['#ffffff30', '#00000022', '#00000038'][j]
        c.beginPath()
        c.moveTo(0, 256)
        for (let i = 0; i <= 32; i++) c.lineTo(i * 16, 150 + j * 32 - 26 * Math.sin(i * .21 + j * 2))
        c.lineTo(512, 256)
        c.fill()
      }
    }) }))
    face.rotation.y = -Math.PI / 2
    face.position.set(15.74, F2 + 2.35, z)
    g.add(face)
    box(g, 0x2b2d30, 15.78, F2 + 2.35, z, .05, 1.8, w + .1)
  }
  art(-61, 2.6, '#e7c9a2', '#7e4a52')
  art(-57.4, 2.6, '#a9c7d6', '#2f5670')
  art(-49.6, 3.2, '#d9d2b4', '#5f7a55')
  art(-35.6, 2.6, '#e8d3c0', '#a0574c')
  k.solid(GATE_X + .6, -47.8, 2, 30.6, '改札')

  const red = gateRow('南海改札', 5, 'NANKAI', '')
  red.position.set(GATE_X, F2, -39.4)
  g.add(red)
  const farGate = gateRow('JR改札 A', 3, 'JR', 'A')
  farGate.position.set(GATE_X, F2, -49.4)
  g.add(farGate)
  const blue = gateRow('JR改札 B', 5, 'JR', 'B')
  blue.position.set(GATE_X, F2, -58.3)
  g.add(blue)
  for (const z of [-57.2, -59.4]) {
    const decal = new T.Mesh(new T.PlaneGeometry(.95, .95), printed(1, 1, '#23262b', [['QR', .5, .55, .5, '#fff', 'center']]))
    decal.rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
    decal.position.set(4.1, F2 + .026, z)
    g.add(decal)
  }

  // 改札內盡頭是一排窗，看得到外面的夜色
  box(g, grey(10, 1), 11.2, F2 + .55, -63.5, 9.6, 1.1, .25)
  box(g, grey(10, 1), 11.2, F2 + 3.5, -63.5, 9.6, 1.4, .25)
  box(g, 0x24364f, 11.2, F2 + 1.95, -63.6, 9.6, 1.8, .06)
  for (let x = 7; x < 16; x += 1.8) box(g, 0xa4a8aa, x, F2 + 1.95, -63.45, .1, 1.8, .16)

  // 左側：售票處。靠航廈是南海，往裡是 JR
  box(g, grey(34, 7), -12.2, F2 + H / 2, -46.8, .4, H, 33.6)
  // 螢幕畫面只有色塊和線條，不寫班次或票價
  const display = (bg, ink, accent) => new T.MeshBasicMaterial({ toneMapped: false, color: 0xe2e2e2, map: paint(512, 256, c => {
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = accent
    c.fillRect(0, 0, 512, 44)
    c.fillStyle = ink
    c.fillRect(20, 14, 190, 16)
    for (let i = 0; i < 6; i++) {
      c.globalAlpha = i % 2 ? .5 : .85
      c.fillRect(20, 66 + i * 30, 90 + i * 37 % 60, 12)
      c.fillRect(200, 66 + i * 30, 120 + i * 53 % 70, 12)
      c.fillStyle = accent
      c.fillRect(420, 62 + i * 30, 70, 20)
      c.fillStyle = ink
    }
  }) })
  const pages = [display('#eef2f5', '#27405c', '#3d77b5'), display('#123a96', '#ffffff', '#0d286c'), display('#1f9a4d', '#ffffff', '#137038')]
  // 路線示意：沒有站名，只表現看板的樣子
  const lineMap = (w, z, y, line) => {
    const face = new T.Mesh(new T.PlaneGeometry(w, 1.66), new T.MeshBasicMaterial({ toneMapped: false, color: 0xe6e6e6, map: paint(512, 512, c => {
      c.fillStyle = '#eceae2'
      c.fillRect(0, 0, 512, 512)
      c.fillStyle = '#bcd8e4'
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(230, 90, 300, 240, 170, 512)
      c.lineTo(0, 512)
      c.fill()
      c.lineWidth = 13
      c.lineJoin = 'round'
      for (const [color, pts] of [['#8b8f94', [[330, 40], [350, 210], [470, 250]]], [line, [[130, 330], [230, 330], [330, 210], [350, 110], [420, 50]]], ['#c9a13a', [[230, 330], [260, 470]]]]) {
        c.strokeStyle = color
        c.beginPath()
        pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y))
        c.stroke()
        for (const [x, y] of pts) {
          c.fillStyle = '#fff'
          c.beginPath()
          c.arc(x, y, 13, 0, 7)
          c.fill()
          c.lineWidth = 5
          c.stroke()
          c.lineWidth = 13
        }
      }
    }) }))
    face.rotation.y = Math.PI / 2
    face.position.set(-11.93, y, z)
    g.add(face)
  }
  const office = (z, w, color, title, sub, show = [0, 0, 0, 0, 0], back = 0x45484d) => {
    box(g, back, -11.97, F2 + 1.6, z, .05, 3, w)
    box(g, 0x24272b, -11.27, F2 + .07, z, .06, .14, w - .3)
    box(g, 0xe3dfd6, -11.6, F2 + .5, z, .7, 1, w - .3)
    box(g, satin, -11.54, F2 + 1, z, .9, .07, w)
    box(g, glow(0xffeace), -11.58, F2 + 2.83, z, .74, .04, w)
    box(g, pane(0xbad6e0, .23), -11.36, F2 + 2, z, .025, 1.65, w)
    for (let i = 0; i <= 5; i++) {
      const dz = z - w / 2 + i * w / 5
      box(g, satin, -11.36, F2 + 1.95, dz, .07, 1.9, .055)
      if (i === 5) break
      box(g, 0x17191d, -11.4, F2 + 2.42, dz + w / 10, .1, .8, w / 5 - .06)
      const face = new T.Mesh(new T.PlaneGeometry(w / 5 - .14, .72), pages[show[i]])
      face.rotation.y = Math.PI / 2
      face.position.set(-11.335, F2 + 2.42, dz + w / 10)
      g.add(face)
    }
    shade(-10.85, F2 + .007, z, w, .8, 0, -Math.PI / 2)
    if (title) board(g, w, .62, color, [[title, .03, .52, .56], [sub, .97, .52, .4, '#fff', 'right']], -11.72, F2 + 3.2, z, Math.PI / 2)
  }
  office(-42.2, 7.6, '#9c1f22', 'きっぷうりば', 'NANKAI Tickets', [0, 0, 1, 1, 0], 0x9a6a45)
  board(g, 7.6, 1.7, RED, [['OSAKA', .04, .24, .16], ['to NAMBA!', .04, .58, .42], ['南海電鉄　なんば行き', .97, .84, .13, '#fff', 'right']], -11.96, F2 + 4.5, -42.2, Math.PI / 2)
  office(-51.4, 8.4, '#15428c', 'JRのきっぷの購入はこちら', 'Tickets', [2, 2, 2, 1, 0])
  board(g, 8.4, 1.7, '#1b84c7', [['Direct access to Osaka, Kyoto', .04, .28, .2], ['JR 特急はるか HARUKA', .04, .64, .3], ['天王寺・大阪・新大阪・京都', .97, .88, .13, '#fff', 'right']], -11.96, F2 + 4.5, -51.4, Math.PI / 2)
  for (const z of [-48.6, -49.8, -51, -52.2, -53.4]) place(g, ticketMachine('JR'), -11.4, z, F2)
  board(g, 4.4, .8, '#4aa53c', [['みどりの窓口', .05, .36, .42], ['JR Ticket Office', .05, .78, .27], ['受取 Pick-up', .96, .5, .3, '#fff', 'right']], -11.72, F2 + 3.32, -59, Math.PI / 2)
  office(-59, 4.4, '', null, null, [2, 0, 0, 0, 2], 0x8f8a7e)
  // 看板旁的路線示意、時鐘、高窗、排隊圍欄
  lineMap(2.1, -56.8, F2 + 4.5, '#1d6fb8')
  const clock = wallClock()
  clock.position.set(-11.98, F2 + 4.5, -46.6)
  g.add(clock)
  for (const z of [-39.8, -50.6]) {
    box(g, 0x6b6d6f, -11.97, F2 + 5.86, z, .05, .72, 2.5)
    box(g, 0x1c2526, -11.94, F2 + 5.86, z, .03, .62, 2.4)
  }
  g.add(Object.assign(queueRope([[-10.3, -38.9], [-8.7, -38.9], [-8.7, -41.4], [-8.7, -42.6]]), { name: '排隊圍欄' }))
  g.getObjectByName('排隊圍欄').position.y = F2
  k.solid(-9.5, -38.9, 1.8, .3, '排隊圍欄')
  k.solid(-8.7, -40.75, .3, 3.8, '排隊圍欄')
  k.solid(-7.75, -39.5, .6, 2.9, '立式海報')
  k.solid(-8.5, -49.7, .3, 3.3, '排隊圍欄')
  k.solid(-8.5, -54.4, .3, 3.3, '排隊圍欄')
  k.solid(-8.15, -47.55, .5, .8, '立牌')
  k.solid(-7.6, -58.6, .9, 2.4, '白色櫃台')
  k.solid(5.72, -46.6, .5, 1.6, '告示牌')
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
  // 往 Aeroplaza／T2 的玻璃門（位置照平面圖方向，外觀未能確認）
  box(g, 0x18243a, 1.2, F2 + 1.45, -63.43, 5, 2.9, .04)
  for (let i = 0; i < 9; i++) box(g, glow([0xffdba6, 0xbfd4ee, 0xffe9c9][i % 3]), -.9 + i * .52, F2 + 1.15 + (i * 7 % 5) * .3, -63.4, .1 + i % 3 * .07, .05, .01)
  box(g, pane(0xa9c6d2, .3), 1.2, F2 + 1.45, -63.36, 5, 2.9, .03)
  for (let i = 0; i <= 4; i++) box(g, satin, -1.3 + i * 1.25, F2 + 1.45, -63.33, .07, 2.9, .08)
  for (const y of [.06, 2.3, 2.92]) box(g, satin, 1.2, F2 + y, -63.33, 5.07, .08, .08)
  place(g, baggageCounter(), -5.6, -62.2, F2)
  shade(-5.6, F2 + .012, -62.2, 6, 2.6, 1)
  k.solid(-5.6, -62.4, 4.6, 1.4, '寄物櫃檯')
  board(g, 6.4, .95, YELLOW, [['T2', .1, .5, .56, '#1d1d1f', 'center'], ['第2ターミナル', .2, .34, .38, '#1d1d1f'], ['Terminal 2', .2, .76, .25, '#1d1d1f'], ['エアロプラザ', .94, .34, .34, '#1d1d1f', 'right'], ['Hotel / Aeroplaza', .94, .76, .24, '#1d1d1f', 'right']], -3, F2 + 4.4, -63.4)
  board(g, 4.8, 2.1, '#c8174b', [['BAGGAGE DELIVERY', .5, .22, .19, '#fff', 'center'], ['手荷物一時預かり・配送', .5, .46, .13, '#fff', 'center'], ['AIRPORT ⇄ HOTEL', .5, .8, .16, '#1d1d1f', 'center']], -5.6, F2 + 2.5, -63.4, 0, [['#ffffff', 0, .64, 1, .36]])
}

const TRAVELLERS = [
  // [造型, x, z, 來回範圍, 站立朝向, 是否在 2F]。只放走動的人和離主要動線近的人；遠處站著的在 CROWDS
  // 到達大廳
  [{ coat: 0x3a3f47, backpack: 0x20242a, height: 1.74 }, -12.4, 1.4, 4.5, 0, false],
  [{ coat: 0x7d6a55, longHair: true, suitcase: 0xb9a13c, height: 1.6 }, 4.4, 1.2, 2.6, 0, false],
  [{ coat: 0x24344f, uniform: 0x24344f, cap: 0x1b2740, hair: 0x1a1a1a, height: 1.7 }, 19.4, .4, 0, -1.8, false],
  [{ coat: 0x41525f, backpack: 0x7c3b2c, height: 1.79 }, -14, -4.2, 2.4, 0, false],
  [{ coat: 0xa58f7a, longHair: true, height: 1.56 }, 13.4, 1.6, 0, 2.6, false],
  [{ coat: 0x7b8794, suitcase: 0x1f4e5f, height: 1.73 }, 11.6, 3.2, 0, 2.2, false],
  [{ coat: 0xc9bda9, longHair: true, suitcase: 0xb0485a, height: 1.6 }, 12.5, 3, 0, -2.4, false],
  [{ coat: 0x4b5568, suitcase: 0x8f959b, height: 1.7 }, -7.4, .4, 3, 0, false],
  [{ coat: 0xd8d4cb, longHair: true, suitcase: 0x3c3f46, height: 1.63 }, -12, -2, 3.4, 0, false],
  [{ coat: 0x2f4f63, suitcase: 0x9a3b3b, height: 1.75 }, 2.6, -.6, 2.6, 0, false],
  [{ coat: 0x5a4a58, longHair: true, backpack: 0x2d3138, height: 1.6 }, -5.4, -3.4, 2.4, 0, false],
  // 連絡通路
  [{ coat: 0x20242b, suitcase: 0x2f3338, height: 1.76 }, 2.6, -21, 5, 0, true],
  [{ coat: 0x5b3f4e, longHair: true, suitcase: 0xc2c5c8, height: 1.61 }, -2.6, -22, 4.6, 0, true],
  // 車站大廳
  [{ coat: 0x2b2f38, backpack: 0x44515f, height: 1.8 }, -5.4, -42, 2.6, 0, true],
  [{ coat: 0x54665a, backpack: 0x333a2c, height: 1.68 }, -2.8, -36.4, 4, 0, true],
  [{ coat: 0xb8b2a6, longHair: true, suitcase: 0x3b6a8c, height: 1.62 }, -4.8, -50, 5.6, 0, true],
  [{ coat: 0x272c35, suitcase: 0x9a2f2f, height: 1.77 }, -2.4, -46.2, 3.2, 0, true],
  [{ coat: 0xcfc7b8, suitcase: 0x6b2f38, height: 1.66, longHair: true }, -3.9, -54.6, 3.6, 0, true],
  [{ coat: 0x6b5a45, suitcase: 0x2b2f36, height: 1.74 }, -6.3, -47.6, 4.2, 0, true],
  [{ coat: 0x8fa9bd, longHair: true, backpack: 0x7a3440, height: 1.58 }, -2.2, -55.8, 3.4, 0, true],
  [{ coat: 0x8fa3b8, uniform: 0x2b3a52, height: 1.72 }, 5, -36, 0, -1.4, true],
  [{ coat: 0x3d3a52, backpack: 0x5a5f66, height: 1.75 }, 3.2, -43.2, 0, 1.2, true],
  [{ coat: 0x17191e, suitcase: 0x23364e, height: 1.75 }, -2.3, -62, 0, 1.2, true]
]

const W = -Math.PI / 2, E = Math.PI / 2
/** 遠處站著的人：一群合併成一次繪製。[造型, x, z, 朝向] */
export const CROWDS = {
  lobby: [
    [{ coat: 0x6d2f36, longHair: true, pants: 0x30333c, height: 1.58 }, -6.8, -7.4, .5],
    [{ coat: 0x2f4a3c, backpack: 0x1e2226, height: 1.77 }, -2.2, -6.6, 3],
    [{ coat: 0x8a3b3b, longHair: true, height: 1.57 }, -3, -6.9, 2.6],
    // 往左縱深裡的旅客
    [{ coat: 0x3b4658, suitcase: 0x1f6f63, height: 1.75 }, -17.8, -3.8, -1.2],
    [{ coat: 0xb9a48c, longHair: true, suitcase: 0xb5456a, height: 1.6 }, -18.6, -4.6, -1.5],
    [{ coat: 0x202a38, backpack: 0x58616b, height: 1.78 }, -21, 1.2, 1.4],
    [{ coat: 0x7a3f3a, suitcase: 0x33373d, height: 1.7 }, -23.6, -6.3, -1.7],
    [{ coat: 0xd2cabb, longHair: true, height: 1.59 }, -24.4, -6.6, .3],
    [{ coat: 0x4a5a48, suitcase: 0xc0c3c6, height: 1.8 }, -27, -3.6, 1.6],
    [{ coat: 0x2d3340, height: 1.72 }, -30.4, 1.8, -.8],
    [{ coat: 0x86705a, longHair: true, suitcase: 0x3a4d78, height: 1.62 }, -33, -4.4, -1.4],
    [{ coat: 0x515b66, backpack: 0x2a2e33, height: 1.76 }, -37, -2.2, 1.5],
    [{ coat: 0x23282f, suitcase: 0x8d2f35, height: 1.74 }, -42, -4, -1.6]
  ],
  tickets: [
    // 南海窗口與售票機
    [{ coat: 0x8b7355, height: 1.68 }, -10.3, -40.4, W],
    [{ coat: 0x30465e, longHair: true, height: 1.59 }, -10.7, -42.75, W],
    [{ coat: 0x2d3d5a, backpack: 0x8a6a3c, height: 1.72 }, -10.7, -43.7, W],
    [{ coat: 0x6a6f75, suitcase: 0x202327, height: 1.77 }, -10.7, -45.4, W],
    [{ coat: 0xa8543f, longHair: true, backpack: 0x3b3f46, height: 1.6 }, -9.5, -43.4, W + .3],
    [{ coat: 0x22262d, suitcase: 0xb8b2a6, height: 1.79 }, -9.3, -44.9, W - .4],
    // JR 售票機
    [{ coat: 0x4a4038, height: 1.7 }, -10.7, -48.2, W],
    [{ coat: 0xc9bfae, longHair: true, height: 1.6 }, -10.7, -49.2, W],
    [{ coat: 0x64707a, suitcase: 0x202327, height: 1.78 }, -10.7, -51.1, W],
    [{ coat: 0x20242a, backpack: 0x4f6b8a, height: 1.76 }, -10.7, -52.1, W],
    [{ coat: 0x7c8b6a, longHair: true, height: 1.58 }, -10.7, -54, W],
    [{ coat: 0x3a3f47, suitcase: 0x7a3a2f, height: 1.74 }, -9.5, -49.8, W + .2],
    [{ coat: 0x9c4a55, longHair: true, height: 1.58 }, -9.4, -53.2, W],
    [{ coat: 0x51606e, backpack: 0x23272c, height: 1.81 }, -9.4, -55, W - .3],
    // みどりの窓口與寄物櫃台前
    [{ coat: 0x2a3a34, suitcase: 0xa9adb0, height: 1.73 }, -9.7, -59.2, W],
    [{ coat: 0xb48a5e, longHair: true, height: 1.6 }, -9.8, -60.3, W + .4],
    [{ coat: 0x40464f, suitcase: 0xb7a15a, height: 1.8 }, -4.6, -60.4, 3.1],
    [{ coat: 0x597a6b, longHair: true, height: 1.59 }, -3.7, -60.5, 2.8],
    // 大廳中央三三兩兩
    [{ coat: 0x2f3a45, suitcase: 0x2f6f86, height: 1.76 }, -4.1, -37.6, 1.1],
    [{ coat: 0xc7a7a0, longHair: true, height: 1.6 }, -4, -38.5, 2.5],
    [{ coat: 0x4b4238, backpack: 0x26343f, height: 1.72 }, -7.2, -44.6, .6],
    [{ coat: 0x7f93a6, longHair: true, suitcase: 0x9a9da0, height: 1.61 }, -6.9, -43.7, 3.2],
    [{ coat: 0x26303a, height: 1.78 }, -.9, -61.4, .4],
    [{ coat: 0xb5a58d, longHair: true, suitcase: 0x7b2f45, height: 1.6 }, 0, -61.6, -.6]
  ],
  gates: [
    [{ coat: 0x1c5f86, uniform: 0x12344c, height: 1.63, longHair: true }, 5.3, -62.7, -1.9],
    [{ coat: 0x37423a, longHair: true, height: 1.6 }, 5.5, -53.2, E],
    [{ coat: 0x2f3742, backpack: 0x6d4f86, height: 1.72 }, 5.4, -54.3, E],
    [{ coat: 0xb5895f, longHair: true, suitcase: 0x54708a, height: 1.61 }, 4.6, -44, 1.3],
    [{ coat: 0x39424d, suitcase: 0x303338, height: 1.77 }, 3, -34, 2.2],
    [{ coat: 0xa34f45, longHair: true, height: 1.58 }, 3.8, -34.5, -1.5],
    [{ coat: 0xd6d0c2, backpack: 0x3d5a45, height: 1.7 }, 4.5, -46.9, .5],
    [{ coat: 0x5a4f66, longHair: true, suitcase: 0xb59a58, height: 1.6 }, 4.9, -47.8, 2.7],
    // 南海改札前後
    [{ coat: 0x2a4a6a, suitcase: 0xc8a23a, height: 1.75 }, 5, -42.3, 1.9],
    [{ coat: 0xc4b6a4, longHair: true, height: 1.59 }, 4.6, -43.1, .9],
    [{ coat: 0x33393f, backpack: 0x7a5a34, height: 1.79 }, 5.1, -36.9, E],
    [{ coat: 0x7b5560, longHair: true, suitcase: 0x40607c, height: 1.62 }, 5.2, -51.8, 2.4],
    // 已經進站的人
    [{ coat: 0x6f7f8f, suitcase: 0xa33b3b, height: 1.74 }, 9.7, -58.2, 1.4],
    [{ coat: 0xa9927a, longHair: true, backpack: 0x3b3f46, height: 1.6 }, 9.6, -60.4, 1.7],
    [{ coat: 0x24303c, backpack: 0x8a4a3a, height: 1.77 }, 8.7, -59.5, 1.2],
    [{ coat: 0xcdb9a0, longHair: true, suitcase: 0x2f3338, height: 1.6 }, 10.3, -59.2, 2],
    [{ coat: 0x4d3b45, longHair: true, height: 1.57 }, 9.9, -61.6, .8],
    [{ coat: 0x5a6a7a, suitcase: 0xb04a38, height: 1.8 }, 9.1, -48.6, 1.4],
    [{ coat: 0x2b2f36, backpack: 0x55606a, height: 1.75 }, 8.9, -50.8, 1.7],
    [{ coat: 0x3a4a3f, suitcase: 0x50555c, height: 1.79 }, 9.1, -39.3, 1.5],
    [{ coat: 0x8f4f5f, longHair: true, height: 1.6 }, 8.8, -37.7, 1.9]
  ]
}

/** 路人腳下的柔和陰影：全部一次畫完，每幀跟著人移動。 */
function footShadows(g, people) {
  const shadow = new T.InstancedMesh(new T.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: softMap(), color: 0x14100d, transparent: true, opacity: .42, depthWrite: false }), people.length)
  shadow.name = 'foot-shadows'
  shadow.userData.moving = true
  shadow.frustumCulled = false
  const at = new T.Matrix4()
  shadow.tick = () => {
    people.forEach(({ position: { x, y, z } }, i) => shadow.setMatrixAt(i, at.makeTranslation(x, y + .016, z)))
    shadow.instanceMatrix.needsUpdate = true
  }
  shadow.tick()
  g.add(shadow)
}

/** Blender 模型載入後換掉程式畫的場景；載入失敗就留著原本的，路線和碰撞都一樣。 */
async function upgrade(g, stand) {
  const floor = g.children[0], horizon = g.children[1]
  const model = await loadKansaiModel()
  // 還在下載就換天了：直接收掉
  if (!g.parent) return disposeTree(model)
  disposeTree(stand)
  stand.removeFromParent()
  floor.visible = horizon.visible = false
  g.add(model)
}

export function buildKansaiArrival(k) {
  k.setGroundHeight(kansaiGround)
  const g = k.group
  const stand = new T.Group()
  stand.name = 'kansai-stand-in'
  g.add(stand)
  const visual = { ...k, group: stand }
  const arrivals = finishes(false), rail = finishes(true), lights = lighting(stand)
  lobby(visual, arrivals, lights)
  escalator(visual, arrivals)
  bridge(visual, rail)
  station(visual, rail, lights)
  lights.finish()
  mergeFrames(stand)
  // 互動點掛在不會被換掉的空物件上
  const spot = (name, z) => {
    const o = new T.Object3D()
    o.name = name
    o.position.set(GATE_X, F2, z)
    g.add(o)
    return o
  }
  k.mark('d1_wrong_train_trap', '南海改札・難波方向', 'trap', spot('南海改札口', -39.4), 4.2, -39.4, '紅色看板')
  k.mark('d1_haruka_gate', '關西空港站 JR 藍色改札', 'gate', spot('JR改札口 B', -58.3), 4.2, -58.3, '刷票進站下 4 番月台搭 HARUKA')
  const people = TRAVELLERS.map(([spec, x, z, range, yaw, upstairs]) =>
    k.put(traveller(spec, x, z, range, yaw), x, z, 0, 0, 0, upstairs ? F2 : 0))
  const crowds = Object.entries(CROWDS).map(([name, list]) => {
    const y = name === 'lobby' ? 0 : F2
    const crowd = standingCrowd(list.map(([spec, x, z, yaw]) => [spec, x, y, z, yaw]), { cell: .037 })
    crowd.name = 'crowd-' + name
    g.add(crowd)
    return crowd
  })
  footShadows(g, [...people, ...crowds.flatMap(c => c.userData.people)])
  k.views(KANSAI_VIEWS)
  if (typeof document !== 'undefined') {
    upgrade(g, stand).catch(error => console.warn('關西機場模型載入失敗，改用簡化場景', error))
  }
}
