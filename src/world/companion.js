import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { portrait, stridePose, createFigure, suitcaseParts } from './people.js'

// Local +Z is forward. Keep removable clothing separate from the permanent face.
export function createCompanion(initialAppearance = {}) {
  const group = new T.Group()
  group.name = '旅伴'
  const shapes = new Set()
  const palette = new Map()
  const sphere = new T.SphereGeometry(1, 12, 8)
  const cube = new T.BoxGeometry()
  const skin = 0xe8b494, hair = 0x382432, ink = 0x241927, rose = 0xb95853
  const wool = 0x215e62, shadow = 0x164256, cream = 0xffeed2, gold = 0xffbd53
  const plum = 0x942347, silk = 0xc94160, boot = 0x633e38

  function cloth(color) {
    if (!palette.has(color)) palette.set(color, new T.MeshStandardMaterial({
      color, roughness: color === gold ? .42 : .97, metalness: color === gold ? .45 : 0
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
  const head = joint(body, 'head', 0, 1.405, .002)
  const coat = joint(body, 'coat')
  const kimono = joint(body, 'wearingKimono')
  const hat = joint(head, 'hasBeanie')
  const scarf = joint(body, 'hasScarfGloves')
  const collar = joint(body, 'hasThermal')
  const socks = joint(body, 'hasSocks')
  const pin = joint(head, 'kanzashi')
  const limbs = []
  const portraitParts = portrait(skin,hair,true,null)
  const faceMaterial = new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
  palette.set('portrait',faceMaterial)
  const face = mergeGeometries(portraitParts)
  portraitParts.forEach(p=>p.dispose())
  shapes.add(face)
  attach(head,new T.Mesh(face,faceMaterial),0,0,0).castShadow = true
  const eyes = joint(head,'blink',0,.125,.097)
  for (const s of [-1,1]) {
    oval(eyes,skin,s*.03,0,0,.015,.009,.003)
    oval(head,gold,s*.08,.086,.013,.005,.01,.005)
  }

  // Resize accessories in their own coordinate systems; attachment targets
  // and equipment visibility names remain unchanged across outfit switches.
  for (const piece of [hat,pin]) {
    piece.scale.set(.29,.29,.33)
    piece.position.set(0,.148,0)
  }
  for (const piece of [coat,scarf,collar]) {
    piece.scale.set(.73,.96,.72)
    piece.position.y=.358
  }
  kimono.scale.set(.77,1.335,.69)
  kimono.position.y=-.087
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
    const thigh=joint(body,'hip',s*.081,.851)
    const shin=joint(thigh,'knee',0,-.397)
    const trouser=joint(thigh,'trouser')
    weave(trouser,shadow,1,[-.417,.059],[-.35,.064],[-.19,.077],[-.05,.084],[0,.079])
    const calf=joint(shin,'calf')
    weave(calf,shadow,1,[-.383,.052],[-.225,.058],[-.095,.069],[0,.059])
    oval(calf,shadow,0,0,0,.059,.059,.059)
    const shoe=joint(shin,'boot')
    oval(shoe,boot,0,-.39,.033,.054,.053,.112)
    oval(shoe,boot,0,-.349,0,.057,.074,.062)
    const tabi=joint(shin,'tabi')
    oval(tabi,cream,0,-.371,.029,.052,.063,.114)
    for(const edge of [-1,1]) {
      strip(tabi,plum,edge*.023,-.342,.083,.013,.012,.098).rotation.set(.32,-edge*.58,0)
    }
    oval(shin,ink,0,-.43,.032,.057,.024,.115)
    const cuff=joint(socks,'bootCuff')
    oval(cuff,boot,0,-.309,0,.065,.093,.07)
    oval(cuff,cream,0,-.265,0,.068,.022,.073)
    const arm=joint(body,'shoulder',s*.15,1.275)
    arm.rotation.z=s*.132
    const sleeve=joint(arm,'sleeve')
    oval(sleeve,wool,0,-.125,0,.06,.165,.068)
    oval(sleeve,wool,-s*.02,-.02,0,.062,.05,.07)
    oval(sleeve,wool,0,-.352,.024,.055,.164,.06).rotation.x=-.18
    oval(sleeve,shadow,0,-.479,.047,.046,.028,.049)
    const drape=joint(arm,'furisode')
    oval(drape,silk,0,-.248,.022,.081,.336,.12)
    oval(drape,plum,0,-.501,.026,.065,.095,.114)
    flower(drape,0,-.35,.14,.03,cream)
    const hand=oval(arm,skin,0,-.527,.061,.033,.056,.037)
    const mitten=joint(arm,'mitten')
    oval(mitten,rose,0,-.533,.061,.044,.062,.051)
    oval(mitten,rose,-s*.032,-.516,.089,.016,.033,.021)
    oval(mitten,cream,0,-.485,.048,.049,.018,.055)
    limbs.push({s,arm,thigh,shin,cuff,sleeve,drape,hand,mitten,shoe,tabi,trouser,calf})
  }

  // Fixed fabric details can move together with the parent. Never merge a
  // child with a different visibility switch or a moving skeletal joint.
  function stitch(parent) {
    const byMaterial=new Map()
    for(const part of parent.children) {
      if(!part.isMesh) continue
      if(!byMaterial.has(part.material)) byMaterial.set(part.material,[])
      byMaterial.get(part.material).push(part)
    }
    for(const [material,parts] of byMaterial) {
      if(parts.length<2) continue
      const geometry=mergeGeometries(parts.map(part=>{
        part.updateMatrix()
        part.removeFromParent()
        return part.geometry.clone().applyMatrix4(part.matrix)
      }))
      shapes.add(geometry)
      attach(parent,new T.Mesh(geometry,material),0,0,0).castShadow=true
    }
  }
  for(const layer of [hat,coat,tail,pin,kimono,...limbs.map(l=>l.drape)]) stitch(layer)

  const appearance = {}
  function setAppearance(opts = {}) {
    Object.assign(appearance, opts)
    kimono.visible = !!appearance.wearingKimono
    pin.visible = kimono.visible
    coat.visible = !kimono.visible
    for (const gear of [collar, hat, scarf, socks]) {
      gear.visible = coat.visible && !!appearance[gear.name]
    }
    for (const { sleeve, drape, hand, mitten, shoe, tabi, trouser, calf } of limbs) {
      trouser.visible = coat.visible
      calf.visible = coat.visible
      shoe.visible = coat.visible
      tabi.visible = kimono.visible
      sleeve.visible = coat.visible
      drape.visible = kimono.visible
      mitten.visible = scarf.visible
      hand.visible = !mitten.visible
    }
  }
  setAppearance(initialAppearance)

  const caseColor = 0xb8543f
  const parts = suitcaseParts(caseColor)
  const luggage = attach(body, new T.Mesh(mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 })), .27, 0, -.24)
  for (const part of parts) part.dispose()
  luggage.name = 'rolling-suitcase'
  luggage.castShadow = true
  luggage.scale.setScalar(.87)
  shapes.add(luggage.geometry)
  let stored = false
  function setLuggageStored(value) {
    stored = !!value
    luggage.visible = !stored && !realistic
    if (figure) figure.luggage.visible = !stored
  }

  // 真實比例區域專用的旅伴。第一次走進去才建立，其他場景維持原本造型。
  let figure = null, realistic = false
  function setRealistic(on) {
    on = !!on
    if (on === realistic) return
    realistic = on
    if (on && !figure) {
      figure = createFigure({ coat: wool, pants: 0x2a2f3d, hair, skin: 0xe6b793, shoes: boot, longHair: true, suitcase: caseColor, height: 1.62 })
      figure.root.name = '旅伴（真實比例）'
      group.add(figure.root)
    }
    if (figure) figure.root.visible = on
    body.visible = !on
    setLuggageStored(stored)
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
    const pace = stride*(kimono.visible ? .34 : 1)
    const swing = Math.sin(phase)*pace
    body.position.y = -.031*pace*Math.sin(phase)**2
    luggage.position.y = -body.position.y
    body.rotation.y = -.055*swing
    body.position.x = .013*pace*Math.cos(phase)
    head.rotation.y = .093*Math.sin(elapsed*.86)
    head.rotation.z = .023*Math.sin(elapsed*1.13)
    head.rotation.x = -.061+.012*Math.cos(phase*2)*stride
    head.position.y = 1.405+.0028*Math.sin(elapsed*2.3)
    eyes.scale.y = Math.max(.001,1-Math.abs(elapsed%3.7-3.42)*14)
    tail.rotation.z = -.09+swing*.14
    stridePose(limbs,pace,phase)
    for (const { s, arm, thigh, shin, cuff } of limbs) {
      arm.rotation.x = s > 0 && !stored ? .55 : s*swing*.33-.044+.02*Math.sin(elapsed*1.3)
      cuff.position.copy(shin.position).applyQuaternion(thigh.quaternion).add(thigh.position)
      cuff.quaternion.multiplyQuaternions(thigh.quaternion, shin.quaternion)
    }
    if (realistic) figure.pose(stride, phase, elapsed)
  }
  return {
    group, update, setAppearance, setRealistic, setLuggageStored,
    getAnchorWorldPosition(target = new T.Vector3()) {
      return head.localToWorld(target.set(0, hat.visible ? .396 : .35, 0))
    },
    dispose() {
      group.removeFromParent()
      figure?.dispose()
      luggage.material.dispose()
      figure = null
      group.clear()
      for (const geo of shapes) geo.dispose()
      for (const material of palette.values()) material.dispose()
      shapes.clear()
      palette.clear()
    }
  }
}
