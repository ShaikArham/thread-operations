const test=require('node:test'),a=require('node:assert/strict'),B=require('./dist/benchmark')
test('deterministic import benchmark and independent held-out amounts',()=>{
 const {importMs,totalMs,questions,...r}=B.run()
 a.deepEqual(r,{customers:150,orders:2000,historical:1500,duplicates:500,quantities:100,falseFlags:0,blocked:true,recovered:20,unresolved:0,predictions:120,wrong:0,falseApprovals:0})
 a.ok(questions>=20&&questions<=60)
})
