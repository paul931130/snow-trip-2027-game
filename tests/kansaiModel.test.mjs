import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat, readdir } from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { buildDayWorld } from '../src/world/index.js'
import { dressKansai } from '../src/world/kansaiModel.js'
import { kansaiGround } from '../src/world/kansai.js'

const folder = new URL('../src/assets/kansai/', import.meta.url)
const file = await readFile(new URL('kansai.glb', folder))
const gltf = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
const model = dressKansai(gltf.scene, {}, gltf.parser.json.extras)
model.updateMatrixWorld(true)
const solid = []
model.traverse(o => { if (o.isMesh && !o.material.transparent && o.parent === model) { o.material.side = T.DoubleSide; solid.push(o) } })

test('Blender model stays small enough for phones', async () => {
  let draws = 0, triangles = 0, bytes = 0
  model.traverse(o => {
    if (!o.isMesh) return
    draws++
    triangles += o.geometry.index.count / 3
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), o.name)
  })
  assert.ok(draws <= 36, `${draws} 次繪製`)
  assert.ok(triangles < 180000, `${triangles} 個三角形（含倒影）`)
  for (const name of await readdir(folder)) bytes += (await stat(new URL(name, folder))).size
  assert.ok(bytes < 6 * 1024 * 1024, `${bytes} bytes`)
})

test('nothing in the model blocks the walking route', () => {
  const route = [[7, 5.6], [7, 0], [16.3, -4], [16.3, -10.15], [3, -10.15], [0, -14], [0, -30], [1, -39.4], [4, -58.3]]
  const ray = new T.Raycaster()
  for (let i = 1; i < route.length; i++) {
    const [ax, az] = route[i - 1], [bx, bz] = route[i], steps = Math.ceil(Math.hypot(bx - ax, bz - az) / .5)
    for (let s = 0; s < steps; s++) {
      const [p, q] = [s, s + 1].map(k => new T.Vector3(ax + (bx - ax) * k / steps, 0, az + (bz - az) * k / steps))
      p.y = kansaiGround(p.x, p.z)
      q.y = kansaiGround(q.x, q.z)
      for (const h of [.4, 1.1, 1.7]) {
        const from = p.clone().setY(p.y + h), way = q.clone().setY(q.y + h).sub(from)
        ray.set(from, way.clone().normalize())
        ray.far = way.length()
        const hit = ray.intersectObjects(solid, false)[0]
        assert.ok(!hit, `${hit?.object.name} 擋在 ${hit?.point.toArray().map(v => v.toFixed(2))}`)
      }
    }
  }
})

test('floors sit at walking height under the whole route', () => {
  const ray = new T.Raycaster(), floors = []
  model.traverse(o => { if (o.isMesh && /floor|paint|tactile/.test(o.name)) { o.material.side = T.DoubleSide; floors.push(o) } })
  for (const [x, z] of [[7, 5], [7, 0], [16.3, -4], [10, -10.15], [7, -10.15], [2, -10.4], [0.6, -20], [1, -39], [4, -58.3]]) {
    const y = kansaiGround(x, z)
    ray.set(new T.Vector3(x, y + 1, z), new T.Vector3(0, -1, 0))
    const hit = ray.intersectObjects(floors, false)[0]
    assert.ok(hit && Math.abs(hit.point.y - y) < .13, `${x},${z}：地面 ${y}，模型 ${hit?.point.y}`)
  }
})

test('see-through floors draw before the marker rings and foot shadows', () => {
  const floors = model.children.filter(o => o.isMesh && /floor[LS]$/.test(o.name))
  assert.equal(floors.length, 2)
  for (const o of floors) assert.ok(o.material.transparent && o.renderOrder < 0)
})

test('without a browser the stand-in scene stays, with gates and passengers in place', () => {
  const w = buildDayWorld(1)
  const zone = w.group.getObjectByName('zone-d1_kix_arrival')
  assert.ok(zone.getObjectByName('kansai-stand-in').children.length > 50)
  assert.ok(zone.getObjectByName('foot-shadows').count > 30)
  for (const id of ['d1_wrong_train_trap', 'd1_haruka_board']) {
    const item = w.interactables.find(i => i.id === id)
    // 互動點不能掛在會被換掉的場景裡
    for (let o = item.mesh; o; o = o.parent) assert.notEqual(o.name, 'kansai-stand-in')
  }
  w.dispose()
})
