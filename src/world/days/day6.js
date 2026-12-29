import { bake } from '../fitout.js'
import { umedaConcourse, shinsaibashi, displayRack } from '../osaka.js'
import { Group, Mesh, PlaneGeometry } from 'three'
import { box, rod, glow, surface } from '../materials.js'
import { gate, notice, checkout, sign, vendingMachine } from '../landmarks.js'
import { rack, walkInStore } from '../shops.js'

function coupons(){
  const g=new Group()
  box(g,surface('cedar'),0,.5,0,3.81,1,1.08)
  box(g,0xf9eddb,0,1,0,4,.11,1.21)
  for(const s of [-1,1]) rod(g,0xb89761,[1.79*s,1,-.4],[1.79*s,2.72,-.4],.043)
  sign(g,'優惠券服務台　COUPONS',0,2.54,-.377,3.88,.512,0x873747)
  for(const [i,text] of ['梅田券','藥妝優惠券','電器優惠券'].entries()){
    const x=1.22*(i-1), c=[0xaf2c4b,0x008887,0x144582][i]
    sign(g,text,x,.584,.56,1.12,.36,c)
    for(let j=0;j<5;j++) box(g,j%2?0xffeed6:c,x,1.076+j*.04,.14,.81,.038,.45)
  }
  return g
}

function umeda(area){
  const {group,put,mark,npc}=area
  umedaConcourse(area)
  npc('tourist',7,-5,2)
  // Single face between the tiles (6.5 mm) and the notice shadow (16 mm).
  const paving = new Mesh(new PlaneGeometry(.52,12.6),surface('tenji',1,12.6/.64))
  paving.rotation.x = -Math.PI/2
  put(paving,3.6,-1.4,0,0,0,.011)
  const [port,south]=[-3.6,3.6].map(x=>put(gate(x<0?'大阪港方面':'心斎橋方面'),x,-9))
  mark('d6_kaiyukan_notice','查看休館公告','sight',put(notice(),0,-5.6,1.56,1.04),0,-4.4)
  mark('d6_kaiyukan_trap','搭車往海遊館（大阪港）','trap',port,-3.6,-7.2)
  mark('d6_metro_ride','搭御堂筋線往心齋橋','transit',south,3.6,-7.2,'梅田 M16 → 心斎橋 M19・3 站')
  bake(group)
}

export default function day6(ctx){
  umeda(ctx.zone({id:'d6_umeda',title:'梅田駅 M16 地下改札 → 御堂筋線',offset:[-260,0],minX:-22,maxX:22,minZ:-10,maxZ:8,
    indoor:true,floorType:'stationtile',sky:{background:0xa5a7a8,fogColor:0x5f6163,fogNear:30,fogFar:90}}))

  const area=ctx.zone({id:'d6_osaka',title:'心斎橋筋商店街 → 百貨店免稅櫃檯',offset:[0,0],minX:-22,maxX:22,minZ:-46,maxZ:8,backdrop:'city-day',sky:{background:0xc9dcea,fogColor:0xc3cdd3}})
  const {group,put,side,mark,npc}=area
  for(const s of [-1,1]){
    side(vendingMachine(),s*6,-12.4,1.5,.9)
    walkInStore(area,s*13,-26,16,14,s<0?'薬  藥妝・化粧品':'冬物  COAT & STYLE',s<0?0xb73548:0x12477a,-s)
    for(const z of [-31,-26,-21]){
      const r=side(displayRack(rack(s<0?'consumables':'clothes')),s*15,z,3.2,1.3)
      if(z===-26) mark(s<0?'d6_pick_consumables':'d6_pick_clothes',s<0?'挑選消耗品':'挑選衣服','shop',r,s*13.3,z)
    }
    for(const z of [-21,-31]) side(displayRack(rack(s<0?'consumables':'clothes')),s*10,z,3.2,1.3)
  }
  shinsaibashi(area)
  npc('tourist',-3,-26,5)
  npc('tourist',3,-32,4)
  const desk=put(coupons(),3.7,-16,4.1,1.3)
  mark('d6_coupon_counter','領取購物優惠券','shop',desk,3.7,-14.65)
  mark('d6_taxfree_register','免稅結帳','kiosk',put(checkout(),13.4,-40.2,2,5,-Math.PI/2),11.2,-40.2,'消耗品與服飾')
  bake(group)
}
