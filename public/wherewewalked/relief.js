// Decode Terrarium elevations from the public AWS Open Data collection.
// Keep at most the tiles surrounding the current neighbourhood in memory.
export function elevation(ox,oz,unit,signal){
 const cache=new Map()
 async function read(i,j){
  const timeout=AbortSignal.timeout(4500)
  const response=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/'+i+'/'+j+'.png',
   {signal:AbortSignal.any([signal,timeout])})
  if(!response.ok)throw Error('Terrain unavailable')
  const image=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'})
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(image,0,0);image.close()
  const bytes=ctx.getImageData(0,0,256,256).data
  const heights=new Float32Array(65536)
  for(let k=0;k<65536;k++)heights[k]=Math.max(0,bytes[4*k]*256+bytes[4*k+1]+bytes[4*k+2]/256-32768)
  return heights
 }
 return async ([cx,cz])=>{
  const keys=new Set(),pending=[],grids=new Map()
  for(let i=Math.floor((ox+(cx-650)/unit)/4);i<=Math.floor((ox+(cx+650)/unit)/4);i++)
   for(let j=Math.floor((oz+(cz-650)/unit)/4);j<=Math.floor((oz+(cz+650)/unit)/4);j++){
    const key=i+','+j
    keys.add(key)
    if(!cache.has(key))cache.set(key,read(i,j).catch(()=>null))
    pending.push(cache.get(key).then(data=>grids.set(key,data)))
   }
  await Promise.all(pending)
  for(const key of cache.keys())if(!keys.has(key))cache.delete(key)
  if([...grids.values()].some(g=>!g))return null
  function sample(x,z){
   const grid=grids.get((x>>8)+','+(z>>8))
   return grid?grid[(z&255)*256+(x&255)]:0
  }
  return (x,z)=>{
   const a=(ox+x/unit)*64-.5,b=(oz+z/unit)*64-.5
   const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j
   return (1-v)*((1-u)*sample(i,j)+u*sample(i+1,j))+v*((1-u)*sample(i,j+1)+u*sample(i+1,j+1))
  }
 }
}
