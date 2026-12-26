// Day 4 攝影：把鏡頭暫時移到取景點，用真的 3D 場景拍三種構圖，再把鏡頭還原。
// 全部在同一個同步流程內完成，玩家畫面不會閃動。
import { createCompanion } from '../world/index.js'

const SHOTS = {
  both_yukitsuri: { eye: [0, 1.5, -48.4], look: [0, 2.35, -56], fov: 64, light: 1.05 },
  too_close: { eye: [.1, 1.42, -51.8], look: [.1, 1.32, -53.3], fov: 44, light: 1.05 },
  backlit: { eye: [0, 1.5, -48.4], look: [0, 2.35, -56], fov: 64, light: .22 }
}
const COUPLE_Z = -53.2 // 結冰池塘北岸，唐崎松前方

export function shootPhotos(controller, companion) {
  const { camera, renderer, scene } = controller
  const kept = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), fov: camera.fov, light: renderer.toneMappingExposure }
  const mate = { position: companion.group.position.clone(), rotation: companion.group.rotation.y }
  const you = createCompanion({ wearingKimono: true })
  const photos = {}
  try {
    you.group.position.set(-.48, 0, COUPLE_Z)
    you.group.rotation.y = .16
    companion.group.position.set(.48, 0, COUPLE_Z)
    companion.group.rotation.y = -.16
    scene.add(you.group)
    for (const [name, shot] of Object.entries(SHOTS)) {
      camera.position.set(...shot.eye)
      camera.lookAt(...shot.look)
      camera.fov = shot.fov
      camera.updateProjectionMatrix()
      renderer.toneMappingExposure = shot.light
      photos[name] = controller.capture({ width: 960 })
    }
  } finally {
    you.dispose()
    companion.group.position.copy(mate.position)
    companion.group.rotation.y = mate.rotation
    camera.position.copy(kept.position)
    camera.quaternion.copy(kept.quaternion)
    camera.fov = kept.fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    renderer.toneMappingExposure = kept.light
    renderer.render(scene, camera)
  }
  return photos
}
