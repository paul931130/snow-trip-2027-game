import * as T from 'three'
import { box, rod } from './materials.js'
import { ambientPerson } from './npcs.js'

/** 樓上那一層：同一個 zone，但東西都放在高度 y 上。碰撞是平面的，樓上樓下的 x、z 不能重疊。 */
export function raised(zone, y) {
  const group = new T.Group()
  group.name = '樓上'
  group.position.y = y
  zone.group.add(group)
  const put = (mesh, x, z, w = 0, d = 0, yaw = 0, up = 0) => zone.put(mesh, x, z, w, d, yaw, y + up)
  return { ...zone, group, put, npc: (role, x, z, range = 0) => put(ambientPerson(role, x, z, range), x, z) }
}

/** 從 z 往 -Z 上樓的手扶梯。兩側有玻璃護欄和碰撞，只有上下兩端能進出。回傳各點高度。 */
export function escalatorUp({ group, solid }, { x = 0, z, rise, run = rise / .3, half = 1.1 }) {
  const glass = new T.MeshStandardMaterial({ color: 0xb9c6ca, transparent: true, opacity: .3, roughness: .1, depthWrite: false })
  const slope = Math.atan(rise / run), length = Math.hypot(run, rise), mid = z - run / 2, rail = half + .15
  for (const s of [-1, 1]) {
    const at = x + s * rail
    box(group, glass, at, rise / 2 + .5, mid, .06, 1, length).rotation.x = slope
    box(group, 0xa3a6a8, at, rise / 2 - .06, mid, .24, .24, length).rotation.x = slope
    rod(group, 0x1d1e21, [at, 1.02, z], [at, rise + 1.02, z - run], .055)
    solid(at, mid, .2, run, '手扶梯玻璃護欄')
  }
  const steps = Math.round(run / .25), tread = run / steps
  for (let i = 0; i < steps; i++) {
    const y = (i + .5) * rise / steps, at = z - (i + .5) * tread
    box(group, 0x4c4f52, x, y - .065, at, half * 2 + .1, .13, tread)
    box(group, 0xa88a35, x, y + .003, at + tread * .46, half * 2 + .06, .008, .016)
  }
  box(group, 0xa3a6a8, x, .006, z + .45, half * 2 + .1, .012, .9)
  return (px, pz) => Math.abs(px - x) <= half ? Math.min(rise, Math.max(0, (z - pz) / run * rise)) : 0
}
