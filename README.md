# Ironbound gym management site

A gym website with member, trainer and admin dashboards. The frontend is plain HTML, CSS and JavaScript
(no build step). The backend is Supabase: Postgres, Auth and Row Level Security.

| Role | Can do |
| --- | --- |
| Visitor | See the home page and plans, register, log in |
| Member | Request a plan, check in, see their own plan, payments and attendance, edit name and phone |
| Trainer | See only their assigned members, check them in, see their attendance |
| Admin | Manage people and roles, assign trainers, confirm payments, add memberships, manage plans, refunds, attendance |

## Set it up (about 15 minutes)

### 1. Create the Supabase project
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run these four files in order. Paste each one and press Run:
   1. `supabase/migrations/001_schema.sql`
   2. `supabase/migrations/002_functions.sql`
   3. `supabase/migrations/003_policies.sql`
   4. `supabase/migrations/004_seed.sql` (three starter plans; edit prices first if you like)
3. **Authentication > Providers > Email**: keep email sign-in on. Decide whether to require email confirmation. Leaving it on is safer. Without it, new members land straight on their dashboard.
4. **Authentication > URL Configuration**: set **Site URL** to the address where you will host the site, and add it under **Redirect URLs**. Confirmation emails send people there.

### 2. Add your keys (never the secret one)
```bash
cp .env.example .env
# edit .env: paste Project URL and the anon / publishable key
# (Supabase > Project Settings > API)
npm run config      # writes public/js/config.js
```
Only the **anon (publishable)** key is used. It is meant to be public, and Row Level Security decides what each person can read or write.
The **service_role / secret key must never go into this project.** The app does not need it, and `npm run config` refuses to run if it sees one.
`.env` and `public/js/config.js` are in `.gitignore` so they are never committed.

### 3. Run it locally
```bash
npm run dev         # http://localhost:8080
```

### 4. Create the first admin
1. Register an account on the site (your own email).
2. In the Supabase SQL Editor run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Log in again. You land on the admin dashboard. From there, promote trainers on the **People** tab.

This is deliberately a manual step. Nothing in the browser can make someone an admin.

## Put it on GitHub
```bash
cd gym-management
git init
git add .
git commit -m "Gym management site"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/gym-management.git
git push -u origin main
```
Check `git status` first. `.env` and `public/js/config.js` must not appear in it.

## Deploy
Any static host works (Netlify, Vercel, Cloudflare Pages, GitHub Pages).
- **Build command:** `npm run config`
- **Publish directory:** `public`
- **Environment variables:** `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the anon key only)

`public/_headers` adds security headers on Netlify and Cloudflare Pages. On other hosts, set the same headers in their settings.

## How access control works
- Every table has Row Level Security on and no default access. Policies are in `003_policies.sql`.
- Registration always creates a **member**. The role stored in `profiles` is the only source of truth. It is never read from user-editable data.
- A user can edit only their own name and phone. Role, email and active status are blocked at the column-privilege level.
- Memberships, payments and attendance are changed only through database functions that re-check who is calling (`002_functions.sql`). The browser has no direct insert rights on them.
- Trainers see only members assigned to them. Trainers never see payments.
- Disabling an account removes access immediately, because policies check `is_active`.
- The dashboards also redirect by role, but that is a convenience. The database is the real protection.

## Everyday tasks
- **A member requests a plan.** It shows under **Overview > Requests waiting for payment**. Take payment, then press **Confirm payment** and record the amount and method.
- **Walk-in.** **Add a membership** signs a member up and records payment in one step.
- **Expired plans.** Dates decide access, so expired members can't check in. Press **Mark ended memberships as expired** now and then to tidy the status labels.
- **Refunds.** **Refund** only marks a payment as refunded in this system. It does not move money.
- **Time zone.** "Today" is calculated in `Asia/Kolkata` (`gym_today()` in `002_functions.sql` and `timeZone` in `public/js/brand.js`). Change both together if your gym is elsewhere.
- **Branding and hours.** Edit `public/js/brand.js`.

## Tests
```bash
npm test                 # unit tests + database tests
npm run test:browser     # browser tests (needs Playwright with Chromium)
```
- **Unit (`tests/unit`)**: form validation, formatting, the config generator's secret check, a scan for leaked keys and unsafe DOM use, and checks that every import, page, tab and database call the frontend makes really exists.
- **Database (`tests/sql`)**: runs the migrations on a throwaway local Postgres and checks every policy and function as each role (visitor, member, trainer, admin). Needs Postgres server binaries (`initdb`).
- **Browser (`tests/browser`)**: drives the real pages in headless Chromium for all three roles and a phone-size screen. It replaces the Supabase client with an in-memory stand-in (`fake-supabase.js`). It tests the interface, not the real database.

### What was not tested here
The automated runs could not reach a live Supabase project, so these need a quick check once you have one:
1. Register a new account in the real site and confirm the email flow behaves as you configured it.
2. Promote yourself to admin (step 4 above) and log in.
3. As admin: create a plan, then in a private window register a second account and request that plan.
4. As admin: confirm the payment. The member should now see an active plan and be able to check in.
5. Assign a trainer to that member. Log in as the trainer and check the member in.

If any step shows "You do not have permission", check that all four SQL files ran without errors, in order. They are written for a fresh project, so running one twice fails with "already exists".

## Hardening you may want later
- `public/js/supabaseClient.js` loads `supabase-js` from a CDN at major version 2. For stricter control, pin an exact version or serve a copy from your own site, then update the `script-src` rule in each page's Content-Security-Policy.
- Payments here are records only. To take card or UPI payments online, add a gateway such as Razorpay or Stripe. The gateway's webhook should record the payment, never the browser.
