const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../dist/AI-Field-Guide-v5.2.html')).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-gpu']})
 try{
 const page=await browser.newPage({offline:true}),errors=[]
 page.setDefaultTimeout(3000)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await page.goto(url)
 assert(await page.evaluate(()=>!plan(state).main&&!state.tasks.length&&!state.machine&&!state.helpers.length&&!document.querySelector('#presets [aria-pressed=true],#tasks :checked')))
 await page.click('.welcome [data-go=models]');await page.click('#nav [data-go=build]')
 const click=async s=>page.locator(s).first().click()
 await click('[data-preset=family]');await page.selectOption('#context','32768');await click('#save')
 await click('[data-preset=developer]');await page.selectOption('#parallel','all')
 const before=await page.evaluate(()=>JSON.stringify({state,pinned}));await page.reload()
 assert.equal(await page.evaluate(()=>JSON.stringify({state,pinned})),before)
 await click('[data-go=hardware]');await click('[data-reverse=rtx3090]')
 await page.evaluate(()=>document.querySelector('#reverse [data-choose=q38]').click())
 assert.equal(await page.inputValue('#pick'),'q38')
 await click('[data-go=models]');await click('[data-type=modified]')
 await click('[data-stash]');await click('#modelList [data-choose]')
 await click('[data-preset=school]')
 assert.equal(await page.evaluate(()=>plan(state).main.kind),'standard')
 await click('[data-go=speed]');await click('[data-job=site]');await page.selectOption('#thinking','2')
 await click('[data-go=docs]');await click('#docs [data-density="400"]');await page.selectOption('#kind','ocr')
 await click('[data-go=agents]');await click('#team input[value=coder]')
 await click('[data-go=sources]');await page.fill('#searchRefs','Strix')
 await page.evaluate(()=>{for(const m of local){if(plan(base,m).need!==m.min_tier)throw Error(m.id)}
 for(const id of R.keys())if(!ref(id))throw Error(id)
 for(const p of Object.keys(pages))if(!document.getElementById(p))throw Error(p)})
 for(const width of [375,768,1366]){
 await page.setViewportSize({width,height:880})
 for(const key of ['build','hardware','models','speed','docs','agents','sources']){
 const w=await page.evaluate(k=>{go(k);document.querySelectorAll('#'+k+' details').forEach(d=>d.open=true);return document.documentElement.scrollWidth},key)
 assert(w<=width,key+' '+width+' overflow '+w)
 }}
 assert.deepEqual(errors,[]);console.log('Browser tests passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
