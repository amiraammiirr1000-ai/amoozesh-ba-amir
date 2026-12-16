import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const menu=read('./app-tree-menu.js'),html=read('./index.html'),home=read('./app-home-v2.js'),toolbar=read('./global-toolbar-v1.js');
const staticIds=new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]));
const dynamic={subscriptions:'./subscriptions-v1.js',gradeFolderView:'./app-home-v3.js',grade6FolderView:'./app-home-v3.js',onlineClassroom:'./online-classroom-v2.js',onlineAssessments:'./online-assessment-v1.js',groupBoard:'./group-progress-board-v1.js',library:'./grade6-pdf-library-v1.js',libraryHub:'./app-home-v2.js',video:'./video-library-v1.js'};
const routes=[...new Set([...menu.matchAll(/data-view=["']([^"']+)["']/g)].map(m=>m[1]))];
for(const id of routes){
 if(staticIds.has(id))continue;
 assert.ok(dynamic[id],'menu destination '+id+' must be static or explicitly dynamic');
 const src=read(dynamic[id]);
 assert.ok(src.includes("id='"+id+"'")||src.includes('id="'+id+'"')||src.includes("id="+id)||src.includes("'"+id+"'")||src.includes('"'+id+'"'),'dynamic view '+id+' must be mounted by '+dynamic[id]);
}
for(const id of ['courses','files','practice','tools','class','personal'])assert.ok(home.includes("id:'"+id+"'"),'home folder missing '+id);
for(const action of ['onlineAssessments','onlineClassroom','groupBoard','subscriptions','support','video','library'])assert.ok(home.includes("'"+action+"'"),'folder route missing '+action);
for(const label of ['دانارستان','پایه‌های اول تا ششم','پایه ششم · ریاضی، فصل‌ها و آزمون‌ها','کلاس آنلاین','کتابخانه PDF','اشتراک و امکانات'])assert.ok(menu.includes(label),'navigation label missing '+label);
assert.ok(menu.includes('data-folder="courses"')&&menu.includes('data-folder="personal"'),'folder links must open the matching library folder');
assert.ok(toolbar.includes('grid-template-columns:repeat(4,minmax(0,1fr))'),'bottom navigation must be reduced to four clear destinations');
assert.ok(toolbar.includes('data-view="libraryHub"'),'bottom navigation must provide one central folders entry');
const workspaceCss=read('./desktop-workspace-v1.css'),workspaceJs=read('./desktop-workspace-v1.js');
assert.ok(html.includes('desktop-workspace-v1.css')&&html.includes('desktop-workspace-v1.js'),'app entry must load the workspace shell');
assert.ok(workspaceCss.includes('overflow-y:auto')&&workspaceCss.includes('.view.active'),'workspace must contain scrolling in the active view');
assert.ok(workspaceCss.includes('@media(max-width:899px)')&&workspaceCss.includes('right:0;top:0;bottom:0'),'workspace must provide desktop rail and responsive mobile navigation');
assert.ok(workspaceJs.includes("classList.contains('app-entered')"),'workspace must not interfere with the public landing page');
assert.ok(workspaceCss.includes('body.danarestan-workspace{height:100dvh'),'public landing page must remain scrollable before app entry');
assert.ok(workspaceJs.includes('ABADanarestanNavigation?.back'),'workspace back action must reuse in-app history');
assert.equal(read('./web/desktop-workspace-v1.css'),workspaceCss,'web and root workspace styles must stay synchronized');
assert.equal(read('./web/desktop-workspace-v1.js'),workspaceJs,'web and root workspace scripts must stay synchronized');
assert.equal(read('./web/app-tree-menu.js'),menu,'web and root navigation menus must stay synchronized');
assert.equal(read('./web/app-home-v3.js'),gradeHome,'web and root grade navigation must stay synchronized');
assert.equal(read('./web/index.html'),html,'web and root app entry points must stay synchronized');

assert.ok(menu.includes('window.openGrade(grade)'),'primary grade shortcuts must use the shared grade navigation handler');
const gradeHome=read('./app-home-v3.js');
assert.ok(gradeHome.includes("check('learning_content').then(ok=>{if(ok)open()})"),'all primary grades must pass through the learning-content entitlement check');
assert.ok(gradeHome.includes("if(n===6){showView('grade6FolderView');return}"),'grade six must open its dedicated view without page-level scrolling');
console.log('PASS: unified navigation, six home folders, real feature routes and compact four-item bottom bar.');
