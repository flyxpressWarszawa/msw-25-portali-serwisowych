(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const form = one('#request'), selector = one('#topic'), place = one('#locality'), phone = one('#phone'), description = one('#description');
  const toggle = one('#toggle'), nav=one('#nav');
  const setMenu = state => {
    nav.classList.toggle('opened',state);
    toggle.setAttribute('aria-expanded',String(state));
    toggle.setAttribute('aria-label',state?'Zamknij menu':'Otwórz menu');
  };
  toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('opened')));
  nav.addEventListener('click',()=>setMenu(false));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')setMenu(false)});
  document.addEventListener('click',event=>{if(!event.target.closest('header'))setMenu(false)});
  all('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const target=document.getElementById(link.getAttribute('href').slice(1));
    if(target){
      event.preventDefault();
      target.scrollIntoView({block:'start'});
      if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
  }));
  const modal=one('dialog'), enlarged=one('#enlarged');
  all('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{
    const img=button.querySelector('img');
    enlarged.src=img.src; enlarged.alt=img.alt;
    one('#caption').textContent=img.alt;
    modal.showModal();
  }));
  one('#close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
  all('[data-topic]').forEach(button=>button.addEventListener('click',()=>{
    selector.value=button.dataset.topic;
    one('#response').textContent='';
  }));
  const result=one('#response');
  const getMessage=()=>{
    const title=one('h1').textContent.trim().replace(/\s+/g,' ');
    return ['Dzień dobry, piszę do MSW w sprawie usługi „'+title+'”.',
      selector.value?'Temat: '+selector.value:'',
      'Lokalizacja: '+place.value.trim(),
      phone.value.trim()?'Telefon: '+phone.value.trim():'',
      description.value.trim()].filter(Boolean).join('\n');
  };
  function check(){
    const num=phone.value.replace(/[^0-9]/g,'');
    phone.setCustomValidity(phone.value.trim()&&(!/^\+?[\d ()-]+$/.test(phone.value.trim())||num.length<9||num.length>15)?'Wpisz od 9 do 15 cyfr numeru telefonu lub zostaw pole puste.':'');
    place.setCustomValidity(place.value.trim().length<2?'Wpisz miejscowość lub dzielnicę.':'');
    description.setCustomValidity(description.value.trim().length<5?'Opisz sprawę w kilku słowach.':'');
    return form.reportValidity();
  }
  form.addEventListener('input',event=>{
    event.target.setCustomValidity('');
    result.textContent='';
    one('#fallback').hidden=true;
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!check())return;
    const url='https://wa.me/48570933114?text='+encodeURIComponent(getMessage());
    result.textContent='Potwierdź wysłanie w WhatsApp. Zdjęcia możesz dodać w rozmowie.';
    one('#fallback').href=url;
    one('#fallback').hidden=false;
    window.open(url,'_blank','noopener,noreferrer');
  });
  one('#copy').addEventListener('click',async()=>{
    if(!check())return;
    const message=getMessage();
    try{
      await navigator.clipboard.writeText(message);
      result.textContent='Skopiowano treść. Wklej ją w wiadomości do MSW.';
    }catch(error){
      const tmp=one('#manual');
      tmp.value=message;tmp.hidden=false;tmp.select();
      let done=false;
      try{done=document.execCommand('copy')}catch(e){}
      tmp.hidden=done;
      result.textContent=done?'Skopiowano treść. Wklej ją w wiadomości do MSW.':'Skopiuj zaznaczoną treść i wklej ją w wiadomości do MSW.';
    }
  });
  form.addEventListener('input',()=>{one('#manual').hidden=true});
})();
