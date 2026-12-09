/* Danarestan navigation v2: deterministic in-app history and Android/browser back. */
(()=>{'use strict';
if(window.__ABA_NAV_V2__)return;window.__ABA_NAV_V2__=true;
const original=window.showView;if(typeof original!=='function')return;
const viewExists=id=>!!document.getElementById(id);
const getTab=()=>document.querySelector('.english-tab.active[data-etab]')?.dataset.etab||'dictionary';
let current=document.querySelector('.view.active')?.id||'home',suppress=false;
let seq=Number(history.state?.abaIndex||0);
const stateFor=(view,tab,index)=>({abaNavV2:true,abaIndex:index,view,tab});
try{history.replaceState(stateFor(current,getTab(),seq),'',location.href)}catch(_){}
function renderBackbars(){
 document.querySelectorAll('.view').forEach(v=>{
  let bar=v.querySelector(':scope > .aba-global-backbar');
  if(!bar){bar=document.createElement('div');bar.className='aba-global-backbar';v.prepend(bar)}
  bar.innerHTML='<button type="button" class="aba-global-back" data-aba-back aria-label="بازگشت به صفحه قبل"><span class="aba-back-arrow" aria-hidden="true">‹</span><span>بازگشت</span></button><span class="aba-back-context">'+(v.id==='home'?'صفحه اصلی':'بازگشت به بخش قبلی')+'</span>';
  bar.hidden=v.id==='home';
 });
}
function go(view,tab){
 if(!viewExists(view))view='home';
 current=view;suppress=true;original(view);
 if(view==='english'&&tab){const t=document.querySelector('.english-tab[data-etab="'+CSS.escape(tab)+'"]');if(t&&!t.classList.contains('active'))t.click()}
 suppress=false;renderBackbars();
}
window.showView=function(id){
 if(!viewExists(id))return original(id);
 const tab=getTab();
 if(!suppress&&id!==current){seq++;try{history.pushState(stateFor(id,tab,seq),'',location.href)}catch(_){}}
 current=id;const result=original(id);renderBackbars();return result;
};
function back(){
 const st=history.state;
 if(st?.abaNavV2&&Number(st.abaIndex)>0){history.back();return}
 if(current!=='home'){go('home','dictionary');try{history.replaceState(stateFor('home','dictionary',0),'',location.href)}catch(_){}return}
 const modal=document.querySelector('.modal.open,.amir-auth-overlay.open,[role="dialog"][aria-modal="true"]');
 if(modal){modal.classList.remove('open');return}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-aba-back],.aba-global-back');if(b){e.preventDefault();e.stopImmediatePropagation();back();return}
 const t=e.target.closest('.english-tab[data-etab]');if(!t||suppress)return;
 const target=t.dataset.etab;queueMicrotask(()=>{if(current!=='english')return;if(getTab()!==target)return;const st=history.state;if(st?.abaNavV2&&st.view==='english'&&st.tab!==target){seq++;try{history.pushState(stateFor('english',target,seq),'',location.href)}catch(_){}}});
},true);
window.addEventListener('popstate',e=>{const st=e.state;if(st?.abaNavV2&&viewExists(st.view)){seq=Number(st.abaIndex)||0;go(st.view,st.tab)}else if(current!=='home'){go('home','dictionary')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&current!=='home'){e.preventDefault();back()}});
window.ABADanarestanNavigation={back,get current(){return current}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderBackbars,{once:true});else renderBackbars();
})();