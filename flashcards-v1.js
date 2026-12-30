/* Danarestan Flashcards v1 — touch-friendly spaced review with local persistence. */
(()=>{'use strict';
if(window.__DANARESTAN_FLASHCARDS__)return;window.__DANARESTAN_FLASHCARDS__=true;
const KEY='danarestan.flashcards.v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s||'').trim().toLocaleLowerCase('en-US');
const state=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return{}}};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){setStatus('ذخیره‌سازی در این مرورگر در دسترس نیست.')}};
let deck=[],filtered=[],index=0,flipped=false,mode='all',category='all',known=new Set(),review=new Set(),stats={};
function setStatus(s){const n=$('abaFlashStatus');if(n)n.textContent=s}
function buildDeck(){
 const source=Array.isArray(window.ABA_HYBRID_LOCAL_WORDS)?window.ABA_HYBRID_LOCAL_WORDS:[];
 const seen=new Set();
 deck=source.map((w,i)=>({id:normalize(w[0]),word:String(w[0]||'').trim(),meaning:String(w[1]||'').trim(),example:String(w[2]||'').trim(),category:categorize(w[0],w[1]),source:'بانک واژگان آفلاین دانارستان',order:i})).filter(x=>x.id&&x.word&&x.meaning&&!seen.has(x.id)&&seen.add(x.id));
 const saved=state();known=new Set(saved.known||[]);review=new Set(saved.review||[]);stats=saved.stats||{};
}
function categorize(word,meaning){
 const w=normalize(word),m=String(meaning||'');
 if(/mother|father|sister|brother|family|friend|child|parent|people|person/.test(w))return 'خانواده و افراد';
 if(/apple|tea|coffee|milk|bread|water|food|breakfast|lunch|dinner|rice|fruit|hungry|thirsty/.test(w))return 'خوراکی‌ها';
 if(/school|teacher|student|book|pencil|lesson|homework|exam|test|learn|study|class|dictionary/.test(w))return 'مدرسه و یادگیری';
 if(/run|walk|play|read|write|speak|listen|travel|work|sleep|wake|go|come|make|take/.test(w))return 'کارها و فعالیت‌ها';
 if(/red|blue|green|yellow|black|white|big|small|happy|sad|beautiful|difficult|easy|fast|slow/.test(w))return 'صفت‌ها و رنگ‌ها';
 return 'واژگان عمومی';
}
function persist(){save({known:[...known],review:[...review],stats})}
function current(){return filtered[index]||null}
function render(){
 const card=$('abaFlashCard'),front=$('abaFlashFront'),back=$('abaFlashBack'),counter=$('abaFlashCounter');
 if(!card)return;
 const item=current();
 card.classList.toggle('is-flipped',flipped);
 if(!item){front.innerHTML='<div class="aba-flash-empty">برای این دسته کارتی باقی نمانده است.</div>';back.innerHTML='';counter.textContent='۰ کارت';$('abaFlashFlip').disabled=true;$('abaFlashKnown').disabled=true;$('abaFlashReview').disabled=true;setStatus('دستهٔ دیگری را انتخاب کن یا فیلتر مرور را تغییر بده.');return}
 $('abaFlashFlip').disabled=false;$('abaFlashKnown').disabled=false;$('abaFlashReview').disabled=false;
 front.innerHTML='<span class="aba-flash-kicker">ENGLISH WORD</span><bdi class="aba-flash-word" dir="ltr">'+esc(item.word)+'</bdi><span class="aba-flash-hint">برای دیدن معنی، کارت را لمس کن</span>';
 back.innerHTML='<span class="aba-flash-kicker">معنی فارسی</span><strong class="aba-flash-meaning" dir="rtl">'+esc(item.meaning)+'</strong>'+(item.example?'<p class="aba-flash-example" dir="ltr">'+esc(item.example)+'</p>':'')+'<small>'+esc(item.category)+'</small>';
 card.classList.toggle('is-known',known.has(item.id));card.classList.toggle('needs-review',review.has(item.id));
 counter.textContent=(index+1).toLocaleString('fa-IR')+' از '+filtered.length.toLocaleString('fa-IR')+' کارت';
 const total=deck.length,done=known.size;
 $('abaFlashProgress').style.width=(total?Math.min(100,done/total*100):0)+'%';
 $('abaFlashProgressText').textContent=done.toLocaleString('fa-IR')+' از '+total.toLocaleString('fa-IR')+' واژه بلد هستم';
 setStatus(known.has(item.id)?'این واژه در فهرست «بلدم» است.':review.has(item.id)?'این واژه برای مرور دوباره علامت خورده است.':'پس از دیدن معنی، وضعیت واژه را مشخص کن.');
}
function rebuild(){
 const q=normalize($('abaFlashSearch')?.value),pool=deck.filter(x=>(category==='all'||x.category===category)&&(!q||normalize(x.word).includes(q)||x.meaning.includes(q)));
 filtered=mode==='review'?pool.filter(x=>review.has(x.id)):mode==='new'?pool.filter(x=>!known.has(x.id)):pool;
 index=Math.min(index,Math.max(0,filtered.length-1));flipped=false;render();
}
function next(){if(!filtered.length)return;index=(index+1)%filtered.length;flipped=false;render()}
function mark(type){
 const item=current();if(!item)return;
 if(type==='known'){known.add(item.id);review.delete(item.id);stats.known=(stats.known||0)+1}
 else{known.delete(item.id);review.add(item.id);stats.review=(stats.review||0)+1}
 persist();const currentId=item.id;rebuild();if(filtered.some(x=>x.id===currentId)&&filtered.length>1)index=(index+1)%filtered.length;render();
}
function mount(){
 const view=$('english'),tabs=view?.querySelector('.english-tabs'),audio=$('english-pane-audio');
 if(!view||!tabs||!audio||$('english-pane-flashcards'))return;
 const tab=document.createElement('button');tab.type='button';tab.className='english-tab';tab.dataset.etab='flashcards';tab.textContent='🃏 فلش‌کارت';
 const pane=document.createElement('section');pane.className='english-pane';pane.id='english-pane-flashcards';
 pane.innerHTML='<div class="english-card aba-flash-shell"><div class="english-card-head"><div><span class="english-eyebrow">ACTIVE RECALL</span><h3>فلش‌کارت واژگان انگلیسی</h3><p>کارت را برگردان، معنی را به یاد بیاور و میزان تسلطت را ثبت کن.</p></div><span class="english-icon">🃏</span></div><div class="aba-flash-controls"><label>دسته‌بندی<select id="abaFlashCategory" class="input"><option value="all">همهٔ دسته‌ها</option></select></label><label>وضعیت مرور<select id="abaFlashMode" class="input"><option value="all">همهٔ واژه‌ها</option><option value="new">واژه‌های جدید</option><option value="review">نیازمند مرور</option></select></label></div><input id="abaFlashSearch" class="input" type="search" placeholder="جست‌وجوی واژه یا معنی فارسی…"><button type="button" class="aba-flash-card" id="abaFlashCard" aria-label="برگرداندن فلش‌کارت"><span id="abaFlashFront"></span><span id="abaFlashBack"></span></button><button type="button" class="english-chip aba-flash-speak" id="abaFlashSpeak">🔊 شنیدن تلفظ واژه</button><div class="aba-flash-meta"><span id="abaFlashCounter">۰ کارت</span><span id="abaFlashStatus" role="status">در حال آماده‌سازی بانک واژگان…</span></div><div class="aba-flash-actions"><button type="button" class="english-chip" id="abaFlashFlip">↻ نمایش معنی</button><button type="button" class="english-chip" id="abaFlashReview">↺ نیاز به مرور</button><button type="button" class="english-chip aba-flash-primary" id="abaFlashKnown">✓ بلدم</button><button type="button" class="english-chip" id="abaFlashNext">کارت بعدی ←</button></div><div class="aba-flash-progress"><div><span id="abaFlashProgress"></span></div><small id="abaFlashProgressText">۰ واژه بلد هستم</small></div><p class="small">پیشرفت فلش‌کارت‌ها فقط روی همین دستگاه ذخیره می‌شود. پاک‌کردن داده‌های مرورگر ممکن است آن را حذف کند.</p></div>';
 tabs.append(tab);audio.after(pane);
 function activate(){tabs.querySelectorAll('.english-tab').forEach(x=>x.classList.toggle('active',x===tab));view.querySelectorAll('.english-pane').forEach(x=>x.classList.toggle('active',x===pane))}
 tab.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();const check=window.DanarestanSubscriptions?.consume;if(typeof check==='function'&&!await check('flashcards'))return;activate()});
 tabs.addEventListener('click',e=>{const b=e.target.closest('.english-tab');if(!b||b===tab)return;});
 $('abaFlashCard').addEventListener('click',()=>{flipped=!flipped;render()});
 $('abaFlashFlip').addEventListener('click',()=>{flipped=!flipped;render()});
 $('abaFlashSpeak').addEventListener('click',()=>{const item=current();if(item&&typeof window.speakEnglish==='function')window.speakEnglish(item.word);else setStatus('موتور تلفظ این دستگاه در دسترس نیست.')});
 $('abaFlashNext').addEventListener('click',next);
 $('abaFlashKnown').addEventListener('click',()=>mark('known'));
 $('abaFlashReview').addEventListener('click',()=>mark('review'));
 $('abaFlashSearch').addEventListener('input',()=>{index=0;rebuild()});
 $('abaFlashCategory').addEventListener('change',e=>{category=e.target.value;index=0;rebuild()});
 $('abaFlashMode').addEventListener('change',e=>{mode=e.target.value;index=0;rebuild()});
 buildDeck();
 const categories=[...new Set(deck.map(x=>x.category))].sort((a,b)=>a.localeCompare(b,'fa'));
 categories.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;$('abaFlashCategory').append(o)});
 rebuild();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.DanarestanFlashcards={version:1,getStats:()=>({total:deck.length,known:known.size,review:review.size})};
})();