(()=>{'use strict';
const FREE={sample_content:true,basic_dictionary:true,basic_practice:true};
const PLANS={
 free:{title:'رایگان',tag:'آشنایی با دانارستان',features:['نمونه درس‌ها و محتوای منتخب','فرهنگ لغت پایه','تمرین‌های مقدماتی']},
 pro:{title:'حرفه‌ای',tag:'یادگیری و تدریس روزمره',features:['تمام محتوای آموزشی اصلی','درس‌نامه، تمرین، کاربرگ و فلش‌کارت','دیکشنری و ابزارهای یادگیری','آزمون‌ها و پیگیری پیشرفت','مدیریت کلاس و ابزارهای آموزشی']},
 complete:{title:'کامل',tag:'دسترسی به تمام امکانات',features:['تمام امکانات حرفه‌ای','معلم هوشمند و ابزارهای پیشرفته','کلاس آنلاین تصویری و صوتی','کتابخانه کامل و امکانات آینده','اولویت دسترسی به قابلیت‌های جدید']}
};
const ALIASES={ai_requests_daily:'ai_tutor',online_sessions_monthly:'online_classroom',online_quizzes_monthly:'assessments',pdf_downloads_monthly:'learning_content',worksheet_exports_monthly:'worksheets',teacher_classes:'class_management',class_students:'class_management'};
let s={plan:'free',plan_title:'رایگان',features:FREE,role_neutral:true},v;
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function dateFa(value){return value?new Date(value).toLocaleDateString('fa-IR',{year:'numeric',month:'long',day:'numeric'}):'—';}
function remainingDays(end){if(!end)return null;return Math.max(0,Math.ceil((new Date(end).getTime()-Date.now())/86400000));}
function statusText(status,plan){if(plan==='free')return 'رایگان دائمی';return status==='active'?'اشتراک فعال':status==='expired'?'منقضی‌شده':status==='pending'?'در انتظار تأیید':status==='rejected'?'درخواست ردشده':'وضعیت نامشخص';}
function personalPanel(){
 const end=s.period_end,days=remainingDays(end),active=(s.plan!=='free'&&s.status==='active'&&days!==null);
 const latest=(s.records||[]).find(x=>x.status==='active')||(s.records||[])[0];
 const start=latest?.starts_at||null;
 const elapsed=start&&end?Math.max(0,Math.min(365,365- Math.max(0,Math.ceil((new Date(end)-Date.now())/86400000)))):null;
 const percent=active&&elapsed!==null?Math.max(0,Math.min(100,Math.round(elapsed/365*100))):0;
 const pending=(s.requests||[]).find(x=>x.status==='pending');
 const recent=(s.requests||[]).slice(0,4);
 const history=(s.records||[]).slice(0,4);
 return '<div class="card subscription-account"><div class="subscription-account-head"><div><div class="small">پنل اختصاصی اشتراک من</div><h3>'+esc(s.plan_title||PLANS[s.plan]?.title||'رایگان')+'</h3><span class="chip">'+esc(statusText(s.status,s.plan))+'</span></div><div class="subscription-days"><strong>'+(active?days:'∞')+'</strong><span>'+(active?'روز باقی‌مانده':'اعتبار دائمی')+'</span></div></div>'+
 (active?'<div class="subscription-meter"><span style="width:'+percent+'%"></span></div><div class="subscription-account-dates"><span>شروع: '+dateFa(start)+'</span><span>پایان: '+dateFa(end)+'</span></div>':s.plan==='free'?'<p class="subscription-note">حساب شما در حال حاضر از طرح رایگان دائمی استفاده می‌کند. برای دسترسی به امکانات بیشتر می‌توانید درخواست اشتراک ثبت کنید.</p>':'<p class="subscription-note">برای مشاهده جزئیات اعتبار، وضعیت اشتراک را تازه‌سازی کنید.</p>')+
 (pending?'<div class="subscription-pending"><b>درخواست در انتظار بررسی</b><span>طرح '+(pending.plan_code==='pro'?'حرفه‌ای':'کامل')+' · '+dateFa(pending.created_at)+'</span></div>':'')+
 '<div class="subscription-account-actions"><button class="btn outline" id="subscriptionRefresh">به‌روزرسانی وضعیت</button><button class="btn gold" id="subscriptionChoosePlan">تهیه یا تمدید اشتراک</button></div></div>'+
 (recent.length?'<div class="card"><h3>آخرین درخواست‌ها</h3>'+recent.map(x=>'<div class="subscription-history-row"><span>'+esc(x.plan_code==='pro'?'حرفه‌ای':'کامل')+' · '+dateFa(x.created_at)+'</span><b>'+({pending:'در انتظار بررسی',approved:'تأییدشده',rejected:'ردشده'}[x.status]||esc(x.status))+'</b></div>').join('')+'</div>':'')+
 (history.length?'<div class="card"><h3>سوابق اشتراک</h3>'+history.map(x=>'<div class="subscription-history-row"><span>'+esc(x.plan_code==='pro'?'حرفه‌ای':x.plan_code==='complete'?'کامل':'رایگان')+'<small>'+dateFa(x.starts_at||x.created_at)+' تا '+dateFa(x.ends_at)+'</small></span><b>'+({active:'فعال',expired:'پایان‌یافته',cancelled:'لغوشده',pending:'در انتظار'}[x.status]||esc(x.status))+'</b></div>').join('')+'</div>':'');
}
function ensure(){const main=document.querySelector('main.content');if(main&&!$('subscriptions')){v=document.createElement('section');v.id='subscriptions';v.className='view';main.append(v)}else v=$('subscriptions')}
function planCard(code,featured){
 const p=PLANS[code],current=s.plan===code;
 return '<article class="subscription-plan '+(featured?'featured':'')+'"><div class="small">'+p.tag+'</div><h3>'+p.title+'</h3><ul>'+p.features.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="subscription-note">مدت اعتبار: '+(code==='free'?'دائمی':'یک سال تحصیلی (۳۶۵ روز)')+'</div><div class="subscription-note">قیمت و روش پرداخت در مرحله راه‌اندازی فروش فعال خواهد شد.</div><button class="btn '+(featured?'gold':'outline')+'" data-plan="'+code+'" '+(current?'disabled':'')+'>'+(current?'طرح فعلی':code==='free'?'رایگان':'درخواست اشتراک')+'</button></article>';
}
function render(){
 ensure();if(!v)return;
 const role=window.AmirAuth?.profile?.role;
 v.innerHTML='<div class="section-head"><h2>اشتراک دانارستان</h2><span class="small">یکسان برای معلم و دانش‌آموز</span></div>'+
 '<div class="subscription-hero"><h2>یک اشتراک برای همه کاربران ✨</h2><p>قیمت و امکانات هر سطح برای معلم و دانش‌آموز یکسان است. فقط مجوزهای عملیاتی برنامه با نقش کاربر هماهنگ می‌شود.</p></div>'+
 personalPanel()+
 '<div class="section-head"><h2>سه سطح دسترسی</h2></div><div class="subscription-plans">'+planCard('free',false)+planCard('pro',true)+planCard('complete',false)+'</div>'+
 '<p class="subscription-note">درخواست اشتراک فعلاً برای بررسی و فعال‌سازی توسط مدیر کل ثبت می‌شود. هیچ پرداختی تا زمان اتصال درگاه بانکی از داخل برنامه دریافت نمی‌شود.</p>'+
 '<div class="card"><b>اصل یکپارچگی اشتراک</b><p class="subscription-note">اگر معلم و دانش‌آموز هر دو اشتراک حرفه‌ای داشته باشند، هر دو به مجموعه امکانات حرفه‌ای دسترسی دارند. ایجاد کلاس، عضویت در کلاس و سایر عملیات همچنان بر اساس نقش حساب کنترل می‌شود.</p></div>';
 v.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>request(b.dataset.plan));
 const rf=$('subscriptionRefresh');if(rf)rf.onclick=refresh;const choose=$('subscriptionChoosePlan');if(choose)choose.onclick=()=>v.querySelector('.subscription-plans')?.scrollIntoView({behavior:'smooth',block:'start'});
 if(role==='admin')renderAdmin();
}
async function renderAdmin(){
 const a=window.AmirAuth;if(a?.profile?.role!=='admin')return;
 $('subscriptionAdminPanel')?.remove();
 const host=$('subscriptions');if(!host)return;
 const panel=document.createElement('section');panel.id='subscriptionAdminPanel';panel.className='card';
 panel.innerHTML='<div class="section-head"><div><h3>مدیریت درخواست‌های اشتراک</h3><p class="small">درخواست‌های همه نقش‌ها در یک صف مشترک هستند.</p></div><button id="subscriptionAdminRefresh" class="btn outline">به‌روزرسانی</button></div><div id="subscriptionAdminRows" class="subscription-note">در حال دریافت درخواست‌ها…</div>';
 host.append(panel);const rows=$('subscriptionAdminRows');
 try{
  const {data:reqs,error}=await a.client.from('subscription_requests').select('id,user_id,plan_code,status,created_at').eq('status','pending').order('created_at',{ascending:true});
  if(error)throw error;
  if(!reqs?.length){rows.innerHTML='<p>درخواست در انتظار بررسی وجود ندارد.</p>';return;}
  const ids=[...new Set(reqs.map(x=>x.user_id))];
  const {data:users,error:userError}=await a.client.from('profiles').select('id,display_name,username,email,phone,role').in('id',ids);
  if(userError)throw userError;
  const byId=Object.fromEntries((users||[]).map(x=>[x.id,x]));
  rows.innerHTML=reqs.map(r=>{const u=byId[r.user_id]||{};return '<article class="subscription-admin-request" style="border:1px solid var(--line);border-radius:14px;padding:12px;margin:9px 0"><div class="subscription-current"><b>'+esc(u.display_name||u.username||'کاربر دانارستان')+'</b><span class="chip">'+(r.plan_code==='pro'?'حرفه‌ای':'کامل')+'</span></div><div class="subscription-note">'+esc(u.role||'کاربر')+' · '+esc(u.username?'@'+u.username:'')+' '+esc(u.phone||u.email||'')+'</div><div class="subscription-note">تاریخ درخواست: '+new Date(r.created_at).toLocaleDateString('fa-IR')+'</div><div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn gold" data-sub-approve="'+r.id+'">تأیید و فعال‌سازی</button><button class="btn outline" data-sub-reject="'+r.id+'">رد درخواست</button></div></article>'}).join('');
  rows.querySelectorAll('[data-sub-approve]').forEach(b=>b.onclick=async()=>{if(!confirm('اشتراک یک سال تحصیلی (۳۶۵ روز) فعال شود؟'))return;b.disabled=true;try{const {error}=await a.client.rpc('admin_review_subscription_request',{p_request_id:b.dataset.subApprove,p_approve:true,p_days:365});if(error)throw error;alert('اشتراک یک سال تحصیلی فعال شد.');await renderAdmin();await refresh()}catch(e){b.disabled=false;alert('فعال‌سازی انجام نشد: '+e.message)}});
  rows.querySelectorAll('[data-sub-reject]').forEach(b=>b.onclick=async()=>{if(!confirm('این درخواست رد شود؟'))return;b.disabled=true;try{const {error}=await a.client.rpc('admin_review_subscription_request',{p_request_id:b.dataset.subReject,p_approve:false,p_days:365});if(error)throw error;alert('درخواست رد شد.');await renderAdmin()}catch(e){b.disabled=false;alert('ثبت رد درخواست انجام نشد: '+e.message)}});
 }catch(e){rows.innerHTML='<p>بارگذاری درخواست‌ها ناموفق بود: '+esc(e.message)+'</p>'}
 $('subscriptionAdminRefresh')?.addEventListener('click',renderAdmin);
}
async function refresh(){
 const a=window.AmirAuth;
 if(!a?.profile){s={plan:'free',plan_title:'رایگان',status:'free',features:FREE,role_neutral:true};render();return;}
 try{
  const {data,error}=await a.client.rpc('get_my_subscription_status');if(error)throw error;s=data||s;
  const [subs,requests]=await Promise.all([
   a.client.from('user_subscriptions').select('plan_code,status,starts_at,ends_at,created_at').order('created_at',{ascending:false}).limit(5),
   a.client.from('subscription_requests').select('plan_code,status,created_at,reviewed_at').order('created_at',{ascending:false}).limit(5)
  ]);
  s.records=subs.error?[]:(subs.data||[]);s.requests=requests.error?[]:(requests.data||[]);
 }
 catch(e){s={plan:'free',plan_title:'رایگان',status:'free',features:FREE,role_neutral:true};console.warn('[Danarestan subscriptions] status refresh failed',e?.message||e);}
 render();
}
async function request(plan){
 if(plan==='free')return alert('نسخه رایگان برای همه کاربران فعال است.');
 const a=window.AmirAuth;if(!a?.profile)return alert('برای درخواست اشتراک ابتدا وارد حساب کاربری شو.');
 try{const {error}=await a.client.rpc('request_subscription',{p_plan_code:plan});if(error)throw error;alert('درخواست اشتراک ثبت شد؛ پس از بررسی مدیر کل فعال می‌شود.');await refresh();}
 catch(e){alert('ثبت درخواست انجام نشد: '+e.message);}
}
function featureKey(key){return ALIASES[key]||key;}
function canAccess(key){return Boolean(s.features?.[featureKey(key)]);}
function gate(key){
 const name=({ai_tutor:'معلم هوشمند',online_classroom:'کلاس آنلاین',assessments:'آزمون آنلاین',worksheets:'کاربرگ‌ها',flashcards:'فلش‌کارت‌ها',learning_content:'محتوای آموزشی',class_management:'مدیریت کلاس'})[featureKey(key)]||'این قابلیت';
 const msg=name+' در سطح اشتراک فعلی در دسترس نیست. برای استفاده، اشتراک حرفه‌ای یا کامل تهیه کن.';
 if(v){window.showView?.('subscriptions');v.querySelector('.subscription-gate')?.remove();const el=document.createElement('div');el.className='subscription-gate';el.innerHTML='<b>نیاز به ارتقای اشتراک</b><div>'+esc(msg)+'</div>';v.prepend(el);}
 else alert(msg);
}
async function consume(key){
 const a=window.AmirAuth;
 if(!a?.profile){if(canAccess(key))return true;gate(key);return false;}
 try{const {data,error}=await a.client.rpc('has_subscription_access',{p_feature:key});if(error)throw error;if(data===true)return true;await refresh();gate(key);return false;}
 catch(e){console.error('[Danarestan subscriptions] access check failed',e?.message||e);gate(key);return false;}
}
function hook(){
 const old=window.showView;if(typeof old!=='function'||old.__subscriptionWrapped)return;
 const map={tutor:'ai_tutor',onlineAssessments:'assessments',onlineClassroom:'online_classroom'};
 const wrapped=function(id,...args){
  if(id==='subscriptions'){old.call(this,id,...args);render();return;}
  const feature=map[id];if(feature){const ctx=this;consume(feature).then(ok=>{if(ok)old.call(ctx,id,...args)});return;}
  return old.call(this,id,...args);
 };
 wrapped.__subscriptionWrapped=true;window.showView=wrapped;
}
function init(){ensure();render();hook();window.addEventListener('amir:user-changed',refresh);window.addEventListener('amir:subscription-updated',refresh);refresh();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.DanarestanSubscriptions={get status(){return s},refresh,consume,canAccess,featureKey,show:()=>window.showView?.('subscriptions')};
})();