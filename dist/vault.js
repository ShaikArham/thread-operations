const Vault=(()=>{
 const o=typeof module==='undefined'?Operations:require('./operations')
 const compiler=typeof module==='undefined'?Compiler:require('./compiler')
 function open(factory){
  return new Promise((ok,no)=>{
   const request=factory.open('thread-local',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('versions',{keyPath:'id',autoIncrement:true})
   request.onsuccess=()=>ok(request.result)
   request.onerror=()=>no(request.error)
  })
 }
 async function transaction(factory,action){
  const db=await open(factory)
  try{return await new Promise((ok,no)=>{
   const tx=db.transaction('versions','readwrite')
   const result=action(tx.objectStore('versions'))
   tx.oncomplete=()=>ok(result.result)
   tx.onabort=()=>no(tx.error)
  })}finally{db.close()}
 }
 function snapshot(s,note){
  const {documents,...model}=s.model
  return JSON.parse(JSON.stringify({name:model.company,date:new Date().toISOString(),note,
   state:{model,reservations:s.reservations||[],rows:s.rows,limit:s.limit,approved:s.approved,history:s.history,version:s.version,selected:s.selected}}))
 }
 function restore(entry,current){
  const s=JSON.parse(JSON.stringify(entry.state)),key=s.model.key
  const base=o.models.find(m=>m.key===key)
  if(!base&&!/^custom-\d+$/.test(key))throw Error('Unknown workspace format.')
  const model=base||compiler.compile(s.model.definition,Number(key.slice(7)))
  if(!base&&s.model.interview)model.interview=s.model.interview
  s.model=model
  if(!s.rows.length||s.rows.some((r,i)=>r.id!==model.prefix+(101+i)))throw Error('Invalid records.')
  s.selected=s.rows[0].id
  s.approved=[]
  // One recovery per job. Never forget a reservation during rollback.
  const commitments=new Map()
  for(const item of [...(s.reservations||[]),...(current?.reservations||[])]){
   if(commitments.has(item.id)&&JSON.stringify(commitments.get(item.id))!==JSON.stringify(item))throw Error('Conflicting reservation on '+item.id)
   commitments.set(item.id,{...item})
  }
  s.reservations=[...commitments.values()]
  s.version=Math.max(Number(s.version),current?.version||0)+1
  if(!Number.isSafeInteger(s.version))throw Error('Invalid revision.')
  s.history=[...new Map([...s.history,...(current?.history||[])].map(e=>[JSON.stringify(e),e])).values(),{event:'restored',id:'#'+Number(entry.id),version:s.version,at:new Date().toISOString()}]
  o.evaluate(s)
  if(o.conflicts(s,s.limit).length)throw Error('Interview conflict.')
  return s
 }
 function connect(factory){
  const run=fn=>transaction(factory,fn)
  return {list:()=>run(t=>t.getAll()),save:(s,note)=>run(t=>t.add(snapshot(s,note))),remove:id=>run(t=>t.delete(id)),
   rollback:async(entry,current)=>{
    const next=restore(entry,current)
    await run(t=>{
     if(current)t.add(snapshot(current,'Before restore'))
     return t.add(snapshot(next,'Restored from #'+entry.id))
    })
    return next
   }}
 }
 return {connect,restore,snapshot}
})()
if(typeof module!=='undefined')module.exports=Vault
async function versionLibrary(){
 const current=companies[sector]
 modal('<div id="library"><h2>Saved versions</h2><p>Opening local database…</p></div>')
 const el=$('#library')
 try{
  const db=Vault.connect(window.indexedDB)
  async function render(){
   const list=(await db.list()).reverse()
   el.innerHTML=`<div class="label">THIS BROWSER ONLY</div><h2>Saved versions</h2>
   <p>Save ${safe(current.model.company)} including job names, rules, interview answers and activity. Original files stay out. Use fictional information. Reset keeps saved versions.</p>
   <form id="saveVersion"><input aria-label="Version note" type="text" maxlength="60" placeholder="Optional version note"><button class="primary">Save current workspace</button></form>
   <div role="status" id="libraryStatus"></div>
   ${list.map((v,i)=>`<section class="version"><b>#${v.id} · ${safe(v.name)}</b><p>${safe(v.note)} · ${safe(new Date(v.date).toLocaleString('en-IE'))}</p>
   <p>${v.state.rows.length} jobs · ${safe(v.state.model.policy[0])} ${safe(v.state.limit)} ${safe(v.state.model.policy[2])}</p>
   <button data-restore="${i}">Restore</button> <button data-delete="${i}">Delete</button></section>`).join('')||'<p>No versions on this device yet.</p>'}`
   const status=el.querySelector('#libraryStatus')
   const run=async fn=>{try{await fn()}catch(e){status.textContent='Could not complete the operation. '+e.message}}
   el.querySelector('form').onsubmit=e=>{e.preventDefault();const note=e.target.querySelector('input').value.trim();run(async()=>{await db.save(current,note||'Saved manually');await render()})}
   for(const b of el.querySelectorAll('[data-delete]'))b.onclick=()=>{b.textContent='Delete permanently?';b.onclick=()=>run(async()=>{await db.remove(list[b.dataset.delete].id);await render()})}
   for(const b of el.querySelectorAll('[data-restore]'))b.onclick=()=>{
    b.textContent='Confirm restore'
    status.textContent='Restoring saves the current copy first and clears approvals. Other companies are unchanged.'
    b.onclick=()=>run(async()=>{
     b.disabled=true
     const v=list[b.dataset.restore],i=companies.findIndex(c=>c.model.company===v.name)
     const next=await db.rollback(v,companies[i])
     sector=i<0?companies.length:i
     companies[sector]=next
     dialog.close();navigate('workspaces')
    })
   }
  }
  await render()
 }catch{el.innerHTML='<h2>Storage unavailable</h2><p>Allow local database access in this browser or use Export to keep a JSON copy.</p>'}
}
