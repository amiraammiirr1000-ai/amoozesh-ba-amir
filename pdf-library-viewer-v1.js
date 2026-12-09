/* In-app PDF library viewer v1 — previews bundled learning packs inside Danarestan. */
(()=>{'use strict';
const digits=['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const fa=n=>String(n).replace(/\d/g,d=>digits[Number(d)]);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let overlay,frame,titleNode,downloadLink,newTabLink,lastFocus=null;
function ensureViewer(){
 if(document.getElementById('danaPdfViewer')){overlay=document.getElementById('danaPdfViewer');return}
 overlay=document.createElement('div');overlay.id='danaPdfViewer';overlay.className='dana-pdf-overlay';overlay.hidden=true;
 overlay.innerHTML='<section class="dana-pdf-dialog" role="dialog" aria-modal="true" aria-labelledby="danaPdfTitle"><header class="dana-pdf-toolbar"><div class="dana-pdf-heading"><span class="dana-pdf-symbol" aria-hidden="true">PDF</span><div><b id="danaPdfTitle">نمایش سند آموزشی</b><small>کتابخانه آفلاین دانارستان</small></div></div><div class="dana-pdf-actions"><a class="dana-pdf-action dana-pdf-external dana-pdf-download" download>دریافت</a><a class="dana-pdf-action dana-pdf-external dana-pdf-newtab" target="_blank" rel="noopener">بازکردن جداگانه</a><button type="button" class="dana-pdf-action dana-pdf-close" aria-label="بستن نمایشگر">بستن ✕</button></div></header><div class="dana-pdf-frame-wrap"><iframe title="پیش‌نمایش فایل PDF" loading="eager"></iframe><div class="dana-pdf-fallback">اگر پیش‌نمایش در دستگاه شما نمایش داده نشد، از گزینه «دریافت» استفاده کنید.</div></div></section>';
 document.body.append(overlay);frame=overlay.querySelector('iframe');titleNode=overlay.querySelector('#danaPdfTitle');downloadLink=overlay.querySelector('.dana-pdf-download');newTabLink=overlay.querySelector('.dana-pdf-newtab');
 overlay.querySelector('.dana-pdf-close').addEventListener('click',closePdf);
 overlay.addEventListener('click',e=>{if(e.target===overlay)closePdf()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)closePdf()});
}
function openPdf(url,title){
 ensureViewer();lastFocus=document.activeElement;titleNode.textContent=title||'نمایش سند آموزشی';
 frame.src=url;downloadLink.href=url;newTabLink.href=url;overlay.hidden=false;document.body.classList.add('dana-pdf-open');
 overlay.querySelector('.dana-pdf-close').focus();
}
function closePdf(){
 if(!overlay||overlay.hidden)return;
 overlay.hidden=true;frame.src='about:blank';document.body.classList.remove('dana-pdf-open');
 if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();
}
window.openDanarestanPdf=openPdf;window.closeDanarestanPdf=closePdf;
document.addEventListener('click',e=>{
 const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.classList.contains('dana-pdf-external'))return;
 const href=a.getAttribute('href')||'';if(!/assets\/pdfs\/[^?#]+\.pdf(?:[?#].*)?$/i.test(href))return;
 let url;try{url=new URL(href,location.href)}catch{return}
 if(url.origin!==location.origin)return;
 e.preventDefault();openPdf(url.href,a.dataset.danaPdf||a.getAttribute('aria-label')||a.textContent.trim()||'سند آموزشی');
},true);
function addPrimaryPacks(){
 const view=document.getElementById('library');if(!view||document.getElementById('danaPrimaryPdfShelf'))return;
 const shelf=document.createElement('section');shelf.id='danaPrimaryPdfShelf';shelf.className='dana-pdf-shelf card';
 const grades=[1,2,3,4,5,6];
 const labels={math:'ریاضی',english:'زبان انگلیسی',science:'علوم تجربی',persian:'فارسی و نگارش'};
 const files={math:g=>g===6?'./assets/pdfs/grade6-chapter-1.pdf':'./assets/pdfs/primary-grade-'+g+'-math-pack.pdf',english:g=>'./assets/pdfs/primary-grade-'+g+'-english-reader.pdf',science:g=>'./assets/pdfs/primary-grade-'+g+'-science-workbook.pdf',persian:g=>'./assets/pdfs/primary-grade-'+g+'-persian-writing.pdf'};
 const card=(kind,g)=>'<a class="dana-pdf-grade" href="'+files[kind](g)+'" data-dana-pdf="'+labels[kind]+' پایه '+fa(g)+'"><span class="dana-pdf-grade-no">'+fa(g)+'</span><span><b>'+labels[kind]+'</b><small>پایه '+fa(g)+' · PDF تألیفی</small></span><i>نمایش ←</i></a>';
 shelf.innerHTML='<style>.dana-pdf-shelf{margin:14px 0}.dana-pdf-shelf-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 2px 14px}.dana-pdf-shelf-head h3{margin:3px 0;font-size:17px;color:var(--dana-brand,#173d53)}.dana-pdf-shelf-head p,.dana-pdf-shelf-head span{font-size:11px;color:var(--dana-muted,#667989);margin:0}.dana-pdf-shelf-mark{display:grid;place-items:center;min-width:48px;height:48px;border-radius:14px;background:#f3eddf;color:#8a6935!important;font-weight:900}.dana-pdf-shelf-section{margin:15px 0}.dana-pdf-shelf-section h4{font-size:13px;margin:0 0 9px;color:var(--dana-brand,#173d53)}.dana-pdf-grade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.dana-pdf-grade{display:flex;align-items:center;gap:9px;min-width:0;padding:10px;border:1px solid var(--dana-line,#e0e6e8);border-radius:13px;background:#fff;color:#203b4b;text-decoration:none}.dana-pdf-grade-no{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:10px;background:#edf3f2;color:#245a60;font-weight:900}.dana-pdf-grade b,.dana-pdf-grade small{display:block}.dana-pdf-grade b{font-size:11px}.dana-pdf-grade small{font-size:9px;color:#72818a}.dana-pdf-grade i{margin-right:auto;white-space:nowrap;font-size:9px;color:#96733d;font-style:normal}.dana-pdf-shelf-note{padding:11px;border-radius:12px;background:#f5f7f6;color:#667989;font-size:10px;line-height:1.9;margin-top:12px}@media(min-width:650px){.dana-pdf-grade-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}</style><div class="dana-pdf-shelf-head"><div><span>کتابخانه داخلی دانارستان</span><h3>کاربرگ‌ها و کتابچه‌های PDF آماده مطالعه</h3><p>فایل‌های تألیفی همراه برنامه؛ قابل نمایش، دریافت و استفاده آفلاین</p></div><span class="dana-pdf-shelf-mark">PDF</span></div>'+['math','english','science','persian'].map(kind=>'<div class="dana-pdf-shelf-section"><h4>'+labels[kind]+'</h4><div class="dana-pdf-grade-grid">'+grades.filter(g=>kind!=='math'||g!==6).map(g=>card(kind,g)).join('')+'</div></div>').join('')+'<div class="dana-pdf-shelf-note"><b>درباره فایل‌ها:</b> این ۲۳ کتابچه و کاربرگ، محتوای مکمل و تألیفی دانارستان هستند و داخل برنامه قرار می‌گیرند. کتاب‌های رسمی وزارت آموزش‌وپرورش و کتاب‌های ناشران تجاری فقط از مسیر مجاز ناشر ارائه می‌شوند؛ فایل دارای حق نشر بدون اجازه بازنشر نشده است.</div>';
 const anchor=view.querySelector('#grade6PdfLibrary')||view.firstElementChild;if(anchor)anchor.before(shelf);else view.append(shelf);
}
function init(){ensureViewer();addPrimaryPacks()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
const observer=new MutationObserver(()=>{if(!document.getElementById('danaPdfViewer'))ensureViewer();addPrimaryPacks()});
observer.observe(document.documentElement,{childList:true,subtree:true});
})();
