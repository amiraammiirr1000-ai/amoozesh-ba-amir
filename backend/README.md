# Multi-user architecture — آموزش با امیر

## What this adds
- Shared public learning content stored centrally.
- Individual accounts for teachers and students.
- Teacher sign-up is **pending** until the administrator approves it.
- Student sign-up is active by default.
- Teacher-owned classes, enrollments, assignments and student submissions.
- Row Level Security (RLS) policies keep each teacher's classes and each student's records scoped to the correct account.

## Important deployment note
The repository does not contain a Supabase project URL or public client key, and no database can be provisioned from GitHub alone. Until a project is created and configured, the app continues in its current local/offline mode. Do not paste a service-role key into the app.

## Setup
1. Create a Supabase project.
2. Open **SQL Editor**, paste and run `schema.sql`.
3. Then run `multiuser-v2.sql` in the same SQL Editor. This adds unique student handles, administrator registration directory, class invitation codes, privacy-safe class rosters and student self-enrollment.
4. Run migrations in order: `migrations/003_admin_notifications.sql`, `migrations/004_optional_phone.sql`, `migrations/005_assignment_security.sql`, and `migrations/006_online_quizzes.sql`.
5. Run `migrations/phone-otp-profiles-v1.sql`. This adds the unique username (آیدی), phone and email fields to profiles, backfills existing users, and makes the profile trigger work with phone-only accounts. It is safe to run on an existing installation.
6. In **Project Settings → API**, copy the Project URL and publishable/anon key.
7. Put those two values in `backend-config.js` and commit the file. These are public client values; database access is protected by RLS. Never place a service-role/secret key in the app.
8. In Supabase **Authentication → URL Configuration**, add the deployed GitHub Pages URL and local development URL to the allowed redirect URLs.
9. In **Authentication → Providers → Phone**, enable phone authentication and configure an SMS provider and sender/template in the SMS settings. Test delivery with a number you control. Delivery depends on the provider, destination country, and provider restrictions; enabling the UI alone does not send SMS.
10. Open the app and register using SMS or email/password. Choose **معلم** or **دانش‌آموز**. The SMS code verifies the phone number; the chosen username is the account's unique ID.
11. To make the first administrator, find the account UUID in **Authentication → Users**, then run:
   ```sql
   update public.profiles
   set role='admin', approval_status='approved'
   where id='PASTE-ADMIN-USER-UUID-HERE';
   ```
10. Sign out and back in. The admin account can approve/reject teacher registrations from the administrator panel.

## Roles
- **Admin:** approve teachers; manage shared content and system accounts.
- **Teacher:** only after approval, create own classes and share invite codes; see only student display names and handles in own class rosters. The SQL schema also supports assignments and grading, which still require connecting the app's assignment UI.
- **Student:** register independently, use public learning content, join a teacher's class with an invite code, and see only their own classes/assignments/submissions. Assignment workflows still need UI integration.

## Signed Android release

The repository includes a manually triggered workflow at **Actions → Android Signed Release APK**. It refuses to build unless the four repository Actions secrets are configured: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. Generate one persistent Android upload/release keystore with `keytool`, keep a secure offline backup, Base64-encode it, and add these values under **Settings → Secrets and variables → Actions**. Never commit the keystore or passwords. The workflow verifies the APK signature with `apksigner` and publishes a SHA-256 checksum. Keep using the same keystore for every future update, otherwise Android will not install the update over the previous signed version. A valid signature improves provenance and update continuity but cannot guarantee that every device or Play Protect will show no warning.

## Data migration
Existing browser localStorage data is not automatically uploaded. Import/migration needs an explicit review and a later migration tool so private student data is not uploaded accidentally.

## Security
- Never use Supabase service-role keys in browser code.
- RLS is mandatory; hiding a button in the UI is not authorization.
- Use HTTPS, strong passwords, email verification, and backups.
- A production launch should add rate limits/abuse controls and test policies with separate teacher/student accounts.
