// Model browsing filters never alter the active option until a model is chosen.
const goalToTasks={
 chat:['chat'],write:['chat'],research:['research','pdf'],code:['code'],app:['code'],
 school:['school'],vision:['vision'],agent:['agents'],math:['school'],science:['research'],
 ag:['research','pdf'],health:['research','pdf'],train:['train']
}
const helperTopics={
 whisper:'research school write agent',embeddinggemma:'research vision write school science ag health',
 'bge-m3':'research vision write science ag health school','bge-reranker':'research vision write science ag health school',
 'glm-ocr':'research vision write science school math ag health',kokoro:'write school chat agent',
 piper:'write chat agent school',stable:'app write school',flux:'app write school',
 kobold:'chat write code app school research', '7-zip':'train app code research'
}
let fitsOnly=false
function topics(m){
 if(m.deployment!=='helper')return profile(m)[0].split(' ')
 if(m.peer)return ['research','vision','school','science']
 return (helperTopics[Object.keys(helperTopics).find(k=>m.id.startsWith(k))]||'').split(' ').filter(Boolean)
}
function topicPlan(m){
 let goals=[...workSet],tasksForGoals=[...new Set(goals.flatMap(k=>goalToTasks[k]||[]))]
 return goals.length?{...state,goals,tasks:tasksForGoals}:state
}
function preview(m){
 if(m.deployment==='local')return plan(topicPlan(m),m)
 if(m.deployment!=='helper')return null
 const allowances={'Transcription':3,'Search':1,'Read aloud':1,'Scans':4,'Artwork':8}
 const category=tool(m)?.[0]
 if(allowances[category])return {need:Math.ceil(Math.max(m.size_gb,allowances[category])+state.reserve)}
 if(category==='Vision'&&m.peer==='glm-ocr-q8-0-gguf')return {need:Math.ceil(4+state.reserve)}
 let peer=M.get(m.peer)
 if(peer?.deployment==='local'){
  let setup={...state,tasks:state.tasks.filter(t=>t!=='vision'),helpers:state.helpers.filter(t=>t!=='camera')}
  let p=plan(setup,peer)
  return {need:Math.ceil(Math.max(p.need,peer.size_gb+state.users*(state.reserve+cache(peer,state)))+m.size_gb)}
 }
 return null
}
function topicMatch(m,h){
 let tags=topics(m)
 if(workSet.size&&![...workSet][every?'every':'some'](k=>tags.includes(k)))return false
 if(!fitsOnly||!h)return true
 let p=preview(m)
 return p&&fit(h,p).kind==='full'
}
function agenda(h){
 if(!h)fitsOnly=false
 put('agenda','<fieldset><legend>What are you working on?</legend><div class="line">'+Object.entries(jobs4).map(([k,t])=>'<label class="chip"><input type="checkbox" data-agenda="'+k+'" '+(workSet.has(k)?'checked':'')+'>'+t+'</label>').join('')+'</div><div class="line toggles"><label><input id="matchAll" type="checkbox" '+(every?'checked':'')+'>Match all selected topics</label><label><input id="fitsOnly" type="checkbox" '+(fitsOnly?'checked ':'')+(h?'':'disabled')+'>Fits selected machine only</label>'+(h?btn('Checking fit against: '+h.name+' ×','id="removeMachine"'):'<small>Select hardware below to check fit.</small>')+'</div></fieldset>')
}
function modelNote(h){
 let note
 if(modelTab==='remote')note=remoteNote
 else if(modelTab==='helper')note='Topics describe workflows. Search tools use extracted chart text. Standalone helper estimates use the larger of the file or the planner allowance, plus reserve. Vision estimates include the paired model. Runtimes and utilities have no standalone fit.'
 else if(modelTab==='modified')note=risk+' Topics reflect the base model. Verify the edited file separately.'
 else note='Topic matches are suggestions. Published tests describe specific releases and may differ after compression.'
 if(h&&fitsOnly)note+='<p>Full memory fits only. Offload, hosted services and unknown requirements are hidden. Check software compatibility separately.</p>'
 put('typeNote',note)
}
function tagsAndProof(m){
 let tags=topics(m),p=preview(m),h=H.get(state.machine)
 const badges=tags.map(t=>pill(jobs4[t],workSet.has(t)?'':'gray')).join('')
 if(m.deployment==='helper')return badges+(p?stat(m.peer?'Model + adapter estimate':'Helper estimate',gb(p.need))+(h?badge(fit(h,p).kind):''):'')
 let [,desc,test,refs]=profile(m)
 let label=m.base_model_id?'Base evidence only':'Test & evidence'
 return badges+fold(label,'<p>'+(test||'No comparable test recorded. Try identical inputs and count mistakes against your current model.')+'</p>'+(m.base_model_id?'<p>These results do not establish performance of the edit.</p>':'')+link(M.get(m.base_model_id)?.official_repo||m.official_repo,'Publisher information')+(refs?evidence(refs.split(' ')):''))
}
document.addEventListener('change',e=>{
 let x=e.target,k=x.dataset.agenda
 if(k)x.checked?workSet.add(k):workSet.delete(k)
 else if(x.id==='matchAll')every=x.checked
 else if(x.id==='fitsOnly')fitsOnly=x.checked
 else return
 limit=12;listing()
 document.querySelector(k?'[data-agenda="'+k+'"]':'#'+x.id)?.focus({preventScroll:true})
})
$('agenda').addEventListener('click',e=>{
 if(e.target.closest('#removeMachine')){state.machine='';fitsOnly=false;$('against').value='';refresh();$('against').focus()}
})

