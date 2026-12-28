import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { box, ball, rod, surface, glow, createSignBoard } from './materials.js'

const ink = 0x152637, milk = 0xeff5f6, teal = 0x00888b, blue = 0x1356a8, gold = 0xffbe32
const sides = [-1, 1]

function group(name) {
  const g = new T.Group()
  g.name = name
  return g
}
function panel(g, text, x, y, z, w, h, bg = ink, fg = milk) {
  const p = createSignBoard(text, w, h, bg, fg)
  p.position.set(x, y, z)
  g.add(p)
  return p
}
function shell(g, m, x, y, z, w, h, d, radius = .05) {
  const obj = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius),
    m.isMaterial ? m : new T.MeshStandardMaterial({color:m, roughness:.35}))
  obj.position.set(x,y,z)
  g.add(obj)
  return obj
}

export function machine(type) {
  const [title, prompt, accent, paper] = {
    ticket:['EPARK 16:30 夕食発券機','16:30　候位 — 組',0x932b24,0xffe5ad],
    icoca:['ICOCA｜チャージ','儲值　＋ ¥1,000',blue,gold],
    customs:['税関 CUSTOMS','護照掃描　PASSPORT',teal,milk]
  }[type]
  const g = group(type)
  const steel = surface('metal')
  const ticket = type === 'ticket'
  const customs = type === 'customs'
  const trim = ticket ? surface('cedar') : steel
  box(g,ink,0,.07,0,1.22,.14,.91)
  shell(g,trim,0,1,-.12,1.27,1.94,.73,.09)
  shell(g,accent,0,.56,.31,1.22,.87,.31)
  box(g,ink,0,.48,.47,1.05,.49,.02)
  box(g,steel,0,.49,.49,.98,.42,.025)
  for (let i=0;i<5;i++) box(g,ink,-.2,.36+i*.048,.506,.45,.016,.01)
  ball(g,ink,.38,.51,.51,.045,.045,.01)
  for (const s of sides) {
    box(g,accent,s*.58,1.42,.28,.1,.91,.16)
    box(g,glow(paper),s*.58,1.43,.366,.025,.76,.012)
  }
  shell(g,accent,0,1.988,-.02,1.3,.34,.81)
  panel(g,title,0,1.99,.41,1.21,.25,accent,paper)
  const screen = group('touchscreen')
  screen.position.set(0,1.434,.32)
  screen.rotation.x = -.155
  g.add(screen)
  shell(screen,ink,0,0,0,1,.72,.075)
  const status = panel(screen,prompt,0,.145,.058,.884,.268,ink,paper)
  for(const s of sides) panel(screen,s<0?'中文':'日本語',s*.218,-.134,.055,.39,.134,accent,milk)
  box(screen,glow(paper),0,-.278,.045,.844,.015,.01)
  shell(g,trim,0,.966,.29,1.3,.16,.49)
  const lamps = {}
  if (customs) {
    shell(g,ink,0,2.39,0,1.32,.5,.35)
    for(const [key,y,color,text] of [
      ['green',2.28,0x28ff92,'緑ランプ：検査不要'],
      ['red',2.5,0xff374b,'赤ランプ：税関現物確認']
    ]) {
      ball(g,0x364151,-.52,y,.18,.096,.096,.04)
      const lens = ball(g,glow(color),-.52,y,.2,.092,.092,.055)
      lens.name='customs-'+key
      lens.userData.moving=true
      lens.visible=false
      lamps[key]=lens
      panel(g,text,.1,y,.19,1,.19,ink,color)
    }
    g.userData.lamp='idle'
    box(g,ink,0,1.051,.343,.81,.021,.35)
    box(g,new T.MeshPhysicalMaterial({color:0x71cabe,roughness:.08,metalness:.34,clearcoat:1}),
      0,1.066,.343,.73,.014,.306)
    const line = box(g,glow(0x58ffe3),0,1.079,.34,.71,.009,.013)
    line.userData.moving = true
    g.tick = (dt,t) => { line.position.z = .34+.136*Math.sin(t*2.5) }
    for (const s of sides) box(g,glow(0xb8fff0),s*.42,1.06,.33,.018,.015,.32)
    panel(g,'電子退稅　TAX FREE',0,.805,.484,.83,.145,ink)
  } else {
    shell(g,ink,-.17,.818,.477,.73,.18,.095)
    box(g,glow(paper),-.17,.825,.526,.61,.025,.01)
    if(ticket) {
      box(g,milk,-.16,.776,.551,.28,.155,.009).rotation.x = -.38
      for(let i=0;i<3;i++) box(g,ink,-.16,.78-i*.024,.558+i*.01,.17,.008,.006)
      ball(g,glow(gold),.388,.816,.483,.102,.102,.041)
    } else {
      box(g,gold,.36,.805,.478,.303,.19,.037)
      box(g,ink,.36,.83,.501,.22,.034,.016)
      for(let i=0;i<12;i++) box(g,ink,.28+i%3*.081,1.056,.256+Math.floor(i/3)*.068,.057,.024,.05)
      panel(g,'IC',-.285,.978,.555,.33,.116,blue,gold)
    }
  }
  g.setVisualState = ({label,clock,queue,balance,lamp}) => {
    if(customs && lamp != null) {
      g.userData.lamp=lamp
      for(const key of Object.keys(lamps)) lamps[key].visible=key===lamp
    }
    if(label != null) status.setText(String(label))
    else if(ticket && (clock != null || queue != null)) status.setText(`${clock ?? '16:30'}　候位 ${queue ?? '—'} 組`)
    else if(type==='icoca' && balance!=null) status.setText('餘額 ¥'+balance)
  }
  return g
}

export function lockers() {
  const g = group('coin-lockers')
  const steel = surface('metal')
  box(g,0x3d5570,0,1.2,-.06,4,2.4,.87)
  box(g,steel,0,2.44,.04,4.16,.08,1.08)
  for(let i=0;i<6;i++) for(let j=0;j<2;j++) {
    const x=(i-2.5)*.654, y=.617+j*1.105
    box(g,i===2?teal:milk,x,y,.4,.633,1.084,.09)
    panel(g,String(1+i+j*6).padStart(2,'0'),x-.196,y+.404,.46,.17,.106)
    for (let k=0;k<3;k++) box(g,ink,x,y-.345+k*.047,.448,.31,.015,.007)
    box(g,steel,x+.194,y,.46,.126,.35,.039)
    box(g,ink,x+.194,y+.09,.482,.079,.029,.01)
    rod(g,ink,[x+.194,y-.1,.513],[x+.194,y+.032,.513],.018)
    if(i!==2 || j!==1) ball(g,glow(0x41eead),x+.194,y+.14,.485,.023,.023,.009)
  }
  const led = ball(g,new T.MeshBasicMaterial(),-.133,1.862,.485,.028,.028,.009)
  led.name='locker-led'
  led.userData.moving=true
  const sign = panel(g,'',0,2.379,.41,3.92,.311,ink,gold)
  g.setVisualState = ({locked,stored,completed}) => {
    const state = stored ?? locked ?? completed ?? g.userData.stored
    g.userData.stored = !!state
    led.material.color.set(state?0xff6541:0x41eead)
    sign.setText('白川郷　大型寄物櫃　'+(state?'已寄放｜施錠':'空き｜可寄放'))
  }
  g.setVisualState({})
  return g
}

export function gate(defaultLabel='新幹線eチケット',errorLabel='改札エラー') {
  const g = group('JR')
  const steel = surface('metal')
  const led = new T.MeshBasicMaterial()
  const blades = []
  for(const s of sides) {
    const x = s*1.18
    shell(g,ink,x,.49,0,.62,.98,2,.116)
    shell(g,steel,x,.53,0,.61,.77,2.012,.084)
    shell(g,teal,x,.972,0,.62,.159,1.984)
    box(g,ink,x,1.055,.49,.442,.024,.717)
    ball(g,glow(0x63defe),x,1.081,.593,.158,.012,.158)
    ball(g,ink,x,1.092,.593,.117,.008,.117)
    panel(g,'IC',x,1.106,.59,.172,.128,blue).rotation.x=-Math.PI/2
    const light = box(g,led,x,.87,1.009,.454,.091,.029)
    light.name='gate-led'
    light.userData.moving=true
    box(g,ink,x,.502,1.01,.441,.423,.019)
    for(const d of sides) box(g,led,x+d*.066,.517,1.025,.187,.047,.016).rotation.z=-d*.72
    const pivot = group(s<0?'flap-left':'flap-right')
    pivot.userData.moving=true
    pivot.position.set(.87*s,.563,.077)
    g.add(pivot)
    shell(pivot,0xc93349,-.418*s,0,0,.836,.57,.079)
    box(pivot,milk,-.417*s,.144,.042,.751,.055,.009)
    blades.push([pivot,s])
  }
  const display = panel(g,'',1.18,1.205,-.11,.92,.245)
  const state={open:false,error:false,label:''}
  g.setVisualState = patch => {
    if(patch.open && patch.error == null) state.error=false
    if(patch.error) state.open=false
    if(patch.open != null || patch.error != null) state.label=''
    Object.assign(state,patch)
    g.userData.open=!!state.open && !state.error
    led.color.set(state.error?0xff3131:0x39ff96)
    display.setText(state.label || (state.error?errorLabel:defaultLabel))
  }
  g.tick = dt => {
    for (const [pivot,s] of blades) {
      const desired=g.userData.open?-s*Math.PI*.5:0
      pivot.rotation.y=T.MathUtils.damp(pivot.rotation.y,desired,12,dt)
    }
  }
  g.setVisualState({})
  return g
}

function register(g,x,accent,title,readout='¥　0') {
  const steel = surface('metal')
  shell(g,milk,x,.507,0,2.26,1.014,1.5,.102)
  box(g,accent,x,.529,.748,2.182,.57,.02)
  panel(g,title,x,.525,.775,1.904,.334,accent)
  shell(g,steel,x,1.014,0,2.302,.115,1.54)
  box(g,glow(0xffe3ad),x,.93,.753,2.087,.027,.013)
  rod(g,ink,[x+.55,1.067,0],[x+.55,1.47,0],.05)
  shell(g,ink,x+.55,1.447,0,.76,.449,.094).rotation.x=-.121
  panel(g,readout,x+.55,1.448,.065,.625,.28,ink,0x78ffdb).rotation.x=-.121
  box(g,ink,x+.561,1.101,.491,.334,.062,.376)
  for(let i=0;i<9;i++) box(g,steel,x+.47+i%3*.088,1.139,.411+Math.floor(i/3)*.082,.065,.014,.067)
}

export function checkout() {
  const g=group('tax-free')
  for(const s of sides) {
    const x=s*1.21
    register(g,x,s<0?0xb13739:blue,s<0?'消耗品｜藥妝零食':'服飾｜一般物品')
    rod(g,ink,[s*2.13,1,-.62],[s*2.13,2.513,-.62],.034)
    if(s<0) for(let i=0;i<4;i++){
      const px=x-.84+.196*i
      rod(g,i%2?milk:gold,[px,1.078,.28],[px,1.401,.28],.081)
      rod(g,0xb13739,[px,1.398,.28],[px,1.467,.28],.052)
    }
    else for(let i=0;i<4;i++) shell(g,[teal,gold,ink,milk][i],x-.4,1.139+i*.122,.21,.77,.131,.651)
  }
  panel(g,'免稅櫃台　TAX FREE',0,2.451,-.58,4.76,.513,0xb13739)
  return g
}

export function baggage() {
  const g=group('Baggage Drop')
  register(g,-1.26,blue,'行李託運　BAGGAGE DROP','CHECK-IN')
  box(g,ink,1.053,.175,0,2.141,.35,1.98)
  for(const s of sides) box(g,surface('metal'),1.053+s*1.034,.278,0,.112,.381,2)
  for(let i=0;i<16;i++) rod(g,0x506274,[.082,.336,-.934+.124*i],[2.03,.336,-.934+.124*i],.059)
  const bag=group('hold luggage')
  g.add(bag)
  bag.userData.moving=true
  for(const s of sides) {
    ball(bag,ink,1.05+s*.37,.464,.21,.078,.078,.072)
    rod(bag,ink,[1.05+s*.163,1.42,0],[1.05+s*.163,1.584,0],.027)
  }
  rod(bag,ink,[.887,1.584,0],[1.213,1.584,0],.034)
  shell(bag,0xe86f32,1.05,1,0,.991,.99,.61,.11)
  for(let i=0;i<6;i++) shell(bag,0xff9856,.704+i*.138,1,.299,.05,.75,.047)
  box(bag,milk,1.313,1,.33,.12,1,.013)
  for (const s of sides) rod(g,ink,[s*2.25,0,-.83],[s*2.25,3.18,-.83],.06)
  panel(g,'A　國際線　CHECK-IN',0,2.911,-.7,4.88,.709,blue)
  g.setVisualState = ({completed}) => { if(completed!==undefined) bag.visible=!completed }
  return g
}

export function aquarium() {
  const g=group('海遊館')
  const light=glow(0x5cfcff)
  for(const s of sides) {
    const x=s*2.62
    shell(g,blue,x,1.76,0,.74,3.52,.8,.15)
    for(const side of sides) box(g,light,x+side*.28,1.74,.4,.044,3.35,.036)
    for(let i=0;i<9;i++) {
      const bubble=new T.Mesh(new T.TorusGeometry(.055+.04*Math.cos(i),.012,6,20),light)
      bubble.position.set(x+.118*Math.sin(2*i),.32+i*.324,.41)
      g.add(bubble)
    }
  }
  const arc = a => [2.62*Math.cos(a),3.3+1.36*Math.sin(a),0]
  for(let i=0;i<24;i++){
    const a=arc(i*Math.PI/24), b=arc((i+1)*Math.PI/24)
    rod(g,blue,a,b,.369)
    rod(g,light,[a[0],a[1],.365],[b[0],b[1],.365],.035)
  }
  panel(g,'海遊館 2027/1/13–1/14 施設点検休館',0,3.125,.26,4.88,.652,0x034089,0xa1fff8)
  const shark=group('whale shark')
  g.add(shark)
  shark.position.set(.13,4.114,.442)
  shark.rotation.z=-.063
  const hide=0x296da3
  ball(shark,hide,-.567,0,0,1.53,.525,.43)
  ball(shark,0xd5faff,-.6,-.19,0,1.411,.345,.415)
  ball(shark,hide,-.626,.061,0,1.483,.461,.442)
  ball(shark,hide,.723,.032,0,.99,.189,.18)
  // Caudal crescent, dorsal and swept pectoral fins.
  function fin(points,z) {
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.07,bevelThickness:.025,bevelSize:.022,bevelSegments:2}),
      new T.MeshStandardMaterial({color:hide}))
    mesh.position.z=z
    shark.add(mesh)
  }
  fin([[1.29,.083],[1.92,.74],[1.764,.046],[2.048,-.504],[1.29,-.057]],-.05)
  fin([[-.35,.379],[.22,.911],[.339,.514],[.64,.281]],-.05)
  fin([[-.804,-.099],[.055,-.671],[-.036,-.148]],.362)
  ball(shark,ink,-1.869,-.132,.188,.207,.038,.065)
  ball(shark,ink,-1.637,.064,.346,.069,.069,.038)
  ball(shark,milk,-1.654,.087,.381,.019,.019,.012)
  for(let i=0;i<15;i++) for(let j=0;j<4;j++){
    const a=.283*j+.128*(i%2), x=-1.381+.149*i
    const r=Math.sqrt(1-((x+.626)/1.483)**2)
    ball(shark,milk,x,.061+.461*r*Math.sin(a),.442*r*Math.cos(a),.028,.028,.022)
  }
  shark.userData.moving=true
  g.tick=(dt,t)=>{shark.position.y=4.114+.073*Math.sin(t*1.45)}
  return g
}

export function notice(){
  const g=group('休館日')
  for(const s of sides) for(const d of sides)
    rod(g,ink,[s*.577,0,d*.47],[s*.577,2,0],.047)
  panel(g,'海遊館\n2027/1/13–1/14\n施設点検休館',0,1.283,.244,1.46,1.055,0xbb2423).rotation.x=-.232
  for(let i=-3;i<=3;i++) box(g,gold,i*.183,.548,.36,.102,.246,.052).rotation.z=-.41
  return g
}

export function terminal(){
  const g=group('KIX T1')
  const steel=surface('metal')
  const glass=new T.MeshPhysicalMaterial({color:0x8dcedb,transparent:true,opacity:.29,roughness:.15,depthWrite:false})
  const lights=glow(0xfafffa)
  // Asymmetric wing section, deeper near the crown. Warren trusses span each bay.
  function section(i) {
    const u=i/20
    return [-13+26*u,7.66+4.48*Math.sin(Math.PI*Math.pow(u,.76))-1.45*u]
  }
  for(let i=0;i<20;i++){
    const [x,y]=section(i),[a,b]=section(i+1)
    box(g,i%5===2?glass:milk,(x+a)/2,(y+b)/2+.13,0,Math.hypot(a-x,b-y)+.01,.122,40)
      .rotation.z=Math.atan2(b-y,a-x)
    rod(g,steel,[x,y,-20],[x,y,20],.074)
    if(i%5===2) box(g,lights,x,y-1.48,0,.154,.052,40)
  }
  for(let z=-20;z<=20;z+=5){
    for(let i=0;i<20;i++){
      const [x,y]=section(i),[a,b]=section(i+1)
      const low=[(x+a)*.5,(y+b)*.5-.61-.64*Math.sin(Math.PI*(i+.5)/20),z]
      rod(g,milk,[x,y,z],[a,b,z],.087)
      for(const p of [[x,y,z],[a,b,z]]) rod(g,steel,p,low,.039)
      if(i<19) {
        const [c,d]=section(i+2)
        rod(g,milk,low,[(a+c)*.5,(b+d)*.5-.61-.64*Math.sin(Math.PI*(i+1.5)/20),z],.083)
      }
      if(i%5===2) rod(g,steel,[x,y,z],[x,y-1.48,z],.022)
    }
    for(const s of sides) {
      const h=section(s<0?0:20)[1]
      rod(g,steel,[s*13,0,z],[s*13,h,z],.146)
      rod(g,milk,[s*13,h-3.7,z],[s*10.39,section(s<0?2:18)[1]-.9,z],.115)
      if(z<20) box(g,glass,s*13,h*.5,z+2.5,.049,h,5)
    }
  }
  for(const s of sides) for(let y=1;y<6;y+=2)
    rod(g,steel,[s*13,y,-20],[s*13,y,20],.043)
  return g
}

export function vendingMachine() {
  const g = group('自動販売機')
  const red = 0xc51c31, cold = glow(0x66dcff), hot = glow(0xff7331)
  shell(g, red, 0, .98, 0, 1.28, 1.88, .74)
  box(g, ink, 0, .06, 0, 1.2, .12, .7)
  box(g, glow(0xe5f6ff), 0, 1.36, .375, 1.15, .92, .03)
  const cans = [blue, teal, gold, red, milk, 0x713829, 0x8ac347]
  for (let row = 0; row < 3; row++) {
    const y = 1.06 + row * .3
    box(g, ink, 0, y - .12, .435, 1.14, .065, .105)
    for (let i = 0; i < cans.length; i++) {
      const x = (i - 3) * .155
      rod(g, cans[(i + row * 2) % cans.length], [x,y-.085,.435], [x,y+.075,.435], .053)
      rod(g, milk, [x,y+.075,.435], [x,y+.087,.435], .05)
      box(g, milk, x, y, .487, .068, .026, .005)
      ball(g, row ? cold : hot, x, y-.12, .49, .042, .016, .009)
    }
  }
  panel(g, 'あったかい　¥140', -.205, .76, .383, .69, .14, red)
  shell(g, ink, .37, .68, .405, .34, .32, .1)
  box(g, cold, .37, .75, .46, .22, .06, .01)
  box(g, gold, .37, .61, .46, .15, .035, .02)
  shell(g, ink, 0, .305, .382, 1.04, .27, .045)
  box(g, 0x394452, 0, .32, .408, .94, .16, .012)
  return g
}
