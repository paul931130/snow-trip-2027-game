import { Group } from 'three'
import { box, rod, glow, surface } from '../materials.js'
import { aquarium, notice, checkout, sign } from '../landmarks.js'
import { rack } from '../shops.js'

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

export default function day6({group,put,side,solid,mark,banner,paving,npc}){
  npc('tourist',5,-7,2)
  npc('tourist',-3,-27,1.5)
  npc('tourist',4,-36,2)
  banner('大阪駅　地下鉄・百貨店連絡通路',1,7)
  paving(1,-5,.52,13)
  const portal=put(aquarium(),-4,-7.5)
  // The passage through the aquarium sign is open between the two pillars.
  for(const x of [-6.62,-1.38]) solid(x,-7.5,.77,.93,'海遊館拱門')
  const easel=put(notice(),.45,-7.5,1.56,1.04)
  mark('d6_kaiyukan_notice','查看休館公告','sight',easel,.45,-6.29)
  mark('d6_kaiyukan_trap','搭車往海遊館','trap',portal,-4,-6.15)
  banner('梅田・心齋橋　免稅商場',-12,8,4.34,0x912e48)
  const desk=put(coupons(),3.7,-16,4.1,1.3)
  mark('d6_coupon_counter','領取購物優惠券','shop',desk,3.7,-14.65)
  for(const s of [-1,1]){
    const meds=s<0, c=meds?0xb73548:0x12477a
    sign(group,meds?'01　藥妝・保健・零食':'02　冬季服飾・鞋包',s*5,3.5,-20,5.7,.72,c)
    for(const z of [-22,-25.6,-29.2]){
      const r=side(rack(meds?'consumables':'clothes'),s*5,z,3.1,1.23)
      if(z===-22) mark(meds?'d6_pick_consumables':'d6_pick_clothes',meds?'挑選消耗品':'挑選衣服','shop',r,s*3.57,z)
    }
    box(group,glow(c),s*4.03,.016,-25.6,.086,.027,10.57)
  }
  banner('2026.11〜 新免税（リファンド方式）｜税込会計・レシート単位判定',-31,12,3.5,0x942947)
  const tills=put(checkout(),0,-36,5,2)
  mark('d6_taxfree_register','免稅結帳','kiosk',tills,0,-34.28,'消耗品與服飾')
}
