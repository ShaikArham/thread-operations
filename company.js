const Company=(()=>{
 const E=typeof module==='undefined'?Engine:require('./engine')
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 const clone=x=>JSON.parse(JSON.stringify(x))
 const amount=(r,policy)=>policy===4?(r.s-r.a<=2?r.a*r.rate:0):policy===3?Math.round((r.s+r.a)*r.rate/2):E.draft(r,policy).amount
 function create(){
  const customers=[{id:'C01',name:'Canal Civil'},{id:'C02',name:'Harbour Paving'}]
  const orders=E.parse(E.sample).map(({id,ref,s,a,rate},i)=>({
   id,ref,s,a:id==='103'?16:a,rate,customer:customers[i%2].id,truck:'T'+(1+i%2),slot:8+i,
   stage:id==='104'?'Scheduled':'Delivered',source:'Fictional order '+id+' · docket '+ref,policy:null,approved:false
  }))
  return {customers,orders,events:[],revision:0}
 }
 function totals(c){
  let ready=0,held=0,exposure=0
  for(const r of c.orders){
   exposure+=r.s*r.rate
   if(r.actual!=null)continue
   if(r.approved)ready+=amount(r,r.policy)
   else held++
  }
  return {ready,held,exposure}
 }
 function change(c,id,action,value,revision=c.revision){
  check(revision===c.revision,'Stale decision. Refresh the record.')
  const r=c.orders.find(x=>x.id===id)
  check(r,'Unknown order')
  const before=clone(r),prior=totals(c)
  if(action==='dispatch'){
   check(r.stage==='Scheduled','Already dispatched')
   r.stage='Dispatched'
  }else if(action==='receive'){
   check(r.stage==='Dispatched','Dispatch first')
   r.stage='Delivered'
  }else if(action==='schedule'){
   check(r.stage==='Scheduled'&&Number.isInteger(value)&&value>=6&&value<=19,'Choose an available whole hour from 06 to 19')
   check(!c.orders.some(x=>x.id!==id&&x.truck===r.truck&&x.slot===value),'Truck already booked')
   r.slot=value
  }else{
   check(r.stage==='Delivered','Delivery proof required')
   check(!c.mapping||action==='approve'||(r.live&&action==='correct'),'Review imported terms through the interview')
   if(action==='correct'){
    check(Number.isInteger(value)&&value>=0&&value<=r.s,'Check accepted tonnes')
    r.a=value
   }else if(action==='policy'){
    check([0,1,2,3].includes(value),'Unknown billing policy')
    r.policy=value
   }else if(action==='approve'){
    check(r.actual==null&&!r.approved&&r.policy!==null&&!r.pending,'Resolve the billing decision first')
    r.approved=true
   }else throw Error('Unsupported action')
   if(action!=='approve')r.approved=false
  }
  c.events.push({revision:++c.revision,id,action,before,after:clone(r),prior,total:totals(c),at:new Date().toISOString()})
 }
 function book(c,customer,truck,slot,s,rate){
  const prior=c.orders.find(x=>x.customer===customer)
  check(prior&&['T1','T2'].includes(truck),'Choose a customer and truck')
  check(Number.isInteger(slot)&&slot>=6&&slot<=19,'Check the departure time')
  check(Number.isInteger(s)&&s>0&&s<=100&&Number.isInteger(rate)&&rate>0&&rate<=1000000,'Check tonnes and rate')
  check(!c.orders.some(x=>x.truck===truck&&x.slot===slot),'Truck already booked')
  let n=c.orders.length+1
  while(c.orders.some(x=>x.id==='N'+n||x.ref==='DN'+n))n++
  const record={id:'N'+n,ref:'DN'+n,customer,truck,slot,s,a:s,rate,actual:null,source:'Coordinator booking',stage:'Scheduled',live:true,approved:false,policy:null}
  if(c.mapping)Object.assign(record,{review:prior.review,policy:prior.policy,pending:prior.pending})
  const before=totals(c)
  c.orders.push(record)
  c.events.push({revision:++c.revision,id:record.id,action:'Booked',before:{a:0},after:clone(record),prior:before,total:totals(c),at:new Date().toISOString()})
  return record.id
 }
 return {create,amount,totals,change,book,check,clone}
})()
if(typeof module!=='undefined')module.exports=Company
