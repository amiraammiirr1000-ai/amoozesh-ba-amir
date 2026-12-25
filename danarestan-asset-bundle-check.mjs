import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const html=read('web/index.html'),root=read('index.html');
const local=x=>!x.startsWith('http:')&&!x.startsWith('https:')&&!x.startsWith('//')&&!x.startsWith('data:')&&!x.startsWith('/');
const refs=[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(m=>m[1].split('?')[0]).filter(local);
const missing=refs.filter(x=>!fs.existsSync('web/'+x));
assert.deepEqual(missing,[],'all local scripts referenced by web/index.html must be packaged');
for(const path of refs){assert.ok(fs.existsSync(path),'missing root script '+path);assert.equal(read(path),read('web/'+path),'root/web script mismatch: '+path);}
const styles=[...html.matchAll(/<link[^>]+href=["']([^"']+)["']/g)].map(m=>m[1].split('?')[0]).filter(x=>local(x)&&x.endsWith('.css'));
for(const href of styles){assert.ok(fs.existsSync(href),'missing root stylesheet '+href);assert.ok(fs.existsSync('web/'+href),'missing local stylesheet '+href);assert.equal(read(href),read('web/'+href),'root/web stylesheet mismatch: '+href);}
assert.equal(read('auth.js'),read('web/auth.js'),'root and web auth must match');
assert.equal(read('global-toolbar-v1.js'),read('web/global-toolbar-v1.js'),'root and web toolbar must match');
assert.equal(read('worksheet-studio-v2.js'),read('web/worksheet-studio-v2.js'),'worksheet editor must be bundled exactly');
assert.equal(read('primary-subject-pdf-library-v1.js'),read('web/primary-subject-pdf-library-v1.js'),'PDF library must be bundled exactly');
assert.equal(read('danarestan-design-v23.css'),read('web/danarestan-design-v23.css'),'design stylesheet must be bundled exactly');
assert.equal(root,html,'root and web app entry points must match');
for(const p of ['auth.js','web/auth.js','global-toolbar-v1.js','web/global-toolbar-v1.js'])assert.ok(!read(p).includes('دانارستان | آموزش با امیر')&&!read(p).includes('دانارستان<small>آموزش با امیر</small>'),'creator label must not appear outside About page');
assert.ok(read('danarestan/about.html').includes('«آموزش با امیر»'),'creator attribution must remain on About page');
const auth=read('auth.js');
assert.ok(auth.includes("authRequestTimeout(client.auth.signInWithPassword("),'email login must time out cleanly');
assert.ok(auth.includes("authRequestTimeout(client.auth.signUp("),'email signup must time out cleanly');
assert.ok(auth.includes("authRequestTimeout(client.auth.signInWithOtp("),'SMS requests must time out cleanly');
assert.ok(auth.includes("!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)"),'SMS signup email validation must accept normal addresses');
console.log('PASS: all web assets exist, Android web bundle mirrors source, and public branding is consistent.');
