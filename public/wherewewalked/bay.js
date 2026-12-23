import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'
// Bay survey in metres, north is -Z. Elevation tiles: AWS Terrain Tiles / Mapzen, z13.
const {sin,cos,PI,abs,min,max,hypot,floor}=Math
const V=T.Vector3
const origin=[-122.47853,37.81947]
const merc=p=>[(p[0]+180)/360*8192,(1-Math.asinh(Math.tan(p[1]*PI/180))/PI)*4096]
const [ox,oz]=merc(origin),unit=40075016.69*cos(origin[1]*PI/180)/8192
export const local=p=>{const [u,v]=merc(p);return [(u-ox)*unit,(v-oz)*unit]}
export const sights=[
 ['Golden Gate Bridge',[-122.47779,37.81322],-.092,31],
 ['Golden Gate tower',[-122.477699,37.81375],-1.4415,0],
 ['Hawk Hill',[-122.498776,37.828552],1.99,12],
 ['Alcatraz Island',[-122.42136,37.82564],-.72,57],
 ['Pacific sunset',[-122.47646,37.81948],-1.46,114],
 ['Marin Headlands',[-122.505,37.824],1.72,76]
]
const shaderNoise=`
float hash(vec2 p){return fract(sin(dot(mod(p,87.),vec2(41.39,19.71)))*1527.13);}
float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`
export function atmosphere(scene){
 const uniforms={sun:{value:new V()},phase:{value:0},time:{value:0}}
 const sky=new T.Mesh(new T.SphereGeometry(14000,32,16),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
  fragmentShader:`varying vec3 ray;uniform vec3 sun;uniform float phase,time;${shaderNoise}
  void main(){
   vec3 d=normalize(ray);float h=max(0.,d.y),s=length(d-sun);
   vec3 warm=mix(vec3(1.,.68,.43),vec3(1.,.42,.31),phase);
   vec3 edge=mix(vec3(.94,.71,.72),warm,exp(-1.3*s));
   vec3 c=mix(edge,mix(vec3(.18,.37,.65),vec3(.09,.11,.32),phase),sqrt(min(1.,h*1.68)));
   if(h>.015){
    vec2 uv=d.xz/(h+.05)*vec2(1.4,3.7)+time*.012;
    float n=noise(uv)*.6+noise(uv*2.2)*.29+noise(uv*5.)*.11;
    c=mix(c,vec3(1.,.76,.64),smoothstep(.51,.69,n)*.53*smoothstep(.015,.15,h));
   }
   c+=vec3(.62,.32,.08)*exp(-s*6.)+vec3(.8,.55,.23)*exp(-s*25.);
   if(d.y>0.)c=mix(c,vec3(1.,1.,.84),1.-smoothstep(.033,.036,s));
   gl_FragColor=vec4(c,1.);
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky)
 const light=new T.DirectionalLight(0xffdda7,2.45)
 scene.add(light,new T.HemisphereLight(0xffece4,0x8785ab,1.6))
 return {uniforms,update(t,phase){
  uniforms.sun.value.set(-1,.155-phase*.164,-.13).normalize()
  uniforms.time.value=t;uniforms.phase.value=phase
  light.position.copy(uniforms.sun.value);light.position.y+=.24
  light.intensity=2.45-1.1*phase
 }}
}
function ocean(uniforms){
 const mesh=new T.Mesh(new T.PlaneGeometry(24000,24000),new T.ShaderMaterial({
  uniforms,vertexShader:`varying vec3 pt;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
  fragmentShader:`varying vec3 pt;uniform vec3 sun;uniform float time,phase;${shaderNoise}
  void main(){
   vec3 d=normalize(pt-cameraPosition);
   float r=length(pt-cameraPosition);
   vec2 uv=pt.xz*vec2(.105,.025);
   float ripple=noise(uv+time*.41)*.66+noise(uv*2.37-time*.27)*.34;
   float glint=max(0.,dot(normalize(d.xz),normalize(sun.xz)));
   vec3 c=mix(vec3(.08,.38,.46),vec3(.24,.31,.49),phase)+.15*ripple;
   c+=vec3(1.,.53,.21)*pow(glint,46.)*(.25+smoothstep(.44,.76,ripple)*1.5)*exp(-abs(d.y+sun.y)*5.);
   c=mix(c,vec3(.95,.70,.63),smoothstep(800.,9500.,r)*.94);
   gl_FragColor=vec4(c,1.);
  }`
 }))
 mesh.rotation.x=-PI/2
 return mesh
}
const bridgeAngle=.0924
const along=(x,z)=>[x*cos(bridgeAngle)-z*sin(bridgeAngle),z*cos(bridgeAngle)+x*sin(bridgeAngle)]
const deck=s=>78-9*(s/1100)**2
function structures(parent){
 const items=[],box=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,8)
 function part(x,y,z,w,h,d,c,rot=0,shape=box){
  const m=new T.Object3D()
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=rot
  items.push({m,c,shape});return m
 }
 function beam(a,b,r,c){
  const v=new V(...a),u=new V(...b),mid=u.clone().lerp(v,.5)
  const m=part(...mid.toArray(),r,u.distanceTo(v),r,c)
  m.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize())
 }
 function finish(){
  for(const geometry of [box,post]){
   const parts=items.filter(o=>o.shape===geometry)
   if(!parts.length)continue
   const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),parts.length)
   parts.forEach(({m,c},i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,new T.Color(c))})
   parent.add(mesh)
  }
 }
 return {part,beam,finish,post}
}
function goldenGate(group){
 const bridge=new T.Group();group.add(bridge);bridge.rotation.y=bridgeAngle
 const {part,beam,finish}=structures(bridge)
 const red=0xda4326,shade=0x95261d
 for(const s of [-640,640]){
  part(0,2,s,53,14,37,0x958783)
  for(const x of [-14,14]){
   part(x,117,s,7,226,11,red)
   part(x,45,s,8,80,13,red)
   for(const k of [-1,1])part(x+k*2.65,118,s,1.15,227,12.6,shade)
   part(x,229,s,7.6,5,11.8,red)
  }
  for(const y of [25,57,76,120,146,172,198,224])part(0,y,s,28,5.6,8,red)
  for(const y of [25,57,120,146,172,198,224])for(const d of [-1,1])
   beam([d*11,y-9,s],[d*5,y-2,s],2.6,red)
 }
 const curve=s=>abs(s)<=640?85+142*(s/640)**2:227-157*(abs(s)-640)/360
 for(let s=-1280;s<1280;s+=16){
  const h=deck(s)
  part(0,h-1,s+8,27,2,16.2,0x575262)
  part(0,h+.08,s+8,.35,.16,16,0xffc373)
  for(const side of [-1,1]){
   const x=side*13
   part(x,h+.3,s+8,2.8,.55,16.1,0xb59983)
   part(x,h-6,s+8,1,1,16.1,shade)
   part(x,h,s+8,.6,2.4,16.1,red)
   beam([x,h,s],[x,h-6,s+8],.74,red)
   beam([x,h-6,s+8],[x,h,s+16],.74,red)
   if(s%64===0)part(x,h+3.4,s,.4,7,.4,red)
   if(abs(s)<=992){
    beam([x,curve(s),s],[x,curve(s+16),s+16],1.25,red)
    beam([x,h,s],[x,curve(s),s],.29,shade)
   }else if(s%64===0)part(x,h/2-12,s,3,h+14,4,red)
  }
 }
 finish()
 return bridge
}
function terrain(image,group){
 const canvas=document.createElement('canvas'),w=canvas.width=image.width,h=canvas.height=image.height
 const c=canvas.getContext('2d');c.drawImage(image,0,0)
 const raw=c.getImageData(0,0,w,h).data
 const step=unit/256,left=(1307-ox)*unit+step/2,top=(3163-oz)*unit+step/2
 function sample(i,j){return (raw[(i+j*w)*4]-4)*2}
 function height(x,z){
  const u=(x-left)/step,v=(z-top)/step,i=floor(u),j=floor(v)
  if(i<0||i>=w-1||j<0||j>=h-1)return 0
  const a=u-i,b=v-j
  return max(0,(1-b)*((1-a)*sample(i,j)+a*sample(i+1,j))+b*((1-a)*sample(i,j+1)+a*sample(i+1,j+1)))
 }
 const vertices=[],colors=[],index=[]
 const color=new T.Color()
 for(let j=0;j<h-2;j+=2)for(let i=0;i<w-2;i+=2){
  const x=left+i*step,z=top+j*step
  if(hypot(x-2000,z)>8850)continue
  const stride=hypot(x,z)<2600||hypot(x-4900,z+800)<460?1:2
  for(let ii=i;ii<i+2;ii+=stride)for(let jj=j;jj<j+2;jj+=stride){
   const points=[[ii,jj],[ii+stride,jj],[ii+stride,jj+stride],[ii,jj+stride]]
   const y=points.map(p=>sample(...p))
   if(max(...y)<=0)continue
   const n=vertices.length/3
   const city=z>1350&&x>950
   const base=city?0xc89c89:z<0?0x96a460:0x639262
   color.setHex(max(...y)<8?0xd9b982:base)
   color.multiplyScalar(.84+.17*sin(x*.008+z*.009)+.1*cos(z*.018)+.065*sin(i*32+j*8))
   points.forEach(([a,b],k)=>{vertices.push(left+a*step,y[k],top+b*step);colors.push(color.r,color.g,color.b)})
   index.push(n,n+2,n+1,n,n+3,n+2)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.setIndex(index);geom.computeVertexNormals()
 group.add(new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,flatShading:true})))
 return height
}
function island(group,height,rings){
 const {part,post,finish}=structures(group)
 const roofs=[]
 for(const ring of rings){
  const pts=ring.map(local),shape=pts.map(([x,z])=>new T.Vector2(x,z))
  const base=pts.reduce((sum,[x,z])=>sum+height(x,z),0)/pts.length
  const size=abs(T.ShapeUtils.area(shape))
  if(size<12)continue
  const h=base+(size>2300?18:size>550?10:6)
  const geo=new T.ExtrudeGeometry(new T.Shape(shape),{depth:h,bevelEnabled:false})
  geo.rotateX(PI/2);geo.translate(0,h,0)
  group.add(new T.Mesh(geo,[new T.MeshLambertMaterial({color:0x97827a}),new T.MeshLambertMaterial({color:0xffdaa1})]))
  roofs.push({pts,h})
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,l=hypot(dx,dz)
   for(let d=2;d<l-1;d+=4.5)for(let y=h-3;y>base+1;y-=4)
    part(x+d*dx/l,y,z+d*dz/l,1.8,2.3,.45,0x4a4a58,-Math.atan2(dz,dx))
  }
 }
 const [x,z]=local([-122.42218,37.82623]),base=height(x,z)
 part(x,base+12,z,3,26,3,0xfbe5bb,0,post)
 part(x,base+25,z,4,1,4,0x383446,0,post)
 part(x,base+27,z,2.5,3,2.5,0xffb451,0,post)
 part(x,base+29,z,3,1.4,3,0x383446,0,post)
 const [a,b]=local([-122.42351,37.82721])
 for(const i of [-4,4])for(const j of [-4,4])part(a+i,41,b+j,.65,42,.65,0x844535)
 part(a,62,b,7,11,7,0xe3c6a0,0,post)
 finish()
 return (u,v)=>{
  if(hypot(u-x,v-z)<3)return base+30
  if(hypot(u-a,v-b)<7)return 67.5
  for(const {pts,h} of roofs)if(inside(pts,u,v))return h
  return 0
 }
}
export function inside(pts,x,z){
 let hit=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[i],[c,d]=pts[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export async function bay(uniforms,signal){
 const group=new T.Group()
 const [img,rings]=await Promise.all([new T.TextureLoader().loadAsync('./bay.png'),fetch('./island.json',{signal}).then(r=>r.json())])
 signal.throwIfAborted()
 const height=terrain(img.image,group);img.dispose()
 group.add(ocean(uniforms))
 const bridge=goldenGate(group)
 const prison=island(group,height,rings)
 const movers=[]
 for(let i=0;i<54;i++){
  const car=new T.Group(),{part,finish}=structures(car)
  part(0,.56,0,1.95,1.05,4.4,[0xffe2c8,0xc14b23,0x263149,0x78a0ab,0xf4bb47][i%5])
  part(0,1.26,0,1.76,.67,2.45,0x35405b);finish()
  bridge.add(car);movers.push(car)
 }
 function surface(x,z,alt=0){
  const [u,v]=along(x,z)
  if(abs(u)<18&&abs(abs(v)-640)<6){
   if(abs(u)>10&&alt>170)return 231.5
   if(alt>220)return 227
  }
  if(abs(u)<14.5&&abs(v)<1280)return max(deck(v)+.3,height(x,z))
  return max(height(x,z),x>4400?prison(x,z):0)
 }
 return {group,surface,update(t){
  movers.forEach((car,i)=>{
   const dir=i%2?1:-1,s=dir*((i*349+t*(16+i%4))%2500-1250)
   car.position.set(-dir*(2.2+3.55*(i%3)),deck(s)+.03,s)
  })
 }}
}
