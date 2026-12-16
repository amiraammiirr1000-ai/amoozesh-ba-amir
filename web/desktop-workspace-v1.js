/* Danarestan Workspace v1 — one focused view at a time */
(()=>{'use strict';
function init(){
 if(window.__DANARESTAN_WORKSPACE_V1__)return;
 const main=document.querySelector('main.content'),app=document.querySelector('.app'),nav=document.querySelector('.nav');
 if(!main||!app||!nav)return;
 window.__DANARESTAN_WORKSPACE_V1__=true;
 document.body.classList.add('danarestan-workspace');
 const titles={
  home:['خانه','نمای کلی و دسترسی سریع'],libraryHub:['پوشه‌های دانارستان','دسته‌بندی بخش‌های آموزشی'],
  gradeFolderView:['پایه‌های تحصیلی','انتخاب پایه و محتوای درسی'],grade6FolderView:['پایه ششم','درس‌ها، فصل‌ها و تمرین‌ها'],
  lesson:['درس و آموزش','مطالعه محتوای انتخاب‌شده'],quiz:['آزمون و خودآزمایی','پاسخ به پرسش‌ها و مشاهده نتیجه'],
  quizResult:['نتیجه آزمون','مرور پاسخ‌ها و عملکرد'],english:['آموزش زبان انگلیسی','درس‌ها، واژگان و تمرین زبان'],
  video:['ویدئوهای آموزشی','انتخاب و مشاهده محتوای ویدئویی'],tutor:['معلم هوشمند','پرسش و دریافت راهنمای آموزشی'],
  teacher:['پنل معلم','مدیریت کلاس، دانش‌آموزان و تکالیف'],onlineClassroom:['کلاس آنلاین','ورود و مدیریت کلاس زنده'],
  onlineAssessments:['آزمون آنلاین کلاسی','ساخت و مدیریت آزمون‌ها'],groupBoard:['تابلوی پیشرفت گروهی','مشاهده امتیازها و عملکرد گروه‌ها'],
  shop:['فروشگاه','محصولات و خدمات آموزشی'],profile:['حساب کاربری','اطلاعات حساب و تنظیمات'],
  subscriptions:['اشتراک دانارستان','مدیریت پلن و امکانات حساب'],tools:['ابزارهای یادگیری','ابزارهای آموزشی و تمرینی'],
  library:['کتابخانه و فایل‌ها','کتاب‌های درسی و منابع آموزشی'],worksheets:['کاربرگ و تمرین','ساخت، مشاهده و خروجی کاربرگ'],
  whiteboard:['تخته هوشمند','نوشتن و ترسیم آموزشی'],memory:['دفتر حافظه','یادداشت‌ها و موارد ذخیره‌شده'],
  support:['پشتیبانی','ارسال پیام و دریافت راهنمایی'],about:['درباره دانارستان','معرفی سامانه آموزشی'],
  privacy:['حریم خصوصی','اطلاعات و سیاست‌های حریم خصوصی']
 };
 const bar=document.createElement('section');bar.className='workspace-pagebar';bar.setAttribute('aria-live','polite');
 bar.innerHTML='<div class="workspace-pagebar-main"><span class="workspace-breadcrumb">دانارستان / فضای کاری</span><strong class="workspace-page-title">خانه</strong><span class="workspace-page-subtitle">نمای کلی و دسترسی سریع</span></div><button type="button" class="workspace-back" hidden>← بازگشت</button>';
 const toolbar=document.getElementById('abaGlobalToolbar');
 (toolbar||document.querySelector('.top'))?.insertAdjacentElement('afterend',bar);
 const titleEl=bar.querySelector('.workspace-page-title'),subEl=bar.querySelector('.workspace-page-subtitle'),back=bar.querySelector('.workspace-back');
 let current=document.querySelector('.view.active')?.id||'home';
 function getTitle(id){
  const fixed=titles[id];if(fixed)return fixed;
  const v=document.getElementById(id),h=v?.querySelector('h1,h2,.section-head h2');
  return [(h?.textContent||id||'بخش برنامه').trim().replace(/\\s+/g,' ').slice(0,70),'بخش انتخاب‌شده در دانارستان'];
 }
 function paint(id){
  current=id||document.querySelector('.view.active')?.id||'home';
  const [title,sub]=getTitle(current);titleEl.textContent=title;subEl.textContent=sub;
  bar.querySelector('.workspace-breadcrumb').textContent=current==='home'?'دانارستان / خانه':'دانارستان / فضای کاری';
  back.hidden=current==='home';
 }
 function resetScroll(){main.scrollTo({top:0,left:0,behavior:'auto'});}
 const prior=window.showView;
 if(typeof prior==='function'&&!prior.__danarestanWorkspaceWrapped){
  const wrapped=function(id,...args){const result=prior.call(this,id,...args);paint(id);resetScroll();return result;};
  wrapped.__danarestanWorkspaceWrapped=true;window.showView=wrapped;
 }
 back.addEventListener('click',()=>{if(window.ABADanarestanNavigation?.back)window.ABADanarestanNavigation.back();else window.showView?.('home')});
 const observer=new MutationObserver(()=>{const active=document.querySelector('.view.active');if(active&&active.id!==current){paint(active.id);resetScroll()}});
 document.querySelectorAll('.view').forEach(v=>observer.observe(v,{attributes:true,attributeFilter:['class']}));
 document.addEventListener('click',e=>{const b=e.target.closest('#appNavInner [data-view],#abaTreePanel [data-view]');if(b)setTimeout(()=>{const active=document.querySelector('.view.active');if(active)paint(active.id)},0)});
 window.addEventListener('popstate',()=>setTimeout(()=>{const active=document.querySelector('.view.active');if(active)paint(active.id)},0));
 paint(current);
}
if(document.body.classList.contains('app-entered'))init();
else{
 const gate=new MutationObserver(()=>{if(document.body.classList.contains('app-entered')){gate.disconnect();init()}});
 gate.observe(document.body,{attributes:true,attributeFilter:['class']});
}
})();