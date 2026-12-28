import * as T from 'three'

// Every scene owns its textures. No global GPU resources survive a day change.
export function paint(w,h,draw){
 if(typeof document==='undefined'){
 const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
 t.needsUpdate=true
 return t
 }
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export const glow=(color)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.8,roughness:.32})
export function part(p,g,m,x,y,z){
 const mesh=new T.Mesh(g,m?.isMaterial?m:new T.MeshStandardMaterial({color:m}))
 mesh.position.set(x,y,z);p.add(mesh);return mesh
}
export function box(p,m,x,y,z,w,h,d){
 const mesh=part(p,new T.BoxGeometry(),m,x,y,z)
 mesh.scale.set(w,h,d);return mesh
}
export function ball(p,m,x,y,z,a,b=a,c=a){
 const mesh=part(p,new T.SphereGeometry(1,16,10),m,x,y,z)
 mesh.scale.set(a,b,c);return mesh
}
export function rod(p,m,a,b,r){
 const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
 const mid=new T.Vector3(...a).addScaledVector(dir,.5)
 const mesh=part(p,new T.CylinderGeometry(1,1,1,10),m,...mid.toArray())
 mesh.scale.set(r,dir.length(),r)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return mesh
}
const palette={cedar:0x4c3028,lattice:0x8c3924,thatch:0xa17a49,tenji:0xfcc233,stone:0x909599,cobbles:0xdde7ef,ice:0x6fa7bf,terrazzo:0xd4d3cb,snow:0xf0f7ff,metal:0xbccad5,neon:0x29dfff,asphalt:0x232936,
 // 關西機場 T1 與關西空港站（依現場照片調色）
 arrivaltile:0x85827a,stationtile:0x7f766a,terracotta:0x92594b,greypanel:0x85827d,ribbed:0x5c5d5f}
// 磚縫／板縫的格子：[寬, 高, 縫寬, 縫色, 每格明暗差]
const grids={arrivaltile:[128,128,2,'#5b5954',.05],stationtile:[256,128,2,'#544d44',.07],terracotta:[512,128,3,'#6e3a2d',.03],greypanel:[256,256,3,'#5e5c59',.04]}
// Reuse painted maps only within a synchronous build. Disposing one day
// must never invalidate a texture owned by another active day.
let library
export function withSurfaces(build){
 const previous=library
 library=new Map()
 try { return build() } finally { library=previous }
}
export function surface(type,rx=1,ry=1){
 const key=[type,rx,ry].join('/')
 if(library?.has(key)) return library.get(key)
 let seed=123
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const color=palette[type]
 const map=paint(512,512,c=>{
 const rect=(f,...args)=>{c.fillStyle=f;c.fillRect(...args)}
 const dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
 rect('#'+new T.Color(color).getHexString(),0,0,512,512)
 if(['cedar','lattice','thatch','metal'].includes(type)){
 for(let i=0;i<3200;i++)rect(rand()<.5?'#ffdcad22':'#150f1729',rand()*512,rand()*512,rand()*3,rand()*95)
 if(type==='cedar')for(let x=0;x<512;x+=64){rect('#230f0d',x,0,3,512);rect('#b18156',x+3,0,1,512);dot(x+10,19,3,'#261912')}
 if(type==='lattice')for(let i=0;i<512;i+=24+8){rect('#351a19',i,0,17,512);rect('#ef9355',i+17,0,2,512);if(i%128===0)rect('#712b1b',0,i,512,10)}
 if(type==='thatch')for(let i=0;i<550;i++)dot(rand()*512,rand()**4*80,rand()*15,'#eff6ffcc')
 }else if(grids[type]){
 const [w,h,line,joint,vary]=grids[type]
 for(let y=0;y<512;y+=h)for(let x=0;x<512;x+=w){
 const shade=(rand()-.5)*2*vary
 rect(shade<0?`rgba(0,0,0,${-shade})`:`rgba(255,255,255,${shade})`,x,y,w,h)
 rect(joint,x,y,w,line);rect(joint,x,y,line,h)
 }
 }else if(type==='ribbed'){
 for(let y=0;y<512;y+=16){rect('#2c2e32',0,y,512,6);rect('#6a6c70',0,y+6,512,2)}
 }else if(type==='tenji'){
 for(let x=32;x<512;x+=64)for(let y=32;y<512;y+=64){dot(x,y+4,20,'#b47c0c');dot(x,y,19,'#fff087');dot(x,y+3,17,'#ffd43c')}
 rect('#ac811b',0,0,512,5)
 }else if(type==='cobbles'){
 for(let y=0;y<512;y+=64)for(let x=y%128?-64:0;x<512;x+=128){
 c.beginPath();c.roundRect(x+3,y+4,122,55,12);c.fillStyle='hsl(210 13% '+(64+rand()*20)+'%)';c.fill()
 for(let i=0;i<20;i++)dot(x+rand()*128,y+rand()*10,rand()*9,'#eff8ffbb')
 }
 }else if(type==='ice'){
 for(let i=0;i<850;i++)rect(rand()<.5?'#e5fcff44':'#21476922',rand()*512,rand()*512,rand()*90,rand()*3)
 }else if(type==='asphalt'){
 // PBR 柏油顆粒＋雨後濕潤積水斑塊
 for(let i=0;i<5500;i++)dot(rand()*512,rand()*512,rand()*2.1,rand()<.45?'#46506636':'#0c101855')
 for(let i=0;i<26;i++)dot(rand()*512,rand()*512,24+rand()*58,'#151c2944')
 }else if(type==='neon'){
 c.shadowColor='white';c.shadowBlur=32;c.lineWidth=14;c.strokeStyle='white';c.strokeRect(16,16,480,480)
 }
 // 室內建材只要很淡的雜點，否則大面牆會像飄雪
 const fine=grids[type]||type==='ribbed'
 for(let i=0;i<9000;i++)dot(rand()*512,rand()*512,rand()*(type==='terrazzo'?4:1.6),fine?(rand()<.5?'#ffffff0c':'#00000010'):rand()<.5?'#ffffff38':type==='stone'?'#11213466':'#15213d14')
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry)
 const m=new T.MeshStandardMaterial({map,color:typeof document==='undefined'?color:0xffffff,roughness:({ice:.1,asphalt:.18,metal:.26,terrazzo:.36,arrivaltile:.3,stationtile:.44,greypanel:.5})[type]??.84,metalness:type==='metal'?.62:type==='asphalt'?.44:type==='ice'?.28:0})
 if(type==='neon'){m.emissive.set(color);m.emissiveMap=map;m.emissiveIntensity=1.25}
 if(['stone','cedar','thatch','tenji','cobbles','asphalt','metal','snow'].includes(type)){m.bumpMap=map;m.bumpScale=type==='asphalt'?.035:type==='metal'?.014:.025}
 if(type==='asphalt'||type==='ice') m.roughnessMap=map
 m.name=type
 library?.set(key,m)
 return m
}

export function softMap(){
 return paint(128,128,c=>{
   const fade=c.createRadialGradient(64,64,0,64,64,64)
   fade.addColorStop(0,'white')
   fade.addColorStop(.5,'rgba(255,255,255,.55)')
   fade.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=fade
   c.fillRect(0,0,128,128)
 })
}
/** 柔邊體積光柱（Volumetric Light Cone）：加法混合、無深度寫入，適用於雪霧街燈、點燈投射燈與車燈。 */
export function volumetricCone(color=0xffd28a,radius=2.2,height=6.5,opacity=.16){
 const map=paint(64,128,c=>{
   const g=c.createLinearGradient(0,0,0,128)
   g.addColorStop(0,'rgba(255,255,255,0.92)')
   g.addColorStop(.38,'rgba(255,255,255,0.34)')
   g.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=g;c.fillRect(0,0,64,128)
 })
 const geo=new T.ConeGeometry(radius,height,18,1,true)
 geo.translate(0,-height/2,0)
 const mat=new T.MeshBasicMaterial({color,map,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='volumetric-cone'
 return mesh
}
export class DynamicSign extends T.Group{
 constructor(text,w=3,h=.7,bg=0x123456,fg=0xfff6dc){
 super()
 this.userData.moving=true
 box(this,0x28323e,0,0,-.065,w+.06,h+.06,.115)
 const width=Math.min(2048,Math.max(512,Math.round(w*320))),height=Math.max(96,Math.min(1024,Math.round(width*h/w)))
 const map=paint(width,height,()=>{})
 const face=part(this,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,0)
 this.setText=value=>{
 const str=String(value)
 if(str===this.userData.text)return
 this.userData.text=str;this.name=str
 if(!map.isCanvasTexture)return
 const c=map.image.getContext('2d')
 c.fillStyle=new T.Color(bg).getStyle();c.fillRect(0,0,width,height)
 c.strokeStyle=c.fillStyle=new T.Color(fg).getStyle();c.lineWidth=3
 c.strokeRect(7,7,width-14,height-14)
 const lines=str.split('\n'), step=height*.84/lines.length
 c.font='bold '+Math.floor(step*.79)+'px "Microsoft JhengHei","Yu Gothic","Noto Sans CJK TC",sans-serif'
 c.textAlign='center';c.textBaseline='middle'
 lines.forEach((s,i)=>c.fillText(s,width/2,height*.08+step*(i+.51),width*.92))
 face.material.map.needsUpdate=true
 }
 this.setText(text)
 }
}
export const createSignBoard=(...args)=>new DynamicSign(...args)
export function disposeTree(root){
 const owned=new Set()
 root.traverse(o=>{
 if(o.geometry)owned.add(o.geometry)
 if(o.isInstancedMesh||o.isLight&&o.dispose)owned.add(o)
 for(const m of [o.material].flat())if(m){owned.add(m);for(const t of Object.values(m))if(t?.isTexture)owned.add(t)}
 })
 owned.forEach(r=>r.dispose());root.clear()
}
