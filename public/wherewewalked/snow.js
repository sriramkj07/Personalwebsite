import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'
import {VectorTile} from 'https://cdn.jsdelivr.net/npm/@mapbox/vector-tile@2.0.4/+esm'
import Pbf from 'https://cdn.jsdelivr.net/npm/pbf@4.0.1/+esm'

const {sin,cos,PI,hypot,floor,abs,min,max}=Math
const merc=([x,y])=>[(x+180)/360*16384,(1-Math.asinh(Math.tan(y*PI/180))/PI)*8192]
const dist=([a,b],[x,z])=>hypot(a-x,b-z)
const ice=0xe5efff
const lamps=[0xff5843,0xffe783,0x5affd6,0xffb037,0xff80ab]
function canvas(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 draw(el.getContext('2d'))
 const tex=new T.CanvasTexture(el)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
function windows(){
 return canvas(256,128,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,128)
  c.fillStyle='#a2acc3';c.fillRect(0,0,256,6)
  for(let i=0;i<3;i++){
   const x=15+i*85
   c.fillStyle='#384365';c.fillRect(x,18,56,92)
   const g=c.createLinearGradient(0,22,0,106)
   g.addColorStop(0,i===1?'#6e88a2':'#ffae52')
   g.addColorStop(1,i===1?'#313b5c':'#fff9cb')
   c.fillStyle=g;c.fillRect(x+4,22,48,84)
   c.fillStyle='#61505b';c.fillRect(x+26,22,4,84);c.fillRect(x,48,56,5)
   c.fillStyle='#fff';c.fillRect(x-4,108,64,7)
  }
 })
}
export function dispose(root){
 const resources=new Set()
 root.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){
  resources.add(o.material);if(o.material.map)resources.add(o.material.map)
 }})
 for(const r of resources)r.dispose()
}
function batch(group,map=null){
 const pos=[],colors=[],uv=[],index=[]
 const tint=new T.Color()
 function vertex(p,color,u,v){
  pos.push(...p);tint.setHex(color);colors.push(tint.r,tint.g,tint.b)
  if(map)uv.push(u,v)
 }
 function face(a,b,c,d,color,w=1,h=1){
  const n=pos.length/3
  vertex(a,color,0,0);vertex(b,color,w,0);vertex(c,color,w,h)
  index.push(n,n+1,n+2)
  if(d){vertex(d,color,0,h);index.push(n,n+2,n+3)}
 }
 function finish(){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(map)geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(index)
  group.add(new T.Mesh(geom,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})))
 }
 return {face,finish,polygon(ring,y,color){
  const pts=ring.map(([x,z])=>new T.Vector2(x,z))
  const n=pos.length/3
  for(const p of pts)vertex([p.x,y,p.y],color)
  for(const tri of T.ShapeUtils.triangulateShape(pts,[]))index.push(...tri.map(i=>n+i))
 }}
}
const paint=[0xba7073,0x7d9eaf,0x86aaa7,0xd19a78,0x958eb4,0xab796d,0xbfa7a2]
const at=([x,z],y)=>[x,y,z]
function sign(group,name,x,z,y,angle,width){
 const texture=canvas(512,96,c=>{
  c.fillStyle='#203644';c.fillRect(0,0,512,96)
  c.strokeStyle='#eabe74';c.lineWidth=4;c.strokeRect(5,5,502,86)
  c.fillStyle='#fff0bc';c.textAlign='center';c.font='bold 47px Georgia'
  c.fillText(name,256,64,468)
 })
 const board=new T.Mesh(new T.PlaneGeometry(width,width*.19),new T.MeshBasicMaterial({map:texture}))
 board.position.set(x,y,z);board.rotation.y=angle;group.add(board)
}
function district(features,lines,center){
 const group=new T.Group(),solid=batch(group),wall=batch(group,windows())
 const {face}=solid,bulbs=[],hues=[],shops=[],walls=[],streets=[],roofs=[]
 function light(x,y,z,color){
  bulbs.push(x,y,z);const c=new T.Color(color);hues.push(c.r,c.g,c.b)
 }
 function strip(a,b,y,r,color){
  const len=dist(a,b)
  if(len<.01)return
  const dx=(a[1]-b[1])*r/len,dz=(b[0]-a[0])*r/len
  const side=(p,s)=>[p[0]+dx*s,y,p[1]+dz*s]
  face(side(a,1),side(b,1),side(b,-1),side(a,-1),color)
 }
 function cone(x,z,y,r,h,col,n=7){
  const pt=i=>[x+cos(i*2*PI/n)*r,y,z+sin(i*2*PI/n)*r]
  for(let i=0;i<n;i++)face(pt(i),pt(i+1),[x,y+h,z],null,i%3?col:new T.Color(col).multiplyScalar(.72).getHex())
 }
 function tree(x,z,h){
  if(hypot(x-center[0],z-center[1])>245)return
  cone(x,z,.09,h*.32,.05,0x909fc3)
  for(let j=0;j<3;j++){
   const y=.15+h*(.07+j*.22),r=h*(.29-.055*j)
   cone(x,z,y,r,h*.52,0x165056)
   cone(x,z,y+h*.10,r*.87,h*.44,ice)
   for(let i=0;i<6;i++)light(x+cos(i+j)*r,y+.22,z+sin(i+j)*r,lamps[(i+j)%5])
  }
  light(x,h*1.07,z,0xffe174)
 }
 const ground=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.MeshBasicMaterial({color:0xb9c7e1}))
 ground.rotation.x=-PI/2;ground.position.set(center[0],-.05,center[1]);group.add(ground)
 let seed=41
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 for(const {kind,props,paths} of features){
  const type=props.class
  if(kind==='poi'){
   if(props.name&&/shop|restaurant|cafe|bakery|pub|fast_food|library|grocery|museum|ice_cream|market|bar$|theatre/.test(type))
    shops.push({p:paths[0][0],name:props.name})
   continue
  }
  if(kind==='transportation'){
   if(!/^(primary|secondary|tertiary|minor|service|motorway|trunk|path|track|pedestrian|residential)$/.test(type)||props.brunnel==='tunnel')continue
   const w=type==='path'?1.2:type==='service'?2.4:type==='minor'?4.3:6.5
   for(const line of paths)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=dist(a,b)
    if(l<.1)continue
    strip(a,b,.038,w+1.45,0xdce8fa)
    // Give all road surfaces priority over crossing sidewalks.
    strip(a,b,.048+w*.001,w,w<3?0x8395b0:0x536583)
    if(w<3)continue
    const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l
    streets.push({a,b,l,ux,uz,w})
    for(let j=2;j<l-2;j+=8)
     strip([a[0]+ux*j,a[1]+uz*j],[a[0]+ux*(j+2),a[1]+uz*(j+2)],.07,.09,0xecd7a5)
   }
   continue
  }
  for(const ring of paths){
   if(ring.length<4)continue
   if(kind!=='building'){
    const water=kind==='water'
    solid.polygon(ring,water?.028:.012,water?0x4582a1:0x8bb4b0)
    if(!water&&type==='wood'){
     // Deterministic interior lattice for forests, including walks far from a road.
     const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
     const left=max(center[0]-175,min(...xs)),right=min(center[0]+175,max(...xs))
     const top=max(center[1]-175,min(...zs)),bottom=min(center[1]+175,max(...zs))
     for(let x=Math.ceil(left/14)*14;x<right;x+=14)for(let z=Math.ceil(top/14)*14;z<bottom;z+=14){
      let inside=false
      for(let i=1;i<ring.length;i++){
       const [a,b]=ring[i-1],[c,d]=ring[i]
       if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
      }
      if(inside)tree(x+5.7*sin(z*3+x),z+5.7*cos(x*6-z),7+4*cos((x+.3)*(z+.1)))
     }
    }
    if(!water)for(let i=0;i<ring.length;i+=3){
     const [x,z]=ring[i];if(dist([x,z],center)<240)tree(x,z,4+random()*6)
    }
    continue
   }
   const hash=abs(sin(ring[0][0]*3+ring[0][1]*17))
   const h=min(30,3+Math.sqrt(props.render_height||3+hash*19)*1.85)
   const color=paint[floor(hash*(paint.length-.001))]
   const close=dist(ring[0],center)<210
   solid.polygon(ring,h+.32,ice)
   let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity
   for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],l=dist(a,b)
    xmin=min(xmin,a[0]);xmax=max(xmax,a[0]);zmin=min(zmin,a[1]);zmax=max(zmax,a[1])
    if(l<.1)continue
    if(close&&l>1.8){
     wall.face(at(a,0),at(b,0),at(b,h),at(a,h),color,max(1,Math.round(l/8)),Math.round(h/3.3))
     if(l>4)walls.push({a,b,l,h})
     if(l>4&&dist(a,center)<115){
      for(let j=0;j<l;j+=1.45){
       const f=j/l
       light(a[0]+(b[0]-a[0])*f,h+.42,a[1]+(b[1]-a[1])*f,lamps[Math.round(j/1.45)%5])
      }
     }
    }else face(at(a,0),at(b,0),at(b,h),at(a,h),color)
    face(at(a,h),at(b,h),at(b,h+.32),at(a,h+.32),0xf6f7ff)
   }
   if(close&&xmax-xmin>8&&zmax-zmin>8){
    const X=(xmin+xmax)/2,Z=(zmin+zmax)/2
    for(let i=0;i<4;i++){
     const pt=(n,r,y)=>[X+cos(n*PI/2)*r,h+y,Z+sin(n*PI/2)*r]
     face(pt(i,.85,.2),pt(i+1,.85,.2),pt(i+1,.85,1.8),pt(i,.85,1.8),i%2?0x945b52:0x673d44)
     face(pt(i,1,1.8),pt(i+1,1,1.8),pt(i+1,1,2.1),pt(i,1,2.1),ice)
    }
    cone(X,Z,h+2.1,1,.1,ice,4)
   }
   roofs.push({xmin,xmax,zmin,zmax,h})
  }
 }
 for(const {a,l,ux,uz,w} of streets){
  if(dist(a,center)>215)continue
  for(let j=9;j<l;j+=21){
   const x=a[0]+ux*j,z=a[1]+uz*j,r=w+.86
   const side=random()>.5?1:-1
   tree(x-uz*r*side,z+ux*r*side,4+random()*3.8)
   if(l<22||j%42>21)continue
   for(const s of [-1,1])cone(x+uz*r*s,z-ux*r*s,0,.19,9,0x30384c,5)
   for(let i=0;i<22;i++){
    const hang=u=>[x+uz*r*u,6.2+2*u*u,z-ux*r*u]
    const A=hang(i/11-1),B=hang((i+1)/11-1)
    face(A,B,[B[0],B[1]+.045,B[2]],[A[0],A[1]+.045,A[2]],0x393c52)
    const t=i/11-1
    light(x+uz*r*t,6.2+2*t*t,z-ux*r*t,lamps[i%5])
   }
  }
 }
 // Place the painted fascia on the closest exterior wall facing a street.
 const used=new Set()
 // Cache the direction to the road once per wall, even for adjoining shops.
 function frontage(edge,mx,mz,dx,dz){
  if(edge.front)return edge.front
  let best=Infinity,side=1
  for(const st of streets){
   const q=max(0,min(st.l,(mx-st.a[0])*st.ux+(mz-st.a[1])*st.uz))
   const vx=st.a[0]+st.ux*q-mx,vz=st.a[1]+st.uz*q-mz
   const score=.45*hypot(vx,vz)+10*abs(dx*st.uz-dz*st.ux)
   if(score<best){best=score;side=vx*dz-vz*dx>0?1:-1}
  }
  return edge.front={score:best,side}
 }
 for(const shop of shops.sort((a,b)=>dist(a.p,center)-dist(b.p,center))){
  const [x,z]=shop.p
  if(dist(shop.p,center)>170||used.size>=52)continue
  let best=30,match
  for(const edge of walls){
   const {a,b,l}=edge,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
   const t=max(0,min(l,(x-a[0])*dx+(z-a[1])*dz))
   const d=hypot(x-a[0]-dx*t,z-a[1]-dz*t)
   if(d>best)continue
   const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2
   const {score,side}=frontage(edge,mx,mz,dx,dz)
   if(d+score<best){
    best=d+score;match={edge,dx,dz,nx:dz*side,nz:-dx*side,t}
   }
  }
  if(!match)continue
  const {edge,dx,dz,nx,nz,t}=match,w=min(10,edge.l-.1),u=max(w/2,min(edge.l-w/2,t))
  const X=edge.a[0]+dx*u,Z=edge.a[1]+dz*u
  const key=Math.round(X/6)+','+Math.round(Z/6)
  if(used.has(key))continue
  used.add(key)
  sign(group,shop.name,X+nx*.17,Z+nz*.17,4.5,Math.atan2(nx,nz),w)
  const point=(v,n,h)=>[X+dx*v+nx*n,h,Z+dz*v+nz*n]
  for(let i=0;i<12;i++){
   const a=w*(i/12-.5),b=a+w/12
   face(point(a,.1,3.5),point(b,.1,3.5),point(b,1.8,2.7),point(a,1.8,2.7),i%2?0xfff3d8:0xbc3246)
   const [px,py,pz]=point(a,1.8,2.7);light(px,py,pz,0xffcd72)
  }
 }
 for(const line of lines)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i]
  strip(a,b,.13,.72,0xe47831);strip(a,b,.15,.36,0xffe793)
 }
 solid.finish();wall.finish()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(hues,3))
 const glow=canvas(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  for(const [p,v] of [[0,1],[.19,1],[.25,.47],[.6,.13],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 group.add(new T.Points(geo,new T.PointsMaterial({map:glow,size:1.15,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending})))
 return {group,shops,roofs}
}

// Local tangent plane in metres. Stream z14 vector tiles around the bird.
export function world(origin,template,walks,signal){
 const [ox,oz]=merc(origin),unit=40075016.69*cos(origin[1]*PI/180)/16384
 function local(p){const [x,z]=merc(p);return [(x-ox)*unit,(z-oz)*unit]}
 const lines=walks.filter(w=>w.mode!=='transit').flatMap(w=>[w.line,...w.parts||[]]).map(line=>line.map(local))
 const tiles=new Map()
 async function tile(x,z){
  const url=template.replace('{z}','14').replace('{x}',(x+16384)%16384).replace('{y}',z)
  const res=await fetch(url,{signal})
  if(!res.ok)throw Error('Map tile '+res.status)
  const {layers}=new VectorTile(new Pbf(new Uint8Array(await res.arrayBuffer())))
  const out=[]
  for(const kind of ['transportation','building','park','water','poi','landcover']){
   const layer=layers[kind]
   if(!layer)continue
   for(let i=0;i<layer.length;i++){
    const f=layer.feature(i),props=f.properties
    if(kind==='landcover'&&!['wood','grass'].includes(props.class))continue
    if(kind==='poi'&&(!props.name||f.type!==1))continue
    if(kind==='building'&&props.render_min_height>0)continue
    const [a,b,c,d]=f.bbox().map(v=>v/f.extent)
    if(c<=0||d<=0||a>=1||b>=1)continue
    out.push({kind,props,f,x,z,bounds:[(x-ox+a)*unit,(z-oz+b)*unit,(x-ox+c)*unit,(z-oz+d)*unit]})
   }
  }
  return out
 }
 async function load(center){
  const [x,z]=center,r=405,requests=[],keep=new Set()
  for(let i=floor(ox+(x-r)/unit);i<=floor(ox+(x+r)/unit);i++)
   for(let j=floor(oz+(z-r)/unit);j<=floor(oz+(z+r)/unit);j++){
    const key=i+','+j
    keep.add(key)
    if(!tiles.has(key))tiles.set(key,tile(i,j).catch(e=>{tiles.delete(key);throw e}))
    requests.push(tiles.get(key))
   }
  for(const k of tiles.keys())if(!keep.has(k))tiles.delete(k)
  const sets=await Promise.all(requests)
  signal.throwIfAborted()
  const features=[]
  for(const set of sets)for(const item of set){
   const [a,b,c,d]=item.bounds
   if(a>x+r||c<x-r||b>z+r||d<z-r)continue
   const {f,kind,props}=item
   const paths=f.loadGeometry().map(ring=>ring.map(p=>[(item.x-ox+p.x/f.extent)*unit,(item.z-oz+p.y/f.extent)*unit]))
   features.push({kind,props,paths})
  }
  return district(features,lines,center)
 }
 return {load,local}
}
