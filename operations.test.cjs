const test=require('node:test')
const assert=require('node:assert/strict')
const {models,create,evaluate,impact,save,approve,revise}=require('./dist/operations')
for(const model of models){
 test(model.key+' generates independent checks and actions',()=>{
  const s=create(model),other=create(model)
  assert.deepEqual(evaluate(s).map(x=>x.status),['Ready','Blocked','Blocked','Ready','Ready'])
  const r=s.rows[1]
  assert.throws(()=>approve(s,r.id))
  save(s,{...r,[model.fields[1][0]]:s.limit},r.id)
  approve(s,r.id)
  assert.equal(evaluate(s)[1].status,model.done)
  assert.equal(evaluate(other)[1].status,'Blocked')
  assert.throws(()=>approve(s,r.id))
 })
 test(model.key+' previews without mutation and withdraws invalid approvals',()=>{
  const s=create(model),r=s.rows[3]
  approve(s,r.id)
  const before=JSON.stringify(s),limit=r[model.fields[1][0]]-1
  assert(impact(s,limit).some(c=>c.id===r.id&&c.to==='Blocked'))
  assert.equal(JSON.stringify(s),before)
  revise(s,limit)
  assert(!s.approved.includes(r.id))
  revise(s,model.policy[1])
  assert.equal(evaluate(s)[3].status,'Ready')
  assert.throws(()=>revise(s,10000))
 })
}
test('overlapping slots block both jobs, adjacent slots are allowed',()=>{
 const s=create(models[0]),r=s.rows[0]
 approve(s,r.id)
 const key=save(s,{...r,start:10,end:11})
 assert.equal(evaluate(s).at(-1).status,'Ready')
 save(s,{...r,start:9,end:11},key)
 assert.equal(evaluate(s)[0].status,'Blocked')
 assert.equal(evaluate(s).at(-1).status,'Blocked')
 assert.deepEqual(s.approved,[])
})
test('resource limits are tied to the assigned machine and time slot',()=>{
 const s=create(models[2]),r=s.rows[2]
 assert.equal(evaluate(s)[2].status,'Blocked')
 save(s,{...r,end:13},r.id)
 assert.equal(evaluate(s)[2].status,'Ready')
})
test('negative chilled temperature and missing seal are separate failures',()=>{
 const s=create(models[1]),r=s.rows[0]
 save(s,{...r,temp:-1,seal:false},r.id)
 assert.equal(evaluate(s)[0].issues.length,2)
})
test('invalid inputs do not mutate a workspace',()=>{
 const s=create(models[0]),r=s.rows[0],before=JSON.stringify(s)
 for(const bad of [{start:10},{start:5},{resource:'missing'},{weight:1.5},{name:'  '},{plan:null}])assert.throws(()=>save(s,{...r,...bad},r.id))
 assert.equal(JSON.stringify(s),before)
})
