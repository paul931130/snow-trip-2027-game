import * as T from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { applyPbrEnvironment, createBreathEmitter } from '../world/atmosphere.js'
import { createResolutionGovernor } from './resolution.js'

export const EYE_HEIGHT = 1.68
export const PLAYER_RADIUS = 0.36
// 陰影約每 0.06 秒、且至少隔 3 幀才重畫：機場裡陰影佔了每幀近九成的繪製次數
const SHADOW_INTERVAL = 0.06, SHADOW_FRAMES = 3

const SUBSTEP = 0.15
const MAX_STEP_UP = 0.35
const MIN_PERSON_DIST = 0.68
const WALK = 5.0
const RUN = 8.4
const TOUCH_JOG = 7.2
const TURN = 1.9
const PITCH_LIMIT = 1.35
const STICK_RADIUS = 48
const COMPANION_SPOTS = [[1.8, 2.9], [-1.8, 2.9], [1.7, 1.2], [-1.7, 1.2], [1.3, -1.2]]
const COMPANION_REACH = Math.hypot(1.42, 1.1)
const COMPANION_ANGLE = Math.atan2(1.42, 1.1)

const clamp = T.MathUtils.clamp
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
const floorY = item => item.position[1] - 1.1

function withinAnyBounds(world, x, z, radius) {
  if (world.zones?.length) {
    return world.zones.some(zn => {
      const b = zn.bounds
      return x >= b.minX + radius && x <= b.maxX - radius && z >= b.minZ + radius && z <= b.maxZ - radius
    })
  }
  const b = world.bounds
  return x >= b.minX + radius && x <= b.maxX - radius && z >= b.minZ + radius && z <= b.maxZ - radius
}

function nearestBounds(world, x, z) {
  if (!world.zones?.length) return world.bounds
  let best = world.zones[0].bounds, bestDist = Infinity
  for (const zn of world.zones) {
    const b = zn.bounds
    const dx = Math.max(b.minX - x, 0, x - b.maxX)
    const dz = Math.max(b.minZ - z, 0, z - b.maxZ)
    const d = Math.hypot(dx, dz)
    if (d < bestDist) {
      bestDist = d
      best = b
    }
  }
  return best
}

export function isFree(world, x, z, radius = PLAYER_RADIUS) {
  if (!withinAnyBounds(world, x, z, radius)) return false
  const y = world.getGroundHeight(x, z)
  for (const c of world.colliders) {
    if (x < c.minX - radius || x > c.maxX + radius || z < c.minZ - radius || z > c.maxZ + radius) continue
    if (c.minY !== undefined && c.minY > y + EYE_HEIGHT) continue
    if (c.maxY !== undefined && c.maxY < y) continue
    return false
  }
  return true
}

function* rings(x, z, max, step) {
  yield [x, z]
  for (let i = 1; i * step <= max + 1e-9; i++) {
    const r = i * step
    const count = Math.max(16, Math.ceil(r * Math.PI * 2 / 0.15))
    for (let j = 0; j < count; j++) {
      const a = j / count * Math.PI * 2
      yield [x + Math.cos(a) * r, z + Math.sin(a) * r]
    }
  }
}

function unstick(world, x, z, radius) {
  const b = nearestBounds(world, x, z)
  const cx = clamp(x, b.minX + radius, b.maxX - radius)
  const cz = clamp(z, b.minZ + radius, b.maxZ - radius)
  if (isFree(world, cx, cz, radius)) return { x: cx, z: cz }
  const y = world.getGroundHeight(cx, cz)
  let fallback = null
  for (const [px, pz] of rings(cx, cz, 6, 0.05)) {
    if (!isFree(world, px, pz, radius)) continue
    if (Math.abs(world.getGroundHeight(px, pz) - y) <= MAX_STEP_UP) return { x: px, z: pz }
    fallback ||= { x: px, z: pz }
  }
  return fallback || { x: cx, z: cz }
}

export function resolveMove(world, from, dx, dz, radius = PLAYER_RADIUS) {
  let { x, z } = from
  if (!isFree(world, x, z, radius)) ({ x, z } = unstick(world, x, z, radius))
  const steps = Math.ceil(Math.hypot(dx, dz) / SUBSTEP)
  const passable = (nx, nz) => isFree(world, nx, nz, radius) &&
    Math.abs(world.getGroundHeight(nx, nz) - world.getGroundHeight(x, z)) <= MAX_STEP_UP
  const reach = (ax, az) => {
    if (passable(x + ax, z + az)) return 1
    let lo = 0, hi = 1
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2
      if (passable(x + ax * mid, z + az * mid)) lo = mid
      else hi = mid
    }
    return lo
  }
  for (let i = 0; i < steps; i++) {
    const sx = dx / steps, sz = dz / steps
    if (sx) x += sx * reach(sx, 0)
    if (sz) z += sz * reach(0, sz)
  }
  return { x, z }
}

function personPositions(world, people) {
  const positions = []
  const bounds = world.getZone?.(world.activeZone)?.bounds
  const add = p => {
    if (bounds && (p.x < bounds.minX || p.x > bounds.maxX || p.z < bounds.minZ || p.z > bounds.maxZ)) return
    positions.push(p)
  }
  for (const person of people) {
    if (!person.visible) continue
    if (person.userData?.people) {
      // Standing crowds share a mesh, with individual feet in mesh-local space.
      person.updateWorldMatrix(true, false)
      for (const { position } of person.userData.people) {
        add(new T.Vector3().copy(position).applyMatrix4(person.matrixWorld))
      }
    } else add(person.getWorldPosition(new T.Vector3()))
  }
  return positions
}

function segmentDistanceSq(a, b, p) {
  const dx = b.x - a.x, dz = b.z - a.z
  const t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1)
  return (p.x - a.x - dx * t) ** 2 + (p.z - a.z - dz * t) ** 2
}

export function separatePeople(world, from, next, people, isAuto = false) {
  const dx = next.x - from.x, dz = next.z - from.z
  const step = Math.hypot(dx, dz)
  if (step < 1e-6) return next
  const radius = isAuto ? .62 : MIN_PERSON_DIST
  const positions = personPositions(world, people).filter(p => Math.abs(p.y - from.y) <= 1)
  // If someone moved into our space, allow escape without moving any closer.
  const conflicts = (p, end) => segmentDistanceSq(from, end, p) + 1e-10 <
    Math.min(radius ** 2, (p.x - from.x) ** 2 + (p.z - from.z) ** 2)
  let nearest = null, distance = Infinity
  for (const p of positions) {
    if (!conflicts(p, next)) continue
    const d = Math.hypot(p.x - from.x, p.z - from.z)
    if (d < distance) { nearest = p; distance = d }
  }
  if (!nearest) return next

  // Spend the step on approach and tangential motion, trying the open side first.
  const nx = (nearest.x - from.x) / distance, nz = (nearest.z - from.z) / distance
  const sign = Math.sign(nx * dz - nz * dx) || 1
  const forward = Math.min(Math.max(0, distance - radius), nx * dx + nz * dz, step)
  const slide = Math.sqrt(step ** 2 - forward ** 2)
  let blockedByPerson = false
  for (const side of [sign, -sign]) {
    const end = resolveMove(world, from, nx * forward - side * nz * slide, nz * forward + side * nx * slide)
    if (side * (nx * (end.z - from.z) - nz * (end.x - from.x)) < slide * .95) continue
    if (!positions.some(p => conflicts(p, end))) return end
    blockedByPerson = true
  }
  // Preserve manual yielding in single-file aisles. Auto-walk replans when blocked.
  return isAuto || blockedByPerson ? { x: from.x, z: from.z } : next
}

export function computePath(world, player, toX, toZ, people = []) {
  if (!world) return null
  const positions = personPositions(world, people)
  const CELL = 0.5
  const CLEAR = PLAYER_RADIUS + 0.08
  const sx = player.x, sz = player.z
  const keyOf = (cx, cz) => `${cx},${cz}`
  const posOf = (cx, cz) => [sx + cx * CELL, sz + cz * CELL]
  const h = (x, z) => Math.hypot(toX - x, toZ - z)

  const startNode = { cx: 0, cz: 0, x: sx, z: sz, y: world.getGroundHeight(sx, sz), g: 0, f: h(sx, sz), prev: null }
  const open = [startNode]
  const gScore = new Map([[keyOf(0, 0), 0]])
  const closed = new Set()
  let best = startNode, bestD = startNode.f
  let expanded = 0

  while (open.length && expanded < 5000) {
    let minIdx = 0
    for (let i = 1; i < open.length; i++) if (open[i].f < open[minIdx].f) minIdx = i
    const cur = open.splice(minIdx, 1)[0]
    const ck = keyOf(cur.cx, cur.cz)
    if (closed.has(ck)) continue
    closed.add(ck)
    expanded++

    const d = h(cur.x, cur.z)
    if (d < bestD) { bestD = d; best = cur }
    if (d < 0.85) { best = cur; break }

    const canStep = (nx, nz, fromY) =>
      isFree(world, nx, nz, CLEAR) && Math.abs(world.getGroundHeight(nx, nz) - fromY) <= MAX_STEP_UP

    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const ncx = cur.cx + dx, ncz = cur.cz + dz
      const nk = keyOf(ncx, ncz)
      if (closed.has(nk)) continue
      const [nx, nz] = posOf(ncx, ncz)
      if (!canStep(nx, nz, cur.y)) continue
      // 斜向移動時確認兩側正交格也都暢通，避免擦撞牆角
      if (dx && dz) {
        const [ax, az] = posOf(cur.cx + dx, cur.cz)
        const [bx, bz] = posOf(cur.cx, cur.cz + dz)
        if (!canStep(ax, az, cur.y) || !canStep(bx, bz, cur.y)) continue
      }
      const ny = world.getGroundHeight(nx, nz)
      // Soft costs keep narrow passages and occupied stand points reachable.
      let ng = cur.g + (dx && dz ? CELL * Math.SQRT2 : CELL)
      for (const p of positions) {
        if (Math.abs(p.y - ny) > 1) continue
        const d2 = segmentDistanceSq(cur, { x: nx, z: nz }, p)
        if (d2 < .85 ** 2) ng += 6 * (.85 - Math.sqrt(d2))
      }
      if (ng >= (gScore.get(nk) ?? Infinity)) continue
      gScore.set(nk, ng)
      open.push({ cx: ncx, cz: ncz, x: nx, z: nz, y: ny, g: ng, f: ng + h(nx, nz) * 1.15, prev: cur })
    }
  }
  const pts = []
  for (let p = best; p && p.prev; p = p.prev) pts.unshift({ x: p.x, z: p.z })
  if (bestD < 1.2) {
    const lastPt = pts.at(-1) ?? { x: sx, z: sz }
    const reached = resolveMove(world, lastPt, toX - lastPt.x, toZ - lastPt.z, PLAYER_RADIUS)
    if (Math.hypot(reached.x - toX, reached.z - toZ) < 0.12) pts.push({ x: toX, z: toZ })
  }
  return pts.length ? pts : null
}

export function bearingTo(from, yaw, position) {
  const dx = position[0] - from.x, dz = position[2] - from.z
  const s = Math.sin(yaw), c = Math.cos(yaw)
  return Math.atan2(dx * c - dz * s, -dx * s - dz * c)
}

export function nearestInteractable(world, player, yaw) {
  let best = null, bestScore = Infinity
  for (const item of world.interactables) {
    const dist = Math.hypot(item.position[0] - player.x, item.position[2] - player.z)
    if (dist > item.radius || Math.abs(player.y - floorY(item)) >= 2) continue
    const score = dist + 1.2 * Math.abs(bearingTo(player, yaw, item.position)) * Math.min(1, dist / 0.6)
    if (score < bestScore) {
      best = item
      bestScore = score
    }
  }
  return best
}

export function findStandPoint(world, interactable) {
  const [ix, , iz] = interactable.position
  const box = new T.Box3()
  if (interactable.mesh) {
    interactable.mesh.updateWorldMatrix(true, true)
    box.setFromObject(interactable.mesh)
  }
  const center = box.isEmpty() ? new T.Vector3(ix, 0, iz) : box.getCenter(new T.Vector3())
  const face = (x, z) => {
    const inside = !box.isEmpty() && x >= box.min.x && x <= box.max.x && z >= box.min.z && z <= box.max.z
    const dx = center.x - x, dz = center.z - z
    return inside || Math.hypot(dx, dz) < 0.6 ? null : Math.atan2(-dx, -dz)
  }
  const stepBack = point => {
    if (face(point.x, point.z) === null) return point
    for (const d of [1.2, 0.8, 0.4]) {
      const x = point.x + Math.sin(point.yaw) * d, z = point.z + Math.cos(point.yaw) * d
      if (Math.hypot(x - ix, z - iz) > 1.6) continue
      const walked = resolveMove(world, point, x - point.x, z - point.z)
      if (Math.hypot(walked.x - x, walked.z - z) > 0.01) continue
      const y = world.getGroundHeight(x, z), yaw = face(x, z) ?? 0
      if (Math.abs(y - floorY(interactable)) < MAX_STEP_UP && nearestInteractable(world, { x, y, z }, yaw) === interactable) return { x, z, yaw }
    }
    return point
  }
  let fallback = null
  for (const [x, z] of rings(ix, iz, 1.6, 0.1)) {
    if (!isFree(world, x, z)) continue
    const y = world.getGroundHeight(x, z)
    if (Math.abs(y - floorY(interactable)) >= MAX_STEP_UP) continue
    const point = { x, z, yaw: face(x, z) ?? 0 }
    if (nearestInteractable(world, { x, y, z }, point.yaw) === interactable) return stepBack(point)
    fallback ||= point
  }
  return fallback || { ...unstick(world, ix, iz, PLAYER_RADIUS), yaw: face(ix, iz) ?? 0 }
}

/** 目前站的位置附近有沒有「看實景」地點；同時在範圍內就取最近的。 */
export function nearestView(world, player) {
  let best = null, bestDist = Infinity
  for (const view of world.views ?? []) {
    if (view.zoneId !== world.activeZone) continue
    const dist = Math.hypot(view.position[0] - player.x, view.position[1] - player.z)
    if (dist <= view.radius && dist < bestDist) { best = view; bestDist = dist }
  }
  return best
}

const scratch = new T.Vector3()

export function projectPoint(point, camera, width, height) {
  scratch.copy(point).applyMatrix4(camera.matrixWorldInverse)
  const distance = scratch.length()
  const visible = scratch.z < -camera.near
  scratch.applyMatrix4(camera.projectionMatrix)
  return { x: (scratch.x + 1) / 2 * width, y: (1 - scratch.y) / 2 * height, visible, distance }
}

export function companionAnchor(world, player, yaw) {
  const s = Math.sin(yaw), c = Math.cos(yaw)
  const spots = COMPANION_SPOTS.map(([right, forward]) => ({
    x: player.x + c * right - s * forward, z: player.z - s * right - c * forward
  }))
  // 中間隔著牆或玻璃的位置不能站，旅伴才不會跑到窗外
  const open = p => {
    for (let i = 1; i <= 7; i++) {
      const x = player.x + (p.x - player.x) * i / 7, z = player.z + (p.z - player.z) * i / 7
      if (!isFree(world, x, z, 0.3)) return false
    }
    return isFree(world, p.x, p.z) && Math.abs(world.getGroundHeight(p.x, p.z) - player.y) < 1.2
  }
  const spot = spots.find(open) ?? spots.at(-1)
  const dx = spot.x - player.x, dz = spot.z - player.z
  const k = COMPANION_REACH / Math.hypot(dx, dz)
  return { spot, position: { x: spot.x - dx * k, y: player.y, z: spot.z - dz * k }, yaw: Math.atan2(dx, dz) - COMPANION_ANGLE }
}

export function createController(options) {
  const { canvas, joystick = null, reducedMotion = false } = options
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(68, 1, 0.08, 190)
  camera.rotation.order = 'YXZ'

  const envTarget = applyPbrEnvironment(renderer, scene)
  const breath = createBreathEmitter()
  scene.add(breath.mesh)

  // 地面導引光點（7 顆柔和琥珀光球，引導走向下一個目標）
  const guideGroup = new T.Group()
  const guideGeo = new T.SphereGeometry(0.11, 10, 8)
  const guideMat = new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false })
  const guideOrbs = Array.from({ length: 7 }, () => {
    const m = new T.Mesh(guideGeo, guideMat)
    m.visible = false
    guideGroup.add(m)
    return m
  })
  scene.add(guideGroup)

  // 電影級後製：4. 自發光光暈 (UnrealBloom) -> 6. 最後一步調色 (Filmic Color Grading + 微暗角)
  let composer = null, bloomPass = null
  try {
    composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    bloomPass = new UnrealBloomPass(new T.Vector2(1280, 720), 0.34, 0.5, 0.78)
    composer.addPass(bloomPass)
    const gradePass = new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          float luma = dot(c.rgb, vec3(0.299, 0.587, 0.114));
          // 冷藍冬日暗部 + 暖琥珀高光電影調色
          vec3 graded = mix(c.rgb * vec3(0.95, 0.98, 1.05), c.rgb * vec3(1.04, 1.01, 0.96), smoothstep(0.18, 0.78, luma));
          graded = mix(vec3(luma), graded, 1.08);
          float vig = 1.0 - smoothstep(0.56, 1.08, length(vUv - 0.5) * 1.38);
          gl_FragColor = vec4(graded * mix(0.84, 1.0, vig), c.a);
        }
      `
    })
    composer.addPass(gradePass)
    composer.addPass(new OutputPass())
  } catch {
    composer = null
  }

  const governor = createResolutionGovernor()
  const events = new AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  const keys = new Set()
  const player = { x: 0, y: 0, z: 0 }
  const velocity = { x: 0, z: 0 }
  const stick = { id: null, x: 0, y: 0 }
  const point = new T.Vector3()
  let world = null, companion = null, worldState = {}, targetId = null, nearby = null
  let yaw = 0, pitch = 0, turn = 0, ground = 0, elapsed = 0, phase = 0, lastStepCycle = 0, motion = 0
  let enabled = true, onSlope = false, drag = null, frame = 0, last = 0, running = false
  let shadowAge = Infinity, shadowFrames = 0
  let autoPath = null, autoIdx = 0, autoStuckTime = 0, autoRetries = 0, autoGoal = null
  const people = []

  function stopAutoWalk() {
    if (!autoPath) return
    autoPath = autoGoal = null
    autoIdx = autoStuckTime = autoRetries = 0
    options.onAutoWalkChange?.(false)
  }
  function toggleAutoWalk() {
    if (autoPath) { stopAutoWalk(); return false }
    const item = targetId && world?.interactables.find(i => i.id === targetId && (!i.zoneId || i.zoneId === world.activeZone))
    if (!enabled || !item) return false
    const dest = findStandPoint(world, item)
    autoPath = computePath(world, player, dest.x, dest.z, people)
    if (!autoPath) return false
    autoGoal = dest
    autoIdx = 0
    autoStuckTime = 0
    options.onAutoWalkChange?.(true)
    return true
  }

  const locked = () => document.pointerLockElement === canvas
  const unlock = () => { if (locked()) document.exitPointerLock?.() }

  function syncSky() {
    shadowAge = Infinity
    if (!world) return
    scene.background = new T.Color(world.sky.background)
    scene.fog = new T.Fog(world.sky.fogColor, world.sky.fogNear, world.sky.fogFar)
  }

  function look(dx, dy, speed) {
    yaw = wrap(yaw - dx * speed)
    pitch = clamp(pitch - dy * speed, -PITCH_LIMIT, PITCH_LIMIT)
  }

  function moveStick(e) {
    const rect = joystick.getBoundingClientRect()
    let x = e.clientX - rect.left - rect.width / 2
    let y = e.clientY - rect.top - rect.height / 2
    const scale = Math.min(1, STICK_RADIUS / (Math.hypot(x, y) || 1))
    x *= scale
    y *= scale
    stick.x = x / STICK_RADIUS
    stick.y = y / STICK_RADIUS
    const knob = joystick.querySelector('.stick-knob')
    if (knob) knob.style.transform = `translate(${x}px, ${y}px)`
  }

  function resetStick() {
    stick.id = null
    stick.x = stick.y = 0
    const knob = joystick?.querySelector('.stick-knob')
    if (knob) knob.style.transform = ''
  }

  function clearInput() {
    keys.clear()
    drag = null
    resetStick()
  }

  listen(window, 'keydown', e => {
    if (!enabled || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target?.isContentEditable || e.target?.closest?.('input, textarea, select, [contenteditable]')) return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
  })
  listen(window, 'keyup', e => keys.delete(e.code))
  listen(window, 'blur', clearInput)

  canvas.style.touchAction = 'none'
  listen(canvas, 'pointerdown', e => {
    if (!enabled || drag || locked() || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, far: 0, time: e.timeStamp }
    canvas.setPointerCapture?.(e.pointerId)
  })
  listen(canvas, 'pointermove', e => {
    if (!drag || e.pointerId !== drag.id || locked()) return
    look(e.clientX - drag.x, e.clientY - drag.y, e.pointerType === 'touch' ? 0.005 : 0.004)
    drag.x = e.clientX
    drag.y = e.clientY
    drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY))
  })
  listen(canvas, 'pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return
    const click = drag.far < 5 && e.timeStamp - drag.time < 350
    drag = null
    if (!click || !enabled || e.pointerType === 'touch') return
    try {
      canvas.requestPointerLock?.()?.catch?.(() => {})
    } catch {}
  })
  listen(canvas, 'pointercancel', e => { if (drag?.id === e.pointerId) drag = null })
  listen(document, 'pointerlockchange', () => { if (!enabled) unlock() })
  listen(document, 'mousemove', e => {
    if (!enabled || !locked()) return
    if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return
    look(e.movementX, e.movementY, 0.0023)
  })

  if (joystick) {
    joystick.style.touchAction = 'none'
    listen(joystick, 'pointerdown', e => {
      if (!enabled || stick.id !== null) return
      e.preventDefault()
      stick.id = e.pointerId
      joystick.setPointerCapture?.(e.pointerId)
      moveStick(e)
    })
    listen(joystick, 'pointermove', e => { if (e.pointerId === stick.id) moveStick(e) })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(joystick, type, e => { if (e.pointerId === stick.id) resetStick() })
    }
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const full = Math.min(window.devicePixelRatio || 1, 2)
    const pr = Math.max(Math.min(full, 0.85), full * governor.scale)
    renderer.setPixelRatio(pr)
    renderer.setSize(w, h, false)
    composer?.setPixelRatio?.(pr)
    composer?.setSize?.(w, h)
    bloomPass?.resolution?.set?.(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
  observer?.observe(canvas)
  listen(window, 'resize', resize)
  resize()

  function placeCamera() {
    const shaking = !reducedMotion && onSlope && !options.isLuggageStored?.()
    const bob = reducedMotion ? 0 : Math.sin(phase * 2) * 0.03 * motion
    const roll = reducedMotion ? 0 : Math.cos(phase) * 0.0045 * motion
    const sway = shaking ? Math.sin(phase) * 0.04 * motion : 0
    const jolt = shaking ? Math.sin(phase * 3.3) * 0.03 * motion : 0
    camera.position.set(
      player.x + Math.cos(yaw) * sway,
      ground + EYE_HEIGHT + bob + jolt,
      player.z - Math.sin(yaw) * sway
    )
    camera.rotation.set(pitch, yaw, shaking ? Math.sin(phase) * 0.018 * motion : roll)
    camera.updateMatrixWorld()
  }

  function move(dt) {
    const down = (...codes) => codes.some(code => keys.has(code)) ? 1 : 0
    const turnInput = enabled ? down('ArrowLeft', 'KeyQ') - down('ArrowRight', 'KeyR') : 0
    turn += (turnInput * TURN - turn) * (1 - Math.exp(-14 * dt))
    yaw = wrap(yaw + turn * dt)

    let forward = 0, side = 0
    if (enabled) {
      forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') - stick.y
      side = down('KeyD') - down('KeyA') + stick.x
    }
    const manualInput = Math.hypot(forward, side) > 0.08 || Math.abs(turnInput) > 0.08
    if (manualInput && autoPath) stopAutoWalk()

    const mult = options.getSpeedMultiplier?.({ onSlope }) ?? 1
    let autoDirX = 0, autoDirZ = 0, isAuto = false
    if (enabled && autoPath && autoIdx < autoPath.length) {
      while (autoIdx < autoPath.length) {
        const wp = autoPath[autoIdx]
        const dist = Math.hypot(wp.x - player.x, wp.z - player.z)
        if (dist < 0.32) autoIdx++
        else break
      }
      if (autoIdx >= autoPath.length) {
        if (autoGoal) yaw = wrap(autoGoal.yaw ?? yaw)
        velocity.x = velocity.z = 0
        stopAutoWalk()
      } else {
        const wp = autoPath[autoIdx]
        const vx = wp.x - player.x, vz = wp.z - player.z
        const dist = Math.hypot(vx, vz)
        autoDirX = vx / dist
        autoDirZ = vz / dist
        isAuto = true
        // 鏡頭平滑看向 2 格後的路徑點，移動則嚴格鎖定真實路徑向量不漂移
        const lookWp = autoPath[Math.min(autoPath.length - 1, autoIdx + 2)]
        const wantYaw = Math.atan2(-(lookWp.x - player.x), -(lookWp.z - player.z))
        yaw = wrap(yaw + wrap(wantYaw - yaw) * (1 - Math.exp(-9 * dt)))
      }
    }

    const ease = 1 - Math.exp(-10 * dt)
    if (isAuto) {
      const autoSpeed = TOUCH_JOG * mult
      velocity.x = autoDirX * autoSpeed
      velocity.z = autoDirZ * autoSpeed
    } else {
      const length = Math.max(1, Math.hypot(forward, side))
      const stickMag = Math.hypot(stick.x, stick.y)
      const baseSpeed = down('ShiftLeft', 'ShiftRight') ? RUN : stickMag > 0.72 ? TOUCH_JOG : WALK
      const speed = baseSpeed * mult / length
      const s = Math.sin(yaw), c = Math.cos(yaw)
      velocity.x += ((-s * forward + c * side) * speed - velocity.x) * ease
      velocity.z += ((-c * forward - s * side) * speed - velocity.z) * ease
    }
    if (!enabled) velocity.x = velocity.z = 0

    let next = resolveMove(world, player, velocity.x * dt, velocity.z * dt, PLAYER_RADIUS)
    if (enabled) next = separatePeople(world, player, next, people, isAuto)
    const dx = next.x - player.x, dz = next.z - player.z
    if (Math.abs(dx) < Math.abs(velocity.x * dt) - 1e-6) velocity.x = dx / dt
    if (Math.abs(dz) < Math.abs(velocity.z * dt) - 1e-6) velocity.z = dz / dt
    player.x = next.x
    player.z = next.z
    player.y = world.getGroundHeight(player.x, player.z)

    const travel = Math.hypot(dx, dz)
    if (isAuto) {
      // A person can move onto a waypoint after planning. Sliding in place
      // is motion, but only closing the distance counts as progress.
      const wp = autoPath[autoIdx]
      const progress = Math.hypot(wp.x - player.x + dx, wp.z - player.z + dz) -
        Math.hypot(wp.x - player.x, wp.z - player.z)
      if (progress < 0.02 * dt * 60) {
        autoStuckTime += dt
        if (autoStuckTime > 0.25 && autoGoal) {
          // A companion may occupy the exact stand point. Finish alongside
          // them only if the requested interaction is already available.
          if (Math.hypot(autoGoal.x - player.x, autoGoal.z - player.z) < 1 &&
              nearestInteractable(world, player, autoGoal.yaw)?.id === targetId) {
            yaw = wrap(autoGoal.yaw)
            velocity.x = velocity.z = 0
            stopAutoWalk()
          } else if (++autoRetries > 2) {
            stopAutoWalk()
          } else {
            const path = computePath(world, player, autoGoal.x, autoGoal.z, people)
            if (path) autoPath = path
            else stopAutoWalk()
            autoIdx = 0
            autoStuckTime = 0
          }
        }
      } else {
        autoStuckTime = 0
        autoRetries = 0
      }
    }
    motion += (Math.min(1, travel / (dt * WALK)) - motion) * ease
    phase += Math.min(travel, RUN * dt) * 3.6
    ground += (player.y - ground) * (1 - Math.exp(-12 * dt))

    const stepCount = Math.floor(phase / Math.PI)
    if (stepCount > lastStepCycle && travel > 0.015) {
      lastStepCycle = stepCount
      const activeZone = world.getZone?.(world.activeZone)
      const snowyFloor = activeZone ? activeZone.snowy && !activeZone.indoor : !!world.snowy
      options.onFootstep?.(snowyFloor ? 'snow' : 'tile')
    }
  }

  function report() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    const project = () => projectPoint(point, camera, width, height)
    let prompt = null, bubble = null, target = null
    if (nearby) {
      point.fromArray(nearby.position).y += 0.5
      prompt = project()
    }
    if (companion) {
      companion.group.updateMatrixWorld(true)
      companion.getAnchorWorldPosition(point)
      bubble = project()
    }
    const goal = targetId && world.interactables.find(item => item.id === targetId)
    if (goal && (!goal.zoneId || !world.activeZone || goal.zoneId === world.activeZone)) {
      point.fromArray(goal.position)
      target = {
        id: goal.id,
        label: goal.label,
        bearing: bearingTo(player, yaw, goal.position),
        distance: Math.hypot(goal.position[0] - player.x, goal.position[2] - player.z),
        screen: project()
      }
    }
    const activeZone = world.getZone?.(world.activeZone)
    options.onFrame?.({
      nearby, prompt, bubble, target, yaw, onSlope,
      view: nearestView(world, player),
      zoneTitle: activeZone?.title ?? null,
      moving: Math.hypot(velocity.x, velocity.z) > 0.15,
      pointerLocked: locked()
    })
  }

  function renderFrame() {
    if (composer) composer.render()
    else renderer.render(scene, camera)
  }

  function step(dt) {
    if (!world) return
    dt = clamp(dt, 0, 0.1)
    elapsed += dt
    if (dt > 0) move(dt)
    const activeZone = world.getZone?.(world.activeZone)
    onSlope = world.day === 3 && Math.abs(player.x - (-7.5)) < 3 && player.y > 0.15
    if (onSlope && !options.isLuggageStored?.()) options.onSlope?.()
    if (companion) {
      companion.setRealistic?.(activeZone?.realistic)
      const anchor = companionAnchor(world, player, yaw)
      companion.update(dt, elapsed, anchor.position, anchor.yaw, world.getGroundHeight)
    }
    world.update(dt, elapsed, worldState)
    placeCamera()
    const coldBreath = !reducedMotion && enabled && (activeZone ? (activeZone.snowy && !activeZone.indoor) : (world.day >= 2 && world.day <= 4))
    breath.update(dt, camera, coldBreath)
    // 地面導引光點：有尋路路徑時沿真實通道排列，避免穿牆誤導
    const targetItem = enabled && targetId ? world.interactables.find(i => i.id === targetId && (!i.zoneId || i.zoneId === world.activeZone)) : null
    const targetDist = targetItem ? Math.hypot(targetItem.position[0] - player.x, targetItem.position[2] - player.z) : 0
    if (targetItem && targetDist > 3.2) {
      const remaining = autoPath && autoIdx < autoPath.length ? autoPath.slice(autoIdx) : null
      for (let i = 0; i < guideOrbs.length; i++) {
        const f = ((i + (elapsed * 0.55) % 1) / guideOrbs.length)
        let gx, gz
        if (remaining && remaining.length >= 2) {
          const idx = Math.min(remaining.length - 1, Math.floor(f * Math.min(remaining.length - 1, 24)))
          gx = remaining[idx].x
          gz = remaining[idx].z
        } else {
          const [tx, , tz] = targetItem.position
          const d = Math.min(targetDist - 1.2, 1.8 + f * Math.min(targetDist - 2.6, 16))
          gx = player.x + ((tx - player.x) / targetDist) * d
          gz = player.z + ((tz - player.z) / targetDist) * d
        }
        const gy = world.getGroundHeight(gx, gz) + 0.22 + Math.sin(elapsed * 3.5 + i) * 0.05
        guideOrbs[i].position.set(gx, gy, gz)
        guideOrbs[i].scale.setScalar(0.8 + (1 - f) * 0.45)
        guideOrbs[i].visible = true
      }
    } else {
      for (const orb of guideOrbs) orb.visible = false
    }
    nearby = nearestInteractable(world, player, yaw)
    report()
    shadowAge += dt
    shadowFrames++
    if (shadowAge === Infinity || (shadowAge >= SHADOW_INTERVAL && shadowFrames >= SHADOW_FRAMES)) {
      shadowAge = shadowFrames = 0
      renderer.shadowMap.needsUpdate = true
    }
    renderFrame()
  }

  function setPose(pose) {
    player.x = pose.x ?? player.x
    player.z = pose.z ?? player.z
    yaw = wrap(pose.yaw ?? yaw)
    pitch = clamp(pose.pitch ?? 0, -PITCH_LIMIT, PITCH_LIMIT)
    velocity.x = velocity.z = turn = motion = 0
    if (!world) return
    const entered = world.getZoneAt?.(player.x, player.z)
    if (entered && entered.id !== world.activeZone) {
      world.setZone(entered.id)
      syncSky()
    }
    player.y = ground = world.getGroundHeight(player.x, player.z)
    onSlope = world.day === 3 && Math.abs(player.x - (-7.5)) < 3 && player.y > 0.15
    placeCamera()
    nearby = nearestInteractable(world, player, yaw)
  }

  function goToZone(zoneId, poseOverride = null) {
    const zn = world?.setZone?.(zoneId)
    if (!zn) return false
    syncSky()
    const [sx, , sz] = zn.spawn.position
    setPose({
      x: poseOverride?.x ?? sx,
      z: poseOverride?.z ?? sz,
      yaw: poseOverride?.yaw ?? zn.spawn.yaw,
      pitch: 0
    })
    if (companion) {
      const anchor = companionAnchor(world, player, yaw)
      companion.group.position.set(anchor.spot.x, world.getGroundHeight(anchor.spot.x, anchor.spot.z), anchor.spot.z)
    }
    return true
  }

  function loop(time) {
    if (!running) return
    frame = requestAnimationFrame(loop)
    const dt = last ? Math.max(0, (time - last) / 1000) : 0
    last = time
    if (governor.sample(dt) !== null) resize()
    step(dt)
  }

  function stop() {
    running = false
    cancelAnimationFrame(frame)
  }

  return {
    renderer, scene, camera,
    setWorld(nextWorld, nextCompanion = null) {
      stopAutoWalk()
      people.length = 0
      world?.group.removeFromParent()
      companion?.group.removeFromParent()
      world = nextWorld
      governor.reset()
      resize()
      companion = nextCompanion
      nearby = targetId = null
      clearInput()
      if (!world) return
      syncSky()
      scene.add(world.group)
      world.group.traverse(node => {
        if (node.name.startsWith('ambient-') || node.userData.people) people.push(node)
      })
      if (companion) people.push(companion.group)
      if (companion) scene.add(companion.group)
      const [x, , z] = world.spawn.position
      setPose({ x, z, yaw: world.spawn.yaw, pitch: 0 })
    },
    setWorldState(state) { worldState = state },
    setEnabled(value) {
      enabled = !!value
      if (enabled) return
      stopAutoWalk()
      clearInput()
      velocity.x = velocity.z = turn = 0
      unlock()
    },
    setTarget(id) {
      if (targetId !== id) stopAutoWalk()
      targetId = id
    },
    toggleAutoWalk,
    stopAutoWalk,
    isAutoWalking: () => !!autoPath,
    setPose,
    goToZone,
    moveNear(id) {
      const item = world?.interactables.find(entry => entry.id === id)
      if (!item) return false
      if (item.zoneId && world.activeZone !== item.zoneId) {
        world.setZone(item.zoneId)
        syncSky()
      }
      setPose({ ...findStandPoint(world, item), pitch: 0 })
      return true
    },
    getPose: () => ({ x: player.x, y: player.y, z: player.z, yaw, pitch, zone: world?.activeZone ?? null }),
    getNearby: () => nearby,
    getView: () => world ? nearestView(world, player) : null,
    capture({ width = 960 } = {}) {
      const wasBreath = breath.mesh.visible
      const wasGuides = guideGroup.visible
      breath.mesh.visible = false
      guideGroup.visible = false
      renderFrame()
      breath.mesh.visible = wasBreath
      guideGroup.visible = wasGuides
      if (canvas.width <= width) return canvas.toDataURL('image/jpeg', 0.85)
      const small = document.createElement('canvas')
      small.width = width
      small.height = Math.max(1, Math.round(canvas.height * width / canvas.width))
      small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height)
      return small.toDataURL('image/jpeg', 0.85)
    },
    start() {
      if (running) return
      running = true
      last = 0
      frame = requestAnimationFrame(loop)
    },
    stop,
    step,
    dispose() {
      stop()
      events.abort()
      observer?.disconnect()
      clearInput()
      unlock()
      breath.dispose()
      guideGeo.dispose()
      guideMat.dispose()
      composer?.dispose?.()
      envTarget?.dispose?.()
      renderer.dispose()
    }
  }
}
