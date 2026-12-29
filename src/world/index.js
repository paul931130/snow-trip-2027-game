import * as T from 'three'
import { box, ball, rod, surface, glow, disposeTree, softMap, withSurfaces } from './materials.js'
import { place, sign, beacon, snowfall } from './landmarks.js'
import { hotel } from './shops.js'
import { ambientPerson } from './npcs.js'
import { createSkyBackdrop } from './atmosphere.js'
export { createRideVignette } from './rideVignette.js'
export { parkedAirliner, buildWalkableFlightBoarding, buildRiverBridge } from './cabins.js'
import day1 from './days/day1.js'
import day2 from './days/day2.js'
import day3 from './days/day3.js'
import day4 from './days/day4.js'
import day5 from './days/day5.js'
import day6 from './days/day6.js'
import day7 from './days/day7.js'
export { createCompanion } from './companion.js'

// Work in each parent’s local space. Animated pivots and live displays
// keep their identity even in the heavily repeated trusses and lattices.
function batch(root) {
  const groups = new Map()
  for (const child of root.children) {
    if (!child.isMesh || child.name || child.userData.moving || child.material.transparent) continue
    const g = child.geometry, m = child.material
    if (!['BoxGeometry', 'CylinderGeometry', 'SphereGeometry'].includes(g.type)) continue
    // 圓角方塊也叫 BoxGeometry、參數又都一樣，要連實際大小一起比，否則會被換成別人的尺寸
    if (!g.boundingBox) g.computeBoundingBox()
    const key = g.type + JSON.stringify(g.parameters) + g.attributes.position.count + g.boundingBox.max.toArray() + (m.map || !m.isMeshStandardMaterial ? m.uuid :
      [m.color.getHex(), m.emissive.getHex(), m.emissiveIntensity, m.metalness, m.roughness].join('/'))
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(child)
  }
  for (const list of groups.values()) {
    if (list.length < 3) continue
    const instances = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
    instances.castShadow = true
    instances.receiveShadow = true
    list.forEach((mesh, i) => {
      mesh.updateMatrix()
      instances.setMatrixAt(i, mesh.matrix)
      mesh.removeFromParent()
    })
    root.add(instances)
  }
}

export function buildDayWorld(dayNumber, pendingConfig = {}) {
  return withSurfaces(() => assemble(dayNumber, pendingConfig))
}

function assemble(dayNumber, pendingConfig) {
  const build = [null, day1, day2, day3, day4, day5, day6, day7][dayNumber]
  if (!Number.isInteger(dayNumber) || !build) throw new RangeError('Expected day 1–7')
  const end = [0, 48, 62, 74, 59, 66, 43, 32][dayNumber]
  const snowy = dayNumber >= 2 && dayNumber <= 4
  const night = dayNumber <= 2
  const group = new T.Group(), colliders = [], interactables = [], redraw = [], ticks = [], zones = []
  const bounds = { minX: -12, maxX: 12, minZ: -end, maxZ: 6 }
  const pending = {}
  const defaultSky = {
    background: [0, 0x172243, 0xb9ccdf, 0xbad9ef, 0xc6def2, 0xb8d4e2, 0xffdcc2, 0x91caee][dayNumber],
    fogColor: dayNumber === 1 ? 0x475178 : 0xdce9f4,
    fogNear: snowy ? 18 : 28,
    fogFar: snowy ? 78 : 96
  }
  const sky = { ...defaultSky }
  let baseGroundHeight = () => 0
  const zoneGroundFns = []

  const key = new T.DirectionalLight(night ? 0xffddba : 0xffeed6, night ? 1.45 : 2.15)
  key.position.set(-14, 24, 12)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.near = 1
  key.shadow.camera.far = 90
  key.shadow.camera.left = -36
  key.shadow.camera.right = 36
  key.shadow.camera.top = 36
  key.shadow.camera.bottom = -36
  key.shadow.bias = -0.0006
  const hemi = new T.HemisphereLight(night ? 0xb5cfff : 0xeaf6ff, night ? 0x75657a : 0xb8a6a1, night ? 1.45 : 1.86)
  group.add(key, key.target, hemi)
  const dayLight = { sky: hemi.color.getHex(), ground: hemi.groundColor.getHex(), ambient: hemi.intensity, sun: key.intensity }

  const world = {
    day: dayNumber, group, sky, bounds, colliders, interactables, zones,
    views: [], // 「看實景」地點：靠近時 HUD 才出現按鈕，不算任務
    activeZone: null,
    snowy,
    spawn: { position: [0, 0, 4], yaw: 0 },
    getGroundHeight(x, z) {
      for (const zf of zoneGroundFns) {
        if (x >= zf.bounds.minX - 1 && x <= zf.bounds.maxX + 1 && z >= zf.bounds.minZ - 1 && z <= zf.bounds.maxZ + 1) {
          return zf.fn(x - zf.ox, z - zf.oz)
        }
      }
      return baseGroundHeight(x, z)
    },
    getZone(id) {
      return zones.find(z => z.id === id) || null
    },
    getZoneAt(x, z, pad = 1.0) {
      return zones.find(zn =>
        x >= zn.bounds.minX - pad && x <= zn.bounds.maxX + pad &&
        z >= zn.bounds.minZ - pad && z <= zn.bounds.maxZ + pad
      ) || null
    },
    setZone(id) {
      const target = zones.find(z => z.id === id)
      if (!target) return null
      world.activeZone = target.id
      // 其他區整個不畫：它們的燈不隱藏的話，每個材質都要多算那些燈
      for (const z of zones) z.root.visible = z === target
      Object.assign(bounds, target.bounds)
      Object.assign(sky, target.sky)
      world.snowy = !!target.snowy
      if (zones.some(z => z.light)) {
        // 室內場景可以自訂燈光；其他區回到當天的預設值
        const light = { ...dayLight, ...target.light }
        hemi.color.set(light.sky)
        hemi.groundColor.set(light.ground)
        hemi.intensity = light.ambient
        key.intensity = light.sun
      }
      // Move directional shadow frustum over the active zone center!
      const cx = (target.bounds.minX + target.bounds.maxX) / 2
      const cz = (target.bounds.minZ + target.bounds.maxZ) / 2
      key.position.set(cx - 14, 24, cz + 12)
      key.target.position.set(cx, 0, cz)
      key.target.updateMatrixWorld()
      return target
    },
    updatePending(patch) {
      Object.assign(pending, patch)
      for (const fn of redraw) fn(pending)
    },
    update(dt, elapsed, state = {}) {
      for (const tick of ticks) tick(dt, elapsed, state)
    },
    dispose() {
      ticks.length = redraw.length = zoneGroundFns.length = 0
      group.removeFromParent()
      disposeTree(group)
    }
  }

  const shade = new T.MeshBasicMaterial({ map: softMap(), color: 0x182334, transparent: true, opacity: 0.42, depthWrite: false })

  function makeScopedHelpers(targetGroup, ox = 0, oz = 0, zoneId = null) {
    function solid(lx, lz, w, d, label, extra = {}) {
      const x = ox + lx, z = oz + lz
      const c = { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, label, ...extra }
      colliders.push(c)
      return c
    }
    function put(mesh, lx, lz, w = 0, d = 0, yaw = 0, y = 0) {
      const x = ox + lx, z = oz + lz
      if (w && d) {
        solid(lx, lz, w, d, mesh.name)
        const shadow = new T.Mesh(new T.PlaneGeometry(w * 1.55, d * 1.55), shade)
        shadow.rotation.x = -Math.PI / 2
        place(targetGroup, shadow, lx, y + 0.016, lz)
      }
      return place(targetGroup, mesh, lx, y, lz, yaw)
    }
    function mark(id, label, kind, mesh, lx, lz, sublabel = '', radius = 3) {
      const x = ox + lx, z = oz + lz
      const y = world.getGroundHeight(x, z)
      const ring = put(beacon(), lx, lz, 0, 0, 0, y)
      interactables.push({
        id, label, kind, mesh, zoneId,
        position: [x, y + 1.1, z],
        radius, sublabel,
        setVisualState(patch) {
          mesh.setVisualState?.(patch)
          ring.setVisualState(patch)
        }
      })
    }
    function side(mesh, lx, lz, width, depth) {
      return put(mesh, lx, lz, depth, width, -Math.sign(lx || 1) * Math.PI / 2)
    }
    function lodging(keyName, fallback, lx, lz, yawOverride = null) {
      const facade = yawOverride === null
        ? side(hotel(fallback), lx, lz, 7, 4)
        : put(hotel(fallback), lx, lz, 7, 4, yawOverride)
      redraw.push(p => {
        const value = p[keyName]
        facade.setText((typeof value === 'string' ? value : value?.name)?.trim() || (p.mutePendingReminders ? fallback.split('（')[0] : fallback))
      })
      return facade
    }
    function banner(text, lz, w = 6, y = 4.1, bg = 0x123454, lx = 0, spanW = 23.5) {
      const board = sign(targetGroup, text, lx, y, lz, w, 0.89, bg)
      const half = spanW / 2 - 0.05
      for (const s of [-1, 1]) {
        rod(targetGroup, 0x34445a, [lx + s * half, 0, lz - 0.18], [lx + s * half, y + 0.6, lz - 0.18], 0.1)
        solid(lx + s * half, lz - 0.18, 0.27, 0.27, '柱')
      }
      box(targetGroup, 0x3c5261, lx, y + 0.53, lz - 0.18, spanW, 0.16, 0.2)
      return board
    }
    function paving(lx, lz, w, d, type = 'tenji') {
      box(targetGroup, surface(type, Math.max(1, w / 0.64), Math.max(1, d / 0.64)), lx, 0.008, lz, w, 0.014, d)
    }
    function npc(role, lx, lz, range = 0) {
      put(ambientPerson(role, lx, lz, range), lx, lz)
    }
    return { group: targetGroup, ox, oz, solid, put, mark, side, lodging, banner, paving, npc }
  }

  /**
   * Creates a physically separated, self-contained 360° 3D Zone (260m apart by default)
   * with its own floor, sky/fog preset, panoramic horizon backdrop, and local coordinates!
   */
  function zone({
    id,
    title = id,
    index = zones.length,
    offset = [index * 260, 0],
    minX = -14,
    maxX = 14,
    minZ = -36,
    maxZ = 8,
    spawn = [0, 4, 0], // [localX, localZ, yaw]
    floorType = snowy ? 'cobbles' : 'terrazzo',
    backdrop = snowy ? (night ? 'alps-night' : 'alps-snow') : (night ? 'osaka-night' : 'osaka-sunset'),
    snowy: zoneSnowy = snowy,
    indoor = false,
    realistic = false, // 旅伴在這一區改用真人比例
    light = null, // { sky, ground, ambient, sun }：只在這一區生效的燈光
    sky: zoneSky = {}
  }) {
    const [ox, oz] = offset
    const zGroup = new T.Group()
    zGroup.name = `zone-${id}`
    zGroup.position.set(ox, 0, oz)
    group.add(zGroup)

    const w = maxX - minX, d = maxZ - minZ
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2
    box(zGroup, surface(floorType, Math.max(2, w / 3.2), Math.max(2, d / 3.2)), cx, -0.16, cz, w + 8, 0.32, d + 8)

    if (!indoor && backdrop) {
      const horizon = createSkyBackdrop(backdrop, Math.max(w, d) * 0.85 + 28)
      horizon.position.set(cx, 0, cz)
      zGroup.add(horizon)
    }
    if (zoneSnowy && !indoor) {
      const flakes = snowfall(w + 10, d + 10)
      place(zGroup, flakes, cx, 0, cz)
    }

    const zBounds = { minX: ox + minX, maxX: ox + maxX, minZ: oz + minZ, maxZ: oz + maxZ }
    const mergedSky = { ...defaultSky, ...zoneSky }
    const helpers = makeScopedHelpers(zGroup, ox, oz, id)
    const descriptor = {
      id,
      title,
      index,
      offset: [ox, oz],
      localBounds: { minX, maxX, minZ, maxZ },
      bounds: zBounds,
      sky: mergedSky,
      snowy: zoneSnowy,
      indoor,
      realistic,
      light,
      root: zGroup,
      spawn: {
        position: [ox + spawn[0], 0, oz + spawn[1]],
        yaw: spawn[2] ?? 0
      }
    }
    zones.push(descriptor)

    helpers.setGroundHeight = fn => {
      zoneGroundFns.push({ bounds: zBounds, ox, oz, fn })
      descriptor.spawn.position[1] = world.getGroundHeight(descriptor.spawn.position[0], descriptor.spawn.position[2])
    }

    if (zones.length === 1) {
      world.spawn = { position: [...descriptor.spawn.position], yaw: descriptor.spawn.yaw }
      world.setZone(id)
    }
    helpers.views = list => world.views.push(...list.map(v => ({ ...v, zoneId: id, position: [ox + v.at[0], oz + v.at[1]] })))
    return { ...helpers, zone: descriptor }
  }

  const initialGroundFn = world.getGroundHeight
  const rootHelpers = makeScopedHelpers(group, 0, 0, null)
  build({
    world, group, redraw, ticks, zone,
    ...rootHelpers
  })
  if (world.getGroundHeight !== initialGroundFn) {
    const customFn = world.getGroundHeight
    baseGroundHeight = customFn
    world.getGroundHeight = initialGroundFn
  }

  // Fallback legacy backdrop/floor ONLY for single-strip days that didn't call zone()
  if (zones.length === 0) {
    const floor = surface(snowy ? 'cobbles' : 'terrazzo', 9, (end + 10) / 3)
    box(group, floor, 0, -0.16, (6 - end) / 2, 30, 0.32, end + 12)
    const horizon = createSkyBackdrop(snowy ? (night ? 'alps-night' : 'alps-snow') : (dayNumber === 7 ? 'airport-bay' : night ? 'osaka-night' : 'osaka-sunset'), 68)
    horizon.position.set(0, 0, (6 - end) / 2)
    group.add(horizon)
    if (snowy) rootHelpers.put(snowfall(32, end + 12), 0, (6 - end) / 2)
  } else {
    // Re-evaluate zone spawn Y after all ground height functions are registered
    for (const zn of zones) {
      zn.spawn.position[1] = world.getGroundHeight(zn.spawn.position[0], zn.spawn.position[2])
    }
    world.setZone(zones[0].id)
    world.spawn = { position: [...zones[0].spawn.position], yaw: zones[0].spawn.yaw }
  }

  world.updatePending(pendingConfig)

  // Enable shadow casting/receiving on architectural meshes while keeping batching clean
  group.traverse(o => {
    if (o.isMesh && !o.material?.transparent && !o.userData.unshaded) {
      o.castShadow = true
      o.receiveShadow = true
    }
    if (o.tick) ticks.push(o.tick.bind(o))
    if (o.isGroup) batch(o)
  })
  return world
}
