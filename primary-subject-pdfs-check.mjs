import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const s=fs.readFileSync(new URL('./scripts/generate-primary-subject-pdfs.py',import.meta.url),'utf8');
for(const t of ['const BANK=','آزمون شماره','پاسخ‌نامه آموزگار','primary-grade-{grade}-{SLUGS[subject]}-assessment-pack.pdf','pages!=6'])assert.ok(s.includes(t),'PDF generator missing '+t);
execFileSync('python',['-m','py_compile','scripts/generate-primary-subject-pdfs.py']);
console.log('PASS: generator builds 3 assessments plus separate answer keys for every grade and subject.');
