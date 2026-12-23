const Documents=(()=>{
 const node=typeof module!=='undefined'&&!!module.exports
 const engine=node?require('./engine'):Engine
 const compiler=node?require('./compiler'):Compiler
 const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
 const norm=x=>String(x||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'')
 const columns={
  id:['order','orderid','orderno','ordernumber','purchaseorder','po','ponumber'],
  ref:['delivery','deliveryid','docket','docketid','docketnumber','deliverynote'],
  signed:['signed','signedt','signedtonnes','deliveredtonnes'],
  accepted:['accepted','acceptedt','acceptedtonnes'],
  rate:['rate','rateeur','ratepertonne','unitprice'],
  invoice:['invoice','invoiceid','invoiceno','invoicenumber'],
  amount:['net','netamount','neteur','subtotal','subtotalexvat','drafteur','amountbeforevat'],
  vat:['vat','vatamount','vateur'],total:['total','totaleur','grandtotal','grossamount'],
  statement:['statement','policy','description','businessrule','rule','brief','notes']
 }
 function csv(text){
  const rows=[];let row=[],field='',quoted=false
  for(let i=0;i<text.length;i++){
   const ch=text[i]
   if(ch==='"'&&quoted&&text[i+1]==='"'){field+='"';i++}
   else if(ch==='"')quoted=!quoted
   else if(!quoted&&(ch===','||ch==='\n')){
    row.push(field.trim());field=''
    if(ch==='\n'){rows.push(row);row=[]}
   }else field+=ch
  }
  if(quoted)throw Error('Unclosed quote in CSV.')
  if(row.length||field)rows.push([...row,field.trim()])
  return rows.map((cells,i)=>({line:i+1,cells}))
 }
 function sheets(bytes,zip,Parser){
  let expanded=0
  const files=zip.unzipSync(bytes,{filter:f=>{
   if(!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(f.name))return false
   expanded+=f.originalSize
   if(expanded>12000000)throw Error('Workbook exceeds the 12 MB expanded limit.')
   return true
  }})
  function xml(path){
   if(!files[path])throw Error('Missing workbook component. Save as a standard XLSX file.')
   const raw=decode(files[path])
   if(/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('Unsupported XML declarations.')
   const doc=new Parser().parseFromString(raw,'application/xml')
   if(doc.getElementsByTagName('parsererror').length)throw Error('Invalid workbook XML.')
   return doc
  }
  const tags=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name))
  const strings=files['xl/sharedStrings.xml']?tags(xml('xl/sharedStrings.xml'),'si').map(x=>x.textContent):[]
  const rels=tags(xml('xl/_rels/workbook.xml.rels'),'Relationship')
  const book=tags(xml('xl/workbook.xml'),'sheet').filter(x=>!['hidden','veryHidden'].includes(x.getAttribute('state')))
  if(book.length>12)throw Error('Use 12 visible sheets or fewer.')
  return book.map(sheet=>{
   const target=rels.find(r=>r.getAttribute('Id')===sheet.getAttribute('r:id'))?.getAttribute('Target')
   if(!target)throw Error('Sheet reference missing.')
   const path=target.startsWith('/xl/')?target.slice(1):'xl/'+target
   const rows=tags(xml(path),'row')
   if(rows.length>501)throw Error('Use at most 500 data rows per sheet.')
   return {name:sheet.getAttribute('name'),rows:rows.map((row,i)=>{
    const cells=[]
    for(const c of tags(row,'c')){
     const letters=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
     const index=letters?[...letters].reduce((a,ch)=>26*a+ch.charCodeAt(0)-64,0)-1:cells.length
     if(index>=100)throw Error('Use at most 100 columns.')
     if(tags(c,'f').length)throw Error('Formula cell '+c.getAttribute('r')+'. Export values only.')
     const type=c.getAttribute('t'),raw=tags(c,'v')[0]?.textContent||''
     cells[index]=String(type==='s'?strings[+raw]??'':type==='inlineStr'?tags(c,'is')[0]?.textContent||'':raw).trim()
    }
    return {line:row.getAttribute('r')||i+1,cells}
   })}
  })
 }
 function net(value){
  const v=String(value).replace(/^(?:EUR|€)\s*/i,'').replace(/\s*(EUR|€)$/i,'').trim()
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(v)?v.replaceAll(',',''):v
 }
 function fromTable(table,source,out){
  const rows=table.filter(r=>r.cells.some(Boolean))
  if(!rows.length)return
  if(rows.length>501)throw Error('Use up to 500 records per sheet.')
  const names=rows[0].cells.map(norm)
  const index={}
  for(const [key,aliases] of Object.entries(columns)){
   const hits=names.flatMap((s,i)=>aliases.includes(s)?[i]:[])
   if(hits.length>1)throw Error('Ambiguous '+key+' column in '+source)
   if(hits.length)index[key]=hits[0]
  }
  if(!Object.keys(index).some(k=>!['id','ref','vat','total'].includes(k))){out.notes.push(source+' · No supported columns.');return}
  for(const {line,cells} of rows.slice(1)){
   const entry={source:source+' · row '+line}
   for(const [key,i] of Object.entries(index))entry[key]=cells[i]||''
   if(entry.statement)out.statements.push({source:entry.source,text:entry.statement})
   if('accepted' in entry||'rate' in entry||'signed' in entry)out.deliveries.push({...entry,rate:net(entry.rate||'')})
   if('amount' in entry||'invoice' in entry)out.invoices.push({...entry,amount:net(entry.amount||''),vat:net(entry.vat||''),total:net(entry.total||'')})
  }
 }
 function fromText(lines,source,out){
  const fields={source},duplicates=new Set()
  let found=0
  for(const [i,t] of lines.entries()){
   const text=t.trim()
   if(!text)continue
   const pair=text.match(/^(invoice(?:\s*(?:number|no\.?|id))?|order(?:\s*(?:number|no\.?|id))?|purchase order|po|docket(?:\s*(?:number|id))?|delivery(?: note| id)?|vat(?: amount)?|(?:grand )?total|gross amount|net(?: amount)?|subtotal(?: ex vat)?|amount before vat)\s*[:#]?\s+(.+)$/i)
   if(pair){
    const key=Object.keys(columns).find(k=>columns[k].includes(norm(pair[1])))
    if(key){
     if(key in fields)duplicates.add(key)
     fields[key]=['amount','vat','total'].includes(key)?net(pair[2]):pair[2].trim()
     continue
    }
   }
   const x=compiler.extract(text)
   if((Object.keys(x.sources).length||x.values.checks.length)&&!/^\d+\s/.test(text)){
    out.statements.push({source:source+' · line '+(i+1),text});found++
   }
  }
  if('invoice' in fields||'amount' in fields){
   for(const k of duplicates)fields[k]=''
   if(duplicates.size)out.notes.push(source+' · Repeated labels need review: '+[...duplicates].join(', '))
   out.invoices.push(fields)
  }else if(!found)out.notes.push(source+' · No supported statements or invoice labels.')
 }
 async function pdf(bytes){
  const lib=await import('./vendor/pdf.min.js')
  lib.GlobalWorkerOptions.workerSrc=node?'./pdf.worker.min.js':new URL('vendor/pdf.worker.min.js',document.baseURI).href
  const task=lib.getDocument({data:bytes,isEvalSupported:false,useSystemFonts:true,disableFontFace:true,verbosity:0})
  try{
   const doc=await task.promise
   if(doc.numPages>30)throw Error('Maximum 30 PDF pages per file.')
   const pages=[]
   for(let p=1;p<=doc.numPages;p++){
    const page=await doc.getPage(p),text=await page.getTextContent(),lines=[]
    for(const item of text.items){
     if(!item.str?.trim())continue
     const y=item.transform[5],x=item.transform[4]
     let row=lines.find(r=>Math.abs(r.y-y)<2)
     if(!row){row={y,parts:[]};lines.push(row)}
     row.parts.push({x,value:item.str.trim()})
    }
    if(!lines.length)throw Error('No selectable text on page '+p+'. OCR is not supported.')
    pages.push(lines.sort((a,b)=>b.y-a.y).map(r=>r.parts.sort((a,b)=>a.x-b.x).map(z=>z.value).join(' ')))
    page.cleanup()
   }
   return pages
  }finally{await task.destroy()}
 }
 async function read(name,bytes,parser){
  if(bytes.length>5*1024*1024)throw Error('Maximum 5 MB per file.')
  const out={name,statements:[],deliveries:[],invoices:[],notes:[]}
  const ext=name.split('.').pop().toLowerCase()
  if(ext==='xlsx'){
   const zip=node?require('./vendor/fflate.js'):fflate
   for(const sheet of sheets(bytes,zip,parser||DOMParser))fromTable(sheet.rows,name+' · '+sheet.name,out)
  }else if(ext==='csv')fromTable(csv(decode(bytes)),name,out)
  else if(ext==='txt')fromText(decode(bytes).split(/\r?\n/),name,out)
  else if(ext==='pdf')(await pdf(bytes)).forEach((lines,i)=>fromText(lines,name+' · p. '+(i+1),out))
  else throw Error('Choose an XLSX, CSV, TXT or text PDF.')
  if(!out.statements.length&&!out.deliveries.length&&!out.invoices.length)throw Error('No supported records found. Check the example formats.')
  return out
 }
 function reconcile(deliveries,invoices){
  const count=(arr,key,val)=>arr.filter(x=>x[key]===val).length
  const key=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,14}$/.test(s)
  const rows=invoices.map(x=>{
   const errors=[]
   const d=deliveries.find(y=>y.id===x.id&&y.ref===x.ref)
   if(!key(x.id)||!key(x.ref))errors.push('Missing or invalid order / docket')
   if(!key(x.invoice))errors.push('Missing or invalid invoice ID')
   if(count(invoices,'invoice',x.invoice)>1)errors.push('Repeated invoice')
   if(count(invoices,'id',x.id)>1||count(invoices,'ref',x.ref)>1)errors.push('Repeated order or docket')
   if(!d)errors.push('No matching delivery')
   else if(count(deliveries,'id',x.id)>1||count(deliveries,'ref',x.ref)>1)errors.push('Ambiguous delivery')
   if(!/^\d{1,10}(\.\d{1,2})?$/.test(x.amount))errors.push('Review net amount')
   if(x.vat||x.total){
    const money=[x.amount,x.vat,x.total]
    if(!money.every(t=>/^\d{1,10}(\.\d{1,2})?$/.test(t||'')))errors.push('Review net, VAT and total together')
    else{
     const [netCents,vatCents,grossCents]=money.map(n=>Math.round(Number(n)*100))
     if(netCents+vatCents!==grossCents)errors.push('Net plus VAT differs from total')
    }
   }
   let values=null
   if(d&&!errors.length){
    if(!/^\d{1,6}(\.\d{1,2})?$/.test(d.rate)||!/^\d{1,4}$/.test(d.signed)||!/^\d{1,4}$/.test(d.accepted))errors.push('Invalid delivery fields')
    else try{values=engine.parse(makeFiles([{d,x}]))[0]}catch{errors.push('Check quantities and rate')}
   }
   return {x,d,errors,values}
  })
  const orphan=deliveries.filter(d=>!rows.some(r=>r.d===d))
  const ok=rows.length>0&&rows.length<=100&&!orphan.length&&rows.every(r=>!r.errors.length)
  return {rows,orphan,files:ok?makeFiles(rows):null}
 }
 function makeFiles(rows){
  return engine.sample.map((text,i)=>[text.split('\n')[0],...rows.map(({d,x})=>[[x.id,d.rate],[x.id,x.ref,d.signed,d.accepted],[x.id,x.ref,x.amount]][i].join(','))].join('\n'))
 }
 return {read,reconcile,fromText,csv}
})()
if(typeof module!=='undefined')module.exports=Documents
