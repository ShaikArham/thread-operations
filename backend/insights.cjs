const Company=require('../dist/company')
const Contracts=require('../dist/contract')
const labels=['Signed quantity','Accepted quantity','Hold disputed loads','Half of disputed quantity']
function inspect(book){
 const evidence=book.customers.map(customer=>{
  const orders=book.orders.filter(o=>o.customer===customer.id)
  const observed=orders.filter(o=>o.approved&&Number.isInteger(o.approvedCents))
  const candidates=labels.map((name,i)=>({name,i})).filter(({i})=>observed.every(o=>Company.amount(o,i)===o.approvedCents))
  const examples=candidates.map(({name,i})=>({name,value:Company.amount({s:20,a:16,rate:8000},i)}))
  return {customer:customer.id,count:observed.length,examples}
 })
 const exceptions=[]
 for(const o of book.orders){
  if(o.approved||o.stage!=='Delivered')continue
  const p=Contracts.run(o,'clean')
  const reason=o.returnReason?'Returned by Accounts':!p.ok?'Check agreement':p.policy===2&&o.a<o.s?'Full invoice on hold':o.a<o.s?'Disputed weight':o.submission&&!o.assignee?'Reviewer needed':null
  if(reason)exceptions.push({id:o.id,reason})
 }
 const pipeline=['Awaiting delivery','Needs draft','On hold','In review','Approved'].map(label=>({label,ids:[],cents:0}))
 for(const o of book.orders){
  const p=Contracts.run(o,'clean')
  const index=o.stage!=='Delivered'?0:o.approved?4:o.submission?3:!p.ok||p.policy===2&&o.a<o.s?2:1
  const group=pipeline[index]
  group.ids.push(o.id)
  if(index!==0&&index!==2)group.cents+=o.approvedCents??o.submission?.amount??p.amount
 }
 return {evidence,exceptions,pipeline}
}
module.exports=inspect
