const journeyPaths=['demo','history','decision','agreement','review']
let trial
function newTrial(){
 const book=Company.create()
 return {book,order:book.orders.find(r=>r.id==='103'),guess:undefined,issue:'clean',date:'2026-04-15'}
}
function stepsView(index){
 page=-3
 if(!trial)trial=newTrial()
 const t=trial,r=t.order
 const past=Engine.parse(Engine.sample).filter(x=>x.id!=='103')
 const back=index?journeyPaths[index-1]:''
 const box=(label,content)=>`<article class="paper"><div class="overline">${label}</div>${content}</article>`
 const entry=(k,v)=>`<div class="entry"><span>${k}</span><b>${v}</b></div>`
 const next=label=>`<button class="primary" id="nextStep">${label} →</button>`

 const problem=`<div class="loadBar" aria-hidden="true">${Array.from({length:20},(_,i)=>'<i class="'+(i>=16?'questioned':'')+'"></i>').join('')}</div>`
 const stages=[
  ['Meet the supplier','Ferrybank Aggregates delivered 20 tonnes to Canal Civil at €80 a tonne. The customer signed for the load but disputed four tonnes. Can accounts bill the full €1,600?',
   box('Docket D03',entry('Delivered','20 t')+entry('Accepted','16 t')+entry('In dispute','4 t')+problem),next('Check past invoices')],
  ['Three rules fit the past','Every earlier load was accepted in full. Billing signed weight, billing accepted weight and holding disputed loads would all have produced the same invoices.',
   box('Paid in full',past.map(x=>entry('Order '+x.id+' · '+x.s+' of '+x.s+' t',euro(x.actual))).join('')+'<p>None of these orders tells us what to do with a dispute.</p>'),next('Try a draft')],
  ['What would you bill?','20 tonnes signed, 16 accepted, €80 per tonne. Choose a first estimate. You’ll check it against the agreement before anything is approved.',
   box('Order 103 · First estimate',[['Full load',160000],['Accepted tonnes',128000],['Hold the invoice',0]].map(([l,v])=>`<button data-estimate="${v}">${l}<b>${euro(v)} →</b></button>`).join('')+
   `<form id="otherDraft"><label for="guess">Another amount (€)</label><div class="buttons"><input required type="number" step=".01" min="0" max="1600" id="guess" placeholder="0.00"><button>Check →</button></div></form><button id="unsure">Ask accounts first →</button>`),''],
  ['The contract changes the draft','For the original delivery on 15 April 2026, accounts found a clause for Canal Civil. It adds half of the disputed four tonnes to the 16 tonnes already accepted.',
   box('Agreement CC-04 · Clause 7',`<blockquote>“${Contracts.clause}”</blockquote>${entry('Billable weight','16 + 2 = 18 t')}${entry('18 t × €80','€1,440')}${entry(t.guess==null?'Full-load price':'Your estimate',euro(t.guess??160000))}<p>${t.guess===144000?'Your estimate matches the agreement.':euro(Math.abs((t.guess??160000)-144000))+' '+((t.guess??160000)>144000?'lower':'higher')+' under the agreed terms.'}</p>`),next('Test this rule')],
  ['Check before approval','Change the accepted quantity to see the draft update. A correction cancels the previous approval.',
   box('Draft for Canal Civil',`<label class="entry" for="accepted">Accepted tonnes <b id="weight">${r.a} t</b></label><input id="accepted" type="range" min="0" max="20" value="${r.a}"><div id="previewRule"></div><div id="challenge"></div><div id="verdict" aria-live="polite"></div>`),'']
 ]
 const [title,copy,visual,action]=stages[index]
 $('#source').textContent='Illustrative contract · No invoice is sent'
 main.innerHTML=`<section class="walk"><div class="progressHead"><button id="stepBack">← ${index?'Back':'Home'}</button><span>Order 103 &nbsp; / &nbsp; ${index+1} of 5</span></div>
 <div class="stepTrack" aria-hidden="true">${stages.map((_,j)=>'<i class="'+(j<=index?'reached':'')+'"></i>').join('')}</div>
 <div class="stage"><div class="story"><div class="overline">Ferrybank Aggregates</div><h1>${title}</h1><p>${copy}</p></div>${visual}<div class="buttons">${action}</div></div></section>`
 $('#stepBack').onclick=()=>navigate(back)
 if($('#nextStep'))$('#nextStep').onclick=()=>navigate(journeyPaths[index+1])
 if(index===2){
  const guess=value=>{t.guess=value;navigate('agreement')}
  all('[data-estimate]').forEach(b=>b.onclick=()=>guess(+b.dataset.estimate))
  $('#unsure').onclick=()=>guess(null)
  $('#otherDraft').onsubmit=e=>{e.preventDefault();guess(Math.round($('#guess').valueAsNumber*100))}
 }
 if(index===4)reviewTrial(t,entry)
}
function reviewTrial(t,entry){
 const r=t.order
 $('#challenge').innerHTML=`<label for="stress">Test another scenario</label><select class="fieldbox" id="stress">${Object.entries(Contracts.scenarios).map(([v,name])=>`<option value="${v}" ${t.issue===v?'selected':''}>${name}</option>`).join('')}</select><details id="traceRule"><summary>Evidence & tests</summary><div id="report"></div></details>`
 function refresh(){
  const result=Contracts.apply(t,$('#stress').value),rev=t.book.revision
  $('#accepted').style.setProperty('--pos',(r.a*100/r.s)+'%')
  $('#accepted').setAttribute('aria-valuetext',r.a+' tonnes accepted')
  $('#weight').textContent=r.a+' t'
  const value=result.amount
  $('#report').innerHTML=`<p>Delivery date · ${result.date}</p>${result.evidence.map(x=>`<p><b>${x.id}</b> · From ${x.from} until ${x.until} (exclusive)<br>${safe(x.text)}</p>`).join('')}${result.checks.map(x=>entry(x.a+' of '+x.s+' t · '+euro(x.rate)+'/t',x.pass?euro(x.actual)+' ✓':euro(x.actual)+' ≠ '+euro(x.expected))).join('')}`
  $('#previewRule').innerHTML=result.ok?entry('Billable · '+result.evidence[0].id,(r.a+(result.policy===3?(r.s-r.a)/2:0))+' t')+entry('Draft · ex VAT',euro(value))+entry('Below full load',euro(160000-value)):''
  if(!result.ok){
   $('#verdict').innerHTML=`<strong>Approval paused</strong><p>${safe(result.reason)}</p><button id="recover">Restore original evidence</button>`
   $('#recover').onclick=()=>{$('#stress').value='clean';refresh()}
   return
  }
  $('#verdict').innerHTML=r.approved?`<h2>Approved · ${euro(value)}</h2><p>You verified ${result.evidence[0].id} against ${result.checks.length} saved example${result.checks.length===1?'':'s'}. Changing the evidence reopens this draft.</p><div class="buttons"><button id="evidence">Export review ↓</button><button id="again">Start over</button></div>`:`<button class="primary" id="sign">Approve draft · ${euro(value)}</button>`
  if(r.approved){
   $('#evidence').onclick=()=>download('thread-103.json',{synthetic:true,amountCents:value,...t})
   $('#again').onclick=()=>{trial=newTrial();navigate('demo')}
  }else $('#sign').onclick=()=>{Contracts.approve(t,rev);refresh()}
 }
 $('#accepted').oninput=e=>{Company.change(t.book,r.id,'correct',e.target.valueAsNumber);refresh()}
 $('#stress').onchange=refresh
 refresh()
}
