# KANIX TECH MOBILE website

Static website + a built-in booking backend (no Square, Calendly, Cal.com, or paid booking software).

**Stack:** plain HTML/CSS/JS front end, Netlify Functions (Node.js) for the API, Supabase (Postgres) for secure storage, Gmail for confirmation emails.

## What's free
| Service | Used for | Cost |
|---|---|---|
| GitHub | Stores the code | Free |
| Netlify (Free plan) | Hosts the site + booking API, free `yourname.netlify.app` address | Free (check Netlify's current terms/limits) |
| Supabase (Free plan) | Database (appointments, messages) | Free. Free projects **pause after ~7 days with no activity**. Log in and click "Restore" if that happens, or open the dashboard weekly. |
| Gmail + App Password | Confirmation emails to customers and alerts to you (about 500/day) | Free |
| Custom domain (yourbusiness.com) | Optional | Paid (about $10-15/year). Not required. |

## Publish it (about 30 minutes, all free)

### 1. Database (Supabase)
1. Create an account at supabase.com > **New project** (save the database password).
2. Open **SQL Editor > New query**, paste everything from `supabase/schema.sql`, click **Run**.
3. Open **Project Settings > API**. Copy the **Project URL** and the **service_role** key (keep this key secret).

### 2. Email (Gmail)
1. Use a Gmail account for the business. Turn on **2-Step Verification** in your Google account.
2. Go to myaccount.google.com/apppasswords, create an app password, and copy the 16 letters.

### 3. Code to GitHub
Create a free GitHub account, make a new repository, and upload every file in this folder (or `git push`).

### 4. Host (Netlify)
1. Sign up at netlify.com with GitHub > **Add new site > Import an existing project** > pick your repository. Leave build settings as they are (they come from `netlify.toml`).
2. Before deploying, open **Site configuration > Environment variables** and add (see `.env.example`):
   `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `ADMIN_PASSWORD`, `ADMIN_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `OWNER_EMAIL`
   - `ADMIN_PASSWORD` = the password you'll use to sign in to your dashboard (make it long).
   - `ADMIN_SECRET` = any long random string (30+ characters).
3. Deploy. Visit your site, make a test booking, and check that your email arrives.

## Managing appointments
Go to `https://YOUR-SITE/admin` and sign in with `ADMIN_PASSWORD`.
- **Upcoming**: confirmed appointments from today on. Tap the phone number to call, or "text" to message.
- **Mark done**: after the repair is completed and paid.
- **Reschedule**: pick a new date and an open time. The customer is emailed the new time.
- **Cancel**: frees the slot and emails the customer.
- **All**: full history. **Messages**: contact-form messages.
New bookings also email you at `OWNER_EMAIL`.

How double bookings are prevented: the database has a rule allowing only one confirmed appointment per date and time, so two people can never take the same slot, even if they click at the same moment.

## Updating things
- **Services, descriptions, models, hours, service area:** edit `public/site-config.json`.
  - `services`: add/remove/rename cards (icons available: screen, battery, port, water, camera, speaker, tools).
  - `booking.openDays`: 0 = Sunday ... 6 = Saturday. `booking.slots`: appointment start times (24-hour, e.g. "09:00"). `minLeadHours`: how far ahead customers must book. `maxDaysAhead`: how far out they can book.
  - `serviceArea`: replace the placeholder text once you confirm your locations.
- **Phone number:** change it in `public/site-config.json` **and** search `index.html` for `347-313-2627` / `13473132627` and replace each (links and visible text). Also in `lib/mail.js` it comes from the config automatically.
- **Pictures:** replace files in `public/images/` keeping the same names (`technician-workshop.jpg`, `service-van.jpg`, `promo-flyer.jpg`, `logo.png`). Keep photos under ~400 KB so the site stays fast.
- **Homepage wording:** edit `public/index.html`.
Every time you save changes to GitHub, Netlify republishes automatically.

## Notes
- Customers must give an email address, because that's the free way to send confirmations (text messages cost money).
- All appointment data stays in your Supabase database; the tables are locked to the public and only the server can read them.
