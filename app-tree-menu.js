/* Danarestan unified navigation: one searchable accordion drawer and real routes. */
(()=>{'use strict';
if(window.__DANARESTAN_TREE_V2__)return;window.__DANARESTAN_TREE_V2__=true;
const css=[
'#abaTreeFab{position:fixed;right:14px;bottom:78px;z-index:10020;width:54px;height:54px;border:0;border-radius:18px;background:#183750;color:#fff;font-size:25px;box-shadow:0 8px 24px #172b5540}',
'#abaTreeShade{position:fixed;inset:0;background:#10182778;z-index:10031;display:none;backdrop-filter:blur(2px)}',
'#abaTreePanel{position:fixed;z-index:10032;top:0;bottom:0;right:0;width:min(90vw,410px);background:var(--white,#fff);color:var(--ink,#18313d);box-shadow:-12px 0 36px #10182730;transform:translateX(110%);transition:transform .22s ease;overflow:auto;padding:16px 14px calc(28px + env(safe-area-inset-bottom));overscroll-behavior:contain}',
'#abaTreePanel.open{transform:translateX(0)}#abaTreeShade.open{display:block}',
'.aba-tree-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 3px 14px;border-bottom:1px solid var(--line,#dce6ea);margin-bottom:12px}',
'.aba-tree-brand{display:flex;align-items:center;gap:10px}.aba-tree-mark{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:#f5c451;color:#183750;font-size:21px}',
'.aba-tree-head b{font-size:15px}.aba-tree-head small{display:block;color:var(--muted,#647782);font-size:10px}',
'.aba-tree-close{border:1px solid var(--line,#dce6ea);border-radius:11px;padding:8px 11px;background:var(--bg,#f3f7f9);color:inherit;font-size:12px}',
'.aba-tree-search{position:sticky;top:-16px;z-index:2;padding:8px 0 11px;background:var(--white,#fff)}',
'.aba-tree-search input{width:100%;min-height:44px;border:1px solid var(--line,#dce6ea);border-radius:13px;padding:9px 12px;background:var(--bg,#f3f7f9);color:inherit;outline:none}',
'.aba-tree-search input:focus{border-color:#3d7894;box-shadow:0 0 0 3px #3d78941c}',
'.aba-tree-group{margin:8px 0;border:1px solid var(--line,#dce6ea);border-radius:15px;overflow:hidden;background:var(--white,#fff)}',
'.aba-tree-group summary{cursor:pointer;list-style:none;padding:13px 12px;font-weight:900;font-size:13px;display:flex;gap:10px;align-items:center;min-height:52px}',
'.aba-tree-group summary::-webkit-details-marker{display:none}.aba-tree-group summary:after{content:"＋";margin-right:auto;color:#52758a;font-size:18px}',
'.aba-tree-group[open] summary:after{content:"−"}.aba-tree-group[hidden]{display:none}',
'.aba-tree-items{padding:0 10px 10px;display:grid;gap:6px}',
'.aba-tree-item{width:100%;min-height:43px;text-align:right;padding:9px 11px;border:1px solid transparent;border-radius:11px;background:var(--bg,#f3f7f9);color:inherit;font-size:12px;display:flex;align-items:center;gap:9px}',
'.aba-tree-item:active{background:#e8f0f4}.aba-tree-item .aba-tree-item-icon{width:25px;text-align:center;font-size:17px}',
'.aba-tree-item small{margin-right:auto;color:var(--muted,#647782);font-size:9px}',
'.aba-tree-folder-link{width:100%;margin-top:4px;padding:9px;border:1px dashed var(--line,#dce6ea);border-radius:10px;background:transparent;color:#35647b;font-size:11px;font-weight:800}',
'.aba-tree-empty{display:none;padding:16px;text-align:center;color:var(--muted,#647782);font-size:12px}',
'body[data-theme="midnight"] #abaTreePanel{background:#151f33;color:#edf2ff}',
'body[data-theme="midnight"] .aba-tree-search{background:#151f33}',
'body[data-theme="midnight"] .aba-tree-search input,body[data-theme="midnight"] .aba-tree-item,body[data-theme="midnight"] .aba-tree-close{background:#202c42;color:#edf2ff;border-color:#34425c}',
'@media(min-width:700px){#abaTreeFab{right:max(18px,calc((100vw - 980px)/2 + 18px));bottom:86px}}',
'@media(prefers-reduced-motion:reduce){#abaTreePanel{transition:none}}'
].join('\n');
function add(){
 if(document.getElementById('abaTreeFab'))return;
 const st=document.createElement('style');st.id='abaTreeNavigationStyle';st.textContent=css;document.head.append(st);
 const fab=document.createElement('button');fab.id='abaTreeFab';fab.type='button';fab.title='فهرست بخش‌های دانارستان';fab.setAttribute('aria-label','باز کردن فهرست بخش‌ها');fab.setAttribute('aria-controls','abaTreePanel');fab.setAttribute('aria-expanded','false');fab.textContent='⋮';
 const shade=document.createElement('div');shade.id='abaTreeShade';
 const panel=document.createElement('aside');panel.id='abaTreePanel';panel.setAttribute('aria-label','فهرست بخش‌های دانارستان');panel.setAttribute('aria-hidden','true');
 panel.innerHTML=[
 '<div class="aba-tree-head"><div class="aba-tree-brand"><span class="aba-tree-mark">✦</span><div><b>دانارستان</b><small>همه بخش‌ها، مرتب و دسته‌بندی‌شده</small></div></div><button class="aba-tree-close" type="button">بستن ✕</button></div>',
 '<div class="aba-tree-search"><input id="abaTreeFilter" type="search" placeholder="نام بخش را جست‌وجو کن…" autocomplete="off" aria-label="جست‌وجو در فهرست"></div>',
 '<details class="aba-tree-group" open><summary>📚 درس‌ها و کتابخانه</summary><div class="aba-tree-items">',
 '<button class="aba-tree-item" type="button" data-view="gradeFolderView"><span class="aba-tree-item-icon">🎒</span>پایه‌های اول تا ششم</button>',
 '<button class="aba-tree-item" type="button" data-view="grade6FolderView"><span class="aba-tree-item-icon">📘</span>پایه ششم · ریاضی، فصل‌ها و آزمون‌ها</button>',
 '<button class="aba-tree-item" type="button" data-primary-grade="1"><span class="aba-tree-item-icon">1️⃣</span>پایه اول</button>',
 '<button class="aba-tree-item" type="button" data-primary-grade="2"><span class="aba-tree-item-icon">2️⃣</span>پایه دوم</button>',
 '<button class="aba-tree-item" type="button" data-primary-grade="3"><span class="aba-tree-item-icon">3️⃣</span>پایه سوم</button>',
 '<button class="aba-tree-item" type="button" data-primary-grade="4"><span class="aba-tree-item-icon">4️⃣</span>پایه چهارم</button>',
 '<button class="aba-tree-item" type="button" data-primary-grade="5"><span class="aba-tree-item-icon">5️⃣</span>پایه پنجم</button>',
 '<button class="aba-tree-item" type="button" data-view="english" data-tab="courses"><span class="aba-tree-item-icon">🔤</span>زبان انگلیسی</button>',
 '<button class="aba-tree-item" type="button" data-view="video"><span class="aba-tree-item-icon">🎬</span>ویدئوهای آموزشی</button>',
 '<button class="aba-tree-item" type="button" data-view="libraryHub"><span class="aba-tree-item-icon">🗂️</span>کتابخانه و پوشه‌های اصلی</button>',
 '<button class="aba-tree-folder-link" type="button" data-folder="courses">بازکردن پوشه درس‌ها و کتابخانه ←</button></div></details>',
 '<details class="aba-tree-group"><summary>📝 کاربرگ، فایل و آزمون</summary><div class="aba-tree-items">',
 '<button class="aba-tree-item" type="button" data-view="worksheets"><span class="aba-tree-item-icon">📝</span>ساخت کاربرگ و تمرین</button>',
 '<button class="aba-tree-item" type="button" data-view="library"><span class="aba-tree-item-icon">📄</span>کتابخانه PDF و کتاب‌های درسی</button>',
 '<button class="aba-tree-item" type="button" data-view="quiz"><span class="aba-tree-item-icon">🧠</span>آزمون و خودآزمایی</button>',
 '<button class="aba-tree-item" type="button" data-view="onlineAssessments"><span class="aba-tree-item-icon">📊</span>آزمون آنلاین کلاسی</button>',
 '<button class="aba-tree-item" type="button" data-action="games"><span class="aba-tree-item-icon">🎮</span>بازیگاه ریاضی</button>',
 '<button class="aba-tree-item" type="button" data-action="challenge"><span class="aba-tree-item-icon">🏅</span>چالش روزانه</button>',
 '<button class="aba-tree-folder-link" type="button" data-folder="files">بازکردن پوشه کاربرگ و فایل‌ها ←</button></div></details>',
 '<details class="aba-tree-group"><summary>🧰 ابزارهای یادگیری</summary><div class="aba-tree-items">',
 '<button class="aba-tree-item" type="button" data-view="tools"><span class="aba-tree-item-icon">🧰</span>جعبه‌ابزار یادگیری</button>',
 '<button class="aba-tree-item" type="button" data-view="whiteboard"><span class="aba-tree-item-icon">✍️</span>تخته هوشمند</button>',
 '<button class="aba-tree-item" type="button" data-view="memory"><span class="aba-tree-item-icon">🧠</span>دفتر حافظه و یادداشت‌ها</button>',
 '<button class="aba-tree-item" type="button" data-view="tutor"><span class="aba-tree-item-icon">✨</span>معلم هوشمند</button>',
 '<button class="aba-tree-folder-link" type="button" data-folder="tools">بازکردن پوشه ابزارهای یادگیری ←</button></div></details>',
 '<details class="aba-tree-group"><summary>🏫 کلاس و مدیریت آموزشی</summary><div class="aba-tree-items">',
 '<button class="aba-tree-item" type="button" data-view="teacher"><span class="aba-tree-item-icon">👩‍🏫</span>پنل معلم</button>',
 '<button class="aba-tree-item" type="button" data-view="onlineClassroom"><span class="aba-tree-item-icon">🎥</span>کلاس آنلاین</button>',
 '<button class="aba-tree-item" type="button" data-view="groupBoard"><span class="aba-tree-item-icon">🏅</span>تابلوی پیشرفت گروهی</button>',
 '<button class="aba-tree-folder-link" type="button" data-folder="class">بازکردن پوشه کلاس و مدیریت ←</button></div></details>',
 '<details class="aba-tree-group"><summary>👤 حساب، اشتراک و پشتیبانی</summary><div class="aba-tree-items">',
 '<button class="aba-tree-item" type="button" data-view="profile"><span class="aba-tree-item-icon">👤</span>حساب کاربری و تنظیمات</button>',
 '<button class="aba-tree-item" type="button" data-view="subscriptions"><span class="aba-tree-item-icon">💎</span>اشتراک و امکانات</button>',
 '<button class="aba-tree-item" type="button" data-view="shop"><span class="aba-tree-item-icon">🛍️</span>فروشگاه</button>',
 '<button class="aba-tree-item" type="button" data-view="support"><span class="aba-tree-item-icon">💬</span>پشتیبانی و ارسال بازخورد</button>',
 '<button class="aba-tree-item" type="button" data-view="about"><span class="aba-tree-item-icon">ℹ️</span>درباره دانارستان</button>',
 '<button class="aba-tree-item" type="button" data-view="privacy"><span class="aba-tree-item-icon">🔒</span>حریم خصوصی</button>',
 '<button class="aba-tree-folder-link" type="button" data-folder="personal">بازکردن پوشه حساب و شخصی‌سازی ←</button></div></details>',
 '<div class="aba-tree-empty" id="abaTreeEmpty">موردی با این نام پیدا نشد.</div>'
 ].join('');
 document.body.append(fab,shade,panel);
 const close=()=>{panel.classList.remove('open');shade.classList.remove('open');fab.setAttribute('aria-expanded','false');panel.setAttribute('aria-hidden','true');document.getElementById('abaOptionsToggle')?.setAttribute('aria-expanded','false');};
 const open=()=>{panel.classList.add('open');shade.classList.add('open');fab.setAttribute('aria-expanded','true');panel.setAttribute('aria-hidden','false');document.getElementById('abaOptionsToggle')?.setAttribute('aria-expanded','true');setTimeout(()=>document.getElementById('abaTreeFilter')?.focus(),60);};
 fab.addEventListener('click',()=>panel.classList.contains('open')?close():open());
 shade.addEventListener('click',close);panel.querySelector('.aba-tree-close').addEventListener('click',close);
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.folder){window.openLibraryFolder?.(b.dataset.folder);close();return;}
  if(b.dataset.primaryGrade){const grade=Number(b.dataset.primaryGrade);window.showView?.('tools');window.openPrimaryGradesHub?.();setTimeout(()=>document.querySelector('#primaryGradesHub [data-grade="'+grade+'"]')?.click(),120);close();return;}
  if(b.dataset.action){const action=b.dataset.action;if(typeof window.routeLibraryAction==='function')window.routeLibraryAction(action);else if(action==='games')window.openGameLab?.();else if(action==='challenge')window.startDailyChallenge?.();close();return;}
  if(b.dataset.view){const view=b.dataset.view;if(typeof window.showView==='function')window.showView(view);if(b.dataset.tab)setTimeout(()=>document.querySelector('.english-tab[data-etab="'+b.dataset.tab+'"]')?.click(),100);close();}
 });
 const filter=document.getElementById('abaTreeFilter');
 filter.addEventListener('input',()=>{
  const q=filter.value.trim().toLocaleLowerCase('fa');let visible=0;
  panel.querySelectorAll('.aba-tree-group').forEach(group=>{
   const items=[...group.querySelectorAll('.aba-tree-item,.aba-tree-folder-link')];let count=0;
   items.forEach(item=>{const show=!q||item.textContent.toLocaleLowerCase('fa').includes(q);item.hidden=!show;if(show)count++;});
   group.hidden=!!q&&!count;if(q&&count)group.open=true;visible+=count;
  });
  document.getElementById('abaTreeEmpty').style.display=q&&!visible?'block':'none';
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add,{once:true});else add();
})();