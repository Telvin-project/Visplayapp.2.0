# VisPlay Firebase migration

## Active data store
The application state is stored at Realtime Database path
`visplay_app_state/main`. The server uses Firebase Admin SDK only; browser
rules remain deny-by-default.

## Required server environment
- `FIREBASE_PROJECT_ID=visplay-edf7b`
- `FIREBASE_DATABASE_URL=https://visplay-edf7b-default-rtdb.firebaseio.com`
- `FIREBASE_STORAGE_BUCKET=visplay-edf7b.firebasestorage.app`
- `FIREBASE_SERVICE_ACCOUNT_JSON` (private service-account JSON)

## Data migration gate
Production startup intentionally fails if the Firebase state node is empty.
Do not create a fresh/demo production database. Import a verified export of
the existing Supabase `visplay_app_state` row into
`visplay_app_state/main`, then verify record counts and financial totals
(users, movies, purchases, transactions, wallets, creator ledger and payouts)
before enabling traffic.

## Remaining migration work
Supabase OAuth client flows and account deletion integrations still need to
be migrated to Firebase Authentication. The Express API is still hosted by
the current backend service until its routes are moved to Vercel Functions
and validated. Cloudflare R2 remains the media store.
