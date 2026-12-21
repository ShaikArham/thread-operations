const test=require('node:test'),assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs')
const api=require('./backend/api.cjs')
const origin='https://thread.example'
function setup(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(fs.readFileSync('drizzle/'+fs.readdirSync('drizzle').find(f=>f.endsWith('.sql')),'utf8'))
 const db={prepare(q){return {bind(...v){return {first:()=>sql.prepare(q).get(...v),run:()=>({meta:sql.prepare(q).run(...v)})}}}}}
 return function browser(){
  let cookie=''
  return async(action,fields={},expected=200)=>{
   const response=await api(new Request(origin+'/api/workspace',{method:action?'POST':'GET',headers:{cookie,origin,'Content-Type':'application/json'},body:action?JSON.stringify({action,...fields}):undefined}),db)
   if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0]
   const data=await response.json()
   assert.equal(response.status,expected,JSON.stringify(data).slice(0,150))
   assert.ok(!JSON.stringify(data).includes('"hash"'))
   return data
  }
 }
}
test('distinct accounts, return, approval, correction, stale writes and immediate revocation',async()=>{
 const client=setup(),a=client(),b=client(),x=client()
 await a('create',{},201)
 const {invite}=await a('invite',{rev:1,role:'Accounts'})
 await b('join',{invite})
 await x('join',{invite},401)
 await b('dispatch',{rev:3,id:'104'},403)
 await a('submit',{rev:3,id:'103',amount:3})
 await a('approve',{id:'103',rev:4},403)
 await b('approve',{id:'103',rev:3},409)
 await a('correct',{id:'103',value:15,rev:4},422)
 await b('return',{id:'103',rev:4,note:'Check docket'})
 await a('submit',{rev:5,id:'103'})
 const approved=await b('approve',{id:'103',rev:6})
 assert.equal(approved.history[0].amount,144000)
 await a('correct',{id:'103',value:15,rev:7,note:'Corrected'})
 assert.equal((await b()).book.orders[2].approved,false)
 await a('revoke',{rev:8,target:'M2'})
 await b(null,{},401)
 await a('delete',{rev:9})
 await a(null,{},401)
})
test('concurrent writes are serialized, viewer cannot edit, isolated tenants',async()=>{
 const client=setup(),a=client(),b=client(),x=client()
 await a('create',{},201);await x('create',{},201)
 const {invite}=await a('invite',{rev:1,role:'Viewer'})
 await b('join',{invite})
 await b('note',{id:'103',rev:3,note:'No'},403)
 const attempts=await Promise.allSettled([14,15].map(value=>a('correct',{rev:3,id:'103',value})))
 assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1)
 assert.equal(attempts.find(r=>r.status==='rejected').reason.actual,409)
 assert.equal((await b()).rev,4)
 assert.equal((await x()).rev,1)
 assert.equal((await x()).book.orders[2].a,16)
})
test('booking, dispatch, delivery and full invoice hold',async()=>{
 const a=setup()()
 await a('create',{},201)
 const data=await a('book',{rev:1,customer:'C02',truck:'T2',slot:15,tonnes:18,rate:7500})
 const id=data.book.orders.at(-1).id
 await a('submit',{rev:2,id},422)
 await a('dispatch',{rev:2,id})
 await a('receive',{rev:3,id})
 await a('correct',{rev:4,id,value:15})
 await a('submit',{rev:5,id},422)
})

test('owner recovery invalidates old codes and sessions, including deletion rights',async()=>{
 const client=setup(),a=client(),b=client(),c=client()
 await a('create',{},201)
 const old=await a('invite',{rev:1,role:'Owner'})
 const current=await a('invite',{rev:2,role:'Owner'})
 await b('join',{invite:old.invite},401)
 const fresh=await b('join',{invite:current.invite})
 assert.equal(fresh.people.length,1)
 await a('delete',{rev:4},401)
 const {invite}=await b('invite',{rev:4,role:'Dispatch'})
 await c('join',{invite})
 await c('delete',{rev:6},403)
 await c('logout',{rev:6})
 await c(null,{},401)
 await b('delete',{rev:7})
})
test('untrusted origins and oversized requests fail before storage access',async()=>{
 for(const [from,size,code] of [['https://other.invalid',1,403],[origin,5000,413]]){
  const res=await api(new Request(origin+'/api/workspace',{method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify({action:'create',extra:'x'.repeat(size)})}))
  assert.equal(res.status,code)
 }
})
test('batch booking is atomic and restricted to dispatch roles',async()=>{
 const client=setup(),a=client(),v=client()
 await a('create',{},201)
 const {invite}=await a('invite',{rev:1,role:'Viewer'})
 await v('join',{invite})
 const row={truck:'T1',slot:14,tonnes:20,rate:8000,customer:'C01'}
 await v('batch',{rev:3,rows:[row]},403)
 await a('batch',{rev:3,rows:[row,row]},422)
 assert.equal((await a()).book.orders.length,4)
 const saved=await a('batch',{rev:3,rows:[row,{...row,slot:15}]})
 assert.equal(saved.book.orders.length,6)
 assert.equal((await v()).rev,4)
})
