import * as T from 'three'
import { createFigure } from './people.js'

// Local +Z is the face. Each doll owns its shared shapes and cloth palette.
export function createCompanion(initialAppearance = {}) {
  const group = new T.Group()
  group.name = '旅伴'
  const shapes = new Set()
  const palette = new Map()
  const sphere = new T.SphereGeometry(1, 16, 12)
  const cube = new T.BoxGeometry()
  const skin = 0xffd5b1, hair = 0x382432, ink = 0x241927, rose = 0xef796a
  const wool = 0x257478, shadow = 0x164256, cream = 0xffeed2, gold = 0xffbd53
  const plum = 0x942347, silk = 0xc94160, boot = 0x633e38

  function cloth(color) {
    if (!palette.has(color)) palette.set(color, new T.MeshStandardMaterial({
      color, roughness: color === gold ? .34 : .8, metalness: color === gold ? .45 : 0
    }))
    return palette.get(color)
  }
  function attach(parent, obj, x, y, z) {
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  function joint(parent, name, x = 0, y = 0, z = 0) {
    const node = attach(parent, new T.Group(), x, y, z)
    node.name = name
    return node
  }
  function part(p, geo, color, x, y, z, w = 1, h = 1, d = 1) {
    shapes.add(geo)
    const mesh = attach(p, new T.Mesh(geo, cloth(color)), x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = true
    return mesh
  }
  const oval = (p, c, ...args) => part(p, sphere, c, ...args)
  const strip = (p, c, ...args) => part(p, cube, c, ...args)
  function weave(p, c, depth, ...profile) {
    const geo = new T.LatheGeometry(profile.map(([y, r]) => new T.Vector2(r, y)), 32)
    return part(p, geo, c, 0, 0, 0, 1, 1, depth)
  }
  function flower(p, x, y, z, r, c) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * .4
      oval(p, c, x - r * Math.sin(a), y + r * Math.cos(a), z,
        r * .65, r, .005).rotation.z = a
    }
    oval(p, gold, x, y, z + .005, r * .56, r * .56, .006)
  }

  const body = joint(group, 'stride')
  const head = joint(body, 'head', 0, 1.335, .014)
  const coat = joint(body, 'coat')
  const kimono = joint(body, 'wearingKimono')
  const hat = joint(head, 'hasBeanie')
  const scarf = joint(body, 'hasScarfGloves')
  const collar = joint(body, 'hasThermal')
  const socks = joint(body, 'hasSocks')
  const pin = joint(head, 'kanzashi')
  const eyes = joint(head, 'blink', 0, -.02, .235)
  const limbs = []

  oval(head, hair, 0, .034, -.041, .32, .315, .285)
  oval(head, skin, 0, -.012, .028, .29, .263, .253)
  oval(head, hair, 0, .175, .054, .297, .165, .236)
  for (const s of [-1, 1]) {
    oval(head, skin, s * .28, -.056, 0, .052, .064, .052)
    oval(head, gold, s * .302, -.108, .038, .014, .024, .014)
    oval(head, hair, s * .263, .024, .109, .047, .183, .073).rotation.z = s * .17
    oval(head, hair, s * .117, .162, .207, .155, .074, .073).rotation.z = s * -.46
    oval(eyes, ink, s * .108, 0, .028, .031, .047, .019)
    oval(eyes, 0xffffff, s * .108 - .008, .016, .045, .01, .012, .005)
    oval(head, hair, s * .11, .054, .258, .043, .009, .01).rotation.z = s * -.12
    oval(head, 0xff9985, s * .165, -.081, .224, .046, .021, .012).rotation.y = s * .62
  }
  const smile = new T.QuadraticBezierCurve3(new T.Vector3(-.042,-.092,.266),
    new T.Vector3(0,-.132,.264), new T.Vector3(.042,-.092,.266))
  part(head, new T.TubeGeometry(smile, 10, .006, 6), ink, 0, 0, 0)
  oval(pin, hair, -.095, .226, -.194, .174, .147, .155)
  strip(pin, gold, -.243, .19, .096, .013, .3, .013).rotation.z = .5
  flower(pin, -.271, .144, .169, .055, cream)
  flower(pin, -.206, .223, .2, .033, rose)
  for (let i = 0; i < 4; i++) oval(pin, gold, -.31, .074 - i * .034, .17, .011, .019, .011)

  oval(hat, rose, 0, .194, -.014, .337, .226, .32)
  weave(hat, plum, .96, [.1,.31], [.114,.35], [.19,.35], [.21,.319])
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16
    oval(hat, silk, .348 * Math.sin(a), .154, .334 * Math.cos(a), .012, .05, .012)
  }
  oval(hat, cream, -.04, .441, 0, .097, .091, .097)
  strip(hat, cream, .069, .152, .334, .056, .063, .012).rotation.y = .2
  oval(hat, silk, .069, .152, .342, .014, .014, .006)

  weave(coat, wool, .8, [.415,0], [.42,.247], [.46,.268], [.8,.213],
    [.931,.224], [1.024,.187], [1.064,.09], [1.066,0])
  weave(coat, shadow, .8, [.432,.262], [.464,.271])
  for (let i = 0; i < 4; i++) {
    strip(coat, shadow, 0, .57 + i * .112, .207 - i * .011, .106, .018, .017)
    oval(coat, gold, .019, .57 + i * .112, .221 - i * .011, .025, .012, .01)
  }
  weave(collar, cream, .87, [.962,.159], [1.03,.193], [1.126,.159])
  oval(collar, gold, .132, .844, .15, .033, .033, .012)
  strip(collar, rose, .132, .844, .164, .022, .022, .005).rotation.z = Math.PI / 4
  oval(scarf, rose, 0, 1.05, 0, .277, .093, .232).rotation.z = -.1
  const tail = joint(scarf, 'fringe', -.119, 1.025, .209)
  strip(tail, rose, 0, -.168, 0, .104, .336, .042)
  for (const y of [-.278, -.308]) strip(tail, cream, 0, y, .022, .105, .011, .005)
  for (let i = -2; i <= 2; i++) strip(tail, plum, i * .021, -.355, 0, .012, .04, .021)

  weave(kimono, silk, .82, [.155,0], [.155,.236], [.21,.243], [.77,.202],
    [.937,.231], [1.038,.184], [1.09,.09], [1.09,0])
  weave(kimono, plum, .82, [.16,.241], [.198,.246])
  weave(kimono, gold, .84, [.656,.228], [.824,.226])
  weave(kimono, plum, .84, [.721,.231], [.748,.23])
  for (const s of [-1, 1]) {
    const lapel = joint(kimono, 'lapel', s * .044, .942, .166)
    lapel.rotation.set(-.3, 0, s * -.62)
    strip(lapel, cream, 0, 0, 0, .054, .303, .022)
    strip(lapel, plum, s * .026, 0, .013, .028, .307, .018)
    oval(kimono, gold, s * .098, .771, -.192, .128, .103, .069).rotation.z = s * .43
    flower(kimono, s * .122, .387 + .085 * s, .16, .03, cream)
  }
  oval(kimono, plum, 0, .77, -.25, .064, .076, .051)
  flower(kimono, -.031, .272, .195, .043, rose)
  flower(kimono, .06, .541, .177, .025, cream)
  flower(kimono, 0, .735, .198, .019, silk)

  for (const s of [-1, 1]) {
    const leg = joint(body, 'hip', s * .107, .494)
    const knee = joint(leg, 'knee', 0, -.217)
    oval(leg, shadow, 0, -.124, 0, .082, .166, .085)
    oval(knee, shadow, 0, -.085, 0, .069, .143, .074)
    const shoe = oval(knee, boot, 0, -.205, .032, .086, .072, .137)
    const tabi = joint(knee, 'tabi')
    oval(tabi, cream, 0, -.205, .032, .081, .068, .13)
    for (const edge of [-1, 1]) {
      strip(tabi, plum, edge * .036, -.154, .085, .019, .018, .122).rotation.set(.32, -edge * .58, 0)
    }
    oval(knee, ink, 0, -.244, .035, .09, .031, .139)
    const cuff = joint(socks, 'bootCuff')
    oval(cuff, boot, 0, -.154, 0, .09, .102, .096)
    oval(cuff, cream, 0, -.087, 0, .097, .043, .1)
    const arm = joint(body, 'shoulder', s * .215, .955)
    arm.rotation.z = s * .152
    const sleeve = joint(arm, 'sleeve')
    oval(sleeve, wool, 0, -.117, 0, .084, .186, .09)
    oval(sleeve, shadow, 0, -.262, .016, .079, .057, .083)
    const drape = joint(arm, 'furisode')
    oval(drape, silk, 0, -.182, 0, .102, .284, .142)
    oval(drape, plum, 0, -.393, 0, .078, .061, .107)
    flower(drape, 0, -.22, .142, .028, cream)
    const hand = oval(arm, skin, 0, -.327, .031, .06, .074, .062)
    const mitten = joint(arm, 'mitten')
    oval(mitten, rose, 0, -.333, .031, .071, .085, .073)
    oval(mitten, rose, -s * .04, -.313, .088, .032, .047, .039)
    oval(mitten, cream, 0, -.276, .018, .08, .027, .084)
    limbs.push({ s, arm, leg, knee, cuff, sleeve, drape, hand, mitten, shoe, tabi })
  }

  const appearance = {}
  function setAppearance(opts = {}) {
    Object.assign(appearance, opts)
    kimono.visible = !!appearance.wearingKimono
    pin.visible = kimono.visible
    coat.visible = !kimono.visible
    for (const gear of [collar, hat, scarf, socks]) {
      gear.visible = coat.visible && !!appearance[gear.name]
    }
    for (const { sleeve, drape, hand, mitten, shoe, tabi } of limbs) {
      shoe.visible = coat.visible
      tabi.visible = kimono.visible
      sleeve.visible = coat.visible
      drape.visible = kimono.visible
      mitten.visible = scarf.visible
      hand.visible = !mitten.visible
    }
  }
  setAppearance(initialAppearance)

  // 真實比例區域專用的旅伴。第一次走進去才建立，其他場景維持原本造型。
  let figure = null, realistic = false
  function setRealistic(on) {
    on = !!on
    if (on === realistic) return
    realistic = on
    if (on && !figure) {
      figure = createFigure({ coat: wool, pants: 0x2a2f3d, hair, skin: 0xe6b793, shoes: boot, longHair: true, suitcase: 0xb8543f, height: 1.62 })
      figure.root.name = '旅伴（真實比例）'
      group.add(figure.root)
    }
    if (figure) figure.root.visible = on
    body.visible = !on
  }

  let placed = false, phase = 0, stride = 0
  function update(dt, elapsed, player, yaw, getGroundHeight) {
    const pos = group.position
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const tx = player.x + 1.42 * c + 1.1 * s
    const tz = player.z - 1.42 * s + 1.1 * c
    const gap = Math.hypot(tx - pos.x, tz - pos.z)
    const snap = !placed || gap > 7
    const k = snap ? 1 : 1 - Math.exp(-6 * dt)
    const dx = (tx - pos.x) * k, dz = (tz - pos.z) * k
    pos.x += dx
    pos.z += dz
    // Keep the camera clear even on a sudden about-face or a sideways sprint.
    const range = Math.hypot(pos.x - player.x, pos.z - player.z)
    if (range < 1) {
      if (range < .01) pos.set(tx, 0, tz)
      else {
        pos.x = player.x + (pos.x - player.x) / range
        pos.z = player.z + (pos.z - player.z) / range
      }
    }
    pos.y = getGroundHeight?.(pos.x, pos.z) ?? player.y
    const travel = snap ? 0 : Math.hypot(dx, dz)
    stride += (Math.min(1, travel / Math.max(.0001, dt * 1.6)) - stride) * k
    phase += travel * (kimono.visible ? 5 : 3.9)
    const facing = gap > .18 && !snap ? Math.atan2(dx, dz) :
      Math.atan2(player.x - pos.x, player.z - pos.z)
    const da = facing - group.rotation.y
    group.rotation.y += Math.atan2(Math.sin(da), Math.cos(da)) * k
    placed = true
    const swing = Math.sin(phase) * stride * (kimono.visible ? .17 : .48)
    body.position.y = .032 * stride * Math.sin(phase) ** 2
    head.rotation.z = .037 * Math.sin(elapsed * 1.85)
    head.position.y = 1.335 + .005 * Math.sin(elapsed * 2.7)
    eyes.scale.y = Math.min(1, .06 + Math.abs(elapsed % 3.7 - 3.42) * 12)
    tail.rotation.z = -.15 + swing * .24
    for (const { s, arm, leg, knee, cuff } of limbs) {
      arm.rotation.x = -s * swing - .085
      leg.rotation.x = s * swing
      knee.rotation.x = Math.max(0, -s * Math.cos(phase)) * stride * .42
      cuff.position.copy(knee.position).applyQuaternion(leg.quaternion).add(leg.position)
      cuff.quaternion.multiplyQuaternions(leg.quaternion, knee.quaternion)
    }
    if (realistic) figure.pose(stride, phase, elapsed)
  }
  return {
    group, update, setAppearance, setRealistic,
    getAnchorWorldPosition(target = new T.Vector3()) {
      return head.localToWorld(target.set(0, hat.visible ? .62 : .48, 0))
    },
    dispose() {
      group.removeFromParent()
      figure?.dispose()
      figure = null
      group.clear()
      for (const geo of shapes) geo.dispose()
      for (const material of palette.values()) material.dispose()
      shapes.clear()
      palette.clear()
    }
  }
}
