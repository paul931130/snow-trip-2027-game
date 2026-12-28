import * as T from 'three'
import { box, rod, part, glow, surface, volumetricCone } from './materials.js'
import { sign, streetLamp } from './landmarks.js'
import { facades } from './facades.js'
import { bake } from './fitout.js'
import { walkInStore } from './shops.js'

const navy = 0x162941

function westExit(group, solid) {
  const steel = 0x556276, warm = glow(0xffdfa6)
  for (const x of [-4, 4]) {
    box(group, steel, x, 2, 6, .6, 4, 1.2)
    solid(x, 6, .6, 1.2, '西口')
  }
  box(group, navy, 0, 4, 6, 9, .38, 3)
  for (const s of [-1, 1]) sign(group, 'JR大阪駅 1F 西口', 0, 3.52, 6 + s * 1.5, 7, .86, 0x154493, 0xffffff, s < 0 ? Math.PI : 0)

  // Double-height glazed atrium under the KITTE tower.
  group.add(facades('louvre', [{ x: -11, z: -4.5, w: 9, d: 13, y: 7, h: 42 }]))
  solid(-11, -4.5, 9, 13, 'KITTE 大阪')
  const glass = new T.MeshStandardMaterial({ color: 0x79bbd3, transparent: true, opacity: .35, roughness: .08, depthWrite: false })
  box(group, glass, -11, 3.5, -4.5, 9, 7, 13)
  box(group, navy, -11, 3.45, -4.5, 5, 6.9, 9)
  for (let z = -11; z <= 2; z += 1.625) {
    box(group, steel, -6.5, 3.5, z, .1, 7, .1)
    box(group, warm, -8, 3.4, z - .2, .13, 6.8, .13)
  }
  for (let x = -15.5; x <= -6.5; x += 1.5) box(group, steel, x, 3.5, 2, .1, 7, .1)
  for (const y of [.18, 4, 6.95]) {
    box(group, warm, -11, y, -4.5, 9.14, .08, 13.14)
  }
  sign(group, 'KITTE 大阪', -11, 4.8, 2.15, 6, 1.45, 0x231f20, 0xffefd5)
  sign(group, 'KITTE 大阪（JP タワー大阪）', -6.34, 4.8, -4.5, 9, 1.3, 0x231f20, 0xffefd5, Math.PI / 2)

  box(group, steel, 11, 4.55, -4.5, 6, 1, 13)
  for (const z of [-9, -4, 1]) {
    box(group, 0x8794a3, 11, 2, z, 2, 4, 1.2)
    box(group, 0x8794a3, 11, 3.8, z, 5.6, .6, 1.2)
    solid(11, z, 2, 1.2, 'JR 高架橋墩')
  }
  for (const x of [9, 10.4, 11.6, 13]) box(group, 0x919ba8, x, 5.21, -4.5, .12, .18, 13)
  for (let z = -11; z <= 2; z++) box(group, 0x283242, 11, 5.09, z, 5.6, .08, .26)
  sign(group, 'JR 高架線路 / 西口', 7.85, 4.55, -5, 5.8, .85, 0x154493, 0xffffff, -Math.PI / 2)
}

function surroundings(group) {
  box(group, 0x242937, 3, -.09, -18, 170, .06, 170)
  const blocks = [
    { x: -32.5, w: 18, z: -34, d: 30, h: 38 }, { x: -32.5, w: 18, z: 3, d: 28, h: 25 },
    { x: 38.5, w: 18, z: -34, d: 30, h: 31 }, { x: 38.5, w: 18, z: 3, d: 28, h: 44 },
    { x: -15, z: -57, w: 26, d: 16, h: 43 }, { x: 18, z: -57, w: 22, d: 16, h: 27 }
  ]
  group.add(facades('office', blocks.map(b => ({ ...b, y: 5 }))))
  group.add(facades('shopfront', [
    ...blocks.map(b => ({ ...b, h: 5 })),
    { x: -2, z: 27, w: 45, d: 26, h: 5.2 },
    { x: 0, z: -28, w: 14.28, d: 16.28, h: 4.76, sides: 'nwe' }
  ]))
  group.add(facades('louvre', [
    { x: -2, z: 26, w: 48, d: 28, y: 5.2, h: 15 }, { x: -2, z: 27, w: 39, d: 21, y: 20.2, h: 55 }
  ]))
  box(group, 0x4b525b, -2, 5.15, 26, 48.3, .3, 28.3)
  // 行道樹：冬天沒葉子，樹枝上纏著燈串
  const bark = new T.MeshStandardMaterial({ color: 0x54443a, roughness: .95 }), bulb = glow(0xffe2b0)
  const bead = new T.SphereGeometry(1, 5, 4), hedge = new T.MeshStandardMaterial({ color: 0x2c4a31, roughness: 1 })
  const tree = (x, z, lights) => {
    rod(group, bark, [x, 0, z], [x, 2.3, z], .1)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + x, r = .75 + i % 3 * .28, y = 3.5 + i % 4 * .42
      const end = [x + Math.cos(a) * r, y, z + Math.sin(a) * r]
      rod(group, bark, [x, 1.9 + i % 3 * .16, z], end, .032)
      if (lights) for (let k = 1; k < 7; k++) {
        const t = k / 6
        part(group, bead, bulb, x + (end[0] - x) * t, 2 + (y - 2) * t, z + (end[2] - z) * t).scale.setScalar(.035)
      }
    }
  }
  for (const x of [-17, -12, 0, 5.5, 11, 17]) {
    tree(x, 10.2, true)
    box(group, hedge, x, .38, 10.2, 3.4, .76, 1)
  }
  for (const z of [-10, -24, -33]) { tree(-20.3, z, false); tree(26.3, z, false) }
}

function crossing({ group, put, mark }) {
  box(group, surface('asphalt', 28, 3), 0, .01, -15, 124, .02, 6)
  for (let x = -55; x <= 55; x += 5) if (x) box(group, 0xd9d6c8, x, .024, -15, 2.4, .012, .14)
  for (let i = 0; i < 10; i++) box(group, 0xfafafa, 0, .03, -12.3 - i * .6, 6, .015, .34)
  for (const [x, color] of [[-6, 0xffc76e], [6, 0x56c8ff], [9, 0xff5268]]) {
    const reflection = new T.MeshBasicMaterial({ color, transparent: true, opacity: .18, blending: T.AdditiveBlending, depthWrite: false })
    for (let i = 0; i < 12; i++) box(group, reflection, x + .2 * Math.sin(i), .032, -12.25 - i * .5, 1.6 + Math.cos(i * 2), .004, .35)
  }
  for (const x of [-4, 4]) for (const s of [-1, 1]) {
    put(streetLamp(), x, -15 + s * 3.6, .4, .4, s > 0 ? Math.PI : 0)
    const cone = volumetricCone(0xffd79a, 2.1, 4.7, .14)
    cone.position.set(x, 4.7, -15 + s * 2.34)
    group.add(cone)
  }
  const post = put(new T.Group(), 7, -11, .3, .3)
  rod(post, navy, [0, 0, 0], [0, 3, 0], .09)
  sign(post, 'UNIQLO 梅田　徒歩 5 分 ▶', 0, 2.55, .12, 4.3, .7, 0xb11828)
  mark('d1_go_uniqlo_street', '跨街口前往 UNIQLO 梅田（先放行李較輕鬆）', 'transit', post, 6, -10)
}

function hearton({ group, put, mark, npc, solid }) {
  const desk = put(new T.Group(), 0, -26, 5.2, 1.3)
  box(desk, surface('cedar'), 0, .54, 0, 5, 1.08, 1.2)
  box(desk, glow(0xffdc91), 0, 1.1, 0, 5.2, .08, 1.3)
  sign(desk, 'フロント　CHECK IN', 0, .62, .68, 3.4, .5, navy)
  mark('d1_hotel_hearton', '哈頓西梅田・櫃檯入住領房卡', 'hotel', desk, 0, -24.3)
  npc('staff', -2.1, -27.2)
  for (const x of [-2, 2]) {
    solid(x, -35.5, 3, .85, '電梯間')
    box(group, glow(0xffdb95), x, 1.62, -35.5, 3, 3.24, .8)
    for (const s of [-1, 1]) box(group, surface('metal'), x + s * .67, 1.46, -35.06, 1.32, 2.92, .13)
    sign(group, '▲  1F  ▼', x, 3.05, -35, 1, .28, navy, 0xffdc91)
  }
}

export function buildUmedaStreet(city) {
  const street = new T.Group()
  surroundings(street)
  westExit(street, city.solid)
  street.add(facades('hotel', [{ x: 0, z: -28, w: 14.1, d: 16.1, y: 4.76, h: 26.1 }]))
  for (let i = 0; i <= 9; i++) box(street, 0xc9bdb4, 0, 5.06 + i * 2.9, -28, 14.9, .62, 16.9)
  box(street, 0x59606a, 0, 4.78, -18.9, 14.6, .3, 2.6)
  for (let i = 0; i < 6; i++) box(street, glow(0xffd79a), -5 + i * 2, 4.61, -18.7, .34, .05, .34)
  sign(street, 'HEARTON HOTEL', 0, 29.76, -19.4, 9, 1.1, 0x7d5a50, 0xffffff)
  bake(street)
  street.traverse(o => { if (o.isMesh) o.userData.unshaded = true })
  city.group.add(street)
  crossing(city)
  walkInStore(city, 0, -28, 14, 16, 'ハートンホテル西梅田（哈頓西梅田）', navy, 0, true)
  hearton(city)
}
