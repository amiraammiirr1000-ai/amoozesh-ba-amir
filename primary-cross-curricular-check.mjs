import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const src=fs.readFileSync(new URL('./primary-cross-curricular-v1.js',import.meta.url),'utf8');
const web=fs.readFileSync(new URL('./web/primary-cross-curricular-v1.js',import.meta.url),'utf8');
assert.equal(src,web,'root and web copies must match');
const syntax=spawnSync(process.execPath,['--check','primary-cross-curricular-v1.js'],{encoding:'utf8'});
assert.equal(syntax.status,0,syntax.stderr);
for(const term of ['فارسی','علوم','نشانه‌ها و صدای آغاز واژه','آب و پاکیزگی','درک مطلب و پیام متن','نیرو و حرکت','مخلوط‌ها و جداسازی','زنجیره غذایی و وابستگی جانداران','زمین، منابع و حفاظت محیط زیست','window.print','localStorage.setItem(KEY'])assert.ok(src.includes(term),'missing curriculum feature: '+term);
for(const grade of [1,2,3,4,5,6]){const marker='\n'+grade+':{';assert.ok(src.includes(marker),'missing grade '+grade);}
assert.ok(src.includes('id="pccPrintBtn"')&&src.includes('id="pccPrintArea"'),'print controls must have unique ids');
assert.ok(src.includes("if(e.target.id==='pccLesson')lesson=Number(e.target.value)"),'lesson selection must preserve selected topic');
assert.ok(src.includes('data-pcc-check'),'interactive answers missing');
assert.ok(src.includes('قرآن و هدیه‌های آسمان'),'Quran/ethics subject selector missing');
assert.ok(src.includes('مطالعات اجتماعی'),'social studies selector missing');
assert.ok(src.includes('[1,2,3,4,5,6]'),'grade six selector missing');
assert.ok(src.includes('توسعه پایدار'),'grade-six social content missing');
assert.ok(src.includes('زنجیره غذایی'),'grade-six science content missing');
console.log('PASS: Persian, science, social studies and Quran/ethics pathways for grades 1–6.');
