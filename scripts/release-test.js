const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const file=require('node:url').pathToFileURL(path.resolve(__dirname,'../dist/AI-Field-Guide-v5.2.html')).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:375,height:812}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 p.setDefaultTimeout(3000)
 await p.goto(file+'#models')
 const click=x=>p.locator(x).first().click()
 const check=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('button,.chip')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().height<40).map(x=>x.textContent)),[])
 await check()
 assert(await p.isDisabled('#fitsOnly'))
 await click('[data-agenda=research]');await click('[data-agenda=vision]');await click('#matchAll')
 for(const t of ['standard','helper','remote','modified']){
 await click('[data-type='+t+']')
 await p.evaluate(()=>{limit=1000;listing()})
 let names=await p.locator('#modelList h3').allTextContents()
 if(t==='helper')for(let name of ['BGE-M3','BGE reranker','GLM-OCR','projector'])assert(names.some(x=>x.includes(name)),name)
 assert(names.length>0,t+' has no matches')
 await check()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=375))
 }
 await click('[data-type=standard]')
 await p.selectOption('#against','rtx3090');await click('#fitsOnly')
 assert(await p.evaluate(()=>[...document.querySelectorAll('#modelList article')].every(x=>x.textContent.includes('Fits in VRAM/RAM'))))
 await p.fill('#find','qwen');await p.selectOption('#subtype','Qwen')
 await click('#facets [data-reset]')
 assert(await p.evaluate(()=>!workSet.size&&!fitsOnly&&!every&&!facet&&!val('find')&&state.machine==='rtx3090'))
 await click('#removeMachine');assert(await p.isDisabled('#fitsOnly'))
 await click('[data-type=helper]');await p.evaluate(()=>{limit=999;listing()})
 assert.equal(await p.locator('#modelList article').count(),37)
 for(const text of await p.locator('#modelList article').allInnerTexts())assert(text.includes('Useful when')&&text.includes('Best paired with'))
 await click('#modelList .info');await p.keyboard.press('Escape');assert(await p.isHidden('#tip'))
 await p.evaluate(()=>{
 for(const m of models)if(!topics(m).every(k=>Object.hasOwn(jobs4,k))||!topics(m).length)throw Error(m.id)
 for(const k of Object.keys(jobs4)){
 go('models');workSet.clear();workSet.add(k);choose('q38')
 if(!state.tasks.length||state.tasks.some(id=>!tasks.some(t=>t.id===id)))throw Error(k)
 }
 for(const k of Object.keys(pages)){
 go(k)
 if(document.documentElement.scrollWidth>375)throw Error('Overflow '+k)
 }
 })
 assert.deepEqual(errors,[]);console.log('Offline, agenda, fit, reset, tool, keyboard and 375px checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

