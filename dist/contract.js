const Contracts=(()=>{
 const C=typeof module==='undefined'?Company:require('./company')
 const clause='Bill all accepted material and half of any disputed quantity pending resolution.'
 const records=[
  {id:'CC-03',customer:'C01',from:'2025-01-01',until:'2026-04-01',text:'Bill accepted material only.'},
  {id:'CC-04',customer:'C01',from:'2026-04-01',until:'2027-01-01',text:clause},
  {id:'HP-01',customer:'C02',from:'2025-01-01',until:'2027-01-01',text:'Hold the full invoice when material is disputed.'}]
 const ruleset=new Map([[clause,3],[records[0].text,1],[records[2].text,2],['Bill the full signed quantity.',0],['Bill accepted material if at most two tonnes are disputed. Otherwise hold.',4]])
 // Independently specified owner examples, stored as integer cents.
 const answers={'CC-04':[[20,16,8000,144000],[20,20,8000,160000],[9,6,7000,52500]],'CC-03':[[20,16,8000,128000]],'HP-01':[[20,16,8000,0],[20,20,8000,160000]]}
 const scenarios={clean:'Agreed terms',prior:'Earlier delivery date',missing:'Missing agreement',conflict:'Conflicting agreement',unknown:'Unfamiliar clause',mismatch:'Contradictory invoice',duplicate:'Duplicate docket'}
 function evaluate(order,date,docs=records,examples=answers){
  const stop=(reason,evidence=[],checks=[])=>({ok:false,reason,evidence,checks,date})
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return stop('Check the delivery date.')
  const matches=docs.filter(x=>x.customer===order.customer&&x.from<=date&&date<x.until)
  if(!matches.length)return stop('No agreement covers this delivery. Request a signed copy.')
  if(matches.length>1)return stop('Two agreements overlap. Confirm which one supersedes the other.',matches)
  const doc=matches[0],policy=ruleset.get(doc.text.trim().replace(/\s+/g,' '))
  if(policy===undefined)return stop('This clause is outside the supported rules. Ask accounts for a worked example.',matches)
  const checks=(examples[doc.id]||[]).map(([s,a,rate,expected])=>{
   const actual=C.amount({s,a,rate},policy)
   return {s,a,rate,expected,actual,pass:actual===expected}
  })
  if(!checks.length||checks.some(x=>!x.pass))return stop('The evidence does not verify this rule. Review the invoice before proceeding.',matches,checks)
  return {ok:true,evidence:matches,checks,date,policy,amount:C.amount(order,policy)}
 }
 function run(order,issue){
  let docs=records,tests=answers
  if(!Object.hasOwn(scenarios,issue))throw Error('Unknown evidence scenario')
  if(issue==='missing')docs=[]
  if(issue==='conflict')docs=records.concat({...records[1],id:'CC-05',text:records[0].text})
  if(issue==='unknown')docs=[{...records[1],text:'Bill a negotiated share after inspection.'}]
  if(issue==='mismatch')tests={'CC-04':answers['CC-04'].concat([[20,16,8000,160000]])}
  const result=evaluate(order,issue==='prior'?'2026-03-31':'2026-04-15',docs,tests)
  if(issue==='duplicate')return {...result,ok:false,reason:'Two copies of docket D03. Verify the delivery count before billing.'}
  return result
 }
 function apply(t,issue){
  const result=run(t.order,issue)
  if(issue!==t.issue||t.order.policy!==result.policy){
   t.order.approved=false
   t.order.pending=!result.ok
   t.order.policy=result.ok?result.policy:null
   t.book.events.push({revision:++t.book.revision,at:new Date().toISOString(),action:'review terms',issue,result})
  }
  t.issue=issue;t.date=result.date;t.evidence=result
  return result
 }
 function approve(t,revision){
  const actual=run(t.order,t.issue)
  if(!actual.ok||actual.policy!==t.order.policy||JSON.stringify(actual)!==JSON.stringify(t.evidence))throw Error('Review current evidence first.')
  C.change(t.book,t.order.id,'approve',null,revision)
 }
 return {evaluate,apply,approve,run,records,answers,scenarios,clause}
})()
if(typeof module!=='undefined')module.exports=Contracts
