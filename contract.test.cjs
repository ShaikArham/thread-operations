const test=require('node:test'),a=require('node:assert/strict')
const C=require('./dist/company'),K=require('./dist/contract')
function session(){
 const book=C.create()
 return {book,order:book.orders[2],issue:'clean'}
}
test('effective date is inclusive and expiry exclusive, agreements are scoped',()=>{
 const r=session().order,price=day=>K.evaluate(r,day).amount
 a.equal(price('2026-03-31'),128000);a.equal(price('2026-04-01'),144000)
 a.equal(price('2027-01-01'),undefined);a.equal(price('2026-02-31'),undefined)
 a.equal(K.evaluate({...r,customer:'C02'},'2026-04-01').amount,0)
})
for(const issue of ['missing','duplicate','conflict','unknown','mismatch'])test('withdraw approval on '+issue,()=>{
 const t=session()
 K.apply(t,'clean');K.approve(t,t.book.revision)
 a.ok(t.order.approved);a.ok(!K.apply(t,issue).ok);a.ok(!t.order.approved)
 a.throws(()=>K.approve(t,t.book.revision));a.throws(()=>C.change(t.book,'103','approve'))
 a.equal(C.totals(t.book).ready,0);K.apply(t,'clean');a.ok(!t.order.approved)
})
test('unseen quantities and odd-cent rates use half-up rounding',()=>{
 let count=0
 for(const s of [1,3,17,29,100])for(let q=0;q<=s;q++)for(const rate of [101,7099,9200]){
  const r={customer:'C01',s,a:q,rate}
  a.equal(K.run(r,'clean').amount,q*rate+Math.ceil((s-q)*rate/2));count++
 }
 a.equal(count,465)
})
test('reject stale evidence or changed schedule revision',()=>{
 const t=session();K.apply(t,'clean')
 a.throws(()=>K.approve(t,0));t.evidence.amount=0;a.throws(()=>K.approve(t,t.book.revision))
})
