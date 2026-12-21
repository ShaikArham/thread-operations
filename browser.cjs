// Run against the public demo with Playwright and a Chromium installation.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.THREAD_URL||'https://thread-operations.graciouscardinal64.chatgpt.site/'
const folder=process.env.SCREENSHOTS
const failures=[]
async function run(browser,width,height){
 const touch=width<900
 const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.setDefaultTimeout(7500)
 const click=async selector=>{
  if(selector.startsWith('[data-route')&&width<=1100)await page.click('#sideMenu')
  await (touch?page.tap(selector):page.click(selector))
 }
 const text=async(selector,re)=>assert.match(await page.innerText(selector),re)
 async function check(name){
  await page.evaluate(()=>document.fonts.ready)
  const metrics=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,scrollY])
  if(metrics[1]>width+1)issues.push([name,...metrics])
  if(folder&&[390,1440].includes(width))await page.screenshot({path:folder+'/'+width+'-'+name+'.png',fullPage:true})
 }
 try{
  await page.goto(url)
  await page.waitForSelector('#startDemo')
  await check('home')
  await click('[data-step="3"]')
  await text('#stepInfo',/agreement/)
  await click('[data-group="0"]')
  await text('#byStatus',/104/)
  assert.equal(page.url(),url)
  await click('[data-group="2"]')
  await click('[data-pick="103"]')
  await check('desk')
  await text('.draftTotal',/1,440/)
  await click('#approveLoad')
  await text('.totals',/1,440/)
  await page.locator('#quantity').press('ArrowRight')
  await text('.draftTotal',/1,480/)
  await text('#approveLoad',/Approve draft/)
  await click('[data-load="102"]')
  await page.locator('#quantity').press('ArrowLeft')
  await text('.draftTotal',/hold/)
  await click('[data-load="103"]')
  await click('[data-route="about"]')
  assert.equal(await page.locator('.apps a').count(),6)
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async d=>window.shared=d}))
  await click('#shareDesk')
  assert.equal(await page.evaluate(()=>window.shared.url),url)
  await check('about')
  await click('[data-route="activity"]')
  await text('#changes',/approve/i)
  await page.selectOption('#filterOrder','102')
  await check('activity')
  await click('[data-route="deliveries"]')
  await text('.draftTotal',/1,480/)
  await page.reload()
  await text('.draftTotal',/1,440/)
  await click('#how');await click('.close')
  await click('#reel')
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v.duration>41&&v.duration<43&&v.currentTime>0.15})
  await click('.transcript summary');await text('.transcript',/€160/);await click('.close')
  await click('#startDemo');await check('delivery')
  await click('#nextStep');await check('past');await click('#nextStep');await check('decision')
  await page.fill('#guess','1440');await click('#otherDraft button')
  await text('.paper',/€1,440/);await check('terms')
  await page.goBack();await page.waitForSelector('#guess');await page.goForward();await page.waitForSelector('#nextStep')
  await click('#nextStep');await check('review')
  assert.notEqual(await page.locator('#accepted').evaluate(e=>getComputedStyle(e).backgroundImage),'none')
  await click('#sign');await text('#verdict',/Approved/)
  await page.locator('#accepted').press('ArrowRight');await text('#sign',/1,480/)
  for(const trouble of ['unknown','missing','mismatch','duplicate','conflict']){
   await page.selectOption('#stress',trouble)
   await text('#verdict',/paused/);assert.equal(await page.locator('#sign').count(),0)
  }
  await check('blocked');await click('#recover')
  await page.selectOption('#stress','prior');await text('#sign',/1,360/)
  await click('#sign')
  const download=page.waitForEvent('download')
  await click('#evidence');assert.equal((await download).suggestedFilename(),'thread-103.json')
  await click('#again');await click('#stepBack');await page.waitForSelector('#startDemo')
  await click('#startDemo');await click('#nextStep');await click('#nextStep');await click('[data-estimate="160000"]')
  await text('.paper',/€160 lower/)
  await click('#stepBack');await click('#unsure');await text('.paper',/Full-load price/)
  await click('[data-route="lab"]');await check('lab');await click('#proof');await click('#runBench')
  await text('#benchResults',/120/);await check('benchmark')
  await click('[data-route="lab"]');await click('#begin');await click('#fixSample');await click('#excludeSample');await click('#commitImport')
  await page.fill('#expectedDraft','1440');await click('#ownerTerms .primary');await click('[data-act=approve]');await text('.ribbon',/1,440/)
  await click('#booking');await click('#bookForm button');await click('[data-act=dispatch]');await click('[data-act=receive]')
  await page.fill('#tonnes','16');await click('[data-act=correct]');await click('[data-act=approve]');await text('.ribbon',/2,880/)
  await check('company');await click('#people');await check('team')
  await click('[data-route="lab"]');await click('#exploreDocs');await page.waitForSelector('[data-invoice]');await check('documents')
  assert.equal(await page.locator('[data-invoice]').count(),12)
  if(width===1440||width===390){
   await page.goto(url)
   await click('#reel')
   await page.waitForFunction(()=>document.querySelector('video')?.ended,null,{timeout:65000})
   await click('.close')
  }
  for(const route of ['studio','records','verification','discovery','workspaces','simulate','ask','interview','classic']){
   await click('[data-route="lab"]');await click('[data-link="'+route+'"]');await check(route)
  }
 }catch(e){issues.push(e.message.slice(0,320),page.url())}
 finally{
  if(issues.length)failures.push(width)
  console.log(width,height,issues.length?issues:'passed')
  await page.close()
 }
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  const sizes=[[1440,900],[390,844],[360,800],[1280,800],[768,1024],[320,640]]
  for(let i=0;i<sizes.length;i+=3)await Promise.all(sizes.slice(i,i+3).map(size=>run(b,...size)))
 }finally{await b.close()}
 assert.deepEqual(failures,[])
})()
