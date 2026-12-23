import fs from 'node:fs';
import assert from 'node:assert/strict';

const privacy = fs.readFileSync('privacy.html', 'utf8');
const webPrivacy = fs.readFileSync('web/privacy.html', 'utf8');
const signed = fs.readFileSync('.github/workflows/android-signed-release.yml', 'utf8');
const debug = fs.readFileSync('.github/workflows/android-debug-apk.yml', 'utf8');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const support = fs.readFileSync('support-center-v1.js', 'utf8');
const webSupport = fs.readFileSync('web/support-center-v1.js', 'utf8');

assert.equal(privacy, webPrivacy, 'root and web privacy pages must stay synchronized');
assert.match(privacy, /سیاست حریم خصوصی دانارستان/, 'privacy policy must use the current Danarestan brand');
assert.match(privacy, /۲ دی ۱۴۰۵/, 'privacy policy review date must be current');
assert.match(privacy, /حریم خصوصی/, 'privacy policy must remain present');
assert.match(signed, /name: Danarestan Signed Release APK 3\.2\.4/);
assert.match(signed, /versionCode 45/);
assert.match(signed, /versionName "3\.2\.4"/);
assert.match(signed, /ANDROID_KEYSTORE_BASE64/);
assert.match(signed, /assembleRelease/);
assert.match(signed, /generate-grade6-pdfs\.py/);
assert.match(signed, /RECORD_AUDIO/);
assert.match(debug, /versionCode 45/);
assert.match(debug, /versionName "3\.2\.4"/);
console.log('Danarestan store-readiness consistency checks passed.');
