const passkeys=require('./passkeys.cjs')
const matchesDocket=require('./docket.cjs')
const inspect=require('./insights.cjs')
const Company=require('../dist/company.js')
const Contracts=require('../dist/contract.js')
const DAY=86400000, cookie='__Host-thread'
const key=()=>crypto.randomUUID().replaceAll('-','')
const digest=async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),n=>n.toString(16).padStart(2,'0')).join('')
function check(ok,status,message){
 if(!ok)throw Object.assign(new Error(message),{status})
}
function reply(data,session,status=200){
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
 if(session!==undefined)headers['Set-Cookie']=`${cookie}=${session}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${session?30*86400:0}`
 return Response.json(data,{status,headers})
}
function view(state,me,rev){
 const {members,invites,book,history}=state
 const people=members.map(({id,role,alias})=>({id,role,alias}))
 return {rev,hasPasskey:!!me.passkey,documents:(state.documents||[]).map(({bytes,...metadata})=>metadata),insights:inspect(book,state.documents),holds:Object.fromEntries(book.orders.map(o=>[o.id,inspect.guard(book,o,state.documents)])),me:me.id,backupUntil:me.backup?.until,expires:me.expires,people,history,book,invites:me.role==='Owner'?invites.filter(x=>x.until>Date.now()).map(({id,role,until})=>({id,role,until})):[]}
}
function record(s,user,action,detail={},order=null){
 s.history.unshift({at:Date.now(),by:user.id,role:user.role,action,order,...detail})
 // Keep a bounded, atomic activity log with the ledger.
 s.history.length=Math.min(250,s.history.length)
}
function unassign(s,id){
 for(const order of s.book.orders)if(order.assignee===id)delete order.assignee
}
async function documentChange(s,me,input){
 check(['Owner','Dispatch','Accounts'].includes(me.role),403,'Document access required.')
 const docs=s.documents??=[]
 const order=s.book.orders.find(o=>o.id===input.id)
 check(order,422,'Unknown order.')
 if(input.action==='removeFile'){
  const index=docs.findIndex(d=>d.key===input.target&&d.order===order.id)
  check(index>=0,422,'Unknown document.')
  check(me.role==='Owner'||docs[index].by===me.id,403,'Only the owner or uploader can remove files.')
  check(!order.approvalProof?.includes(docs[index].fingerprint),422,'This docket supports an approved decision. Reopen the order before removing it.')
  docs.splice(index,1)
  record(s,me,'Removed evidence',{},order.id)
  return
 }
 const {format,bytes,ref,amount,signed,accepted}=input
 check(docs.length<20,422,'This workspace holds 20 documents.')
 check(['csv','pdf','txt','xlsx'].includes(format)&&typeof bytes==='string'&&bytes.length>0&&bytes.length<=32768&&/^[A-Za-z0-9+/]+={0,2}$/.test(bytes)&&bytes.length%4===0,422,'Choose a supported file up to 24 KiB.')
 check(ref===order.ref,422,'Docket reference differs.')
 const invoice=Number.isSafeInteger(amount)&&amount>=0&&amount<=100000000
 check(invoice||amount==null&&Number.isInteger(signed)&&signed>0&&signed<=100&&Number.isInteger(accepted)&&accepted>=0&&accepted<=signed,422,'Incomplete evidence.')
 const content=atob(bytes)
 const checked=format==='csv'&&!invoice
 if(checked)check(matchesDocket(content,order,signed,accepted),422,'CSV must contain one unambiguous matching order, docket and pair of weights.')
 const fingerprint=await digest(content)
 check(!docs.some(d=>d.order===order.id&&d.fingerprint===fingerprint),422,'Already attached to this order.')
 docs.push({key:key(),by:me.id,at:Date.now(),order:order.id,ref,format,checked,bytes,fingerprint,...(invoice?{amount}:{signed,accepted})})
 record(s,me,'Attached '+format.toUpperCase()+' evidence',{},order.id)
}
function change(s,me,input){
 const b=s.book,{action,id,value}=input
 const dispatch=['Owner','Dispatch'].includes(me.role),review=me.role==='Accounts'
 const requireRole=ok=>check(ok,403,'Your role cannot perform this action.')
 const valid=(ok,msg)=>check(ok,422,msg)
 if(action==='guard'){
  requireRole(me.role==='Owner')
  valid(b.customers.some(c=>c.id===input.customer),'Choose a customer.')
  const {limit,proof,block}=input
  valid(Number.isInteger(limit)&&limit>=0&&limit<=100&&typeof proof==='boolean'&&typeof block==='boolean','Invalid review settings.')
  b.guards??={}
  b.guards[input.customer]={limit,proof,block}
  record(s,me,'Changed controls for '+input.customer,{note:'Dispute limit '+limit+' t · Docket '+(proof?'required':'optional')+' · Conflicts '+(block?'block':'warn')})
  return
 }
 if(action==='batch'){
  requireRole(dispatch)
  valid(Array.isArray(input.rows)&&input.rows.length>=1&&input.rows.length<=20,'Choose 1 to 20 deliveries.')
  for(const row of input.rows){
   valid(row&&typeof row==='object','Invalid delivery.')
   change(s,me,{...row,action:'book'})
  }
  return
 }
 if(action==='book'){
  requireRole(dispatch)
  valid(b.orders.length<100,'This sample workspace holds up to 100 orders.')
  let newId
  try{newId=Company.book(b,input.customer,input.truck,input.slot,input.tonnes,input.rate)}
  catch(e){valid(false,e.message)}
  record(s,me,'Booked',{tonnes:input.tonnes,truck:input.truck,slot:input.slot},newId)
  b.events=[]
  return
 }
 const o=b.orders.find(r=>r.id===id)
 valid(o,'Select a valid order.')
 const note=typeof input.note==='string'?input.note.trim():''
 valid(note.length<=180,'Keep notes under 181 characters.')
 const submitted=!!o.submission
 const reason=()=>valid(note,'Include a reason for the next person.')
 if(action==='assign'){
  requireRole(dispatch||review&&submitted)
  const member=s.members.find(x=>x.id===input.target)
  valid(!o.approved&&member&&(submitted?member.role==='Accounts':['Dispatch','Owner'].includes(member.role)),'Choose an eligible teammate.')
  o.assignee=member.id
  record(s,me,'Assigned to '+member.id,{note},id)
  return
 }
 if(action==='note'){
  requireRole(dispatch||review);reason()
 }else if(['schedule','dispatch','receive','correct'].includes(action)){
  requireRole(dispatch)
  valid(!submitted,'Accounts must return this draft before it can change.')
  if(action==='correct'){
   valid(value!==o.a,'Choose a different accepted weight.')
   if(o.approved)reason()
  }
  const old=o.a,approved=o.approved
  try{Company.change(b,id,action,value)}catch(e){valid(false,e.message)}
  if(action==='correct'){o.policy=null;delete o.approvedCents;delete o.approvalProof;delete o.approvedBy}
  record(s,me,action,{note,old,accepted:o.a,slot:o.slot,cleared:approved},id)
  b.events=[]
  return
 }else if(action==='submit'){
  requireRole(dispatch)
  valid(o.stage==='Delivered'&&!submitted&&!o.approved,'Only delivered, open orders can be submitted.')
  const hold=inspect.guard(b,o,s.documents)
  valid(!hold,hold)
  const p=Contracts.run(o,'clean')
  valid(p.ok&&!(p.policy===2&&o.a<o.s),'Resolve the delivery dispute before billing.')
  delete o.returnReason
  o.assignee=s.members.find(m=>m.role==='Accounts')?.id
  o.submission={by:me.id,amount:p.amount,policy:p.policy,agreement:p.evidence[0].id,accepted:o.a}
 }else if(action==='approve'||action==='return'){
  requireRole(review)
  valid(submitted,'No submission is waiting.')
  requireRole(o.submission.by!==me.id)
  if(action==='return')reason()
  else{
   const hold=inspect.guard(b,o,s.documents)
   valid(!hold,hold)
   const p=Contracts.run(o,'clean')
   valid(p.ok&&p.amount===o.submission.amount&&p.policy===o.submission.policy&&o.a===o.submission.accepted&&p.evidence[0].id===o.submission.agreement&&!(p.policy===2&&o.a<o.s),'Terms changed. Return this draft.')
   Company.change(b,id,'policy',p.policy)
   Contracts.approve({order:o,book:b,issue:'clean',evidence:p},b.revision)
   o.approvedCents=p.amount
   o.approvalProof=(s.documents||[]).filter(d=>d.order===id&&d.checked&&d.signed===o.s&&d.accepted===o.a).map(d=>d.fingerprint)
   o.approvedBy=me.id
   b.events=[]
  }
  record(s,me,action,{note,...o.submission,by:me.id,submittedBy:o.submission.by,proof:o.approvalProof,controls:b.guards?.[o.customer]},id)
  delete o.assignee
  if(action==='return'){
   o.returnReason=note
   o.assignee=s.members.find(m=>m.id===o.submission.by)?.id
  }
  delete o.submission
  return
 }else valid(false,'Unknown action.')
 record(s,me,action,{note,amount:o.submission?.amount,agreement:o.submission?.agreement},id)
}
async function handle(request,db){
 const url=new URL(request.url),post=request.method==='POST'
 check(url.pathname==='/api/workspace',404,'Unknown endpoint.')
 check(post||request.method==='GET',405,'Use GET or POST.')
 const raw=request.headers.get('Cookie')?.split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||''
 let input={}
 if(post){
  check(request.headers.get('Origin')===url.origin&&request.headers.get('content-type')==='application/json',403,'Use the same site.')
  check(Number(request.headers.get('content-length')||0)<36000,413,'Request too large.')
  const body=await request.text()
  check(body.length<36000,413,'Request too large.')
  try{input=JSON.parse(body)}catch{check(false,400,'Invalid JSON.')}
  check(body.length<4096||input?.action==='attach',413,'Request too large.')
  check(input&&typeof input.action==='string',400,'Action required.')
 }
 const {action}=input,now=Date.now(),expires=now+30*DAY
 if(action==='loginOptions'){
  check(!raw,409,'Sign out first.')
  return reply(await passkeys.options(db,url))
 }
 const id=action==='login'?passkeys.identity(input.response):action==='create'?key():action==='join'?String(input.invite||'').split('.')[0]:raw.split('.')[0]
 if(!/^[a-f0-9]{32}$/.test(id)){
  if(action==='logout')return reply({},'')
  check(false,401,'No active workspace.')
 }
 const secret=key(),session=id+'.'+secret
 const hash=await digest(secret)
 if(action==='create'){
  check(!raw,409,'Leave the current workspace first.')
  const me={id:'M1',role:'Owner',hash,expires}
  const s={book:Company.create(),members:[me],invites:[],history:[],serial:1}
  record(s,me,'Workspace created')
  await db.prepare('INSERT INTO thread_spaces(id,revision,state,updated) VALUES(?,1,?,?)').bind(id,JSON.stringify(s),now).run()
  return reply(view(s,me,1),session,201)
 }
 const row=await db.prepare('SELECT revision,state FROM thread_spaces WHERE id=?').bind(id).first()
 if(!row)return reply({error:'Workspace unavailable.'},action==='join'?undefined:'',401)
 const rev=row.revision,s=JSON.parse(row.state),auth=await digest(raw.split('.')[1]||'')
 let me=s.members.find(x=>x.hash===auth&&(!x.expires||x.expires>now))
 if(action==='login'){
  check(!raw,409,'Sign out first.')
  me=s.members.find(m=>m.passkey&&m.passkey.id===input.response?.id)
  check(await passkeys.verify(db,url,me,id,false,input),401,'Passkey rejected or expired.')
  Object.assign(me,{hash,expires})
  record(s,me,'Signed in with passkey')
 }else if(action==='join'){
  check(!raw,409,'Use another browser profile or leave your current workspace first.')
  const token=await digest(String(input.invite))
  const invite=s.invites.find(i=>i.hash===token&&i.until>now)
  const returning=s.members.find(m=>m.backup?.hash===token&&m.backup.until>now)
  check(invite||returning,401,'Invitation invalid or expired.')
  if(returning){
   me=returning
   Object.assign(me,{hash,expires})
   delete me.backup
   record(s,me,'Restored profile')
  }else{
  s.invites=s.invites.filter(i=>i!==invite)
  me={id:'M'+(++s.serial),role:invite.role,hash,expires}
  if(invite.role==='Owner'){
   const prior=s.members.find(m=>m.role==='Owner')
   for(const o of s.book.orders)if(o.assignee===prior.id)o.assignee=me.id
   s.members=s.members.filter(m=>m.role!=='Owner')
  }
  if(invite.role==='Accounts')for(const o of s.book.orders)if(o.submission&&!o.assignee)o.assignee=me.id
  s.members.push(me)
  record(s,me,'Joined workspace')
  }
 }else{
  if(!me)return reply({error:'Access expired or removed.'},'',401)
  if(!post){
   if(url.searchParams.has('file')){
    const doc=s.documents?.find(d=>d.key===url.searchParams.get('file'))
    check(doc,404,'File unavailable.')
    return new Response(Uint8Array.from(atob(doc.bytes),c=>c.charCodeAt(0)),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="thread-'+doc.order+'-'+doc.key.slice(0,6)+'.'+doc.format+'"','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store','Content-Security-Policy':"default-src 'none'; sandbox"}})
   }
   if(url.searchParams.get('rev')===String(rev))return reply({rev})
   return reply(view(s,me,rev))
  }
  check(input.rev===rev,409,'Workspace changed. Refresh and review the latest version.')
 }
 let extra={}
 if(action==='registerOptions'){
  check(!me.passkey,409,'This profile already has a passkey.')
  return reply(await passkeys.options(db,url,me,id))
 }
 if(action==='register'){
  check(!me.passkey,409,'This profile already has a passkey.')
  check(await passkeys.verify(db,url,me,id,true,input),422,'Passkey registration unsuccessful.')
  record(s,me,'Registered passkey')
 }else if(action==='removeKey'){
  check(me.backup?.until>now,422,'Create a backup code first.')
  delete me.passkey
  record(s,me,'Removed passkey')
 }else if(['join','login'].includes(action)){/* credential consumed before revision-checked write */}
 else if(action==='profile'){
  const alias=typeof input.alias==='string'?input.alias.trim():''
  check(/^[A-Za-z0-9][A-Za-z0-9 _-]{1,23}$/.test(alias),422,'Use 2–24 letters, numbers, spaces, underscores or hyphens.')
  check(!s.members.some(x=>x!==me&&x.alias?.toLowerCase()===alias.toLowerCase()),422,'Choose a different alias.')
  me.alias=alias
  record(s,me,'Updated alias')
 }else if(action==='backup'){
  const invite=id+'.'+key()
  me.backup={hash:await digest(invite),until:expires}
  extra={invite}
  record(s,me,'Created sign-in code')
 }else if(action==='lock'){
  check(me.passkey||me.backup?.until>now,422,'Generate a sign-in code first.')
  me.hash=null
  record(s,me,'Signed out')
 }else if(action==='logout'){
  check(me.role!=='Owner',403,'Owners can transfer access or delete the workspace.')
  unassign(s,me.id)
  s.members=s.members.filter(x=>x!==me)
  record(s,me,'Left workspace')
 }else if(action==='role'){
  check(me.role==='Owner',403,'Owner access required.')
  const target=s.members.find(m=>m.id===input.target&&m.id!==me.id)
  check(target&&['Dispatch','Accounts','Viewer'].includes(input.role)&&target.role!==input.role,422,'Choose a different role for a teammate.')
  check(!s.book.orders.some(o=>o.submission?.by===target.id),422,'Finish or return this teammate’s pending submissions first.')
  unassign(s,target.id)
  record(s,me,'Changed '+target.id+' from '+target.role+' to '+input.role)
  target.role=input.role
 }else if(['invite','revoke','delete'].includes(action)){
  check(me.role==='Owner',403,'Owner access required.')
  if(action==='delete'){
   const result=await db.prepare('DELETE FROM thread_spaces WHERE id=? AND revision=?').bind(id,rev).run()
   check(result.meta.changes===1,409,'Refresh before deleting.')
   return reply({},'')
  }
  if(action==='invite'){
   const role=input.role
   check(['Owner','Dispatch','Accounts','Viewer'].includes(role),422,'Invalid role.')
   s.invites=s.invites.filter(i=>i.until>now&&(role!=='Owner'||i.role!=='Owner'))
   check(role==='Owner'||s.members.length+s.invites.length<12,422,'Revoke a seat or invite first.')
   const invite=id+'.'+key()
   s.invites.push({id:key(),role,hash:await digest(invite),until:now+(role==='Owner'?30*DAY:DAY)})
   extra={invite}
   record(s,me,'Issued '+role+' code')
  }else{
   const target=[...s.members,...s.invites].find(x=>x.id===input.target&&x!==me)
   check(target,422,'Select another member or invite.')
   unassign(s,target.id)
   s.members=s.members.filter(x=>x!==target)
   s.invites=s.invites.filter(x=>x!==target)
   record(s,me,'Revoked '+target.role+' '+(target.until?'code':target.id))
  }
 }else if(['attach','removeFile'].includes(action))await documentChange(s,me,input)
 else change(s,me,input)
 const result=await db.prepare('UPDATE thread_spaces SET state=?,revision=revision+1,updated=? WHERE id=? AND revision=?').bind(JSON.stringify(s),now,id,rev).run()
 check(result.meta.changes===1,409,'Someone else saved first. Refresh before retrying.')
 return ['logout','lock'].includes(action)?reply({},''):reply({...view(s,me,rev+1),...extra},['join','login'].includes(action)?session:undefined)
}
module.exports=async(request,db)=>{
 try{return await handle(request,db)}
 catch(e){return reply({error:e.status?e.message:'Storage unavailable. Please retry.'},undefined,e.status||503)}
}

