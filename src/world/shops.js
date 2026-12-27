import * as T from 'three'
import { box, ball, rod, glow, surface, createSignBoard } from './materials.js'

const oak = 0xb78354, navy = 0x1c3446, gold = 0xe3ae5b, ivory = 0xfff2db
const colors = [0xbc4451, 0x346272, 0xe6a345, 0x6c5082, 0x539280, 0xe68974]
const sides = [-1, 1]

function panel(g, text, x, y, z, w, h, bg = navy, fg = ivory) {
  const sign = createSignBoard(text, w, h, bg, fg)
  sign.position.set(x, y, z)
  g.add(sign)
  return sign
}

const titles = {
  thermal: '發熱衣・HEAT INNER', beanie: '毛帽・KNIT',
  scarf_gloves: '手套圍巾・WOOL', socks: '羊毛襪・SOCKS',
  clothes: '一般物品・服飾', consumables: '消耗品・藥妝零食', shoes: '薄底草履'
}

export function rack(type) {
  const g = new T.Group()
  g.name = titles[type]
  const light = glow(0xffe6ba), wood = surface('cedar')
  const hanging = ['thermal', 'clothes', 'scarf_gloves'].includes(type)
  box(g, wood, 0, 1.16, -.42, 2.98, 2.32, .13)
  box(g, 0xd9c8ae, 0, 1.2, -.34, 2.8, 1.98, .035)
  for (const s of sides) box(g, navy, 1.43*s, 1.2, 0, .14, 2.4, .96)
  panel(g, titles[type], 0, 2.33, .49, 2.92, .41, type==='consumables'?0xb93546:navy)
  const levels = hanging ? [.24, .8, 2.1] : [.24,.86,1.48,2.1]
  for (const y of levels) {
    box(g, oak, 0, y, 0, 2.83, .09, .94)
    box(g, light, 0, y-.045, .46, 2.73, .022, .035)
  }
  if (hanging) {
    rod(g, gold, [-1.42,1.99,0], [1.42,1.99,0], .026)
    for (let i=0;i<3;i++) {
      const x=(i-1)*.88, c=colors[i]
      rod(g, gold, [x,1.99,0], [x,1.86,0], .016)
      for (const s of sides) rod(g, oak, [x,1.87,0], [x+s*.27,1.72,0], .025)
      if (type==='scarf_gloves') {
        ball(g,c,x,1.75,0,.25,.12,.126)
        for (const s of sides) {
          const y=1.35+s*.075
          box(g,c,x+s*.1,y,.1,.194,.71,.075)
          for(let j=0;j<3;j++) box(g,ivory,x+s*.1,y-.25+j*.046,.144,.194,.018,.017)
          for(let j=-2;j<=2;j++) rod(g,c,[x+s*.1+j*.038,y-.35,.11],[x+s*.1+j*.038,y-.42,.1],.012)
          ball(g,c,x+s*.29,1.22,.09,.076,.13,.065)
          ball(g,c,x+s*.36,1.22,.09,.036,.061,.042)
          box(g,ivory,x+s*.29,1.34,.09,.14,.06,.11)
        }
      } else {
        const coat=type==='clothes', cloth=coat?c:[0x272738,ivory,0x91515e][i]
        box(g,cloth,x,1.37,0,.48,.79,.19)
        for (const s of sides) {
          box(g,cloth,x+s*.298,1.42,0,.14,.65,.15).rotation.z=s*.17
          box(g,coat?ivory:cloth,x+s*.091,1.73,.111,.19,.08,.05).rotation.z=s*.54
          if (coat) box(g,navy,x+s*.14,1.2,.106,.14,.032,.025).rotation.z=s*.3
        }
        ball(g,navy,x,1.768,0,.106,.041,.091)
        if (coat) for(let j=0;j<4;j++) ball(g,gold,x,1.56-j*.133,.103,.019)
        box(g,ivory,x+.17,1.57,.122,.062,.093,.014).rotation.z=-.18
      }
    }
  }
  for(let j=0;j<levels.length-1;j++) {
    if (hanging && j>0) break
    const count=type==='consumables'?10:5, y=levels[j]+.05
    for(let i=0;i<count;i++) {
      const x=((i+.5)/count-.5)*2.64, c=colors[(i+j*2)%6]
      if(type==='beanie') {
        ball(g,c,x,y+.139,.07,.184,.194,.184)
        rod(g,c,[x,y,.07],[x,y+.14,.07],.194)
        rod(g,ivory,[x,y+.054,.07],[x,y+.081,.07],.197)
        ball(g,ivory,x,y+.36,.07,.065)
      } else if(type==='socks') {
        for(const s of sides) {
          const a=x+s*.092
          rod(g,c,[a,y+.08,.03],[a,y+.44,.03],.071)
          rod(g,ivory,[a,y+.36,.03],[a,y+.415,.03],.077)
          ball(g,c,a,y+.075,.122,.074,.074,.171)
          ball(g,ivory,a,y+.075,.251,.062,.06,.064)
        }
      } else if(type==='consumables') {
        if(j===1) {
          box(g,c,x,y+.19,.11,.216,.38,.29)
          box(g,ivory,x,y+.23,.26,.163,.142,.017)
          ball(g,c,x,y+.23,.28,.05,.05,.013)
        } else {
          rod(g,ivory,[x,y,.19],[x,y+.32,.19],.102)
          rod(g,c,[x,y+.32,.19],[x,y+.393,.19],.071)
          rod(g,c,[x,y+.088,.19],[x,y+.235,.19],.107)
        }
      } else if(type==='shoes') {
        for (const s of sides) {
          const a=x+s*.112
          ball(g,oak,a,y+.046,.053,.099,.042,.246)
          for(const d of sides) rod(g,c,[a+d*.082,y+.068,.03],[a,y+.149,.19],.021)
          rod(g,c,[a,y+.15,.19],[a,y+.082,.19],.014)
        }
      } else for(let k=0;k<4;k++) {
        box(g,colors[(i+k)%6],x,y+.053+k*.103,.04,.44,.094,.55)
      }
    }
  }
  return g
}

export function stall(type) {
  const g=new T.Group()
  const fish=type==='fish', fruit=type==='fruit'
  const fabric=fish?0x165878:fruit?0xa63640:0x466654
  const wood=surface('cedar')
  g.name=fish?'近江町・海鮮丼':fruit?'宮川朝市・飛驒蘋果':'炭火・みたらし団子'
  for(const s of sides) for(const d of sides) box(g,oak,s*1.84,1.26,d*.85,.115,2.52,.115)
  box(g,wood,0,.44,.33,3.78,.88,1.23)
  box(g,oak,0,.89,.33,3.96,.1,1.31)
  box(g,wood,0,1.57,-.9,3.7,1.86,.095)
  for(let i=0;i<12;i++) {
    const x=(i-5.5)*.33, cloth=i%2?fabric:ivory
    box(g,cloth,x,2.61,0,.33,.075,2.06).rotation.x=.19
    box(g,cloth,x,2.31,.97,.33,.23,.062)
    ball(g,cloth,x,2.2,.97,.165,.103,.031)
  }
  panel(g,g.name,0,2.47,1.02,2.93,.47,fabric)
  for(const s of sides) {
    rod(g,navy,[1.62*s,2.51,.13],[1.62*s,2.06,.13],.014)
    ball(g,glow(0xffb456),1.62*s,1.96,.13,.128,.19,.128)
  }
  for(let i=-2;i<=2;i++) {
    const x=.72*i
    box(g,fish?ivory:oak,x,.987,.37,.676,.094,.91)
    for(const s of sides) box(g,oak,x+s*.32,1.073,.37,.033,.136,.91)
    for(let j=0;j<4;j++) {
      const z=.085+j*.185
      if(fish) {
        const flesh=i%2?0xef824e:0x839ba7
        ball(g,flesh,x,1.127,z,.234,.082,.079)
        for(const s of sides) ball(g,flesh,x+.232,1.127,z+s*.04,.068,.032,.037).rotation.y=-s*.59
        ball(g,navy,x-.152,1.193,z,.019)
      } else if(fruit) {
        for(let k=-1;k<=1;k++) {
          const a=x+k*.179
          ball(g,i%2?0xec9e30:0xba2d35,a,1.12,z,.094,.089,.094)
          ball(g,0x557a36,a+.02,1.213,z,.041,.012,.019)
        }
      } else {
        rod(g,oak,[x-.28,1.135,z],[x+.27,1.135,z],.012)
        for(let k=-1;k<=1;k++) ball(g,0xd89a4c,x+.062+k*.145,1.12,z,.076)
      }
    }
  }
  panel(g,fish?'鮮魚・壽司':fruit?'旬の果物':'飛驒名物',0,.55,.986,1.86,.412,fabric)
  return g
}

export function hotel(text) {
  const g=new T.Group(), wood=surface('cedar'), stone=surface('stone')
  g.name='旅館・受付'
  const warm=glow(0xffd29f)
  box(g,stone,0,5.39,0,7,4.78,4)
  box(g,wood,0,1.5,-1.84,6.92,3,.32)
  for(const s of sides) {
    box(g,stone,3.29*s,1.49,0,.42,3,4)
    box(g,wood,s*2.68,1.53,1.62,.34,3.06,.38)
    for(const y of [.21,2.81]) box(g,gold,s*2.68,y,1.62,.39,.074,.43)
    ball(g,warm,s*2.68,1.78,1.85,.095,.32,.09)
    for(let k=0;k<5;k++) box(g,oak,s*(2+k*.16),1.51,-1.6,.068,3,.135)
    rod(g,navy,[s*2,3,0],[s*2,2.47,0],.024)
    ball(g,warm,s*2,2.38,0,.24,.147,.24)
    for(let i=0;i<4;i++) {
      box(g,oak,s*2.2,.21+i*.2,-1.15,.1,.2,.78)
    }
  }
  box(g,0x9b3336,0,.01,.3,3,.019,3.38)
  box(g,wood,0,.55,.755,3.79,1.1,.91)
  for(let i=-12;i<=12;i++) box(g,oak,i*.145,.54,1.22,.053,.94,.042)
  box(g,navy,0,1.13,.755,3.98,.094,1.02)
  box(g,gold,0,1.066,1.25,3.88,.025,.031)
  panel(g,'受付  RECEPTION',0,.64,1.31,1.97,.318)
  box(g,navy,-1,1.39,.69,.59,.382,.087)
  rod(g,navy,[-1,1.15,.69],[-1,1.36,.69],.047)
  ball(g,gold,.64,1.19,1,.121,.099,.121)
  ball(g,gold,.64,1.29,1,.035)
  box(g,ivory,1.21,1.192,.94,.45,.025,.294).rotation.y=.17
  box(g,navy,0,3.25,1.98,7,.72,.52)
  box(g,warm,0,2.923,2.244,6.85,.038,.021)
  const sign=panel(g,text,0,3.28,2.291,5.97,.56)
  g.setText=value=>sign.setText(value)
  for(const y of [4.59,6.59]) {
    for(let i=-2;i<=2;i++) {
      box(g,navy,i*1.31,y,2.025,1.149,1.57,.127)
      box(g,(i+(y>6?1:0))%3?warm:0x46617a,i*1.31,y,2.1,.996,1.43,.034)
      box(g,navy,i*1.31,y,2.13,.067,1.47,.051)
      box(g,ivory,i*1.31,y-.77,2.15,1.21,.084,.27)
    }
  }
  box(g,navy,0,7.83,0,7.15,.228,4.33)
  return g
}

export function stop(text) {
  const g=new T.Group()
  g.name='バス停'
  rod(g,0x4d5762,[0,0,0],[0,.14,0],.343)
  rod(g,ivory,[0,.14,0],[0,2.55,0],.049)
  rod(g,0xb53e37,[0,2.29,-.085],[0,2.29,.085],.482)
  rod(g,ivory,[0,2.29,.085],[0,2.29,.093],.426)
  panel(g,'BUS',0,2.29,.12,.735,.326,0xb53e37)
  box(g,navy,0,1.213,0,.96,1.074,.154)
  panel(g,text,0,1.48,.135,.886,.467)
  box(g,ivory,0,.981,.091,.839,.441,.034)
  for(let i=0;i<5;i++) box(g,i===0?0xc14236:navy,0,1.134-.078*i,.117,.732,.022,.017)
  return g
}

// Local +Z faces the street. Rotate the collision footprints with the shop.
export function walkInStore(ctx,x,z,width,depth,title,color,turn=0,lobby=false) {
  const g=ctx.put(new T.Group(),x,z,0,0,turn*Math.PI/2)
  const a=width/2,b=depth/2,wing=a-2
  const glass=new T.MeshStandardMaterial({color:0xbbeaff,transparent:true,opacity:.21,depthWrite:false})
  function wall(mat,u,v,w,d,h=4.6) {
    box(g,mat,u,h/2,v,w,h,d)
    if(turn) ctx.solid(x+turn*v,z-turn*u,d,w,title)
    else ctx.solid(x+u,z+v,w,d,title)
  }
  const trim=lobby?surface('cedar'):ivory
  wall(trim,0,-b,width,.22)
  box(g,ivory,0,4.65,0,width,.18,depth)
  box(g,surface(lobby?'cedar':'terrazzo',5,6),0,.012,0,width,.02,depth)
  panel(g,title,0,3.86,b+.16,width,1.28,color,0xffffff)
  for(const s of sides){
    wall(trim,s*a,0,.2,depth)
    wall(glass,s*(2+wing/2),b,wing,.14)
    for(const u of [2,a,(a+2)/2]) box(g,navy,s*u,1.65,b,.09,3.3,.19)
    box(g,glow(0xfff4dc),s*(2+wing/2),1,b+.09,wing,.05,.02)
    for(let v=2-b;v<b;v+=3.5) box(g,glow(lobby?0xffdd99:0xfffaff),s*a*.48,4.53,v,2,.06,1.1)
    if(lobby) continue
    const u=s*(a-.5)
    wall(navy,u,0,.72,depth-6,2.25)
    for(let i=0;i<5;i++){
      const y=.32+i*.42
      box(g,ivory,u,y,0,.93,.055,depth-6)
      for(let j=0;j<Math.floor((depth-6)/.57);j++)
        box(g,colors[(i+j)%6],u-s*.39,y+.17,3.3-b+j*.57,.13,.29,.49)
    }
    box(g,new T.MeshStandardMaterial({color:0x96b6cc,metalness:.55,roughness:.08}),s*(a-2),1.44,-b+.14,2,2.7,.06)
    if(title.includes('藥')) continue
    const mx=s*(a-1.55),mz=b-1.3
    wall(navy,mx,mz,1,1,.15)
    ball(g,ivory,mx,1.91,mz,.17,.21,.18)
    ball(g,color,mx,1.29,mz,.32,.5,.21)
    for(const t of sides){
      rod(g,navy,[mx+t*.14,.16,mz],[mx+t*.12,1,mz],.105)
      rod(g,color,[mx+t*.26,1.59,mz],[mx+t*.42,.94,mz],.098)
    }
  }
  return g
}
