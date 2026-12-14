# NearHand - Local Service Marketplace

Book drivers, plumbers, electricians and more near you in Palakkad, Kerala, or find work close to home.

(Formerly "GIT Marketplace". The brand name NearHand was checked against the Indian trademark registry in classes 9, 35 and 42, with no existing marks found.)

## 🚀 Features

- **Accounts** - Sign up and log in as a customer or a worker
- **Post a job** - Customers choose a service, say where, set a price, describe the job, list what to bring, and add photos
- **Find work** - Workers see open jobs nearby, newest first, and accept them
- **Mobile-first design** - Built for phones first, in paddy green and turmeric yellow
- **Commission model** - The platform earns 20% on each transaction

## 🛠️ Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4
- **Backend:** Next.js API Routes, Supabase
- **Database:** PostgreSQL (Supabase), with row level security
- **Storage:** Supabase Storage for job photos
- **Auth:** Supabase Auth with cookie sessions (`@supabase/ssr`)
- **UI:** Sonner toasts, native `<dialog>` sheets, View Transitions API, installable web app (PWA)
- **Languages:** English and Malayalam (built-in dictionary, Anek Latin + Anek Malayalam fonts)
- **Payments:** Razorpay (test mode)
- **Deployment:** Vercel

## 📱 Live Demo

https://git-two-delta.vercel.app

## 🎯 Current Progress

✅ User authentication (signup/login)
✅ Customer job posting
✅ Worker job list and job acceptance
✅ New NearHand design
✅ Security clean-up (new API keys, locked-down tables)
✅ Job descriptions, "what to bring" and photos
✅ Separate customer and worker accounts
✅ Confirm step, pop-ups, animations and live updates
✅ Direct UPI payments from customer to worker (free, no gateway)
✅ Jobs can be marked done (Posted → Accepted → Done)
✅ Automated end-to-end test (robot customer + robot worker, 17 checks)
✅ Installable on phones (home-screen icon, full screen, no Play Store needed)
✅ English and Malayalam, with a switch in the top bar
🔄 Commission payments via Razorpay (once the app grows)
🔄 Phone OTP login (once the app grows; SMS costs money)

## 📰 Latest Update (14/12/2026)

✅ Removed all test jobs, ready for real users
✅ Installable app: NearHand icon on the home screen, opens full screen (Android Install button, iPhone tip)
✅ Malayalam ↔ English across every screen, pop-up and error message; phones set to Malayalam start in Malayalam
✅ Robot tests in both languages passed on the live site

**Next up:**
1. Native-speaker review of the Malayalam text
2. Map and distance ("2.4 km away", nearest jobs first)
3. Chat with voice notes and photos
4. Ratings, notifications, then Play Store

## 📰 Update (12/12/2026)

✅ Customer and worker accounts, confirm sheet, pop-ups and live updates are live
✅ Workers add a UPI ID; customers pay by UPI app or QR code, then mark the job done
✅ Clearer login errors; stuck old logins clear themselves
✅ Robot test runs a customer and a worker side by side and passed 17/17 on the live site

## 📰 Update (03/12/2026)

✅ Photo uploads, job descriptions and "what to bring" are live
✅ Separate customer and worker accounts, with real login sessions (`upgrade/latest-stack`, in testing)
✅ Each job records who posted it and who accepted it; phone numbers are shared only between them
✅ Two workers can no longer accept the same job
✅ Server moved to Mumbai, next to the database, for faster pages
✅ Clear feedback for every action: "Accept this job?" sheet, pop-up messages, animations, phone vibration and lists that update by themselves (`upgrade/latest-stack`, in testing)

## 📰 Update (27/11/2026)

✅ Chose the new brand name **NearHand** after a trademark check
✅ Upgraded to Next.js 16 and React 19
✅ Moved to Supabase's new API keys and switched off the old ones
✅ Locked the jobs table so only the server can change jobs
✅ Redesigned every screen as NearHand, mobile-first
✅ Customers can now really post jobs, and workers can really accept them
✅ Built job descriptions, "what to bring" and photo uploads (on the `upgrade/latest-stack` branch, in testing)

## 📰 Previous Update (25/11/2026)

✅ Resumed the Supabase database after inactivity
✅ Verified driver login works on production
✅ Driver dashboard loads all available jobs
✅ Brand name research: "Get It Done" is already in use

## 👨‍💻 How to Run

1. Clone: `git clone https://github.com/musthaqahmedg/git`
2. Install: `npm install`
3. Add your Supabase and Razorpay keys to `.env.local` (never commit this file)
4. Run: `npm run dev`

## 📝 Author

Musthaq Ahmed - Full Stack Developer
