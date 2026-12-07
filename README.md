# Shree Rangilal Secondary School website
Next.js 14 + Supabase. English/Nepali toggle, admin panel, photo uploads, enquiry inbox.

## Setup (about 15 minutes)
1. Create a free project at supabase.com.
2. SQL Editor: paste `supabase/schema.sql` and run it.
3. Authentication > Users > Add user (the school's admin email and password). Then in the sign-in settings turn OFF "Allow new users to sign up".
4. In the SQL Editor run: `insert into admins(user_id) select id from auth.users where email='ADMIN-EMAIL';`
5. Copy `.env.example` to `.env.local` and fill in the Project URL and anon key (Project Settings > API).
6. `npm install`, then `npm run dev` and open http://localhost:3000. Admin is at /admin.
7. Deploy: push to GitHub, import into Vercel, add the same two environment variables.

Edit school details (address, email, phone, Head Teacher) in `lib/school.js`. Edit page text and Nepali translations in `lib/lang.js`.
Security: only users listed in `admins` can write content or read enquiries (enforced by database rules). Anyone can submit an enquiry. Add a CAPTCHA if spam appears.
