/* Danarestan first-screen sign-in experience. Reuses the existing Supabase auth flows. */
(()=>{'use strict';
const css=`
/* First impression: editorial learning portal — midnight teal, pearl and warm copper. */
body:not(.app-entered) #publicLanding{min-height:100dvh;background:radial-gradient(ellipse at 8% 4%,#e2eee9 0,transparent 32%),radial-gradient(ellipse at 92% 88%,#f4e5d6 0,transparent 31%),linear-gradient(145deg,#f7f8f3,#edf2ee)}
body:not(.app-entered) #publicLanding>.pl-wrap{display:none!important}
.amir-auth-overlay.danarestan-entry{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 12% 12%,#b77d3d33,transparent 26%),radial-gradient(circle at 88% 86%,#4c9a8b30,transparent 30%),linear-gradient(135deg,#071d20f5,#102f32f4 52%,#263b39f5);backdrop-filter:blur(18px)}
.amir-auth-overlay.danarestan-entry.open{display:flex!important}
.amir-auth-overlay.danarestan-entry:not(.open){display:none!important}
.amir-auth-overlay.danarestan-entry .amir-auth-panel{position:relative;width:min(100%,940px);max-height:min(88dvh,780px);min-height:570px;display:grid;grid-template-columns:minmax(300px,.86fr) minmax(0,1.14fr);direction:rtl;border:1px solid #ffffffa8;border-radius:34px!important;overflow:hidden;background:#fffdf7!important;box-shadow:0 36px 110px #03131480,0 4px 18px #071d2038!important}
.amir-auth-overlay.danarestan-entry .amir-auth-visual{position:relative;isolation:isolate;min-height:100%;padding:34px 30px 30px;display:flex;flex-direction:column;justify-content:flex-start;overflow:hidden;background:radial-gradient(circle at 80% 72%,#e2b96822,transparent 30%),linear-gradient(155deg,#0e3938 0%,#155b53 56%,#a0783b 145%);color:#fff}
.amir-auth-overlay.danarestan-entry .amir-auth-visual:before{content:"";position:absolute;z-index:-1;width:330px;height:330px;left:-150px;top:18%;border:1px solid #ffffff2d;border-radius:50%;box-shadow:0 0 0 26px #ffffff09,0 0 0 54px #ffffff07,0 0 0 82px #ffffff05}
.amir-auth-overlay.danarestan-entry .amir-auth-visual:after{content:"";position:absolute;z-index:-1;width:190px;height:190px;right:-88px;bottom:-78px;border-radius:48%;background:linear-gradient(145deg,#e8c47755,#fff0);transform:rotate(28deg)}
.amir-auth-overlay.danarestan-entry .amir-auth-brand{display:flex;align-items:center;gap:12px;font-size:19px;font-weight:900;color:#fff}
.amir-auth-overlay.danarestan-entry .amir-auth-brand img{width:49px;height:49px;border-radius:16px;object-fit:cover;border:1px solid #fff8;box-shadow:0 8px 20px #001b1a55}
.amir-auth-overlay.danarestan-entry .amir-auth-brand small{display:block;color:#d8e9df;font-size:10px;font-weight:500;letter-spacing:.2px}
.amir-auth-overlay.danarestan-entry .amir-auth-visual h2{position:relative;z-index:2;margin:46px 0 8px;max-width:390px;color:#fff;font-size:clamp(23px,3vw,31px);line-height:1.65;font-weight:900}
.amir-auth-overlay.danarestan-entry .amir-auth-visual p{position:relative;z-index:2;max-width:330px;margin:0;color:#dcebe4;font-size:13px;line-height:2}
.amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){position:absolute;z-index:1;left:12px;bottom:4px;width:min(83%,330px);height:230px;object-fit:contain;filter:drop-shadow(0 18px 18px #001b1b50)}
.amir-auth-overlay.danarestan-entry .amir-auth-content{min-width:0;max-height:100%;overflow:auto;overscroll-behavior:contain;padding:34px clamp(22px,4vw,48px) 30px;background:linear-gradient(160deg,#fffefa,#f8f8f1)}
.amir-auth-overlay.danarestan-entry .amir-auth-chiprow{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 17px}
.amir-auth-overlay.danarestan-entry .amir-auth-chip{padding:7px 11px;border:1px solid #dce9df;border-radius:99px;background:#edf5ef;color:#245c50;font-size:10px;font-weight:800}
.amir-auth-overlay.danarestan-entry .amir-entry-mode-switch{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:5px;margin:0 0 18px;border:1px solid #e4e9df;border-radius:16px;background:#eff2eb}
.amir-auth-overlay.danarestan-entry .amir-entry-mode-switch button{min-height:46px;border:0;border-radius:12px;background:transparent;color:#68776e;font:800 12px Vazirmatn,Tahoma,sans-serif;transition:background .2s,box-shadow .2s,color .2s}
.amir-auth-overlay.danarestan-entry .amir-entry-mode-switch button.active{background:#fffefa;color:#14574d;box-shadow:0 4px 14px #173f3517,inset 0 0 0 1px #dce6dc}
.amir-auth-overlay.danarestan-entry .amir-auth-panel label{display:block;margin:11px 0 5px;color:#405b51;font-size:11px;font-weight:800}
.amir-auth-overlay.danarestan-entry .amir-auth-panel input,.amir-auth-overlay.danarestan-entry .amir-auth-panel select{width:100%;min-height:47px;padding:11px 13px;border:1px solid #dce5dc;border-radius:13px;background:#fff;color:#233d35;font:500 13px Vazirmatn,Tahoma,sans-serif;transition:border-color .18s,box-shadow .18s,background .18s}
.amir-auth-overlay.danarestan-entry .amir-auth-panel input:focus,.amir-auth-overlay.danarestan-entry .amir-auth-panel select:focus{outline:0;border-color:#318678;background:#fff;box-shadow:0 0 0 4px #31867819}
.amir-auth-overlay.danarestan-entry .amir-auth-fieldgrid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.amir-auth-overlay.danarestan-entry .amir-auth-hint{display:flex;gap:8px;align-items:flex-start;margin:13px 0;padding:11px 13px;border:1px solid #eadbb7;border-radius:13px;background:#fbf5e6;color:#745c2a;font-size:10px;line-height:1.9}
.amir-auth-overlay.danarestan-entry .amir-msg{margin-top:14px;padding:11px 13px;border:1px solid #dce8df;border-radius:13px;background:#f0f5ef;color:#4d655a;font-size:11px;line-height:1.9}
.amir-auth-overlay.danarestan-entry .amir-actions{display:flex;gap:9px;flex-wrap:wrap;margin:14px 0 0}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .amir-actions button{min-height:47px;flex:1;min-width:110px;border:0;border-radius:13px;font:800 12px Vazirmatn,Tahoma,sans-serif;transition:transform .16s,filter .16s}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .amir-actions button:active{transform:translateY(1px) scale(.985)}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .btn{background:linear-gradient(120deg,#14584f,#278777);color:#fff;box-shadow:0 7px 17px #17645426}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .btn.gold{background:linear-gradient(120deg,#f1d58d,#d4a64e);color:#354238;box-shadow:0 7px 17px #a47a2b24}
.amir-auth-overlay.danarestan-entry .amir-auth-panel .btn.outline{background:#edf2ec;color:#34564a;border:1px solid #dce6dc}
.amir-auth-overlay.danarestan-entry .amir-role-panel{padding:14px;border:1px solid #dfe8df;border-radius:18px;background:#f7f9f3}
.amir-auth-overlay.danarestan-entry .amir-auth-mode{display:flex;gap:7px;padding:5px;border-radius:14px;background:#eef2eb}
.amir-auth-overlay.danarestan-entry .amir-auth-mode button{flex:1;border:0;border-radius:10px;padding:9px 7px;background:transparent;color:#68776e;font:700 11px Vazirmatn,Tahoma,sans-serif}
.amir-auth-overlay.danarestan-entry .amir-auth-mode button.active{background:#fff;color:#14574d;box-shadow:0 3px 12px #1c315014}
@media(max-width:720px){
 .amir-auth-overlay.danarestan-entry{padding:0;align-items:stretch}
 .amir-auth-overlay.danarestan-entry .amir-auth-panel{width:100%;height:100dvh;max-height:100dvh;min-height:0;display:flex;flex-direction:column;border:0;border-radius:0!important;box-shadow:none!important}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual{flex:0 0 205px;min-height:205px;padding:18px 21px 14px;border-radius:0 0 28px 28px}
 .amir-auth-overlay.danarestan-entry .amir-auth-brand img{width:42px;height:42px}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual h2{max-width:75%;margin:22px 0 4px;font-size:21px;line-height:1.55}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual p{max-width:72%;font-size:10px;line-height:1.8}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){left:0;bottom:0;width:38%;height:145px}
 .amir-auth-overlay.danarestan-entry .amir-auth-content{flex:1;min-height:0;max-height:none;padding:17px 20px calc(22px + env(safe-area-inset-bottom))}
 .amir-auth-overlay.danarestan-entry .amir-auth-chiprow{gap:5px;margin-bottom:12px}
 .amir-auth-overlay.danarestan-entry .amir-auth-chip{padding:5px 8px;font-size:9px}
 .amir-auth-overlay.danarestan-entry .amir-entry-mode-switch{margin-bottom:12px}
 .amir-auth-overlay.danarestan-entry .amir-entry-mode-switch button{min-height:42px}
 .amir-auth-overlay.danarestan-entry .amir-auth-fieldgrid{grid-template-columns:1fr}
}
@media(max-height:740px) and (min-width:721px){
 .amir-auth-overlay.danarestan-entry .amir-auth-panel{min-height:0;max-height:94dvh}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual h2{margin-top:26px}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){height:190px}
 .amir-auth-overlay.danarestan-entry .amir-auth-content{padding-top:22px;padding-bottom:20px}
}
@media(prefers-reduced-motion:no-preference){
 .amir-auth-overlay.danarestan-entry .amir-auth-panel{animation:danarestanEntryRise .42s cubic-bezier(.2,.75,.25,1) both}
 .amir-auth-overlay.danarestan-entry .amir-auth-visual img:not(.amir-auth-brand img){animation:danarestanArtFloat 6s ease-in-out infinite}
 @keyframes danarestanEntryRise{from{opacity:0;transform:translateY(22px) scale(.985)}to{opacity:1;transform:none}}
 @keyframes danarestanArtFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
}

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
 overlay.setAttribute('aria-hidden','false');
 document.documentElement.classList.add('danarestan-auth-ready');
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