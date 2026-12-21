const {rules,sample,parse,find,fits,draft,verify}=Engine
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const main=$('main'),dialog=$('dialog')
const euro=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:n%100?2:0}).format(n/100)
let files,rows,d,rule,test,page,log,version,active
const inputOf=({id,ref,s,a,rate})=>({id,ref,s,a,rate})
let analysis,usingLearned=false,exampleType
let billingSources=[]
function start(texts,target=0,provenance=[]){
 const next=parse(texts)
 billingSources=provenance
 analysis=Discovery.analyze(next)
 usingLearned=false
 exampleType=[sample,Discovery.fixture(),Discovery.fixture(true)].findIndex(f=>f.every((v,i)=>texts[i]===v))
 rows=next;files=texts;d=inputOf(find(rows));test=null;active=null;version=0;log=[]
 const scores=fits(rows);rule=scores[1]===rows.length?1:scores.indexOf(Math.max(...scores))
 $('#source').textContent=(exampleType>=0?'Synthetic data':'Local import')+'  ·  Local only  ·  No live writes'
 if(target===3&&exampleType>=1)d={...inputOf(rows[0]),a:rows[0].s-2}
 go(target)
}
function go(i){
 page=i;all('nav button').forEach((b,j)=>b.setAttribute('aria-current',i===Number(b.dataset.page)?'page':'false'))
 $('#source').textContent=i===5?'Local document review · Session only':(i===4||exampleType>=0?'Synthetic data':'Local import')+'  ·  Local only  ·  No live writes'
 ;[studio,historyView,verification,discoveryView,showWorkspaces,Inbox.render][page]()
 reflectScreen(['studio','records','verification','discovery','workspaces','documents'][i])
}
all('nav button').forEach((b,i)=>b.onclick=()=>go(Number(b.dataset.page)))
function modal(content){
 $('#modal').innerHTML=content
 dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
$('#reset').onclick=()=>{
 modal('<h2>Reset this session?</h2><p>Clear the document inbox, all generated and example workspaces, imports, decisions and test results, then restore the synthetic example. Saved versions stay on this device.</p><button class="primary" id="confirm">Reset demo</button>')
 $('#confirm').onclick=()=>{dialog.close();trial=null;resetFirm();resetWorkspaces();resetBuilder();Inbox.clear();start(sample,page===4?4:0)}
}
$('#guide').onclick=()=>page===4?workspaceGuide():modal(`<div class="label">FIELD GUIDE &nbsp; / &nbsp; 01–03</div><h2>How Thread works</h2>
<p>When a supplier signs for a delivery, the customer may dispute part of it. Which quantity should accounts bill? Past invoices alone can leave several answers open.</p>
<h3>01 &nbsp; Compare rules</h3><p>In Discovery, load the 12-order example or import an agreement to search for conditional policies. Rule studio compares the three basic policies. Thread joins three CSVs by order and docket. It tests three fixed policies and varies accepted quantities to find a case where they disagree. The studio shows a hypothetical change, leaving records intact.</p>
<h3>02 &nbsp; Make a decision</h3><p>Move the slider and inspect a policy. Enter the amount you expect independently. The simulation treats this as the owner's answer for one agreement. Defer if you need more information.</p>
<h3>03 &nbsp; Try to break it</h3><p>Switch policies in Verification. A rule must match every historical draft and the saved answer before you can open a simulated billing workspace. A passing test covers only these examples.</p>
<p>Use fictional data only. Only explicitly saved versions persist on this device. No real invoice is created. This independent project has no affiliation with an ERP provider.</p>`)
const truck=`<svg class="truck" viewBox="0 0 220 92" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
<defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V5" stroke="#90b5ff"/></pattern></defs>
<path opacity=".5" stroke-dasharray="3 4" d="M4 78H216M8 16H212M25 5V88M193 5V88"/>
<path d="M21 21H145L133 56H39Z" fill="url(#hatch)"/><path d="M17 16H150V21H17ZM35 56H186V66H35Z" fill="#3264dd"/>
<path d="M149 59V26H177L193 48V61H186Q174 49 164 62H149Z" fill="#477bef"/>
<path d="M156 32H175L185 46H156ZM157 50H165M191 55H185M28 34H18M25 43H6M152 25V17"/>
<g fill="#234ba6">${[53,82,175].map(x=>`<circle cx="${x}" cy="66" r="12"/><circle cx="${x}" cy="66" r="5"/>`).join('')}</g></svg>`
const lines=`<svg class="lines" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${[48,150,252].map((y,i)=>`<path data-line="${i}" d="M0 150 C54 150 46 ${y} 100 ${y}"/>`).join('')}</svg>`
function studio(){
 main.innerHTML=`<div class="heading"><div><div class="label"><i></i> ${exampleType>=0?'SYNTHETIC SCENARIO':'LOCAL SCENARIO'} &nbsp; / &nbsp; MATERIALS SUPPLY</div><h1>What can we invoice?</h1></div><button id="find">Find a difference <span>↗</span></button></div>
 <button id="discover" class="discover"><b>Rule discovery</b><span>${analysis.model.feature?'A conditional rule explains '+analysis.best+' of '+rows.length+' drafts.':'Can two policies explain what one misses? Explore a 12-order example.'}</span><strong>Explore →</strong></button>
 <div class="grid"><div class="panel board">
 <div class="top"><b>Delivery simulation</b><button class="link" id="past"></button></div>
 <div class="graph">
 <div class="load"><div class="mono">ORDER ${d.id}</div>${truck}<div><strong>${d.s} t</strong> signed</div><div class="rate">${euro(d.rate)} per tonne</div></div>
 ${lines}
 <div class="choices">${rules.map((r,i)=>`<button class="choice" data-rule="${i}"><span class="radio"></span><span>${r.name}<small></small></span><b></b></button>`).join('')}</div>
 </div>
 <div class="slider"><div class="spread"><label for="quantity">Customer accepted</label><strong id="amount"></strong></div><input id="quantity" type="range" min="0" max="${d.s}" value="${d.a}"><div class="spread muted"><span>0 t</span><span id="disputed"></span><span>${d.s} t</span></div></div>
 </div>
 <section class="panel inspector"><div class="top"><b>Draft invoice</b><span class="pill">Preview</span></div><div id="preview" aria-live="polite"></div></section></div>
 <div class="panel evidence" id="evidence"></div>`
 $('#discover').onclick=()=>exampleType===0&&!test&&!log.length?start(Discovery.fixture(),3):go(3)
 $('#past').onclick=()=>go(1)
 $('#quantity').oninput=e=>{d.a=+e.target.value;refresh()}
 all('.choice').forEach((b,i)=>b.onclick=()=>{usingLearned=false;rule=i;refresh()})
 $('#find').onclick=()=>{d=inputOf(find(rows));studio();explain()}
 refresh()
}
function explain(){
 const scores=fits(rows),n=scores.filter(x=>x===rows.length).length
 modal(`<div class="label">SCENARIO SEARCH</div><h2>${new Set(rules.map((_,i)=>draft(d,i).amount)).size} distinct outcomes</h2>
 <p>${n} policies match every source row. ${n<2?'With fewer than two matches, the studio compares all policies for diagnosis.':'Thread compares the matching policies.'} For each order, Thread reduces accepted quantity in steps of roughly one fifth of signed tonnes and counts pairs of rules that disagree. Ties favour fewer changed fields, then higher order value.</p>
 <p>Order ${d.id} originally recorded ${rows.find(x=>x.id===d.id).a} t accepted. The simulation uses ${d.a} of ${d.s} t.</p>
 ${rules.map((r,i)=>line(r.name,euro(draft(d,i).amount))).join('')}<p>This is a bounded search. Only the operator can confirm which rule applies.</p>`)
}
function line(a,b){return `<div class="spread detail"><span>${a}</span><b>${b}</b></div>`}
// Imports reset test, so order and accepted weight identify a scenario within one batch.
function changedScenario(){
 return Boolean(test && (test.input.id!==d.id || test.input.a!==d.a))
}
function restoreSaved(){
 d={...test.input}
 go(0)
}
function refresh(){
 const changed=changedScenario()
 $('#quantity').setAttribute('aria-valuetext',d.a+' tonnes accepted, '+(d.s-d.a)+' tonnes disputed')
 const scores=fits(rows),n=scores.filter(x=>x===rows.length).length
 $('#past').textContent=rows.length+' records ↗'
 $('#quantity').style.setProperty('--pos',(100*d.a/d.s)+'%')
 $('#amount').textContent=d.a+' t'
 $('#disputed').textContent=d.s-d.a+' t disputed'
 all('.choice').forEach((b,i)=>{
  const x=draft(d,i)
  b.setAttribute('aria-pressed',i===rule)
  b.querySelector('small').textContent=x.tonnes+' t billable'
  b.querySelector('b').textContent=euro(x.amount)
  $('[data-line="'+i+'"]').classList.toggle('on',i===rule)
 })
 const x=draft(d,rule)
 $('#preview').innerHTML=`<div class="mono">ORDER ${d.id} &nbsp; / &nbsp; ${d.ref}</div><div class="sum">${euro(x.amount)}</div><p>${x.tonnes} t × ${euro(d.rate)} &nbsp; · &nbsp; Excl. VAT</p>
 ${line('Billing rule',rules[rule].name)}${line('Unbilled',x.unbilled+' t')}${line('Dispute',x.disputed?x.disputed+' t open':'None')}
 <div class="decision"><b>${changed?'Unsaved scenario':test?'Decision saved':'Owner decision needed'}</b><p>${changed?'Your saved decision covers order '+test.input.id+' with '+test.input.a+' t accepted. Review this change to replace it.':test?'Expected '+euro(test.expected)+' for order '+test.input.id+' with '+test.input.a+' t accepted.':d.a===d.s?'Reduce accepted tonnes to test a disputed delivery.':'What amount should accounts draft for this delivery?'}</p>
 <button class="primary" id="decide">${changed?'Review new scenario':test?'View verification':'Record decision'} <span>→</span></button>
 <button class="link" id="later">${changed?'Restore saved delivery':test?'Replace decision':'Defer for review'}</button></div>`
 $('#decide').onclick=()=>test&&!changed?go(2):record()
 $('#later').onclick=()=>{if(changed)return restoreSaved();if(test)return record();log.push({event:'deferred',input:{...d}});go(2)}
 $('#evidence').innerHTML=`<div><div class="mono">HISTORICAL EVIDENCE</div><h3>${n===rules.length?'All three rules fit the history.':n+' of 3 single policies fit.'}</h3></div><p>${n>1?'The old drafts leave the billing policy ambiguous. A disputed load can reveal the difference.':n?'Check the remaining rule with the agreement owner.':'No single policy fits. Check Discovery for conditional rules.'}</p><button id="inspect">Inspect records ↗</button>`
 $('#inspect').onclick=()=>go(1)
}
function record(learned=false){
 modal(`<div class="label">OWNER REVIEW &nbsp; / &nbsp; ${d.id}</div><h2>What should accounts draft?</h2><p>${d.s} t signed · ${d.a} t accepted · ${d.s-d.a} t disputed at ${euro(d.rate)} per tonne. Enter the agreed amount before tax. Thread keeps this answer fixed when you switch rules.</p>
 <form><label for="answer">Expected draft (€)</label><input id="answer" required type="number" step=".01" min="0" max="${d.s*d.rate/100}" placeholder="0.00"><p>${test?'Saving replaces the previous test and closes its workspace. ':''}This simulated decision applies to this example only.</p><button class="primary">Save and verify →</button></form>`)
 $('#answer').focus()
 $('form').onsubmit=e=>{
  e.preventDefault();usingLearned=learned;test={input:{...d},expected:Math.round(Number($('#answer').value)*100),version:++version}
  active=null;log.push({event:'decision',test});dialog.close();go(2)
 }
}
function historyView(){
 const scores=fits(rows)
 main.innerHTML=`<div class="heading"><div><div class="label">01 &nbsp; / &nbsp; SOURCE EVIDENCE</div><h1>Historical records</h1></div><button id="import">Import CSV ↑</button></div>
 <div class="scorecards">${rules.map((r,i)=>`<div class="panel"><div class="mono">${r.name}</div><h2>${scores[i]} / ${rows.length}</h2>drafts explained</div>`).join('')}</div>
 <section class="panel table"><div class="top"><b>Joined deliveries</b><button class="link" id="back">Rule studio →</button></div><p>Choose an order to trace source lines or simulate a change.</p><div class="scroll"><table><thead><tr>${['Order','Docket','Signed','Accepted','Rate / t','Draft','Rules matching'].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>
 ${rows.map((r,j)=>`<tr><td><button class="link" data-row="${j}">${r.id} ↗</button></td><td>${r.ref}</td><td>${r.s} t</td><td>${r.a} t</td><td>${euro(r.rate)}</td><td>${euro(r.actual)}</td><td>${fits([r]).reduce((a,b)=>a+b)} / 3</td></tr>`).join('')}</tbody></table></div></section>`
 $('#back').onclick=()=>go(0)
 $('#import').onclick=importer
 all('[data-row]').forEach((b,j)=>b.onclick=()=>{
  const r=rows[j]
  modal(`<div class="label">ORDER ${r.id}</div><h2>Source evidence</h2>${r.lines.map((l,i)=>`<h3>${names[i]} · line ${l}</h3><code>${files[i].trim().split(/\r?\n/)[l-1]}</code>`).join('')}<p>Draft on file &nbsp; ${euro(r.actual)}</p>${rules.map((p,i)=>line(p.name,euro(draft(r,i).amount))).join('')}<button class="primary" id="simulate">Simulate this delivery →</button>`)
  $('#simulate').onclick=()=>{d=inputOf(r);dialog.close();go(0)}
 })
}
const names=['Orders','Dockets','Drafts']
function importer(){
 modal(`<div class="label">LOCAL CSV IMPORT</div><h2>Load one agreement</h2><p>Use fictional data only. Paste or select three CSV files with the headers below. One delivery per order, 1–100 rows, no quoted fields. Use whole tonnes, decimal euros and unique letters, digits, underscores or hyphens for IDs (14 characters max). Applying clears decisions.</p>
 ${names.map((n,i)=>`<h3>${i+1}. ${n}</h3><input aria-label="${n} file" type="file" accept=".csv"><textarea aria-label="${n} CSV" spellcheck="false"></textarea>`).join('')}
 <p role="alert" id="error"></p><button class="primary" id="apply">Validate and load →</button>`)
 all('textarea').forEach((t,i)=>t.value=files[i])
 all('input[type=file]').forEach((b,i)=>b.onchange=async()=>{
  const f=b.files[0];if(!f)return
  const area=all('textarea')[i];area.value=''
  if(f.size>50000){$('#error').textContent='Maximum file size is 50 KB.';return}
  area.value=await f.text()
 })
 $('#apply').onclick=()=>{try{start(all('textarea').map(t=>t.value),3);dialog.close()}catch(e){$('#error').textContent=e.message}}
}
function evaluate(){
 if(!usingLearned)return verify(rows,test,rule)
 const checks=rows.map(row=>({label:'Order '+row.id,expected:row.actual,actual:Discovery.predict(analysis.model,row).amount}))
 if(test)checks.unshift({label:'Owner decision',expected:test.expected,actual:Discovery.predict(analysis.model,test.input).amount})
 return {checks,remaining:analysis.leaders.length,pass:!!test&&analysis.eligible&&checks.every(c=>c.expected===c.actual)}
}
function policyName(){return usingLearned?describe(analysis.model):rules[rule].name}
function verification(){
 const result=evaluate(),ok=result.checks.filter(c=>c.actual===c.expected).length
 main.innerHTML=`<div class="heading"><div><div class="label">03 &nbsp; / &nbsp; POLICY CHECKS</div><h1>Verification</h1></div><button id="export">Export report ↓</button></div>
 <div class="grid"><section class="panel table"><div class="top"><b>Replay a rule</b><select aria-label="Policy">${rules.map((p,i)=>`<option value="${i}" ${!usingLearned&&rule===i?'selected':''}>${p.name}</option>`).join('')}${analysis.model.feature?'<option value="3" '+(usingLearned?'selected':'')+'>Discovered rule</option>':''}</select></div>
 ${usingLearned?'<p class="notice">'+policyName()+' · '+(analysis.eligible&&test?'Owner answer included below.':reason())+'</p>':''}
 <p>${ok} of ${result.checks.length} checks passed. Switch the rule to compare against fixed expectations.</p>
 <div class="scroll"><table><thead><tr><th>Evidence</th><th>Expected</th><th>Calculated</th><th>Difference</th></tr></thead><tbody>
 ${result.checks.map(c=>`<tr><td>${c.label}</td><td>${euro(c.expected)}</td><td>${euro(c.actual)}</td><td class="${c.actual===c.expected?'green':'red'}">${c.actual===c.expected?'✓ Pass':euro(c.actual-c.expected)}</td></tr>`).join('')}</tbody></table></div></section>
 <div class="panel table"><div class="mono">WORKSPACE &nbsp; / &nbsp; ${test?'V'+version:'PENDING'}</div><h2>${!test?'Decision needed':result.pass?'Ready for review':result.remaining>1?'Still ambiguous':'Rule blocked'}</h2>
 ${changedScenario()?'<p class="notice">Checking the saved delivery. Your studio changes are still unsaved.</p><button class="link" id="restore">Restore saved delivery →</button>':''}
 <p>${test?'Order '+test.input.id+' · '+test.input.a+' of '+test.input.s+' t accepted. Expected '+euro(test.expected)+'.':'No saved answer. Deferred cases cannot open a billing workspace.'}</p>
 <p>${result.pass?'The selected rule matches these examples. Review its calculated billing fields below.':result.remaining>1?'Several rules still fit. Try a partially accepted delivery and replace the saved answer.':'Check your source records and the billing agreement before changing a decision.'}</p>
 <button class="primary" id="open" ${result.pass?'':'disabled'}>Open workspace →</button><button class="link" id="return">Return to studio</button></div></div><div id="workspace"></div>`
 $('select').onchange=e=>{usingLearned=e.target.value==='3';if(!usingLearned)rule=+e.target.value;active=null;verification()}
 if($('#restore'))$('#restore').onclick=()=>{d={...test.input};go(usingLearned?3:0)}
 $('#return').textContent=usingLearned?'Return to discovery':'Return to studio';$('#return').onclick=()=>go(usingLearned?3:0)
 $('#open').onclick=()=>{if(!evaluate().pass)return;active=policyName();log.push({event:'workspace',version,rule:policyName()});workspace();$('#workspace').scrollIntoView({behavior:'smooth'})}
 $('#export').onclick=()=>download('thread-report.json',{units:'EUR cents and whole tonnes',sources:files,billingSources,rows,test,policy:policyName(),result,discovery:analysis,log})
 if(active===policyName()&&result.pass)workspace()
}
function workspace(){
 const r=test.input,selected=usingLearned?Discovery.branch(analysis.model,r):rule,x=draft(r,selected),schema=[
  ['Order',r.id],['Docket',r.ref],[rules[selected].basis,x.tonnes+' t'],['Unit rate',euro(r.rate)],['Draft excluding VAT',euro(x.amount)]]
 $('#workspace').innerHTML=`<div class="grid workspace"><div class="panel table"><div class="mono">GENERATED BILLING WORKSPACE</div><h2>${policyName()}</h2>${schema.map(pair=>line(...pair)).join('')}<button id="saveDraft" class="primary" ${x.amount?'':'disabled'}>Download draft ↓</button></div>
 <div class="panel table"><div class="mono">DISPUTE QUEUE</div><h2>${x.disputed?'1 open item':'No disputes'}</h2>${line('Disputed',x.disputed+' t')}${line('Unbilled',x.unbilled+' t')}<p>${x.disputed?'Obtain supporting evidence for the disputed quantity. Billing alone does not close this item.':'All signed tonnes accepted.'}</p></div></div>`
 $('#saveDraft').onclick=()=>{if(x.amount&&active===policyName()&&evaluate().pass)download('thread-draft.json',{simulation:true,version,policy:policyName(),delivery:r,draft:x,units:'EUR cents and whole tonnes'})}
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function threshold(m,value=m.limit){return m.feature==='rate'?euro(value):value+' t'}
function describe(m){
 if(!m.feature)return rules[m.left].name
 return Discovery.features[m.feature].label+' ≤ '+threshold(m)+' → '+rules[m.left].name+'. Otherwise → '+rules[m.right].name+'.'
}
function reason(){
 const {unique,held,best,gap}=analysis
 if(best<rows.length)return (rows.length-best)+' historical mismatch(es). Inspect the highlighted evidence.'
 if(!unique)return 'Multiple explanations tie. Collect examples where they disagree.'
 if(gap)return 'The cutoff lies in a gap between observed values. Collect evidence inside that gap.'
 if(held!==rows.length)return 'Some predictions change or become unclear when an order is omitted.'
 return 'Every omitted order was predicted correctly. Owner review is still required.'
}
function switchExample(conflict){
 const load=()=>start(Discovery.fixture(conflict),3)
 if(!test&&!log.length&&exampleType>=0)return load()
 modal('<h2>Switch to synthetic records?</h2><p>This replaces the current import and clears saved decisions.</p><button class="primary" id="switch">Load example</button>')
 $('#switch').onclick=()=>{dialog.close();load()}
}
function discoveryView(){
 const {model:m,held,best,baseline,searched,leaders,eligible,validations}=analysis
 const title=!analysis.unique?'Competing explanations':!m.feature?'One billing policy fits best':Discovery.features[m.feature].label+' ≤ '+threshold(m)
 const fmt=(i)=>rules[i].name
 const conflict=exampleType===2
 const order=rows.map((r,j)=>({r,j,p:Discovery.predict(m,r).amount})).sort((a,b)=>Number(b.r.actual!==b.p)-Number(a.r.actual!==a.p))
 main.innerHTML=`<div class="heading"><div><div class="label"><i></i> ${exampleType>=0?'SYNTHETIC':'LOCAL'} &nbsp; / &nbsp; ${rows.length} DELIVERIES</div><h1>Rule discovery</h1></div><div class="actions"><button id="sampleSet">${conflict?'Restore example':exampleType===1?'Introduce an exception':'Load 12-order example'}</button><button id="import">Import CSV ↑</button></div></div>
 ${billingSources.length?'<p class="notice">Linked from Documents · Select any order below to inspect the source file and page. <button class="link" id="backInbox">Return to inbox →</button></p>':''}
 <div class="grid">
 <section class="panel learn"><div class="top"><b>${leaders.length>1?'One of '+leaders.length+' tied models':'Best historical fit'}</b><button class="link" id="method">How it works ↗</button></div>
 <div class="learnBody"><div class="label">${eligible?'READY FOR REVIEW':'NEEDS EVIDENCE'}</div><h2>${title}</h2>
 ${m.feature?`<div class="branches">${[m.left,m.right].map((r,i)=>`<div><div class="mono">${Discovery.features[m.feature].label} ${i?'>':'≤'} ${threshold(m)}</div><h3>${fmt(r)}</h3><span>${i?m.high:m.low} distinguishing orders</span></div>`).join('')}</div>`:`<p>${leaders.map(describe).join(' · ')}</p>`}
 <p>${reason()}</p>
 ${[['Best single policy',baseline],['Best historical fit',best],['Held-out predictions',held]].map(([label,n])=>`<div class="metric"><span>${label}</span><div><div style="width:${n*100/rows.length}%"></div></div><b>${n} / ${rows.length}</b></div>`).join('')}
 <p>Each held-out prediction uses a fresh search without that order. Ties with different predictions count as unresolved.</p></div></section>
 <section class="panel table"><div class="mono">TEST A DELIVERY</div><h2 id="prediction"></h2>
 <label for="loadId">Based on order</label><select id="loadId">${rows.map((r,i)=>`<option value="${i}" ${r.id===d.id?'selected':''}>${r.id} · ${r.s} t at ${euro(r.rate)}/t</option>`).join('')}</select>
 <div class="slider"><div class="spread"><label for="trial">Disputed weight</label><b id="trialValue"></b></div><input id="trial" type="range" min="0" max="${d.s}" value="${d.s-d.a}"></div>
 <div id="logic" aria-live="polite"></div><button class="primary" id="review" ${eligible?'':'disabled'}>Record owner decision →</button>
 <button class="link" id="report">Export analysis ↓</button></section></div>
 <section class="panel table workspace"><div class="top"><b>Order evidence</b><button class="link" id="sources">Source records ↗</button></div>
 <p>Select any order to see its original CSV lines. The simulation above leaves historical drafts unchanged.</p>
 <div class="scroll"><table><thead><tr><th>Order</th><th>Disputed</th><th>Policy used</th><th>Draft on file</th><th>Fitted draft</th><th>Held out</th><th>Difference</th></tr></thead><tbody>
 ${order.map(({r,j,p})=>`<tr><td><button class="link" data-trace="${j}">${r.id} ↗</button></td><td>${r.s-r.a} t</td><td>${fmt(Discovery.branch(m,r))}</td><td>${euro(r.actual)}</td><td>${euro(p)}</td><td>${validations[j]===null?'Unresolved':euro(validations[j])}</td><td class="${p===r.actual?'green':'red'}">${p===r.actual?'✓ Match':euro(p-r.actual)}</td></tr>`).join('')}</tbody></table></div></section>`
 if($('#backInbox'))$('#backInbox').onclick=()=>go(5)
 function preview(){
  const p=Discovery.predict(m,d)
  $('#trial').style.setProperty('--pos',(100*p.disputed/d.s)+'%')
  $('#trialValue').textContent=p.disputed+' t'
  $('#prediction').textContent=euro(p.amount)
  $('#logic').innerHTML=line('Accepted',d.a+' t')+line('Policy',fmt(Discovery.branch(m,d)))+line('Billable',p.tonnes+' t')+'<p>'+(eligible?'Hypothetical draft, excluding VAT.':'Preview only. This explanation has unresolved evidence.')+'</p>'
 }
 preview()
 $('#trial').oninput=e=>{d.a=d.s-Number(e.target.value);preview()}
 $('#loadId').onchange=e=>{d=inputOf(rows[+e.target.value]);discoveryView()}
 $('#sampleSet').onclick=()=>switchExample(exampleType===1)
 $('#sources').onclick=()=>go(1)
 $('#review').onclick=()=>{if(eligible){if(!m.feature)rule=m.left;record(!!m.feature)}}
 $('#report').onclick=()=>download('thread-discovery.json',{units:'EUR cents and whole tonnes',sources:files,billingSources,rows,analysis,policies:rules.map(r=>r.name),description:describe(m),predictions:rows.map(r=>Discovery.predict(m,r))})
 $('#import').onclick=importer
 $('#method').onclick=()=>modal(`<div class="label">METHOD &nbsp; / &nbsp; ${searched} CANDIDATES</div><h2>How the rule was found</h2><p>First compare signed quantity, accepted quantity and holding a disputed load. Then try splitting orders at observed disputed weights, signed weights or rates. Each side needs at least two drafts that support its policy over the other side’s policy.</p><p>Rank by exact matches in cents. Prefer a single policy on equal fit. A tied result, a gap between adjacent cutoff values, a draft mismatch or an unsuccessful held-out check prevents approval here.</p><p>These are patterns in the supplied drafts. A price or quantity may coincide with a policy change by chance. Confirm the actual agreement before relying on it.</p><h3>Leading explanations</h3>${leaders.slice(0,8).map(x=>'<p>'+describe(x)+'</p>').join('')}${leaders.length>8?'<p>Export analysis for all alternatives.</p>':''}`)
 all('[data-trace]').forEach(b=>b.onclick=()=>{
  const j=Number(b.dataset.trace),r=rows[j],origin=billingSources.find(x=>x.id===r.id)
  modal(`<div class="label">ORDER ${r.id}</div><h2>Why this amount?</h2>${origin?'<p>'+safe(origin.invoice+' · '+origin.invoiceSource)+'<br>'+safe(origin.deliverySource)+(origin.corrected?' · Corrected in inbox':'')+'</p>':''}
  <p>${describe(m)}</p>${m.feature?line(Discovery.features[m.feature].label,threshold(m,Discovery.features[m.feature].value(r))):''}
  ${line('Policy',fmt(Discovery.branch(m,r)))}${line('Calculated',euro(Discovery.predict(m,r).amount))}${line('On file',euro(r.actual))}
  ${r.lines.map((l,i)=>`<h3>${names[i]} · line ${l}</h3><code>${files[i].trim().split(/\r?\n/)[l-1]}</code>`).join('')}
  <button class="primary" id="tryRow">Test this delivery →</button>`)
  $('#tryRow').onclick=()=>{dialog.close();d=inputOf(r);discoveryView();$('#loadId').focus()}
 })
}
sector=0
start(location.hash==='#discovery'?Discovery.fixture():sample,0)
$('#sideMenu').onclick=()=>toggleRail(!document.body.classList.contains('railOpen'))
$('#shade').onclick=()=>toggleRail(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('railOpen')){toggleRail(false);$('#sideMenu').focus()}})
$('.brand').onclick=home
all('.sections a').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();navigate(a.dataset.route)
})
$('#labMenu').onclick=()=>navigate('lab')
$('#how').onclick=()=>{modal('<h2>How Thread works</h2><p>Select an order to check its docket. Changing the accepted weight clears any approval. Compare what past invoices tell you with what the customer agreed. Test a change before approving a draft.</p><p>No invoice is sent. The engineering lab holds the other experiments.</p><button class="primary" id="howStart">Order walkthrough →</button>');$('#howStart').onclick=()=>{trial=newTrial();navigate('demo')}}
window.addEventListener('popstate',()=>navigate(location.hash.slice(1),false))
navigate(location.hash.slice(1),false)
