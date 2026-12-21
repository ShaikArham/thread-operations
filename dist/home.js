function home(step=0){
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
 <button class="ghost" id="reel">▷ &nbsp; Film · 60s</button>${step?'<button class="ghost" id="previous">Back</button>':''}</div></div>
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
 if(step<2)$('#advance').onclick=()=>home(step+1)
 if(step)$('#previous').onclick=()=>home(step-1)
 $('#reel').onclick=()=>{
  modal('<video controls autoplay playsinline style="width:100%" aria-label="Thread, one minute synthetic walkthrough" src="thread.mp4"></video>')
  dialog.classList.add('cinema')
  dialog.addEventListener('close',()=>{dialog.classList.remove('cinema');$('#modal').replaceChildren()},{once:true})
 }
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
