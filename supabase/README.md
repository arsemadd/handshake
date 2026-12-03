# Supabase setup (Day 2)

1. Project URL is already in `apps/web/.env.local`.
2. Open Supabase → **SQL Editor** → New query.
3. Paste and run all of `migrations/20261203_workspaces.sql`.
4. Auth → **Providers** → Email enabled.
5. Auth → **Sign In / Sign Up** (or Authentication settings): for local beta, turn **off** “Confirm email” so you can sign in immediately. Turn it back on before real users.
6. On Vercel, add the same two `NEXT_PUBLIC_…` env vars, then redeploy.

Never put the **secret / service_role** key in the Next.js app or in chat.
