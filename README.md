# Lead Finder

A private lead-finding and follow-up app for:
- Website development projects
- Online tutoring requests

The uploaded Lead Finder image is used as the app icon, login icon, sidebar logo and Apple touch icon.

## A. Create Supabase tables

1. Open the existing Supabase project.
2. Go to SQL Editor.
3. Run `supabase/setup.sql`.
4. Go to Authentication → Users → Add user. Create your own email/password login.
5. Open that user and copy its UUID. This is `SUPABASE_OWNER_ID`.

The table is private per user using Row Level Security. Do not disable RLS.

## B. Configure the dashboard

1. Copy `config.example.js` to `config.js`.
2. Put your Supabase Project URL and publishable (or legacy anon) key in it.
3. `config.js` is gitignored by default. If deploying to GitHub Pages, you may commit it because it contains only the publishable/anon key. NEVER include the service_role key in it.

## C. Configure automatic collection

In GitHub repository Settings → Secrets and variables → Actions, add:

- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service_role secret (server-side GitHub Actions only)
- `SUPABASE_OWNER_ID` — UUID of the Supabase user created above

The collector runs every 15 minutes, subject to GitHub scheduling delays. You can also run it manually from Actions → Collect new opportunities → Run workflow.

## D. Add LinkedIn and other source links

Edit `sources.js`. Replace the `PASTE_YOUR_LINKEDIN...` placeholders with your LinkedIn saved-search URLs. Add more source links using:
`{name:"My saved search",category:"web_dev",url:"https://...",mode:"manual"}`

Manual sources appear as clickable source links in the app. They are not automatically scraped. LinkedIn prohibits unauthorized scraping/crawling and automated collection; use saved searches and review results while signed in. Do not paste credentials or session cookies into this project.

To add an RSS feed that is publicly available and permits automated fetching, add:
`{name:"Feed name",category:"web_dev",url:"https://example.com/feed.xml",mode:"feed",format:"rss"}`
and add the URL/name/category to `scripts/collect.js` feeds array. For JSON APIs, implement the provider's documented format in `itemsFor()` first.

## E. Deploy with GitHub Pages

1. Upload/push the project to a GitHub repository.
2. In repository Settings → Pages, select Deploy from branch, choose `main` and `/ (root)`.
3. Wait for deployment, then open the GitHub Pages URL and sign in.

## Current automatic sources and what they mean

- Dev Remotely, We Work Remotely, RemoteOK, Jobicy and Arbeitnow: remote job listings, including developer roles. Some are employment rather than direct freelance clients; review job type, geography and contract details.
- Reddit search RSS: public discussions matching tutor / developer request phrases. Search results can include noise and do not guarantee someone is hiring.
- LinkedIn, Upwork, TeacherOn, PeoplePerHour and other manual links: open the live site/search so you can review it yourself. This starter does not bypass logins, scrape private pages or auto-apply.

The collector filters using hiring-intent phrases and scores matches. It is a lead discovery assistant, not a guarantee of paying clients. Every lead links back to its original source.
