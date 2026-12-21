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
async function invite(a,p,role){
 await click(a,'tab/People')
 await click(a,'invite/'+role)
 const secret=await a.locator('#roomCode').inputValue()
 await a.keyboard.press('Escape')
 await p.locator('[name=invite]').fill(secret)
 await p.locator('[data-form=join] button').click()
 await visible(p,'tab/Orders')
 await click(a,'refresh')
 await text(a,role+' · M')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 let a,created=false
 try{
  const profiles=await Promise.all([1440,390,320,768].map(w=>seat(b,w)))
  a=profiles[0]
  const [,r,v,d]=profiles
  await check(v,'Entry')
  await click(a,'create')
  await visible(a,'submit')
  created=true
  await invite(a,r,'Accounts')
  await click(a,'tab/Orders')
  await click(a,'submit')
  await text(a,'Locked for Accounts')
  await text(r,'Locked for Accounts')
  await check(r,'Accounts')
  await r.fill('#room [name=note]','Check the accepted weight.')
  await click(r,'return')
  await visible(r,'note')
  await text(r,'Check the accepted weight.')
  await click(a,'refresh')
  await visible(a,'correct')
  await a.fill('#room [name=value]','15')
  await click(a,'correct')
  await text(a,'16 → 15')
  await click(a,'submit')
  await text(a,'Locked for Accounts')
  await r.reload()
  await visible(r,'approve')
  await click(r,'approve')
  await text(r,'Approved')
  await a.reload()
  await text(a,'Approved')
  await check(a,'Owner')
  await invite(a,v,'Viewer')
  assert.equal(await button(v,'note').count(),0)
  await check(v,'Viewer')
  await invite(a,d,'Dispatch')
  await click(d,'tab/New delivery')
  await check(d,'Booking')
  await d.locator('[data-form=book] button').click()
  await click(d,'dispatch')
  await click(d,'receive')
  await visible(d,'submit')
  await click(d,'submit')
  await text(d,'Locked for Accounts')
  await click(a,'refresh')
  await text(a,'Dispatch · M4')
  await check(a,'People')
  await click(a,'revoke/M3')
  await button(a,'revoke/M3').waitFor({state:'detached'})
  await v.reload()
  await visible(v,'create')
  await click(a,'tab/Activity')
  await text(a,'Revoked Viewer')
  await check(a,'History')
  assert.deepEqual(errors,[])
  console.log('Passed desktop, touch, handoff, automatic refresh, return, correction, approval, persistence, dispatch, viewer, revocation and layout')
 }finally{
  try{
   if(created){
    const removed=await a.evaluate(async()=>{
     const current=await (await fetch('/api/workspace')).json()
     if(current.me!=='M1')return false
     return (await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',rev:current.rev})})).ok
    })
    console.log('Test room deleted',removed)
    assert(removed)
   }
  }finally{await b.close()}
 }
})()
