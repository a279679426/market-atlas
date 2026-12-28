import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const files={}
for(const f of fs.readdirSync('client',{recursive:true})){
 const name='client/'+f
 if(!fs.statSync(name).isFile())continue
 const type={'.svg':'image/svg+xml','.ico':'image/x-icon','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'}[path.extname(f)]
 if(type) files['/'+f]={data:fs.readFileSync(name).toString('base64'),type}
}
await build({entryPoints:['server/worker.mjs'],bundle:true,minify:true,format:'esm',platform:'browser',target:'es2022',outfile:'dist/server/index.js',plugins:[{name:'assets',setup(b){
 b.onResolve({filter:/^atlas:assets$/},()=>({path:'files',namespace:'atlas'}))
 b.onLoad({filter:/.*/,namespace:'atlas'},()=>({contents:JSON.stringify(files),loader:'json'}))
}}]})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
