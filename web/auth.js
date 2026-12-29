/* آموزش با امیر — multi-user client. Database RLS is the security boundary. */
(function(){
 const cfg=window.AMIR_BACKEND_CONFIG||{}, ready=!!(cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase?.createClient);
 let client=null,profile=null,adminPollTimer=null,profileLoadSeq=0,profileLoadPromise=null;let knownAdminNotifications=new Set(); const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount(){
  if($('amirAuthOverlay'))return;
  const style=document.createElement('style');style.textContent='.amir-account-bar{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin:0 16px 10px;flex-wrap:wrap}.amir-account-bar #amirProfileShortcut{border-color:#d7c8ff;background:#f3efff;color:#463b87}.amir-account-btn{border:1px solid #dce6ea;border-radius:12px;background:#fff;color:#18313d;padding:8px 12px;font-family:inherit;font-weight:700;font-size:12px}.amir-auth-overlay{position:fixed;inset:0;background:#0b1729b8;z-index:9999;display:none;align-items:center;justify-content:center;padding:16px}.amir-auth-overlay.open{display:flex}.amir-auth-panel{background:var(--white,#fff);color:var(--ink,#18313d);border-radius:22px;padding:20px;width:min(100%,430px);max-height:90vh;overflow:auto}.amir-auth-panel label{display:block;font-size:12px;margin:9px 0 4px}.amir-auth-panel input,.amir-auth-panel select{width:100%;padding:11px;border:1px solid var(--line);border-radius:11px;background:var(--white);color:var(--ink)}.amir-hidden-role{display:none!important}.amir-role-panel{border:1px solid var(--line);border-radius:16px;padding:14px;margin:12px 0;background:var(--white)}.amir-list-row{padding:9px 0;border-bottom:1px solid var(--line);font-size:12px}.amir-actions{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.amir-msg{font-size:12px;padding:9px;border-radius:10px;background:#eef5fa;margin-top:10px}.amir-role-panel .input{margin:4px 0}.amir-notice-box{border:1px solid #f0d98a;background:#fff9e8;border-radius:14px;padding:10px;margin:10px 0}';
  style.textContent += '.amir-auth-overlay{background:radial-gradient(circle at 12% 8%,#7c3aed55,transparent 35%),linear-gradient(145deg,#071d35ee,#172d55ed);backdrop-filter:blur(10px)}.amir-auth-panel{width:min(100%,520px);padding:0!important;border:1px solid #ffffff80;box-shadow:0 28px 90px #07162f70!important;border-radius:28px!important;background:#fff!important;overflow:auto}.amir-auth-visual{position:relative;min-height:148px;padding:20px 22px 16px;background:linear-gradient(120deg,#102f50,#3856a6 58%,#8753b5);color:white;overflow:hidden}.amir-auth-visual:before,.amir-auth-visual:after{content:"";position:absolute;border:1px solid #ffffff38;border-radius:50%;pointer-events:none}.amir-auth-visual:before{width:210px;height:210px;left:-70px;top:-115px;box-shadow:0 0 0 22px #ffffff10,0 0 0 46px #ffffff08}.amir-auth-visual:after{width:110px;height:110px;right:22px;bottom:-75px;background:#ffffff0b}.amir-auth-visual img{position:absolute;left:15px;bottom:-5px;width:130px;height:112px;object-fit:contain;filter:drop-shadow(0 10px 12px #07162f55)}.amir-auth-brand{position:relative;z-index:1;display:flex;align-items:center;gap:10px;font-weight:900;font-size:17px}.amir-auth-brand img{position:static;width:42px;height:42px;object-fit:cover;border-radius:13px;filter:none}.amir-auth-brand small{display:block;color:#e3eaff;font-size:10px;font-weight:500}.amir-auth-visual h2{position:relative;z-index:1;margin:13px 0 0;color:#fff;font-size:20px}.amir-auth-visual p{position:relative;z-index:1;margin:2px 0 0;color:#e6edff;font-size:11px;max-width:70%}.amir-auth-content{padding:18px 22px 22px}.amir-auth-chiprow{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}.amir-auth-chip{padding:6px 10px;border-radius:99px;background:#f0edff;color:#5141a1;font-size:10px;font-weight:800}.amir-auth-panel label{font-size:11px;font-weight:800;color:#42566e;margin:10px 0 5px}.amir-auth-panel input,.amir-auth-panel select{border:1px solid #dce5f1;border-radius:13px;background:#f8faff;padding:12px 13px;font-size:13px;transition:.18s}.amir-auth-panel input:focus,.amir-auth-panel select:focus{outline:0;border-color:#7666d7;box-shadow:0 0 0 3px #7666d71c;background:#fff}.amir-auth-panel .amir-msg{border:1px solid #dce8f7;background:#f1f7ff;color:#43566e;border-radius:13px;padding:11px;line-height:1.9}.amir-auth-panel .amir-actions{gap:8px}.amir-auth-panel .btn{flex:1;min-width:100px;border-radius:13px;padding:12px}.amir-auth-panel .btn.outline{background:#f1f4f8;border:1px solid #dce5ee;color:#526477}.amir-auth-panel .btn.gold{background:linear-gradient(120deg,#ffe28a,#ffb84e);color:#40321a}.amir-auth-panel .amir-role-panel{background:#f8faff;border-color:#e1e8f4;border-radius:17px}.amir-auth-fieldgrid{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.amir-auth-mode{display:flex;gap:7px;padding:5px;border-radius:14px;background:#f0f3f8;margin:12px 0}.amir-auth-mode button{flex:1;border:0;border-radius:10px;padding:9px 6px;background:transparent;color:#607187;font:700 11px Vazirmatn,Tahoma,sans-serif}.amir-auth-mode button.active{background:#fff;color:#473b9b;box-shadow:0 3px 12px #1c315014}.amir-auth-hint{display:flex;align-items:center;gap:8px;background:#fff8e7;border:1px solid #f4e3b5;border-radius:13px;padding:10px;color:#73591e;font-size:10px;margin:10px 0}.amir-auth-fieldicon{display:flex;align-items:center;gap:7px}.amir-auth-fieldicon span{font-size:16px}@media(max-width:480px){.amir-auth-overlay{padding:10px}.amir-auth-content{padding:15px}.amir-auth-visual{min-height:136px;padding:16px}.amir-auth-visual img{width:108px;height:96px}.amir-auth-fieldgrid{grid-template-columns:1fr}.amir-auth-panel{max-height:94vh}}';
document.head.appendChild(style);
  const bar=document.createElement('div');bar.className='amir-account-bar';bar.innerHTML='<span id="amirAccountStatus" class="small">حالت مهمان · محتوای عمومی</span><button id="amirProfileShortcut" class="amir-account-btn" type="button">حساب کاربری و اعلان‌ها</button><button id="amirAccountOpen" class="amir-account-btn">ورود / ثبت‌نام</button>';document.querySelector('.top')?.insertAdjacentElement('afterend',bar);
  const main=document.querySelector('main.content');
  let profileView=$('profile');
  if(!profileView&&main){profileView=document.createElement('section');profileView.id='profile';profileView.className='view';main.append(profileView);}
  if(profileView){
   if(!$('amirProfileSummary')){
    const summary=document.createElement('div');summary.id='amirProfileSummary';summary.className='amir-role-panel';summary.textContent='برای مشاهده اطلاعات حساب وارد شو.';
    const heading=profileView.querySelector('.section-head');if(heading)heading.insertAdjacentElement('afterend',summary);else profileView.prepend(summary);
   }
   if(!$('amirProfilePanels')){
    const panels=document.createElement('div');panels.id='amirProfilePanels';$('amirProfileSummary').insertAdjacentElement('afterend',panels);
   }
  }
  $('amirProfileShortcut').onclick=()=>window.showView?.('profile');
  const overlay=document.createElement('div');overlay.id='amirAuthOverlay';overlay.className='amir-auth-overlay';
  overlay.innerHTML='<div class="amir-auth-panel" role="dialog" aria-modal="true" aria-labelledby="amirAuthTitle"><div class="amir-auth-visual"><div class="amir-auth-brand"><img src="icon.svg" alt=""><span>دانارستان</span></div><h2 id="amirAuthTitle">به جمع یادگیرندگان دانارستان خوش آمدی</h2><p>حساب بساز، مسیر یادگیری‌ات را ادامه بده.</p><img src="assets/illustrations/hero-learning.svg" alt="تصویرسازی فضای یادگیری"></div><div class="amir-auth-content"><div class="amir-auth-chiprow"><span class="amir-auth-chip">🎓 دانش‌آموز و آموزگار</span><span class="amir-auth-chip">🔐 حساب امن و شخصی</span><span class="amir-auth-chip">📚 یادگیری یکپارچه</span></div><div class="amir-auth-mode"><button id="amirEmailModeTab" class="active" type="button">ایمیل و رمز عبور</button><button id="amirPhoneModeTab" type="button">ورود با پیامک</button></div><div id="amirEmailAuthFields"><div class="amir-auth-fieldgrid"><div><label>نام و نام خانوادگی</label><input id="amirAuthName" autocomplete="name" placeholder="نام کامل"></div><div><label>آیدی دلخواه</label><input id="amirAuthUsername" maxlength="24" autocomplete="username" placeholder="مثلاً ali_123"></div></div><div class="amir-auth-fieldgrid"><div><label>شماره موبایل</label><input id="amirAuthPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0912xxxxxxx"></div><div><label>ایمیل</label><input id="amirAuthEmail" type="email" autocomplete="email" placeholder="name@example.com"></div></div><label>رمز عبور (حداقل ۸ نویسه)</label><input id="amirAuthPassword" type="password" minlength="8" autocomplete="current-password" placeholder="رمز عبور"><label>نوع حساب</label><select id="amirAuthRole"><option value="student">👨‍🎓 دانش‌آموز</option><option value="teacher">👩‍🏫 آموزگار (پس از تأیید مدیر)</option></select><div class="amir-auth-hint">🛡️ آیدی باید یکتا باشد. اطلاعات حساب برای مدیریت پروفایل و دسترسی‌ها ثبت می‌شود.</div><div id="amirAuthMessage" class="amir-msg">'+(ready?'برای ساخت حساب، اطلاعات را کامل کن. اگر حساب داری، ایمیل و رمز عبور را وارد کن.':'اتصال امن حساب کاربری هنوز آماده نیست؛ تنظیمات سرور باید بررسی شود.')+'</div><div class="amir-actions"><button id="amirAuthLogin" class="btn" '+(ready?'':'disabled')+'>ورود</button><button id="amirAuthSignup" class="btn gold" '+(ready?'':'disabled')+'>ثبت‌نام</button><button id="amirAuthClose" class="btn outline" type="button">بستن</button></div></div><section id="amirPhoneAuthPanel" class="amir-role-panel hidden"><h3>📱 ثبت‌نام یا ورود با شماره موبایل</h3><div class="amir-auth-mode"><button id="amirOtpSignupMode" class="active" type="button">ساخت حساب جدید</button><button id="amirOtpLoginMode" type="button">حساب دارم</button></div><div class="amir-auth-fieldgrid" id="amirOtpSignupFields"><div><label>نام و نام خانوادگی</label><input id="amirOtpName" autocomplete="name" placeholder="نام کامل"></div><div><label>آیدی دلخواه</label><input id="amirOtpUsername" maxlength="24" autocomplete="username" placeholder="مثلاً amir_student"></div><div><label>ایمیل</label><input id="amirOtpEmail" type="email" autocomplete="email" placeholder="name@example.com"></div><div><label>نوع حساب</label><select id="amirOtpRole"><option value="student">دانش‌آموز</option><option value="teacher">آموزگار (نیازمند تأیید مدیر)</option></select></div></div><label>شماره تلفن همراه</label><input id="amirOtpPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0912xxxxxxx"><div class="amir-actions"><button id="amirOtpSend" class="btn gold" type="button">ارسال کد تأیید پیامکی</button></div><label>کد تأیید پیامک</label><input id="amirOtpCode" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="کد دریافتی"><div class="amir-actions"><button id="amirOtpVerify" class="btn" type="button">تأیید و ورود به دانارستان</button><button id="amirEmailMode" class="btn outline" type="button">بازگشت به ایمیل</button></div><div id="amirOtpMessage" class="amir-msg" aria-live="polite">در ثبت‌نام جدید، نام، آیدی، ایمیل و شماره همراه ثبت می‌شوند. ورود با پیامک فقط شماره تأییدشده را نیاز دارد.</div></section></div></div>';
  const emailPanel=overlay.querySelector('.amir-auth-panel');
  document.body.appendChild(overlay);
  $('amirPhoneModeTab').onclick=()=>{emailPanel.querySelector('#amirEmailAuthFields').classList.add('hidden');$('amirPhoneAuthPanel').classList.remove('hidden');$('amirPhoneModeTab').classList.add('active');$('amirEmailModeTab').classList.remove('active');setPhoneMode('login');};
  $('amirEmailModeTab').onclick=()=>{emailPanel.querySelector('#amirEmailAuthFields').classList.remove('hidden');$('amirPhoneAuthPanel').classList.add('hidden');$('amirEmailModeTab').classList.add('active');$('amirPhoneModeTab').classList.remove('active');};
  $('amirOtpSignupMode').onclick=()=>setPhoneMode('signup');$('amirOtpLoginMode').onclick=()=>setPhoneMode('login');
  $('amirEmailMode').onclick=()=>$('amirEmailModeTab').click();
  $('amirAccountOpen').onclick=()=>profile?logout():window.openDanarestanAccount?.();$('amirAuthClose').onclick=()=>overlay.classList.remove('open');overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('open')});$('amirAuthLogin').onclick=login;$('amirAuthSignup').onclick=signup;
  $('amirOtpSend').onclick=sendPhoneCode;$('amirOtpVerify').onclick=verifyPhoneCode;
  window.openDanarestanAccount=()=>{overlay.hidden=false;overlay.style.removeProperty('display');overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');if(!ready)message('اتصال امن حساب کاربری آماده نیست؛ ابتدا تنظیمات اتصال را بررسی می‌کنیم.');};
 }
 const message=t=>{if($('amirAuthMessage'))$('amirAuthMessage').textContent=t};
 function authRequestTimeout(promise,label,ms=15000){
  let timer;
  return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+' بیش از حد طول کشید. اتصال اینترنت را بررسی و دوباره تلاش کن.')),ms);})]).finally(()=>clearTimeout(timer));
 }
 function setPhoneMode(mode){const signup=mode!=='login';$('amirPhoneAuthPanel').dataset.mode=signup?'signup':'login';$('amirOtpSignupFields').classList.toggle('hidden',!signup);$('amirOtpSignupMode').classList.toggle('active',signup);$('amirOtpLoginMode').classList.toggle('active',!signup);$('amirOtpMessage').textContent=signup?'برای ساخت حساب جدید، نام، آیدی، ایمیل و شماره همراه را وارد کن.':'برای ورود، شماره‌ای را وارد کن که قبلاً به حساب دانارستانت متصل و تأیید کرده‌ای. اگر هنوز متصل نیست، ابتدا با ایمیل وارد شو و از بخش پروفایل شماره را به حساب وصل کن.';}

 let progressSyncTimer=null,progressSyncBusy=false,progressSyncPending=false;
 function setProgressSyncStatus(t){const el=$('amirProgressSyncStatus');if(el)el.textContent=t;}
 async function syncStudentProgress(){
  if(!client||!profile||profile.role!=='student'||profile.approval_status!=='approved'||!window.AmirProgress)return;
  if(progressSyncBusy){progressSyncPending=true;return;}
  progressSyncBusy=true;progressSyncPending=false;setProgressSyncStatus('در حال همگام‌سازی پیشرفت…');
  try{const {data,error}=await client.rpc('merge_student_progress',{p_progress:window.AmirProgress.snapshot()});if(error)throw error;if(data&&typeof data==='object')window.AmirProgress.apply(data);setProgressSyncStatus('پیشرفت این حساب با فضای ابری همگام است ✓');}
  catch(e){setProgressSyncStatus('همگام‌سازی ابری فعلاً انجام نشد؛ اطلاعات روی همین دستگاه محفوظ است. '+(e.message||''));}
  finally{progressSyncBusy=false;if(progressSyncPending){progressSyncPending=false;setTimeout(syncStudentProgress,350);}}
 }
 function queueProgressSync(){if(progressSyncTimer)clearTimeout(progressSyncTimer);progressSyncTimer=setTimeout(syncStudentProgress,900);}


 function normalizePhone(raw){let p=String(raw||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s()-]/g,'');if(/^09\d{9}$/.test(p))p='+98'+p.slice(1);if(/^9\d{9}$/.test(p))p='+98'+p;if(!/^\+[1-9]\d{7,14}$/.test(p))return null;return p;}
 async function sendPhoneCode(){
  if(!client)return $('amirOtpMessage').textContent='اتصال امن برنامه آماده نیست.';
  const phone=normalizePhone($('amirOtpPhone').value),mode=$('amirPhoneAuthPanel').dataset.mode||'login',isSignup=mode==='signup';
  const name=$('amirOtpName').value.trim(),username=$('amirOtpUsername').value.trim().toLowerCase(),email=$('amirOtpEmail').value.trim().toLowerCase(),role=$('amirOtpRole').value;
  if(!phone)return $('amirOtpMessage').textContent='شماره را با قالب معتبر وارد کن؛ نمونه: 09123456789';
  if(isSignup&&(!name||!/^[a-z0-9_]{3,24}$/.test(username)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return $('amirOtpMessage').textContent='برای ساخت حساب، نام، آیدی و ایمیل معتبر لازم است.';
  $('amirOtpMessage').textContent='در حال درخواست کد تأیید…';
  try{
   const options={shouldCreateUser:isSignup};if(isSignup)options.data={display_name:name,username,phone,email,requested_role:role};
   const {error}=await authRequestTimeout(client.auth.signInWithOtp({phone,options}),'ارسال کد پیامک');
   if(error){$('amirOtpMessage').textContent=isSignup?'ثبت‌نام پیامکی در Supabase مجاز نیست: '+error.message:'این شماره هنوز به حساب متصل و تأیید نشده یا ورود تلفنی فعال نیست: '+error.message+'. ابتدا با ایمیل وارد شو و شماره را از پروفایل متصل کن.';return;}
   $('amirOtpPhone').dataset.normalized=phone;$('amirOtpMessage').textContent='درخواست ارسال کد ثبت شد. پیامک را بررسی کن.';
  }catch(e){$('amirOtpMessage').textContent='ارتباط با سرویس ورود برقرار نشد: '+(e?.message||'خطای شبکه');}
 }
 async function sendPhoneLinkCode(){
  const out=$('amirPhoneLinkMessage'),phone=normalizePhone($('amirPhoneLinkNumber')?.value);
  if(!client||!profile){if(out)out.textContent='ابتدا با ایمیل و رمز عبور وارد حساب خودت شو.';return;}
  if(!phone){out.textContent='شماره معتبر ایران را وارد کن؛ نمونه: 09123456789';return;}
  out.textContent='در حال ثبت درخواست اتصال شماره…';
  try{const {error}=await client.auth.updateUser({phone});if(error){out.textContent='درخواست اتصال شماره انجام نشد: '+error.message;return;}
   $('amirPhoneLinkNumber').dataset.normalized=phone;out.textContent='درخواست ثبت شد. کد تأیید برای اتصال شماره به همین حساب ارسال می‌شود.';
  }catch(e){out.textContent='ارتباط با سرویس پیامک برقرار نشد: '+(e?.message||'خطای شبکه');}
 }
 async function verifyPhoneLinkCode(){
  const out=$('amirPhoneLinkMessage'),phone=$('amirPhoneLinkNumber')?.dataset.normalized||normalizePhone($('amirPhoneLinkNumber')?.value),token=$('amirPhoneLinkCode')?.value.trim();
  if(!client||!profile){if(out)out.textContent='ابتدا با ایمیل و رمز عبور وارد حساب خودت شو.';return;}
  if(!phone||!/^[0-9]{4,8}$/.test(token)){out.textContent='شماره معتبر و کد پیامک را وارد کن.';return;}
  out.textContent='در حال تأیید و اتصال شماره…';
  try{const {error}=await client.auth.verifyOtp({phone,token,type:'phone_change'});if(error){out.textContent='اتصال شماره تأیید نشد: '+error.message;return;}
   out.textContent='شماره با موفقیت به حساب فعلی متصل شد. اکنون ورود پیامکی این حساب قابل استفاده است.';await loadProfile();
  }catch(e){out.textContent='تأیید شماره انجام نشد: '+(e?.message||'خطای شبکه');}
 }
 async function verifyPhoneCode(){
  const phone=$('amirOtpPhone').dataset.normalized||normalizePhone($('amirOtpPhone').value),token=$('amirOtpCode').value.trim(),button=$('amirOtpVerify');
  if(!client){$('amirOtpMessage').textContent='اتصال امن برنامه آماده نیست؛ دوباره برنامه را باز کن.';return;}
  if(!phone||!/^[0-9]{4,8}$/.test(token))return $('amirOtpMessage').textContent='شماره معتبر و کد پیامک را وارد کن.';
  if(button)button.disabled=true;
  $('amirOtpMessage').textContent='در حال تأیید کد…';
  try{
   const result=await authRequestTimeout(client.auth.verifyOtp({phone,token,type:'sms'}),'تأیید پیامک');
   if(result.error){$('amirOtpMessage').textContent='کد تأیید نشد: '+result.error.message;return;}
   $('amirOtpMessage').textContent='کد تأیید شد؛ در حال آماده‌سازی حساب…';
   const loaded=await loadProfile();
   if(loaded&&profile)$('amirOtpMessage').textContent='ورود با موفقیت انجام شد.';
   else if(!profile)$('amirOtpMessage').textContent='کد درست است و نشست ساخته شد، اما بارگذاری پروفایل کامل نشد. دوباره تلاش کن یا از ورود ایمیلی استفاده کن.';
  }catch(error){$('amirOtpMessage').textContent='ورود پس از تأیید پیامک کامل نشد: '+(error?.message||'خطای ارتباطی');}
  finally{if(button)button.disabled=false;}
 }
 async function login(){
  const button=$('amirAuthLogin'),email=$('amirAuthEmail').value.trim().toLowerCase(),password=$('amirAuthPassword').value;
  if(!client)return message('اتصال امن حساب کاربری آماده نیست.');
  if(!email||!password)return message('ایمیل و رمز عبور را وارد کن.');
  if(button){button.disabled=true;button.dataset.idleLabel=button.textContent;button.textContent='در حال ورود…';}
  message('در حال بررسی اطلاعات ورود…');
  try{
   const {error}=await authRequestTimeout(client.auth.signInWithPassword({email,password}),'ورود با ایمیل');
   if(error)throw error;
   const loaded=await loadProfile();
   if(!loaded&&!profile)message('ورود انجام شد اما پروفایل بارگذاری نشد؛ دوباره تلاش کن.');
  }catch(error){message('ورود انجام نشد: '+(error?.message||'خطای ارتباطی'));}
  finally{if(button){button.disabled=false;button.textContent=button.dataset.idleLabel||'ورود';}}
 }
 async function signup(){
  const button=$('amirAuthSignup'),email=$('amirAuthEmail').value.trim().toLowerCase(),password=$('amirAuthPassword').value,name=$('amirAuthName').value.trim(),username=$('amirAuthUsername').value.trim().toLowerCase(),phone=normalizePhone($('amirAuthPhone').value),role=$('amirAuthRole').value;
  if(!client)return message('اتصال امن حساب کاربری آماده نیست.');
  if(!name||!email||!phone||password.length<8||!/^[a-z0-9_]{3,24}$/.test(username)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return message('نام کامل، آیدی معتبر، شماره موبایل، ایمیل صحیح و رمز حداقل ۸ نویسه لازم است.');
  if(button){button.disabled=true;button.dataset.idleLabel=button.textContent;button.textContent='در حال ثبت‌نام…';}
  message('در حال ساخت حساب…');
  try{
   const {data,error}=await authRequestTimeout(client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname,data:{display_name:name,username,phone,requested_role:role}}}),'ثبت‌نام');
   if(error)throw error;
   if(data.session)await loadProfile();else message(role==='teacher'?'درخواست معلم ثبت شد؛ پس از تأیید ایمیل و مدیر کل فعال می‌شود.':'حساب ساخته شد؛ ایمیل را برای تأیید بررسی کن.');
  }catch(error){message('ثبت‌نام انجام نشد: '+(error?.message||'خطای ارتباطی'));}
  finally{if(button){button.disabled=false;button.textContent=button.dataset.idleLabel||'ثبت‌نام';}}
 }
 function loadProfile(){
  if(!client)return Promise.resolve(false);
  if(profileLoadPromise)return profileLoadPromise;
  const requestId=++profileLoadSeq;
  const task=(async()=>{try{
   const authResult=await authRequestTimeout(client.auth.getUser(),'بررسی نشست ورود');
   if(requestId!==profileLoadSeq)return false;
   if(authResult?.error)throw authResult.error;
   const user=authResult?.data?.user;
   if(!user){
    profile=null;window.AmirProgress?.switchUser(null);window.AbaGrowth?.switchUser(null);
    window.dispatchEvent(new CustomEvent('amir:user-changed',{detail:{userId:null}}));render();return false;
   }
   const result=await authRequestTimeout(client.from('profiles').select('*').eq('id',user.id).single(),'دریافت پروفایل');
   if(requestId!==profileLoadSeq)return false;
   const {data,error}=result;
   if(error||!data)throw error||new Error('پروفایل این حساب پیدا نشد.');
   profile=data;
   $('amirAuthOverlay')?.classList.remove('open');
   $('amirOtpMessage')&&($('amirOtpMessage').textContent='ورود با موفقیت انجام شد.');
   try{window.AmirProgress?.switchUser(profile.id);window.AbaGrowth?.switchUser(profile.id);}catch(syncError){console.warn('Account progress initialization:',syncError);}
   try{window.dispatchEvent(new CustomEvent('amir:user-changed',{detail:{userId:profile.id}}));}catch(eventError){console.warn('Account event dispatch:',eventError);}
   try{render();}catch(renderError){console.error('Account dashboard rendering failed:',renderError);message('ورود انجام شد، اما بخشی از پنل کامل بارگذاری نشد. صفحه را یک‌بار تازه‌سازی کن.');}
   try{
    document.body.classList.add('app-entered');
    const landing=$('publicLanding');if(landing)landing.hidden=true;
    const layer=$('amirAuthOverlay');
    if(layer){layer.classList.remove('open');layer.hidden=true;layer.setAttribute('aria-hidden','true');layer.style.setProperty('display','none','important');}
    const home=$('home');
    if(home){document.querySelectorAll('.view').forEach(view=>view.classList.toggle('active',view===home));home.classList.add('active');}
    if(typeof window.showView==='function')window.showView('home');
    window.completeDanarestanEntry?.();
    if(layer){layer.classList.remove('open');layer.hidden=true;layer.setAttribute('aria-hidden','true');layer.style.setProperty('display','none','important');}
    window.scrollTo(0,0);
   }catch(entryError){console.error('App entry transition failed:',entryError);message('ورود انجام شد؛ برای نمایش صفحهٔ اصلی یک‌بار صفحه را تازه‌سازی کن.');}
   if(profile.role==='student'&&profile.approval_status==='approved')syncStudentProgress();
   if(profile.approval_status==='pending')alert('درخواست معلم در انتظار تأیید مدیر کل است.');
   if(['rejected','suspended'].includes(profile.approval_status))alert('حساب فعلاً اجازه استفاده از پنل معلم را ندارد.');
   return true;
  }catch(error){
   if(requestId===profileLoadSeq){
    $('amirOtpMessage')&&($('amirOtpMessage').textContent='نشست ساخته شد، اما ورود کامل نشد: '+(error?.message||'خطای نامشخص'));
    message('بارگذاری حساب کامل نشد: '+(error?.message||'خطای نامشخص'));
   }
   return false;
  }
 })();
 const shared=task.finally(()=>{if(profileLoadPromise===shared)profileLoadPromise=null;});
 profileLoadPromise=shared;
 return shared;
 }
 function rolePanel(id,title,html){ $(id)?.remove();const host=$('amirProfilePanels');if(!host)return null;const s=document.createElement('section');s.id=id;s.className='amir-role-panel';s.innerHTML='<h3>'+title+'</h3>'+html;host.append(s);return s;}
 function render(){
  const status=$('amirAccountStatus'),btn=$('amirAccountOpen'),summary=$('amirProfileSummary');
  if(status)status.textContent=profile?esc(profile.display_name)+' · '+({admin:'مدیر کل',teacher:'معلم',student:'دانش‌آموز'}[profile.role]||'کاربر'):'حالت مهمان · محتوای عمومی';
  if(btn)btn.textContent=profile?'خروج از حساب':'ورود / ثبت‌نام';
  if(summary)summary.innerHTML=profile?'<b>'+esc(profile.display_name)+'</b><div class="small">@'+esc(profile.username)+' · '+esc(({admin:'مدیر کل',teacher:'معلم',student:'دانش‌آموز'}[profile.role]||'کاربر'))+'</div><div class="small">وضعیت حساب: '+esc(profile.approval_status||'—')+'</div>':'<b>حالت مهمان</b><div class="small">برای دسترسی به امکانات حساب وارد شو یا ثبت‌نام کن.</div>';
  document.querySelectorAll('[data-view="teacher"]').forEach(x=>x.classList.toggle('amir-hidden-role',ready&&(!profile||!['admin','teacher'].includes(profile.role)||profile.role==='teacher'&&profile.approval_status!=='approved')));
  document.querySelectorAll('[data-view="admin"]').forEach(x=>x.classList.toggle('amir-hidden-role',!profile||profile.role!=='admin'));
  if(adminPollTimer){clearInterval(adminPollTimer);adminPollTimer=null;}
  ['amirStudentDashboard','amirTeacherDashboard','amirAdminPanel','amirPhoneLinkPanel'].forEach(id=>$(id)?.remove());
  if(profile){
   rolePanel('amirPhoneLinkPanel','اتصال شماره همراه به حساب فعلی','<p class="small">برای ورود پیامکی، شماره همراهت را به همین حساب متصل و تأیید کن. این کار حساب جدیدی نمی‌سازد.</p><label>شماره موبایل ایران</label><input id="amirPhoneLinkNumber" class="input" type="tel" inputmode="tel" placeholder="0912xxxxxxx"><button id="amirPhoneLinkSend" class="btn gold" type="button">ارسال کد برای اتصال شماره</button><label>کد پیامک</label><input id="amirPhoneLinkCode" class="input" inputmode="numeric" maxlength="8" placeholder="کد تأیید"><button id="amirPhoneLinkVerify" class="btn" type="button">تأیید و اتصال به همین حساب</button><div id="amirPhoneLinkMessage" class="amir-msg" role="status">پس از تأیید، ورود پیامکی با همین شماره برای حساب فعلی فعال می‌شود.</div>');
   $('amirPhoneLinkSend').onclick=sendPhoneLinkCode;$('amirPhoneLinkVerify').onclick=verifyPhoneLinkCode;
  }
  if(!profile||profile.approval_status!=='approved')return;
  if(profile.role==='student'){
   const s=rolePanel('amirStudentDashboard','پنل دانش‌آموز','<p class="small">محتوای عمومی برای همه یکسان است. برای پیوستن به کلاس معلم، کد دعوت را وارد کن.</p><div id="amirProgressSyncStatus" class="small" role="status">پیشرفت یادگیری پس از اتصال اینترنت همگام می‌شود.</div><label>کد دعوت کلاس</label><input id="amirJoinCode" class="input" placeholder="کد کلاس" value="'+esc(new URLSearchParams(location.search).get('join')||'')+'"><button id="amirJoinBtn" class="btn">عضویت در کلاس</button><div id="amirStudentClasses" class="amir-list-row">در حال بارگذاری کلاس‌ها…</div>');
   $('amirJoinBtn').onclick=joinClass;loadStudentClasses();
  }
  if(profile.role==='teacher'){
   const s=rolePanel('amirTeacherDashboard','پنل معلم','<p class="small">کلاس اختصاصی بساز و کد دعوت را برای دانش‌آموزانت بفرست.</p><label>نام کلاس</label><input id="amirClassTitle" class="input" placeholder="مثلاً ریاضی ششم"><div class="amir-actions"><input id="amirClassGrade" class="input" placeholder="پایه"><input id="amirClassSubject" class="input" placeholder="درس"></div><label>لینک کلاس آنلاین (اختیاری؛ Google Meet یا Zoom)</label><input id="amirClassMeeting" class="input" type="url" placeholder="https://..."><button id="amirCreateClass" class="btn">ایجاد کلاس و دریافت کد دعوت</button><div id="amirTeacherClasses" class="amir-list-row">در حال بارگذاری…</div>');
   $('amirCreateClass').onclick=createClass;loadTeacherClasses();
  }
  if(profile.role==='admin'){
   rolePanel('amirAdminPanel','مدیریت کاربران','<p class="small">اطلاعات ثبت‌نامی فقط برای مدیر کل نمایش داده می‌شود. معلم فقط آیدی و نام نمایشی اعضای کلاس خودش را می‌بیند.</p><div class="amir-notice-box"><h4>🔔 اعلان‌های مدیر کل</h4><div class="amir-actions"><button id="amirEnableAlerts" class="amir-account-btn">فعال‌سازی صدا و اعلان گوشی</button><span id="amirAlertStatus" class="small">اعلان مرورگر هنوز فعال نشده است.</span></div><div id="amirAdminNotifications">در حال بررسی اعلان‌ها…</div></div><h4>درخواست‌های معلمان</h4><div id="amirPendingTeachers">در حال بارگذاری…</div><h4>همه کاربران</h4><div id="amirAllUsers">در حال بارگذاری کاربران…</div>');
   $('amirEnableAlerts').onclick=enableAdminAlerts;
   loadAdminNotifications();
   loadAllUsers();loadPending();
   if(adminPollTimer)clearInterval(adminPollTimer);
   adminPollTimer=setInterval(()=>loadAdminNotifications(true),30000);
  }
 }

 function enableAdminAlerts(){
  const status=$('amirAlertStatus');
  try{if('Notification' in window){Notification.requestPermission().then(p=>{if(status)status.textContent=p==='granted'?'اعلان مرورگر فعال شد.':'مجوز اعلان داده نشد؛ پنل باز باشد تا هشدار داخل برنامه را ببینی.';});}else if(status)status.textContent='این مرورگر از اعلان سیستمی پشتیبانی نمی‌کند.';
   const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){const ctx=new Ctx();if(ctx.state==='suspended')ctx.resume();if(status&&(!('Notification' in window)))status.textContent+=' صدا آماده است.';window.amirAlertAudio=ctx;beepAdmin();}
  }catch(e){if(status)status.textContent='فعال‌سازی اعلان در این مرورگر ممکن نشد.';}
 }
 function beepAdmin(){try{const ctx=window.amirAlertAudio||(window.AudioContext?new AudioContext():null);if(!ctx)return;window.amirAlertAudio=ctx;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=880;gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.12,ctx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.42);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.44);}catch(e){}}
 function notifyAdmin(n){beepAdmin();if('Notification' in window&&Notification.permission==='granted'){try{const notice=new Notification(n.title||'درخواست معلم جدید',{body:n.body||'درخواست تازه‌ای ثبت شده است.',icon:'./icon-192.png',tag:'amir-'+n.id});notice.onclick=()=>{window.focus();notice.close();};}catch(e){}}}
 async function loadAdminNotifications(isPoll=false){
  const box=$('amirAdminNotifications');if(!box||!profile||profile.role!=='admin')return;
  const {data,error}=await client.from('admin_notifications').select('id,title,body,created_at,read_at').order('created_at',{ascending:false}).limit(30);
  if(error){box.textContent='اعلان‌ها هنوز راه‌اندازی نشده‌اند: '+error.message;return}
  const newlyArrived=isPoll?data.filter(n=>!n.read_at&&!knownAdminNotifications.has(n.id)):[];
  data.forEach(n=>knownAdminNotifications.add(n.id));const shortcut=$('amirProfileShortcut');if(shortcut){const unread=data.filter(n=>!n.read_at).length;shortcut.textContent=unread?'حساب کاربری · 🔔 '+fa(unread):'حساب کاربری و اعلان‌ها';shortcut.setAttribute('aria-label',unread?('حساب کاربری، '+unread+' اعلان خوانده‌نشده'):'حساب کاربری و اعلان‌ها');}
  if(newlyArrived.length){alert('🔔 درخواست جدید معلم\n'+newlyArrived[0].body);notifyAdmin(newlyArrived[0]);loadPending();}
  box.innerHTML=data.length?data.map(n=>'<div class="amir-list-row"><b>'+esc(n.title)+'</b><div>'+esc(n.body)+'</div><div class="small">'+new Date(n.created_at).toLocaleString('fa-IR')+'</div>'+(n.read_at?'':'<button class="amir-account-btn" data-notice-read="'+n.id+'">خواندم</button>')+'</div>').join(''):'اعلان جدیدی وجود ندارد.';
  box.querySelectorAll('[data-notice-read]').forEach(b=>b.onclick=async()=>{const {error}=await client.from('admin_notifications').update({read_at:new Date().toISOString()}).eq('id',b.dataset.noticeRead);if(error)alert('ثبت وضعیت اعلان ناموفق بود: '+error.message);else loadAdminNotifications();});
 }
 async function loadAllUsers(){
  const box=$('amirAllUsers');if(!box)return;const {data,error}=await client.from('profiles').select('display_name,username,email,phone,role,approval_status,created_at').order('created_at',{ascending:false}).limit(500);
  if(error){box.textContent='خطا: '+error.message;return}
  box.innerHTML=data.length?data.map(p=>'<div class="amir-list-row"><b>'+esc(p.display_name)+'</b> · @'+esc(p.username)+'<div class="small">'+esc(p.email||'')+(p.phone?' · '+esc(p.phone):'')+' · '+esc(p.role)+' · '+esc(p.approval_status)+' · '+new Date(p.created_at).toLocaleDateString('fa-IR')+'</div></div>').join(''):'هنوز کاربری ثبت‌نام نکرده است.';
 }
 async function loadPending(){
  const box=$('amirPendingTeachers');if(!box)return;const {data,error}=await client.from('profiles').select('id,display_name,username,created_at').eq('role','teacher').eq('approval_status','pending').order('created_at');
  if(error){box.textContent='خطا: '+error.message;return}
  box.innerHTML=data.length?data.map(p=>'<div class="amir-list-row"><b>'+esc(p.display_name)+' · @'+esc(p.username)+'</b><div class="amir-actions"><button class="btn" data-approve="'+p.id+'">تأیید</button><button class="btn outline" data-reject="'+p.id+'">رد</button></div></div>').join(''):'درخواستی در انتظار نیست.';
  box.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>setTeacher(b.dataset.approve,'approved'));box.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>setTeacher(b.dataset.reject,'rejected'));
 }
 async function setTeacher(id,state){const {error}=await client.rpc('admin_set_teacher_status',{p_teacher_id:id,p_status:state});if(error)alert(error.message);else{loadPending();loadAllUsers()}}
 async function createClass(){
  const title=$('amirClassTitle').value.trim();if(!title)return alert('نام کلاس را وارد کن.');
  const meetingUrl=$('amirClassMeeting').value.trim();if(meetingUrl&&(!/^https:\/\//i.test(meetingUrl)))return alert('لینک کلاس باید با https:// شروع شود.');const {data,error}=await client.from('classes').insert({teacher_id:profile.id,title,grade:$('amirClassGrade').value.trim(),subject:$('amirClassSubject').value.trim(),meeting_url:meetingUrl||null}).select('id,title,invite_code').single();
  if(error)return alert('ایجاد کلاس ناموفق بود: '+error.message);await loadTeacherClasses();alert('کلاس ساخته شد. کد دعوت: '+data.invite_code+'\\nبرای ارسال دعوت، دکمه اشتراک‌گذاری کنار کلاس را بزن.');
 }
 async function loadTeacherClasses(){
  const box=$('amirTeacherClasses');if(!box)return;const {data,error}=await client.from('classes').select('id,title,grade,subject,invite_code,meeting_url').eq('teacher_id',profile.id).order('created_at',{ascending:false});
  if(error){box.textContent=error.message;return}
  box.innerHTML=data.length?data.map(x=>'<div class="amir-list-row"><b>'+esc(x.title)+'</b><div class="small">'+esc(x.grade||'')+' · '+esc(x.subject||'')+' · کد دعوت: <b>'+esc(x.invite_code)+'</b></div>'+(x.meeting_url?'<div><a href="'+esc(x.meeting_url)+'" target="_blank" rel="noopener noreferrer">ورود به کلاس آنلاین</a></div>':'<div class="small">هنوز لینک کلاس آنلاین ثبت نشده است.</div>')+'<div class="amir-actions"><button class="amir-account-btn" data-share="'+esc(x.invite_code)+'">ارسال دعوت</button><button class="amir-account-btn" data-roster="'+x.id+'">فهرست دانش‌آموزان</button><button class="amir-account-btn" data-progress="'+x.id+'">گزارش پیشرفت</button></div><div id="amirRoster-'+x.id+'"></div><div id="amirProgress-'+x.id+'"></div></div>').join(''):'هنوز کلاسی نساخته‌ای.';
  box.querySelectorAll('[data-roster]').forEach(b=>b.onclick=()=>loadRoster(b.dataset.roster));box.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>shareInvite(b.dataset.share));box.querySelectorAll('[data-progress]').forEach(b=>b.onclick=()=>loadClassProgress(b.dataset.progress));
 }
 async function shareInvite(code){const link=location.origin+location.pathname+'?join='+encodeURIComponent(code);const text='برای عضویت در کلاس من، برنامه دانارستان را نصب کن و پس از ثبت‌نام این کد را وارد کن: '+code+'\\n'+link;if(navigator.share){try{await navigator.share({title:'دعوت به کلاس دانارستان',text,url:link});return}catch(e){}}try{await navigator.clipboard.writeText(text);alert('متن دعوت و لینک کلاس کپی شد.')}catch(e){prompt('متن دعوت را کپی کن:',text)}}
 async function loadRoster(id){const box=$('amirRoster-'+id);const {data,error}=await client.rpc('class_student_roster',{p_class_id:id});if(error){box.textContent=error.message;return}box.innerHTML=data.length?data.map(x=>'<div>'+esc(x.display_name)+' · @'+esc(x.username)+'</div>').join(''):'هنوز دانش‌آموزی عضو نشده است.'}
 async function loadClassProgress(id){
  const box=$('amirProgress-'+id);if(!box)return;box.textContent='در حال دریافت گزارش پیشرفت…';
  const {data,error}=await client.rpc('class_student_progress',{p_class_id:id});
  if(error){box.textContent='گزارش پیشرفت در دسترس نیست: '+error.message;return;}
  box.innerHTML=data.length?'<div class="small"><b>گزارش یادگیری دانش‌آموزان</b></div>'+data.map(p=>{
   const progress=p.progress||{},games=Object.values(progress.gameStats||{}),attempts=games.reduce((n,g)=>n+(Number(g.attempts)||0),0),correct=games.reduce((n,g)=>n+(Number(g.correct)||0),0);
   return '<div class="amir-list-row"><b>'+esc(p.display_name)+' · @'+esc(p.username)+'</b><div class="small">درس‌های تکمیل‌شده: '+esc((progress.done||[]).length)+' · آزمون‌های ثبت‌شده: '+esc((progress.scores||[]).length)+' · امتیاز: '+esc(progress.points||0)+' · بازی‌ها: '+esc(correct)+' پاسخ درست از '+esc(attempts)+' تلاش</div><div class="small">آخرین همگام‌سازی: '+(p.updated_at?new Date(p.updated_at).toLocaleString('fa-IR'):'هنوز ثبت نشده')+'</div></div>';
  }).join(''):'هنوز دانش‌آموزی در این کلاس عضو نشده است.';
 }
 async function joinClass(){const code=$('amirJoinCode').value.trim();if(!code)return alert('کد کلاس را وارد کن.');const {error}=await client.rpc('join_class_by_code',{p_code:code});if(error)return alert(error.message);alert('عضویت در کلاس انجام شد.');history.replaceState({},'',location.pathname);loadStudentClasses()}
 async function loadStudentClasses(){const box=$('amirStudentClasses');if(!box)return;const {data,error}=await client.from('class_members').select('class_id,classes(title,grade,subject,meeting_url)').eq('student_id',profile.id);if(error){box.textContent=error.message;return}box.innerHTML='<b>کلاس‌های من</b>'+(data.length?data.map(x=>{const c=x.classes||{};return '<div class="amir-list-row"><b>'+esc(c.title||'کلاس')+'</b><div class="small">'+esc(c.grade||'')+' · '+esc(c.subject||'')+'</div>'+(c.meeting_url&&/^https:\/\//i.test(c.meeting_url)?'<a href="'+esc(c.meeting_url)+'" target="_blank" rel="noopener noreferrer">ورود به کلاس آنلاین</a>':'<div class="small">لینک ورود هنوز توسط معلم ثبت نشده است.</div>')+'</div>'}).join(''):'<div>هنوز عضو کلاسی نیستی.</div>')}
 async function logout(){await client.auth.signOut();profile=null;window.AmirProgress?.switchUser(null);window.AbaGrowth?.switchUser(null);window.dispatchEvent(new CustomEvent('amir:user-changed',{detail:{userId:null}}));render()}
 function init(){mount();window.addEventListener('amir:progress-changed',queueProgressSync);if(!ready)return;client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}});client.auth.onAuthStateChange((_e,session)=>{if(!session){profileLoadSeq++;profileLoadPromise=null;profile=null;window.AmirProgress?.switchUser(null);window.AbaGrowth?.switchUser(null);window.dispatchEvent(new CustomEvent('amir:user-changed',{detail:{userId:null}}));render()}else setTimeout(loadProfile,0)});loadProfile()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 window.AmirAuth={get profile(){return profile},get client(){return client},get ready(){return ready},async getAccessToken(){if(!client)return null;let {data,error}=await client.auth.getSession();if(error)throw error;let session=data?.session;if(!session?.access_token)return null;const expiresAt=Number(session.expires_at||0);if(expiresAt&&expiresAt*1000<Date.now()+60000){const refreshed=await client.auth.refreshSession();if(refreshed.error)throw refreshed.error;session=refreshed.data?.session;}return session?.access_token||null;},refresh:loadProfile};
})();