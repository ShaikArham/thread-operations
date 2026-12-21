const {test}=require('node:test')
const assert=require('node:assert/strict')
const {parse,sample,find,fits,draft,verify}=require('./dist/engine')
const rows=parse(sample),input=find(rows),answer={input,expected:128000}
test('three policies fit before asking',()=>assert.deepEqual(fits(rows),[4,4,4]))
test('search finds a distinguishing case',()=>{
 assert.deepEqual([input.id,input.a,input.s],['103',16,20])
 assert.deepEqual([0,1,2].map(r=>draft(input,r).amount),[160000,128000,0])
 assert.equal(find(rows.slice().reverse()).id,'103')
})
test('unseen orders and partial quantities are evaluated in cents',()=>{
 const d={s:31,a:17,rate:7275}
 assert.deepEqual(draft(d,1),{amount:123675,unbilled:14,disputed:14,tonnes:17})
 assert.equal(draft(d,0).disputed,14)
 assert.equal(draft({...d,a:0},1).amount,0)
})
test('replay blocks changed policy and absence of owner answer',()=>{
 assert(verify(rows,answer,1).pass)
 assert(!verify(rows,null,1).pass)
 assert(!verify(rows,answer,0).pass)
 assert(!verify(rows,answer,2).pass)
 assert.equal(verify(rows,answer,0).checks[0].actual-answer.expected,32000)
})
test('new evidence eliminates policies',()=>{
 const partial=parse([sample[0],sample[1].replace('20,20','20,16'),sample[2].replace('1600','1280')])
 assert.deepEqual(fits(partial),[3,4,3])
 assert(!verify(partial,{input,expected:160000},0).pass)
})
test('malformed, incomplete or inconsistent imports are rejected',()=>{
 for (const [i,a,b] of [[1,'20,20','20,'],[1,'20,20','20,21'],[2,'D03','D04'],[2,'D03','D33'],[0,'103','<script>'],[0,'80','0'],[0,'101','102'],[0,'80','0.001']]){
 const f=sample.slice();f[i]=f[i].replace(a,b);assert.throws(()=>parse(f))
 }
})
test('an ambiguous decision cannot activate a policy',()=>{
 const result=verify(rows,{input:rows[0],expected:96000},1)
 assert.equal(result.remaining,3)
 assert(!result.pass)
})
