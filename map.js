// Fixed column positions in a shared 1000-unit coordinate space. Vertical
// position uses CSS pixels to keep hit areas usable as the graph grows.
const MapView=(()=>{
 const engine=typeof module==='undefined'?Operations:require('./operations')
 const statusKey=status=>status==='Ready'?'ready':status==='Blocked'?'blocked':'done'
 function layout(s,limit){
  const checks=engine.evaluate(s,limit)
  const resources=s.model.resources.filter(([id])=>s.rows.some(r=>r.resource===id))
  const jobs=resources.flatMap(([id,label])=>s.rows.map((r,i)=>({r,check:checks[i],label})).filter(j=>j.r.resource===id).sort((a,b)=>a.r.start-b.r.start))
  const h=Math.max(340,jobs.length*68)
  const place=(i,n)=>Math.round(h*(i+0.5)/n)
  const left=resources.map(([id,label,capacity],i)=>({id,label,capacity,y:place(i,resources.length)}))
  const right=['Ready','Blocked',s.model.done].map((status,i)=>({status,y:place(i,3),count:checks.filter(c=>c.status===status).length}))
  const nodes=jobs.map(({r,check,label},i)=>({
   id:r.id,name:r.name,resource:r.resource,label,status:check.status,issues:check.issues,
   y:place(i,jobs.length),from:left.find(x=>x.id===r.resource).y,to:right.find(x=>x.status===check.status).y
  }))
  return {h,left,right,nodes}
 }
 // Pick the closest stricter measurement that actually blocks a booking.
 function suggestion(s){
  const [,,,min,max]=s.model.policy
  const guard=s.model.guards.find(g=>g[2]==='limit')
  if(!guard)return null
  const delta=guard[1]==='<='?-1:1
  const current=engine.evaluate(s)
  const values=s.rows.filter((_,i)=>!current[i].issues.length).map(r=>r[guard[0]]+delta)
    .filter(x=>x>=min&&x<=max&&x!==s.limit)
  return values.length?values.sort((a,b)=>Math.abs(a-s.limit)-Math.abs(b-s.limit))[0]:null
 }
 function markup(s){
  const m=s.model,[name,,unit,min,max]=m.policy,trial=suggestion(s)
  return `<div class="network">
  <div class="graph-labels"><span>${m.resource}</span><span>${m.item}</span><span>Status</span></div>
  <div class="net-scroll"><div class="net-stage"></div></div>
  <div class="net-caption"><span class="legend-dot"></span><span id="traceText" aria-live="polite"></span><button id="unfocus">Show all</button><button id="jumpInspector">Details ↓</button></div></div>
  <div class="sim"><div class="spread"><label for="simLimit">${name}</label><output id="proposed" for="simLimit"></output></div>
  <input id="simLimit" type="range" min="${min}" max="${max}" step="1" value="${s.limit}" aria-label="Preview ${name} in ${unit}">
  <div class="sim-foot"><span id="consequences" aria-live="polite"></span><div>${trial===null?'':'<button id="tryLimit" data-limit="'+trial+'">Try '+trial+' '+unit+'</button>'}<button id="discard">Undo</button><button class="primary" id="commitLimit">Apply change</button></div></div></div>`
 }
 function attach(s,inspect){
  const stage=$('.net-stage'),slider=$('#simLimit')
  let focus={type:'job',id:s.selected},graph
  function highlight(){
   const selected=graph.nodes.filter(n=>focus&&(focus.type==='job'?n.id===focus.id:focus.type==='res'?n.resource===focus.id:n.status===focus.id))
   const ids=new Set(selected.map(n=>n.id))
   stage.querySelectorAll('[data-edge]').forEach(x=>x.setAttribute('class',!focus?'':ids.has(x.dataset.edge)?'traced':'dim'))
   stage.querySelectorAll('button').forEach(b=>{
    const {type,key}=b.dataset
    const relevant=selected.some(n=>type==='job'?n.id===key:type==='res'?n.resource===key:n.status===key)
    b.classList.toggle('related',relevant)
    b.setAttribute('aria-pressed',String(!!focus&&focus.type===type&&focus.id===key))
   })
   $('#unfocus').disabled=!focus
   $('#traceText').textContent=!focus?'Select a resource, job or status to trace its connections.':focus.type==='job'?
    selected[0].label+'  →  '+selected[0].id+'  →  '+selected[0].status:
    (focus.type==='res'?graph.left.find(x=>x.id===focus.id).label:focus.id)+' · '+selected.length+' linked '+(selected.length===1?'job':'jobs')
  }
  function draw(){
   const limit=Number(slider.value),preview=limit!==s.limit,changes=ops.impact(s,limit)
   const {h,left,right,nodes}=graph=layout(s,limit)
   const edge=n=>`<g data-edge="${n.id}"><path class="wire in" d="M225 ${n.from} C305 ${n.from} 290 ${n.y} 364 ${n.y}"/><path class="wire ${statusKey(n.status)}" d="M656 ${n.y} C737 ${n.y} 730 ${n.to} 805 ${n.to}"/></g>`
   const node=(type,key,y,content,style='',hint='')=>`<button class="net-node ${type} ${style}" data-type="${type}" data-key="${key}" ${type==='job'?'data-job="'+key+'"':''} style="top:${y}px" title="${safe(hint)}">${content}</button>`
   stage.style.height=h+'px'
   stage.innerHTML=`<svg class="wires" viewBox="0 0 1000 ${h}" preserveAspectRatio="none" aria-hidden="true">${nodes.map(edge).join('')}</svg>
   ${left.map(n=>node('res',n.id,n.y,`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${s.model.icon}"/></svg><span><b>${n.label}</b><small>${n.capacity} ${s.model.unit}</small></span>`,'',n.label)).join('')}
   ${nodes.map(n=>node('job',n.id,n.y,`<span><small>${n.id}</small><b>${safe(n.name)}</b></span><i></i>`,statusKey(n.status)+(changes.some(c=>c.id===n.id)?' changed':''),n.name+' · '+n.status)).join('')}
   ${right.map(n=>node('out',n.status,n.y,`<b>${n.count}</b><small>${n.status}</small>`,statusKey(n.status),n.status)).join('')}`
   stage.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    focus={type:b.dataset.type,id:b.dataset.key}
    if(focus.type==='job'){
     s.selected=focus.id
     inspect(limit)
    }
    highlight()
   })
   const unit=s.model.policy[2]
   $('#proposed').textContent=(preview?s.limit+' → ':'')+limit+' '+unit
   slider.style.setProperty('--pos',(limit-slider.min)*100/(slider.max-slider.min)+'%')
   slider.setAttribute('aria-valuetext',limit+' '+unit)
   const withdrawals=changes.filter(c=>s.approved.includes(c.id))
   const impactText=preview?'Preview · '+(changes.length?changes.map(c=>c.id+' → '+c.to).join(' · '):'No status changes'):'Move the slider to preview a policy change.'
   $('#discard').disabled=$('#commitLimit').disabled=!preview
   $('#consequences').textContent=impactText+(withdrawals.length?' · Withdraws approval for '+withdrawals.map(x=>x.id).join(', '):'')
   const blocked=ops.conflicts(s,limit)
   if(blocked.length){
    $('#commitLimit').disabled=true
    $('#consequences').textContent='Conflicts with the interview · '+blocked[0].question+' Answer: '+(blocked[0].expected?'Yes':'No')
   }
   if($('#tryLimit'))$('#tryLimit').hidden=preview
   $('#discard').hidden=!preview
   $('.network').classList.toggle('previewing',preview)
   $('#netTitle').textContent=preview?'Policy preview':'Operations map'
   inspect(limit)
   highlight()
  }
  $('#unfocus').onclick=()=>{focus=null;highlight()}
  $('#jumpInspector').onclick=()=>$('.details').scrollIntoView({block:'start'})
  if($('#tryLimit'))$('#tryLimit').onclick=()=>{
   slider.value=$('#tryLimit').dataset.limit
   const first=ops.impact(s,Number(slider.value))[0]
   focus={type:'job',id:first.id}
   s.selected=first.id
   draw()
   slider.focus()
  }
  slider.oninput=draw
  $('#discard').onclick=()=>{slider.value=s.limit;draw();slider.focus()}
  $('#commitLimit').onclick=()=>{
   const limit=Number(slider.value)
   if(limit===s.limit)return
   const changed=ops.impact(s,limit)
   if(changed.length)s.selected=changed[0].id
   ops.revise(s,limit);showWorkspaces()
  }
  draw()
 }
 return {layout,markup,attach,suggestion}
})()
if(typeof module!=='undefined')module.exports=MapView
