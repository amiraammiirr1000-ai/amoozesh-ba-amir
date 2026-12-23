import fs from 'node:fs';
import assert from 'node:assert/strict';
const worker = fs.readFileSync('smart-teacher/worker.js', 'utf8');
const create = worker.slice(worker.indexOf('async function classroomCreate'), worker.indexOf('async function classroomJoin'));
const join = worker.slice(worker.indexOf('async function classroomJoin'), worker.indexOf('function userName'));
const health = worker.slice(worker.indexOf('if (url.pathname === "/health"'), worker.indexOf('if (url.pathname !== "/api/tutor"'));

assert.match(create, /if\(!jaasReady\(env\) && !realtimeKitReady\(env\)\).*?},503,origin\);/s,
  'class creation must stop when no authenticated media provider is configured');
assert.match(join, /if\(!jaasReady\(env\) && !realtimeKitReady\(env\)\).*?},503,origin\);/s,
  'class joining must stop when no authenticated media provider is configured');
assert.doesNotMatch(worker, /provider:"jitsi"|meet\.jit\.si|Jitsi Meet fallback/,
  'public unauthenticated Jitsi fallback must never be used for student classrooms');
assert.match(health, /classroomConfigured: jaasReady\(env\) \|\| realtimeKitReady\(env\)/);
assert.match(health, /Not configured \(secure provider required\)/);
console.log('Private classroom provider security checks passed.');
