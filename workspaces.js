const ops=Operations
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const hour=h=>String(h).padStart(2,'0')+':00'
const badge=status=>`<span class="state ${status==='Ready'?'ready':status==='Blocked'?'blocked':'done'}">${status}</span>`
let companies,sector,mapMode=true
function resetWorkspaces(){
 companies=ops.models.map(m=>({...ops.create(m),selected:m.seed.length>1?m.prefix+'102':m.prefix+'101'}))
 sector=0;mapMode=true
}
resetWorkspaces()
function workspaceGuide(){
 modal(`<div class="label">WORKSPACES &nbsp; / &nbsp; GUIDE</div><h2>One engine, three operations</h2>
 <p>Follow a line from a resource to a job and its status. Select any node to focus its connections. Drag the policy slider to preview changes. Apply change updates only this simulation. Choose Day plan for exact booking times.</p><p>Generate workspace opens a local English parser and review form. Use invented details. The five example jobs test the configured limits. No real operational data is required.</p><p>Select a business to generate its schedule, editor, checks and approval action from a definition. All records and limits are fictional. Nothing controls real equipment or dispatches.</p>
 <h3>Try a policy change</h3><p>In Construction, open Wind limit. Lower the example limit to 30 km/h. The preview identifies L104. Apply it, then inspect the blocked lift. Prior approvals that no longer pass are withdrawn.</p>
 <h3>Check another business</h3><p>In Logistics, inspect R103 and compare its pallets with the vehicle capacity. In Manufacturing, inspect B103 and compare planned units with the output available in its time slot.</p>
 <p>Use Saved versions to keep a local snapshot across refreshes. Unsaved changes remain in this tab only. Export a snapshot for a copy. Rule studio, Records, Verification and Discovery are a separate billing experiment.</p>`)
}
function showWorkspaces(){
 const s=companies[sector],m=s.model,checks=ops.evaluate(s)

 const res=row=>m.resources.find(x=>x[0]===row.resource)
 const [policy,,unit]=m.policy
 const ordered=s.rows.map((row,i)=>({row,check:checks[i]})).sort((a,b)=>a.row.start-b.row.start)
 const kinds=['Ready','Blocked',m.done]
 main.innerHTML=`
 <section class="ops">

 <div class="release-tools"><button id="ask">Ask Thread</button><button id="scenario">Simulate delay ↗</button><button id="versions">Saved versions</button><button class="link" id="tryInterview">Try guided onboarding →</button></div><div class="switchers">${companies.map(({model:t},i)=>`<button data-sector="${i}" aria-pressed="${sector===i}"><svg viewBox="0 0 32 32" width="31" height="31" aria-hidden="true"><path d="${t.icon}"/></svg><span><b>${t.title}</b><small>${t.company}</small></span></button>`).join('')}<button id="buildNew"><span aria-hidden="true">＋</span> Generate workspace</button></div>
 <div class="heading"><div><div class="label"><i></i> ${m.company} &nbsp; / &nbsp; ${m.location} &nbsp; · &nbsp; Synthetic</div><h1>${m.board}</h1></div>
 <div class="op-actions"><button id="policy">${policy} · ${s.limit} ${unit} ↗</button><button class="primary" id="addRow">+ Add ${m.item.toLowerCase()}</button></div></div>
 <div class="grid">
 <section class="panel agenda ${mapMode?'mapping':''}"><div class="views"><b id="netTitle">${mapMode?'Operations map':'Day plan'}</b><div class="seg"><button id="showMap" aria-pressed="${mapMode}">Map</button><button id="showSchedule" aria-pressed="${!mapMode}">Day plan</button></div></div>
 ${mapMode?MapView.markup(s):`<div class="top"><b>Day plan</b><div class="op-counts">${kinds.map(k=>`<span>${checks.filter(x=>x.status===k).length} ${k.toLowerCase()}</span>`).join('')}</div></div>
 <div class="lane ticks"><div class="mono">${m.resource} / ${m.item}</div><div class="times">${[6,8,10,12,14,16,18].map(h=>`<span>${hour(h).slice(0,2)}</span>`).join('')}</div></div>
 ${ordered.map(({row,check})=>`<button class="lane" title="${hour(row.start)} – ${hour(row.end)}" data-job="${row.id}" aria-pressed="${row.id===s.selected}"><span class="job"><small>${res(row)[1]} · ${row.id}</small><b>${safe(row.name)}</b><small class="mobile-time">${hour(row.start)} – ${hour(row.end)} · ${check.status}</small></span>
 <span class="track"><span class="slot ${check.status==='Ready'?'ready':check.status==='Blocked'?'blocked':'done'}" style="left:${(row.start-6)/14*100}%;width:${(row.end-row.start)/14*100}%">${row.end-row.start>=3?row.id:''}</span></span><span class="lane-state">${badge(check.status)}</span></button>`).join('')}
 `}
 <div class="below"><button class="link" id="blueprint">View definition ↗</button><button class="link" id="activity">Activity (${s.history.length})</button><button class="link" id="snapshot">Export ↓</button></div>
 </section>
 <section class="panel details"></section>
 </div><p class="opsNote">Simulation only · One day, local time · Policy v${s.version} · <button class="link" id="helpOps">How it works ↗</button></p></section>`
 $('#scenario').onclick=()=>navigate('simulate')
 $("#ask").onclick=()=>navigate('ask')
 $('#versions').onclick=versionLibrary
 $('#tryInterview').onclick=()=>navigate('interview')
 $('#buildNew').onclick=()=>navigate('generate')
 all('[data-sector]').forEach((b,i)=>b.onclick=()=>{sector=i;showWorkspaces()})
 $('#showMap').onclick=()=>{mapMode=true;showWorkspaces()}
 $('#showSchedule').onclick=()=>{mapMode=false;showWorkspaces()}
 function inspect(limit){
  const preview=limit!==s.limit,r=s.rows.find(x=>x.id===s.selected),v=ops.evaluate(s,limit).find(x=>x.id===s.selected)
  $('.details').innerHTML=`<div class="top"><b>${m.item} ${r.id}</b>${badge(v.status)}</div>
 <div class="detail-body">${preview?'<div class="trial-label">Preview only · Undo or apply to edit</div>':''}<h2>${safe(r.name)}</h2>
 ${line(m.resource,res(r)[1])}${line('Slot',hour(r.start)+' – '+hour(r.end))}${line('Capacity',res(r)[2]+' '+m.unit)}
 ${m.fields.map(([key,label,u])=>line(label,u?r[key]+' '+u:r[key]?'Yes':'No')).join('')}
 <div class="check-text" role="status">${v.issues.length?v.issues.map(t=>`<p class="notice">${t}</p>`).join(''):'<p class="green">✓ All '+(m.guards.length+1)+' checks passed.</p>'}</div>
 <div class="op-actions"><button id="editRow" ${preview?'disabled':''}>Edit</button><button class="primary" id="approve" ${!preview&&v.status==='Ready'?'':'disabled'}>${s.approved.includes(r.id)&&!v.issues.length?m.done+' ✓':m.action}</button></div></div>`
  $('#approve').onclick=()=>{if(!preview){ops.approve(s,r.id);showWorkspaces()}}
  $('#editRow').onclick=()=>{if(!preview)editJob(s,r)}
 }
 if(mapMode)MapView.attach(s,inspect)
 else inspect(s.limit)
 all('.lane[data-job]').forEach(b=>b.onclick=()=>{
  s.selected=b.dataset.job;showWorkspaces()
  if(window.matchMedia?.('(max-width:870px)').matches)$('.details').scrollIntoView({block:'start'})
  else $('[data-job="'+s.selected+'"]').focus({preventScroll:true})
 })
 $('#helpOps').onclick=workspaceGuide
 $('#addRow').onclick=()=>editJob(s)
 $('#policy').onclick=()=>editPolicy(s)
 $('#blueprint').onclick=()=>modal(`<div class="label">WORKSPACE DEFINITION</div><h2>${m.company}</h2><p>The renderer reads these fields, resources and checks to generate the schedule and form. Every definition also checks for overlapping bookings on the same resource.</p><pre>${safe(JSON.stringify({...m,seed:undefined,currentLimit:s.limit},null,2))}</pre>`)
 $('#activity').onclick=()=>modal(`<div class="label">SESSION ACTIVITY</div><h2>${m.company}</h2>${s.history.length?s.history.slice().reverse().map(x=>`<p><b>v${safe(x.version)} · ${safe(x.id||x.record?.id||policy)}</b> · ${safe(x.event)} ${x.changes?safe('from '+x.from+' to '+x.to+' '+unit):''}${x.removed?.length?'<br>Approval withdrawn · '+safe(x.removed.join(', ')):''}${x.at?'<br>'+safe(x.at):''}</p>`).join(''):'<p>No changes yet. Edit a record or change the policy to begin.</p>'}`)
 $('#snapshot').onclick=()=>download('thread-'+m.key+'.json',{simulation:true,workspace:s,checks})
}
function editPolicy(s){
 const m=s.model,[name,,unit,min,max]=m.policy
 modal(`<div class="label">POLICY CHANGE · V${s.version}</div><h2>${name}</h2><p>Preview the effect across ${s.rows.length} records. Example values only. Changes apply to ${m.company} alone.</p>
 <div class="spread"><label for="limit">Current · ${s.limit} ${unit}</label><b id="newLimit"></b></div>
 <input type="range" min="${min}" max="${max}" value="${s.limit}" id="limit">
 <div id="impact" aria-live="polite"></div><button id="applyPolicy" class="primary">Apply policy</button>`)
 const slider=$('#limit')
 function update(){
  const limit=Number(slider.value),changes=ops.impact(s,limit)
  slider.style.setProperty('--pos',(limit-min)*100/(max-min)+'%')
  $('#newLimit').textContent=limit+' '+unit
  $('#impact').innerHTML=`<h3>${changes.length} status changes</h3>`+changes.map(x=>line(x.id,x.from+' → '+x.to)).join('')+'<p>Newly blocked work loses its approval. Clearing a block still requires a person to approve.</p>'
  const blocked=ops.conflicts(s,limit)
  if(blocked.length)$('#impact').innerHTML+=blocked.map(t=>'<p class="notice">Conflicts with the interview · '+safe(t.question)+' Answer: '+(t.expected?'Yes':'No')+'</p>').join('')
  $('#applyPolicy').disabled=limit===s.limit||blocked.length>0
 }
 slider.oninput=update;update()
 $('#applyPolicy').onclick=()=>{ops.revise(s,Number(slider.value));dialog.close();showWorkspaces()}
}
function editJob(s,row){
 const m=s.model,r=row||{name:'',resource:m.resources[0][0],start:6,end:7}
 const numeric=(key,label,min,max)=>`<label>${label}<input type="number" name="${key}" required step="1" min="${min}" max="${max}" value="${r[key]??''}"></label>`
 modal(`<div class="label">${m.company}</div><h2>${row?'Edit '+row.id:'New '+m.item.toLowerCase()}</h2>
 <form id="jobForm"><label>${m.item} name<input name="name" type="text" maxlength="55" required value="${safe(r.name)}" placeholder="Fictional example"></label>
 <label>${m.resource}<select name="resource">${m.resources.map(([key,name,cap])=>`<option value="${key}" ${key===r.resource?'selected':''}>${name} · ${cap} ${m.unit}</option>`).join('')}</select></label>
 <div class="pair">${numeric('start','Start hour',6,19)}${numeric('end','End hour',7,20)}</div>
 ${m.fields.map(([key,label,u,min,max])=>u?numeric(key,label+' ('+u+')',min,max):`<label><input type="checkbox" name="${key}" ${r[key]?'checked':''}> ${label}</label>`).join('')}
 <p id="opError" role="alert"></p><p>Saving rechecks all bookings. Edited work and any newly blocked bookings lose prior approval.</p><button class="primary">Save and check →</button></form>`)
 const form=$('#jobForm')
 form.onsubmit=e=>{
  e.preventDefault()
  const get=key=>form.elements.namedItem(key)
  const data={name:get('name').value.trim(),resource:get('resource').value,start:get('start').valueAsNumber,end:get('end').valueAsNumber}
  for(const [key,,unit] of m.fields)data[key]=unit?get(key).valueAsNumber:get(key).checked
  try{s.selected=ops.save(s,data,row?.id)}catch(error){$('#opError').textContent=error.message;return}
  dialog.close();showWorkspaces()
 }
}
