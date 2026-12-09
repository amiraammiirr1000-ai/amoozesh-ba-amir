/* First-launch account activation, then guided welcome for دانارستان | آموزش با امیر. */
(()=>{'use strict';
const slides=[
 {icon:'🎓',title:'به دانارستان خوش آمدی',body:'یک فضای یادگیری برای پایه‌های اول تا ششم و آموزش زبان انگلیسی؛ با درس، تمرین، آزمون و ابزارهای کمک‌آموزشی.'},
 {icon:'📚',title:'درس‌ها و منابع آموزشی',body:'از بخش پایه‌ها، درس‌ها و کاربرگ‌ها را پیدا کن. فرهنگ لغت فارسی و انگلیسی، فلش‌کارت‌ها، فایل‌های آفلاین و محتوای تکمیلی هم در دسترس‌اند.'},
 {icon:'🧠',title:'تمرین و یادگیری هوشمند',body:'با آزمون‌ها، بازیگاه ریاضی، ابزارهای یادگیری و معلم هوشمند تمرین کن. پیشرفتت را دنبال کن و هرجا نیاز داشتی به راهنمایی برگرد.'},
 {icon:'👤',title:'حساب کاربری و راهنما',body:'شماره تلفن با کد پیامکی تأیید می‌شود و آیدی انتخابی، شناسه یکتای حساب توست. معلم‌ها پس از ثبت‌نام باید تأیید مدیر را دریافت کنند.'}
];
function start(){
 if(document.getElementById('abaWelcomeTour'))return;
 let seen=false;try{seen=localStorage.getItem('aba-welcome-tour-v1')==='done'}catch{}if(seen)return;
 let finished=false;
 function finishTour(){if(finished)return;finished=true;try{localStorage.setItem('aba-welcome-tour-v1','done')}catch{}document.getElementById('abaWelcomeTour')?.remove();}
 function showTour(){
  if(finished||document.getElementById('abaWelcomeTour'))return;
  document.getElementById('abaAccountGate')?.remove();
  let step=0;const root=document.createElement('div');root.id='abaWelcomeTour';root.dir='rtl';
  root.innerHTML='<style>@keyframes danarFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}#abaWelcomeTour{position:fixed;inset:0;z-index:10001;background:linear-gradient(145deg,#102f48f5,#244d70f5);display:grid;place-items:center;padding:20px;color:#18313d;font-family:Vazirmatn,Tahoma,sans-serif}#abaWelcomeTour .panel{background:#fff;border-radius:26px;padding:22px;max-width:470px;width:100%;box-shadow:0 24px 80px #06192a66;overflow:hidden}#abaWelcomeTour .brand{display:flex;align-items:center;gap:10px;margin-bottom:12px;color:#123b50}#abaWelcomeTour .brand img{width:42px;height:42px;border-radius:13px}#abaWelcomeTour .brand small{display:block;color:#718391;font-size:10px}#abaWelcomeTour .hero{width:100%;height:132px;object-fit:cover;border-radius:18px;margin:0 0 16px;animation:danarFloat 6s ease-in-out infinite}#abaWelcomeTour .art{font-size:48px;background:#edf5f8;width:88px;height:88px;border-radius:24px;display:grid;place-items:center;margin-bottom:18px}#abaWelcomeTour h1{font-size:23px;margin:0 0 10px;color:#123b50}#abaWelcomeTour p{line-height:2;color:#566b78;min-height:110px}#abaWelcomeTour .dots{display:flex;gap:7px;margin:18px 0}#abaWelcomeTour .dots i{height:6px;flex:1;background:#e4ebef;border-radius:9px}#abaWelcomeTour .dots i.on{background:#e8b94e}#abaWelcomeTour .actions{display:flex;gap:9px}#abaWelcomeTour button{border:0;border-radius:12px;padding:12px 16px;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer}#abaWelcomeTour .next{background:#123b50;color:white;flex:1}#abaWelcomeTour .skip{background:#edf2f5;color:#456}</style><div class="panel"><div class="brand"><img src="./icon.svg" alt="نشان دانارستان"><div><b>دانارستان</b><small>آموزش با امیر</small></div></div><img class="hero" src="./study-hero.svg" alt="فضای رنگارنگ یادگیری"><div class="art" id="abaTourIcon"></div><h1 id="abaTourTitle"></h1><p id="abaTourBody"></p><div class="dots" id="abaTourDots"></div><div class="actions"><button class="skip" id="abaTourSkip">رد کردن راهنما</button><button class="next" id="abaTourNext">بعدی</button></div></div>';
  document.body.append(root);
  function render(){const s=slides[step];root.querySelector('#abaTourIcon').textContent=s.icon;root.querySelector('#abaTourTitle').textContent=s.title;root.querySelector('#abaTourBody').textContent=s.body;root.querySelector('#abaTourDots').innerHTML=slides.map((_,i)=>'<i class="'+(i===step?'on':'')+'"></i>').join('');root.querySelector('#abaTourNext').textContent=step===slides.length-1?'پایان راهنما':'بعدی';}
  root.querySelector('#abaTourNext').onclick=()=>{if(step<slides.length-1){step++;render()}else finishTour()};
  root.querySelector('#abaTourSkip').onclick=finishTour;render();
 }
 function showGate(){
  if(finished||document.getElementById('abaAccountGate')||document.getElementById('abaWelcomeTour'))return;
  if(window.AmirAuth?.profile){showTour();return;}
  const gate=document.createElement('div');gate.id='abaAccountGate';gate.dir='rtl';
  gate.innerHTML='<style>@keyframes danarFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}#abaAccountGate{position:fixed;inset:0;z-index:10000;background:linear-gradient(145deg,#102f48f7,#244d70f7);display:grid;place-items:center;padding:20px;font-family:Vazirmatn,Tahoma,sans-serif;color:#18313d}#abaAccountGate .panel{width:min(100%,460px);background:#fff;border-radius:26px;padding:22px;box-shadow:0 24px 80px #06192a66;overflow:hidden}#abaAccountGate .brand{display:flex;align-items:center;gap:10px;margin-bottom:12px;color:#123b50}#abaAccountGate .brand img{width:44px;height:44px;border-radius:14px}#abaAccountGate .brand small{display:block;color:#718391;font-size:10px}#abaAccountGate .hero{width:100%;height:145px;object-fit:cover;border-radius:18px;margin:0 0 15px;animation:danarFloat 6s ease-in-out infinite}#abaAccountGate .icon{font-size:42px;width:78px;height:78px;border-radius:22px;background:#edf5f8;display:grid;place-items:center;margin-bottom:14px}#abaAccountGate h1{font-size:22px;color:#123b50;margin:0 0 8px}#abaAccountGate p{font-size:13px;line-height:2;color:#566b78}#abaAccountGate .actions{display:grid;gap:9px;margin-top:18px}#abaAccountGate button{font-family:inherit;font-weight:700;font-size:14px;border:0;border-radius:12px;padding:12px;cursor:pointer}#abaAccountGate .primary{background:#123b50;color:#fff}#abaAccountGate .secondary{background:#edf2f5;color:#345}#abaAccountGate .guest{background:transparent;color:#60737d;text-decoration:underline}</style><div class="panel"><div class="brand"><img src="./icon.svg" alt="نشان دانارستان"><div><b>دانارستان</b><small>آموزش با امیر</small></div></div><img class="hero" src="./assets/illustrations/hero-learning.svg" alt="محیط آموزشی دانارستان"><div class="icon">🔐</div><h1>شروع با حساب کاربری</h1><p>برای ذخیره پیشرفت و استفاده از امکانات حساب، شماره تلفنت را با کد پیامکی تأیید کن و یک آیدی یکتا بساز. بعد از ورود، راهنمای کوتاه بخش‌های برنامه نمایش داده می‌شود.</p><div class="actions"><button class="primary" id="abaGateSms">ثبت‌نام / ورود با پیامک</button><button class="secondary" id="abaGateEmail">ورود یا ثبت‌نام با ایمیل</button><button class="guest" id="abaGateGuest">فعلاً بدون حساب، مشاهده برنامه</button></div></div>';
  document.body.append(gate);
  gate.querySelector('#abaGateSms').onclick=()=>{document.getElementById('amirAccountOpen')?.click();setTimeout(()=>document.getElementById('amirPhoneMode')?.click(),180);};
  gate.querySelector('#abaGateEmail').onclick=()=>document.getElementById('amirAccountOpen')?.click();
  gate.querySelector('#abaGateGuest').onclick=showTour;
 }
 window.addEventListener('amir:user-changed',event=>{if(event.detail?.userId)showTour()});
 if(window.AmirAuth?.profile)showTour();
 else if(document.body.classList.contains('app-entered'))setTimeout(showGate,900);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,250),{once:true});else setTimeout(start,250);
})();