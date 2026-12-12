(()=>{
'use strict';
const id=s=>document.getElementById(s),qs=s=>document.querySelector(s);
const el=(tag,txt,cls)=>{let n=document.createElement(tag);n.textContent=txt||'';if(cls)n.className=cls;return n};
const button=(txt,fn,cls)=>{let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};
const anchor=(txt,href,cls)=>{let a=el('a',txt,cls);a.href=href;return a};
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9]+/g,' ').trim();
const catalogue=window.mswCatalog;
if(!catalogue)return;
const rows=new Map(catalogue.map(r=>[r[0],r])),tasks=new Map();
for(const [url,name,dept,services] of catalogue)services.forEach((s,i)=>tasks.set(url.slice(7,-1)+'.'+i,s));
const term=id('needle'),dept=id('family');
if(term&&window.mswCases){
 const groups=['cieknie kapie przecieka wyciek nieszczelnosc','halasuje glosno stuka terkocze','auto samochod samochodu auta','brak zanika zanik','startuje wlacza uruchamia rusza','wyrwany oderwal urwal','gubi traci','nagrzewa grzeje dogrzewa','furtka furtki furtce','drzwi drzwiach','zlew zlewu zlewem zlewozmywaka','klimatyzacja klimatyzator klima','pralka pralki pralce','pradu zasilania napiecia','bramy brama bramie','zmywarka zmywarki zmywarce','lodowka lodowki lodowce','zamek zamka zamku'];
 const synonyms=new Map();for(let g of groups){const a=g.split(' ');a.forEach(k=>synonyms.set(k,a))}
 const aliases={'beben pralki sie nie obraca':'pralka nie wiruje pralka nie kreci wirowanie','w zmywarce stoi woda':'zmywarka nie wypompowuje wody odplyw zapchany','klimatyzator kapie do pokoju':'z klimatyzacji leci woda wyciek','furtka opadla na zawiasie':'spawanie opadnietej furtki urwany zawias','cieknie kran w kuchni':'kapiacy kran zlewozmywak','rozrusznik tylko klika':'auto nie odpala rozruch samochodu','pralka nie wypompowuje wody':'pralka nie odprowadza wody zapchany odplyw','brama nie chce sie zamknac':'brama nie zamyka sie'};
 const data=window.mswCases.map(([url,title,part,d],order)=>{const [,label,group,,models]=rows.get(d);return {url,title,group,label,order,main:clean(title),text:clean([title,part,label,aliases[clean(title)]||"",...models].join(' '))}});
 const featured=['furtka-opadla','cieknie-kran','pralka-nie-wypompowuje','brama-nie-reaguje','klimatyzator-kapie','rozrusznik-tylko'];
 const picks=featured.map(x=>data.find(r=>r.url.includes('/'+x))).filter(Boolean);
 let count=6,all=false,found=[];
 function render(){
   const initial=!all&&!term.value.trim()&&!dept.value, box=id('examples');
   box.replaceChildren();id('trouble').hidden=!found.length;
   id('howmany').textContent=initial?'Przykładowe zgłoszenia':'Pasujące przykłady · '+found.length;
   id('allcases').hidden=!!term.value.trim()||!!dept.value;
   id('allcases').textContent=all?'Zwiń listę':'Zobacz wszystkie ('+data.length+')';
   found.slice(0,count).forEach(r=>{const a=anchor('',r.url);a.append(el('small',r.label),el('strong',r.title),el('span','→'));box.append(a)});
   id('nextcase').hidden=count>=found.length;
   id('resultCount').hidden=found.length>0&&id('results').childElementCount===0;
 }
 function filter(){
  const q=clean(term.value), words=q.split(' ').filter(x=>x&&!['sie','na','w','od','do','pod','przy','z','po','mi','jest'].includes(x));
  count=all?18:6;
  if(!q&&!dept.value&&!all){found=picks;render();return}
  found=[];
  for(const r of data){
   if(dept.value&&r.group!==dept.value)continue;
   let score=q&&r.main.includes(q)?50:q&&r.text.includes(q)?30:0,ok=true;
   for(const w of words){
    if(r.main.includes(w)){score+=6;continue}
    if(r.text.includes(w)){score+=3;continue}
    if(synonyms.get(w)?.some(t=>r.text.includes(t))){score++;continue}
    if(w.length>5&&r.text.includes(w.slice(0,-2)))continue;
    ok=false;break;
   }
   if(ok)found.push({...r,score})
  }
  found.sort((a,b)=>b.score-a.score||a.order-b.order);render()
 }
 const reset=()=>{all=false;filter()};
 term.addEventListener('input',reset);dept.addEventListener('change',reset);
 document.querySelectorAll('[data-find]').forEach(n=>n.addEventListener('click',reset));
 id('allcases').onclick=()=>{all=!all;filter()};id('nextcase').onclick=()=>{count+=18;render()};
 filter();
}
const key='msw-portal-wybor-v1', form='https://msw-zgloszenia-klientow.mobilny-serwis.chatgpt.site/';
let list=[],persistent=true;
function read(){try{const input=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(input))list=Array.from(new Set(input.filter(x=>tasks.has(x)))).slice(0,6)}catch{persistent=false}}
read();
const box=el('dialog','','basket');box.setAttribute('aria-labelledby','basketTitle');
const heading=el('h2','Moje zgłoszenie');heading.id='basketTitle';
const open=button('',()=>{paint();box.showModal()},'openList');
qs('header nav').append(open);
const items=el('ol'),actions=el('div','','actions'),msg=el('p'),meta=el('p'),tools=el('div','','flex');
const info=el('div','','toast');info.setAttribute('role','status');
const send=anchor('Formularz ze zdjęciami ↗',form,'btn'),wa=anchor('WhatsApp ↗','https://wa.me/48570933114','btn secondary');
for(const a of [send,wa]){a.target='_blank';a.rel='noopener'}
const showText=el('textarea');showText.readOnly=true;showText.hidden=true;showText.setAttribute('aria-label','Wybrane prace');showText.rows=6;
const copy=async(s,area,status)=>{try{await navigator.clipboard.writeText(s);status.textContent='Skopiowano.'}catch{area.hidden=false;area.focus();area.select();status.textContent='Skopiuj zaznaczony tekst.'}};
const close=button('Wróć do wyboru',()=>box.close(),'secondary');
const listStatus=el('p');listStatus.setAttribute('role','status');
actions.append(send,wa);tools.append(button('Kopiuj listę',()=>copy(showText.value,showText,listStatus),'lite'),button('Wyczyść listę',()=>{list=[];save()},'lite'));
box.append(close,heading,msg,items,actions,tools,showText,listStatus,meta);document.body.append(box,info);
let timer;
function flash(s){clearTimeout(timer);info.replaceChildren(el('span',s),button('Zobacz listę',()=>{info.hidden=true;open.click()},'secondary'));info.hidden=false;timer=setTimeout(()=>info.hidden=true,3200)}
info.hidden=true;
function paint(){
 open.textContent='Lista prac · '+list.length;
 document.querySelectorAll('[data-add]').forEach(b=>{
  const code=b.dataset.add;if(!tasks.has(code))return;
  const on=list.includes(code);b.hidden=false;b.setAttribute('aria-pressed',String(on));b.textContent=b.classList.contains('compact')?(on?'✓':'+'):(on?'✓ Na liście · usuń':'+ Dodaj do listy');
  b.title=(on?'Usuń z listy – ':'Dodaj do listy – ')+tasks.get(code);b.setAttribute('aria-label',b.title)
 });
 items.replaceChildren();listStatus.textContent='';showText.hidden=true;
 msg.textContent=list.length?'Pierwsza usługa określa branżę zgłoszenia. Pozostałe prace trafią do opisu. Sprawdź treść przed wysłaniem.':'Dodaj do sześciu prac przyciskiem + przy wybranej usłudze. Możesz łączyć różne branże.';
 meta.textContent=persistent?'Lista jest dostępna w tej karcie przeglądarki. Kontakt i zdjęcia dodasz w formularzu.':'Przeglądarka blokuje zapis. Skopiuj listę przed zmianą strony.';
 list.forEach((v,i)=>{
  const li=el('li'),bar=el('div','','flex');li.append(el('small',i?'DODATKOWA PRACA':'GŁÓWNA USŁUGA'),el('strong',tasks.get(v)));
  if(i)bar.append(button('Ustaw jako główną',()=>{list.splice(i,1);list.unshift(v);save()},'lite'));
  bar.append(button('Usuń',()=>{list.splice(i,1);save()},'lite'));li.append(bar);items.append(li)
 });
 actions.hidden=tools.hidden=!list.length;showText.value=list.map((x,i)=>(i+1)+'. '+tasks.get(x)).join('\n');
 send.href=form+'#msw-v1-'+list.join('+');
 wa.href='https://wa.me/48570933114?text='+encodeURIComponent('Proszę o wycenę prac\n'+showText.value)
}
function save(){try{sessionStorage.setItem(key,JSON.stringify(list))}catch{persistent=false}paint()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add]');if(!b)return;
 const code=b.dataset.add;if(!tasks.has(code))return;
 const ix=list.indexOf(code);if(ix>=0){list.splice(ix,1);flash('Usunięto z listy')}else if(list.length<6){list.push(code);flash('Dodano do listy · '+list.length+'/6')}else{flash('Limit 6 prac. Usuń jedną z listy.');return}save()
});
function attach(root){
 for(const a of root.querySelectorAll('a.task')){
  if(a.parentElement.classList.contains('taskline'))continue;
  const u=new URL(a.href),slug=u.pathname.match(/\/uslugi-([a-z0-9-]+)\/$/);if(!slug)continue;
  const code=slug[1]+'.'+u.searchParams.get('praca');if(!tasks.has(code))continue;
  const row=el('div','','taskline'),btn=el('button','+','compact');btn.type='button';btn.dataset.add=code;
  a.replaceWith(row);row.append(a,btn)
 }
 paint()
}
if(id('results')){attach(id('results'));new MutationObserver(()=>attach(id('results'))).observe(id('results'),{childList:true})}
else if(id('scope'))attach(id('scope'));else paint();
if(id('caseCopy')){id('caseCopy').hidden=false;id('caseCopy').onclick=()=>copy(id('caseNote').value,id('caseNote'),id('caseInfo'))}
window.addEventListener('pageshow',()=>{read();paint()})
})();
