import fs from 'node:fs';import assert from 'node:assert/strict';
const auth=fs.readFileSync('auth.js','utf8'),web=fs.readFileSync('web/auth.js','utf8'),tour=fs.readFileSync('guided-onboarding-v1.js','utf8'),html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
assert.equal(auth,web,'root and web auth must match');
for(const token of ['signInWithOtp','verifyOtp','type:\'sms\'','amirOtpSend','amirOtpVerify','normalizePhone'])assert.ok(auth.includes(token),'Missing SMS flow: '+token);
assert.ok(tour.includes('aba-welcome-tour-v1')&&tour.includes('slides'),'First-launch guided tour required');
assert.ok(auth.includes(\":scope > label,:scope > input\"),'Switching to SMS mode must not hide OTP form fields');
assert.ok(html.includes('guided-onboarding-v1.js'),'Tour script must load');
assert.ok(sw.includes('guided-onboarding-v1.js')&&sw.includes('amoozesh-ba-amir-v113'),'Tour script must be cached in v113');
console.log('Guided onboarding and phone OTP UI checks passed.');