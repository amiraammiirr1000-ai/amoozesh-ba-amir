/* Home v3 — compact folder-first dashboard */
(()=>{'use strict';
const css=`
.home-v3{display:grid;gap:14px;padding-bottom:8px}
.home-v3-photo-hero{position:relative;isolation:isolate;overflow:hidden;min-height:258px;border-radius:25px;background:#17354b;box-shadow:0 16px 34px #1a38501c}
.home-v3-photo-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 43%;z-index:-2}
.home-v3-photo-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(8,27,43,.93),rgba(8,27,43,.73) 48%,rgba(8,27,43,.12))}
.home-v3-photo-copy{max-width:570px;padding:24px 20px;color:#fff}
.home-v3-photo-copy .kicker{display:inline-flex;padding:5px 10px;border:1px solid #ffffff50;border-radius:999px;background:#ffffff20;color:#fff;font-size:10px;font-weight:900}
.home-v3-photo-copy h2{max-width:390px;margin:12px 0 6px;color:#fff;font-size:clamp(22px,5vw,29px);line-height:1.65;font-weight:900}
.home-v3-photo-copy p{max-width:350px;margin:0;color:#eef3f8;font-size:12px;line-height:2}
.home-v3-photo-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:15px}
.home-v3-photo-actions button{min-height:41px;padding:8px 14px;border-radius:12px;background:#f5c451;color:#26364a;font-size:12px;font-weight:900}
.home-v3-photo-actions button.secondary{background:#ffffff20;border:1px solid #ffffff65;color:#fff}
.home-v3-photo-credit{position:absolute;left:10px;bottom:6px;color:#ffffffc9;font-size:8px;text-decoration:none}
.home-v3-visual-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.home-v3-visual-card{position:relative;min-width:0;height:112px;overflow:hidden;border:0;border-radius:16px;padding:0;background:#24394e;color:#fff;text-align:right}
.home-v3-visual-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}
.home-v3-visual-card:active img{transform:scale(1.04)}
.home-v3-visual-card:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0b2039d9,transparent 76%)}
.home-v3-visual-card span{position:absolute;z-index:1;right:9px;bottom:7px;left:6px;font-size:10px;font-weight:900;color:#fff}
@media(min-width:650px){.home-v3-photo-hero{min-height:310px}.home-v3-photo-copy{padding:34px}.home-v3-visual-card{height:145px}}
@media(max-width:370px){.home-v3-photo-hero{min-height:275px}.home-v3-photo-copy{padding:20px 16px}.home-v3-visual-card{height:94px}.home-v3-visual-card span{font-size:9px}}
.home-v3-head{padding:20px 18px;border-radius:22px;background:linear-gradient(125deg,#183750,#3d5296);color:#fff;position:relative;overflow:hidden}
.home-v3-head:after{content:"✦";position:absolute;left:16px;top:5px;font-size:78px;color:#ffffff17}
.home-v3-head small{font-size:10px;letter-spacing:1px;color:#ffe29a;font-weight:900}
.home-v3-head h2{font-size:20px;margin:6px 0 3px}
.home-v3-head p{font-size:11px;margin:0;color:#e4edf6}
.home-v3-title{font-size:14px;font-weight:900;margin:3px 2px 0}
.home-v3-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
.home-v3-card{min-height:112px;border:1px solid var(--line);border-radius:19px;background:var(--white);color:var(--ink);padding:14px;text-align:right;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 5px 16px #1837500a}
.home-v3-card:active{transform:scale(.98)}
.home-v3-card .ico{width:43px;height:43px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:var(--tint,#edf1ff)}
.home-v3-card b{font-size:12px;display:block;margin-top:8px}
.home-v3-card small{font-size:10px;color:var(--muted);display:block}
.home-v3-card[data-go="grades"]{--tint:#e9eaff}
.home-v3-card[data-go="worksheets"]{--tint:#fff0dc}
.home-v3-card[data-go="practice"]{--tint:#e2f6ef}
.home-v3-card[data-go="more"]{--tint:#f5eafa}
.home-v3-grade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.home-v3-grade{padding:17px 12px;border:1px solid var(--line);border-radius:17px;background:var(--white);color:var(--ink);text-align:center;font-weight:900}
.home-v3-grade span{display:block;font-size:26px;margin-bottom:5px}
.home-v3-chapters{display:grid;gap:10px;margin-top:12px}.home-v3-chapter{border:1px solid var(--line);border-radius:16px;background:var(--white);overflow:hidden}.home-v3-chapter>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:13px}.home-v3-chapter>summary::-webkit-details-marker{display:none}.home-v3-chapter-no{width:36px;height:36px;display:grid;place-items:center;border-radius:12px;background:#e8effb;color:#254d75;font-weight:900}.home-v3-chapter>summary b{display:block;font-size:12px}.home-v3-chapter>summary small{display:block;color:var(--muted);font-size:10px}.home-v3-chevron{margin-right:auto}.home-v3-chapter-body{padding:0 12px 13px}.home-v3-lesson-list{display:grid;gap:7px;margin:10px 0}.home-v3-lesson{display:flex;align-items:center;gap:9px;width:100%;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);text-align:right}.home-v3-lesson-icon{font-size:20px}.home-v3-lesson b{display:block;font-size:11px}.home-v3-lesson small{display:block;font-size:10px;color:var(--muted)}.home-v3-open{margin-right:auto;font-size:10px;color:var(--accent);white-space:nowrap}.home-v3-note{padding:12px;border-radius:14px;background:var(--bg);color:var(--muted);font-size:11px;line-height:1.9}
body[data-theme="midnight"] .home-v3-card,body[data-theme="midnight"] .home-v3-grade{background:#151f33;color:var(--ink)}
@media(min-width:650px){.home-v3-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.home-v3-grade-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}

.home-v4{display:grid;gap:16px;max-width:980px;margin:0 auto;padding:2px 0 18px;color:var(--ink)}
.home-v4-hero{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:184px;padding:22px;border-radius:24px;background:linear-gradient(120deg,#142f49 0%,#1c5c70 58%,#267f83 100%);color:#fff;box-shadow:0 14px 32px #173d5020}
.home-v4-hero:before,.home-v4-hero:after{content:"";position:absolute;border:1px solid #ffffff22;border-radius:50%;pointer-events:none}
.home-v4-hero:before{width:210px;height:210px;left:-55px;top:-100px;box-shadow:0 0 0 22px #ffffff08,0 0 0 48px #ffffff06}
.home-v4-hero:after{width:120px;height:120px;left:110px;bottom:-82px}
.home-v4-copy{position:relative;z-index:1;max-width:560px}
.home-v4-kicker{font-size:10px;font-weight:900;letter-spacing:.5px;color:#f8d982}
.home-v4-hero h2{font-size:clamp(19px,4vw,25px);line-height:1.6;margin:5px 0;color:#fff}
.home-v4-hero p{font-size:12px;line-height:1.9;margin:0;color:#e3eff2}
.home-v4-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}
.home-v4-primary,.home-v4-secondary{min-height:42px;padding:9px 15px;border-radius:12px;font-size:12px;font-weight:900}
.home-v4-primary{background:#f5cc69;color:#23384a;box-shadow:0 5px 13px #091e3028}
.home-v4-secondary{background:#ffffff18;border:1px solid #ffffff55;color:#fff}
.home-v4-emblem{position:relative;z-index:1;flex:0 0 100px;width:100px;height:100px;display:grid;place-items:center;border:1px solid #ffffff55;border-radius:30px;background:#ffffff14;color:#ffdf8c;font-size:48px;transform:rotate(-5deg)}
.home-v4-section-title{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:1px 2px 0}
.home-v4-section-title h3{font-size:14px;margin:0;font-weight:900}
.home-v4-section-title span{font-size:10px;color:var(--muted)}
.home-v4-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.home-v4-shortcut{min-width:0;min-height:94px;display:flex;align-items:center;gap:11px;padding:13px;border:1px solid var(--line);border-radius:17px;background:var(--white);color:var(--ink);text-align:right;box-shadow:0 4px 14px #18375008;transition:transform .15s,border-color .15s}
.home-v4-shortcut:active{transform:scale(.98)}
.home-v4-shortcut-icon{width:43px;height:43px;flex:0 0 43px;display:grid;place-items:center;border-radius:14px;background:var(--shortcut-tint,#e9f1f5);font-size:22px}
.home-v4-shortcut b{display:block;font-size:12px;font-weight:900}
.home-v4-shortcut small{display:block;margin-top:3px;font-size:10px;line-height:1.7;color:var(--muted)}
.home-v4-shortcut .arrow{margin-right:auto;color:var(--accent);font-size:17px}
.home-v4-shortcut[data-go="grades"]{--shortcut-tint:#e8effb}
.home-v4-shortcut[data-go="practice"]{--shortcut-tint:#e4f5ed}
.home-v4-shortcut[data-go="worksheets"]{--shortcut-tint:#fff0dc}
.home-v4-shortcut[data-go="classes"]{--shortcut-tint:#f3eafa}
.home-v4-progress{padding:15px 16px;border:1px solid var(--line);border-radius:18px;background:var(--white);box-shadow:0 4px 14px #18375008}
.home-v4-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.home-v4-stat{text-align:center;padding:8px 4px;border-radius:12px;background:var(--bg)}
.home-v4-stat strong{display:block;font-size:19px;line-height:1.5;color:var(--navy);font-weight:900}
.home-v4-stat span{display:block;font-size:9px;color:var(--muted)}
.home-v4-progress-line{margin-top:13px}
.home-v4-progress-line .section-head{margin:0 0 6px;font-size:11px}
.home-v4-progress-line p{margin:4px 0 0;font-size:10px;color:var(--muted)}
.home-v4-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 2px;color:var(--muted);font-size:10px}
.home-v4-foot button{background:transparent;color:var(--accent);font-size:10px;font-weight:800}
body[data-theme="midnight"] .home-v4-shortcut,body[data-theme="midnight"] .home-v4-progress{background:#151f33;color:var(--ink)}
body[data-theme="midnight"] .home-v4-stat{background:#202c42}
body[data-theme="midnight"] .home-v4-stat strong{color:#e5edff}
@media(min-width:650px){.home-v4{gap:18px}.home-v4-hero{min-height:200px;padding:28px 32px}.home-v4-shortcuts{grid-template-columns:repeat(4,minmax(0,1fr))}.home-v4-shortcut{min-height:112px;flex-direction:column;align-items:flex-start;justify-content:space-between}.home-v4-shortcut .arrow{display:none}.home-v4-shortcut-icon{width:46px;height:46px}}
@media(max-width:390px){.home-v4-hero{min-height:170px;padding:17px}.home-v4-emblem{width:70px;height:70px;flex-basis:70px;border-radius:22px;font-size:34px}.home-v4-hero p{font-size:11px}.home-v4-shortcut{padding:10px;gap:8px}.home-v4-shortcut-icon{width:37px;height:37px;flex-basis:37px;font-size:19px}.home-v4-shortcut b{font-size:11px}.home-v4-shortcut small{font-size:9px}}

`;
if(!document.getElementById('homeV3Style')){const st=document.createElement('style');st.id='homeV3Style';st.textContent=css;document.head.append(st)}
function openGrade(n){
 const open=()=>{
  if(n===6){showView('grade6FolderView');return}
  showView('tools');if(typeof window.openPrimaryGradesHub==='function'){window.openPrimaryGradesHub();setTimeout(()=>document.querySelector('[data-grade="'+n+'"]')?.click(),80)}
 };
 const check=window.DanarestanSubscriptions?.consume;
 if(typeof check==='function'){check('learning_content').then(ok=>{if(ok)open()});return}
 open();
}
window.openGrade=openGrade;
function buildGradeView(){
 const main=document.querySelector('main.content');if(!main||document.getElementById('gradeFolderView'))return;
 const v=document.createElement('section');v.id='gradeFolderView';v.className='view';
 v.innerHTML='<div class="section-head"><h2>پایه‌ها و درس‌ها</h2><button class="btn light" type="button" onclick="showView(\'home\')">بازگشت</button></div><p class="small">ابتدا پایه را انتخاب کن؛ سپس درس‌ها و منابع همان پایه را ببین.</p><div class="home-v3-grade-grid">'+[1,2,3,4,5,6].map(n=>'<button class="home-v3-grade" type="button" data-grade-open="'+n+'"><span>📘</span>پایه '+('۰۱۲۳۴۵۶'[n])+'</button>').join('')+'</div><div class="home-v3-note" style="margin-top:12px">در این پوشه، مسیر ریاضی هر پایه با درس‌نامه، مثال حل‌شده، تمرین، آزمون و کاربرگ باز می‌شود. درس‌های فعلی پایه‌های اول تا پنجم محتوای مکمل تألیفی‌اند و هنوز جایگزین پوشش کامل فصل‌ها و صفحه‌های کتاب رسمی نیستند. توجه: کتاب‌های ریاضی پایه‌های اول و دوم در سال تحصیلی ۱۴۰۵–۱۴۰۶ در دو جلد ارائه شده‌اند؛ تطبیق دقیق هر دو جلد در مرحله تکمیل محتوا انجام می‌شود. <a href="http://chap.sch.ir" target="_blank" rel="noopener">دریافت کتاب‌های رسمی از پایگاه کتاب‌های درسی</a></div>';
 main.append(v);v.addEventListener('click',e=>{const b=e.target.closest('[data-grade-open]');if(b)openGrade(Number(b.dataset.gradeOpen))});
}

function buildGrade6View(){
 const main=document.querySelector('main.content');if(!main||document.getElementById('grade6FolderView'))return;
 const v=document.createElement('section');v.id='grade6FolderView';v.className='view';
 v.innerHTML='<div class="section-head"><div><h2>ریاضی پایه ششم</h2><p class="small">۷ فصل · ۲۹ درس · آزمون فصل و تمرین</p></div><button class="btn light" type="button" onclick="showView(\'gradeFolderView\')">بازگشت به پایه‌ها</button></div><div class="home-v3-note">هر فصل را باز کن تا درس‌نامه‌ها، مثال‌ها و تمرین‌های همان فصل را ببینی.</div><div id="grade6ChapterFolders" class="home-v3-chapters"></div>';
 main.append(v);
 const chaptersData=typeof curriculum!=='undefined'&&Array.isArray(curriculum)?curriculum:[];
 const lessonData=typeof lessons!=='undefined'&&Array.isArray(lessons)?lessons:[];
 const host=document.getElementById('grade6ChapterFolders');
 if(!host)return;
 host.innerHTML=chaptersData.map(ch=>{
  const ids=Array.isArray(ch.lessonIds)?ch.lessonIds:[];
  const cards=ids.map(id=>{const l=lessonData.find(x=>Number(x.id)===Number(id));if(!l)return '';return '<button class="home-v3-lesson" type="button" data-grade6-lesson="'+id+'"><span class="home-v3-lesson-icon">'+(l.icon||'📘')+'</span><span><b>'+String(l.title||'درس').replace(/[&<>"]/g,'')+'</b><small>'+String(l.pages||'').replace(/[&<>"]/g,'')+'</small></span><span class="home-v3-open">ورود ←</span></button>'}).join('');
  return '<details class="home-v3-chapter" '+(ch.n===1?'open':'')+'><summary><span class="home-v3-chapter-no">'+ch.n+'</span><span><b>فصل '+ch.n+' · '+String(ch.title||'').replace(/[&<>"]/g,'')+'</b><small>'+ids.length+' درس</small></span><span class="home-v3-chevron">⌄</span></summary><div class="home-v3-chapter-body"><p class="small">'+String(ch.learn||'').replace(/[&<>"]/g,'')+'</p><div class="home-v3-lesson-list">'+cards+'</div><button class="btn gold" type="button" data-grade6-quiz="'+ch.n+'">آزمون فصل '+ch.n+'</button></div></details>';
 }).join('');
 const flashPanel=document.createElement('div');flashPanel.className='card';flashPanel.innerHTML='<h3>🗂️ فلش‌کارت‌های ریاضی ششم</h3><p class="small">فصل را انتخاب کن و نکته‌های درس‌ها را مرور کن.</p><div class="btnrow"><select id="g6FlashChapterSelect" class="input">'+chaptersData.map(ch=>'<option value="'+ch.n+'">فصل '+ch.n+' · '+String(ch.title||'')+'</option>').join('')+'</select><button class="btn gold" id="g6FlashStart" type="button">شروع مرور</button></div><div id="g6FlashDeck" class="mutedbox">هنوز کارتی انتخاب نشده است.</div>';v.append(flashPanel);
 flashPanel.querySelector('#g6FlashStart').addEventListener('click',()=>{
  const selected=Number(flashPanel.querySelector('#g6FlashChapterSelect').value),ch=chaptersData.find(x=>Number(x.n)===selected),ids=ch?.lessonIds||[];
  const deck=ids.map(id=>lessonData.find(x=>Number(x.id)===Number(id))).filter(Boolean).map(l=>({front:l.title,back:(l.desc||'مرور نکته‌های اصلی درس')+' · '+(l.pages||'')}));
  const target=flashPanel.querySelector('#g6FlashDeck');if(!deck.length){target.textContent='برای این فصل کارت مرور ثبت نشده است.';return;}
  let i=0,flipped=false;
  target.innerHTML='<button type="button" id="g6FlashCard" class="card" style="width:100%;min-height:110px;text-align:center;background:linear-gradient(145deg,#fff1cf,#f2e9ff);color:#263958;font-weight:900;font-size:16px"></button><div class="small" id="g6FlashCount" style="text-align:center;margin:7px"></div><div class="btnrow"><button class="btn light" id="g6FlashPrev">قبلی</button><button class="btn gold" id="g6FlashFlip">نمایش پاسخ</button><button class="btn light" id="g6FlashNext">بعدی</button></div>';
  const paint=()=>{target.querySelector('#g6FlashCard').textContent=flipped?deck[i].back:deck[i].front;target.querySelector('#g6FlashCount').textContent='کارت '+(i+1)+' از '+deck.length;target.querySelector('#g6FlashFlip').textContent=flipped?'نمایش پرسش':'نمایش پاسخ'};
  const flip=()=>{flipped=!flipped;paint()};target.querySelector('#g6FlashCard').onclick=flip;target.querySelector('#g6FlashFlip').onclick=flip;
  target.querySelector('#g6FlashPrev').onclick=()=>{i=(i+deck.length-1)%deck.length;flipped=false;paint()};
  target.querySelector('#g6FlashNext').onclick=()=>{i=(i+1)%deck.length;flipped=false;paint()};paint();
 });
 v.addEventListener('click',e=>{
  const lesson=e.target.closest('[data-grade6-lesson]');if(lesson){window.openLesson?.(Number(lesson.dataset.grade6Lesson));return;}
  const quiz=e.target.closest('[data-grade6-quiz]');if(quiz)window.startChapterQuiz?.(Number(quiz.dataset.grade6Quiz));
 });
}

function rebuild(){
 const home=document.getElementById('home');
 if(!home||home.dataset.homeV4==='1')return;
 home.replaceChildren();
 const shell=document.createElement('div');shell.className='home-v4';
 shell.innerHTML='<section class="home-v4-hero" aria-labelledby="homeV4Title"><div class="home-v4-copy"><span class="home-v4-kicker">دانارستان · فضای یادگیری تو</span><h2 id="homeV4Title">یادگیری را از همین‌جا ادامه بده.</h2><p>درس، تمرین و پیشرفتت در یک نگاه؛ هر بخش در صفحه مستقل خودش.</p><div class="home-v4-actions"><button type="button" class="home-v4-primary" data-go="grades">شروع یادگیری <span aria-hidden="true">←</span></button><button type="button" class="home-v4-secondary" data-go="tutor">پرسش از معلم هوشمند</button></div></div><div class="home-v4-emblem" aria-hidden="true">✦</div></section><div class="home-v4-section-title"><h3>دسترسی سریع</h3><span>چهار مسیر اصلی برنامه</span></div><section class="home-v4-shortcuts" aria-label="دسترسی سریع"><button class="home-v4-shortcut" type="button" data-go="grades" aria-label="رفتن به پایه‌ها و درس‌ها"><span class="home-v4-shortcut-icon">📚</span><span><b>پایه‌ها و درس‌ها</b><small>کتاب‌ها، فصل‌ها و آموزش</small></span><span class="arrow">←</span></button><button class="home-v4-shortcut" type="button" data-go="practice" aria-label="رفتن به تمرین و ابزارها"><span class="home-v4-shortcut-icon">🎯</span><span><b>تمرین و ابزارها</b><small>بازی، تخته و خودآزمایی</small></span><span class="arrow">←</span></button><button class="home-v4-shortcut" type="button" data-go="worksheets" aria-label="رفتن به کاربرگ‌ها"><span class="home-v4-shortcut-icon">📝</span><span><b>کاربرگ و آزمون</b><small>تمرین و سنجش آموخته‌ها</small></span><span class="arrow">←</span></button><button class="home-v4-shortcut" type="button" data-go="classes" aria-label="رفتن به پنل کلاس"><span class="home-v4-shortcut-icon">🏫</span><span><b>کلاس و تکالیف</b><small>مدیریت و پیگیری فعالیت‌ها</small></span><span class="arrow">←</span></button></section><div class="home-v4-section-title"><h3>پیشرفت یادگیری</h3><span>خلاصه عملکردت</span></div><section class="home-v4-progress" aria-label="پیشرفت یادگیری"><div class="home-v4-stats"><div class="home-v4-stat"><strong id="statDone">۰</strong><span>درس تکمیل‌شده</span></div><div class="home-v4-stat"><strong id="statScore">۰٪</strong><span>میانگین آزمون</span></div><div class="home-v4-stat"><strong id="statPoints">۰</strong><span>امتیاز یادگیری</span></div></div><div class="home-v4-progress-line"><div class="section-head"><b>پیشرفت مسیر</b><span id="progressLabel">۰٪</span></div><div class="progress"><span id="progressBar"></span></div><p><span id="lessonTotal">۲۹</span> درس آماده برای یادگیری و مرور داری.</p></div></section><div class="home-v4-foot"><span>قدم‌های کوچک، پیشرفت‌های بزرگ می‌سازند.</span><button type="button" data-go="profile">تنظیمات حساب ←</button></div>';
 home.append(shell);home.dataset.homeV4='1';
 shell.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const g=b.dataset.go;if(g==='grades')showView('gradeFolderView');else if(g==='worksheets')showView('worksheets');else if(g==='practice')showView('tools');else if(g==='tutor')showView('tutor');else if(g==='classes')showView('teacher');else if(g==='profile')showView('profile')});
}
function init(){buildGradeView();buildGrade6View();rebuild()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* v19 photo-led home and design refresh */
