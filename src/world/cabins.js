import * as T from 'three'
import { box, ball, rod, glow, surface } from './materials.js'
import { place, sign } from './landmarks.js'

/**
 * Exterior 3D widebody passenger airliner for airport tarmac views (KIX / TPE).
 */
export function parkedAirliner(liveryColor = 0x1a5fb4) {
  const g = new T.Group()
  g.name = 'airliner-exterior'
  const white = new T.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.25, metalness: 0.15 })
  const metal = surface('metal')
  const accent = new T.MeshStandardMaterial({ color: liveryColor, roughness: 0.35, metalness: 0.2 })
  const dark = new T.MeshStandardMaterial({ color: 0x16202e, roughness: 0.2, metalness: 0.5 })

  // Fuselage + nose + tail cone
  const body = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 26, 20), white)
  body.rotation.z = Math.PI / 2
  place(g, body, 0, 3.6, 0)
  const stripe = new T.Mesh(new T.CylinderGeometry(2.13, 2.13, 25.6, 20, 1, true, -0.35, 0.42), accent)
  stripe.rotation.z = Math.PI / 2
  place(g, stripe, 0, 3.6, 0)

  const nose = new T.Mesh(new T.SphereGeometry(2.1, 18, 14), white)
  nose.scale.set(1.55, 0.96, 1)
  place(g, nose, -13.1, 3.52, 0)
  // Cockpit windshield
  box(g, dark, -14.3, 4.05, 0, 1.35, 0.52, 1.75)

  const tailCone = new T.Mesh(new T.ConeGeometry(2.08, 6.2, 18), white)
  tailCone.rotation.z = -Math.PI / 2
  place(g, tailCone, 15.9, 3.75, 0)

  // Vertical tail fin
  const finShape = new T.Shape()
  finShape.moveTo(0, 0)
  finShape.lineTo(4.6, 0)
  finShape.lineTo(6.2, 5.8)
  finShape.lineTo(3.7, 5.8)
  finShape.closePath()
  const fin = new T.Mesh(new T.ExtrudeGeometry(finShape, { depth: 0.22, bevelEnabled: false }), accent)
  place(g, fin, 11.2, 5.1, -0.11)
  ball(g, glow(0xffd36b), 15.0, 8.2, 0, 0.72, 0.72, 0.16)

  // Cabin windows along fuselage
  const winGlow = glow(0xffe9b5)
  for (let i = -10; i <= 10; i += 1.05) {
    for (const s of [-1, 1]) {
      box(g, winGlow, i, 3.95, s * 2.09, 0.34, 0.44, 0.05)
    }
  }

  // Swept wings + twin turbofan engines + navigation strobes
  for (const s of [-1, 1]) {
    const wing = new T.Mesh(new T.BoxGeometry(4.4, 0.24, 15.5), metal)
    wing.rotation.y = s * 0.26
    wing.rotation.x = s * -0.04
    place(g, wing, 0.8, 2.95, s * 8.6)
    // Wingtip sharklet
    const tip = new T.Mesh(new T.BoxGeometry(1.4, 1.45, 0.16), accent)
    place(g, tip, 2.7, 3.85, s * 16.0)
    // Navigation light (red port / green starboard)
    const nav = ball(g, glow(s < 0 ? 0xff3b30 : 0x30ef7a), 2.7, 4.55, s * 16.05, 0.16)
    nav.userData.moving = true

    // Under-wing engine nacelle
    const pod = new T.Mesh(new T.CylinderGeometry(0.95, 0.86, 3.4, 16), white)
    pod.rotation.z = Math.PI / 2
    place(g, pod, -0.8, 1.95, s * 6.2)
    const intake = new T.Mesh(new T.CylinderGeometry(0.84, 0.84, 0.3, 16), dark)
    intake.rotation.z = Math.PI / 2
    place(g, intake, -2.42, 1.95, s * 6.2)
    box(g, metal, -0.4, 2.55, s * 6.2, 1.8, 0.6, 0.22)

    // Horizontal stabilizer
    const hstab = new T.Mesh(new T.BoxGeometry(2.4, 0.16, 5.4), metal)
    hstab.rotation.y = s * 0.22
    place(g, hstab, 14.4, 4.1, s * 3.1)
  }

  // Landing gear
  for (const [gx, gz] of [[-10.8, 0], [0.8, -2.2], [0.8, 2.2]]) {
    rod(g, metal, [gx, 0.45, gz], [gx, 2.2, gz], 0.14)
    for (const w of [-0.26, 0.26]) {
      const wheel = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.22, 14), dark)
      wheel.rotation.x = Math.PI / 2
      place(g, wheel, gx, 0.46, gz + w)
    }
  }

  const beaconTop = ball(g, glow(0xff382e), -1.5, 5.82, 0, 0.18)
  beaconTop.userData.moving = true
  g.tick = (dt, t) => {
    const pulse = Math.sin(t * 5.2) > 0.55
    beaconTop.visible = pulse
  }
  return g
}

/**
 * Walkable Airport Gate Lounge -> Glass Jetbridge -> 3D Widebody Passenger Airplane Cabin!
 * Local coordinates inside zone:
 *   - Gate lounge: x in [-7, 7], z in [-2, 6] (spawn at [0, 0, 4])
 *   - Glass jetbridge corridor: x in [-1.7, 1.7], z in [-13, -2]
 *   - 3D Aircraft cabin interior: x in [-3.4, 3.4], z in [-30, -13]
 *     * Center walkable aisle: x in [-0.85, 0.85], z in [-28.2, -13]
 *     * Window seat target at [1.85, 0, -22.5] (reachable from aisle x=0.5, z=-22.5 within radius 3!)
 */
export function buildWalkableFlightBoarding(zCtx, {
  night = false,
  gateText = '桃園國際機場 T1｜Gate B6　14:40 往大阪關西 KIX',
  flightSub = '登機門 → 空橋 → 客艙座位 14A',
  seatId = 'd1_board_plane',
  seatLabel = '入座靠窗座位 14A（起飛）'
} = {}) {
  const root = zCtx.put(new T.Group(), 0, 0)
  root.name = 'flight-boarding-complex'
  const steel = surface('metal')
  const carpet = new T.MeshStandardMaterial({ color: 0x1e3354, roughness: 0.88 })
  const cabinWall = new T.MeshStandardMaterial({ color: 0xeef2f7, roughness: 0.55 })
  const seatFabric = new T.MeshStandardMaterial({ color: 0x1c4b82, roughness: 0.72 })
  const headrest = new T.MeshStandardMaterial({ color: 0xf6f8fc, roughness: 0.6 })
  const glass = new T.MeshStandardMaterial({
    color: night ? 0x1b3358 : 0x9ad0f5,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.35
  })

  // 1. Gate Lounge (z: -2 .. +6)
  box(root, carpet, 0, 0.01, 2, 15, 0.02, 8.4)
  box(root, 0xd8e0ec, 0, 4.3, 2, 15.4, 0.24, 8.6)
  for (const s of [-1, 1]) {
    box(root, glow(0xfff5dc), s * 3.8, 4.14, 2, 0.45, 0.08, 6.8)
    // Waiting lounge bench rows
    for (const bz of [1.2, 3.6]) {
      box(root, seatFabric, s * 4.6, 0.46, bz, 3.2, 0.14, 0.62)
      box(root, seatFabric, s * 4.6, 0.78, bz + 0.24, 3.2, 0.55, 0.12)
      zCtx.solid(s * 4.6, bz, 3.3, 0.75, '候機椅')
    }
    // Side walls of gate lounge
    box(root, 0xcbd5e3, s * 7.6, 2.15, 2, 0.28, 4.3, 8.6)
    zCtx.solid(s * 7.6, 2, 0.4, 8.6, '候機室牆')
  }
  // Back wall behind spawn
  box(root, 0xc3cfdf, 0, 2.15, 6.2, 15.4, 4.3, 0.28)
  zCtx.solid(0, 6.2, 15.4, 0.4, '候機室後牆')

  // Gate podium & departure LED board framing jetbridge entrance (z = -1.8)
  sign(root, gateText, 0, 3.35, -1.75, 8.2, 0.92, 0x0b2342, 0xffd76a)
  box(root, 0x1e3a5f, -2.5, 0.58, -1.1, 1.5, 1.16, 0.75)
  box(root, glow(0x7be0ff), -2.5, 1.28, -0.8, 0.52, 0.34, 0.05)
  zCtx.solid(-2.5, -1.1, 1.6, 0.85, '登機櫃台')
  // Front wall flanking jetbridge doorway (door gap x in [-1.65, 1.65])
  for (const s of [-1, 1]) {
    box(root, glass, s * 4.65, 2.15, -1.95, 5.9, 4.3, 0.16)
    zCtx.solid(s * 4.65, -1.95, 5.9, 0.35, '候機室玻璃幕牆')
  }

  // 2. Walkable Glass Jetbridge (z: -13 .. -2, width 3.3m)
  box(root, 0x2c3748, 0, 0.015, -7.5, 3.4, 0.04, 11.2)
  // Yellow center guide stripe & handrails
  box(root, 0xf2c14e, 0, 0.038, -7.5, 0.14, 0.01, 10.6)
  box(root, steel, 0, 2.88, -7.5, 3.5, 0.18, 11.2)
  box(root, glow(0xe8f4ff), 0, 2.77, -7.5, 0.55, 0.05, 9.8)
  for (const s of [-1, 1]) {
    box(root, glass, s * 1.68, 1.45, -7.5, 0.1, 2.8, 11.0)
    rod(root, steel, [s * 1.52, 0.96, -2.2], [s * 1.52, 0.96, -12.8], 0.035)
    for (let z = -2.5; z >= -12.5; z -= 2.0) {
      box(root, steel, s * 1.7, 1.45, z, 0.18, 2.9, 0.18)
    }
    zCtx.solid(s * 1.75, -7.5, 0.35, 11.1, '空橋玻璃壁')
  }
  // Accordion canopy collar at aircraft fuselage door (z = -13)
  box(root, 0x232933, 0, 1.55, -13.0, 3.6, 3.2, 0.55)
  sign(root, '✈ 歡迎登機 WELCOME ABOARD｜請往走道靠窗 14A 座位', 0, 2.55, -12.7, 3.1, 0.44, 0x123258)

  // 3. Walk-in 3D Passenger Aircraft Cabin (z: -29.5 .. -13.1, x in [-3.3, 3.3])
  box(root, carpet, 0, 0.02, -21.3, 6.6, 0.04, 16.4)
  // Illuminated aisle floor strips
  for (const s of [-1, 1]) {
    box(root, glow(0x7ad7ff), s * 0.82, 0.045, -21.3, 0.05, 0.01, 15.6)
  }
  // Curved cabin ceiling + overhead luggage bins
  box(root, cabinWall, 0, 3.05, -21.3, 6.5, 0.22, 16.4)
  box(root, glow(night ? 0x6ea8ff : 0xfff3da), 0, 2.92, -21.3, 0.72, 0.06, 15.4)
  for (const s of [-1, 1]) {
    // Overhead bins
    box(root, 0xdce3ee, s * 2.15, 2.48, -21.3, 1.65, 0.58, 15.6)
    box(root, 0x9aa9be, s * 1.32, 2.28, -21.3, 0.06, 0.14, 15.6)
    // Outer cabin wall with oval window cutouts (upper & lower bands + pillars between windows)
    box(root, cabinWall, s * 3.28, 0.62, -21.3, 0.18, 1.24, 16.4)
    box(root, cabinWall, s * 3.28, 2.42, -21.3, 0.18, 1.32, 16.4)
    for (let wz = -14.0; wz >= -28.8; wz -= 1.6) {
      box(root, cabinWall, s * 3.28, 1.5, wz + 0.8, 0.18, 0.64, 0.62)
      box(root, glass, s * 3.3, 1.5, wz, 0.05, 0.58, 0.96)
    }
    zCtx.solid(s * 3.32, -21.3, 0.35, 16.4, '機艙壁')
    // Seat blocks collider leaving center aisle x in [-0.88, 0.88] wide open!
    zCtx.solid(s * 2.05, -21.8, 2.25, 14.4, '客艙座椅區')
  }
  // Cabin front & rear bulkheads (entry gap at z = -13.1 for x in [-1.4, 1.4])
  for (const s of [-1, 1]) {
    box(root, cabinWall, s * 2.38, 1.55, -13.15, 1.85, 3.1, 0.24)
    zCtx.solid(s * 2.38, -13.15, 1.85, 0.36, '艙門隔板')
  }
  box(root, cabinWall, 0, 1.55, -29.4, 6.6, 3.1, 0.28)
  sign(root, night ? '19:55 KIX ✈ 22:30 TPE｜夜間巡航' : '14:40 TPE ✈ 17:55 KIX｜巡航高度 10,600m', 0, 2.25, -29.2, 4.2, 0.62, 0x102846)
  zCtx.solid(0, -29.4, 6.6, 0.4, '機艙後壁')

  // 8 Rows of 2+2 sculpted airline seats + glowing 14A target seat!
  let targetSeatMesh = null
  for (let row = 0; row < 8; row++) {
    const rz = -15.2 - row * 1.75
    const isTargetRow = row === 4 // z = -22.2 (Row 14)
    sign(root, `${10 + row} ABC｜DEF`, 0, 2.35, rz, 0.95, 0.2, 0x1b3558)
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) {
        const sx = s * (1.35 + k * 0.95)
        const is14A = isTargetRow && s === 1 && k === 1
        const seatGroup = place(root, new T.Group(), sx, 0, rz)
        const mat = is14A ? new T.MeshStandardMaterial({ color: 0x2a7de1, emissive: 0x163d7a, emissiveIntensity: 0.45, roughness: 0.5 }) : seatFabric
        box(seatGroup, mat, 0, 0.46, 0, 0.76, 0.16, 0.68)
        box(seatGroup, mat, 0, 0.95, -0.26, 0.74, 0.88, 0.14)
        box(seatGroup, headrest, 0, 1.32, -0.24, 0.58, 0.22, 0.16)
        rod(seatGroup, steel, [-0.26, 0.04, 0], [-0.26, 0.42, 0], 0.04)
        rod(seatGroup, steel, [0.26, 0.04, 0], [0.26, 0.42, 0], 0.04)
        if (is14A) targetSeatMesh = seatGroup
      }
    }
  }

  // 4. Exterior Wing, Engine & Moving Cloud / City Light Sea visible right outside the Cabin & Jetbridge windows!
  const vista = place(root, new T.Group(), 0, 0, 0)
  for (const s of [-1, 1]) {
    const wing = new T.Mesh(new T.BoxGeometry(11.5, 0.22, 3.6), steel)
    wing.rotation.y = s * -0.24
    place(vista, wing, s * 8.8, 0.75, -22.5)
    const pod = new T.Mesh(new T.CylinderGeometry(0.82, 0.75, 2.9, 14), cabinWall)
    pod.rotation.x = Math.PI / 2
    place(vista, pod, s * 6.4, 0.1, -21.2)
    const strobe = ball(vista, glow(s > 0 ? 0x38f27e : 0xff3b30), s * 14.3, 0.95, -23.8, 0.2)
    strobe.userData.moving = true
  }

  const clouds = []
  const cloudMat = night
    ? glow(0xffcf77)
    : new T.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.95, emissive: 0xcbe4ff, emissiveIntensity: 0.22 })
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1
    const puff = ball(
      vista,
      cloudMat,
      s * (7 + (i % 5) * 3.4),
      night ? -3.8 - (i % 3) * 0.6 : -1.6 - (i % 4) * 0.7,
      -4 - i * 1.5,
      night ? 0.35 : 2.6 + (i % 3) * 0.9,
      night ? 0.08 : 0.65,
      night ? 0.9 : 1.9
    )
    puff.userData.moving = true
    clouds.push(puff)
  }
  root.tick = (dt) => {
    for (const puff of clouds) {
      puff.position.z += dt * (night ? 5.5 : 4.2)
      if (puff.position.z > 6) puff.position.z -= 38
    }
  }

  // Mark the window seat row from the walkable aisle (player stands in aisle at x=0.25, z=-22.2 facing window seat!)
  zCtx.mark(seatId, seatLabel, 'transit', targetSeatMesh || root, 0.25, -22.2, flightSub)
  return root
}

/**
 * Walkable curved wooden/stone river bridge + animated water strip beneath!
 * Connects two street sides cleanly across a river channel.
 */
export function buildRiverBridge(zCtx, {
  x = 0,
  z = -20,
  spanAxis = 'z', // 'z' bridges across a river running along X; 'x' bridges across a river running along Z
  width = 4.2,
  span = 7.2,
  arch = 0.75,
  riverLength = 34,
  woodColor = 0x7b4b2e,
  waterColor = 0x2b6e8c,
  label = ''
} = {}) {
  const g = zCtx.put(new T.Group(), x, z)
  g.name = 'river-bridge'
  const deckMat = new T.MeshStandardMaterial({ color: woodColor, roughness: 0.82 })
  const postMat = new T.MeshStandardMaterial({ color: 0x4b2f20, roughness: 0.86 })
  const snow = surface('snow')
  const waterMat = new T.MeshStandardMaterial({
    color: waterColor,
    roughness: 0.16,
    metalness: 0.35,
    emissive: 0x103347,
    emissiveIntensity: 0.2
  })

  const alongX = spanAxis === 'x'
  const waterW = alongX ? span + 1.4 : riverLength
  const waterD = alongX ? riverLength : span + 1.4
  const water = box(g, waterMat, 0, -0.28, 0, waterW, 0.12, waterD)
  water.userData.moving = true

  // Riverbank walls blocking walking straight into the river except over the bridge!
  const bankGap = width / 2 + 0.35
  const halfRiver = riverLength / 2
  const segLen = Math.max(1, halfRiver - bankGap)
  const offsetCenter = bankGap + segLen / 2
  for (const s of [-1, 1]) {
    if (alongX) {
      box(g, snow, 0, 0.35, s * offsetCenter, span + 1.2, 0.7, segLen)
      zCtx.solid(x, z + s * offsetCenter, span + 0.9, segLen, '河岸護欄')
    } else {
      box(g, snow, s * offsetCenter, 0.35, 0, segLen, 0.7, span + 1.2)
      zCtx.solid(x + s * offsetCenter, z, segLen, span + 0.9, '河岸護欄')
    }
  }

  // Arched bridge planks & railings
  const steps = 16
  for (let i = 0; i < steps; i++) {
    const u0 = -0.5 + i / steps
    const u1 = -0.5 + (i + 1) / steps
    const um = (u0 + u1) / 2
    const h = arch * Math.cos(um * Math.PI)
    const seg = span / steps + 0.04
    if (alongX) {
      box(g, deckMat, um * span, h, 0, seg, 0.18, width)
    } else {
      box(g, deckMat, 0, h, um * span, width, 0.18, seg)
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 6; i++) {
      const u = -0.5 + i / 6
      const h = arch * Math.cos(u * Math.PI)
      if (alongX) {
        rod(g, postMat, [u * span, h, s * (width / 2 - 0.12)], [u * span, h + 0.95, s * (width / 2 - 0.12)], 0.06)
      } else {
        rod(g, postMat, [s * (width / 2 - 0.12), h, u * span], [s * (width / 2 - 0.12), h + 0.95, u * span], 0.06)
      }
    }
    if (alongX) {
      rod(g, postMat, [-span / 2, 0.92, s * (width / 2 - 0.12)], [0, arch + 0.92, s * (width / 2 - 0.12)], 0.045)
      rod(g, postMat, [0, arch + 0.92, s * (width / 2 - 0.12)], [span / 2, 0.92, s * (width / 2 - 0.12)], 0.045)
      zCtx.solid(x, z + s * (width / 2 + 0.12), span, 0.3, '橋欄杆')
    } else {
      rod(g, postMat, [s * (width / 2 - 0.12), 0.92, -span / 2], [s * (width / 2 - 0.12), arch + 0.92, 0], 0.045)
      rod(g, postMat, [s * (width / 2 - 0.12), arch + 0.92, 0], [s * (width / 2 - 0.12), 0.92, span / 2], 0.045)
      zCtx.solid(x + s * (width / 2 + 0.12), z, 0.3, span, '橋欄杆')
    }
  }
  if (label) {
    sign(g, label, alongX ? -span / 2 : width / 2 - 0.2, 1.55, alongX ? width / 2 - 0.2 : span / 2, 1.9, 0.42, 0x3b281c)
  }
  g.tick = (dt, t) => {
    water.position.y = -0.28 + Math.sin(t * 2.2) * 0.018
  }

  const heightFn = (lx, lz) => {
    const dx = lx - x, dz = lz - z
    if (alongX) {
      if (Math.abs(dz) <= width / 2 + 0.25 && Math.abs(dx) <= span / 2) {
        return Math.max(0, arch * Math.cos((dx / span) * Math.PI))
      }
    } else {
      if (Math.abs(dx) <= width / 2 + 0.25 && Math.abs(dz) <= span / 2) {
        return Math.max(0, arch * Math.cos((dz / span) * Math.PI))
      }
    }
    return 0
  }
  return { group: g, heightAt: heightFn }
}
