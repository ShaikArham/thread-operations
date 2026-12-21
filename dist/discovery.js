// A single numeric split chooses between two billing policies.
// Keep hypotheses as data so the report can replay the selected cutoff.
const Discovery = (() => {
 const engine = typeof module==='undefined' ? Engine : require('./engine')
 const {rules,draft,sample}=engine
 const features = {
  dispute:{label:'Disputed weight',value:d=>d.s-d.a},
  signed:{label:'Signed weight',value:d=>d.s},
  rate:{label:'Rate per tonne',value:d=>d.rate}
 }
 const examples=[
  ['201',80,20,19,1520],['202',90,14,12,1080],['203',75,18,15,0],
  ['204',80,12,8,0],['205',65,24,22,1430],['206',95,16,13,0],
  ['207',85,10,9,765],['208',90,24,19,0],['209',75,22,20,1500],
  ['210',65,20,17,0],['211',85,14,14,1190],['212',80,16,16,1280]
 ]
 function fixture(conflict=false){
  const files=sample.map(s=>s.split('\n')[0])
  for(const [id,rate,s,a,amount] of examples){
   files[0]+='\n'+id+','+rate
   files[1]+='\n'+[id,'D'+id,s,a]
   files[2]+='\n'+[id,'D'+id,conflict&&id==='209'?1650:amount]
  }
  return files
 }
 function branch(model,row){
  return !model.feature || features[model.feature].value(row)<=model.limit ? model.left : model.right
 }
 function predict(model,row){return draft(row,branch(model,row))}
 function learn(rows){
  const data=rows.map(row=>({row,amounts:rules.map((_,i)=>draft(row,i).amount)}))
  const base=rules.map((_,i)=>({left:i,hits:data.filter(x=>x.amounts[i]===x.row.actual).length}))
  const baseline=Math.max(...base.map(m=>m.hits))
  let best=baseline,leaders=base.filter(m=>m.hits===best),searched=base.length
  if(baseline===rows.length)return {baseline,best,leaders,searched}
  // Count cases that favour each policy over its alternative. A full
  // acceptance that every rule explains must not justify a new branch.
  for(const [feature,{value}] of Object.entries(features)){
   const sorted=data.slice().sort((x,y)=>value(x.row)-value(y.row))
   for(let left=0;left<rules.length;left++)for(let right=0;right<rules.length;right++){
    if(left===right)continue
    let low=0,high=0,hits=base[right].hits
    const vote=x=>Number(x.amounts[left]===x.row.actual)-Number(x.amounts[right]===x.row.actual)
    for(const x of sorted)if(vote(x)<0)high++
    for(let i=0;i<sorted.length-1;i++){
     const x=sorted[i],delta=vote(x)
     hits+=delta
     if(delta>0)low++
     if(delta<0)high--
     const limit=value(x.row),next=value(sorted[i+1].row)
     if(limit===next||low<2||high<2)continue
     searched++
     if(hits<=baseline||hits<best)continue
     if(hits>best){best=hits;leaders=[]}
     leaders.push({feature,limit,next,left,right,hits,low,high})
    }
   }
  }
  return {baseline,best,leaders,searched}
 }
 function analyze(rows){
  const result=learn(rows),model=result.leaders[0]
  const validations=rows.map((row,i)=>{
   if(rows.length===1)return null
   const other=learn(rows.filter((_,j)=>i!==j))
   const predictions=new Set()
   for(const candidate of other.leaders){
    predictions.add(predict(candidate,row).amount)
    if(candidate.feature){
     const x=features[candidate.feature].value(row)
     if(x>candidate.limit&&x<candidate.next)predictions.add(draft(row,candidate.left).amount)
    }
   }
   return predictions.size===1?[...predictions][0]:null
  })
  const held=validations.filter((v,i)=>v===rows[i].actual).length
  const gap=Boolean(model.feature&&model.next-model.limit>1)
  const unique=result.leaders.length===1
  const eligible=unique&&!gap&&result.best===rows.length&&held===rows.length
  return {...result,model,held,validations,gap,unique,eligible}
 }
 return {features,fixture,branch,predict,learn,analyze}
})()
if(typeof module!=='undefined')module.exports=Discovery
