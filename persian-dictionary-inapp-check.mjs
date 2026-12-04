import fs from 'node:fs';
const src=fs.readFileSync('persian-dictionary-inapp-v1.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const webHtml=fs.readFileSync('web/index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const checks=[['module loaded in root and app shell',html.includes('persian-dictionary-inapp-v1.js')&&webHtml.includes('persian-dictionary-inapp-v1.js')],['offline entries',((src.match(/\],\[/g)||[]).length)>=138],['normalization',src.includes('replace(/[يى]/g')&&src.includes('replace(/ك/g')],['in-app results',src.includes('abaPersianDictionaryResults')],['live input search',src.includes("addEventListener('input'")],['Persian speech support',src.includes('SpeechSynthesisUtterance')],['online Persian dictionary fallback',src.includes('fa.wiktionary.org/w/api.php')&&src.includes('lookupOnline')],['expanded definition button',src.includes('data-fa-more')],['service worker precache',sw.includes("'./persian-dictionary-inapp-v1.js'")],['current versioned cache key',/const CACHE\s*=\s*['\"]danarestan-v\d+['\"]/.test(sw)]];
for(const [name,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+name);if(!ok)process.exitCode=1;}
