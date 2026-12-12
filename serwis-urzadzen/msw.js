const $=q=>document.querySelector(q), form=$('form'), search=$('#query');
if(search){
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l');
 function filter(){let n=0;const phrase=clean(search.value).trim().split(/\s+/);for(const a of document.querySelectorAll('.card')){const t=clean(a.textContent+' '+a.dataset.q);a.hidden=!!(($('#category').value&&$('#category').value!==a.dataset.cat)||!phrase.every(w=>t.includes(w)));if(!a.hidden)n++}$('#count').textContent=n?'Liczba wyników: '+n:'Brak wyników. Spróbuj krótszej nazwy lub wybierz wszystkie branże.'}
 search.oninput=filter;$('#category').onchange=filter;$('#reset').onclick=()=>{search.value='';$('#category').value='';filter();search.focus()};filter()
}
if(form){
 const topic=$('#issue'), extra=$('#detail'), city=$('#city'), model=$('#model'), out=$('#out');
 function message(){return ['Dzień dobry, proszę o kontakt w sprawie usługi „'+form.dataset.title+'”.',city.value.trim()&&'Miejscowość: '+city.value.trim(),model.value.trim()&&'Sprzęt: '+model.value.trim(),topic.value,extra.value.trim(),'Adres strony: '+location.origin+location.pathname].filter(Boolean).join('\n')}
 const refresh=()=>{out.value=message()};
 form.oninput=refresh;refresh();
 document.querySelectorAll('[data-pick]').forEach(a=>a.onclick=()=>{topic.selectedIndex=+a.dataset.pick;refresh()});
 form.onsubmit=e=>{e.preventDefault();location.href='https://wa.me/48570933114?text='+encodeURIComponent(message())};
 $('#copy').onclick=async()=>{refresh();try{await navigator.clipboard.writeText(out.value);$('#notice').textContent='Opis skopiowany. Wklej go w formularzu MSW.'}catch{out.focus();out.select();$('#notice').textContent='Zaznaczyliśmy tekst. Skopiuj go ręcznie.'}}
}