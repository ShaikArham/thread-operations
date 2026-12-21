const fs=require('node:fs')
const path=require('node:path')
const out=path.resolve('build/dist')
fs.rmSync(out,{force:true,recursive:true})
fs.mkdirSync(out,{recursive:true})
for(const [src,folder] of [['dist','client'],['drizzle','drizzle'],['.openai','.openai']])
 fs.cpSync(src,path.join(out,folder),{recursive:true})
require('esbuild').buildSync({entryPoints:['backend/worker.mjs'],bundle:true,format:'esm',platform:'browser',outfile:path.join(out,'server/index.js')})

