'use strict'
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
function check(v,s,key){
 const type=v===null?'null':Array.isArray(v)?'array':typeof v
 if(s.type)assert([].concat(s.type).includes(type),key+' invalid type')
 if(s.enum)assert(s.enum.includes(v),key+' invalid enum')
 if(s.pattern)assert(new RegExp(s.pattern).test(v),key+' invalid '+v)
 if(s.minLength)assert(v.trim().length>=s.minLength,key+' empty')
 if(type==='number')assert(Number.isFinite(v)&&v>=(s.minimum??-Infinity),key)
 if(s.minItems)assert(v.length>=s.minItems,key+' too short')
 if(s.items)v.forEach((x,i)=>check(x,s.items,key+'['+i+']'))
 for(const k of s.required||[]){assert(Object.hasOwn(v,k),key+' missing '+k);check(v[k],s.properties[k],key+'.'+k)}
}
function validate(){
 const data={}
 for(const key of ['hardware','models','sources','benchmarks','tasks','tables']){
 const rows=JSON.parse(fs.readFileSync(path.join(root,'data',key+'.json'),'utf8'))
 check(rows,require('../schemas/'+key+'.schema.json'),key)
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,key+' duplicate ID')
 data[key]=rows
 }
 const ids=new Set()
 for(const [table,rows] of Object.entries(data))for(const row of rows){
   assert(!ids.has(row.id),'Duplicate global id '+row.id)
   ids.add(row.id)
   // Data is rendered as formatted text in the static client.
   assert(!/[<>]/.test(JSON.stringify(row)),row.id+' unexpected markup')
   assert(/^[a-z0-9_-]+$/i.test(row.id),table+' unsafe id')
   for(const key of ['source_url','repo_url','official_repo'])if(key in row){
     const u=new URL(row[key])
     assert(!u.search&&!/[\x22\x27<>\\]/.test(row[key])&&!/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2[0-9]|3[01])\.)/i.test(u.hostname),row.id+' nonpublic URL or parameters')
     assert(/^https:\/\//.test(row[key])&&u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password&&!/\s/.test(row[key]),row.id+' invalid URL')
   }
   if(table==='sources')assert(/^\d{4}-\d{2}-\d{2}$/.test(row.date_observed),row.id+' requires a date')
   if(['models','hardware','benchmarks','tables'].includes(table))assert(Array.isArray(row.source_ids)&&row.source_ids.length,row.id+' missing sources')
   if(row.peer)assert(data.models.some(x=>x.id===row.peer),row.id+' missing paired model')
 }
 const has=(table,id)=>data[table].some(r=>r.id===id)
 for(const row of Object.values(data).flat()){
 if(row.source_id)assert(has('sources',row.source_id),'Bad ref '+row.source_id)
 for(const ref of row.source_ids||[])assert(has('sources',ref),'Bad ref '+ref)
 if(row.model_id)assert(has('models',row.model_id),row.id+' missing model')
 if(row.hardware_id)assert(has('hardware',row.hardware_id),row.id+' missing hardware')
 for(const k of ['as_of','date_observed','price_as_of'])if(row[k])assert(new Date(row[k]).toISOString().slice(0,10)===row[k],row.id+' invalid date')
 }
 for(const m of data.models){
 if(['abliterated','other_modified'].includes(m.kind))assert(data.models.some(b=>b.id===m.base_model_id&&b.kind==='standard'),m.id+' needs original')
 if(m.deployment==='local'){assert(m.size_gb>0);assert.equal(m.min_tier,Math.ceil(m.size_gb+4+4096*(m.kv_kib??64)*1024/1e9),m.id+' default tier')}
 }
 for(const h of data.hardware)if(h.price_usd!==null)assert(h.price_as_of&&h.price_high>=h.price_usd,h.id+' incomplete price')
 for(const b of data.benchmarks)assert(b.decode>0&&(!b.prefill||b.prefill>0)&&b.source_ids.some(id=>data.sources.some(s=>s.id===id&&s.source_url===b.source_url)),b.id)
 for(const t of data.tasks)if(t.model_id)assert(data.models.some(m=>m.id===t.model_id&&m.kind==='standard'&&m.deployment==='local'),t.id)
 console.log(Object.entries(data).map(([k,r])=>k+' '+r.length).join(', '))
 return data
}
module.exports=validate
if(require.main===module)validate()
