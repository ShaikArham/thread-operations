let previousLedger=null,firm=Company.create(),focusOrder='103'
function resetFirm(){previousLedger=null;roster=Team.create();firm=Company.create();focusOrder='103'}
function firmView(id=focusOrder){
 page=-2
 all('nav button').forEach(b=>b.setAttribute('aria-current','false'))
 $('#source').textContent='Ferrybank Aggregates · Synthetic simulation · Session only'
 const c=firm,r=c.orders.find(o=>o.id===id)||c.orders[0],t=Company.totals(c),rev=c.revision
 focusOrder=r.id;refreshContext()
 const customer=o=>safe(c.customers.find(x=>x.id===o.customer).name)
 const labels=['Signed','Accepted','Hold disputed load','Half the disputed amount']
 const preview=r.policy===null?'Awaiting terms':euro(Company.amount(r,r.policy))
 const action=(key,title)=>`<button class="primary" data-act="${key}">${title}</button>`
 const number=(key,v,max,title)=>`<label>${title}<input type="number" class="fieldbox" id="${key}" value="${v}" min="0" max="${max}"></label>`
 main.innerHTML=`<section class="firm"><div class="heading"><div><div class="label">DISPATCH · SYNTHETIC ORDERS</div><h1>Dispatch board</h1></div>
 <div class="release-tools" id="companyTools"></div></div>
 <div class="ribbon">${[['Order value',euro(t.exposure)],['Awaiting review',t.held],['Approved drafts · ex VAT',euro(t.ready)]].map(([l,v])=>`<div>${l}<strong>${v}</strong></div>`).join('')}</div>
 <div class="desk"><aside><h3>${c.mapping?'Imported orders':'Dispatch board'}</h3>${c.orders.slice().sort((a,b)=>a.slot-b.slot).map(o=>`<button data-order="${o.id}" aria-pressed="${o===r}"><strong>${hour(o.slot)} · ${o.truck} / #${o.id}</strong>${customer(o)} · ${o.approved?'Reviewed':o.stage}</button>`).join('')}</aside>
 <article><div class="label">ORDER ${r.id} · ${r.stage}</div><h2>${customer(r)}</h2>
 <div class="routeMeter" aria-label="Order progress">${['Scheduled','Dispatched','Delivered','Approved'].map((name,i)=>`<span class="${i<=(r.approved?3:['Scheduled','Dispatched','Delivered'].indexOf(r.stage))?'done':''}">${name}</span>`).join('')}</div>
 <div class="chain">${[r.customer,'#'+r.id,r.truck+' · '+hour(r.slot),r.stage==='Delivered'?r.ref:r.stage,r.approved?preview:'Pending'].map(x=>'<span>'+safe(x)+'</span>').join('')}</div>
 <p>${safe(r.source)} · ${r.s} t at ${euro(r.rate)}/t · ${r.a} t accepted</p>
 ${r.original?`<details class="sourceRow"><summary>Source evidence · ${r.actual===null?'Open draft':euro(r.actual)+' historical'}</summary><p>${r.original.map(safe).join(' · ')}</p><small>${safe(c.mapping.join(' / '))}</small></details>`:''}
 <div id="terms">${r.stage==='Scheduled'?number('slot',r.slot,19,'Departure hour')+action('schedule','Reschedule')+action('dispatch','Dispatch truck'):r.stage==='Dispatched'?action('receive','Confirm full delivery'):`
 <div class="release-tools">${number('tonnes',r.a,r.s,'Accepted tonnes') }${action('correct','Update docket')}</div>
 <p>${r.s-r.a} t disputed · Policy preview <b>${preview}</b></p>
 <div class="release-tools">${labels.map((l,i)=>`<button data-policy="${i}" aria-pressed="${r.policy===i}">${l} · ${euro(Company.amount(r,i))}</button>`).join('')}</div>
 ${r.approved?'<strong>Reviewed · '+preview+'</strong>':r.policy===null?'Select agreed terms to review a draft.':action('approve','Approve '+preview)}`}</div>
 <p role="alert" id="firmError"></p><div class="sourceTitle"><h3>Decision history</h3><button id="allChanges">View activity →</button></div>
 ${c.events.slice().reverse().filter(e=>e.id===r.id||e.ids?.includes(r.id)).map(e=>`<p>v${e.revision} · ${safe(e.action)} · ${safe(describeEvent(e))} · approved total ${euro(e.prior.ready)} → ${euro(e.total.ready)}</p>`).join('')||'No changes yet.'}</article></div></section>`
 if(!c.mapping&&r.stage==='Delivered'){
  $('#companyTools').insertAdjacentHTML('beforeend','<button id="checkAgreement">Review agreement</button>')
  $('#checkAgreement').onclick=()=>navigate('orders')
 }
 if(c.mapping&&r.stage==='Delivered'){
  termsView(r)
  if(r.live)$('#terms').insertAdjacentHTML('afterbegin',number('tonnes',r.a,r.s,'Accepted tonnes')+action('correct','Update docket'))
 }
 $('#companyTools').insertAdjacentHTML('afterbegin','<button id="booking">New order</button>')
 $('#booking').onclick=()=>{
  modal(`<h2>Schedule a delivery</h2><form id="bookForm"><label>Customer<select class="fieldbox" id="bookClient">${c.customers.map(x=>`<option value="${x.id}" ${x.id===r.customer?'selected':''}>${safe(x.name)}</option>`).join('')}</select></label>
  <label>Truck<select class="fieldbox" id="bookTruck"><option>T1</option><option>T2</option></select></label>
  ${number('bookTime',14,19,'Departure hour')}${number('bookSize',20,100,'Tonnes')}${number('bookRate',80,10000,'Whole euros per tonne')}
  <p role="alert" id="bookError"></p><button class="primary">Add to schedule</button></form>`)
  $('#bookForm').onsubmit=e=>{
   e.preventDefault()
   try{
    const id=Company.book(c,$('#bookClient').value,$('#bookTruck').value,$('#bookTime').valueAsNumber,$('#bookSize').valueAsNumber,$('#bookRate').valueAsNumber*100)
    dialog.close();focusOrder=id;navigate("company",false)
   }catch(err){$('#bookError').textContent=err.message}
  }
 }
 if(previousLedger){
  $('#companyTools').insertAdjacentHTML('beforeend','<button id="undoLedger">Undo import</button>')
  $('#undoLedger').onclick=()=>{
   modal('<h2>Restore the prior ledger?</h2><p>This discards changes made to the imported orders. Export evidence first if needed.</p><button id="restoreLedger">Restore prior ledger</button>')
   $('#restoreLedger').onclick=()=>{firm=previousLedger.firm;focusOrder=previousLedger.id;previousLedger=null;dialog.close();navigate("company",false)}
  }
 }
 $('#allChanges').onclick=()=>navigate('activity')
 teamPanel()
 const list=$('.desk aside'),item=list.querySelector('[aria-pressed=true]')
 list.scrollTop=Math.max(0,item.offsetTop-list.offsetTop-list.clientHeight/2)
 const nodes=all('.chain span')
 const descriptions=[customer(r),'Order value · '+euro(r.s*r.rate),r.original?'Imported history · time and truck are placeholders':'Booked at '+hour(r.slot),r.a+' t accepted · '+(r.s-r.a)+' t disputed',r.approved?'Approved draft · '+preview:'Awaiting approval · '+preview]
 nodes.forEach((node,i)=>{
  const b=document.createElement('button')
  b.textContent=node.textContent;b.title='Inspect '+b.textContent;node.replaceChildren(b)
  b.onclick=()=>{nodes.forEach(n=>n.classList.remove('lit'));nodes.slice(0,i+1).forEach(n=>n.classList.add('lit'));$('#trace').innerHTML=descriptions[i]}
 })
 $('.chain').insertAdjacentHTML('afterend','<p id="trace" role="status">Choose a step to trace its evidence.</p>')
 function run(k,v){
  try{const dispatch=['dispatch','receive'].includes(k);if(dispatch&&!Team.can(roster,'dispatch'))throw Error('Dispatch access required');if(!c.mapping&&k==='approve')approveOrder(c,r,rev);else Company.change(c,r.id,k,v,rev);c.events.at(-1).actor=dispatch?roster.actor:'Reviewer';firmView()}catch(e){$('#firmError').textContent=e.message}
 }
 all('[data-order]').forEach(b=>b.onclick=()=>firmView(b.dataset.order))
 all('[data-act]').forEach(b=>b.onclick=()=>run(b.dataset.act,$('#tonnes')?.valueAsNumber??$('#slot')?.valueAsNumber))
 all('[data-policy]').forEach(b=>b.onclick=()=>run('policy',Number(b.dataset.policy)))

}
