import * as T from 'three'
import { facades } from './facades.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Builds a 360° distant panoramic horizon ring (Japanese Alps snow peaks, Osaka night skyline,
 * Osaka Bay horizon, or cloud sea) around a Zone center so the player feels surrounded by a real world.
 * Zero colliders; parented inside the zone group so disposeTree() cleans everything automatically.
 */
export function createSkyBackdrop(preset = 'alps-snow', radius = 64) {
  const g = new T.Group()
  g.name = `backdrop-${preset}`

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
  } else if (isCity) {
    // 360° Osaka Umeda / Bay skyline; every tower shares one mesh, windows are part of the wall
    const towers = []
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, dist = radius + (i % 2) * 8, w = 7 + (i % 3) * 2.6
      towers.push({ x: Math.cos(a) * dist, z: Math.sin(a) * dist, w, d: w, y: -1,
        h: 18 + ((i * 13) % 18) * 1.6, turn: -a - Math.PI / 2, sides: 'swe' })
    }
    g.add(isNight ? facades('office', towers, { dim: .62, fog: false }) : facades('day', towers))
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
      new T.MeshStandardMaterial({ color: 0x2d6994, roughness: 0.2, metalness: 0.45 })
    )
    sea.rotation.x = -Math.PI / 2
    sea.position.y = -0.45
    sea.name = 'bay-water'
    g.add(sea)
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
  const geo = new T.SphereGeometry(0.09, 8, 6)
  const mat = new T.MeshBasicMaterial({
    color: 0xf4f9ff,
    transparent: true,
    opacity: 0,
    depthWrite: false
  })
  const mesh = new T.Mesh(geo, mat)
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
      cycle = (cycle + dt) % 3.4
      if (cycle > 1.35) {
        mesh.visible = false
        return
      }
      const t = cycle / 1.35
      mesh.visible = true
      const forward = new T.Vector3(0, -0.14 + t * 0.09, -0.34 - t * 0.24).applyQuaternion(camera.quaternion)
      mesh.position.copy(camera.position).add(forward)
      const s = 0.55 + t * 1.65
      mesh.scale.set(s * 1.3, s * 0.85, s)
      mat.opacity = Math.sin(t * Math.PI) * 0.16
    },
    dispose() {
      geo.dispose()
      mat.dispose()
    }
  }
}
