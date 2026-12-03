import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const hybrid=read('./english-hybrid-library-v1.js');
const dict=read('./dictionary-unified-v1.js');
const speech=read('./english-studio-v3.js');
const worksheet=read('./worksheet-quality-v3.js');
const index=read('./index.html'),webIndex=read('./web/index.html');
const sw=read('./sw.js'),webSw=read('./web/sw.js');
assert.equal(index,webIndex,'root and web HTML must stay synchronized');
assert.equal(sw,webSw,'root and web service workers must stay synchronized');
assert.match(hybrid,/\['tea','چای','Would you like a cup of tea\?'/,'tea must exist in offline dictionary');

const commonBlock=hybrid.match(/const commonWords=\[([\s\S]*?)\n\];/);
assert.ok(commonBlock,'common word bank must exist');
const commonEntries=[...commonBlock[1].matchAll(/\['([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\]/g)];
assert.ok(commonEntries.length>=300,'offline common vocabulary should contain at least 300 entries; got '+commonEntries.length);
for(const word of ['tea','water','breakfast','shirt','computer','doctor','hungry','weather','Monday','dictionary','sentence','meaning'])assert.ok(commonEntries.some(x=>x[1].toLowerCase()===word.toLowerCase()),'missing practical word '+word);

assert.match(hybrid,/\.\.\.commonWords/,'common words must be merged into offline dictionary');
for(const word of ['coffee','milk','bread','water','school','teacher','book','family'])assert.ok(hybrid.includes("['"+word+"'"),'missing everyday offline word '+word);
assert.ok(dict.includes('abaDictV2SpeakWord'),'dictionary details need a speech button for every word');
assert.ok(dict.includes('window.speakEnglish?.(String(w?.english||queried))'),'dictionary must speak the exact selected word');
assert.ok(dict.includes('شنیدن جمله'),'dictionary must expose sentence pronunciation');
assert.ok(dict.includes("startsWith(normalized)"),'prefix matches must rank ahead of contains matches');
assert.ok(speech.includes("u.lang='en-US'"),'speech must request American English');
assert.ok(speech.includes('synth.getVoices()')&&speech.includes('synth.speak(u)'),'speech must use device text-to-speech');
assert.ok(speech.includes('u.onerror'),'speech errors must be visible to the user');
for(const topic of ['fractions','measurement','ratio','approximation','patterns','place','divisibility','integers','decimals','symmetry','coordinates'])assert.ok(worksheet.includes("add('"+topic+"'"),'missing worksheet bank '+topic);
assert.ok(worksheet.includes('Math.random()'),'worksheet selection should vary between generations');
assert.ok(index.includes('worksheet-quality-v3.js')&&sw.includes('./worksheet-quality-v3.js'),'worksheet upgrade must load and cache offline');
for(const file of ['english-hybrid-library-v1.js','dictionary-unified-v1.js','english-studio-v3.js','worksheet-quality-v3.js'])execFileSync(process.execPath,['--check',file],{stdio:'pipe'});
console.log('PASS: offline tea/common vocabulary, dictionary word/sentence speech, prefix search, and expanded worksheet checks.');

const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
assert.equal((html.match(/function speakEnglish\(/g)||[]).length,1,'English pronunciation must have one authoritative implementation');
assert.equal((html.match(/data-dict-speak/g)||[]).length>=1,true,'dictionary pronunciation buttons must remain available');
