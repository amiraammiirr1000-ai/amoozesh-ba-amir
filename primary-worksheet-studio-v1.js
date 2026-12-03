/* Primary Worksheet Studio v1 — differentiated original practice for grades 1–5. */
(()=>{'use strict';
const BANK={
1:[
['عددشناسی','آسان','عدد بعد از ۱۹ چیست؟','۲۰'],
['عددشناسی','آسان','کدام عدد کوچک‌تر است: ۱۴ یا ۱۷؟','۱۴'],
['جمع و تفریق','آسان','۶+۳ چند می‌شود؟','۹'],
['جمع و تفریق','آسان','۱۲−۵ چند می‌شود؟','۷'],
['هندسه','آسان','مثلث چند ضلع دارد؟','۳'],
['عددشناسی','متوسط','۱۰ تا یکی و ۴ تا یکی روی‌هم چه عددی می‌شود؟','۱۴'],
['جمع و تفریق','متوسط','۸+۷ را حساب کن.','۱۵'],
['جمع و تفریق','متوسط','۱۶−۹ را حساب کن.','۷'],
['الگو','متوسط','الگو را ادامه بده: ۲، ۴، ۶، ...','۸'],
['اندازه‌گیری','متوسط','نیم ساعت چند دقیقه است؟','۳۰ دقیقه'],
['مسئله','چالشی','۵ سیب داشتی؛ ۴ سیب خریدی و ۲ سیب خوردی. چند سیب مانده؟','۷ سیب'],
['مسئله','چالشی','در ۳ بشقاب، در هرکدام ۲ پرتقال است. چند پرتقال داریم؟','۶ پرتقال'],
['الگو','چالشی','الگو را ادامه بده: ۱، ۳، ۵، ۷، ...','۹'],
['زمان','چالشی','اگر ساعت ۲ باشد، دو ساعت بعد چه ساعتی است؟','۴'],
['داده‌ها','چالشی','۴ دانش‌آموز سیب و ۷ دانش‌آموز موز دوست دارند. چند نفر پاسخ داده‌اند؟','۱۱ نفر']
],
2:[
['عددشناسی','آسان','عدد قبل از ۵۰ چیست؟','۴۹'],
['عددشناسی','آسان','در عدد ۳۶ چند ده‌تایی داریم؟','۳ ده‌تایی'],
['جمع و تفریق','آسان','۲۴+۵ چند است؟','۲۹'],
['جمع و تفریق','آسان','۳۸−۶ چند است؟','۳۲'],
['هندسه','آسان','مستطیل چند ضلع دارد؟','۴'],
['جمع و تفریق','متوسط','۲۷+۱۸ را حساب کن.','۴۵'],
['جمع و تفریق','متوسط','۶۳−۲۷ چند می‌شود؟','۳۶'],
['ضرب مقدماتی','متوسط','۴ گروه ۳تایی چند مهره دارد؟','۱۲'],
['اندازه‌گیری','متوسط','۱ متر چند سانتی‌متر است؟','۱۰۰ سانتی‌متر'],
['زمان','متوسط','یک ساعت و ۲۰ دقیقه چند دقیقه است؟','۸۰ دقیقه'],
['مسئله','چالشی','۳ بسته ۸ مدادی داریم؛ ۵ مداد را به دوستی می‌دهیم. چند مداد می‌ماند؟','۱۹ مداد'],
['تقسیم','چالشی','۱۸ شکلات را بین ۳ نفر مساوی تقسیم کنیم، سهم هر نفر چندتاست؟','۶ شکلات'],
['الگو','چالشی','عدد بعدی چیست؟ ۵، ۱۰، ۱۵، ۲۰، ...','۲۵'],
['پول','چالشی','قیمت دفتر ۳۵ هزار و مداد ۱۲ هزار تومان است. مجموع؟','۴۷ هزار تومان'],
['داده‌ها','چالشی','تعداد کتاب‌های خوانده‌شده ۲، ۴ و ۵ است. مجموع چند کتاب است؟','۱۱ کتاب']
],
3:[
['عددشناسی','آسان','ارزش رقم ۵ در عدد ۵۲۳ چیست؟','۵۰۰'],
['ضرب','آسان','۶×۴ چند است؟','۲۴'],
['تقسیم','آسان','۲۱÷۳ چند می‌شود؟','۷'],
['کسر','آسان','یک‌چهارم یعنی یک واحد به چند قسمت مساوی تقسیم شده است؟','۴ قسمت'],
['هندسه','آسان','هر زاویه راست چند درجه است؟','۹۰ درجه'],
['ضرب','متوسط','۷×۸ را حساب کن.','۵۶'],
['تقسیم','متوسط','۴۸÷۶ چند است؟','۸'],
['کسر','متوسط','کدام بزرگ‌تر است: ۱/۲ یا ۱/۴؟','۱/۲'],
['محیط','متوسط','محیط مربع با ضلع ۵ سانتی‌متر چقدر است؟','۲۰ سانتی‌متر'],
['مسئله','متوسط','۴ جعبه ۶ مدادی داریم. مجموع مدادها؟','۲۴ مداد'],
['مسئله','چالشی','۵ بسته ۱۲تایی مداد داریم؛ ۱۷ مداد مصرف می‌شود. چند مداد می‌ماند؟','۴۳ مداد'],
['کسر','چالشی','۳/۶ را ساده کن.','۱/۲'],
['محیط','چالشی','محیط مستطیل با طول ۹ و عرض ۴ سانتی‌متر؟','۲۶ سانتی‌متر'],
['الگو','چالشی','قانون الگوی ۳، ۶، ۱۲، ۲۴ چیست؟','هر بار ضربدر ۲'],
['مسئله','چالشی','۲۴ دانش‌آموز در گروه‌های ۴نفره تقسیم شوند. چند گروه تشکیل می‌شود؟','۶ گروه']
],
4:[
['عددشناسی','آسان','عدد ۶۰۸۲ چند رقم دارد؟','۴ رقم'],
['تقسیم','آسان','۳۶÷۴ چند است؟','۹'],
['کسر','آسان','کسر ۲/۸ را ساده کن.','۱/۴'],
['اندازه‌گیری','آسان','۲ کیلومتر چند متر است؟','۲۰۰۰ متر'],
['هندسه','آسان','مجموع زاویه‌های داخلی مثلث چند درجه است؟','۱۸۰ درجه'],
['عددشناسی','متوسط','عدد ۴۵۷۳ را به صورت گسترده بنویس.','۴۰۰۰+۵۰۰+۷۰+۳'],
['تقسیم','متوسط','۵۷÷۶ خارج‌قسمت و باقی‌مانده را بنویس.','۹ و باقی‌مانده ۳'],
['کسر','متوسط','۳/۷+۲/۷ چند می‌شود؟','۵/۷'],
['محیط','متوسط','محیط مستطیل با طول ۱۲ و عرض ۵ چیست؟','۳۴'],
['آمار','متوسط','میانگین ۶، ۸ و ۱۰ چند است؟','۸'],
['مسئله','چالشی','یک کتاب ۱۸۰ صفحه دارد. اگر روزی ۲۵ صفحه بخوانی، پس از ۶ روز چند صفحه باقی می‌ماند؟','۳۰ صفحه'],
['کسر','چالشی','۵/۶−۱/۳ را حساب کن.','۱/۲'],
['تقسیم','چالشی','۲۳۵÷۵ چند می‌شود؟','۴۷'],
['مساحت','چالشی','مساحت مستطیل ۱۳ در ۷ سانتی‌متر؟','۹۱ سانتی‌متر مربع'],
['الگو','چالشی','عدد بعدی چیست؟ ۲، ۶، ۱۸، ۵۴، ...','۱۶۲']
],
5:[
['عددشناسی','آسان','در عدد ۳٫۷۲ رقم ۷ چه ارزشی دارد؟','۷ دهم یا ۰٫۷'],
['کسر','آسان','۰٫۵ معادل چه کسری است؟','۱/۲'],
['درصد','آسان','۲۵ درصدِ ۱۰۰ چند است؟','۲۵'],
['حجم','آسان','حجم مکعب با ضلع ۳ واحد چقدر است؟','۲۷ واحد مکعب'],
['اندازه‌گیری','آسان','۱٫۵ لیتر چند میلی‌لیتر است؟','۱۵۰۰ میلی‌لیتر'],
['اعشار','متوسط','۲٫۴+۱٫۳۵ را حساب کن.','۳٫۷۵'],
['درصد','متوسط','۱۰ درصدِ ۲۵۰ چند است؟','۲۵'],
['کسر','متوسط','۳/۴−۱/4 چند می‌شود؟','۱/۲'],
['مساحت','متوسط','مساحت مثلث با قاعده ۸ و ارتفاع ۵ چیست؟','۲۰ واحد مربع'],
['میانگین','متوسط','میانگین ۱۲، ۱۵ و ۱۸ چند است؟','۱۵'],
['تناسب','چالشی','۳ دفتر ۹۰ هزار تومان است. قیمت ۵ دفتر با همان نرخ چقدر است؟','۱۵۰ هزار تومان'],
['اعشار','چالشی','۴٫۸÷۰٫۶ را حساب کن.','۸'],
['حجم','چالشی','حجم مکعب‌مستطیل با ابعاد ۶، ۴ و ۳ چیست؟','۷۲ واحد مکعب'],
['درصد','چالشی','قیمت کالایی ۲۰۰ هزار تومان است. با تخفیف ۱۵ درصدی، قیمت نهایی؟','۱۷۰ هزار تومان'],
['مسئله','چالشی','مخزنی ۲۴ لیتری تا سه‌چهارم پر است. چند لیتر آب دارد؟','۱۸ لیتر']
]};
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current=[],showKey=false;
function mount(){
 const host=$('worksheets');if(!host||$('primaryWorksheetStudio'))return;
 const card=document.createElement('section');card.id='primaryWorksheetStudio';card.className='card primary-worksheet-studio no-print';
 card.innerHTML='<div class="section-head"><div><h3>کارگاه کاربرگ پایه‌های اول تا پنجم</h3><p class="small">تمرین‌های تألیفی و سطح‌بندی‌شده با پاسخ‌نامه اختیاری</p></div><span class="tag">۷۵ پرسش</span></div><div class="pws-controls"><label>پایه<select id="pwsGrade" class="input"><option value="1">اول</option><option value="2">دوم</option><option value="3">سوم</option><option value="4">چهارم</option><option value="5">پنجم</option></select></label><label>موضوع<select id="pwsTopic" class="input"><option value="همه">همه موضوع‌ها</option></select></label><label>سطح<select id="pwsLevel" class="input"><option value="همه">ترکیبی</option><option>آسان</option><option>متوسط</option><option>چالشی</option></select></label><label>تعداد سؤال<select id="pwsCount" class="input"><option>5</option><option selected>10</option><option>15</option></select></label></div><div class="btnrow"><button id="pwsGenerate" class="btn gold">ساخت کاربرگ تازه</button><label class="pws-key"><input id="pwsKey" type="checkbox"> نمایش پاسخ‌نامه ویژه آموزگار</label><button id="pwsPrint" class="btn outline">چاپ / ذخیره PDF</button></div><p id="pwsStatus" class="small" role="status">پایه و موضوع را انتخاب کن و کاربرگ بساز. پرسش‌ها هر بار به‌صورت تصادفی انتخاب می‌شوند.</p><div id="pwsOutput"></div>';
 host.insertBefore(card,host.firstChild);
 const style=document.createElement('style');style.textContent='#primaryWorksheetStudio{margin:12px 0}.pws-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.pws-controls label{font-size:12px;display:grid;gap:5px}.pws-key{display:flex;align-items:center;gap:7px;font-size:12px}.pws-paper{background:#fff;color:#172033;border:1px solid #d8e0ea;border-radius:14px;padding:18px;margin-top:12px;direction:rtl}.pws-paper h3{text-align:center}.pws-q{padding:9px 0;border-bottom:1px dashed #cbd5e1;line-height:1.9}.pws-answer{font-size:12px;color:#245b46;margin-top:4px}.pws-lines{height:26px;border-bottom:1px solid #d6dce5;margin:3px 0 7px}.pws-key-print{display:none}.pws-paper.with-key .pws-key-print{display:block;border-top:2px solid #9aa8b8;margin-top:20px;padding-top:12px}@media(min-width:700px){.pws-controls{grid-template-columns:repeat(4,minmax(0,1fr))}}@media print{body *{visibility:hidden!important}#primaryWorksheetStudio,#primaryWorksheetStudio *{visibility:visible!important}#primaryWorksheetStudio{position:absolute!important;inset:0!important;width:100%!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important}#primaryWorksheetStudio .pws-controls,#primaryWorksheetStudio .btnrow,#primaryWorksheetStudio>p,#primaryWorksheetStudio .section-head p,#primaryWorksheetStudio .section-head .tag{display:none!important}.pws-paper{border:0!important;padding:8mm!important;margin:0!important}.pws-key-print{break-before:page}}';document.head.append(style);
 $('pwsGrade').addEventListener('change',()=>populateTopics());
 $('pwsGenerate').addEventListener('click',generate);
 $('pwsKey').addEventListener('change',()=>{const paper=$('pwsOutput').querySelector('.pws-paper');if(paper)paper.classList.toggle('with-key',$('pwsKey').checked)});
 $('pwsPrint').addEventListener('click',()=>{if(!current.length){generate()}window.print()});
 populateTopics();generate();
}
function populateTopics(){const grade=+$('pwsGrade').value,topic=$('pwsTopic'),previous=topic.value;const topics=['همه',...new Set(BANK[grade].map(q=>q[0]))];topic.innerHTML=topics.map(t=>'<option>'+esc(t)+'</option>').join('');if(topics.includes(previous))topic.value=previous;}
function generate(){
 const grade=+$('pwsGrade').value,topic=$('pwsTopic').value,level=$('pwsLevel').value,count=+$('pwsCount').value;
 let pool=BANK[grade].filter(q=>(topic==='همه'||q[0]===topic)&&(level==='همه'||q[1]===level));
 let mixedFallback=false;
 if(pool.length<count&&level!=='همه'){pool=BANK[grade].filter(q=>topic==='همه'||q[0]===topic);mixedFallback=true;}
 if(pool.length<count&&topic!=='همه'){pool=BANK[grade];mixedFallback=true;}
 pool=pool.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 current=pool.slice(0,Math.min(count,pool.length));const names={1:'اول',2:'دوم',3:'سوم',4:'چهارم',5:'پنجم'};
 $('pwsStatus').textContent=current.length+' پرسش انتخاب شد'+(mixedFallback?' · برای تکمیل تعداد، پرسش‌های سطح‌های دیگر نیز افزوده شدند':'')+' · پاسخ‌نامه '+($('pwsKey').checked?'فعال است':'در نسخه چاپی نمایش داده نمی‌شود');
 $('pwsOutput').innerHTML='<article class="pws-paper '+($('pwsKey').checked?'with-key':'')+'"><h3>کاربرگ ریاضی پایه '+names[grade]+'</h3><p>آموزش با امیر · موضوع: '+esc(topic)+' · سطح: '+esc(level)+' · نام: ................................ تاریخ: ....................</p>'+current.map((q,i)=>'<div class="pws-q"><b>'+['۱','۲','۳','۴','۵','۶','۷','۸','۹','۱۰','۱۱','۱۲','۱۳','۱۴','۱۵'][i]+'. '+esc(q[2])+'</b><div class="pws-lines"></div><div class="pws-lines"></div></div>').join('')+'<section class="pws-key-print"><h3>پاسخ‌نامه ویژه آموزگار</h3><ol>'+current.map(q=>'<li>'+esc(q[3])+'</li>').join('')+'</ol></section></article>';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.generatePrimaryWorksheet=generate;
window.getPrimaryWorksheetBankStats=()=>Object.fromEntries(Object.entries(BANK).map(([g,rows])=>[g,rows.length]));
})();