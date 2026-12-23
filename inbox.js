const Inbox=(()=>{
 const samples=['operations.xlsx','policy.pdf','invoices.pdf']
 let batch=[],loading=false,errors=[],serial=0
 function clear(){batch=[];errors=[];serial++;loading=false}
 function collect(kind){return batch.flatMap(f=>f[kind])}
 function render(){
  const facts=collect('statements'),invoices=collect('invoices'),deliveries=collect('deliveries')
  const included=facts.filter(x=>!x.excluded)
  const brief=included.map(x=>x.text).join('\n')
  const findings=Compiler.extract(brief)
  const joined=Documents.reconcile(deliveries,invoices)
  const matched=joined.rows.filter(x=>!x.errors.length).length
  const canBill=joined.files&&!loading&&!errors.length
  const canAsk=brief.trim()&&brief.length<=1600&&!loading&&!errors.length
  const learned=canBill?Discovery.analyze(Engine.parse(joined.files)):null
  const summary=learned?learned.best+' of '+invoices.length+' drafts fit the leading rule. '+(learned.eligible?'Ready for owner review.':'Check exceptions and competing explanations.'):'Match one invoice per delivery by order and docket.'
  const format=`<details class="fileGuide"><summary>Formats and sample files</summary>
   <p>XLSX and comma-separated UTF-8 CSV files need headings in the first row. Use Statement for policy text. For materials deliveries use Order, Docket, Signed tonnes, Accepted tonnes and Rate EUR. Invoice tables use Invoice, Order, Docket and Net amount. Use one order per delivery and whole tonnes. Net amounts use a decimal point and exclude VAT. If a VAT or Total field appears, supply both so Thread can check the sum.</p>
   <p>Text PDFs can include one invoice per page, with separate lines for Invoice number, Order, Docket and Net amount or Subtotal. Policy PDFs and TXT files need short supported English statements. Unrecognised lines may be omitted. Scans, password protection, formulas, OCR and old XLS files are unsupported.</p>
   <div class="examples">${samples.map(n=>`<a href="pack/${n}" download>${n} ↓</a>`).join('')}</div></details>`
  main.innerHTML=`<section class="docs">${orderEvidence()}
   <div class="heading"><div><div class="label"><i></i> SEPARATE FILE ANALYSIS · SESSION ONLY</div><h1>Document inbox</h1></div>
   <div class="actions"><button id="sampleDocs" ${loading?'disabled':''}>Load sample pack</button><button id="browseDocs" class="primary" ${loading?'disabled':''}>+ Add files</button></div></div>
   <input type="file" id="filePick" hidden multiple accept=".xlsx,.csv,.pdf,.txt">
   <div class="grid"><section class="panel table">
   <div class="top"><b>Source files ${batch.length?'· '+batch.length:''}</b><button class="link" id="clearDocs" ${!batch.length&&!loading&&!errors.length?'disabled':''}>Clear inbox</button></div>
   <div id="drop" role="status">${loading?'Reading files locally…':'Drop XLSX, CSV, PDF or TXT here · 5 MB per file'}</div>
   ${errors.length?`<div class="notice" role="alert">${errors.map(e=>'<p>'+safe(e)+'</p>').join('')}<button id="dismissDocs">Continue without failed files</button></div>`:''}
   ${batch.map((f,i)=>`<div class="docfile"><div><b>${safe(f.name)}</b><small>${[f.statements.length&&f.statements.length+' statements',f.deliveries.length&&f.deliveries.length+' deliveries',f.invoices.length&&f.invoices.length+' invoices'].filter(Boolean).join(' · ')}</small></div><button class="link" data-remove="${i}" ${loading?'disabled':''}>Remove</button></div>`).join('')}
   ${collect('notes').map(note=>'<p class="notice">'+safe(note)+'</p>').join('')}
   ${!batch.length&&!loading?'<h2>One yard, two limits</h2><p>Load the sample pack to compare a Waterford supplier’s Excel records with its yard policy and twelve invoice drafts. A ten-degree disagreement needs an owner decision.</p>':''}
   ${format}</section>
   <section class="panel table"><div class="mono">FROM DOCUMENTS TO DECISIONS</div>
   <h3>Operating rules</h3><p>${included.length} statements selected · ${findings.conflicts.length} field conflicts. ${brief.length>1600?'Reduce the selection to 1,600 characters.':'Review them below before starting onboarding.'}</p>
   <button id="docQuestions" class="primary" ${canAsk?'':'disabled'}>Start guided onboarding →</button>
   <h3>Invoice reconciliation</h3><p>${matched} of ${invoices.length} invoices linked. ${safe(summary)}</p>
   <button id="docDiscovery" class="primary" ${canBill?'':'disabled'}>Review billing rules →</button>
   <p>Use fictional data only. Files stay in this tab. The review export includes extracted values and filenames.</p>
   <button id="docReport" class="link" ${!batch.length||loading?'disabled':''}>Export evidence ↓</button></section></div>
   ${facts.length?`<section class="panel table workspace"><div class="top"><b>Policy evidence</b><span>${included.length} selected</span></div>
   ${findings.conflicts.map(c=>'<p class="notice">'+safe(c)+'</p>').join('')}
   ${facts.map((f,i)=>`<div class="docfile"><input aria-label="Select statement ${i+1}" type="checkbox" data-use="${i}" ${f.excluded?'':'checked'}><div><b>${safe(f.text)}</b><small>${safe(f.source)}${f.original?' · Edited':''}</small></div><button class="link" data-statement="${i}">Edit</button></div>`).join('')}</section>`:''}
   ${invoices.length||deliveries.length?`<section class="panel table workspace"><div class="top"><b>Invoice evidence</b><span>EUR · before VAT</span></div>
    <p>Choose an invoice to inspect its sources, compare possible billing amounts or correct an extracted value.</p>
    ${invoices.length>100?'<p class="notice">Reduce to 100 invoices for Discovery.</p>':''}
    <div class="scroll"><table><thead><tr><th>Invoice</th><th>Order</th><th>Docket</th><th>Accepted / signed</th><th>Net</th><th>Link status</th></tr></thead><tbody>
    ${joined.rows.map(({x,d,errors:problems,values},i)=>`<tr><td><button class="link" data-invoice="${i}">${safe(x.invoice||'Review')} ↗</button></td><td>${safe(x.id||'—')}</td><td>${safe(x.ref||'—')}</td><td>${d?safe(d.accepted+' / '+d.signed)+' t':'—'}</td><td>${values?euro(values.actual):safe(x.amount||'—')}</td><td class="${problems.length?'red':'green'}">${problems.join(' · ')||'Linked'}${x.original?' · Edited':''}</td></tr>`).join('')}
    </tbody></table></div>
    ${joined.orphan.map(y=>`<p class="notice">Unmatched delivery · ${safe(y.id)} / ${safe(y.ref)} · ${safe(y.source)}</p>`).join('')}
    <details class="fileGuide"><summary>Review all ${deliveries.length} delivery rows</summary>
    ${deliveries.map((y,i)=>`<div class="docfile"><div><b>${safe(y.id+' / '+y.ref+' · '+y.accepted+' of '+y.signed+' t · €'+y.rate+'/t')}</b><small>${safe(y.source)}${y.original?' · Edited':''}</small></div><button class="link" data-delivery="${i}">Edit</button></div>`).join('')}</details></section>`:''}
   </section>`
  all('[data-proof]').forEach(b=>b.onclick=()=>navigate(b.dataset.proof))
  const picker=$('#filePick'),drop=$('#drop')
  $('#browseDocs').onclick=()=>picker.click()
  picker.onchange=()=>{if(picker.files.length)ingest([...picker.files])}
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
  drop.ondragleave=()=>drop.classList.remove('over')
  drop.ondrop=e=>{e.preventDefault();if(!loading&&e.dataTransfer.files.length)ingest([...e.dataTransfer.files])}
  $('#clearDocs').onclick=()=>{clear();render()}
  $('#sampleDocs').onclick=loadExample
  if($('#dismissDocs'))$('#dismissDocs').onclick=()=>{errors=[];render()}
  all('[data-remove]').forEach((b,i)=>b.onclick=()=>{batch.splice(i,1);render()})
  all('[data-use]').forEach((b,i)=>b.onchange=()=>{facts[i].excluded=!b.checked;render()})
  all('[data-statement]').forEach((b,i)=>b.onclick=()=>edit(facts[i],{text:'Statement'}))
  all('[data-delivery]').forEach((b,i)=>b.onclick=()=>edit(deliveries[i],{id:'Order',ref:'Docket',signed:'Signed tonnes',accepted:'Accepted tonnes',rate:'Rate EUR'}))
  all('[data-invoice]').forEach((b,i)=>b.onclick=()=>{
   const {x,d,values}=joined.rows[i]
   edit(x,{invoice:'Invoice ID',id:'Order',ref:'Docket',amount:'Net EUR',vat:'VAT EUR (optional pair)',total:'Total EUR (optional pair)'},(d?'<p>Delivery · '+safe(d.source)+'</p>':'')+(values?Engine.rules.map((r,j)=>line(r.name,euro(Engine.draft(values,j).amount))).join(''):''))
  })
  $('#docQuestions').onclick=()=>{
   if(!canAsk)return
   description=brief
   const session=Interview.create(brief)
   session.documents=included.map(({source,text})=>({source,text}))
   conversation(session)
  }
  $('#docDiscovery').onclick=()=>{
   if(!canBill)return
   modal('<h2>Use these billing records?</h2><p>This replaces the current billing records and clears previous billing decisions. Your workspace schedules and inbox stay in this tab.</p><button id="confirmBilling" class="primary">Load '+matched+' linked invoices →</button>')
   $('#confirmBilling').onclick=()=>{
    dialog.close()
    const sources=joined.rows.map(({x,d})=>({id:x.id,invoice:x.invoice,invoiceSource:x.source,deliverySource:d.source,corrected:!!(x.original||d.original)}))
    start(joined.files,3,sources)
   }
  }
  $('#docReport').onclick=()=>download('thread-evidence.json',{files:batch,links:joined.rows,unmatched:joined.orphan,unit:'EUR in source, cents in calculated amounts'})
 }
 function edit(obj,fields,extra=''){
  modal(`<div class="label">Evidence review</div><h2>Check extraction</h2><p>${safe(obj.source)}</p>${extra}<form id="fixDoc">${Object.entries(fields).map(([k,label])=>`<label>${label}<input ${['vat','total'].includes(k)?'':'required'} maxlength="${k==='text'?800:48}" name="${k}" value="${safe(obj[k]||'')}"></label>`).join('')}
    <p>Changes affect the local copy. The evidence export retains the original values.</p><button class="primary">Save and recheck</button></form>`)
  $('#fixDoc').onsubmit=e=>{
   e.preventDefault()
   if(!obj.original)obj.original={...obj}
   for(const [k,value] of new FormData(e.target))obj[k]=value.trim()
   dialog.close();if(page===5)render()
  }
 }
 async function ingest(list,sample=false){
  if(loading)return
  const token=++serial
  if(list.length+(sample?0:batch.length)>10){errors=['Use at most 10 files.'];render();return}
  loading=true;errors=[];render()
  const pending=[],failed=[]
  for(const entry of list){
   if(token!==serial)return
   const name=sample?entry:entry.name
   try{
    if(entry.size>5242880)throw Error('Use files up to 5 MB.')
    let raw=entry
    if(sample){
     raw=await fetch('pack/'+name)
     if(!raw.ok)throw Error('Could not load sample. Use the hosted demo or serve dist over HTTP.')
    }
    const result=await Documents.read(name,new Uint8Array(await raw.arrayBuffer()))
    if(result.statements.length+result.deliveries.length+result.invoices.length>500)throw Error('Use at most 500 extracted entries per file.')
    pending.push(result)
   }catch(e){failed.push(name+' · '+e.message)}
  }
  if(token!==serial)return
  if(sample&&pending.length)batch=[]
  batch.push(...pending);errors=failed;loading=false
  if(page===5)render()
 }
 function loadExample(){
  if(!batch.length)return ingest(samples,true)
  modal('<h2>Replace inbox?</h2><p>This loads the three sample files and clears current inbox corrections.</p><button class="primary" id="replaceDocs">Replace inbox</button>')
  $('#replaceDocs').onclick=()=>{dialog.close();ingest(samples,true)}
 }
 function digest(){
  if(loading||errors.length)return 'Check Documents for pending files or errors.'
  if(!batch.length)return 'No documents loaded. Open Documents to import a sample pack.'
  const facts=collect('statements').filter(x=>!x.excluded), invoices=collect('invoices'), joined=Documents.reconcile(collect('deliveries'),invoices)
  const conflicts=Compiler.extract(facts.map(x=>x.text).join('\n')).conflicts
  return batch.length+' files · '+invoices.length+' invoices · '+joined.rows.filter(x=>!x.errors.length).length+' clean matches. '+conflicts.length+' policy conflicts. '+conflicts.join(' ')
 }
 return {render,clear,loadExample,ingest,digest,hasFiles:()=>batch.length>0||loading}
})()
