const Interview=(()=>{
 const compiler=typeof module==='undefined'?Compiler:require('./compiler')
 const demo='Corrib Print in Galway operates 4 presses. We schedule print jobs. Each press handles 500 sheets. Each press handles 500 sheets per hour. Ink coverage must not exceed 85 %. Ink coverage must not exceed 75 %. Require proof approval.'
 const spec=[
  ['company','Business name'],['location','Location'],['item','Activity, singular'],['resource','Resource, singular'],
  ['count','Number of resources',1,30],['capacity','Capacity per resource',1,100000],['unit','Capacity unit'],['mode','Capacity basis',{slot:'Per booking',hour:'Per hour'}],
  ['metric','Measurement'],['direction','Requirement',{'<=':'At most (≤)','>=':'At least (≥)'}],['limit','Threshold',-9999,9999],['measure','Measurement unit']
 ]
 const fields=Object.fromEntries(spec.map(([key,...rest])=>[key,rest]))
 const groups=[['company','location'],['item','resource','count'],['capacity','unit','mode'],['metric','direction','limit','measure']]
 function create(text){
  return {text,parsed:compiler.extract(text),steps:[]}
 }
 function valid(key,value){
  const [,type,max]=fields[key]
  if(typeof type==='number')return Number.isInteger(value)&&value>=type&&value<=max
  if(type)return Object.hasOwn(type,value)
  return compiler.validLabel(value)&&value.length<=(key==='company'?48:28)
 }
 function current(session){
  const v={...session.parsed.values,checks:[...session.parsed.values.checks]}
  for(const step of session.steps)Object.assign(v,step.patch)
  return v
 }
 function next(session){
  const v=current(session),{claims,warnings}=session.parsed
  const asked=id=>session.steps.some(s=>s.id===id)
  const missing=spec.map(([k])=>k).filter(k=>!valid(k,v[k]))
  // Resolve capacity before mode so the example uses the confirmed quantity.
  const key=missing.find(k=>claims[k]?.length>1)||missing[0]
  if(key){
   const options=(claims[key]||[]).filter(c=>valid(key,c.value))
   const sources=(claims[key]||[]).map(c=>c.source)
   const capacity=v.capacity,unit=v.unit
   if(key==='mode'&&options.length===2&&capacity&&unit){
    const qty=capacity+Math.ceil(capacity/2)
    return {id:key,keys:[key],sources,probe:{kind:'capacity',qty,unit,resource:v.resource},title:'Can one '+(v.resource||'resource').toLowerCase()+' handle '+qty+' '+unit+' in two hours?',
     why:'The brief gives two different capacity periods. Assume all other checks pass.',
     options:[['hour','Yes · '+capacity+' per hour','Up to '+2*capacity+' '+unit+' in two hours'],['slot','No · '+capacity+' per booking','Up to '+capacity+' '+unit+' regardless of duration']]}
   }
   if(key==='limit'&&options.length===2&&v.direction&&v.metric&&v.measure){
    const [lo,hi]=options.map(c=>c.value).sort((a,b)=>a-b)
    const max=v.direction==='<=',reading=max?Math.ceil((lo+hi)/2):Math.floor((lo+hi)/2)
    const label=n=>(max?'Maximum ':'Minimum ')+n+' '+v.measure
    return {id:key,keys:[key],sources,probe:{kind:'reading',reading,metric:v.metric,measure:v.measure},title:'Should '+v.metric.toLowerCase()+' of '+reading+' '+v.measure+' pass?',
     why:'Both limits appear in the brief. Only one allows this reading.',
     options:[[max?hi:lo,'Yes · allow this reading',label(max?hi:lo)],[max?lo:hi,'No · block this reading',label(max?lo:hi)]]}
   }
   if(options.length>1)return {id:key,keys:[key],sources,title:'Which value applies for '+fields[key][0].toLowerCase()+'?',why:'The records disagree. Choose a value or supply a correction.',options:options.map(c=>[c.value,fields[key][1]?.[c.value]||String(c.value),c.source])}
   const group=groups.findIndex(g=>g.includes(key))
   const titles=['Which business is this for?','What gets scheduled, and on what?', 'How much can one '+(v.resource||'resource').toLowerCase()+' handle?', 'What measurement could block a '+(v.item||'job').toLowerCase()+'?']
   const reasons=['This identifies the workspace. Use a fictional name and location.','Each activity reserves one resource. Double bookings will be blocked.','Capacity per hour scales with booking duration. Per booking stays fixed.','Choose one numeric minimum or maximum. The boundary itself passes.']
   const keys=groups[group].filter(k=>missing.includes(k)||(k==='mode'&&!claims.mode&&!asked('capacityBasis')))
   return {id:keys.includes('mode')?'capacityBasis':key,keys,title:titles[group],why:reasons[group],sources}
  }
  const i=warnings.findIndex((_,j)=>!asked('warning'+j))
  if(i>=0)return {id:'warning'+i,title:'How should this detail be handled?',sources:[warnings[i]],why:'Thread could not translate this sentence. A manual confirmation adds a required checkbox. Excluding it leaves it outside the simulation.',keys:[],unmapped:true}
  if(!asked('checks')&&(!v.checks.length||v.checks.length>6||v.checks.some(c=>!compiler.validLabel(c)||c.length>40)||new Set(v.checks.map(x=>x.toLowerCase())).size!==v.checks.length))
   return {id:'checks',title:'Does this '+v.item.toLowerCase()+' need a sign-off?',why:'Every confirmation becomes a required checkbox. Leave this blank if no confirmations are needed.',keys:[],checks:true}
  return null
 }
 function answer(session,input){
  const q=next(session)
  if(!q)throw Error('No outstanding questions.')
  const patch={},v=current(session)
  for(const k of q.keys){
   const raw=input[k],value=typeof fields[k][1]==='number'&&String(raw??'').trim()!==''?Number(raw):String(raw??'').trim()
   if(!valid(k,value))throw Error('Check '+fields[k][0].toLowerCase()+'. Use a short label or a whole number in the allowed range.')
   patch[k]=value
  }
  if(q.checks||q.unmapped){
   if(q.unmapped&&!['exclude','manual'].includes(input.action))throw Error('Choose how to handle this detail.')
   if(q.checks)patch.checks=String(input.checks||'').split('\n').map(s=>s.trim()).filter(Boolean)
   if(input.action==='manual')patch.checks=[...v.checks,String(input.label||'').trim()]
   if(patch.checks&&(patch.checks.length>6||patch.checks.some(c=>!compiler.validLabel(c)||c.length>40)||new Set(patch.checks.map(x=>x.toLowerCase())).size!==patch.checks.length))throw Error('Use up to six distinct short check names, one per line.')
  }
  const summary=q.unmapped?(input.action==='exclude'?'Excluded from simulation':'Manual check · '+patch.checks.at(-1)):Object.values(patch).map(x=>Array.isArray(x)?x.join(', ')||'No checks':x).join(' · ')
  const pick=q.options?.findIndex(o=>o[0]===patch[q.id])
  const probe=q.probe&&pick>=0?{...q.probe,expected:pick===0}:null
  session.steps.push({id:q.id,question:q.title,patch,summary,evidence:q.sources||[],probe})
 }
 function resolved(session){
  if(next(session))throw Error('Complete the interview before review.')
  const sources={...session.parsed.sources},warnings=[]
  for(const step of session.steps){
   for(const k of Object.keys(step.patch))sources[k]='Confirmed in interview · '+step.summary
   if(step.summary==='Excluded from simulation')warnings.push(...step.evidence)
  }
  return {values:current(session),sources,warnings,conflicts:[]}
 }
 function replay(session,model){
  const engine=typeof module==='undefined'?Operations:require('./operations')
  return session.steps.filter(step=>step.probe).map(({probe:p,question})=>{
   const state=engine.create(model)
   // A single, two-hour booking with the unrelated checks satisfied.
   const booking={...state.rows[0],amount:1,reading:state.limit}
   const comparable=p.kind==='capacity'?model.definition.unit===p.unit&&model.resource===p.resource:model.definition.metric===p.metric&&model.definition.measure===p.measure
   if(p.kind==='capacity')booking.amount=p.qty
   else booking.reading=p.reading
   const actual=engine.evaluate(state,state.limit,[booking])[0].issues.length===0
   return {question,booking,expected:p.expected,actual:comparable?actual:null,pass:comparable&&p.expected===actual}
  })
 }
 return {spec,create,current,next,answer,resolved,demo,replay}
})()
if(typeof module!=='undefined')module.exports=Interview
