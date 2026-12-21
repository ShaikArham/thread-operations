const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),{JSDOM}=require('jsdom')
const html=fs.readFileSync('dist/index.html','utf8')
for(const [route,selector] of Object.entries({'':'.flowArt',shared:'#room',rules:'#proposal',orders:'#inspector',data:'#exportBook',deliveries:'#queue',about:'#builder',activity:'#changes',demo:'#nextStep',decision:'#guess',review:'#sign',lab:'#begin',company:'#booking',import:'#fixSample',team:'#assetLog',benchmark:'#runBench',ask:'#messages',simulate:'#assumptions',studio:'#find',discovery:'#sampleSet',construction:'#scenario',logistics:'#scenario',manufacturing:'#scenario'})){
 test('direct link /#'+route,()=>{
  const dom=new JSDOM(html,{url:'https://example.invalid/#'+route,runScripts:'outside-only'})
  const doc=dom.window.document
  const vm=require('node:vm')
  for(const s of doc.scripts){
   const file=s.getAttribute('src')
   vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),dom.getInternalVMContext(),{filename:file})
  }
  a.ok(doc.querySelector(selector))
  dom.window.close()
 })
}
