import fs from 'node:fs';
import assert from 'node:assert/strict';

const migration = fs.readFileSync('backend/migrations/013_atomic_subscription_usage_accounting.sql', 'utf8');
const worker = fs.readFileSync('smart-teacher/worker.js', 'utf8');
const legacy = fs.readFileSync('backend/migrations/011_role_neutral_feature_subscriptions.sql', 'utf8');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

assert.ok(migration.includes('security definer'), 'usage RPC must run with controlled database privileges');
assert.ok(migration.includes('auth.uid()'), 'usage must always be attributed to the authenticated user');
assert.ok(migration.includes('public.has_subscription_access(p_feature)'), 'usage must not bypass feature entitlements');
assert.ok(migration.includes('update public.subscription_usage') && migration.includes('used = used + 1'), 'usage must be incremented in the database');
assert.ok(migration.includes('(usage_limit = -1 or used < usage_limit)'), 'finite quotas must be enforced atomically; -1 remains unlimited');
assert.ok(migration.includes("to_char(now() at time zone 'UTC', 'YYYY-MM-DD')"), 'daily usage periods must use UTC');
assert.ok(migration.includes('for update') === false, 'atomic conditional update should not depend on a separate read lock');
assert.ok(worker.includes('async function consumeSubscriptionEntitlement'), 'Worker must call the usage RPC through its authenticated backend path');
assert.ok(worker.includes('consumeSubscriptionEntitlement(env, auth, "ai_requests_daily")'), 'AI tutor requests must be counted server-side');
assert.ok(worker.indexOf('consumeSubscriptionEntitlement(env, auth, "ai_requests_daily")') < worker.indexOf('result = await env.AI.run'), 'AI usage must be consumed before inference starts');
assert.ok(legacy.includes("'ai_requests_daily', -1"), 'the current unlimited AI plan setting must remain unchanged');
assert.ok(pkg.scripts.qa.includes('ai-usage-accounting-check.mjs'), 'full QA must include usage accounting regression checks');

console.log('Atomic subscription usage accounting checks passed.');
