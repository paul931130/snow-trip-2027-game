import * as T from 'three'
import { box, ball, rod, glow, surface } from './materials.js'
import { place, sign } from './landmarks.js'

const trains = {
  haruka:      { name: 'HARUKA', body: 0xf8fafc, band: 0x1455a1, trim: 0xdfae53, fabric: 0x385d80 },
  shinkansen:  { name: 'W7 北陸新幹線', body: 0xfff8e8, band: 0x183e97, trim: 0xc67f47, fabric: 0x633f51 },
  thunderbird: { name: 'THUNDERBIRD', body: 0xf5f7f9, band: 0x122f59, trim: 0x637f99, fabric: 0x3e5365 }
}

// The platform and the aisle share one ground plane. Only the +X wall has a gap.
export function buildWalkableTrainCabin(zCtx, {
  x, z, livery = 'haruka', carLabel = '4號車 指定席', seatCode = '7A', seatId, seatLabel, seatSub = ''
}) {
  const { name, body, band, trim, fabric } = trains[livery]
  const car = place(zCtx.group, new T.Group(), x, 0, z)
  car.name = name
  const block = (dx, dz, w, d, label) => zCtx.solid(x + dx, z + dz, w, d, label)
  const ink = 0x182b40, steel = 0xaebbc4, light = glow(0xfff3d4)
  const night = livery === 'haruka' // 這班車晚上開：從外面看車窗是亮的，坐在裡面看出去是黑的
  const glass = night ? glow(0x141d30) : glow(0xa1d2e4), lit = glow(0xd9b57c)
  const bullet = livery === 'shinkansen'
  const front = bullet ? 6.4 : 10
  const mid = (front - 10) / 2
  box(car, 0x354153, 0, .01, mid, 3.6, .02, front + 10)
  box(car, body, 0, 2.87, mid, 3.6, .22, front + 10)
  for (const end of [-9.9, front - .1]) {
    box(car, body, 0, 1.4, end, 3.6, 2.8, .2)
    block(0, end, 3.6, .2, '車端壁')
  }
  if (bullet) {
    // Taper the W7 roof and windscreen towards the low coupler.
    ball(car, body, 0, .73, front, 1.79, .72, 3.6)
    ball(car, band, 0, 1.46, front, 1.77, 1.49, 2.45)
    ball(car, ink, 0, 1.96, front + .68, 1.47, .78, 1.71)
    for (const s of [-1, 1]) ball(car, light, s * .88, 1.01, 9.18, .25, .08, .21)
    block(0, 8.2, 3.6, 3.6, 'W7 車頭')
  } else {
    box(car, ink, 0, 1.83, 10, 3.24, 1.23, .06)
    box(car, band, 0, .77, 10, 3.56, .32, .06)
    for (const s of [-1, 1]) box(car, light, s * 1.2, .78, 10.04, .46, .14, .04)
  }

  function wall(side, start, end) {
    const dz = (start + end) / 2, length = end - start
    box(car, body, side * 1.74, 1.39, dz, .12, 2.78, length)
    block(side * 1.74, dz, .12, length, '列車側壁')
    box(car, band, side * 1.805, .72, dz, .02, .32, length)
    box(car, trim, side * 1.805, .95, dz, .02, .065, length)
  }
  wall(-1, -10, front)
  wall(1, -10, 4)
  wall(1, 6, front)
  box(car, band, 1.74, 2.55, 5, .14, .46, 2)
  sign(car, carLabel, 1.94, 2.55, 5, 1.83, .34, band, 0xffffff, Math.PI / 2)
  sign(car, name, 1.94, 2.47, 2.25, 2.86, .45, band, 0xffffff, Math.PI / 2)
  box(car, steel, 1.82, 1.16, 3.48, .06, 2.31, 1.04)
  box(car, ink, 1.86, 1.56, 3.48, .03, .96, .68)
  for (const edge of [3.96, 6.04]) box(car, 0xffbf48, 1.74, 1.16, edge, .25, 2.32, .08)
  box(car, 0xffbf48, 1.74, .025, 5, .2, .01, 2)

  // Closed vestibule and saloon end doors keep the cab and service bay inaccessible.
  for (const end of [-4.9, 6.3]) {
    const inward = Math.sign(-end)
    box(car, 0xe5ded1, 0, 1.38, end, 3.38, 2.76, .14)
    box(car, steel, 0, 1.14, end + inward * .09, 1.14, 2.28, .06)
    box(car, ink, 0, 1.52, end + inward * .13, .82, 1, .035)
    block(0, end, 3.4, .14, '車廂隔門')
  }
  block(-1.26, 5, .84, 2, '大型行李置放架')
  for (const dz of [4.04, 5.96]) box(car, steel, -1.26, .96, dz, .83, 1.92, .08)
  for (const y of [.12, 1, 1.88]) box(car, steel, -1.26, y, 5, .84, .06, 2)
  for (const [dz, y, color] of [[4.56, .5, 0xb34836], [5.43, .5, band], [4.66, 1.38, 0x24776e]]) {
    box(car, color, -1.25, y, dz, .58, .7, .73)
    for (const offset of [-.22, .22]) box(car, ink, -1.25, y, dz + offset, .61, .71, .045)
    box(car, ink, -1.25, y + .39, dz, .09, .08, .26)
  }
  sign(car, '大型荷物置場｜車內指定席 ▶', -.81, 2.14, 5, 2.28, .33, ink, 0xffe6a1, Math.PI / 2)

  const seatZ = -3.5
  let targetSeat
  for (const side of [-1, 1]) {
    block(side * 1.18, -.5, 1, 7.12, '指定席座椅')
    box(car, steel, side * 1.22, 2.04, -.5, .93, .08, 7.65)
    box(car, fabric, side * .78, 2.13, -.5, .08, .18, 7.65)
    box(car, light, side * .52, 2.73, .55, .14, .06, 10.8)
    box(car, trim, side * .64, .024, -.5, .035, .008, 7.65)
  }
  for (let row = 0; row < 5; row++) {
    const dz = seatZ + row * 1.5
    const number = parseInt(seatCode, 10) - row
    for (const side of [-1, 1]) {
      box(car, ink, side * 1.74, 1.49, dz, .15, .91, 1.23)
      box(car, glass, side * 1.74, 1.49, dz, .16, .78, 1.1)
      if (night) box(car, lit, side * 1.815, 1.49, dz, .03, .74, 1.06)
      box(car, ink, side * 1.18, .23, dz, .78, .43, .52)
      for (const dx of [.72, 1.18, 1.64]) box(car, ink, side * dx, .7, dz, .07, .09, .62)
      for (const dx of [.95, 1.41]) {
        const assigned = row === 0 && side < 0 && dx === 1.41
        const cloth = assigned ? 0xe89324 : fabric
        // Keep the target separate when the station batches static geometry.
        const parent = assigned ? (targetSeat = new T.Group()) : car
        if (assigned) car.add(targetSeat)
        const sx = side * dx
        box(parent, cloth, sx, .49, dz, .42, .18, .64)
        box(parent, cloth, sx, .94, dz + .29, .43, .94, .15).rotation.x = .12
        ball(parent, cloth, sx, 1.36, dz + .34, .215, .16, .115)
        box(parent, assigned ? light : 0xf4ead7, sx, 1.32, dz + .34, .32, .25, .21)
      }
    }
    if (row === 0) {
      sign(car, '◀ ' + carLabel.split(' ')[0] + ' ' + seatCode, -.76, 2.28, dz, 1.65, .34, ink, 0xffcf45)
      sign(car, seatCode, -1.04, 2.21, dz, .68, .28, ink, 0xffcf45, Math.PI / 2)
    } else {
      sign(car, String(number), -.83, 2.29, dz, .38, .27, band)
    }
  }
  targetSeat.name = seatCode
  zCtx.mark(seatId, seatLabel, 'transit', targetSeat, x, z + seatZ, seatSub, 1.5)
  return car
}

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

// Walk forward through L2, then right along the X-axis to economy.
export function buildWalkableFlightBoarding(zCtx, {
  night = false,
  gateText = '桃園國際機場 T1 登機門　14:40 往大阪關西 KIX',
  flightSub = '登機門 → 空橋 → 客艙座位 14A',
  gateId = 'd1_tpe_gate_scan',
  gateLabel = '登機門掃描登機證',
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
  box(root, carpet, 0, 0.01, 2, 14, 0.02, 8)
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
    box(root, 0xcbd5e3, s * 7.14, 2.15, 2, 0.28, 4.3, 8.6)
    zCtx.solid(s * 7.14, 2, 0.28, 8.6, '候機室牆')
  }
  // Back wall behind spawn
  box(root, 0xc3cfdf, 0, 2.15, 6.2, 15.4, 4.3, 0.28)
  zCtx.solid(0, 6.2, 15.4, 0.4, '候機室後牆')

  // Gate podium & departure LED board framing jetbridge entrance (z = -1.8)
  sign(root, gateText, 0, 3.35, -1.75, 8.2, 0.92, 0x0b2342, 0xffd76a)
  const podium = place(root, new T.Group(), -2.5, 0, -1.1)
  box(podium, 0x1e3a5f, 0, 0.58, 0, 1.5, 1.16, 0.75)
  box(podium, glow(0x7be0ff), 0, 1.28, 0.3, 0.52, 0.34, 0.05)
  box(podium, glow(0x62ffc0), 0.42, 1.18, 0.05, 0.32, 0.04, 0.32)
  zCtx.solid(-2.5, -1.1, 1.6, 0.85, '登機櫃台')
  zCtx.mark(gateId, gateLabel, 'gate', podium, -1.2, 0.3, '掃描登機證後進入空橋')
  // Front wall flanking jetbridge doorway (door gap x in [-1.65, 1.65])
  for (const s of [-1, 1]) {
    box(root, glass, s * 4.65, 2.15, -1.95, 5.9, 4.3, 0.16)
    zCtx.solid(s * 4.65, -1.95, 5.9, 0.35, '候機室玻璃幕牆')
  }

  // Glass bridge and the flexible L2 seal. Only the jambs reach the floor.
  box(root, 0x2c3748, 0, 0.02, -8.8, 3.8, 0.04, 13.6)
  box(root, 0xf2c14e, 0, 0.045, -8.8, 0.12, 0.01, 13.6)
  box(root, steel, 0, 2.88, -7.3, 3.8, 0.18, 10.6)
  box(root, glow(0xe8f4ff), 0, 2.76, -7.3, 0.44, 0.05, 10.4)
  for (const s of [-1, 1]) {
    box(root, glass, s * 1.83, 1.4, -7.3, 0.08, 2.8, 10.6)
    rod(root, steel, [s * 1.71, 0.96, -2], [s * 1.71, 0.96, -12.6], 0.035)
    for (let z = -2.5; z >= -12.5; z -= 2) {
      box(root, steel, s * 1.82, 1.4, z, 0.12, 2.8, 0.12)
    }
    zCtx.solid(s * 1.9, -7.3, 0.26, 10.6, '空橋玻璃壁')
    box(root, 0x404958, s * 1.65, 1.35, -14.1, 0.26, 2.7, 3)
    zCtx.solid(s * 1.65, -14.1, 0.5, 3, 'L2 艙門側框')
  }
  box(root, 0x404958, 0, 2.8, -14.1, 3.6, 0.32, 3)
  for (let i = 0; i <= 10; i++) {
    const z = -12.6 - i * 0.3
    box(root, 0x232933, 0, 2.77, z, 3.7, 0.54, 0.1)
    for (const s of [-1, 1]) box(root, 0x232933, s * 1.625, 1.25, z, 0.45, 2.5, 0.1)
  }
  sign(root, 'L2　歡迎登機 WELCOME ABOARD', 0, 2.62, -12.51, 3.1, 0.39, 0x123258)

  // The cylindrical skin is continuous except for the near-side L2 opening.
  const aisle = -19
  const blue = new T.MeshStandardMaterial({ color: 0x1459a8, metalness: 0.22 })
  const windowLight = glow(night ? 0xffdf9f : 0xfff1ce)
  cabinWall.side = T.DoubleSide
  function skin(x, length, radius, start, arc, material) {
    const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, length, 64, 1, true, start, arc), material)
    mesh.rotation.z = Math.PI / 2
    place(root, mesh, x, 1.45, aisle)
  }
  skin(0, 3.6, 3.4, 0.46, 2 * Math.PI - 0.92, cabinWall)
  box(root, carpet, 0, 0.02, aisle, 27, 0.04, 6.8)
  box(root, cabinWall, 0, 3.04, aisle, 27, 0.18, 6.4)
  box(root, glow(night ? 0x85baff : 0xfff3da), 0, 2.93, aisle, 26, 0.05, 0.64)
  zCtx.solid(0, -22.32, 27, 0.24, '機艙壁')
  for (const s of [-1, 1]) {
    skin(s * 7.65, 11.7, 3.4, 0, 2 * Math.PI, cabinWall)
    skin(s * 7.65, 11.7, 3.415, 0.125, 0.11, blue)
    zCtx.solid(s * 7.65, -15.68, 11.7, 0.24, '機艙壁')
    box(root, cabinWall, s * 13.2, 1.5, aisle, 0.24, 3, 6.6)
    zCtx.solid(s * 13.2, aisle, 0.24, 6.8, s < 0 ? '駕駛艙隔板' : '機尾隔板')
    box(root, glow(0x7ad7ff), 0, 0.05, aisle + s * 0.85, 26, 0.01, 0.04)
    for (const side of [-1, 1]) {
      const z = aisle + side * 2.14
      zCtx.solid(s * 7.6, z, 10.8, 1.84, '客艙座椅區')
      box(root, cabinWall, s * 7.14, 2.59, z, 10.8, 0.58, 1.58)
      for (let i = 0; i < 10; i++) {
        const x = s * (2.54 + i * 1.12)
        box(root, 0xcbd6e4, x, 2.57, aisle + side * 1.34, 1.1, 0.49, 0.08)
        box(root, steel, x, 2.43, aisle + side * 1.29, 0.24, 0.04, 0.03)
        ball(root, steel, x, 1.45, aisle + side * 3.385, 0.235, 0.345, 0.065)
        ball(root, windowLight, x, 1.45, aisle + side * 3.385, 0.19, 0.29, 0.085)
      }
    }
  }
  // Rounded end fairings outside the two bulkheads.
  for (const s of [-1, 1]) {
    const cap = new T.Mesh(new T.SphereGeometry(3.4, 32, 20, s < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), cabinWall)
    cap.scale.x = s < 0 ? 1.22 : 1.8
    place(root, cap, s * 13.5, 1.45, aisle)
  }
  box(root, 0x294468, -13.04, 1.17, aisle, 0.1, 2.3, 1.16)
  sign(root, '駕駛艙 FLIGHT DECK', -12.95, 2.52, aisle, 2, 0.32, 0x123258, 0xffffff, Math.PI / 2)
  box(root, steel, 0, 0.55, -21.88, 3.4, 1.1, 0.64)
  box(root, cabinWall, 0, 1.13, -21.88, 3.48, 0.08, 0.72)
  for (const x of [-1.2, -0.4, 0.4, 1.2]) {
    box(root, 0xc1ccda, x, 1.97, -21.88, 0.77, 0.74, 0.46)
    box(root, steel, x, 1.76, -21.63, 0.25, 0.05, 0.04)
  }
  zCtx.solid(0, -21.88, 3.48, 0.72, '廚房工作檯')
  zCtx.npc('staff', -2.5, -19.0)
  sign(root, '◀ 商務艙 BUSINESS | 經濟艙 ECONOMY 10–17 ▶', 0, 2.43, -19.85, 4.35, 0.45, 0x102846, 0xffe5a0)

  // Face the cockpit (-X). The aft rows have a shorter pitch to fit row 17.
  const business = new T.MeshStandardMaterial({ color: 0x295057, roughness: 0.75 })
  const target = glow(0x2589f7)
  function seat(x, z, fabric, width) {
    const g = place(root, new T.Group(), x, 0, z)
    box(g, steel, 0, 0.23, 0, 0.42, 0.42, width * 0.65)
    box(g, fabric, 0, 0.49, 0, 0.72, 0.18, width)
    box(g, fabric, 0.31, 0.98, 0, 0.15, 0.96, width)
    box(g, headrest, 0.22, 1.32, 0, 0.09, 0.22, width * 0.76)
    for (const s of [-1, 1]) box(g, steel, 0, 0.72, s * width / 2, 0.62, 0.08, 0.075)
    return g
  }
  for (const x of [-3.1, -5.4, -7.7, -10]) {
    for (const s of [-1, 1]) seat(x, aisle + s * 2.05, business, 1.32)
  }
  const rows = [3.2, 4.7, 6.2, 7.7, 9.2, 10.3, 11.4, 12.5]
  rows.forEach((x, i) => {
    const row = 10 + i
    sign(root, row === 14 ? '14A ◀　14　▶ CD' : `AB　${row}　CD`, x, 2.4, aisle, 1.35, 0.26,
      row === 14 ? 0x1269ac : 0x1b3558, 0xffffff, -Math.PI / 2)
    for (const dz of [-2.2, -1.38, 1.38, 2.2]) {
      const is14A = row === 14 && dz === -2.2
      const g = seat(x, aisle + dz, is14A ? target : seatFabric, 0.74)
      if (is14A) {
        g.name = '14A'
        zCtx.mark(seatId, seatLabel, 'transit', g, x, aisle, flightSub)
      }
    }
  })

  // Swept wings sit aft of the door, with the intakes facing the bridge.
  for (const s of [-1, 1]) {
    const wing = new T.Shape()
    wing.moveTo(2.6, 0)
    wing.lineTo(8.2, 0)
    wing.lineTo(12.2, 12)
    wing.lineTo(10.7, 12)
    wing.closePath()
    const foil = new T.Mesh(new T.ExtrudeGeometry(wing, { depth: 0.16, bevelEnabled: false }), steel)
    foil.rotation.x = s * Math.PI / 2
    place(root, foil, 0, 1.78, aisle + s * 3.2)
    box(root, blue, 11.45, 2.18, aisle + s * 15.2, 1.5, 0.94, 0.12)
    ball(root, glow(s > 0 ? 0x39ee93 : 0xff4242), 10.72, 2.59, aisle + s * 15.2, 0.09)
    const z = aisle + s * 7.7
    box(root, steel, 5.7, 1.54, z, 1.95, 0.54, 0.22)
    const pod = new T.Mesh(new T.CylinderGeometry(0.79, 0.65, 3.1, 32), cabinWall)
    pod.rotation.z = Math.PI / 2
    place(root, pod, 4.86, 0.94, z)
    ball(root, 0x152337, 3.3, 0.94, z, 0.04, 0.7, 0.7)
    for (let i = 0; i < 12; i++) {
      const blade = box(root, steel, 3.25, 0.94, z, 0.025, 1.27, 0.045)
      blade.rotation.x = i * Math.PI / 12
    }
    ball(root, blue, 3.22, 0.94, z, 0.16)
  }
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
