// Publish only tracked browser assets. The shared ledger needs its own HTTPS origin.
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const dest=path.resolve('build/pages')
fs.rmSync(dest,{recursive:true,force:true})
fs.mkdirSync(dest,{recursive:true})
const files=execFileSync('git',['ls-files','-z','dist/'],{encoding:'utf8'}).split('\0').filter(Boolean)
for(const src of files){
 const out=path.join(dest,path.relative('dist',src))
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.copyFileSync(src,out)
}
const app='https://thread-operations.graciouscardinal64.chatgpt.site/'
const root='https://shaikarham.github.io/thread-operations/'
const html=path.join(dest,'index.html')
fs.writeFileSync(html,fs.readFileSync(html,'utf8').replaceAll(app,root)
 .replace('href="#shared"', 'href="'+app+'#shared"')
 .replace('>Team room</a>','>Team room ↗</a>'))
fs.writeFileSync(path.join(dest,'shared.js'),`const TeamRoom={
 handles:route=>route==='shared',
 stop(){},
 view(){location.assign('${app}#shared')}
}`)
fs.writeFileSync(path.join(dest,'.nojekyll'),'')
