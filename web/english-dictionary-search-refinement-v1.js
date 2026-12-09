/* English dictionary search refinement v1: Persian normalization, accessible input and keyboard support. */
(()=>{'use strict';
const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('fa')
 .replace(/[يى]/g,'ی').replace(/ك/g,'ک')
 .replace(/[\u064B-\u065F\u0670]/g,'')
 .replace(/[\u200c\u200d]/g,' ')
 .replace(/\s+/g,' ').trim();
const original=window.searchEnglishDictionary;
if(typeof original==='function'&&!window.__abaEnglishSearchRefined){
 window.searchEnglishDictionary=q=>original(normalize(q));
 window.__abaEnglishSearchRefined=true;
}
function mount(){
 const input=document.getElementById('dictionarySearch');
 if(!input||input.dataset.refined==='1')return;
 input.dataset.refined='1';
 input.setAttribute('aria-label','جست‌وجوی واژه انگلیسی یا معنی فارسی');
 input.setAttribute('enterkeyhint','search');
 input.setAttribute('autocapitalize','off');
 input.setAttribute('spellcheck','false');
 input.addEventListener('keydown',event=>{
  if(event.key==='Escape'){input.value='';window.searchEnglishDictionary?.('');input.focus();}
  if(event.key==='Enter'){event.preventDefault();window.searchEnglishDictionary?.(input.value);input.blur();}
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.ABAEnglishSearch={normalize};
})();