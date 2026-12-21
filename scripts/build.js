'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'), data=require('./validate')()
const read=f=>fs.readFileSync(path.join(root,'src',f),'utf8').replace(/\r\n/g,'\n')
const app=read('app.js').replace('/*V5*/',()=>read('guide.js')+'\n'+read('topics.js'))
new Function(app)
const raw=read('index.html').replace('/*STYLE*/',()=>read('style.css')).replace('__DATA__',()=>JSON.stringify(data).replace(/</g,'\\u003c')).replace('/*APP*/',()=>app)
const script=raw.split('<script>')[1].split('</script>')[0]
const digest=require('node:crypto').createHash('sha256').update(script).digest('base64')
const html=raw.replace('__APPHASH__',digest)
if(/<script[^>]+src=|<link[^>]+stylesheet|@import |\bfetch\(/i.test(html))throw Error('Network dependency')
fs.mkdirSync(path.join(root,'dist'),{recursive:true})
fs.writeFileSync(path.join(root,'dist/AI-Field-Guide-v5.2.html'),html)


fs.writeFileSync(path.join(root,'docs/index.html'),html)
