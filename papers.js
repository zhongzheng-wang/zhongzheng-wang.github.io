const list = document.querySelector('#list');
const papers = new Map(records.map(r => [r[4].toLowerCase(), r]));
function element(tag, text='') {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function refresh() {
  const sorted = [...papers.values()].sort((a,b) => b[0]-a[0] || a[1].localeCompare(b[1]));
  const fragment = document.createDocumentFragment();
  let lastYear, group;
  for (const [year,title,authors,journal,doi] of sorted) {
    if (year !== lastYear) {
      const section = element('section');
      section.className = 'year';
      group = element('div');
      section.append(element('h2', year), group);
      fragment.append(section);
      lastYear = year;
    }
    const article = element('article'), link = element('a',title), by = element('div');
    link.href = doi;
    for (const name of authors.split(/(Zhongzheng Wang)/i)) {
      by.append(name.toLowerCase()==='zhongzheng wang' ? element('strong',name) : name);
    }
    article.append(link,by,element('cite',journal));
    group.append(article);
  }
  list.replaceChildren(fragment);
}
refresh();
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
 refresh();
}
update().catch(()=>{ /* The saved list stays visible when OpenAlex is unavailable. */ });

