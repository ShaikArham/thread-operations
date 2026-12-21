const test=require('node:test')
const assert=require('node:assert/strict')
const C=require('./dist/compiler'),O=require('./dist/operations')
for(const [title,description] of C.examples){
 test(title+' generates executable rules with inclusive boundaries',()=>{
  const parsed=C.extract(description)
  assert.deepEqual(parsed.warnings,[])
  const model=C.compile(parsed.values),state=O.create(model)
  assert.deepEqual(O.evaluate(state).map(x=>x.status),['Ready','Blocked','Blocked','Blocked','Ready'])
  assert.throws(()=>O.approve(state,state.rows[1].id))
  const row=state.rows[1]
  O.save(state,{...row,reading:state.limit},row.id)
  O.approve(state,row.id)
  assert.equal(O.evaluate(state)[1].status,'Approved')
  O.revise(state,state.limit+(model.guards[1][1]==='<='?-1:1))
  assert.equal(state.approved.length,0)
 })
}
test('new business text changes resources, fields, rule direction and checks',()=>{
 const x=C.extract('Harbour School in Donegal has 5 kayaks and schedules trips. Each kayak seats 2 people. Wind must not exceed 14 km/h. Require briefing and permit.')
 assert.equal(x.values.count,5)
 const m=C.compile(x.values,4)
 assert.equal(m.resources.length,5);assert.equal(m.item,'Trip')
 assert.equal(m.fields.length,4);assert.equal(m.policy[1],14)
 assert.equal(m.resources[0][2],2)
 assert.equal(m.prefix,'W4-')
})
test('numeric conflicts, unsupported sentences, and decimals need review',()=>{
 const x=C.extract(C.examples[0][1]+' Oven temperature must be at least 190 °C. Always call the driver.')
 assert.equal(x.conflicts.length,1);assert.equal(x.warnings.length,1)
 assert.throws(()=>C.compile(x.values))
 const v=C.extract('Maximum pressure is 1.5 bar.')
 assert.equal(v.values.limit,undefined);assert.equal(v.warnings.length,1)
})
test('empty, invalid or unsafe labels, numbers and comparisons fail closed',()=>{
 const v=C.extract(C.examples[0][1]).values
 for(const patch of [{count:0},{limit:NaN},{item:''},{direction:'='},{company:'<button>'},{measure:'" onclick="x'},{checks:['Confirm','confirm']},{capacity:2.5}])assert.throws(()=>C.compile({...v,...patch}))
})
test('hourly production depends on slot length',()=>{
 const m=C.compile(C.extract(C.examples[2][1]).values)
 const s=O.create(m),r=s.rows[0]
 assert.equal(m.resources[0][2],500)
 assert.equal(O.evaluate(s)[0].status,'Ready')
 O.save(s,{...r,end:r.start+1},r.id)
 assert.equal(O.evaluate(s)[0].status,'Blocked')
})
