import * as T from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js'

// Decorative traffic, driven by mapped street segments, with no live tracking.
export function streetLife(group,streets,[cx,cz],height){
 const lanes=streets.filter(s=>s.l>29&&Math.hypot(s.a[0]-cx,s.a[1]-cz)<190)
  .sort((a,b)=>Math.hypot(a.a[0]-cx,a.a[1]-cz)-Math.hypot(b.a[0]-cx,b.a[1]-cz)).slice(0,42)
 const parts=[],dummy=new T.Object3D()
 const palette=[0x883631,0x30516b,0xf5b663,0x484457,0xb7cfc7,0xd67550]
 const actors=[]
 for(const lane of lanes){
  const {a,ux,uz,w,l}=lane
  const phase=Math.abs(Math.sin(a[0]*13+a[1]*7))
  function actor(person,side,initial){
   const paint=palette[Math.floor(Math.abs(Math.sin(phase+initial))*92)%palette.length]
   const pieces=[]
   const add=(color,x,y,z,width,height,length,stride=0)=>{
    const piece={color,x,y,z,width,height,length,stride,index:parts.length}
    pieces.push(piece);parts.push(piece)
   }
   if(person){
    add(paint,0,1.04,0,.44,.67,.3)
    add(0xd9946e,0,1.55,0,.31,.34,.31)
    add(0x453332,0,1.73,0,.34,.13,.34)
    for(const d of [-1,1]){
     add(0x263348,d*.11,.39,0,.17,.77,.18,d)
     add(paint,d*.26,1,0,.11,.55,.14,-d)
    }
   }else{
    add(paint,0,.72,0,1.89,.79,4.22)
    add(0x28354c,0,1.28,.12,1.67,.54,2.51)
    add(paint,0,1.56,.12,1.65,.09,2.5)
    for(const d of [-1,1]){
     add(0xffe7aa,d*.63,.77,-2.12,.46,.19,.06)
     add(0xb9292a,d*.63,.77,2.12,.46,.22,.06)
     for(const f of [-1,1])add(0x20212c,d*.9,.34,f*1.38,.23,.64,.68)
    }
   }
   actors.push(t=>{
    const travel=(initial+t*(person?1.25:6+phase*3))%l
    const s=side>0?travel:l-travel
    const offset=side*(person?w+.71:w*.48)
    const x=a[0]+ux*s-uz*offset,z=a[1]+uz*s+ux*offset
    const ground=height(x,z)
    const yaw=Math.atan2(ux*side,-uz*side)
    for(const p of pieces){
     const swing=p.stride*.57*Math.sin(6.7*t+initial)
     const v=p.z-.32*Math.sin(swing)
     dummy.position.set(x-side*(uz*p.x+ux*v),ground+p.y+.32*(1-Math.cos(swing)),z+side*(ux*p.x-uz*v))
     dummy.rotation.set(swing,-yaw,0,'YXZ')
     dummy.scale.set(p.width,p.height,p.length)
     dummy.updateMatrix();mesh.setMatrixAt(p.index,dummy.matrix)
    }
   })
  }
  for(const side of [-1,1]){
   if(l>40)actor(false,side,l*(phase+.23*side+1))
   actor(true,side,l*(phase+.43*side+1))
  }
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 mesh.frustumCulled=false
 for(const p of parts)mesh.setColorAt(p.index,new T.Color(p.color))
 group.add(mesh)
 return t=>{for(const move of actors)move(t);mesh.instanceMatrix.needsUpdate=true}
}
