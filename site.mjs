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

const hero=read('ponte.png').toString('base64')
for (const [lang,title] of [['pt','Desenvolvedor de software'],['en','Software Developer']]){
 write('banner-'+lang+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 420"><image width="1200" height="480" xlink:href="data:image/png;base64,${hero}"/><defs><linearGradient id="shade"><stop stop-color="#070523"/><stop offset=".48" stop-color="#070523" stop-opacity=".82"/><stop offset=".72" stop-color="#070523" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="420" fill="url(#shade)"/><text x="42" y="170" font-family="Arial,sans-serif" font-weight="bold" font-size="62" letter-spacing="-2" fill="#fff9ed">Josué Albuquerque</text><text x="45" y="226" font-family="monospace" font-size="30" fill="#16ecea">${title}</text><circle cx="990" cy="13" r="3" fill="#fff"><animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite"/></circle></svg>`)
}
try {
 const live=await fetch('https://joshggyz.github.io/JoshGGYZ/',{signal:AbortSignal.timeout(10000)})
 write('pages-status.txt',live.status+' '+(await live.text()).includes('Josué Albuquerque · Software')+'\\n')
} catch {write('pages-status.txt','unavailable')}
