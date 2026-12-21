const TeamRoom=(()=>{
 let polling,footer,room,tab,selected,timer,generation=0,busy,dirty,stale
 const stop=()=>{clearInterval(timer);generation++;room=null;polling=false
 if(footer){$('#source').textContent=footer;footer=null}}
 const btn=(key,label,style='')=>`<button type="button" class="${style}" data-room="${key}">${label}</button>`
 const time=t=>new Date(t).toLocaleString('en-IE',{dateStyle:'short',timeStyle:'short'})
 const role=()=>room.people.find(m=>m.id===room.me).role
 const owner=()=>role()==='Owner'
 const canEdit=()=>owner()||role()==='Dispatch'
 const status=o=>o.approved?'Approved':o.submission?'In review':o.stage
 const person=id=>room.book.customers.find(c=>c.id===id).name
 const info=message=>{let node=$('#roomInfo');if(node)node.textContent=message}
 function showCode(code,role){
  modal(`<h2>${role} access</h2><p>${role==='Owner'?'Keep this recovery code private. Using it in another browser removes your owner access here. Valid for 30 days.':'Give this code only to the intended teammate. Open Team room in a different browser or device to join within 24 hours.'} Visible once, usable once.</p><input aria-label="Private code" id="roomCode" readonly value="${safe(code)}"><button id="copyAccess" class="primary">Copy code</button>`)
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
   const res=await fetch('/api/workspace'+(poll?'?rev='+room.rev:''),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,rev:room?.rev})}:{cache:'no-store'})
   const data=await res.json()
   if(token!==generation)return
   if(res.status===401&&!body){if(dialog.open&&$('#roomCode'))dialog.close();const lost=!!room;room=null;draw();if(lost)info(data.error);return}
   if(!res.ok){
    if(res.status===409)stale=true
    info(data.error||'Unable to save. Refresh and check your order.')
    return
   }
   if(poll&&!data.book){if(!dirty&&!stale)info('');return}
   if(poll&&(dialog.open||dirty||$('#room')?.querySelector('input:focus,select:focus'))){stale=true;info('New changes available. Copy any unsaved text, then refresh.');return}
   room=data.book?data:null
   if(body?.action==='book'){selected=room.book.orders.at(-1).id;tab='Orders'}
   if(!room)tab='Orders'
   draw()
   if(data.invite){showCode(data.invite,body.role);delete data.invite}
   else if(body&&room)info('Saved · revision '+room.rev)
  }catch{if(token===generation)info('Connection interrupted. Refresh to check the latest saved version.')}
  finally{if(token===generation){busy=polling=false;$('#room').inert=false}}
 }
 function start(){
  return `<div class="rmSplit"><article><img src="art-truck.svg" alt=""><h2>Run a delivery together</h2><p>Start with four fictional orders. Send a draft to Accounts, review the agreement on another device and see the decision here.</p>${btn('create','Create workspace','solid')}<p>Saved separately from the local demo. Keep your browser cookie and generate a recovery code in People.</p></article>
  <article><img src="art-check.svg" alt=""><h2>Join a teammate</h2><form data-form="join"><label>One-use invitation<input required name="invite" autocomplete="off" type="password" placeholder="Paste private code"></label><button>Join workspace</button></form><p>Each browser profile holds one seat for up to 30 days between visits. Anyone with the code can claim it.</p></article></div>`
 }
 function people(){
  return `<article><h2>Workspace access</h2>${room.people.map(m=>`<div class="rmLine"><b>${m.role} · ${m.id}${m.id===room.me?' · You':''}</b>${owner()&&m.id!==room.me?btn('revoke/'+m.id,'Remove'):''}</div>`).join('')}
  ${owner()?`<h3>Invite a teammate</h3><p>Dispatch manages deliveries. Accounts approves or returns drafts. Viewers can read orders and notes.</p><div class="rmActions">${['Accounts','Dispatch','Viewer'].map(r=>btn('invite/'+r,'Invite '+r)).join('')}</div>
  ${room.invites.map(i=>`<div class="rmLine">${i.role} code expires ${time(i.until)}${btn('revoke/'+i.id,'Cancel code')}</div>`).join('')}
  <h3>Owner recovery</h3><p>Generate one private backup code before clearing cookies. Replacing it cancels any previous code. Using it moves ownership to that browser.</p><div class="rmActions">${btn('invite/Owner','Generate recovery code')+btn('delete','Delete workspace','danger')}</div>`:btn('logout','Leave workspace')}</article>`
 }
 function events(id){
  return room.history.filter(x=>!id||x.order===id).map(x=>`<div class="rmEvent"><small>${time(x.at)} · ${x.role} ${x.by}</small><div>${x.order&&!id?btn('open/'+x.order,'#'+x.order):''} <b>${safe(x.action)}</b> ${x.amount!=null?euro(x.amount):''} ${x.action==='correct'?x.old+' → '+x.accepted+' t':''} ${x.cleared?' · Approval cleared':''}</div>${x.note?`<q>${safe(x.note)}</q>`:''}</div>`).join('')||'<p>No activity yet.</p>'
 }
 const num=(key,label,value,min,max,step=1)=>`<label>${label}<input required type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
 function booking(){
  return `<article><h2>Book a delivery</h2><form data-form="book"><label>Customer<select name="customer">${room.book.customers.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label><label>Truck<select name="truck"><option>T1</option><option>T2</option></select></label>${num('slot','Departure hour',14,6,19)+num('tonnes','Tonnes',20,1,100)+num('rate','Euro per tonne',80,0.01,10000,0.01)}<button class="solid">Book delivery</button></form></article>`
 }
 function orders(){
  const rows=room.book.orders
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
  return `<div class="rmSplit ledger"><article class="rmList"><h2>Deliveries</h2>${rows.map(x=>btn('open/'+x.id,`<b>#${x.id} · ${person(x.customer)}</b><small>${x.truck} · ${x.slot}:00 · ${status(x)}</small>`,x===o?'chosen':'')).join('')}</article>
  <article id="rmDetail"><small>${status(o)} · ${o.truck} / ${o.slot}:00</small><h2>#${o.id} · ${person(o.customer)}</h2>
  <p>${o.s} t booked · ${euro(o.rate)}/t · Docket ${o.ref}</p>
  ${o.stage==='Delivered'?`<div class="rmBill"><small>${o.a} of ${o.s} t accepted · ${o.approved?'Approved':'Draft'}</small><strong>${hold?'On hold':euro(p.amount)}</strong>${hold?'Resolve the disputed quantity before submitting.':p.evidence[0].id+' · '+p.evidence[0].text}</div>`:''}
  <div class="rmActions">${actions}</div>
  ${role()==='Viewer'?'<p>Read-only access</p>':'<label>Handover note · Required to return or reopen<input name="note" maxlength="180" placeholder="Use fictional details only"></label>'+btn('note','Add note')}
  <h3>Order history</h3>${events(o.id)}</article></div>`
 }
 function draw(){
  dirty=stale=false
  const tabs=['Orders','People','Activity']
  if(room&&canEdit())tabs.push('New delivery')
  $('#roomBody').innerHTML=room?`<div class="rmLine"><div class="rmActions">${tabs.map(t=>btn('tab/'+t,t,t===tab?'solid':'')).join('')}</div><small>${role()} · ${room.me} · Revision ${room.rev}</small></div>${tab==='Orders'?orders():tab==='People'?people():tab==='Activity'?'<article><h2>Recent activity</h2>'+events()+'</article>':booking()}`:start()
  info('')
 }
 function view(){
  page=-1
  footer=$('#source').textContent
  $('#source').textContent='Shared records saved on the server · Fictional data only'
  busy=dirty=stale=false;selected=null;tab='Orders'
  main.innerHTML=`<section id="room"><div class="rmLine"><div><small>Shared workspace · Fictional data only</small><h1>Team room</h1></div>${btn('refresh','↻ Refresh')}</div><div role="status" id="roomInfo">Connecting…</div><div id="roomBody"></div></section>`
  const root=$('#room')
  root.oninput=()=>{dirty=true}
  root.onsubmit=e=>{
   e.preventDefault()
   const data=Object.fromEntries(new FormData(e.target))
   if(data.invite)data.invite=data.invite.trim()
   else {data.rate=Math.round(Number(data.rate)*100);data.slot=+data.slot;data.tonnes=+data.tonnes}
   sync({...data,action:e.target.dataset.form})
  }
  root.onclick=e=>{
   const el=e.target.closest('[data-room]')
   if(!el||busy&&!polling)return
   if(polling){generation++;busy=polling=false}
   const [action,arg]=el.dataset.room.split('/')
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
   const warning={delete:'Permanently delete all shared orders and access for everyone?',logout:'Leave this room? You will need a new code.',revoke:'Remove this access immediately?',approve:'Approve this draft for the shared ledger?'}
   if(warning[action]&&!confirm(warning[action]))return
   sync({action,id:selected,role:arg,target:arg,note:root.querySelector('[name=note]')?.value,value:root.querySelector('[name=value]')?.valueAsNumber})
  }
  if(typeof fetch==='undefined')return draw()
  sync()
  timer=setInterval(()=>sync(null,true),12000)
 }
 return {view,stop}
})()
