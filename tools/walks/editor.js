  $('journal').textContent='Manage walks'
  setupJournal()
 function setupJournal(){
  const key='wherewewalked.v1'
  let saved=[],draft=[],drawing=false
  try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch{$('status').textContent='Storage unavailable'}
  map.addSource('preview',{type:'geojson',data:features([])})
  map.addLayer({id:'preview',type:'line',source:'preview',paint:{'line-color':'#6744da','line-width':5,'line-dasharray':[2,1]}})
  const dot=new gl.Marker({color:'#6744da'})
  function preview(lines){
   map.getSource('preview').setData(features(lines))
   $('tools').hidden=false
   $('undo').hidden=$('done').hidden=!drawing
   $('hint').textContent=drawing?'Tap each turn · '+draft.length+' points':'Private GPX'
   $('done').disabled=draft.length<2
   $('undo').disabled=!draft.length
   dot.remove()
   if(drawing&&draft.length)dot.setLngLat(draft.at(-1)).addTo(map)
  }
  function clear(){
   drawing=false
   preview([])
   $('tools').hidden=true
   map.getCanvas().style.cursor=''
   document.querySelector('aside').hidden=false
  }
  function trace(){
   $('book').close()
   document.querySelector('aside').hidden=true
   drawing=true
   map.getCanvas().style.cursor='crosshair'
   preview(draft.length>1?[draft]:[])
  }
  map.on('click',e=>{
   if(!drawing||e.originalEvent.target.closest('button'))return
   draft.push(e.lngLat.wrap().toArray().map(v=>+v.toFixed(6)))
   trace()
  })
  $('trace').onclick=()=>{draft=[];$('review').hidden=true;$('result').textContent='';trace()}
  $('again').onclick=trace
  $('undo').onclick=()=>{draft.pop();trace()}
  $('done').onclick=()=>{clear();$('review').hidden=false;$('book').showModal()}
  $('cancel').onclick=clear
  $('copy').onclick=async()=>{
   const name=$('title').value.trim()
   if($('city').value==='World'){$('result').textContent='Choose a city on the map first.';return}
   if(!name||draft.length<2){$('result').textContent='Name your walk and trace at least two points.';return}
   try{
    if(!addsGround([draft],walks.filter(w=>w.mode!=='transit').flatMap(walkLines))){
     $('result').textContent='Already covered. No new entry needed.'
     return
    }
    const latest=await fetch('https://api.github.com/repos/sriramkj07/Personalwebsite/contents/public/wherewewalked/walks.json?ref=main',{headers:{Accept:'application/vnd.github.raw+json'},cache:'no-store'}).then(r=>r.json())
    if(JSON.stringify(latest)!==JSON.stringify(walks))throw Error()
    await navigator.clipboard.writeText(JSON.stringify([...walks,{city:$('city').value,name,note:$('memory').value.trim(),line:draft}],null,2))
    $('result').textContent='Copied. Commit the update in GitHub to publish.'
   }catch{$('result').textContent='Could not verify the latest record or copy. Refresh after deployment and check clipboard permissions.'}
  }
  function draw(){
   $('privateList').replaceChildren()
   saved.forEach((w,i)=>{
    const row=document.createElement('div'),show=document.createElement('button'),remove=document.createElement('button')
    show.textContent=w.name+' '+w.date+' · private draft'
    remove.textContent='Delete'
    show.onclick=()=>{
     clear()
     $('book').close()
     const lines=w.segments.map(seg=>seg.map(([lat,lng])=>[lng,lat]))
     preview(lines)
     map.fitBounds(extent(lines),{padding:padding(),maxZoom:17})
    }
    remove.onclick=()=>{if(confirm('Delete this local GPX?')){clear();save(saved.filter((_,j)=>i!==j))}}
    row.append(show,remove)
    $('privateList').append(row)
   })
  }
  function save(next){
   try{localStorage.setItem(key,JSON.stringify(next))}catch{$('status').textContent='Browser storage full or unavailable.';return false}
   saved=next
   draw()
   return true
  }
  $('add').onclick=()=>$('files').click()
async function parse(file){
 if(file.size>25000000)throw Error()
 const xml=new DOMParser().parseFromString(await file.text(),'application/xml')
 if(xml.querySelector('parsererror'))throw Error()
 const segments=Array.from(xml.querySelectorAll('trkseg, rte'),seg=>Array.from(seg.querySelectorAll('trkpt,rtept'),point=>{
  const [lat,lng]=['lat','lon'].map(k=>Number(point.getAttribute(k)?.trim()||NaN))
  if(!(Math.abs(lat)<=90&&Math.abs(lng)<=180))throw Error()
  return [lat,lng]
 })).filter(line=>line.length>1)
 if(!segments.length)throw Error()
 const name=xml.querySelector('trk > name,rte > name')?.textContent||file.name.replace(/\.gpx$/i,'')
 const time=xml.querySelector('trkpt time,rtept time')?.textContent||''
 return {name,segments,date:time.slice(0,10)}
}
$('files').onchange=async e=>{

 $('add').disabled=true
 const next=[...saved],before=next.length
 let failed=0,duplicates=0
 for(const file of e.target.files){
  try{
   const walk=await parse(file)
   const paths=w=>w.segments.map(seg=>seg.map(([y,x])=>[x,y]))
   if(!addsGround(paths(walk),[...walks.filter(w=>w.mode!=='transit').flatMap(walkLines),...next.flatMap(paths)]))duplicates++
   else next.unshift(walk)
  }catch{failed++}
 }
 e.target.value=''
 $('add').disabled=false
 if(next.length===before||save(next))$('status').textContent=(next.length-before)+' added · '+duplicates+' already covered · '+failed+' unreadable or over 25 MB. Saved walks stay in this browser.'
}
draw()

 }
