const test=require('node:test')
const assert=require('node:assert/strict')
const O=require('./dist/operations'),C=require('./dist/compiler'),M=require('./dist/map')
for(const m of [...O.models,...C.examples.map(([,text])=>C.compile(C.extract(text).values))]){
 test(m.company+' links every scheduled record to one resource and one verdict',()=>{
  const s=O.create(m),before=JSON.stringify(s)
  const map=M.layout(s,s.limit)
  assert.equal(map.nodes.length,s.rows.length)
  assert.equal(map.right.reduce((sum,n)=>sum+n.count,0),s.rows.length)
  for(const node of map.nodes){
   assert.equal(node.from,map.left.find(r=>r.id===node.resource).y)
   assert.equal(node.to,map.right.find(r=>r.status===node.status).y)
   assert(node.y>=26&&node.y<=map.h-26)
  }
  const trial=M.suggestion(s)
  assert(trial!==null)
  assert(M.layout(s,trial).nodes.some((r,i)=>r.status!==map.nodes[i].status))
  assert.equal(JSON.stringify(s),before)
 })
}
test('suggestion remains unavailable if no stricter rule can change outcomes',()=>{
 const s=O.create(O.models[0])
 O.revise(s,5)
 assert.equal(M.suggestion(s),null)
})
test('overlapping bookings and newly withdrawn approvals reach blocked hub',()=>{
 const s=O.create(O.models[0]),r=s.rows[0]
 O.approve(s,r.id)
 assert.equal(M.layout(s,s.limit).right[2].count,1)
 O.save(s,{...r,name:'Additional lift'})
 const map=M.layout(s,s.limit)
 assert.equal(map.right[2].count,0)
 assert.equal(map.right[1].count,4)
 assert.equal(map.nodes.length,6)
})
