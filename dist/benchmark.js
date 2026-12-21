const Benchmark=(()=>{
 const node=typeof module!=='undefined'
 const M=node?require('./migrate'):Migration,C=node?require('./company'):Company
 function oracle(k,s,a,rate){
  const dispute=s-a
  return [s,a,dispute?0:s,s-dispute/2,dispute>2?0:a][k]*rate
 }
 function fixture(){
  const rows=[M.sample.split('\n')[0]]
  for(let i=0;i<2000;i++){
   const j=i%150,s=16+i%9,a=i<1500?s:s-1-i%4
   rows.push(['Client '+j,'O'+i,'D'+i,s,a,80,i<1500?s*80:''].join(','))
  }
  const dirty=rows.slice()
  for(let i=0;i<500;i++)dirty.push(rows[i+1])
  for(let i=0;i<100;i++)dirty.push('Client 1,X'+i+',F'+i+',10,12,80,')
  return {clean:rows.join('\n'),dirty:dirty.join('\n')}
 }
 function run(){
  const data=fixture(),start=performance.now(),batch=M.stage(data.dirty)
  const blocked=(()=>{try{M.commit(batch);return false}catch{return true}})()
  const c=M.commit(M.stage(data.clean)),loaded=performance.now()
  const duplicates=batch.errors.filter(x=>x.line>=2002&&x.line<=2501&&x.problem.startsWith('Duplicate')).length
  const quantities=batch.errors.filter(x=>x.line>=2502&&x.problem.startsWith('Check')).length
  const falseFlags=batch.errors.filter(x=>x.line<=2001).length
  let questions=0,recovered=0,unresolved=0,wrong=0,predictions=0
  for(let i=0;i<20;i++){
   const customer=c.customers[i].id,k=i%5
   for(let j=0;j<3;j++){
    const p=M.review(c,customer).probe;questions++
    if(M.decide(c,customer,oracle(k,p.s,p.a,p.rate),'Owner')==='Terms confirmed')break
   }
   const order=c.orders[i]
   if(order.pending){unresolved++;continue}
   if(order.policy===k)recovered++
   for(const dispute of [0,1,2,3,4,7]){
    const record={s:23,a:23-dispute,rate:9200}
    predictions++
    if(C.amount(record,order.policy)!==oracle(k,23,23-dispute,9200))wrong++
   }
  }
  let falseApprovals=0
  for(const order of c.orders.slice(1520,1540)){
   try{C.change(c,order.id,'approve')}catch{}
   if(order.approved)falseApprovals++
  }
  return {customers:c.customers.length,orders:c.orders.length,historical:c.orders.filter(x=>x.actual!==null).length,duplicates,quantities,falseFlags,blocked,questions,recovered,unresolved,predictions,wrong,falseApprovals,importMs:Math.round(loaded-start),totalMs:Math.round(performance.now()-start)}
 }
 return {fixture,run}
})()
if(typeof module!=='undefined')module.exports=Benchmark
function benchView(){
 page=-2
 main.innerHTML='<section class="firm"><button id="leaveBench">← Home</button><h1>Test the import</h1><article><p>2,000 orders, 1,500 historical drafts and 150 fictional customers. Reject a batch containing 500 repeats and 100 impossible quantities, then retry with a known clean copy. Simulated reviewers answer questions for 20 agreements drawn from five supported policies.</p><button class="primary" id="runBench">Run locally</button> <button id="fixtures">Download test inputs</button><div id="benchResults" role="status"></div><p>Runtime includes local checks and replay. No human review time or commercial savings measured. Unseen amounts use different weights and rates.</p></article></section>'
 $('#leaveBench').onclick=()=>home()
 $('#fixtures').onclick=()=>download('benchmark-fixtures.json',Benchmark.fixture())
 $('#runBench').onclick=()=>{
  const r=Benchmark.run()
  $('#benchResults').innerHTML='<div class="ribbon"><div>Repeated rows found<strong>'+r.duplicates+' / 500</strong></div><div>Agreements recovered<strong>'+r.recovered+' / 20</strong></div><div>Total time<strong>'+r.totalMs+' ms</strong></div></div>'+
   [['Invalid quantities found',r.quantities+' / 100'],['Clean rows flagged',r.falseFlags],['Dirty batch blocked',r.blocked?'Yes':'No'],['Orders loaded',r.orders],['Reviewer questions',r.questions],['Unresolved agreements',r.unresolved],['Incorrect predictions',r.wrong+' / '+r.predictions],['False approvals',r.falseApprovals+' / 20']].map(x=>line(...x)).join('')+'<button id="metrics">Export measurements</button>'
  $('#metrics').onclick=()=>download('benchmark.json',{synthetic:true,...r})
 }
}
