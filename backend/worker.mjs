import api from './api.cjs'
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname.startsWith('/api/'))return api(request,env.DB)
  // Older HTML may outlive its release at the edge. Restrict aliases to the
  // three fingerprinted public assets and never forward to the API.
  const hash=url.pathname.match(/^\/[a-f0-9]{12}-(home\.js|shared\.js|shared\.css)$/)
  if(hash&&['GET','HEAD'].includes(request.method)){
   const current=await env.ASSETS.fetch(request)
   if(current.status!==404)return current
   url.pathname='/'+hash[1]
   return env.ASSETS.fetch(new Request(url,request))
  }
  return env.ASSETS.fetch(request)
 }
}
