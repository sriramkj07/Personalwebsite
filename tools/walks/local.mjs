import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const site='../../public/wherewewalked/'
const address='127.0.0.1:4781'
createServer((req,res)=>{
 if(req.headers.host!==address||!['/','/walks.json'].includes(req.url)){
  res.writeHead(404).end()
  return
 }
 const data=req.url!=='/'
 res.writeHead(200,{'Content-Type':(data?'application/json':'text/html')+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'})
 res.end(data?read(site+req.url.slice(1)):read(site+'index.html')
  .replace('</aside>','<button disabled id="journal">Manage walks</button></aside>')
  .replace('</dialog>',()=>read('panel.html')+'</dialog>')
  .replace(" if($('journal'))$('journal').disabled=false",()=>read('coverage.js')+'\n'+read('editor.js')+"\n $('journal').disabled=false"))
}).listen(4781,'127.0.0.1',()=>console.log('Open http://'+address+'/'))
