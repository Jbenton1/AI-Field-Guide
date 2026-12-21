let activeSlot=0,slots=[null,null,null],facet='',workSet=new Set(),every=false
const empty=()=>structuredClone(base)
const isEmpty=s=>!s||Object.keys(base).every(k=>k==='preset'||JSON.stringify(s[k]??base[k])===JSON.stringify(base[k]))
function slotButtons(){
 const items=slots.map((s,i)=>{
 const n=i+1,desc=s?(H.get(s.machine)?.name||plan(s).main?.name||'Custom'):'Empty'
 return '<div class="slotPair">'+btn('Option '+n+'<small>'+desc+'</small>','data-slot="'+i+'"',activeSlot===i)+btn('Clear','data-clear="'+i+'" aria-label="Clear option '+n+'" '+(!s?'disabled':''))+'</div>'
 }).join('')
 const other=!['build','compare'].includes(page)?btn(['hardware','models','sources'].includes(page)?'Clear filters':'Reset page','data-reset="'+page+'"'):''
 put('slots','<div class="slotList">'+items+'</div><div class="line controls">'+btn('Compare all','data-go="compare"')+(slots.includes(null)&&slots[activeSlot]?btn('Duplicate option','id="cloneSlot"'):'')+btn('Clear all options','data-clear="all" '+(slots.every(x=>!x)?'disabled':''))+other+'</div>')
}
const clearDialog=$('clearDialog')
function askClear(key){
 const all=key==='all'
 clearDialog.dataset.target=key
 clearDialog.returnValue=''
 $('clearHeading').textContent=all?'Clear all three options?':'Clear option '+(+key+1)+'?'
 $('clearHelp').textContent=(all?'All three plans will start empty.':'The other two options will stay as they are.')+' Your pinned plan and archive will stay saved.'
 $('clearYes').textContent=all?'Clear all three':'Clear this option'
 clearDialog.showModal()
}
clearDialog.addEventListener('close',()=>{
 if(clearDialog.returnValue!=='yes')return
 let key=clearDialog.dataset.target
 if(key==='all'){slots=[null,null,null];activeSlot=0;state=empty()}
 else{slots[+key]=null;if(activeSlot===+key)state=empty()}
 renderControls();refresh();document.querySelector('[data-slot="'+activeSlot+'"]').focus({preventScroll:true})
})
function loadSlots(x){slots=[0,1,2].map(i=>x.slots?.[i]?sanitize(x.slots[i]):null);activeSlot=[0,1,2].includes(x.activeSlot)?x.activeSlot:0}
Object.assign(tips,{
GGUF:'A container that packs model numbers and instructions into a file. Often used with llama.cpp or KoboldCpp. Check that your version supports the model.',
UD:'Unsloth Dynamic compression uses different precision across layers. K, M, XL and IQ identify recipes. Compare the actual file sizes.',
GGML:'An earlier model file family. Use these Whisper files in whisper.cpp for speech recognition.',
MLX:'Apple’s machine learning framework. Choose this build on a supported Apple silicon Mac.',
ONNX:'A portable format for running trained models. Speech engines may also need a matching voice file and configuration.',
Safetensors:'Files containing learned numbers. Usually need the matching model configuration, tokenizer and a compatible program.',
NVFP4:'NVIDIA four-bit floating point format. Check support in both the GPU and the software.',
FP:'Floating point. F16 and BF16 store 16 bits per value in different ways. F32 uses 32 bits.',
Hosted:'Runs on a provider’s computer. A website or app may use it. An API lets software send it requests.',
Executable:'A program to install or run on the specified operating system. Check the publisher and architecture.',
Archive:'A compressed package. Extract it before use.',
API:'An application programming interface is a way for two programs to communicate. It can run locally or over the internet.',
OCR:'Optical character recognition turns a photo or scan into searchable text.',
RAG:'Retrieval-augmented generation finds relevant sources and includes them in the model’s prompt.',
CUDA:'NVIDIA’s software for using a graphics card to do calculations.',
Heretic:'A method of editing model behavior to reduce refusals. Test whether the edit still follows instructions.',
projector:'An adapter that turns an image into input a matching vision model can read. It cannot make pictures.',
OOM:'Out of memory. Reduce context, use a smaller file or increase usable memory.'})
function formatInfo(m){let q=m.quant,k=q.includes('GGML')?'GGML':q.includes('MLX')?'MLX':q.includes('tar')?'Archive':tips[q]?q:'GGUF';return info(k)+(/UD|IQ/.test(q)?info('UD'):/Q[0-9]/.test(q)?info('quant'):/F\d/.test(q)?info('FP'):'')}
const remoteNote='<div class="call"><b>Where does the model run?</b><p>A model is the engine. ChatGPT and Claude are also names people use for chat products. Qwen4 Max is an Alibaba model offered through Model Studio. An API '+info('API')+' lets software call a model. App subscriptions and API billing can differ.</p><p><b>Hosted</b> sends prompts to a provider. <b>Server</b> means files are available but may need a large machine or several GPUs. DeepSeek offers both hosted access and downloadable releases. Check the exact version.</p>'+link(M.get('qmax')?.repo_url||'https://www.alibabacloud.com/help/en/model-studio/qwen4-max','Qwen4 Max documentation')+' · '+link('https://api-docs.deepseek.com/','DeepSeek API')+'</div>'
const toolMap=[
['whisper','Transcription','Useful when you need searchable meeting or lecture notes.','whisper.cpp on CPU or GPU plus audio. Base English suits English on modest hardware. Large variants need more memory.','Qwen3.5 9B to turn the transcript into study cards.','Any text model can summarize a transcript.','No speech output or guaranteed speaker labels.'],
['embeddinggemma','Search','Useful when you want to find a passage by meaning across thousands of PDF pages.','Compatible embedding runtime, tokenizer and disk for the index.','A retrieval app and Gemma 4 for document questions.','Other chat models can read retrieved passages.','Do not mix vectors from different embedding models. Rebuild the index when switching.'],
['bge-m3','Search','Useful when you want to search documents across languages or find related chart captions.','Embedding runtime with BGE support, CPU or GPU and index storage.','BGE reranker and Qwen3.8 for papers.','Any text model receiving retrieved sources.','Cannot verify claims or find every budget line by similarity alone.'],
['bge-reranker','Search','Useful when you need the best three to five passages from a long list of search results.','Runtime supporting this cross-encoder and a short list of results.','BGE-M3 search and Qwen3.8 for cited summaries.','Keyword search results also work.','Cannot recover pages missed by the first search.'],
['glm-ocr','Scans','Useful when you need searchable text and tables from scans or screenshots.','Matching GLM-OCR projector and vision runtime. Process large files in batches.','Pass extracted rows to a database and use Qwen for summaries.','Any text model after extraction.','Check decimals and merged cells against the page.'],
['kokoro','Read aloud','Useful when you want to hear awkward sentences before publishing a draft.','ONNX runtime, phonemizer and compatible voices.','A writing assistant such as Gemma 4 plus a supported voice.','Any plain text.','Cannot transcribe audio.'],
['piper','Read aloud','Useful when you want spoken home or workshop alerts without a cloud connection.','Piper engine, voice weights and matching JSON configuration. CPU-friendly.','Home Assistant with this English voice.','Read any assistant’s English text.','No listening or reasoning.'],
['stable','Artwork','Useful when you need illustrations for slides, web pages or assignments.','SDXL workflow in ComfyUI with compatible text encoders and image decoder. GPU preferred.','A writing assistant to draft SDXL prompts.','Manual prompts work too.','Use editable slide shapes for accurate diagrams.'],
['flux','Artwork','Useful when you want several draft illustrations for a paper or app.','ComfyUI with GGUF support, text encoders and decoder. Allow memory beyond the file.','Qwen to draft prompts for FLUX.1 schnell.','Human-written prompts.','Cannot guarantee correct labels, data or scale.'],
['kobold','Runtime','Useful when you want to chat with a downloaded model through your browser.','Match the listed OS and CPU. CUDA builds need NVIDIA drivers. Allow memory for the chosen weights and context.','Supported GGUF chat models such as Llama 3.1 8B.','CPU offload where supported, usually slower.','MLX packages and hosted API names cannot be loaded as GGUF.'],
['7-zip','Files','Useful when you need to unpack downloaded tools or research archives.','Matching operating system and free disk for extracted copies.','Downloaded tool bundles before installing a runtime like KoboldCpp.','Ordinary archives for any model family.','Does not run AI or join model shards by itself.']]
function tool(m){if(m.deployment!=='helper')return
if(m.peer)return ['Vision','Useful when you need to read a chart, screenshot, diagram or scanned page.', 'Use a multimodal runtime and the exact matching release with extra image memory.',(M.get(m.peer)?.name||'Check the publisher')+' from the same conversion.','Other compressions only when the publisher confirms compatibility.','Cannot work alone, create artwork or add sight to arbitrary text models.']
return toolMap.find(t=>m.id.startsWith(t[0]))?.slice(1)}
function typeOf(m){return /heretic/i.test(m.name)?'Heretic':m.kind==='abliterated'?'Abliterated':m.base_model_id?'Other modified':m.deployment==='api'?'Hosted API':m.deployment==='server'?'Large server':tool(m)?.[0]||m.family}
function accept(m){return !facet||typeOf(m)===facet}
function facets(){let a=models.filter(m=>modelTab==='modified'?m.base_model_id:modelTab==='helper'?m.deployment==='helper':modelTab==='remote'?['api','server'].includes(m.deployment)&&m.kind==='standard':m.deployment==='local'&&m.kind==='standard')
put('facets','<label>Filter '+({helper:'by job',modified:'by edit',remote:'by access',standard:'by family'})[modelTab]+' <select id="subtype">'+option('','All')+[...new Set(a.map(typeOf))].sort().map(t=>option(t,t)).join('')+'</select></label>'+(modelTab==='modified'?'Abliterated '+info('edit')+' Heretic '+info('Heretic')+' Other includes fine-tunes and custom edits.':modelTab==='helper'?'OCR '+info('OCR')+' RAG '+info('RAG')+' CUDA '+info('CUDA')+' Projector '+info('projector'):'')+btn('Clear filters','data-reset="models"'));$('subtype').value=facet}
function extraCard(m){
 let t=tool(m)
 if(t)return '<p>'+pill(t[0])+' '+t[1]+'</p><p><b>Best paired with</b> '+t[3]+'</p>'+
 fold('Requirements & limits','<p>'+t[2]+' '+m.fit_notes+'</p><p><b>Also works</b> '+t[4]+'</p><p><b>Limit</b> '+t[5]+'</p>'+(M.get(m.peer)?.deployment==='local'?btn('Plan matching model','data-choose="'+m.peer+'"'):''))
if(m.deployment==='api')return '<p>Provider runs this model. Check access, pricing and data handling before sending files.</p>'
return '<p>'+profile(m)[1]+'</p>'+(m.base_model_id?pill(typeOf(m),'amber'):'')}
const jobs4={code:'Coding',app:'App development',science:'Science questions',health:'Cancer literature',ag:'Agriculture',research:'Research & PDFs',write:'Writing & papers',math:'Math',school:'Study & tutoring',vision:'Read charts',agent:'Tool use',chat:'Everyday chat',train:'Fine-tuning'}
const profiles=[
['agrillm','ag research','AI71 tuned Qwen3 30B A3B on agriculture questions. Supply local extension documents for crop research.','AI71 answer correctness rose from 0.377 (base) to 0.488 (tuned) and 0.565 with retrieval. Test local crops and seasons separately. AgriEval covers Chinese agriculture.','agtrial agtest'],
['medgem','health research','Google adapted Gemma 3 for medical language and images. Start with abstract summaries and compare each claim to the paper.','PubMedQA • MedGemma 4B scored 73.4 vs Gemma 3 4B at 68.4. This tests biomedical questions. Cancer-specific performance is unverified. PanCanBench illustrates why exam scores alone are insufficient. Research use only, no patient decisions.','mgtrial onco'],
['coder80','code app agent','Qwen trained this model for software agents that edit files and run tools. Test with a failing app and automated checks.','SWE-bench Verified • 70.6% reported. One developer praised reliable tool calls in Roo and OpenCode. Another reported long waits reading prompts on Mac Studio. Neither report predicts your speed.','coderpos coderneg'],
['devstral','code app agent','Mistral’s compact software agent for tracing bugs and patching repositories.','SWE-bench Verified • Small 2 scored 68.0% vs 72.2% for the 123B sibling in Mistral’s evaluation. Agent setup matters.','devstudy'],
['q38 q38-q8 qflash','research write code app agent vision','Qwen3.8 builds on Qwen3.5 for professional writing, research and multi-step code changes. Try a cited brief and an independent review.','Qwen’s SWE-bench Pro • Flash Next 62.5 vs 27B 61.7. A code test cannot establish writing quality. Compare citations against originals.','base-qflash'],
['r1q32 r1l70','math science code','DeepSeek transferred R1 reasoning to Qwen2.5 32B or Llama 3.3 70B. Try multi-step calculations and verify with a calculator.','AIME 2024 first attempt • Qwen distill 72.6% vs Llama distill 70.0%. Science questions on GPQA Diamond reversed the order at 62.1% vs 65.2%.','rtests'],
['gem31 gem31-q8 gem26 gem12 gem-e4 gem-e2','vision science math school write','Google DeepMind’s multimodal family. Compare a chart with its caption or turn a chapter into a quiz. Check image support in the selected runtime.','GPQA Diamond science questions • 31B 84.3%, 26B 82.3%, 12B 78.8%, E4B 58.6%, E2B 43.4%. No evidence here of clinical accuracy.','gemstudy'],
['oss20 oss120','math agent code science','OpenAI’s open-weight reasoning models use tool calls and adjustable reasoning. Try a spreadsheet task with a calculator.','The publisher compares 20B to o3-mini on common tests. Check the tool-call format and compare answers on your own worksheet.','ostudy'],
['llama8','chat school write','Meta instruction-tuned this Llama for multilingual dialogue. Try short explanations and quiz cards.','Meta’s five-example MMLU knowledge test • 69.4 vs 68.5 for the earlier Llama 3 8B Instruct. Check every answer key.'],
['q4','code app agent vision','Qwen’s expert model is a candidate for long coding sessions. Compare first-pass success with speed.','Use the checklist on Speed. No independently verified first-pass score is supplied for this build.'],
['coder30 coder480','code app agent','Qwen Coder targets software development. Give it a repository, tests and one change at a time.'],
['mistral-base seed llama2 hy4','train','A base checkpoint for training experiments. Choose an instruction version for ordinary chat.'],
['gem3 gem3-mlx ministral mistral119 scout q35-4 q35-9 q35-27 q35-moe q36 q36-nv q36-q6 q36-moe q122 q397','vision write research chat','Try image descriptions and source-based writing. Confirm the right vision adapter before choosing a download.'],
['nano super ultra glm47 glm5 glm53 glmflash kimi26 kimi31 kimi3 minimax minimax-m4 inkling','agent code research','Try multi-step research with a search tool and test whether it returns traceable sources.'],
['r1 dsflash ds1214 dspro','math code research','Try reasoning over source extracts and checking calculations with code.'],
['gpt claude qmax','research write app code','Hosted general assistant for drafting, research and code. Access depends on the service.'],
['llama3 q3-4 q3-8 q35-tiny q35-2','school chat','Start with short explanations and flashcards. Check the answer key before studying.']]
function profile(m){let row=profiles.find(a=>a[0].split(' ').includes(m.base_model_id||m.id));return row?row.slice(1):['chat write','Try everyday questions and short drafts. Check facts and formatting against your original.']}
function work(){
put('choices','<div class="line">'+Object.entries(jobs4).map(([k,t])=>'<label class="chip"><input type="checkbox" data-work="'+k+'" '+(workSet.has(k)?'checked':'')+'>'+t+'</label>').join('')+'</div><p><label><input id="every" type="checkbox" '+(every?'checked':'')+'> Require all checked jobs</label> '+btn('Clear jobs','data-reset="work"')+' '+btn('Image, voice & search tools','id="helpersLink"')+'</p>')
let rows=models.filter(m=>m.kind==='standard').map(m=>{let [tags,desc,test,refs]=profile(m),keys=tags.split(' '),hits=keys.filter(k=>workSet.has(k)).length;return {m,keys,hits,desc,test,refs}}).filter(x=>!workSet.size||(every?x.hits===workSet.size:x.hits)).sort((a,b)=>b.hits-a.hits||Number(b.m.deployment==='local')-Number(a.m.deployment==='local')||!!b.test-!!a.test)
put('chart',(workSet.has('health')?'<div class="call amber"><b>Oncology evidence check</b><p>PanCanBench found at least one factual error in 53.8% of Llama 3.1 8B responses on its pancreatic cancer questions. This is a separate study. Do not assign that rate to MedGemma. Verify every summary with a qualified reader.</p>'+ref('onco')+'</div>':'')+'<div class="call"><b>'+rows.length+' candidates</b> · '+(workSet.size?'Sorted by jobs matched':'All standard releases')+' · 21 Dec 2026<br>Job tags are editorial suggestions. Scores below refer to published releases. Compressed files can differ. Compare only the same test and setup. Modified builds have separate evidence under Models.</div>'+(rows.length?'':'No single match. Uncheck “Require all” to find complementary models.')+rows.map(({m,keys,hits,desc,test,refs})=>{
let p=m.deployment==='local'?plan(topicPlan(m),m):null,h=H.get(state.machine)
return '<article class="match"><div><small>'+m.maker+' / '+m.family+' · '+m.deployment+'</small><h3>'+m.name+'</h3>'+keys.map(k=>pill(jobs4[k],workSet.has(k)?'':'gray')).join('')+'<p>'+desc+'</p></div><div>'+(workSet.size?'<b>'+hits+' of '+workSet.size+' jobs</b><br>':'')+(p?stat('Plan memory',gb(p.need))+(h?h.name+' '+badge(fit(h,p).kind):'')+btn('Use in plan','data-choose="'+m.id+'"'):pill(m.deployment==='api'?'Hosted API':'Large server','amber'))+'</div><div class="proof">'+(test?'<p class="note"><b>Evidence</b> · '+test+'</p>':'')+fold(test?'Test & sources':'Origin & suggested trial', '<p>'+(test?'Check the original test protocol and model version.':'No matched result recorded. Compare with your existing model on identical inputs and count factual or formatting corrections.')+'</p>'+link(m.official_repo,'Publisher / model history')+(refs?evidence(refs.split(' ')):'') )+'</div></article>'}).join(''))
}
put('caseStudy',fold('How to compare coding models fairly','<p>Give each model the same small project and the same tests. Keep the hardware, input length, tool access and retry budget fixed. Track first-pass success, total time and human edits. A fast answer that fails the tests can take longer to fix.</p>'))
function compareOne(s,i){
let p=s&&plan(s),h=s&&H.get(s.machine),m=p?.main,f=h&&fit(h,p,s),edit=btn('Edit option '+(i+1),'data-edit="'+i+'"')
if(!p||!p.need)return '<article><h3>Option '+(i+1)+'</h3><p>Choose tasks or a model, then select hardware.</p>'+edit+'</article>'
let others=slots.filter(x=>x&&plan(x).need),low=p.need===Math.min(...others.map(x=>plan(x).need)),room=f?.spare
let good=[],bad=[]
if(h&&p.need){
good.push(f.kind==='full'?gb(room)+' left after estimated load.':f.kind==='hybrid'?'Can try splitting weights with host RAM.':'Keep the machine and try a smaller model.')
bad.push(f.kind==='full'?'Extra sessions and longer prompts can consume that headroom.':gb(-room)+' short of a full fit. '+(f.kind==='over'?'Exceeds estimated combined capacity.':'Transfers can slow generation.'))
good.push(h.memory_type==='unified'?'One memory pool can hold both tools and weights.':h.price_type==='pair'?'Two cards can run separate workers.':'Dedicated graphics memory leaves host RAM available for indexing.')
bad.push(h.memory_type==='unified'?'Other apps compete for shared memory.':h.price_type==='pair'?'Splitting one model requires runtime support and adequate power.':'Card price excludes the host computer.')
}else{good.push('Can compare '+hardware.filter(x=>fit(x,p,s).kind==='full').length+' full fits before selecting hardware.');bad.push(h?'No workload selected.':'Hardware cost and real speed remain unknown.')}
good.push(s.parallel==='one'?'Sequential use saves '+gb(p.together-p.one)+' versus keeping everything loaded.':'Keeps helpers ready between steps.')
bad.push(s.parallel==='one'?'Switching jobs may require reloading weights.':'Keeping everything loaded costs '+gb(p.together-p.one)+' extra.')
good.push(s.context===4096?'Short prompts keep the cache small.':'Up to '+s.context/1024+'K tokens requested for longer sources.')
bad.push(s.context===4096?'Large sources need batching.':'Test support for the selected context and measure first-word delay.')
if(m){good.push(profile(m)[1]);bad.push(m.base_model_id?risk:'Published tests may differ on this '+m.quant+' build.')}
let list=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
return '<article><small>OPTION 0'+(i+1)+'</small><h3>'+caption(p)+'</h3><b>'+(h?h.name:'Hardware open')+'</b><p>'+(s.goals?.map(k=>jobs4[k]).join(', ')||p.selected.map(x=>x.name).join(', ')||'Manual selection')+' · '+s.users+' user(s) · '+s.context/1024+'K · '+(s.parallel==='one'?'Sequential':'Together')+'</p>'+stat('Working estimate',gb(p.need))+(h?badge(f.kind)+stat(h.price_type,price(h)):'')+stat('Host RAM',h?.memory_type==='unified'?'Shared':gb(s.ram))+stat('Reserve',gb(s.reserve))+'<p>'+edit+'</p><b>Advantages</b>'+list(good)+'<b>Trade-offs</b>'+list(bad)+'</article>'}
function paint(){
slotButtons()
if(page==='compare')put('comparison','<div class="call">Changes follow the active option. All three are included in the plan link and JSON. Compare prices only within a matching category. Use Plan to change tasks and Hardware to choose a machine.</div><div class="grid">'+slots.map(compareOne).join('')+'</div>')
if(page==='work')work()
}
const originalInputs=Array.from(document.querySelectorAll('section input[id],section select[id]')).map(x=>[x,x.value])
function resetPage(k){

if(k==='work'){workSet.clear();every=false}
if(k==='hardware'){Object.assign(state,{brand:'',budget:0,scope:'',costtype:''});renderControls()}
if(k==='models'){every=false;workSet.clear();fitsOnly=false;facet='';limit=12;$('find').value=''}
if(k==='agents'){state.helpers=[];renderControls()}
for(let [el,v] of originalInputs)if(['speed','docs','sources','agents'].includes(k)&&$(k).contains(el))el.value=v
if(k==='docs'){docs();put('custom','')}if(k==='speed'){job('paper');demo()}
if(k==='sources')library()
if(k==='agents')power()
refresh()
}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(d.clear!=null){askClear(d.clear);return}
if(d.slot!=null||d.edit!=null){sync();activeSlot=+(d.slot??d.edit);state=structuredClone(slots[activeSlot]||empty());renderControls();go(d.edit!=null?'build':page)}
if(b.id==='cloneSlot'&&slots.includes(null)){activeSlot=slots.indexOf(null);renderControls();refresh()}if(d.reset)resetPage(d.reset)
if(b.id==='allModels'){limit=models.length;listing()}
if(b.id==='helpersLink'){fitsOnly=false;modelTab='helper';facet='';$('find').value='';limit=12;go('models')}
})
document.addEventListener('change',e=>{
let x=e.target,k=x.dataset.work
if(k){x.checked?workSet.add(k):workSet.delete(k);work();document.querySelector('[data-work="'+k+'"]').focus({preventScroll:true})}
if(x.id==='every'){every=x.checked;work();$('every').focus({preventScroll:true})}
if(x.id==='subtype'){facet=x.value;limit=12;listing();$('subtype').focus({preventScroll:true})}
})
