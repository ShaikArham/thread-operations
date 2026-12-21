const Team=(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const joining=id=>({id,role:'Dispatch coordinator',account:false,training:false,device:null,manager:false,left:false})
 const create=()=>({people:[{...joining('EMP-01'),account:true,training:true,device:'LT-11',manager:true},joining('EMP-02')],devices:['LT-11','LT-12'],events:[],actor:'EMP-01'})
 function grants(p){
  if(!p||p.left||!p.manager||!p.training||!p.account||!p.device)return []
  return ['read schedule','dispatch','record delivery']
 }
 function can(t,scope){return grants(t.people.find(p=>p.id===t.actor)).includes(scope)}
 function act(t,id,k,v){
  const p=t.people.find(x=>x.id===id)
  check(p,'Unknown employee')
  check(!p.left||k==='return','Access revoked')
  const before={...p}
  if(k==='issue'){
   check(!p.device&&t.devices.includes(v)&&!t.people.some(x=>x.device===v),'Device unavailable')
   p.device=v
  }else if(k==='return'){
   check(p.device,'Nothing to return')
   p.device=null;p.manager=false
  }else if(k==='training'||k==='account'){
   check(!p[k],'Already done');p[k]=true
  }else if(k==='approve'){
   check(!p.manager&&p.account&&p.training&&p.device,'Complete account, equipment and training first')
   p.manager=true
  }else if(k==='leave'){
   p.left=true;p.manager=false;p.account=false
  }else if(k==='switch'){
   check(grants(p).length,'Employee is not ready');t.actor=id
  }else throw Error('Unsupported grant')
  t.events.push({id,k,before,after:{...p},actor:t.actor,at:new Date().toISOString()})
 }
 return {create,act,can,grants}
})()
if(typeof module!=='undefined')module.exports=Team
let roster=Team.create()
function teamPanel(){
 const t=roster
 $('#companyTools').insertAdjacentHTML('afterbegin','<button id="people">Team & access · '+t.actor+'</button>')
 $('#people').onclick=()=>navigate('team')
 const allowed=Team.can(t,'dispatch')
 if(!allowed&&$('#terms [data-act="dispatch"],#terms [data-act="receive"]')){
  $('#terms').insertAdjacentHTML('afterbegin','<p class="notice">Dispatch access suspended. Open Team & access to switch to a ready coordinator.</p>')
  all('[data-act="dispatch"],[data-act="receive"]').forEach(b=>b.disabled=true)
 }
}
function teamView(){
 const t=roster
 const button=(k,title,disabled=false)=>`<button data-team="${k}" ${disabled?'disabled':''}>${title}</button>`
 main.innerHTML=`<section class="firm"><button id="backTeam">← Ferrybank</button>
 <div class="heading"><div><div class="label">TEAM · SIMULATED ACCESS</div><h1>Team access</h1></div><button id="assetLog">Export handover ↓</button></div>
 <p>Prepare EMP-02 for the dispatch desk. The selected coordinator controls dispatch and delivery confirmation. Finance review uses a separate simulated role. No accounts or equipment are provisioned outside this browser.</p>
 <div class="ribbon"><div>On duty<strong>${t.actor}</strong></div><div>Ready<strong>${t.people.filter(p=>Team.grants(p).length).length} / ${t.people.length}</strong></div><div>Awaiting return<strong>${t.people.filter(p=>p.left&&p.device).length}</strong></div></div>
 <div class="staff">${t.people.map(p=>{
 const ready=Team.grants(p).length,free=t.devices.filter(d=>!t.people.some(x=>x.device===d))
 return `<article data-person="${p.id}"><div class="label">${p.role}</div><h2>${p.id} · ${p.left?'Offboarded':ready?'Ready':'In progress'}</h2>
 ${line('Account',p.account?'Enabled':'Disabled')}${line('Laptop',p.device||'Unassigned')}${line('Safety induction',p.training?'Complete':'Pending')}${line('Manager approval',p.manager?'Granted':'Absent')}
 <div class="accessMeter" aria-label="Access prerequisites">${[p.account,p.device,p.training,p.manager].map(done=>`<i class="${done?'complete':''}"></i>`).join('')}</div>
 <p>${ready?'Can read schedules, dispatch and confirm deliveries.':'Operational access disabled.'} Finance access denied.</p>
 <div class="release-tools">${p.left?'':button('account','Enable account',p.account)+button('training','Record induction',p.training)+(p.device?'':button('issue','Assign '+(free[0]||'laptop'),!free.length))+button('approve','Manager approval',ready||!p.device||!p.account||!p.training)+button('switch','Put on duty',!ready||p.id===t.actor)+button('leave','Offboard')}
 ${p.device?button('return','Recover '+p.device):''}</div></article>`
 }).join('')}</div>
 <p role="alert" id="teamError"></p><h3>Activity</h3>${t.events.slice().reverse().map(e=>`<p>${e.at.slice(11,19)} UTC · ${e.id} · ${e.k} · ${e.after.device||'No laptop'}</p>`).join('')||'No changes yet.'}</section>`
 $('#backTeam').onclick=()=>navigate('company')
 $('#assetLog').onclick=()=>download('handover.json',{simulation:true,...t})
 all('[data-team]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.team
  if(k==='leave'&&!b.dataset.confirm){b.dataset.confirm='yes';b.textContent='Confirm offboarding';return}
  try{Team.act(t,b.closest('article').dataset.person,k,t.devices.find(d=>!t.people.some(x=>x.device===d)));teamView()}catch(e){$('#teamError').textContent=e.message}
 })
}
