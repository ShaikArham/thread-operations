function classic(step=0){
 page=-1
 all('nav button').forEach(b=>b.setAttribute('aria-current','false'))
 $('#source').textContent='Synthetic records · Runs in your browser'
 const batch=parse(sample),probe=find(batch),load=step?probe:batch.find(x=>x.id===probe.id)
 const figures=rules.map((r,i)=>draft(load,i))
 const titles=['Understand how a business runs.','Four tonnes in dispute.','What can we bill?']
 const notes=['Three rules explain the same invoice. Change one delivery, ask accounts what to bill and see which rules survive.','Imagine the customer accepts only 16 of 20 signed tonnes. The rate stays at €80. Watch the three drafts separate.','Act as the agreement owner. Choose a draft below to test the matching rule. Then switch rules in Verification to see what breaks.']
 main.innerHTML=`<section class="intro">
 <div><div class="eyebrow">THREAD &nbsp; / &nbsp; SYNTHETIC DEMO &nbsp; · &nbsp; 0${step+1} OF 03</div>
 <h1>${titles[step]}</h1><p>${notes[step]}</p><div class="introActions">${step===2?'':('<button id="advance">'+(step?'Make the decision →':'Change the delivery →')+'</button>')}
 <button class="ghost" id="reel">▷ &nbsp; Film · 42s</button>${step?'<button class="ghost" id="previous">Back</button>':''}</div></div>
 <div class="paths"><div class="ticket"><small>ORDER ${load.id}</small><strong>${load.a} t</strong>accepted</div>
 <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${[50,150,250].map(y=>'<path d="M0 150 C50 150 50 '+y+' 100 '+y+'"/>').join('')}</svg>
 <div class="heroChoices">${figures.map((f,i)=>`<button data-choice="${i}" ${step===2?'':'disabled'}>${rules[i].name}<strong>${euro(f.amount)}${step===2?' ↗':''}</strong></button>`).join('')}</div></div></section>
 <div class="launch"><div><div class="label">GUIDED REHEARSAL · FERRYBANK AGGREGATES</div><h2>Could you trust the first invoice?</h2><p>Find a duplicate, test an unexpected contract term and approve a draft.</p></div><button id="begin" class="primary">Start the import →</button></div>
 <div class="explore">${[['company','Run the business','Dispatch and billing'],['peopleDesk','Prepare a new hire','Equipment and permissions'],['proof','Test 2,000 orders','Run the benchmark'],['exploreDocs','Trace the evidence','Open three sample files']].map(([key,t,u],i)=>`<button id="${key}"><small>0${i+1} &nbsp; ↗</small><strong>${t}</strong>${u}</button>`).join('')}</div>
 <details class="otherTools"><summary>More experiments</summary><div class="release-tools"><button id="printDemo">Interview a print operator</button><button id="lateDemo">Estimate delay costs</button><button id="askDemo">Ask Thread</button></div></details>`
 $('#company').onclick=()=>firmView()
 $('#peopleDesk').onclick=teamView
 $('#proof').onclick=benchView
 $('#exploreDocs').onclick=()=>{go(5);Inbox.loadExample()}
 $('#begin').onclick=importView
 $('#printDemo').onclick=()=>{go(4);launchInterview(Interview.demo)}
 $('#lateDemo').onclick=()=>{go(4);lab()}
 $('#askDemo').onclick=()=>{go(4);askView()}
 if(step===2){
  $('.introActions').insertAdjacentHTML('beforeend','<button id="otherTerms">Different terms? Try €1,440 →</button>')
  $('#otherTerms').onclick=importView
 }
 if(step<2)$('#advance').onclick=()=>classic(step+1)
 if(step)$('#previous').onclick=()=>classic(step-1)
 $('#reel').onclick=watchFilm
 all('[data-choice]').forEach((b,i)=>b.onclick=()=>{
  const apply=()=>{
   start(sample,0);rule=i;test={input:inputOf(probe),expected:figures[i].amount,version:++version}
   log.push({event:'decision',test});go(2)
  }
  if(test||exampleType!==0){
   modal('<h2>Replace this billing session?</h2><p>The tour loads four sample records and replaces your current billing test.</p><button id="continueTour">Use sample records</button>')
   $('#continueTour').onclick=()=>{dialog.close();apply()}
  }else apply()
 })
}

function watchFilm(){
  modal('<video controls autoplay playsinline style="width:100%" aria-label="Thread, 42-second narrated walkthrough" src="thread.mp4?v=29"><track kind="captions" src="thread.vtt?v=29" srclang="en" label="English"></video><details class="transcript"><summary>English transcript</summary><p>Every delivery tells a story. But what happens when the numbers disagree? The driver signs for twenty tonnes. The customer accepts sixteen. Which number goes on the invoice? Meet Thread. One place to follow an order, from dispatch to approval. Here, the agreement says to bill half of anything in dispute. So those four tonnes? Two go on the bill. At eighty euros a tonne, that brings the draft to fourteen hundred and forty euros. Accounts can check the calculation, approve it, and see exactly what changed. Thread. Every decision, back to its source.</p><p>Fictional example · €1,600 full load · €1,440 draft · €160 difference.</p></details>')
  dialog.classList.add('cinema')
  dialog.addEventListener('close',()=>{dialog.classList.remove('cinema');$('#modal').replaceChildren()},{once:true})
 }

function landing(){
 page=-1
 $('#source').textContent='Synthetic data · No invoices sent'
 main.innerHTML=`<div class="hub">
 <div class="deskHeading"><div><div class="overline">Ferrybank Aggregates</div><h1>Delivery desk</h1></div>
 <div class="quick"><button id="reel">Play film</button><button id="startDemo">Order walkthrough</button></div></div>
 <div id="queue"></div></div>`
 $('#startDemo').onclick=()=>{trial=newTrial();navigate('demo')}
 $('#reel').onclick=watchFilm
 renderQueue()
}
function aboutPage(){
 page=-1
 $('#source').textContent='Synthetic data · Runs in your browser'
 const projects=[
 ['SYNES','Workflow monitoring and governance','https://shaikarham.github.io/synes-preview/'],
 ['Customer Lens','Customer segmentation with RFM','https://shaikarham.github.io/customer-segmentation-rfm/site/'],
 ['OpsResolve','Incident triage and SLA tracking','https://shaikarham.github.io/opsresolve-ai/'],
 ['LedgerPoint','Finance operations and reconciliation','https://github.com/ShaikArham/ledgerpoint-finance-operations'],
 ['MAC','Distribution systems architecture','https://shaikarham.github.io/MAC/'],
 ['Portfolio','Analytics and business systems','https://arham-bi.vercel.app/']]
 main.innerHTML=`<div class="hub profilePage"><div class="summaryBand"><div><h1>About Thread</h1><p>From a delivery docket to a reviewed invoice.</p><div class="quick"><button id="reel">Play film</button></div></div><img src="yard.svg" alt=""></div>
 <section class="lower bio" id="about"><div><div class="overline">The problem</div><h2>Which tonnes count?</h2></div>
 <div><p>A signed docket says what arrived. It rarely tells accounts what to charge when a customer disputes part of the load. Thread checks the dated agreement against worked examples, shows the calculation and leaves approval with a person.</p><p>Ferrybank and its records are fictional. This independent application runs in your browser. A shared link opens a fresh desk without your changes or files.</p><div class="quick"><button id="shareDesk">Share Thread ↗</button><a href="thread.mp4?v=29" download="Thread.mp4">Download film ↓</a></div><output id="shareNote"></output></div></section>
 <section class="lower bio" id="builder"><div><div class="overline">About the builder</div><h2>Shaik Arham Saquib</h2><a href="https://github.com/ShaikArham" target="_blank" rel="noopener">GitHub ↗</a></div>
 <div><p>I’m based in Dublin and hold an MSc in Computing (Data Analytics) from DCU. My work at Hitachi Digital Services involved SQL, Oracle reporting and investigating problems in business systems.</p><p>I built Thread around a question I care about. When the numbers disagree, can the person making the decision see exactly why?</p></div></section>
 <div class="apps">${projects.map(([name,sub,url])=>`<a href="${url}" target="_blank" rel="noopener"><strong>${name} ↗</strong>${sub}</a>`).join('')}</div></div>`
 $('#reel').onclick=watchFilm
 $('#shareDesk').onclick=async()=>{
  const url=location.origin+location.pathname,note=$('#shareNote')
  try{
   if(navigator.share)await navigator.share({title:'Thread · Delivery desk',url})
   else{await navigator.clipboard.writeText(url);note.textContent='Link copied'}
  }catch(e){if(e.name!=='AbortError')note.textContent=url}
 }
}
function activityPage(){
 page=-1
 $('#source').textContent='Session history · Synthetic records'
 main.innerHTML=`<div class="hub"><div class="deskHeading"><div><div class="overline">Ferrybank Aggregates</div><h1>Activity</h1></div></div>
 <label>Order <select id="filterOrder"><option value="">All orders</option>${firm.orders.map(o=>`<option value="${safe(o.id)}">#${safe(o.id)}</option>`).join('')}</select></label>
 <div id="changes" aria-live="polite"></div></div>`
 const filter=$('#filterOrder')
 function refresh(){
  const events=firm.events.filter(e=>!filter.value||e.id===filter.value||e.ids?.includes(filter.value)).reverse()
  $('#changes').innerHTML=events.map(e=>`<div class="changeRow"><div><small>Change ${e.revision} · ${safe(e.actor||e.role||'Operations')}</small><strong>${safe(e.action)} · ${safe(e.id||e.ids?.join(', ')||'Ledger')}</strong></div><div>${e.note?safe(e.note):e.before?e.before.a+' → '+e.after.a+' t':''} ${safe(e.agreement||'')}<strong>${e.total?euro(e.total.ready)+' approved':''}</strong></div></div>`).join('')||'<p>No changes yet. Corrections, dispatches and approvals appear here.</p>'
 }
 filter.onchange=refresh;refresh()

}
function renderQueue(keepSlider=false){
 const c=firm,rev=c.revision,t=Company.totals(c),q=$('#queue')
 if(c.mapping){
  q.innerHTML=`<p>Imported ledger · ${c.orders.length} orders · ${t.held} awaiting review</p><button class="primary">Open imported orders →</button>`
  q.querySelector('button').onclick=()=>navigate('company')
  return
 }
 const r=c.orders.find(x=>x.id===focusOrder)||c.orders[0],name=o=>safe(c.customers.find(x=>x.id===o.customer).name)
 const proof=Contracts.run(r,'clean'),doc=proof.evidence[0],delivered=r.stage==='Delivered',same=r.policy===proof.policy
 const hold=proof.policy===2&&r.a<r.s,approved=r.approved&&same
 const bill=proof.policy===3?(r.s+r.a)/2:r.a
 const status=o=>o.approved?'Approved':o.stage!=='Delivered'?o.stage:o.a<o.s?'Disputed':'To review'
 const prior=q.querySelector("#quantity"),drag=keepSlider&&prior&&q.querySelector("[aria-pressed=true]").dataset.load===r.id
 const content=`<div class="board"><div class="loads">${c.orders.map(o=>`<button data-load="${o.id}" aria-pressed="${o===r}"><span>#${o.id} &nbsp; · &nbsp; ${o.s} t</span><strong>${name(o)}</strong><small class="${status(o)==='Disputed'?'warn':''}">${status(o)}</small></button>`).join('')}
 <button class="manage">Manage dispatch</button></div>
 <article class="bill"><div class="billHead"><h3>${name(r)}</h3><span>#${r.id} · ${r.ref} · ${euro(r.rate)}/t</span></div>
 ${!delivered?`<p>${r.truck} · ${hour(r.slot)} · ${r.stage}. Delivery confirmation is required before billing.</p><button class="primary" id="advanceLoad">${r.stage==='Scheduled'?'Dispatch truck':'Confirm full delivery'}</button>`:
 `<div class="lineQty"><label for="quantity">Accepted <b>${r.a} of ${r.s} t</b></label><span>${r.s-r.a} t disputed</span></div>
 <input id="quantity" type="range" min="0" max="${r.s}" value="${r.a}">
 ${proof.ok?`<details class="clause"><summary>${doc.id} · ${doc.text}</summary><p>${proof.date} · ${proof.checks.length} examples passed · Valid from ${doc.from} until ${doc.until} (exclusive).</p></details>
 ${r.approved&&!same?'<p>Manual terms approved on the dispatch board. Approval here replaces that decision.</p>':''}
 <div class="draftTotal"><div><small>${hold?'On hold':approved?'Approved draft':'Draft · ex VAT'}</small><strong>${hold?'Review needed':euro(proof.amount)}</strong></div>
 ${hold?'Full invoice paused':approved?'✓ Approved':`<button class="primary" id="approveLoad">Approve draft</button>`}</div>
 ${hold?'':`<small>${r.a} t accepted${proof.policy===3?' + '+(r.s-r.a)/2+' t from dispute':''} = ${bill} t billable · ${euro(r.s*r.rate-proof.amount)} below full load</small>`}`:safe(proof.reason)}`}
 <div id="deskAlert" role="status"></div></article></div>
 <div class="totals"><span>Order value <b>${euro(t.exposure)}</b></span><span>Unapproved <b>${t.held}</b></span><span>Approved <b>${euro(t.ready)}</b></span></div>`
 if(drag){
  const fresh=document.createElement('div')
  fresh.innerHTML=content
  for(const key of ['.loads','.lineQty','.totals'])q.querySelector(key).replaceWith(fresh.querySelector(key))
  while(prior.nextSibling)prior.nextSibling.remove()
  prior.after(...Array.from(fresh.querySelector('.bill').childNodes).slice(Array.from(fresh.querySelector('.bill').childNodes).indexOf(fresh.querySelector('input'))+1))
 }else q.innerHTML=content
 all('[data-load]').forEach(b=>b.onclick=()=>{focusOrder=b.dataset.load;renderQueue();$('.loads [aria-pressed=true]').focus({preventScroll:true})})
 $('.manage').onclick=()=>navigate('company')
 function update(action,value){
  try{
   if((action==='dispatch'||action==='receive')&&!Team.can(roster,'dispatch'))throw Error('Dispatch access required')
   Company.change(c,r.id,action,value,rev)
   c.events.at(-1).actor=['dispatch','receive'].includes(action)?roster.actor:'Reviewer'
   renderQueue(action==="correct")
  }catch(e){$('#deskAlert').textContent=e.message}
 }
 if($('#advanceLoad'))$('#advanceLoad').onclick=()=>update(r.stage==='Scheduled'?'dispatch':'receive')
 if($('#quantity'))$('#quantity').oninput=e=>{
  const input=e.target,v=Number(input.value)
  if(v===r.a)return
  update('correct',v)

 }
 if($('#approveLoad'))$('#approveLoad').onclick=()=>{
  if(c.revision!==rev||c!==firm||!proof.ok||hold)return
  try{approveOrder(c,r,rev,true)}catch(e){$('#deskAlert').textContent=e.message;return}
  renderQueue()
 }
}
function gallery(){
 page=-2
 $('#source').textContent='Separate experiments · Synthetic data only'
 const links=[
 ['company','company','Run Ferrybank','Schedule, dispatch and approve deliveries'],
 ['begin','import','Rehearse an import','Resolve a duplicate in a sample CSV'],
 ['proof','benchmark','Run the benchmark','Test 2,000 orders with known answers'],
 ['peopleDesk','team','Manage access','Prepare or offboard a dispatcher'],
 ['exploreDocs','documents','Review documents','Trace invoices to dockets and PDFs'],
 ['advanced','workspaces','Explore schedules','Inspect three industry workspaces'],
 ['printDemo','interview','Interview an operator','Build a print shop workflow'],
 ['lateDemo','simulate','Model a delay','Compare recovery and cash flow'],
 ['askDemo','ask','Ask Thread','Query the selected workspace'],
 ['classic','classic','Compare three rules','Explore the original guided example'],
 ['editor','studio','Rule studio','Change a quantity and record a test'],
 ['recordsLink','records','Records','Inspect the current invoice history'],
 ['verifyLink','verification','Verification','Replay the last rule studio decision'],
 ['discoverLink','discovery','Rule discovery','Explore conditional billing policies']]
 main.innerHTML=`<section class="gallery"><div class="overline">Workspace</div><h1>Tools</h1>
 <p>Choose a workflow. Analysis tools use independent samples.</p><div class="explore">${links.map(([id,path,title,sub],i)=>`<button id="${id}" data-link="${path}"><small>${String(i+1).padStart(2,'0')} ↗</small><strong>${title}</strong>${sub}</button>`).join('')}</div>
 <div class="release-tools"><button id="resetLab">Reset session</button><button id="helpLab">Rule studio guide</button></div></section>`
 all('[data-link]').forEach(b=>b.onclick=()=>navigate(b.dataset.link))
 $('#resetLab').onclick=()=>$('#reset').click()
 $('#helpLab').onclick=()=>$('#guide').click()
}
function home(){navigate('')}
function navigate(route,write=true){
 if(dialog.open)dialog.close()
 if(write&&location.hash.slice(1)!==route&&['http:','https:'].includes(location.protocol))history.pushState(null,'',route?'#'+route:location.pathname+location.search)
 toggleRail(false)
 const current=route==='import'?'data':['','orders','rules','data','deliveries','company','documents','team','activity','about','import'].includes(route)?route:'lab'
 all('.sections a').forEach(el=>el.setAttribute('aria-current',el.dataset.route===current?'page':'false'))
 const title=$('.sections [aria-current=page]')?.textContent||'Delivery desk'
 document.title='Thread · '+title
 const sectorIndex=ops.models.findIndex(m=>route===m.key)
 const pages=['studio','records','verification','discovery','workspaces','documents']
 const n=pages.indexOf(route)
 if(journeyPaths.includes(route))stepsView(journeyPaths.indexOf(route))
 else if(sectorIndex>=0){sector=sectorIndex;go(4)}
 else if(n>=0){
  go(n)
  if(n===5&&!Inbox.hasFiles())Inbox.loadExample()
 }else{
  const views=new Map([['',overview],['rules',rulePage],['orders',reviewPage],['data',transferPage],['deliveries',landing],['about',aboutPage],['activity',activityPage],['lab',gallery],['classic',classic],['tour',()=>stepsView(0)],['company',firmView],['team',teamView],['benchmark',benchView],['import',importView],['simulate',lab],['ask',askView],['generate',builderView],['interview',()=>launchInterview(Interview.demo)]])
  ;(views.get(route)||overview)()
 }
 if(['http:','https:'].includes(location.protocol)){window.scrollTo(0,0);if(!dialog.open)main.focus({preventScroll:true})}
}
function overview(){
 page=-1
 $('#source').textContent='Synthetic data · Session only'
 const orders=firm.orders,t=Company.totals(firm)
 const groups=[
 ['Scheduled','#a1b8c2',o=>o.stage==='Scheduled'],
 ['On the road','#d78732',o=>o.stage==='Dispatched'],
 ['To review','#3e9b86',o=>o.stage==='Delivered'&&!o.approved&&o.actual==null],
 ['Approved','#104a47',o=>o.approved||o.actual!=null]]
 const records=reviewOrders(firm),flags=records.filter(x=>x.flag)
 const gap=flags.reduce((n,x)=>n+(x.amount==null?0:x.o.s*x.o.rate-x.amount),0)
 const steps=[['company','Dispatch','Schedule a truck and confirm what arrived.'],['orders','Order review','Compare the signed weight, accepted weight and dated agreement. Leave a handover for the next team.'],['documents','Documents','Compare sample invoices with dockets. These sample files are separate from the dispatch ledger.'],['deliveries','Deliveries','Check the agreement and approve the billable weight.'],['activity','Activity','Filter corrections and approvals by order, or export the session ledger.']]
 main.innerHTML=`<div class="hub overview">
 <div class="overviewTop"><h1>Overview</h1><span>Ferrybank Aggregates &nbsp; / &nbsp; Synthetic data</span></div>
 <section class="summaryBand"><div><div class="overline">Walkthrough · Order 103</div><h2>From dispatch<br>to invoice</h2><p>20 tonnes delivered. 16 accepted.<br>How much should accounts bill?</p>
 <div class="quick"><button id="reel">Play film</button><button id="startDemo">Order walkthrough</button></div></div><img src="yard.svg" alt="Ferrybank tipper truck"></section>
 <div class="priority"><div><small>Exceptions</small><strong>${flags.length} to investigate</strong></div><div><small>Difference from signed value</small><strong>${euro(gap)}</strong></div><div><small>Outstanding drafts</small><strong>${t.held}</strong></div><button id="openReview">Review orders →</button></div>
 <div class="overviewGrid"><section class="ovPanel"><div class="overviewTop"><h3>Order status</h3><span>${orders.length} total</span></div>
 <div class="breakdown">${groups.map(([label,color,filter],j)=>`<button data-group="${j}" style="--key:${color}" aria-pressed="${j===2}"><span>${label}</span><b>${orders.filter(filter).length}</b><i><em style="width:${100*orders.filter(filter).length/orders.length}%"></em></i></button>`).join('')}</div>
 <div id="byStatus" aria-live="polite"></div></section>
 <section class="ovPanel"><h3>Billing summary</h3><div class="metrics"><span>Order value<b>${euro(t.exposure)}</b></span><span>Approved drafts<b>${euro(t.ready)}</b></span></div><p>${t.held} awaiting approval · Excludes VAT</p><button class="reportLink" data-to="activity">Decision history →</button></section></div>
 <section class="ovPanel workflow"><h3>Order workflow</h3><div class="pathway">${steps.map(([path,label],j)=>`<button aria-pressed="${j===0}" data-step="${j}"><small>0${j+1}</small>${label}</button>`).join('')}</div><div id="stepInfo" aria-live="polite"></div></section></div>`
 function selectStatus(i){
  all('[data-group]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
  const list=orders.filter(groups[i][2])
  $('#byStatus').innerHTML=list.map(o=>`<button data-pick="${safe(o.id)}">#${safe(o.id)} · ${o.s} t</button>`).join('')||'No orders in this stage.'
  all('[data-pick]').forEach(b=>b.onclick=()=>{focusOrder=b.dataset.pick;navigate(firm.mapping?'company':'deliveries')})
 }
 function choose(i){
  all('[data-step]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  const [route,label,desc]=steps[i]
  $('#stepInfo').innerHTML=`<p>${desc}</p><button class="reportLink">Open ${label} →</button>`
  $('#stepInfo button').onclick=()=>navigate(route)
 }
 $('#openReview').onclick=()=>{if(flags.length)focusOrder=flags[0].o.id;navigate('orders')}
 selectStatus(2);choose(0)
 all('[data-group]').forEach((b,i)=>b.onclick=()=>selectStatus(i))
 all('[data-step]').forEach((b,i)=>b.onclick=()=>choose(i))
 $('[data-to]').onclick=()=>navigate('activity')
 $('#startDemo').onclick=()=>{trial=newTrial();navigate('demo')}
 $('#reel').onclick=watchFilm
}
function toggleRail(open){
 $('#sideMenu').setAttribute('aria-expanded',open)
 document.body.classList.toggle('railOpen',open)
 if(open) $('.sections a').focus()
}

// The operational ledger and the isolated training scenarios share the same checks.
function reviewOrders(book){
 return book.orders.map(o=>{
  const customer=book.customers.find(x=>x.id===o.customer).name
  const proof=book.mapping?null:Contracts.run(o,'clean')
  const mismatch=proof&&o.policy!==null&&o.policy!==proof.policy
  const hold=proof&&(!proof.ok||proof.policy===2&&o.a<o.s)
  const amount=proof?.ok?proof.amount:o.policy==null?null:Company.amount(o,o.policy)
  const status=o.actual!=null?'Historical':o.stage!=='Delivered'?o.stage:
    hold||o.pending?'On hold':mismatch?'Check terms':o.approved?'Approved':
    o.a<o.s?'Disputed':amount===null?'Check terms':'Ready'
  const flag=['Disputed','On hold','Check terms'].includes(status)
  return {o,customer,proof,amount,status,flag}
 })
}
function approveOrder(book,o,revision,applyTerms=false){
 if(book.mapping)throw Error('Use the imported agreement review.')
 if(book.revision!==revision||o.stage!=='Delivered'||o.approved||o.pending||o.actual!=null)throw Error('Refresh the order before approving.')
 const proof=Contracts.run(o,'clean')
 if(!proof.ok||proof.policy===2&&o.a<o.s)throw Error('Resolve the dispute before approval.')
 if(o.policy!==proof.policy){
  if(!applyTerms)throw Error('The selected rule differs from the signed agreement. Review the agreement in Deliveries.')
  Company.change(book,o.id,'policy',proof.policy,revision)
 }
 Contracts.approve({order:o,book,issue:'clean',evidence:proof},book.revision)
 Object.assign(book.events.at(-1),{actor:'Reviewer',agreement:proof.evidence[0].id,checks:proof.checks})
}
function transferPage(){
 page=-1
 $('#source').textContent='Local files only · Use fictional data'
 main.innerHTML=`<div class="hub"><div class="deskHeading"><h1>Data tools</h1></div><div class="apps">
 <button id="openImport"><strong>Import CSV</strong>Inspect rows, remove duplicates and confirm a separate ledger.</button>
 <button id="exportBook"><strong>Export ledger ↓</strong>Save orders and decision history as JSON.</button>
 <button id="sourceFiles"><strong>Document inbox</strong>Review sample invoices or open local files.</button></div></div>`
 $('#openImport').onclick=()=>navigate('import')
 $('#sourceFiles').onclick=()=>navigate('documents')
 $('#exportBook').onclick=()=>download('thread-ledger.json',{simulation:true,units:'EUR cents',...firm})
}
function reviewPage(){
 page=-1
 $('#source').textContent='Synthetic data · Session only'
 const records=reviewOrders(firm).sort((a,b)=>Number(b.flag)-Number(a.flag))
 let current=records.find(x=>x.o.id===focusOrder)||records[0]
 main.innerHTML=`<div class="hub reviewPage"><div class="deskHeading"><div><div class="overline">Ferrybank Aggregates</div><h1>Order review</h1></div><span>${records.filter(x=>x.flag).length} flagged · ${records.length} orders</span></div>
 <div class="lookup"><input id="lookup" type="search" aria-label="Find order" placeholder="Search customer, order or docket"><select id="stateFilter" aria-label="Order status"><option>All orders</option><option>Exceptions</option>${[...new Set(records.map(x=>x.status))].map(s=>`<option>${safe(s)}</option>`).join('')}</select></div>
 <div class="reviewGrid"><div id="results"></div><article id="inspector" class="ovPanel"></article></div></div>`
 function refresh(){
  const q=$('#lookup').value.trim().toLowerCase(),f=$('#stateFilter').value
  const list=records.filter(({o,customer,status,flag})=>[customer,'#'+o.id,o.ref].join(' ').toLowerCase().includes(q)&&(f==='All orders'||f===status||f==='Exceptions'&&flag))
  if(!list.includes(current))current=list[0]
  $('#results').innerHTML=list.map(({o,customer,status})=>`<button data-result="${safe(o.id)}" aria-pressed="${o===current.o}"><small>#${safe(o.id)} · ${safe(o.ref)}</small><b>${safe(customer)}</b><span>${safe(status)}</span></button>`).join('')||'<p>No matching orders.</p>'
  all('[data-result]').forEach((el,i)=>el.onclick=()=>{current=list[i];refresh()})
  const panel=$('#inspector')
  panel.hidden=!current
  if(!current){panel.replaceChildren();return}
  const {o,customer,proof,amount,status}=current
  focusOrder=o.id
  const delivered=o.stage==='Delivered',canCompare=proof?.ok&&delivered
  const events=firm.events.filter(e=>e.id===o.id&&e.note)
  panel.innerHTML=`<div class="overline">Order ${safe(o.id)} · ${safe(status)}</div><h2>${safe(customer)}</h2>
  <p>${safe(o.truck)} · ${hour(o.slot)} · ${o.s} t at ${euro(o.rate)}/t</p>
  ${canCompare?`<div class="clause"><b>${proof.evidence[0].id} · 15 Apr 2026</b><p>${proof.evidence[0].text}</p>
  <details><summary>${proof.checks.length} worked examples verified</summary>${proof.checks.map(x=>`<p>${x.a} of ${x.s} t at ${euro(x.rate)}/t · Expected ${euro(x.expected)} · Calculated ${euro(x.actual)}</p>`).join('')}</details></div>
  <div class="compare">${[['Signed weight',o.s*o.rate],['Accepted only',o.a*o.rate],['Agreement',amount]].map(([label,v])=>`<div>${label}<b>${euro(v)}</b><i style="width:${100*v/(o.s*o.rate)}%"></i></div>`).join('')}</div>
  <p>${status==='On hold'?'Full invoice paused until the dispute is resolved.':euro(o.s*o.rate-amount)+' below the signed value · Ex VAT'}</p>
  <details class="simulate"><summary>What if the evidence changes?</summary><p>Preview only. The order stays unchanged.</p>
  <select id="simulateProof" aria-label="Evidence scenario">${Object.entries(Contracts.scenarios).map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select><p role="status" id="simulationResult"></p></details>`:
  `<p>${firm.mapping?'See the imported terms and original row in Dispatch.':'Confirm delivery before checking the invoice.'}</p>`}
  ${canCompare?'<button id="compareCustomer">Test a billing rule</button>':''}
  <button class="primary" id="resolveOrder">${canCompare?'Review delivery':'Open dispatch'} →</button>
  <div class="handover"><h3>Handover</h3>${events.map(e=>`<p><b>${safe(e.actor)}</b> · ${safe(e.note)}</p>`).join('')}
  <form id="handoverForm"><select aria-label="Responsible team" id="noteTeam"><option>Accounts</option><option>Dispatch</option><option>Operations</option></select><input id="noteText" maxlength="160" placeholder="Add a session note" aria-label="Note" required><button>Save note</button></form></div>`
  if(canCompare){
   $('#compareCustomer').onclick=()=>navigate('rules')
   const select=$('#simulateProof')
   select.onchange=()=>{
    const r=Contracts.run(o,select.value)
    $('#simulationResult').textContent=r.ok?(r.policy===2&&o.a<o.s?'On hold':euro(r.amount)+' · '+r.evidence[0].id+' · '+r.date):'Paused · '+r.reason
   }
   select.onchange()
  }
  $('#resolveOrder').onclick=()=>navigate(canCompare?'deliveries':'company')
  $('#handoverForm').onsubmit=e=>{
   e.preventDefault()
   const note=$('#noteText').value.trim()
   if(!note)return
   const total=Company.totals(firm)
   firm.events.push({id:o.id,action:'Handover',actor:$('#noteTeam').value,note,revision:++firm.revision,at:new Date().toISOString(),before:{...o},after:{...o},prior:total,total})
   refresh()
  }
 }
 $('#lookup').oninput=refresh;$('#stateFilter').onchange=refresh;refresh()
}

function compareTerms(book,customer,policy){
 if(book.mapping||![0,1,2,3].includes(policy))throw Error('Select a supported rule for the example ledger.')
 const delivered=book.orders.filter(o=>o.customer===customer&&o.stage==='Delivered')
 const proofs=delivered.map(o=>Contracts.run(o,'clean'))
 if(!proofs.length||proofs.some(p=>!p.ok))return null
 const rows=delivered.map((o,i)=>{
  const base=proofs[i].amount,next=Company.amount(o,policy)
  return {id:o.id,signed:o.s,accepted:o.a,base,next,delta:next-base,approved:o.approved}
 })
 const examples=proofs[0].checks.map(x=>({...x,next:Company.amount(x,policy)}))
 return {rows,examples,doc:proofs[0].evidence[0],change:rows.reduce((sum,r)=>sum+r.delta,0)}
}
function rulePage(){
 page=-1
 $('#source').textContent='Read-only simulation · Synthetic data'
 main.innerHTML=`<div class="hub rulesPage"><div class="deskHeading"><div><div class="overline">Agreement check</div><h1>Test a billing rule</h1></div></div>
 <p>Would a new system reproduce the customer’s agreement? Replay a proposed rule against delivered orders and worked examples. This preview leaves the ledger unchanged.</p>
 ${firm.mapping?'<p>Imported orders use the customer interview in Dispatch. Restore the original ledger there to replay the sample contracts.</p><button id="leaveRules">Open dispatch</button>':`<div class="lookup"><label>Customer<select id="ruleCustomer">${firm.customers.map(c=>`<option value="${safe(c.id)}">${safe(c.name)}</option>`).join('')}</select></label>
 <label>Proposed rule<select id="proposal"><option value="0">Full signed weight</option><option value="1">Accepted weight only</option><option value="2">Hold disputed invoices</option><option value="3">Accepted plus half disputed</option></select></label></div><div id="replayReport" aria-live="polite"></div>`}</div>`
 if(firm.mapping){$('#leaveRules').onclick=()=>navigate('company');return}
 $('#ruleCustomer').value=firm.orders.find(o=>o.id===focusOrder)?.customer||firm.customers[0].id
 function render(){
  const result=compareTerms(firm,$('#ruleCustomer').value,Number($('#proposal').value))
  if(!result){$('#replayReport').textContent='No verified examples for this customer.';return}
  const {rows,doc,examples,change}=result
  const misses=examples.filter(x=>x.expected!==x.next),changes=rows.filter(x=>x.delta!==0)
  const signed=x=>(x>0?'+':'')+euro(x)
  $('#replayReport').innerHTML=`<section class="ovPanel"><h3>${doc.id} · Active agreement</h3><p>${doc.text}</p>
  <div class="ruleStats"><div>Delivered orders<b>${rows.length}</b></div><div>Different drafts<b>${changes.length}</b></div><div>Net difference<b>${signed(change)}</b></div><div>Examples passed<b>${examples.length-misses.length} / ${examples.length}</b></div></div>
  <div class="ruleAdvice ${misses.length||changes.length?'attention':''}">${misses.length?`<b>Ask accounts before switching.</b> For a ${misses[0].s} t load with ${misses[0].a} t accepted at ${euro(misses[0].rate)}/t, the verified example expects ${euro(misses[0].expected)}. This rule produces ${euro(misses[0].next)}.`:changes.length?'Review the changed drafts before switching.':'All available examples and delivered orders match. This does not establish equivalence for future orders.'}</div>
  <h3>Order comparison</h3><p>Amounts exclude VAT. Scheduled and in-transit loads are excluded.</p>
  ${rows.map(r=>`<button class="ruleRow" data-inspect="${safe(r.id)}"><span>Order #${safe(r.id)}<b>${r.accepted} of ${r.signed} t</b></span><span>Agreed<b>${euro(r.base)}</b></span><span>Proposed<b>${euro(r.next)}</b></span><span>Change<b>${signed(r.delta)}</b></span></button>`).join('')}
  <details class="simulate"><summary>Worked examples</summary>${examples.map(x=>`<p>${x.a} of ${x.s} t at ${euro(x.rate)}/t · Expected ${euro(x.expected)} · Proposed ${euro(x.next)}</p>`).join('')}</details></section>`
  all('[data-inspect]').forEach(b=>b.onclick=()=>{focusOrder=b.dataset.inspect;navigate('orders')})
 }
 $('#proposal').onchange=render;$('#ruleCustomer').onchange=render;render()
}

