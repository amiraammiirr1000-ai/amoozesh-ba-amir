/* Danarestan home v27: scene-led welcome + one-click folders with dedicated destination pages */
(()=>{'use strict';
const groups=[
{id:'classes',icon:'🏫',title:'کلاس‌ها و مدیریت آموزشی',desc:'کلاس، دانش‌آموز، برنامه‌ریزی و جلسه آنلاین',tint:'#e8f2fa',items:[
['👩‍🏫','مدیریت کلاس‌ها','ساخت و پیگیری کلاس‌ها','teacher'],['👥','دانش‌آموزان','فهرست و اطلاعات دانش‌آموزان','teacher'],['🗓️','برنامه‌ریزی کلاس','برنامه و پیگیری فعالیت‌های کلاسی','teacher'],['🎥','برگزاری کلاس آنلاین','ساخت کلاس و ورود به جلسه','onlineClassroom'],['🏅','امتیازها و پیشرفت گروهی','ثبت امتیاز و گزارش گروه‌ها','groupBoard']]},
{id:'learning',icon:'📚',title:'آموزش و کتاب‌های درسی',desc:'پایه‌ها، درس‌ها، زبان انگلیسی و دیکشنری',tint:'#e8f4eb',items:[
['📘','پایه‌ها و درس‌ها','مسیر آموزشی پایه اول تا ششم','gradeFolderView'],['🔤','آموزش زبان انگلیسی','دوره‌ها، واژگان و تمرین','english'],['📖','دیکشنری و مترجم','معنی، تلفظ و جست‌وجوی واژه','dictionary'],['🧑‍🏫','معلم هوشمند','پرسش و پاسخ آموزشی','tutor']]},
{id:'assessment',icon:'🎯',title:'آزمون‌ها و تمرین‌ها',desc:'سنجش یادگیری، کاربرگ و بازی آموزشی',tint:'#fff1df',items:[
['📝','کاربرگ‌ساز','ساخت و چاپ تمرین و برگه آزمون','worksheets'],['🧠','آزمون و خودسنجی','تمرین و ارزیابی یادگیری','quiz'],['🖥️','آزمون آنلاین کلاسی','ساخت و شرکت در آزمون آنلاین','onlineAssessments'],['🎮','بازی‌های آموزشی','بازیگاه و چالش‌های یادگیری','games']]},
{id:'library',icon:'🗂️',title:'کتابخانه و منابع',desc:'PDF، فایل‌های صوتی و ویدئوهای آموزشی',tint:'#f1eafa',items:[
['📚','کتابخانه PDF','منابع و کتاب‌های آموزشی','library'],['📄','فایل‌های شخصی','فایل‌های ذخیره‌شده در دستگاه','englishFiles'],['🎧','فایل‌های صوتی','منابع شنیداری و تمرین تلفظ','englishAudio'],['🎬','ویدئوهای آموزشی','کتابخانه ویدئوها','video']]},
{id:'tools',icon:'🧰',title:'ابزارهای یادگیری',desc:'وایت‌برد، یادداشت و ابزارهای کمک‌آموزشی',tint:'#e5f5f6',items:[
['✍️','وایت‌برد آموزشی','حل تمرین با لمس و قلم','whiteboard'],['🧠','دفتر حافظه','نکته‌ها و اشتباهات پرتکرار','memory'],['✨','ابزارهای هوشمند','دستیار و ابزارهای یادگیری','tools']]},
{id:'account',icon:'👤',title:'حساب کاربری و پشتیبانی',desc:'پروفایل، اشتراک، تنظیمات و ارتباط',tint:'#f8eaf0',items:[
['👤','پروفایل و حساب','اطلاعات و تنظیمات حساب','profile'],['💎','اشتراک دانارستان','طرح‌ها و امکانات اشتراک','subscriptions'],['💬','پشتیبانی','ارسال پیشنهاد و گزارش مشکل','support'],['ℹ️','درباره دانارستان','معرفی برنامه و راه‌های ارتباط','about']]}
];
function go(id){
 if(id==='dictionary'){showView('english');document.querySelector('[data-etab="dictionary"]')?.click();return}
 if(id==='library'){showView('libraryHub');return}
 if(id==='tools'){showView('tools');return}
 if(['englishFiles','englishAudio'].includes(id)){if(typeof window.routeLibraryAction==='function')window.routeLibraryAction(id);else showView('english');return}
 if(['games','quiz','worksheets','video','library'].includes(id)&&typeof window.routeLibraryAction==='function'){window.routeLibraryAction(id);return}
 if(id==='gradeFolderView'){showView('gradeFolderView');return}
 showView(id);
}
function mount(){
 const home=document.getElementById('home');if(!home||home.dataset.homeV27==='1')return;
 const html='<div class="home-v27"><section class="home-v27-hero"><img src="./assets/illustrations/hero-learning.svg" alt="" fetchpriority="high"><div class="home-v27-hero-copy"><span class="home-v27-eyebrow">دانارستان · فضای یادگیری تو</span><h1>یادگیری، با نظم و انگیزه شروع می‌شود.</h1><p>کلاس‌ها، درس‌ها و ابزارهای آموزشی در یک خانه مرتب؛ هر بخش را انتخاب کن تا صفحه مخصوص خودش باز شود.</p><div class="home-v27-actions"><button type="button" data-home-v27-go="classes">ورود به کلاس‌ها ←</button><button type="button" class="secondary" data-home-v27-go="learning">شروع یادگیری</button></div></div></section><section class="home-v27-mini-stats" aria-label="میانبرهای اصلی"><div class="home-v27-stat"><b>۶</b><span>پوشه اصلی</span></div><div class="home-v27-stat"><b>۱ تا ۶</b><span>پایه‌های آموزشی</span></div><div class="home-v27-stat"><b>۲۴/۷</b><span>دسترسی به منابع</span></div></section><div class="home-v27-heading"><div><h2>بخش‌های دانارستان</h2><p>برای دیدن گزینه‌ها، فقط عنوان پوشه را باز کن.</p></div></div><section class="home-v27-folder-list" aria-label="پوشه‌های برنامه">'+groups.map(g=>'<details class="home-v27-folder" data-home-v27-folder="'+g.id+'"><summary><span class="home-v27-folder-icon" style="--folder-tint:'+g.tint+'">'+g.icon+'</span><span class="home-v27-folder-copy"><b>'+g.title+'</b><small>'+g.desc+'</small></span><span class="home-v27-count">'+g.items.length+' گزینه</span></summary><div class="home-v27-items">'+g.items.map(it=>'<button type="button" class="home-v27-item" data-home-v27-action="'+it[3]+'"><span class="home-v27-item-icon">'+it[0]+'</span><span class="home-v27-item-copy"><b>'+it[1]+'</b><small>'+it[2]+'</small></span><span class="home-v27-item-arrow">←</span></button>').join('')+'</div></details>').join('')+'</section><div class="home-v27-footnote">هر گزینه در صفحه جداگانه باز می‌شود. برای برگشت به صفحه اصلی از دکمه بازگشت یا خانه استفاده کن.</div></div>';
 home.innerHTML=html;home.dataset.homeV27='1';
 home.addEventListener('toggle',e=>{const d=e.target.closest('.home-v27-folder');if(!d||!d.open)return;home.querySelectorAll('.home-v27-folder').forEach(x=>{if(x!==d)x.open=false})},true);
 home.addEventListener('click',e=>{const quick=e.target.closest('[data-home-v27-go]');if(quick){const g=quick.dataset.homeV27Go;const d=home.querySelector('[data-home-v27-folder="'+g+'"]');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'nearest'})}return}const item=e.target.closest('[data-home-v27-action]');if(item){go(item.dataset.homeV27Action)}});
}
function init(){mount();const original=window.showView;if(typeof original==='function'&&!original.__homeV27){const wrapped=function(id,...args){const out=original.call(this,id,...args);if(id==='home')mount();return out};wrapped.__homeV27=true;window.showView=wrapped}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();