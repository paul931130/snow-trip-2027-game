import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// 真人比例（約 7.5 頭身）的人物。每個關節合併成一個 mesh，人多也不增加太多繪製次數。
const HIP = .9, SHOULDER = .475
const tint = (geo, color) => {
  const c = new T.Color(color), n = geo.attributes.position.count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(data, i * 3)
  geo.setAttribute('color', new T.BufferAttribute(data, 3))
  return geo
}
const at = (geo, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => tint(geo, color)
  .applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(sx, sy, sz)))
const oval = (color, x, y, z, a, b, c, rz = 0) => at(new T.SphereGeometry(1, 14, 10), color, x, y, z, a, b, c, 0, rz)
const slab = (color, x, y, z, w, h, d, rx = 0) => at(new T.BoxGeometry(1, 1, 1), color, x, y, z, w, h, d, rx)
// 由上往下的一段肢體：top、bottom 是半徑
const taper = (color, x, y, z, top, bottom, h, depth = 1) => at(new T.CylinderGeometry(top, bottom, h, 14), color, x, y, z, 1, 1, depth)

/**
 * spec: { coat, pants, hair, skin, shoes, longHair, cap, backpack, suitcase, uniform, height }
 * 回傳 { root, pose(stride, phase, time), dispose() }；root 的 +Z 是正面。
 */
export function createFigure({ coat = 0x2e3c4f, pants = 0x23262e, hair = 0x1d1714, skin = 0xd9a582, shoes = 0x1b1b1d,
  longHair = false, cap = null, backpack = null, suitcase = null, uniform = null, height = 1.7 } = {}) {
  const root = new T.Group()
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 })
  const joint = (parent, x, y, z, ...parts) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    if (parts.length) {
      const mesh = new T.Mesh(mergeGeometries(parts), material)
      mesh.castShadow = true
      mesh.userData.moving = true
      g.add(mesh)
      for (const part of parts) part.dispose()
    }
    return g
  }
  const body = new T.Group()
  body.position.y = HIP
  root.add(body)
  const face = [
    oval(skin, 0, .125, .012, .074, .108, .09), oval(skin, 0, .055, .035, .052, .05, .052),
    taper(skin, 0, .005, -.008, .045, .052, .12),
    oval(skin, 0, .112, .104, .012, .022, .014),
    oval(skin, -.076, .115, 0, .014, .026, .018), oval(skin, .076, .115, 0, .014, .026, .018),
    oval(0x8d4f45, 0, .062, .085, .02, .005, .006),
    ...[-1, 1].flatMap(s => [oval(0x17120f, s * .03, .138, .093, .009, .006, .005), oval(hair, s * .031, .158, .092, .019, .004, .006)]),
    oval(hair, 0, .172, -.014, .084, .076, .096), oval(hair, 0, .12, -.05, .08, .1, .062)
  ]
  if (longHair) face.push(oval(hair, 0, .03, -.062, .078, .16, .04), oval(hair, -.068, .08, -.02, .022, .1, .045), oval(hair, .068, .08, -.02, .022, .1, .045))
  if (cap) face.push(oval(cap, 0, .205, -.012, .088, .05, .1), slab(cap, 0, .19, .11, .13, .012, .09, .12))
  // children[0] 固定是頭
  const head = joint(body, 0, .59, 0, ...face)

  const trunk = [
    taper(coat, 0, .31, 0, .166, .146, .32, .62), oval(coat, 0, .468, 0, .172, .052, .098),
    taper(coat, 0, .08, 0, .152, .172, .2, .66), oval(pants, 0, -.01, 0, .15, .07, .1),
    taper(coat, 0, .545, -.004, .058, .085, .06, .85)
  ]
  if (uniform) trunk.push(slab(0xe9edf0, 0, .43, .098, .1, .16, .02), slab(uniform, 0, .41, .112, .028, .17, .01), slab(0xf0c65a, .1, .4, .108, .045, .02, .008))
  else trunk.push(slab(0x15171b, 0, .27, .108, .008, .42, .01))
  if (backpack) trunk.push(oval(backpack, 0, .31, -.175, .135, .2, .085), ...[-1, 1].map(s => slab(backpack, s * .1, .4, .1, .03, .26, .02)))
  joint(body, 0, 0, 0, ...trunk)

  const legs = [], arms = []
  for (const s of [-1, 1]) {
    const thigh = joint(body, s * .085, -.03, 0, taper(pants, 0, -.2, 0, .082, .058, .42))
    const shin = joint(thigh, 0, -.41, 0, taper(pants, 0, -.2, 0, .058, .046, .4), oval(shoes, 0, -.425, .045, .046, .04, .115), slab(shoes, 0, -.452, .045, .086, .02, .23))
    legs.push({ s, thigh, shin })
    const upper = joint(body, s * .178, SHOULDER, 0, oval(coat, 0, -.02, 0, .046, .05, .052), taper(coat, 0, -.15, 0, .047, .041, .28))
    upper.rotation.z = s * .09
    const lower = joint(upper, 0, -.285, 0, taper(coat, 0, -.115, 0, .041, .034, .23), oval(skin, 0, -.275, .008, .03, .052, .034))
    arms.push({ s, upper, lower })
  }
  if (suitcase) {
    const dark = 0x1a1c20
    joint(root, .34, 0, -.34, slab(suitcase, 0, .37, 0, .4, .58, .24), ...[-.12, 0, .12].map(x => slab(0xffffff, x, .37, .1215, .012, .5, .002)),
      ...[-.08, .08].map(x => slab(dark, x, .82, -.06, .016, .34, .016)), slab(dark, 0, .99, -.06, .2, .026, .03),
      ...[-1, 1].flatMap(a => [-1, 1].map(b => oval(dark, a * .15, .04, b * .08, .028, .04, .034))))
  }
  root.scale.setScalar(height / 1.73)

  function pose(stride, phase, time = 0) {
    const swing = Math.sin(phase) * stride
    body.position.y = HIP - .018 * stride * Math.abs(Math.sin(phase))
    head.rotation.x = .03 + .05 * Math.sin(time * .7)
    head.rotation.y = .16 * Math.sin(time * .43) * (1 - stride * .7)
    for (const { s, thigh, shin } of legs) {
      thigh.rotation.x = -s * swing * .5
      shin.rotation.x = Math.max(0, s * Math.cos(phase)) * stride * .8
    }
    for (const { s, upper, lower } of arms) {
      const pulling = suitcase && s > 0
      upper.rotation.x = pulling ? .5 : s * swing * .42
      lower.rotation.x = pulling ? -.12 : -.14 - .22 * stride
    }
  }
  pose(0, 0)
  return { root, pose, dispose() { root.traverse(o => o.geometry?.dispose()); material.dispose() } }
}

/** 場景裡的路人：沿 z ± range 來回走；range 為 0 就站著，朝 yaw。 */
export function traveller(spec, x, z, range = 0, yaw = 0) {
  const { root, pose } = createFigure(spec)
  root.name = 'ambient-traveller'
  root.userData.patrol = [z - range, z + range]
  const pace = range ? 1.15 / range : 0
  root.tick = (_, t) => {
    const phase = t * pace + z
    const speed = Math.cos(phase)
    root.position.z = z + range * Math.sin(phase)
    root.rotation.y = range ? Math.PI * (1 - (1 + Math.tanh(9 * speed)) / 2) : yaw
    pose(range ? Math.min(1, Math.abs(speed) * 1.6) : 0, t * 6.2 + x, t + x)
  }
  root.tick(0, 0)
  return root
}
