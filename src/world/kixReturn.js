import * as T from 'three'
import { sign } from './landmarks.js'

const navy=0x172944, alloy=0x586677, silver=0x98a9bd, light=0xe8f3ff
const sides=[-1,1]

// Keep local transforms separate for the hall and the gate (260 m apart).
function fittings(group,name) {
  const geo=new T.BoxGeometry(), object=new T.Object3D(), rows=[[],[]]
  function slab(color,x,y,z,w,h,d,angle=0,lit=false) {
    object.position.set(x,y,z)
    object.scale.set(w,h,d)
    object.rotation.z=angle
    object.updateMatrix()
    rows[+lit].push([object.matrix.clone(),color])
  }
  function finish() {
    rows.forEach((row,i)=>{
      const material=i?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial()
      const mesh=new T.InstancedMesh(geo,material,row.length)
      mesh.name=name+(i?'燈光':'結構')
      row.forEach(([matrix,color],index)=>{
        mesh.setMatrixAt(index,matrix)
        mesh.setColorAt(index,new T.Color(color))
      })
      group.add(mesh)
    })
  }
  return {slab,finish}
}

export function departureHall(group) {
  const {slab,finish}=fittings(group,'國際出發大廳')
  // Two-tone polished floor, baggage queue edge and an apron threshold.
  for(let i=-8;i<=8;i++) slab(0x686f76,i*2,.003,-9,.016,.005,36)
  for(let i=-27;i<=8;i+=2) slab(0x686f76,0,.003,i,32,.005,.016)
  for(const s of sides) {
    slab(0x6e7984,s*3.3,.005,-5.18,.27,.006,7.61)
    slab(0x354759,s*3.48,.005,-5.18,.069,.006,7.61)
    slab(0x515e6a,s*2.43,.005,-8,.1,.005,2.1)
    // Raised portals and inspection strips fit the two security conveyors.
    const lane=s*2.3
    slab(0x687b8a,lane,1.32,-20.61,1.13,.21,.68)
    slab(0x91aabb,lane,1.45,-20.61,1.06,.04,.58)
    slab(0x0b4e54,lane,2.59,-21,2.42,.29,.41)
    slab(0x82e8cb,lane,2.58,-20.79,1.71,.044,.035,0,true)
    // Suspended counter islands: leave floor, belt barriers and kiosks intact.
    const x=s*10.6
    slab(0x384250,x,4.3,-10,8.3,.27,9)
    for(let i=-3;i<=3;i++) {
      slab(0xa99b86,x+i,4.125,-10,.91,.09,8.97)
      slab(light,x+i+.46,4.075,-10,.055,.055,8.8,0,true)
    }
    for(const dx of [-3.4,3.4]) {
      slab(alloy,x+dx,5.25,-6,.086,1.9,.086)
      slab(alloy,x+dx,5.25,-14,.086,1.9,.086)
    }
    slab(navy,x,5.19,-5.8,7.92,1.55,.31)
    slab(0xe3aa4d,x,4.47,-5.62,7.88,.065,.05,0,true)
    sign(group,s<0?'出発　DEPARTURES':'搭乗手続き　CHECK-IN',x,5.24,-5.62,7.58,1.14,0x12243b)
    for(let j=-2;j<=2;j++) {
      const u=x+j*1.49
      if(s<0 && j===2) continue
      slab(alloy,u,3.84,-6,.08,.59,.08)
      slab(0x101926,u,3.42,-6,1.29,.77,.11)
      slab(0x254775,u,3.43,-5.926,1.17,.65,.028)
      for(let k=0;k<4;k++) slab(k?0x90bfce:0xf5ca76,u-.15,3.61-k*.123,-5.9,.63,.045,.01,0,true)
    }
    // Curtain wall mullions, ventilation grilles and ceiling baffles.
    for(let i=0;i<18;i++) {
      slab(alloy,s*15.94,3.04,7-i*2,.12,6.08,.084)
      slab(0x364553,s*15.89,1.1,7-i*2,.14,.1,2)
    }
    for(let j=0;j<4;j++) slab(silver,s*15.8,5.14+j*.13,-9,.31,.06,36)
    for(const z of [-1.9,-6.1,-11.5,-16.5,-21.5]) {
      slab(alloy,s*4.78,6.95,z,.05,3.5,.05)
      slab(light,s*4.78,5.24,z,.22,.13,3.15,0,true)
    }
    for(let i=0;i<12;i++) slab(0xede8cb,s*(3+i),.04,-39,.38,.02,1.45)
  }
  // The flight board and counter share a support frame above the original desk.
  for(const x of [-2.31,2.31]) slab(navy,x,2.25,-8.78,.14,4.5,.14)
  // Desk plinth, metal baggage scale and the departure board's black fascia.
  slab(0x556576,-.12,.088,-7.02,4.72,.17,.06)
  slab(0x8c97a1,1.42,.19,-7.03,1.86,.078,.048)
  slab(0x131d2b,0,4.48,-8.93,7.7,2.18,.3)
  slab(0xeab645,0,3.46,-8.68,7.28,.074,.12,0,true)
  finish()
}

export function boardingLounge(group,flight) {
  const {slab,finish}=fittings(group,'回程候機室與夜航客艙')
  // The stock accordion collar is a solid visual slab across the open aisle.
  // Refit only this flight's copy as a lintel with two side jambs.
  const collar=flight.children.find(o=>o.geometry?.type==='BoxGeometry' &&
    o.position.z===-13 && o.scale.x===3.6 && o.scale.y===3.2)
  if(collar) {
    collar.position.y=2.75
    collar.scale.y=.8
    for(const s of sides) slab(0x232933,s*1.6,1.17,-13,.4,2.36,.55)
  }
  for(let j=0;j<38;j++) slab(j%3?0x967452:0x876448,-7.4+j*.4,.026,2,.396,.01,8)
  // Countertop, slatted timber front, document scanner and boarding status light.
  slab(0xb0b6be,-2.5,1.15,-1.1,1.58,.072,.83)
  for(let j=-5;j<=5;j++) slab(j%2?0x764e33:0x946643,-2.5+j*.128,.57,-.71,.111,1.06,.042)
  slab(0x233447,-2.5,1.29,-.837,.66,.44,.064)
  slab(0x185168,-2.5,1.29,-.769,.5,.32,.035)
  slab(0x8dfacb,-2.5,1.29,-.745,.32,.068,.02,0,true)
  slab(navy,-2.5,.74,-.656,1.25,.46,.066)
  sign(group,'搭乗口  22',-2.5,.74,-.599,1.16,.38,0x14283c)
  // Finite night-time apron beyond the glazing; no structures in the aisle.
  for(const s of sides) {
    slab(0x17283b,s*12,.06,-6,20,.08,8)
    for(let i=0;i<7;i++) {
      const x=s*(3.5+i*2.44)
      slab(0x222e43,x,1.23,-31,2.39,2.65,.49)
      slab(i%2?0xc9dfff:0xeecc8c,x,2.04,-30.71,1.84,.17,.09,0,true)
    }
  }
  for(let j=0;j<13;j++) slab(alloy,0,4.115,-1.9+j*.66,15,.05,.038)
  for(const s of sides) {
    for(let j=0;j<=4;j++) slab(alloy,s*(1.76+j*1.43),2.09,-1.82,.093,4.18,.115)
    for(const y of [.22,1.08,2.86]) slab(alloy,s*4.64,y,-1.82,5.86,.064,.09)
    for(const z of [1.2,3.6]) {
      for(let j=0;j<4;j++) {
        const x=s*(3.41+.79*j)
        slab([0x46676b,0xb46336,0x464161,0x426484][j],x,.82,z+.148,.73,.61,.08)
        slab(alloy,x,.22,z,.12,.44,.43)
        slab(alloy,x+.35,.65,z,.045,.075,.55)
      }
    }
    slab(navy,s*1.57,1.42,-1.89,.16,2.84,.16)
    for(let i=0;i<5;i++) slab(silver,s*1.6,1.48,-3.5-2*i,.11,2.57,.09)
    for(let i=0;i<32;i++) {
      const z=-5-i*.81
      slab(i%4?0x71caff:0xffc464,s*(5+i%6),.19,z,.12,.12,.12,0,true)
    }
    slab(0x243044,s*10.7,.088,-18,14,.11,24)
    // Continuous lower cabin sill and a warm reading-light strip.
    slab(0x798697,s*3.158,1.204,-21.25,.057,.088,16.18)
    slab(0xffe4bb,s*1.49,2.171,-21.25,.064,.04,15.55,0,true)
    // A curved lining inside the stock bin envelope, with individual hatches.
    for(let row=0;row<8;row++) {
      const z=-15.2-1.75*row
      slab(0x617692,s*1.265,2.51,z,.12,.51,1.72,s*.18)
      slab(0xb5c4d2,s*1.215,2.51,z,.09,.45,1.68,s*.18)
      slab(navy,s*1.18,2.39,z,.08,.051,.32,s*.18)
      slab(0x8195b5,s*1.08,2.793,z,.47,.09,1.73,s*.4)
      slab(0x81cfff,s*.812,2.855,z,.11,.06,1.67,0,true)
      for(const dx of [1.35,2.3]) {
        const x=s*dx
        for(const side of sides) {
          slab(0x283755,x+side*.35,.712,z,.078,.095,.61)
          slab(0x415882,x+side*.292,1.27,z-.12,.097,.31,.22)
        }
        slab(0x263654,x,.96,z-.162,.51,.39,.047)
        slab(0x324d79,x,.96,z-.131,.44,.31,.027)
        slab(silver,x,1.086,z-.11,.128,.033,.019)
      }
    }
  }
  // Replace the square opening silhouette with shared rounded window liners.
  const frame=new T.Shape()
  frame.moveTo(-.51,-.29)
  frame.lineTo(.51,-.29)
  frame.lineTo(.51,.29)
  frame.lineTo(-.51,.29)
  frame.closePath()
  const opening=new T.Path()
  opening.absellipse(0,0,.213,.244,0,Math.PI*2,true)
  frame.holes.push(opening)
  const windows=new T.InstancedMesh(new T.ShapeGeometry(frame,6),
    new T.MeshStandardMaterial({color:0xc3cdd9,roughness:.82}),20)
  windows.name='客艙舷窗內襯'
  for(let i=0;i<20;i++) {
    const s=i<10?-1:1
    windows.setMatrixAt(i,new T.Matrix4().makeRotationY(-s*Math.PI/2)
      .setPosition(s*3.187,1.5,-14-(i%10)*1.6))
  }
  group.add(windows)
  slab(navy,4.99,2.48,-1.67,1.9,1.92,.17)
  sign(group,'22',4.99,2.48,-1.56,1.8,1.8,0x122647)
  sign(group,'登機　BOARDING\n19:55　TPE',-4.91,2.24,-1.61,2.51,1.21,0x13263f)
  finish()
}
