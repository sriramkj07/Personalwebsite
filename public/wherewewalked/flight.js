import {bay,local,sights,atmosphere} from './bay.js'
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'
import {world,dispose} from './snow.js'
const {sin,cos,PI,atan2,hypot,max,min}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const $=id=>document.getElementById(id)
const V=T.Vector3
export function phoenix(){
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
 const sparks=new T.Group()
 body.add(sparks)
 for(let i=0;i<36;i++){
  const star=new T.Group()
  for(const a of [0,PI/2]){
   const ray=new T.Mesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:i%3?0xfff7a9:0xffffff}))
   ray.scale.set(.021,.155,.021);ray.rotation.z=a;star.add(ray)
  }
  sparks.add(star)
 }
 for(const s of [-1,1]){
  oval(body,gold,.17*s,-.39,0,.083,.19,.08)
  oval(body,gold,.17*s,-.56,-.08,.11,.055,.19)
 }
 return {body,animate(t,bank,fold=0){
  const cycle=t*4.8,beat=.18+.82*max(0,sin(t*1.24))
  for(const {arm,tip,s} of wings){
   arm.rotation.z=s*(.13+beat*.51*sin(cycle))
   tip.rotation.z=s*(-.12+beat*.52*sin(cycle-1.23))
   tip.rotation.x=beat*.15*cos(cycle)
  }
  for(const {arm,tip,s} of wings){
   arm.rotation.y=-s*fold*1.07
   arm.rotation.z*=1-fold
   tip.rotation.y=-s*fold*.83
   tip.rotation.z*=1-fold
  }
  sparks.children.forEach((star,i)=>{
   const age=(i*.618+t*.91)%1,{tip,s}=wings[i%2]
   const v=new V(s*(1.85-.65*sin(i*84)**2),.08,.06+.83*sin(i*84)**2)
   tip.updateMatrix();tip.parent.updateMatrix()
   star.position.copy(v.applyMatrix4(tip.matrix).applyMatrix4(tip.parent.matrix))
   star.position.z+=age*2;star.position.y+=.29*sin(i+age*6)
   star.rotation.z=t+i;star.scale.setScalar((1-fold)*Math.sin(age*PI)**4*(.95+1.1*sin(i*5)**2))
  })
  body.rotation.z=-bank*.58
  body.rotation.x=.05+.047*cos(cycle)
  tails.forEach((r,i)=>{r.rotation.x=(1-fold)*(.1+.13*sin(t*3+i*.56))+fold*.17;r.rotation.y=(i-2)*.165+.075*sin(t*2+i*.32)})
  pom.position.y=.37+.09*sin(cycle-.6)
 }}
}
function locations({map,city,homes,parks,walks}){
 const options=[]
 const add=(name,p,yaw=0)=>options.push({name,p,yaw})
 if(map.getZoom()>=14||city==='World'&&map.getZoom()>6){
  const p=map.getCenter().toArray()
  const [x,z]=local(p)
  const scenic=hypot(x,z)<2500||hypot(x-4900,z+800)<550
  options.push({name:'Here on the map',p,yaw:map.getBearing()*PI/180,scenic,altitude:scenic?75:12})
 }
 const polk=()=>add('Polk Street · SF',[-122.420715,37.790665],-.157)
 const kits=()=>add('Kitsilano · Vancouver',[-123.16424,49.26400],PI/2+.026)
 if(city==='Vancouver')kits()
 else if(city==='San Francisco')polk()
 else if(homes[city])add(city,homes[city])
 else if(city!=='World'&&city!=='National Parks')add(city,map.getCenter().toArray())
 else if(city==='National Parks')add('Jasper',parks.Jasper)
 for(const [name,p,yaw,altitude] of sights)options.push({name,p,yaw,altitude,scenic:true})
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
 if(context.requested)destination.selectedIndex=max(0,choices.findIndex(p=>p.name===context.requested))
 const renderer=new T.WebGLRenderer({antialias:devicePixelRatio<=1,powerPreference:'high-performance'})
 let quality=min(devicePixelRatio,1.45)
 renderer.setPixelRatio(quality)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.13,20000)
 const bird=phoenix(),sky=atmosphere(scene)
 scene.add(bird.body)
 const canvas=renderer.domElement
 view.prepend(canvas)
 function resize(){
  const w=view.clientWidth,h=view.clientHeight
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(min(quality,Math.sqrt(1900000/(w*h))))
  renderer.setSize(w,h,false)

  bird.body.scale.setScalar(clamp(camera.aspect*.78,.48,1))
 }
 resize()
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 on(window,'resize',()=>{resize();lastFramePaused=false})
 let highlights=[]
 let tileSession,area,route,center,loading,frame,paused=false,clock=0,last=0
 let lastFramePaused=false,scenic=false,perched=false,fold=0,sunset=false,phase=.12,initialized=false
 const perch=$('perch'),dusk=$('dusk')
 let x=0,z=0,y=12,yaw=0,bank=0,speed=0,alt=12,drag=null,turn=0,lift=0
 const keys=new Set()
 signal.addEventListener('abort',()=>{
  tileSession?.abort();cancelAnimationFrame(frame)
  if(landscape&&area!==landscape)dispose(landscape.group)
  dispose(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove()
 },{once:true})
 let data,landscape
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
   let built
   if(scenic)built=landscape||await bay(sky.uniforms,session.signal)
   else{
    if(!data)data=await fetch('https://tiles.openfreemap.org/planet',{signal}).then(r=>r.json())
    session.signal.throwIfAborted()
    route??=world(choices[destination.selectedIndex].p,data.tiles[0],walks,session.signal)
    built=await route.load(next)
   }
   if(session.signal.aborted){dispose(built.group);return}
   if(area){scene.remove(area.group);dispose(area.group)}
   if(scenic)landscape=built
   $('relief').hidden=!scenic&&!built.terrain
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
  scenic=!!place.scenic;route=null
  scene.fog=new T.FogExp2(0xffbfab,scenic?.00025:.006)
  $('relief').hidden=!scenic
  const [lon,lat]=place.p
  const position=scenic?local:([a,b])=>[(a-lon)*111320*cos(lat*PI/180),(lat-b)*111320]
  highlights=stops.map(([lon,lat,name])=>({p:position([lon,lat]),name}))
  ;[x,z]=position(place.p)
  bank=turn=lift=speed=clock=fold=0;alt=place.altitude||12;yaw=place.yaw;drag=null;keys.clear()
  initialized=false;perched=place.name==='Golden Gate tower'
  if(perched){
   x=14*Math.cos(.0924)+640*Math.sin(.0924)
   z=640*Math.cos(.0924)-14*Math.sin(.0924)
   fold=1;y=232
  }else y=0
  sunset=place.name==='Pacific sunset';phase=.12
  syncControls()
  if(area){scene.remove(area.group);if(area!==landscape)dispose(area.group);area=null}
  $('shop').replaceChildren();$('shop').dataset.name='';weather.textContent='Lighting the streets…'
  setPause(matchMedia('(prefers-reduced-motion: reduce)').matches)
  rebuild()
  destination.blur();$('restart').blur()
 }
 function syncControls(){
  perch.textContent=perched?'Take off':'Land'
  perch.setAttribute('aria-pressed',String(perched))
  dusk.setAttribute('aria-pressed',String(sunset))
  dusk.textContent=sunset?'☀ Daylight':'☀ Sunset'
  pilot.textContent=perched?'Look around · Drag or use ← →':matchMedia('(pointer:coarse)').matches||innerWidth<620?'Drag to turn, climb or dive':'← → Steer  ·  ↑ ↓ Altitude  ·  Shift Boost  ·  L Land  ·  Space Pause'
 }
 function toggleLand(){
  if(!area)return
  perched=!perched
  if(!perched)alt=scenic?32:12
  speed=0;setPause(false);syncControls();perch.blur()
 }
 on(perch,'click',toggleLand)
 on(dusk,'click',()=>{
  sunset=!sunset;phase=.12
  setPause(false);syncControls();dusk.blur()
 })
 on(destination,'change',start)
 on($('restart'),'click',start)
 on(pause,'click',()=>{setPause(!paused);pause.blur()})
 on(window,'keydown',e=>{
  if(e.target===destination||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyL'){if(!e.repeat)toggleLand();return}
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
  if(!paused&&clock>.35&&clock<8&&dt>.06&&quality>.61){
   quality=max(.6,quality-.15);resize()
  }
  const step=paused?0:dt
  clock+=step
  const steer=clamp(turn+pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA'),-1,1)
  bank+=(steer-bank)*min(1,step*5)
  yaw+=bank*step*1.43
  if(sunset){
   phase=min(1,phase+step/35)
   if(!steer&&phase<.24){
    const delta=atan2(sin(-1.4415-yaw),cos(-1.4415-yaw))
    yaw+=delta*min(1,step*2)
   }
  }
  alt=clamp(alt+step*(scenic?48:17)*(lift+pressed('ArrowUp','KeyW')-pressed('ArrowDown','KeyS')),3,scenic?850:480)
  const boost=pressed('ShiftLeft','ShiftRight')
  const velocity=scenic?(boost?115:19):(boost?30:7)
  speed+=((perched?0:velocity)-speed)*step*2
  const dx=sin(yaw),dz=-cos(yaw)
  if(scenic||hypot(x-center[0],z-center[1])<205){
   x+=step*speed*dx;z+=step*speed*dz
  }
  if(scenic){
   x=clamp(x,-5900,7500);z=clamp(z,-4400,4900)
  }else if(!loading&&hypot(x-center[0],z-center[1])>123)rebuild()
  const surface=area.surface(x,z,y)
  const foot=.62*bird.body.scale.x
  let target=surface+(perched?foot:alt)
  if(!perched&&!scenic){
   for(const roof of area.roofs){
    const gap=hypot(max(0,roof.xmin-x,x-roof.xmax),max(0,roof.zmin-z,z-roof.zmax))
    if(gap<15)target=max(target,(area.terrain?.(x,z)||0)+roof.h+3-gap*2)
   }
  }
  if(!initialized){y=target;initialized=true}
  if(scenic&&!perched&&y>175&&surface<100&&alt<125)target=max(target,y-9)
  y=max(surface+foot,y+(target-y)*min(1,step*(perched?2:4)))
  fold+=((perched&&y-target<1.4?1:0)-fold)*min(1,step*6)
  bird.body.position.set(x,y+.17*sin(clock*3)*(1-fold),z)
  bird.body.rotation.order='YXZ'
  bird.body.rotation.y=-yaw
  bird.animate(clock,bank*(1-fold),fold)
  const reach=10-fold*2.3
  let cy=y+(scenic?3.75:5.3)-fold*(scenic?2.55:3.9)
  for(let k=1;k<=4;k++){
   const d=reach*k/4
   cy=max(cy,area.surface(x-dx*d,z-dz*d,y)+1)
  }
  camera.position.set(x-dx*reach,cy,z-dz*reach)
  camera.lookAt(x+dx*20,y+(scenic?-1.8:-4.7)+fold*(scenic?1.6:4.5),z+dz*20)
  camera.rotateZ(-bank*.095*(1-fold))
  sky.update(clock,phase);area.update(clock)
  let near=35,label=''
  for(const {p,name} of area.shops||[]){
   const u=p[0]-x,v=p[1]-z,d=hypot(u,v)
   if(d<near&&u*dx+v*dz>-4&&alt<40){near=d;label=name}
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
  renderer.render(scene,camera)
 }
 $('flightbar').hidden=pilot.hidden=$('actions').hidden=false
 pilot.textContent=matchMedia('(pointer:coarse)').matches||innerWidth<570?'Drag to turn, climb or dive':'← → Steer   ·   ↑ ↓ Altitude   ·   Shift Boost   ·   Space Pause'
 start();frame=requestAnimationFrame(draw)
}
