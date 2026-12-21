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

 const problem=`<div class="loadBar" aria-hidden="true">${Array.from({length:20},(_,i)=>'<i class="'+(i>=r.a?'questioned':'')+'"></i>').join('')}</div>`
 const stages=[
  ['Meet the supplier','Ferrybank Aggregates delivered 20 tonnes to Canal Civil at €80 a tonne. The customer signed for the load but disputed four tonnes. Can accounts bill the full €1,600?',
   box('Docket D03',entry('Delivered','20 t')+entry('Accepted','16 t')+entry('In dispute','4 t')+problem),next('Check past invoices')],
  ['Three rules fit the past','Every earlier load was accepted in full. Billing signed weight, billing accepted weight and holding disputed loads would all have produced the same invoices.',
   box('Paid in full',past.map(x=>entry('Order '+x.id+' · '+x.s+' of '+x.s+' t',euro(x.actual))).join('')+'<p>None of these orders tells us what to do with a dispute.</p>'),next('Try a draft')],
  ['What would you bill?','20 tonnes signed, 16 accepted, €80 per tonne. Choose a first estimate. You’ll check it against the agreement before anything is approved.',
   box('Order 103 · First estimate',[['Full load',160000],['Accepted tonnes',128000],['Hold the invoice',0]].map(([l,v])=>`<button data-estimate="${v}">${l}<b>${euro(v)} →</b></button>`).join('')+
   `<form id="otherDraft"><label for="guess">Another amount (€)</label><div class="buttons"><input required type="number" step=".01" min="0" max="1600" id="guess" placeholder="0.00"><button>Check →</button></div></form><button id="unsure">Ask accounts first →</button>`),''],
  ['The contract changes the draft','Accounts found a clause for Canal Civil. It adds half of the disputed four tonnes to the 16 tonnes already accepted.',
   box('Agreement CC-04 · Clause 7',`<blockquote>“Bill all accepted material and half of any disputed quantity pending resolution.”</blockquote>${entry('Billable weight','16 + 2 = 18 t')}${entry('18 t × €80','€1,440')}${entry(t.guess==null?'Full-load price':'Your estimate',euro(t.guess??160000))}`),next('Test this rule')],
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
 if(r.policy===null)Company.change(t.book,r.id,'policy',3)
 function refresh(){
  $('#weight').textContent=r.a+' t'
  const value=Company.amount(r,3)
  $('#previewRule').innerHTML=entry('Billable weight',(r.a+(r.s-r.a)/2)+' t')+entry('Draft · ex VAT',euro(value))+entry('Below full load',euro(160000-value))
  $('#verdict').innerHTML=r.approved?`<h2>Approved · ${euro(value)}</h2><p>You checked the contract and applied it to order 103.</p><div class="buttons"><button id="evidence">Export review ↓</button><button id="again">Start over</button></div>`:`<button class="primary" id="sign">Approve draft · ${euro(value)}</button>`
  if(r.approved){
   $('#evidence').onclick=()=>download('thread-103.json',{synthetic:true,amountCents:value,clause:'CC-04 clause 7',...t})
   $('#again').onclick=()=>{trial=newTrial();navigate('demo')}
  }else $('#sign').onclick=()=>{Company.change(t.book,r.id,'approve');refresh()}
 }
 $('#accepted').oninput=e=>{Company.change(t.book,r.id,'correct',e.target.valueAsNumber);refresh()}
 refresh()
}
