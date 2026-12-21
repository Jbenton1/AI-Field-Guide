'use strict';
const $=id=>document.getElementById(id), put=(id,s)=>$(id).innerHTML=s, val=id=>$(id).value
const D=JSON.parse($('data').textContent), {tasks,models,hardware,benchmarks,sources,tables}=D
const byId=rows=>new Map(rows.map(x=>[x.id,x])), M=byId(models),H=byId(hardware),R=byId(sources)
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2}), gb=n=>fmt(n)+' GB'
const num=id=>Math.min(+$(id).max||1e10,Math.max(+$(id).min||0,Number(val(id))||0))
const stat=(l,v)=>'<div class="stat"><span>'+l+'</span><b>'+v+'</b></div>', pill=(text,c='')=>'<span class="pill '+c+'">'+text+'</span>'
const fold=(label,body)=>'<details><summary>'+label+'</summary>'+body+'</details>'
const link=(u,t)=>!u||!/^https:\/\//.test(u)?'Link unavailable':'<a href="'+u+'" rel="noopener noreferrer" target="_blank">'+t+' ↗</a>'
const ref=id=>{const r=R.get(id);if(!r)return 'Source unavailable';return link(r.source_url,r.title)}
const evidence=ids=>ids.map(id=>{let s=R.get(id);if(!s)return '<p>Missing reference</p>';return '<p class="note">'+pill(s.confidence,'gray')+' '+ref(id)+' · '+s.date_observed+'</p>'}).join('')
const option=(v,t)=>'<option value="'+v+'">'+t+'</option>', opts=(id,values,u='')=>put(id,values.map(n=>option(n,n+u)).join(''))
const btn=(label,attr,pressed)=>'<button '+attr+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+label+'</button>'
const tips={
context:'Context is the text a model can keep in view. Its working memory (KV cache) changes with model design and cache precision.',
reserve:'Extra room for prompts, driver buffers and working space. Too little can cause a crash or slow disk swapping.',
parallel:'Together keeps several models ready in memory. One at a time frees memory between jobs but adds loading delays.',
quant:'Q4 and Q8 compress weights more than FP16. Smaller files fit more easily but heavy compression can affect accuracy.',
params:'27B means roughly 27 billion learned numbers. Size alone cannot predict quality.',
moe:'Dense models use nearly every weight at each step. A mixture of experts stores all weights but selects only part for each token.',
ttft:'Prefill is reading the input. Time to first token also includes queueing, loading and thinking before visible writing begins.',
rate:'Decode means writing tokens, or pieces of words. At 20 tokens per second you get roughly 15 English words per second.',
vram:'Fast memory on the graphics card. A model that fits here can avoid slower transfers to the CPU.',
shared:'Unified memory is one pool shared by the processor and graphics. Set aside space for your OS and other programs.',
offload:'Place part of the model in system RAM when graphics memory is full. This can increase capacity but usually slows responses.',
bandwidth:'How fast data can be read from memory. Higher bandwidth often helps writing speed, especially for dense models.',
edit:'Abliteration edits how often a model refuses requests. It can also reduce accuracy.',
legacy:'A legacy driver branch may receive limited fixes. New runtimes may require more recent hardware.'}
const info=k=>'<button class="info" type="button" aria-label="Explain '+k+'" data-tip="'+k+'" aria-describedby="tip">i</button>'
document.querySelectorAll('[data-info]').forEach(el=>el.innerHTML=info(el.dataset.info))
function explain(b){let box=$('tip'),r=b.getBoundingClientRect();box.textContent=tips[b.dataset.tip];box.hidden=false;box.style.left=Math.max(5,Math.min(innerWidth-box.offsetWidth-6,r.left-30))+'px';box.style.top=(r.bottom+box.offsetHeight+12<innerHeight?r.bottom+6:Math.max(4,r.top-box.offsetHeight-6))+'px'}
for(const event of ['mouseover','focusin'])document.addEventListener(event,e=>{if(e.target.dataset?.tip)explain(e.target)})
for(const event of ['mouseout','focusout'])document.addEventListener(event,e=>{if(e.target.dataset?.tip)$('tip').hidden=true})
window.addEventListener('scroll',()=>{const b=document.activeElement;if(b?.dataset?.tip&&!$('tip').hidden&&b.getBoundingClientRect().bottom>0&&b.getBoundingClientRect().top<innerHeight)explain(b);else $('tip').hidden=true});document.addEventListener('keydown',e=>{if(e.key=='Escape')$('tip').hidden=true})
// Set the public repository URL here before distributing downloadable releases.
const publicRepo='https://github.com/Jbenton1/AI-Field-Guide'
const ghOwner=location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)?.[1]
const ghProject=location.pathname.split('/')[1]
const repo=publicRepo||(ghOwner&&/^[a-z0-9_-]+$/i.test(ghProject)?'https://github.com/'+ghOwner+'/'+ghProject:'')
put('repoLinks',repo?link(repo+'/releases','Get updates')+' · '+link(repo+'/issues/new/choose','Suggest a correction on GitHub'):link('https://github.com/search?q=local-ai-field-guide+in%3Aname&type=repositories','Find AI Field Guide on GitHub')+' · Once the repository is live, open an issue to suggest a fix or check Releases for updates.')
const pages={
 build:['Plan','AI FIELD GUIDE','Building a local AI setup can feel overwhelming. Start small. Pick one thing you want AI to do, like search your PDFs or help you write. This beginner’s guide shows which models to try, what your computer can handle and where an upgrade might help.'],
 work:['Work match','Which model fits the job?','Choose one or more jobs. Compare published tests, check memory and try a model in your plan.'],
 compare:['Compare','Your three options','Switch options to edit independently. Memory figures are estimates for the selected settings.'],
 hardware:['Hardware','Find a machine that fits','Compare cards, pairs and complete computers. Open any machine to see which models it could hold.'],
 models:['Models','Pick a model','Explore original releases first. Compare edited builds separately or plan an offline archive.'],
 speed:['Speed','From tokens to time','Compare reading and writing speeds with examples you can change.'],
 docs:['PDFs','How long to read a library?','Separate text extraction, reading and writing. Start with the kind of PDF you actually have.'],
 agents:['Agents','One model or a team?','Explore helper models, offload and running costs. Your choices update the main plan.'],
 sources:['Sources','Follow the evidence','Open the original tests, compare conflicting figures and contribute a measurement.']}
const presets={everyday:['Everyday','chat'],family:['Family','chat school voice'],school:['School','school pdf'],developer:['Developer','code agents pdf'],research:['Research','research pdf ocr'],home:['Home server','chat school voice art home nas archive']}
const helpers=[
 [
  "planner",
  "Planner",
  "Useful when you need to break a long brief or an app into ordered steps.<br><b>Best paired with</b> Your main model and a checklist for the critic.",
  0
 ],
 [
  "coder",
  "Coder",
  "Useful when you want to fix a bug or build a script, HTML page, slide deck or spreadsheet.<br><b>Best paired with</b> Qwen3 Coder 30B and a test file with known results.",
  "coder30"
 ],
 [
  "critic",
  "Critic",
  "Useful when you need to catch unsupported claims, missing requirements or math errors.<br><b>Best paired with</b> Qwen3.5 9B with the original brief and source pages.",
  "q35-9"
 ],
 [
  "embed",
  "Search index",
  "Useful when you want to search thousands of pages by meaning even if the words differ.<br><b>Best paired with</b> BGE-M3 with a searchable document library.",
  1
 ],
 [
  "rank",
  "Reranker",
  "Useful when you need to narrow noisy results to the best three to five passages.<br><b>Best paired with</b> BGE reranker after a keyword or meaning search.",
  1
 ],
 [
  "stt",
  "Speech to text",
  "Useful when you need searchable notes from a recorded meeting or class.<br><b>Best paired with</b> Whisper with a writing model to summarize the transcript.",
  3
 ],
 [
  "tts",
  "Read aloud",
  "Useful when you want to proofread by ear or hear a home or workshop alert.<br><b>Best paired with</b> Kokoro for drafts or Piper for short announcements.",
  1
 ],
 [
  "camera",
  "Vision projector",
  "Useful when you need a compatible model to read a chart, diagram, screenshot or scan.<br><b>Best paired with</b> Gemma 4 26B and the image adapter from its matching release.",
  2
 ]
]
const local=models.filter(m=>m.deployment=='local'), original=local.filter(m=>m.kind=='standard')
const base={goals:[],preset:'custom',tasks:[],pick:'auto',context:4096,reserve:4,users:1,parallel:'one',ram:32,os:15,kv:0,helpers:[],machine:'',brand:'',scope:'',budget:0,costtype:''}
let state={...base},pinned=null,page='build',reverse='',modelTab='standard',archive=new Set(),limit=12,density=250,jobId='paper'
const checks=(values,selected,group)=>values.map(([id,n,d])=>'<label><input type="checkbox" data-group="'+group+'" value="'+id+'" '+(selected.includes(id)?'checked':'')+'><span>'+n+'<small>'+d+'</small></span></label>').join('')
const fields=['pick','context','reserve','users','parallel','ram','os','kv','brand','scope','budget','costtype']
const listOptions=arr=>arr.map(m=>option(m.id,m.name+' · '+gb(m.size_gb))).join('')
put('pick',option('auto','Automatic · match selected work')+listOptions(original))
opts('reserve',[1,2,4,6,8,12,16,24,32],' GB');opts('ram',[8,16,24,32,48,64,96,128,192,256,512],' GB');opts('os',[5,10,15,20,25,30,40,50],'%');opts('users',[1,2,3,4,6,8])
put('brand',option('','All brands')+[...new Set(hardware.map(h=>h.brand))].map(x=>option(x,x)).join(''))
put('against',option('','Show memory needed')+hardware.map(h=>option(h.id,h.name+' · '+gb(h.memory_gb))).join(''))
function sanitize(s){
 const o={...base};if(!s||typeof s!=='object')return o
 for(let k of fields){let el=$(k),v=s[k];if(k==='pick'&&local.some(m=>m.id===v))o[k]=v
 else if(el.type==='number'&&Number.isFinite(v)&&v>=0&&v<=(+el.max||1e8))o[k]=v
 else if(el.options&&Array.from(el.options).some(x=>x.value===String(v)))o[k]=typeof base[k]==='number'?Number(v):String(v)}
 o.goals=Object.keys(jobs4).filter(k=>Array.isArray(s.goals)&&s.goals.includes(k));o.tasks=tasks.filter(t=>Array.isArray(s.tasks)&&s.tasks.includes(t.id)).map(t=>t.id)
 o.helpers=helpers.filter(h=>Array.isArray(s.helpers)&&s.helpers.includes(h[0])).map(h=>h[0])
 o.preset=typeof s.preset==='string'&&Object.hasOwn(presets,s.preset)?s.preset:'custom';o.machine=H.has(s.machine)?s.machine:''
 return o
}
function hash(){return '#'+page+'?plan='+encodeURIComponent(JSON.stringify({v:5,state,pinned,slots,activeSlot}))}
function sync(){slots[activeSlot]=isEmpty(state)?null:structuredClone(state);try{history.replaceState(null,'',hash())}catch{}}
function restore(){
 try{let [view,q]=location.hash.slice(1).split('?');page=Object.hasOwn(pages,view)?view:'build'
 let raw=new URLSearchParams(q).get('plan')
 if(raw&&raw.length<16000){let x=JSON.parse(raw);if([3,4,5].includes(x.v)){loadSlots(x);state=sanitize(x.state);pinned=x.pinned?sanitize(x.pinned):null}}}catch{}
 renderControls();go(page)
}
function go(id){page=id;for(let k of Object.keys(pages))$(k).hidden=k!==id
 put('nav',Object.entries(pages).map(([k,[n]])=>btn(n,'data-go="'+k+'"',k===id)).join(''))
 document.body.classList.toggle('home',id==='build');$('brandTitle').textContent=id==='build'?'LOCAL AI  /  FIRST STEPS':'AI FIELD GUIDE';put('headline',pages[id][1]);put('intro',pages[id][2]);refresh();window.scrollTo(0,0)}
function renderControls(){
 reverse='';put('reverse','')
 let m=M.get(state.pick);put('pick',option('auto','Automatic · match selected work')+listOptions(original)+(m&&m.kind!=='standard'?'<optgroup label="Modified selection">'+listOptions([m])+'</optgroup>':''))
 for(let k of fields)$(k).value=k==='budget'&&!state[k]?'':state[k]
 put('tasks',checks(tasks.map(t=>[t.id,t.name,t.info]),state.tasks,'tasks'));$('against').value=state.machine
}
function cache(m,s){return (s.kv||m.kv_kib||64)*1024*s.context/1e9}
function plan(s,forced=null){
 const selected=tasks.filter(t=>s.tasks.includes(t.id)),candidates=selected.filter(t=>t.model_id).map(t=>M.get(t.model_id)).filter(Boolean)
 if(M.has('q35-9')&&s.helpers.includes('planner')&&!candidates.length)candidates.push(M.get('q35-9'))
 const main=forced||M.get(s.pick)||candidates.sort((a,b)=>b.size_gb-a.size_gb)[0]||null
 const weights=new Map(),sessions=[],tools=new Map(),has=id=>s.tasks.includes(id)
 function session(m,n){if(!m)return;weights.set(m.id,m.size_gb);sessions.push({m,extra:n*(s.reserve+cache(m,s))})}
 if(main)session(main,s.users)
 for(let t of selected)if(t.helper_gb&&!['pdf','voice','vision'].includes(t.id))tools.set(t.id,t.helper_gb)
 for(let [id,,,value] of helpers){
 const auto=has('pdf')&&['embed','rank'].includes(id)||has('voice')&&['stt','tts'].includes(id)||has('vision')&&id==='camera'
 if(!auto&&!s.helpers.includes(id))continue
 if(typeof value==='string')session(M.get(value),1);else if(value)tools.set(id,value)
 }
 const sum=a=>[...a].reduce((n,v)=>n+v,0),modelGB=sum(weights.values()),extra=sum(sessions.map(z=>z.extra)),toolGB=sum(tools.values())
 const together=modelGB+extra+toolGB,one=Math.max(0,...sessions.map(z=>z.m.size_gb+z.extra),...tools.values())
 return {main,selected,modelGB,extra,toolGB,one,together,need:Math.ceil(s.parallel==='all'?together:one),sessions,tools}
}
function fit(h,p,s=state){if(!h)return {kind:'none',spare:0};
 const unified=h.memory_type==='unified',factor=1-s.os/100,room=h.memory_gb*(unified?factor:1),spare=room-p.need
 const kind=!p.need?'none':spare>=0?'full':!unified&&room+s.ram*factor>=p.need?'hybrid':'over'
 return {kind,spare}
}
const fitLabel={none:'No target',full:'Fits in VRAM/RAM',hybrid:'Hybrid offload (slower)',over:'Likely OOM / Exceeds capacity'}
const badge=k=>pill(fitLabel[k],({none:'gray',hybrid:'amber',over:'red'})[k])
function caption(p){return p.main?p.main.name:p.need?'Helper tools only':'Choose a model or AI task'}
function selectedText(s){const p=plan(s);return caption(p)+' · '+gb(p.need)+' · '+s.context/1024+'K · '+s.users+' user(s) · '+(s.parallel==='all'?'together':'sequential')+(s.machine?' · '+(H.get(s.machine)?.name||'Unknown machine'):'')}
function refresh(){
 const p=plan(state),m=p.main,full=hardware.filter(h=>fit(h,p).kind==='full').length
 put('presets',Object.entries(presets).map(([k,[n]])=>btn(n,'data-preset="'+k+'"',k!=='clear'&&state.preset===k)).join(''))
 for(let k of ['helpers','team'])put(k,checks(helpers,state.helpers,'helpers'))
 put('suggest',(state.goals?.length?'Work match · '+state.goals.map(k=>jobs4[k]).join(', ')+'. ':'')+(state.pick==='auto'?'Automatic picks the largest suggested file among your jobs. ':'Manual choice replaces the task suggestions. ')+(m&&m.kind!=='standard'?'Modified model selected. School and family presets reset to originals.':''))
 put('checklist',fold('Task notes and suggested models',p.selected.map(t=>'<p><b>'+t.name+'</b> '+(t.model_id?(M.get(t.model_id)?.name||'Unavailable')+'. ':'')+t.note+(t.helper_gb?' Allow '+gb(t.helper_gb)+' for helpers.':'')+'</p>').join('')||'Check a job above.'))
 if(!p.need&&!state.tasks.length)put('total','<div class="eyebrow">Your plan</div><h2>Start with a job or model</h2><p>Your memory estimate will appear here. It can help you narrow down computers to try.</p>'+(state.machine?'<p>Checking '+(H.get(state.machine)?.name||'hardware')+'</p>':'')+btn('Browse models','class="primary" data-go="models"'))
 else put('total','<div class="eyebrow">Your plan　 /　 Projection</div><h2>'+caption(p)+'</h2><div class="big">'+(p.need?gb(p.need):'—')+'</div>Estimated working memory'+(p.need?stat('Dedicated target '+info('vram'),gb(p.need))+stat('Unified target '+info('shared'),gb(Math.ceil(p.need/(1-state.os/100)))):'<p>Storage alone needs no AI card.</p>')+
 stat('One at a time',gb(p.one))+stat('All loaded',gb(p.together))+
 fold('Show the math',stat('Distinct model files',gb(p.modelGB))+stat('Live reserves and caches',gb(p.extra))+stat('Other tools',gb(p.toolGB))+p.sessions.map(z=>'<p>'+z.m.name+' · '+(state.kv||z.m.kv_kib||64)+' KiB/token · '+gb(cache(z.m,state))+' cache per session</p>').join('')+'<small>Cache = context × KiB × 1,024 ÷ 1 billion. Default 64 is illustrative. Shared memory reserves '+state.os+'% for the OS. Dedicated offload uses the same share of system RAM. Sequential uses the largest single job. Round up after totaling. Check your runtime before buying.</small>')+
 (m?'<p class="note">'+m.fit_notes+' '+ref(m.source_ids[0])+'</p>':'')+
 (p.sessions.some(z=>z.m.context&&z.m.context<state.context)?'<p>Selected context exceeds a listed model limit. Shorten the prompt.</p>':'')+
 (state.tasks.includes('train')?'<p>Training needs a separate test. These targets cover inference only.</p>':'')+
 (state.machine?'<p>'+(H.get(state.machine)?.name||'Unknown machine')+' '+badge(fit(H.get(state.machine),p).kind)+'</p>':'')+
 '<button class="primary" data-go="hardware">'+(p.need?'See hardware · '+full+' full fits':'Browse hardware')+' →</button><small>Memory only • 20 Dec 2026 • assumes compatible software and multi-card splitting.</small>')
 $('save').setAttribute('aria-pressed',String(!!pinned));$('save').textContent=pinned?'Replace pinned plan':'Pin this plan';$('unpin').hidden=!pinned
 put('pinned',pinned?'<div class="call"><b>Pinned</b><br>'+selectedText(pinned)+'<br>Current change '+fmt(p.need-plan(pinned).need)+' GB<br>'+btn('Restore pinned plan','id="restore"')+'</div>':'')
 put('agentTotal',stat('Sequential jobs',gb(p.one))+stat('Kept loaded together',gb(p.together))+'<p class="note">Includes checked tasks. Voice and PDF tasks already load their helpers. The planner uses the main model.</p>')
 sync();paint();if(page==='hardware')renderHardware(p);if(page==='models')listing();sync()
}
const vendors={NVIDIA:'CUDA is widely used in AI tools. Check driver generation and application builds, especially on ARM.',AMD:'Check your exact GPU and operating system on the ROCm matrix. Try Vulkan for llama.cpp.',Intel:'Compare SYCL and Vulkan on the same model. Check your image tools separately.',Apple:'Look for Metal or MLX support. Select the memory capacity at purchase.'}
put('vendors',Object.entries(vendors).map(([b,s])=>'<p><b>'+b+'</b> '+s+'</p>').join(''))
const price=h=>h.price_usd?'$'+fmt(h.price_usd)+(h.price_high>h.price_usd?'–'+fmt(h.price_high):'')+' '+h.condition+' · '+h.price_as_of:'No dated price'
function renderHardware(p){
 put('summary','<div class="call between"><div><b>'+selectedText(state)+'</b><br>Memory estimate • '+state.ram+' GB host RAM for dedicated cards • '+state.os+'% system reserve. '+info('offload')+'</div>'+btn('Change plan','data-go="build"')+'</div>')
 const matches=hardware.filter(h=>(!state.brand||state.brand===h.brand)&&(!state.costtype||state.costtype===h.price_type)&&(!state.scope||fit(h,p).kind===state.scope)&&(!state.budget||h.price_high&&h.price_high<=state.budget))
 put('matches','<b>'+matches.length+' configurations</b> · '+pill('Planning estimates','gray')+(matches.length?'':' Try clearing the budget or fit filter.')+'<p class="note">Hybrid assumes the runtime can split weights across CPU and GPU. OOM means out of memory. Image tools and training may have stricter limits. Pair bandwidth is per card.</p>')
 put('gear',Object.entries({card:'Single cards',pair:'Pairs of cards',system:'Complete systems'}).map(([type,label])=>{
 const a=matches.filter(h=>h.price_type===type).sort((a,b)=>['full','hybrid','over','none'].indexOf(fit(a,p).kind)-['full','hybrid','over','none'].indexOf(fit(b,p).kind)||(a.price_high||1e9)-(b.price_high||1e9)||a.memory_gb-b.memory_gb)
 if(!a.length)return ''
 return '<h2>'+label+'</h2><div class="grid">'+a.map((h,j)=>{
 let {kind,spare}=fit(h,p),age=2026-Number(h.released.slice(0,4)),old=h.support_status!=='Active'
 return '<article>'+badge(kind)+(state.budget&&j===0&&kind==='full'?pill('Lowest quoted ceiling in group'):'')+'<h3>'+h.brand+' '+h.name+'</h3>'+stat(h.memory_type==='unified'?'Unified '+info('shared'):'VRAM '+info('vram'),gb(h.memory_gb))+stat('Bandwidth '+info('bandwidth'),h.bandwidth_gbs?h.bandwidth_gbs+' GB/s':'Varies')+(p.need?stat(spare<0?'Short of full fit':'After target',gb(Math.abs(spare))):'')+'<p><b>'+h.price_type.toUpperCase()+'</b> · '+price(h)+'</p>'+pill('Released '+h.released+' · ~'+age+' yr',old||age>6?'red':age>=3?'amber':'')+pill(h.support_status,old?'amber':'gray')+(old?info('legacy'):'')+'<br>'+h.arch_gen+'<p class="note">'+h.eol_why_here+'</p>'+btn(state.machine===h.id?'Selected':'Use in plan','data-machine="'+h.id+'"',state.machine===h.id)+' '+btn('Models that fit','data-reverse="'+h.id+'"')+fold('Power, upgrade & evidence',stat('Board power',h.board_watts?h.board_watts+' W':'Use a wall reading')+upgrade(h,p)+'<p>'+vendors[h.brand]+'</p>'+pill('Assessment · '+h.as_of,'gray')+evidence(h.source_ids))+'</article>'
 }).join('')+'</div>'
 }).join(''))
 if(reverse)reverseFit(reverse,false)
}
function upgrade(h,p){
 if(h.memory_type==='unified')return 'Shared memory cannot be counted twice. Compare capacities before purchase.'
 let pair=hardware.find(x=>x.id===({rtx3090:'dual3090',rtx5090:'dual5090'})[h.id])
 return '<p>With '+state.ram*2+' GB system RAM '+badge(fit(h,p,{...state,ram:state.ram*2}).kind)+'</p>'+(pair?'<p>Add a matching card '+badge(fit(pair,p).kind)+'</p>':'')+'<p>Check slot width, PCIe lanes, card length, cooling and power supply against vendor limits.</p>'
}
function reverseFit(id,scroll=true){
 let h=H.get(id);if(!h)return;reverse=id
 const rows=local.map(m=>({m,...fit(h,plan(state,m))})).sort((a,b)=>b.m.size_gb-a.m.size_gb)
 put('reverse','<div class="paper">'+btn('Close','id="closeReverse"')+'<h3>'+h.name+' · alternative main models</h3>Includes your current helpers and settings.'+['standard','modified'].map(k=>fold(k==='standard'?'Original releases':'Modified models • edits can reduce accuracy',['full','hybrid','over'].map(kind=>{let a=rows.filter(x=>x.kind===kind&&(k==='standard')===(x.m.kind==='standard'));return fold(fitLabel[kind]+' ('+a.length+')',a.map(({m})=>stat(m.name+' · '+gb(m.size_gb),btn('Choose','data-choose="'+m.id+'"'))).join('')||'No matches')} ).join(''))).join('')+'</div>')
 if(scroll)$('reverse').scrollIntoView()
}
function choose(id){
 const m=M.get(id)
 if(m?.deployment!=='local')return
 if(['work','models'].includes(page)&&workSet.size)state=topicPlan(m)
 else state.goals=[]
 state.pick=id;state.preset='custom';renderControls();go('build')
}
const typeLabels={standard:'Standard / Official',modified:'Modified builds',remote:'API & servers',helper:'Tools & helpers'}
const risk='Fewer refusals do not mean better answers. Edits may reduce math, coding or instruction accuracy.'
function publisher(m){
 if(m.kind!=='standard'||m.deployment==='api')return ''
 if(!m.official_repo)return '';const u=new URL(m.official_repo),owner=u.pathname.split('/')[1],orgs=new Set(['AI71','Qwen','google','mistralai','openai','deepseek-ai','meta-llama','ByteDance-Seed','zai-org','thinkingmachines','nvidia','moonshotai','Amazon-FMR','tencent','MiniMaxAI'])
 if(u.hostname!=='huggingface.co'||!orgs.has(owner))return ''
 return '<p class="note">'+link(m.official_repo,'Official repo · '+owner)+(m.repo_url!==m.official_repo?' · separate conversion':'')+'</p>'
}
function listing(){
 facets();const idx=val('find').toLowerCase().trim(),h=H.get(state.machine)
 agenda(h);modelNote(h)
 const a=models.filter(m=>accept(m)&&topicMatch(m,h)&&(modelTab==='helper'?m.deployment==='helper':modelTab==='remote'?['server','api'].includes(m.deployment)&&m.kind==='standard':modelTab==='modified'?!!m.base_model_id:m.kind==='standard'&&m.deployment==='local')&&[m.name,m.family,m.quant,m.id,m.repo_url,...topics(m).map(k=>jobs4[k]),tool(m)?.join(' '),profile(m).join(' ')].join(' ').toLowerCase().includes(idx)).sort((a,b)=>(a.size_gb||0)-(b.size_gb||0))
 put('types',Object.entries(typeLabels).map(([k,n])=>btn(n,'data-type="'+k+'"',modelTab===k)).join(''))
 put('modelList',(!a.length?'<div class="call">No matches. Try fewer topics or clear filters.</div>':'')+'<b>'+a.length+' entries</b> · <span class="pill gray">Projection · 20–21 Dec 2026</span> · default tier uses one user, 4K and 4 GB reserve. Current target includes your tools.<div class="grid">'+a.slice(0,limit).map(m=>{
 const p=m.deployment==='local'?preview(m):null,base=M.get(m.base_model_id),same=m.repo_url===m.official_repo&&m.kind==='standard'&&!base
 return '<article>'+pill(m.kind.replaceAll('_',' '),base?'amber':'gray')+(p&&h?badge(fit(h,p).kind):'')+(['api','server'].includes(m.deployment)?pill(m.deployment==='api'?'API only':'Server / multi-node tier','amber'):'')+'<h3>'+m.name+'</h3>'+tagsAndProof(m)+stat('Size',m.size_gb?gb(m.size_gb):'Hosted')+stat('Format '+formatInfo(m),m.quant)+extraCard(m)+(m.params_total?stat('Total / active '+info('moe'),m.params_total+'B / '+(m.active_params?m.active_params+'B':'unconfirmed')):'')+(p?stat('Default / current',gb(m.min_tier)+' / '+gb(p.need)):'')+
 publisher(m)+(m.deployment==='helper'?'':base?'<div class="call warn"><b>Base</b> '+base.name+'<br>'+risk+'<br>'+m.fit_notes+'</div>':'<p class="note">'+m.fit_notes+'</p>')+
 (p?btn('Use in plan','data-choose="'+m.id+'"')+' ':'')+(m.size_gb?btn(archive.has(m.id)?'Remove from archive':'Add to archive','data-stash="'+m.id+'"',archive.has(m.id)):'')+
 fold('Sources, terms & release',pill(m.confidence+' · '+m.as_of,'gray')+'<p>'+m.license+' · '+(m.released||'See release history')+(m.context?' · '+fmt(m.context)+' context':'')+'</p>'+link(m.repo_url,m.deployment==='api'?'Provider documentation':same?'Publisher listing':'File repository')+(m.official_repo&&m.official_repo!==m.repo_url?'<br>'+link(m.official_repo,'Check upstream publisher'):'')+evidence(m.source_ids.filter(id=>!id.startsWith('repo-')&&!id.startsWith('base-'))))+'</article>'
 }).join('')+'</div>'+(a.length>limit?btn('Show next 12','id="more"')+' '+btn('Show all','id="allModels"'):''))
 const size=[...archive].reduce((s,k)=>s+(M.get(k)?.size_gb||0),0),drive=[64,128,256,500,1000,2000,4000,8000,16000].find(n=>n>=size*1.2)
 put('stash',size?'<div class="call"><b>Archive · '+archive.size+' entries · '+gb(size)+'</b><br>With 20% extra space target '+gb(drive||Math.ceil(size*1.2))+'. Includes projections, before deduplication. Verify available formats and dependencies.'+fold('Review archive',[...archive].map(k=>stat((M.get(k)?.name||'Unavailable'),gb((M.get(k)?.size_gb||0)))).join(''))+btn('Clear archive','id="emptyArchive"')+'</div>':'')
}
const dur=n=>n<1?'<1 sec':n<60?fmt(Math.round(n*10)/10)+' sec':n<3600?fmt(Math.round(n/6)/10)+' min':fmt(n/3600)+' hr'
const jobs={short:['Short reply',100,'About 75 words.'],paper:['10-page paper',0,'One draft. Allow time for research, citations and editing.'],site:['One-page website',5000,'Illustrative HTML, CSS and JS budget before testing or publishing.'],app:['Small app',15000,'Example across several files. Testing and changes take extra time.']}
function formulas(){
 document.querySelectorAll('.formula').forEach(el=>el.innerHTML='<div class="call"><b>Tokens ≈ pages × words per page ÷ 0.75</b><p>English estimate • '+ref('tokens')+' · '+ref('pet')+'. Spacing and font affect page density. Code, tables and some languages can require more tokens.</p><div class="line">'+[250,400,500].map((v,i)=>btn(v+' words · '+['prose','dense','single-spaced'][i],'data-density="'+v+'"',v===density)).join('')+'</div><p>10 pages × '+density+' words ≈ '+fmt(Math.round(10*density/.75))+' tokens.</p>'+fold('Quick examples',[[75,'Short reply'],[250,'Prose page'],[500,'Single-spaced page'],[2500,'Ten prose pages'],[5000,'Ten single-spaced pages'],[90000,'300 pages at 300 words']].map(([n,t])=>stat(t,fmt(n)+' words / '+fmt(Math.round(n/.75))+' tokens')).join(''))+'</div>')
}
function job(k){jobId=k;put('jobs',Object.entries(jobs).map(([id,j])=>btn(j[0],'data-job="'+id+'"',k===id)).join(''));$('amount').value=jobs[k][1]||Math.ceil(10*density/.75);put('jobnote',jobs[k][2]);times()}
function times(){
 const tokens=num('amount'),extra=tokens*(num('thinking')-1),input=num('inputTokens'),delay=num('delay')
 let a=[...benchmarks,{name:'Your speed',detail:'Custom rate',decode:num('rate'),source_ids:[]}]
 put('times','<div class="call"><b>Calculated times, not project averages.</b> Community runs used different prompts and precision. API speeds do not predict app wait times. '+fmt(tokens)+' visible + '+fmt(extra)+' assumed thinking tokens. Excludes tools and revisions.</div><div class="grid">'+a.map(r=>{
 let read=r.prefill?input/r.prefill:0,think=extra/r.decode,write=tokens/r.decode,partial=!r.prefill&&input>0,wait=read+think+delay
 return '<article>'+pill('Projection','gray')+'<h3>'+r.name+'</h3><small>'+r.detail+'</small>'+stat('Read / write tok/s',(r.prefill||'unknown')+' / '+r.decode)+stat('Prefill',partial?'Unknown':read?dur(read):'0 sec')+stat('First word ≈',partial?'Unknown':dur(wait))+stat('Visible writing',dur(write))+stat(partial?'Partial • excludes reading':'Estimated total',dur(write+wait))+evidence(r.source_ids)+'</article>'
 }).join('')+'</div>')
}
let timer
const words='A local model can help you turn a pile of notes into a plan for your next project. Start by telling it what you want to build, what tools you already have, and how much time you can spend. Ask for a short list of materials and a clear first step. Then check each measurement yourself before you cut anything. A quick answer is useful only when the details are right for your own particular project.'.split(' ')
function demo(){clearInterval(timer);put('sample','');put('demo','75 English words in about '+dur(100/num('rate')));times()}
$('play').onclick=()=>{demo();const start=performance.now();timer=setInterval(()=>{let n=Math.floor((performance.now()-start)*num('rate')*.00075);$('sample').textContent=words.slice(0,n).join(' ');if(n>=words.length)clearInterval(timer)},30)}
const pageTimes=f=>[1000,5000,10000].map(n=>stat(fmt(n)+' pages',dur(f(n)))).join('')
function docs(){
 const o=val('kind')==='ocr',speed=o?2.57:7031/8.01,per=density/.75
 put('docout','<article><h3>1. Extract the text</h3>'+(o?'The Jina OCR paper reports 2.57 pages per second on its test configuration.':'PyMuPDF copied text from 7,031 pages in 8.01 seconds. Complex layouts can take longer.')+pageTimes(n=>n/speed)+evidence([o?'jina':'pymupdf'])+'</article><h3>2. Read every page and write a summary</h3><p>Projection • extraction + '+fmt(per)+' input tokens and 30 output tokens per page. Assumes steady speed in separate batches, with no queue, extra thinking or final merge. This is independent of Speed Lab controls.</p><div class="grid">'+benchmarks.filter(r=>r.prefill).map(r=>'<article><b>'+r.name+'</b><br><small>'+r.detail+' · '+r.prefill+' in / '+r.decode+' out per second</small>'+pageTimes(n=>n*(1/speed+per/r.prefill+30/r.decode))+evidence(r.source_ids)+'</article>').join('')+'</div><div class="call"><b>Cloud writing only</b> · comparable bulk input times unavailable. These exclude extraction and reading. Compare full workflows with a timed sample below.'+benchmarks.filter(r=>!r.hardware_id).map(r=>'<h3>'+r.name+'</h3>'+pageTimes(n=>30*n/r.decode)+evidence(r.source_ids)).join('')+'</div>For occasional questions, index the documents once and retrieve relevant passages instead of rereading every page.')
}
function power(){const cost=num('watts')*num('hours')*30*num('unit')/1000,h=H.get(val('powercard'));put('power',stat('30-day estimate','$'+fmt(cost))+'<small>Watts ÷ 1,000 × hours × 30 × rate. Board ratings are reference loads. For the whole machine, enter measured wall power.</small>'+(h?evidence(h.source_ids):''))}
put('powercard',option('','Manual reading')+hardware.filter(h=>h.board_watts).map(h=>option(h.id,h.name+' · '+h.board_watts+' W')).join(''))
$('powercard').onchange=()=>{let h=H.get(val('powercard'));if(h)$('watts').value=h.board_watts;power()}
put('moeref',ref('moe'));put('collection',option('','All collections')+[...new Set(sources.map(r=>r.category))].map(v=>option(v,v)).join(''))
function library(){
 const a=sources.filter(r=>(!val('collection')||val('collection')===r.category)&&(r.title+' '+r.source_url+' '+r.id).toLowerCase().includes(val('searchRefs').toLowerCase()))
 put('evidence','<p>'+a.length+' sources. Dates indicate review snapshots. A badge describes the linked evidence, not independent replication. Some guides contain affiliate links.</p>'+[...new Set(a.map(r=>r.category))].map(k=>fold(k+' · '+a.filter(r=>r.category===k).length,evidence(a.filter(r=>r.category===k).map(r=>r.id)))).join(''))
}
put('conflicts','<div class="call amber"><h3>Conflicting results</h3><p>Intel B70 • One owner reported about 12 tok/s on Qwen3.5. Another measured 27.22 on Qwen3.6 with Vulkan. The guide projected 18–22. Different setups cannot establish one average.</p>'+evidence(['b70-alt','bench-b70','intel'])+'<p>Scout • One table lists 28 GB used, while the VRAM guide estimates 55 GB for Q4. We use 55 GB for the file because the smaller number does not establish full residency.</p>'+evidence(['nv-bench','vram'])+'<p>DeepSeek V4.1 Flash 1214 • The repository reports 763B. A 552B figure in an earlier brief lacks confirmation. The planned size comes from the file group.</p>'+ref('repo-ds1214')+'</div><p>Official spec means publisher documentation. Reproducible bench indicates a published method or benchmark suite. Single forum report means an individual setup. Projection covers estimates, secondary summaries and mixed guide tables. Check the linked test settings before comparing.</p>')
const template='Hardware ID\nModel ID\nExact file and quantization\nRuntime and version\nContext length\nPrompt tokens\nPrompt tok/s\nOutput tok/s\nVRAM used in GB\nDate observed (YYYY-MM-DD)\nProof URL\n'
put('contribute','Use the repository’s New issue menu and choose Submit benchmark, Add model or Hardware correction. Include a public proof URL, observation date, unique ID and valid source IDs. Remove private data from logs.'+fold('Benchmark template','<textarea readonly aria-label="Benchmark template">'+template+'</textarea>'+btn('Copy template','id="template"'))+'<div id="templateStatus" role="status"></div>')
put('tables',tables.map(t=>fold(t.title,evidence(t.source_ids)+t.rows.slice(1).map(row=>'<article><b>'+row[0]+'</b>'+row.slice(1).map((v,i)=>stat(t.rows[0][i+1],v)).join('')+'</article>').join(''))).join(''))
function exportPlan(s){let p=plan(s);return {settings:s,model_id:p.main?.id||null,working_gb:p.need,sequential_gb:p.one,concurrent_gb:p.together,fit:s.machine?fit(H.get(s.machine),p,s).kind:null}}
function markdown(s){return ['### '+selectedText(s),'','- Tasks '+plan(s).selected.map(t=>t.name).join(', '),'- Helpers '+(s.helpers.join(', ')||'Task defaults'),'- Reserve '+s.reserve+' GB per user, '+s.os+'% OS allocation, '+s.ram+' GB host RAM','- KV cache '+(s.kv?s.kv+' KiB/token':'model or example default'),'- Estimated '+gb(plan(s).one)+' sequential, '+gb(plan(s).together)+' together',s.machine?'- '+fitLabel[fit(H.get(s.machine),plan(s),s).kind]:''].join('\n')}
async function copy(s,extra=''){
 $('fallback').hidden=true
 try{await navigator.clipboard.writeText(s);$('notice').textContent='Copied. '+extra}
 catch{let box=$('fallback');box.hidden=false;box.value=s;box.select();let ok=false;try{ok=document.execCommand('copy')}catch{}box.hidden=ok;$('notice').textContent=(ok?'Copied. ':'Select and copy the text below. ')+extra}
}
$('share').onclick=()=>{let online=/^https?:$/.test(location.protocol);copy((online?location.origin+location.pathname:'')+hash(),online?'Anyone with the same hosted page can open this build.':'Local mode copies only the plan fragment. Append it to the published URL or paste it into Import plan.')}
$('markdown').onclick=()=>copy('# AI FIELD GUIDE v5.2 · 2026-12-21\n\n'+markdown(state)+(pinned?'\n\n## Pinned\n'+markdown(pinned):''))
$('json').onclick=()=>copy(JSON.stringify({version:5,slots,activeSlot,as_of:'2026-12-21',active:exportPlan(state),pinned:pinned?exportPlan(pinned):null},null,2))
$('save').onclick=()=>{pinned=structuredClone(state);refresh()};$('unpin').onclick=()=>{pinned=null;refresh()}
$('template').onclick=async()=>{try{await navigator.clipboard.writeText(template);put('templateStatus','Copied')}catch{$('template').previousElementSibling.select();put('templateStatus','Copy the selected template.')}}
$('fallback').insertAdjacentHTML('afterend',fold('Import plan','<textarea id="importText" aria-label="Build link, fragment or JSON"></textarea>'+btn('Load build','id="importBtn"')))
$('importBtn').onclick=()=>{try{let raw=val('importText').trim(),j=JSON.parse(raw.startsWith('{')?raw:new URLSearchParams(raw.split('?').at(-1)).get('plan'));if(![3,4,5].includes(j.v||j.version)||!(j.state||j.active?.settings))throw Error();loadSlots(j);state=sanitize(j.state||j.active.settings);pinned=j.pinned?sanitize(j.pinned.settings||j.pinned):null;renderControls();refresh();$('notice').textContent='Plan loaded.'}catch{$('notice').textContent='Paste a v5 link, fragment or JSON spec.'}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!b.dataset.tip)$('tip').hidden=true;if(!b)return;let d=b.dataset
 if(d.tip){e.preventDefault();b.focus({preventScroll:true});explain(b);return}
 if(d.go)go(d.go)
 if(d.preset){state=sanitize({...base,preset:d.preset,tasks:presets[d.preset][1].split(' ').filter(Boolean)});reverse='';modelTab='standard';renderControls();refresh()}
 if(b.id==='restore'&&pinned){state=structuredClone(pinned);renderControls();refresh()}
 if(d.machine){reverse="";put("reverse","");state.machine=state.machine===d.machine?'':d.machine;$('against').value=state.machine;refresh()}
 if(d.reverse)reverseFit(d.reverse)
 if(b.id==='closeReverse'){reverse='';put('reverse','')}
 if(d.choose){if(reverse&&page==='hardware')state.machine=reverse;$('against').value=state.machine;choose(d.choose)}
 if(d.type){facet='';modelTab=d.type;limit=12;listing()}
 if(d.stash){archive.has(d.stash)?archive.delete(d.stash):archive.add(d.stash);listing()}
 if(b.id==='emptyArchive'){archive.clear();listing()}
 if(b.id==='more'){limit+=12;listing()}
 if(d.density){density=+d.density;formulas();if(jobId==='paper')job('paper');docs()}
 if(d.job)job(d.job)
})
document.addEventListener('change',e=>{
 const el=e.target,k=el.id,group=el.dataset.group
 if(group){if(group==='tasks')state.goals=[];state[group]=Array.from(el.closest('.jobs').querySelectorAll('input:checked')).map(b=>b.value);state.preset='custom';refresh()}
 if(fields.includes(k)){state[k]=typeof base[k]==='number'?num(k):el.value;if(k==='pick'){state.preset='custom';state.goals=[]};refresh()}
 if(k==='against'){state.machine=el.value;limit=12;refresh()}
 if(k==='kind')docs();if(k==='collection')library();if(k==='thinking')times()
})
document.addEventListener('input',e=>{
 const k=e.target.id
 if(k==='find'){limit=12;listing()}
 if(k==='searchRefs')library()
 if(k==='amount'){jobId='custom';put('jobnote','Custom output budget');$('jobs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'))}
 if(['amount','inputTokens','delay'].includes(k))times()
 if(k==='rate')demo()
 if(k==='batch'||k==='elapsed')put('custom',+val('elapsed')>0&&+val('batch')>0?pageTimes(n=>n*num('elapsed')*60/num('batch')):'Enter positive values.')
 if(['watts','hours','unit'].includes(k))power()
})
window.addEventListener('hashchange',restore)
/*V5*/
formulas();job('paper');demo();docs();library();power();restore()

