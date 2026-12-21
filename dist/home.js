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
 <button class="ghost" id="reel">▷ &nbsp; Film · 28s</button>${step?'<button class="ghost" id="previous">Back</button>':''}</div></div>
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
  modal('<video controls autoplay playsinline style="width:100%" aria-label="Thread, 28-second narrated walkthrough" src="thread.mp4"></video><details class="transcript"><summary>English transcript</summary><p>A supplier delivers 20 tonnes. The customer disputes four. What should accounts bill? At €80 a tonne, the full load costs €1,600. Thread puts the choice in front of accounts. The customer pays for half the disputed amount. That makes 18 billable tonnes. The draft is €1,440. That’s €160 less. Try Thread. Change the delivery yourself.</p></details>')
  dialog.classList.add('cinema')
  dialog.addEventListener('close',()=>{dialog.classList.remove('cinema');$('#modal').replaceChildren()},{once:true})
 }

function landing(){
 page=-1
 $('#source').textContent='Fictional records · Runs in your browser'
 main.innerHTML=`<section class="landing"><div><div class="overline">Interactive case study</div>
 <h1>One delivery.<br><em>What should<br>we bill?</em></h1>
 <p>A customer disputes four tonnes of a delivery. Thread helps you find the missing billing rule and check the invoice before approval.</p>
 <div class="buttons"><button class="primary" id="startDemo">Try the demo →</button><button id="reel">▷ &nbsp; Watch 28s</button></div></div>
 <div class="delivery"><div class="slip"><b>Ferrybank Aggregates</b><span>Order 103</span></div>
 <img src="yard.svg" alt="A loaded tipper truck on the way to Canal Civil" width="640" height="410">
 <div class="stats"><div>Delivered<b>20 t</b></div><div>Disputed<b>4 t</b></div><div>Per tonne<b>€80</b></div></div></section>`
 $('#startDemo').onclick=()=>{trial=newTrial();navigate('demo')}
 $('#reel').onclick=watchFilm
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
 main.innerHTML=`<section class="gallery"><div class="overline">Engineering lab</div><h1>Explore the experiments</h1>
 <p>These tools are separate from the guided delivery. Use fictional records only.</p><div class="explore">${links.map(([id,path,title,sub],i)=>`<button id="${id}" data-link="${path}"><small>${String(i+1).padStart(2,'0')} ↗</small><strong>${title}</strong>${sub}</button>`).join('')}</div>
 <div class="release-tools"><button id="resetLab">Reset session</button><button id="helpLab">Rule studio guide</button></div></section>`
 all('[data-link]').forEach(b=>b.onclick=()=>navigate(b.dataset.link))
 $('#resetLab').onclick=()=>$('#reset').click()
 $('#helpLab').onclick=()=>$('#guide').click()
}
function home(){navigate('')}
function navigate(route,write=true){
 if(dialog.open)dialog.close()
 if(write&&location.hash.slice(1)!==route&&['http:','https:'].includes(location.protocol))history.pushState(null,'',route?'#'+route:location.pathname+location.search)
 const sectorIndex=ops.models.findIndex(m=>route===m.key)
 const pages=['studio','records','verification','discovery','workspaces','documents']
 const n=pages.indexOf(route)
 if(journeyPaths.includes(route))stepsView(journeyPaths.indexOf(route))
 else if(sectorIndex>=0){sector=sectorIndex;go(4)}
 else if(n>=0){
  go(n)
  if(n===5&&!Inbox.hasFiles())Inbox.loadExample()
 }else{
  const views=new Map([['lab',gallery],['classic',classic],['tour',()=>stepsView(0)],['company',firmView],['team',teamView],['benchmark',benchView],['import',importView],['simulate',lab],['ask',askView],['generate',builderView],['interview',()=>launchInterview(Interview.demo)]])
  ;(views.get(route)||landing)()
 }
 if(['http:','https:'].includes(location.protocol)){window.scrollTo(0,0);if(!dialog.open)main.focus({preventScroll:true})}
}
