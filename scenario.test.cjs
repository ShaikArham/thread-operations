const test=require('node:test'),a=require('node:assert/strict')
const O=require('./dist/operations'),S=require('./dist/scenario')
const init=()=>O.create(O.models[0]),p=S.defaults
test('a late crane delays its successor without changing real bookings',()=>{
 const s=init(),f=S.forecast(s,'L101',p)
 a.equal(f.delayed.rows.find(r=>r.id==='L104').shift,2)
 a.equal(f.benefit,300);a.equal(s.rows[3].start,13)
 a.equal(f.delayed.day0,4160)
})
test('budget accumulates and stale or duplicate requests cannot execute',()=>{
 const s=init(),one=S.propose(s,'L101',p),two=S.propose(s,'L104',p)
 S.decide(s,one,'agent');a.throws(()=>S.decide(s,two,'agent'))
 const next=S.propose(s,'L104',p)
 a.equal(next.gate,'Owner only');a.throws(()=>S.decide(s,next,'agent'))
 S.decide(s,next,'owner');a.equal(S.spent(s),600)
 a.equal(S.propose(s,'L104',p).gate,'Blocked')
})
test('role restriction, blocked job, no improvement, and invalid costs',()=>{
 const s=init()
 a.throws(()=>S.decide(s,S.propose(s,'L101',{...p,role:'view'}),'agent'))
 a.throws(()=>S.decide(s,S.propose(s,'L102',p),'owner'))
 a.equal(S.propose(s,'L101',{...p,fee:8000}).gate,'Blocked')
 a.throws(()=>S.forecast(s,'L101',{...p,cost:-1}))
})
