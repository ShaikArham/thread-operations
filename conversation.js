function launchInterview(text){
 description=text
 conversation(Interview.create(text))
}
function conversation(session){
 const q=Interview.next(session),v=Interview.current(session),steps=session.steps
 const esc=safe
 const field=k=>{
  const [,name,range,max]=Interview.spec.find(f=>f[0]===k)
  const numeric=typeof range==='number'
  const control=typeof range==='object'?`<select name="${k}" required><option value="">Select…</option>${Object.entries(range).map(([id,label])=>`<option value="${esc(id)}">${label}</option>`).join('')}</select>`:
   `<input name="${k}" type="${numeric?'number':'text'}" required ${numeric?'step="1" min="'+range+'" max="'+max+'"':'maxlength="'+(k==='company'?48:28)+'"'}>`
  return `<label>${name}${control}</label>`
 }
 const list=steps.map((s,i)=>`<div class="answered"><p>${esc(s.question)}</p><button class="link" data-rewind="${i}">${esc(s.summary)} · Edit ↶</button></div>`).join('')
 const body=!q?`<h2>Ready to review</h2><p>${steps.length?'Your answers are included in the draft.':'The description already covers the supported fields.'} Check the rules before creating a workspace.</p><button class="primary" id="finishInterview">Review rules and tests →</button>`:
 `<h2 id="question">${esc(q.title)}</h2><p>${esc(q.why)}</p>
 ${q.sources?.map(s=>'<blockquote>'+esc(s)+(session.documents||[]).filter(f=>f.text.includes(s)).map(f=>'<small>'+esc(f.source)+'</small>').join('')+'</blockquote>').join('')||''}
 <form id="respond" aria-labelledby="question">
 ${q.options?q.options.map(([value,title,sub],i)=>`<button type="button" class="answer-choice" data-answer="${i}"><strong>${esc(title)}</strong><small>${esc(sub)}</small></button>`).join(''):''}
 ${q.options?'<button type="button" class="link" id="customAnswer">Enter another value</button>':''}
 <div id="otherFields" ${q.options?'hidden':''}>
 ${q.keys.map(field).join('')}
 ${q.checks?'<label>Required checks · one per line<textarea name="checks">'+esc(v.checks.join('\n'))+'</textarea></label>':''}
 ${q.unmapped?'<label>Confirmation name<input name="label" placeholder="e.g. Manager sign-off" maxlength="40" required></label><button class="link" type="button" id="exclude">Exclude this detail from the simulation</button>':''}
 <button class="primary">${q.unmapped?'Add manual check':'Save answer'} →</button></div>
 <p id="replyError" role="alert"></p></form>`
 main.innerHTML=`<section class="builder interview"><button id="reviseBrief" class="link">← Edit description</button>
 <div class="heading"><div><div class="label"><i></i> GUIDED ONBOARDING &nbsp; / &nbsp; SYNTHETIC DEMO</div><h1>${esc(v.company||'New business')}</h1></div><button id="newInterview">Use my own example</button></div>
 <div class="grid"><section class="panel table ask">
 <div class="mono">${q?'Question '+String(steps.length+1).padStart(2,'0'):'Interview summary'}</div>${body}
 ${steps.length?'<h3>Previous answers</h3>'+list+'<p>Editing an answer reopens the questions that follow it.</p>':''}</section>
 <section class="panel table outline"><div class="mono">Working definition</div><h2>${esc(v.item||'Activity')} schedule</h2>
 ${line('Resources',esc((v.count||'?')+' × '+(v.resource||'Pending')))}
 ${line('Capacity',esc([v.capacity||'?',v.unit||'',v.mode==='hour'?'per hour':v.mode==='slot'&&v.capacity?'per booking':'· basis pending'].join(' ')))}
 ${line('Two-hour capacity',v.capacity&&v.mode?esc((v.capacity*(v.mode==='hour'?2:1))+' '+(v.unit||'')):'Pending')}
 ${line(esc(v.metric||'Operating rule'),v.direction&&Number.isInteger(v.limit)?esc([v.direction,v.limit,v.measure].join(' ')):'Pending')}
 ${line('Checks',esc(v.checks.join(', ')||'None listed'))}
 <h3>Source description</h3><p>${esc(session.text)}</p>
 <p>Questions are generated locally from missing or inconsistent fields. Use fictional information. No external AI service.</p>
 </section></div></section>`
 reflectScreen('interview')
 $('#reviseBrief').onclick=()=>navigate('generate')
 $('#newInterview').onclick=()=>{description='';navigate('generate');$('#brief').focus()}
 all('[data-rewind]').forEach((b,i)=>b.onclick=()=>{session.steps.splice(i);conversation(session)})
 if(!q){$('#finishInterview').onclick=()=>reviewDefinition(session);return}
 function submit(patch){
  try{Interview.answer(session,patch)}catch(e){$('#replyError').textContent=e.message;return}
  conversation(session)
  $('.ask').scrollIntoView({block:'nearest'})
 }
 all('[data-answer]').forEach((b,i)=>b.onclick=()=>submit({[q.id]:q.options[i][0]}))
 if(q.options)$('#customAnswer').onclick=()=>{$('#otherFields').hidden=false;$('#otherFields').querySelector('input,select').focus()}
 if(q.unmapped)$('#exclude').onclick=()=>submit({action:'exclude'})
 $('#respond').onsubmit=e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target))
  submit(q.unmapped?{...data,action:'manual'}:data)
 }
}
