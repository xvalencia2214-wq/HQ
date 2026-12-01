# Bellísimas Fiestas: read this first

Handoff notes so any new Claude session picks up where the last one left off. Keep this file up to date at the end of
every session (what changed, what's pending, new decisions).

## Who and what

- **Owners:** Xavier Valencia and co-founder Abby Castaneda ("we"). Not programmers. Xavier works from an iPad and a
  Windows PC. **Answer in plain, short language**; give clicks, not jargon. Spanish words are fine.
- **The app:** a bilingual (Spanish/English) marketplace where Chicago-area families book vendors for parties:
  music (mariachi, banda, norteño, DJ), food, rentals, decorations, photographers/videographers, party staff, venues,
  alterations. Families pay a card deposit; vendors pay a platform fee only when booked (`PLATFORM_FEE_PCT`, 10%;
  founding vendors 5% for 6 months). Helper bot "Don Chuy"; owner AI office "Mi Oficina".
- **Name:** renamed in Nov 2026 from "Bella's Fiestas" to **Bellísimas Fiestas** (possible legal conflict with the
  old name). Text messages spell it "Bellisimas" (no accent) on purpose: the accent forces the 70-letter SMS format.
  Kept on purpose: the domain `bellasfiestas.app`, the Gmail `holabellasfiestas@gmail.com`, internal ids
  (`bellas-musica` folder/service, `bm_` storage keys). "Bella's mama" in the business plan is a person, not the brand.

## Rules the owners set (follow them)

1. **Ask before changing anything that wasn't explicitly requested.** Especially: fees, the copyright line, legal
   pages, the name/branding. Explain what and why first, then wait for a yes.
2. **Never lose work.** Commit and push everything.
3. **Test everything, twice.** If any test fails even once, fix it and re-run the *whole* suite from the start until
   two full runs in a row are clean. Never skip or disable a test.
4. Never create pull requests. Work on branch **`claude/gallant-turing-ycaabs`** (Render deploys from it).
5. Keep the AI features on the model already in `server/helper.js` (`HELPER_MODEL`). The owners rejected a pricier
   model because of cost.
6. Never ask for passwords in chat; the owners type them themselves.

## Where things are

- App code: `bellas-musica/` (Node 22, no framework; server in `server/`, front end in `public/`).
  Project skills in `.claude/skills/` (bilingual UX, bookings/money, conversion, production, vendor dashboard,
  marketplace quality): load the matching one before touching that area.
- Text lives in i18n dictionaries (`public/js/i18n*.js`, EN and ES side by side). Server error messages need Spanish
  too (`server/errors-es.js`). Every new string in both languages.
- Hosting: Render, blueprint `render.yaml` (real site, paid plan with a disk) and `render-tryout.yaml` (free practice
  copy). Deploys automatically on every push to the branch. Plain-language guides: `bellas-musica/docs/publish.md`,
  `go-live.md`, `test-drive.md`, `stripe.md`, `twilio-a2p.md`, `chicago-launch.md`.
- Practice copy on a computer: `npm install` once, then `npm run tryout` → http://localhost:3000. Practice logins
  (password `fiesta2026`): `dueno@prueba.com` (owner/Admin), `familia@`, `padrino@`, `dj@`, `ayudante@`,
  `mariachi@`, `carpas@`, `restaurante@`, `lucia@` (all `@prueba.com`).
- Business plan: `bellas-musica/docs/business-plan/Bellisimas-Fiestas-Business-Plan.docx/.pdf`, built by
  `bellas-musica/tools/business-plan/build.cjs` (SBDC template; check the table-of-contents page numbers after any
  rebuild). Social media kit: `bellas-musica/docs/social-media-kit.md`, images from `bellas-musica/tools/social-kit.html`.

## How to test

From `bellas-musica/`:
- `npm test` (about 193 unit tests; `test/sim.test.js` is a booking simulator).
- All browser tests in one go: `node e2e/run-all.mjs` (prints PASS/FAIL per file and a summary). It uses Microsoft
  Edge on Windows and `/opt/pw-browsers/chromium` elsewhere (or set `PW_CHROMIUM`).
- Browser tests: every `e2e/e2e*.mjs` file run with `node`, plus `e2e/xss.mjs`, `e2e/a11y.mjs` (needs axe-core; set
  `AXE` to its `axe.min.js`), the monkey and touch tests, and preflight. `e2e/app-images.mjs` regenerates the store
  and share images (needs `npm run tryout -- --reset` running on port 3000).
- A full clean run last passed twice on 2026-11-30 on the Windows PC (193 unit; all 29 browser files incl. xss, a11y,
  touch, monkey and preflight; 316 counted checks). The newest axe-core also checks that a button's spoken name contains
  its visible words (WCAG 2.5.3); the Don Chuy and ES buttons were fixed for it.

## Current state (2026-11-30)

- Done and pushed: rename to Bellísimas Fiestas everywhere (screens, emails, texts, share pages, store images,
  business plan, social kit); the header name shrinks on small phones so it fits; listing auto-translation; Mi Oficina
  web search; alterations category; venue virtual tours; "The people you bring" Terms clause.
- Live site not yet open to the public: it's behind `PREVIEW_PASSWORD` on Render. Not yet set up: email sending
  (`RESEND_API_KEY`, so password-reset emails don't go out), real Stripe payments, Twilio texts.
- Xavier now has a Windows PC and the Claude in Chrome extension.
- Windows PC set up 2026-11-30: repo at `Documents\HQ`, Git + Node 22 installed. The clone needs `core.autocrlf=false`
  (otherwise 6 unit tests fail on a stray CR character at line ends). Browser tests run on the PC with
  Microsoft Edge (one-time setup: `npm install -g playwright axe-core`).
- 2026-11-30 compliance check of 20 items: most already done. Fixed: tip box now mentions the 2.9% + 30¢ card cost;
  homepage vendor count skips sample listings; quote button says "Send my request". Also added Matterport and Kuula
  (venue virtual tours) to the Privacy page; Terms and Privacy are now version 2026-11-30.

## Waiting on the owners (don't do these without a yes)

- Search "Bellisimas Fiestas" on the Illinois business name search (ILSOS) and USPTO (tmsearch.uspto.gov).
- Buy `bellisimasfiestas.com` (no accent), point it at Render, set up hola@ email on it (Cloudflare Email Routing),
  keep `bellasfiestas.app` as a redirect. Grab `@bellisimasfiestas` on Instagram, TikTok, Facebook.
- Form the LLC, get an EIN, then switch Stripe to live.
- Fee: advised keeping families fee-free at launch (vendor fee only, 10% / founding 5%) and revisiting in 6–12 months.
  No change made.
- From the IP-protection meeting notes (Ken): copyright line (suggested year 2026 and no "LLC" until it's filed), the ™
  page to notarize, "Illinois LLC 5.5" (unclear), who Melissa is, Schedule C vs Form 1065. All undecided.
- Sales tax: the checkout adds no tax. Asking the accountant (in `docs/launch-legal-prep.md`, section 4, Taxes) whether
  Illinois's marketplace facilitator law makes us collect it for catering, rentals and decorations, and about Chicago's
  restaurant and lease taxes. Don't add a tax line until there's an answer.
