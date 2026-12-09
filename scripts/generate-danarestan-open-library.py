#!/usr/bin/env python3
"""Generate original Persian primary science, Persian literacy and English readers for grades 1–6."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader
import arabic_reshaper
from bidi.algorithm import get_display

ROOT=Path(__file__).resolve().parents[1]
FONT=Path('/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf')
if not FONT.exists():
    candidates=list(Path('/usr/share/fonts').rglob('NotoNaskhArabic-Regular.ttf'))
    if not candidates: raise SystemExit('Noto Naskh Arabic font not found')
    FONT=candidates[0]
pdfmetrics.registerFont(TTFont('NotoArabicLibrary',str(FONT)))
OUTS=[ROOT/'assets/pdfs',ROOT/'web/assets/pdfs']
for folder in OUTS: folder.mkdir(parents=True,exist_ok=True)
NAMES={1:'اول',2:'دوم',3:'سوم',4:'چهارم',5:'پنجم',6:'ششم'}
# Original short English passages, vocabulary, comprehension and writing prompts.
ENGLISH={
1:('My Little Garden',[('sun','خورشید'),('seed','دانه'),('water','آب'),('flower','گل'),('green','سبز')],'I have a little garden. I plant a seed. I give it water. The sun is warm. A green leaf grows. I see a beautiful flower.',['Where is the seed?','What does the plant need?','What color is the leaf?'],['In the garden.','Water and sunlight.','Green.'],'Draw your garden. Write: I see a ____.'),
2:('A Day at School',[('class','کلاس'),('friend','دوست'),('pencil','مداد'),('read','خواندن'),('happy','خوشحال')],'It is Monday. Sara goes to school with her friend. They read a story in class. Sara writes with a pencil. At break time, they play together. Sara is happy because she learns something new.',['Who goes to school with Sara?','What do they read?','Why is Sara happy?'],['Her friend.','A story.','Because she learns something new.'],'Write three things you do at school.'),
3:('The Helpful Bird',[('branch','شاخه'),('nest','لانه'),('carefully','با دقت'),('carry','حمل کردن'),('kind','مهربان')],'A small bird lives in a tree. One windy day, a little branch falls near the nest. The bird carefully carries soft grass to make the nest safe. Another bird comes to help. Working together makes the nest strong.',['Where does the bird live?','What falls near the nest?','How do the birds make the nest strong?'],['In a tree.','A small branch.','They work together.'],'Write about a time you helped someone.'),
4:('The Water Journey',[('cloud','ابر'),('evaporate','تبخیر شدن'),('cool','خنک شدن'),('rain','باران'),('cycle','چرخه')],'Water moves around our planet in a cycle. The sun warms rivers and seas. Some water evaporates and rises into the air. High in the sky, the water vapor cools and forms clouds. When tiny drops join together, rain falls back to Earth.',['What warms rivers and seas?','What happens when water vapor cools?','Where does rain return?'],['The sun.','It forms clouds.','To Earth.'],'Explain the water cycle in four steps.'),
5:('A Smart Energy Choice',[('energy','انرژی'),('renewable','تجدیدپذیر'),('electricity','برق'),('waste','هدر دادن'),('solar','خورشیدی')],'Energy helps us light our homes and move machines. Some energy comes from sources that can be replaced, such as sunlight and wind. Solar panels change sunlight into electricity. We can also save energy by turning off unused lights and choosing efficient devices.',['Name two renewable energy sources.','What do solar panels produce?','Give one way to save energy.'],['Sunlight and wind.','Electricity.','Turn off unused lights.'],'Write a short paragraph about saving energy.'),
6:('The Power of Teamwork',[('goal','هدف'),('plan','برنامه'),('resource','منبع'),('solution','راه‌حل'),('cooperate','همکاری کردن')],'A group of students wanted to reduce plastic waste at school. First, they set a clear goal and made a plan. They counted the plastic bottles used each week. Then they placed reusable water stations near the playground. Teachers and families helped. After one month, the students compared the results and shared their solution with other classes.',['What problem did the students want to solve?','Why did they count bottles?','Who helped the students?'],['Plastic waste at school.','To measure the problem and compare results.','Teachers and families.'],'Describe a school problem and propose a practical solution.')
}
SCIENCE={
1:('نیازهای جانداران','گیاه برای رشد به آب، نور و هوای مناسب نیاز دارد. جانوران نیز به آب، غذا و جای امن نیاز دارند. هر جاندار ویژگی‌هایی دارد که به زنده ماندن او کمک می‌کند.',['سه نیاز گیاه را نام ببر.','دو نیاز جانوران را بنویس.','چرا گیاه را در تاریکی کامل نگه نمی‌داریم؟'],['آب، نور و هوا.','آب و غذا؛ همچنین جای امن.','زیرا برای رشد به نور نیاز دارد.']),
2:('مواد پیرامون ما','مواد ویژگی‌های گوناگون دارند. بعضی سخت و بعضی نرم‌اند. برخی آب را جذب می‌کنند و برخی آب‌گریزند. انتخاب ماده به کاربرد آن بستگی دارد.',['یک ماده سخت نام ببر.','کدام ماده برای خشک کردن آب مناسب‌تر است: پارچه یا پلاستیک؟','چرا دسته قابلمه را از ماده عایق می‌سازند؟'],['سنگ یا فلز.','پارچه.','برای کاهش انتقال گرما و محافظت از دست.']),
3:('آب و زندگی','آب برای انسان، گیاه و جانور ضروری است. آب در طبیعت پیوسته جابه‌جا می‌شود. با بستن شیر آب، تعمیر نشتی و استفاده دوباره از آب مناسب می‌توانیم در مصرف آن صرفه‌جویی کنیم.',['سه موجود زنده که به آب نیاز دارند نام ببر.','دو راه صرفه‌جویی در آب را بنویس.','چرا آب باران بخشی از چرخه آب است؟'],['انسان، گیاه و جانور.','بستن شیر و تعمیر نشتی.','زیرا آب پس از تبخیر و تشکیل ابر دوباره به صورت بارش بازمی‌گردد.']),
4:('نیرو و حرکت','نیرو می‌تواند جسم را به حرکت درآورد، متوقف کند یا جهت حرکت آن را تغییر دهد. اصطکاک میان دو سطح معمولاً با حرکت مخالفت می‌کند؛ اما برای راه رفتن و ترمز کردن نیز ضروری است.',['نیرو چه تغییری در حرکت جسم ایجاد می‌کند؟','اصطکاک همیشه زیان‌آور است؟','یک نمونه از کاربرد اصطکاک بنویس.'],['شروع، توقف یا تغییر جهت حرکت.','خیر؛ برای راه رفتن و ترمز لازم است.','اصطکاک کف کفش با زمین.']),
5:('بدن سالم و دستگاه‌ها','بدن انسان از دستگاه‌هایی تشکیل شده که با هم کار می‌کنند. دستگاه تنفس اکسیژن را دریافت می‌کند و دستگاه گردش خون مواد لازم را به سلول‌ها می‌رساند. خواب کافی، تغذیه متعادل و فعالیت بدنی به سلامت کمک می‌کنند.',['وظیفه دستگاه تنفس چیست؟','خون چه چیزی را به سلول‌ها می‌رساند؟','سه عادت سالم را نام ببر.'],['دریافت اکسیژن و دفع دی‌اکسیدکربن.','اکسیژن و مواد غذایی.','خواب کافی، تغذیه متعادل و ورزش.']),
6:('زمین پویا و منابع طبیعی','سطح زمین در گذر زمان تغییر می‌کند. آب، باد و یخ می‌توانند سنگ‌ها را فرسایش دهند. منابعی مانند خاک، آب شیرین و جنگل‌ها ارزشمندند و باید با برنامه‌ریزی و مصرف مسئولانه از آن‌ها نگهداری کنیم.',['فرسایش چیست؟','دو عامل فرسایش را نام ببر.','چرا حفاظت از خاک اهمیت دارد؟'],['خرد و جابه‌جا شدن مواد سطح زمین.','آب و باد.','برای رشد گیاهان، تولید غذا و حفظ زیست‌بوم‌ها.'])
}
PERSIAN={
1:('نشانه‌ها و جمله‌سازی',['برای هر یک از واژه‌های «باران»، «مدرسه» و «دوست» یک جمله بنویس.','سه واژه هم‌قافیه با «بهار» پیدا کن.','یک داستان سه‌جمله‌ای درباره مهربانی بنویس.']),
2:('خواندن و توصیف',['اتاق یا کلاس خود را در چهار جمله توصیف کن.','برای واژه‌های «شاد»، «زیبا» و «آرام» یک هم‌معنی بنویس.','یک خاطره کوتاه از کمک به دوستت بنویس.']),
3:('درک مطلب و واژه‌آموزی',['یک متن پنج‌جمله‌ای درباره کتاب مورد علاقه‌ات بنویس.','برای سه واژه متن خود، هم‌خانواده پیدا کن.','از متن خود یک پرسش و پاسخ بساز.']),
4:('بند نویسی و نشانه‌گذاری',['یک بند درباره ارزش دوستی بنویس و نقطه و ویرگول را درست به کار ببر.','برای واژه‌های «دانش»، «کوشش» و «آرامش» جمله بساز.','عنوان مناسبی برای نوشته خود انتخاب کن.']),
5:('گسترش واژگان و خلاصه‌نویسی',['یک متن کوتاه درباره حفاظت از محیط زیست بنویس.','متن را در دو جمله خلاصه کن.','سه واژه کلیدی متن را انتخاب و معنی کن.']),
6:('نگارش و تفکر انتقادی',['در یک بند توضیح بده چرا پرسیدن سؤال به یادگیری کمک می‌کند.','یک خبر کوتاه مدرسه را با عنوان، زمان و جزئیات اصلی بنویس.','برای یک مسئله مدرسه دو راه‌حل پیشنهاد و مقایسه کن.'])
}
def fa(s): return get_display(arabic_reshaper.reshape(str(s)))
def right(c,s,x,y,size=12):
 c.setFont('NotoArabicLibrary',size); c.drawRightString(x,y,fa(s))
def wrap_words(text,limit=75):
 out=[]; line=''
 for word in str(text).split():
  test=(line+' '+word).strip()
  if len(test)>limit and line: out.append(line); line=word
  else: line=test
 if line: out.append(line)
 return out
def rtl_para(c,text,x,y,size=11,limit=76,leading=20):
 for line in wrap_words(text,limit): right(c,line,x,y,size); y-=leading
 return y
def header(c,w,h,title,grade,kind):
 c.setFillColorRGB(.07,.19,.28);c.roundRect(32,h-105,w-64,70,13,fill=1,stroke=0)
 c.setFillColorRGB(1,1,1);right(c,'دانارستان | آموزش با امیر',w-48,h-60,15)
 c.setFillColorRGB(.10,.24,.34);right(c,title+' · پایه '+NAMES[grade],w-42,h-132,15)
 c.setFillColorRGB(.45,.5,.54);right(c,'بسته مکمل تألیفی · '+kind,w-42,h-155,9)
def build_english(g):
 title,words,story,questions,answers,writing=ENGLISH[g];path=OUTS[0]/f'primary-grade-{g}-english-reader.pdf';c=canvas.Canvas(str(path),pagesize=A4);w,h=A4
 c.setTitle(f'Danarestan English Reader Grade {g} - Original Supplement')
 header(c,w,h,'English Reader',g,'American English')
 c.setFont('Helvetica-Bold',22);c.setFillColorRGB(.1,.28,.4);c.drawString(48,h-205,title)
 c.setFont('Helvetica',12);c.setFillColorRGB(.2,.25,.3)
 y=h-244
 for line in story.split('. '):
  c.drawString(52,y,line.strip().rstrip('.')+'.');y-=24
 right(c,'واژگان کلیدی',w-48,h-390,13);y=h-420
 for en,fa_word in words:
  c.setFont('Helvetica-Bold',11);c.drawString(65,y,en)
  right(c,fa_word,w-75,y,10);y-=26
 c.showPage();header(c,w,h,'Reading Check',g,'Comprehension')
 y=h-195
 for i,q in enumerate(questions,1):
  c.setFont('Helvetica-Bold',11);c.setFillColorRGB(.12,.25,.36);c.drawString(50,y,str(i)+'. '+q);y-=42
  right(c,'پاسخ: ................................................................................................',w-48,y,9);y-=55
 c.setFont('Helvetica-Bold',11);c.drawString(50,y,'Writing task');y-=25;c.setFont('Helvetica',10)
 for line in wrap_words(writing,68):c.drawString(50,y,line);y-=20
 c.showPage();header(c,w,h,'Answer Key',g,'Teacher Copy')
 y=h-195
 for i,a in enumerate(answers,1):
  c.setFont('Helvetica',11);c.drawString(50,y,str(i)+'. '+a);y-=35
 c.setFont('Helvetica-Bold',12);c.drawString(50,y,'Suggested writing response:');y-=25
 for line in wrap_words(writing,65):c.setFont('Helvetica',10);c.drawString(50,y,line);y-=20
 c.save();return path
def build_science(g):
 title,lesson,qs,answers=SCIENCE[g];path=OUTS[0]/f'primary-grade-{g}-science-workbook.pdf';c=canvas.Canvas(str(path),pagesize=A4);w,h=A4
 c.setTitle(f'کاربرگ تألیفی علوم پایه {g}')
 header(c,w,h,title,g,'علوم تجربی')
 y=h-195;y=rtl_para(c,lesson,w-48,y,13,72,25)-24
 right(c,'فعالیت و پرسش',w-48,y,13);y-=35
 for i,q in enumerate(qs,1):
  y=rtl_para(c,f'{i}) {q}',w-55,y,11,72,21)-20
  c.setStrokeColorRGB(.8,.83,.85);c.line(50,y,w-52,y);y-=27
 c.showPage();header(c,w,h,'پاسخ‌نامه آموزگار',g,'علوم تجربی')
 y=h-195
 for i,a in enumerate(answers,1):y=rtl_para(c,f'{i}) {a}',w-48,y,12,72,25)-24
 right(c,'یادآوری: پاسخ‌ها برای گفت‌وگوی کلاسی و بررسی یادگیری پیشنهاد شده‌اند.',w-48,90,9)
 c.save();return path
def build_persian(g):
 title,qs=PERSIAN[g];path=OUTS[0]/f'primary-grade-{g}-persian-writing.pdf';c=canvas.Canvas(str(path),pagesize=A4);w,h=A4
 c.setTitle(f'کاربرگ تألیفی فارسی و نگارش پایه {g}')
 header(c,w,h,title,g,'فارسی و نگارش')
 y=h-195
 right(c,'بخوان، فکر کن و بنویس',w-48,y,13);y-=38
 for i,q in enumerate(qs,1):
  y=rtl_para(c,f'{i}) {q}',w-52,y,12,72,23)-10
  for _ in range(3):c.setStrokeColorRGB(.82,.85,.86);c.line(50,y,w-52,y);y-=27
 c.showPage();header(c,w,h,'راهنمای بازبینی نوشته',g,'فارسی و نگارش')
 checks=['آیا نوشته من موضوع مشخصی دارد؟','آیا جمله‌ها کامل و مرتب هستند؟','آیا نشانه‌های نگارشی را درست به کار برده‌ام؟','آیا واژه‌های تکراری را کاهش داده‌ام؟','آیا نوشته را دوباره خوانده و اصلاح کرده‌ام؟']
 y=h-200
 for i,q in enumerate(checks,1):y=rtl_para(c,f'{i}) {q}',w-48,y,12,72,25)-22
 c.save();return path
for g in range(1,7):
 generated=[build_english(g),build_science(g),build_persian(g)]
 for src in generated:
  if len(PdfReader(str(src)).pages)<2:raise SystemExit(f'Invalid PDF: {src}')
  for dest in OUTS[1:]:
   mirror=dest/src.name;mirror.write_bytes(src.read_bytes())
   if mirror.read_bytes()!=src.read_bytes():raise SystemExit(f'Mirror mismatch: {mirror}')
print('Generated and verified 18 original primary-grade PDFs: English readers, science workbooks and Persian writing packs for grades 1–6.')
