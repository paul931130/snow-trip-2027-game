import * as T from 'three'
import { box, ball, rod, surface, glow, disposeTree, softMap, withSurfaces } from './materials.js'
import { place, sign, beacon, snowfall } from './landmarks.js'
import { hotel } from './shops.js'
import { ambientPerson } from './npcs.js'
export { createRideVignette } from './rideVignette.js'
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
    if (!['BoxGeometry','CylinderGeometry','SphereGeometry'].includes(g.type)) continue
    const key = g.type + JSON.stringify(g.parameters) + (m.map || !m.isMeshStandardMaterial ? m.uuid :
      [m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity,m.metalness,m.roughness].join('/'))
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(child)
  }
  for (const list of groups.values()) {
    if (list.length < 3) continue
    const instances = new T.InstancedMesh(list[0].geometry, list[0].material, list.length)
    list.forEach((mesh,i) => {
      mesh.updateMatrix()
      instances.setMatrixAt(i,mesh.matrix)
      mesh.removeFromParent()
    })
    root.add(instances)
  }
}

export function buildDayWorld(dayNumber, pendingConfig = {}) {
  return withSurfaces(()=>assemble(dayNumber,pendingConfig))
}

function assemble(dayNumber,pendingConfig) {
  const build = [null,day1,day2,day3,day4,day5,day6,day7][dayNumber]
  if (!Number.isInteger(dayNumber) || !build) throw new RangeError('Expected day 1–7')
  const end = [0,48,62,74,59,66,43,32][dayNumber]
  const snowy = dayNumber >= 2 && dayNumber <= 4
  const night = dayNumber <= 2
  const group = new T.Group(), colliders = [], interactables = [], redraw = [], ticks = []
  const bounds = {minX:-12,maxX:12,minZ:-end,maxZ:6}
  const pending = {}
  const sky = {
    background:[0,0x172243,0x384469,0xbad9ef,0xc6def2,0xb8d4e2,0xffdcc2,0x91caee][dayNumber],
    fogColor: night ? 0x475178 : 0xdce9f4, fogNear: snowy ? 16 : 26, fogFar: snowy ? 69 : 85
  }
  const world = {
    day:dayNumber,group,sky,bounds,colliders,interactables,
    spawn:{position:[0,0,4],yaw:0},getGroundHeight:()=>0,
    updatePending(patch) {
      Object.assign(pending,patch)
      for (const fn of redraw) fn(pending)
    },
    update(dt,elapsed,state={}) {
      for (const tick of ticks) tick(dt,elapsed,state)
    },
    dispose() {
      ticks.length = redraw.length = 0
      group.removeFromParent()
      disposeTree(group)
    }
  }
  function solid(x,z,w,d,label) {
    const c = {minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,label}
    colliders.push(c)
    return c
  }
  const shade = new T.MeshBasicMaterial({map:softMap(),color:0x182334,transparent:true,opacity:.44,depthWrite:false})
  function put(mesh,x,z,w=0,d=0,yaw=0,y=0) {
    if (w && d) {
      solid(x,z,w,d,mesh.name)
      const shadow = new T.Mesh(new T.PlaneGeometry(w*1.65,d*1.65),shade)
      shadow.rotation.x=-Math.PI/2
      place(group,shadow,x,y+.016,z)
    }
    return place(group,mesh,x,y,z,yaw)
  }
  function mark(id,label,kind,mesh,x,z,sublabel='') {
    const y = world.getGroundHeight(x,z)
    const ring = put(beacon(),x,z,0,0,0,y)
    interactables.push({id,label,kind,mesh,position:[x,y+1.1,z],radius:3,sublabel,
      setVisualState(patch) {
        mesh.setVisualState?.(patch)
        ring.setVisualState(patch)
      }
    })
  }
  function side(mesh,x,z,width,depth) {
    return put(mesh,x,z,depth,width,-Math.sign(x)*Math.PI/2)
  }
  function lodging(key,fallback,x,z) {
    const facade = side(hotel(fallback),x,z,7,4)
    redraw.push(p=>{
      const value = p[key]
      facade.setText((typeof value==='string'?value:value?.name)?.trim() || fallback)
    })
    return facade
  }
  function banner(text,z,w=6,y=4.1,bg=0x123454) {
    const board = sign(group,text,0,y,z,w,.89,bg)
    for (const s of [-1,1]) {
      rod(group,0x34445a,[s*11.7,0,z-.18],[s*11.7,y+.6,z-.18],.1)
      solid(s*11.7,z-.18,.27,.27,'柱')
    }
    box(group,0x3c5261,0,y+.53,z-.18,23.5,.16,.2)
    return board
  }
  function paving(x,z,w,d,type='tenji') {
    box(group,surface(type,w/.64,d/.64),x,.006,z,w,.012,d)
  }
  const key = new T.DirectionalLight(night?0xffddba:0xffeed6,night?1.35:2.05)
  key.position.set(-12,19,9)
  group.add(key,new T.HemisphereLight(night?0xb5cfff:0xeaf6ff,night?0x75657a:0xb8a6a1,night?1.45:1.86))
  const floor = surface(snowy?'cobbles':'terrazzo',9,(end+10)/3)
  box(group,floor,0,-.16,(6-end)/2,30,.32,end+12)
  if (snowy) {
    put(snowfall(32,end+12),0,(6-end)/2)
    const snow = surface('snow')
    for (const s of [-1,1]) {
      for(let i=0;i<end/4+4;i++) {
        const z = 9-4*i
        ball(group,snow,16*s,0,z,3.7,1.2+.6*Math.sin(i),4)
        const h=5+2*Math.sin(37*i+s)
        for(let j=0;j<3;j++) {
          const cone = new T.ConeGeometry(2-j*.4,h*.56,9)
          place(group,new T.Mesh(cone,new T.MeshStandardMaterial({color:0x234c4f})),s*15,h*(.32+.2*j),z)
          place(group,new T.Mesh(cone,snow),s*15,h*(.37+.2*j),z)
        }
        ball(group,snow,32*s,-6,z,13,15+5*Math.cos(i),8)
      }
    }
  } else if (dayNumber!==7) {
    const lamps = glow(0xfff2ce)
    for (const s of [-1,1]) for(let z=6;z>-end-5;z-=6) {
      const height = dayNumber===1?12+6*Math.sin(z):7
      box(group,0x293953,s*14,height/2,z,2,height,6)
      for(let y=1;y<height;y+=2) for(let i=-2;i<=2;i+=2)
        box(group,(y+i+z)%3?lamps:0x54718a,s*12.97,y,z+i,.08,1.16,1.55)
      if(dayNumber!==1 || z<-21) {
        if(s===1) box(group,0x8494a4,0,6.8,z,26,.35,6)
        box(group,lamps,s*5,6.57,z,.29,.12,5.8)
      }
    }
  }
  // Terminate sight lines beyond both ends of the walkable strip.
  for (const z of [10,-end-5]) {
    if (snowy) {
      for(let x=-20;x<=20;x+=5)
        ball(group,surface('snow'),x,-4,z+(z>0?10:-10),9,11+5*Math.cos(x),9)
    } else {
      for(let i=-6;i<=6;i++) {
        box(group,0x45647c,i*2,3.2,z,1.94,6.4,.12)
        box(group,0xa3b3b9,i*2+1,3.2,z,.09,6.4,.18)
      }
      for(const y of [1,3,5]) box(group,0xa3b3b9,0,y,z,26,.1,.2)
    }
  }
  function npc(role,x,z,range=0) {
    put(ambientPerson(role,x,z,range),x,z)
  }
  build({world,group,solid,put,mark,side,lodging,banner,paving,redraw,ticks,npc})
  world.updatePending(pendingConfig)
  group.traverse(o=>{
    if(o.tick) ticks.push(o.tick.bind(o))
    if(o.isGroup) batch(o)
  })
  return world
}
