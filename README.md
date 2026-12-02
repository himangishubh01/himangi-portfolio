# Himangi — AI/ML Engineer Portfolio

A full-screen, chapter-based portfolio (no long scrolling page) built with **Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide**, ready to deploy on **Vercel**.

- Dark mode by default, optional light mode
- Seven full-screen chapters: Home (about me, resume buttons + an interactive knowledge graph of my work), Profile (about + education), Experience, Skills, Projects, GitHub, Contact (with footer)
- Navigate with the mouse wheel, trackpad, arrow keys / PageUp / PageDown / Space / Home / End, touch swipe, the top navigation, or the dots on the right edge. A chapter taller than the screen scrolls inside first and changes only at its edge. URLs like `/#experience` link straight to a chapter.
- **Automatic GitHub sync** — new public repos appear without redeploying
- **Resume** viewable and downloadable from the Home screen and the footer, served from `public/resume.pdf`
- **Working contact form** (server-side, Resend) with validation, honeypot and rate limiting

> ## Status — please read
> This code was written in an environment with **no network access for `npm`**, so
> `npm install`, `npm run build`, the GitHub API calls and email delivery were **not run**.
> What *was* checked: a browser preview of the interface with stand-in fonts and icons (layout at desktop,
> laptop and phone sizes; wheel, keyboard, swipe and dot navigation; form validation). Everything else — build, layout on
> real devices, GitHub fetching, Resend delivery, webhook — is **untested until you run it**.
> Section [Verify it works](#verify-it-works) lists exactly what to test.

---

## 1. Quick start

Requires **Node.js 26** (pinned in `package.json` so Vercel never jumps to a new major version unannounced).

```bash
npm install
cp .env.example .env.local     # then fill in values (all optional for a first run)
npm run dev                    # http://localhost:3000
```

Production check before pushing:

```bash
npm run build && npm run start
npm run typecheck
```

(`npm run dev` / `build` generates `next-env.d.ts`, which `typecheck` needs.)

---

## 2. Where to edit things

| I want to…                                  | Edit                                   |
| ------------------------------------------- | -------------------------------------- |
| Change name, intro, email, phone, links     | `src/config/profile.ts` → `profile`    |
| Add an internship / job                     | `src/config/profile.ts` → `experience` |
| Add / remove a skill                        | `src/config/profile.ts` → `skills`     |
| Add a featured project / real repo URL      | `src/config/profile.ts` → `featuredProjects` (`repoUrl`, `liveUrl`) |
| Add your profile photo                      | Save it as `public/profile.jpg` (nothing else to change). Different name? Edit `photo` in `profile.ts` |
| Add the Siemens logos                       | Save as `public/logos/siemens.svg` and `public/logos/siemens-energy.svg` (see `public/logos/README.txt`). PNG works if you change the `logo` path of that job in `profile.ts` |
| Change the title under your name            | `headline` in `src/config/profile.ts` |
| Hide GitHub repos / change categories       | `src/config/github.ts`                 |
| Replace the resume                          | Overwrite `public/resume.pdf`          |
| Colours / theme                             | CSS variables at top of `src/app/globals.css` |
| Change the home-screen knowledge graph      | `src/config/graph.ts` (nodes, positions, relationships) |
| Add, remove or reorder a chapter            | `slides` list in `src/app/page.tsx` (top navigation and side dots follow it automatically) |

Your GitHub (`himangishubh01`) and LinkedIn URLs were taken from your resume PDF.
Featured-project `repoUrl` / `liveUrl` are `null` placeholders — nothing is invented. Fill them in when ready.

---

## 3. GitHub integration (how it stays up to date)

```
Visitor ─► Vercel (cached page, ISR)
                │  every 15 min (or instantly via webhook)
                ▼
        Server-side fetch ─► GitHub REST API  (token stays on the server)
```

- `src/lib/github.ts` runs **only on the server**. It calls `GET /users/{user}/repos`, `/users/{user}` and `/users/{user}/events/public`.
- Responses use Next.js' **Data Cache** with `revalidate = 900` s (15 min) and the tag `github`. The page itself uses ISR (`export const revalidate = 900` in `src/app/page.tsx`).
  So a new public repo shows up within ~15 minutes — **no redeploy**. Keep both values in sync if you change one.
- Only **public** repos are returned. Forks and archived repos are hidden by default; duplicates are removed; the profile README repo (`himangishubh01/himangishubh01`) is hidden.
- Repos are sorted by latest push. Users can filter by **language** and **category**. Categories come from GitHub topics → language → keywords (rules in `src/config/github.ts`). **Tip:** add topics like `machine-learning`, `llm`, `rag` to your repos for accurate categories.
- **Exclude a repo:** add its name to `excludeRepos` in `src/config/github.ts`.
- **Rate limits:** unauthenticated GitHub allows 60 req/hour; each refresh uses about 3 requests (repos, profile, events), so it's fine. For headroom add a read-only `GITHUB_TOKEN` (see below). If the limit is hit, the UI shows a friendly message and recovers automatically; failed responses are never cached.
- **Contribution activity:** GitHub's REST API has no contribution calendar. The site shows *public push/event counts for the last 30 days* from the public events feed, labelled as such.
- A featured project whose `repoUrl` matches a fetched repo is hidden from the "More from GitHub" list to avoid duplicates.

### Optional: GitHub token
GitHub → Settings → Developer settings → Fine-grained tokens → create one with **no extra permissions** (public read-only). Put it in `GITHUB_TOKEN`. It is only ever used on the server.

### Optional: instant refresh with a webhook
Endpoint: `POST https://YOUR-DOMAIN/api/github/webhook` (HMAC-SHA256 signature verified with `GITHUB_WEBHOOK_SECRET`; unsigned requests are rejected).

1. Generate a secret: `openssl rand -hex 32` → set it as `GITHUB_WEBHOOK_SECRET` in Vercel and redeploy.
2. In a repo: **Settings → Webhooks → Add webhook**
   - Payload URL: `https://YOUR-DOMAIN/api/github/webhook`
   - Content type: `application/json`
   - Secret: the same value
   - Events: *Pushes*, *Repositories*, *Branch or tag creation/deletion* (add *Stars*/*Forks* if you want live counts)
3. GitHub sends a `ping`; the delivery should show **200 `pong`**.

> **Important limitation:** GitHub webhooks on a *personal* account are **per repository** (there is no account-wide webhook). A brand-new repo won't notify the portfolio until you add the webhook to it. That's fine — the **15-minute periodic refresh always works** and will pick the new repo up regardless. The webhook just makes updates to repos that have one instant.

---

## 4. Resume

- File: `public/resume.pdf` (your real resume is already in place).
- There is no separate Resume chapter. The Home screen has **View resume** and **Download resume** buttons, and the footer has a **View Resume** link.
- **View** → opens `/resume.pdf` in a new tab.
- **Download** → downloads it as `Shubh_Himangi_Resume.pdf` (change in `profile.resume.downloadName`).
- **To replace:** overwrite `public/resume.pdf` with the new file (same name), commit and push. No code changes. The file is served with `Cache-Control: max-age=0, must-revalidate`, so visitors get the new version after deploy.

---

## 5. Contact form (Resend)

1. Create an account at <https://resend.com> — **use shubhimangi01@gmail.com** so the test sender works.
2. Create an API key → set `RESEND_API_KEY`.
3. Defaults: `CONTACT_TO_EMAIL=shubhimangi01@gmail.com`, `CONTACT_FROM_EMAIL=Portfolio Contact <onboarding@resend.dev>`.
   Resend's test sender can **only deliver to the email that owns the Resend account**. To send to any address (or from your own domain), verify a domain in Resend and update `CONTACT_FROM_EMAIL`.
4. Without `RESEND_API_KEY` the form shows an honest "not set up yet — email me directly" message; it never pretends to succeed.

Protection layers (`src/app/api/contact/route.ts`): same-origin check, body-size limit, hidden honeypot field, minimum fill-time, per-IP rate limit (best-effort on serverless), strict server-side validation (same rules as the browser), HTML-escaped email body, header-injection stripping. The API key never reaches the browser.

---

## 6. Deploy to Vercel

1. Create a new GitHub repo (e.g. `portfolio`) and push this project:
   ```bash
   git init && git add . && git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/himangishubh01/portfolio.git
   git push -u origin main
   ```
   (`.env.local` is git-ignored — secrets are never committed.)
2. Go to <https://vercel.com> → **Add New… → Project** → connect GitHub → import the repo. Framework is auto-detected as **Next.js**.
3. **Environment Variables** — add (see `.env.example`):
   `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, and optionally `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET`, `GITHUB_USERNAME`, `NEXT_PUBLIC_SITE_URL`.
4. Click **Deploy**. You get a public `*.vercel.app` URL. Every push to `main` redeploys automatically.
5. **Custom domain later:** Project → Settings → Domains → add it, follow the DNS instructions, then set `NEXT_PUBLIC_SITE_URL=https://your-domain` (used for SEO/Open Graph/sitemap) and redeploy.

---

## 7. Verify it works

Run these yourself after `npm install` — none were run during creation:

- [ ] `npm run build` succeeds, `npm run typecheck` is clean
- [ ] Projects → "On GitHub" tab lists your public repos (or shows the empty/error state)
- [ ] Filters by language/category work; "Show more" works
- [ ] On the Home screen, View resume opens the PDF in a new tab and Download saves `Shubh_Himangi_Resume.pdf`
- [ ] Contact form: empty submit shows field errors; invalid email is rejected; valid submit shows success **and the email arrives** (needs `RESEND_API_KEY`)
- [ ] Webhook: GitHub "Recent Deliveries" shows 200 (only if you set it up)
- [ ] Navigation: wheel, arrow keys, swipe on a phone, the side dots and `/#projects` deep links all change chapters; on a short screen a long chapter scrolls before moving on
- [ ] Check the layout on a phone, tablet and desktop; toggle light/dark
- [ ] Lighthouse: accessibility / SEO / performance

---

## 8. Project structure

```
public/resume.pdf                 ← your resume (replace freely)
src/
  app/
    layout.tsx page.tsx globals.css      shell, SEO, theme tokens; page.tsx lists the chapters
    api/contact/route.ts                 contact form endpoint
    api/github/webhook/route.ts          signed webhook → cache revalidation
    opengraph-image.tsx icon.tsx sitemap.ts robots.ts not-found.tsx loading.tsx
  config/profile.ts  config/github.ts  config/graph.ts   ← all your content, GitHub rules, graph
  lib/github.ts email.ts validation.ts rate-limit.ts utils.ts
  components/
    stage/ (Stage = chapter navigation, IntroGraph = home-screen graph)
    slides/ (Intro, About, Experience, Skills, Projects, RepoExplorer, GitHub, Contact, ContactForm, SiteFooter)
    ui/ (Badge, button styles, icons, ThemeToggle, ProfilePhoto, SocialLinks, SlideTitle)
  types/index.ts
```

## 9. Notes & decisions

- Employer-related text (Siemens Technology and Services, Siemens Energy India) is intentionally high-level. Review it before publishing.
- Locations ("Mumbai", "Gurugram") and dates for education come from your resume PDF.
- The Siemens Energy role is titled **"AI Intern – GT Sales"** as in your brief (your resume says "AI Intern, Data Science") — change in `profile.ts` if needed.
- Two projects on your resume (*Knowledge-Driven Perception System*, *IR Line-Following Robot*) are not in the featured list since your brief listed five others; add them in `featuredProjects` if you like.
- The home screen describes you as *pursuing* an M.Tech at BIT Mesra. All chapters stay in the page HTML (inactive ones are hidden from keyboard and screen readers), so search engines still read everything.
- No lint setup is included to keep dependencies minimal; add ESLint (`next lint`) if you want it.
