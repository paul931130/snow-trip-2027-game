import * as T from 'three'
import { box, rod, part, glow } from './materials.js'
import { sign } from './landmarks.js'
import { facades } from './facades.js'

/**
 * Day 1 西梅田的四周：身後是 KITTE 大阪，左右和路底是亮著窗的大樓。
 * 都放在走得到的範圍外面，不加碰撞，也不影響路線。
 */
export function buildUmedaSurroundings({ group }) {
  const asphalt = new T.MeshStandardMaterial({ color: 0x242937, roughness: .7, metalness: .1 })
  box(group, asphalt, 3, -.09, -18, 170, .06, 170)
  // 馬路往兩頭延伸，不在地磚邊緣斷掉
  for (const x of [-40, 46]) box(group, asphalt, x, .01, -7, 43, .02, 7)
  box(group, asphalt, 2, .008, -46, 6, .02, 5.2)
  const paint = new T.MeshStandardMaterial({ color: 0xd9d6c8, roughness: .8 })
  for (let x = -55; x < 62; x += 5) if (x < -11 || x > 0) box(group, paint, x, .024, -7, 2.4, .012, .14)

  const west = { x: -32.5, w: 18 }, east = { x: 38.5, w: 18 }
  const low = 5
  group.add(facades('office', [
    { ...west, z: -29, d: 34, y: low, h: 38 }, { ...west, z: 6, d: 17, y: low, h: 25 },
    { ...east, z: -30, d: 36, y: low, h: 31 }, { ...east, z: 6, d: 17, y: low, h: 44 },
    { x: -15, z: -57, w: 26, d: 16, y: low, h: 43 }, { x: 18, z: -57, w: 22, d: 16, y: low, h: 27 },
    { x: 14, z: -27, w: 14.1, d: 22.1, y: 4.76, h: 21 }
  ]))
  group.add(facades('shopfront', [
    { ...west, z: -29, d: 34, h: low }, { ...west, z: 6, d: 17, h: low },
    { ...east, z: -30, d: 36, h: low }, { ...east, z: 6, d: 17, h: low },
    { x: -15, z: -57, w: 26, d: 16, h: low }, { x: 18, z: -57, w: 22, d: 16, h: low },
    { x: -2, z: 27, w: 45, d: 26, h: 5.2 }, // KITTE 一樓往內縮
    { x: 14, z: -27, w: 14.28, d: 22.28, h: 4.76, sides: 'nwe' }, // UNIQLO 的側牆和背面
    { x: -8, z: -24, w: 14.28, d: 16.28, h: 4.76, sides: 'nwe' } // 哈頓的側牆和背面
  ]))
  group.add(facades('louvre', [
    { x: -2, z: 26, w: 48, d: 28, y: 5.2, h: 15 }, { x: -2, z: 27, w: 39, d: 21, y: 20.2, h: 55 }
  ]))
  box(group, 0x4b525b, -2, 5.15, 26, 48.3, .3, 28.3)
  sign(group, 'KITTE', 8, 12, 11.9, 5, 1.2, 0x22262d, 0xffffff, Math.PI)
  sign(group, 'JR大阪駅　西口', -6, 4.1, 13.86, 6.4, .8, 0x154493, 0xffffff, Math.PI)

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
  for (const z of [-15, -24, -33]) { tree(-20.3, z, false); tree(26.3, z, false) }
}

/** 哈頓西梅田的樓上：磚粉色牆、每層白色陽台帶，門口灰色雨遮。 */
export function buildHeartonFront({ group }) {
  const base = 4.76, floors = 9, floor = 2.9
  group.add(facades('hotel', [{ x: -8, z: -24, w: 14.1, d: 16.1, y: base, h: floors * floor }]))
  const band = new T.MeshStandardMaterial({ color: 0xc9bdb4, roughness: .9 })
  for (let i = 0; i <= floors; i++) box(group, band, -8, base + .3 + i * floor, -24, 14.9, .62, 16.9)
  box(group, 0x59606a, -8, 4.78, -14.9, 14.6, .3, 2.6)
  const lamp = glow(0xffd79a)
  for (let i = 0; i < 6; i++) box(group, lamp, -13 + i * 2, 4.61, -14.7, .34, .05, .34)
  sign(group, 'HEARTON HOTEL', -8, base + floors * floor - 1.1, -15.4, 9, 1.1, 0x7d5a50, 0xffffff)
}
