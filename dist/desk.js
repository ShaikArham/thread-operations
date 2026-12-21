let firm=Company.create(),focusOrder='103'
function resetFirm(){roster=Team.create();firm=Company.create();focusOrder='103'}
function firmView(id=focusOrder){
 page=-2
 all('nav button').forEach(b=>b.setAttribute('aria-current','false'))
 $('#source').textContent='Ferrybank Aggregates · Synthetic simulation · Session only'
 const c=firm,r=c.orders.find(o=>o.id===id)||c.orders[0],t=Company.totals(c),rev=c.revision
 focusOrder=r.id
 const customer=o=>safe(c.customers.find(x=>x.id===o.customer).name)
 const labels=['Signed','Accepted','Hold disputed load','Half the disputed amount']
 const preview=r.policy===null?'Awaiting terms':euro(Company.amount(r,r.policy))
 const action=(key,title)=>`<button class="primary" data-act="${key}">${title}</button>`
 const number=(key,v,max,title)=>`<label>${title}<input type="number" class="fieldbox" id="${key}" value="${v}" min="0" max="${max}"></label>`
 main.innerHTML=`<section class="firm"><div class="heading"><div><div class="label">FICTIONAL COMPANY · DAY 01</div><h1>Ferrybank Aggregates</h1></div>
 <div class="release-tools" id="companyTools"><button id="ledger">Export evidence ↓</button></div></div>
 <div class="ribbon">${[['Order value',euro(t.exposure)],['Awaiting review',t.held],['Approved drafts · ex VAT',euro(t.ready)]].map(([l,v])=>`<div>${l}<strong>${v}</strong></div>`).join('')}</div>
 <div class="desk"><aside><h3>Dispatch board</h3>${c.orders.slice().sort((a,b)=>a.slot-b.slot).map(o=>`<button data-order="${o.id}" aria-pressed="${o===r}"><strong>${hour(o.slot)} · ${o.truck} / #${o.id}</strong>${customer(o)} · ${o.approved?'Reviewed':o.stage}</button>`).join('')}</aside>
 <article><div class="label">ORDER ${r.id} · ${r.stage}</div><h2>${customer(r)}</h2>
 <div class="chain">${[r.customer,'#'+r.id,r.truck+' · '+hour(r.slot),r.stage==='Delivered'?r.ref:r.stage,r.approved?preview:'Pending'].map(x=>'<span>'+safe(x)+'</span>').join('')}</div>
 <p>${safe(r.source)} · ${r.s} t at ${euro(r.rate)}/t</p>
 <div id="terms">${r.stage==='Scheduled'?number('slot',r.slot,19,'Departure hour')+action('schedule','Reschedule')+action('dispatch','Dispatch truck'):r.stage==='Dispatched'?action('receive','Confirm full delivery'):`
 <div class="release-tools">${number('tonnes',r.a,r.s,'Accepted tonnes') }${action('correct','Update docket')}</div>
 <p>${r.s-r.a} t disputed · Policy preview <b>${preview}</b></p>
 <div class="release-tools">${labels.map((l,i)=>`<button data-policy="${i}" aria-pressed="${r.policy===i}">${l} · ${euro(Company.amount(r,i))}</button>`).join('')}</div>
 ${r.approved?'<strong>Reviewed · '+preview+'</strong>':r.policy===null?'Select agreed terms to review a draft.':action('approve','Approve '+preview)}`}</div>
 <p role="alert" id="firmError"></p><h3>Decision history</h3>
 ${c.events.slice().reverse().filter(e=>e.id===r.id).map(e=>`<p>v${e.revision} · ${safe(e.action)} · ${e.before.a} → ${e.after.a} t · approved total ${euro(e.prior.ready)} → ${euro(e.total.ready)}</p>`).join('')||'No changes yet.'}</article></div></section>`
 $("#companyTools").insertAdjacentHTML("afterbegin",'<button id="migrate">Import CSV</button>');$("#migrate").onclick=importView; if(c.mapping)termsView(r)
 teamPanel()
 function run(k,v){
  try{const dispatch=['dispatch','receive'].includes(k);if(dispatch&&!Team.can(roster,'dispatch'))throw Error('Dispatch access required');Company.change(c,r.id,k,v,rev);c.events.at(-1).actor=dispatch?roster.actor:'Reviewer';firmView()}catch(e){$('#firmError').textContent=e.message}
 }
 all('[data-order]').forEach(b=>b.onclick=()=>firmView(b.dataset.order))
 all('[data-act]').forEach(b=>b.onclick=()=>run(b.dataset.act,$('#tonnes')?.valueAsNumber??$('#slot')?.valueAsNumber))
 all('[data-policy]').forEach(b=>b.onclick=()=>run('policy',Number(b.dataset.policy)))
 $('#ledger').onclick=()=>download('ferrybank.json',{simulation:true,units:'EUR cents',...c})
}
