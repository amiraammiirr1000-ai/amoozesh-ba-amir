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
function ensure(){const main=document.querySelector('main.content');if(main&&!$('subscriptions')){v=document.createElement('section');v.id='subscriptions';v.className='view';main.append(v)}else v=$('subscriptions')}
function planCard(code,featured){
 const p=PLANS[code],current=s.plan===code;
 return '<article class="subscription-plan '+(featured?'featured':'')+'"><div class="small">'+p.tag+'</div><h3>'+p.title+'</h3><ul>'+p.features.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="subscription-note">قیمت و روش پرداخت در مرحله راه‌اندازی فروش فعال خواهد شد.</div><button class="btn '+(featured?'gold':'outline')+'" data-plan="'+code+'" '+(current?'disabled':'')+'>'+(current?'طرح فعلی':code==='free'?'رایگان':'درخواست اشتراک')+'</button></article>';
}
function render(){
 ensure();if(!v)return;
 const role=window.AmirAuth?.profile?.role;
 v.innerHTML='<div class="section-head"><h2>اشتراک دانارستان</h2><span class="small">یکسان برای معلم و دانش‌آموز</span></div>'+
 '<div class="subscription-hero"><h2>یک اشتراک برای همه کاربران ✨</h2><p>قیمت و امکانات هر سطح برای معلم و دانش‌آموز یکسان است. فقط مجوزهای عملیاتی برنامه با نقش کاربر هماهنگ می‌شود.</p></div>'+
 '<div class="card"><div class="subscription-current"><div><div class="small">اشتراک فعلی شما</div><h3>'+esc(s.plan_title||PLANS[s.plan]?.title||'رایگان')+'</h3><div class="small">'+(s.period_end?'اعتبار تا '+new Date(s.period_end).toLocaleDateString('fa-IR'):'بدون تاریخ انقضا')+'</div></div><span class="chip">'+(s.plan==='free'?'رایگان':s.status==='active'?'فعال':'ویژه')+'</span></div></div>'+
 '<div class="section-head"><h2>سه سطح دسترسی</h2></div><div class="subscription-plans">'+planCard('free',false)+planCard('pro',true)+planCard('complete',false)+'</div>'+
 '<p class="subscription-note">درخواست اشتراک فعلاً برای بررسی و فعال‌سازی توسط مدیر کل ثبت می‌شود. هیچ پرداختی تا زمان اتصال درگاه بانکی از داخل برنامه دریافت نمی‌شود.</p>'+
 '<div class="card"><b>اصل یکپارچگی اشتراک</b><p class="subscription-note">اگر معلم و دانش‌آموز هر دو اشتراک حرفه‌ای داشته باشند، هر دو به مجموعه امکانات حرفه‌ای دسترسی دارند. ایجاد کلاس، عضویت در کلاس و سایر عملیات همچنان بر اساس نقش حساب کنترل می‌شود.</p></div>';
 v.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>request(b.dataset.plan));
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
  rows.querySelectorAll('[data-sub-approve]').forEach(b=>b.onclick=async()=>{const days=Number(prompt('مدت اعتبار اشتراک به روز؟','30'));if(!Number.isInteger(days)||days<1||days>366)return alert('مدت باید عددی بین ۱ تا ۳۶۶ روز باشد.');b.disabled=true;try{const {error}=await a.client.rpc('admin_review_subscription_request',{p_request_id:b.dataset.subApprove,p_approve:true,p_days:days});if(error)throw error;alert('اشتراک فعال شد.');await renderAdmin();await refresh()}catch(e){b.disabled=false;alert('فعال‌سازی انجام نشد: '+e.message)}});
  rows.querySelectorAll('[data-sub-reject]').forEach(b=>b.onclick=async()=>{if(!confirm('این درخواست رد شود؟'))return;b.disabled=true;try{const {error}=await a.client.rpc('admin_review_subscription_request',{p_request_id:b.dataset.subReject,p_approve:false,p_days:30});if(error)throw error;alert('درخواست رد شد.');await renderAdmin()}catch(e){b.disabled=false;alert('ثبت رد درخواست انجام نشد: '+e.message)}});
 }catch(e){rows.innerHTML='<p>بارگذاری درخواست‌ها ناموفق بود: '+esc(e.message)+'</p>'}
 $('subscriptionAdminRefresh')?.addEventListener('click',renderAdmin);
}
async function refresh(){
 const a=window.AmirAuth;
 if(!a?.profile){s={plan:'free',plan_title:'رایگان',status:'free',features:FREE,role_neutral:true};render();return;}
 try{const {data,error}=await a.client.rpc('get_my_subscription_status');if(error)throw error;s=data||s;}
 catch(e){s={plan:'free',plan_title:'رایگان',status:'free',features:FREE,role_neutral:true};console.warn('[Danarestan subscriptions] status refresh failed',e?.message||e);}
 render();
}
async function request(plan){
 if(plan==='free')return alert('نسخه رایگان برای همه کاربران فعال است.');
 const a=window.AmirAuth;if(!a?.profile)return alert('برای درخواست اشتراک ابتدا وارد حساب کاربری شو.');
 try{const {error}=await a.client.rpc('request_subscription',{p_plan_code:plan});if(error)throw error;alert('درخواست اشتراک ثبت شد؛ پس از بررسی مدیر کل فعال می‌شود.');}
 catch(e){alert('ثبت درخواست انجام نشد: '+e.message);}
}
function featureKey(key){return ALIASES[key]||key;}
function canAccess(key){return Boolean(s.features?.[featureKey(key)]);}
function gate(key){
 const name=({ai_tutor:'معلم هوشمند',online_classroom:'کلاس آنلاین',assessments:'آزمون آنلاین',worksheets:'کاربرگ‌ها',learning_content:'محتوای آموزشی',class_management:'مدیریت کلاس'})[featureKey(key)]||'این قابلیت';
 const msg=name+' در سطح اشتراک فعلی در دسترس نیست. برای استفاده، اشتراک حرفه‌ای یا کامل تهیه کن.';
 if(v){v.querySelector('.subscription-gate')?.remove();const el=document.createElement('div');el.className='subscription-gate';el.innerHTML='<b>نیاز به ارتقای اشتراک</b><div>'+esc(msg)+'</div><button id="subOpen" class="btn gold">مشاهده پلن‌ها</button>';v.prepend(el);$('subOpen')?.addEventListener('click',()=>window.showView?.('subscriptions'));}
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
 const map={tutor:'ai_tutor',onlineAssessments:'assessments',onlineClassroom:'class_management'};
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