# Multi-user architecture — آموزش با امیر

## What this adds
- Shared public learning content stored centrally.
- Individual accounts for teachers and students.
- Teacher sign-up is **pending** until the administrator approves it.
- Student sign-up is active by default.
- Teacher-owned classes, enrollments, assignments and student submissions.
- Row Level Security (RLS) policies keep each teacher's classes and each student's records scoped to the correct account.

## Important deployment note
The repository currently contains a Supabase project URL and a publishable client key in `backend-config.js`. These are public client values, not service-role secrets; database access must still be protected by RLS. If deploying to a different Supabase project, replace those two values with that project's URL and publishable/anon key. GitHub alone cannot provision or migrate the database. Never put a service-role key in browser code or commit it.

## Setup
1. Create a Supabase project.
2. Open **SQL Editor**, paste and run `schema.sql`.
3. Then run `multiuser-v2.sql` in the same SQL Editor. This adds unique student handles, administrator registration directory, class invitation codes, privacy-safe class rosters and student self-enrollment.
4. Run migrations `migrations/003_admin_notifications.sql`, `004_optional_phone.sql`, `005_assignment_security.sql`, and `006_online_quizzes.sql` in that order.
5. Run `migrations/phone-otp-profiles-v1.sql` to add/backfill username, phone and email profile fields and install the phone-compatible profile trigger.
6. Run `migrations/007_native_live_classroom.sql` to add private RealtimeKit meeting IDs and live-state fields; it does not expose provider credentials to the browser.
7. Run the remaining migrations in this order: `008_global_subscriptions.sql`, `009_online_quiz_subscription_quotas.sql`, `010_class_student_capacity.sql`, `011_role_neutral_feature_subscriptions.sql`, `012_annual_school_year_subscriptions.sql`, `013_atomic_subscription_usage_accounting.sql`, `013_phone_signup_email.sql`, `014_lock_down_security_definer_function_privileges.sql`, `015_performance_indexes_and_rls_initplan.sql`, and `016_consolidate_duplicate_rls_policies.sql`. The two files beginning with `013_` are distinct migrations; run both.
8. In **Project Settings → API**, confirm the Project URL and publishable/anon key. The current repository's public client config is in `backend-config.js`; replace it only when switching Supabase projects. Never add a service-role key to the app.
9. In Supabase **Authentication → URL Configuration**, add the deployed GitHub Pages URL and local development URL to the allowed redirect URLs.
10. In **Authentication → Providers → Phone**, enable phone authentication and configure the SMS provider/hook. Test delivery with a number you control.
11. Open the app and register using SMS or email/password. Choose **معلم** or **دانش‌آموز**. The SMS code verifies the phone number; the chosen username is the account's unique ID.
12. To make the first administrator, find the account UUID in **Authentication → Users**, then run:
   ```sql
   update public.profiles
   set role='admin', approval_status='approved'
   where id='PASTE-ADMIN-USER-UUID-HERE';
   ```
13. Sign out and back in. The admin account can approve/reject teacher registrations from the administrator panel.

## Roles
- **Admin:** approve teachers; manage shared content and system accounts.
- **Teacher:** only after approval, create own classes and share invite codes; see only student display names and handles in own class rosters. The SQL schema also supports assignments and grading, which still require connecting the app's assignment UI.
- **Student:** register independently, use public learning content, join a teacher's class with an invite code, and see only their own classes/assignments/submissions. Assignment workflows still need UI integration.


## Recommended low-cost pilot: Jitsi as a Service (JaaS)

The current Worker already supports JaaS as a secure provider, so this is the preferred first pilot for the project instead of purchasing Cloudflare RealtimeKit. 8x8's official JaaS Developer plan includes up to 25 monthly active users (MAU) at no charge. MAU is device-based: a person joining from another device can count again. The published overage rate is $0.99 per additional MAU, so monitor the JaaS Console Activity page and do not assume usage is unlimited. A 24-student class plus one teacher uses the entire 25-MAU allowance if each joins from one device; admin/test accounts or extra devices may exceed it.

1. Create a JaaS Developer account and an application in the 8x8 JaaS Console.
2. Open the application's API Keys page and generate an RSA key pair. Upload/register the public key with JaaS, then copy and safely store the private key immediately; 8x8 does not retain a retrievable copy of the private key.
3. In the Cloudflare Worker `amoozesh-ba-amir-ai`, open **Settings → Variables and Secrets** and add:
   - Text variable `JAAS_APP_ID` = the application's full App ID (the `vpaas-magic-cookie-...` value).
   - Text variable `JAAS_KEY_ID` = the exact Key ID generated for that API key.
   - Secret `JAAS_PRIVATE_KEY` = the full PEM private key, including its BEGIN/END lines.
4. Save the variables and deploy the Worker. Never place the private key in GitHub source, `backend-config.js`, the app, or a chat message.
5. Check the Worker `/health` endpoint. It should report `jaasConfigured: true`, `classroomConfigured: true`, and provider `Jitsi as a Service (JaaS)`.
6. Test with one approved teacher and one approved student on separate devices. Confirm the student joins only after enrollment and the teacher starts the class. Then monitor MAU in the JaaS Console.

JaaS uses short-lived participant JWTs signed by the Worker; the app already has the JaaS meeting client and server-side JWT code. Do not enable the public `meet.jit.si` fallback. Official pricing and MAU definitions can change; recheck the JaaS Console before inviting a full class.

## Native live classroom (Cloudflare RealtimeKit)

The classroom interface is embedded in Danarestan; students do not need to open a separate meeting app or external meeting link. Live audio/video is provided by Cloudflare RealtimeKit's managed media service, while class ownership and enrollment remain in Supabase.

1. In Cloudflare Dashboard, open **Realtime → RealtimeKit** and create an app. The dashboard creates the default presets, including `webinar-host` and `webinar-participant`.
2. Create a Cloudflare API token with **Realtime → Realtime Admin** permission. Never put this token in the app, GitHub source, or chat.
3. In the Worker `amoozesh-ba-amir-ai` → **Settings → Variables and Secrets**, add:
   - Text: `CF_ACCOUNT_ID` = your Cloudflare account ID.
   - Text: `CF_REALTIME_APP_ID` = the RealtimeKit app ID.
   - Secret: `CF_REALTIME_API_TOKEN` = the API token.
   - Optional Text overrides: `CF_REALTIME_HOST_PRESET=webinar-host`, `CF_REALTIME_STUDENT_PRESET=webinar-participant`.
4. Deploy the Worker after saving the variables. The Worker verifies the Supabase session and class membership before issuing a short-lived participant token.
5. Test with one teacher account and one student account on separate devices. Allow camera/microphone permissions and verify the network using Cloudflare's RealtimeKit pre-call test. Do not schedule a real class until both sides can see/hear each other reliably.

The meeting UI is rendered inside Danarestan using the RealtimeKit SDK. It includes the provider's meeting controls; available capabilities depend on the assigned preset. Cloudflare's RealtimeKit service may have usage charges, so review current pricing and limits before inviting a full class. Browser camera/microphone support and network access to the media service are required.

## Signed Android release

The repository includes a manually triggered workflow at **Actions → Danarestan Signed Release APK 3.2.9** and an automatically triggered Android build workflow for relevant app changes. The signing workflows require two repository Actions secrets: `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`. The signing alias is fixed as `amoozeshbaamir`, and the current build uses the same password for the keystore and key. Generate one persistent Android release keystore with `keytool`, keep a secure offline backup, Base64-encode it, and add these two values under **Settings → Secrets and variables → Actions**. Never commit the keystore or passwords. The signed release build verifies the APK signature with `apksigner` and publishes a SHA-256 checksum. Keep using the same keystore for every future update, otherwise Android will not install the update over the previous signed version. A valid signature improves provenance and update continuity but cannot guarantee that every device or Play Protect will show no warning.

## Data migration
Existing browser localStorage data is not automatically uploaded. Import/migration needs an explicit review and a later migration tool so private student data is not uploaded accidentally.

## Security
- Never use Supabase service-role keys in browser code.
- RLS is mandatory; hiding a button in the UI is not authorization.
- Use HTTPS, strong passwords, email verification, and backups.
- A production launch should add rate limits/abuse controls and test policies with separate teacher/student accounts.


**Current deployment status:** CI validates migration files and application code, but it does not prove that these SQL migrations have been applied to the live Supabase project. Confirm each migration in the actual project's SQL Editor before enabling account, subscription, quiz, assignment, or classroom features. The secure live-classroom UI deliberately refuses to create/join rooms until RealtimeKit or JaaS credentials are configured in the Cloudflare Worker. Do not enable a public unauthenticated meeting fallback.

## Production security and live-project audit notes (2027-01-01)

- The connected project is on the Supabase Free organization plan. Supabase documents leaked-password protection as available on Pro and above; do not claim this control is enabled on the current Free plan. If the organization later upgrades, enable it in Auth settings.
- The current Auth advisor reports a 6-digit phone OTP. Supabase recommends at least 8 digits; its documented range is 6–10. The app currently accepts up to 8 digits. Change the Auth setting only after confirming the SMS.ir template/hook and a real delivery/verification test.
- The database advisor flags exposed SECURITY DEFINER RPCs callable by authenticated. In the live audit, anon execution was false for all inspected functions; callable RPCs bind to auth.uid() and the reviewed admin/class/student operations also check role, approval, or ownership. These grants are intentional for the app's RPC interface. Do not blanket-revoke authenticated or switch all functions to SECURITY INVOKER; review each function individually before changing its grant.
- The live project contains the expected profile, class, assignment, quiz, subscription, and notification tables with RLS enabled, and the three subscription plans are present. The live schema contains the later feature objects, but the migration-history endpoint currently records only migrations 014–016. Earlier schema changes may have been applied manually; reconcile migration history against the live schema before attempting to replay any earlier migration.
- The live audit found one old test class marked live without a RealtimeKit meeting ID. It was safely marked ended because it was created more than 24 hours earlier and had no provider meeting ID. No class, membership, or user record was deleted.
