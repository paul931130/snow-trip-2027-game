import { DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, Vector2 } from 'three'
import { box, rod, surface, glow } from '../materials.js'
import { tsuzumimon, arcadeCanopy, vendingMachine, streetLamp, machine, gate, sign } from '../landmarks.js'
import { buildWalkableTrainCabin } from '../cabins.js'
import { bake, boards, bystanders, fill, gateRow, kit, railSign, text } from '../fitout.js'
import { facades } from '../facades.js'
import { escalatorUp, raised } from '../levels.js'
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

const PLATFORM=3, UP_FROM=-20.5, EDGE=UP_FROM-PLATFORM/.3

// 兼六園口：鼓門後面是もてなしドーム的玻璃大傘，再進去才是車站大廳。
function kanazawaPlaza({group,solid}){
  const {slab,bar,finish}=kit(group,'もてなしドーム')
  const arch=x=>5.2+4.6*Math.cos(x/15*Math.PI/2)
  for(let i=0;i<=5;i++){
    const z=-11.2-i*1.1
    for(let k=-10;k<10;k++) bar(0xb9c1c6,[k*1.5,arch(k*1.5),z],[(k+1)*1.5,arch((k+1)*1.5),z],.09)
  }
  for(let k=-10;k<=10;k++) bar(0xd2d8db,[k*1.5,arch(k*1.5),-11.2],[k*1.5,arch(k*1.5),-16.7],.06)
  const glass=new MeshStandardMaterial({color:0xcfe4ec,transparent:true,opacity:.22,roughness:.15,depthWrite:false,side:DoubleSide})
  for(let k=-10;k<10;k++){
    const x=k*1.5+.75, [l,r]=[arch(k*1.5),arch(k*1.5+1.5)]
    box(group,glass,x,(l+r)/2,-13.95,Math.hypot(1.5,r-l),.03,5.5).rotation.z=Math.atan2(r-l,1.5)
  }
  // 站前：公車月台、計程車道和周圍的樓
  slab(0x54575a,0,.006,11.5,60,.012,5)
  for(const s of [-1,1]){
    slab(0xc9cdd0,s*10.4,2.9,3,3.2,.12,7)
    for(const z of [.2,5.8]) slab(0x8d959b,s*11.6,1.45,z,.14,2.9,.14)
    solid(s*11.4,3,.6,6.2,'公車候車亭')
    slab(0x9db4bd,s*11.7,1.4,3,.05,1.9,5.4)
    for(let i=0;i<3;i++) slab(0x6b7278,s*11.2,.45,1.4+i*1.6,.42,.08,1.3)
  }
  finish()
  group.add(facades('day',[
    ...[-1,1].map(s=>({x:s*30,z:-4,w:18,d:26,y:4.8,h:26+s*5})),
    {x:0,z:26,w:70,d:10,y:4.8,h:24,sides:'n'}
  ]))
  group.add(facades('shopfront',[
    ...[-1,1].map(s=>({x:s*30,z:-4,w:18,d:26,h:4.8})),{x:0,z:26,w:70,d:10,h:4.8,sides:'n'}
  ]))
}

// 11〜14 番線在樓上：島式月台，左邊停 13 番線的車，右邊是空的軌道。
function shinkansenPlatform(station){
  const {solid}=station, up=raised(station,PLATFORM), {group}=up
  const {slab,lamp,finish}=kit(group,'新幹線月台'), signs=boards(group,'新幹線導引牌')
  const from=EDGE, to=-54, mid=(from+to)/2, length=from-to
  slab(0x85837e,0,-.1,mid,11.2,.2,length)
  slab(0x8d9094,0,-1.55,from+.02,30,2.7,.1)
  for(const s of [-1,1]){
    solid(s*8.12,from,13.75,.3,'月台下方的牆')
    slab(0x4a4744,s*9.6,-1,mid,8,.1,length)
    for(let z=from-1;z>to;z-=1.5) slab(0x6a6762,s*7.5,-.92,z,2.5,.08,.3)
    for(const r of [-.72,.72]) slab(0x83807a,s*7.5+r,-.82,mid,.09,.14,length,{kind:'gloss'})
    slab(0xd8b23a,s*4.75,.006,mid,.34,.012,length)
    slab(0xeae8e2,s*5.45,.006,mid,.12,.012,length)
    slab(0xc3c8cb,s*14.6,1.1,mid,.2,2.4,length)
    // 可動式月台門：開的只有左邊車門那一段
    for(let z=from-.9;z>to;z-=2.2){
      if(s<0 && Math.abs(z+37)<1.9) continue
      slab(0xd9dcdc,s*5.3,.62,z,.16,1.24,2); slab(0x2a4f8f,s*5.21,1.02,z,.02,.1,2)
    }
  }
  slab(0xd9dcdc,-5.3,.62,-39.1,.16,1.24,1.4)
  solid(5.4,mid,.3,length,'月台門'); solid(-5.4,(from-35.9)/2,.3,from+35.9,'月台門'); solid(-5.4,(-38.1+to)/2,.3,-38.1-to,'月台門')
  solid(0,to+.2,11,.4,'月台盡頭')
  slab(0x6f767b,0,2.2,to+.1,11,4.4,.2)
  for(const x of [-2.6,2.6]) for(let z=from-4;z>to;z-=6.5){ slab(0xe2e0da,x,1.95,z,.42,3.9,.42); solid(x,z,.5,.5,'月台柱') }
  for(const x of [-3.6,3.6]) lamp(0xffffff,x,3.4,mid,.16,.06,length-1,{gain:1.4})
  slab(0x14171b,0,2.98,-33.4,7.4,.78,.18)
  signs.add(railSign([{w:.55,bg:'#17468f',fg:'#fff',main:'13',sub:''},{w:2.6,main:'15:19　はくたか563号　敦賀',sub:'HAKUTAKA 563  for TSURUGA　7号車 12E'}]),0,2.98,-33.3,7.2,.7)
  for(const z of [-40,-48]) signs.add((c,w,h)=>{ fill(c,'#f4f4f0',0,0,w,h); fill(c,'#17468f',0,h*.76,w,h*.24); text(c,'かなざわ',w/2,h*.32,h*.34,'#17468f',{align:'center'}); text(c,'金沢　Kanazawa',w/2,h*.6,h*.17,'#333',{align:'center'}) },5.18,1.75,z,2.2,.9,{yaw:-Math.PI/2})
  signs.finish(); finish()
  bystanders(group,[['case',3.6,-34.6,Math.PI/2],['long',-3.9,-41.5,-1.5],['stand',4,-44.8,1.4],['pack',-3.8,-45.6,-1.6],['phone',1.2,-48.4,.4]])
  buildWalkableTrainCabin(up,{
    x:-7.2,z:-42,livery:'shinkansen',carLabel:'7號車 指定席',seatCode:'12E',
    seatId:'d5_shinkansen_train',seatLabel:'入座北陸新幹線 7號車 12E（往敦賀）',seatSub:'15:19 はくたか563号'
  })
}

export default function day5({zone,world,ticks}){
  const station={minX:-15,maxX:15,maxZ:8,spawn:[0,4,0],snowy:false}
  // 市場在武藏辻，離車站官方寫徒步 15 分鐘，所以是另一個場景
  const market=zone({...station,id:'d5_omicho',title:'近江町市場 → 徒步 15 分到金澤站',
    offset:[-260,0],floorType:'arrivaltile',minZ:-12,backdrop:'city-day'})
  market.put(arcadeCanopy(14,14),0,0)
  marketArcade(market.group)
  market.npc('vendor',3,-2)
  market.npc('vendor',-3,-6.5)
  market.banner('金澤　近江町市場　海鮮通り',1,7,3.8,0x106575)
  let shopIndex=0
  for(const s of [-1,1]) for(const z of [2.2,-2,-6.4]){
    const fish=market.side(seafoodShop(shopIndex++),s*5,z,4.1,2.2)
    if(s<0 && z===-2) market.mark('d5_omicho_brunch','近江町海鮮早午餐','shop',fish,-3,z)
  }
  market.group.add(facades('shopfront',[{x:0,z:-23,w:60,d:8,h:4.8,sides:'s'},...[-1,1].map(s=>({x:s*22,z:0,w:16,d:30,h:4.8,sides:'sn'}))]))
  market.group.add(facades('day',[{x:0,z:-23,w:60,d:8,y:4.8,h:20,sides:'s'},...[-1,1].map(s=>({x:s*22,z:0,w:16,d:30,y:4.8,h:14}))]))
  box(market.group,0x4f5255,0,.004,-15.5,60,.008,6)
  const post=market.put(new Group(),2.6,-10.6,.5,.5)
  rod(post,0x41484e,[0,0,0],[0,2.7,0],.06)
  sign(post,'金沢駅　徒歩約15分',0,2.35,.08,2.6,.5,0x17468f)
  sign(post,'武蔵ヶ辻　バス停',0,1.8,.08,2.6,.4,0x3a4a52)
  market.mark('d5_walk_to_station','走到金澤站（約 15 分鐘）','transit',post,1.4,-9.6,'武藏辻 → 兼六園口・鼓門')

  const kanazawa=zone({...station,id:'d5_kanazawa',title:'金澤駅 兼六園口・鼓門 → 北陸新幹線 11〜14 番のりば',
    offset:[0,0],floorType:'arrivaltile',minZ:-54,maxZ:12,spawn:[0,10,0],backdrop:'alps-snow'})
  const {npc,put,mark,group,paving,banner}=kanazawa
  put(tsuzumimon(),0,-9)
  for(const x of [-5,5]) kanazawa.solid(x,-9,2.6,2.6,'鼓門')
  kanazawaPlaza(kanazawa)
  concourse(kanazawa,-17,-54)
  npc('staff',7.4,-14.4)
  npc('tourist',-7,5,2)
  npc('tourist',4.5,-2,2)
  banner('金沢駅　北陸新幹線　11〜14番のりば ↑',-14.6,8)
  paving(0,-5,.53,25)
  const ic=put(machine('icoca'),3.5,-13,1.35,1.2)
  ticks.push((dt,t,state)=>{
    if(state.icocaBalance!=null) ic.setVisualState({balance:state.icocaBalance})
  })
  mark('d5_icoca_charger','ICOCA 儲值機','kiosk',ic,3.5,-11.9,'確認兩人餘額')
  const jr=platformGate(kanazawa,world,gate(),-18,0,[3,3])
  sign(group,'新幹線eチケット 改札｜15:19 はくたか563号 敦賀',0,2.96,-18,7.6,.68)
  mark('d5_shinkansen_gate','新幹線改札','gate',jr,0,-16.05,'新幹線eチケット 改札｜15:19 早特7')
  const climb=escalatorUp(kanazawa,{z:UP_FROM,rise:PLATFORM})
  kanazawa.setGroundHeight((x,z)=>z<=EDGE?PLATFORM:climb(x,z))
  sign(group,'↑ 11〜14番のりば　福井・敦賀方面',0,3.5,UP_FROM+.4,5.6,.6,0x17468f)
  shinkansenPlatform(kanazawa)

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
  for(const z of [market,kanazawa,transferHall,osaka]) bake(z.group)
}
