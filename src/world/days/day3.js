import * as T from 'three'
import { box, rod, ball, surface } from '../materials.js'
import { vehicle, lockers, sign } from '../landmarks.js'
import { marketScenery, shirakawago, snowTrail } from '../shirakawago.js'
import { stall, stop } from '../shops.js'
import { ambientPerson } from '../npcs.js'
import { overcast } from '../snowScenery.js'

function trail({setGroundHeight,group,solid,mark,put}) {
  const path = put(new T.Group(),0,0)
  path.name = '城山展望台'
  const snow = surface('snow'), cedar = surface('cedar')
  // Both rails continue to the viewing deck. The toe is the only entrance.
  const height = z => {
    const t = T.MathUtils.clamp((-z-20)/22,0,1)
    return 6*t*t*(3-2*t)
  }
  snowTrail(path,height)
  setGroundHeight((x,z) => x>=-10 && x<=-5 && z>=-48 ? height(z) : 0)
  for(let i=0;i<44;i++) {
    const z = -20-i*.5, y = height(z), next = height(z-.5)
    const angle = Math.atan2(next-y,.5)
    const block = box(path,snow,-7.5,(y+next)/2-.14*Math.cos(angle),
      z-.25-.14*Math.sin(angle),5,.28,Math.hypot(.5,next-y)+.004)
    block.rotation.x=angle
    if(y>.12) box(path,snow,-7.5,y/2-.06,z-.25,4.94,y,.51)
    if(i%2===0) {
      for(const x of [-9.78,-5.22]) {
        ball(path,snow,x,y,z,.41,.23,.38)
        rod(path,0x63412b,[x,y,z],[x,y+.8,z],.065)
        rod(path,0x996442,[x,y+.76,z],[x,height(z-1)+.76,z-1],.045)
      }
    }
  }
  for(const x of [-10,-5]) {
    solid(x,-34,.55,28.4,'步道護欄')
    for(const z of [-42,-44,-46,-48]) {
      box(path,cedar,x,3.48,z,.115,6.96,.115)
      if(z>-48) rod(path,0x684230,[x,.2,z],[x,5.7,z-2],.11)
    }
    box(path,cedar,x,6.85,-45,.15,.09,6)
    box(path,snow,x,6.91,-45,.14,.04,6)
  }
  solid(-7.5,-48,5,.45,'展望台')

  for(let i=0;i<24;i++) box(path,cedar,-7.5,5.87,-42.125-i*.25,5,.26,.243)
  for(const y of [5.65,6.4,6.85]) box(path,cedar,-7.5,y,-48,5,.13,.15)
  // 欄杆上一整條圓厚的雪
  for(let i=0;i<9;i++) ball(path,snow,-9.8+i*.575,6.945,-48,.36,.07+.02*Math.sin(i*3),.11)
  sign(path,'城山展望台　荻町集落 ↓',-7.5,6.12,-47.86,3,.45,0x523727)
  sign(path,'↖ 城山展望台',-7.5,2.83,-21,4,.68,0x365849)
  sign(path,'冬期積雪・凍結注意（シャトルバス推奨）',-7.5,2.19,-21,4.56,.55,0x982e20)
  for(const x of [-9.78,-5.22]) rod(path,0x63412b,[x,0,-21],[x,3.18,-21],.083)
  mark('d3_observatory_view','城山展望台','sight',path,-7.5,-46,'俯瞰合掌聚落')
}

function channel(ctx,x,z,width,length) {
  const {group,solid}=ctx
  box(group,0x2f4448,x,.018,z,width,.03,length)
  solid(x,z,width+.28,length,'石積み護岸')
  for(let i=0;i<length;i++) {
    const row=z-length/2+i+.5
    for(const s of [-1,1]) {
      const bank=x+s*width/2
      box(group,surface('stone'),bank,.16,row,.32,.32,.985)
      ball(group,surface('snow'),bank,.31,row,.21,.08,.56)
    }
    box(group,0x6d8a8f,x+.36*width*Math.sin(i*7),.04,row,.04,.01,.3+i%4*.14)
  }
}

function morning(ctx) {
  const market=ctx.zone({
    id:'d3_takayama_morning', title:'高山宮川朝市河畔 → 高山濃飛巴士中心',
    index:0, offset:[-260,0], minX:-16,maxX:16,minZ:-32,maxZ:8,
    spawn:[-4,4,0], snowy:true, backdrop:null,
    sky:{background:0xc6d0da,fogColor:0xd3dae1,fogNear:22,fogFar:110}
  })
  const {group,side,mark,put,solid,paving}=market
  marketScenery(group)
  channel(market,-12,-12,6,40)
  market.banner('宮川朝市　→ 濃飛バスセンター',-3)
  for(const z of [-1,-6,-11,-16]) {
    const shop=side(stall(z===-6?'snack':'fruit'),-6.5,z,4,2)
    for(const s of [-1,1]) {
      box(shop,0xfaf9f3,0,3.1,s*.61,4.35,.1,1.32).rotation.x=s*.31
    }
    if(z===-1) mark('d3_miyagawa_market','宮川朝市','shop',shop,-4,z)
    else ctx.npc('vendor',market.ox-4.7,z)
  }
  for(let i=0;i<8;i++) box(group,0xf8f5ea,1,.01,-16+i*.45,5,.01,.24)
  box(group,0x294059,6,3.55,-16,5,.24,15)
  box(group,surface('snow'),6,3.72,-16,5.1,.14,15.1)
  for(const z of [-9,-16,-23]) {
    box(group,0x748290,4,1.75,z,.22,3.5,.22)
    solid(4,z,.25,.25,'上屋')
  }
  sign(group,'高山濃飛バスセンター｜予約制',6,3.33,-8.42,5,.65,0x22496d)
  paving(6,-16,.64,15)
  for(const x of [10,14]) put(vehicle('bus'),x,-16,2.8,11)
  mark('d3_direct_kanazawa_trap','直達金澤班次','trap',
    put(stop('金澤直達｜不停白川鄉'),7,-12,1,1,-Math.PI/2),5.25,-12)
  mark('d3_bus_to_shirakawa','濃飛巴士往白川鄉','transit',
    put(stop('09:50 白川郷'),7,-20,1,1,-Math.PI/2),5.25,-20)
}

export default function day3(ctx) {
  overcast(ctx.group)
  morning(ctx)
  const village=ctx.zone({
    id:'d3_shirakawago',title:'白川鄉合掌聚落・相逢橋與城山展望台',
    index:1,offset:[0,0],minX:-14,maxX:18,minZ:-75,maxZ:6,
    spawn:[1.5,-10,0],snowy:true,floorType:'snow',backdrop:null,
    sky:{background:0xc4d0dc,fogNear:26,fogFar:150,fogColor:0xd3dbe2}
  })
  const {group,put,side,banner,mark,lodging,solid}=village
  const farmhouse=shirakawago(group)
  trail(village)
  put(vehicle('bus'),-4,-8,2.8,11)
  village.npc('umbrella',3,-34,3)
  village.npc('tourist',3.5,-47,2)
  village.npc('staff',6,-62)
  banner('10:40　白川鄉巴士總站　｜　寄物櫃 →',-12)
  // 招牌往前移到頂板外，站近了才不會被頂板切掉上半截字
  const cabinet=lockers()
  cabinet.children.find(o=>o.name.includes('大型寄物櫃')).position.z=.62
  mark('d3_coin_locker','大型寄物櫃','kiosk',side(cabinet,5,-16,4,1),3.3,-16)
  const counter=side(new T.Group(),5,-12.55,2.8,1.6)
  box(counter,0x354156,0,1.25,-.7,2.8,2.5,.18)
  // 櫃台後的店員固定站著，不是巡走的路人
  const clerk=ambientPerson('staff',0,0,0)
  clerk.name='手荷物・店員'
  counter.add(clerk)
  box(counter,surface('cedar'),0,.5,.57,2.8,1,.44)
  box(counter,0xffeed3,0,1,.57,2.85,.07,.55)
  sign(counter,'手荷物預かり所（満杯時対応 08:00–17:00）',0,2.3,.59,2.9,.52,0x244473)
  const shuttle=put(vehicle('shuttle'),7,-21,2.35,4.8)
  shuttle.scale.set(.88,.78,.43)
  box(shuttle,surface('snow'),0,3.41,0,2.35,.13,10)
  put(stop('城山展望台\n¥300'),4.6,-21,1,1,-Math.PI/2)
  mark('d3_shuttle_bus','城山展望台接駁小巴','transit',shuttle,3.2,-21,'和田家旁發車・¥300')
  sign(group,'← 雪坡步道　｜　合掌村 ↑',0,3.45,-23,5,.69,0x3a5041)
  for(const x of [-2.3,2.3]) {
    box(group,0x473733,x,1.68,-23.12,.16,3.36,.16)
    solid(x,-23.12,.2,.2,'路標')
  }
  // Two short reaches leave a dry crossing under the timber footbridge.
  channel(village,13,-30,3,20)
  channel(village,13,-51,3,16)
  for(let i=0;i<18;i++) box(group,surface('cedar'),10.875+i*.25,.04,-41.5,.245,.08,3)
  for(const z of [-40,-43]) {
    for(const x of [11,13,15]) rod(group,0x554537,[x,0,z],[x,1,z],.07)
    rod(group,0x554537,[11,1,z],[15,1,z],.06)
  }
  sign(group,'相逢橋',13,.75,-40,1.5,.39,0x443022)
  let houseIndex=0
  for(const [x,z,yaw] of [[7.8,-28,-1.42],[7.4,-36.5,-1.78],[8,-47,-1.33],
    [-7,-55,1.31],[6,-56,-1.66],[-7,-65,1.52],[13,-5,-.64],[-6,2,2.91]]) {
    const house=put(farmhouse(houseIndex++),x,z,7,7,yaw)
    // A snowy eave reaches 3.65 m locally. Fit its rotated square inside the 7 m lot.
    const fit=3.49/(3.65*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw))))
    house.scale.x=house.scale.z=fit
    // 展望台正前方兩棟壓低，站在台上才看得到後面的聚落
    if(z===-55 || z===-56) house.scale.y=.74
    if(z===-28) sign(house,'和田家',0,2.22,3.15,1.4,.44,0x523727)
    if(z===-55) mark('d3_gassho_village','合掌村散步道','sight',house,-2.2,-52)
  }
  for(const z of [-29,-37,-45]) {
    for(const x of [-3.95,-1.05]) box(group,surface('snow'),x,.13,z,.36,.26,7)
    for(const end of [z-3.5,z+3.5]) box(group,surface('snow'),-2.5,.13,end,3.2,.26,.36)
    for(let i=0;i<6;i++) box(group,0xc1d2db,-3.55+.42*i,.012,z,.14,.016,6.5)
  }
  channel(village,-12.4,-35,1.9,30)
  put(vehicle('bus'),9,-69,2.8,11)
  mark('d3_bus_to_kanazawa','領行李搭車往金澤','transit',
    put(stop('15:55 金澤駅'),5,-66,1,1,-Math.PI/2),3.4,-65)
  lodging('kanazawaHotel','金澤住宿（1/10–11 待補齊）',-6,-73)
}
