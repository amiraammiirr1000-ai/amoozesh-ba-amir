import fs from 'node:fs';
import assert from 'node:assert/strict';

const root=fs.readFileSync('global-toolbar-v1.js','utf8');
const web=fs.readFileSync('web/global-toolbar-v1.js','utf8');
const reference=fs.readFileSync('danarestan-reference-v28.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const webHtml=fs.readFileSync('web/index.html','utf8');

assert.equal(root,web,'root and web global toolbar scripts must stay synchronized');
assert.equal(html,webHtml,'root and web entry pages must stay synchronized');
assert.ok(reference.includes("nav.dataset.dnV28='1'"),'reference navigation must own the five-item bottom rail');
assert.ok(root.includes("rail.dataset.dnV28==='1'"),'global toolbar must not overwrite the reference five-item navigation');
assert.ok(root.includes("if(!rail||rail.dataset.dnV28==='1'||rail.dataset.danarestanCompact==='1')return;"),'compact legacy navigation must be skipped when reference navigation is active');
assert.ok(root.includes('abaSearchToggle')&&root.includes('abaOptionsToggle'),'search and options controls must remain available on inner pages');
assert.ok(html.includes('global-toolbar-v1.js')&&html.includes('danarestan-reference-v28.js'),'both reference navigation and toolbar must load');
console.log('Reference bottom navigation and global toolbar integration checks passed.');
