import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Blender 做的關西機場場景。重做方式見 tools/kansai/README.md。
 *
 * 光影事先烘好：大片牆地用光影貼圖，小物件用頂點色，所以這一區不需要即時光源和陰影。
 * 拋光地板的倒影是把同一份模型上下翻過來，放在半透明的地板底下。
 */
const FILES = {
  model: new URL('../assets/kansai/kansai.glb', import.meta.url).href,
  signs: new URL('../assets/kansai/signs.webp', import.meta.url).href,
  clay: new URL('../assets/kansai/clay.webp', import.meta.url).href,
  floorL: new URL('../assets/kansai/floorL.webp', import.meta.url).href,
  floorS: new URL('../assets/kansai/floorS.webp', import.meta.url).href,
  panel: new URL('../assets/kansai/panel.webp', import.meta.url).href,
  ribs: new URL('../assets/kansai/ribs.webp', import.meta.url).href,
  flat: new URL('../assets/kansai/flat.webp', import.meta.url).href,
  tactile: new URL('../assets/kansai/tactile.webp', import.meta.url).href,
  'lobby-light': new URL('../assets/kansai/lobby-light.webp', import.meta.url).href,
  'station-light': new URL('../assets/kansai/station-light.webp', import.meta.url).href,
  'lobby-env': new URL('../assets/kansai/lobby-env.webp', import.meta.url).href,
  'station-env': new URL('../assets/kansai/station-env.webp', import.meta.url).href
}
const LEVEL = { lobby: 0, station: 5 }          // 各區拋光地板的高度
const MIRRORED = ['clay', 'panel', 'ribs', 'flat', 'paint', 'metal', 'atlas']
const FLOOR_OPACITY = .9

/** 依 mesh 名稱「區_種類」配材質。light 是兩張光影貼圖的亮度上限，gain 是頂點色的上限。 */
export function dressKansai(scene, textures, { light, gain }) {
  const root = new T.Group()
  root.name = 'kansai-model'
  const reflections = {}
  for (const region of Object.keys(LEVEL)) {
    const mirror = reflections[region] = new T.Group()
    mirror.name = `kansai-reflection-${region}`
    mirror.scale.y = -1
    mirror.position.y = 2 * LEVEL[region]
    root.add(mirror)
  }
  const vertexLit = extra => new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color().setScalar(gain), ...extra })
  for (const { name, geometry } of scene.children.filter(o => o.isMesh)) {
    const [region, kind] = name.split('_'), tile = kind.replace('-solid', '')
    let material
    if (kind === 'paint') material = vertexLit()
    else if (kind === 'atlas') material = vertexLit({ map: textures.signs })
    else if (kind === 'metal') {
      material = vertexLit({ envMap: textures[`${region}-env`], combine: T.MixOperation, reflectivity: .16 })
    } else if (kind === 'glass') {
      material = new T.MeshBasicMaterial({ color: 0x9fb6bd, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide })
    } else {
      const polished = kind.startsWith('floor') && !kind.endsWith('-solid')
      material = new T.MeshBasicMaterial({
        map: textures[tile], lightMap: textures[`${region}-light`], lightMapIntensity: light[region] * Math.PI,
        ...(polished && { transparent: true, opacity: FLOOR_OPACITY })
      })
    }
    const mesh = new T.Mesh(geometry, material)
    mesh.name = 'kansai-' + name
    // 地板要先畫，腳下的影子和互動光圈才會疊在上面；玻璃最後
    mesh.renderOrder = kind === 'glass' ? 1 : material.transparent ? -1 : 0
    root.add(mesh)
    if (MIRRORED.includes(kind)) reflections[region].add(new T.Mesh(geometry, material))
  }
  return root
}

export async function loadKansaiModel() {
  const loader = new T.TextureLoader(), textures = {}
  const [{ scene, parser }] = await Promise.all([
    new GLTFLoader().loadAsync(FILES.model),
    ...Object.entries(FILES).filter(([key]) => key !== 'model').map(async ([key, url]) => {
      const map = textures[key] = await loader.loadAsync(url)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      if (key.endsWith('-light')) { map.channel = 1; map.flipY = false; map.generateMipmaps = false; map.minFilter = T.LinearFilter }
      else if (key === 'signs') map.flipY = false
      else if (key.endsWith('-env')) map.mapping = T.EquirectangularReflectionMapping
      else map.wrapS = map.wrapT = T.RepeatWrapping
    })
  ])
  return dressKansai(scene, textures, parser.json.extras)
}
