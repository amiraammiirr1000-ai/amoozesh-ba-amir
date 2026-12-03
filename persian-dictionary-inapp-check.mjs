import fs from 'node:fs';
const src=fs.readFileSync('persian-dictionary-inapp-v1.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const checks=[['module loaded',html.includes('persian-dictionary-inapp-v1.js')],['offline entries',((src.match(/\],\[/g)||[]).length)>=50],['normalization',src.includes('replace(/[يى]/g')&&src.includes('replace(/ك/g')],['in-app results',src.includes('abaPersianDictionaryResults')],['search listener',src.includes("addEventListener('input'")],['speech support',src.includes('SpeechSynthesisUtterance')],['service worker precache',sw.includes("'./persian-dictionary-inapp-v1.js'")],['cache version v108',sw.includes('amoozesh-ba-amir-v108')]];
for(const [name,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+name);if(!ok)process.exitCode=1;}
