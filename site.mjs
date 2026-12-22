import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
const days=JSON.parse(read('dias.json','utf8'))
const src=read('index.html','utf8').replace(/const data=.*?, \$=s=>/s,()=> 'const data='+JSON.stringify(days)+', $=s=>')
mkdirSync('public',{recursive:true})
write('public/index.html',src)
let standalone=src
for (const name of ['ponte.png','card0.svg','card1.svg','card2.svg']){
 copyFileSync(name,'public/'+name)
 standalone=standalone.replace(name,'data:image/'+(name.endsWith('png')?'png':'svg+xml')+';base64,'+read(name).toString('base64'))
}
write('portfolio.html',standalone)
