(()=>{
'use strict';
const id=s=>document.getElementById(s);
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9]+/g,' ').trim();
const make=(tag,cls,label,href)=>{const a=document.createElement(tag);if(cls)a.className=cls;a.textContent=label;if(href)a.href=href;return a};
const term=id('needle'),group=id('family');
if(term){
 const rows=window.mswCatalog;
 const mapped=rows.map(([url,label,dept,tasks,models])=>({url,label,dept,tasks,models,base:clean(label+' '+dept+' '+models.join(' ')),keys:tasks.map(clean)}));
 let shown=9, found=[];
 const render=()=>{
   id('results').replaceChildren();
   found.slice(0,shown).forEach(({r,matches})=>{
     const card=make('article','kind',''),heading=make('h3','','');
     heading.append(make('a','',r.label,r.url));
     card.append(make('div','tag',r.dept),heading);
     if(r.models.length)card.append(make('p','models',r.models.join(' · ')));
     for(const i of matches.slice(0,3))card.append(make('a','task',r.tasks[i],r.url+'?praca='+i+'#ticket'));
     card.append(make('a','more','Zobacz zakres prac ('+r.tasks.length+') →',r.url));
     id('results').append(card)
   });
   id('more').hidden=shown>=found.length;
   id('resultCount').textContent=found.length?'Branże: '+found.length+'  ·  Pasujące usługi: '+found.reduce((s,x)=>s+x.matches.length,0):'Brak dopasowania w branżach. Sprawdź też katalog urządzeń lub wpisz krótszą nazwę.';
 };
 function filter(){
   shown=9;found=[];
   const keys=clean(term.value).split(' ').filter(Boolean);
   for(const r of mapped){
     if(group.value&&group.value!==r.dept)continue;
     let matches=r.keys.map((_,i)=>i).filter(i=>keys.every(word=>r.keys[i].includes(word)||r.base.includes(word)));
     matches.sort((a,b)=>keys.filter(k=>r.keys[b].includes(k)).length-keys.filter(k=>r.keys[a].includes(k)).length);
     if(matches.length)found.push({r,matches,rank:keys.filter(k=>clean(r.label).includes(k)).length*5+keys.filter(k=>r.keys[matches[0]].includes(k)).length});
   }
   found.sort((a,b)=>b.rank-a.rank);render()
 }
 term.oninput=filter;group.onchange=filter;id('more').onclick=()=>{shown+=12;render()};
 document.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{term.value=b.dataset.find;group.value='';filter();term.focus()});filter();
}
if(id('task')){
 const task=id('task'), mdl=id('model'),summary=id('summary');
 const transfer=document.querySelector('#brief a.btn');
 const trade=location.pathname.match(/\/uslugi-([a-z0-9-]+)\/$/);
 const current=Number(new URL(location.href).searchParams.get('praca'));
 if(Number.isInteger(current)&&current>=0&&current<task.options.length)task.selectedIndex=current;
 function update(){
   id('picked').textContent=task.value;
   if(transfer&&trade){
     transfer.hash='msw-v1-'+trade[1]+'.'+task.selectedIndex;
     transfer.textContent='Otwórz formularz z wybraną usługą ↗';
     transfer.title='Przenosimy tylko nazwę usługi. Skopiuj opis i dodaj zdjęcia w formularzu MSW.';
   }
   summary.value=[task.value,mdl.value.trim()&&'Model: '+mdl.value.trim(),id('city').value.trim(),id('detail').value.trim(),id('time').value.trim()&&'Termin: '+id('time').value.trim(),location.origin+location.pathname].filter(Boolean).join('\n');
   id('notice').textContent=''
 }
 task.onchange=()=>{const u=new URL(location.href);u.searchParams.set('praca',task.selectedIndex);history.replaceState(null,'',u);update()};
 id('brief').oninput=update;update();
 id('brief').onsubmit=e=>{e.preventDefault();update();location.href='https://wa.me/48570933114?text='+encodeURIComponent(summary.value)};
 id('copy').onclick=async()=>{update();try{await navigator.clipboard.writeText(summary.value);id('notice').textContent='Opis skopiowany. Pierwszy wiersz to dokładna nazwa usługi.'}catch{summary.focus();summary.select();id('notice').textContent='Skopiuj zaznaczony opis.'}};
}
})();
