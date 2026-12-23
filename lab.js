function lab(s=companies[sector]){
 const cash=n=>euro(n*100)
 const first=s.rows.find(r=>!ops.evaluate(s).find(c=>c.id===r.id).issues.length)||s.rows[0]
 const fields=[['delay','Delay (hours)',14],['recover','Hours recovered',14],['fee','Recovery fee (€)',100000],['limit','Agent budget (€)',100000],['price','Receipt per job (€)',100000],['cost','Cost per late hour (€)',10000],['opening','Starting cash (€)',10000000],['lag','Payment lag (days)',90]]
 const field=([k,label,max])=>`<label>${label}<input class="fieldbox" required type="number" name="${k}" min="0" max="${max}" step="1" value="${Scenario.defaults[k]}"></label>`
 main.innerHTML=`<section class="builder lab"><button class="link" id="exitLab">← Workspaces</button>
 <div class="heading"><div><div class="label">SIMULATION · ${s.model.company}</div><h1>What if a job runs late?</h1></div><button id="exportLab">Export forecast ↓</button></div>
 <div class="grid"><section class="panel table" id="results"></section>
 <section class="panel table"><div class="mono">Editable assumptions</div>
 <form id="assumptions"><label>Delayed job<select class="fieldbox" name="job">${s.rows.map(r=>`<option value="${r.id}" ${r.id===first.id?'selected':''}>${r.id} · ${safe(r.name)}</option>`).join('')}</select></label>
 <div class="form-pair">${fields.slice(0,4).map(field).join('')}</div>
 <label>Simulated agent authority<select name="role" class="fieldbox"><option value="reserve">Reserve within budget</option><option value="view">Read only</option></select></label>
 <details open><summary>Cash assumptions</summary><div class="form-pair">${fields.slice(4).map(field).join('')}</div></details></form>
 <p>One fictional day. Each resource operates in planned order. Blocked slots stay reserved but earn nothing. Eligible work ending after 20:00 earns nothing. Other eligible jobs collect after the payment lag. Delay costs and the recovery fee are paid today.</p>
 <p>Cash estimates are independent scenarios. Earlier simulated reservations count towards authority only. Nothing moves on the actual schedule. No payment or external request is made.</p></section></div></section>`
 $('#exitLab').onclick=()=>navigate('workspaces')
 const form=$('#assumptions')
 form.onsubmit=e=>e.preventDefault()
 function update(message=''){
  const p=Object.fromEntries(new FormData(form)),id=p.job;delete p.job
  for(const [k] of fields)p[k]=form.elements.namedItem(k).valueAsNumber
  let f,proposal
  try{f=Scenario.forecast(s,id,p);proposal=Scenario.propose(s,id,p)}catch(e){$('#results').textContent=e.message;$('#exportLab').disabled=true;return}
  const {base,delayed,mitigated,benefit}=f
  const fmt=t=>t>=24?'Next day '+hour(t-24):hour(t)
  $('#results').innerHTML=`<div class="mono">Closing cash · day ${p.lag}</div><div class="forecasts">${[base,delayed,mitigated].map((x,i)=>`<div><small>${['Original','Delayed','Recovery'][i]}</small><b>${cash(x.closing)}</b><small>${x.completed} eligible jobs</small></div>`).join('')}</div>
  <h3>Knock-on delays</h3><div class="scroll"><table><thead><tr><th>Job</th><th>Planned</th><th>Delayed</th><th>Recovery</th></tr></thead><tbody>${delayed.rows.map((r,i)=>`<tr><td>${r.id}${r.blocked?' · blocked':''}</td><td>${fmt(r.planned)}</td><td class="${r.shift?'red':''}">${fmt(r.start)}${r.missed?' · missed':''}</td><td>${fmt(mitigated.rows[i].start)}${mitigated.rows[i].missed?' · missed':''}</td></tr>`).join('')}</tbody></table></div>
  ${line('Cash today · delayed / recovery',cash(delayed.day0)+' / '+cash(mitigated.day0))}
  ${line('Recovery benefit after fee',cash(benefit))}
  <div class="gate"><div class="mono">Recovery proposal · ${id}</div><h2>${proposal.gate}</h2><p>${proposal.reason}. Already reserved ${cash(Scenario.spent(s))} + ${cash(p.fee)} proposed. Budget ${cash(p.limit)}.</p>
  ${message?'<p role="status" class="green">'+safe(message)+'</p>':''}
  <div class="examples"><button id="reserve" ${proposal.gate==='Within mandate'?'':'disabled'}>Run as agent</button><button id="override" ${proposal.gate==='Blocked'?'disabled':''}>Owner approve</button><button id="reject">Decline</button></div></div>`
  for(const [key,actor] of [['reserve','agent'],['override','owner'],['reject','reject']])$('#'+key).onclick=()=>{
   try{Scenario.decide(s,proposal,actor);update(actor==='reject'?'Decline recorded.':'Simulated reservation recorded · '+cash(p.fee))}
   catch(e){update(e.message)}
  }
  $('#exportLab').disabled=false
  $('#exportLab').onclick=()=>download('thread-forecast.json',{simulation:true,units:'EUR and whole hours',id,assumptions:p,forecast:f,gate:proposal.gate,reason:proposal.reason,reservations:s.reservations||[]})
 }
 form.oninput=()=>update();update()
}
