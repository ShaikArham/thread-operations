// The approval gate accepts only independently parsed quantities.
const {parse}=require('csv-parse/browser/esm/sync')
const aliases=[
 ['order','orderid','orderno','ordernumber','purchaseorder','po','ponumber'],
 ['delivery','deliveryid','docket','docketid','docketnumber','deliverynote'],
 ['signed','signedt','signedtonnes','deliveredtonnes'],
 ['accepted','acceptedt','acceptedtonnes']
]
module.exports=function matches(content,order,signed,accepted){
 try{
  const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(content,c=>c.charCodeAt(0)))
  const [header,...rows]=parse(text,{trim:true,skip_empty_lines:true,max_record_size:24576})
  if(rows.length>500||header.length>100)return false
  const names=header.map(x=>x.toLowerCase().replace(/[^a-z0-9]/g,''))
  const ix=aliases.map(options=>names.flatMap((name,i)=>options.includes(name)?[i]:[]))
  if(ix.some(x=>x.length!==1))return false
  const [id,ref,s,a]=ix.map(x=>x[0])
  const matches=rows.filter(r=>r[id]===order.id||r[ref]===order.ref)
  if(matches.length!==1)return false
  const row=matches[0]
  return row[id]===order.id&&row[ref]===order.ref&&/^\d+$/.test(row[s])&&/^\d+$/.test(row[a])&&+row[s]===signed&&+row[a]===accepted
 }catch{return false}
}
