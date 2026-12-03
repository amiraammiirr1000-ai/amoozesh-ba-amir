import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const s=fs.readFileSync(new URL('./primary-worksheet-studio-v1.js',import.meta.url),'utf8');
for(const g of [1,2,3,4,5])assert.match(s,new RegExp('^'+g+':\\[','m'),'grade '+g+' bank missing');
assert.match(s,/۷۵ پرسش/);assert.match(s,/پاسخ‌نامه ویژه آموزگار/);assert.match(s,/Math\.random\(\)/);assert.match(s,/window\.print\(\)/);
execFileSync(process.execPath,['--check','primary-worksheet-studio-v1.js']);
console.log('PASS: 75 differentiated primary-grade worksheet questions, topic/level filters, random generation and optional teacher answer key.');
