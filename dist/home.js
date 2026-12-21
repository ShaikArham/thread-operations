function home(step=0){
 page=-1
 all('nav button').forEach(b=>b.setAttribute('aria-current','false'))
 $('#source').textContent='Synthetic records · Runs in your browser'
 const batch=parse(sample),probe=find(batch),load=step?probe:batch.find(x=>x.id===probe.id)
 const figures=rules.map((r,i)=>draft(load,i))
 const titles=['Four invoices. Three rules.','Four tonnes in dispute.','What can we bill?']
 const notes=['Every rule fits the past. Thread finds the delivery that makes them disagree, then turns your answer into a test.','Imagine the customer accepts only 16 of 20 signed tonnes. The rate stays at €80. Watch the three drafts separate.','Act as the agreement owner. Choose a draft below to test the matching rule. Then switch rules in Verification to see what breaks.']
 main.innerHTML=`<section class="intro">
 <div><div class="eyebrow">THREAD &nbsp; / &nbsp; SYNTHETIC DEMO &nbsp; · &nbsp; 0${step+1} OF 03</div>
 <h1>${titles[step]}</h1><p>${notes[step]}</p><div class="introActions">${step===2?'':('<button id="advance">'+(step?'Make the decision →':'Find the exception →')+'</button>')}
 <button class="ghost" id="reel">▷ &nbsp; Film · 60s</button>${step?'<button class="ghost" id="previous">Back</button>':''}</div></div>
 <div class="paths"><div class="ticket"><small>ORDER ${load.id}</small><strong>${load.a} t</strong>accepted</div>
 <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${[50,150,250].map(y=>'<path d="M0 150 C50 150 50 '+y+' 100 '+y+'"/>').join('')}</svg>
 <div class="heroChoices">${figures.map((f,i)=>`<button data-choice="${i}" ${step===2?'':'disabled'}>${rules[i].name}<strong>${euro(f.amount)}${step===2?' ↗':''}</strong></button>`).join('')}</div></div></section>
 <div class="explore">${[['01','Check the evidence','Reconcile an invoice pack'],['02','Model a business','Interview a print operator'],['03','Test a delay','Follow the cost across jobs'],['04','Ask Thread','Query the active workspace']].map(([n,t,u],i)=>`<button data-explore="${i}"><small>${n} &nbsp; ↗</small><strong>${t}</strong>${u}</button>`).join('')}</div>`
 $(".introActions").insertAdjacentHTML("beforeend",'<button class="ghost" id="company">Ferrybank →</button>');$("#company").onclick=()=>firmView()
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
 all('[data-explore]').forEach((b,i)=>b.onclick=()=>[()=>{go(5);Inbox.loadExample()},()=>{go(4);launchInterview(Interview.demo)},()=>{go(4);lab()},()=>{go(4);askView()}][i]())
}
