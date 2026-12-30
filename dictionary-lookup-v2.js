/* Danarestan Lexicon v2: multi-provider EN-FA / FA-EN lookup, pronunciation, fuzzy search and offline cache. */
(()=>{'use strict';
if(window.__ABA_LEXICON_V2__)return;window.__ABA_LEXICON_V2__=true;
const OPENJAM='https://openjam.amirj4m.com/v1';
const NEST='https://open.nestapi.ir/apis-1/vajehyab';
const FREE='https://api.dictionaryapi.dev/api/v2/entries/en/';
const FA_API='https://fa.wiktionary.org/w/api.php';
const DB='ABA-Lexicon-Offline-v2',STORE='entries';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('fa').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[\u200c\u200d]/g,' ').replace(/\s+/g,' ').trim();
const isFa=s=>/[\u0600-\u06FF]/.test(s);
let dbp=null,seq=0,timer=0,faTimer=0,oldSearch=window.searchEnglishDictionary,allCache=null,fullSyncPromise=null;
const favorites=()=>{try{return JSON.parse(localStorage.getItem('abaLexiconFavoritesV2')||'[]')}catch(_){return[]}};
const favSave=a=>{try{localStorage.setItem('abaLexiconFavoritesV2',JSON.stringify(a))}catch(_){}};
function db(){if(dbp)return dbp;dbp=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbp}
async function put(x){if(!x?.id)return;const d=await db();return new Promise((ok,no)=>{const t=d.transaction(STORE,'readwrite');t.objectStore(STORE).put(x);t.oncomplete=()=>{allCache=null;ok()};t.onerror=()=>no(t.error)})}
async function putMany(rows){const items=(rows||[]).filter(x=>x?.id);if(!items.length)return 0;const d=await db();return new Promise((ok,no)=>{const t=d.transaction(STORE,'readwrite'),s=t.objectStore(STORE);items.forEach(x=>s.put(x));t.oncomplete=()=>{allCache=null;ok(items.length)};t.onerror=()=>no(t.error)})}
async function all(){if(allCache)return allCache;const d=await db();return new Promise((ok,no)=>{const r=d.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>{allCache=r.result||[];ok(allCache)};r.onerror=()=>no(r.error)})}
async function get(id){const d=await db();return new Promise((ok,no)=>{const r=d.transaction(STORE).objectStore(STORE).get(id);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error)})}
function status(s){const n=$('dictionaryCount');if(n)n.textContent=s}
async function importExisting(){
 const now=Date.now(),batch=[];
 // Import the existing, curated offline English-Persian bank first. This was
 // previously used by the old screen but was never copied into the active lexicon.
 for(const row of (Array.isArray(window.ABA_HYBRID_LOCAL_WORDS)?window.ABA_HYBRID_LOCAL_WORDS:[])){
  const word=String(row?.[0]||'').trim().toLowerCase();if(!word)continue;
  batch.push({id:'en:'+norm(word),lang:'en',word,record:{english:word,localMeaning:String(row[1]||''),localExample:String(row[2]||''),senses:[],phonetics:[]},source:'بانک آفلاین واژگان دانارستان',updated:now});
 }
 // Import the legacy dictionary cache without replacing richer records.
 try{
  const oldDb=await new Promise((resolve,reject)=>{const req=indexedDB.open('ABA-English-Dictionary-v2');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
  if(oldDb.objectStoreNames.contains('words')){
   const oldRows=await new Promise((resolve,reject)=>{const req=oldDb.transaction('words').objectStore('words').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error)});
   for(const w of oldRows){const word=String(w.english||'').trim().toLowerCase();if(word)batch.push({id:'en:'+norm(word),lang:'en',word,record:w,source:'ذخیره قبلی دانارستان',updated:now})}
  }
  oldDb.close();
 }catch(_){}
 try{
  const r=await fetch('./504-essential-words.json',{cache:'force-cache'});
  if(r.ok){const j=await r.json();for(const w of j.words||[]){const word=String(w.english||'').trim().toLowerCase();if(word)batch.push({id:'en:'+norm(word),lang:'en',word,record:{english:word,group:w.group,order:w.order,senses:[]},source:'دوره ۵۰۴ واژه',updated:now})}}
 }catch(_){}
 try{for(const e of (window.ABAPersianDictionary?.all?.()||[])){const word=String(e[0]||'').trim();if(word)batch.push({id:'fa:'+norm(word),lang:'fa',word,record:{definition:e[1],synonyms:e[2],example:e[3]},source:'واژه‌نامه آفلاین دانارستان',updated:now})}}catch(_){}
 // De-duplicate by ID, retaining the most recent/richest occurrence.
 const unique=new Map();for(const x of batch){const prior=unique.get(x.id);if(!prior||JSON.stringify(x.record||{}).length>=JSON.stringify(prior.record||{}).length)unique.set(x.id,x)}
 const existing=new Map((await all()).map(x=>[x.id,x]));
 const writes=[...unique.values()].filter(x=>{const prior=existing.get(x.id);return !prior||JSON.stringify(x.record||{}).length>=JSON.stringify(prior.record||{}).length});
 await putMany(writes);
 window.__ABA_LEXICON_OFFLINE_IMPORTED__=unique.size;
}
async function syncFullOffline(){
 if(fullSyncPromise)return fullSyncPromise;
 fullSyncPromise=(async()=>{
  if(!navigator.onLine)throw new Error('برای دریافت اولیه فرهنگ کامل، یک‌بار به اینترنت وصل شو.');
  status('در حال بررسی نسخه بانک جامع واژگان…');
  const manifest=await fetchJSON(OPENJAM+'/bulk/manifest',20000);
  const version=String(manifest.dataset_version||'unknown'),previous=await get('meta:openjam');
  if(previous?.record?.dataset_version===version&&Number(previous.record.wordCount)>0){
   status('فرهنگ کامل آفلاین آماده است · '+Number(previous.record.wordCount).toLocaleString('fa-IR')+' واژه');
   return {skipped:true,wordCount:previous.record.wordCount,version};
  }
  const files=manifest.files||{};
  if(!files.words||!files.translations?.fa)throw new Error('فهرست بانک جامع ناقص است؛ فایل واژه‌ها یا ترجمه فارسی پیدا نشد.');
  status('در حال دریافت بانک جامع واژگان و ترجمه‌ها…');
  const [wordsData,translationsData,categoriesData,wordCategoriesData,expressionsData]=await Promise.all([
   fetchJSON(files.words,60000),fetchJSON(files.translations.fa,60000),
   files.categories?fetchJSON(files.categories,60000):Promise.resolve([]),
   files.word_categories?fetchJSON(files.word_categories,60000):Promise.resolve([]),
   files.expressions?fetchJSON(files.expressions,60000):Promise.resolve([])
  ]);
  const words=Array.isArray(wordsData)?wordsData:(wordsData.words||[]);
  const translations=Array.isArray(translationsData)?translationsData:(translationsData.translations||[]);
  const categories=Array.isArray(categoriesData)?categoriesData:(categoriesData.categories||[]);
  const wordCategories=Array.isArray(wordCategoriesData)?wordCategoriesData:(wordCategoriesData.word_categories||[]);
  const expressions=Array.isArray(expressionsData)?expressionsData:(expressionsData.expressions||[]);
  if(!words.length||!translations.length)throw new Error('فایل‌های بانک جامع خالی یا ناسالم دریافت شدند.');
  const bySense=new Map();
  for(const t of translations){if(!t.sense_id||!t.meaning)continue;const a=bySense.get(t.sense_id)||[];a.push({language_code:t.language_code||'fa',meaning:t.meaning,example:t.example||''});bySense.set(t.sense_id,a)}
  const categoryNames=new Map(categories.map(c=>[c.id,c.name_fa||c.name_en||c.slug||'']));
  const catsByWord=new Map();
  for(const link of wordCategories){const a=catsByWord.get(link.word_id)||[];const name=categoryNames.get(link.category_id);if(name)a.push(name);catsByWord.set(link.word_id,a)}
  const expressionsByHead=new Map();
  for(const ex of expressions){const key=ex.head_word_id||ex.head_english;if(!key)continue;const a=expressionsByHead.get(key)||[];a.push(ex);expressionsByHead.set(key,a)}
  const now=Date.now(),batch=words.map(w=>{
   const senses=(w.senses||[]).map(s=>({...s,translations:bySense.get(s.id)||[]}));
   return {id:'en:'+norm(w.english),lang:'en',word:String(w.english||''),record:{...w,senses,phonetics:w.phonetics||[],categories:catsByWord.get(w.id)||[],expressions:expressionsByHead.get(w.id)||expressionsByHead.get(w.english)||[]},source:'Openjam · بانک جامع آفلاین',updated:now};
  }).filter(x=>x.word);
  status('بانک دریافت شد؛ در حال ذخیره '+batch.length.toLocaleString('fa-IR')+' واژه و '+translations.length.toLocaleString('fa-IR')+' ترجمه در حافظه آفلاین…');
  for(let i=0;i<batch.length;i+=400){
   await putMany(batch.slice(i,i+400));
   if(i===0||i%4000===0)status('ذخیره آفلاین: '+Math.min(i+400,batch.length).toLocaleString('fa-IR')+' از '+batch.length.toLocaleString('fa-IR')+' واژه');
  }
  await put({id:'meta:openjam',lang:'meta',word:'Openjam dataset',record:{dataset_version:version,wordCount:batch.length,translationCount:translations.length,syncedAt:now},source:'Openjam MIT'});
  window.__ABA_LEX_LOCAL__=await all();
  status('فرهنگ کامل آفلاین آماده شد · '+batch.length.toLocaleString('fa-IR')+' واژه · '+translations.length.toLocaleString('fa-IR')+' معنی و ترجمه');
  return {wordCount:batch.length,translationCount:translations.length,version};
 })().finally(()=>{fullSyncPromise=null});
 return fullSyncPromise;
}
function mountOfflineSyncButton(){
 const tools=$('dictionaryCount')?.parentElement;
 if(!tools||$('abaLexiconFullOfflineSync'))return;
 const b=document.createElement('button');b.type='button';b.id='abaLexiconFullOfflineSync';b.className='english-chip';b.textContent='⬇ دریافت فرهنگ کامل برای آفلاین';b.title='دریافت یک‌باره بانک جامع واژگان و ترجمه‌ها';
 tools.insertBefore(b,$('dictionaryCount')||null);
 b.addEventListener('click',async()=>{
  b.disabled=true;b.textContent='در حال دریافت…';
  try{const r=await syncFullOffline();b.textContent='✓ بانک آفلاین آماده · '+Number(r.wordCount).toLocaleString('fa-IR')}
  catch(e){status(e.message||'دریافت فرهنگ کامل ناموفق بود.');b.textContent='تلاش دوباره برای دریافت بانک آفلاین'}
  finally{b.disabled=false}
 });
}
async function fetchJSON(url,timeout=8500){const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);try{const r=await fetch(url,{signal:c.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
function vajehyabRows(payload,q,lang){
 if(payload?.success===false)return[];
 const root=payload?.data??payload,rows=[],seen=new Set();
 const labels={moein:'فرهنگ فارسی معین',dehkhoda:'لغت‌نامه دهخدا',amid:'فرهنگ فارسی عمید',motaradef:'مترادف و متضاد',en2fa:'انگلیسی به فارسی',fa2en:'فارسی به انگلیسی',farhangestan:'فرهنگستان'};
 function add(title,text,source){
  title=String(title||q).trim();text=String(text||'').trim();if(!text)return;
  const key=norm(title)+'|'+norm(text).slice(0,100);if(seen.has(key))return;seen.add(key);
  rows.push({id:(lang==='fa'?'fa:':'en:')+norm(title),lang,word:title,record:lang==='fa'?{definition:text,source:labels[source]||source||'واژه‌یاب'}:{english:title,localMeaning:text,source:labels[source]||source||'واژه‌یاب'},source:labels[source]||source||'واژه‌یاب',cacheable:false});
 }
 function walk(v,key=''){
  if(v==null)return;
  if(Array.isArray(v)){v.forEach(x=>walk(x,key));return}
  if(typeof v==='string'){if(v.trim().length>2)add(q,v,key);return}
  if(typeof v!=='object')return;
  const title=v.title||v.word||v.term||v.headword||v.entry||v.name||q;
  const text=v.text||v.definition||v.meaning||v.description||v.content||v.gloss||v.translation;
  const source=v.source||v.dictionary||v.dict||v.source_name||key;
  if(text){add(title,text,source);return}
  for(const [k,val] of Object.entries(v))walk(val,k);
 }
 walk(root);
 return rows.slice(0,40);
}
async function fetchVajehyab(q,dict='all'){
 const url=NEST+'?q='+encodeURIComponent(q)+'&dict='+encodeURIComponent(dict)+'&detail=true';
 const payload=await fetchJSON(url);return vajehyabRows(payload,q,dict==='en2fa'||dict==='fa2en'?'en':'fa');
}
function localSearch(q,lang,rows){const n=norm(q);return rows.filter(x=>{if(lang==='fa'&&x.lang==='en')return norm(x.record?.localMeaning||'').includes(n)||(x.record?.senses||[]).some(s=>(s.translations||[]).some(t=>t.language_code==='fa'&&norm(t.meaning).includes(n)));if(x.lang!==lang)return false;return [x.word,x.record?.definition,x.record?.synonyms,x.record?.localMeaning,...(x.record?.senses||[]).flatMap(s=>[s.definition_en,...(s.translations||[]).map(t=>t.meaning)])].some(v=>norm(v).includes(n))}).sort((a,b)=>{const aa=norm(a.word),bb=norm(b.word);return (aa.startsWith(n)?0:1)-(bb.startsWith(n)?0:1)||aa.localeCompare(bb)})}
function getFa(record){const out=[];for(const s of record?.senses||[])for(const t of s.translations||[])if(t.language_code==='fa'&&t.meaning)out.push(t.meaning);if(record?.localMeaning)out.push(record.localMeaning);if(record?.definition)out.push(record.definition);return [...new Set(out)]}
function renderEnglishRows(rows,q,label){
 const box=$('dictionaryResults');if(!box)return;const seen=new Set(),uniq=rows.filter(x=>{const k=norm(x.word||x.english);if(!k||seen.has(k))return false;seen.add(k);return true}).slice(0,40);
 box.innerHTML=uniq.length?uniq.map(x=>{const w=x.word||x.english,fa=getFa(x.record||x),pos=(x.record?.senses||[]).map(s=>s.part_of_speech).filter(Boolean).slice(0,2).join(' · ');return '<button type="button" class="eng-dict-entry aba-lex-result" data-lex-lang="'+esc(x.lang||'en')+'" data-lex-word="'+esc(w)+'"><span class="eng-dict-main"><bdi dir="'+(isFa(w)?'rtl':'ltr')+'" class="dn-dict-word">'+esc(w)+'</bdi><span dir="auto">'+esc(fa.slice(0,3).join('، ')||x.record?.meanings?.[0]?.definitions?.[0]?.definition||'برای معنی و مثال لمس کن')+'</span><small dir="auto">'+esc(pos||x.source||'واژه')+'</small></span><span class="eng-dict-actions">'+(favorites().includes('en:'+norm(w))?'★':'›')+'</span></button>'}).join(''):'<div class="mutedbox">در بانک آفلاین نتیجه‌ای پیدا نشد؛ جست‌وجوی آنلاین در حال بررسی است.</div>';
 status(uniq.length+' نتیجه · '+label);
}
async function detailPersian(word){
 const key=norm(word),box=$('dictionaryResults');if(!box)return;
 box.innerHTML='<div class="mutedbox">در حال گردآوری معنی فارسی…</div>';
 let cached=await get('fa:'+key),rows=[];
 if(navigator.onLine)rows=await fetchVajehyab(word,'all').catch(()=>[]);
 const local=cached?.record||{},defs=[local.definition,local.localMeaning,...rows.map(x=>x.record?.definition||x.record?.localMeaning)].filter(Boolean);
 const unique=[...new Set(defs)];
 const examples=[local.example,...rows.map(x=>x.record?.example)].filter(Boolean);
 if(rows.length)await putMany(rows.filter(x=>x.cacheable!==false).map(x=>({...x,updated:Date.now()})));
 box.innerHTML='<article class="eng-dict-entry aba-lex-detail"><button type="button" class="english-chip" id="abaLexBack">← نتایج</button><header><div><h2 dir="auto"><bdi dir="auto">'+esc(word)+'</bdi></h2><small>فارسی به انگلیسی · فرهنگ لغت دوزبانه</small></div></header>'+(unique.length?unique.map((v,i)=>'<section class="aba-lex-sense"><b>معنی '+(i+1)+'</b><p dir="auto">'+esc(v)+'</p></section>').join(''):'<p>برای این مدخل معنی آفلاین ثبت نشده و منبع آنلاین هم پاسخ نداد.</p>')+(examples.length?'<section><h3>مثال</h3><p dir="auto">'+esc(examples.join('؛ '))+'</p></section>':'')+'<p class="small">منبع: '+esc(cached?.source||rows[0]?.source||'واژه‌نامه‌های آنلاین')+'</p></article>';
 $('abaLexBack').onclick=()=>searchEnglish($('dictionarySearch')?.value||word);
}
function toFreeRecord(arr,word){const meanings=[];let phonetics=[];for(const e of arr||[]){phonetics.push(...(e.phonetics||[]));for(const m of e.meanings||[])for(const d of m.definitions||[])meanings.push({part_of_speech:m.partOfSpeech||'',definition_en:d.definition||'',example_en:d.example||'',synonyms:[...(m.synonyms||[]),...(d.synonyms||[])],antonyms:[...(m.antonyms||[]),...(d.antonyms||[])]})}return {english:word,senses:meanings.map(m=>({...m,translations:[]})),phonetics,origin:(arr||[]).map(x=>x.origin).filter(Boolean).join(' · '),source:'Free Dictionary API / Wiktionary'} }
async function openjamSearch(q,from){const p=await fetchJSON(OPENJAM+'/search?q='+encodeURIComponent(q)+'&from='+from+'&mode=contains&limit=30');return (p.results||[]).map(x=>({id:(from==='fa'?'fa:':'en:')+norm(x.english||x.word||x.persian||q),lang:from,word:x.english||x.word||x.persian||q,record:x,source:'Openjam'}))}
async function searchEnglish(q){
 const token=++seq,query=String(q||'').trim();if(!query){const rows=await all();renderEnglishRows(rows.filter(x=>x.lang==='en').slice(0,50),'','آفلاین');return}
 const lang=isFa(query)?'fa':'en',cached=await all();let local=localSearch(query,lang,cached);
 renderEnglishRows(local,query,'حافظه آفلاین');
 if(!navigator.onLine){if(!local.length)status('آفلاین · این واژه هنوز ذخیره نشده است');return}
 clearTimeout(timer);timer=setTimeout(async()=>{
  const tasks=[openjamSearch(query,lang).catch(()=>[]),fetchVajehyab(query,lang==='en'?'en2fa':'fa2en').catch(()=>[])];
  if(lang==='en'&&/^[a-z][a-z\s'-]{0,60}$/i.test(query))tasks.push(fetchJSON(FREE+encodeURIComponent(query.toLowerCase())).then(a=>[{id:'en:'+norm(query),lang:'en',word:query,record:toFreeRecord(a,query),source:'Free Dictionary'}]).catch(()=>[]));
  const results=await Promise.all(tasks);if(token!==seq)return;
  const remote=results.flat();
  for(const x of remote){const word=String(x.word||'').trim();if(word&&x.cacheable!==false)await put({...x,id:(x.lang==='fa'?'fa:':'en:')+norm(word),updated:Date.now()})}
  const merged=[...remote,...local];renderEnglishRows(merged,query,remote.length?'آنلاین + آفلاین':'آفلاین');
  if(!remote.length&&!local.length)status('در منابع فعلی پیدا نشد؛ املای دیگری را امتحان کن');
 },260);
}
async function wiktionaryEn(word){
 const url='https://en.wiktionary.org/api/rest_v1/page/definition/'+encodeURIComponent(word);
 try{const data=await fetchJSON(url);const senses=[];for(const [lang,groups] of Object.entries(data||{}))for(const g of groups||[])for(const d of g.definitions||[])senses.push({part_of_speech:g.partOfSpeech||'',definition_en:strip(d.definition||''),example_en:strip(d.examples?.[0]?.text||''),translations:[] ,language:lang});return senses}catch(_){return[]}
}
function strip(s){return String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()}
async function detailEnglish(word){
 const key=norm(word),box=$('dictionaryResults');if(!box)return;
 box.innerHTML='<div class="mutedbox">در حال گردآوری معنی‌ها از چند فرهنگ لغت…</div>';
 const cached=await get('en:'+key);let record=cached?.record||{english:word,senses:[]},moeinRows=[];
 if(navigator.onLine){
  const [free,open,moein]=await Promise.all([
   fetchJSON(FREE+encodeURIComponent(word)).then(a=>toFreeRecord(a,word)).catch(()=>null),
   fetchJSON(OPENJAM+'/words/'+encodeURIComponent(key)).catch(()=>null),
   fetchVajehyab(word,'en2fa').catch(()=>[])
  ]);
  if(free)record={...record,...free,senses:[...(open?.senses||[]),...free.senses],phonetics:free.phonetics};
  if(open)record={...record,...open,english:open.english||word,senses:[...(open.senses||[]),...(free?.senses||[])],phonetics:[...(open.phonetics||[]),...(free?.phonetics||[])]};
  moeinRows=moein||[];
  if(!getFa(record).length&&!record.senses?.length){const senses=await wiktionaryEn(word);if(senses.length)record={...record,senses,source:'Wiktionary CC BY-SA'}}
  if(open||free)await put({id:'en:'+key,lang:'en',word:record.english||word,record,source:record.source||'Openjam + Free Dictionary',updated:Date.now()});
 }
 const displayRecord={...record};
 const moeinMeanings=moeinRows.map(x=>x.record?.localMeaning).filter(Boolean);
 if(moeinMeanings.length)displayRecord.localMeaning=[getFa(record).join('؛ '),...moeinMeanings].filter(Boolean).join('؛ ');
 const senses=displayRecord.senses||[],phon=(displayRecord.phonetics||[]).find(p=>p.variant==='us'||/us|american/i.test(p.audio_url||p.audio||''))||(displayRecord.phonetics||[])[0]||{};
 const fa=getFa(displayRecord),localExample=displayRecord.localExample||displayRecord.example||'',def=senses.filter(s=>s.definition_en),syn=[...new Set(senses.flatMap(s=>s.synonyms||[]))].slice(0,18),ant=[...new Set(senses.flatMap(s=>s.antonyms||[]))].slice(0,18);
 box.innerHTML='<article class="eng-dict-entry aba-lex-detail"><button type="button" class="english-chip" id="abaLexBack">← نتایج</button><header><div><h2 dir="ltr">'+esc(displayRecord.english||word)+'</h2><small>'+esc(displayRecord.level||displayRecord.group||'فرهنگ لغت چندمنبعی')+'</small></div><div class="btnrow"><button type="button" class="english-chip" id="abaLexSpeak">🔊 تلفظ</button>'+(phon.audio_url||phon.audio?'<button type="button" class="english-chip" id="abaLexAudio">▶ فایل صوتی</button>':'')+'<button type="button" class="english-chip" id="abaLexFav">'+(favorites().includes('en:'+key)?'★ نشان‌شده':'☆ ذخیره')+'</button></div></header>'+(phon.ipa||phon.text?'<p dir="ltr" class="aba-lex-ipa">'+esc(phon.ipa||phon.text)+'</p>':'<p class="small">آوانگاری این مدخل در منبع آفلاین ثبت نشده؛ تلفظ با موتور گفتار دستگاه پخش می‌شود.</p>')+(fa.length?'<section><h3>معنی فارسی</h3><p>'+esc(fa.join('؛ '))+'</p></section>':'<section><p>ترجمه فارسی این مدخل در منابع متصل پیدا نشد.</p></section>')+ (localExample?'<section><h3>مثال کاربردی</h3><p dir="ltr">'+esc(localExample)+'</p><button type="button" class="english-chip" id="abaLexExampleSpeak">🔊 شنیدن مثال</button></section>':'')+def.slice(0,16).map(s=>'<section class="aba-lex-sense"><b>'+esc(s.part_of_speech||'تعریف')+'</b><p dir="ltr">'+esc(s.definition_en)+'</p>'+(s.example_en?'<p dir="ltr" class="small">'+esc(s.example_en)+'</p>':'')+'</section>').join('')+(syn.length?'<section><h3>مترادف‌ها</h3><p dir="ltr">'+syn.map(esc).join(' · ')+'</p></section>':'')+(ant.length?'<section><h3>متضادها</h3><p dir="ltr">'+ant.map(esc).join(' · ')+'</p></section>':'')+'<p class="small">منابع: Openjam، Free Dictionary/Wiktionary و واژه‌یاب (برای فرهنگ‌های فارسی). محتوای فرهنگ‌های دارای محدودیت بازنشر فقط به‌صورت آنلاین نمایش داده می‌شود.</p></article>';
 $('abaLexBack').onclick=()=>searchEnglish($('dictionarySearch')?.value||word);
 $('abaLexSpeak').onclick=()=>window.speakEnglish?.(word);$('abaLexExampleSpeak')?.addEventListener('click',()=>window.speakEnglish?.(localExample));
 $('abaLexAudio')?.addEventListener('click',()=>{const src=phon.audio_url||phon.audio;if(src){const a=new Audio(src.startsWith('//')?'https:'+src:src);a.play().catch(()=>status('پخش فایل صوتی ممکن نشد'))}});
 $('abaLexFav').onclick=()=>{const a=favorites(),id='en:'+key;favSave(a.includes(id)?a.filter(x=>x!==id):[...a,id]);$('abaLexFav').textContent=favorites().includes(id)?'★ نشان‌شده':'☆ ذخیره'};
}
async function searchFaOnline(q){
 const root=$('abaPersianDictionaryResults');if(!root)return;
 const token=++seq,query=String(q||'').trim();if(query.length<2||!navigator.onLine)return;
 try{
  const [moein,openjam]=await Promise.all([fetchVajehyab(query,'all').catch(()=>[]),openjamSearch(query,'fa').catch(()=>[])]);
  if(token!==seq)return;
  if(openjam.length)root.insertAdjacentHTML('beforeend',openjam.map(x=>'<article class="aba-fa-dict-entry aba-fa-online"><div class="aba-fa-dict-title"><strong dir="ltr">'+esc(x.word)+'</strong><span>Openjam · آنلاین</span></div><p>'+esc(getFa(x.record).slice(0,4).join('؛ ')||x.record?.matched_meaning||'ترجمه در جزئیات مدخل')+'</p></article>').join(''));
  if(moein.length)root.insertAdjacentHTML('beforeend',moein.map(x=>'<article class="aba-fa-dict-entry aba-fa-online"><div class="aba-fa-dict-title"><strong>'+esc(x.word)+'</strong><span>'+esc(x.source)+'</span></div><p>'+esc(x.record.definition||x.record.localMeaning||'')+'</p><small>نتیجه آنلاین · واژه‌یاب / NestAPI</small></article>').join(''));
  const data=await fetchJSON(FA_API+'?action=query&format=json&list=search&srsearch='+encodeURIComponent(query)+'&srlimit=6&origin=*');
  if(token!==seq)return;const hits=data.query?.search||[];if(!hits.length)return;
  const pages=await fetchJSON(FA_API+'?action=query&format=json&prop=extracts&explaintext=1&exsectionformat=plain&origin=*&titles='+encodeURIComponent(hits[0].title));
  if(token!==seq)return;const p=Object.values(pages.query?.pages||{}).find(x=>x&&!x.missing&&x.extract);if(!p)return;
  const record={definition:String(p.extract).slice(0,5000),synonyms:'',example:'',wikiUrl:'https://fa.wiktionary.org/wiki/'+encodeURIComponent(p.title)};
  await put({id:'fa:'+norm(p.title),lang:'fa',word:p.title,record,source:'ویکی‌واژه فارسی · CC BY-SA',updated:Date.now()});
  root.insertAdjacentHTML('beforeend','<article class="aba-fa-dict-entry aba-fa-online"><div class="aba-fa-dict-title"><strong>'+esc(p.title)+'</strong><span>ویکی‌واژه · آنلاین</span></div><p>'+esc(record.definition)+'</p><a target="_blank" rel="noopener" href="'+esc(record.wikiUrl)+'">مشاهده منبع و تاریخچه مدخل</a></article>');
 }catch(e){if(token===seq)status('فرهنگ‌های آنلاین فارسی موقتاً پاسخ ندادند؛ مدخل‌های ذخیره‌شده همچنان در دسترس‌اند')}
}
function searchPersian(q){
 const root=$('abaPersianDictionaryResults');if(!root)return;const query=String(q||'').trim(),n=norm(query);clearTimeout(faTimer);const token=++seq;
 if(!query){root.innerHTML='<div class="mutedbox">واژه فارسی را جست‌وجو کن.</div>';return}
 const rows=localSearch(query,'fa',window.__ABA_LEX_LOCAL||[]),english=rows.filter(x=>x.lang==='en').slice(0,30),persian=rows.filter(x=>x.lang==='fa').slice(0,30);
 const cards=english.map(x=>'<article class="aba-fa-dict-entry"><div class="aba-fa-dict-title"><strong dir="ltr">'+esc(x.word)+'</strong><span>ترجمه انگلیسی · آفلاین</span></div><p>'+esc(getFa(x.record).slice(0,4).join('؛ '))+'</p><small>'+esc(x.record.level||x.record.source_list||'')+'</small></article>').concat(persian.map(x=>'<article class="aba-fa-dict-entry"><div class="aba-fa-dict-title"><strong>'+esc(x.word)+'</strong><span>'+esc(x.source||'آفلاین')+'</span></div><p>'+esc(x.record.definition||getFa(x.record).join('، '))+'</p>'+(x.record.example?'<div class="aba-fa-dict-example">مثال: '+esc(x.record.example)+'</div>':'')+'</article>'));
 root.innerHTML=cards.length?cards.join(''):'<div class="mutedbox">در بانک آفلاین پیدا نشد؛ جست‌وجوی آنلاین…</div>';
 const count=$('abaPersianDictionaryCount');if(count)count.textContent=cards.length.toLocaleString('fa-IR')+' نتیجه آفلاین';
 if(n.length>=2&&navigator.onLine)faTimer=setTimeout(()=>searchFaOnline(query),350);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lex-word]');if(b){(b.dataset.lexLang==='fa'?detailPersian:detailEnglish)(b.dataset.lexWord);return}});
window.searchEnglishDictionary=q=>searchEnglish(q);
window.showFavoriteWords=async()=>{const fav=favorites(),rows=(await all()).filter(x=>fav.includes(x.id));renderEnglishRows(rows,'','واژه‌های ذخیره‌شده')};
document.addEventListener('input',e=>{if(e.target?.id==='abaPersianDictionarySearch'){const q=e.target.value;setTimeout(()=>{if($('abaPersianDictionarySearch')?.value===q)searchPersian(q)},0)}},true);
window.ABALexicon={version:3,searchEnglish,searchPersian,detailEnglish,syncOffline:syncFullOffline,offlineCount:async()=> (await all()).filter(x=>x.lang==='en'||x.lang==='fa').length};
async function start(){try{await db();await importExisting();window.__ABA_LEX_LOCAL__=await all();mountOfflineSyncButton();const input=$('dictionarySearch');searchEnglish(input?.value||'')}catch(e){console.warn('Lexicon offline database unavailable',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('aba:dictionary-cache-updated',()=>{importExisting().then(async()=>{window.__ABA_LEX_LOCAL__=await all();const input=$('dictionarySearch');if(input?.value)searchEnglish(input.value)}).catch(e=>console.warn('Offline lexicon refresh failed',e))});
window.addEventListener('online',()=>{const input=$('dictionarySearch');if(input?.value)searchEnglish(input.value)});
})();