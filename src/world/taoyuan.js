import * as T from 'three'
import { sign } from './landmarks.js'

const navy=0x122840, graphite=0x3c4956, alloy=0x9dabb8, ivory=0xebe5d9
const steel=0x677381, brass=0xdfac58, mint=0x73dfc9
const sides=[-1,1]

// A pair of batches for each local frame. Fixtures stay in the owning zone,
// separate from live status boards, the moving belt and interactive meshes.
function fixtures(group) {
  const part=new T.Object3D(), rows=[[],[]]
  function panel(color,x,y,z,w,h,d,angle=0,lit=false) {
    part.position.set(x,y,z)
    part.rotation.z=angle
    part.scale.set(w,h,d)
    part.updateMatrix()
    rows[Number(lit)].push([part.matrix.clone(),new T.Color(color)])
  }
  function light(c,x,y,z,w,h,d) { panel(c,x,y,z,w,h,d,0,true) }
  function beam(c,x,y,x2,y2,z,width,depth) {
    panel(c,(x+x2)/2,(y+y2)/2,z,Math.hypot(x2-x,y2-y),width,depth,Math.atan2(y2-y,x2-x))
  }
  function finish() {
    const geo=new T.BoxGeometry()
    rows.forEach((row,n)=>{
      if(!row.length) return
      const material=n?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.63})
      const batch=new T.InstancedMesh(geo,material,row.length)
      batch.name=n?'照明與螢幕':'航廈構件'
      row.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix); batch.setColorAt(i,color)})
      group.add(batch)
    })
  }
  return {panel,beam,light,finish}
}

export function departureHall(group) {
  const {panel,beam,light,finish}=fixtures(group)
  // Exterior canopy, glass entrance transoms and edge lighting.
  for(let x=-12;x<=12;x++) {
    panel(alloy,x,5,4.48,.083,.12,6.82)
    if(x%3===0) light(0xfff8df,x,4.95,4.7,.15,.045,4.3)
  }
  for(const s of sides) {
    for(const h of [.25,1.06,3.2,4.95]) panel(graphite,s*8.05,h,1,11.9,.08,.28)
    for(let i=0;i<24;i++) light(0xcbdde2,s*(2.42+.48*i),1.53,1.13,.27,.058,.013)
    for(const x of [5.5,11]) {
      panel(steel,s*x,.27,6.6,.41,.54,.41)
      for(const d of sides) beam(alloy,s*x,3.4,s*x+d*1.43,5.07,6.6,.15,.21)
    }
  }
  panel(steel,0,6.65,.98,28,3.32,.25)
  for(let i=0;i<6;i++) panel(graphite,0,5.14+i*.21,1.14,28,.045,.1)

  // A shallow catenary carried on inclined supports. No new floor obstacles.
  const height=x=>5.74+2.65*(Math.cosh(x/12)-1)
  for(let z=-1;z>=-29;z-=4) {
    for(let x=-13;x<13;x++) beam(ivory,x,height(x),x+1,height(x+1),z,.22,.27)
    for(const s of sides) {
      beam(0xb6bdc5,s*13.77,2.76,s*11.73,height(11.73),z,.46,.46)
      beam(alloy,s*13.55,3.42,s*13.33,height(13.33),z,.23,.38)
    }
  }
  for(let i=-21;i<=21;i++) {
    const x=i*.6
    panel(i%2?0xaba69e:0xd1cdc6,x,height(x)+.21,-15,.47,.11,31,.022*x)
    if(i%6===0) light(0xfff4d8,x,5.52,-14,.09,.052,29)
  }
  for(let i=-11;i<=11;i++) panel(0x7a8087,i*1.2,.002,-15,.016,.003,31)
  for(let i=0;i<27;i++) panel(0x7a8087,0,.002,1-i*1.2,27.8,.003,.016)
  for(const s of sides) {
    // Check-in islands sit above the original baggage belts.
    const x=s*7
    panel(graphite,x,4.47,-13.1,6.14,.22,2.64)
    panel(ivory,x,4.32,-13.1,6,.12,2.54)
    for(const dx of [-2.25,2.25]) {
      panel(steel,x+dx,3.8,-13.83,.1,1.32,.1)
      panel(steel,x+dx,5.32,-13.83,.065,1.54,.065)
    }
    light(0xffefc2,x,4.23,-12.22,5.86,.055,.28)
    for(let i=-1;i<=1;i++) {
      const cx=x+i*1.8
      panel(navy,cx,3.75,-12.3,1.73,.82,.11)
      light(s===-1?0x165f98:0x354680,cx,3.75,-12.23,1.63,.74,.02)
      for(let k=0;k<4;k++) light(k?0xc6dceb:brass,cx-.15,3.99-.15*k,-12.21,1.11-k*.09,.042,.009)
      light(mint,cx+.63,3.5,-12.21,.19,.053,.01)
    }
    for(let i=0;i<8;i++) {
      const z=-1.5-3.8*i
      panel(graphite,s*13.79,1.67,z,.14,3.28,3.76)
      panel(0x65879b,s*13.68,1.78,z,.065,2.85,3.56)
      panel(steel,s*13.61,1.09,z,.11,.08,3.63)
    }
    // Security preparation trays and X-ray tunnel trim inside the belt bounds.
    const u=s*2.42
    for(let i=0;i<3;i++) {
      panel(0x54849d,u,1.29+i*.056,-22.4,1.03,.048,.65)
      panel(alloy,u,1.316+i*.056,-22.11,.94,.018,.05)
    }
    for(const d of sides) panel(alloy,u+d*.91,1.83,-22.936,.2,1.19,.13)
    light(mint,u,2.35,-22.856,.48,.065,.012)
    panel(steel,s*8.84,2.14,-22.8,10.16,4.28,.1)
    for(let i=0;i<10;i++) panel(0x94a9b9,s*(4.26+i*1.017),2.13,-22.71,.98,4.12,.09)
    panel(navy,s*8.84,3.46,-22.61,10.12,.29,.08)
    light(brass,s*8.84,3.26,-22.56,10.1,.04,.03)
  }
  compactPanels(group)
  finish()
}

// Called once, after the Day 1 flight zone has been assembled.
// Work exclusively in this particular flight's local frame.
export function gateLounge(day) {
  const flight=day?.getObjectByName('zone-d1_tpe_flight')?.getObjectByName('flight-boarding-complex')
  if(!flight) return
  const {panel,light,finish}=fixtures(flight)
  for(let i=0;i<23;i++) panel(alloy,-7.15+i*.65,4.125,2,.08,.1,8.02)
  for(let i=-9;i<=9;i++) panel(0x586c86,i*.8,.023,2,.022,.004,8)
  for(const s of sides) {
    for(let i=0;i<=4;i++) panel(graphite,s*(1.72+i*1.42),2.09,-1.82,.11,4.18,.09)
    for(const y of [.32,1.21,2.79]) panel(alloy,s*4.63,y,-1.77,5.92,.084,.11)
    for(const z of [1.2,3.6]) {
      panel(steel,s*4.6,.31,z,3.2,.11,.12)
      for(let i=0;i<4;i++) {
        const x=s*(3.4+i*.8)
        panel(i===1?0x29777f:0x2d5071,x,.77,z+.155,.75,.59,.082)
        panel(alloy,x,.18,z,.09,.36,.4)
        panel(alloy,x+s*.36,.64,z,.045,.07,.5)
      }
    }
    panel(navy,s*1.64,1.41,-1.84,.12,2.82,.25)
    light(0xb8f9f6,s*1.64,1.52,-1.7,.04,2.48,.03)
    for(let j=0;j<6;j++) {
      const z=-2.5-j*2
      panel(steel,s*1.59,1.49,z,.06,2.88,.1)
      if(s===1) panel(ivory,0,2.72,z,3.15,.05,.06)
    }
    for(let i=0;i<8;i++) {
      const z=-15.2-i*1.75
      panel(alloy,s*1.26,2.51,z,.09,.51,1.72,s*.19)
      panel(0xdce4ea,s*1.21,2.51,z,.07,.46,1.67,s*.19)
      panel(steel,s*1.16,2.41,z,.08,.038,.29,s*.19)
      light(0xffefcb,s*.91,2.878,z,.13,.045,1.68)
    }
    // Apron visible between the glass mullions.
    panel(0x808b92,s*11,-.045,-8.4,17,.07,17)
    for(let j=0;j<12;j++) panel(brass,s*(2.6+j*.64),.03,-5,.35,.012,.095)
    panel(graphite,s*1.64,1.15,-13,.38,2.3,.55)
  }
  // Turn the solid visual collar into a lintel above the existing open aisle.
  const collar=flight.children.find(o=>o.geometry?.type==='BoxGeometry' &&
    o.position.z===-13 && o.scale.x===3.6 && o.scale.y===3.2)
  if(collar) {
    collar.position.y=2.72
    collar.scale.y=.86
  }
  for(const x of [-3.16,-1.84]) panel(alloy,x,.57,-.71,.06,1.14,.06)
  panel(ivory,-2.5,1.15,-1.1,1.58,.08,.82)
  panel(navy,-2.5,.6,-.68,1.21,.47,.064)
  sign(flight,'登機 BOARDING',-2.5,.6,-.64,1.17,.34,navy,ivory)
  compactPanels(flight)
  finish()
}

// Batch only simple, solid panels in one frame. Text, lamps, chrome,
// dynamic displays and child groups retain their original identities.
export function compactPanels(root) {
  const items=root.children.filter(o=>o.geometry?.type==='BoxGeometry' && !o.name &&
    !o.isInstancedMesh && !o.tick && o.material.isMeshStandardMaterial &&
    !o.material.transparent && !o.material.map && !o.material.emissive.getHex())
  if(items.length<3) return
  const batch=new T.InstancedMesh(items[0].geometry,new T.MeshStandardMaterial(),items.length)
  batch.name='航廈面板'
  items.forEach((m,i)=>{
    m.updateMatrix()
    batch.setMatrixAt(i,m.matrix)
    batch.setColorAt(i,m.material.color)
    m.removeFromParent()
  })
  root.add(batch)
}

export function borderHall(group) {
  const {panel,light,finish}=fixtures(group)
  for(let i=0;i<41;i++) {
    const z=7.4-1.2*i
    panel(0xa5a69f,0,.002,z,25.75,.003,.018)
    panel(0x78838a,0,5.274,z,25.78,.05,.038)
  }
  for(let i=-10;i<=10;i++) {
    panel(0xa5a69f,i*1.2,.002,-17,.018,.003,50)
    panel(0xc2c2bf,i*1.2,5.27,-17,.045,.05,50)
  }
  for(const s of sides) {
    panel(0xc3b292,s*12.74,1.78,-17,.11,3.56,49.7)
    for(let i=0;i<31;i++) panel(0x988367,s*12.66,1.78,7.2-i*1.6,.044,3.56,.04)
    panel(graphite,s*12.64,.22,-17,.08,.44,49.8)
    panel(graphite,s*12.65,3.72,-17,.14,.32,49.8)
    light(0xfff1cf,s*12.59,3.93,-17,.09,.075,49.8)
    for(const z of [2.54,-12.91]) {
      panel(graphite,s*3.44,4.98,z,.072,.72,.074)
    }
    // Immigration counter fascias and overhead lane indicators.
    for(const x of [3,6.2,9.4]) {
      panel(steel,s*x,3.11,-10.5,2.98,.17,2.48)
      panel(0x24615e,s*x,2.86,-9.25,2.97,.43,.11)
      light(mint,s*x,2.92,-9.18,.37,.055,.035)
      for(const u of [-1,1]) {
        panel(alloy,s*x+u*.71,2.05,-11.24,.064,1.97,.09)
        panel(steel,s*x+u*1.23,4.18,-10.5,.063,2.18,.063)
        panel(0xbfd5e2,s*x+u*.58,.58,-9.54,.16,.89,.044)
      }
      panel(0x233341,s*x,1.42,-10.56,.6,.43,.12)
      panel(steel,s*x,1.24,-10.56,.07,.28,.07)
      panel(navy,s*x,1.17,-9.55,.49,.045,.23)
    }
    // Customs lane casing within the fixed counter footprint.
    for(let i=0;i<6;i++) {
      panel(0x96a9b6,s*(3.84+i*1.65),2.61,-34.82,1.62,5.2,.09)
    }
    panel(0x126460,s*7.94,3.01,-34.73,9.86,.75,.09)
    panel(navy,s*2.16,.53,-33.87,1.32,.71,.086)
    panel(graphite,s*2.18,1.28,-34.46,.74,.42,.13)
    light(0x52b5b0,s*2.18,1.28,-34.38,.64,.34,.04)
  }
  for(const x of [-7.6,-5.4,-3.2,1.9,4.1,6.3,8.5]) {
    panel(0x4c6575,x,1.071,-4.78,.82,.09,.25)
    panel(0x101d2c,x,1.127,-4.77,.52,.034,.18)
    light(mint,x,1.145,-4.73,.32,.01,.044)
    panel(steel,x,1.77,-5.12,.21,.58,.06)
    panel(graphite,x,2.04,-5.13,.39,.21,.11)
    light(mint,x,1.9,-5.06,.27,.04,.028)
  }
  sign(group,'共同キオスク　KIOSK',-5.4,3.39,-4.88,5.18,.62,0x154853,ivory)
  sign(group,'旅券・QRコード　PASSPORT',5.18,3.39,-4.88,5.95,.62,0x154853,ivory)
  for(const x of [-7.62,-3.18,2.65,7.71]) panel(steel,x,4.48,-4.91,.055,1.64,.07)
  compactPanels(group)
  finish()
}
