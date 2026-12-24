#!/usr/bin/env python3
"""Generate 24 original multi-subject assessment PDFs from the in-app question bank."""
from pathlib import Path
import json, re, subprocess
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from pypdf import PdfReader
import arabic_reshaper
from bidi.algorithm import get_display

ROOT=Path(__file__).resolve().parents[1]
JS=ROOT/'worksheet-studio-v2.js'
FONT=Path('/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf')
if not FONT.exists():
    found=list(Path('/usr/share/fonts').rglob('NotoNaskhArabic-Regular.ttf'))
    if not found: raise SystemExit('Noto Naskh Arabic font not found')
    FONT=found[0]
pdfmetrics.registerFont(TTFont('DanarestanArabic',str(FONT)))
OUTS=[ROOT/'assets/pdfs',ROOT/'web/assets/pdfs']
for out in OUTS: out.mkdir(parents=True,exist_ok=True)

# The app's own reviewed original bank is the single source of truth for both UI and PDFs.
source=JS.read_text(encoding='utf-8')
match=re.search(r'const BANK=(\{[\s\S]*?\n\});\nlet questions=',source)
if not match: raise SystemExit('Could not locate worksheet bank in worksheet-studio-v2.js')
node="const bank=("+match.group(1)+"); process.stdout.write(JSON.stringify(bank));"
bank=json.loads(subprocess.check_output(['node','-e',node],text=True))
SLUGS={'ریاضی':'math','فارسی':'persian','علوم تجربی':'science','مطالعات اجتماعی':'social','قرآن و هدیه‌های آسمان':'religion'}
GRADES=['اول','دوم','سوم','چهارم','پنجم','ششم']

def fa(s): return get_display(arabic_reshaper.reshape(str(s)))
def wrap(text, limit=68):
    words=str(text).split(); lines=[]; line=''
    for word in words:
        candidate=(line+' '+word).strip()
        if len(candidate)>limit and line: lines.append(line); line=word
        else: line=candidate
    if line: lines.append(line)
    return lines

def right(c,text,x,y,size=10,limit=68,leading=18):
    c.setFont('DanarestanArabic',size)
    for line in wrap(text,limit):
        c.drawRightString(x,y,fa(line)); y-=leading
    return y

def draw_pack(path,grade,subject,rows):
    c=canvas.Canvas(str(path),pagesize=A4); w,h=A4
    c.setTitle(f'دانارستان | سه نمونه آزمون {subject} پایه {grade}')
    c.setAuthor('دانارستان | محتوای تألیفی')
    # Three distinct forms, each with four questions; overlapping selection keeps all forms balanced.
    forms=[rows[:4],rows[1:5],rows[2:6]]
    for form_no,form in enumerate(forms,1):
        c.setFillColorRGB(.08,.22,.31); c.roundRect(32,h-105,w-64,68,12,fill=1,stroke=0)
        c.setFillColor(colors.white)
        right(c,'دانارستان | مجموعه نمونه سؤال تألیفی',w-48,h-64,16,56,22)
        c.setFillColorRGB(.12,.2,.27)
        right(c,f'پایه {grade} · درس {subject} · آزمون شماره {form_no}',w-42,h-132,13,70,21)
        right(c,'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',w-42,h-164,11,70,18)
        right(c,'نام و نام خانوادگی: ........................................   آموزگار: ........................',w-42,h-195,9,85,16)
        right(c,'تاریخ: ........................   زمان پیشنهادی: ۳۰ دقیقه   بارم: ۲۰',w-42,h-220,9,85,16)
        c.setStrokeColorRGB(.72,.77,.81); c.line(42,h-235,w-42,h-235)
        y=h-270
        for i,(question,answer) in enumerate(form,1):
            y=right(c,f'{i}) {question}',w-48,y,10,75,18)-3
            c.setStrokeColorRGB(.82,.85,.88); c.setLineWidth(.55)
            for _ in range(2):
                c.line(48,y,w-48,y); y-=23
            y-=7
            if y<115:
                c.showPage(); y=h-70
        c.setFillColorRGB(.35,.4,.45)
        right(c,'دانارستان · محتوای مکمل و تألیفی · قابل استفاده و ویرایش توسط آموزگار',w-42,48,8,90,13)
        c.showPage()
        c.setFillColorRGB(.08,.22,.31)
        right(c,f'پاسخ‌نامه آموزگار · پایه {grade} · {subject} · آزمون {form_no}',w-42,h-55,15,72,22)
        right(c,'پاسخ‌های پیشنهادی؛ پاسخ‌های تشریحی و خلاقانه بر اساس معیار آموزشی بررسی شوند.',w-42,h-88,9,90,16)
        y=h-130
        for i,(_,answer) in enumerate(form,1):
            y=right(c,f'{i}) {answer}',w-48,y,10,78,19)-4
        c.showPage()
    c.save()

count=0
for grade,subjects in bank.items():
    grade_name=GRADES[int(grade)-1]
    for subject,rows in subjects.items():
        if len(rows)<6: raise SystemExit(f'Need at least six questions: grade {grade}, {subject}')
        slug=f'primary-grade-{grade}-{SLUGS[subject]}-assessment-pack.pdf'
        target=OUTS[0]/slug
        draw_pack(target,grade_name,subject,rows)
        mirror=OUTS[1]/slug
        mirror.write_bytes(target.read_bytes())
        pages=len(PdfReader(str(target)).pages)
        if pages!=6 or mirror.read_bytes()!=target.read_bytes():
            raise SystemExit(f'PDF validation failed: {slug} ({pages} pages)')
        count+=1
print(f'Generated and verified {count} PDF packs: 3 distinct tests plus separate answer pages for grades 1–6 across five subjects.')
