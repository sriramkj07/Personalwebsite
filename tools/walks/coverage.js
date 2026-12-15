// Compare in local meters, sampling every 8 m so matching endpoints alone
// cannot hide a new block. Allow sidewalk offsets and short GPS glitches.
function addsGround(lines,known){
 const latitude=lines[0][0][1]
 const scale=111320*Math.cos(latitude*Math.PI/180)
 const xy=([x,y])=>[scale*x,y*111320]
 const edges=[]
 for(const path of known){
  let [x,y]=xy(path[0])
  for(const point of path.slice(1)){
   const [a,b]=xy(point),dx=a-x,dy=b-y
   edges.push({x,y,dx,dy,len:dx*dx+dy*dy||1})
   x=a;y=b
  }
 }
 function covered(a,b){
  return edges.some(({x,y,dx,dy,len})=>{
   const t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/len))
   return (a-x-t*dx)**2+(b-y-t*dy)**2<=18**2
  })
 }
 let fresh=0,total=0
 for(const path of lines){
  let [x,y]=xy(path[0])
  for(const point of path.slice(1)){
   const [a,b]=xy(point),dist=Math.hypot(a-x,b-y),n=Math.ceil(dist/8)
   total+=dist
   for(let i=0;i<n;i++){
    const t=(i+.5)/n
    if(!covered(x+(a-x)*t,y+(b-y)*t))fresh+=dist/n
    if(fresh>=25)return true
   }
   x=a;y=b
  }
 }
 return total>0&&fresh>=total*.9
}
