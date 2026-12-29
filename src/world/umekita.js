import * as T from 'three'
import { box, rod } from './materials.js'
import { vehicle } from './landmarks.js'
import { gate } from './machines.js'
import { kit, boards, gateRow, bystanders, floorFinish, railSign, infoScreen, joints, speckle, fill, text, bake, FONT } from './fitout.js'

// JR 大阪站 B2 うめきた地下月台（23、24 番線）。依 2026/6/27 現場照片：
// 灰色花崗岩地磚、黃色導盲磚、白線加紅色月台邊、金屬天花與長條燈、對側的混凝土大柱。
// 從關西空港來的 HARUKA 停 24 番線：https://timetable.jr-odekake.net/train-timetable/256881?date=20261222
// 照片（CC0）：https://commons.wikimedia.org/wiki/Category:2026_in_Osaka_Station_Umekita_Area
const metal = 0x85888b, panel = 0xc4c5c3, dark = 0x33353a, concrete = 0x77746e, yellow = '#f2c200', ink = '#1b1b1d'
const SOUTH = 34, NORTH = -44, UP = 3, CEILING = 3.5

const granite = c => { speckle(c, 14000, '#ffffff2b', '#0000003d', 2.2); joints(c, 128, 128, '#4d5052', 2, 64) }

function totem(c, w, h) {
  const row = (y, label, size, weight) => text(c, label, w * .13, h * y, h * size, ink, { max: w * .62, weight })
  const arrow = (x, y, s) => {
    c.strokeStyle = ink; c.lineWidth = h * s * .2; c.beginPath()
    c.moveTo(w * x, h * (y + s)); c.lineTo(w * x, h * y)
    c.moveTo(w * x - h * s * .55, h * (y + s * .5)); c.lineTo(w * x, h * y); c.lineTo(w * x + h * s * .55, h * (y + s * .5)); c.stroke()
  }
  fill(c, yellow, 0, 0, w, h)
  arrow(.5, .07, .075)
  row(.215, 'うめきた地下出口', .042); row(.255, 'Umekita Underground Exit', .024, '600'); row(.288, '梅北地下出口', .022, '600')
  row(.41, '西出口', .056); row(.457, 'West Exit　西出口', .026, '600')
  arrow(.84, .385, .055)
  fill(c, '#fff', w * .1, h * .5, w * .8, h * .055); text(c, 'のりかえ　1–11', w * .16, h * .53, h * .036, ink)
  row(.605, 'JPタワー大阪・KITTE大阪', .024, '600'); row(.64, 'イノゲート大阪', .024, '600'); row(.675, '阪神電車', .024, '600')
  fill(c, ink, w * .08, h * .735, w * .84, h * .005)
  row(.79, 'エレベーター', .028); arrow(.84, .765, .045)
}

// 月台編號燈箱：淺底大灰字，右邊是列車和方面
const platformBoard = (number, badge, line, english) => (c, w, h) => {
  fill(c, '#17181b', 0, 0, w, h); fill(c, '#eef1e8', w * .025, h * .08, w * .95, h * .84)
  text(c, number, w * .06, h * .53, h * .74, '#55585c', { max: w * .36 })
  fill(c, '#1b1b1d', w * .47, h * .15, w * .46, h * .2)
  text(c, badge, w * .49, h * .255, h * .15, '#fff', { max: w * .42 })
  text(c, line, w * .47, h * .52, h * .2, '#26282b', { max: w * .47 })
  text(c, english, w * .47, h * .76, h * .13, '#26282b', { max: w * .47, weight: '600' })
}

function escalator(group, solid) {
  const glass = new T.MeshStandardMaterial({ color: 0xb9c6ca, transparent: true, opacity: .3, roughness: .1, depthWrite: false })
  const slope = Math.atan(.3), length = Math.hypot(10, UP)
  for (const s of [-1, 1]) {
    const x = s * 1.25
    box(group, glass, x, 2, -7, .06, 1, length).rotation.x = slope
    box(group, 0xa3a6a8, x, 1.44, -7, .24, .24, length).rotation.x = slope
    rod(group, 0x1d1e21, [x, 1.02, -2], [x, 4.02, -12], .055)
    solid(x, -7, .2, 10, '手扶梯玻璃護欄')
    solid(s * 6.625, -12, 10.75, .16, '電梯與洗手間牆')
  }
  for (let i = 0; i < 40; i++) {
    const y = (i + .5) * .075, z = -2 - (i + .5) * .25
    box(group, 0x4c4f52, 0, y - .065, z, 2.3, .13, .25)
    box(group, 0xa88a35, 0, y + .003, z + .115, 2.26, .008, .016)
  }
  box(group, 0xa3a6a8, 0, .006, -1.55, 2.3, .012, .9)
}

function platform(group, solid, signs) {
  const { slab, lamp, tube, finish } = kit(group, '梅北地下月台')
  const base = group.children.find(o => o.geometry?.type === 'BoxGeometry' && o.scale.y === .32)
  if (base) base.visible = false // 兩側要看得到凹下去的軌道
  const length = SOUTH - NORTH, mid = (SOUTH + NORTH) / 2
  slab(0x55575a, 0, -.56, mid, 12, 1.1, length)
  floorFinish(group, { z: mid, w: 12, d: length, tile: [3.2, 3.2], color: 0x85888a, roughness: .5, y: .004, draw: granite })
  for (const s of [-1, 1]) {
    slab(0xe3e2da, s * 5.62, .006, mid, .1, .012, length)
    slab(0xbd2430, s * 5.82, .006, mid, .3, .012, length)
    // 軌道：道床、枕木、鋼軌
    const depth = s < 0 ? .5 : 1
    slab(0x3a3835, s * 7.8, -depth - .05, mid, 3.6, .1, length)
    for (let z = NORTH + 1; z < SOUTH; z += .75) slab(0x5b564f, s * 7.7, -depth + .03, z, 2.3, .07, .24)
    for (const r of [-.55, .55]) slab(0x6d6660, s * 7.7 + r, -depth + .11, mid, .08, .12, length, { kind: 'gloss' })
  }
  // 24 番線外側是隧道牆；23 番線對面是矮牆、混凝土大柱和 21、22 番月台
  // z<-12 的上方是樓上大廳，隧道側的東西要壓在它的樓板下面
  const open = SOUTH + 12, front = (SOUTH - 12) / 2
  slab(concrete, -11.4, 1.6, front, .4, 5.4, open); slab(concrete, -11.4, .9, (NORTH - 12) / 2, .4, 3.8, -12 - NORTH)
  slab(0x8f8b83, 9.7, -.35, mid, .4, 1.5, length)
  slab(0x2a2a2c, 9.72, .43, mid, .5, .07, length)
  for (let z = NORTH + 3; z < SOUTH; z += 6.4) {
    const tall = z > -11
    slab(0x6f6c67, 10.6, tall ? 1.8 : .9, z, 1.3, tall ? 5.4 : 3.6, 1.9)
    for (const y of tall ? [.9, 2.7] : [.9]) slab(0x5a5752, 10.6, y, z, 1.31, .03, 1.91)
    slab(0x24262a, 10.6, 2.1, z + .96, .3, .34, .04)
  }
  slab(0x232326, 12.7, -1, mid, 3, .1, length)
  slab(0xb42a34, 14.35, -.02, mid, .3, .05, length); slab(0xd9ae22, 15, -.02, mid, .34, .05, length)
  slab(0x9fa19f, 17.6, -.06, mid, 6.8, .08, length)
  slab(0x4a4643, 14.2, -.55, mid, .1, 1, length)
  slab(panel, 20.6, 1.8, mid, .2, 3.8, length)
  slab(metal, 17.4, CEILING + .1, mid, 6.6, .16, length)
  for (const x of [15.1, 19]) lamp(0xffffff, x, CEILING - .02, mid, .2, .08, length, { gain: 1.5 })
  for (let z = NORTH + 6; z < SOUTH; z += 12.8) {
    slab(0xe8b900, 17, 1.75, z, .9, 3.5, .5)
    slab(0x2b2c30, 16.6, 3, z + 5, 2.2, .5, .12); lamp(0xff6a3d, 16.6, 3, z + 5.07, 1.8, .1, .02)
  }
  // 天花：深灰金屬板，沿月台邊一道長燈
  slab(metal, 0, CEILING + .08, (SOUTH - .6) / 2, 12.4, .16, SOUTH + .6)
  for (const s of [-1, 1]) {
    slab(metal, s * 3.9, CEILING + .08, -6.3, 4.6, .16, 11.4)
    slab(0x515459, s * 6.15, CEILING + .02, front, .14, .34, open)
    lamp(0xffffff, s * 4.95, CEILING - .03, front, .2, .07, open, { gain: 2 })
    slab(0x9b9ea0, s * 4.95, CEILING - .01, front, .5, .06, open)
    slab(0x3d3d3f, s * 8.6, 4.75, front, 5.2, .2, open)
    tube(0x1c1c1e, [s * 6.5, 4.1, -12], [s * 6.5, 4.1, SOUTH], .03)
    // 手扶梯兩旁的牆：電梯和洗手間
    slab(panel, s * 3.85, 1.75, -11.95, 4.5, 3.5, .14)
    for (let x = 1.7; x < 6; x += 1.08) slab(0x9d9f9e, s * x, 1.75, -11.87, .012, 3.5, .02)
    slab(0x6d7073, s * 3.85, .08, -11.86, 4.5, .16, .03)
    // 往樓上的梯井
    slab(0xd5d6d3, s * 1.66, 5, -6.3, .12, 3, 11.4)
  }
  slab(0x9fa3a5, 3.7, 1.12, -11.85, 1.5, 2.24, .06, { kind: 'gloss' }); slab(0x3e4145, 3.7, 1.12, -11.81, .02, 2.2, .02)
  slab(0x55606b, -3.7, 1.1, -11.85, 1.1, 2.2, .06)
  for (let z = .6; z < SOUTH; z += 2.4) slab(0x5f6266, 0, CEILING - .004, z, 9, .01, .02)
  // 月台柱：不鏽鋼圓柱；z=-2 那排是整面黃色導引牌
  for (const s of [-1, 1]) for (let z = 26; z > -12; z -= 7) {
    if (z === -2) continue
    tube(0xc2c4c4, [s * 4, 0, z], [s * 4, CEILING, z], .32)
    tube(0x5b5e61, [s * 4, 0, z], [s * 4, .16, z], .335)
    if (z < 8) solid(s * 4, z, .72, .72, '月台柱')
  }
  for (const s of [-1, 1]) {
    slab(0x9ea1a3, s * 4.2, CEILING / 2, -2, 1.56, CEILING, .56)
    solid(s * 4.2, -2, 1.56, .56, '導引牌')
    signs.add(totem, s * 4.2, 1.83, -1.71, 1.42, 3.1, { scale: 1.6 })
    signs.add(totem, s * 4.2, 1.83, -2.29, 1.42, 3.1, { yaw: Math.PI, scale: 1.1 })
    slab(0x111214, s * 1.78, 2.98, -.35, 2.16, .8, .16)
    for (const d of [-1, 1]) tube(0x2b2c2e, [s * 1.78 + d * .8, 3.3, -.35], [s * 1.78 + d * .8, CEILING, -.35], .03)
    const side = s < 0
      ? platformBoard('24', '関空特急 はるか HARUKA', '新大阪・京都 方面', 'for Shin-Osaka, Kyoto')
      : platformBoard('23', 'おおさか東線', '新大阪・久宝寺 方面', 'for Shin-Osaka, Kyūhōji')
    signs.add(side, s * 1.78, 2.98, -.26, 2.1, .74, { scale: 1.8 })
    signs.add(side, s * 1.78, 2.98, -.44, 2.1, .74, { yaw: Math.PI, scale: 1 })
  }
  signs.add(railSign([{ main: 'エレベーター', sub: 'Elevator　電梯' }]), 3.7, 2.62, -11.8, 1.7, .4)
  signs.add(railSign([{ main: 'お手洗', sub: 'Restrooms　洗手間' }]), -3.7, 2.62, -11.8, 1.7, .4)
  signs.add((c, w, h) => { // 對側月台牆上的站名
    fill(c, '#f3f3ef', 0, 0, w, h); fill(c, '#0072bc', 0, h * .72, w, h * .1)
    text(c, '大阪', w / 2, h * .34, h * .4, ink, { align: 'center' }); text(c, 'Ōsaka', w / 2, h * .61, h * .14, ink, { align: 'center', weight: '600' })
  }, 20.45, 1.9, -1, 3, 1.2, { yaw: -Math.PI / 2 })
  // 兩端隧道口
  for (const z of [SOUTH + .4, NORTH - .4]) slab(0x0c0d0f, 0, 2, z, 46, 8, .3)
  finish()
}

function concourse(group, solid, signs) {
  const { slab, lamp, tube, finish } = kit(group, '西口改札大廳')
  const top = 6.4
  slab(0x6b6d6f, 0, 2.89, -19.05, 24, .2, 13.9)
  floorFinish(group, { z: -19, w: 24, d: 14, tile: [3.2, 3.2], color: 0x9a9c9b, roughness: .4, y: UP + .004, draw: granite })
  slab(0xb9bcbd, 0, top + .08, -13.3, 24.4, .16, 25.6)
  for (let z = -13; z > -26; z -= 2.6) slab(0x8d9092, 0, top - .004, z, 24, .01, .03)
  for (const x of [-8, -2.9, 2.9, 8]) lamp(0xffffff, x, top - .02, -19, .24, .08, 13.4, { gain: 1.8 })
  for (const s of [-1, 1]) {
    slab(0xd9dad6, s * 12, 4.7, -19, .2, 3.4, 14)
    slab(0xd9dad6, s * 6.85, 4.7, -12.05, 10.4, 3.4, .12)
    slab(0x55585b, s * 11.88, 3.09, -19, .04, .18, 14)
    solid(s * 4.5, -23, .72, .72, '大廳柱')
    tube(0xcfd0ce, [s * 4.5, UP, -23], [s * 4.5, top, -23], .32)
    // 改札兩側的固定閘門和玻璃隔板，中間那一道才是要走的
    gateRow({ slab, lamp }, s * 1.49, s, 4, -18, UP)
    slab(0x9fb0b6, s * 9.05, 3.6, -18, 5.7, 1.2, .06); slab(0x7c8083, s * 9.05, 4.22, -18, 5.7, .06, .1)
    solid(s * 7, -18, 10, 1.9, '自動改札列')
  }
  slab(0xd9dad6, 0, 4.7, -26, 24, 3.4, .2)
  // 出口外的燈光與店面
  for (const x of [-8.6, -4.4, 0, 4.4, 8.6]) {
    lamp(0xffe7bf, x, 4.25, -25.87, 3.5, 2.1, .03, { gain: .72 })
    slab(0x2a2d31, x, 4.25, -25.84, .05, 2.1, .04); slab(0x8c6a46, x - .9, 3.75, -25.83, 1.1, .5, .04)
  }
  slab(0x101114, 0, 5.62, -16.7, 15, .74, .24)
  for (const x of [-6, 0, 6]) tube(0x8f9294, [x, 5.9, -16.7], [x, top, -16.7], .035)
  signs.add(railSign([
    { w: 2.3, bg: '#f4c500', main: '西口', sub: 'West Exit　西出口', arrow: '↑' },
    { w: 2.6, bg: '#f4c500', main: 'KITTE大阪・JPタワー大阪', sub: 'KITTE Osaka / JP Tower Osaka', arrow: '↑' }
  ]), -2.6, 5.62, -16.57, 9.4, .66)
  signs.add(infoScreen('西口改札　1F', [[['ICOCA・IC', '#8fe3ff', .04], ['刷卡出站', '#fff', .5]]]), 4.8, 5.62, -16.57, 4, .66)
  signs.add(railSign([{ bg: '#f4c500', main: '出口', sub: 'Exit', arrow: '↑' }]), 0, 5.05, -25.8, 2.6, .5)
  signs.add(railSign([{ main: '西口連絡通路', sub: '改札内通路　B2 → 1F' }]), 0, 5.95, -12.4, 3, .5)
  for (const [i, tone] of ['#7c98ad', '#a65c45', '#56708a'].entries()) for (const s of [-1, 1]) signs.add((c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#eee9da'); g.addColorStop(1, tone)
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.font = `bold ${Math.round(h * .13)}px ${FONT}`
    text(c, ['冬の関西', '駅ナカ便り', '大阪さんぽ'][i], w / 2, h * .18, h * .13, '#24303a', { align: 'center' })
  }, s * 11.87, 4.7, -14.6 - i * 3.7, 1.6, 1.1, { yaw: -s * Math.PI / 2 })
  finish()
}

export function buildUmekita({ group, put, solid, mark, paving, setGroundHeight }) {
  setGroundHeight((x, z) => z <= -12 ? UP : Math.abs(x) <= 1.1 ? Math.max(0, (-2 - z) * .3) : 0)
  const signs = boards(group, '梅北導引牌')
  platform(group, solid, signs)
  concourse(group, solid, signs)
  signs.finish()

  const train = vehicle('haruka')
  delete train.tick
  put(train, -7.55, -2, 0, 0, 0, -.38)
  solid(-9, -2, 6, 20, '24 番線 軌道')
  solid(9, -2, 6, 20, '23 番線 軌道')
  for (const x of [-5.2, 5.2]) paving(x, -2, .32, 20)

  escalator(group, solid)
  bake(group)
  bystanders(group, [
    ['case', 2.6, .6, Math.PI + .2], ['phone', 4.7, 6.6, 1.4], ['stand', -2.4, 7.2, .4], ['pack', 3, 9.6, Math.PI],
    ['long', 16.2, 1.5, -1.5], ['phone', 16.6, -4.5, -1.2], ['stand', 15.9, 5.4, -1.7], ['pack', 16.4, -9.6, -1.5], ['case', 17.8, 8.6, -1.4]
  ])
  const exit = put(gate('西口改札｜WEST EXIT'), 0, -18, 3, 2, 0, UP)
  mark('d1_osaka_umekita_exit', 'JR大阪站 西口改札（1F）', 'gate', exit, 0, -16)
}
