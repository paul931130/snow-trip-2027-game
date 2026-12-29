import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, Vector2 } from 'three'
import { box, rod, surface, glow } from '../materials.js'
import { tsuzumimon, arcadeCanopy, vendingMachine, streetLamp, machine, gate, sign } from '../landmarks.js'
import { buildWalkableTrainCabin } from '../cabins.js'
import { bake, gateRow, kit } from '../fitout.js'
import { seafoodShop, marketArcade, tsurugaHall, osakaGateHall } from '../tsuruga.js'

function escalator() {
  const g = new Group(), steel = surface('metal'), clad = 0x55565a
  const glass = new MeshStandardMaterial({ color: 0xa9c3c4, transparent: true, opacity: .34, roughness: .2, depthWrite: false })
  // 從 3F 新幹線月台下到 2F：上端在玩家這一側
  for (let i = 0; i < 23; i++) {
    const h = .158 * (i + 1), z = .32 * (i - 11)
    box(g, 0x35373b, 0, h - .08, z, 1.62, .16, .318)
    box(g, 0xd8b13a, 0, h + .003, z - .15, 1.62, .008, .018)
  }
  for (const s of [-1, 1]) {
    // 側板貼地成斜面牆
    const side = new Shape([[-3.72, 0], [3.72, 0], [3.72, 3.78], [3.5, 3.78], [-3.4, .4], [-3.72, .4]].map(([x, y]) => new Vector2(x, y)))
    const wall = new Mesh(new ExtrudeGeometry(side, { depth: .16, bevelEnabled: false }), new MeshStandardMaterial({ color: clad, roughness: .55 }))
    wall.rotation.y = -Math.PI / 2
    wall.position.x = s * 1.0 + .08
    g.add(wall)
    const pane = new Mesh(new ExtrudeGeometry(new Shape([[-3.4, .4], [3.5, 3.78], [3.5, 4.55], [-3.4, 1.17]].map(([x, y]) => new Vector2(x, y))), { depth: .02, bevelEnabled: false }), glass)
    pane.rotation.y = -Math.PI / 2
    pane.position.x = s * 1.0
    g.add(pane)
    rod(g, 0x141518, [s, 1.2, -3.45], [s, 4.58, 3.5], .045)
    rod(g, steel, [s, .42, -3.45], [s, 3.8, 3.5], .05)
  }
  return g
}

function concourse({group,solid},start,end){
  const lights=glow(0xecfaff), depth=start-end, center=(start+end)/2
  box(group,0xb3c2cc,0,7,center,30,.15,depth)
  for(const x of [-12,-6,0,6,12]) box(group,lights,x,6.49,center,.21,.08,depth)
  for(let z=start;z>=end;z-=4){
    box(group,0xfafafa,0,6.75,z,30,.39,.26)
    for(const x of [-14,14]){
      box(group,0xe4e6ea,x,3.4,z,.46,6.8,.46)
      rod(group,0xffffff,[x,4,z],[x*.81,6.7,z],.15)
      solid(x,z,.5,.5,'柱')
    }
  }
}

function platformGate(zone,world,machineGate,z,x=0,lanes=[0,0]){
  // 走得過的是中間這一道，左右各排幾道固定的改札
  let ends=[x-1.5,x+1.5]
  if(lanes[0]+lanes[1]){
    const row=kit(zone.group,'乗換改札列')
    ends=lanes.map((n,i)=>{
      const s=i?1:-1, end=gateRow(row,x+s*1.49,s,n,z)
      zone.solid((x+s*1.5+end)/2,z,Math.abs(end-x)-1.5,1.9,'自動改札列')
      return end
    })
    row.finish()
  }
  // Close the gaps beside the ticket machines up to the train and station walls.
  for(const [a,b] of [[-15,-11.8],[-8.2,ends[0]],[ends[1],15]]){
    const mid=(a+b)/2
    zone.solid(mid,z,b-a,.14,'月台欄杆')
    for(const y of [.35,1.12]) box(zone.group,0x526479,mid,y,z,b-a,.09,.12)
    const spans=Math.ceil((b-a)/1.6)
    for(let i=0;i<=spans;i++) box(zone.group,0x8798a6,a+i*(b-a)/spans,.55,z,.09,1.1,.09)
  }
  return passage(zone,world,machineGate,z,x)
}

function passage({put,solid},world,machineGate,z,x=0){
  const jr=put(machineGate,x,z)
  for(const s of [-1,1]) solid(x+1.18*s,z,.64,2.05,'改札')
  const barrier=solid(x,z+.08,1.76,.1,'擋板')
  const swing=jr.tick
  jr.tick=dt=>{
    swing(dt)
    const open=Math.abs(jr.getObjectByName('flap-left').rotation.y)>1.23
    const index=world.colliders.indexOf(barrier)
    if(open && index>=0) world.colliders.splice(index,1)
    if(!open && index<0) world.colliders.push(barrier)
  }
  return jr
}

export default function day5({zone,world,ticks}){
  const station={minX:-15,maxX:15,maxZ:8,spawn:[0,4,0],snowy:false}
  const kanazawa=zone({...station,id:'d5_kanazawa',title:'近江町市場 → 金澤駅 鼓門・北陸新幹線',
    offset:[0,0],floorType:'arrivaltile',minZ:-30,backdrop:'alps-snow'})
  const {npc,put,mark,group,side,paving,banner}=kanazawa
  put(arcadeCanopy(14,14),0,0)
  marketArcade(group)
  put(tsuzumimon(),0,-9)
  for(const x of [-5,5]) kanazawa.solid(x,-9,2.6,2.6,'鼓門')
  concourse(kanazawa,-12,-32)
  npc('vendor',3,-2)
  npc('vendor',-3,-6.5)
  npc('staff',5,-17)
  banner('金澤　近江町市場　海鮮通り',1,7,3.8,0x106575)
  let shopIndex=0
  for(const s of [-1,1]) for(const z of [2.2,-2,-6.4]){
    const fish=side(seafoodShop(shopIndex++),s*5,z,4.1,2.2)
    if(s<0 && z===-2) mark('d5_omicho_brunch','近江町海鮮早午餐','shop',fish,-3,z)
  }
  banner('JR 金澤　15:19　北陸新幹線　早特7',-14,8)
  paving(-7.55,-20,.54,20)
  paving(0,-15,.53,12)
  const ic=put(machine('icoca'),3.5,-13,1.35,1.2)
  ticks.push((dt,t,state)=>{
    if(state.icocaBalance!=null) ic.setVisualState({balance:state.icocaBalance})
  })
  mark('d5_icoca_charger','ICOCA 儲值機','kiosk',ic,3.5,-11.9,'確認兩人餘額')
  const jr=platformGate(kanazawa,world,gate(),-18)
  sign(group,'新幹線eチケット 改札｜15:19 早特7',0,2.96,-18,7,.68)
  mark('d5_shinkansen_gate','新幹線改札','gate',jr,0,-16.05,'新幹線eチケット 改札｜15:19 早特7')
  buildWalkableTrainCabin(kanazawa,{
    x:-10,z:-25,livery:'shinkansen',carLabel:'7號車 指定席',seatCode:'12E',
    seatId:'d5_shinkansen_train',seatLabel:'入座北陸新幹線 7號車 12E（往敦賀）',seatSub:'15:19 敦賀方面'
  })

  const transferHall=zone({...station,id:'d5_tsuruga',title:'敦賀駅 3F → 2F 乗換改札 → 1F 特急',
    offset:[260,0],floorType:'stationtile',minZ:-32,indoor:true})
  tsurugaHall(transferHall)
  // This hall has a flat floor. Keep the raised steps solid between the two side walls.
  transferHall.put(escalator(),5,-4,2,7.6)
  for (const side of [-1, 1]) transferHall.solid(5 + side * 1.08, -4, .16, 7.6, '手扶梯側板')
  // Follow the blue transfer lane under the existing beams, clear of the yellow exit signs.
  sign(transferHall.group,'【3F】北陸新幹線 11〜14番 ↓ 【2F】のりかえ改札 ↓ 【1F】特急サンダーバード 31〜34番（標準乗換 8分）',-2.2,2.98,-1.22,11.6,.64,0x174a83)
  sign(transferHall.group,'↖ 【2F】のりかえ改札 ↓ 【1F】特急 31〜34番',-2.9,2.86,-9.42,6.7,.62,0x174a83)
  sign(transferHall.group,'【1F】特急サンダーバード 大阪方面 33・34番',-4,3.12,-21.5,7.6,.7,0x174a83)
  transferHall.npc('staff',3,-12)
  transferHall.npc('tourist',-6,-9,2)
  transferHall.side(vendingMachine(),12,-11,1.4,1)
  const exit=transferHall.put(gate('一般出口'),5,-17,3.12,2.1)
  exit.setVisualState({label:'東口・西口'})
  transferHall.mark('d5_tsuruga_wrong_exit','敦賀一般出口','trap',exit,5,-15)
  transferHall.paving(-7.75,-21.5,.3,20)
  const transfer=platformGate(transferHall,world,gate('サンダーバード'),-19,-4,[2,10])
  transfer.setVisualState({label:'特急　大阪'})
  transferHall.mark('d5_tsuruga_thunderbird','雷鳥號轉乘改札','gate',transfer,-4,-17)
  buildWalkableTrainCabin(transferHall,{
    x:-10,z:-26,livery:'thunderbird',carLabel:'5號車 指定席',seatCode:'9D',
    seatId:'d5_thunderbird_train',seatLabel:'入座特急雷鳥號 5號車 9D（往大阪）',seatSub:'18:09 抵達大阪'
  })

  const osaka=zone({...station,id:'d5_osaka_arrival',title:'18:09 JR大阪駅 出口大廳',
    offset:[520,0],floorType:'arrivaltile',minZ:-28,backdrop:'osaka-night',
    sky:{background:0x202b4e,fogColor:0x384462,fogNear:25,fogFar:80}})
  osakaGateHall(osaka)
  osaka.paving(0,-6,.54,18)
  osaka.npc('staff',-3,-11)
  osaka.npc('tourist',5,-19,2)
  const out=passage(osaka,world,gate('大阪｜¥2,310','残高不足｜精算機 →'),-12)
  osaka.mark('d5_osaka_exit_gate','JR大阪站出站改札','gate',out,0,-10.05,'扣款 敦賀→大阪 ¥2,310')
  osaka.put(machine('icoca'),3.5,-11,1.35,1.2)
  sign(osaka.group,'のりこし精算機（ICOCA不足時精算）',3.5,2.62,-11,4.6,.59,0x995122)
  for(const x of [-6,6]) osaka.put(streetLamp(),x,-17,.55,.55)
  osaka.put(vendingMachine(),-9,-22,1.4,1)
  osaka.lodging('osakaBayHotel','大阪灣住宿（1/12–13 待補齊）',8,-25,0)
  for(const z of [kanazawa,transferHall,osaka]) bake(z.group)
}
