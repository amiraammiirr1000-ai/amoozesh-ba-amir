import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const s=fs.readFileSync(new URL('./worksheet-studio-v2.js',import.meta.url),'utf8');
for(const g of [1,2,3,4,5,6])assert.match(s,new RegExp('^'+g+':\\{','m'),'grade '+g+' bank missing');
for(const subject of ['ریاضی','فارسی','علوم تجربی','مطالعات اجتماعی','قرآن و هدیه‌های آسمان'])assert.ok(s.includes(subject),'subject missing: '+subject);
for(const token of ['بِسْمِ اللَّهِ','نام و نام خانوادگی','آموزگار:','تاریخ:','زمان:','بارم کل','پاسخ‌نامه ویژه آموزگار','خط جداکننده','ذخیره قالب','localStorage','window.print()'])assert.ok(s.includes(token),'feature missing: '+token);
execFileSync(process.execPath,['--check','worksheet-studio-v2.js']);
console.log('PASS: grade 1–6 multi-subject worksheet banks and editable print-ready exam builder.');
