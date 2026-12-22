import { writeFileSync } from 'node:fs'
const res = await fetch('https://api.github.com/graphql', {
 method:'POST', headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},
 body: JSON.stringify({query:'{user(login:"JoshGGYZ"){contributionsCollection{contributionCalendar{weeks{contributionDays{date weekday contributionCount}}}}}}'})
})
const json = await res.json()
if (!res.ok || json.errors) throw Error(JSON.stringify(json.errors || res.status))
const weeks = json.data.user.contributionsCollection.contributionCalendar.weeks.slice(-26)
const days = weeks.flatMap(w=>w.contributionDays)
const counts = Array(7).fill(0)
let sum=0, active=0
for(const d of days){
 counts[d.weekday]+=d.contributionCount
 sum+=d.contributionCount
 if(d.contributionCount) active++
}
const max=Math.max(1,...days.map(d=>d.contributionCount))
const peak=Math.max(1,...counts)
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 230" font-family="Arial,sans-serif" fill="#e7f5ff"><rect width="900" height="230" rx="14" fill="#081925"/>'
function label(x,y,t,size=15,color='#a3bdce'){
 svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+t+'</text>'
}
label(26,35,sum+' contribuições · '+active+' dias ativos',21,'#68f5c5')
label(576,35,'Por dia da semana',20,'#68f5c5')
for(const [i,w] of weeks.entries()){
 for(const d of [...w.contributionDays].reverse()){
  const x=95+i*15+d.weekday*12,y=142+i*1.35-d.weekday*8
  const h=d.contributionCount?4+37*Math.sqrt(d.contributionCount/max):0
  const c=h?'#62efb1':'#254557'
  svg+='<g transform="translate('+x+' '+y+')"><path fill="#148976" d="M-12 0v-'+h+'l12 6v'+h+'Z"/><path fill="#09605c" d="M12 0v-'+h+'l-12 6v'+h+'Z"/><path fill="'+c+'" d="M-12 -'+h+'l12 -6 12 6 -12 6Z"/></g>'
 }
}
for(const [i,n] of counts.entries()){
 let h=Math.round(84*n/peak),x=576+i*42
 svg+='<rect x="'+x+'" y="'+(158-h)+'" width="25" height="'+h+'" rx="4" fill="#48dfad"/>'
 label(x,149-h,n,13)
 label(x,180,['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][i],13)
}
const fmt=d=>d.date.split('-').reverse().join('/')
label(26,208,fmt(days[0])+' — '+fmt(days.at(-1)),14)
label(576,208,'Fonte · GitHub',14)
writeFileSync('atividade.svg',svg+'</svg>\n')
