let description=Compiler.examples[0][1]
function resetBuilder(){description=Compiler.examples[0][1]}
function builderView(){
 const choices=Compiler.examples.map(([name],i)=>`<button data-example="${i}">${name}</button>`).join('')
 main.innerHTML=`<section class="builder">
 <button class="link" id="backOps">← Workspaces</button>
 <div class="heading"><div><div class="label"><i></i> WORKSPACE GENERATOR &nbsp; / &nbsp; 01</div><h1>Describe your business</h1></div></div>
 <div class="grid">
 <section class="panel table"><label for="brief">How does the day run?</label>
 <textarea id="brief" spellcheck="false" maxlength="1600" placeholder="Describe a fictional company, its resources and one policy."></textarea>
 <div class="examples"><span>Try</span>${choices}<button id="empty">Clear</button></div>
 <p>Use fictional data only. This local parser recognises specific English phrases. You can fill missing fields during review.</p>
 <button class="primary" id="askBrief">Start guided onboarding →</button><button class="link" id="readBrief">Review business rules directly</button></section>
 <section class="panel table"><div class="mono">LIVE OUTLINE</div><div id="outline" aria-live="polite"></div><details><summary>Supported phrases</summary><p>Use short sentences. Start with “Name in City runs 3 ovens.” Add “We schedule bakes” and “Each oven holds 120 loaves” or a capacity per hour. Use “must be at least” or “must not exceed” with a whole number and unit. Add “Require” for each check.</p></details></section></div></section>`
 const brief=$('#brief')
 function update(){
  description=brief.value
  const {values:v,conflicts,warnings}=Compiler.extract(description)
  $('#outline').innerHTML=`<h2>${safe(v.company||'New business')}</h2>${line('Location',safe(v.location||'—'))}${line('Resource',safe([v.resource,v.count?'× '+v.count:''].filter(Boolean).join(' ')||'—'))}${line('Schedule',safe(v.item||'—'))}${line('Capacity',safe(v.capacity?v.capacity+' '+v.unit+(v.mode==='hour'?'/h':''):'—'))}${line('Rule',safe(v.metric?[v.metric,v.direction,v.limit,v.measure].join(' '):'—'))}${line('Confirmations',v.checks.length)}
  <p>${conflicts.length+warnings.length?'Some details need review.':'Check each value before generating a workspace.'}</p>`
  $('#askBrief').disabled=$('#readBrief').disabled=!description.trim()
 }
 brief.value=description;brief.oninput=update;update()
 all('[data-example]').forEach((b,i)=>b.onclick=()=>{brief.value=Compiler.examples[i][1];update()})
 $('#empty').onclick=()=>{brief.value='';update();brief.focus()}
 $('#askBrief').onclick=()=>launchInterview(description)
 $('#readBrief').onclick=()=>reviewDefinition()
 $('#backOps').onclick=()=>navigate('workspaces')
}
function reviewDefinition(session){
 const {values:v,sources,warnings,conflicts}=session?Interview.resolved(session):Compiler.extract(description)
 const spec=Interview.spec
 const field=([key,label,range,max])=>{
  const val=v[key]??''
  const control=typeof range==='object'?`<select name="${key}" required><option value="">Select…</option>${Object.entries(range).map(([k,name])=>`<option value="${safe(k)}" ${val===k?'selected':''}>${name}</option>`).join('')}</select>`:
  `<input name="${key}" required ${range!==undefined?'type="number" step="1" min="'+range+'" max="'+max+'"':'type="text" maxlength="'+(key==='company'?48:28)+'"'} value="${safe(val)}">`
  return `<label>${label}${control}</label>`
 }
 const messages=[...conflicts,...warnings.map(x=>'Unmapped · '+x)]
 main.innerHTML=`<section class="builder"><button class="link" id="editText">← Edit description</button>
 <div class="heading"><div><div class="label"><i></i> WORKSPACE GENERATOR &nbsp; / &nbsp; 02</div><h1>Review the rules</h1></div></div>
 <div class="grid"><form class="panel table" id="definition">
 ${messages.length?`<div class="notice"><b>Check these details</b>${messages.map(t=>'<p>'+safe(t)+'</p>').join('')}Only fields below will become rules. Correct or omit unmatched details explicitly.</div>`:''}
 <h3>Business and schedule</h3><div class="form-pair">${spec.slice(0,4).map(field).join('')}</div>
 <h3>Capacity</h3><div class="form-pair">${spec.slice(4,8).map(field).join('')}</div>
 <h3>Operating rule</h3><div class="form-pair">${spec.slice(8).map(field).join('')}</div>
 <label>Required checks · one per line, up to six<textarea name="checks" placeholder="Optional confirmation">${safe(v.checks.join('\n'))}</textarea></label>
 </form>
 <section class="panel table"><div class="mono">GENERATED PREVIEW</div><div id="plan" aria-live="polite"></div>${session?'<div id="replay"></div><button id="reviewAnswers" class="link">Review interview answers ↗</button>':''}
 <details><summary>Trace fields to source</summary>${(session?.documents||[]).map(f=>'<p>'+safe(f.text)+'<br><small>'+safe(f.source)+'</small></p>').join('')}<p>${safe(description)}</p>
 ${Object.entries(sources).map(([key,text])=>`<p><b>${safe(spec.find(f=>f[0]===key)?.[1]||key)}</b><br>${safe(text)}</p>`).join('')||'<p>No phrases matched. Use the review fields to supply all values.</p>'}
 </details>
 <p>Five synthetic jobs will test capacity, the threshold and required checks. Times use whole hours, 06:00–20:00. Refreshing clears the session.</p>
 <label class="accept"><input type="checkbox" id="accept"> I reviewed the fields and any omissions.</label>
 <button id="generate" class="primary" form="definition" disabled>Generate workspace →</button></section></div></section>`
 const form=$('#definition'),accept=$('#accept')
 function build(){
  const cfg={}
  for(const [key,,range] of spec){
   const el=form.elements.namedItem(key)
   cfg[key]=typeof range==='number'?el.valueAsNumber:el.value.trim()
  }
  cfg.checks=form.elements.namedItem('checks').value.split('\n').map(x=>x.trim()).filter(Boolean)
  const model=Compiler.compile(cfg,companies.length-ops.models.length+1)
  if(companies.some(c=>c.model.company.toLowerCase()===model.company.toLowerCase()))throw Error('Use a distinct business name for this session.')
  return model
 }
 function update(){
  $('#generate').disabled=true
  if(session)$('#replay').innerHTML=''
  try{
   const m=build(),s=ops.create(m),checks=ops.evaluate(s)
   $('#plan').innerHTML=`<h2>${m.board}</h2><p>${m.company} · ${m.resources.length} × ${m.resource}</p>${line('Capacity each',m.resources[0][2]+' '+m.unit)}${line(m.policy[0],m.policy[1]+' '+m.policy[2])}${line('Checks per job',m.guards.length+1)}
   <div class="preview-jobs">${checks.map((c,i)=>line(s.rows[i].name,badge(c.status))).join('')}</div>`
   if(session){
    const checks=Interview.replay(session,m)
    $('#replay').innerHTML=checks.length?'<h3>Interview tests</h3>'+checks.map(t=>'<p class="'+(t.pass?'green':'notice')+'">'+safe(t.question)+'<br>Answer · '+(t.expected?'Yes':'No')+' · '+(t.pass?'Passed':t.actual===null?'Units or context changed':'Rule disagrees')+'</p>').join(''):''
    if(checks.some(t=>!t.pass))return
   }
   $('#generate').disabled=!accept.checked
  }catch(e){$('#plan').innerHTML='<p class="notice">'+safe(e.message)+'</p>'}
 }
 form.oninput=()=>{accept.checked=false;update()}
 accept.onchange=update
 reflectScreen('generate')
 $('#editText').onclick=()=>navigate('generate')
 if(session)$('#reviewAnswers').onclick=()=>conversation(session)
 form.onsubmit=e=>{
  e.preventDefault();update()
  if($('#generate').disabled)return
  const m=build()
  if(session?.documents)m.documents=session.documents
  if(session)m.interview={answers:session.steps.map(({question,summary})=>({question,summary})),tests:Interview.replay(session,m)}
  companies.push({...ops.create(m),selected:m.prefix+'102'})
  sector=companies.length-1
  description=Compiler.examples[0][1]
  navigate('workspaces')
  $('#buildNew').focus()
 }
 update()
}
