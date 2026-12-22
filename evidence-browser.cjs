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
async function verify(b,width){
 const a=await seat(b,width)
 const cdp=await a.context().newCDPSession(a)
 await cdp.send('WebAuthn.enable')
 await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}})
 let created=false
 const route=async key=>{
  if(width<1100)await a.click('#sideMenu')
  await a.click('[data-route="'+key+'"]')
  await a.waitForSelector('#rmOrder')
 }
 const snap=async label=>{await a.waitForTimeout(360);await check(a,width+'-'+label)}
 try{
  await click(a,'create')
  await visible(a,'submit')
  created=true
  await snap('draft')
  await a.fill('#rmSearch','103')
  assert.equal(await a.locator('.rmList button:visible').count(),1)
  await route('rules')
  await a.check('[name=proof]')
  await a.click('[data-form=guard] button')
  await text(a,'Saved')
  await route('orders')
  await text(a,'Billing blocked')
  await snap('hold')
  await route('documents')
  await a.setInputFiles('#rmFile','dist/sample-103.csv')
  await a.click('#rmPreview button')
  await text(a,'Matches register')
  await a.reload()
  await text(a,'Matches register')
  await snap('proof')
  const download=a.waitForEvent('download')
  await a.click('.rmFile a')
  const fs=require('node:fs')
  assert.deepEqual(fs.readFileSync(await (await download).path()),fs.readFileSync('dist/sample-103.csv'))
  await route('orders')
  await visible(a,'submit')
  await snap('ready')
  await route('team')
  await click(a,'register')
  console.log(width,'register',await a.locator('#roomInfo').innerText())
  await visible(a,'removeKey')
  await click(a,'lock')
  await visible(a,'login')
  await click(a,'login')
  await visible(a,'submit')
  await route('documents')
  await a.click('.rmFile button')
  await text(a,'No files saved')
  await route('orders')
  await text(a,'Billing blocked')
  console.log(width,'upload, original download, controls, passkey sign-in and removal passed')
 }finally{
  if(created){
   const ok=await a.evaluate(async()=>{
    const s=await (await fetch('/api/workspace')).json()
    return s.me==='M1'&&(await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',rev:s.rev})})).ok
   })
   console.log(width,'deleted',ok)
  }
  await a.close()
 }
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  const result=await Promise.allSettled([1440,390,320].map(w=>verify(b,w)))
  for(const entry of result)if(entry.status==='rejected')console.error(entry.reason)
  assert(result.every(x=>x.status==='fulfilled'))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
