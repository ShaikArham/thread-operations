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
 <button class="ghost" id="reel">▷ &nbsp; Play film</button>${step?'<button class="ghost" id="previous">Back</button>':''}</div></div>
 <div class="paths"><div class="ticket"><small>ORDER ${load.id}</small><strong>${load.a} t</strong>accepted</div>
 <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${[50,150,250].map(y=>'<path d="M0 150 C50 150 50 '+y+' 100 '+y+'"/>').join('')}</svg>
 <div class="heroChoices">${figures.map((f,i)=>`<button data-choice="${i}" ${step===2?'':'disabled'}>${rules[i].name}<strong>${euro(f.amount)}${step===2?' ↗':''}</strong></button>`).join('')}</div></div></section>
 <div class="launch"><div><div class="label">GUIDED REHEARSAL · FERRYBANK AGGREGATES</div><h2>Could you trust the first invoice?</h2><p>Find a duplicate, test an unexpected contract term and approve a draft.</p></div><button id="begin" class="primary">Start the import →</button></div>
 <div class="explore">${[['company','Run the business','Dispatch and billing'],['peopleDesk','Prepare a new hire','Equipment and permissions'],['proof','Test 2,000 orders','Run the benchmark'],['exploreDocs','Trace the evidence','Open three sample files']].map(([key,t,u],i)=>`<button id="${key}"><small>0${i+1} &nbsp; ↗</small><strong>${t}</strong>${u}</button>`).join('')}</div>
 <details class="otherTools"><summary>More experiments</summary><div class="release-tools"><button id="printDemo">Interview a print operator</button><button id="lateDemo">Estimate delay costs</button><button id="askDemo">Ask Thread</button></div></details>`
 $('#company').onclick=()=>navigate('company')
 $('#peopleDesk').onclick=()=>navigate('team')
 $('#proof').onclick=()=>navigate('benchmark')
 $('#exploreDocs').onclick=()=>navigate('documents')
 $('#begin').onclick=()=>navigate('import')
 $('#printDemo').onclick=()=>navigate('interview')
 $('#lateDemo').onclick=()=>navigate('simulate')
 $('#askDemo').onclick=()=>navigate('ask')
 if(step===2){
  $('.introActions').insertAdjacentHTML('beforeend','<button id="otherTerms">Different terms? Try €1,440 →</button>')
  $('#otherTerms').onclick=()=>navigate('import')
 }
 if(step<2)$('#advance').onclick=()=>classic(step+1)
 if(step)$('#previous').onclick=()=>classic(step-1)
 bindFilms()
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

function filmPair(){
 return '<div class="filmPair"><button id="reel" aria-haspopup="dialog"><i></i>Play film</button></div>'
}
function filmList(){
 return [
  {key:'founder',name:'Case',duration:35,title:'Who pays for the difference?',route:'orders',action:'Review the order',cut:103,script:"Twenty tonnes delivered. Sixteen accepted. What should the customer pay? At eighty euros a tonne, that difference puts three hundred and twenty euros in question. I built Thread to explore a problem in custom business software. How do you capture a rule that only comes up when something goes wrong? Here, the agreement bills half the disputed weight. That makes eighteen billable tonnes. Fourteen hundred and forty euros. Dispatch attaches the docket. Accounts checks the draft. And if the weight changes, the approval clears. Try order one hundred and three in Thread."},
  {key:'thread',name:'Product',duration:34,title:'One crane. Two jobs. Five hours late.',route:'simulate',action:'Model a delay',cut:105,script:"One crane. Two jobs. What happens when the first job starts five hours late? In this Dublin simulation, the bridge beams and the stairs need the same crane. Watch the second lift. It moves from one o’clock to three. Could we get that slot back? In Thread, recovering three hours costs three hundred euros. The stairs are back on schedule. After the fee, projected cash improves by three hundred euros. But lower the agent’s budget, and the owner has to decide. Try your own numbers in the delay model."},
  {key:'why',name:'Why Dubsof',duration:34,title:'What if the expert takes a day off?',route:'about',action:'Meet the builder',cut:105,script:"What happens when the one person who knows the process takes a day off? At Hitachi, I worked with Oracle reports and used SQL to investigate problems. That’s why a line in the Dubsof founders’ letter stayed with me. So much of how a company works lives in people’s heads. I built Thread to explore how to get that knowledge into software. My starting point is a conversation. Show me how you do the job. Now show me what you do differently on a bad day. That’s the work I’d love to do with your team in Dublin."}
 ]
}
function filmShelf(){
 return '<section class="filmShelf" aria-label="Thread films">'+filmList().map(f=>`
  <button class="filmCard film-${f.key}" data-watch="${f.key}" aria-haspopup="dialog">
   <span class="still" aria-hidden="true"></span>
   <span class="filmMeta"><i aria-hidden="true"></i>${f.name} · ${f.duration}s</span>
   <strong>${f.title}</strong>
  </button>`).join('')+'</section>'
}
function cinemaView(html){
 const overlay=$('#modal')
 if(dialog.open)overlay.innerHTML=html
 else{
  dialog.classList.add('cinema')
  modal(html)
  dialog.addEventListener('close',()=>{
   dialog.classList.remove('cinema')
   if(overlay.querySelector('.miniScreen,.filmShelf')){
    overlay.querySelector('video')?.pause()
    overlay.replaceChildren()
   }
  },{once:true})
 }
}
function chooseFilm(){
 cinemaView('<h2 class="chooseTitle">Choose a film</h2>'+filmShelf())
 bindCards()
 $('#modal [data-watch]').focus()
}
function watchFilm(which,play=true){
 const films=filmList(),f=films.find(item=>item.key===which)
 if(!f)return
 const prev=$('#modal video')
 const volume=prev?.volume,muted=prev?.muted,captions=prev?.textTracks[0]?.mode
 prev?.pause()
 const link='https://shaikarham.github.io/thread-operations/#film/'+f.key
 cinemaView(`<div class="miniScreen"><div class="playerTabs">${films.map(item=>`<button data-film="${item.key}" aria-pressed="${item===f}">${item.name} · ${item.duration}s</button>`).join('')}</div>
  <video aria-label="${f.title}" controls ${play?'autoplay':''} playsinline poster="${f.key}-cover.webp?cut=${f.cut}" preload="metadata" src="${f.key}.mp4?cut=${f.cut}"><track kind="captions" src="${f.key}.vtt?cut=${f.cut}" srclang="en" label="English"></video>
  <div class="filmActions"><button id="filmGo">${f.action} →</button><button id="copyFilm">Copy film link</button>${f.key==='founder'?'<a class="briefLink" href="brief.pdf?edition=52" target="_blank" rel="noopener">Case study ↗</a>':''}</div>
  <div class="filmNote">${f.key==='why'?'Inspired by <a href="https://dubsof.com/letter" target="_blank" rel="noopener">Dubsof’s founders’ letter ↗</a>. Independent work, unaffiliated with Dubsof.':f.key==='thread'?'A simulated crane schedule at fictional Liffey Site Works.':'A disputed delivery at fictional Ferrybank Aggregates.'} <small>${f.key==='why'?'Personal perspective':'Synthetic example'} · AI narration</small></div>
  <details class="transcript"><summary>English transcript</summary><p>${safe(f.script)}</p></details></div>`)
 const v=$('#modal video')
 if(prev){v.volume=volume;v.muted=muted}
 if(captions==='showing'&&v.textTracks[0])v.textTracks[0].mode='showing'
 $('#modal [aria-pressed=true]').focus()
 all('[data-film]').forEach(b=>b.onclick=()=>watchFilm(b.dataset.film))
 $('#filmGo').onclick=()=>navigate(f.route)
 $('#copyFilm').onclick=async ev=>{
  const button=ev.currentTarget
  try{await navigator.clipboard.writeText(link);button.textContent='Link copied'}
  catch{window.prompt('Copy this film link',link)}
 }
}
function bindCards(){
 all('[data-watch]').forEach(b=>b.onclick=()=>watchFilm(b.dataset.watch))
}
function bindFilms(){
 if($('#reel'))$('#reel').onclick=chooseFilm
 bindCards()
}
function refreshContext(){
 const el=$('#contextStrip')
 if(!el||el.hidden||!el.querySelector('#linkedOrder'))return
 const item=firm.orders.find(o=>o.id===focusOrder)||firm.orders[0]
 if(!item)return
 $('#linkedOrder').value=item.id
 const currentStatus=reviewOrders(firm).find(x=>x.o===item).status
 $('#contextState').textContent=currentStatus
 $('#contextState').classList.toggle('amber',['Disputed','On hold','Check terms'].includes(currentStatus))
}
function renderContext(route){
 const el=$('#contextStrip')
 if(!el)return
 const operational=['company','orders','documents','deliveries','activity','rules','team']
 const links=[['company','Dispatch','truck'],['orders','Review','check'],['documents','Evidence','doc'],['deliveries','Billing','invoice'],['activity','History','doc']]
 el.hidden=!route
 document.body.classList.toggle('inside',!!route)
 if(!route){el.replaceChildren();return}
 const linked=operational.includes(route)
 const groups=[
 [['studio','Studio'],['records','Records'],['verification','Verification'],['discovery','Discovery'],['benchmark','Benchmark']],
 [['workspaces','Workspaces'],['ask','Ask Thread'],['simulate','Delay model'],['interview','Interview'],['generate','Builder']],
 [['data','Data tools'],['import','Import'],['documents','Documents']]]
 const group=groups.find(a=>a.some(([key])=>key===route))
 const title=route==='shared'?'Team room':linked?'Operations':journeyPaths.includes(route)?'Guided example':group===groups[0]?'Rule analysis':group===groups[1]?'Workspace lab':group===groups[2]?'Data tools':route==='about'?'About Thread':'Tools'
 el.innerHTML=`<div class="bridgeTop"><div><button id="crumbHome">Overview</button> / ${title}</div>${['about','deliveries','classic'].includes(route)?'':filmPair()}</div>
 ${linked?`<div class="connection"><div class="activeOrder"><select id="linkedOrder" aria-label="Current order">${firm.orders.map(o=>`<option value="${safe(o.id)}">#${safe(o.id)} · ${safe(firm.customers.find(x=>x.id===o.customer).name)}</option>`).join('')}</select><span id="contextState"></span></div>
 <div class="crosslinks">${links.map(([key,label,icon])=>`<button data-hop="${key}" aria-pressed="${key===route}"><img alt="" src="art-${icon}.svg">${label}</button>`).join('')}</div></div>`:
 group?`<div class="crosslinks labLinks">${group.map(([key,label])=>`<button data-hop="${key}" aria-pressed="${key===route}">${label}</button>`).join('')}</div>`:''}`
 $('#crumbHome').onclick=home
 bindFilms()
 if(linked){
  refreshContext()
  $('#linkedOrder').onchange=e=>{focusOrder=e.target.value;navigate(route,false)}
 }
 all('[data-hop]').forEach(b=>b.onclick=()=>navigate(b.dataset.hop))
}
function orderEvidence(){
 const o=firm.orders.find(x=>x.id===focusOrder)||firm.orders[0]
 const data=reviewOrders(firm).find(x=>x.o===o)
 const doc=data.proof?.evidence[0]
 const confirmed=o.stage==='Delivered'
 return `<section class="orderSources"><div class="sourceTitle"><h2>Order evidence</h2><span>${safe(data.customer)} · #${safe(o.id)}</span></div>
 <div class="sourceCards"><button data-proof="company"><img src="art-truck.svg" alt=""><b>${confirmed?'Docket '+safe(o.ref):safe(o.stage)}</b>${o.s} t · ${safe(o.truck)} · ${hour(o.slot)}</button>
 <button data-proof="orders"><img src="art-doc.svg" alt=""><b>${doc?safe(doc.id):'Imported terms'}</b>${doc?safe(doc.text):'Review the original row in Dispatch.'}</button>
 <button data-proof="${firm.mapping?'company':'deliveries'}"><img src="art-invoice.svg" alt=""><b>${safe(data.status)}</b>${confirmed&&data.amount!=null&&!['On hold','Check terms','Historical'].includes(data.status)?euro(data.amount)+' · ex VAT':'View order details'}</button></div></section>`
}

function landing(){
 page=-1
 $('#source').textContent='Synthetic data · No invoices sent'
 main.innerHTML=`<div class="hub">
 <div class="deskHeading"><div><div class="overline">Ferrybank Aggregates</div><h1>Delivery desk</h1></div>
 <div class="quick">${filmPair()}<button id="startDemo">Order walkthrough</button></div></div>
 <div id="queue"></div></div>`
 $('#startDemo').onclick=()=>{trial=newTrial();navigate('demo')}
 bindFilms()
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
 main.innerHTML=`<div class="hub profilePage"><div class="summaryBand"><div><h1>About Thread</h1><p>From a delivery docket to a reviewed invoice.</p><div class="quick">${filmPair()}</div></div><img src="yard.svg" alt=""></div>
 <section class="lower bio" id="about"><div><div class="overline">The problem</div><h2>Which tonnes count?</h2></div>
 <div><p>A signed docket says what arrived. It rarely tells accounts what to charge when a customer disputes part of the load. Thread checks the dated agreement against worked examples, shows the calculation and leaves approval with a person.</p><p>Ferrybank and its records are fictional. The sample desk runs locally. Team room saves shared records and any files you choose to attach. Sharing the public link never grants access to your workspace.</p><div class="quick"><button id="shareDesk">Share Thread ↗</button><a href="brief.pdf?edition=52" target="_blank" rel="noopener">Case study ↗</a><a href="founder.mp4?cut=103" download="Thread-Case.mp4">Case film ↓</a><a href="thread.mp4?cut=105" download="Thread.mp4">Product film ↓</a><a href="why.mp4?cut=105" download="Why-Thread.mp4">Why Dubsof ↓</a></div><output id="shareNote"></output></div></section>
 <section class="lower bio" id="motivation"><div><div class="overline">Why Dubsof?</div><h2>Learning the exceptions</h2></div><div><p>In <a href="https://dubsof.com/letter" target="_blank" rel="noopener">their founders’ letter</a>, Dubsof describe learning how businesses work in person. That made me wonder which questions an invoice history could leave unanswered.</p><p>Thread is my independent exploration of that question. Dubsof did not commission or endorse it.</p><button id="storyFilm">Watch the builder story</button></div></section>
 <section class="lower bio" id="builder"><div><div class="overline">About the builder</div><h2>Shaik Arham Saquib</h2><a href="https://github.com/ShaikArham" target="_blank" rel="noopener">GitHub ↗</a></div>
 <div><p>I’m based in Dublin and hold an MSc in Computing (Data Analytics) from DCU. My work at Hitachi Digital Services involved SQL, Oracle reporting and investigating problems in business systems.</p><p>I built Thread around a question I care about. When the numbers disagree, can the person making the decision see exactly why?</p></div></section>
 <div class="apps">${projects.map(([name,sub,url])=>`<a href="${url}" target="_blank" rel="noopener"><strong>${name} ↗</strong>${sub}</a>`).join('')}</div></div>`
 bindFilms()
 $('#storyFilm').onclick=()=>watchFilm('why')
 $('#shareDesk').onclick=async()=>{
  const url=location.origin+location.pathname,note=$('#shareNote')
  try{
   if(navigator.share)await navigator.share({title:'Thread · Delivery desk',url})
   else{await navigator.clipboard.writeText(url);note.textContent='Link copied'}
  }catch(e){if(e.name!=='AbortError')note.textContent=url}
 }
}
function describeEvent(e){
 const a=e.after,b=e.before
 if(e.note)return e.note
 if(!a||!b)return e.expected==null?'Awaiting a decision':'Expected draft '+euro(e.expected)
 switch(e.action){
  case 'approve': return 'Draft approved for '+euro(Company.amount(a,a.policy))+(e.agreement?' · '+e.agreement:'')
  case 'correct':return 'Accepted weight changed from '+b.a+' t to '+a.a+' t'+(b.approved?' · Approval cleared':'')
  case 'schedule':return 'Departure moved from '+hour(b.slot)+' to '+hour(a.slot)
  case 'policy':return ['Full signed weight','Accepted only','Hold disputed invoices','Accepted plus half disputed'][a.policy]||'Rule updated'
  case 'Booked':return a.truck+' booked for '+hour(a.slot)+' · '+a.s+' t'
  case 'dispatch':return a.truck+' left the yard'
  case 'receive':return 'Delivery confirmed · '+a.a+' t accepted'
  default:return e.action
 }
}
function activityPage(){
 page=-1
 $('#source').textContent='Session history · Synthetic records'
 main.innerHTML=`<div class="hub"><div class="deskHeading"><div><div class="overline">Ferrybank Aggregates</div><h1>Activity</h1></div></div>
 <div class="historyFilters"><label>Order <select id="filterOrder"><option value="">All orders</option>${firm.orders.map(o=>`<option value="${safe(o.id)}">#${safe(o.id)}</option>`).join('')}</select></label><label>Event <select id="eventKind"><option value="">All events</option>${[...new Set(firm.events.map(e=>e.action))].map(k=>`<option value="${safe(k)}">${safe(k)}</option>`).join('')}</select></label></div>
 <div id="changes" aria-live="polite"></div></div>`
 const filter=$('#filterOrder')
 function refresh(){
  const events=firm.events.filter(e=>!filter.value||e.id===filter.value||e.ids?.includes(filter.value)).filter(e=>!$('#eventKind').value||e.action===$('#eventKind').value).reverse()
  $('#changes').innerHTML=events.map(e=>`<div class="changeRow"><div><small>Change ${e.revision} · ${safe(e.actor||e.role||'Operations')}</small><strong>${safe(e.action)} · ${safe(e.id||e.ids?.join(', ')||'Ledger')}</strong></div><div>${safe(describeEvent(e))}<strong>${e.total?'Ledger total · '+euro(e.total.ready):''}</strong></div>${e.id?`<button data-event-order="${safe(e.id)}">Review order →</button>`:''}</div>`).join('')||'<p>No matching changes. Corrections, handovers and approvals appear here.</p>'
  all('[data-event-order]').forEach(b=>b.onclick=()=>{focusOrder=b.dataset.eventOrder;navigate('orders')})
 }
 $('#eventKind').onchange=refresh
 filter.value=focusOrder
 filter.onchange=()=>{if(filter.value)focusOrder=filter.value;refreshContext();refresh()}
 refresh()

}
function renderQueue(keepSlider=false){
 refreshContext()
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
 $('#source').textContent='Tools · Synthetic examples'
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
 <p>Open a workspace or compare billing rules using separate examples.</p><div class="toolFilter"><input id="toolFind" type="search" placeholder="Find a tool" aria-label="Find a tool"><span id="toolCount" role="status"></span></div><div class="explore">${links.map(([id,path,title,sub],i)=>`<button id="${id}" data-link="${path}"><small>${['Operations','Data','Checks','Team','Evidence','Planning','Setup','Planning','Search','Walkthrough','Rules','History','Checks','Rules'][i]}</small><strong>${title}</strong>${sub}</button>`).join('')}</div>
 <div class="release-tools"><button id="resetLab">Reset session</button><button id="helpLab">Rule studio guide</button></div></section>`
 $('#toolFind').oninput=()=>{
  const q=$('#toolFind').value.toLowerCase().trim()
  const items=all('[data-link]')
  items.forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q))
  $('#toolCount').textContent=items.filter(el=>!el.hidden).length+' matching tools'
 }
 all('[data-link]').forEach(b=>b.onclick=()=>navigate(b.dataset.link))
 $('#resetLab').onclick=()=>$('#reset').click()
 $('#helpLab').onclick=()=>$('#guide').click()
}
function home(){navigate('')}
let routeInProgress=false
function reflectScreen(route){
 if(routeInProgress||!document.body.dataset.ready)return
 if(['http:','https:'].includes(location.protocol)&&location.hash.slice(1)!==route)history.pushState(null,'','#'+route)
 const current=route==='documents'?'documents':'lab'
 all('.sections a').forEach(el=>el.setAttribute('aria-current',el.dataset.route===current?'page':'false'))
 renderContext(route)
 document.title='Thread · '+(main.querySelector('h1')?.textContent||route)
}
function navigate(route,write=true){
 if(route.startsWith('film/')){
  navigate('',false)
  watchFilm(route.slice(5),false)
  return
 }
 const shared=typeof TeamRoom!=='undefined'&&TeamRoom.handles(route)
 if(typeof TeamRoom!=='undefined')TeamRoom.stop()
 if(dialog.open)dialog.close()
 if(write&&location.hash.slice(1)!==route&&['http:','https:'].includes(location.protocol))history.pushState(null,'',route?'#'+route:location.pathname+location.search)
 toggleRail(false)
 const current=route==='import'?'data':['','shared','orders','rules','data','deliveries','company','documents','team','activity','about','import'].includes(route)?route:'lab'
 all('.sections a').forEach(el=>el.setAttribute('aria-current',el.dataset.route===current?'page':'false'))
 const title=$('.sections [aria-current=page]')?.textContent||'Delivery desk'
 document.title='Thread · '+title
 const sectorIndex=ops.models.findIndex(m=>route===m.key)
 const pages=['studio','records','verification','discovery','workspaces','documents']
 const n=pages.indexOf(route)
 routeInProgress=true
 try{
 if(shared)TeamRoom.view(route)
 else if(journeyPaths.includes(route))stepsView(journeyPaths.indexOf(route))
 else if(sectorIndex>=0){sector=sectorIndex;go(4)}
 else if(n>=0){
  go(n)
  if(n===5&&!Inbox.hasFiles())Inbox.loadExample()
 }else{
  const views=new Map([['shared',()=>typeof TeamRoom==='undefined'?overview():TeamRoom.view()],['',overview],['rules',rulePage],['orders',reviewPage],['data',transferPage],['deliveries',landing],['about',aboutPage],['activity',activityPage],['lab',gallery],['classic',classic],['tour',()=>stepsView(0)],['company',firmView],['team',teamView],['benchmark',benchView],['import',importView],['simulate',lab],['ask',askView],['generate',builderView],['interview',()=>launchInterview(Interview.demo)]])
  ;(views.get(route)||overview)()
 }
 }finally{routeInProgress=false}
 document.body.dataset.ready='true'
 renderContext(shared?'shared':route)
 if(['http:','https:'].includes(location.protocol)){window.scrollTo(0,0);if(!dialog.open)main.focus({preventScroll:true})}
}
function overview(book=firm,target=main,id=focusOrder,controlHold=''){
 page=-1
 if(target===main)$('#source').textContent='Fictional records · This session only'
 const records=reviewOrders(book)
 const base=records.find(x=>x.o.id===id)||records.find(x=>x.flag)||records[0]
 const {o,customer,proof,status}=base
 const delivered=o.stage==='Delivered',disputed=delivered&&o.s>o.a
 const held=!!controlHold||status==='On hold'||status==='Check terms'
 const imported=!!book.mapping
 const outcome=o.actual!=null?'Historical invoice':!delivered?'Awaiting delivery':held?'Review required':o.approved?'Approved draft':'Invoice draft'
 const title=imported?'How does this order reach billing?':!delivered?'What happens after dispatch?':o.approved?'What did accounts approve?':disputed?'What should we bill?':'How does a delivery become a draft?'
 const intro=imported?'Follow the imported order through its recorded quantities and the terms reviewed by accounts.':!delivered?'The load is still open. Billing waits for a confirmed delivery and the customer’s terms.':disputed?'Past invoices agree when customers accept the whole load. A disputed delivery reveals which billing rule the business actually uses.':'Thread connects the signed docket, the customer’s acceptance and the billing agreement in a draft for accounts.'
 const rule=imported?'Review the imported terms and original record in Dispatch.':!proof?.ok?'The agreement needs review.':proof.policy===3?'The agreement bills the accepted weight plus half the disputed weight.':proof.policy===2?'The agreement holds the entire invoice if any material is disputed.':proof.evidence[0].text
 const desk=imported?'company':'deliveries'
 const branches=[
 ['truck','Dispatch',delivered?'Delivered':o.stage,'The load leaves the yard',delivered?'The driver’s docket records the signed weight. It tells accounts what arrived, but the customer may accept less.':'Dispatch records the customer, load and truck. A delivery confirmation is still required.','Open dispatch','company'],
 ['check','Accepted',!delivered?'Pending':!o.a?'None accepted':disputed?'Part of the load':'Full load','What the customer accepted',!delivered?'Once delivery is confirmed, the team can record how much the customer accepted.':'The accepted weight is recorded separately from the signed weight. Correcting it clears any previous approval.','Review delivery',desk],
 ['doc',disputed?'Disputed':'Agreement',disputed?'Check terms':'Customer terms',disputed?'Who pays for the difference?':'Which terms apply?',rule,'Inspect evidence','orders'],
 ['invoice',outcome,!delivered?'Pending':held?'Paused':o.approved?'Recorded':o.actual!=null?'Recorded':'For accounts',o.approved?'Approval recorded':'A person makes the decision',!delivered?'A draft can only be reviewed once the load arrives.':held?'Resolve the discrepancy against the agreement before approval.':o.approved?'The decision is recorded in Activity. A correction reopens the order for review.':o.actual!=null?'The original invoice remains part of the historical ledger.':'Accounts checks the calculated draft against the agreement. Approval records the decision in the current workspace. No invoice is sent.',o.approved?'View activity':'Open order',o.approved?'activity':desk]]
 if(controlHold){
  branches[3][3]='What is holding the draft?'
  branches[3][4]=controlHold+'. Review the order before sending it to Accounts.'
 }
 const compare=target===main&&!imported&&disputed&&proof?.ok&&proof.policy===3&&!o.approved
 const line=(d,kind)=>`<path class="road ${kind}" d="${d}"/><path class="trace ${kind}" d="${d}"/>`
 const paths=(mobile=false)=>mobile?line('M160 65 C160 156 81 110 81 210','cool')+line('M160 65 C160 156 239 110 239 210','warm')+line('M81 210 C81 310 160 261 160 355','cool')+line('M239 210 C239 310 160 261 160 355','warm'):
 line('M150 177 C320 177 292 83 495 83','cool')+line('M150 177 C320 177 292 271 495 271','warm')+line('M495 83 C692 83 680 177 850 177','cool')+line('M495 271 C692 271 680 177 850 177','warm')
 target.innerHTML=`<div class="atlas">
 <div class="atlasBar"><div>Overview <span>/</span> Ferrybank Aggregates</div>${target===main?filmPair():''}</div>
 ${target===main?filmShelf():''}
 <div class="atlasIntro"><div><h1>${title}</h1><p>${intro}</p></div><button id="startDemo">Order walkthrough <span>→</span></button></div>
 <section class="canvasBox" aria-label="Interactive order flow">
 <div class="mapHead"><div><i></i>${safe(customer)}</div>${compare?'<div role="group" aria-label="Compare delivery scenarios" class="scenarioSwitch"><button data-case="full" aria-pressed="false">Full load</button><button data-case="partial" aria-pressed="true">Disputed load</button></div>':`<span>${target===main?'Sample workspace':'Shared · #'+o.id}</span>`}</div>
 <div class="flowArt">
 <svg class="wideMap" viewBox="0 0 1000 354" preserveAspectRatio="none" aria-hidden="true">${paths()}</svg>
 <svg class="tallMap" viewBox="0 0 320 420" preserveAspectRatio="none" aria-hidden="true">${paths(true)}</svg>
 ${branches.map(([icon,name,sub],i)=>`<button data-node="${i}" aria-pressed="false" aria-controls="explain"><img src="art-${icon}.svg" alt=""><b>${name}</b><small>${safe(sub)}</small></button>`).join('')}
 </div>
 <div class="mapKey"><span>Delivery record</span><span>Customer terms</span></div>
 <div id="explain" aria-live="polite" aria-atomic="true"></div></section>
 <div class="atlasLinks"><button id="openReview"><b>Order review <span>→</span></b>Compare the docket and the agreement</button><button id="openReplay"><b>Rule replay <span>→</span></b>Test a different billing policy</button><button id="openLog"><b>Activity <span>→</span></b>Follow decisions and handovers</button></div>
 </div>`
 let full=false
 function select(i){
  all('[data-node]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  $('.flowArt').dataset.active=i
  if(full){
   const messages=[
    ['Same delivery, different acceptance','Keep the signed docket and rate fixed. Imagine the customer accepted the full load.'],
    ['All material accepted','Signed and accepted weight now match, so either quantity gives the same draft.'],
    ['The agreement is invisible in a clean invoice','With no disputed weight, the clause about sharing a dispute never changes the bill.'],
    ['Different rules, identical invoice','Billing the signed weight, the accepted weight or half the dispute gives the same total. This invoice alone cannot tell you which rule to migrate.']
   ]
   const [heading,copy]=messages[i]
   $('#explain').innerHTML=`<div><h2>${heading}</h2><p>${copy}</p></div><button id="inspectNode">Dispute part of the load →</button>`
   $('#inspectNode').onclick=()=>scenario(false)
   return
  }
  const [,,,heading,copy,action,route]=branches[i]
  $('#explain').innerHTML=`<div><h2>${safe(heading)}</h2><p>${safe(copy)}</p></div><button id="inspectNode">${action} →</button>`
  $('#inspectNode').onclick=()=>open(route)
 }
 function open(route){
  if(target===main)focusOrder=o.id
  navigate(route)
  if(target===main&&route==="activity"&&$('#filterOrder')){$('#filterOrder').value=o.id;$('#filterOrder').onchange()}
 }
 function scenario(clean){
  full=clean
  all('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.case==='full')===full)))
  $('.flowArt').classList.toggle('cleanLoad',full)
  all('[data-node]').forEach((b,i)=>{
   b.querySelector('b').textContent=full&&i===2?'Agreement':branches[i][1]
   b.querySelector('small').textContent=full?['Delivered','Full load','No dispute','Same total'][i]:branches[i][2]
  })
  $('.atlasIntro h1').textContent=full?'Which rule made this invoice?':title
  $('.atlasIntro p').textContent=full?'The customer accepts the full delivery. Every candidate rule produces the same amount. Switch to a disputed load to see where they diverge.':intro
  select(full?3:2)
 }
 all('[data-case]').forEach(b=>b.onclick=()=>scenario(b.dataset.case==='full'))
 all('[data-node]').forEach((b,i)=>b.onclick=()=>select(i))
 select(!delivered?0:o.approved?3:2)
 $('#openReview').onclick=()=>open('orders')
 $('#openReplay').onclick=()=>open('rules')
 $('#openLog').onclick=()=>open('activity')
 if(target===main)$('#startDemo').onclick=()=>{trial=newTrial();navigate('demo')}
 else {$('#startDemo').textContent='Review order →';$('#startDemo').onclick=()=>open('orders')}
 bindFilms()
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
  focusOrder=o.id;refreshContext()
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
  <button id="linkedFiles">View evidence</button><button class="primary" id="resolveOrder">${canCompare?'Review delivery':'Open dispatch'} →</button>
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
  $('#linkedFiles').onclick=()=>navigate('documents')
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
 $('#proposal').onchange=render;$('#ruleCustomer').onchange=()=>{focusOrder=firm.orders.find(o=>o.customer===$('#ruleCustomer').value).id;refreshContext();render()};render()
}

