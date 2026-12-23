// The same interpreter runs all definitions. Each model owns its resource
// catalogue, fields, predicates and seed rows. No executable expressions in data.
const Operations=(()=>{
 const models=[
  {
   key:'construction',title:'Construction',company:'Liffey Site Works',location:'Dublin',board:'Lift schedule',item:'Lift',prefix:'L',resource:'Crane',action:'Approve lift',done:'Approved',icon:'M3 28h10M8 28V5l4-3v26M2 9h27L12 3 2 9Zm22 0v9q4 4 0 5t-1-3',
   resources:[['C1','Mobile 35',35],['C2','Crawler 60',60],['C3','Mobile 20',20]],unit:'t',
   fields:[['weight','Load','t',1,100],['wind','Wind','km/h',0,160],['plan','Lift plan signed']],
   policy:['Wind limit',35,'km/h',5,60],
   guards:[['weight','<=','capacity','Load exceeds crane rating'],['wind','<=','limit','Wind exceeds site limit'],['plan','yes',true,'Lift plan requires sign-off']],
   seed:[['Swords · bridge beams','C1',7,10,28,21,true],['Lucan · roof trusses','C2',8,12,42,38,true],['Tallaght · site cabins','C3',10,13,16,24,false],['Swords · precast stairs','C1',13,17,30,31,true],['Naas · steel frame','C2',14,18,53,18,true]]
  },
  {
   key:'logistics',title:'Logistics',company:'Barrow Cold Freight',location:'Kildare',board:'Dispatch schedule',item:'Route',prefix:'R',resource:'Vehicle',action:'Release route',done:'Released',icon:'M2 7h17v16H9m-6 0H2V7m17 6h6l5 6v4h-3m-6 0h-2M6 20a3 3 0 1 0 .1 0m18 0a3 3 0 1 0 .1 0',
   resources:[['V1','Reefer 01',18],['V2','Reefer 02',12],['V3','City van 03',6]],unit:'pallets',
   fields:[['pallets','Pallet count','pallets',1,60],['temp','Cargo temperature','°C',-30,40],['seal','Seal checked']],
   policy:['Maximum temperature',5,'°C',0,10],
   guards:[['pallets','<=','capacity','Pallets exceed vehicle capacity'],['temp','<=','limit','Cargo above temperature limit'],['temp','>=',0,'Below chilled range'],['seal','yes',true,'Seal check missing']],
   seed:[['Naas → Portlaoise','V1',6,10,16,3,true],['Newbridge → Athlone','V2',7,12,10,7,true],['Kildare → Celbridge','V3',9,11,8,2,true],['Naas → Dublin Port','V1',12,16,14,5,true],['Leixlip → Maynooth','V2',14,17,9,1,true]]
  },
  {
   key:'manufacturing',title:'Manufacturing',company:'Shannon Metalworks',location:'Limerick',board:'Production schedule',item:'Batch',prefix:'B',resource:'Machine',action:'Start batch',done:'Started',icon:'M2 28V13l9-5v7l9-6v7h3V4h5l2 24H2ZM7 21h2m5 0h2m5 0h2',
   resources:[['M1','Press 01',60],['M2','Press 02',85],['M3','Press 03',40]],unit:'units/h',
   fields:[['quantity','Batch size','units',1,9999],['rejects','Failed samples per 100','%',0,100],['tool','Tooling inspected']],
   policy:['Maximum sample failures',3,'%',0,15],
   guards:[['quantity','<=','throughput','Batch exceeds output for this slot'],['rejects','<=','limit','Sample failure rate too high'],['tool','yes',true,'Tooling inspection missing']],
   seed:[['Mounting plates','M1',6,9,165,1,true],['Steel housings','M2',8,12,280,4,true],['Control panels','M3',9,12,150,1,true],['Cable brackets','M1',12,16,220,3,true],['Hinge blanks','M2',14,18,310,2,true]]
  }
 ]
 function create(model){
  const rows=model.seed.map(([name,resource,start,end,...values],i)=>({
   id:model.prefix+(101+i),name,resource,start,end,
   ...Object.fromEntries(model.fields.map(([key],j)=>[key,values[j]]))
  }))
  return {model,rows,limit:model.policy[1],history:[],approved:[],version:1}
 }
 function validate(m,r){
  const whole=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
  if(typeof r.name!=='string'||!r.name.trim()||r.name.length>55)throw Error('Use a name of 1–55 characters.')
  if(!m.resources.some(a=>a[0]===r.resource))throw Error('Select a listed resource.')
  if(!whole(r.start,6,19)||!whole(r.end,r.start+1,20))throw Error('Choose a start and later end between 06:00 and 20:00.')
  for(const [key,label,unit,min,max] of m.fields){
   if(unit?!whole(r[key],min,max):typeof r[key]!=='boolean')throw Error('Check '+label+'.')
  }
 }
 function evaluate(state,limit=state.limit,rows=state.rows){
  const m=state.model
  if(!Number.isInteger(limit)||limit<m.policy[3]||limit>m.policy[4])throw Error('Limit outside the example range.')
  return rows.map(r=>{
   validate(m,r)
   const capacity=m.resources.find(a=>a[0]===r.resource)[2]
   const context={capacity,limit,throughput:capacity*(r.end-r.start)}
   const issues=[]
   for(const [key,op,ref,msg] of m.guards){
    const target=typeof ref==='string'?context[ref]:ref
    const ok=op==='yes'?r[key]===true:op==='<='?r[key]<=target:op==='>='&&r[key]>=target
    if(!ok)issues.push(msg+(op==='yes'?'':' ('+r[key]+' vs '+target+')'))
   }
   for(const other of rows){
    if(other.id!==r.id&&other.resource===r.resource&&r.start<other.end&&other.start<r.end)issues.push('Overlaps '+other.id+' on '+r.resource)
   }
   const approved=state.approved.includes(r.id)&&!issues.length
   return {id:r.id,issues,status:issues.length?'Blocked':approved?m.done:'Ready'}
  })
 }
 function impact(s,limit){
  const before=evaluate(s),after=evaluate(s,limit)
  return after.flatMap((v,i)=>before[i].status===v.status?[]:[{id:v.id,from:before[i].status,to:v.status}])
 }
 function save(s,data,id){
  const m=s.model
  if(id&&!s.rows.some(r=>r.id===id))throw Error('Unknown record.')
  const record={...data,id:id||m.prefix+(101+s.rows.length)}
  validate(m,record)
  const rows=id?s.rows.map(r=>r.id===id?record:r):s.rows.concat(record)
  const states=evaluate(s,s.limit,rows)
  const removed=s.approved.filter(key=>key===id||states.find(x=>x.id===key).issues.length)
  s.approved=s.approved.filter(key=>!removed.includes(key))
  s.rows=rows
  s.history.push({at:new Date().toISOString(),event:id?'edited':'created',record,removed,version:s.version})
  return record.id
 }
 function approve(s,id){
  const result=evaluate(s).find(x=>x.id===id)
  if(result?.status!=='Ready')throw Error('Only ready records can be approved.')
  s.approved.push(id)
  s.history.push({at:new Date().toISOString(),event:s.model.done,id,version:s.version})
 }
 function conflicts(s,limit){
  return (s.model.interview?.tests||[]).filter(t=>{
   const passed=evaluate(s,limit,[t.booking])[0].issues.length===0
   return passed!==t.expected
  })
 }
 function revise(s,limit){
  if(conflicts(s,limit).length)throw Error('Policy contradicts a confirmed interview example.')
  const changes=impact(s,limit)
  if(limit===s.limit)return
  const removed=s.approved.filter(id=>changes.some(x=>x.id===id))
  s.approved=s.approved.filter(id=>!removed.includes(id))
  s.history.push({at:new Date().toISOString(),event:'limit changed',from:s.limit,to:limit,changes,removed,version:++s.version})
  s.limit=limit
 }
 return {models,create,evaluate,impact,save,approve,revise,conflicts}
})()
if(typeof module!=='undefined')module.exports=Operations
