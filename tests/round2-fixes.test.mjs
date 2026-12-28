import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Matrix4, Ray, Vector3 } from 'three'
import { buildDayWorld } from '../src/world/index.js'
import { EYE_HEIGHT, isFree, PLAYER_RADIUS as R } from '../src/game/controller.js'
import { createFigure } from '../src/world/people.js'

test('Osaka floor faces with overlapping footprints have at least 4 mm clearance', t => {
  const [world] = scene(t,6,'d6_osaka')
  const faces = []
  world.group.traverseVisible(mesh => {
    // Interaction rings are concentric annuli, not rectangular floor faces.
    if (!mesh.isMesh || !['BoxGeometry', 'PlaneGeometry'].includes(mesh.geometry.type)) return
    const parts = mesh.isInstancedMesh ? boxes(mesh) : [new Box3().setFromObject(mesh)]
    for (const part of parts) checkFloor(part, mesh.name)
  })
  function checkFloor({ min, max }, name) {
    if (max.y > .05 || max.y - min.y > .05) return
    for (const y of max.y - min.y < 1e-6 ? [max.y] : [min.y, max.y]) {
      for (const other of faces) {
        if (min.x >= other.max.x || max.x <= other.min.x ||
            min.z >= other.max.z || max.z <= other.min.z) continue
        assert.ok(Math.abs(y - other.y) >= .004 - 1e-6,
          `overlapping floors at y=${y} and ${other.y} near x=${Math.max(min.x, other.min.x)}, z=${Math.max(min.z, other.min.z)}`)
      }
      faces.push({ min, max, y, name })
    }
  }
  assert.equal(faces.filter(f => f.name === '地面鋪材').length, 2)
  assert.equal(faces.filter(f => f.name === '倒影底色').length, 1)
  assert.ok(faces.some(f => f.min.x > .7 && f.max.x < 1.3 && f.max.z - f.min.z >= 13))
  assert.ok(faces.some(f => Math.abs(f.y - .016) < 1e-6 && f.min.x < 1 && f.max.x > 1 && f.min.z < -7.5 && f.max.z > -7.5))
  assert.ok(isFree(world, 1, -5))
})

function scene(t, day, id) {
  const world = buildDayWorld(day)
  t.after(() => world.dispose())
  world.setZone(id)
  world.group.updateMatrixWorld(true)
  return [world, world.group.getObjectByName('zone-' + id)]
}

// An InstancedMesh's combined AABB fills empty gaps between pieces.
function* boxes(mesh) {
  const matrix = new Matrix4()
  mesh.geometry.computeBoundingBox()
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, matrix)
    yield mesh.geometry.boundingBox.clone().applyMatrix4(matrix.premultiply(mesh.matrixWorld))
  }
}

test('all eight rotated Shirakawa houses keep low eaves inside their original lots', t => {
  const [world, g] = scene(t, 3, 'd3_shirakawago')
  const houses = g.children.filter(o => o.name === '合掌造')
  assert.equal(houses.length, 8)
  for (const house of houses) {
    const { x, z } = house.getWorldPosition(new Vector3())
    const lot = world.colliders.find(c => c.minX === x-3.5 && c.maxX === x+3.5 && c.minZ === z-3.5 && c.maxZ === z+3.5)
    assert.ok(lot)
    const envelope = new Box3().setFromObject(house)
    assert.ok(envelope.min.x >= lot.minX && envelope.max.x <= lot.maxX)
    assert.ok(envelope.min.z >= lot.minZ && envelope.max.z <= lot.maxZ)
    let low = 0
    for (const mesh of house.children.filter(m => m.isInstancedMesh)) for (const { min, max } of boxes(mesh)) {
      if (min.y > 2.15 || max.y < 1) continue
      assert.ok(min.x >= lot.minX && max.x <= lot.maxX && min.z >= lot.minZ && max.z <= lot.maxZ, house.position.toArray().join())
      assert.ok(!isFree(world, min.x, max.z))
      low++
    }
    assert.ok(low > 30)
  }
})

test('Hida ridge triangles and forest clear the perimeter, snowbanks stay behind fence collision', t => {
  const [world, g] = scene(t, 2, 'd2_hidanosato')
  const b = world.bounds
  function outside({min,max}) {
    assert.ok(max.x < b.minX-R || min.x > b.maxX+R || max.z < b.minZ-R || min.z > b.maxZ+R, JSON.stringify({min,max}))
    assert.ok(!isFree(world,min.x,min.z))
  }
  const hill = g.getObjectByName('松倉山夜影')
  const { index, attributes } = hill.geometry
  for (let i=0; i<index.count; i+=3) {
    outside(new Box3().setFromPoints([0,1,2].map(k =>
      new Vector3().fromBufferAttribute(attributes.position,index.getX(i+k)).applyMatrix4(hill.matrixWorld))))
  }
  for (const box of boxes(g.getObjectByName('夜間杉林'))) outside(box)
  const banks = [...boxes(g.getObjectByName('飛驒・round'))].filter(box => box.min.y < .1 && box.max.z < -28)
  assert.equal(banks.length,64)
  for (const {min,max} of banks) {
    assert.ok(world.colliders.some(c => min.x >= c.minX && max.x <= c.maxX && min.z >= c.minZ && max.z <= c.maxZ))
  }
})

test('Kenrokuen foliage clears the entire eye plane and both sight lines', t => {
  const [world,g] = scene(t,4,'d4_kanazawa')
  const foliage = g.getObjectsByProperty('name','松葉與積雪')
  assert.deepEqual(foliage.map(m => m.parent.position.x).sort((a,b)=>a-b),[-9,0,9])
  for (const mesh of foliage) {
    const canopy = new Box3().setFromObject(mesh)
    assert.ok(canopy.min.y > 2.15)
    for (let x=canopy.min.x; x<=canopy.max.x; x+=.2) for (let z=canopy.min.z; z<=canopy.max.z; z+=.2)
      if (isFree(world,x,z)) assert.ok(canopy.min.y > world.getGroundHeight(x,z)+EYE_HEIGHT+R)
    for (const id of ['d4_kenrokuen_yukitsuri','d4_photo_spot']) {
      const [x,,z] = world.interactables.find(p => p.id === id).position
      assert.ok(isFree(world,x,z))
      const eye = new Vector3(x,world.getGroundHeight(x,z)+EYE_HEIGHT,z)
      const direction = new Vector3(0, EYE_HEIGHT, -56).sub(eye).normalize()
      assert.ok(!new Ray(eye,direction).intersectsBox(canopy.clone().expandByScalar(R)))
    }
  }
})

test('west Ogimachi tree cards stay outside the walkable edge', t => {
  const [world,g] = scene(t,3,'d3_shirakawago')
  for (const name of ['荻町杉木','積雪枯木']) {
    let count = 0
    for (const {min,max} of boxes(g.getObjectByName(name))) {
      if (min.z > world.bounds.maxZ || max.z < world.bounds.minZ || min.x >= 0) continue
      assert.ok(max.x <= world.bounds.minX)
      assert.ok(!isFree(world,max.x,max.z))
      count++
    }
    assert.ok(count > 0)
  }
})

test('Tsuruga glazing and end walls clear both the body and near plane', t => {
  const [world,g] = scene(t,5,'d5_tsuruga')
  const b = world.bounds
  const walls = [...boxes(g.getObjectByName('敦賀轉乘大廳構件')), ...boxes(g.getObjectByName('敦賀轉乘大廳燈光'))]
    .filter(({min,max}) => min.y <= EYE_HEIGHT && max.y >= EYE_HEIGHT && (max.x-min.x >= 29 || max.z-min.z >= 39 || min.x > b.maxX-.1))
  assert.ok(walls.length >= 14)
  for (const {min,max} of walls) {
    assert.ok(max.z <= b.minZ || min.z >= b.maxZ || max.x <= b.minX || min.x >= b.maxX)
    assert.ok(!isFree(world,(min.x+max.x)/2,(min.z+max.z)/2))
  }
  const panel = g.getObjectByName('敦賀導引牌')
  const end = new Box3().setFromObject(panel).min.z
  assert.ok(end <= b.minZ)
  for (const [x,z] of [[g.position.x,b.minZ+R], [g.position.x,b.maxZ-R],
    [b.minX+R,-6], [b.maxX-R,-6]]) {
    assert.ok(isFree(world,x,z))
    const eye = new Vector3(x,EYE_HEIGHT,z)
    for (const box of walls) assert.ok(box.distanceToPoint(eye) >= Math.max(R,.08)-1e-6)
  }
})

test('shoe soles rest at grade and stay above ground across 24 phases per stride', t => {
  const figure = createFigure()
  t.after(figure.dispose)
  for (let i=0; i<=20; i++) for (let j=0; j<24; j++) {
    figure.pose(i/20,j*Math.PI/12,j/24)
    const y = new Box3().setFromObject(figure.root).min.y
    assert.ok(y >= -.005, JSON.stringify({i,j,y}))
    if (!i) {
      const sole = new Box3().setFromObject(figure.root,true).min.y
      assert.ok(sole >= -.004 && sole <= .015)
    }
  }
})
