import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const menu=read('./app-tree-menu.js'),html=read('./index.html');
const staticIds=new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]));
const dynamic={subscriptions:'./subscriptions-v1.js',gradeFolderView:'./app-home-v3.js',grade6FolderView:'./app-home-v3.js',onlineClassroom:'./online-classroom-v1.js',onlineAssessments:'./online-assessment-v1.js',groupBoard:'./group-progress-board-v1.js',library:'./grade6-pdf-library-v1.js'};
const routes=[...new Set([...menu.matchAll(/data-view=["']([^"']+)["']/g)].map(m=>m[1]))];
for(const id of routes){if(staticIds.has(id))continue;assert.ok(dynamic[id], 'menu destination '+id+' must be static or explicitly dynamic');const src=read(dynamic[id]);assert.ok(src.includes("'"+id+"'")||src.includes('"'+id+'"')||src.includes('='+id), 'dynamic view '+id+' must be mounted by '+dynamic[id]);}
assert.ok(menu.includes('window.showView(view)'), 'tree menu must route through the app navigation');
assert.ok(menu.includes("window.openPrimaryGradesHub?.()"), 'primary grade shortcuts must open the grade hub');
console.log('Navigation route checks passed for '+routes.length+' destinations.');
