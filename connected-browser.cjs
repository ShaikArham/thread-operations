// Use isolated browser profiles. Only delete the test room this run creates.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=(process.env.THREAD_URL||'https://thread-operations.graciouscardinal64.chatgpt.site/')+'#shared'
const button=(p,key)=>p.locator('[data-room="'+key+'"]')
const click=async(p,key)=>{
 await p.waitForSelector('#room:not([inert])')
 await button(p,key).click()
 await p.waitForSelector('#room:not([inert])')
}
const visible=(p,key)=>button(p,key).waitFor()
const text=(p,str)=>p.locator('#room').getByText(str,{exact:false}).filter({visible:true}).first().waitFor()
const errors=[]
async function seat(b,width){
 const mobile=width<800
 const p=await b.newPage({viewport:{width,height:mobile?844:920},isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(18000)
 p.on('dialog',d=>d.accept())
 p.on('pageerror',err=>errors.push(err.name))
 await p.goto(url)
 await visible(p,'create')
 return p
}
async function check(p,name){
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
 if(process.env.SCREENSHOTS)await p.screenshot({path:process.env.SCREENSHOTS+'/Thread-'+name+'.png',fullPage:true})
}
async function connected(b,width){
 const a=await seat(b,width)
 let created=false
 const route=async key=>{
  if(width<1100)await a.click('#sideMenu')
  await a.click('[data-route="'+key+'"]')
  await a.waitForSelector('#rmOrder')
  await check(a,width+'-'+(key||'overview'))
  assert.equal(await a.inputValue('#rmOrder'),'N5',key)
 }
 try{
  await click(a,'create')
  created=true
  await visible(a,'submit')
  await click(a,'tab/People')
  await a.fill('[name=alias]','Dispatch lead')
  await a.click('[data-form=profile] button')
  await text(a,'Dispatch lead')
  await click(a,'tab/Orders')
  await a.click('[data-form=assign] button')
  await text(a,'Assigned to M1')
  await click(a,'tab/Tasks')
  await text(a,'Verify disputed tonnes')
  if(width<1100)await a.click('#sideMenu')
  await a.click('[data-route=data]')
  await a.fill('[name=csv]','C01,T1,14,20,8000')
  await a.click('[data-form=batch] button')
  await visible(a,'dispatch')
  await route('company')
  await click(a,'dispatch')
  await route('deliveries')
  await click(a,'receive')
  await visible(a,'submit')
  await route('orders')
  await a.fill('#room [name=value]','16')
  await click(a,'correct')
  await text(a,'€1,440')
  await route('documents')
  await text(a,'16 t accepted')
  await route('rules')
  await a.selectOption('#scenarioChoice','missing')
  await text(a,'Review required')
  await route('')
  await a.click('[data-node="2"]')
  await a.click('#inspectNode')
  await visible(a,'submit')
  await route('team')
  await route('activity')
  await route('lab')
  await click(a,'tab/Dashboard')
  await check(a,width+'-dashboard')
  await a.locator('.rmStage summary').nth(1).click()
  await a.locator('.rmStage [data-room="open/N5"]').click()
  await route('data')
  const download=a.waitForEvent('download')
  await click(a,'export')
  const csv=require('node:fs').readFileSync(await (await download).path(),'utf8')
  assert.match(csv,/N5,DN5,C01,T1,14,20,16,8000,Disputed,144000/)
  await a.reload()
  await visible(a,'export')
  assert.equal(await a.inputValue('#rmOrder'),'N5')
  await a.selectOption('#rmOrder','N5')
  await route('shared')
  await click(a,'tab/People')
  await click(a,'backup')
  const secret=await a.locator('#roomCode').inputValue()
  await a.keyboard.press('Escape')
  await click(a,'lock')
  await visible(a,'create')
  await a.fill('[name=invite]',secret)
  await a.click('[data-form=join] button')
  await text(a,'Dispatch lead')
  await visible(a,'open/N5')
  assert.deepEqual(errors,[])
  console.log(width,'shared screens, saved booking, profile restore, replay and export passed')
 }finally{
  if(created){
   const removed=await a.evaluate(async()=>{
    const current=await (await fetch('/api/workspace')).json()
    if(current.me!=='M1')return false
    return (await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',rev:current.rev})})).ok
   })
   console.log(width,'test room deleted',removed)
  }
  await a.close()
 }
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  const results=await Promise.allSettled([1440,390,320].map(w=>connected(b,w)))
  for(const result of results)if(result.status==='rejected')console.error(result.reason)
  assert(results.every(x=>x.status==='fulfilled'))
 }finally{await b.close()}
})()
