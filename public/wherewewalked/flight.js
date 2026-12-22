import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'
import {world,dispose} from './snow.js'
const {sin,cos,PI,atan2,hypot,max,min}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const $=id=>document.getElementById(id)
const V=T.Vector3
function phoenix(){
 const body=new T.Group(),wings=[],tails=[]
 const ruby=0xc32b37,orange=0xff7631,gold=0xffcb54,cream=0xfff4d9
 function oval(parent,color,x,y,z,a,b,c){
  const mesh=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color,flatShading:true,roughness:.85}))
  mesh.scale.set(a,b,c);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 oval(body,ruby,0,0,0,.47,.44,1.08)
 oval(body,orange,0,.16,-.33,.43,.42,.72)
 oval(body,gold,0,.46,-.8,.4,.4,.46)
 oval(body,0xe68d39,0,.4,-1.21,.2,.13,.26)
 for(const s of [-1,1]){
  oval(body,0x301a2e,.31*s,.52,-1.04,.07,.085,.075)
  const arm=new T.Group(),tip=new T.Group()
  body.add(arm);arm.position.set(.25*s,.15,-.25)
  arm.add(tip);tip.position.set(1.14*s,0,-.24)
  wings.push({arm,tip,s})
  for(let i=0;i<8;i++){
   const feather=oval(arm,i%2?orange:0xff9334,s*(.15+i*.14),-.02,.21-i*.026,.26,.089,.75-i*.026)
   feather.rotation.y=.25*s
  }
  oval(arm,ruby,s*.55,.08,-.18,.83,.16,.41).rotation.y=s*.21
  oval(arm,gold,s*.6,.19,-.1,.68,.07,.12).rotation.y=s*.21
  for(let i=0;i<9;i++){
   const length=1.94-i*.105
   const angle=.14+i*.166
   const f=oval(tip,[cream,gold,0xffa82d,orange,ruby][min(4,Math.floor(i/2))],s*cos(angle)*length*.49,-.025*i,sin(angle)*length*.49-.21,.185,.068,length*.59)
   f.rotation.y=s*(PI/2-angle)
  }
  oval(tip,orange,.32*s,.02,-.03,.67,.13,.36)
 }
 for(let i=-2;i<=2;i++){
  const ribbon=new T.Group()
  body.add(ribbon);ribbon.position.set(.14*i,0,.58);ribbon.rotation.y=i*.16
  const len=2.8-Math.abs(i)*.47
  oval(ribbon,i%2?ruby:orange,0,0,len/2,.19,.075,len/2)
  oval(ribbon,gold,0,.043,len*.79,.12,.048,len*.24)
  tails.push(ribbon)
 }
 const cap=new T.Group()
 body.add(cap);cap.position.set(0,.73,-.8)
 const crown=new T.Mesh(new T.ConeGeometry(.445,.8,14),new T.MeshStandardMaterial({color:0xf32137}))
 crown.rotation.z=-.25;crown.position.set(.1,.33,0);cap.add(crown)
 oval(cap,0xee2435,.29,.58,.03,.34,.13,.16).rotation.z=-.4
 for(let i=0;i<16;i++)oval(cap,cream,.395*cos(i*.393),0,.395*sin(i*.393),.131,.125,.13)
 const pom=oval(cap,cream,.58,.38,.06,.2,.2,.2)
 return {body,animate(t,bank){
  const cycle=t*4.8,beat=.18+.82*max(0,sin(t*1.24))
  for(const {arm,tip,s} of wings){
   arm.rotation.z=s*(.13+beat*.51*sin(cycle))
   tip.rotation.z=s*(-.12+beat*.52*sin(cycle-1.23))
   tip.rotation.x=beat*.15*cos(cycle)
  }
  body.rotation.z=-bank*.58
  body.rotation.x=.05+.047*cos(cycle)
  tails.forEach((r,i)=>{r.rotation.x=.1+.13*sin(t*3+i*.56);r.rotation.y=(i-2)*.165+.075*sin(t*2+i*.32)})
  pom.position.y=.37+.09*sin(cycle-.6)
 }}
}
function sky(scene){
 const c=document.createElement('canvas');c.width=1536;c.height=768
 const g=c.getContext('2d'),gradient=g.createLinearGradient(0,0,0,768)
 for(const [t,col] of [[0,'#162e60'],[.13,'#625f9c'],[.26,'#f49c94'],[.33,'#ffe2b3'],[.52,'#d6c7db'],[1,'#94a8d2']])gradient.addColorStop(t,col)
 g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height)
 // A painted alpine horizon behind the georeferenced streets.
 const halo=g.createRadialGradient(1120,102,12,1120,102,109)
 halo.addColorStop(0,'#fff8c899');halo.addColorStop(1,'#fff9ee00')
 g.fillStyle=halo;g.fillRect(990,0,260,235)
 g.beginPath();g.ellipse(1120,102,30,23,0,0,PI*2);g.fillStyle='#fff7d9';g.fill()
 for(let i=0;i<135;i++){
  g.fillStyle='#fff9ecbd';g.fillRect(Math.random()*1536,Math.random()*143,i%3+1,2)
 }
 for(let i=0;i<2;i++){
  g.beginPath();g.moveTo(0,240)
  for(let x=0;x<=1540;x+=10){
   const y=155+i*20+17*sin(x*.023+i)+13*sin(x*.013)+6*sin(x*.07+i)+4*cos(x*.19)
   g.lineTo(x,y)
  }
  g.lineTo(1540,240);g.fillStyle=i?'#dfbac7':'#b893b9';g.fill()
 }
 scene.background=new T.CanvasTexture(c);scene.background.colorSpace=T.SRGBColorSpace
 scene.fog=new T.FogExp2(0xe4bfcd,.008)
 scene.add(new T.HemisphereLight(0xffedd4,0xd2caff,2.1))
 const sun=new T.DirectionalLight(0xffe1ae,2.2)
 sun.position.set(6,8,4);scene.add(sun)
 const snow=new T.BufferGeometry(),flakes=new Float32Array(2400)
 for(let i=0;i<flakes.length;i++)flakes[i]=Math.random()*64-32
 snow.setAttribute('position',new T.BufferAttribute(flakes,3))
 const dot=document.createElement('canvas');dot.width=dot.height=32
 const pen=dot.getContext('2d')
 pen.fillStyle='white';pen.beginPath();pen.arc(16,16,14,0,PI*2);pen.fill()
 const points=new T.Points(snow,new T.PointsMaterial({map:new T.CanvasTexture(dot),size:.14,color:0xfff8f1,transparent:true,opacity:.84,depthWrite:false}))
 scene.add(points)
 return (dt,camera)=>{
  points.position.copy(camera.position)
  for(let i=1;i<flakes.length;i+=3){
   flakes[i]-=dt*(1+i%5*.33)
   if(flakes[i]<-32)flakes[i]=32
  }
  snow.attributes.position.needsUpdate=true
 }
}
function locations({map,city,homes,parks,walks}){
 const options=[]
 const add=(name,p,yaw=0)=>options.push({name,p,yaw})
 if(map.getZoom()>=14||city==='World'&&map.getZoom()>6) add('Here on the map',map.getCenter().toArray(),map.getBearing()*PI/180)
 const polk=()=>add('Polk Street · SF',[-122.420715,37.790665],-.157)
 const kits=()=>add('Kitsilano · Vancouver',[-123.16424,49.26400],PI/2+.026)
 if(city==='Vancouver')kits()
 else if(city==='San Francisco')polk()
 else if(homes[city])add(city,homes[city])
 else if(city!=='World'&&city!=='National Parks')add(city,map.getCenter().toArray())
 else if(city==='National Parks')add('Jasper',parks.Jasper)
 if(city!=='San Francisco')polk()
 if(city!=='Vancouver')kits()
 for(const w of walks){
  if(w.mode==='transit')continue
  const [a,b]=w.line
  add(w.name,a,atan2((b[0]-a[0])*cos(a[1]*PI/180),b[1]-a[1]))
 }
 for(const [name,p] of Object.entries({...homes,...parks}))if(!options.some(o=>o.name===name))add(name,p)
 return options
}
export async function launch(context){
 const {signal,walks,stops}=context
 const view=$('winter'),weather=$('weather'),destination=$('destination'),pilot=$('pilot'),pause=$('pause')
 const choices=locations(context)
 destination.replaceChildren(...choices.map(({name},i)=>new Option(name,i)))
 const renderer=new T.WebGLRenderer({antialias:devicePixelRatio<=1,powerPreference:'high-performance'})
 let quality=min(devicePixelRatio,1.45)
 renderer.setPixelRatio(quality)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.16,1100)
 const bird=phoenix(),snow=sky(scene)
 scene.add(bird.body)
 const canvas=renderer.domElement
 view.prepend(canvas)
 function resize(){
  const w=view.clientWidth,h=view.clientHeight
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(min(quality,Math.sqrt(1900000/(w*h))))
  renderer.setSize(w,h,false)
  scene.background.repeat.x=min(1,w/h/1.55)
  scene.background.offset.x=(1-scene.background.repeat.x)*.77
  bird.body.scale.setScalar(clamp(camera.aspect*.78,.48,1))
 }
 resize()
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 on(window,'resize',()=>{resize();lastFramePaused=false})
 let highlights=[]
 let tileSession,area,route,center,loading,frame,paused=false,clock=0,last=0
 let lastFramePaused=false
 let x=0,z=0,y=12,yaw=0,bank=0,speed=0,alt=12,drag=null,turn=0,lift=0
 const keys=new Set()
 signal.addEventListener('abort',()=>{
  tileSession?.abort();cancelAnimationFrame(frame)
  scene.background.dispose();dispose(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove()
 },{once:true})
 const data=await fetch('https://tiles.openfreemap.org/planet',{signal}).then(r=>r.json())
 signal.throwIfAborted()
 function setPause(value){
  paused=value
  pause.textContent=value?'▷':'❚❚'
  pause.title=value?'Resume':'Pause'
  pause.setAttribute('aria-label',pause.title+' flight')
 }
 async function rebuild(){
  const session=tileSession
  loading=true
  const next=[x,z]
  try{
   const built=await route.load(next)
   if(session.signal.aborted){dispose(built.group);return}
   if(area){scene.remove(area.group);dispose(area.group)}
   lastFramePaused=false;area=built;scene.add(area.group);center=next
   weather.textContent='';loading=false
  }catch(e){
   if(session.signal.aborted)return
   console.error(e)
   weather.textContent='Couldn’t load this area. Tap ↺ to retry.'
   setPause(true)
  }
 }
 function start(){
  tileSession?.abort();tileSession=new AbortController()
  const place=choices[destination.selectedIndex]
  route=world(place.p,data.tiles[0],walks,tileSession.signal)
  highlights=stops.map(([lon,lat,name])=>({p:route.local([lon,lat]),name}))
  x=z=bank=turn=lift=speed=clock=0;alt=y=12;yaw=place.yaw;drag=null;keys.clear()
  if(area){scene.remove(area.group);dispose(area.group);area=null}
  $('shop').replaceChildren();$('shop').dataset.name='';weather.textContent='Lighting the streets…'
  setPause(matchMedia('(prefers-reduced-motion: reduce)').matches)
  rebuild()
  destination.blur();$('restart').blur()
 }
 on(destination,'change',start)
 on($('restart'),'click',start)
 on(pause,'click',()=>{setPause(!paused);pause.blur()})
 on(window,'keydown',e=>{
  if(e.target===destination||e.altKey||e.metaKey||e.ctrlKey)return
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight'].includes(e.code))return
  if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target!==$('land'))return
  e.preventDefault()
  if(e.code==='Space'){if(!e.repeat)setPause(!paused)}
  else keys.add(e.code)
 })
 on(window,'keyup',e=>keys.delete(e.code))
 function release(){drag=null;turn=lift=0}
 on(document,'visibilitychange',()=>{if(document.hidden)setPause(true)})
 on(window,'blur',()=>{keys.clear();release()})
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]})
 on(canvas,'pointermove',e=>{
  if(!drag)return
  turn=clamp((e.clientX-drag[0])/90,-1,1);lift=clamp((drag[1]-e.clientY)/90,-1,1)
 })
 on(canvas,'lostpointercapture',release)
 const pressed=(...codes)=>Number(codes.some(k=>keys.has(k)))
 function draw(now){
  if(signal.aborted)return
  frame=requestAnimationFrame(draw)
  const dt=min(.12,(now-last)/1000);last=now
  if(!area||paused&&lastFramePaused)return
  lastFramePaused=paused
  if(!paused&&clock>1.2&&clock<6&&dt>.06&&quality>.72){
   quality=max(.7,quality-.15);resize()
  }
  const step=paused?0:dt
  clock+=step
  const steer=clamp(turn+pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA'),-1,1)
  bank+=(steer-bank)*min(1,step*5)
  yaw+=bank*step*1.43
  alt=clamp(alt+step*13*(lift+pressed('ArrowUp','KeyW')-pressed('ArrowDown','KeyS')),5,80)
  speed+=((pressed('ShiftLeft','ShiftRight')?24:7)-speed)*step*2
  const dx=sin(yaw),dz=-cos(yaw)
  if(hypot(x-center[0],z-center[1])<205){
   x+=step*speed*dx;z+=step*speed*dz
  }
  if(!loading&&hypot(x-center[0],z-center[1])>123)rebuild()
  let floor=alt
  for(const roof of area.roofs){
   const gap=hypot(max(0,roof.xmin-x,x-roof.xmax),max(0,roof.zmin-z,z-roof.zmax))
   if(gap>35)continue
   const trail=hypot(max(0,roof.xmin-x+dx*10,x-dx*10-roof.xmax),max(0,roof.zmin-z+dz*10,z-dz*10-roof.zmax))
   floor=max(floor,roof.h-3-trail)
   floor=max(floor,roof.h+3-max(0,gap-3)*.87)
  }
  y=clock===0?floor:y+(floor-y)*min(1,step*6)
  bird.body.position.set(x,y+.19*sin(clock*3),z)
  bird.body.rotation.order='YXZ'
  bird.body.rotation.y=-yaw
  bird.animate(clock,bank)
  camera.position.set(x-dx*10,y+5.3,z-dz*10)
  camera.lookAt(x+dx*20,y-4.7,z+dz*20)
  camera.rotateZ(-bank*.095)
  let near=35,label=''
  for(const {p,name} of area.shops){
   const u=p[0]-x,v=p[1]-z,d=hypot(u,v)
   if(d<near&&u*dx+v*dz>-4&&y<40){near=d;label=name}
  }
  for(const {p,name} of highlights){
   const u=p[0]-x,v=p[1]-z,d=hypot(u,v)
   if(d<55&&d*.22<near&&u*dx+v*dz>-12){near=d*.22;label=name}
  }
  const shop=$('shop')
  if(shop.dataset.name!==label){
   shop.dataset.name=label;shop.replaceChildren()
   if(label){
    const caption=document.createElement('small');caption.textContent='Nearby'
    shop.append(caption,document.createTextNode(label))
   }
  }
  snow(step,camera);renderer.render(scene,camera)
 }
 $('flightbar').hidden=pilot.hidden=false
 pilot.textContent=matchMedia('(pointer:coarse)').matches||innerWidth<570?'Drag to turn, climb or dive':'← → Steer   ·   ↑ ↓ Altitude   ·   Shift Boost   ·   Space Pause'
 start();frame=requestAnimationFrame(draw)
}
