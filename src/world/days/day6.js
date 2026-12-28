import { osakaStreet, displayRack } from '../osaka.js'
import { Group } from 'three'
import { box, rod, glow, surface } from '../materials.js'
import { aquarium, notice, checkout, sign, vendingMachine } from '../landmarks.js'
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

export default function day6(ctx){
  const area=ctx.zone({id:'d6_osaka',title:'大阪 Metro → 心斎橋・梅田商店街',offset:[0,0],minX:-22,maxX:22,minZ:-46,maxZ:8,backdrop:'osaka-night'})
  const {group,put,side,solid,mark,banner,paving,npc}=area
  box(group,0x47505a,0,5,-1,45,.32,19)
  for(const s of [-1,1]){
    box(group,glow(0xf2fcff),s*4,4.8,-1,.42,.08,19)
    for(const z of [5,-2,-9]){
      box(group,surface('metal'),s*8,2.5,z,.7,5,.7)
      solid(s*8,z,.7,.7,'Metro')
    }
    side(vendingMachine(),s*6,-12,1.5,.9)
    walkInStore(area,s*13,-26,16,14,s<0?'薬  藥妝・化粧品':'冬物  COAT & STYLE',s<0?0xb73548:0x12477a,-s)
    for(const z of [-31,-26,-21]){
      const r=side(displayRack(rack(s<0?'consumables':'clothes')),s*15,z,3.2,1.3)
      if(z===-26) mark(s<0?'d6_pick_consumables':'d6_pick_clothes',s<0?'挑選消耗品':'挑選衣服','shop',r,s*13.3,z)
    }
    for(const z of [-21,-31]) side(displayRack(rack(s<0?'consumables':'clothes')),s*10,z,3.2,1.3)
    for(const z of [-16,-23,-30,-37]){
      rod(group,0x554945,[s*4,5,z],[s*4,7,z],.04)
      sign(group,s<0?'初売':'冬市',s*4,4.6,z,1.15,1.9,s<0?0xbe313c:0x15568a)
    }
  }
  osakaStreet(group)
  npc('tourist',-3,-26,5)
  npc('tourist',3,-32,4)
  npc('tourist',5,-5,2)
  banner('大阪駅　地下鉄・百貨店連絡通路',1,7)
  paving(1,-5,.52,13)
  const portal=put(aquarium(),-4,-7.5)
  // The passage through the aquarium sign is open between the two pillars.
  for(const x of [-6.62,-1.38]) solid(x,-7.5,.77,.93,'海遊館拱門')
  const easel=put(notice(),.45,-7.5,1.56,1.04)
  mark('d6_kaiyukan_notice','查看休館公告','sight',easel,.45,-6.29)
  mark('d6_kaiyukan_trap','搭車往海遊館','trap',portal,-4,-6.15)
  banner('心斎橋・梅田アーケード商店街',-12,8,4.34,0x912e48)
  const desk=put(coupons(),3.7,-16,4.1,1.3)
  mark('d6_coupon_counter','領取購物優惠券','shop',desk,3.7,-14.65)

  box(group,0x973240,0,4,-40,11,.25,6)
  for(const s of [-1,1]){
    box(group,0x973240,s*5,2,-42,.35,4,.35)
    solid(s*5,-42,.35,.35,'免税')
    box(group,glow(0xfff5ce),s*2,3.84,-40,3,.05,1)
  }
  banner('2026.11〜 新免税（リファンド方式）｜税込会計・レシート単位判定',-37,10,3.35,0x942947,0,11)
  mark('d6_taxfree_register','免稅結帳','kiosk',put(checkout(),0,-40,5,2),0,-38.2,'消耗品與服飾')
}
