const web=require('@simplewebauthn/server')
const utf8=new TextEncoder()
const encode=b=>btoa(String.fromCharCode(...b))
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
function identity(payload){
 const handle=payload?.response?.userHandle
 if(typeof handle!=='string')return ''
 try{return atob(handle.replaceAll('-','+').replaceAll('_','/')).split('.')[0]}catch{return ''}
}
async function options(db,url,member,space){
 const rpID=url.hostname
 const opts=member?await web.generateRegistrationOptions({
  rpName:'Thread',rpID,userName:'Thread '+member.id+' · '+space.slice(0,6),
  userID:utf8.encode(space+'.'+member.id),attestationType:'none',
  authenticatorSelection:{residentKey:'required',userVerification:'required'},supportedAlgorithmIDs:[-7]
 }):await web.generateAuthenticationOptions({rpID,userVerification:'required'})
 const now=Date.now()
 await db.prepare('DELETE FROM thread_challenges WHERE expires<?').bind(now).run()
 await db.prepare('INSERT INTO thread_challenges(id,expires) VALUES(?,?)').bind((member?space+'.'+member.id:'login')+':'+opts.challenge,now+120000).run()
 return opts
}
async function verify(db,url,member,space,register,input){
 if(!member||typeof input.challenge!=='string')return false
 const key=(register?space+'.'+member.id:'login')+':'+input.challenge
 const result=await db.prepare('DELETE FROM thread_challenges WHERE id=? AND expires>?').bind(key,Date.now()).run()
 if(result.meta.changes!==1)return false
 const opts={response:input.response,expectedChallenge:input.challenge,expectedOrigin:url.origin,expectedRPID:url.hostname,requireUserVerification:true}
 try{
  if(register){
   const reg=await web.verifyRegistrationResponse({...opts,supportedAlgorithmIDs:[-7]})
   if(!reg.verified)return false
   const c=reg.registrationInfo.credential
   member.passkey={id:c.id,publicKey:encode(c.publicKey),counter:c.counter}
  }else{
   const c=member.passkey
   if(!c||input.response.id!==c.id)return false
   const login=await web.verifyAuthenticationResponse({...opts,credential:{...c,publicKey:decode(c.publicKey)}})
   if(!login.verified)return false
   c.counter=login.authenticationInfo.newCounter
  }
  return true
 }catch{return false}
}
module.exports={identity,options,verify}
