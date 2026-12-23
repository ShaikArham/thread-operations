// Local, deterministic extraction. Only reviewed values reach the interpreter.
const Compiler=(()=>{
 const examples=[
  ['Bakery','Harbour Bakehouse in Cork runs 3 ovens. We schedule bakes. Each oven holds 120 loaves. Oven temperature must be at least 180 °C. Require allergen check. Require recipe sign-off.'],
  ['Fitness','Canal Studio in Dublin has two rooms, each with a capacity of 24 people. We book classes. Session duration must not exceed 90 minutes. Require coach confirmation.'],
  ['Print shop','Corrib Print in Galway operates 4 presses. We plan print jobs. Each press handles 500 sheets per hour. Ink coverage must be at most 85 %. Require proof approval.']
 ]
 const counts=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve']
 const count=x=>/^\d+$/.test(x)?+x:counts.indexOf(x.toLowerCase())
 const capital=s=>s?s[0].toUpperCase()+s.slice(1):''
 function singular(s){
  if(/(ches|shes|sses|xes|zes|buses)$/i.test(s))return s.slice(0,-2)
  if(/ies$/i.test(s))return s.slice(0,-3)+'y'
  return s.replace(/(?<![su])s$/i,'')
 }
 // Keep labels text-only throughout all existing template renderers.
 const validLabel=s=>typeof s==='string'&&/^[\p{L}\p{N}°%][\p{L}\p{M}\p{N}°% &'’()_+/-]*$/u.test(s)
 const labels={company:'Business',location:'Location',resource:'Resource',item:'Activity',unit:'Capacity unit',metric:'Measurement',measure:'Measurement unit'}
 function extract(text){
  const values={checks:[],mode:'slot'},sources={},warnings=[],conflicts=[],claims={}
  function set(key,value,source){
   const list=claims[key]??=[]
   if(!list.some(c=>String(c.value).toLowerCase()===String(value).toLowerCase()))list.push({value,source})
   if(sources[key]&&String(values[key]).toLowerCase()!==String(value).toLowerCase()){
    conflicts.push((labels[key]||key)+' has conflicting values: '+values[key]+' / '+value)
    values[key]=''
   }else if(!sources[key]){values[key]=value;sources[key]=source}
  }
  function parsePart(part,source){
   let match
   const setHere=(key,value)=>set(key,value,source)
   if((match=part.match(/^(.+?) (?:and|,) (?:we )?(schedule|book|plan|organise|organize|process)(?:es|s)? (.+)$/i))){
    parsePart(match[1],source)
    parsePart(match[2]+' '+match[3],source)
    return
   }
   if((match=part.match(/^(.+?) in (.+?) with (\w+ .+)$/i))&&count(match[3].split(' ')[0])>0){
    parsePart(match[1]+' in '+match[2],source)
    parsePart(match[3],source)
    return
   }
   if((match=part.match(/^(?:(?:we are|we run|our company is) )?(.+?) in (.+?)(?:,? (?:runs?|has|have|operates?|uses?) (.+))?$/i))&&!/^(we (?:schedule|plan|book)|each |require )/i.test(part)){
    setHere('company',match[1]);setHere('location',match[2])
    if(match[3])parsePart(match[3],source)
    return
   }
   if((match=part.match(/^(?:we |i )?(?:schedule|manage|plan|book|organise|organize|process) (.+)$/i))){
    setHere('item',capital(singular(match[1])));return
   }
   if((match=part.match(/^(?:each [\p{L} -]+? (?:holds|handles|fits|seats|can hold|can handle|can bake|can carry|can seat|can process|has a capacity of)|each with (?:a capacity of |up to )?|capacity(?: of)?)\s*(\d+) (.+?)( per hour| an hour|\/h)?$/iu))){
    setHere('capacity',+match[1]);setHere('unit',match[2]);setHere('mode',match[3]?'hour':'slot');return
   }
   if((match=part.match(/^(?:we )?(?:require|requires|need|must have) (.+)$/i))||
     (match=part.match(/^(.+?) (?:is required|must be confirmed)$/i))){
    for(const word of match[1].split(/ and /i)){
     const check=capital(word.trim())
     if(!values.checks.includes(check)){values.checks.push(check);sources['check'+values.checks.length]=source}
    }
    return
   }
   const prefix=part.match(/^(minimum|maximum) (.+?)(?: is| of)? (-?\d+)\s*([^\d]+)$/i)
   if((match=part.match(/^(.+?) (must not exceed|cannot exceed|must be at most|must be at least|must be no more than|at least|at most|<=|>=|≤|≥)\s*(-?\d+)\s*([^\d]+)$/i))||
     (match=prefix&&[part,prefix[2],prefix[1],prefix[3],prefix[4]])){
    setHere('metric',capital(match[1]));setHere('direction',/least|minimum|>=|≥/i.test(match[2])?'>=':'<=')
    setHere('limit',+match[3]);setHere('measure',match[4].trim());return
   }
   if((match=part.match(/^(?:(?:we|i) )?(?:(?:run|operate|have|use) )?(\w+) ([\p{L} -]+?)(?:,? (each with .+))?$/iu))&&count(match[1])>=0){
    setHere('count',count(match[1]));setHere('resource',capital(singular(match[2])))
    if(match[3])parsePart(match[3],source)
    return
   }
   warnings.push(part)
  }
  for(const sentence of text.split(/[;\n!?]+|\.(?!\d)/).map(x=>x.trim()).filter(Boolean)){
   if(/\d\.\d/.test(sentence))warnings.push(sentence)
   else parsePart(sentence,sentence)
  }
  return {values,sources,warnings,conflicts,claims}
 }
 function compile(input,index=1){
  const cfg={...input}
  for(const [key,label] of Object.entries(labels)){
   const value=cfg[key]?.trim()
   if(!validLabel(value)||value.length>(key==='company'?48:28))throw Error('Check '+label+'. Use a short label with letters or numbers.')
   cfg[key]=value
  }
  for(const [key,low,high] of [['count',1,30],['capacity',1,100000],['limit',-9999,9999]]){
   if(!Number.isInteger(cfg[key])||cfg[key]<low||cfg[key]>high)throw Error('Enter a whole number for '+key+' between '+low+' and '+high+'.')
  }
  if(!['slot','hour'].includes(cfg.mode)||!['<=','>='].includes(cfg.direction))throw Error('Choose a capacity basis and a comparison.')
  if(!Array.isArray(cfg.checks)||cfg.checks.length>6||cfg.checks.some(c=>!validLabel(c)||c.length>40)||new Set(cfg.checks.map(c=>c.toLowerCase())).size!==cfg.checks.length)throw Error('Use up to six unique checks, each up to 40 characters.')
  const {company,location,resource,count,item,capacity,unit,metric,measure,limit,direction,mode,checks}=cfg
  const hourly=mode==='hour',maximum=direction==='<=',delta=maximum?1:-1
  const prefix='W'+index+'-',key='custom-'+index
  const resources=Array.from({length:count},(_,i)=>['A'+(i+1),resource+' '+String(i+1).padStart(2,'0'),capacity])
  const fields=[['amount','Quantity',unit,1,2000000],['reading',metric,measure,-100000,100000],...checks.map((c,i)=>['confirm'+i,c])]
  const guards=[['amount','<=',hourly?'throughput':'capacity','Above available capacity'],['reading',direction,'limit',metric+(maximum?' above maximum':' below minimum')],...checks.map((c,i)=>['confirm'+i,'yes',true,'Required · '+c])]
  const span=Math.max(10,Math.ceil(Math.abs(limit)*0.25))
  const policy=[(maximum?'Max ':'Min ')+metric,limit,measure,limit-span,limit+span]
  // Deliberately include a boundary, a failed rule and a capacity exception.
  const seed=Array.from({length:5},(_,i)=>{
   const start=7+i*2,available=capacity*(hourly?2:1)
   return [item+' '+(i+1),resources[i%count][0],start,start+2,i===2?available+1:Math.max(1,Math.floor(available*0.8)),limit+(i===1?delta:i===0?0:-delta),...checks.map((c,j)=>i!==3||j!==0)]
  })
  return {key,title:item,company,location,board:item+' schedule',item,prefix,resource,action:'Approve '+item.toLowerCase(),done:'Approved',icon:'M4 5h24v23H4ZM4 12h24M12 12v16m6-8 3 3 5-6',resources,unit:unit+(hourly?'/h':''),fields,policy,guards,seed,definition:cfg}
 }
 return {examples,extract,compile,validLabel}
})()
if(typeof module!=='undefined')module.exports=Compiler
