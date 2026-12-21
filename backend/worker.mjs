import api from './api.cjs'
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname.startsWith('/api/'))return api(request,env.DB)
  return env.ASSETS.fetch(request)
 }
}
