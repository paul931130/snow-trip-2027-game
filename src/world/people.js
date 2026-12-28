import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// 真人比例（約 7.5 頭身）的人物。每個關節合併成一個 mesh，人多也不增加太多繪製次數。
const SHOULDER = .475
const tint = (geo, color) => {
  const c = new T.Color(color), n = geo.attributes.position.count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(data, i * 3)
  geo.setAttribute('color', new T.BufferAttribute(data, 3))
  return geo
}
const ballShape = new T.SphereGeometry(1,10,7)
const blockShape = new T.BoxGeometry()
const at = (geo, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => tint(geo, color)
  .applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(sx, sy, sz)))
const oval = (color, x, y, z, a, b, c, rz = 0) => at(ballShape.clone(), color, x, y, z, a, b, c, 0, rz)
const slab = (color, x, y, z, w, h, d, rx = 0) => at(blockShape.clone(), color, x, y, z, w, h, d, rx)
// 由上往下的一段肢體：top、bottom 是半徑
const taper = (color, x, y, z, top, bottom, h, depth = 1) => at(new T.CylinderGeometry(top, bottom, h, 14), color, x, y, z, 1, 1, depth)

// Closed rings keep the cheekbones, jaw and hairline continuous at close range.
const cut = (color, depth, profile, z = 0) => at(new T.LatheGeometry(
  profile.map(([y,r]) => new T.Vector2(r,y)), 16),color,0,0,z,1,1,depth)
const shade = (color,scale) => new T.Color(color).multiplyScalar(scale)
const sides = [-1,1]

export function portrait(skin,hair,longHair,cap) {
  const parts = [
    cut(skin,1.12,[[.009,0],[.014,.029],[.04,.052],[.088,.073],[.127,.077],
      [.184,.075],[.213,.056],[.23,0]],.014),
    taper(skin,0,-.005,-.008,.046,.049,.126),
    oval(skin,0,.107,.098,.009,.023,.008),
    oval(shade(skin,.95),0,.09,.102,.011,.008,.01),
    oval(0xa4574e,0,.062,.086,.019,.004,.003),
    oval(0xc97c70,0,.058,.086,.014,.003,.003),
    oval(hair,0,.183,-.012,.087,.071,.103),
    oval(hair,0,.127,-.05,.082,.104,.061),
    oval(hair,-.032,.192,.074,.057,.026,.024,.42),
    oval(shade(hair,1.35),.044,.194,.068,.036,.028,.023,-.66)
  ]
  for(const s of sides){
    parts.push(
      oval(skin,s*.076,.106,.003,.014,.025,.016),
      oval(shade(skin,.72),s*.082,.109,.014,.006,.014,.005),
      oval(0xf1d9c1,s*.03,.125,.093,.014,.0056,.003),
      oval(0x30211b,s*.03,.125,.096,.005,.0055,.0027),
      oval(0xfff9e8,s*.028,.127,.098,.0016,.0016,.001),
      oval(hair,s*.03,.13,.094,.014,.0018,.003,-s*.03),
      oval(hair,s*.031,.148,.093,.018,.0026,.004,-s*.095),
      oval(hair,s*.071,.152,.034,.014,.049,.029,s*.08))
    if(longHair) parts.push(
      oval(hair,s*.073,.073,-.014,.022,.113,.054,-s*.052),
      oval(shade(hair,1.38),s*.069,.115,.052,.01,.067,.012,s*.065))
  }
  if(longHair) parts.push(oval(hair,0,.029,-.071,.083,.15,.049))
  if(cap) parts.push(oval(cap,0,.221,-.008,.099,.044,.11),
    taper(cap,0,.19,-.003,.095,.089,.036,1.11),
    oval(0x171e26,0,.174,.098,.081,.011,.072),slab(0xd6b374,0,.198,.106,.025,.021,.004))
  return parts
}

export function stridePose(legs, stride, phase) {
  // Local +Z is forward. Flex each knee as the foot passes under the hip.
  for(const {s,thigh,shin} of legs){
    const swing = Math.sin(phase)*s
    const passing = Math.max(0,s*Math.cos(phase))
    thigh.rotation.x = -.035 - stride*(.35*swing+.19*passing)
    shin.rotation.x = .069 + stride*(.56*passing+.08*Math.max(0,-swing))
  }
}

function umbrellaParts(color) {
  const pole = 0x35363a
  const dome = cut(color,1,[[1.01,.655],[1.102,.556],[1.21,.35],[1.274,.075],[1.278,0]])
  dome.translate(.21,0,.23)
  const canopy = dome.clone()
  canopy.scale(.996,.993,.996)
  // Inward normals on the underside.
  const index=canopy.index.array
  for(let i=0;i<index.length;i+=3) [index[i],index[i+2]]=[index[i+2],index[i]]
  canopy.computeVertexNormals()
  return [dome,canopy,slab(pole,.21,.762,.23,.013,1.03,.013),
    oval(pole,.21,1.26,.23,.018,.046,.018),oval(pole,.21,.223,.23,.022,.086,.022)]
}

export function suitcaseParts(color) {
  const dark = 0x1a1c20
  return [slab(color, 0, .37, 0, .324, .58, .24), ...[-.12, 0, .12].map(x => slab(0xffffff, x, .37, .1215, .012, .5, .002)),
    ...[-.08, .08].map(x => slab(dark, x, .784, .02, .016, .34, .016)), slab(dark, 0, .945, .02, .2, .026, .03),
    ...[-1, 1].flatMap(a => [-1, 1].map(b => oval(dark, a * .15, .04, b * .08, .028, .04, .034)))]
}

/**
 * spec: { coat, pants, hair, skin, shoes, longHair, cap, backpack, suitcase, uniform, height }
 * 回傳 { root, pose(stride, phase, time), dispose() }；root 的 +Z 是正面。
 */
export function createFigure({ coat = 0x2e3c4f, pants = 0x23262e, hair = 0x1d1714, skin = 0xd9a582, shoes = 0x1b1b1d,
  longHair = false, cap = null, backpack = null, suitcase = null, uniform = null, height = 1.7, umbrella = null, apron = null, scarf = null } = {}) {
  const root = new T.Group()
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 })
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
  root.add(body)
  const face = portrait(skin,hair,longHair,cap)
  // children[0] 固定是頭
  const head = joint(body, 0, .59, 0, ...face)

  const seam = shade(coat,.57)
  const trunk = [
    cut(coat,.666,[[-.067,0],[-.066,.186],[-.044,.19],[.045,.178],[.21,.151],
      [.33,.165],[.416,.176],[.46,.179],[.485,.161],[.51,.092],[.512,0]]),
    oval(pants,0,-.01,0,.15,.07,.1),
    cut(seam,.83,[[.48,.107],[.534,.091],[.549,.082],[.545,.054]]),
    taper(0xe4d6be,0,.538,0,.058,.067,.03,.9)
  ]
  if (uniform) trunk.push(slab(0xe9edf0,0,.437,.111,.097,.141,.014),
    slab(uniform,0,.428,.121,.027,.149,.009),slab(0xd6b272,.107,.403,.096,.048,.016,.006))
  else {
    for(const y of [.05,.15,.25,.35,.45]) trunk.push(
      oval(0x977955,0,y,y<.1 ? .118 : .111,.009,.009,.005))
    for(const s of sides) trunk.push(oval(seam,s*.1,.117,.089,.008,.056,.01,-s*.43))
  }
  if(backpack) trunk.push(oval(backpack,0,.31,-.175,.135,.2,.085),
    ...sides.map(s=>slab(backpack,s*.1,.4,.1,.03,.26,.02)))
  if(apron) trunk.push(taper(apron,0,.064,0,.169,.209,.32,.69),
    slab(apron,0,.298,.117,.194,.22,.016),slab(0x574337,0,.142,.13,.22,.033,.017))
  if(scarf) trunk.push(oval(scarf,0,.519,.004,.128,.051,.129,.1),
    slab(scarf,-.067,.374,.122,.058,.246,.027),slab(0xe6d1ac,-.067,.267,.137,.059,.013,.005))
  if(umbrella) trunk.push(...umbrellaParts(umbrella))
  joint(body,0,0,0,...trunk)

  const legs = [], arms = []
  for (const s of [-1, 1]) {
    const thigh = joint(body, s * .085, -.03, 0, taper(pants, 0, -.2, 0, .082, .058, .42))
    const shin = joint(thigh, 0, -.41, 0, oval(pants,0,0,0,.06,.067,.062), taper(pants, 0, -.2, 0, .059, .046, .4), oval(shoes, 0, -.425, .045, .046, .04, .115), slab(shoes, 0, -.452, .045, .086, .02, .23))
    const geometry = shin.children[0].geometry
    geometry.computeBoundingBox()
    legs.push({ s, thigh, shin, bounds: geometry.boundingBox })
    // Fixed hand grips and the sleeve share the shoulder pivot. Bake the
    // relaxed elbow into the sleeve instead of drawing another joint.
    const elbow = s>0 && umbrella ? -1.34 : s>0 && suitcase ? -.122 : -.27
    const forearm = [
      oval(coat,0,0,0,.05,.046,.05),
      taper(coat,0,-.115,0,.05,.039,.23),
      taper(seam,0,-.226,0,.04,.039,.03),
      oval(skin,0,-.275,.008,.03,.052,.034)
    ].map(g=>g.rotateX(elbow).translate(0,-.285,0))
    // 肩頭壓低、往內收，跟上衣連在一起，不要像墊肩
    const upper = joint(body,s*.163,SHOULDER-.015,0,
      oval(coat,-s*.012,-.022,0,.062,.052,.067),taper(coat,0,-.15,0,.062,.05,.28),...forearm)
    upper.rotation.z = s * .09
    arms.push({s,upper})
  }
  const luggage = suitcase ? joint(root, .266, 0, -.269, ...suitcaseParts(suitcase)) : null
  root.scale.setScalar(height / 1.73)

  function pose(stride, phase, time = 0) {
    stride = T.MathUtils.clamp(stride,0,1)
    const swing = Math.sin(phase)*stride
    body.position.x = .012*stride*Math.cos(phase)
    body.rotation.y = -.05*swing
    head.rotation.x = .018+.034*Math.sin(time*.83)+.009*stride*Math.sin(2*phase)
    head.rotation.y = .13*Math.sin(time*.51)*(1-stride*.7)
    stridePose(legs,stride,phase)
    // Project the shin/shoe box onto Y. Both joints pitch about X, so the
    // lowest corner switches between heel and toe as the foot rolls.
    let hip = 0
    for (const { thigh, shin, bounds } of legs) {
      const pitch = thigh.rotation.x + shin.rotation.x
      const kneeY = thigh.position.y + shin.position.y * Math.cos(thigh.rotation.x)
      const edge = pitch >= 0 ? bounds.max.z : bounds.min.z
      hip = Math.max(hip, -kneeY - bounds.min.y * Math.cos(pitch) + edge * Math.sin(pitch))
    }
    body.position.y = hip
    for(const {s,upper} of arms){
      if(s>0 && umbrella) {
        upper.rotation.x=.08
      } else if(s>0 && luggage?.visible) {
        upper.rotation.x=.53
      } else {
        upper.rotation.x=.107+s*swing*.31+.025*Math.sin(time*1.62)
      }
    }
  }
  pose(0, 0)
  return { root, pose, luggage, dispose() { root.traverse(o => o.geometry?.dispose()); material.dispose() } }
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
    pose(range ? Math.min(1, Math.abs(speed) * 1.12) : 0, t * 5.9 + x, t + x)
  }
  root.tick(0, 0)
  return root
}
