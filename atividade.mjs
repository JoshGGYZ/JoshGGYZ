import { writeFileSync } from 'node:fs'
const now = new Date()
const year = now.getUTCFullYear()
const from = new Date(Date.UTC(year,0,1)).toISOString()
const res = await fetch('https://api.github.com/graphql', {
 method:'POST', headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},
 body: JSON.stringify({variables:{from,to:now.toISOString()},query:'query($from:DateTime!,$to:DateTime!){user(login:"JoshGGYZ"){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}'})
})
const json = await res.json()
if (!res.ok || json.errors) throw Error(JSON.stringify(json.errors || res.status))
const calendar = json.data.user.contributionsCollection.contributionCalendar
const weeks = calendar.weeks.map(w=>({contributionDays:w.contributionDays.filter(d=>d.date.startsWith(String(year)) && d.date<=now.toISOString().slice(0,10))}))
const days = weeks.flatMap(w=>w.contributionDays)
const counts = Array(7).fill(0)
let sum=0, active=0
for(const d of days){
 counts[d.weekday]+=d.contributionCount
 sum+=d.contributionCount
 if(d.contributionCount) active++
}
if (!days.length || sum!==calendar.totalContributions) throw Error("Calendário inconsistente")
writeFileSync('dias.json',JSON.stringify(days.map(d=>[d.date,d.contributionCount]))+'\n')
const max=Math.max(1,...days.map(d=>d.contributionCount))
const peak=Math.max(1,...counts)
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 230" font-family="Arial,sans-serif" fill="#e7f5ff"><rect width="900" height="230" rx="14" fill="#0d0c26"/>'
function label(x,y,t,size=15,color='#bcbad7'){
 svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+t+'</text>'
}
label(26,35,sum+' contribuições · '+active+' dias ativos',21,'#28f2ee')
label(576,35,'Por dia da semana',20,'#28f2ee')
const cells = weeks.flatMap((w,i)=>w.contributionDays.map(d=>({i,d})))
for(const {i,d} of cells.sort((a,b)=>(a.i-a.d.weekday)-(b.i-b.d.weekday))){
  const x=34+i*8.7+d.weekday*8.7,y=112+i*1.36-d.weekday*1.36
  const h=d.contributionCount?4+37*Math.sqrt(d.contributionCount/max):0
  const c=h?(d.contributionCount>max*.65?'#f82fdb':d.contributionCount>max*.22?'#9663ff':'#16ecea'):'#332d50'
  svg+='<g transform="translate('+x+' '+y+')"><path fill="#2782a6" d="M-8.35 0v-'+h+'l8.35 1.3v'+h+'Z"/><path fill="#633189" d="M8.35 0v-'+h+'l-8.35 1.3v'+h+'Z"/><path fill="'+c+'" d="M-8.35 -'+h+'l8.35 -1.3 8.35 1.3 -8.35 1.3Z"/></g>'
}
for(const [i,n] of counts.entries()){
 let h=n ? Math.max(2,Math.round(84*n/peak)) : 0,x=576+i*42
 svg+='<rect x="'+x+'" y="'+(158-h)+'" width="25" height="'+h+'" rx="4" fill="#16ecea"/>'
 label(x,149-h,n,13)
 label(x,180,['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][i],13)
}
const fmt=d=>d.date.split('-').reverse().join('/')
label(26,208,fmt(days[0])+' — '+fmt(days.at(-1))+'  ·  '+now.toISOString().slice(11,16)+' UTC',14)
label(576,208,'Fonte · GitHub',14)
writeFileSync('atividade.svg',svg+'</svg>\n')

const months = Array(12).fill(0)
for(const d of days) months[Number(d.date.slice(5,7))-1]+=d.contributionCount
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 212" font-family="Arial,sans-serif"><rect width="900" height="212" rx="14" fill="#0d0c26"/><defs><linearGradient id="t" x2="0" y2="1"><stop stop-color="#16ecea"/><stop offset="1" stop-color="#5943ae"/></linearGradient></defs>'
label(24,31,'Contribuições por mês · '+year,19,'#f6f4e8')
const names='Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split(' ')
for(const [i,n] of months.entries()){
 const x=31+71*i,h=n?Math.max(2,96*n/Math.max(...months)):0
 const current=i===now.getUTCMonth()
 svg+='<rect x="'+x+'" y="'+(164-h)+'" width="42" height="'+h+'" rx="5" fill="'+(current?'#ee54e2':'url(#t)')+'"/>'
 label(x,155-h,i>now.getUTCMonth()?'–':n,15,'#f6f4e8')
 label(x,190,names[i],15,current?'#ff92f1':'#bcbad7')
}
writeFileSync('meses.svg',svg+'</svg>\n')
