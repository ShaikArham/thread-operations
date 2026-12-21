const Migration=(()=>{
 const C=typeof module==='undefined'?Company:require('./company')
 const D=typeof module==='undefined'?Documents:require('./documents')
 const sample=`Client,Job,Ticket,Delivered,Accepted,EUR per t,Invoice EUR
Canal Civil,301,F01,20,20,80,1600
Harbour Paving,302,F02,18,16,75,1200
Canal Civil,303,F03,20,16,80,
Canal Civil,303,F03,20,16,80,
Harbour Paving,304,F04,16,13,70,`
 const aliases={customer:['customer','client','account'],id:['id','job','order','order id'],ref:['ticket','ref','docket'],s:['delivered','signed tonnes','signed'],a:['accepted','accepted tonnes'],rate:['eur per t','rate eur','rate'],actual:['invoice eur','draft eur','amount']}
 const candidates=[0,1,2,3,4]
 function stage(text){
  C.check(text.length<=500000,'Limit the import to 500 KB')
  const [head,...lines]=D.csv(text.trim())
  C.check(head&&lines.length>0&&lines.length<=5000,'Use a header and 1–5000 records')
  const headers=head.cells.map(x=>x.toLowerCase().trim())
  const map={},errors=[],valid=[],seen=new Set(),refs=new Set()
  for(const [key,names] of Object.entries(aliases)){
   const indices=headers.flatMap((x,i)=>names.includes(x)?[i]:[])
   C.check(indices.length===1,'Missing or ambiguous column for '+key)
   map[key]=indices[0]
  }
  for(const {line,cells} of lines){
   const get=k=>cells[map[k]]||''
   const id=get('id'),ref=get('ref'),name=get('customer')
   const money=x=>/^\d{1,6}(\.\d{1,2})?$/.test(x)
   let problem=''
   if(cells.length!==headers.length||!name||name.length>60||![id,ref].every(x=>/^[\w-]{1,14}$/.test(x)))problem='Missing or invalid identity'
   else if(!['s','a'].every(k=>/^\d{1,4}$/.test(get(k)))||!+get('s')||+get('a')>+get('s')||!money(get('rate'))||!+get('rate')||get('actual')&&!money(get('actual')))problem='Check quantity, rate or draft'
   else if(seen.has(id)||refs.has(ref))problem='Duplicate order or docket'
   if(problem){errors.push({line,problem});continue}
   seen.add(id);refs.add(ref)
   valid.push({name,id,ref,s:+get('s'),a:+get('a'),rate:Math.round(+get('rate')*100),actual:get('actual')?Math.round(+get('actual')*100):null,source:'CSV record '+line,original:cells})
  }
  return {errors,valid,mapping:Object.entries(map).map(([k,i])=>head.cells[i]+' → '+k)}
 }
 function commit(batch){
  C.check(!batch.errors.length&&batch.valid.length,'Resolve all exceptions before import')
  const customers=Array.from(new Set(batch.valid.map(r=>r.name)),(name,i)=>({name,id:'C'+(i+1)}))
  const ids=new Map(customers.map(x=>[x.name,x.id]))
  const orders=batch.valid.map((r,i)=>({...r,customer:ids.get(r.name),stage:'Delivered',slot:6+i%14,truck:'Archive '+(1+Math.floor(i/14)),policy:null,pending:true,approved:false}))
  return {customers,orders,events:[],revision:0,mapping:batch.mapping}
 }
 function review(c,customer){
  const rows=c.orders.filter(r=>r.customer===customer),past=rows.filter(r=>r.actual!=null)
  const prior=rows[0].review?.remaining||candidates
  const possible=prior.filter(k=>past.every(r=>C.amount(r,k)===r.actual))
  let best=-1,probe
  for(const r of rows)for(const d of [1,2,3,4,r.s-r.a]){
   if(d<1||d>r.s)continue
   const x={id:r.id,s:r.s,a:r.s-d,rate:r.rate}
   const size=new Set(possible.map(k=>C.amount(x,k))).size
   const score=10*size+(x.a===r.a?2:0)+(d===4?1:0)
   if(score>best){best=score;probe=x}
  }
  return {possible,probe,count:past.length}
 }
 function decide(c,customer,expected,role){
  const {possible,probe,count}=review(c,customer)
  C.check(['Accounts','Owner'].includes(role),'Select a reviewer')
  C.check(expected===null||Number.isSafeInteger(expected)&&expected>=0,'Check amount')
  const matches=expected===null?[]:possible.filter(k=>C.amount(probe,k)===expected)
  const policy=matches.length===1?matches[0]:null
  const reason=expected===null?'Deferred to accounts':!matches.length?'No supported rule matches':matches.length>1?'Several rules still fit':'Terms confirmed'
  const affected=c.orders.filter(r=>r.customer===customer)
  const prior=C.totals(c),revision=++c.revision
  for(const r of affected){
   r.policy=policy;r.approved=false;r.pending=policy===null
   r.review={revision,expected,probe,role,reason,count,remaining:matches.length>1?matches:null}
  }
  c.events.push({customer,revision,action:reason,role,expected,probe,count,policy,remaining:matches,ids:affected.map(r=>r.id),at:new Date().toISOString(),prior,total:C.totals(c)})
  return reason
 }
 return {stage,commit,sample,review,decide}
})()
if(typeof module!=='undefined')module.exports=Migration

function importView(){
 page=-2
 main.innerHTML=`<section class="firm"><button id="leaveImport">← Company</button><h1>Rehearse a migration</h1>
 <article><div class="label">01 &nbsp; VALIDATE &nbsp; → &nbsp; 02 &nbsp; ASK ACCOUNTS &nbsp; → &nbsp; 03 &nbsp; REVIEW</div><p>Synthetic CSV only. The sample contains a duplicate. Compare the records and remove the repeated line to continue. Blank amounts are open drafts. Zero means a historical hold.</p>
 <input type="file" id="batchFile" accept=".csv"><textarea aria-label="CSV records" id="staging" rows="9" style="width:100%;margin:16px 0"></textarea>
 <button id="fixSample">Review repeated row</button> <button class="primary" id="inspectBatch">Validate records</button><div id="issues" role="status"></div></article></section>`
 $('#leaveImport').onclick=()=>navigate('company')
 const area=$('#staging'),out=$('#issues')
 area.value=Migration.sample
 area.oninput=()=>{out.replaceChildren();$('#fixSample').hidden=area.value!==Migration.sample}
 $('#fixSample').onclick=()=>{
  modal('<h2>Two entries. One docket?</h2><p>Records 4 and 5 both list Canal Civil, order 303, ticket F03, 20 t delivered and 16 t accepted. For this exercise the operator confirms a duplicate entry.</p><button class="primary" id="excludeSample">Exclude record 5 and recheck</button>')
  $('#excludeSample').onclick=()=>{
   dialog.close();area.value=Migration.sample.split('\n').filter((_,i)=>i!==4).join('\n');area.oninput();$('#inspectBatch').click()
  }
 }
 $('#batchFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  out.replaceChildren()
  if(f.size>500000){out.textContent='File too large';return}
  area.value=await f.text();area.oninput()
 }
 $('#inspectBatch').onclick=()=>{
  try{
   const batch=Migration.stage(area.value)
   out.innerHTML=`<p>${safe(batch.mapping.join(' · '))}</p><h3>${batch.valid.length} valid · ${batch.errors.length} exceptions</h3>
   ${batch.errors.slice(0,20).map(e=>'<p>Record '+e.line+' · '+e.problem+'</p>').join('')}
   <p>Customers → orders → dockets → historical drafts. The import replaces the company order ledger. Export current evidence first.</p>
   <button id="commitImport" ${batch.errors.length?'disabled':''}>Replace ledger & review</button>`
   $('#commitImport').onclick=()=>{
    const next=Migration.commit(batch)
    if(area.value===Migration.sample.split('\n').filter((_,i)=>i!==4).join('\n'))next.exclusion={record:5,reason:'Sample duplicate',original:Migration.sample.split('\n')[4]}
    previousLedger={firm,id:focusOrder};firm=next;focusOrder=(firm.orders.find(r=>r.actual===null)||firm.orders[0]).id;navigate('company')
   }
  }catch(e){out.textContent=e.message}
 }
 $('#inspectBatch').click()
}
function termsView(r){
 const info=Migration.review(firm,r.customer),p=info.probe
 $('#terms').innerHTML=`<h3>Which terms apply to this customer?</h3>
 <p>${info.count} historical draft${info.count===1?'':'s'} · ${info.possible.length} possible rule${info.possible.length===1?'':'s'}. Test a hypothetical ${p.s} t delivery at ${euro(p.rate)}/t with ${p.a} t accepted.</p>
 ${firm.exclusion&&r.id==='303'&&!r.review?'<p class="notice">Try the sample agreement. Bill 16 t plus half the 4 t in dispute. At €80/t, accounts expects €1,440.</p>':''}
 <form id="ownerTerms"><label>Expected draft excluding VAT (€)<input class="fieldbox" required id="expectedDraft" type="number" min="0" max="999999999" step=".01"></label>
 <label>Simulated reviewer <select id="reviewRole"><option>Accounts</option><option>Owner</option></select></label>
 <p>Applying terms reopens every draft for this customer. Other customers stay unchanged.</p>
 <button class="primary">Replay answer</button> <button type="button" id="defer">Ask accounts later</button></form>
 <p>${r.review?safe(r.review.reason)+' · '+r.review.role+' · '+(r.review.expected===null?'No amount':euro(r.review.expected)):''}</p>
 ${r.actual!=null?'Historical amount · '+euro(r.actual)+' · evidence only':r.pending?'Approval blocked pending a unique rule.':`<strong>${['Signed','Accepted','Hold disputed load','Half the dispute','Accepted up to 2 t disputed, otherwise hold'][r.policy]} · ${euro(Company.amount(r,r.policy))}</strong> ${r.approved?'Approved':'<button data-act="approve">Approve draft</button>'}`}`
 function answer(n){Migration.decide(firm,r.customer,n,$('#reviewRole').value);firmView()}
 $('#ownerTerms').onsubmit=e=>{e.preventDefault();answer(Math.round($('#expectedDraft').valueAsNumber*100))}
 $('#defer').onclick=()=>answer(null)
}
