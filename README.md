# wheelink-backend (retired)

The edge functions that used to live here (`chat`, `collection`, `follow`, `location`,
`notification`, `place`, `saved`, `user`, `vehicle`) have been removed. They ran with the
service-role key and did no authorization of their own.

The app now talks to Postgres directly, guarded by row level security, and everything about
the Supabase project lives in **wheelink-frontend** under `supabase/`:

- `supabase/migrations`: schema, policies, grants, triggers and RPCs
- `supabase/functions/places`: imports and enrichment that need secrets
- `supabase/functions/notify`: web push for chat messages, called by a database trigger

## Switching over

Removing the source here does not remove the deployed functions. Once the new frontend is
live and the migrations are applied:

```bash
npx supabase functions delete chat --project-ref <ref>
npx supabase functions delete collection --project-ref <ref>
npx supabase functions delete follow --project-ref <ref>
npx supabase functions delete location --project-ref <ref>
npx supabase functions delete notification --project-ref <ref>
npx supabase functions delete place --project-ref <ref>
npx supabase functions delete saved --project-ref <ref>
npx supabase functions delete user --project-ref <ref>
npx supabase functions delete vehicle --project-ref <ref>
```

Until they are deleted, anyone can still call them and bypass row level security.

## Rotate the push keys

`functions/_shared/notify.ts` contained the VAPID private key in source, so it is in this
repository's history. Generate a new pair (`npx web-push generate-vapid-keys`), set it with
`supabase secrets set VAPID_PUBLIC_KEY=… VAPID_PRIVATE_KEY=…` for the `notify` function, and
put the new public key in the frontend's `VITE_VAPID_PUBLIC_KEY`. Existing push subscriptions
stop working and are renewed the next time each user opens the app.
