# CLAUDE.md — Yacht Assist Montenegro (working title)

> This file is project memory for Claude Code. It captures the vision, the phased
> plan, the locked technical decisions, and — most importantly — the scope of the
> current phase (v0). Read it fully before making changes. When a decision here
> conflicts with an instinct to "build it properly for scale," follow this file:
> discipline and small scope are deliberate.

---

## 0. Branches, previews, and who works where (read this first)

Two people work on this repo:

- **Petar** — the developer. Works locally on `dev`.
- **The business partner** — not technical. Asks for changes in plain language
  through Claude in the browser (claude.ai/code) or the Claude phone app.

| Branch | What it is | Who changes it |
|---|---|---|
| `main` | The real site (Vercel production). | Petar only, by merging `dev`. Protected. |
| `dev` | Petar's live development version. | Petar only. Protected. |
| `partner` | The partner's version: `dev` plus his changes. GitHub's default branch, so cloud sessions start here. | The partner's Claude sessions. |

Every branch has its own always-on Vercel link. Work flows
`partner` → (Petar reviews) → `dev` → (when ready) → `main`.

### If you are a cloud session, you are working for the partner

You are in a cloud session when `echo $CLAUDE_CODE_REMOTE` prints `true`. Unless the
person tells you they are Petar, assume you are working with the business partner,
and follow these rules:

1. **Start from the latest work.** Before editing, run `git fetch origin` and merge
   `origin/partner` and then `origin/dev` into your branch, so you build on his earlier
   changes and Petar's latest work. If a merge conflicts, stop, undo it
   (`git merge --abort`), and tell him in plain words that Petar needs to look first.
2. **Keep changes small** and limited to what he asked. For anything big — a new
   page, removing something, a redesign — describe the plan in plain words and get
   his OK before editing.
3. **Check your work**: `npm ci`, then `npm run lint` and
   `npx next typegen && npx tsc --noEmit`. Fix what you broke.
4. **Publish to his branch**: commit with a plain-English message, then
   `git push origin HEAD:partner`. That updates his preview link (allow 1–2 minutes).
   Pushing your own session branch as well is fine; `partner` is the one that counts.
5. **Never** push to `main` or `dev`, force-push, or delete branches.
6. **Report back in plain language**: what changed, where to look, and the link to
   his version of the site (see "Preview links" below). No code jargon.
7. **Don't change these without a source or Petar's OK**: the vignette and tourist
   tax rates (`src/lib/vignette.ts`, `src/lib/touristTax.ts`), the legal documents
   (`src/lib/lawDocuments.ts`, `public/documents/`), anything under `src/app/admin/`,
   `prisma/`, or `.env*`.
8. **Content he can edit himself** in the site's admin (`/admin`): the weekly fuel
   price and the Entering Montenegro, Clearance IN, Delivery of Goods, Clearance
   OUT and Duty-Free Fuel articles. Point him there instead of changing code.
9. **The repository is public.** Never put passwords, keys, or personal data in code.
10. **Keep `FOR_PETAR.md` up to date.** It's the partner's running list for Petar, in
    Montenegrin: what changed on `partner`, what is only a trial, and what needs
    Petar. Update it in the same commit as any change that concerns him.

### Trial features (hidden outside the partner's version)

Sign up, log in, profiles, Save, Request a quote, the Verified note, the forum and
chat, `/for-businesses`, `/control` and Transfers (no companies yet) are trials with
nothing real behind them. `TRIAL` in `src/lib/trial.ts` shows them on `partner` only;
on `dev` and `main` their pages are a 404 and nothing links to them. `next.config.ts`
turns it on when Vercel builds `partner`; locally, use
`NEXT_PUBLIC_TRIAL_FEATURES=on npm run dev`.

- Put anything new that needs accounts, a database or a paid service behind `TRIAL`:
  `trialOnly()` for a page, `TRIAL &&` for a link, button or text. Don't promise it in
  texts that show without the trial (see the `introTrial` messages).
- When a feature becomes real, remove its `TRIAL` checks.

### Preview links

- Partner's version (`partner`): https://yachtassist-milosh.vercel.app
- Petar's dev version (`dev`): https://yachtassist-git-dev-yachtassistme.vercel.app
- Live site (`main`): https://yachtassist.vercel.app

Each push to a branch rebuilds its link in 1–2 minutes. Vercel project:
`yachtassistme/yachtassist` (Hobby plan). Production branch is `main`.

---

## Current site map (as of 2026-12-28)

This describes the partner's version. For what `dev` and the live site hide, see
"Trial features" above.

- **Home** (`/`) — one screen, no scrolling: a background photo
  (`public/images/hero.webp`), a title about finding contractors, and
  two buttons: Contractors (main) and the Montenegro Guide.
  The footer is hidden here, and the header turns transparent over the photo.
- **Header** (every page) — the logo, the site's three parts (a **Guide**
  dropdown, a **Services** dropdown with Contractors, Supplies, Transfers and Port Agents, and
  a **Community** dropdown with Forum and Live Chat; see `src/lib/headerMenus.ts`), and an always-visible **fuel price badge**
  (retail and duty-free) with a **Sign up** button next to it (in the menu on
  phones). Contact is in the footer only. Below `lg` (phones, tablets)
  the links move into a menu button (`MobileMenu`) so the header stays
  one row; Guide and Services fold there until tapped.
  Check new header items at 360px wide.
- **Montenegro Guide** — one panel with pill tabs (a dropdown on phones) and
  previous / next links at the bottom. The tab list lives in `src/lib/hub.ts`;
  `soon` tabs are placeholders (noindex, out of the sitemap, skipped by
  previous / next).
  - **Entering Montenegro** (`/entering-montenegro`), **Clearance IN**
    (`/clearance-in`) and **Clearance OUT** (`/clearance-out`) — articles edited
    in `/admin`. Their built-in text is in `src/content/`, shown until the admin
    saves a version (then the database wins).
  - **Vignette & Tourist Tax Calculator** (`/vignette`) — two calculators. The
    rates are in `src/lib/vignette.ts` (Law on Yachts, Article 28; plus a €2
    administrative fee) and `src/lib/touristTax.ts` (Decree on Tourist Tax for
    Nautical Tourism Vessels).
  - **Delivery of Goods to Montenegro and VAT return** (`/delivery-of-goods`) —
    an article edited in `/admin` (shipping goods in, and the PDV-PP passenger
    VAT refund); built-in text in `src/content/deliveryOfGoods.ts`.
  - **Laws** (`/laws`) — downloadable official PDFs grouped by topic (Yachts &
    Navigation, Border, Visas & Cash, Customs, Taxes), in
    `src/lib/lawDocuments.ts` and `public/documents/`. Mostly Montenegrin-only.
  - **Emergency Numbers** (`/emergency`) — rescue at sea, 112, police, fire and
    ambulance. Numbers and their sources are in `src/lib/emergencyNumbers.ts`;
    never change one without an official source.
  - `/procedures` (the old Clearance tab) redirects to Clearance IN, `/guide` to
    Entering Montenegro.
- **Contractors** (`/contractors`) — local contractors by category. Only the
  categories show at first; tapping one opens its contractors, and a search field
  picks one or more categories to show. A static list in
  `src/lib/contractors.ts` (from the partner's own list of contractors), not the Phase 2 directory. It replaced the About page.
  Medical and Vet were removed on purpose (the partner, Dec 2026); Emergency Numbers
  took their place.
- **Supplies & Shore Services** (`/supplies`) — what captains buy or need ashore:
  chandlery, gas & waste, laundry, florists. No provisioning on purpose: port agents
  do that (the partner, Dec 2026). Same list and components
  as Contractors, which keeps only trades that work on the boat (`WORK_CATEGORIES`
  and `SUPPLY_CATEGORIES` in `src/lib/contractors.ts`).
- **Transfers** (`/transfers`) — taxi, private transfers and rent a car
  (`TRANSFER_CATEGORIES`, same list as Contractors). No companies yet.
- **Port Agents** (`/port-agents`) — port agents with their contact details. A
  static list in `src/lib/portAgents.ts` (from the partner's list).
- **Community** (noindex, out of the sitemap) — a header dropdown with two parts,
  both **trial versions** for captains with a profile (`/community` itself offers
  the same choice). Only logged-in captains can read or write in either, not
  visitors or contractors (the partner, 29 Dec 2026). Everything in them is invented and nothing is sent; the real
  ones need accounts, a database and moderation.
  - **Forum** (`/community/forum`) — topics in four sections, with replies
    (`CommunityForum`, `src/content/sampleForum.ts`).
  - **Live Chat** (`/community/chat`) — like mIRC: who's in the room on the left,
    messages in the middle, rooms on the right (`src/content/sampleChat.ts`). The
    real one also needs a realtime service.
- **Fuel Price** (`/fuel-price`) — the weekly retail and duty-free prices, and
  below them the **Duty-Free Fuel** guide (eligibility, documents, bunkering
  steps), an article edited in `/admin` with built-in text in
  `src/content/dutyFreeFuel.ts`.
- **Weather & Wind** (`/weather`) — seven days for Tivat, Herceg Novi, Kotor, Budva
  and Bar from MET Norway (`src/lib/weather.ts`; free, keep the credit, no gusts or
  waves). The header has a badge next to the fuel price (`WeatherBadge`, via
  `/api/weather`); on phones it's a strip under the header that
  scrolls away. It shows Tivat until the visitor picks another place on `/weather`
  (kept in their browser, `src/lib/weatherPlace.ts`).
- **Sign up** (`/sign-up`) — pick captain or contractor (port agents too).
  **Trial flow**: straight to a profile kept in the browser; nothing is sent.
  Still needed: real accounts (Phase 2) and a privacy notice.
- **Log in** (`/log-in`, noindex) — trial: finds the browser's profile by email.
  The password field on both pages is a dummy; it's never read, sent or stored.
- **Captain's profile** (`/profile`, noindex) — **trial version**: details, the
  town they're in now (`src/lib/coastTowns.ts`, also fills in quote requests), yachts,
  photos and saved contractors, with log in / log out, kept only in the browser's localStorage
  (`src/lib/profilePreview.ts`); nothing is sent to the server.
  Contractor cards have a Save button; the header's Sign up button becomes My
  profile once a profile exists. Swap the storage for real accounts in Phase 2,
  before this goes to the live site.
- **Business profile** (also `/profile`) — **trial version** for contractors and
  port agents, each an individual or a company (`form`): profile form, and buttons that stand in for the admin (Verified) and
  show how paid and unpaid work from 2028. It's listed right away on
  Contractors or Port Agents (`BusinessCard`). Rules in `src/lib/business.ts`.
  While signed in they get a simpler site (on trial, the partner, 30 Dec 2026): a header
  with their requests, profile, weather and log out, and `/` goes to `/profile`
  (`src/lib/businessView.ts`, `BusinessSite.tsx`).
- **For contractors** (`/for-businesses`, noindex for now) — why and how contractors
  and port agents get listed. Linked in the footer; the partner sends it to them.
- **Control panel** (`/control`, noindex, not linked anywhere) — **trial version**
  of the partner's own page: what needs him today, visitors, sign-ups, businesses
  waiting for his call (verify / take off the site), and which requested categories
  have nobody on the site. Numbers are invented (`src/content/samplePanel.ts`); only the
  fuel price date and the browser's own business are real. It must move behind the
  admin login before it shows real data.
- **Request a quote** — **trial version**: a button next to each contractor
  category and on Port Agents. A captain describes the job with photos; it reaches
  the businesses in that category (from 2028 only paid ones), or only the Verified
  ones if the captain picks that. The business
  reads the message in Montenegrin and the captain reads the offer in English, and both
  can open the original; no translation service
  is connected yet, so only the example on `/for-businesses` is translated. They answer
  with an offer. The captain marks the one they agreed to (`chooseOffer`): the others see
  that the job is closed, and `/control` shows who got it (no price, no captain).
- **Contact**.
- **Admin** (`/admin`, password) — fuel price, Entering Montenegro, Clearance IN,
  Delivery of Goods, Clearance OUT and Duty-Free Fuel.
- **Text**: all user-facing text is in `messages/en.json`.
- **Design**: the Schibsted Grotesk font everywhere, navy and cyan. The home photo,
  darkened, is behind every page (`PageBackdrop`), with light text and see-through
  cards (the partner, 30 Dec 2026). The colours are set once, in `.on-sea` in
  `globals.css`; use their names (`ink`, `ink-soft`, `card`, `panel` for menus and
  dialogs, `accent`), never `bg-white` or `text-cyan-700`. Main buttons are
  `bg-cyan-400 text-navy-900`. The admin stays light. The `on-photo:` variant styles
  the header.

---

## 1. What we're building

A two-sided marketplace website for the **yachting scene in Montenegro**. It serves
two audiences ("points of view"):

- **Yachters** (captains, owners, crew, charter guests) — the demand side. The site
  is **free** for them. It exists to be the single most useful place to plan and run
  a yacht visit to Montenegro.
- **Service providers** (agents, provisioning, maintenance, transfers, chefs,
  chandlery, berths, etc.) — the supply side. They pay a **subscription** to be
  listed, after **manual verification** by the site admin.

The site has **three parts**:

1. **Info hub** — procedures, Montenegrin yacht laws, and a **weekly-updated fuel
   price**. This is the demand magnet and the SEO engine. Open to everyone.
2. **Services directory** — verified providers, browsable by category and location.
3. **Forum** — community Q&A. Gated behind a free account.

**Monetization (later phases):** providers create an account → submit for
verification → once approved, they pay for a **fixed-duration package (3 / 6 / 9 /
12 months)** to become visible → when it expires they simply disappear from the
directory but keep their account and can re-pay. Paid **promotion/boost** bumps them
to the top of their category. IMPORTANT: these are **one-time, fixed-duration
purchases, not recurring subscriptions** — no dunning, no auto-renew, no failed-
payment retries needed. A provider is *visible* if a simple derived rule holds (see
§6).

> **Update (28 Dec 2026, the partner):** listings work differently now. **Everyone
> who signs up is on the site right away.** Verified is only a mark: the partner
> has called and checked them. Paid: full profile, first in the category, and
> captains' quote requests, verified or not. Unpaid or expired: name and contact
> only; the listing does **not** disappear. The partner can take anyone off the
> site. **Until the end of 2027 everyone gets everything for free**, so there are no
> prices or payments yet. This replaces the visibility rule in §6 too. The third
> part has both a forum and a live chat.

---

## 2. The crown jewel (do this really well)

The single highest-value page is a **"How to bring your yacht to Montenegro"**
guide — checklist format, always current: vignette/navigation permit, clearance &
customs, duty-free fuel, insurance minimums, speed limits in Boka Bay, etc. Our real
launch-day competitor is "a captain Googling and finding scattered Google Maps pins."
Being the best single answer to that question is what makes the site stick. This is
pure content — no auth, no payments — and it should be the centerpiece of v0.

> **Update (Oct 2026):** this became the **Montenegro Guide** panel (Entering
> Montenegro · Clearance IN · Vignette & Tourist Tax Calculator · Delivery of
> Goods and VAT return · Clearance OUT · Laws). The separate checklist page was
> dropped on purpose; `/guide` redirects to Entering Montenegro. Don't bring it
> back unless asked.

---

## 3. Phased plan

Each phase is independently useful and de-risks the next. Do **not** pull later-phase
work forward.

- **Phase 0 — Spec & scaffold.** Empty deployed shell + this file. (Mostly done once
  the repo is live on Vercel.)
- **Phase 1 (v0) — Info hub only.** No auth, no payments, no directory. Content pages
  + admin-entered weekly fuel price + email newsletter capture. **← WE ARE HERE.**
- **Phase 2 — Accounts + provider onboarding + admin verification queue + public
  directory** driven by the visibility rule.
- **Phase 3 — Payments** (packages) + **promotion/boost**.
- **Phase 4 — Reviews** (gated behind a free yachter account, moderated).
- **Phase 5 — Forum** (built last; only *opened* once it can be seeded with real
  content, or it reads as a dead site).

**Target:** full app by ~March next year. This is a solo, part-time side project;
the phasing is what makes that timeline realistic. Staying disciplined about scope is
a hard requirement, not a preference.

---

## 4. Locked technical stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | SSR is required for SEO. |
| Styling | **Tailwind CSS** | |
| DB | **PostgreSQL** | Managed: **Neon** or **Supabase** (free tier for v0). |
| ORM | **Prisma** | |
| i18n | **next-intl** | Structure in from **day one**; only English filled at first. |
| Auth | **Auth.js (NextAuth)** or Clerk | **Deferred to Phase 2.** v0 has no auth. |
| Hosting | **Vercel** | Push-to-deploy from GitHub. Free (Hobby) for v0. |
| Email capture | TBD (e.g. Resend/Brevo/Listmonk) | Just needs to store an email + send confirm. |
| Analytics | Privacy-friendly (Plausible/Umami) | GDPR-friendly; optional in v0. |

**Deployment workflow:** code lives on GitHub; Vercel auto-builds and deploys on every
`git push`. Every push also gets a **preview URL** (good for showing the partner a
change before it goes live). HTTPS and the `*.vercel.app` URL are automatic. A custom
domain gets added later (not yet chosen — see §8).

---

## 5. v0 scope — build exactly this

**Pages (all public, no login):**
- Home / landing (what the site is; links into the hub; newsletter signup).
- **"Bring your yacht to Montenegro"** checklist guide (the crown jewel — §2).
- **Procedures** (clearance, customs, immigration).
- **Laws / regulations** (vignette, insurance, speed limits, VAT/fuel rules).
- **Fuel price** page: shows the current weekly price + a **"last updated"** timestamp,
  and clearly distinguishes **retail** fuel from **duty-free yacht** fuel.
- **About** + **Contact**.
- Newsletter signup (email only; optional fields can come later).
  _Status: the component and API exist, but no page shows the signup since the home
  page became a single screen. It still needs a new place._

**Admin (minimal, no fancy panel yet):**
- A simple protected form to **enter/update the weekly fuel price** (with the
  timestamp) and to **edit article content**. For v0 this can be as simple as a
  password-protected route or editing content in the repo/DB — keep it lightweight.
  The partner will use this weekly, so it must be *fast* and obvious.

**Cross-cutting v0 requirements:**
- **SEO first:** server-rendered pages, clean URLs, proper `<title>`/meta per page,
  Open Graph tags, `sitemap.xml`, `robots.txt`, sensible headings.
- **i18n scaffolding present** via next-intl (locale routing, message files) even
  though only `en` is populated. Do **not** hardcode user-facing strings — route
  them through the i18n layer so adding languages later is config, not a rewrite.
- Fast, mobile-friendly, accessible. Captains will hit this on phones on a dock.

**Explicitly OUT of scope for v0** (do not build yet): auth/accounts, provider
profiles, the directory, payments, reviews, forum, maps, a fuel-price scraper
(admin types it in manually for now).

---

## 6. Design notes for LATER phases (context, not v0 work)

Keep these in mind so v0 doesn't paint us into a corner, but **do not implement now**.

- **Provider visibility is derived, not a manual flag.** A provider listing is public
  iff: `status == APPROVED` **AND** there is an active paid period **AND**
  `now < paid_until`. A daily job hides expired listings. Model it this way from the
  start of Phase 2.
- **Rough domain model (Phase 2+):** `User` (role: yachter | provider | admin),
  `ProviderProfile` (business info, category, location, status:
  draft → pending → approved → rejected), `SubscriptionPeriod` (start, end, package,
  payment ref), `Promotion` (boost with its own expiry, affects sort), `Review`
  (yachter → provider, moderated), `Category`, `Article` (info hub), forum entities.
- **Payments (Phase 3):** Montenegro-based businesses can't use Stripe natively.
  Plan for a **Merchant-of-Record** (Paddle / Lemon Squeezy) or a local bank gateway.
  Also keep a manual **"mark as paid"** admin action for bank-transfer/invoice
  providers (common locally).
- **Yachter access tiers (Phase 2+):** anonymous users get the whole info hub and the
  directory (browse + provider contact details). Only **reviews** and the **forum**
  require a free account. Add small carrots for registering (favorites list,
  newsletter). Capture **email only** at signup; ask country/boat type/role as
  **optional** fields contextually afterward.
- **Verification** is manual, done by the (business-side) partner. When we build it,
  the admin verification screen must be **one screen**: business info + submitted
  docs + approve/reject-with-reason + auto-email to the provider. Keep an audit trail
  (who approved whom, when, why).
- Providers can likely belong to **multiple categories/locations** — decide when we
  spec Phase 2.

---

## 7. Principles / house style

- **Boring monolith on purpose.** One Next.js app, one Postgres DB. No microservices,
  no separate frontend/backend, no premature "scale" architecture. Expected scale:
  hundreds of providers, low-thousands of monthly visitors. Postgres carries this for
  years.
- **Ship small, ship live.** Prefer a working, deployed thing over a perfect one.
  Deployment is background noise (every push), not a scary final event.
- **Don't over-build.** The hard parts of this project are *workflows and content
  discipline*, not algorithms. When in doubt, do the simpler thing.
- **Content must stay current.** The fuel price and laws are trust-critical — a stale
  fuel number is worse than none. Make updating them trivial.
- **English first, but never English-only in the code.** All user-facing text goes
  through i18n from the first commit.

---

## 8. Open decisions / blockers (not blocking v0 build)

- **Name & domain:** the partner chose **yachtassist.me** (29 Dec 2026), with the email
  probably info@yachtassist.me. Both are bought shortly before launch; until then use
  the free `*.vercel.app` URL and don't show that email anywhere. NOTE: "Yacht Assist"
  is already used by Porto Montenegro's in-house team — check for trademark/brand
  confusion before committing.
- **Package prices** (3/6/9/12 months) and **what a "boost" buys** — TBD (Phase 3).
- **Service categories** list — to be drafted/agreed before Phase 2.
- **Email/newsletter tool** and **analytics tool** — pick during v0.

---

## 9. Team & context

- **One developer** (solo, part-time side project), comfortable across languages/stacks.
- **Business partner** is non-technical: will be the **admin** (verification, content,
  weekly fuel updates). Design admin-facing things for *his* speed and clarity.
- Montenegro company (D.O.O.) **not yet registered** — fine; revisit payments/legal
  when it exists.

---

## 10. First tasks for Claude Code (v0)

1. Scaffold a Next.js (App Router) + TypeScript + Tailwind project.
2. Wire up **next-intl** with `en` locale and locale-based routing; no hardcoded
   strings.
3. Set up **Prisma** with a Postgres connection (Neon/Supabase) — minimal schema for
   v0: `Article`/content + `FuelPrice` (value(s) + updatedAt) + `NewsletterSignup`
   (email + createdAt + optional fields).
4. Build the v0 pages in §5, with the **"Bring your yacht to Montenegro"** guide as
   the centerpiece.
5. Add SEO essentials: per-page metadata/OG, `sitemap.xml`, `robots.txt`.
6. Add a minimal protected admin path to update the weekly fuel price + timestamp.
7. Add newsletter email capture.
8. Ensure it builds and deploys cleanly on Vercel from `git push`.

Keep everything else (auth, directory, payments, reviews, forum) for later phases.
