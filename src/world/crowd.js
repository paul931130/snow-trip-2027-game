import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createFigure } from './people.js'

/**
 * 遠處站著不動的人群：整群合併成一個 mesh，一群只花一次繪製，也不進陰影那一輪。
 * 走近才看得清楚的人請用 people.js 的 traveller。
 */

/** 把落在同一小格、顏色相同的頂點併成一個，丟掉塌掉的三角形。遠看輪廓不變，面數少很多。 */
export function simplify(geometry, cell) {
  const p = geometry.attributes.position, c = geometry.attributes.color, index = geometry.index
  const slots = new Map(), where = new Uint32Array(p.count), sum = [], tone = [], count = []
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v / cell)).join() + '/' +
      [c.getX(i), c.getY(i), c.getZ(i)].map(v => Math.round(v * 255)).join()
    let slot = slots.get(key)
    if (slot === undefined) {
      slots.set(key, slot = count.length)
      sum.push(0, 0, 0)
      tone.push(c.getX(i), c.getY(i), c.getZ(i))
      count.push(0)
    }
    sum[slot * 3] += p.getX(i)
    sum[slot * 3 + 1] += p.getY(i)
    sum[slot * 3 + 2] += p.getZ(i)
    count[slot]++
    where[i] = slot
  }
  const faces = [], seen = new Set()
  for (let i = 0, n = index ? index.count : p.count; i < n; i += 3) {
    const [a, b, d] = [0, 1, 2].map(k => where[index ? index.getX(i + k) : i + k])
    if (a === b || b === d || a === d) continue
    const key = [a, b, d].sort((x, y) => x - y).join()
    if (seen.has(key)) continue
    seen.add(key)
    faces.push(a, b, d)
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.Float32BufferAttribute(sum.map((v, i) => v / count[Math.floor(i / 3)]), 3))
  out.setAttribute('color', new T.Float32BufferAttribute(tone, 3))
  out.setIndex(faces)
  out.computeVertexNormals()
  return out
}

/** people：[[造型, x, y, z, 朝向]]。回傳一個 mesh；userData.people 記下每個人的位置。 */
export function standingCrowd(people, { cell = .032 } = {}) {
  const parts = []
  people.forEach(([spec, x, y, z, yaw], i) => {
    const { root, pose, dispose } = createFigure(spec)
    // 每個人的站姿、轉頭方向都差一點
    pose(.12 + i * .37 % .2, i * 2.4, i * 3.1)
    root.position.set(x, y, z)
    root.rotation.y = yaw
    root.updateMatrixWorld(true)
    const inverse = root.matrixWorld.clone().invert()
    const own = []
    root.traverse(o => { if (o.isMesh) own.push(o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld))) })
    const whole = mergeGeometries(own)
    parts.push(simplify(whole, cell).applyMatrix4(root.matrixWorld))
    whole.dispose()
    for (const g of own) g.dispose()
    dispose()
  })
  const mesh = new T.Mesh(mergeGeometries(parts), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }))
  for (const g of parts) g.dispose()
  mesh.name = 'crowd'
  mesh.userData.people = people.map(([, x, y, z]) => ({ position: { x, y, z } }))
  return mesh
}
