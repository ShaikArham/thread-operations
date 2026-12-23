// One smoothed unigram model per intent. No weights or prompts leave the browser.
const Ask=(()=>{
 const examples={
  ready:'ready available cleared which jobs can run ready today ready open proceed',
  blocked:'blocked held stopped which jobs cannot run blocked today problems blocked issues',
  approved:'approved released completed authorised already approved',
  limit:'limit threshold policy change what if limit lowered raised wind temperature max maximum',
  delay:'delay late cost cash flow forecast recovery money delay costs price hours',
  docs:'documents invoices inbox files conflicts drafts matching matched deliveries statements records',
  status:'why status explain reason about details show what happened'
 }
 const words=s=>s.toLowerCase().match(/[a-z]+/g)||[]
 const models=Object.entries(examples).map(([intent,line])=>[intent,words(line)])
 const vocabulary=new Set(models.flatMap(([,w])=>w))
 function classify(q){
  const tokens=words(q).filter(w=>vocabulary.has(w)&&!['which','today','jobs','what','can','run','if','show'].includes(w))
  if(!tokens.length)return null
  const scores=models.map(([key,w])=>[key,tokens.reduce((sum,t)=>sum+Math.log((w.filter(x=>x===t).length+.25)/(w.length+.25*vocabulary.size)),0)]).sort((a,b)=>b[1]-a[1])
  return scores[0][1]-scores[1][1]>.22?scores[0][0]:null
 }
 function answer(s,q,context){
  const checks=ops.evaluate(s),m=s.model
  const ids=q.toUpperCase().match(/\b[A-Z]+\d+\b/g)||[]
  if(/\b(approve|release|delete|pay|send|reserve|book|edit|apply|remove|cancel|save)\b/i.test(q))return 'Read only. Use the workspace controls to review an action.'
  if(ids.length>1)return 'Ask about one job at a time.'
  const id=ids[0]||context.id
  const row=s.rows.find(r=>r.id===id)
  if(ids.length&&!row)return 'Unknown job in this workspace. Try '+s.rows[0].id+'.'
  if(ids.length)context.id=id
  const negative=q.match(/\b(?:not|aren't|isn't)\s+(blocked|ready|approved)\b/i)
  if(negative&&!ids.length){
   const omit={blocked:'Blocked',ready:'Ready',approved:m.done}[negative[1].toLowerCase()]
   const matches=checks.filter(c=>c.status!==omit)
   return matches.length+' of '+checks.length+' · '+matches.map(c=>c.id+' '+c.status).join(', ')
  }
  if(/\b(not|except|excluding|without|never)\b/i.test(q))return 'Please ask about one positive condition.'
  const type=classify(q)
  if(type==='docs')return Inbox.digest()
  if(type==='delay'){
   const job=row||s.rows.find(r=>!checks.find(c=>c.id===r.id).issues.length)||s.rows[0]
   const duration=q.toLowerCase().replace(/\b[a-z]+\d+\b/g,'').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)\b/g,w=>String('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen'.split(' ').indexOf(w)))
   const hours=duration.match(/(-?\d+(?:\.\d+)?)\s*(?:h|hrs?|hours?)\b/)
   if(!hours||duration.match(/\d+/g)?.length!==1||/min|day|half|quarter|second|fraction|[.,]\d/.test(duration))return 'Specify one delay in whole hours, for example 2 hours. Partial hours are unsupported.'
   const delay=Number(hours[1])
   if(!Number.isInteger(delay)||delay<0||delay>14)return 'Choose a whole number of hours from 0 to 14.'
   const f=Scenario.forecast(s,job.id,{...Scenario.defaults,delay})
   context.id=job.id
   return job.id+' · '+delay+'h delay. Estimated cash reduction by day 7 is '+euro((f.base.closing-f.delayed.closing)*100)+'. Simulation defaults, €120 per late hour, €1,500 per eligible job. Open Simulate delay to adjust.'
  }
  if(type==='limit'&&ids.length)return 'For a single job, use Edit in Workspaces. To preview a company policy ask about the limit without a job ID.'
  if(type==='limit'){
   const [label,,unit,min,max]=m.policy
   const n=q.replace(/\b[A-Z]+\d+\b/gi,'').match(/-?\d+(?:\.\d+)?/g)
   const current=label+' · '+s.limit+' '+unit+'. '
   if(!n)return current
   const v=Number(n[0])
   if(n.length!==1||!Number.isInteger(v)||v<min||v>max)return current+'Try one integer from '+min+' to '+max+'.'
   const diff=ops.impact(s,v)
   return current+'At '+v+' '+unit+' — '+(diff.map(x=>x.id+' '+x.from+' → '+x.to).join(', ')||'no status changes')+(ops.conflicts(s,v).length?'. Conflicts with an interview answer.':'')+' Preview only.'
  }
  if(ids.length||type==='status'&&row){
   const c=checks.find(c=>c.id===id)
   return id+' · '+row.name+' · '+c.status+'. '+(c.issues.join('. ')||'All current checks pass.')+' '+m.fields.map(([k,label,unit])=>label+' '+row[k]+' '+(unit||'')).join(' · ')
  }
  if(['blocked','ready','approved'].includes(type)){
   const status={blocked:'Blocked',ready:'Ready',approved:m.done}[type]
   const list=checks.filter(x=>x.status===status)
   return status+' · '+list.length+' of '+checks.length+'. '+list.map(x=>x.id+(x.issues.length?' — '+x.issues.join(', '):'')).join(' · ')
  }
  return 'I can explain a job ID, list ready or blocked jobs, preview a limit, estimate delays or summarise the document inbox.'
 }
 return {answer,classify}
})()
if(typeof module!=='undefined')module.exports=Ask

function askView(s=companies[sector]){
 const context={}
 main.innerHTML='<section class="chat"><button class="link" id="exitAsk">← Workspaces</button><div class="label">READ ONLY · '+safe(s.model.company)+'</div><h1>Ask Thread</h1><p>A small local word model selects a question type. Answers come from workspace rules and records. This panel forgets the conversation when you leave.</p><div role="log" id="messages"></div><div class="release-tools" id="suggestions"></div><form><input class="fieldbox" aria-label="Question" placeholder="Ask about a job…" maxlength="240" required><button class="primary">Ask ↑</button></form></section>'
 $('#exitAsk').onclick=()=>navigate('workspaces')
 const input=$('.chat input')
 function submit(q){
  const el=document.createElement('article')
  el.innerHTML='<strong>'+safe(q)+'</strong><p>'+safe(Ask.answer(s,q,context))+'</p>'
  $('#messages').append(el);input.value='';input.focus();input.scrollIntoView({block:'nearest'})
 }
 $('.chat form').onsubmit=e=>{e.preventDefault();submit(input.value)}
 for(const q of ['Which jobs are blocked?','Explain '+s.rows[1% s.rows.length].id,'What is the limit?','Delay '+s.rows[0].id+' by 5 hours','Check invoices']){
  const b=document.createElement('button');b.textContent=q;b.onclick=()=>submit(q);$('#suggestions').append(b)
 }
}
