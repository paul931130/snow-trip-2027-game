import { agedTimber, fuse, winterGarden, winterPond, kasumiPond, karasakiPine, sidePine, teaHouse, chayaLane } from '../kanazawa.js'
import { overcast } from '../snowScenery.js'
import * as T from 'three'
import { box, ball, rod, glow } from '../materials.js'
import { machiya, yukitsuri, kotojitoro, pond, bridge, archHeight, sign } from '../landmarks.js'
import { rack, stall } from '../shops.js'

import { buildRiverBridge } from '../cabins.js'
import { exposeRiver, timberGate, waterPavilion } from '../heritage.js'

export default function day4({group:day,zone,redraw,npc}) {
  overcast(day)
  const garden = zone({
    id:'d4_kanazawa', title:'金澤・兼六園與東茶屋街', offset:[0,0],
    minX:-20,maxX:28,minZ:-64,maxZ:8,snowy:true,backdrop:null,
    sky:{background:0xc8d0d7,fogColor:0xd4dadf,fogNear:20,fogFar:112}
  })
  const {group,solid,put,mark,side,lodging,banner} = garden
  const river = buildRiverBridge(garden,{x:9,z:-22,spanAxis:'x',label:'浅野川大橋',riverLength:32,woodColor:0x8b8780,waterColor:0x30484c})
  exposeRiver(river)
  garden.setGroundHeight((x,z)=>Math.max(
    Math.abs(x)<4 && Math.abs(z+46)<1.3 ? archHeight(x) : 0,
    river.heightAt(x,z)
  ))
  npc('umbrella',3.79,-16,2)
  npc('umbrella',20.4,-30,3)
  npc('tourist',-8,-44,2)
  lodging('kanazawaHotel','金澤住宿（1/10–11 待補齊）',6,2)
  banner('1/11 成人の日（祝日）',1,6,4.7,0xa82244,0,10.1)
  for(const x of [-5,-4,4,5]){
    rod(group,0x392921,[x,5.2,.82],[x,4.55,.82],.024)
    ball(group,glow(Math.abs(x)===5?0xff5443:0xffda94),x,4.27,.82,.28,.39,.28)
    box(group,0x462625,x,3.89,.82,.22,.09,.22)
  }
  banner('花戀（兼六元町） → 徒歩3分 兼六園桂坂口 → 東茶屋街',-12,8,3.6,0x244c40,-1,9)
  const studio = side(fuse(agedTimber(machiya('花戀和服',true))),-6,-2,6,5)
  const schedule = sign(studio,'',0,3.92,2.35,5,.88,0x812f46)
  redraw.push(({kimonoTime,kimonoPrice,mutePendingReminders})=>{
    const time = kimonoTime?.value ?? kimonoTime?.time ?? kimonoTime
    const price = kimonoPrice?.amount ?? kimonoPrice?.value ?? kimonoPrice
    if (mutePendingReminders) {
      const slot = typeof time === 'string' && time !== 'pending' ? time : '09:00／10:30'
      schedule.setText('花戀和服・攝影　'+slot+'\n'+(price > 0 ? '雙人總額 ¥'+Number(price).toLocaleString('en-US') : '兼六園桂坂口 徒步約 3 分鐘'))
      return
    }
    const slot = !time || time==='pending' || typeof time==='object' ? '09:00／10:30 待確認' : time
    const amount = Number(price)>0 ? '¥'+Number(price).toLocaleString('en-US') : '待確認'
    schedule.setText('花戀和服・攝影　'+slot+'\n雙人總額　'+amount+(kimonoPrice?.confirmed===false && Number(price)>0?' 待確認':''))
  })
  mark('d4_karen_kimono','花戀和服與攝影','shop',studio,-2.3,-2)
  mark('d4_thin_shoes_trap','薄底草履試穿','trap',side(rack('shoes'),5,-7,3,1),3.25,-7)
  // Staggered granite paving bends west from the studio to Katsurazaka.
  for(let i=0;i<28;i++){
    const z=-12-i, x=-5*Math.min(1,i/9)
    for(let j=-1;j<=1;j++)
      box(group,[0x66655f,0x74716b,0x5c5b58][(i+j+1)%3],x+j*1.35,.013,z,1.33,.026,.98)
    if(i%4===1) for(const s of [-1,1]){
      const edge=x+s*2.8
      box(group,0x514843,edge,.35,z,.35,.7,.35)
      box(group,glow(0xffd59b),edge,.87,z,.31,.34,.31)
      box(group,0x4a4541,edge,1.08,z,.5,.09,.5)
      solid(edge,z,.4,.4,'石灯籠')
    }
  }
  timberGate(garden,-5,-30)
  sign(group,'兼六園　桂坂口',-5,3,-29.52,3,.6,0x244c40)
  for(const s of [-1,1]){
    const x=-5+s*6
    box(group,0x524137,x,.86,-30,7,1.72,.28)
    box(group,0xf3f6ff,x,1.8,-30,7,.16,.48)
    solid(x,-30,7,.3,'土塀')
    for(let i=0;i<6;i++){
      const z=-14-i*4.4
      ball(group,0x2c372a,x,.45,z,1.3,.83,1.8)
      ball(group,0xdfe5ea,x,1,z,1.18,.38,1.61)
      solid(x,z,2.4,3,'植栽')
    }
  }
  sign(group,'東茶屋街 → 浅野川大橋',2,1.7,-24,3.5,.56,0x62362b)
  const names = ['金箔冰淇淋','加賀麩','茶房','九谷焼','金箔工房','焙じ茶','金沢箔','お茶屋']
  chayaLane(group)
  names.forEach((name,i)=>{
    // Leave an open junction at the east abutment.
    const east=i%2, z=[-15,-8.5,-29,-35.5][Math.floor(i/2)]
    const shop=put(teaHouse(machiya(name,true),i),east?25:15.8,z,5,6,east?-Math.PI/2:Math.PI/2)
    if(!i) mark('d4_higashi_chaya','東茶屋街金箔甜點','shop',shop,19.7,z)
  })
  side(stall('snack'),24,-22,4,2)
  banner('ひがし茶屋街　東茶屋街',-25,4,4,0x7a392a,20.4,5.6)
  waterPavilion(garden,0,-41.1)
  winterGarden(group)
  kasumiPond(garden)
  put(winterPond(pond(3.9,6)),0,-46)
  put(bridge(),0,-46)
  for(const s of [-1,1]) {
    solid(0,-46+s*3.7,8,5.22,'霞之池')
    put(sidePine(yukitsuri(),s),s*9,-55,4.6,4)
  }
  put(fuse(kotojitoro()),-4.65,-49,1.6,1.6)
  const pine = put(karasakiPine(yukitsuri(),{extra:52,poles:[[-2.3,.9,5.6],[2.2,1.1,5.2],[-1.5,-2.1,6.4],[2,-1.7,6]]}),0,-56,4.8,4.4)
  mark('d4_kenrokuen_yukitsuri','兼六園唐崎松雪吊','sight',pine,4.8,-51.6)
  const camera = put(new T.Group(),-5.4,-40,1.4,1.4)
  for(let i=0;i<3;i++) rod(camera,0x303342,[.65*Math.cos(i*2.094),0,.65*Math.sin(i*2.094)],[0,1.42,0],.034)
  box(camera,0x182332,0,1.53,0,.49,.32,.24)
  rod(camera,0x465266,[0,1.55,0],[0,1.55,-.38],.135)
  box(camera,glow(0x72b8d9),0,1.54,.13,.29,.2,.02)
  ball(camera,0xe25e43,.2,1.65,.13,.03)
  camera.rotation.y=-.32
  mark('d4_photo_spot','雙人攝影取景點','photo',camera,-5.4,-38.35)
  mark('d4_kimono_return','歸還和服','shop',side(fuse(agedTimber(machiya('花戀・返却處',true))),-6,-8.6,6,5),-2.3,-8.6)
  // 冠木門、內橋亭和石板步道：同一塊地方的零件各烘成幾個網格
  for(const part of [...group.children]) if(['冠木門','内橋亭','石橋','旅館・受付'].includes(part.name)) fuse(part)
}
