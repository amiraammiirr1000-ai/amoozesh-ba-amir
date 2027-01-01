import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=fs.readFileSync('index.html','utf8');
const web=fs.readFileSync('web/index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const webSw=fs.readFileSync('web/sw.js','utf8');
const css=fs.readFileSync('danarestan-design-v23.css','utf8');
const manifest=fs.readFileSync('manifest.webmanifest','utf8');
const webManifest=fs.readFileSync('web/manifest.webmanifest','utf8');
assert.equal(root,web,'Root and web HTML must stay synchronized');
assert.equal(sw,webSw,'Root and web service workers must stay synchronized');
assert.equal(manifest,webManifest,'Root and web manifests must stay synchronized');
assert.ok(root.includes('danarestan-design-v23.css'),'v23 stylesheet must load');
assert.ok(root.indexOf('danarestan-design-v23.css')>root.indexOf('danarestan-premium-v22.css'),'v23 must override previous design');
assert.ok(sw.includes("danarestan-v158")&&sw.includes("'./danarestan-design-v23.css'")&&sw.includes("'./danarestan-mobile-v25.css'")&&sw.includes("'./danarestan-english-typography-v26.css'")&&sw.includes("'./danarestan-reference-v28.css'")&&sw.includes("'./danarestan-reference-v28.js'")&&sw.includes("'./danarestan-entry-v1.js'"),'new cache and stylesheet must be precached');
assert.ok(css.includes('--dana-bg:#f4f3ef')&&css.includes('--dana-brand:#203f52'),'restrained palette tokens must exist');
assert.ok(css.includes('@keyframes danaHeroDrift')&&css.includes('prefers-reduced-motion'),'motion and reduced-motion support must exist');
assert.ok(manifest.includes('"theme_color": "#173f40"'),'PWA theme must match v23');
console.log('Danarestan v23 design checks passed.');

const referenceHome=fs.readFileSync('danarestan-reference-v28.js','utf8');
const referenceCss=fs.readFileSync('danarestan-reference-v28.css','utf8');
assert.ok(root.includes('<div class="sub">آموزش با امیر</div>')&&!referenceHome.includes('dn-brand-lock')&&referenceHome.includes('folder-classroom.svg')&&referenceHome.includes('folder-english.svg'),'approved header subtitle and non-duplicated illustrated home folders must be present');
assert.ok(!referenceHome.includes('dn-home-quick'),'duplicate quick navigation row must not appear above the fixed bottom navigation');
assert.ok(referenceHome.includes('folder-dictionary.svg')&&referenceHome.includes('folder-tests.svg')&&referenceHome.includes('folder-tools.svg')&&referenceHome.includes('folder-resources.svg'),'all six reference folder illustrations must be present');
assert.ok(referenceCss.includes('.dn-folder-art img')&&referenceCss.includes('.dn-scene-copy h1 span'),'reference illustration and heading styles must be applied');
for(const name of ['hero-library-gold.svg','folder-classroom.svg','folder-english.svg','folder-dictionary.svg','folder-tests.svg','folder-tools.svg','folder-resources.svg']){assert.ok(fs.existsSync('assets/illustrations/'+name),'missing root illustration '+name);assert.ok(fs.existsSync('web/assets/illustrations/'+name),'missing web illustration '+name);}
