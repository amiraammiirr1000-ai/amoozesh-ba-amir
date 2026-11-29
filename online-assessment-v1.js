/* Secure online classroom assessments for teacher-created multiple-choice quizzes. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
const client=()=>window.AmirAuth?.client;
const profile=()=>window.AmirAuth?.profile;
let view=null,questionCounter=0;
const css=`
#onlineAssessments{display:grid;gap:12px}
.oa-hero{padding:18px;border-radius:20px;color:#fff;background:linear-gradient(125deg,#183b59,#4d54a5 70%,#a65c9c);box-shadow:0 12px 26px #1a315022}
.oa-hero h2{margin:0 0 4px;color:#fff;font-size:18px}.oa-hero p{margin:0;color:#e9edff;font-size:11px}
.oa-card{padding:15px;border:1px solid var(--line);border-radius:17px;background:var(--white);box-shadow:0 7px 20px #173c4c0b}
.oa-question{padding:13px;margin:10px 0;border:1px solid var(--line);border-radius:15px;background:var(--bg)}
.oa-question-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.oa-question input,.oa-question select{min-width:0;width:100%;border:1px solid var(--line);border-radius:10px;padding:9px;background:var(--white);color:var(--ink)}
.oa-option{display:flex;align-items:center;gap:8px;margin:7px 0;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--white)}
.oa-option input{width:auto}.oa-muted{font-size:11px;color:var(--muted)}
.oa-result{padding:12px;border-radius:14px;background:#e8f7f0;color:#145d48;font-weight:800}
@media(max-width:390px){.oa-question-grid{grid-template-columns:1fr}}
`;
function ensure(){
 const main=document.querySelector('main.content');if(!main)return;
 view=$('onlineAssessments');
 if(!view){view=document.createElement('section');view.id='onlineAssessments';view.className='view';main.append(view);}
 if(!$('onlineAssessmentStyle')){const st=document.createElement('style');st.id='onlineAssessmentStyle';st.textContent=css;document.head.append(st);}
 if(view.dataset.wired==='1')return;
 view.dataset.wired='1';
 view.addEventListener('click',onClick);
 view.addEventListener('submit',onSubmit);
}
function shell(body){view.innerHTML='<div class="section-head"><div><h2>📝 آزمون‌های آنلاین کلاسی</h2><p class="small">آزمون‌های ساخته‌شده توسط آموزگار، با ثبت امن نتیجه</p></div><span class="tag">آنلاین</span></div><div class="oa-hero"><h2>سنجش یادگیری، فراتر از تمرین</h2><p>آزمون آفلاین برای تمرین شخصی در دسترس است؛ این بخش برای آزمون‌های کلاسی و ثبت نتیجه روی حساب کاربری استفاده می‌شود.</p></div>'+body;}
function addQuestion(){
 const host=$('oaQuestions');if(!host)return;
 const n=++questionCounter;
 const row=document.createElement('div');row.className='oa-question';row.dataset.question='1';
 row.innerHTML='<div class="row" style="display:flex;align-items:center;justify-content:space-between"><b>سؤال '+fa(n)+'</b><button type="button" class="btn light" data-oa-remove>حذف</button></div><input data-oa-prompt class="input" placeholder="متن سؤال را بنویس..." style="margin:8px 0"><div class="oa-question-grid">'+['A','B','C','D'].map((k)=>'<label><span class="oa-muted">گزینه '+k+'</span><input data-oa-option="'+k+'" placeholder="متن گزینه '+k+'"></label>').join('')+'</div><label class="small" style="display:block;margin-top:8px">پاسخ درست</label><select data-oa-answer class="input"><option value="A">گزینه A</option><option value="B">گزینه B</option><option value="C">گزینه C</option><option value="D">گزینه D</option></select>';
 host.append(row);
}
async function render(){
 ensure();if(!view)return;
 const p=profile(),db=client();
 if(!p||!db||!window.AmirAuth?.ready){shell('<div class="oa-card"><h3>ورود به حساب لازم است</h3><p class="oa-muted">برای ساخت یا شرکت در آزمون آنلاین، ابتدا وارد حساب کاربری شو و اتصال اینترنت را بررسی کن.</p><button class="btn gold" data-oa-profile>ورود / پروفایل</button></div>');return;}
 if(p.role==='teacher'){await renderTeacher(db,p);return;}
 if(p.role==='student'){await renderStudent(db,p);return;}
 shell('<div class="oa-card"><p>این بخش برای حساب‌های دانش‌آموز و آموزگار فعال است.</p></div>');
}
async function renderTeacher(db,p){
 shell('<div class="oa-card"><h3>ساخت آزمون جدید</h3><form id="oaCreateForm"><label class="small">عنوان آزمون</label><input id="oaTitle" class="input" required maxlength="120" placeholder="مثلاً آزمون فصل اول ریاضی" style="margin:5px 0 10px"><div class="oa-question-grid"><label><span class="small">کلاس</span><select id="oaClass" class="input" required></select></label><label><span class="small">پایه</span><select id="oaGrade" class="input"><option>اول</option><option>دوم</option><option>سوم</option><option>چهارم</option><option>پنجم</option><option selected>ششم</option></select></label><label><span class="small">درس</span><input id="oaSubject" class="input" value="ریاضی" required></label><label><span class="small">وضعیت</span><select id="oaPublish" class="input"><option value="false">پیش‌نویس</option><option value="true">انتشار برای دانش‌آموزان</option></select></label></div><h4>سؤال‌ها (۲ تا ۳۰ سؤال چهارگزینه‌ای)</h4><div id="oaQuestions"></div><div class="btnrow"><button type="button" class="btn light" data-oa-add>افزودن سؤال</button><button type="submit" class="btn gold">ذخیره آزمون</button></div><p class="oa-muted">پاسخ صحیح روی سرور تصحیح می‌شود؛ نمره از مرورگر دانش‌آموز پذیرفته نمی‌شود.</p></form></div><div id="oaTeacherQuizzes" class="oa-card"><h3>آزمون‌های من</h3><p class="oa-muted">در حال دریافت فهرست آزمون‌ها…</p></div>');
 const {data,error}=await db.from('classes').select('id,title,grade,subject').eq('teacher_id',p.id).order('created_at',{ascending:false});
 const select=$('oaClass');if(error){select.innerHTML='<option value="">خطا در دریافت کلاس‌ها</option>';select.disabled=true;}else{select.innerHTML=(data||[]).map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+' · پایه '+esc(c.grade||'')+'</option>').join('')||'<option value="">ابتدا یک کلاس ایجاد کن</option>';if(data?.length)select.value=data[0].id;}
 questionCounter=0;addQuestion();addQuestion();
 const list=$('oaTeacherQuizzes');
 const q=await db.from('online_quizzes').select('id,title,grade,subject,is_published,created_at').eq('teacher_id',p.id).order('created_at',{ascending:false});
 if(q.error){list.innerHTML='<h3>آزمون‌های من</h3><p class="oa-muted">دریافت آزمون‌ها ممکن نشد: '+esc(q.error.message)+'</p>';return;}
 list.innerHTML='<h3>آزمون‌های من</h3>'+(q.data||[]).map(x=>'<article class="oa-question"><b>'+esc(x.title)+'</b><p class="oa-muted">پایه '+esc(x.grade)+' · '+esc(x.subject)+' · '+(x.is_published?'منتشرشده':'پیش‌نویس')+'</p><button type="button" class="btn outline" data-oa-results="'+esc(x.id)+'">مشاهده نتیجه‌ها</button><div id="oa-results-'+esc(x.id)+'"></div></article>').join('')||'<p class="oa-muted">هنوز آزمونی نساخته‌ای.</p>';
}
async function renderStudent(db,p){
 shell('<div class="oa-card"><h3>آزمون‌های منتشرشده برای کلاس‌های من</h3><div id="oaStudentQuizzes" class="oa-muted">در حال دریافت آزمون‌ها…</div></div><div id="oaTakeArea"></div>');
 const {data,error}=await db.from('online_quizzes').select('id,title,grade,subject,created_at').eq('is_published',true).order('created_at',{ascending:false});
 const host=$('oaStudentQuizzes');if(error){host.textContent='دریافت آزمون‌ها ممکن نشد: '+error.message;return;}
 host.innerHTML=(data||[]).map(x=>'<article class="oa-question"><b>'+esc(x.title)+'</b><p class="oa-muted">پایه '+esc(x.grade)+' · '+esc(x.subject)+'</p><button type="button" class="btn gold" data-oa-take="'+esc(x.id)+'">شروع آزمون</button></article>').join('')||'<p>فعلاً آزمون منتشرشده‌ای برای کلاس‌های عضو‌شده وجود ندارد.</p>';
}
async function openQuiz(id){
 const db=client(),host=$('oaTakeArea');if(!db||!host)return;
 host.innerHTML='<div class="oa-card">در حال بارگذاری آزمون…</div>';
 const {data,error}=await db.from('online_quizzes').select('id,title,grade,subject,questions').eq('id',id).single();
 if(error){host.innerHTML='<div class="oa-card">آزمون باز نشد: '+esc(error.message)+'</div>';return;}
 const questions=Array.isArray(data.questions)?data.questions:[];
 if(questions.length<2){host.textContent='این آزمون سؤال کافی ندارد.';return;}
 host.innerHTML='<form id="oaAttemptForm" data-quiz-id="'+esc(data.id)+'" class="oa-card"><h3>'+esc(data.title)+'</h3><p class="oa-muted">پایه '+esc(data.grade)+' · '+esc(data.subject)+' · '+fa(questions.length)+' سؤال</p>'+questions.map((q,i)=>'<div class="oa-question"><b>'+fa(i+1)+'. '+esc(q.prompt)+'</b>'+q.options.map(o=>'<label class="oa-option"><input type="radio" name="oa-q-'+i+'" value="'+esc(o.key)+'" required><span>'+esc(o.text)+'</span></label>').join('')+'</div>').join('')+'<button type="submit" class="btn gold full">ثبت نهایی پاسخ‌ها</button><p class="oa-muted">پس از ثبت، پاسخ‌ها قابل ویرایش نیستند.</p></form>';
 host.scrollIntoView({behavior:'smooth',block:'start'});
}
async function showResults(id){
 const db=client(),host=$('oa-results-'+id);if(!db||!host)return;
 host.textContent='در حال دریافت نتیجه‌ها…';
 const {data,error}=await db.from('online_quiz_attempts').select('score,total,submitted_at').eq('quiz_id',id).order('submitted_at',{ascending:false});
 if(error){host.textContent='دریافت نتیجه‌ها ناموفق بود: '+error.message;return;}
 host.innerHTML=(data||[]).map(x=>'<p class="oa-muted">نمره: <b>'+fa(x.score)+' از '+fa(x.total)+'</b> · '+new Date(x.submitted_at).toLocaleString('fa-IR')+'</p>').join('')||'<p class="oa-muted">هنوز پاسخی ثبت نشده است.</p>';
}
async function onSubmit(e){
 if(e.target.id==='oaCreateForm'){
  e.preventDefault();const db=client(),p=profile();if(!db||!p)return;
  const rows=[...e.target.querySelectorAll('[data-question]')];
  const questions=rows.map(row=>({prompt:row.querySelector('[data-oa-prompt]').value.trim(),options:['A','B','C','D'].map(key=>({key,text:row.querySelector('[data-oa-option="'+key+'"]').value.trim()})).filter(o=>o.text),answer:row.querySelector('[data-oa-answer]').value}));
  if(questions.length<2||questions.length>30||questions.some(q=>!q.prompt||q.options.length<2||!q.options.some(o=>o.key===q.answer))){alert('برای هر سؤال، متن و دست‌کم دو گزینه وارد کن و پاسخ درست را انتخاب کن.');return;}
  const payload={teacher_id:p.id,class_id:$('oaClass').value,title:$('oaTitle').value.trim(),grade:$('oaGrade').value,subject:$('oaSubject').value.trim(),questions,is_published:$('oaPublish').value==='true'};
  if(!payload.class_id){alert('ابتدا یک کلاس انتخاب کن.');return;}
  const {error}=await db.from('online_quizzes').insert(payload);
  if(error){alert('ذخیره آزمون انجام نشد: '+error.message+'\nاگر این اولین بار است، مهاجرت ۰۰۶ آزمون آنلاین باید در پایگاه داده اجرا شود.');return;}
  alert('آزمون ذخیره شد.');await render();return;
 }
 if(e.target.id==='oaAttemptForm'){
  e.preventDefault();const db=client(),p=profile();if(!db||!p)return;
  const id=e.target.dataset.quizId,answers={};
  [...e.target.querySelectorAll('[name^="oa-q-"]')].filter(x=>x.checked).forEach(x=>answers[x.name.replace('oa-q-','')]=x.value);
  const {data,error}=await db.from('online_quiz_attempts').insert({quiz_id:id,student_id:p.id,answers}).select('score,total,submitted_at').single();
  if(error){alert('ثبت پاسخ‌ها ناموفق بود: '+error.message);return;}
  $('oaTakeArea').innerHTML='<div class="oa-result">آزمون ثبت شد؛ نمره شما '+fa(data.score)+' از '+fa(data.total)+' است.</div>';
 }
}
async function onClick(e){
 const b=e.target.closest('[data-oa-add],[data-oa-remove],[data-oa-take],[data-oa-results],[data-oa-profile]');if(!b)return;
 if(b.hasAttribute('data-oa-add')){addQuestion();return;}
 if(b.hasAttribute('data-oa-remove')){b.closest('[data-question]')?.remove();return;}
 if(b.hasAttribute('data-oa-profile')){window.showView?.('profile');return;}
 if(b.dataset.oaTake){await openQuiz(b.dataset.oaTake);return;}
 if(b.dataset.oaResults){await showResults(b.dataset.oaResults);}
}
function init(){ensure();render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('amir:user-changed',()=>render());
window.AmirOnlineAssessments={refresh:render};
})();