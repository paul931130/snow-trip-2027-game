import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paint } from './materials.js'

// 車站、商店街與航廈共用的裝修工具：同一區的構件、招牌與路人各自合成少數幾個 mesh。
const UP = new T.Vector3(0, 1, 0)
const hex = c => '#' + new T.Color(c).getHexString()
export const FONT = '"Microsoft JhengHei","Yu Gothic","Hiragino Sans","Noto Sans CJK JP",sans-serif'

/** 方塊與圓管各一批；lit 是燈具與螢幕（不受光）。 */
export function kit(group, name) {
  const lists = { solid: [], gloss: [], lit: [], tube: [] }
  const o = new T.Object3D(), a = new T.Vector3(), b = new T.Vector3()
  const push = (kind, color, gain = 1) => {
    o.updateMatrix()
    lists[kind].push([o.matrix.clone(), new T.Color(color).multiplyScalar(gain)])
  }
  function slab(color, x, y, z, w, h, d, { rx = 0, ry = 0, rz = 0, kind = 'solid', gain = 1 } = {}) {
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, d)
    push(kind, color, gain)
  }
  const lamp = (color, x, y, z, w, h, d, opt = {}) => slab(color, x, y, z, w, h, d, { ...opt, kind: 'lit' })
  // 兩點之間的方料或圓管
  function bar(color, from, to, w, h = w, kind = 'solid') {
    a.fromArray(from); b.fromArray(to)
    const dir = b.clone().sub(a), len = dir.length()
    o.position.copy(a).add(b).multiplyScalar(.5)
    o.quaternion.setFromUnitVectors(UP, dir.normalize())
    o.scale.set(w, len, h)
    push(kind, color)
  }
  const tube = (color, from, to, r) => bar(color, from, to, r * 2, r * 2, 'tube')
  function finish({ mirror = false } = {}) {
    const box = new T.BoxGeometry(), pipe = new T.CylinderGeometry(.5, .5, 1, 8, 1, true)
    const looks = {
      solid: [box, new T.MeshStandardMaterial({ roughness: .78 })],
      gloss: [box, new T.MeshStandardMaterial({ roughness: .24, metalness: .45 })],
      lit: [box, new T.MeshBasicMaterial({ toneMapped: false })],
      tube: [pipe, new T.MeshStandardMaterial({ roughness: .5 })]
    }
    for (const [kind, list] of Object.entries(lists)) {
      const [geometry, material] = looks[kind]
      if (!list.length) { material.dispose(); continue }
      const mesh = new T.InstancedMesh(geometry, material, list.length)
      mesh.name = name + { solid: '構件', gloss: '金屬', lit: '燈光', tube: '管件' }[kind]
      list.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c) })
      group.add(mesh)
      if (kind === 'lit' && mirror) reflect(group, mesh, list.length)
    }
    if (!lists.tube.length) pipe.dispose()
    if (lists.solid.length + lists.gloss.length + lists.lit.length === 0) box.dispose()
  }
  return { slab, lamp, bar, tube, finish }
}

/** 光亮地板下的倒影：把燈具上下翻轉，透過半透明地板看見。 */
function reflect(group, mesh, count) {
  const flip = new T.Group()
  flip.name = '地面倒影'
  flip.scale.y = -1
  const face = mesh.geometry.clone()
  face.setIndex([...face.index.array.slice(18, 24)]) // 倒影只看得到燈具底面
  const ghost = new T.InstancedMesh(face, new T.MeshBasicMaterial({ color: new T.Color().setScalar(.5), toneMapped: false, transparent: true }), count)
  ghost.name = '地面倒影燈光'
  ghost.instanceMatrix = mesh.instanceMatrix
  ghost.instanceColor = mesh.instanceColor
  ghost.renderOrder = -2
  flip.add(ghost)
  group.add(flip)
}

/**
 * 把同一個 group 裡不會動、沒貼圖的零件併成一兩個 mesh（顏色改存在頂點）。
 * 有名字或標了 moving 的零件會被程式拿來改狀態，保持獨立。
 */
export function bake(root) {
  const holders = []
  root.traverse(o => { if (o.children.length > 1 && !o.isInstancedMesh) holders.push(o) })
  for (const holder of holders) {
    const person = holder.userData.patrol || holder.parent?.userData.patrol || holder.parent?.parent?.userData.patrol || holder.parent?.parent?.parent?.userData.patrol
    const buckets = { matte: [], metal: [], glow: [] }
    for (const o of holder.children) {
      const m = o.material
      if (!o.isMesh || o.isInstancedMesh || o.name || o.children.length || o.userData.moving && !person) continue
      if (!m.isMeshStandardMaterial || m.map || m.transparent || m.vertexColors || m.side !== T.FrontSide || o.renderOrder) continue
      buckets[m.emissive.getHex() ? 'glow' : m.metalness > .2 ? 'metal' : 'matte'].push(o)
    }
    for (const [kind, list] of Object.entries(buckets)) {
      if (list.length < 2) continue
      const parts = list.map(o => {
        o.updateMatrix()
        const src = o.geometry.index ? o.geometry : o.geometry.clone().setIndex([...Array(o.geometry.attributes.position.count).keys()])
        const g = new T.BufferGeometry()
        g.setIndex(src.index.clone())
        g.setAttribute('position', src.attributes.position.clone())
        g.setAttribute('normal', src.attributes.normal.clone())
        g.applyMatrix4(o.matrix)
        const c = o.material.color.clone()
        if (kind === 'glow') c.add(o.material.emissive.clone().multiplyScalar(o.material.emissiveIntensity * .5))
        return paintGeo(g, c)
      })
      const mesh = new T.Mesh(mergeGeometries(parts), kind === 'glow'
        ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
        : new T.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'metal' ? .34 : .66, metalness: kind === 'metal' ? .5 : 0 }))
      mesh.name = '合併零件'
      mesh.userData.moving = !!person
      parts.forEach(g => g.dispose())
      list.forEach(o => o.removeFromParent())
      holder.add(mesh)
    }
  }
}

/** 自訂地磚。shine 時地板微透，看得到燈具倒影，原本的底板沉到下面。 */
export function floorFinish(group, { x = 0, z, w, d, tile = [4, 4], color, draw, roughness = .42, shine = 0, y = .003, backing = true }) {
  const map = paint(512, 512, c => { c.fillStyle = hex(color); c.fillRect(0, 0, 512, 512); draw?.(c) })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / tile[0], d / tile[1])
  const material = new T.MeshStandardMaterial({
    map, color: typeof document === 'undefined' ? color : 0xffffff, roughness,
    transparent: shine > 0, opacity: 1 - shine
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d), material)
  mesh.name = '地面鋪材'
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, y, z)
  mesh.receiveShadow = true
  mesh.renderOrder = -1
  if (shine && backing) {
    const base = group.children.find(o => o.geometry?.type === 'BoxGeometry' && o.scale.y === .32)
    if (base) base.visible = false
    const under = new T.Mesh(new T.PlaneGeometry(w * 7, d * 7), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(.8), fog: false }))
    under.name = '倒影底色'
    under.rotation.x = -Math.PI / 2
    under.position.set(x, -16, z)
    group.add(under)
  }
  group.add(mesh)
  return mesh
}

/** 石材或地毯的細斑，讓大面積不會像塑膠。 */
export function speckle(c, amount, light = '#ffffff20', dark = '#00000022', size = 2.4) {
  let seed = 7
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < amount; i++) {
    c.fillStyle = r() < .5 ? light : dark
    c.fillRect(r() * 512, r() * 512, r() * size + .5, r() * size + .5)
  }
}
export function joints(c, w, h, color, line = 2, stagger = 0) {
  c.fillStyle = color
  for (let y = 0, row = 0; y < 512; y += h, row++) {
    c.fillRect(0, y, 512, line)
    for (let x = row % 2 * stagger; x < 512; x += w) c.fillRect(x, y, line, h)
  }
}

/** 一排固定的自動改札：從 from 往 dir（±1）排 count 道，回傳排到哪裡。k 是 kit()，y 是地面高度。 */
export function gateRow({ slab, lamp }, from, dir, count, z, y = 0) {
  for (let i = 0; i < count; i++) {
    const edge = from + dir * i * 1.12, x = edge + dir * .95
    slab(0xc93349, edge + dir * .39, y + .56, z, .76, .44, .05)
    slab(0x24272c, x, y + .5, z, .34, 1, 1.9); slab(0xb9bcbe, x, y + .52, z, .35, .72, 1.92, { kind: 'gloss' })
    slab(0x1f6f73, x, y + .98, z, .36, .08, 1.9); lamp(0x6fe0a0, x, y + .86, z + .96, .24, .06, .01)
  }
  return from + dir * count * 1.12
}

/** 同一區所有招牌畫進一張圖集，只花一次繪製。draw(c, w, h) 的單位是像素。 */
export function boards(group, name, { size = 2048, density = 150 } = {}) {
  const items = []
  function add(draw, x, y, z, w, h, { yaw = 0, pitch = 0, scale = 1 } = {}) {
    items.push({ draw, x, y, z, w, h, yaw, pitch, pw: Math.min(size - 4, Math.round(w * density * scale)), ph: Math.round(h * density * scale) })
  }
  function finish() {
    if (!items.length) return
    let x = 2, y = 2, row = 0
    for (const s of [...items].sort((a, b) => b.ph - a.ph)) {
      if (x + s.pw > size - 2) { x = 2; y += row + 4; row = 0 }
      s.u = x; s.v = y
      x += s.pw + 4; row = Math.max(row, s.ph)
    }
    const height = Math.min(size, 2 ** Math.ceil(Math.log2(y + row + 2)))
    if (y + row + 2 > size) throw new RangeError(`${name} 圖集放不下：${y + row}`)
    const map = paint(size, height, c => {
      for (const s of items) {
        c.save()
        c.beginPath(); c.rect(s.u, s.v, s.pw, s.ph); c.clip()
        c.translate(s.u, s.v)
        s.draw(c, s.pw, s.ph)
        c.restore()
      }
    })
    const pos = [], uv = [], normal = [], index = []
    const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), n = new T.Vector3()
    items.forEach((s, i) => {
      q.setFromEuler(e.set(s.pitch, s.yaw, 0, 'YXZ'))
      n.set(0, 0, 1).applyQuaternion(q)
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        v.set((a - .5) * s.w, (b - .5) * s.h, 0).applyQuaternion(q)
        pos.push(v.x + s.x, v.y + s.y, v.z + s.z)
        normal.push(n.x, n.y, n.z)
        uv.push((s.u + a * s.pw) / size, 1 - (s.v + (1 - b) * s.ph) / height)
      }
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
    })
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.setIndex(index)
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map, toneMapped: false }))
    mesh.name = name
    group.add(mesh)
  }
  return { add, finish }
}

export function fill(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h) }
export function text(c, value, x, y, size, color, { align = 'left', weight = 'bold', max } = {}) {
  c.fillStyle = color
  c.font = `${weight} ${Math.round(size)}px ${FONT}`
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(value, x, y, max)
}
/** 日本車站式導引牌：黑底白字，出口段是黃底黑字。parts: [{ w, bg, fg, icon, main, sub, arrow }] */
export const railSign = parts => (c, w, h) => {
  const total = parts.reduce((s, p) => s + (p.w ?? 1), 0)
  let x = 0
  fill(c, '#0d0f12', 0, 0, w, h)
  for (const p of parts) {
    const pw = w * (p.w ?? 1) / total, m = h * .1, fg = p.fg ?? (p.bg ? '#111' : '#fff')
    if (p.bg) fill(c, p.bg, x + m * .4, m * .4, pw - m * .8, h - m * .8)
    let left = x + h * .22
    if (p.icon) {
      fill(c, p.iconBg ?? '#1d4fb8', left, h * .2, h * .6, h * .6)
      text(c, p.icon, left + h * .3, h * .52, h * .42, '#fff', { align: 'center' })
      left += h * .78
    }
    const room = x + pw - left - h * (p.arrow ? .95 : .15)
    if (p.sub) {
      text(c, p.main, left, h * .37, h * .42, fg, { max: room })
      text(c, p.sub, left, h * .75, h * .23, fg, { max: room, weight: '600' })
    } else text(c, p.main, left, h * .53, h * .48, fg, { max: room })
    if (p.arrow) text(c, p.arrow, x + pw - h * .52, h * .53, h * .72, fg, { align: 'center' })
    x += pw
  }
}
/** 發車／航班資訊螢幕。rows: [[文字, 顏色], ...] */
export const infoScreen = (title, rows, { bg = '#0a0d14', band = '#1d3f8f' } = {}) => (c, w, h) => {
  fill(c, bg, 0, 0, w, h)
  const line = h / (rows.length + 1)
  fill(c, band, 0, 0, w, line)
  text(c, title, line * .3, line * .53, line * .6, '#fff', { max: w - line * .6 })
  rows.forEach((cells, i) => {
    const y = line * (i + 1.53)
    if (i % 2) fill(c, '#ffffff0d', 0, line * (i + 1), w, line)
    cells.forEach(([value, color, at]) => text(c, value, w * at, y, line * .62, color, { max: w * .5 }))
  })
}

// —— 路人 ——
const paintGeo = (g, color) => {
  const c = color.isColor ? color : new T.Color(color), n = g.attributes.position.count, data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(data, i * 3)
  g.setAttribute('color', new T.BufferAttribute(data, 3))
  return g
}
const shape = (g, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => paintGeo(g, color).applyMatrix4(new T.Matrix4().compose(
  new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(sx, sy, sz)))
const oval = (c, x, y, z, a, b, d, n = 6, m = 4) => shape(new T.SphereGeometry(1, n, m), c, x, y, z, a, b, d)
const limb = (c, x, y, z, top, bottom, h, { rx = 0, rz = 0, flat = 1, n = 5 } = {}) =>
  shape(new T.CylinderGeometry(top, bottom, h, n, 1, true), c, x, y, z, 1, 1, flat, rx, rz)
const cube = (c, x, y, z, w, h, d, rx = 0) => shape(new T.BoxGeometry(1, 1, 1), c, x, y, z, w, h, d, rx)
const SKIN = 0xc99a78, PANTS = 0x24272e, HAIR = 0x1c1613, SHOE = 0x17181b

// 每種姿勢兩份：外套（可換色）與其餘（膚色、頭髮、褲子、行李）
function figure(pose) {
  const sit = pose === 'sit', drop = sit ? -.42 : 0
  const cloth = [
    limb(0xffffff, 0, 1.2 + drop, 0, .175, .2, .56, { flat: .62, n: 8 }),
    oval(0xffffff, 0, 1.45 + drop, 0, .2, .085, .115, 8, 4),
    limb(0xd8d8d8, 0, 1.5 + drop, 0, .075, .1, .09)
  ]
  const rest = [
    oval(SKIN, 0, 1.655 + drop, .012, .078, .105, .092, 7, 5),
    limb(SKIN, 0, 1.54 + drop, 0, .045, .05, .1),
    oval(HAIR, 0, 1.69 + drop, -.022, .094, .1, .1, 7, 5)
  ]
  if (!sit) cloth.push(limb(0xe9e9e9, 0, .86, 0, .2, .215, .2, { flat: .64, n: 8 }))
  if (pose === 'long') rest.push(limb(HAIR, 0, 1.55, -.07, .085, .07, .24, { flat: .5 }))
  for (const s of [-1, 1]) {
    if (sit) {
      rest.push(limb(PANTS, s * .1, .5, .2, .075, .085, .46, { rx: Math.PI / 2 }), limb(PANTS, s * .1, .27, .43, .065, .05, .46))
      rest.push(cube(SHOE, s * .1, .04, .48, .09, .08, .25))
    } else {
      rest.push(limb(PANTS, s * .095, .43, 0, .088, .056, .8), cube(SHOE, s * .1, .04, .035, .09, .08, .26))
    }
    const phone = sit || pose === 'phone' || (pose === 'case' && s < 0)
    if (phone) {
      cloth.push(limb(0xf0f0f0, s * .235, 1.27 + drop, .02, .058, .05, .33, { rz: s * .1 }), limb(0xf0f0f0, s * .19, 1.13 + drop, .13, .048, .042, .28, { rx: 1.15 }))
      rest.push(oval(SKIN, s * .15, 1.2 + drop, .26, .036, .036, .045, 4, 3))
    } else {
      cloth.push(limb(0xf0f0f0, s * .245, 1.17, 0, .058, .046, .56, { rz: s * .09 }))
      rest.push(oval(SKIN, s * .272, .86, .015, .034, .05, .04, 4, 3))
    }
  }
  if (sit || pose === 'phone') rest.push(cube(0x11151c, 0, 1.23 + drop, .3, .075, .15, .012, -.6))
  if (pose === 'pack') rest.push(cube(0x2c3340, 0, 1.22, -.2, .3, .44, .17), cube(0x20262f, 0, 1.12, -.3, .22, .2, .05))
  if (pose === 'case') {
    rest.push(cube(0x3c4c63, .36, .4, -.16, .4, .6, .25), cube(0x9aa3ad, .36, .84, -.27, .2, .3, .02))
    for (const s of [-1, 1]) rest.push(cube(SHOE, .36 + s * .15, .05, -.16, .05, .08, .2))
  }
  const join = list => { const g = mergeGeometries(list); list.forEach(p => p.dispose()); return g }
  return [join(cloth), join(rest)]
}
const COATS = [0x23272f, 0x2f3b4c, 0x5a4a3c, 0x8a7b66, 0x3b4438, 0x6b2f33, 0x9b9a96, 0x1f2a3a, 0x74665a, 0x45505c]
const YIELD = .95

/**
 * 站立或坐著的路人。people: [[姿勢, x, z, 面向], ...]，面向 0 = 朝 +Z。
 * 沒有碰撞體：玩家靠近時路人自己讓開，不改變任何動線。
 */
export function bystanders(group, people) {
  const byPose = new Map()
  people.forEach(([pose, ...at], i) => {
    if (!byPose.has(pose)) byPose.set(pose, [])
    byPose.get(pose).push([...at, i])
  })
  const eye = new T.Vector3(), o = new T.Object3D()
  for (const [pose, list] of byPose) {
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86 })
    const meshes = figure(pose).map((geometry, part) => {
      const mesh = new T.InstancedMesh(geometry, material, list.length)
      mesh.name = 'bystanders-' + pose + (part ? '' : '-coat')
      list.forEach(([, , , i], k) => mesh.setColorAt(k, part ? new T.Color().setScalar(.72 + i * 7 % 10 * .05) : new T.Color(COATS[i * 3 % COATS.length])))
      return mesh
    })
    const moved = list.map(() => [0, 0])
    const place = () => {
      list.forEach(([x, z, yaw, i], k) => {
        o.position.set(x + moved[k][0], 0, z + moved[k][1])
        o.rotation.y = yaw
        o.scale.setScalar(.93 + i * 13 % 9 * .013)
        o.updateMatrix()
        for (const mesh of meshes) mesh.setMatrixAt(k, o.matrix)
      })
      for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true
    }
    place()
    for (const mesh of meshes) {
      mesh.computeBoundingSphere()
      mesh.boundingSphere.radius += YIELD
      group.add(mesh)
    }
    meshes[0].onBeforeRender = (_, __, camera) => {
      if (!camera.isPerspectiveCamera) return
      eye.setFromMatrixPosition(camera.matrixWorld)
      meshes[0].worldToLocal(eye)
      let changed = false
      list.forEach(([x, z], k) => {
        const dx = x - eye.x, dz = z - eye.z, gap = Math.hypot(dx, dz)
        const push = gap < YIELD ? (YIELD - gap) / Math.max(gap, .001) : 0
        const next = [dx * push, dz * push]
        if (Math.abs(next[0] - moved[k][0]) + Math.abs(next[1] - moved[k][1]) > .002) { moved[k] = next; changed = true }
      })
      if (changed) place()
    }
  }
}
