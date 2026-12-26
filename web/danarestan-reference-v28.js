/* Danarestan v28 — reference-led illustrated home and consistent internal navigation */
(()=>{'use strict';
const folders=[
{id:'classes',icon:'🏫',title:'کلاس‌ها',sub:'مدیریت کلاس و دانش‌آموزان',tone:'blue',art:'folder-classroom.svg',items:[['👩‍🏫','مدیریت کلاس‌ها','ساخت، ویرایش و پیگیری کلاس‌ها','teacher'],['👥','دانش‌آموزان','فهرست و اطلاعات دانش‌آموزان','teacher'],['🗓️','برنامه‌ریزی کلاس','برنامه و فعالیت‌های آموزشی','teacher'],['🎥','برگزاری کلاس آنلاین','ساخت کلاس و ورود به جلسه','onlineClassroom'],['🏅','گروه‌ها و امتیازها','پیگیری پیشرفت و امتیاز گروهی','groupBoard']]},
{id:'english',icon:'🎧',title:'آموزش زبان انگلیسی',sub:'درس، واژگان و تمرین‌ها',tone:'green',art:'folder-english.svg',items:[['🔤','دوره‌های زبان','درس‌ها و مسیرهای آموزشی','english'],['📖','تمرین واژگان','یادگیری و مرور واژه‌ها','english'],['🎧','استودیو تلفظ','شنیدن و تمرین تلفظ','englishAudio'],['📚','کتابخانه زبان','کتاب‌ها و فایل‌های آموزشی','englishFiles']]},
{id:'dictionary',icon:'📘',title:'دیکشنری و مترجم',sub:'فارسی ↔ انگلیسی، تلفظ و معنی',tone:'gold',art:'folder-dictionary.svg',items:[['🔎','جست‌وجوی واژه','معنی، تلفظ و مثال','dictionary'],['⭐','واژه‌های نشان‌شده','مرور واژه‌های ذخیره‌شده','dictionary'],['🗣️','تلفظ واژه','شنیدن تلفظ انگلیسی','dictionary']]},
{id:'tests',icon:'📝',title:'آزمون‌ها و تمرین‌ها',sub:'آزمون آنلاین و تمرین‌های متنوع',tone:'purple',art:'folder-tests.svg',items:[['🧠','آزمون و خودسنجی','سنجش و مرور یادگیری','quiz'],['📝','کاربرگ‌ساز','ساخت و چاپ تمرین','worksheets'],['🖥️','آزمون آنلاین','ارزیابی کلاسی','onlineAssessments'],['🎮','بازی‌های آموزشی','تمرین در قالب بازی','games']]},
{id:'tools',icon:'🧩',title:'ابزارهای آموزشی',sub:'فلش‌کارت، جدول، محاسبه و وایت‌برد',tone:'cyan',art:'folder-tools.svg',items:[['✍️','وایت‌برد آموزشی','حل تمرین با قلم و لمس','whiteboard'],['🧠','دفتر حافظه','نکته‌ها و اشتباهات پرتکرار','memory'],['🧮','ابزارهای محاسبه','ابزارهای کمک‌آموزشی','tools'],['✨','معلم هوشمند','پرسش و پاسخ آموزشی','tutor']]},
{id:'resources',icon:'📚',title:'منابع و مطالب تکمیلی',sub:'کتاب‌ها، فیلم‌ها و فایل‌های آموزشی',tone:'lime',art:'folder-resources.svg',items:[['📚','کتابخانه آموزشی','منابع و کتاب‌های درسی','library'],['🎬','فیلم‌های آموزشی','ویدئوهای یادگیری','video'],['📄','فایل‌های من','فایل‌های آموزشی شخصی','englishFiles'],['🎧','فایل‌های صوتی','منابع شنیداری','englishAudio']]}
];
const viewNames={onlineAssessments:['آزمون آنلاین','🖥️'],groupBoard:['گروه‌ها و امتیازها','🏅'],teacher:['کلاس‌ها و مدیریت دانش‌آموزان','🏫'],onlineClassroom:['کلاس آنلاین','🎥'],english:['آموزش زبان انگلیسی','🇬🇧'],dictionary:['دیکشنری و مترجم','📘'],worksheets:['کاربرگ‌ساز و تمرین‌ها','📝'],whiteboard:['وایت‌برد آموزشی','✍️'],memory:['دفتر حافظه','🧠'],tools:['ابزارهای آموزشی','🧩'],tutor:['معلم هوشمند','✨'],video:['ویدئوهای آموزشی','🎬'],shop:['اشتراک دانارستان','⭐'],profile:['حساب کاربری و تنظیمات','👤'],support:['پشتیبانی و ارتباط با ما','🎧'],about:['درباره دانارستان','📖'],privacy:['حریم خصوصی','🔒'],lesson:['درس و آزمون','📘'],quiz:['آزمون‌ها','📝'],library:['کتابخانه منابع','📚']};
function go(id){
 if(id==='dictionary'){showView('english');document.querySelector('[data-etab="dictionary"]')?.click();return}
 if(id==='library'){showView('library');return}
 if(id==='games'){showView('tools');if(typeof window.openGameLab==='function')window.openGameLab();return}
 if(id==='quiz'){showView('lesson');return}
 if(id==='onlineAssessments'){showView('onlineAssessments');return}
 if(id==='englishFiles'||id==='englishAudio'){if(typeof window.routeLibraryAction==='function'){window.routeLibraryAction(id);return}showView('english');document.querySelector('[data-etab="library"]')?.click();return}
 if(id==='gradeFolderView'){showView('gradeFolderView');return}
 if(id==='groupBoard'&&typeof window.openGroupProgressBoard==='function'){window.openGroupProgressBoard();return}
 showView(id);
}
function renderHome(){
 const home=document.getElementById('home');if(!home)return;if(home.dataset.homeV28==='1'&&home.querySelector('.dn-folder-stack'))return;
 home.innerHTML='<div class="dn-home"><section class="dn-scene"><img class="dn-scene-art" src="./assets/illustrations/hero-library-gold.svg" alt="" fetchpriority="high"><div class="dn-scene-copy"><h1>با <span>دانارستان</span>،</h1><p>آینده‌ای روشن‌تر بسازید...</p></div></section><section class="dn-account-strip"><button class="dn-account-main" type="button" data-dn-go="profile"><span>👤</span><b>حساب کاربری</b><i>‹</i></button><div class="dn-info-tile"><span>🌟</span><small>پلن شما</small><b id="dnPlan">—</b></div><div class="dn-info-tile"><span>📅</span><small>مدت اشتراک</small><b id="dnDuration">—</b></div><div class="dn-info-tile"><span>🏆</span><small>امتیاز شما</small><b id="dnPoints">۰</b></div></section><section class="dn-folder-stack" aria-label="دسته‌بندی امکانات">'+folders.map(f=>'<details class="dn-folder dn-'+f.tone+'" data-dn-folder="'+f.id+'"><summary><span class="dn-folder-art"><img src="./assets/illustrations/'+f.art+'" alt="" loading="lazy"></span><span class="dn-folder-text"><b>'+f.title+'</b><small>'+f.sub+'</small></span><span class="dn-chevron">⌄</span></summary><div class="dn-folder-items">'+f.items.map(it=>'<button class="dn-folder-item" type="button" data-dn-action="'+it[3]+'"><span class="dn-item-icon">'+it[0]+'</span><span><b>'+it[1]+'</b><small>'+it[2]+'</small></span><i>‹</i></button>').join('')+'</div></details>').join('')+'</section></div>';
 home.dataset.homeV28='1';home.dataset.homeV27='1';
 const p=document.getElementById('statPoints');if(p)document.getElementById('dnPoints').textContent=p.textContent.trim()||'۰';
 const plan=document.querySelector('#profile .subscription-plan-name,#profile [data-subscription-plan],#shop .current-plan-name');if(plan)document.getElementById('dnPlan').textContent=plan.textContent.trim();
 const days=document.querySelector('#profile .subscription-days,#profile [data-subscription-days],#shop .remaining-days');if(days)document.getElementById('dnDuration').textContent=days.textContent.trim();
 home.addEventListener('toggle',e=>{const d=e.target.closest('.dn-folder');if(!d||!d.open)return;home.querySelectorAll('.dn-folder').forEach(x=>{if(x!==d)x.open=false})},true);
 home.addEventListener('click',e=>{const menu=e.target.closest('[data-dn-menu]');if(menu){document.getElementById('abaTreeFab')?.click();return}const action=e.target.closest('[data-dn-action]');if(action){go(action.dataset.dnAction);return}const b=e.target.closest('[data-dn-go]');if(b)go(b.dataset.dnGo)});
}
function ensureReferenceHome(){const home=document.getElementById('home');if(home&&!home.querySelector('.dn-folder-stack')){home.dataset.homeV28='';renderHome()}}
function decorateViews(){
 document.querySelectorAll('main.content>.view').forEach(v=>{
  if(v.id==='home'||v.dataset.dnDecorated==='1')return;
  let head=v.querySelector(':scope > .section-head');
  if(!head){
   if(v.querySelector(':scope > .english-hero')){v.dataset.dnDecorated='1';return;}
   const meta=viewNames[v.id];if(!meta)return;
   head=document.createElement('div');head.className='section-head';head.innerHTML='<h2>'+meta[0]+'</h2>';v.insertBefore(head,v.firstChild);
  }
  head.classList.add('dn-section-head');const h=head.querySelector('h2');if(h&&!head.querySelector('.dn-page-mark')){const mark=document.createElement('span');mark.className='dn-page-mark';mark.textContent=(viewNames[v.id]||['فضای دانارستان','✨'])[1];head.prepend(mark)}
  v.dataset.dnDecorated='1';
 });
}
function makeNotifications(){
 if(document.getElementById('dnNotifications'))return;
 const main=document.querySelector('main.content');if(!main)return;
 const v=document.createElement('section');v.id='dnNotifications';v.className='view';
 v.innerHTML='<div class="section-head dn-section-head"><span class="dn-page-mark">🔔</span><h2>اطلاعیه‌ها</h2><button class="btn light" type="button" onclick="showView(\'home\')">بازگشت</button></div><div class="dn-empty-notice"><span>🔔</span><h3>مرکز اطلاعیه‌های دانارستان</h3><p>اطلاعیه‌های مربوط به کلاس‌ها، حساب کاربری و به‌روزرسانی‌ها در این بخش نمایش داده می‌شوند.</p><button class="btn" type="button" onclick="showView(\'support\')">ارتباط با پشتیبانی</button></div>';
 main.append(v);
}
function setBottomNav(){
 const nav=document.getElementById('appNavInner');if(!nav||nav.dataset.dnV28==='1')return;
 nav.innerHTML='<button type="button" data-dn-tab="profile" onclick="showView(\'profile\')"><span class="ico">⚙️</span>تنظیمات</button><button type="button" data-dn-tab="teacher" onclick="showView(\'teacher\')"><span class="ico">📊</span>گزارش‌ها</button><button type="button" data-dn-tab="home" class="active" onclick="showView(\'home\')"><span class="ico">⌂</span>خانه</button><button type="button" data-dn-tab="dnNotifications" onclick="showView(\'dnNotifications\')"><span class="ico">🔔</span>اطلاعیه‌ها</button><button type="button" data-dn-tab="support" onclick="showView(\'support\')"><span class="ico">🎧</span>پشتیبانی</button>';
 nav.dataset.dnV28='1';
 const original=window.showView;if(typeof original==='function'&&!original.__dnV28){const wrapped=function(id,...args){const out=original.call(this,id,...args);const key=id==='dnNotifications'?'dnNotifications':(['profile','shop'].includes(id)?'profile':(['teacher','onlineClassroom','groupBoard'].includes(id)?'teacher':(['support','about','privacy'].includes(id)?'support':'home')));document.querySelectorAll('#appNavInner [data-dn-tab]').forEach(b=>b.classList.toggle('active',b.dataset.dnTab===key));return out};wrapped.__dnV28=true;window.showView=wrapped}
}
function watchDynamicViews(){
 const root=document.querySelector('main.content');if(!root||root.dataset.dnViewObserver==='1')return;
 root.dataset.dnViewObserver='1';let queued=false;
 const observer=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;ensureReferenceHome();decorateViews()})});
 observer.observe(root,{childList:true,subtree:true});
}
function init(){renderHome();makeNotifications();decorateViews();setBottomNav();watchDynamicViews();
 const base=window.showView;if(typeof base==='function'&&!base.__dnHomeV28){const wrapped=function(id,...args){const out=base.call(this,id,...args);if(id==='home')ensureReferenceHome();decorateViews();return out};wrapped.__dnHomeV28=true;window.showView=wrapped}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();