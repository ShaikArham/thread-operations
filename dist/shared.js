const TeamRoom=(()=>{
 const screens={'':'Overview',company:'Dispatch',orders:'Order review',deliveries:'Deliveries',documents:'Documents',rules:'Rule replay',team:'Team',activity:'Activity',data:'Import & export',lab:'Tools',shared:'Team room'}
 let active=false,screen='shared',lastOrder
 try{lastOrder=sessionStorage.getItem('thread-order')}catch{}
 try{active=localStorage.getItem('thread-shared')==='on'}catch{}
 function mode(on){
  if(!on)try{sessionStorage.removeItem('thread-order')}catch{}
  active=on
  try{localStorage.setItem('thread-shared',on?'on':'off')}catch{}
  document.body.classList.toggle('connected',on)
 }
 function handles(route){return route==='shared'||active&&Object.hasOwn(screens,route)}
 let polling,footer,room,tab,selected,timer,generation=0,busy,dirty,stale
 const stop=()=>{clearInterval(timer);generation++;room=null;polling=false
 if(footer){$('#source').textContent=footer;footer=null}}
 const btn=(key,label,style='')=>`<button type="button" class="${style}" data-room="${key}">${label}</button>`
 const time=t=>new Date(t).toLocaleString('en-IE',{dateStyle:'short',timeStyle:'short'})
 const role=()=>room.people.find(m=>m.id===room.me).role
 const owner=()=>role()==='Owner'
 const canEdit=()=>owner()||role()==='Dispatch'
 const status=o=>room.holds?.[o.id]?'On hold':o.approved?'Approved':o.submission?'In review':o.returnReason?'Returned':o.stage
 const person=id=>room.book.customers.find(c=>c.id===id).name
 const info=message=>{let node=$('#roomInfo');if(node)node.textContent=message}
 function showCode(code,role){
  modal(`<h2>${role} access</h2><p>${role==='Profile'?'Store this sign-in code privately. Using it restores your seat and ends the previous session. Valid for 30 days.':role==='Owner'?'Keep this recovery code private. Using it in another browser removes your owner access here. Valid for 30 days.':'Give this code only to the intended teammate. Open Team room in a different browser or device to join within 24 hours.'} Visible once, usable once.</p><input aria-label="Private code" id="roomCode" readonly value="${safe(code)}"><button id="copyAccess" class="primary">Copy code</button>`)
  $('#copyAccess').onclick=async e=>{
   try{await navigator.clipboard.writeText(code);e.target.textContent='Copied'}
   catch{$('#roomCode').select();e.target.textContent='Selected for copying'}
  }
  dialog.addEventListener('close',()=>$('#roomCode')?.remove(),{once:true})
 }
 async function sync(body,poll=false){
  if(!poll&&polling){generation++;busy=polling=false}
  if(busy||poll&&(!room||stale||document.hidden||dialog.open))return
  const token=generation
  busy=true
  polling=poll
  if(!poll)$('#room').inert=true
  try{
   if(['register','login'].includes(body?.action)){
    const register=body.action==='register'
    const result=await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:body.action+'Options',rev:room?.rev})})
    const optionsJSON=await result.json()
    if(!result.ok)return info(optionsJSON.error)
    try{
     if(!window.SimpleWebAuthnBrowser)await import('./vendor/passkey.js')
     const response=await window.SimpleWebAuthnBrowser[register?'startRegistration':'startAuthentication']({optionsJSON})
     if(token!==generation)return
     body={action:body.action,response,challenge:optionsJSON.challenge}
    }catch{return info('Passkey cancelled or unavailable. Use a private code instead.')}
   }
   const res=await fetch('/api/workspace'+(poll?'?rev='+room.rev:''),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,rev:room?.rev})}:{cache:'no-store'})
   const data=await res.json()
   if(token!==generation)return
   if(res.status===401&&!['join','login'].includes(body?.action)){if(dialog.open&&$('#roomCode'))dialog.close();const lost=!!room;room=null;mode(false);lastOrder=null;draw();if(lost)info(data.error);return}
   if(!res.ok){
    if(res.status===409)stale=true
    info(data.error||'Unable to save. Refresh and check your order.')
    return
   }
   if(poll&&!data.book){if(!dirty&&!stale)info('');return}
   if(poll&&(dialog.open||dirty||$('#room')?.querySelector('input:focus,select:focus'))){stale=true;info('New changes available. Copy any unsaved text, then refresh.');return}
   room=data.book?data:null
   mode(!!room)
   if(!room||['create','join','login'].includes(body?.action))selected=lastOrder=null
   if(['book','batch'].includes(body?.action)){selected=room.book.orders.at(-1).id;tab='Orders'}
   if(!room)tab='Orders'
   draw()
   if(poll)info('Updated · '+safe(room.history[0].action)+(room.history[0].order?' · #'+room.history[0].order:''))
   if(data.invite){showCode(data.invite,body.action==='backup'?'Profile':body.role);delete data.invite}
   else if(body&&room)info('Saved · revision '+room.rev)
  }catch{if(token===generation)info('Connection interrupted. Refresh to check the latest saved version.')}
  finally{if(token===generation){busy=polling=false;$('#room').inert=false}}
 }
 function start(){
  return `<div class="rmSplit"><article><img src="art-truck.svg" alt=""><h2>Run a delivery together</h2><p>Start with four fictional orders. Send a draft to Accounts, review the agreement on another device and see the decision here.</p>${btn('create','Create workspace','solid')}<p>Saved separately from the local demo. Keep your browser cookie and generate a recovery code in People.</p></article>
  <article><img src="art-check.svg" alt=""><h2>Join a teammate</h2><form data-form="join"><label>Invitation or sign-in code<input required name="invite" autocomplete="off" type="password" placeholder="Paste private code"></label><button>Join workspace</button></form><div class="rmActions">${btn('login','Sign in with passkey')}</div><p>Each browser profile holds one seat for up to 30 days per sign-in. Anyone with the code can claim it.</p></article></div>`
 }
 function nameOf(id){
  const m=room.people.find(m=>m.id===id)
  return m?.alias?safe(m.alias)+' · '+id:id
 }
 function people(){
  const mine=room.people.find(m=>m.id===room.me)
  return `<article><h2>Workspace access</h2>${room.people.map(m=>`<div class="rmLine"><b>${m.role} · ${m.id}${m.alias?' · '+safe(m.alias):''}${m.id===room.me?' · You':''}</b>${owner()&&m.id!==room.me?`<form class="rmActions" data-form="role"><input name="target" type="hidden" value="${m.id}"><select aria-label="Role for ${m.id}" name="role">${['Viewer','Dispatch','Accounts'].map(r=>`<option ${m.role===r?'selected':''}>${r}</option>`).join('')}</select><button>Change role</button>${btn('revoke/'+m.id,'Remove')}</form>`:''}</div>`).join('')}
  <h3>My profile</h3><form data-form="profile"><label>Fictional alias<input name="alias" maxlength="24" minlength="2" required value="${safe(mine.alias||'')}" placeholder="Yard lead"></label><button>Save alias</button></form>
  <p>${room.expires?'Session expires '+time(room.expires)+'. ':''}A sign-in code restores this seat on another device. Generating one replaces your previous code. Keep it private.</p>
  <div class="rmActions">${btn('backup','Create sign-in code')}${room.hasPasskey||room.backupUntil>Date.now()?btn('lock','Sign out'):''}</div>
  <h3>Passkey</h3><p>Use your device unlock to return to this workspace. Keep a backup code in case you lose access.</p>${room.hasPasskey?btn('removeKey','Remove passkey'):btn('register','Add passkey')}
  ${owner()?`<h3>Invite a teammate</h3><p>Dispatch manages deliveries. Accounts approves or returns drafts. Viewers can read orders and notes.</p><div class="rmActions">${['Accounts','Dispatch','Viewer'].map(r=>btn('invite/'+r,'Invite '+r)).join('')}</div>
  ${room.invites.map(i=>`<div class="rmLine">${i.role} code expires ${time(i.until)}${btn('revoke/'+i.id,'Cancel code')}</div>`).join('')}
  <h3>Owner recovery</h3><p>Generate one private backup code before clearing cookies. Replacing it cancels any previous code. Using it moves ownership to that browser.</p><div class="rmActions">${btn('invite/Owner','Generate recovery code')+btn('delete','Delete workspace','danger')}</div>`:btn('logout','Leave workspace')}</article>`
 }
 function events(id){
  return room.history.filter(x=>!id||x.order===id).map(x=>`<div class="rmEvent"><small>${time(x.at)} · ${x.role} ${nameOf(x.by)}</small><div>${x.order&&!id?btn('open/'+x.order,'#'+x.order):''} <b>${safe(x.action)}</b> ${x.amount!=null?euro(x.amount):''} ${x.action==='correct'?x.old+' → '+x.accepted+' t':''} ${x.cleared?' · Approval cleared':''}</div>${x.note?`<q>${safe(x.note)}</q>`:''}</div>`).join('')||'<p>No activity yet.</p>'
 }
 const num=(key,label,value,min,max,step=1)=>`<label>${label}<input required type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
 function booking(){
  return `<article><h2>Book a delivery</h2><form data-form="book"><label>Customer<select name="customer">${room.book.customers.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label><label>Truck<select name="truck"><option>T1</option><option>T2</option></select></label>${num('slot','Departure hour',14,6,19)+num('tonnes','Tonnes',20,1,100)+num('rate','Euro per tonne',80,0.01,10000,0.01)}<button class="solid">Book delivery</button></form></article>`
 }
 function dashboard(){
  const stages=room.insights?.pipeline||[]
  return `<div class="rmSplit"><article><small>Current register · ${room.book.orders.length} orders</small><h2>Delivery pipeline</h2>${stages.map(({label,ids,cents},i)=>`<details class="rmStage"><summary>${label} · ${ids.length} ${[0,2].includes(i)?'':' · '+euro(cents)}<span><i style="width:${100*ids.length/room.book.orders.length}%"></i></span></summary><div class="rmActions">${ids.map(id=>btn('open/'+id,'#'+id)).join('')||'No orders'}</div></details>`).join('')}<p>Open a stage to inspect its orders. Amounts represent fictional draft values. Held and undelivered orders are excluded from amounts.</p></article>${exceptions()}</div>`
 }
 function tasks(){
  const mine=room.book.orders.filter(o=>o.assignee===room.me)
  const waiting=room.book.orders.filter(o=>!o.assignee&&!o.approved)
  const list=rows=>rows.map(o=>`<div class="rmLine">${btn('open/'+o.id,'#'+o.id+' · '+person(o.customer))}<span>${status(o)} · ${nextStep(o)}</span></div>`).join('')||'<p>Nothing waiting.</p>'
  return `<article><h2>Assigned to me</h2>${list(mine)}<h3>Unassigned work</h3>${list(waiting)}</article>`
 }
 function nextStep(o){
  return o.approved?'Complete':o.submission?'Review draft':o.returnReason?'Check return note':o.stage==='Scheduled'?'Dispatch truck':o.stage==='Dispatched'?'Confirm delivery':o.a<o.s?'Verify disputed tonnes':'Prepare draft'
 }
 function assignment(o){
  if(o.approved)return ''
  const eligible=room.people.filter(m=>o.submission?m.role==='Accounts':['Owner','Dispatch'].includes(m.role))
  const edit=canEdit()||role()==='Accounts'&&o.submission
  return `<div class="rmTask"><small>${nextStep(o)} · ${o.assignee?nameOf(o.assignee):'Unassigned'}</small>${o.returnReason?`<q>${safe(o.returnReason)}</q>`:''}${edit&&eligible.length?`<form data-form="assign" class="rmActions"><select aria-label="Assign to" name="target">${eligible.map(m=>`<option value="${m.id}" ${m.id===o.assignee?'selected':''}>${m.role} · ${nameOf(m.id)}</option>`).join('')}</select><button>Assign</button></form>`:''}</div>`
 }
 function journey(o){
  const step=o.approved?4:o.submission?3:o.stage==='Delivered'?2:o.stage==='Dispatched'?1:0
  return `<ol class="rmJourney" aria-label="Delivery progress">${['Booked','En route','Delivered','Review','Approved'].map((t,i)=>`<li class="${i<=step?'done':''}" ${i===step?'aria-current="step"':''}><i>${i<step?'✓':''}</i>${t}</li>`).join('')}</ol>`
 }
 function orders(){
  const rows=room.book.orders.slice()
  if(screen==='company')rows.sort((a,b)=>Number(a.stage==='Delivered')-Number(b.stage==='Delivered')||a.slot-b.slot)
  if(screen==='deliveries')rows.sort((a,b)=>Number(!!b.submission)-Number(!!a.submission))
  const o=rows.find(x=>x.id===selected)||rows.find(x=>x.submission)||rows[2]
  selected=o.id
  const p=Contracts.run(o,'clean'),hold=!p.ok||p.policy===2&&o.a<o.s
  let actions=''
  if(o.submission)actions=`<p>Sent by ${o.submission.by} · Locked for Accounts</p>`+(role()==='Accounts'?btn('approve','Approve '+euro(o.submission.amount),'solid')+btn('return','Return draft'):'')
  else if(canEdit()){
   if(o.stage==='Scheduled')actions=btn('dispatch','Dispatch truck','solid')+num('value','Departure hour',o.slot,6,19)+btn('schedule','Reschedule')
   if(o.stage==='Dispatched')actions=btn('receive','Record delivery','solid')
   if(o.stage==='Delivered')actions=(!o.approved&&!hold?btn('submit','Send to Accounts','solid'):'')+num('value','Accepted tonnes',o.a,0,o.s)+btn('correct',o.approved?'Reopen & correct':'Correct weight')
  }
  if(room.holds?.[o.id])actions=`<p role="status">${room.holds[o.id]} · Billing blocked</p>`+btn('tab/Evidence','Check documents')+(o.submission?(role()==='Accounts'?btn('return','Return draft'):''):canEdit()?num('value','Accepted tonnes',o.a,0,o.s)+btn('correct','Correct weight'):'')
  return `<div class="rmSplit ledger"><article class="rmList"><h2>${screen==='company'?'Truck schedule':screen==='deliveries'?'Billing queue':'Deliveries'}</h2><input id="rmSearch" type="search" aria-label="Filter deliveries" placeholder="Find an order or customer"><small id="rmMatches" role="status"></small>${rows.map(x=>btn('open/'+x.id,`<b>#${x.id} · ${person(x.customer)}</b><small>${x.truck} · ${x.slot}:00 · ${status(x)}</small>`,x===o?'chosen':'')).join('')}</article>
  <article id="rmDetail"><img class="rmArt" alt="" src="art-${o.approved?'check':o.stage==='Delivered'?'invoice':'truck'}.svg"><small>${status(o)} · ${o.truck} / ${o.slot}:00</small><h2>#${o.id} · ${person(o.customer)}</h2>
  <p>${o.s} t booked · ${euro(o.rate)}/t · Docket ${o.ref}</p>${journey(o)}
  ${o.stage==='Delivered'?`<div class="rmBill"><small>${o.a} of ${o.s} t accepted · ${o.approved?'Approved':'Draft'}</small><strong>${room.holds?.[o.id]||hold?'On hold':euro(o.approvedCents??p.amount)}</strong>${room.holds?.[o.id]?'Check the customer controls below.':hold?'Resolve the disputed quantity before submitting.':p.evidence[0].id+' · '+p.evidence[0].text}</div>`:''}
  <div class="rmActions">${actions}</div>${assignment(o)}
  ${role()==='Viewer'?'<p>Read-only access</p>':'<label>Handover note · Required to return or reopen<input name="note" maxlength="180" placeholder="Use fictional details only"></label>'+btn('note','Add note')}
  ${o.approvedBy?`<p>Approved by ${nameOf(o.approvedBy)} · ${o.approvalProof?.length||0} checked docket(s)</p>`:''}<h3>Order history</h3>${events(o.id)}</article></div>`
 }
 function documents(o){
  const files=(room.documents||[]).filter(d=>d.order===o.id)
  return `<h3>Saved evidence</h3>${files.map(d=>{
   const mismatch=d.amount!=null?Contracts.run(o,'clean').amount!==d.amount:d.signed!==o.s||d.accepted!==o.a
   return `<div class="rmFile"><small>${d.format.toUpperCase()} · ${d.checked?'Server-checked weights':'Browser extraction'} · ${nameOf(d.by)} · ${time(d.at)}</small><b>${d.amount!=null?euro(d.amount):d.accepted+' of '+d.signed+' t'} · ${mismatch?'Check difference':'Matches register'}</b><div class="rmActions"><a href="/api/workspace?file=${d.key}" download>Download original</a>${o.approvalProof?.includes(d.fingerprint)?'<small>Retained with approval</small>':owner()||d.by===room.me?btn('removeFile/'+d.key,'Remove'):''}</div></div>`
  }).join('')||'<p>No files saved yet.</p>'}
  ${role()==='Viewer'?'':`<label>Extract a fictional docket or invoice<input id="rmFile" type="file" accept=".csv,.xlsx,.txt,.pdf"></label><p>Up to 24 KiB. Use one matching order and docket. Only a CSV checked by the server can satisfy a required proof control. Only save files you trust. Everyone in the workspace can download the original.</p><a download href="sample-103.csv">Example for #103</a><div id="rmPreview" role="status"></div>`}`
 }
 async function extract(input,o){
  const preview=$('#rmPreview'),file=input.files[0],gen=generation
  preview.textContent='Reading locally…'
  try{
   if(!file||file.size>24576)throw Error('Choose a file up to 24 KiB.')
   const raw=new Uint8Array(await file.arrayBuffer())
   const data=await Documents.read(file.name,raw.slice())
   if(gen!==generation||!preview.isConnected||file!==input.files[0])return
   const matches=[...data.deliveries,...data.invoices].filter(r=>r.id===o.id&&r.ref===o.ref)
   if(matches.length!==1)throw Error('Expected one matching record for #'+o.id+' and '+o.ref+'.')
   const r=matches[0],invoice=r.amount!=null
   if(invoice?!/^\d+(\.\d{1,2})?$/.test(r.amount):![r.signed,r.accepted].every(v=>/^\d+$/.test(v)))throw Error('Missing or invalid amount or weights.')
   const fields=invoice?{amount:Math.round(+r.amount*100)}:{signed:+r.signed,accepted:+r.accepted}
   preview.innerHTML=`<p>Found #${o.id} · ${o.ref} · ${invoice?euro(fields.amount):fields.accepted+' of '+fields.signed+' tonnes'}. Saving includes the entire file. Order values stay unchanged.</p><button class="solid" type="button">Save original &amp; fields</button>`
   preview.querySelector('button').onclick=()=>sync({action:'attach',id:o.id,ref:o.ref,format:file.name.split('.').pop().toLowerCase(),bytes:btoa(String.fromCharCode(...raw)),...fields})
  }catch(e){preview.textContent=e.message}
 }

 function evidence(o){
  const p=Contracts.run(o,'clean'),doc=p.evidence[0]
  return `<div class="rmSplit"><article><small>Delivery docket · ${o.ref}</small><h2>${person(o.customer)}</h2><p>#${o.id} · Truck ${o.truck} at ${o.slot}:00</p><p>${o.s} tonnes booked at ${euro(o.rate)}/t</p><b>${o.stage==='Delivered'?o.a+' t accepted · '+(o.s-o.a)+' t disputed':'Delivery unconfirmed'}</b>${documents(o)}<h3>Evidence trail</h3>${events(o.id)}</article><article><small>Agreement · ${doc.id}</small><h2>Customer terms</h2><p>${doc.text}</p><p>Effective ${doc.from} to ${doc.until} (exclusive)</p>${btn('tab/Replay','Replay terms','solid')} ${btn('tab/Orders','Review order')}</article></div>`
 }
 function discovery(o){
  const ev=room.insights?.evidence.find(x=>x.customer===o.customer)
  if(!ev)return ''
  return `<article><small>Rule discovery · ${person(o.customer)}</small><h2>${ev.count===0?'No recorded approvals':ev.examples.length===1?'One matching calculation':ev.examples.length?'Several calculations still fit':'No matching calculation'}</h2><p>${ev.count} saved approval(s) with recorded amounts. This compares four known calculations. Approvals generated by Thread are a consistency check, not independent evidence of customer intent.</p>
  <h3>What would separate the rules?</h3><p>20 t delivered, 16 accepted at €80/t. Ask which figure the customer expects.</p>
  ${ev.examples.map(x=>`<div class="rmLine"><span>${x.name}</span><b>${euro(x.value)}</b></div>`).join('')||'<p>Review the signed terms with Accounts.</p>'}
  <p>The agreement remains authoritative. No rule is changed automatically.</p></article>`
 }
 function exceptions(){
  const rows=room.insights?.exceptions||[]
  return `<article><h2>Exceptions</h2>${rows.map(x=>`<div class="rmLine">${btn('open/'+x.id,'#'+x.id+' · '+x.reason)}<span>${person(room.book.orders.find(o=>o.id===x.id).customer)}</span></div>`).join('')||'<p>No open exceptions.</p>'}</article>`
 }
 function controls(o){
  const g=room.book.guards?.[o.customer]||{limit:100,proof:false,block:false}
  return `<article class="rmControls"><small>Shared controls · ${person(o.customer)}</small><h2>When should billing stop?</h2><p>Changes apply to open orders, including pending drafts. Approved amounts stay fixed. Only the owner can change these checks.</p>
  <form data-form="guard"><fieldset ${owner()?'':'disabled'}>${num('limit','Maximum disputed tonnes',g.limit,0,100)}
  <label><input type="checkbox" name="proof" ${g.proof?'checked':''}> Require a matching CSV docket</label>
  <label><input type="checkbox" name="block" ${g.block?'checked':''}> Block conflicting evidence</label>
  ${owner()?'<button class="solid">Save customer controls</button>':''}</fieldset></form></article>`
 }
 function replay(o){
  return `<div class="rmSplit"><article><small>What-if analysis · No order changes</small><h2>Test the agreement for #${o.id}</h2><label>Evidence scenario<select id="scenarioChoice">${Object.entries(Contracts.scenarios).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><div id="rmReplay"></div>${btn('tab/Evidence','Check evidence')} ${btn('tab/Orders','Open order')}</article>${discovery(o)}</div>${controls(o)}`
 }
 function runReplay(o){
  const select=$('#scenarioChoice')
  select.onchange=()=>{
   const p=Contracts.run(o,select.value)
   $('#rmReplay').innerHTML=`<div class="rmBill"><small>${o.a} of ${o.s} t · ${euro(o.rate)}/t</small><strong>${!p.ok?'Review required':p.policy===2&&o.a<o.s?'On hold':euro(p.amount)}</strong>${safe(p.reason||p.evidence[0].text)}</div><h3>Worked examples</h3>${p.checks.map(x=>`<p>${x.a} of ${x.s} t · Expected ${euro(x.expected)} · Calculated ${euro(x.actual)} · ${x.pass?'Pass':'Check'}</p>`).join('')||'<p>No validated examples.</p>'}`
  }
  select.onchange()
 }
 function tools(){
  return `<article><h2>Workspace tools</h2><div class="rmActions">${btn('go/documents','Inspect evidence')+btn('go/rules','Test agreements')+btn('go/data','Export records')+btn('go/team','Team access')}</div><h3>Local experiments</h3><p>Try the learning engine, import samples and simulations on isolated local data. Return to Team room to resume shared work.</p>${btn('sandbox','Open local lab')}</article>`
 }
 function exchange(){
  return `<article><h2>Delivery register</h2><p>Download revision ${room.rev} with order status and amounts. Notes and access codes are excluded.</p>${btn('export','Export CSV','solid')}${canEdit()?`<h3>Book a batch</h3><p>Paste up to 20 fictional bookings. Columns are customer (C01 or C02), truck (T1 or T2), departure hour, tonnes and rate in cents. All rows must pass before any are saved.</p><form data-form="batch"><label>Comma-separated rows<textarea name="csv" required maxlength="1200" placeholder="C01,T1,14,20,8000"></textarea></label><button>Save bookings</button></form>`:''}<h3>Private file inspection</h3><p>Raw spreadsheets and PDFs stay on this device.</p>${btn('inspect','Open local import')}</article>`
 }
 function exportOrders(){
  const rows=reviewOrders(room.book).map(({o,amount,status:s})=>[o.id,o.ref,o.customer,o.truck,o.slot,o.s,o.stage==='Delivered'?o.a:'',o.rate,room.holds?.[o.id]?'On hold':o.submission?'In review':s,o.stage==='Delivered'&&!room.holds?.[o.id]&&s!=='On hold'?amount:''].join(','))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([['order,docket,customer,truck,hour,tonnes,accepted,rate_cents,status,draft_cents',...rows].join('\r\n')],{type:'text/csv'}))
  a.download='thread-orders-r'+room.rev+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }

 function draw(){
  dirty=stale=false
  const tabs=screen==='shared'?['Orders','People','Activity']:['Orders','Evidence','Replay','Activity']
  if(room){
   const o=room.book.orders.find(x=>x.id===selected)||room.book.orders.find(x=>x.submission)||room.book.orders[2]
   selected=lastOrder=o.id
   try{sessionStorage.setItem('thread-order',o.id)}catch{}
   if(!tabs.includes(tab)&&tab!=='New delivery')tabs.unshift(tab)
  }
  if(!tabs.includes('Dashboard'))tabs.push('Dashboard')
  if(!tabs.includes('Exceptions'))tabs.push('Exceptions')
  if(!tabs.includes('Tasks'))tabs.push('Tasks')
  if(room&&canEdit())tabs.push('New delivery')
  const host=$('#roomBody')
  if(!room){$('#room h1').textContent='Team room';host.innerHTML=start();info('');return}
  $('#room h1').textContent=({Dashboard:'Dashboard',Tasks:'My tasks',Exceptions:'Exceptions','New delivery':'New delivery',Replay:'Rule replay',Evidence:'Documents',People:'Team',Activity:'Activity',Orders:['company','orders','deliveries'].includes(screen)?screens[screen]:'Orders'})[tab]||screens[screen]
  if(screen==='shared'&&tab==='Orders')$('#room h1').textContent='Team room'
  const o=room.book.orders.find(x=>x.id===selected)
  const panels={Dashboard:dashboard,Exceptions:exceptions,Tasks:tasks,Orders:orders,People:people,Activity:()=>'<article><h2>Recent activity</h2>'+events()+'</article>','New delivery':booking,Evidence:()=>evidence(o),Replay:()=>replay(o),Data:exchange,Tools:tools,Overview:()=>'<div id="sharedMap"></div>'}
  host.innerHTML=`<div class="rmLine rmMeta"><label><span>Working order</span><select id="rmOrder">${room.book.orders.map(x=>`<option value="${x.id}" ${x===o?'selected':''}>#${x.id} · ${person(x.customer)} · ${status(x)}</option>`).join('')}</select></label><small>${role()} · ${nameOf(room.me)} · Revision ${room.rev}</small>${btn('local','Local demo')}</div><div class="rmActions rmTabs">${tabs.map(t=>btn('tab/'+t,t==='Tasks'?t+' · '+room.book.orders.filter(o=>o.assignee===room.me).length:t,t===tab?'solid':'')).join('')}</div>${panels[tab]()}`
  $('#rmOrder').onchange=e=>{
   if(dirty&&!confirm('Discard unsaved input?')){e.target.value=selected;return}
   selected=e.target.value;draw()
  }
  all('.rmTabs button').forEach(el=>el.setAttribute('aria-pressed',String(el.classList.contains('solid'))))
  if($('#rmSearch'))$('#rmSearch').oninput=e=>{
   e.stopPropagation()
   const q=e.target.value.trim().toLowerCase()
   const items=all('.rmList button')
   for(const el of items)el.hidden=!el.textContent.toLowerCase().includes(q)
   $('#rmMatches').textContent=q?items.filter(x=>!x.hidden).length+' matching orders':''
  }
  const currentTab=$('.rmTabs [aria-pressed=true]')
  if(currentTab)currentTab.parentElement.scrollLeft=Math.max(0,currentTab.offsetLeft-currentTab.parentElement.offsetLeft-12)
  if(tab==='Overview')overview(room.book,$('#sharedMap'),selected,room.holds?.[selected])
  if(tab==='Replay')runReplay(o)
  if($('#rmFile'))$('#rmFile').onchange=e=>extract(e.target,o)
  info('')
 }
 function view(route='shared'){
  screen=route
  page=-1
  footer=$('#source').textContent
  $('#source').textContent='Shared records saved on the server · Fictional data only'
  busy=dirty=stale=false;selected=lastOrder;tab=({team:'People',activity:'Activity',documents:'Evidence',rules:'Replay',data:'Data',lab:'Tools','':'Overview'})[screen]||'Orders'
  main.innerHTML=`<section id="room"><div class="rmLine"><div><small>Ferrybank Aggregates · Synthetic workspace</small><h1>${screens[screen]}</h1></div>${btn('refresh','↻ Sync')}</div><div role="status" id="roomInfo">Connecting…</div><div id="roomBody"></div></section>`
  const root=$('#room')
  root.oninput=e=>{if(!['rmOrder','scenarioChoice'].includes(e.target.id))dirty=true}
  root.onsubmit=e=>{
   e.preventDefault()
   const data=Object.fromEntries(new FormData(e.target))
   if(e.target.dataset.form==='role'){
    if(confirm('Change this role and clear existing assignments?'))sync({action:'role',role:data.role,target:data.target})
    return
   }
   if(e.target.dataset.form==='guard')return sync({action:'guard',customer:room.book.orders.find(o=>o.id===selected).customer,limit:+data.limit,proof:!!data.proof,block:!!data.block})
   if(e.target.dataset.form==='assign')return sync({action:'assign',id:selected,target:data.target})
   if(e.target.dataset.form==='profile')return sync({action:'profile',alias:data.alias})
   if(e.target.dataset.form==='batch'){
    const rows=data.csv.trim().split(/\r?\n/).map(line=>{
     const [customer,truck,h,t,r,...extra]=line.split(',').map(v=>v.trim())
     if(extra.length||![h,t,r].every(x=>/^\d+$/.test(x)))return null
     return {customer,truck,slot:+h,tonnes:+t,rate:+r}
    })
    if(rows.includes(null))return info('Enter five columns on every row with whole numbers for hour, weight and rate.')
    return sync({action:'batch',rows})
   }
   if(data.invite)data.invite=data.invite.trim()
   else {data.rate=Math.round(Number(data.rate)*100);data.slot=+data.slot;data.tonnes=+data.tonnes}
   sync({...data,action:e.target.dataset.form})
  }
  root.onclick=e=>{
   const el=e.target.closest('[data-room]')
   if(!el||busy&&!polling)return
   if(polling){generation++;busy=polling=false}
   const [action,arg]=el.dataset.room.split('/')
   if(['sandbox','inspect'].includes(action)){mode(false);navigate(action==='sandbox'?'lab':'import');return}
   if(action==='local'){mode(false);navigate('');return}
   if(action==='go'){navigate(arg);return}
   if(action==='export'){exportOrders();return}
   if(['refresh','tab','open'].includes(action)){
    if(dirty&&!confirm('Discard unsaved input?'))return
    if(action==='refresh'||stale)return sync()
    tab=action==='tab'?arg:'Orders'
    if(action==='open')selected=arg
    draw()
    if(action==='open'&&innerWidth<800)$('#rmDetail').scrollIntoView({block:'start'})
    return
   }
   if(stale)return info('Refresh before saving. Copy any unsaved text first.')
   const warning={removeKey:'Remove passkey access from this profile?',removeFile:'Remove this saved file for everyone?',lock:'Check you have a passkey or private sign-in code. This ends your session.',delete:'Permanently delete all shared orders and access for everyone?',logout:'Leave this room? You will need a new code.',revoke:'Remove this access immediately?',approve:'Approve this draft for the shared ledger?'}
   if(warning[action]&&!confirm(warning[action]))return
   sync({action,id:selected,role:arg,target:arg,note:root.querySelector('[name=note]')?.value,value:root.querySelector('[name=value]')?.valueAsNumber})
  }
  if(typeof fetch==='undefined')return draw()
  sync()
  timer=setInterval(()=>sync(null,true),12000)
 }
 return {view,stop,handles}
})()
