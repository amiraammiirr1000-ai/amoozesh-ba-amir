import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const src=fs.readFileSync(new URL('./primary-cross-curricular-v1.js',import.meta.url),'utf8');
const web=fs.readFileSync(new URL('./web/primary-cross-curricular-v1.js',import.meta.url),'utf8');
assert.equal(src,web,'root and web copies must match');
const syntax=spawnSync(process.execPath,['--check','primary-cross-curricular-v1.js'],{encoding:'utf8'});
assert.equal(syntax.status,0,syntax.stderr);
for(const term of ['فارسی','علوم','نشانه‌ها و صدای آغاز واژه','آب و پاکیزگی','درک مطلب و پیام متن','نیرو و حرکت','مخلوط‌ها و جداسازی','زنجیره غذایی و وابستگی جانداران','زمین، منابع و حفاظت محیط زیست','window.print','localStorage.setItem(KEY'])assert.ok(src.includes(term),'missing curriculum feature: '+term);
for(const grade of [1,2,3,4,5]){const marker='\n'+grade+':{';assert.ok(src.includes(marker),'missing grade '+grade);}
assert.ok(src.includes('id="pccPrintBtn"')&&src.includes('id="pccPrintArea"'),'print controls must have unique ids');
assert.ok(src.includes("if(e.target.id==='pccLesson')lesson=Number(e.target.value)"),'lesson selection must preserve selected topic');
assert.ok(src.includes('data-pcc-check'),'interactive answers missing');
console.log('Persian and science curriculum checks passed for grades 1–5.');
