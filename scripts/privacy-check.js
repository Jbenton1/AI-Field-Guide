'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
const patterns=[
 /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
 /(?:file:\/\/|[a-z]:[\\/]+Users[\\/]|\/(?:Users|home|mnt\/data|private\/var)\/|libfile_[a-f0-9]{12})/i,
 /(?:https?:\/\/(?:localhost|127\.|10\.|192\.168\.|169\.254\.)|[?&](?:token|sig|access_token|key|x-amz-signature)=)/i,
 /(?:github_pat_|gh[pousr]_|sk-|rp-llm-|AKIA|ASIA|xox[baprs]-|AIza)[\w-]{15,}/,
 /-----BEGIN [A-Z ]*PRIVATE KEY-----|Bearer\s+[a-z0-9._-]{14,}/i,
 /(?:password|api[_-]?key|auth[_-]?token|client[_-]?secret)\s*["']?\s*[:=]\s*["'][^"']{8,}["']/i,
 /(?:drive\.google\.com|docs\.google\.com|facebook\.com\/marketplace|runpod\.net|chatgpt\.com\/library)/i
]
let files=0,failed=0
function check(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  if(['.git','node_modules'].includes(e.name))continue
  const file=path.join(dir,e.name),name=path.relative(root,file)
  if(e.isSymbolicLink())throw Error('Unexpected symlink')
  if(e.isDirectory()){check(file);continue}
  if(name.split(path.sep).join('/')==='docs/preview.png')continue
  if(!/\.(?:js|cjs|json|css|html|md|ya?ml|gitignore|gitattributes)$/.test(name)&&e.name!=='LICENSE')throw Error('Unexpected file type. Review before release.')
  const s=fs.readFileSync(file,'utf8')
  const n=patterns.findIndex(re=>re.test(s))
  if(n>=0||(/linkedin\.com/i.test(s)&&name!=='README.md')){
   console.error('Review '+name+' (pattern '+n+'). Details withheld.')
   failed++
  }
  files++
 }
}
check(root)
console.log(files+' text files scanned. '+failed+' flagged. Review images and Git metadata separately.')
if(failed)process.exitCode=1

