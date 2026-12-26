/* Danarestan first-screen sign-in experience. Reuses the existing Supabase auth flows. */
(()=>{'use strict';
const css=`
body:not(.app-entered) #publicLanding{min-height:100dvh;background:radial-gradient(circle at 12% 8%,#dce9ff 0,transparent 28%),radial-gradient(circle at 90% 90%,#fce7d6 0,transparent 30%),linear-gradient(145deg,#f4f8ff,#eef4f8)}
body:not(.app-entered) #publicLanding>.pl-wrap{display:none!important}
.amir-auth-overlay.danarestan-entry{position:fixed;inset:0;z-index:99999;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,#0e3446f2,#233c70f2 58%,#654b91f2);backdrop-filter:blur(14px)}
.amir-auth-overlay.danarestan-entry.open{display:flex!important}
.amir-auth-overlay.danarestan-entry:not(.open){display:none!important}
.amir-auth-overlay.danarestan-entry .amir-auth-panel{width:min(100%,560px);max-height:min(94dvh,900px);min-height:0;border-radius:30px!important;overflow:hidden;display:flex;flex-direction:column}
.amir-auth-overlay.danarestan-entry .amir-auth-visual{min-height:190px;padding:23px 25px 18px;background:linear-gradient(115deg,#073f42,#126d69 58%,#6357a6)}
.amir-auth-overlay.danarestan-entry .amir-auth-visual h2{font-size:clamp(20px,4vw,25px);margin-top:17px}
.amir-auth-overlay.danarestan-entry .amir-auth-visual p{font-size:12px;max-width:72%}
.amir-auth-overlay.danarestan-entry .amir-auth-content{overflow:auto;overscroll-behavior:contain}
.amir-entry-mode-switch{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:5px;margin:0 0 13px;border-radius:15px;background:#edf2f8}
.amir-entry-mode-switch button{min-height:43px;border:0;border-radius:11px;background:transparent;color:#65758a;font:800 12px Vazirmatn,Tahoma,sans-serif}
.amir-entry-mode-switch button.active{background:#fff;color:#174f58;box-shadow:0 3px 12px #173d501c}
.amir-auth-overlay.danarestan-entry .amir-auth-chip{background:#e9f7f4;color:#17635b}
.amir-auth-overlay.danarestan-entry .amir-auth-panel input,.amir-auth-overlay.danarestan-entry .amir-auth-panel select{min-height:46px}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .amir-actions button{min-height:46px}
.amir-auth-overlay.danarestan-entry #amirAuthClose{display:none!important}
.amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){width:145px;height:128px}
@media(max-width:600px){
 .amir-auth-overlay.danarestan-entry{padding:0;align-items:stretch}
 .amir-auth-overlay.danarestan-entry .amir-auth-panel{width:100%;height:100dvh;max-height:100dvh;border-radius:0!important;border:0;box-shadow:none!important}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual{min-height:185px;padding:20px 19px 15px;border-radius:0 0 26px 26px}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){width:118px;height:108px;left:8px}
 .amir-auth-overlay.danarestan-entry .amir-auth-content{padding:17px 18px calc(22px + env(safe-area-inset-bottom))}
 .amir-auth-overlay.danarestan-entry .amir-auth-chiprow{gap:5px}
 .amir-auth-overlay.danarestan-entry .amir-auth-chip{font-size:9px;padding:5px 8px}
 .amir-auth-overlay.danarestan-entry .amir-auth-fieldgrid{grid-template-columns:1fr}
}
@media(prefers-reduced-motion:no-preference){.amir-auth-overlay.danarestan-entry .amir-auth-panel{animation:danarestanEntryRise .35s cubic-bezier(.2,.75,.25,1) both}@keyframes danarestanEntryRise{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:none}}}
`;
function setup(){
 const overlay=document.getElementById('amirAuthOverlay');
 if(!overlay||overlay.dataset.entryReady==='1')return false;
 const st=document.createElement('style');st.id='danarestanEntryV1Styles';st.textContent=css;document.head.append(st);
 overlay.classList.add('danarestan-entry');overlay.dataset.entryReady='1';
 if(!window.__danarestanEntryCompletionPatched){
  const previousComplete=window.completeDanarestanEntry;
  window.completeDanarestanEntry=function(){
   const layer=document.getElementById('amirAuthOverlay');
   if(layer){layer.classList.remove('open');layer.setAttribute('aria-hidden','true');}
   document.body.classList.add('app-entered');
   const landing=document.getElementById('publicLanding');if(landing)landing.hidden=true;
   if(typeof window.showView==='function')window.showView('home');
   if(typeof previousComplete==='function')previousComplete();
   window.scrollTo(0,0);
  };
  window.__danarestanEntryCompletionPatched=true;
 }
 const emailFields=document.getElementById('amirEmailAuthFields');
 if(emailFields){
  const mode=document.createElement('div');mode.className='amir-entry-mode-switch';mode.innerHTML='<button type="button" data-entry-mode="login" class="active" aria-pressed="true">ورود به حساب</button><button type="button" data-entry-mode="signup" aria-pressed="false">ساخت حساب جدید</button>';
  emailFields.prepend(mode);
  const grids=emailFields.querySelectorAll('.amir-auth-fieldgrid');
  const signupOnly=[];
  if(grids[0])signupOnly.push(grids[0]);
  if(grids[1]?.children[0])signupOnly.push(grids[1].children[0]);
  const labels=[...emailFields.querySelectorAll('label')];
  const roleLabel=labels.find(x=>x.textContent.includes('نوع حساب'));
  if(roleLabel){signupOnly.push(roleLabel);if(roleLabel.nextElementSibling)signupOnly.push(roleLabel.nextElementSibling);}
  const hint=emailFields.querySelector('.amir-auth-hint');if(hint)signupOnly.push(hint);
  const setMode=value=>{
   const signup=value==='signup';
   signupOnly.forEach(el=>el.classList.toggle('hidden',!signup));
   mode.querySelectorAll('button').forEach(b=>{const active=b.dataset.entryMode===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
   const login=document.getElementById('amirAuthLogin'),create=document.getElementById('amirAuthSignup');
   if(login){login.textContent='ورود';login.hidden=signup;}
   if(create){create.textContent='ثبت‌نام و ساخت حساب';create.hidden=!signup;}
   const msg=document.getElementById('amirAuthMessage');
   if(msg)msg.textContent=signup?'نام، آیدی، شماره موبایل، ایمیل و رمز عبور را وارد کن.':'ایمیل و رمز عبور حساب خود را وارد کن یا از ورود پیامکی استفاده کن.';
  };
  mode.addEventListener('click',e=>{const b=e.target.closest('button[data-entry-mode]');if(b)setMode(b.dataset.entryMode)});
  const login=document.getElementById('amirAuthLogin'),create=document.getElementById('amirAuthSignup');
  if(login)login.addEventListener('click',()=>setMode('login'));
  if(create)create.addEventListener('click',()=>setMode('signup'));
  setMode('login');
 }
 overlay.classList.add('open');
 const closeButton=document.getElementById('amirAuthClose');if(closeButton)closeButton.hidden=true;
 overlay.addEventListener('click',e=>{if(e.target===overlay){e.stopImmediatePropagation();e.preventDefault();}},{capture:true});
 return true;
}
if(setup())return;
const observer=new MutationObserver(()=>{if(setup())observer.disconnect()});
observer.observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',()=>{setup();setTimeout(setup,250)},{once:true});
setTimeout(setup,0);
})();