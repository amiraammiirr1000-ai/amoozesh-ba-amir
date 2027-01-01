/* Danarestan native classroom: enrollment, teacher controls and embedded RealtimeKit meetings. */
(()=>{'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API_KEY='amirTutorEndpointV10',DEFAULT_API='https://amoozesh-ba-amir-ai.amir-aammiirr-1000.workers.dev';
let activeMeeting=null,activeJitsi=null;
const base=()=>String(localStorage.getItem(API_KEY)||DEFAULT_API).replace(/\/+$/,'');
function mount(){
 const main=document.querySelector('main.content');if(!main||$('onlineClassroom'))return;
 const view=document.createElement('section');view.id='onlineClassroom';view.className='view';
 view.innerHTML='<div class="section-head"><div><h2>کلاس زنده دانارستان</h2><p class="small">کلاس تصویری و صوتی، بدون خروج از برنامه</p></div><div class="btnrow"><button class="btn outline" id="abaClassroomRefresh" type="button">به‌روزرسانی</button><span class="tag">کلاس زنده با اشتراک کامل</span></div></div><div class="card aba-live-hero"><div class="aba-live-icon">◉</div><div><b>کلاس آنلاین، همین‌جا</b><p>تصویر و صدا، گفت‌وگو، حضور دانش‌آموزان و اشتراک‌گذاری صفحه؛ ویژه کاربران دارای اشتراک کامل.</p></div></div><div id="abaClassroomContent" class="card">در حال بررسی حساب کاربری…</div><div id="abaMeetingStage" class="aba-meeting-stage" hidden><div class="aba-meeting-top"><div><b id="abaMeetingTitle">کلاس زنده</b><small id="abaMeetingSub">اتصال امن دانارستان</small></div><button class="btn outline" id="abaMeetingClose" type="button">بازگشت به کلاس‌ها</button></div><div id="abaMeetingMount"></div></div><style>#onlineClassroom .aba-live-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,#172e58,#4b48a8 62%,#d66a9a);color:#fff;border:0}#onlineClassroom .aba-live-hero p{margin:4px 0 0;color:#e8eaff;font-size:12px}#onlineClassroom .aba-live-icon{width:54px;height:54px;flex:0 0 54px;border-radius:18px;background:#ffffff22;display:grid;place-items:center;font-size:30px}#onlineClassroom .aba-class-card{border:1px solid var(--line);border-radius:16px;padding:13px;margin:10px 0;background:var(--white)}#onlineClassroom .aba-class-card h4{margin:0 0 3px;font-size:14px}#onlineClassroom .aba-class-meta{font-size:11px;color:var(--muted);margin:0 0 10px}#onlineClassroom .aba-status{display:inline-block;border-radius:20px;padding:3px 9px;font-size:10px;background:#eef2ff;color:#3730a3;margin:0 4px 0 0}#onlineClassroom .aba-status.live{background:#dcfce7;color:#166534}#onlineClassroom .aba-status.ended{background:#f1f5f9;color:#475569}#onlineClassroom .aba-create-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}#onlineClassroom .wide{grid-column:1/-1}#onlineClassroom .aba-meeting-stage{position:fixed;inset:0;z-index:9999;background:#101827;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);overflow:auto}#onlineClassroom .aba-meeting-top{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#172238;color:#fff}#onlineClassroom .aba-meeting-top small{display:block;color:#b8c5d8;font-size:10px}#onlineClassroom #abaMeetingMount{height:calc(100dvh - 64px);min-height:520px}#onlineClassroom rtk-meeting{display:block;width:100%;height:100%;min-height:520px}#onlineClassroom .aba-empty{padding:14px;border:1px dashed var(--line);border-radius:14px;color:var(--muted);font-size:12px}@media(max-width:420px){#onlineClassroom .aba-create-grid{grid-template-columns:1fr}}</style>';
 main.append(view);view.addEventListener('click',click);$('abaMeetingClose').onclick=closeMeeting;$('abaClassroomRefresh').onclick=render;render();
}
async function token(){return await window.AmirAuth?.getAccessToken?.();}
async function api(path,payload){
 const t=await token();if(!t)throw new Error('ابتدا وارد حساب کاربری شو.');
 const r=await fetch(base()+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+t,'Accept':'application/json'},body:JSON.stringify(payload||{}),cache:'no-store'});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||('خطای سرور '+r.status));return d;
}
function status(s){return s==='live'?'<span class="aba-status live">● کلاس در حال برگزاری</span>':s==='ended'?'<span class="aba-status ended">پایان‌یافته</span>':'<span class="aba-status">آماده شروع</span>';}
async function render(){
 const box=$('abaClassroomContent');if(!box)return;
 const a=window.AmirAuth,p=a?.profile,client=a?.client;
 if(!p){box.innerHTML='<h3>ورود به دانارستان</h3><p class="small">برای ساخت کلاس یا پیوستن به کلاس معلم، وارد حساب کاربری شو.</p><button class="btn gold" id="abaClassroomLogin" type="button">ورود / ثبت‌نام</button>';$('abaClassroomLogin').onclick=()=>window.showView?.('profile');return;}
 if(!client||!a.ready){box.textContent='اتصال حساب آنلاین در دسترس نیست؛ اینترنت و تنظیمات حساب را بررسی کن.';return;}
 if(['teacher','admin','super_admin','superadmin','owner'].includes(p.role)){
  box.innerHTML='<h3>ساخت کلاس جدید</h3><p class="small">با ساخت کلاس، اتاق زنده و کد دعوت هم ایجاد می‌شود.</p><form id="abaCreateClassForm"><div class="aba-create-grid"><input class="input wide" id="abaNewClassTitle" maxlength="100" required placeholder="عنوان کلاس؛ مثلاً ریاضی ششم"><select class="input" id="abaNewClassGrade"><option value="ششم">پایه ششم</option><option value="پنجم">پایه پنجم</option><option value="چهارم">پایه چهارم</option><option value="سوم">پایه سوم</option><option value="دوم">پایه دوم</option><option value="اول">پایه اول</option><option value="عمومی">عمومی</option></select><input class="input" id="abaNewClassSubject" maxlength="60" placeholder="درس / موضوع"><input class="input wide" id="abaNewClassStart" type="datetime-local"><button class="btn gold wide" id="abaCreateClassBtn" type="submit">＋ ساخت کلاس و اتاق زنده</button></div></form><hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>کلاس‌های من</h3><div id="abaMyClassList" class="small">در حال دریافت کلاس‌ها…</div>';
  $('abaCreateClassForm').onsubmit=createClass;
  const list=$('abaMyClassList'),res=await client.from('classes').select('id,title,grade,subject,invite_code,live_status,starts_at').eq('teacher_id',p.id).order('created_at',{ascending:false});
  if(res.error){list.textContent='دریافت کلاس‌ها ناموفق بود: '+res.error.message;return;}
  list.innerHTML=res.data?.length?res.data.map(c=>'<article class="aba-class-card"><h4>'+esc(c.title)+'</h4><p class="aba-class-meta">'+esc(c.grade||'—')+' · '+esc(c.subject||'بدون موضوع')+'</p>'+status(c.live_status)+'<p class="small">کد دعوت: <b>'+esc(c.invite_code||'—')+'</b> <button class="btn outline" type="button" data-copy="'+esc(c.invite_code||'')+'">کپی کد</button></p><div class="btnrow"><button class="btn gold" type="button" data-enter="'+esc(c.id)+'">ورود و شروع کلاس</button>'+(c.live_status==='live'?'<button class="btn outline" type="button" data-end="'+esc(c.id)+'">پایان کلاس برای همه</button>':'')+'</div></article>').join(''):'<div class="aba-empty">هنوز کلاسی نساخته‌ای. از فرم بالا اولین کلاس را ایجاد کن.</div>';
 }else if(p.role==='student'){
  box.innerHTML='<h3>پیوستن به کلاس معلم</h3><p class="small">کد دعوتی را که معلم برایت فرستاده وارد کن.</p><div class="toolbar"><input id="abaJoinClassCode" class="input" maxlength="24" placeholder="کد دعوت کلاس" autocomplete="off"><button class="btn gold" id="abaJoinClassBtn" type="button">عضویت</button></div><hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>کلاس‌های من</h3><div id="abaMyClassList" class="small">در حال دریافت کلاس‌ها…</div>';
  $('abaJoinClassBtn').onclick=joinByCode;
  const list=$('abaMyClassList'),res=await client.from('class_members').select('class_id,classes(id,title,grade,subject,live_status,starts_at)').eq('student_id',p.id);
  if(res.error){list.textContent='دریافت کلاس‌ها ناموفق بود: '+res.error.message;return;}
  const rows=(res.data||[]).map(x=>x.classes).filter(Boolean);
  list.innerHTML=rows.length?rows.map(c=>'<article class="aba-class-card"><h4>'+esc(c.title)+'</h4><p class="aba-class-meta">'+esc(c.grade||'—')+' · '+esc(c.subject||'بدون موضوع')+'</p>'+status(c.live_status)+'<div class="btnrow">'+(c.live_status==='live'?'<button class="btn gold" type="button" data-enter="'+esc(c.id)+'">ورود به کلاس زنده</button>':'<button class="btn outline" type="button" disabled>منتظر شروع معلم</button>')+'</div></article>').join(''):'<div class="aba-empty">هنوز عضو کلاسی نیستی. کد دعوت معلمت را وارد کن.</div>';
 }else{box.innerHTML='<h3>دسترسی مدیر</h3><p class="small">برای حضور در کلاس، از حساب معلم یا دانش‌آموز عضو کلاس استفاده کن.</p>';}
}
async function createClass(e){
 e.preventDefault();const b=$('abaCreateClassBtn');b.disabled=true;b.textContent='در حال ساخت کلاس…';
 try{const starts=$('abaNewClassStart').value,d=await api('/api/classroom/create',{title:$('abaNewClassTitle').value.trim(),grade:$('abaNewClassGrade').value,subject:$('abaNewClassSubject').value.trim(),startsAt:starts?new Date(starts).toISOString():null});alert('کلاس ساخته شد. کد دعوت در فهرست کلاس‌ها نمایش داده می‌شود.');$('abaCreateClassForm').reset();await render();}
 catch(err){alert(err.message||'ساخت کلاس انجام نشد.');}finally{b.disabled=false;b.textContent='＋ ساخت کلاس و اتاق زنده';}
}
async function joinByCode(){
 const input=$('abaJoinClassCode'),code=input?.value.trim();if(!code)return alert('کد دعوت را وارد کن.');const b=$('abaJoinClassBtn');b.disabled=true;
 try{const {error}=await window.AmirAuth.client.rpc('join_class_by_code',{p_code:code});if(error)throw error;input.value='';alert('عضویت در کلاس با موفقیت انجام شد.');await render();}
 catch(err){alert('عضویت انجام نشد: '+(err.message||'خطای نامشخص'));}finally{b.disabled=false;}
}
async function click(e){
 const cp=e.target.closest('[data-copy]');if(cp){try{await navigator.clipboard.writeText(cp.dataset.copy);cp.textContent='کپی شد ✓';}catch{prompt('کد دعوت را کپی کن:',cp.dataset.copy);}return;}
 const enter=e.target.closest('[data-enter]');if(enter){enter.disabled=true;enter.textContent='در حال اتصال…';try{const d=await api('/api/classroom/join',{classId:enter.dataset.enter});await openMeeting(d);}catch(err){alert(err.message||'ورود به کلاس ناموفق بود.');}finally{enter.disabled=false;enter.textContent=['teacher','admin','super_admin','superadmin','owner'].includes(window.AmirAuth?.profile?.role)?'ورود و شروع کلاس':'ورود به کلاس زنده';}return;}
 const end=e.target.closest('[data-end]');if(end){if(!confirm('کلاس برای همه دانش‌آموزان پایان یابد؟'))return;end.disabled=true;try{await api('/api/classroom/end',{classId:end.dataset.end});await closeMeeting();await render();alert('کلاس برای همه پایان یافت.');}catch(err){alert(err.message||'پایان کلاس انجام نشد.');}finally{end.disabled=false;}}
}
function loadScript(src){return new Promise((resolve,reject)=>{const found=[...document.scripts].find(s=>s.src===src);if(found){if(found.dataset.loaded==='1')return resolve();found.addEventListener('load',resolve,{once:true});found.addEventListener('error',reject,{once:true});return;}const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>{s.dataset.loaded='1';resolve();};s.onerror=()=>reject(new Error('بارگذاری ابزار کلاس زنده ناموفق بود.'));document.head.append(s);});}
async function loadKit(){
 await loadScript('https://cdn.jsdelivr.net/npm/@cloudflare/realtimekit@latest/dist/browser.js');
 if(!customElements.get('rtk-meeting')){const ui=await import('https://cdn.jsdelivr.net/npm/@cloudflare/realtimekit-ui@latest/loader/index.es2017.js');await ui.defineCustomElements();}
 const Client=window.RealtimeKitClient||window.RealtimeKit;if(!Client?.init)throw new Error('کتابخانه کلاس زنده آماده نشد؛ اتصال اینترنت را بررسی کن.');return Client;
}
async function openMeeting(d){
 const stage=$('abaMeetingStage'),mount=$('abaMeetingMount');stage.hidden=false;$('abaMeetingTitle').textContent=d.title||'کلاس زنده دانارستان';$('abaMeetingSub').textContent='در حال آماده‌سازی دوربین، میکروفون و اتصال…';mount.innerHTML='<div style="color:white;text-align:center;padding:35px">در حال اتصال به کلاس…</div>';document.body.style.overflow='hidden';
 if(d.provider==='jaas') return openJitsiMeeting(d);
 if(d.provider!=='realtimekit'){mount.innerHTML='<div style="color:white;padding:25px;text-align:center">سرویس امن کلاس زنده برای این جلسه فعال نیست.</div>';return;}
 try{const Client=await loadKit();activeMeeting=await Client.init({authToken:d.authToken});mount.innerHTML='';const el=document.createElement('rtk-meeting');el.setAttribute('show-setup-screen','true');el.setAttribute('mode','fill');el.style.cssText='display:block;width:100%;height:100%;min-height:520px';mount.append(el);el.meeting=activeMeeting;$('abaMeetingSub').textContent='کلاس زنده · '+(d.participantRole==='host'?'مدیر کلاس':'دانش‌آموز');}
 catch(err){mount.innerHTML='<div style="color:white;padding:25px;text-align:center">'+esc(err.message||'اتصال ناموفق بود.')+'<p><button class="btn outline" id="abaMeetingRetry">تلاش دوباره</button></p></div>';$('abaMeetingRetry').onclick=()=>openMeeting(d);}
}
function addClassTools(d){
 const stage=$('abaMeetingStage'),mount=$('abaMeetingMount');if(!stage||stage.querySelector('.aba-class-tools'))return;
 const bar=document.createElement('div');bar.className='aba-class-tools';bar.innerHTML='<button type="button" data-tool="board">✎ تخته‌سفید</button><button type="button" data-tool="file">▤ فایل آموزشی</button><button type="button" data-tool="share">▣ اشتراک صفحه</button><button type="button" data-tool="chat">☰ گفت‌وگو</button><button type="button" data-tool="people">♙ شرکت‌کنندگان</button><span class="aba-tools-hint">برای نمایش فایل یا تخته به کلاس، پس از بازکردن آن «اشتراک صفحه» را فعال کن.</span>';
 stage.insertBefore(bar,mount);
 const panel=document.createElement('div');panel.className='aba-class-panel';panel.hidden=true;panel.innerHTML='<div class="aba-panel-head"><b id="abaPanelTitle">ابزار کلاس</b><button type="button" data-close-panel>✕</button></div><div class="aba-panel-body" id="abaPanelBody"></div>';
 stage.append(panel);
 const style=document.createElement('style');style.textContent='#onlineClassroom .aba-class-tools{display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:9px 12px;background:#1d2b42;border-bottom:1px solid #ffffff20}#onlineClassroom .aba-class-tools button,#onlineClassroom .aba-panel-head button,#onlineClassroom .aba-board-actions button{border:1px solid #ffffff35;background:#263a56;color:#fff;border-radius:11px;padding:9px 12px;font:inherit;font-size:12px}#onlineClassroom .aba-tools-hint{color:#c6d3e4;font-size:10px;margin-inline-start:auto}#onlineClassroom .aba-class-panel{position:absolute;z-index:5;inset:112px 10px 10px;background:#f8fafc;color:#172238;border-radius:18px;box-shadow:0 12px 45px #0008;overflow:auto}#onlineClassroom .aba-panel-head{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:12px 15px;background:#17324f;color:white}#onlineClassroom .aba-panel-body{padding:12px}#onlineClassroom .aba-board{width:100%;height:min(55vh,520px);background:#fff;border:1px solid #d6deea;border-radius:12px;touch-action:none}#onlineClassroom .aba-board-actions{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px}#onlineClassroom .aba-board-actions button{background:#17324f}#onlineClassroom .aba-file-preview{width:100%;height:60vh;border:0;background:#e8edf4;border-radius:12px}#onlineClassroom .aba-class-panel input{max-width:100%}#onlineClassroom .aba-class-tools button:active{transform:scale(.97)}@media(max-width:520px){#onlineClassroom .aba-tools-hint{width:100%;margin:0}#onlineClassroom .aba-class-panel{inset:145px 7px 7px}}';stage.append(style);
 const show=(title,html)=>{ $('abaPanelTitle').textContent=title; $('abaPanelBody').innerHTML=html; panel.hidden=false; };
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(!b)return;const tool=b.dataset.tool;
 if(tool==='share'){try{activeJitsi?.executeCommand('toggleShareScreen');}catch(err){alert('اشتراک صفحه در این دستگاه در دسترس نیست.');}return;}
 if(tool==='chat'||tool==='people'){try{activeJitsi?.executeCommand(tool==='chat'?'toggleChat':'toggleParticipantsPane');}catch{}return;}
 if(tool==='file'){show('فایل آموزشی','<p>فایل PDF، تصویر یا ویدئو را از دستگاه انتخاب کن. برای نمایش به دانش‌آموزان، بعد از بازشدن پیش‌نمایش، اشتراک صفحه را فعال کن.</p><input id="abaClassFile" type="file" accept=".pdf,image/*,video/*,audio/*"><div id="abaFileView"></div>');$('abaClassFile').onchange=()=>{const f=$('abaClassFile').files?.[0];if(!f)return;const url=URL.createObjectURL(f);const view=$('abaFileView');let el;if(f.type==='application/pdf')el=document.createElement('iframe');else if(f.type.startsWith('image/'))el=document.createElement('img');else if(f.type.startsWith('video/'))el=document.createElement('video');else if(f.type.startsWith('audio/'))el=document.createElement('audio');else{alert('این نوع فایل پشتیبانی نمی‌شود.');return;}el.src=url;el.className='aba-file-preview';if(el.tagName==='IMG')el.style.objectFit='contain';if(el.tagName==='VIDEO'||el.tagName==='AUDIO')el.controls=true;view.replaceChildren(el);};return;}
 if(tool==='board'){show('تخته‌سفید کلاس','<div class="aba-board-actions"><label>رنگ <input id="abaPenColor" type="color" value="#183b66"></label><label>ضخامت <input id="abaPenSize" type="range" min="1" max="18" value="4"></label><button type="button" id="abaEraser">پاک‌کن</button><button type="button" id="abaClearBoard">پاک‌کردن تخته</button><button type="button" id="abaSaveBoard">ذخیره تصویر</button></div><canvas class="aba-board" id="abaBoard"></canvas><p style="font-size:12px;color:#526174">تخته روی دستگاه شماست؛ برای نشان‌دادن آن به کلاس، اشتراک صفحه را فعال کنید.</p>');const c=$('abaBoard'),ctx=c.getContext('2d');const resize=()=>{const r=c.getBoundingClientRect(),old=document.createElement('canvas');old.width=c.width;old.height=c.height;old.getContext('2d').drawImage(c,0,0);c.width=Math.max(600,r.width*devicePixelRatio);c.height=Math.max(350,r.height*devicePixelRatio);ctx.scale(devicePixelRatio,devicePixelRatio);ctx.fillStyle='#fff';ctx.fillRect(0,0,r.width,r.height);if(old.width)ctx.drawImage(old,0,0,old.width,old.height,0,0,r.width,r.height);};resize();let drawing=false,erase=false;const pos=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);};c.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.strokeStyle=erase?'#fff':$('abaPenColor').value;ctx.lineWidth=erase?24:Number($('abaPenSize').value);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineTo(p.x,p.y);ctx.stroke();};c.onpointerup=c.onpointercancel=()=>drawing=false;$('abaEraser').onclick=()=>erase=!erase;$('abaClearBoard').onclick=()=>{ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);};$('abaSaveBoard').onclick=()=>{const a=document.createElement('a');a.download='danarestan-whiteboard.png';a.href=c.toDataURL('image/png');a.click();};}
 });
 panel.addEventListener('click',e=>{if(e.target.closest('[data-close-panel]'))panel.hidden=true;});
}
async function openJitsiMeeting(d){
 const mount=$('abaMeetingMount');
 try{
  if(!d.appId||!d.jwt||!d.roomName) throw new Error('اطلاعات مجوز امن کلاس کامل نیست.');
  await loadScript('https://8x8.vc/'+encodeURIComponent(d.appId)+'/external_api.js');
  if(typeof window.JitsiMeetExternalAPI!=='function') throw new Error('ابزار کلاس تصویری بارگذاری نشد.');
  mount.replaceChildren();
  const profile=window.AmirAuth?.profile||{};
  activeJitsi=new window.JitsiMeetExternalAPI('8x8.vc',{
   roomName:d.roomName,jwt:d.jwt,width:'100%',height:'100%',parentNode:mount,lang:'fa',
   userInfo:{displayName:String(profile.display_name||profile.full_name||'کاربر دانارستان').slice(0,80)},
   configOverwrite:{prejoinConfig:{enabled:true},startWithAudioMuted:d.participantRole!=='host',startWithVideoMuted:d.participantRole!=='host',disableDeepLinking:true},
   interfaceConfigOverwrite:{TOOLBAR_BUTTONS:['microphone','camera','desktop','chat','raisehand','participants-pane','tileview','settings','fullscreen','select-background','mute-everyone','hangup']}
  });
  addClassTools(d);
  activeJitsi.addEventListener('videoConferenceJoined',()=>{$('abaMeetingSub').textContent='کلاس زنده · '+(d.participantRole==='host'?'مدیر کلاس':'دانش‌آموز');});
  activeJitsi.addEventListener('videoConferenceLeft',()=>{activeJitsi?.dispose();activeJitsi=null;});
  activeJitsi.addEventListener('readyToClose',()=>closeMeeting());
 }catch(err){
  mount.innerHTML='<div style="color:white;padding:25px;text-align:center">'+esc(err.message||'اتصال ناموفق بود.')+'<p><button class="btn outline" id="abaMeetingRetry">تلاش دوباره</button></p></div>';
  $('abaMeetingRetry').onclick=()=>openMeeting(d);
 }
}
async function closeMeeting(){try{await activeMeeting?.leave?.();}catch{}activeMeeting=null;try{activeJitsi?.dispose?.();}catch{}activeJitsi=null;const s=$('abaMeetingStage'),m=$('abaMeetingMount');if(s)s.hidden=true;if(m)m.replaceChildren();document.body.style.overflow='';}
window.addEventListener('amir:user-changed',()=>render());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.AmirClassroom={refresh:render,close:closeMeeting};
})();