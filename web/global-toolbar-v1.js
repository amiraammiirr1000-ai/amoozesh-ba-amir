/* Shared top navigation: search icon + three-dot section menu. */
(()=>{'use strict';
function compactBottomNav(){
 const rail=document.getElementById('appNavInner');if(!rail||rail.dataset.dnV28==='1'||rail.dataset.danarestanCompact==='1')return;
 rail.dataset.danarestanCompact='1';
 rail.innerHTML='<button type="button" data-view="home" onclick="showView(\'home\')"><span class="ico">⌂</span>خانه</button><button type="button" data-view="libraryHub" onclick="showView(\'libraryHub\')"><span class="ico">🗂️</span>پوشه‌ها</button><button type="button" data-view="teacher" onclick="showView(\'teacher\')"><span class="ico">🏫</span>کلاس‌ها</button><button type="button" data-view="profile" onclick="showView(\'profile\')"><span class="ico">👤</span>حساب</button>';
 document.querySelectorAll('.nav-arrow').forEach(b=>b.hidden=true);
 const base=window.showView;if(typeof base==='function'&&!base.__danarestanCompactNav){
  const wrapped=function(id,...args){const out=base.call(this,id,...args);let key='libraryHub';if(id==='home')key='home';else if(['teacher','onlineClassroom','groupBoard','onlineAssessments'].includes(id))key='teacher';else if(['profile','subscriptions','shop','support','about','privacy'].includes(id))key='profile';document.querySelectorAll('#appNavInner [data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===key));return out;};
  wrapped.__danarestanCompactNav=true;window.showView=wrapped;
 }
}
function init(){
 const header=document.querySelector('header.top');
 if(!header||document.getElementById('abaGlobalToolbar'))return;
 const bar=document.createElement('div');bar.id='abaGlobalToolbar';bar.className='aba-global-toolbar';
 bar.innerHTML='<div class="aba-toolbar-inner"><div class="aba-toolbar-brand"><img src="icon.svg" alt="" width="27" height="27"><b>دانارستان</b></div><div class="aba-toolbar-actions"><button id="abaSearchToggle" class="aba-toolbar-icon" type="button" aria-label="جستجو" aria-expanded="false" title="جستجو"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg></button><button id="abaOptionsToggle" class="aba-toolbar-icon" type="button" aria-label="گزینه‌ها" aria-expanded="false" title="گزینه‌ها">⋮</button></div></div><div id="abaToolbarSearchHost" class="aba-toolbar-search-host" hidden></div>';
 header.insertAdjacentElement('afterend',bar);
 compactBottomNav();
 const search=document.getElementById('globalSearch'),host=document.getElementById('abaToolbarSearchHost');
 if(search){host.append(search);search.classList.add('aba-search-panel');search.hidden=true;}
 const searchBtn=document.getElementById('abaSearchToggle'),menuBtn=document.getElementById('abaOptionsToggle');
 const treeFab=document.getElementById('abaTreeFab');
 if(treeFab){treeFab.style.display='none';treeFab.setAttribute('aria-hidden','true');treeFab.tabIndex=-1;}
 const setSearch=open=>{host.hidden=!open;if(search)search.hidden=!open;searchBtn.setAttribute('aria-expanded',String(open));if(open){document.getElementById('appSearchInput')?.focus();closeTree();}};
 const closeTree=()=>{const shade=document.getElementById('abaTreeShade');if(shade?.classList.contains('open'))shade.click();menuBtn.setAttribute('aria-expanded','false');};
 searchBtn.addEventListener('click',()=>setSearch(host.hidden));
 menuBtn.addEventListener('click',()=>{
  setSearch(false);
  const panel=document.getElementById('abaTreePanel');
  if(panel?.classList.contains('open'))closeTree();
  else if(treeFab){treeFab.click();menuBtn.setAttribute('aria-expanded','true');}
  else menuBtn.setAttribute('aria-expanded','false');
 });
 document.getElementById('abaTreeShade')?.addEventListener('click',()=>menuBtn.setAttribute('aria-expanded','false'));
 document.querySelector('#abaTreePanel .aba-tree-close')?.addEventListener('click',()=>menuBtn.setAttribute('aria-expanded','false'));
 document.getElementById('abaTreePanel')?.addEventListener('click',e=>{if(e.target.closest('[data-view]'))menuBtn.setAttribute('aria-expanded','false');});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){setSearch(false);closeTree();}
  if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement?.tagName||'')){e.preventDefault();setSearch(true);}
 });
 document.addEventListener('click',e=>{
  if(!bar.contains(e.target)&&!document.getElementById('abaTreePanel')?.contains(e.target)&&!document.getElementById('abaTreeShade')?.classList.contains('open'))setSearch(false);
 });
 const style=document.createElement('style');style.id='abaGlobalToolbarStyle';style.textContent=`
 #abaGlobalToolbar{position:sticky;top:0;z-index:10030;background:rgba(255,255,255,.97);border-bottom:1px solid #dce6ea;box-shadow:0 5px 18px #1837500b;backdrop-filter:blur(14px);padding:7px 14px;direction:rtl}
 .aba-toolbar-inner{max-width:980px;margin:auto;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px}
 .aba-toolbar-brand{display:flex;align-items:center;gap:8px;color:#183750;font-size:12px;font-weight:900}.aba-toolbar-brand img{border-radius:8px}
 .aba-toolbar-actions{display:flex;align-items:center;gap:8px}
 .aba-toolbar-icon{width:42px;height:40px;border:1px solid #e1e8ed;border-radius:13px;background:#f7fafc;color:#183750;display:grid;place-items:center;font-size:25px;font-weight:900;line-height:1}
 .aba-toolbar-icon:active{transform:scale(.96);background:#edf3f7}
 .aba-toolbar-icon svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
 .aba-toolbar-search-host{max-width:980px;margin:0 auto;padding:7px 0 9px}.aba-toolbar-search-host[hidden]{display:none!important}
 #globalSearch.aba-search-panel{display:block;margin:0;padding:12px;border:1px solid #e2eaf0;border-radius:15px;background:#f8fbfd}
 #globalSearch.aba-search-panel[hidden]{display:none!important}
 #globalSearch.aba-search-panel>label{display:block;font-size:11px;font-weight:800;margin-bottom:6px;color:#36556a}
 #globalSearch .global-search-row{display:flex;align-items:center;gap:7px}#globalSearch .global-search-row>span{display:none}
 #globalSearch #appSearchInput{min-width:0;flex:1;margin:0}#globalSearch .global-search-row .btn{white-space:nowrap;padding:8px 10px}
 #globalSearch .global-search-results{max-height:42vh;overflow:auto;margin-top:8px}
 #abaTreeFab{display:none!important}
 .nav{z-index:10000}
 .navinner:not([data-dn-v28="1"]){max-width:980px;width:100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:4px 8px;overflow:visible}
 .navinner:not([data-dn-v28="1"]) button{min-width:0!important;flex:initial!important;min-height:49px;padding:5px 3px;border-radius:12px;font-size:10px;white-space:nowrap}
 .navinner:not([data-dn-v28="1"]) button .ico{font-size:18px;line-height:1.3}
 .nav-arrow{display:none!important}
 .navinner:not([data-dn-v28="1"]) button.active{background:#edf4f7;color:#173d53}
 body[data-theme="midnight"] .navinner:not([data-dn-v28="1"]) button{background:#151f33;color:#cbd5e1}
 body[data-theme="midnight"] .navinner:not([data-dn-v28="1"]) button.active{background:#263751;color:#fff}
 body[data-theme="midnight"] #abaGlobalToolbar{background:rgba(21,31,51,.97);border-color:#34425c}
 body[data-theme="midnight"] .aba-toolbar-brand{color:#edf2ff}body[data-theme="midnight"] .aba-toolbar-icon{background:#202c42;border-color:#34425c;color:#edf2ff}
 @media(min-width:700px){#abaGlobalToolbar{padding-left:max(14px,calc((100vw - 980px)/2));padding-right:max(14px,calc((100vw - 980px)/2))}}
 `;
 document.head.append(style);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();