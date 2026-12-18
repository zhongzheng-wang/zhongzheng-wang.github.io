const query=document.querySelector('#query'), year=document.querySelector('#year'), list=document.querySelector('#list'), info=document.querySelector('#status');
const papers=new Map(records.map(r=>[r[4].toLowerCase(),r]));
const element=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el};
let source='saved records';
function show(){
 const words=query.value.toLowerCase().trim().split(/\s+/);
 const filtered=[...papers.values()].filter(p=>(!year.value||year.value==p[0])&&words.every(w=>p.join(' ').toLowerCase().includes(w))).sort((a,b)=>b[0]-a[0]||a[1].localeCompare(b[1]));
 info.textContent=filtered.length+' of '+papers.size+' publications · '+source;
 list.replaceChildren();
 if(!filtered.length) list.append(element('p','No matching papers. Try another keyword or year.'));
 for(const [y,title,authors,journal,doi] of filtered){
  const row=element('article',''),body=element('div',''),a=element('a',title+' ↗︎'),by=element('small','');
  row.className='entry'; a.href=doi;
  for(const name of authors.split(/(Zhongzheng Wang)/i)) by.append(name.toLowerCase()==='zhongzheng wang'?element('strong',name):name);
  body.append(a,by,element('em',journal));row.append(element('b',y),body);list.append(row);
 }
}
function refresh(){
 const old=year.value;
 year.replaceChildren(new Option('All years',''));
 for(const y of [...new Set([...papers.values()].map(r=>r[0]))].sort().reverse())year.add(new Option(y,y));
 year.value=old;show();
}
query.oninput=year.onchange=show; refresh();
async function update(){
 const res=await fetch('https://api.openalex.org/works?filter=author.id:A5026544164,from_publication_date:2026-01-01&sort=publication_date:desc&per_page=100&select=title,doi,publication_year,authorships,primary_location,type',{signal:AbortSignal.timeout(20000)});
 if(!res.ok)return;
 const {results}=await res.json();
 if(!results?.length)return;
 for(const x of results){
  const me=x.authorships.find(a=>a.author.id==='https://openalex.org/A5026544164');
  if(!me?.institutions.some(i=>i.display_name==='Queensland University of Technology')||!['article','book-chapter','review','proceedings-article'].includes(x.type)||!x.title||!x.primary_location?.source?.display_name||!/^https:\/\/doi\.org\/10\./i.test(x.doi)||papers.has(x.doi.toLowerCase()))continue;
  papers.set(x.doi.toLowerCase(),[x.publication_year,x.title,x.authorships.map(a=>a.author.display_name).join(', '),x.primary_location.source.display_name,x.doi]);
 }
 source='checked OpenAlex';refresh();
}
update().catch(()=>{ /* The saved list stays visible when OpenAlex is unavailable. */ });
