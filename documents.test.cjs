const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {JSDOM}=require('jsdom')
const D=require('./dist/documents'),I=require('./dist/interview'),E=require('./dist/engine')
const parser=new JSDOM('').window.DOMParser
const bytes=n=>new Uint8Array(fs.readFileSync('dist/pack/'+n))
const load=n=>D.read(n,bytes(n),parser)
const mock=(n,x)=>D.read(n,new TextEncoder().encode(x),parser)
const book=load('operations.xlsx'),bills=load('invoices.pdf'),policy=load('policy.pdf')
test('XLSX preserves worksheet names, row numbers and separate record types',async()=>{
 const b=await book
 assert.equal(b.deliveries.length,12);assert.equal(b.statements.length,5)
 assert.match(b.deliveries[8].source,/Dispatch · row 10/)
})
test('real PDF text extraction keeps invoice ID and net separate from gross',async()=>{
 const b=await bills
 assert.equal(b.invoices.length,12)
 assert.deepEqual(b.invoices[0],{source:'invoices.pdf · p. 1',invoice:'INV-201',id:'201',ref:'D201',amount:'1520.00',vat:'349.60',total:'1869.60'})
 assert.equal(b.invoices[2].amount,'0.00')
})
test('two actual sources generate an independent 130 degree probe',async()=>{
 const facts=[...(await book).statements,...(await policy).statements]
 const s=I.create(facts.map(f=>f.text).join('\n'))
 assert.equal(I.next(s).probe.reading,130)
 I.answer(s,{limit:135})
 assert.equal(I.resolved(s).values.checks.length,2)
})
test('joined source files recreate the billing evidence and infer the cutoff',async()=>{
 const joined=D.reconcile((await book).deliveries,(await bills).invoices)
 const analyzed=require('./dist/discovery').analyze(E.parse(joined.files))
 assert.equal(analyzed.best,12);assert.equal(analyzed.model.limit,2);assert(analyzed.eligible)
})
test('duplicates, missing fields, wrong totals and unmatched records cannot transfer',async()=>{
 const [d]=(await book).deliveries,[x]=(await bills).invoices
 for(const extra of [{vat:'3'},{amount:''},{id:'404'},{invoice:''},{total:''},{amount:'12,30'}])assert(!D.reconcile([d],[{...x,...extra}]).files)
 assert(!D.reconcile([d,d],[x]).files)
 assert(!D.reconcile([d],[x,x]).files)
 assert(!D.reconcile([{...d,accepted:'21'}],[x]).files)
})
test('CSV supports quoted commas and rejects duplicate headings',async()=>{
 const b=await mock('test.csv','Invoice,Order,Docket,Net amount\nI-4,O-1,D-2,"1,250.00"')
 assert.equal(b.invoices[0].amount,'1250.00')
 await assert.rejects(mock('test.csv','Order,PO,Statement\n1,2,Hello'))
 await assert.rejects(mock('test.csv','Statement\n"unclosed'))
})
test('rejects unsupported types, large files and ambiguous net amounts',async()=>{
 await assert.rejects(mock('no.xls','fake'))
 await assert.rejects(D.read('huge.pdf',new Uint8Array(5242881)))
 const b=await mock('test.txt','Invoice: 22\nNet amount: 55\nSubtotal: 34')
 assert.equal(b.invoices[0].amount,'');assert.equal(b.notes.length,1)
})
test('document review to owner decision and billing discovery, including correction',async()=>{
 const read=f=>fs.readFileSync('dist/'+f,'utf8')
 const w=new JSDOM(read('index.html'),{runScripts:'outside-only'}).window
 const $=s=>w.document.querySelector(s),click=s=>$(s).click()
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 $('dialog').showModal=function(){this.open=true};$('dialog').close=function(){this.open=false}
 // Use the actual Node PDF.js loader for the binary fixtures in this DOM simulation.
 w.Documents={...D,read:(name,raw)=>D.read(name,raw,w.DOMParser)}
 w.fetch=async url=>({ok:true,arrayBuffer:async()=>bytes(url.split('/')[1]).buffer})
 const scripts=Array.from(w.document.scripts).map(x=>x.getAttribute('src')).filter(x=>!['documents.js','vendor/fflate.js'].includes(x))
 w.eval(scripts.map(read).join('\n')+'\nwindow.loadPack=Inbox.loadExample')
 click('[data-page="5"]');await w.loadPack()
 assert.equal(w.document.querySelectorAll('[data-invoice]').length,12)
 assert(!$('#docDiscovery').disabled)
 click('[data-invoice="0"]');$('[name="total"]').value='10';click('#fixDoc button')
 assert($('#docDiscovery').disabled)
 click('[data-invoice="0"]');$('[name="total"]').value='1869.60';click('#fixDoc button')
 click('#docDiscovery');click('#confirmBilling');click('[data-trace="0"]')
 assert.match($('dialog').textContent,/invoices.pdf · p. 1/);click('.close')
 click('#backInbox');click('#docQuestions')
 assert.match($('#question').textContent,/130 °C/)
 assert.match($('.ask').textContent,/policy.pdf/)
 click('[data-answer="1"]');click('#finishInterview');click('#accept');click('#generate')
 assert.equal($('h1').textContent,'Delivery schedule')
 click('#blueprint');assert.match($('dialog').textContent,/operations.xlsx/)
})
