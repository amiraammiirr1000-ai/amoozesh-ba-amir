/* Primary subject PDF library — links to the generated three-form assessment packs. */
(()=>{'use strict';
const grades=['اول','دوم','سوم','چهارم','پنجم','ششم'];
const subjects=[['math','ریاضی'],['persian','فارسی'],['science','علوم تجربی'],['social','مطالعات اجتماعی'],['religion','قرآن و هدیه‌های آسمان']];
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
function mount(){
 const view=document.getElementById('library');if(!view||document.getElementById('danarestanSubjectAssessmentLibrary'))return;
 const section=document.createElement('section');section.id='danarestanSubjectAssessmentLibrary';section.className='card';
 section.innerHTML='<div class="section-head"><div><h3>بانک نمونه‌آزمون پایه‌های اول تا ششم</h3><p class="small">سه فرم آزمون تألیفی برای هر درس، همراه پاسخ‌نامه جداگانه</p></div><span class="tag">۳۰ مجموعه PDF</span></div>'+grades.map((g,i)=>'<details style="border:1px solid var(--line);border-radius:13px;padding:10px;margin:8px 0" '+(i===0?'open':'')+'><summary style="font-weight:800;cursor:pointer">پایه '+g+'</summary><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px">'+subjects.map(([slug,label])=>'<a class="dana-pdf-grade" href="./assets/pdfs/primary-grade-'+(i+1)+'-'+slug+'-assessment-pack.pdf" target="_blank" rel="noopener" style="border:1px solid var(--line);border-radius:10px;padding:9px;text-decoration:none;color:var(--ink);font-size:11px"><b>'+label+'</b><small style="display:block;color:var(--muted)">۳ آزمون + پاسخ‌نامه</small></a>').join('')+'</div></details>').join('')+'<p class="small">این مجموعه‌ها از بانک تألیفی داخل دانارستان تولید شده‌اند؛ پاسخ‌های تشریحی و خلاقانه باید با معیار آموزشی آموزگار بررسی شوند.</p>';
 const shelf=document.getElementById('danaPrimaryPdfShelf');if(shelf)shelf.after(section);else view.append(section);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
})();