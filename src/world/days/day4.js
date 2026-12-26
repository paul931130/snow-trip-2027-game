import * as T from 'three'
import { box, ball, rod, glow } from '../materials.js'
import { machiya, yukitsuri, kotojitoro, pond, bridge, archHeight, sign } from '../landmarks.js'
import { rack, stall } from '../shops.js'

export default function day4({group,world,solid,put,mark,side,lodging,banner,redraw}) {
  lodging('kanazawaHotel','金澤住宿（1/10–11 待補齊）',8,1)
  const studio = side(machiya('花戀和服',true),-6,-2,6,5)
  const schedule = sign(studio,'',0,3.92,2.35,5,.88,0x812f46)
  redraw.push(({kimonoTime,kimonoPrice})=>{
    const time = kimonoTime?.value ?? kimonoTime?.time ?? kimonoTime
    const price = kimonoPrice?.amount ?? kimonoPrice?.value ?? kimonoPrice
    const slot = !time || time==='pending' || typeof time==='object' ? '09:00／10:30 待確認' : time
    const amount = Number(price)>0 ? '¥'+Number(price).toLocaleString('en-US') : '待確認'
    schedule.setText('花戀和服・攝影　'+slot+'\n雙人總額　'+amount+(kimonoPrice?.confirmed===false && Number(price)>0?' 待確認':''))
  })
  mark('d4_karen_kimono','花戀和服與攝影','shop',studio,-2.3,-2)
  mark('d4_thin_shoes_trap','薄底草履試穿','trap',side(rack('shoes'),5,-7,3,1),3.25,-7)
  banner('ひがし茶屋街　東茶屋街',-10,5,4,0x7a392a)
  const names = ['金箔冰淇淋','加賀麩','茶房','九谷焼','金箔工房','焙じ茶']
  names.forEach((name,i)=>{
    const shop = side(machiya(name,true),i%2?7:-7,-15-6.15*Math.floor(i/2),6,5)
    if(!i) mark('d4_higashi_chaya','東茶屋街金箔甜點','shop',shop,-3,-15)
  })
  side(stall('snack'),7,-33,4,2)
  banner('兼六園　霞之池　｜　唐崎松',-35,6,4.2,0x244c40)
  world.getGroundHeight = (x,z)=> Math.abs(x)<4 && Math.abs(z+46)<1.3 ? archHeight(x) : 0
  put(pond(3.9,6),0,-46)
  put(bridge(),0,-46)
  for(const s of [-1,1]) {
    solid(0,-46+s*3.7,8,5.22,'霞之池')
    put(yukitsuri(),s*9,-55,2,2)
  }
  put(kotojitoro(),-4.65,-49,1.6,1.6)
  const pine = put(yukitsuri(),0,-56,2.4,2.4)
  mark('d4_kenrokuen_yukitsuri','兼六園唐崎松雪吊','sight',pine,4.8,-51.6)
  const camera = put(new T.Group(),-5.4,-40,1.4,1.4)
  for(let i=0;i<3;i++) rod(camera,0x303342,[.65*Math.cos(i*2.094),0,.65*Math.sin(i*2.094)],[0,1.42,0],.034)
  box(camera,0x182332,0,1.53,0,.49,.32,.24)
  rod(camera,0x465266,[0,1.55,0],[0,1.55,-.38],.135)
  box(camera,glow(0x72b8d9),0,1.54,.13,.29,.2,.02)
  ball(camera,0xe25e43,.2,1.65,.13,.03)
  camera.rotation.y=-.32
  mark('d4_photo_spot','雙人攝影取景點','photo',camera,-5.4,-38.35)
  mark('d4_kimono_return','歸還和服','shop',side(machiya('花戀・返却處',true),-8,-33.5,6,5),-4.2,-33.5)
}
