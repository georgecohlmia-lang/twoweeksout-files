import worker from './portal/worker.mjs'
import page from './portal/page.mjs'
import assert from 'node:assert/strict'
let src=page.split('<script>')[1].split('</script>')[0];new Function(src)
const routes=JSON.parse(src.split('const routes=')[1].split(';')[0])
const env={ACCESS_TEAM_DOMAIN:'test.cloudflareaccess.com',ACCESS_AUD:'unit',ASSETS:{fetch:async()=>new Response('old')}}
const req=(p,token='invalid')=>worker.fetch(new Request('https://example.org/'+p,{headers:{'Cf-Access-Jwt-Assertion':token,'oai-authenticated-user-id':'fake'}}),env)
for(const p of ['','work','coach','original/1','marketing-strategy/'])assert.equal((await req(p)).status,403)
const kp=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
global.fetch=async()=>Response.json({keys:[{...await crypto.subtle.exportKey('jwk',kp.publicKey),kid:'test'}]})
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),now=Math.floor(Date.now()/1000)
const body=enc({kid:'test',alg:'RS256'})+'.'+enc({iss:'https://test.cloudflareaccess.com',aud:['unit'],exp:now+300,iat:now,sub:'example',email:'demo@example.org'})
const jwt=body+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,Buffer.from(body))).toString('base64url')
assert.equal(await (await req('',jwt)).text(),page)
assert.equal(Object.keys(routes).length,55)
for(let [slug,id] of Object.entries(routes)){
 assert.equal((await req(slug+'/',jwt)).headers.get('location'),'https://example.org/?worksheet='+id)
 assert.equal(await (await req(slug+'/?classic=1',jwt)).text(),'old')
}
console.log('55 passed')
