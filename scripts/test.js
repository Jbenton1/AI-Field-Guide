'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync(require('node:path').join(__dirname,'../dist/AI-Field-Guide-v5.2.html'),'utf8')
const data=JSON.parse(html.split('type="application/json">')[1].split('</script>')[0])
assert.deepEqual(data,require('./validate')())
const app=html.split('<script>')[1].split('</script>')[0]
const engine=app.slice(app.indexOf('function cache('),app.indexOf('function caption('))
const getPlan=new Function('M','tasks','helpers',engine+';return {plan,fit}')
const {plan,fit}=getPlan(new Map(data.models.map(x=>[x.id,x])),data.tasks,[])
const defaults={pick:'auto',tasks:['chat'],users:1,helpers:[],parallel:'one',context:4096,kv:0,ram:32,os:15,reserve:4}
for(const m of data.models.filter(m=>m.deployment==='local'))assert.equal(plan(defaults,m).need,m.min_tier)
const gpu=data.hardware.find(h=>h.id==='rtx3090'),mac=data.hardware.find(h=>h.id==='m5')
const p=plan({...defaults,pick:'q4'})
assert.equal(fit(gpu,p,defaults).kind,'hybrid')
assert.equal(fit(mac,p,defaults).kind,'over')
assert.equal(fit(gpu,plan(defaults),defaults).kind,'full')
assert.equal(fit(gpu,p,{...defaults,ram:8}).kind,'over')
assert(plan({...defaults,context:131072}).need>plan(defaults).need)
assert(!/file:\/\/|[a-z]:\\\\Users\\\\|libfile_|@gmail\.com/i.test(html))
console.log('Standalone data and memory checks passed')

assert(!/(?:[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+|localhost|127\.0\.0\.1|\/Users\/|Bearer\s+\w{12}|rp-llm-|ghp_[a-z0-9]{20}|sk-[a-z0-9_-]{32})/i.test(html),'Private data pattern detected')
