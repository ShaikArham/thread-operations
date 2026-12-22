const test=require('node:test')
const assert=require('node:assert/strict')
test('stale entrypoints recover through public asset paths only',async()=>{
 const {default:worker}=await import('./backend/worker.mjs')
 const env={ASSETS:{fetch:async r=>{
  const path=new URL(r.url).pathname
  return ['/home.js','/shared.js','/shared.css'].includes(path)?new Response(path):new Response(null,{status:404})
 }}}
 const get=path=>worker.fetch(new Request('https://thread.example/'+path),env)
 for(const name of ['home.js','shared.js','shared.css']){
  const res=await get('2bb98117c54f-'+name)
  assert.equal(await res.text(),'/'+name)
 }
 assert.equal((await get('2bb98117c54f-api/workspace')).status,404)
 assert.equal((await get('2bb98117c54f-private.js')).status,404)
})
