import * as T from 'three'
import { facades } from './facades.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Horizon, middle sky and zenith. Bake the gradient once in linear RGB.
const skies = {
  'alps-night': [0x645d92, 0x203263, 0x090f30],
  'alps-snow': [0xf5faff, 0x89c5ec, 0x3676bb],
  'kanazawa': [0xf3f5fb, 0xb5cae0, 0x748fac],
  'osaka-night': [0xa26a83, 0x34386b, 0x0b1231],
  // 關西機場晚上：2027/1/8 大阪日落 17:03（國立天文台），18:46 之後已經全黑
  'bay-night': [0x3b3f5c, 0x141a35, 0x070b1c],
  'osaka-sunset': [0xffbd89, 0xad8bb2, 0x414f92]
}

export function createSkyDome(preset, radius = 108) {
  const palette = skies[preset] ?? [0xfff2dd, 0x95cfef, 0x468bcf]
  const [low, mid, high] = palette.map(hex => new T.Color(hex))
  const geometry = new T.SphereGeometry(radius, 40, 24, 0, 2 * Math.PI, 0, Math.PI * 0.62)
  const p = geometry.attributes.position
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  const color = new T.Color()
  const aurora = new T.Color(0x54b5ae)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / geometry.parameters.radius
    color.lerpColors(low, mid, T.MathUtils.smoothstep(y, 0, 0.44))
    color.lerp(high, T.MathUtils.smoothstep(y, 0.44, 1))
    if (preset === 'alps-night') {
      const angle = Math.atan2(p.getZ(i), p.getX(i))
      const band = (y - 0.45 - 0.12 * Math.sin(angle * 3)) / 0.14
      color.lerp(aurora, Math.exp(-band * band) * (0.26 + 0.21 * Math.cos(angle * 2)))
    }
    colors.setXYZ(i, color.r, color.g, color.b)
  }
  geometry.setAttribute('color', colors)
  const dome = new T.Mesh(geometry, new T.MeshBasicMaterial({
    side: T.BackSide, vertexColors: true, fog: false, depthWrite: false
  }))
  dome.name = 'sky-dome'
  dome.renderOrder = -100
  return dome
}

/**
 * Builds a 360° distant panoramic horizon ring (Japanese Alps snow peaks, Osaka night skyline,
 * Osaka Bay horizon, or cloud sea) around a Zone center so the player feels surrounded by a real world.
 * Zero colliders; parented inside the zone group so disposeTree() cleans everything automatically.
 */
export function createSkyBackdrop(preset = 'alps-snow', radius = 64) {
  const g = new T.Group()
  g.name = `backdrop-${preset}`
  g.add(createSkyDome(preset))

  const isNight = /night/.test(preset)
  const isAlps = /alps|kanazawa/.test(preset)
  const isCity = /osaka|city/.test(preset)
  const isFlight = /flight/.test(preset)

  // Subtle celestial disc (winter sun or warm moon)
  const sunColor = isNight ? 0xdde8ff : preset === 'osaka-sunset' ? 0xffa463 : 0xfff5dc
  const disc = new T.Mesh(
    new T.SphereGeometry(isNight ? 2.4 : 3.4, 14, 12),
    new T.MeshBasicMaterial({ color: sunColor, fog: false })
  )
  disc.position.set(-radius * 0.48, isNight ? 34 : 38, -radius * 0.62)
  disc.name = 'sky-disc'
  g.add(disc)

  if (isAlps) {
    // Layered 360° Japanese Alps (Hida / Hakusan) mountain silhouettes with snow caps
    const rockMat = new T.MeshStandardMaterial({
      color: isNight ? 0x1d2742 : 0x5c7591,
      roughness: 0.92
    })
    const snowMat = new T.MeshStandardMaterial({
      color: isNight ? 0x7b90b8 : 0xf2f7fd,
      roughness: 0.85
    })
    const peaks = 20
    for (let i = 0; i < peaks; i++) {
      const a = (i / peaks) * Math.PI * 2
      const dist = radius + (i % 3) * 7
      const h = 18 + ((i * 7) % 11) * 1.9
      const w = 16 + (i % 4) * 3.5
      const mtn = new T.Mesh(new T.ConeGeometry(w, h, 7), rockMat)
      mtn.position.set(Math.cos(a) * dist, h * 0.36 - 2, Math.sin(a) * dist)
      mtn.rotation.y = a
      mtn.name = `alps-${i}`
      g.add(mtn)

      const cap = new T.Mesh(new T.ConeGeometry(w * 0.56, h * 0.52, 7), snowMat)
      cap.position.set(Math.cos(a) * dist, h * 0.61 - 2, Math.sin(a) * dist)
      cap.rotation.y = a
      cap.name = `alps-cap-${i}`
      g.add(cap)
    }
    // Instanced distant alpine pine forest ring (180 trees in 1 draw call)
    const pineGeo = new T.ConeGeometry(1.7, 7.5, 6)
    const pineMat = new T.MeshStandardMaterial({ color: isNight ? 0x152236 : 0x355163, roughness: 0.92 })
    const pines = new T.InstancedMesh(pineGeo, pineMat, 180)
    const dummy = new T.Object3D()
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2 + (i % 5) * 0.013
      const dist = radius - 8 + (i % 7) * 2.6
      const s = 0.72 + ((i * 19) % 10) * 0.08
      dummy.position.set(Math.cos(a) * dist, 3.2 * s - 1, Math.sin(a) * dist)
      dummy.scale.set(s, s * (0.9 + (i % 3) * 0.14), s)
      dummy.rotation.y = a
      dummy.updateMatrix()
      pines.setMatrixAt(i, dummy.matrix)
    }
    pines.name = 'instanced-alpine-forest'
    g.add(pines)
  } else if (isCity) {
    // 360° Osaka Umeda / Bay skyline; dense outer instanced towers + detailed inner facades
    const towers = []
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, dist = radius + (i % 2) * 8, w = 7 + (i % 3) * 2.6
      towers.push({ x: Math.cos(a) * dist, z: Math.sin(a) * dist, w, d: w, y: -1,
        h: 18 + ((i * 13) % 18) * 1.6, turn: -a - Math.PI / 2, sides: 'swe' })
    }
    g.add(isNight ? facades('office', towers, { dim: .62, fog: false }) : facades('day', towers))
    // 140 instanced outer metropolis skyline towers in 1 draw call
    const cityGeo = new T.BoxGeometry(1, 1, 1)
    const cityMat = new T.MeshStandardMaterial({
      color: isNight ? 0x141d36 : 0x6f85a0,
      emissive: isNight ? 0x263b6b : 0x000000,
      emissiveIntensity: isNight ? 0.35 : 0,
      roughness: 0.72,
      fog: false
    })
    const cityInst = new T.InstancedMesh(cityGeo, cityMat, 140)
    const dummy = new T.Object3D()
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * Math.PI * 2
      const dist = radius + 16 + (i % 6) * 6.5
      const w = 4.5 + (i % 5) * 2.1
      const h = 16 + ((i * 23) % 34) * 1.4
      dummy.position.set(Math.cos(a) * dist, h * 0.5 - 2, Math.sin(a) * dist)
      dummy.scale.set(w, h, w)
      dummy.rotation.y = a
      dummy.updateMatrix()
      cityInst.setMatrixAt(i, dummy.matrix)
    }
    cityInst.name = 'instanced-city-skyline'
    g.add(cityInst)
  } else if (isFlight) {
    // High-altitude cloud horizon ring at 10,000m
    const cloudMat = new T.MeshStandardMaterial({
      color: isNight ? 0x1f2d4d : 0xf4f9ff,
      emissive: isNight ? 0x10192e : 0xc9e2ff,
      emissiveIntensity: 0.25,
      roughness: 0.95
    })
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      const puff = new T.Mesh(new T.SphereGeometry(12, 10, 8), cloudMat)
      puff.scale.set(1.8, 0.32, 1.2)
      puff.position.set(Math.cos(a) * (radius * 0.85), -5.5, Math.sin(a) * (radius * 0.85))
      puff.name = `horizon-cloud-${i}`
      g.add(puff)
    }
  } else {
    // Airport Osaka Bay water & distant island silhouette
    const sea = new T.Mesh(
      new T.RingGeometry(28, radius + 16, 28),
      new T.MeshStandardMaterial({ color: isNight ? 0x0d1a2e : 0x2d6994, roughness: 0.2, metalness: 0.45 })
    )
    sea.rotation.x = -Math.PI / 2
    sea.position.y = -0.45
    sea.name = 'bay-water'
    g.add(sea)
    if (isNight) {
      // 站旁的飯店、商場和航廈亮著窗
      const blocks = []
      for (let i = 0; i < 9; i++) {
        const a = -2.5 + i * .27 + (i > 4 ? 1.7 : 0), dist = radius - 6 + (i % 3) * 5
        blocks.push({ x: Math.cos(a) * dist, z: Math.sin(a) * dist, w: 20 + (i % 3) * 8, d: 9, y: -1, h: 9 + (i * 5 % 4) * 5, turn: -a - Math.PI / 2, sides: 'swe' })
      }
      g.add(facades('office', blocks, { dim: .8, fog: false }))
    }
  }

  return g
}

/**
 * Generates a real PBR PMREM environment texture so glass, trains, icy ponds, and wet streets
 * gleam with realistic reflections. Headless-safe (no-ops if WebGL context isn't real).
 */
export function applyPbrEnvironment(renderer, scene) {
  try {
    if (!renderer?.capabilities) return null
    const pmrem = new T.PMREMGenerator(renderer)
    const envScene = new RoomEnvironment()
    const target = pmrem.fromScene(envScene, 0.04)
    envScene.traverse(o => {
      o.geometry?.dispose?.()
      o.material?.dispose?.()
    })
    pmrem.dispose()
    scene.environment = target.texture
    scene.environmentIntensity = 0.55
    return target
  } catch {
    return null
  }
}

/**
 * Subtle cold-weather white breath mist puff in front of the player's mouth in sub-zero snow zones.
 */
export function createBreathEmitter() {
  let map = null
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext?.('2d')
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
      g.addColorStop(0, 'rgba(244,249,255,0.65)')
      g.addColorStop(0.5, 'rgba(232,243,255,0.22)')
      g.addColorStop(1, 'rgba(232,243,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 64, 64)
      map = new T.CanvasTexture(c)
    }
  }
  const mat = new T.SpriteMaterial({
    color: 0xf4f9ff,
    map,
    transparent: true,
    opacity: 0,
    depthWrite: false
  })
  const mesh = new T.Sprite(mat)
  mesh.name = 'player-breath'
  mesh.visible = false
  let cycle = 0

  return {
    mesh,
    update(dt, camera, active) {
      if (!active) {
        mesh.visible = false
        cycle = 0
        return
      }
      cycle = (cycle + dt) % 3.6
      if (cycle > 1.35) {
        mesh.visible = false
        return
      }
      const t = cycle / 1.35
      mesh.visible = true
      const forward = new T.Vector3(0, -0.17 + t * 0.09, -0.42 - t * 0.24).applyQuaternion(camera.quaternion)
      mesh.position.copy(camera.position).add(forward)
      const s = 0.14 + t * 0.28
      mesh.scale.set(s * 1.45, s * 0.9, 1)
      mat.opacity = Math.sin(t * Math.PI) * 0.22
    },
    dispose() {
      map?.dispose()
      mat.dispose()
    }
  }
}
