const Engine = (() => {
 const rules = [
  {name:'Signed quantity',basis:'Signed tonnes',qty:d=>d.s},
  {name:'Accepted quantity',basis:'Accepted tonnes',qty:d=>d.a},
  {name:'Hold until resolved',basis:'Undisputed load',qty:d=>d.a===d.s?d.s:0}
 ]
 const sample=[
 'order,rate_eur\n101,80\n102,75\n103,80\n104,70',
 'order,delivery,signed_t,accepted_t\n101,D01,12,12\n102,D02,18,18\n103,D03,20,20\n104,D04,15,15',
 'order,delivery,draft_eur\n101,D01,960\n102,D02,1350\n103,D03,1600\n104,D04,1050'
 ]
 const headers=sample.map(t=>t.split('\n')[0])
 function parse(files){
  const [orders,dockets,invoices]=files.map((csv,i)=>{
   const [head,...lines]=csv.trim().split(/\r?\n/)
   if(head!==headers[i]||!lines.length||lines.length>100)throw Error('File '+(i+1)+' needs the sample header and 1–100 rows.')
   const seen=new Set(), map=new Map()
   lines.forEach((s,j)=>{
    const row=s.split(','),[id,ref]=row
    const good=x=>/^[A-Za-z0-9_-]{1,14}$/.test(x)
    if(row.length!==head.split(',').length||!good(id)||map.has(id)||(i&&(!good(ref)||seen.has(ref))))throw Error('Invalid or duplicate key in file '+(i+1)+', row '+(j+2)+'.')
    seen.add(ref);map.set(id,{row,line:j+2})
   })
   return map
  })
  const cents=x=>{
   if(!/^[0-9]{1,10}(\.\d{1,2})?$/.test(x))throw Error('Use non-negative euro amounts with up to two decimals.')
   return Math.round(Number(x)*100)
  }
  if(orders.size!==dockets.size||orders.size!==invoices.size)throw Error('Each order needs one docket and one draft.')
  return Array.from(orders,([id,o])=>{
   const d=dockets.get(id),i=invoices.get(id)
   if(!d||!i||d.row[1]!==i.row[1])throw Error('Mismatched records for '+id+'.')
   const rate=cents(o.row[1]),s=+d.row[2],a=+d.row[3]
   if(!rate||rate>99999999||!d.row.slice(2).every(t=>/^\d{1,4}$/.test(t))||s<1||a>s)throw Error('Check '+id+'. Use a positive rate below €1m and 1–9999 signed tonnes. Accepted must be present and between zero and signed.')
   return {id,ref:d.row[1],s,a,rate,actual:cents(i.row[2]),lines:[o.line,d.line,i.line]}
  }).sort((a,b)=>a.id.localeCompare(b.id,'en'))
 }
 function draft(d,r){
  const tonnes=rules[r].qty(d)
  return {tonnes,amount:tonnes*d.rate,unbilled:d.s-tonnes,disputed:d.s-d.a}
 }
 const fits=rows=>rules.map((_,r)=>rows.filter(d=>draft(d,r).amount===d.actual).length)
 function find(rows){
  const scores=fits(rows),viable=scores.flatMap((n,i)=>n===rows.length?[i]:[])
  const candidates=viable.length>=2?viable:[0,1,2]
  let best
  for(const row of rows){
   const step=Math.max(1,Math.floor(row.s/5))
   for(let a=row.s-step;a>=0;a-=step){
    const d={...row,a},amounts=candidates.map(r=>draft(d,r).amount)
    const pairs=amounts.reduce((n,x,i)=>n+amounts.slice(i+1).filter(y=>y!==x).length,0)
    const score=[pairs,-Number(a!==row.a),row.s*row.rate]
    if(!best||score.some((v,i)=>score.slice(0,i).every((w,j)=>w===best.score[j])&&v>best.score[i]))best={d,score}
   }
  }
  return best.d
 }
 function verify(rows,test,r){
  const checks=rows.map(d=>({label:'Order '+d.id,expected:d.actual,actual:draft(d,r).amount}))
  if(test)checks.unshift({label:'Owner decision',expected:test.expected,actual:draft(test.input,r).amount})
  const scores=fits(rows)
  const remaining=rules.filter((_,i)=>scores[i]===rows.length&&(!test||draft(test.input,i).amount===test.expected)).length
  return {checks,remaining,pass:!!test&&remaining===1&&checks.every(c=>c.actual===c.expected)}
 }
 return {rules,parse,sample,draft,fits,find,verify}
})()
if(typeof module!=='undefined')module.exports=Engine
