#!/usr/bin/env python3
"""Generate original printable primary-grade mathematics packs (grades 1–5)."""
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
pdfmetrics.registerFont(TTFont('NotoArabicPrimary',str(FONT)))
OUTS=[ROOT/'assets/pdfs',ROOT/'web/assets/pdfs']
for folder in OUTS: folder.mkdir(parents=True,exist_ok=True)

PACKS={
1:('اول ابتدایی',[
('شمارش و جمع','تعداد ۷ سیب را با ۲ سیب دیگر جمع کن.','۹','عدد بعد از ۱۴ چیست؟','۱۵'),
('تفریق','از ۱۳ مداد، ۵ مداد را برداریم. چند مداد می‌ماند؟','۸','اختلاف ۱۰ و ۶ چند است؟','۴'),
('الگو','الگوی ۲، ۴، ۶، ۸ را ادامه بده.','۱۰','الگوی ۱، ۳، ۵، ۷ را ادامه بده.','۹'),
('هندسه','مثلث چند ضلع دارد؟','۳','شکل گرد و بدون گوشه چیست؟','دایره'),
('اندازه‌گیری','یک ساعت چند دقیقه است؟','۶۰ دقیقه','برای اندازه‌گیری طول میز از چه ابزاری استفاده می‌کنیم؟','متر یا خط‌کش'),
('مسئله تصویری','۵ پرنده روی شاخه‌اند؛ ۳ پرنده دیگر می‌آیند. چند پرنده داریم؟','۸','۱۲ بادکنک بود؛ ۴ تا ترکید. چند بادکنک باقی است؟','۸'),
('داده‌ها','۶ رأی برای آبی و ۴ رأی برای قرمز است؛ کدام بیشتر است؟','آبی','مجموع ۳ کتاب و ۲ دفتر چند وسیله است؟','۵')
]),
2:('دوم ابتدایی',[
('ارزش مکانی','در عدد ۳۵۸ رقم ۵ چه ارزشی دارد؟','۵۰','عدد ۴ صدتایی، ۲ ده‌تایی و ۷ یکی را بنویس.','۴۲۷'),
('جمع و تفریق','۳۸ + ۲۷ را حساب کن.','۶۵','۷۲ − ۳۶ را حساب کن.','۳۶'),
('ضرب','۴ گروه ۳تایی چند شیء دارند؟','۱۲','۵ × ۲ چند می‌شود؟','۱۰'),
('کسر','نصف یک واحد به صورت کسر چیست؟','۱/۲','از ۸ قسمت مساوی، ۳ قسمت رنگی است؛ کسر رنگی را بنویس.','۳/۸'),
('اندازه‌گیری','۲ متر چند سانتی‌متر است؟','۲۰۰ سانتی‌متر','نیم ساعت چند دقیقه است؟','۳۰ دقیقه'),
('تقسیم','۱۵ مهره را در ۳ گروه مساوی بگذار؛ هر گروه چند مهره دارد؟','۵','۱۴ شکلات در بسته‌های ۴تایی؛ چند بسته کامل و چند باقی‌مانده؟','۳ بسته و ۲ باقی‌مانده'),
('هندسه و داده','مستطیل چند گوشه دارد؟','۴','اگر ۵ نفر سیب و ۳ نفر موز را انتخاب کنند، اختلاف رأی‌ها چند است؟','۲')
]),
3:('سوم ابتدایی',[
('عددهای چهاررقمی','عدد ۴۲۳۶ را به صورت گسترده بنویس.','۴۰۰۰+۲۰۰+۳۰+۶','ارزش رقم ۷ در ۳۷۲۵ چیست؟','۷۰۰'),
('ضرب و تقسیم','۷ × ۳ را حساب کن.','۲۱','۲۴ ÷ ۶ چند می‌شود؟','۴'),
('کسر','کدام بزرگ‌تر است: ۲/۷ یا ۵/۷؟','۵/۷','کسر مساوی ۱/۲ با مخرج ۶ را بنویس.','۳/۶'),
('محیط','محیط مربع با ضلع ۵ سانتی‌متر چقدر است؟','۲۰ سانتی‌متر','محیط مستطیل با طول ۶ و عرض ۳ سانتی‌متر؟','۱۸ سانتی‌متر'),
('اندازه‌گیری','۳ متر چند سانتی‌متر است؟','۳۰۰ سانتی‌متر','ربع ساعت چند دقیقه است؟','۱۵ دقیقه'),
('مسئله چندمرحله‌ای','۴ جعبه ۶ مدادی داریم؛ ۵ مداد را ببخشیم. چند مداد می‌ماند؟','۱۹','۲۴ مهره را بین ۶ نفر تقسیم کنیم؛ سهم هر نفر؟','۴'),
('داده‌ها','در داده‌های ۲، ۵، ۵، ۷ کدام عدد بیشتر تکرار شده؟','۵','۶ رأی در برابر ۴ رأی؛ اختلاف چند رأی است؟','۲')
]),
4:('چهارم ابتدایی',[
('عددهای بزرگ','عدد ۴۲۰۷۰۵ را به صورت گسترده بنویس.','۴۰۰۰۰۰+۲۰۰۰۰+۷۰۰+۵','ارزش رقم ۶ در ۶۲۵۰۰۰ چیست؟','۶۰۰۰۰۰'),
('ضرب و تقسیم','۳۶ × ۴ را حساب کن.','۱۴۴','۹۶ ÷ ۸ چند می‌شود؟','۱۲'),
('کسر و اعشار','۳/۵ را با مخرج ۱۰ به کسر مساوی تبدیل کن.','۶/۱۰','۰٫۵۰ با کدام عدد برابر است؟','۰٫۵'),
('زاویه','زاویه راست چند درجه است؟','۹۰ درجه','زاویه ۴۵ درجه چه نوع زاویه‌ای است؟','تند'),
('مساحت','مساحت مستطیل ۷ در ۴ سانتی‌متر چقدر است؟','۲۸ سانتی‌متر مربع','محیط مربع با ضلع ۶ سانتی‌متر؟','۲۴ سانتی‌متر'),
('تقسیم با باقی‌مانده','۲۹ ÷ ۴ چند و چند باقی‌مانده دارد؟','۷ و ۱','آیا باقی‌مانده ۶ در تقسیم بر ۵ ممکن است؟','خیر'),
('داده و مسئله','میانگین ۶، ۸ و ۱۰ چیست؟','۸','مجموع ۱۲، ۱۵ و ۹ صفحه چیست؟','۳۶')
]),
5:('پنجم ابتدایی',[
('کسر و درصد','۲۵٪ از ۸۰ چند است؟','۲۰','نسبت ۱۲ به ۱۸ را ساده کن.','۲ به ۳'),
('اعشار','۳٫۴ + ۲٫۷۵ را حساب کن.','۶٫۱۵','۸٫۲ − ۳٫۶۵ چند می‌شود؟','۴٫۵۵'),
('حجم و گنجایش','حجم مکعب‌مستطیل ۴×۳×۲ چقدر است؟','۲۴ واحد مکعب','۲ لیتر چند میلی‌لیتر است؟','۲۰۰۰ میلی‌لیتر'),
('هندسه','شش‌ضلعی چند ضلع دارد؟','۶','مربع چند محور تقارن دارد؟','۴'),
('اندازه‌گیری','۲٫۵ کیلوگرم چند گرم است؟','۲۵۰۰ گرم','مساحت مستطیل ۸×۵ چند است؟','۴۰ واحد مربع'),
('میانگین و داده','میانگین ۴، ۶ و ۸ چیست؟','۶','در داده‌های ۲، ۲، ۳، ۵ کدام پرتکرارتر است؟','۲'),
('احتمال','در کیسه‌ای ۳ مهره قرمز و ۱ آبی است؛ انتخاب کدام رنگ محتمل‌تر است؟','قرمز','احتمال آمدن شیر در سکه سالم چقدر است؟','۱/۲')
])
}

def fa(value):
    return get_display(arabic_reshaper.reshape(str(value)))

def wrapped(value,limit=60):
    words=str(value).split()
    lines=[]; line=''
    for word in words:
        candidate=(line+' '+word).strip()
        if len(candidate)>limit and line:
            lines.append(line); line=word
        else: line=candidate
    if line: lines.append(line)
    return lines

def draw_right(c,text,x,y,size=11,limit=60,leading=20):
    c.setFont('NotoArabicPrimary',size)
    for line in wrapped(text,limit):
        c.drawRightString(x,y,fa(line)); y-=leading
    return y

def create_pack(grade,name,items,path):
    c=canvas.Canvas(str(path),pagesize=A4); w,h=A4
    c.setTitle('کاربرگ‌های تألیفی ریاضی پایه '+str(grade)+' | آموزش با امیر')
    for page_no,subset in enumerate((items[:4],items[4:]),1):
        c.setFillColorRGB(.08,.19,.34); c.roundRect(34,h-115,w-68,75,14,fill=1,stroke=0)
        c.setFillColorRGB(1,1,1); draw_right(c,'آموزش با امیر | بسته تمرین ریاضی پایه '+str(grade),w-52,h-72,18,42,24)
        c.setFillColorRGB(.12,.2,.3); draw_right(c,name+' · تمرین‌های تکمیلی و تألیفی',w-44,h-145,13,70,21)
        draw_right(c,'نام و نام خانوادگی: ........................................   تاریخ: ........................',w-44,h-181,10,75,18)
        y=h-225
        qnum=(page_no-1)*8
        for topic,q1,a1,q2,a2 in subset:
            y=draw_right(c,topic,w-48,y,12,65,21)-4
            for question in (q1,q2):
                qnum+=1
                y=draw_right(c,str(qnum)+') '+question,w-55,y,10.5,72,19)-2
                c.setStrokeColorRGB(.78,.82,.88); c.setLineWidth(.6)
                c.line(48,y,w-52,y); y-=27
            y-=4
        c.setFillColorRGB(.35,.4,.5)
        draw_right(c,'این بسته محتوای مکمل و تألیفی است و جایگزین کتاب درسی رسمی نیست.',w-44,48,8,90,14)
        c.showPage()
    c.setFillColorRGB(.08,.19,.34); draw_right(c,'پاسخ‌نامه آموزگار | پایه '+str(grade),w-44,h-60,18,60,24)
    draw_right(c,'پاسخ‌ها برای بررسی سریع طراحی شده‌اند؛ پاسخ‌های تشریحی را در کلاس گفت‌وگو کنید.',w-44,h-96,10,90,18)
    y=h-145
    qnum=0
    for topic,q1,a1,q2,a2 in items:
        y=draw_right(c,topic,w-48,y,11,65,19)-2
        for answer in (a1,a2):
            qnum+=1
            y=draw_right(c,str(qnum)+') '+answer,w-55,y,10,75,18)-3
    c.save()

for grade,(name,items) in PACKS.items():
    if len(items)<6: raise SystemExit(f'Insufficient worksheet topics for grade {grade}')
    filename=f'primary-grade-{grade}-math-pack.pdf'
    path=OUTS[0]/filename
    create_pack(grade,name,items,path)
    mirror=OUTS[1]/filename
    mirror.write_bytes(path.read_bytes())
    if len(PdfReader(str(path)).pages)!=3 or mirror.read_bytes()!=path.read_bytes():
        raise SystemExit(f'Invalid or unsynchronized PDF pack: {filename}')
print('Generated and verified five original primary-grade PDF packs with answer keys (grades 1–5).')
