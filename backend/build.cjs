const fs=require('node:fs')
const path=require('node:path')
const out=path.resolve('build/dist')
fs.rmSync(out,{force:true,recursive:true})
fs.mkdirSync(out,{recursive:true})
for(const [src,folder] of [['dist','client'],['drizzle','drizzle'],['.openai','.openai']])
 if(src!=='.openai'||fs.existsSync(src))fs.cpSync(src,path.join(out,folder),{recursive:true})
require('esbuild').buildSync({entryPoints:['backend/worker.mjs'],bundle:true,format:'esm',platform:'browser',outfile:path.join(out,'server/index.js')})


// Fingerprint the files that must change together across CDN releases.
const index=path.join(out,'client/index.html')
const html=fs.readFileSync(index,'utf8').replace(/"(shared.js|home.js|shared.css)"/g,(_,name)=>{
 const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(out,'client',name))).digest('hex').slice(0,12)
 const asset=hash+'-'+name
 fs.copyFileSync(path.join(out,'client',name),path.join(out,'client',asset))
 return '"'+asset+'"'
})
fs.writeFileSync(index,html)

// Keep the previous two entrypoint sets available even on static-first hosts.
for(const asset of ['2bb98117c54f-home.js','ace61ed97668-shared.js','50ca4af72674-shared.css',
                    '156c21deca22-home.js','53d5b7751a78-shared.js','d7c716be7a96-shared.css']){
 const dest=path.join(out,'client',asset)
 if(!fs.existsSync(dest))fs.copyFileSync(path.join(out,'client',asset.slice(13)),dest)
}
