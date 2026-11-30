# VisPlay Firebase migration — staged foundation

## Target Firebase project
- Project: visplay-edf7b
- Authentication: Firebase Authentication
- Database: Firebase Realtime Database
- Media: Firebase Storage
- Super Admin allowlist: usitakatelvin@gmail.com, talk2visibyl@gmail.com

## Important safety status
This branch is preparation only. It does not replace the live Supabase database,
change production authentication, migrate user/movie/payment records, move media,
or deploy a new production build. Keep the existing production app and Supabase
data intact until the migration and reconciliation tests pass.

## Initial setup
1. Enable Email/Password and Google providers in Firebase Authentication.
2. Enable Realtime Database and Firebase Storage in the Firebase console.
3. Create a server service account and store its JSON securely as
   FIREBASE_SERVICE_ACCOUNT_JSON in the backend hosting environment. Never put
   this credential in Vite variables, Git, a browser, or a mobile app.
4. Set FIREBASE_PROJECT_ID=visplay-edf7b,
   FIREBASE_DATABASE_URL=https://visplay-edf7b-default-rtdb.firebaseio.com,
   FIREBASE_STORAGE_BUCKET=visplay-edf7b.firebasestorage.app.
5. Deploy database.rules.json and storage.rules. These deliberately deny all
   direct client reads/writes; the trusted backend uses Admin SDK credentials.

## Migration sequence
1. Export and checksum the complete Supabase application state and all media.
2. Inventory every user, creator profile, movie, bundle, transaction, purchase,
   ledger row, payout, viewing position, comment, follow, notification and
   audit record. Preserve IDs and relationships.
3. Create Firebase Auth identities and map old user IDs to Firebase UIDs. Never
   copy password hashes into Firebase Auth or assign roles from client claims.
4. Import structured records into a versioned RTDB layout using a resumable,
   idempotent migration job. Verify counts, totals, ownership and balances.
5. Copy media to private Firebase Storage paths. Keep posters/public artwork
   separate from private video objects. Do not expose raw video object URLs.
6. Switch backend authentication to verify Firebase ID tokens and derive
   Super Admin status only from the server-side allowlist.
7. Move API persistence behind a compatibility repository, then migrate routes
   incrementally. Preserve Paystack references, webhook idempotency, ledger
   semantics and playback resume positions.
8. Run dual-read/reconciliation tests before cutover. Keep Supabase exports
   and rollback capability until post-cutover acceptance.

## Admin identities
The server must recognize only the two allowlisted, verified email addresses
as Super Admins. Existing user IDs, purchases, wallet balances and creator
records must not be recreated or reset merely to grant admin access.
