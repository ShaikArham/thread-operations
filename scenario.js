const Scenario=(()=>{
 const o=typeof module==='undefined'?Operations:require('./operations')
 const defaults={delay:5,price:1500,cost:120,opening:5000,lag:7,fee:300,recover:3,limit:500,role:'reserve'}
 function forecast(s,id,p){
  for(const [k,max] of Object.entries({delay:14,price:100000,cost:10000,opening:10000000,lag:90,fee:100000,recover:14,limit:100000})){
   if(!Number.isInteger(p[k])||p[k]<0||p[k]>max)throw Error('Check '+k+' (0–'+max+').')
  }
  if(!s.rows.some(r=>r.id===id))throw Error('Select a job.')
  const checks=o.evaluate(s)
  function run(delay,fee){
   const ends=new Map()
   const rows=s.rows.slice().sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id)).map(r=>{
    const start=Math.max(r.start+(r.id===id?delay:0),ends.get(r.resource)||0)
    const end=start+r.end-r.start
    ends.set(r.resource,end)
    const blocked=checks.find(x=>x.id===r.id).issues.length>0
    return {id:r.id,name:r.name,resource:r.resource,planned:r.start,start,end,shift:start-r.start,blocked,missed:!blocked&&end>20}
   })
   const completed=rows.filter(x=>!x.blocked&&!x.missed).length
   const late=rows.reduce((n,r)=>n+(r.blocked?0:r.shift),0)
   const spend=fee+p.cost*late,receipts=completed*p.price
   return {rows,completed,late,spend,receipts,day0:p.opening-spend+(p.lag?0:receipts),closing:p.opening-spend+receipts}
  }
  const base=run(0,0),delayed=run(p.delay,0),mitigated=run(Math.max(0,p.delay-p.recover),p.fee)
  return {base,delayed,mitigated,benefit:mitigated.closing-delayed.closing}
 }
 const spent=s=>(s.reservations||[]).reduce((n,r)=>n+r.fee,0)
 const fingerprint=s=>JSON.stringify([s.version,s.limit,s.rows,s.approved,s.reservations||[]])
 function propose(s,id,p){
  const f=forecast(s,id,p)
  const deny=o.evaluate(s).find(x=>x.id===id).issues.length?'Job is blocked':
   !p.delay||!p.recover?'No change to the delay':
   s.reservations?.some(r=>r.id===id)?'Already reserved for this job':
   f.benefit<=0?'No projected cash benefit':''
  const gate=deny?'Blocked':p.role!=='reserve'?'Owner only':spent(s)+p.fee>p.limit?'Owner only':'Within mandate'
  return {id,p:{...p},gate,reason:deny||(p.role!=='reserve'?'Agent is read-only':spent(s)+p.fee>p.limit?'Combined fee exceeds the limit':'Combined fee within limit'),stamp:fingerprint(s)}
 }
 function decide(s,proposal,actor){
  if(proposal.stamp!==fingerprint(s))throw Error('Schedule or spending changed. Run a fresh simulation.')
  const {id,p,gate,reason}=propose(s,proposal.id,proposal.p)
  if(!['owner','agent','reject'].includes(actor))throw Error('Unknown action.')
  if(actor!=='reject'&&(gate==='Blocked'||actor==='agent'&&gate!=='Within mandate'))throw Error(reason)
  if(actor!=='reject')(s.reservations??=[]).push({id,actor,fee:p.fee,limit:p.limit})
  s.history.push({at:new Date().toISOString(),id,event:actor==='reject'?'declined recovery':actor+' reserved €'+p.fee,version:s.version,gate,reason,assumptions:p})
 }
 return {defaults,forecast,spent,propose,decide}
})()
if(typeof module!=='undefined')module.exports=Scenario
